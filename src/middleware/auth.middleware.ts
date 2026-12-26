import { RequestHandler } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../config/auth";
import { forwardCookies } from "../utils/forwardCookies";

export const authMiddle: RequestHandler = async (req, res, next) => {
  try {
    const { headers, response } = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
      returnHeaders: true,
    });

    // an active session gets its cookie renewed here
    forwardCookies(res, headers);

    if (!response) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    req.user = { id: Number(response.user.id), email: response.user.email, role: String(response.user.role) };
    next();
  } catch (error) {
    next(error);
  }
};
