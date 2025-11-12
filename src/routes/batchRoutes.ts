import {IRouter, Router} from "express";
import { getBatches, createBatch, updateBatch, deleteBatch } from "../controllers/batchController";
import { authenticateToken } from "../middleware/auth";
import { validateRequest } from "../validators";
import { createBatchSchema, updateBatchSchema } from "../validators";

const router : IRouter = Router();

router.use(authenticateToken);

router.get("/", getBatches);
router.post("/", validateRequest(createBatchSchema), createBatch);
router.put("/:batchId", validateRequest(updateBatchSchema), updateBatch);
router.delete("/:batchId", deleteBatch);

export default router;

