import { Response } from "express";
import { db, collections } from "../database/db";
import { generateId } from "../utils/uuid";
import { AuthRequest } from "../middleware/auth";
import { CreateFarmRequest, UpdateFarmRequest } from "../types";

export async function getFarms(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    
    const farmsSnapshot = await db.collection(collections.farms)
      .where("user_id", "==", userId)
      .get();

    const farms = farmsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.status(200).json({
      data: farms,
      status: 200
    });
  } catch (error) {
    console.error("Get farms error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}

export async function createFarm(req: AuthRequest, res: Response): Promise<void> {
  try {
    const farmData: CreateFarmRequest = req.body;
    const userId = req.user?.userId;

    // Verificar que el user_id coincida con el usuario autenticado
    if (farmData.user_id !== userId) {
      res.status(403).json({
        error: {
          message: "No tienes permiso para crear granjas para otros usuarios"
        },
        status: 403
      });
      return;
    }

    const id = generateId();
    const createdAt = new Date().toISOString();

    await db.collection(collections.farms).doc(id).set({
      name: farmData.name,
      location: farmData.location,
      type: farmData.type,
      capacity: farmData.capacity,
      user_id: farmData.user_id,
      created_at: createdAt
    });

    res.status(201).json({
      data: {
        id,
        name: farmData.name,
        location: farmData.location,
        type: farmData.type,
        capacity: farmData.capacity,
        user_id: farmData.user_id,
        created_at: createdAt
      },
      status: 201
    });
  } catch (error) {
    console.error("Create farm error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}

export async function updateFarm(req: AuthRequest, res: Response): Promise<void> {
  try {
    const farmId = req.params.farmId;
    const farmData: UpdateFarmRequest = req.body;
    const userId = req.user?.userId;

    // Verificar que la granja existe y pertenece al usuario
    const farmDoc = await db.collection(collections.farms).doc(farmId).get();

    if (!farmDoc.exists) {
      res.status(404).json({
        error: {
          message: "Granja no encontrada"
        },
        status: 404
      });
      return;
    }

    const existingFarm = farmDoc.data();

    if (existingFarm?.user_id !== userId) {
      res.status(403).json({
        error: {
          message: "No tienes permiso para modificar esta granja"
        },
        status: 403
      });
      return;
    }

    // Verificar que el user_id coincida
    if (farmData.user_id !== userId) {
      res.status(403).json({
        error: {
          message: "No tienes permiso para modificar esta granja"
        },
        status: 403
      });
      return;
    }

    await db.collection(collections.farms).doc(farmId).update({
      name: farmData.name,
      location: farmData.location,
      type: farmData.type,
      capacity: farmData.capacity
    });

    res.status(200).json({
      data: {
        id: farmId,
        name: farmData.name,
        location: farmData.location,
        type: farmData.type,
        capacity: farmData.capacity,
        user_id: farmData.user_id,
        created_at: farmData.created_at
      },
      status: 200
    });
  } catch (error) {
    console.error("Update farm error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}

export async function deleteFarm(req: AuthRequest, res: Response): Promise<void> {
  try {
    const farmId = req.params.farmId;
    const userId = req.user?.userId;

    // Verificar que la granja existe y pertenece al usuario
    const farmDoc = await db.collection(collections.farms).doc(farmId).get();

    if (!farmDoc.exists) {
      res.status(404).json({
        error: {
          message: "Granja no encontrada"
        },
        status: 404
      });
      return;
    }

    const existingFarm = farmDoc.data();

    if (existingFarm?.user_id !== userId) {
      res.status(403).json({
        error: {
          message: "No tienes permiso para eliminar esta granja"
        },
        status: 403
      });
      return;
    }

    // Obtener todos los lotes asociados a esta granja
    const batchesSnapshot = await db.collection(collections.batches)
      .where("farm_id", "==", farmId)
      .get();

    // Eliminar en cascada: para cada lote, eliminar registros de producción y reglas de notificación
    const deletePromises: Promise<any>[] = [];

    batchesSnapshot.docs.forEach(batchDoc => {
      const batchId = batchDoc.id;

      // Eliminar registros de producción asociados al lote
      deletePromises.push(
        db.collection(collections.productionRecords)
          .where("batch_id", "==", batchId)
          .get()
          .then(recordsSnapshot => {
            const recordDeletePromises = recordsSnapshot.docs.map(doc => doc.ref.delete());
            return Promise.all(recordDeletePromises);
          })
      );

      // Eliminar reglas de notificación asociadas al lote
      deletePromises.push(
        db.collection(collections.notificationRules)
          .where("batch_id", "==", batchId)
          .get()
          .then(rulesSnapshot => {
            const ruleDeletePromises = rulesSnapshot.docs.map(doc => doc.ref.delete());
            return Promise.all(ruleDeletePromises);
          })
      );

      // Eliminar el lote
      deletePromises.push(batchDoc.ref.delete());
    });

    // Esperar a que se completen todas las eliminaciones en cascada
    await Promise.all(deletePromises);

    // Finalmente, eliminar la granja
    await db.collection(collections.farms).doc(farmId).delete();

    res.status(200).json({
      status: 200
    });
  } catch (error) {
    console.error("Delete farm error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}
