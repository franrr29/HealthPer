import { Router } from "express";
import { forgotPassword, logginUser, logout, registerUser, tryDemo, updatePassword } from "./auth.controller";
import limiter, { emailLimiter } from "../../middleware/raterLimiter";

const router = Router();

router.post("/try-demo", limiter, tryDemo);
router.post("/register", limiter, registerUser);
router.post("/login", limiter, logginUser);
router.post("/logout", logout);
router.post("/forgot-password", emailLimiter, forgotPassword);
router.post("/reset-password", limiter, updatePassword);

export default router;
