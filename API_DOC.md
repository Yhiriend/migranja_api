# API Documentation - MiGranja

## Información General

**Base URL:** `https://api.migranja.com` (o la URL del servidor de producción)

**Formato de Respuesta:** JSON

**Autenticación:** Bearer Token (JWT) en el header `Authorization: Bearer {token}`

---

## Códigos de Estado HTTP

- `200` - OK (Operación exitosa)
- `201` - Created (Recurso creado exitosamente)
- `400` - Bad Request (Error de validación o datos inválidos)
- `401` - Unauthorized (Token inválido o ausente)
- `404` - Not Found (Recurso no encontrado)
- `500` - Internal Server Error (Error del servidor)

---

## Formato de Respuesta Estándar

### Respuesta Exitosa
```json
{
  "data": { ... },
  "status": 200
}
```

### Respuesta con Error
```json
{
  "error": {
    "message": "Mensaje de error general",
    "fields": {
      "campo": "Mensaje de error específico del campo"
    }
  },
  "status": 400
}
```

---

## Endpoints

## 1. Autenticación

### 1.1. Login de Usuario

**POST** `/api/users/login`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "usuario@example.com",
  "password": "contraseña123"
}
```

**Response 200 (Success):**
```json
{
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "1",
      "email": "usuario@example.com",
      "name": "Nombre Usuario",
      "created_at": "2024-01-15T10:30:00Z"
    }
  },
  "status": 200
}
```

**Response 401 (Invalid Credentials):**
```json
{
  "error": {
    "message": "Invalid credentials"
  },
  "status": 401
}
```

---

### 1.2. Registro de Usuario

**POST** `/api/users/register`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "nuevo@example.com",
  "password": "contraseña123",
  "name": "Nombre Completo"
}
```

**Response 201 (Created):**
```json
{
  "data": {
    "id": "123",
    "email": "nuevo@example.com",
    "name": "Nombre Completo",
    "created_at": "2024-01-15T10:30:00Z"
  },
  "status": 201
}
```

**Response 400 (Email Already Exists):**
```json
{
  "error": {
    "fields": {
      "email": "Email already exists"
    }
  },
  "status": 400
}
```

---

## 2. Granjas (Farms)

### 2.1. Listar Granjas

**GET** `/api/farms`

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "data": [
    {
      "id": "farm_1",
      "name": "Granja San José",
      "location": "Bogotá, Colombia",
      "type": "Avícola",
      "capacity": 5000,
      "user_id": "1",
      "created_at": "2024-01-15T10:30:00Z"
    },
    {
      "id": "farm_2",
      "name": "Granja El Paraíso",
      "location": "Medellín, Colombia",
      "type": "Avícola",
      "capacity": 3000,
      "user_id": "1",
      "created_at": "2024-01-16T14:20:00Z"
    }
  ],
  "status": 200
}
```

---

### 2.2. Crear Granja

**POST** `/api/farms`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Granja Nueva",
  "location": "Cali, Colombia",
  "type": "Avícola",
  "capacity": 2000,
  "user_id": "1"
}
```

**Response 201:**
```json
{
  "data": {
    "id": "farm_3",
    "name": "Granja Nueva",
    "location": "Cali, Colombia",
    "type": "Avícola",
    "capacity": 2000,
    "user_id": "1",
    "created_at": "2024-01-17T09:15:00Z"
  },
  "status": 201
}
```

**Response 400 (Validation Error):**
```json
{
  "error": {
    "fields": {
      "name": "El nombre es requerido",
      "capacity": "La capacidad debe ser un número positivo"
    }
  },
  "status": 400
}
```

---

### 2.3. Actualizar Granja

**PUT** `/api/farms/{farmId}`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "id": "farm_1",
  "name": "Granja San José Actualizada",
  "location": "Bogotá, Colombia",
  "type": "Avícola",
  "capacity": 6000,
  "user_id": "1",
  "created_at": "2024-01-15T10:30:00Z"
}
```

**Response 200:**
```json
{
  "data": {
    "id": "farm_1",
    "name": "Granja San José Actualizada",
    "location": "Bogotá, Colombia",
    "type": "Avícola",
    "capacity": 6000,
    "user_id": "1",
    "created_at": "2024-01-15T10:30:00Z"
  },
  "status": 200
}
```

---

### 2.4. Eliminar Granja

**DELETE** `/api/farms/{farmId}`

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "status": 200
}
```

---

## 3. Lotes (Batches)

### 3.1. Listar Lotes

**GET** `/api/batches?farmId={farmId}`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `farmId` (opcional): Filtrar lotes por granja

**Response 200:**
```json
{
  "data": [
    {
      "id": "batch_1",
      "farm_id": "farm_1",
      "name": "Lote A-2024",
      "initial_count": 1000,
      "current_count": 950,
      "start_date": "2024-01-01T00:00:00Z",
      "end_date": null,
      "active": true
    },
    {
      "id": "batch_2",
      "farm_id": "farm_1",
      "name": "Lote B-2024",
      "initial_count": 800,
      "current_count": 800,
      "start_date": "2024-02-01T00:00:00Z",
      "end_date": null,
      "active": true
    }
  ],
  "status": 200
}
```

