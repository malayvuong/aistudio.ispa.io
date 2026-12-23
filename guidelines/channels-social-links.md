# Feature Guideline: Channels and Social Links

Purpose
- Manage channel profiles and social links used to personalize generation outputs.

Ownership & Boundaries
- Owned paths: app/api/channels/*, app/api/social-links/*, lib/channels.ts, lib/social-links.ts, lib/hooks/useChannelProfiles.ts, app/dashboard/channels/*, app/dashboard/social/*
- Non-owned dependencies: lib/security/*, lib/prisma.ts

Entry Points / Public API
- API: GET/POST /api/channels, GET/PUT/DELETE /api/channels/[id]
- API: GET/POST /api/social-links, PUT/DELETE /api/social-links/[id]
- UI: /dashboard/channels, /dashboard/social

Data Flow (inputs/outputs)
- Inputs: channel name (required), defaultLanguage, defaultTone, defaultHashtags; social link type/url and optional channelIds
- Process: validate -> scope by userId -> Prisma CRUD -> normalize hashtags and social links
- Outputs: JSON with channel or link payloads

Invariants (must not break)
- Invariant: Channel name is required and unique per user.
- Invariant: channelId must belong to the authenticated user for update/delete.
- Invariant: Hashtags are normalized (strip #, split by comma/newline).
- Invariant: Social links are scoped to userId and optionally linked to channel profiles.

Do
- Use ApiPolicies.channels/socialLinks for allowed fields and rate limits.
- Normalize hashtags and social links consistently via lib/channels.ts and lib/social-links.ts.

Don't
- Don't allow cross-user access to channels or links.
- Don't bypass Prisma validation for uniqueness errors (P2002).

Operational Notes (deploy, env vars, cron/queue)
- Requires Prisma/Postgres (DATABASE_URL or DIRECT_URL).
- Rate limits are set by ApiPolicies.lightRateLimit.

When task changes rules (mandatory update steps)
- Update this guideline and AGENTS.md first if behavior/boundaries/rules change.
- Append a Rule Change Log entry with date, summary, and evidence.
- Move unverified assumptions to Open Questions.

Examples (short)
- POST /api/channels
```json
{
  "name": "Infinite Epic Waves",
  "defaultLanguage": "en",
  "defaultTone": "cinematic",
  "defaultHashtags": "#epic, #cinematic"
}
```
- POST /api/social-links
```json
{
  "type": "Spotify",
  "url": "https://open.spotify.com/...",
  "channelIds": ["uuid"]
}
```
