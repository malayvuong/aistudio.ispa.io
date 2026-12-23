# Feature Guideline: Music Prompt Generator

Purpose
- Generate AI music style prompts and explanations for users with channel defaults.

Ownership & Boundaries
- Owned paths: components/MusicGenerator.tsx, app/dashboard/tools/music/page.tsx, app/api/generate/music/route.ts, services/ai/providerService.ts, services/geminiService.ts, types.ts
- Non-owned dependencies: lib/vault/*, lib/channels.ts, lib/security/*, lib/prisma.ts, services/ai/*

Entry Points / Public API
- UI: /dashboard/tools/music (app/dashboard/tools/music/page.tsx)
- API: POST /api/generate/music
- Client helper: generateMusicPrompt in services/geminiService.ts
- Types: MusicInput, MusicResult in types.ts

Data Flow (inputs/outputs)
- Inputs: lyrics (optional), genres/vibes/instruments/vocals arrays, customContext, channelId, providerId
- Process: UI -> /api/generate/music -> withApiGuard -> vault unlock check -> channel profile fetch -> providerService.generateMusicPrompt -> persist GenerationHistory
- Outputs: { prompt, explanation } JSON

Invariants (must not break)
- Invariant: Lyrics are optional; empty or missing lyrics are allowed.
- Invariant: channelId is required and must belong to the authenticated user.
- Invariant: Vault must be unlocked and provider key must exist for providerId.
- Invariant: GenerationHistory is saved with feature MUSIC_PROMPT and status SUCCESS or FAILED.

Do
- Use ApiPolicies.generateMusic and withApiGuard for validation and rate limits.
- Normalize array inputs to strings and ignore invalid array payloads.

Don't
- Don't require lyrics or invent lyrics content.
- Don't bypass vault/session checks or use env keys directly.

Operational Notes (deploy, env vars, cron/queue)
- Requires Redis for vault session and rate limiting (REDIS_URL).
- Requires Prisma/Postgres (DATABASE_URL or DIRECT_URL).
- API route runs with runtime = "nodejs" and maxDuration = 60.

When task changes rules (mandatory update steps)
- Update this guideline and AGENTS.md first if behavior/boundaries/rules change.
- Append a Rule Change Log entry with date, summary, and evidence.
- Move unverified assumptions to Open Questions.

Examples (short)
- POST /api/generate/music
```json
{
  "lyrics": "",
  "genres": ["Pop", "R&B"],
  "vibes": ["Chill"],
  "instruments": ["Piano"],
  "vocals": ["Female Vocals"],
  "customContext": "Mid-tempo, warm, nostalgic",
  "channelId": "uuid",
  "providerId": "GOOGLE"
}
```
