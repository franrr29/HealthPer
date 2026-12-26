import { z } from "zod";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, MAX_SEARCH_LENGTH } from "../config/pagination.config";

const pageFields = {
  cursor: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
};

export const patientListQuerySchema = z.object({
  ...pageFields,
  search: z.string().trim().max(MAX_SEARCH_LENGTH).optional(),
});

export const consultationListQuerySchema = z.object({
  ...pageFields,
  // "pending" means anything not signed yet, listed oldest first
  status: z.enum(["draft", "reviewed", "signed", "pending"]).optional(),
});

export type PatientListQuery = z.infer<typeof patientListQuerySchema>;
export type ConsultationListQuery = z.infer<typeof consultationListQuerySchema>;
