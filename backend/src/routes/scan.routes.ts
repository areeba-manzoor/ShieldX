import { Router } from "express";
import {
  startScan,
  getScanHistoryController,
  getScanDetailsController,
} from "../controllers/scan.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

// All scan endpoints require a valid Supabase access token.
router.use(requireAuth);

router.post("/", startScan);
router.get("/history", getScanHistoryController);
router.get("/:scanId", getScanDetailsController);

export default router;