import { Router } from "express";
import { register, login, me, resendVerification } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/resend-verification", resendVerification);
router.post("/login", login);
router.get("/me", requireAuth, me);

export default router;