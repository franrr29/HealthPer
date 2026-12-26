import dotenv from "dotenv";
import path from "path";

dotenv.config({
  path: path.resolve(process.cwd(), ".env.test"),
});

// tests never touch a real redis
process.env.REDIS_URL = "";

// the last resort llm is another sdk: no test may reach google for real
jest.mock("@google/genai", () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: {
      generateContent: jest.fn().mockRejectedValue(Object.assign(new Error("gemini disabled in tests"), { status: 400 })),
    },
  })),
}));

// sign up sends a verification email: no test may reach resend
jest.mock("resend", () => ({
  Resend: jest.fn().mockImplementation(() => ({
    emails: { send: jest.fn().mockResolvedValue({ error: null }) },
  })),
}));

// .env may enable tracing: tests never send anything to langsmith
process.env.LANGSMITH_TRACING = "false";
