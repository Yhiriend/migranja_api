import { Response } from "express";
import { db, collections } from "../database/db";
import { generateId } from "../utils/uuid";
import { AuthRequest } from "../middleware/auth";
import { CreateProductionRecordRequest, UpdateProductionRecordRequest } from "../types";

export async function getProductionRecordsByBatch(req: AuthRequest, res: Response): Promise<void> {
  try {
    const batchId = req.params.batchId;
    const userId = req.user?.userId;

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
          message: "No tienes permiso para ver estos registros"
        },
        status: 403
      });
      return;
    }

    const recordsSnapshot = await db.collection(collections.productionRecords)
      .where("batch_id", "==", batchId)
      .get();

    const records = recordsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Ordenar por fecha descendente en memoria
    records.sort((a: any, b: any) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateB - dateA; // Orden descendente
    });

    res.status(200).json({
      data: records,
      status: 200
    });
  } catch (error) {
    console.error("Get production records by batch error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}

export async function getProductionRecords(req: AuthRequest, res: Response): Promise<void> {
  try {
    const batchId = req.query.batchId as string | undefined;
    const userId = req.user?.userId;

    let records: any[];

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
            message: "No tienes permiso para ver estos registros"
          },
          status: 403
        });
        return;
      }

      const recordsSnapshot = await db.collection(collections.productionRecords)
        .where("batch_id", "==", batchId)
        .orderBy("date", "desc")
        .get();

      records = recordsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } else {
      // Obtener todos los lotes del usuario y luego sus registros
      const farmsSnapshot = await db.collection(collections.farms)
        .where("user_id", "==", userId)
        .get();

      const farmIds = farmsSnapshot.docs.map(doc => doc.id);
      
      if (farmIds.length === 0) {
        records = [];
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
          records = [];
        } else {
          // Obtener registros de todos los lotes
          const recordPromises = batchIds.map(batchId =>
            db.collection(collections.productionRecords)
              .where("batch_id", "==", batchId)
              .get()
          );
          
          const recordSnapshots = await Promise.all(recordPromises);
          records = recordSnapshots.flatMap(snapshot =>
            snapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            }))
          );
          
          // Ordenar por fecha descendente
          records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        }
      }
    }

    res.status(200).json({
      data: records,
      status: 200
    });
  } catch (error) {
    console.error("Get production records error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}

export async function createProductionRecord(req: AuthRequest, res: Response): Promise<void> {
  try {
    const recordData: CreateProductionRecordRequest = req.body;
    const userId = req.user?.userId;

    // Verificar que el lote existe
    const batchDoc = await db.collection(collections.batches).doc(recordData.batch_id).get();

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
          message: "No tienes permiso para crear registros en este lote"
        },
        status: 403
      });
      return;
    }

    // Verificar que no existe un registro duplicado
    const existingSnapshot = await db.collection(collections.productionRecords)
      .where("batch_id", "==", recordData.batch_id)
      .where("date", "==", recordData.date)
      .where("type", "==", recordData.type)
      .limit(1)
      .get();

    if (!existingSnapshot.empty) {
      res.status(400).json({
        error: {
          message: "Ya existe un registro con el mismo batch_id, fecha y tipo"
        },
        status: 400
      });
      return;
    }

    const id = generateId();
    const createdAt = new Date().toISOString();

    await db.collection(collections.productionRecords).doc(id).set({
      batch_id: recordData.batch_id,
      type: recordData.type,
      date: recordData.date,
      feed_kg: recordData.feed_kg || null,
      weight_kg: recordData.weight_kg || null,
      egg_count: recordData.egg_count || null,
      vaccine_name: recordData.vaccine_name || null,
      created_at: createdAt
    });

    res.status(201).json({
      data: {
        id,
        batch_id: recordData.batch_id,
        type: recordData.type,
        date: recordData.date,
        feed_kg: recordData.feed_kg || null,
        weight_kg: recordData.weight_kg || null,
        egg_count: recordData.egg_count || null,
        vaccine_name: recordData.vaccine_name || null,
        created_at: createdAt
      },
      status: 201
    });
  } catch (error: any) {
    console.error("Create production record error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}

export async function updateProductionRecord(req: AuthRequest, res: Response): Promise<void> {
  try {
    const recordId = req.params.recordId;
    const recordData: UpdateProductionRecordRequest = req.body;
    const userId = req.user?.userId;

    // Verificar que el registro existe
    const recordDoc = await db.collection(collections.productionRecords).doc(recordId).get();

    if (!recordDoc.exists) {
      res.status(404).json({
        error: {
          message: "Registro no encontrado"
        },
        status: 404
      });
      return;
    }

    const existingRecord = recordDoc.data();

    // Verificar que el lote pertenece a una granja del usuario
    const batchDoc = await db.collection(collections.batches).doc(existingRecord?.batch_id).get();
    const batch = batchDoc.data();
    
    const farmDoc = await db.collection(collections.farms).doc(batch?.farm_id).get();
    const farm = farmDoc.data();

    if (!farmDoc.exists || farm?.user_id !== userId) {
      res.status(403).json({
        error: {
          message: "No tienes permiso para modificar este registro"
        },
        status: 403
      });
      return;
    }

    const updateData: any = {
      batch_id: recordData.batch_id,
      type: recordData.type,
      date: recordData.date
    };

    if (recordData.feed_kg !== undefined) updateData.feed_kg = recordData.feed_kg;
    if (recordData.weight_kg !== undefined) updateData.weight_kg = recordData.weight_kg;
    if (recordData.egg_count !== undefined) updateData.egg_count = recordData.egg_count;
    if (recordData.vaccine_name !== undefined) updateData.vaccine_name = recordData.vaccine_name;

    await db.collection(collections.productionRecords).doc(recordId).update(updateData);

    const updated = await db.collection(collections.productionRecords).doc(recordId).get();
    const updatedData = updated.data();

    res.status(200).json({
      data: {
        id: recordId,
        ...updatedData
      },
      status: 200
    });
  } catch (error) {
    console.error("Update production record error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}

export async function deleteProductionRecord(req: AuthRequest, res: Response): Promise<void> {
  try {
    const recordId = req.params.recordId;
    const userId = req.user?.userId;

    // Verificar que el registro existe
    const recordDoc = await db.collection(collections.productionRecords).doc(recordId).get();

    if (!recordDoc.exists) {
      res.status(404).json({
        error: {
          message: "Registro no encontrado"
        },
        status: 404
      });
      return;
    }

    const existingRecord = recordDoc.data();

    // Verificar que el lote pertenece a una granja del usuario
    const batchDoc = await db.collection(collections.batches).doc(existingRecord?.batch_id).get();
    const batch = batchDoc.data();
    
    const farmDoc = await db.collection(collections.farms).doc(batch?.farm_id).get();
    const farm = farmDoc.data();

    if (!farmDoc.exists || farm?.user_id !== userId) {
      res.status(403).json({
        error: {
          message: "No tienes permiso para eliminar este registro"
        },
        status: 403
      });
      return;
    }

    await db.collection(collections.productionRecords).doc(recordId).delete();

    res.status(200).json({
      status: 200
    });
  } catch (error) {
    console.error("Delete production record error:", error);
    res.status(500).json({
      error: {
        message: "Error interno del servidor"
      },
      status: 500
    });
  }
}
