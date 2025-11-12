import { z } from "zod";

// Función helper para validar y normalizar fechas ISO 8601
// Acepta fechas con o sin timezone (ej: "2024-03-01T00:00:00" o "2024-03-01T00:00:00Z")
// Si no tiene timezone, automáticamente agrega "Z" (UTC) al final
const dateSchema = z.string()
  .refine((date) => {
    // Aceptar formato ISO 8601 con o sin timezone
    const iso8601Regex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?$/;
    if (!iso8601Regex.test(date)) {
      return false;
    }
    // Verificar que sea una fecha válida
    const dateObj = new Date(date);
    return !isNaN(dateObj.getTime());
  }, {
    message: "La fecha debe estar en formato ISO 8601 (ej: 2024-03-01T00:00:00Z o 2024-03-01T00:00:00)"
  })
  .transform((date) => {
    // Si no tiene timezone, agregar Z (UTC) al final
    if (!date.endsWith('Z') && !date.match(/[+-]\d{2}:\d{2}$/)) {
      return date + 'Z';
    }
    return date;
  });

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "La contraseña es requerida")
});

export const registerSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  name: z.string().min(1, "El nombre es requerido")
});

export const createFarmSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  location: z.string().min(1, "La ubicación es requerida"),
  type: z.string().min(1, "El tipo es requerido"),
  capacity: z.number().positive("La capacidad debe ser un número positivo"),
  user_id: z.string().min(1, "El user_id es requerido")
});

export const updateFarmSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, "El nombre es requerido"),
  location: z.string().min(1, "La ubicación es requerida"),
  type: z.string().min(1, "El tipo es requerido"),
  capacity: z.number().positive("La capacidad debe ser un número positivo"),
  user_id: z.string().min(1, "El user_id es requerido"),
  created_at: z.string()
});

export const createBatchSchema = z.object({
  farm_id: z.string().min(1, "El farm_id es requerido"),
  name: z.string().min(1, "El nombre es requerido"),
  initial_count: z.number().positive("La cantidad inicial debe ser mayor a 0"),
  start_date: dateSchema
});

export const updateBatchSchema = z.object({
  id: z.string().min(1),
  farm_id: z.string().min(1),
  name: z.string().min(1),
  initial_count: z.number().positive(),
  current_count: z.number().min(0),
  start_date: dateSchema,
  end_date: dateSchema.nullable(),
  active: z.boolean()
});

export const createProductionRecordSchema = z.object({
  batch_id: z.string().min(1, "El batch_id es requerido"),
  type: z.enum(["feeding", "weight", "egg", "vaccine"], {
    errorMap: () => ({ message: "El tipo debe ser: feeding, weight, egg o vaccine" })
  }),
  date: dateSchema,
  // Campos opcionales que pueden ser null, undefined o el valor esperado
  feed_kg: z.union([z.number().positive(), z.null()]).optional(),
  weight_kg: z.union([z.number().positive(), z.null()]).optional(),
  egg_count: z.union([z.number().positive().int(), z.null()]).optional(),
  vaccine_name: z.union([z.string().min(1), z.null()]).optional()
}).refine((data) => {
  if (data.type === "feeding") {
    return data.feed_kg !== undefined && data.feed_kg !== null && data.feed_kg > 0;
  }
  if (data.type === "weight") {
    return data.weight_kg !== undefined && data.weight_kg !== null && data.weight_kg > 0;
  }
  if (data.type === "egg") {
    return data.egg_count !== undefined && data.egg_count !== null && data.egg_count > 0;
  }
  if (data.type === "vaccine") {
    return data.vaccine_name !== undefined && data.vaccine_name !== null && data.vaccine_name.length > 0;
  }
  return true;
}, (data) => {
  if (data.type === "feeding") {
    return { message: "feed_kg es requerido y debe ser mayor a 0 para tipo feeding", path: ["feed_kg"] };
  }
  if (data.type === "weight") {
    return { message: "weight_kg es requerido y debe ser mayor a 0 para tipo weight", path: ["weight_kg"] };
  }
  if (data.type === "egg") {
    return { message: "egg_count es requerido y debe ser mayor a 0 para tipo egg", path: ["egg_count"] };
  }
  if (data.type === "vaccine") {
    return { message: "vaccine_name es requerido para tipo vaccine", path: ["vaccine_name"] };
  }
  return { message: "Los campos requeridos según el tipo no están presentes o son inválidos" };
});

export const updateProductionRecordSchema = z.object({
  id: z.string().min(1),
  batch_id: z.string().min(1),
  type: z.enum(["feeding", "weight", "egg", "vaccine"]),
  date: dateSchema,
  feed_kg: z.number().positive().nullable().optional(),
  weight_kg: z.number().positive().nullable().optional(),
  egg_count: z.number().positive().int().nullable().optional(),
  vaccine_name: z.string().nullable().optional()
});

export const createNotificationRuleSchema = z.object({
  batch_id: z.string().min(1, "El batch_id es requerido"),
  type: z.enum(["feeding", "vaccination", "egg_collection"], {
    errorMap: () => ({ message: "El tipo debe ser: feeding, vaccination o egg_collection" })
  }),
  time: z.array(
    z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, "Cada hora debe estar en formato HH:mm")
  ).min(1, "Debe haber al menos una hora"),
  days: z.array(
    z.number().int().min(1).max(7)
  ).min(1, "Debe haber al menos un día").refine(
    (days) => {
      const uniqueDays = new Set(days);
      return uniqueDays.size === days.length;
    },
    { message: "Los días no pueden estar duplicados" }
  ),
  enabled: z.boolean()
});

export const updateNotificationRuleSchema = z.object({
  id: z.string().min(1),
  batch_id: z.string().min(1),
  type: z.enum(["feeding", "vaccination", "egg_collection"]),
  time: z.array(
    z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, "Cada hora debe estar en formato HH:mm")
  ).min(1, "Debe haber al menos una hora"),
  days: z.array(
    z.number().int().min(1).max(7)
  ).min(1, "Debe haber al menos un día").refine(
    (days) => {
      const uniqueDays = new Set(days);
      return uniqueDays.size === days.length;
    },
    { message: "Los días no pueden estar duplicados" }
  ),
  enabled: z.boolean(),
  created_at: z.string()
});

export function validateRequest<T>(schema: z.ZodSchema<T>) {
  return (req: any, res: any, next: any): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fields: Record<string, string> = {};
        error.errors.forEach((err) => {
          const path = err.path.join(".");
          fields[path] = err.message;
        });
        res.status(400).json({
          error: {
            fields
          },
          status: 400
        });
      } else {
        next(error);
      }
    }
  };
}

