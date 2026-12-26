import { Router } from "express";
import { initiateGoogleAuth } from "./auth.google.controller";
import limiter from "../../middleware/raterLimiter";

const router = Router();

router.get("/google", limiter, initiateGoogleAuth);

export default router;
