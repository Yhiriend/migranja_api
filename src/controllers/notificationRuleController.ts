import { Response } from "express";
import { db, collections } from "../database/db";
import { generateId } from "../utils/uuid";
import { AuthRequest } from "../middleware/auth";
import { CreateNotificationRuleRequest, UpdateNotificationRuleRequest } from "../types";

export async function getNotificationRules(req: AuthRequest, res: Response): Promise<void> {
  try {
    const batchId = req.query.batchId as string | undefined;
    const userId = req.user?.userId;

    let rules: any[];

    if (batchId) {
      // Verificar que el lote pertenece a una granja del usuario
      const batchDoc = await db.collection(collections.batches).doc(batchId).get();
      
      if (!batchDoc.exists) {
        res.status(404).json({
          error: {
            message: "Lote no encontrado"
          },
          status: 404
        });
        return;
      }

      const batch = batchDoc.data();
      const farmDoc = await db.collection(collections.farms).doc(batch?.farm_id).get();
      const farm = farmDoc.data();

      if (!farmDoc.exists || farm?.user_id !== userId) {
        res.status(403).json({
          error: {
            message: "No tienes permiso para ver estas reglas"
          },
          status: 403
        });
        return;
      }

      const rulesSnapshot = await db.collection(collections.notificationRules)
        .where("batch_id", "==", batchId)
        .get();

      rules = rulesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } else {
      // Obtener todos los lotes del usuario y luego sus reglas
      const farmsSnapshot = await db.collection(collections.farms)
        .where("user_id", "==", userId)
        .get();

      const farmIds = farmsSnapshot.docs.map(doc => doc.id);
      
      if (farmIds.length === 0) {
        rules = [];
      } else {
        // Obtener todos los lotes de las granjas del usuario
        const batchPromises = farmIds.map(farmId =>
          db.collection(collections.batches)
            .where("farm_id", "==", farmId)
            .get()
        );
        
        const batchSnapshots = await Promise.all(batchPromises);
        const batchIds = batchSnapshots.flatMap(snapshot =>
          snapshot.docs.map(doc => doc.id)
        );
        
        if (batchIds.length === 0) {
          rules = [];
        } else {
          // Obtener reglas de todos los lotes
          const rulePromises = batchIds.map(batchId =>
            db.collection(collections.notificationRules)
              .where("batch_id", "==", batchId)
              .get()
          );
          
          const ruleSnapshots = await Promise.all(rulePromises);
          rules = ruleSnapshots.flatMap(snapshot =>
            snapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            }))
          );
        }
      }
    }

    const rulesFormatted = rules.map(rule => ({
      id: rule.id,
      batch_id: rule.batch_id,
      type: rule.type,
      time: Array.isArray(rule.time) ? rule.time : [rule.time], // Compatibilidad con datos antiguos
      days: Array.isArray(rule.days) ? rule.days : [1, 2, 3, 4, 5, 6, 7], // Compatibilidad: si no hay days, todos los días
      enabled: rule.enabled !== undefined ? rule.enabled : true,
      created_at: rule.created_at
    }));

    res.status(200).json({
      data: rulesFormatted,
      status: 200
    });
  } catch (error) {
    console.error("Get notification rules error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}

export async function createNotificationRule(req: AuthRequest, res: Response): Promise<void> {
  try {
    const ruleData: CreateNotificationRuleRequest = req.body;
    const userId = req.user?.userId;

    // Verificar que el lote existe
    const batchDoc = await db.collection(collections.batches).doc(ruleData.batch_id).get();

    if (!batchDoc.exists) {
      res.status(404).json({
        error: {
          message: "Lote no encontrado"
        },
        status: 404
      });
      return;
    }

    const batch = batchDoc.data();

    // Verificar que el lote está activo
    if (batch?.active !== true && batch?.active !== 1) {
      res.status(400).json({
        error: {
          message: "El lote debe estar activo para crear reglas de notificación"
        },
        status: 400
      });
      return;
    }

    // Verificar que pertenece a una granja del usuario
    const farmDoc = await db.collection(collections.farms).doc(batch?.farm_id).get();
    const farm = farmDoc.data();

    if (!farmDoc.exists || farm?.user_id !== userId) {
      res.status(403).json({
        error: {
          message: "No tienes permiso para crear reglas en este lote"
        },
        status: 403
      });
      return;
    }

    const id = generateId();
    const createdAt = new Date().toISOString();

    await db.collection(collections.notificationRules).doc(id).set({
      batch_id: ruleData.batch_id,
      type: ruleData.type,
      time: ruleData.time,
      days: ruleData.days,
      enabled: ruleData.enabled,
      created_at: createdAt
    });

    res.status(201).json({
      data: {
        id,
        batch_id: ruleData.batch_id,
        type: ruleData.type,
        time: ruleData.time,
        days: ruleData.days,
        enabled: ruleData.enabled,
        created_at: createdAt
      },
      status: 201
    });
  } catch (error) {
    console.error("Create notification rule error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}

export async function updateNotificationRule(req: AuthRequest, res: Response): Promise<void> {
  try {
    const ruleId = req.params.ruleId;
    const ruleData: UpdateNotificationRuleRequest = req.body;
    const userId = req.user?.userId;

    // Verificar que la regla existe
    const ruleDoc = await db.collection(collections.notificationRules).doc(ruleId).get();

    if (!ruleDoc.exists) {
      res.status(404).json({
        error: {
          message: "Regla no encontrada"
        },
        status: 404
      });
      return;
    }

    const existingRule = ruleDoc.data();

    // Verificar que el lote pertenece a una granja del usuario
    const batchDoc = await db.collection(collections.batches).doc(existingRule?.batch_id).get();
    const batch = batchDoc.data();
    
    const farmDoc = await db.collection(collections.farms).doc(batch?.farm_id).get();
    const farm = farmDoc.data();

    if (!farmDoc.exists || farm?.user_id !== userId) {
      res.status(403).json({
        error: {
          message: "No tienes permiso para modificar esta regla"
        },
        status: 403
      });
      return;
    }

    await db.collection(collections.notificationRules).doc(ruleId).update({
      batch_id: ruleData.batch_id,
      type: ruleData.type,
      time: ruleData.time,
      days: ruleData.days,
      enabled: ruleData.enabled
    });

    res.status(200).json({
      data: {
        id: ruleId,
        batch_id: ruleData.batch_id,
        type: ruleData.type,
        time: ruleData.time,
        days: ruleData.days,
        enabled: ruleData.enabled,
        created_at: ruleData.created_at
      },
      status: 200
    });
  } catch (error) {
    console.error("Update notification rule error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}

export async function deleteNotificationRule(req: AuthRequest, res: Response): Promise<void> {
  try {
    const ruleId = req.params.ruleId;
    const userId = req.user?.userId;

    // Verificar que la regla existe
    const ruleDoc = await db.collection(collections.notificationRules).doc(ruleId).get();

    if (!ruleDoc.exists) {
      res.status(404).json({
        error: {
          message: "Regla no encontrada"
        },
        status: 404
      });
      return;
    }

    const existingRule = ruleDoc.data();

    // Verificar que el lote pertenece a una granja del usuario
    const batchDoc = await db.collection(collections.batches).doc(existingRule?.batch_id).get();
    const batch = batchDoc.data();
    
    const farmDoc = await db.collection(collections.farms).doc(batch?.farm_id).get();
    const farm = farmDoc.data();

    if (!farmDoc.exists || farm?.user_id !== userId) {
      res.status(403).json({
        error: {
          message: "No tienes permiso para eliminar esta regla"
        },
        status: 403
      });
      return;
    }

    await db.collection(collections.notificationRules).doc(ruleId).delete();

    res.status(200).json({
      status: 200
    });
  } catch (error) {
    console.error("Delete notification rule error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}
