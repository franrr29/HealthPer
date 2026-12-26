# 🩺 HealthPer

A web app for doctors to record consultations, get them transcribed and summarized by AI, and keep a running memory of each patient's history that they can query in plain language.

## 🎬 Demo

**Live app:** [healthper.online](https://healthper.online) · **Try it without an account:** click **"Recruiter Preview"** on the login screen. It logs you in as a demo doctor with sample patients and consultations already loaded — no credentials needed. It's gated by an `ALLOW_DEMO` env flag on the backend, so it can be disabled without touching code.

## 🔄 Consultation Flow

The core workflow follows a multi-step pipeline from live audio to the patient's inbox:

1. **🎙️ Record** — The doctor starts a live recording. The system captures multi-speaker clinical audio in the browser.
2. **⏸️ Pause & Get Suggested Questions** — The doctor can pause at any point. The system analyzes the current conversation combined with the patient's full medical history and generates context-aware follow-up questions the doctor might want to ask.
3. **▶️ Resume** — The doctor resumes recording and continues the consultation. This pause/resume cycle can happen as many times as needed.
4. **⏹️ Stop & Transcribe** — When the consultation is complete, the doctor stops the recording. The audio is transcribed with Whisper (via Groq) preserving clinical terminology and speaker turns.
5. **📋 Summarize** — A structured clinical summary (chief complaint, symptoms, diagnosis, treatment, follow-up) is generated with gpt-oss-120b (Groq), falling back to gpt-oss-20b. The doctor can review and edit it before signing.
6. **📧 Deliver** — The signed summary is sent to the patient's inbox as a clear, plain-language email via Resend — without blocking the clinical workflow.

## ⚙️ What happens behind the scenes

- Signing a consultation locks it with a server-side timestamp and also updates two things in the same transaction: the transcript is chunked, embedded (Gemini) and indexed for retrieval, and the patient's long-term memory (chronic conditions, allergies, medications, recurring symptoms, master summary) is merged with the new summary through another LLM call. Both run inside the sign request today.
- Doctors can ask free-text questions about a patient's history through a chat widget; answers are grounded in a hybrid RAG pipeline (cosine similarity + MySQL FULLTEXT, combined with Reciprocal Rank Fusion) over that patient's indexed consultations.
- Auth supports email/password with password reset and email verification, Google sign in, and the one-click demo login described above.
- The dashboard shows pending signatures, recent activity, and the doctor's most common chronic conditions/allergies across all patients.

## 🧱 Stack

| Layer | Tech |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, TanStack Query, React Router v7, Tailwind CSS v4, Radix UI / shadcn, Motion (Framer Motion), Axios |
| **Backend** | Node.js, Express 5, TypeScript, Zod, Better Auth (database sessions, Google sign in) |
| **AI / LLMs** | Groq (gpt-oss-120b with gpt-oss-20b as fallback for summaries/chat/suggested questions, Whisper large-v3 for transcription), Google Gemini (`gemini-embedding-001` for embeddings) |
| **Database** | MySQL (`mysql2`) — hybrid retrieval via in-app cosine similarity + native MySQL FULLTEXT, no dedicated vector DB |
| **Email** | Resend (transactional email with patient-friendly summaries) |
| **Monitoring** | UptimeRobot (keep-alive ping for Render free tier) |
| **Deployment** | Render (backend), Vercel (frontend) |
| **Testing** | Jest, Supertest, ts-jest |

## 🏗️ Architecture

The backend is organized into domain modules (`auth`, `patient`, `doctor`, `consultation`, `email`, `ai`) instead of flat layer folders — each module keeps its controller, service and routes together. `ai/` is the exception: it has no routes of its own, it's internal infrastructure consumed by `consultation` (summaries, indexing, suggested questions) and `patient` (RAG chat).

**Auth flow:** Better Auth sessions stored in MySQL, sent in an httpOnly cookie (`sameSite=none` and `secure` in production, `lax` in development), with a required custom header on state-changing requests against CSRF. Sessions last 7 days, are extended while in use, and are revoked on sign out or password reset. The library is called from the `/auth/*` routes, so rate limits and feature flags apply to it.

**RAG pipeline:** when a consultation is signed, its transcript is split into chunks, embedded with Gemini, and stored in MySQL. When a doctor asks a question, the pipeline ranks chunks by cosine similarity and by MySQL FULLTEXT independently, fuses both rankings with Reciprocal Rank Fusion, and feeds the top chunks into the LLM prompt.

**Suggested questions:** when the doctor pauses the recording, the current partial transcript is sent along with the patient's stored medical history to the LLM. The model generates targeted follow-up questions that help the doctor cover diagnostic gaps — grounded in what was already discussed and what the patient's history suggests.

## 🧠 Technical decisions

**Hybrid RAG instead of vector-only search.** Pure embedding similarity misses exact clinical terms (drug names, specific wording a doctor used); keyword search misses paraphrased context. Reciprocal Rank Fusion combines both rankings without having to hand-tune a similarity weight. There's also no dedicated vector database — embeddings are stored as JSON in a MySQL column and cosine similarity is computed in the Node process, because retrieval is always scoped to one patient's chunks (a few dozen rows, not millions), so a separate vector store would be operational overhead for no real benefit at this scale.

**`doctor_id` baked into every query, not just the auth middleware.** Every patient/consultation lookup joins or filters on `doctor_id` directly in the SQL, instead of trusting a resource ID from the URL and checking ownership afterward. This is what the IDOR test in `patients.test.ts` actually verifies — that a doctor can't reach another doctor's patient by guessing an ID.

**Database sessions instead of stateless JWTs.** A session can be revoked at once, at the cost of one lookup per authenticated request.

**Patient memory is merged incrementally, not re-summarized from scratch.** Each signed consultation sends the previous `patient_memory` row plus the new summary to the LLM, which returns a merged version. This keeps the prompt (and the cost) roughly constant no matter how many consultations a patient accumulates, instead of growing with the full history every time.

**Context-aware suggested questions over generic templates.** Instead of showing a static list of follow-up questions, the system builds the prompt from the live transcript plus the patient's full history. This means the suggestions adapt to what has already been discussed and what the patient's background indicates — a patient with a history of hypertension gets different follow-ups than one with asthma.

## 🧪 Testing

Backend integration tests use Jest + Supertest against the actual Express app and a real MySQL database (a separate `healthper_test` DB via `.env.test`) — repositories aren't mocked, only the LLM/OpenAI client is, in the two suites that would otherwise hit Groq for real. Coverage includes:

- **Auth:** register, login, wrong password, nonexistent user, missing/invalid token
- **Patients:** CRUD, validation errors, and an explicit IDOR test (one doctor can't reach another doctor's patient)
- **Consultations:** signing (success, already-signed, missing summary, not found), editing the summary, generating the summary
- **Health check** and env sanity check

```bash
npm test
```

There are no frontend tests yet.

## 📌 Scope decisions

- **RBAC:** the schema already supports roles (`doctor`/`admin`) and the role is embedded in the JWT, but the MVP is single-role so enforcement isn't wired up yet — adding it is a middleware change, not a schema change.
- **Observability tables:** `ai_logs` (LLM cost/latency) and `audit_log` (action auditing) are defined in the schema and ready to receive data; wiring them up is next after deploy stabilizes.
- **Frontend tests:** not yet — backend coverage was prioritized first given the auth and IDOR surface area.

<details>
<summary><strong>🚀 Running it locally</strong></summary>

Requires Node.js and a running MySQL instance.

```bash
git clone https://github.com/franrr29/HealthPer.git
cd HealthPer
npm install
```

Create the database and load the schema:

```bash
mysql -u root -p -e "CREATE DATABASE healthper"
mysql -u root -p healthper < schema.sql
```

A database created before Better Auth needs `sql/001_better_auth.sql` run once instead. In Google Cloud Console, the authorized redirect URI is `<BETTER_AUTH_URL>/api/auth/callback/google`.

Create a `.env` file at the project root with:

```
PORT=
DB_HOST=
DB_PORT=
DB_USER=
DB_PASSWORD=
DB_NAME=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:4000
NODE_ENV=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GROQ_API_KEY=
GEMINI_API_KEY=
FRONTEND_URL=
ALLOW_REGISTER=
ALLOW_DEMO=
RESEND_API_KEY=
EMAIL_FROM=HealthPer <onboarding@resend.dev>
```

Run the backend:

```bash
npm run dev
```

In a separate terminal, set up the frontend:

```bash
cd Front
npm install
```

Create `Front/.env`:

```
VITE_API_URL=
```

Run it:

```bash
npm run dev
```

</details>

## 👤 Author

**Francisco Rodríguez** — [LinkedIn](https://www.linkedin.com/in/franrod-dev/) · [GitHub](https://github.com/franrr29)