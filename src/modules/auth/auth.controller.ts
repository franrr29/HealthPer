import { Request, Response, NextFunction } from "express";
import { fromNodeHeaders } from "better-auth/node";
import registerDoc from "./auth.service";
import { loginDemo, loginUser, logoutSession, requestPasswordReset, resetPassword } from "./auth.login.service";
import { env } from "../../config/env";
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from "../../schemas/schema.auth";
import { forwardCookies } from "../../utils/forwardCookies";

export async function tryDemo(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (env.ALLOW_DEMO === false) {
      res.status(403).json({ success: false, message: "Demo mode is currently disabled" });
      return;
    }

    const { doctor, headers } = await loginDemo(fromNodeHeaders(req.headers));

    forwardCookies(res, headers);
    res.status(200).json({ success: true, message: "Welcome to the demo doctor", data: doctor });
  } catch (error) {
    next(error);
  }
}

export async function registerUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (env.ALLOW_REGISTER === false) {
      res.status(403).json({ success: false, message: "Registration is currently disabled" });
      return;
    }

    const { name, email, password } = registerSchema.parse(req.body);
    const registered = await registerDoc(name, email, password);

    res.status(201).json({ success: true, message: "Doctor registered successfully", data: registered });
  } catch (error) {
    next(error);
  }
}

export async function logginUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const { doctor, headers } = await loginUser(email, password, fromNodeHeaders(req.headers));

    forwardCookies(res, headers);
    res.status(200).json({ success: true, message: "Welcome back doctor", data: doctor });
  } catch (error) {
    next(error);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    forwardCookies(res, await logoutSession(fromNodeHeaders(req.headers)));
    res.status(200).json({ success: true, data: null, message: "Logout successful" });
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);

    await requestPasswordReset(email);

    // same answer whether or not the account exists
    res.status(200).json({ success: true, data: null, message: "If that account exists, a reset link is on its way" });
  } catch (error) {
    next(error);
  }
}

export async function updatePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { token, password } = resetPasswordSchema.parse(req.body);

    await resetPassword(token, password);

    res.status(200).json({ success: true, data: null, message: "Password updated" });
  } catch (error) {
    next(error);
  }
}
