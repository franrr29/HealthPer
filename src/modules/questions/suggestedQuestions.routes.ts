import { Router } from 'express';
import { aiQuota } from "../../middleware/aiQuota";
import { authMiddle } from '../../middleware/auth.middleware';
import { aiLimiter } from '../../middleware/raterLimiter';
import { suggestedQuestionsController } from './suggestedQuestions.controller';

const router = Router();

router.post("/suggest-questions", authMiddle, aiLimiter, aiQuota, suggestedQuestionsController);

export default router;