import { z } from "zod";
import { DEFAULT_APPOINTMENT_MINUTES, MAX_AGENDA_RANGE_DAYS } from "../config/care.config";

const id = z.coerce.number().int().positive();

export const idParamsSchema = z.object({ id });

export const followUpQuerySchema = z.object({
  status: z.enum(["open", "done"]).default("open"),
});

export const newFollowUpSchema = z.object({
  patient_id: id,
  title: z.string().trim().min(1).max(500),
  category: z.enum(["checkup", "labs", "medication", "referral"]).default("checkup"),
  due_date: z.iso.date(),
});

export const followUpPatchSchema = z.object({
  status: z.enum(["open", "done"]),
});

export const agendaQuerySchema = z
  .object({ from: z.coerce.date(), to: z.coerce.date() })
  .refine(({ from, to }) => to > from && to.getTime() - from.getTime() <= MAX_AGENDA_RANGE_DAYS * 86_400_000, {
    message: "Invalid date range",
  });

export const newAppointmentSchema = z.object({
  patient_id: id,
  starts_at: z.coerce.date(),
  duration_min: z.number().int().min(5).max(240).default(DEFAULT_APPOINTMENT_MINUTES),
  reason: z.string().trim().min(1).max(200),
});

export const appointmentPatchSchema = z.object({
  status: z.enum(["scheduled", "completed", "cancelled"]),
});

export const visitBriefSchema = z.object({
  overview: z.string(),
  pending: z.array(z.string()),
  ask: z.array(z.string()),
});

export type AgendaQuery = z.infer<typeof agendaQuerySchema>;
export type VisitBrief = z.infer<typeof visitBriefSchema>;
