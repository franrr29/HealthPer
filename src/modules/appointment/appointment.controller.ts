import type { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../../errors";
import { agendaQuerySchema, appointmentPatchSchema, idParamsSchema, newAppointmentSchema } from "../../schemas/schema.care";
import { buildVisitBrief, createAppointment, listAppointments, setAppointmentStatus } from "./appointment.service";

export async function getAppointments(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError("Unauthorized");

    const { from, to } = agendaQuerySchema.parse(req.query);

    res.status(200).json({ success: true, data: await listAppointments(req.user.id, from, to) });
  } catch (error) {
    next(error);
  }
}

export async function postAppointment(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError("Unauthorized");

    const data = await createAppointment(req.user.id, newAppointmentSchema.parse(req.body));

    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function patchAppointment(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError("Unauthorized");

    const { id } = idParamsSchema.parse(req.params);
    const { status } = appointmentPatchSchema.parse(req.body);
    await setAppointmentStatus(id, req.user.id, status);

    res.status(200).json({ success: true, data: null });
  } catch (error) {
    next(error);
  }
}

export async function postVisitBrief(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError("Unauthorized");

    const { id } = idParamsSchema.parse(req.params);

    res.status(200).json({ success: true, data: await buildVisitBrief(id, req.user.id) });
  } catch (error) {
    next(error);
  }
}
