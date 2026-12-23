# Feature Guideline: API Guard and Rate Limits

Purpose
- Enforce API method checks, JSON validation, body size limits, and rate limiting.

Ownership & Boundaries
- Owned paths: lib/security/guard.ts, lib/security/policies.ts, lib/security/rateLimit.ts, lib/security/ip.ts
- Non-owned dependencies: lib/redis.ts, lib/auth/*, app/api/*

Entry Points / Public API
- Utility: withApiGuard(req, policy, handler)
- Policies: ApiPolicies in lib/security/policies.ts

Data Flow (inputs/outputs)
- Inputs: NextRequest, ApiPolicy
- Process: assert method/content-type/body size -> rate limit per IP/user -> auth + ensurePrismaUser -> allowed fields check -> handler
- Outputs: NextResponse JSON with { error, code } on failure

Invariants (must not break)
- Invariant: JSON endpoints must list allowedBodyFields in ApiPolicies when enforcing allowed fields.
- Invariant: Rate limit keys follow ratelimit:<policy>:<scope>:<subject>:<windowSeconds>.
- Invariant: Blocked subjects are stored under block:<subject> in Redis.
- Invariant: withApiGuard returns sanitized JSON errors with status codes.

Do
- Add or update ApiPolicies when adding new API routes or fields.
- Keep bodyMaxBytes aligned with expected payload sizes.

Don't
- Don't accept unexpected fields; withApiGuard should reject them.
- Don't bypass withApiGuard for new API routes without documented justification.

Operational Notes (deploy, env vars, cron/queue)
- Rate limit env vars: RATE_LIMIT_LIGHT_PER_HOUR, RATE_LIMIT_LIGHT_IP_PER_HOUR, RATE_LIMIT_GENERATE_PER_HOUR, RATE_LIMIT_GENERATE_IP_PER_HOUR, RATE_LIMIT_UNLOCK_PER_10MIN, RATE_LIMIT_UNLOCK_IP_PER_10MIN, RATE_LIMIT_VAULT_SAVE_PER_HOUR, RATE_LIMIT_VAULT_SAVE_IP_PER_HOUR.
- Optional sanity check: pnpm security:smoke.

When task changes rules (mandatory update steps)
- Update this guideline and AGENTS.md first if behavior/boundaries/rules change.
- Append a Rule Change Log entry with date, summary, and evidence.
- Move unverified assumptions to Open Questions.

Examples (short)
- Add a new policy entry in lib/security/policies.ts before creating a new API route.
