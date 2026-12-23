# Feature Guideline: Provider Key Vault

Purpose
- Encrypt, store, and unlock AI provider keys for use in generation endpoints.

Ownership & Boundaries
- Owned paths: lib/crypto/vault.ts, lib/vault/session.ts, lib/vault/providers.ts, app/api/vault/*, app/dashboard/vault/unlock/page.tsx, app/dashboard/settings/providers/page.tsx, lib/hooks/useVaultStatus.ts
- Non-owned dependencies: lib/redis.ts, lib/security/*, lib/prisma.ts, services/ai/capabilities.ts

Entry Points / Public API
- API: POST /api/vault/provider/save, POST /api/vault/unlock, POST /api/vault/lock, GET /api/vault/status
- UI: /dashboard/settings/providers, /dashboard/vault/unlock
- Client hook: useVaultStatus in lib/hooks/useVaultStatus.ts

Data Flow (inputs/outputs)
- Inputs: providerId, providerKey, vaultPassphrase
- Process: save -> encryptSecret -> upsert userProviderSecret; unlock -> decryptSecret for each provider -> set Redis session -> set sid cookie
- Outputs: JSON { ok: true } or status payload with initializedProviders, unlocked, expiresAt, capabilities

Invariants (must not break)
- Invariant: Provider keys are stored only encrypted (AES-256-GCM + scrypt).
- Invariant: Decrypted keys are cached only in Redis under sess:<sid>:providers with 8h TTL.
- Invariant: Vault unlock requires a valid passphrase and authenticated user.
- Invariant: Vault status returns initializedProviders and capability map.
- Invariant: Invalid passphrases contribute to abuse tracking and blocking in Redis.

Do
- Use normalizeProviderId for provider selection.
- Return REDIS_UNAVAILABLE when Redis is required but unavailable.

Don't
- Don't log provider keys or vault passphrases.
- Don't store decrypted keys in Prisma or client storage.

Operational Notes (deploy, env vars, cron/queue)
- Requires REDIS_URL, DATABASE_URL or DIRECT_URL.
- Unlock rate limits and block thresholds are controlled by ApiPolicies.vaultUnlock.
- Cookie: sid is httpOnly, sameSite=strict, secure in production.

When task changes rules (mandatory update steps)
- Update this guideline and AGENTS.md first if behavior/boundaries/rules change.
- Append a Rule Change Log entry with date, summary, and evidence.
- Move unverified assumptions to Open Questions.

Examples (short)
- POST /api/vault/provider/save
```json
{
  "providerId": "GOOGLE",
  "providerKey": "sk-...",
  "vaultPassphrase": "your-passphrase"
}
```
- POST /api/vault/unlock
```json
{
  "vaultPassphrase": "your-passphrase"
}
```
