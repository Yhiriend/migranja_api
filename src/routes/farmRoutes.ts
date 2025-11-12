import {IRouter, Router} from "express";
import { getFarms, createFarm, updateFarm, deleteFarm } from "../controllers/farmController";
import { authenticateToken } from "../middleware/auth";
import { validateRequest } from "../validators";
import { createFarmSchema, updateFarmSchema } from "../validators";

const router: IRouter = Router();

router.use(authenticateToken);

router.get("/", getFarms);
router.post("/", validateRequest(createFarmSchema), createFarm);
router.put("/:farmId", validateRequest(updateFarmSchema), updateFarm);
router.delete("/:farmId", deleteFarm);

export default router;

