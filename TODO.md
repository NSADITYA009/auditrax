# Remaining Tasks

## Phase: Assessment integration

- [x] Implement Job Tracking
  - [x] Fix `/api/assess/start/route.js` to create a Job document so `/api/ass/status` works reliably.
  - [ ] Align field naming (`created_at`/`createdAt`, `completedAt`/`completed_at`) with `src/app/api/assess/status/route.js` and `src/lib/models.js`.

- [ ] Store Assessment Results
  - [ ] Ensure `src/inngest/assessmentjob.js` persists all evaluation fields required by frontend.
  - [ ] Persist `evidence_used` into an Evidence-related field if available, otherwise store into `Evaluation` (fallback fields) for now.

- [ ] Integrate Assessments Frontend
  - [ ] Update `src/app/app/assessments/page.js` to use assessment APIs (list assessments + evaluations summary) and show real statuses.
  - [ ] Update `src/app/app/assessments/[controlId]/page.js` to fetch evaluation(s) for the current assessment + control id and render AI Summary/Findings/evidence from real data.
  - [ ] Update `src/lib/services.js` to stop using mock assessments for the above pages (remove fallback where appropriate).

- [ ] Test
  - [ ] Run `npm run lint` (if available)
  - [ ] Smoke test: create assessment → confirm `/api/assess/status` progress reaches completed → verify evaluations render in UI.
