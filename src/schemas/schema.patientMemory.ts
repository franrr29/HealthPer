import { z } from "zod";

// Valida la estructura de la memoria del paciente fusionada por la ia

export const patientMemorySchema = z.object({
    chronic_diseases: z.array(z.string()),
    allergies: z.array(z.string()),
    medications: z.array(z.string()),
    recurrent_symptoms: z.array(z.string()),
    master_summary: z.string()
});

export type PatientMemory = z.infer<typeof patientMemorySchema>;

const memoryList = z.array(z.string().max(500)).max(100);

// what the doctor reviewed and sends back when signing
export const signApprovalSchema = z.object({
    memory: z.object({
        chronic_diseases: memoryList,
        allergies: memoryList,
        medications: memoryList,
        recurrent_symptoms: memoryList,
        master_summary: z.string().max(5000)
    }),
    version: z.string().length(64)
});

export type SignApproval = z.infer<typeof signApprovalSchema>;