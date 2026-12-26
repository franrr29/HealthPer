import { z } from "zod";
import { INPUT_LIMITS } from "../config/ai.config";

export const schemaSuggestedQuestions = z.object({
  transcript: z.string().trim().min(1, "Transcript is required").max(INPUT_LIMITS.transcript, "Transcript is too long"),
  patient_id: z.coerce.number().int().positive()
});

export const suggestedQuestionsAnswerSchema = z.object({
  questions: z.array(z.object({ question: z.string(), reason: z.string() }))
});
