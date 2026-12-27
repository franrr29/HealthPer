//Rutas del endpoint del doctor para traer sus datos y mostrarlos en el dashboard:

import { Router } from "express";
import { authMiddle } from "../../middleware/auth.middleware";
import { getDoctorAiUsage, getDoctorData, getDoctorEvalReport, getDoctorInsights, getDoctorStatsById, getRecentActivity, getTopConditions } from "./doctors.controller";

const router= Router();

router.get("/me", authMiddle, getDoctorData);
router.get("/stats", authMiddle, getDoctorStatsById);
router.get("/insights", authMiddle, getDoctorInsights);
router.get("/ai-usage", authMiddle, getDoctorAiUsage);
router.get("/evals", authMiddle, getDoctorEvalReport);
router.get("/recent-activity", authMiddle, getRecentActivity);
router.get("/top-conditions", authMiddle, getTopConditions);

export default router;