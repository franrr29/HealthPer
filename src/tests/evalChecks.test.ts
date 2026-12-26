import { checkCase } from "../evals/checks";
import { MEMORY_CASES } from "../evals/cases";

const memoryCase = { ...MEMORY_CASES[0], feature: "memory" as const };

const memory = {
    chronic_diseases: ["Hipertension arterial", "Diabetes tipo 2"],
    allergies: ["PENICILINA"],
    medications: ["Losartán 50mg", "Insulina NPH"],
    recurrent_symptoms: [],
    master_summary: "",
};

describe("eval rules", () => {

    test("pass a correct answer regardless of case and accents", () => {
        expect(checkCase(memoryCase, memory)).toEqual([]);
    });

    test("report a lost allergy and a drug that should be gone", () => {
        const wrong = { ...memory, allergies: [], medications: [...memory.medications, "Metformina 850mg"] };

        expect(checkCase(memoryCase, wrong)).toEqual([
            'allergies: missing "penicilina"',
            'medications: must not contain "metformina"',
        ]);
    });
});
