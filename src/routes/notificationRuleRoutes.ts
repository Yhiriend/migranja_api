import { Router, type IRouter } from "express";
import {
  getNotificationRules,
  createNotificationRule,
  updateNotificationRule,
  deleteNotificationRule
} from "../controllers/notificationRuleController";
import { authenticateToken } from "../middleware/auth";
import { validateRequest } from "../validators";
import { createNotificationRuleSchema, updateNotificationRuleSchema } from "../validators";

const router : IRouter = Router();

router.use(authenticateToken);

router.get("/", getNotificationRules);
router.post("/", validateRequest(createNotificationRuleSchema), createNotificationRule);
router.put("/:ruleId", validateRequest(updateNotificationRuleSchema), updateNotificationRule);
router.delete("/:ruleId", deleteNotificationRule);

export default router;

