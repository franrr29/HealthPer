import dotenv from "dotenv";
import path from "path";

dotenv.config({
  path: path.resolve(process.cwd(), ".env.test"),
});

// the last resort llm is another sdk: no test may reach google for real
jest.mock("@google/genai", () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: {
      generateContent: jest.fn().mockRejectedValue(Object.assign(new Error("gemini disabled in tests"), { status: 400 })),
    },
  })),
}));
