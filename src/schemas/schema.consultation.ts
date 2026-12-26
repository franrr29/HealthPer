//Schema para verificar datos que guardo en transcript de base de datos

import { z } from "zod";
import { INPUT_LIMITS } from "../config/ai.config";


export const schemaConsult = z.object({
  patient_id: z.number().positive(),
  transcript: z.string().trim().min(1).max(INPUT_LIMITS.transcript).optional()
});

export const schemaConsultParams = z.object({
  id: z.coerce.number().positive()
});

//coerce convierte el string del url a num


export const schemaJobParams = z.object({
  jobId: z.string().max(64)
});

//PATCH ZOD para consultas:
export const schemaConsultPatch = z.object({
  transcript: z.string().trim().min(1).max(INPUT_LIMITS.transcript).optional(),
  edited_summary: z.string().trim().min(1).max(INPUT_LIMITS.summary).optional(),

  // "signed" is set only by the sign flow, never by a direct patch
  status: z.enum(["draft", "reviewed"]).optional()

}).refine(data => Object.keys(data).length > 0, {
  message: "At least one field is required"
});

//refine al final evita que llegue un body vacio sin campos