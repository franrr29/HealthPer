// Valida y exporta variables de entorno al arrancar el servidor

import { z } from "zod";

export const serverSchema = z.object({
  // servidor
  PORT: z.coerce.number(),
   //coerce pasa de string a number
  // "test" incluido porque Jest fija NODE_ENV=test automaticamente antes de correr los tests,
  // y dotenv no pisa una variable que el proceso ya tiene seteada (no alcanza con .env.test)
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),

  // Base de datos
  DB_HOST: z.string(),
  DB_PORT: z.coerce.number(),
  DB_USER: z.string(),
  DB_PASSWORD: z.string().min(5),
  DB_NAME: z.string(),
  DB_CA_CERT: z.string().optional(),
  // free mysql plans allow few simultaneous connections
  DB_CONNECTION_LIMIT: z.coerce.number().int().positive().default(10),
  GOOGLE_CLIENT_ID: z.string(),
  GOOGLE_CLIENT_SECRET: z.string(),
  GROQ_API_KEY: z.string().min(10),
  GEMINI_API_KEY: z.string (). min (10),

  

  // Seguridad
  BETTER_AUTH_SECRET: z.string().min(32),
  // public url of this api, used for the google redirect and the email links
  BETTER_AUTH_URL: z.string().url(),
  ALLOW_REGISTER: z.enum(["true", "false"]).transform((value) => value === "true"),
  ALLOW_DEMO: z.enum(["true", "false"]).transform((value) => value === "true"),

  //ruta al front
  FRONTEND_URL: z.string().url(),


  // Resend API Key
  RESEND_API_KEY: z.string().min(10),

  // the resend.dev sender only delivers to the account owner; production needs a verified domain
  EMAIL_FROM: z.string().min(3).default("HealthPer <onboarding@resend.dev>"),


  // optional: enables the job queue. rediss:// for a tls connection
  REDIS_URL: z.string().optional(),
  // for hosts without a free worker process: the api runs the worker too
  // optional: sends the content of every ai call to langsmith. the sdk reads the other LANGSMITH_ variables itself
  LANGSMITH_TRACING: z.string().optional(),
  RUN_WORKER_IN_API: z.enum(["true", "false"]).default("false").transform((value) => value === "true"),

}).refine((data) => data.NODE_ENV !== "production" || Boolean(data.DB_CA_CERT), {
  message: "DB_CA_CERT is required in production",
  path: ["DB_CA_CERT"],
});

export const env = serverSchema.parse(process.env);