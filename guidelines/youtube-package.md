# Feature Guideline: YouTube Package Generator

Purpose
- Produce YouTube titles, descriptions, tags, and image prompts for AI music releases, plus optional visuals.

Ownership & Boundaries
- Owned paths: components/dashboard/YouTubePackageTool.tsx, components/dashboard/CanvasPreview.tsx, app/dashboard/tools/youtube/page.tsx, app/api/generate/package/route.ts, app/api/generate/visuals/route.ts, services/ai/providerService.ts, services/geminiService.ts, types.ts
- Non-owned dependencies: lib/vault/*, lib/channels.ts, lib/security/*, lib/prisma.ts, lib/social-links.ts

Entry Points / Public API
- UI: /dashboard/tools/youtube (app/dashboard/tools/youtube/page.tsx)
- API: POST /api/generate/package, POST /api/generate/visuals
- Client helper: generatePackage and generateVisualAssets in services/geminiService.ts
- Types: SongInput, PackagingResult, VisualAssets in types.ts

Data Flow (inputs/outputs)
- Inputs: songName (required), stylePrompt, lyrics (optional), userDescription, visualPromptOverride, channelId, providerId, optional modelId
- Process: UI -> /api/generate/package -> withApiGuard -> vault check -> channel + social links -> create GenerationHistory (PROCESSING) -> providerService.generatePackage -> update history to SUCCESS/FAILED
- Outputs: tier, tierReasoning, youtubeTitle, youtubeDescription, tags, imagePrompt, generationId

Invariants (must not break)
- Invariant: songName is required.
- Invariant: channelId is required and must belong to the authenticated user.
- Invariant: Vault must be unlocked and provider key must exist for providerId.
- Invariant: GenerationHistory starts with status PROCESSING and updates to SUCCESS or FAILED.
- Invariant: Lyrics are optional; do not invent lyrics when empty.
- Invariant: imagePrompt should not include text overlay instructions (per schema guidance).
- Invariant: Visual generation requires image-capable providers; otherwise return PROVIDER_TEXT_ONLY.
- Invariant: Visuals history stores summarized image info, not full data URLs.

Do
- Pass channel defaults and social links into prompts so descriptions can include the follow block.
- Respect ApiPolicies.generatePackage allowed fields and payload size limits.

Don't
- Don't store full base64 image payloads in GenerationHistory.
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
- POST /api/generate/package
```json
{
  "songName": "Midnight Drive",
  "stylePrompt": "synthwave, cinematic, 90 BPM",
  "lyrics": "",
  "userDescription": "moody neon city ride",
  "visualPromptOverride": "",
  "channelId": "uuid",
  "providerId": "GOOGLE",
  "modelId": "gemini-3-pro-latest"
}
```
