# Auditrax — Local Development Setup

## Prerequisites

- **Node.js** v18+ and npm
- A terminal that supports two concurrent processes (or use two tabs)

---

## 1. Clone and install

```bash
git clone <your-repo-url>
cd auditrax
npm install
```

Installing dependencies with `npm install` may produce audit warnings or dependency conflicts in some environments. If this occurs, run the following command to automatically resolve known issues:
```bash
npm audit fix --force
```
Note: --force may apply breaking dependency updates, so review any changes before deploying to production.

---

## 2. Configure environment variables

Copy the example env file and fill in your values:

```bash
cp .env.local.example .env.local
```

Open `.env.local` and set the following:

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `NEXTAUTH_SECRET` / `AUTH_SECRET` | Secret for NextAuth session signing |
| `NEXTAUTH_URL` | `http://localhost:3000` |
| `NEXT_PUBLIC_BASE_URL` | `http://localhost:3000` |
| `OPENAI_API_KEY` | OpenAI API key |
| `PINECONE_API_KEY` | Pinecone API key |
| `PINECONE_INDEX_NAME` | Pinecone index name (e.g. `auditrax`) |
| `INNGEST_EVENT_KEY` | Inngest event key |
| `INNGEST_SIGNING_KEY` | Inngest signing key |
| `RESEND_API_KEY` | Resend API key (for transactional email) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |

> **Note:** Never commit `.env.local` to version control — it is already listed in `.gitignore`.

---

## 3. Run the development server

Open **two terminal windows** and run each command in its own window:

### Terminal 1 — Next.js dev server

```bash
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

### Terminal 2 — Inngest dev server

Inngest powers the background job queue (assessments, document processing, etc.). It must be running alongside Next.js.

```bash
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

The Inngest dev UI will be available at [http://localhost:8288](http://localhost:8288), where you can inspect and replay background jobs.

> **Why two servers?** The Next.js app exposes `/api/inngest` as a webhook endpoint. The Inngest CLI connects to that endpoint and handles job scheduling locally, replacing the cloud service during development.

---

## 4. Optional: run tests

### End-to-end tests (requires the dev server to be running)

```bash
npm run test:e2e
```

### Assessment workflow test (direct DB test, no server needed)

```bash
node test-assessment.js
```

---

## Project structure

```
auditrax/
├── src/
│   ├── app/          # Next.js App Router pages and API routes
│   ├── components/   # Shared UI components (shadcn/ui + custom)
│   ├── lib/          # Database connection, models, utilities
│   └── hooks/        # React hooks
├── proxy.js          # Next.js middleware (auth-protected routes)
├── e2e-test.js       # End-to-end test suite
└── test-assessment.js # Assessment workflow DB test
```

---

## Common issues

**`NEXTAUTH_SECRET` error on startup** — Make sure both `AUTH_SECRET` and `NEXTAUTH_SECRET` are set in `.env.local`; NextAuth v4 uses `NEXTAUTH_SECRET`.

**Inngest jobs not triggering** — Confirm the Inngest CLI is running and pointing at `http://localhost:3000/api/inngest`. Check the Inngest dev UI at [http://localhost:8288](http://localhost:8288) for errors.

**MongoDB connection failures** — Ensure your IP address is whitelisted in MongoDB Atlas under Network Access.

**Google OAuth redirect mismatch** — Add `http://localhost:3000/api/auth/callback/google` as an authorised redirect URI in your Google Cloud Console OAuth credentials.
