# Feature Guideline: Prisma Data Layer

Purpose
- Define and access the data model for users, generation history, assets, and vault secrets.

Ownership & Boundaries
- Owned paths: prisma/schema.prisma, prisma/migrations/*, lib/prisma.ts
- Non-owned dependencies: app/api/*, lib/auth/*, lib/vault/*

Entry Points / Public API
- Prisma client: lib/prisma.ts
- Prisma schema: prisma/schema.prisma

Data Flow (inputs/outputs)
- Inputs: API route data -> Prisma client
- Process: Prisma reads/writes Postgres tables
- Outputs: records for users, history, assets, provider secrets, channels, social links

Invariants (must not break)
- Invariant: User.id is Supabase Auth ID and must be provided (no default).
- Invariant: GenerationHistory.feature uses GenerationFeature enum; status is stored as string.
- Invariant: UserProviderSecret is unique per userId + provider.
- Invariant: ChannelProfile is unique per userId + name.
- Invariant: Asset records reference GenerationHistory and store URL + type.

Do
- Use lib/prisma.ts for all Prisma access.
- Run Prisma migrations for schema changes.

Don't
- Don't create new Prisma clients in route files.
- Don't change schema without updating migrations.

Operational Notes (deploy, env vars, cron/queue)
- Requires DATABASE_URL or DIRECT_URL.
- Prisma scripts: pnpm db:generate, pnpm db:migrate:dev, pnpm db:migrate:deploy, pnpm db:push, pnpm db:check.

When task changes rules (mandatory update steps)
- Update this guideline and AGENTS.md first if behavior/boundaries/rules change.
- Append a Rule Change Log entry with date, summary, and evidence.
- Move unverified assumptions to Open Questions.

Examples (short)
- Use Prisma client:
```ts
import { prisma } from "@/lib/prisma";
const rows = await prisma.generationHistory.findMany({ where: { userId } });
```
