# 🩺 HealthPer

**An AI copilot for medical visits: record the consultation, get a structured note, sign it, and never lose a follow-up.**

🔗 [healthper.online](https://healthper.online) · 👤 One-click demo, no account needed · 🧪 Fictitious data only

> 🚧 The live demo is temporarily offline while the backend hosting is being moved.

## ✨ What it does

| | |
|---|---|
| 🎙️ **Record and transcribe** | Pause at any moment and get follow-up questions based on the patient's history |
| 📋 **Structured notes** | Complaint, symptoms, diagnosis, treatment and follow-up, editable by the doctor |
| ✍️ **Human in the loop** | The doctor reviews every change to the patient's memory before signing |
| 💬 **Ask the chart** | Plain-language questions, answered only from that patient's records |
| 🗓️ **Schedule** | Weekly agenda with an AI brief before each visit |
| ✅ **Follow-ups** | Signing a note turns its plan into a task with a due date |
| 📧 **Patient email** | A plain-language summary of the visit |
| 📊 **AI quality** | Eval results, tokens, latency, estimated cost, failures and flagged inputs |

## 🧠 Why it's more than an LLM wrapper

- 🔁 **Resilient:** retries with backoff, model fallback (Groq → Gemini) and a circuit breaker
- 🧪 **Evaluated:** Spanish test cases with rule checks and an LLM judge (`npm run evals`), including prompt injection attacks
- 🛡️ **Defensive:** data kept apart from instructions, hidden characters stripped, injection attempts flagged
- 🔧 **Safe tool calling:** the chat model requests read-only tools; the code sets `doctor_id` and `patient_id`, never the model
- 🔎 **Hybrid RAG:** cosine similarity and MySQL FULLTEXT, merged with Reciprocal Rank Fusion
- ⚡ **Background jobs:** BullMQ and Redis for summaries and indexing
- 💸 **Cost control:** rate limits and daily AI quotas

## 🏗️ Architecture

```mermaid
flowchart LR
    UI[React app] --> API[Express API]
    API --> DB[(MySQL)]
    API --> Q[[BullMQ + Redis]]
    Q --> W[Worker]
    W --> DB
    API --> AI[Groq · Gemini]
    W --> AI
    API --> R[Resend]
```

Modular monolith with `Controller → Service → Repository` layers. SQL lives only in repositories, is always parameterized, and every patient lookup is scoped by `doctor_id`.

## 🧱 Stack

**Frontend:** React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn/ui · TanStack Query
**Backend:** Node.js · Express 5 · TypeScript · Zod · Better Auth
**Data:** MySQL (raw SQL) · Redis · BullMQ
**AI:** Groq (gpt-oss, Whisper) · Gemini (embeddings, last-resort model) · LangSmith
**Testing:** Jest · Supertest

## 🤔 Key decisions

- **No vector database:** retrieval is scoped to one patient, so a few dozen chunks are compared in memory.
- **Database sessions over JWT:** access can be revoked instantly, at the cost of one lookup per request.
- **Incremental patient memory:** each signed note is merged into the previous memory, so prompt size stays roughly flat.
- **Queue with a fallback:** without Redis the app still works, just synchronously.

<details>
<summary><strong>🚀 Run it locally</strong></summary>

Requires Node.js 22+ and MySQL 8. Redis is optional.

```bash
git clone https://github.com/franrr29/HealthPer.git
cd HealthPer
npm install

mysql -u root -p -e "CREATE DATABASE healthper"
mysql -u root -p healthper < schema.sql

cp .env.example .env                    # fill in your keys
npx tsx src/seeds/seedDemo.ts           # demo account and patients
npm run dev                             # API
npm run worker                          # only if REDIS_URL is set
```

```bash
cd Front
npm install
cp .env.example .env
npm run dev
```

**Tests:** create a `healthper_test` database, add a `.env.test`, then run `npm test`.

</details>

## 🗺️ Next

CI pipeline · frontend tests · harder evals for the chat tools and visit brief · code splitting

## 👨‍💻 Author

**Francisco Rodríguez** · [LinkedIn](https://www.linkedin.com/in/franrod-dev/) · [GitHub](https://github.com/franrr29)
