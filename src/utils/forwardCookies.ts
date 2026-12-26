import { Response } from "express";

export function forwardCookies(res: Response, headers: Headers): void {
  for (const cookie of headers.getSetCookie()) {
    res.append("set-cookie", cookie);
  }
}
