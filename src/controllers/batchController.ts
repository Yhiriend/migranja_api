import { Response } from "express";
import { db, collections } from "../database/db";
import { generateId } from "../utils/uuid";
import { AuthRequest } from "../middleware/auth";
import { CreateBatchRequest, UpdateBatchRequest } from "../types";

export async function getBatches(req: AuthRequest, res: Response): Promise<void> {
  try {
    const farmId = req.query.farmId as string | undefined;
    const userId = req.user?.userId;

    let batches: any[];

    if (farmId) {
      // Verificar que la granja pertenece al usuario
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

      const farm = farmDoc.data();
      if (farm?.user_id !== userId) {
        res.status(403).json({
          error: {
            message: "No tienes permiso para ver esta granja"
          },
          status: 403
        });
        return;
      }

      const batchesSnapshot = await db.collection(collections.batches)
        .where("farm_id", "==", farmId)
        .get();

      batches = batchesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } else {
      // Obtener todas las granjas del usuario y luego sus lotes
      const farmsSnapshot = await db.collection(collections.farms)
        .where("user_id", "==", userId)
        .get();

      const farmIds = farmsSnapshot.docs.map(doc => doc.id);
      
      if (farmIds.length === 0) {
        batches = [];
      } else {
        // Firestore no soporta IN queries directamente, necesitamos hacer múltiples consultas
        const batchPromises = farmIds.map(farmId =>
          db.collection(collections.batches)
            .where("farm_id", "==", farmId)
            .get()
        );
        
        const batchSnapshots = await Promise.all(batchPromises);
        batches = batchSnapshots.flatMap(snapshot =>
          snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }))
        );
      }
    }

    const batchesFormatted = batches.map(batch => ({
      id: batch.id,
      farm_id: batch.farm_id,
      name: batch.name,
      initial_count: batch.initial_count,
      current_count: batch.current_count,
      start_date: batch.start_date,
      end_date: batch.end_date || null,
      active: batch.active !== undefined ? batch.active : true
    }));

    res.status(200).json({
      data: batchesFormatted,
      status: 200
    });
  } catch (error) {
    console.error("Get batches error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}

export async function createBatch(req: AuthRequest, res: Response): Promise<void> {
  try {
    const batchData: CreateBatchRequest = req.body;
    const userId = req.user?.userId;

    // Verificar que la granja existe y pertenece al usuario
    const farmDoc = await db.collection(collections.farms).doc(batchData.farm_id).get();

    if (!farmDoc.exists) {
      res.status(404).json({
        error: {
          message: "Granja no encontrada"
        },
        status: 404
      });
      return;
    }

    const farm = farmDoc.data();
    if (farm?.user_id !== userId) {
      res.status(403).json({
        error: {
          message: "No tienes permiso para crear lotes en esta granja"
        },
        status: 403
      });
      return;
    }

    const id = generateId();

    await db.collection(collections.batches).doc(id).set({
      farm_id: batchData.farm_id,
      name: batchData.name,
      initial_count: batchData.initial_count,
      current_count: batchData.initial_count, // current_count inicia igual a initial_count
      start_date: batchData.start_date,
      end_date: null,
      active: true
    });

    res.status(201).json({
      data: {
        id,
        farm_id: batchData.farm_id,
        name: batchData.name,
        initial_count: batchData.initial_count,
        current_count: batchData.initial_count,
        start_date: batchData.start_date,
        end_date: null,
        active: true
      },
      status: 201
    });
  } catch (error) {
    console.error("Create batch error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}

export async function updateBatch(req: AuthRequest, res: Response): Promise<void> {
  try {
    const batchId = req.params.batchId;
    const batchData: UpdateBatchRequest = req.body;
    const userId = req.user?.userId;

    // Verificar que el lote existe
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

    // Verificar que pertenece a una granja del usuario
    const farmDoc = await db.collection(collections.farms).doc(batch?.farm_id).get();
    const farm = farmDoc.data();

    if (!farmDoc.exists || farm?.user_id !== userId) {
      res.status(403).json({
        error: {
          message: "No tienes permiso para modificar este lote"
        },
        status: 403
      });
      return;
    }

    await db.collection(collections.batches).doc(batchId).update({
      farm_id: batchData.farm_id,
      name: batchData.name,
      initial_count: batchData.initial_count,
      current_count: batchData.current_count,
      start_date: batchData.start_date,
      end_date: batchData.end_date,
      active: batchData.active
    });

    res.status(200).json({
      data: {
        id: batchId,
        farm_id: batchData.farm_id,
        name: batchData.name,
        initial_count: batchData.initial_count,
        current_count: batchData.current_count,
        start_date: batchData.start_date,
        end_date: batchData.end_date,
        active: batchData.active
      },
      status: 200
    });
  } catch (error) {
    console.error("Update batch error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}

export async function deleteBatch(req: AuthRequest, res: Response): Promise<void> {
  try {
    const batchId = req.params.batchId;
    const userId = req.user?.userId;

    // Verificar que el lote existe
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

    // Verificar que pertenece a una granja del usuario
    const farmDoc = await db.collection(collections.farms).doc(batch?.farm_id).get();
    const farm = farmDoc.data();

    if (!farmDoc.exists || farm?.user_id !== userId) {
      res.status(403).json({
        error: {
          message: "No tienes permiso para eliminar este lote"
        },
        status: 403
      });
      return;
    }

    await db.collection(collections.batches).doc(batchId).delete();

    res.status(200).json({
      status: 200
    });
  } catch (error) {
    console.error("Delete batch error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}
