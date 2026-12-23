# Feature Guideline: Album Concept Generator

Purpose
- Generate album concepts, track prompts, and packaging guidance for a channel profile.

Ownership & Boundaries
- Owned paths: components/AlbumGenerator.tsx, app/dashboard/tools/album/page.tsx, app/api/generate/album/route.ts, services/ai/providerService.ts, services/geminiService.ts, types.ts
- Non-owned dependencies: lib/vault/*, lib/channels.ts, lib/security/*, lib/prisma.ts, lib/social-links.ts

Entry Points / Public API
- UI: /dashboard/tools/album (app/dashboard/tools/album/page.tsx)
- API: POST /api/generate/album
- Related API: POST /api/generate/visuals (album art generation)
- Client helper: generateAlbum and generateVisualAssets in services/geminiService.ts
- Types: AlbumInput, AlbumResult in types.ts

Data Flow (inputs/outputs)
- Inputs: subject, musicalElements, trackCount, tier, optional vocalTrackNumber, channelId, providerId
- Process: UI -> /api/generate/album -> withApiGuard -> vault check -> channel + social links -> providerService.generateAlbum -> persist GenerationHistory
- Outputs: albumTitle, albumPrompt, tracks, youtubeDescription, tags, imagePrompt

Invariants (must not break)
- Invariant: subject is required; trackCount must be a positive integer; tier must be 1-6.
- Invariant: vocalTrackNumber, if present, must be between 0 and trackCount.
- Invariant: channelId is required and must belong to the authenticated user.
- Invariant: Vault must be unlocked and provider key must exist for providerId.
- Invariant: GenerationHistory is saved with feature ALBUM_CONCEPT and status SUCCESS or FAILED.
- Invariant: Visual generation requires an image-capable provider; otherwise return PROVIDER_TEXT_ONLY.

Do
- Validate inputs as in app/api/generate/album/route.ts.
- Include channel defaults and social links in the prompt input.

Don't
- Don't generate visuals when provider capabilities mark image support as false.
- Don't store provider keys or vault passphrases outside the vault flow.

Operational Notes (deploy, env vars, cron/queue)
- Requires Redis for vault session and rate limiting (REDIS_URL).
- Requires Prisma/Postgres (DATABASE_URL or DIRECT_URL).
- API route runs with runtime = "nodejs" and maxDuration = 60.

When task changes rules (mandatory update steps)
- Update this guideline and AGENTS.md first if behavior/boundaries/rules change.
- Append a Rule Change Log entry with date, summary, and evidence.
- Move unverified assumptions to Open Questions.

Examples (short)
- POST /api/generate/album
```json
{
  "subject": "Neon City Dreams",
  "musicalElements": "synth pads, punchy drums, airy vocals",
  "trackCount": 8,
  "tier": 3,
  "vocalTrackNumber": 2,
  "channelId": "uuid",
  "providerId": "GOOGLE"
}
```
