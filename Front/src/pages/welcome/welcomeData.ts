export const GITHUB_URL = "https://github.com/franrr29/HealthPer";

export const WAVE_HEIGHTS = [10, 18, 26, 14, 22, 28, 12, 20, 24, 16, 28, 10, 18, 26, 14, 22, 12, 20];
export const WAVE_SPEEDS = [1.1, 0.9, 1.3, 1, 0.8, 1.2];

export const HISTORY = [
  { label: "Blood pressure at diagnosis", value: "168/96" },
  { label: "Last visit", value: "145/88" },
  { label: "Target", value: "130/80" },
];

export const SEARCH_STEPS = [
  { title: "Notes are split", text: "Each signed visit becomes short, overlapping passages." },
  { title: "Searched by meaning", text: "Embeddings find related ideas, even in different words." },
  { title: "Searched by wording", text: "Full-text search catches exact drug names." },
  { title: "Merged and answered", text: "Both rankings are fused and the best passages reach the model." },
];

export const RULES = [
  { title: "Your patients only", text: "Each lookup filters by the signed-in doctor inside the SQL query." },
  { title: "Signed stays signed", text: "Signing runs in one transaction. Later edits are rejected." },
  { title: "Outages are expected", text: "AI calls retry with backoff, then fall back to a second model." },
];

export const DEMO_PATIENTS = [
  { name: "Emily Carter", reason: "High blood pressure, cough on first medication", visits: 2 },
  { name: "Marcus Bennett", reason: "Type 2 diabetes and cholesterol", visits: 3 },
  { name: "Sophie Nguyen", reason: "Anxiety with panic attacks", visits: 2 },
  { name: "Priya Raman", reason: "Migraine with aura", visits: 2 },
  { name: "Daniel Okafor", reason: "COPD and high blood pressure", visits: 2 },
];
