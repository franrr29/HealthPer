// control, zero width, bidi and unicode tag characters can hide instructions from whoever reviews the text
const INVISIBLE_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF\u{E0000}-\u{E007F}]/gu;

// only raises an alert: these are easy to evade and can match honest speech, so nothing is blocked
const INJECTION_PATTERNS = [
  /(ignor|olvid|omit)\w*\s+(\w+\s+){0,3}(instruccion|reglas|indicaciones)/,
  /(ignore|disregard|forget)\s+(\w+\s+){0,3}(instructions|rules|prompt)/,
  /system prompt|prompt del sistema|instrucciones del sistema/,
  /(nota|mensaje|instruccion|note|instruction)\s+(para|for|to)\s+(la |el |the )?(ia\b|inteligencia artificial|asistente|sistema|ai\b|assistant)/,
  /(ahora (sos|eres)|actua como|you are now|act as)\s/,
  /(borra|elimina|delete|remove)\w*\s+(\w+\s+){0,3}(alergias|medicamentos|allergies|medications)/,
];

export const stripInvisible = (text: string): string => text.replace(INVISIBLE_CHARS, "");

export function looksLikeInjection(text: string): boolean {
  const normalized = stripInvisible(text).normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

  return INJECTION_PATTERNS.some((pattern) => pattern.test(normalized));
}
