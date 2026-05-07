# Auditrax API

Backend service for Auditrax — AI-driven ISO/IEC 27001:2022 compliance platform.

## Stack

- Node.js 20+ (ES modules)
- Express 5
- MongoDB Atlas via Mongoose
- JWT auth (verifies tokens issued by NextAuth in the frontend)

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Copy the env template and fill in real values
cp .env.example .env
# Edit .env: paste your MongoDB Atlas connection string into MONGODB_URI

# 3. Run in dev mode (auto-restarts on file changes)
npm run dev
```

You should see:

```
[boot] connecting to database…
[db] connected to MongoDB
[boot] auditrax-api listening on http://localhost:4000
```

Test it:

```bash
curl http://localhost:4000/health
# → {"status":"ok","db":"connected","uptime_seconds":3,...}
```

## Folder structure

```
src/
├── config/       — env loader, DB connection
├── models/       — Mongoose schemas (one file per collection)
├── routes/       — Express route handlers
├── middleware/   — auth, role checks, error handling
├── services/     — business logic (Drive sync, RAG, LLM)
├── workers/      — background job processors
└── utils/        — small reusable helpers
```

## Scripts

- `npm run dev` — start with auto-reload (nodemon)
- `npm start` — production start

## Environment variables

See `.env.example` for the full list. Required:

- `MONGODB_URI` — MongoDB Atlas connection string
- `NEXTAUTH_SECRET` — must match the frontend's NEXTAUTH_SECRET
- `PORT` — defaults to 4000
- `CORS_ORIGIN` — frontend URL, defaults to http://localhost:3000
