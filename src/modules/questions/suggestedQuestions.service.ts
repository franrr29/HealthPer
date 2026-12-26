import { getPatientByID, getPatientMemoryService } from '../patient/patient.service';
import { QUESTIONS_SYSTEM_PROMPT, buildSuggestedQuestionsPrompt, formatPatientMemoryForPrompt } from '../ai/prompt.service';
import { getLLMProvider } from '../ai/llm.factory';
import { trackAi } from '../ai/aiContext';
import { suggestedQuestionsAnswerSchema } from '../../schemas/schema.questions';


export async function generateSuggestedQuestionsService(transcript: string, patient_id: number, doctor_id: number) {

    const patient = await getPatientByID(doctor_id, patient_id);

    const patientMemory = await getPatientMemoryService(patient_id, doctor_id);

    const prompt = buildSuggestedQuestionsPrompt(transcript, formatPatientMemoryForPrompt(patientMemory));

    const { questions } = await trackAi("questions", doctor_id, () =>
        getLLMProvider().generateJSON(prompt, QUESTIONS_SYSTEM_PROMPT, suggestedQuestionsAnswerSchema)
    );

    return questions;
}
