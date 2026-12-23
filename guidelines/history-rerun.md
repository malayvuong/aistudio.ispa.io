# Feature Guideline: History and Rerun

Purpose
- Provide history of generations and allow rerunning past inputs.

Ownership & Boundaries
- Owned paths: app/api/history/*, app/dashboard/history/*, app/history/*, components/dashboard/history/RerunPanel.tsx, lib/rerun.ts
- Non-owned dependencies: lib/security/*, lib/prisma.ts, types.ts

Entry Points / Public API
- API: GET /api/history, GET /api/history/[id]
- UI: /dashboard/history, /dashboard/history/[id]
- Client storage: localStorage key rerun_payload via lib/rerun.ts

Data Flow (inputs/outputs)
- Inputs: optional query params page/pageSize/status/feature; rerun uses stored inputPayload
- Process: withApiGuard -> user-scoped Prisma queries -> summarize output -> rerun stores payload and routes to tool
- Outputs: list of history items or detailed history record with assets

Invariants (must not break)
- Invariant: History is scoped to the authenticated user.
- Invariant: status is one of SUCCESS, FAILED, PROCESSING; feature is one of YOUTUBE_PACKAGE, MUSIC_PROMPT, ALBUM_CONCEPT.
- Invariant: Rerun requires vault unlocked; payload is cleared after consumption.
- Invariant: Assets are returned with history detail (id, url, type).

Do
- Keep GenerationHistory creation in generation endpoints.
- Use storeRerunPayload/consumeRerunPayload for rerun flow.

Don't
- Don't expose other users' history or assets.
- Don't store rerun payloads outside localStorage.

Operational Notes (deploy, env vars, cron/queue)
- Requires Prisma/Postgres (DATABASE_URL or DIRECT_URL).
- Rate limits are set by ApiPolicies.history and ApiPolicies.historyItem.

When task changes rules (mandatory update steps)
- Update this guideline and AGENTS.md first if behavior/boundaries/rules change.
- Append a Rule Change Log entry with date, summary, and evidence.
- Move unverified assumptions to Open Questions.

Examples (short)
- GET /api/history?page=1&pageSize=20&feature=MUSIC_PROMPT
