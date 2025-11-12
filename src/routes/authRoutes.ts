import {IRouter, Router} from "express";
import { login, register } from "../controllers/authController";
import { validateRequest } from "../validators";
import { loginSchema, registerSchema } from "../validators";

const router: IRouter = Router();

router.post("/login", validateRequest(loginSchema), login);
router.post("/register", validateRequest(registerSchema), register);

export default router;