---

### 3.2. Crear Lote

**POST** `/api/batches`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "farm_id": "farm_1",
  "name": "Lote C-2024",
  "initial_count": 1200,
  "start_date": "2024-03-01T00:00:00Z"
}
```

**Response 201:**
```json
{
  "data": {
    "id": "batch_3",
    "farm_id": "farm_1",
    "name": "Lote C-2024",
    "initial_count": 1200,
    "current_count": 1200,
    "start_date": "2024-03-01T00:00:00Z",
    "end_date": null,
    "active": true
  },
  "status": 201
}
```

**Response 400 (Validation Error):**
```json
{
  "error": {
    "fields": {
      "initial_count": "La cantidad inicial debe ser mayor a 0"
    }
  },
  "status": 400
}
```

---

### 3.3. Actualizar Lote

**PUT** `/api/batches/{batchId}`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "id": "batch_1",
  "farm_id": "farm_1",
  "name": "Lote A-2024 Actualizado",
  "initial_count": 1000,
  "current_count": 900,
  "start_date": "2024-01-01T00:00:00Z",
  "end_date": "2024-06-30T00:00:00Z",
  "active": false
}
```

**Response 200:**
```json
{
  "data": {
    "id": "batch_1",
    "farm_id": "farm_1",
    "name": "Lote A-2024 Actualizado",
    "initial_count": 1000,
    "current_count": 900,
    "start_date": "2024-01-01T00:00:00Z",
    "end_date": "2024-06-30T00:00:00Z",
    "active": false
  },
  "status": 200
}
```

---

### 3.4. Eliminar Lote

