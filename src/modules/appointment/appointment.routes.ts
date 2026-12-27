import { Router } from "express";
import { aiQuota } from "../../middleware/aiQuota";
import { authMiddle } from "../../middleware/auth.middleware";
import { aiLimiter } from "../../middleware/raterLimiter";
import { getAppointments, patchAppointment, postAppointment, postVisitBrief } from "./appointment.controller";

const router = Router();

router.get("/", authMiddle, getAppointments);
router.post("/", authMiddle, postAppointment);
router.patch("/:id", authMiddle, patchAppointment);
router.post("/:id/brief", authMiddle, aiLimiter, aiQuota, postVisitBrief);

export default router;
