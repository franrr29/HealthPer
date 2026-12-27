import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./config/auth";
import authRouter from "./modules/auth/auth.routes";
import googleAuthRouter from "./modules/auth/auth.google.routes";
import { errorHandler } from "./middleware/errorHandler";
import { csrfProtection } from "./middleware/csrfProtection";
import patientRouter from "./modules/patient/patient.routes";
import consultationRouter from "./modules/consultation/consultation.routes";
import doctorRouter from "./modules/doctor/doctor.routes";
import { env } from "./config/env";
import emailRouter from "./modules/email/email.routes";
import suggestedQuestionsRouter from "./modules/questions/suggestedQuestions.routes";
import followUpRouter from "./modules/followUp/followUp.routes";
import appointmentRouter from "./modules/appointment/appointment.routes";


const app = express();
app.set('trust proxy', 1);

// Seguridad: headers HTTP
app.use(helmet());

// Middlewares globales
app.use (cookieParser());

// the only library endpoints open to the browser: the rest goes through /auth
const authHandler = toNodeHandler(auth);
app.get("/api/auth/callback/google", authHandler);
app.get("/api/auth/verify-email", authHandler);

app.use(express.json());
app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true
}));
app.use(csrfProtection);

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
  });
});

// Rutas
app.use("/auth", authRouter);
app.use("/auth", googleAuthRouter);
app.use("/patients", patientRouter);
app.use("/", consultationRouter);
app.use("/doctor", doctorRouter);
app.use("/follow-ups", followUpRouter);
app.use("/appointments", appointmentRouter);
app.use("/", emailRouter);
app.use("/consultations", suggestedQuestionsRouter);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use(errorHandler);

export default app;