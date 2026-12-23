# Feature Guideline: Auth and Session

Purpose
- Authenticate users via Supabase and protect routes with session checks and captcha.

Ownership & Boundaries
- Owned paths: app/login/page.tsx, app/register/page.tsx, app/logout/route.ts, app/api/check-session/route.ts, app/api/turnstile/verify/route.ts, lib/supabase/*, lib/auth/*, components/auth/TurnstileWidget.tsx
- Non-owned dependencies: lib/security/*, lib/prisma.ts

Entry Points / Public API
- UI: /login, /register
- API: GET /api/check-session, POST /api/turnstile/verify, POST/GET /logout

Data Flow (inputs/outputs)
- Inputs: email/password, captcha token
- Process: login/register -> verify turnstile -> Supabase auth -> redirect to dashboard
- Outputs: authenticated session cookies or JSON error

Invariants (must not break)
- Invariant: Turnstile secret key is required for /api/turnstile/verify.
- Invariant: Login/register require captcha token before Supabase auth.
- Invariant: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set for Supabase clients.
- Invariant: Protected API routes call requireUser and ensurePrismaUser.

Do
- Use createSupabaseBrowserClient for client auth and createSupabaseServerClient for server.
- Keep secrets server-side; do not expose secret env vars to the client bundle.

Don't
- Don't bypass turnstile verification in login/register flows.
- Don't use Supabase without required env vars.

Operational Notes (deploy, env vars, cron/queue)
- Env vars: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY.
- Logout uses server-side Supabase signOut and redirects to /login.

When task changes rules (mandatory update steps)
- Update this guideline and AGENTS.md first if behavior/boundaries/rules change.
- Append a Rule Change Log entry with date, summary, and evidence.
- Move unverified assumptions to Open Questions.

Examples (short)
- POST /api/turnstile/verify
```json
{
  "token": "turnstile-token"
}
```
