import { traceRun } from "../tracing";
import { z } from "zod";
import { TOOL_LIMITS } from "../../../config/ai.config";
import * as consultationRepository from "../../consultation/consultation.repository";
import * as patientRepository from "../../patient/patient.repository";
import { retrieveRelevantChunks } from "../rag.service";
import type { ToolDefinition } from "../../../types/llm.types";

// set by the server from the session and the url: the model can never choose them
export interface ToolScope {
  doctorId: number;
  patientId: number;
}

interface PatientTool<T> {
  definition: ToolDefinition;
  schema: z.ZodType<T>;
  run: (scope: ToolScope, args: T) => Promise<unknown>;
}

function defineTool<T>(
  name: string,
  description: string,
  schema: z.ZodType<T>,
  run: (scope: ToolScope, args: T) => Promise<unknown>
): PatientTool<T> {
  return { definition: { name, description, parameters: z.toJSONSchema(schema, { io: "input" }) }, schema, run };
}

// every tool only reads
const TOOLS = [
  defineTool(
    "buscarEnHistorial",
    "Busca fragmentos de consultas firmadas del paciente relacionados con un tema.",
    z.object({ consulta: z.string().trim().min(1).max(300) }),
    async ({ patientId }, { consulta }) => (await retrieveRelevantChunks(patientId, consulta, 5)).map((chunk) => chunk.text)
  ),
  defineTool(
    "obtenerMemoriaPaciente",
    "Devuelve alergias, medicamentos actuales, enfermedades cronicas y resumen general del paciente.",
    z.object({}),
    async ({ doctorId, patientId }) => {
      const memory = await patientRepository.getMemoryByPatientIdAndDoctorId(patientId, doctorId);

      if (!memory) return "El paciente todavia no tiene memoria registrada.";

      const { chronic_diseases, allergies, medications, recurrent_symptoms, master_summary } = memory;

      return { chronic_diseases, allergies, medications, recurrent_symptoms, master_summary };
    }
  ),
  defineTool(
    "listarConsultas",
    "Lista las consultas del paciente, de la mas nueva a la mas vieja, con id, fecha, estado y titulo.",
    z.object({ limite: z.number().int().min(1).max(TOOL_LIMITS.maxListedConsultations).default(10) }),
    async ({ doctorId, patientId }, { limite }) => {
      const rows = await consultationRepository.list(doctorId, { limit: limite }, patientId);

      return rows.slice(0, limite).map(({ id, created_at, status, headline }) => ({ id, created_at, status, headline }));
    }
  ),
  defineTool(
    "obtenerResumenConsulta",
    "Devuelve el resumen de una consulta del paciente. El id sale de listarConsultas.",
    z.object({ consultaId: z.number().int().positive() }),
    async ({ doctorId, patientId }, { consultaId }) => {
      const consultation = await consultationRepository.getByIdAndDoctorId(consultaId, doctorId);

      // same answer for a missing one and one of another patient
      if (!consultation || consultation.patient_id !== patientId) return "No existe esa consulta para este paciente.";

      return {
        created_at: consultation.created_at,
        status: consultation.status,
        summary: consultation.edited_summary ?? consultation.ai_summary,
      };
    }
  ),
] as PatientTool<unknown>[];

export const TOOL_DEFINITIONS: ToolDefinition[] = TOOLS.map((tool) => tool.definition);

// mistakes of the model come back as text so it can correct itself
export function runTool(scope: ToolScope, name: string, rawArgs: string): Promise<string> {
    return traceRun({ name, type: "tool", inputs: { arguments: rawArgs }, toOutputs: (result) => ({ result }) }, () => executeTool(scope, name, rawArgs));
}

async function executeTool(scope: ToolScope, name: string, rawArgs: string): Promise<string> {
  const tool = TOOLS.find((candidate) => candidate.definition.name === name);

  if (!tool) return "Error: esa herramienta no existe.";

  let args: unknown;

  try {
    args = JSON.parse(rawArgs || "{}");
  } catch {
    return "Error: los argumentos no son JSON valido.";
  }

  const parsed = tool.schema.safeParse(args);

  if (!parsed.success) return "Error: argumentos invalidos.";

  const result = await tool.run(scope, parsed.data);

  return JSON.stringify(result).slice(0, TOOL_LIMITS.maxResultChars);
}
