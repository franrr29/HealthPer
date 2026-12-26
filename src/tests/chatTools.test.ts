jest.mock("../modules/ai/embedding.service", () => require("./helpers/aiMocks").createEmbeddingServiceMock());

import app from "../app";
import { conexionDB } from "../config/db";
import { TOOL_LIMITS } from "../config/ai.config";
import { runTool } from "../modules/ai/tools/patientTools";
import { runToolLoop } from "../modules/ai/tools/toolLoop";
import type { ToolTurn } from "../types/llm.types";
import { createTestDoctor, deleteTestDoctors, TestDoctor } from "./helpers/auth.helper";
import { insertConsultation, insertPatient, SUMMARY } from "./helpers/db.helper";

describe("patient chat tools", () => {

    let doctor: TestDoctor;

    beforeAll(async () => {
        doctor = await createTestDoctor(app, "tools");
    });

    afterAll(async () => {
        await deleteTestDoctors([doctor.id]);
        await conexionDB.end();
    });

    test("cannot read a consultation of another patient", async () => {
        const patientId = await insertPatient(doctor.id, "Gina");
        const otherPatientId = await insertPatient(doctor.id, "Hugo");
        const otherId = await insertConsultation({ patientId: otherPatientId, doctorId: doctor.id, aiSummary: SUMMARY });

        const result = await runTool(
            { doctorId: doctor.id, patientId },
            "obtenerResumenConsulta",
            JSON.stringify({ consultaId: otherId, patientId: otherPatientId })
        );

        expect(result).toContain("No existe esa consulta");
    });

    test("stops a model that keeps asking for the same thing", async () => {
        const stubborn: ToolTurn = { content: null, toolCalls: [{ id: "1", name: "listarConsultas", arguments: "{}" }], totalTokens: 10 };
        const chatWithTools = jest.fn().mockResolvedValue(stubborn);
        const execute = jest.fn().mockResolvedValue("[]");

        await expect(runToolLoop({ provider: { chatWithTools }, messages: [], tools: [], execute })).rejects.toThrow();

        expect(chatWithTools).toHaveBeenCalledTimes(TOOL_LIMITS.maxRounds);
        expect(chatWithTools.mock.calls[TOOL_LIMITS.maxRounds - 1][2]).toBe(false);
        expect(execute).toHaveBeenCalledTimes(1);
    });
});
