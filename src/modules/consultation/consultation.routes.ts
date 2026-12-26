//Todas las rutas relacionadas a las consultas que vienen del front, van hacia el controller y luego al service:

import { authMiddle } from "../../middleware/auth.middleware";
import { aiLimiter } from "../../middleware/raterLimiter";
import { Router } from "express";
import { aiQuota } from "../../middleware/aiQuota";
import { createConsultation, getConsultation, getConsultations, getPatientConsultations, patchConsultation,
         transcribeConsultation, summarizeConsultationController, editSummaryController,
         signConsultationController, previewSignatureController, getSummaryJobController } from "./consultation.controller";
import { uploadAudio } from "../../config/multer";



const router=Router ();

//Rutas para las consultas:

router.post ("/consultations",authMiddle, createConsultation);
router.get("/consultations", authMiddle, getConsultations);
router.get("/consultations/:id", authMiddle, getConsultation);
router.get("/patients/:id/consultations", authMiddle, getPatientConsultations);
router.patch("/consultations/:id", authMiddle, patchConsultation);
router.post ("/consultations/:id/transcribe", authMiddle, aiLimiter, aiQuota, uploadAudio.single ("audio"), transcribeConsultation);
router.post ("/consultations/:id/summarize", authMiddle, aiLimiter, aiQuota, summarizeConsultationController);
router.get ("/consultations/:id/summarize/:jobId", authMiddle, getSummaryJobController);
router.patch('/consultations/:id/summary',authMiddle, editSummaryController);
router.post('/consultations/:id/sign/preview', authMiddle, aiLimiter, aiQuota, previewSignatureController);
router.post('/consultations/:id/sign', authMiddle, aiLimiter, signConsultationController);



export default router;