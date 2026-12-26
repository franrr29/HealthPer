import { NextFunction, Request, Response } from "express";
import { env } from "../../config/env";
import { forwardCookies } from "../../utils/forwardCookies";
import { startGoogleSignIn } from "./auth.login.service";

export async function initiateGoogleAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { url, headers } = await startGoogleSignIn(`${env.FRONTEND_URL}/auth/callback`, `${env.FRONTEND_URL}/login`);

    // carries the oauth state cookie checked on the way back
    forwardCookies(res, headers);
    res.redirect(url);
  } catch (error) {
    next(error);
  }
}