**DELETE** `/api/batches/{batchId}`

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "status": 200
}
```

---

## 4. Registros de Producción (Production Records)

### 4.1. Listar Registros de Producción

**GET** `/api/production-records?batchId={batchId}`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `batchId` (opcional): Filtrar registros por lote

**Nota:** El filtrado por `batchId` puede hacerse en el backend o en el cliente. Si se hace en el backend, usar query parameter. Si se hace en el cliente, el backend devuelve todos los registros.

**Response 200:**
```json
{
  "data": [
    {
      "id": "record_1",
      "batch_id": "batch_1",
      "type": "feeding",
      "date": "2024-01-15T08:00:00Z",
      "feed_kg": 150.5,
      "weight_kg": null,
      "egg_count": null,
      "vaccine_name": null,
      "created_at": "2024-01-15T08:30:00Z"
    },
    {
      "id": "record_2",
      "batch_id": "batch_1",
      "type": "weight",
      "date": "2024-01-15T10:00:00Z",
      "feed_kg": null,
      "weight_kg": 2.5,
      "egg_count": null,
      "vaccine_name": null,
      "created_at": "2024-01-15T10:15:00Z"
    },
    {
      "id": "record_3",
      "batch_id": "batch_1",
      "type": "egg",
      "date": "2024-01-15T14:00:00Z",
      "feed_kg": null,
      "weight_kg": null,
      "egg_count": 850,
      "vaccine_name": null,
      "created_at": "2024-01-15T14:30:00Z"
    },
    {
      "id": "record_4",
      "batch_id": "batch_1",
      "type": "vaccine",
      "date": "2024-01-16T09:00:00Z",
      "feed_kg": null,
      "weight_kg": null,
      "egg_count": null,
      "vaccine_name": "Newcastle",
      "created_at": "2024-01-16T09:30:00Z"
    }
  ],
  "status": 200
}
```

---

### 4.2. Crear Registro de Producción

**POST** `/api/production-records`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body (Alimentación):**
```json
{
  "batch_id": "batch_1",
  "type": "feeding",
  "date": "2024-01-17T08:00:00Z",
  "feed_kg": 160.0
}
```

**Request Body (Peso):**
```json
{
  "batch_id": "batch_1",
  "type": "weight",
  "date": "2024-01-17T10:00:00Z",
  "weight_kg": 2.6
}
```

**Request Body (Huevos):**
```json
{
  "batch_id": "batch_1",
  "type": "egg",
  "date": "2024-01-17T14:00:00Z",
  "egg_count": 900
}
```

**Request Body (Vacuna):**
```json
{
  "batch_id": "batch_1",
  "type": "vaccine",
  "date": "2024-01-17T09:00:00Z",
  "vaccine_name": "Gumboro"
}
```

**Response 201:**
```json
{
  "data": {
    "id": "record_5",
    "batch_id": "batch_1",
    "type": "feeding",
    "date": "2024-01-17T08:00:00Z",
    "feed_kg": 160.0,
    "weight_kg": null,
    "egg_count": null,
    "vaccine_name": null,
    "created_at": "2024-01-17T08:30:00Z"
  },
  "status": 201
}
```

**Response 400 (Validation Error):**
```json
{
  "error": {
    "fields": {
      "feedKg": "must be > 0"
    }
  },
  "status": 400
}
```

**Validaciones:**
- `type` debe ser uno de: `"feeding"`, `"weight"`, `"egg"`, `"vaccine"`
- Si `type` es `"feeding"`, `feed_kg` es requerido y debe ser > 0
- Si `type` es `"weight"`, `weight_kg` es requerido y debe ser > 0
- Si `type` es `"egg"`, `egg_count` es requerido y debe ser > 0
- Si `type` es `"vaccine"`, `vaccine_name` es requerido
- No se permiten registros duplicados (mismo `batch_id`, `date` y `type`)

---

## 5. Reglas de Notificación (Notification Rules)

### 5.1. Listar Reglas de Notificación

**GET** `/api/notification-rules?batchId={batchId}`

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `batchId` (opcional): Filtrar reglas por lote

**Response 200:**
```json
{
  "data": [
    {
      "id": "rule_1",
      "batch_id": "batch_1",
      "type": "feeding",
      "time": "08:00",
      "enabled": true,
      "created_at": "2024-01-15T10:30:00Z"
    },
    {
      "id": "rule_2",
      "batch_id": "batch_1",
      "type": "vaccination",
      "time": "09:00",
      "enabled": true,
      "created_at": "2024-01-15T10:30:00Z"
    },
    {
      "id": "rule_3",
      "batch_id": "batch_1",
      "type": "egg_collection",
      "time": "14:00",
      "enabled": false,
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "status": 200
}
```

---

### 5.2. Crear Regla de Notificación

**POST** `/api/notification-rules`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "batch_id": "batch_1",
  "type": "feeding",
  "time": "08:00",
  "enabled": true
}
```

**Response 201:**
```json
{
  "data": {
    "id": "rule_4",
    "batch_id": "batch_1",
    "type": "feeding",
    "time": "08:00",
    "enabled": true,
    "created_at": "2024-01-17T10:30:00Z"
  },
  "status": 201
}
```

**Validaciones:**
- `type` debe ser uno de: `"feeding"`, `"vaccination"`, `"egg_collection"`
- `time` debe estar en formato `"HH:mm"` (24 horas)
- `batch_id` debe existir y el lote debe estar activo

---

### 5.3. Actualizar Regla de Notificación

**PUT** `/api/notification-rules/{ruleId}`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "id": "rule_1",
  "batch_id": "batch_1",
  "type": "feeding",
  "time": "08:30",
  "enabled": false,
  "created_at": "2024-01-15T10:30:00Z"
}
```

**Response 200:**
```json
{
  "data": {
    "id": "rule_1",
    "batch_id": "batch_1",
    "type": "feeding",
    "time": "08:30",
    "enabled": false,
    "created_at": "2024-01-15T10:30:00Z"
  },
  "status": 200
}
```

---

## Modelos de Datos

### User
```typescript
{
  id: string;
  email: string;
  name: string;
  created_at: string; // ISO 8601 format
}
```

### Farm
```typescript
{
  id: string;
  name: string;
  location: string;
  type: string;
  capacity: number;
  user_id: string;
  created_at: string; // ISO 8601 format
}
```

### Batch
```typescript
{
  id: string;
  farm_id: string;
  name: string;
  initial_count: number;
  current_count: number;
  start_date: string; // ISO 8601 format
  end_date: string | null; // ISO 8601 format
  active: boolean;
}
```

### ProductionRecord
```typescript
{
  id: string;
  batch_id: string;
  type: "feeding" | "weight" | "egg" | "vaccine";
  date: string; // ISO 8601 format
  feed_kg: number | null;
  weight_kg: number | null;
  egg_count: number | null;
  vaccine_name: string | null;
  created_at: string; // ISO 8601 format
}
```

### NotificationRule
```typescript
{
  id: string;
  batch_id: string;
  type: "feeding" | "vaccination" | "egg_collection";
  time: string; // Format: "HH:mm"
  enabled: boolean;
  created_at: string; // ISO 8601 format
}
```

---

## Notas Importantes

1. **Autenticación:** Todos los endpoints (excepto login y register) requieren un token JWT válido en el header `Authorization: Bearer {token}`.

2. **Fechas:** Todas las fechas deben estar en formato ISO 8601 (ej: `"2024-01-15T10:30:00Z"`).

3. **Validaciones:** El backend debe validar:
   - Campos requeridos
   - Tipos de datos
   - Valores positivos para números
   - Formatos de email, fechas, etc.
   - Relaciones entre entidades (ej: `batch_id` debe existir)

4. **Filtrado:** Los endpoints de listado pueden aceptar query parameters para filtrar resultados. El filtrado por `batchId` es especialmente importante para registros de producción y reglas de notificación.

5. **Errores:** Los errores de validación deben devolverse con el formato especificado, incluyendo mensajes específicos por campo cuando sea posible.

6. **Paginación:** Para producción, considera implementar paginación en los endpoints de listado si se esperan muchos registros.

---

**Versión:** 1.0  
**Última actualización:** 2024-01-17

