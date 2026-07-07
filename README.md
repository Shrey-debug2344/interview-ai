# Prepped — AI Mock Interview Platform

A full-stack mock interview app: upload your resume for tailored questions,
answer by voice or text, get AI scoring + feedback, do a live coding round,
and see a final report.

Inspired by the concept of ankurdotio's `interview-ai-yt` project (MERN + OpenAI
mock interview app) — this is an original implementation built from scratch,
not a copy of that repository's source.

## Stack
- **Backend**: Node.js, Express, MongoDB (Mongoose), OpenAI API, pdf-parse, multer
- **Frontend**: React (Vite), React Router, Axios, native Web Speech API for voice input
- **Coding round**: submitted JavaScript runs in a short-lived, guarded child Node process

## Features
1. **Resume-based questions** — upload a PDF resume; the backend extracts text and
   asks OpenAI to generate a tailored question set + skill summary.
2. **Live voice interview** — answer out loud using your browser's built-in speech
   recognition (Chrome/Edge), or type instead. No external speech API key needed.
3. **Text Q&A with AI scoring** — every answer gets a 0–10 score, feedback,
   strengths, and improvement suggestions from OpenAI.
4. **Coding round** — an AI-generated problem tailored to your role/skills, a code
   editor, a "Run" button that executes your JS and shows output, and an AI code
   review at submission time.
5. **Final report** — overall score, per-question breakdown, and a written summary.

## Getting started

### 1. Backend
```bash
cd backend
cp .env.example .env      # then fill in OPENAI_API_KEY and MONGO_URI
npm install
npm run dev                # or: npm start
```
The API runs on `http://localhost:5000` by default. You'll need:
- A MongoDB instance (local `mongod`, or a free MongoDB Atlas cluster)
- An OpenAI API key from https://platform.openai.com/api-keys

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` calls to the backend.

## Project structure
```
backend/
  server.js                  entry point
  src/
    config/db.js              MongoDB connection
    models/Interview.js        interview session schema
    middleware/upload.js       multer PDF upload
    services/
      openai.service.js        all OpenAI calls (questions, scoring, code review)
      resumeParser.js          PDF -> text
      codeExecutor.js          sandboxed JS execution
    controllers/               request handlers
    routes/                    Express routers
frontend/
  src/
    pages/                    Home, InterviewRoom, CodingRound, Results
    components/                Navbar, QuestionCard, VoiceRecorder, CodeEditor, ScoreBadge
    context/InterviewContext.jsx  shares interview state across pages
    api/client.js               axios instance
```

## Notes & limitations
- The code executor is a lightweight sandbox meant for a single-user demo/learning
  project. It is **not** hardened for public multi-tenant use — don't expose
  `/api/code/run` on the open internet without adding real containerized
  sandboxing (Docker, gVisor, Firecracker, etc.).
- Voice input relies on the browser's `SpeechRecognition` API, currently best
  supported in Chrome and Edge.
- Only PDF resumes are supported out of the box.
