# Auditrax — Teaching Team Test Guide

Visit the Auditrax platform here: </br>
[Auditrax Platform](https://auditrax.vercel.app/?utm_source=chatgpt.com)



## Test Account Credentials

Use the following administrator account to access the platform:

* **Email:** `admin@gmail.com`
* **Password:** `admin123`

---

## Getting Started

### 1. Sign In

Log in to the Auditrax platform using the credentials provided above.

### 2. Complete Onboarding

Follow the onboarding workflow to set up the platform:

* Create a new organisation
* Fill in the required organisation details
* Complete the initial setup process

---

## Upload Evidence Documents

### 3. Navigate to Evidence Hub

After onboarding is complete:

1. Open the **Evidence Hub**
2. Upload the provided document set prepared for testing </br>
  Test Documents: [Google Drive Folder](https://drive.google.com/drive/folders/1DESWxK59ss6el3VJZMvPTNwwR_YHYAsz?usp=sharing&utm_source=chatgpt.com)
3. Wait for all files to finish:

   * Processing
   * Chunking
   * Indexing

> **Important:** Do not start the audit until all uploaded documents have completed indexing successfully. 

---

## Run an Audit

### 4. Start Audit

Once all evidence documents are indexed:

1. Return to the **Dashboard**
2. Click **Start Audit**
3. Wait for the audit process to complete

The audit engine will analyse uploaded evidence against ISO 27001 controls and generate assessment results automatically.

---

## View Assessment Results

### 5. Inspect ISO 27001 Assessments

After the audit completes:

1. Navigate to the **Assessments** tab
2. View generated ISO 27001 control assessments
3. Click **View** on any control to inspect:

   * Assessment reasoning
   * Supporting evidence
   * Compliance gaps
   * Generated recommendations

---

## Additional Features Available for Testing

The following platform functionality is also available for exploration:

* **Organisation Management**

  * Update organisation details
  * Manage organisation settings

* **User Settings**

  * Update account preferences
  * Manage profile settings

* **Evidence Hub**

  * Upload and manage evidence files
  * Review indexed documents

* **Audit Dashboard**

  * Monitor audit progress
  * Review audit summaries and compliance status

---

## Notes

* Processing time may vary depending on document size and system load.
* Ensure all evidence files display a completed indexed status before starting the audit.
* Some assessments may take additional time to fully generate after audit execution begins.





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
