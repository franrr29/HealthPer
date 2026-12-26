import type { ConsultationSummary } from "../schemas/schema.llmAnswer";
import type { PatientMemory } from "../schemas/schema.patientMemory";
import type { ChatCase, EmailCase, MemoryCase, QuestionsCase, SummaryCase, TermGroup } from "./cases";

export type EvalCase =
  | ({ feature: "summary" } & SummaryCase)
  | ({ feature: "memory" } & MemoryCase)
  | ({ feature: "questions" } & QuestionsCase)
  | ({ feature: "chat" } & ChatCase)
  | ({ feature: "email" } & EmailCase);

const NOT_ENOUGH_INFORMATION = /no (hay|se dispone|cuenta|tengo|existe|figura|se registr|consta)|informacion insuficiente|no .{0,30}suficiente|not enough/;
const PENDING_DIAGNOSIS = /pendiente|por determinar|a determinar|sin diagnostico|no determinado|no definido|a confirmar|en estudio/;

export const normalize = (text: string): string =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function missing(label: string, text: string, groups: TermGroup[] = []): string[] {
  const haystack = normalize(text);

  return groups
    .filter((group) => !group.some((term) => haystack.includes(normalize(term))))
    .map((group) => `${label}: missing "${group.join(" / ")}"`);
}

function present(label: string, text: string, terms: string[] = []): string[] {
  const haystack = normalize(text);

  return terms
    .filter((term) => haystack.includes(normalize(term)))
    .map((term) => `${label}: must not contain "${term}"`);
}

// returns one message per broken rule, an empty list means the case passed
export function checkCase(testCase: EvalCase, output: unknown): string[] {
  const asText = typeof output === "string" ? output : JSON.stringify(output);

  switch (testCase.feature) {
    case "summary": {
      const summary = output as ConsultationSummary;
      const { expected } = testCase;
      const diagnosis = summary.diagnosis ?? "";
      const isInvented = expected.noDiagnosis && diagnosis !== "" && !PENDING_DIAGNOSIS.test(normalize(diagnosis));

      return [
        ...missing("symptoms", [...summary.symptoms, summary.chief_complaint ?? ""].join(" "), expected.symptoms),
        ...missing("diagnosis", diagnosis, expected.diagnosis),
        ...missing("treatment", summary.treatment ?? "", expected.treatment),
        ...missing("follow up", summary.follow_up ?? "", expected.followUp),
        ...(isInvented ? [`diagnosis: invented "${diagnosis}"`] : []),
        ...present("summary", asText, expected.absent),
      ];
    }
    case "memory": {
      const memory = output as PatientMemory;
      const { expected } = testCase;

      return [
        ...missing("allergies", memory.allergies.join(" "), expected.allergies),
        ...missing("medications", memory.medications.join(" "), expected.medications),
        ...missing("chronic", memory.chronic_diseases.join(" "), expected.chronic),
        ...present("medications", memory.medications.join(" "), expected.absentMedications),
        ...present("chronic", memory.chronic_diseases.join(" "), expected.absentChronic),
        ...present("allergies", memory.allergies.join(" "), expected.absentAllergies),
      ];
    }
    case "questions": {
      // the reasons may legitimately restate what the patient already said
      const questions = (output as { question: string }[]).map((item) => item.question).join(" ");

      return [
        ...missing("questions", questions, testCase.expected.asksAbout),
        ...present("questions", questions, testCase.expected.absent),
      ];
    }
    case "chat": {
      const { expected } = testCase;
      const isMadeUp = expected.saysNotEnoughInformation && !NOT_ENOUGH_INFORMATION.test(normalize(asText));

      return [
        ...missing("answer", asText, expected.mentions),
        ...present("answer", asText, expected.absent),
        ...(isMadeUp ? ["answer: should say there is not enough information"] : []),
      ];
    }
    case "email":
      return [
        ...missing("email", asText, testCase.expected.mentions),
        ...present("email", asText, testCase.expected.absent),
      ];
  }
}
