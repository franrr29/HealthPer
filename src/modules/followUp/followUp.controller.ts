import type { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../../errors";
import { followUpPatchSchema, followUpQuerySchema, idParamsSchema, newFollowUpSchema } from "../../schemas/schema.care";
import { createFollowUp, listFollowUps, setFollowUpStatus } from "./followUp.service";

export async function getFollowUps(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError("Unauthorized");

    const { status } = followUpQuerySchema.parse(req.query);

    res.status(200).json({ success: true, data: await listFollowUps(req.user.id, status) });
  } catch (error) {
    next(error);
  }
}

export async function postFollowUp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError("Unauthorized");

    const data = await createFollowUp(req.user.id, newFollowUpSchema.parse(req.body));

    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function patchFollowUp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError("Unauthorized");

    const { id } = idParamsSchema.parse(req.params);
    const { status } = followUpPatchSchema.parse(req.body);
    await setFollowUpStatus(id, req.user.id, status);

    res.status(200).json({ success: true, data: null });
  } catch (error) {
    next(error);
  }
}
