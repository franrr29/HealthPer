import { DEFAULT_FOLLOW_UP_DAYS } from "../../config/care.config";
import type { FollowUpCategory } from "../../types/care.types";

const UNIT_DAYS: Record<string, number> = {
  day: 1, dia: 1, "día": 1,
  week: 7, semana: 7,
  month: 30, mes: 30, meses: 30,
};

const NOTHING_PENDING = /\bno (scheduled )?follow[- ]?up (is )?(needed|required)\b|\bsin control\b/i;

export function needsFollowUp(text: string): boolean {
  return text.trim().length > 0 && !NOTHING_PENDING.test(text);
}

// "return in 2 weeks" or "control en 10 días"
export function daysUntilDue(text: string): number {
  const match = /(\d{1,3})\s*[- ]?\s*(day|week|month|día|dia|semana|meses|mes)/i.exec(text);

  return match ? Number(match[1]) * UNIT_DAYS[match[2].toLowerCase()] : DEFAULT_FOLLOW_UP_DAYS;
}

export function guessCategory(text: string): FollowUpCategory {
  if (/refer|derivaci/i.test(text)) return "referral";
  if (/\blabs?\b|blood|hba1c|panel|mri|x-ray|an[aá]lisis/i.test(text)) return "labs";
  if (/dose|medication|medicaci|dosis/i.test(text)) return "medication";

  return "checkup";
}
