import { Router, type IRouter } from "express";
import {
  getProductionRecords,
  getProductionRecordsByBatch,
  createProductionRecord,
  updateProductionRecord,
  deleteProductionRecord
} from "../controllers/productionRecordController";
import { authenticateToken } from "../middleware/auth";
import { validateRequest } from "../validators";
import { createProductionRecordSchema, updateProductionRecordSchema } from "../validators";

const router: IRouter = Router();

router.use(authenticateToken);

router.get("/", getProductionRecords);
router.get("/batch/:batchId", getProductionRecordsByBatch);
router.post("/", validateRequest(createProductionRecordSchema), createProductionRecord);
router.put("/:recordId", validateRequest(updateProductionRecordSchema), updateProductionRecord);
router.delete("/:recordId", deleteProductionRecord);

export default router;

