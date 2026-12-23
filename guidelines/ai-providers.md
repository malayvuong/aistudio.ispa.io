# Feature Guideline: AI Providers

Purpose
- Maintain the provider registry and implementations used for text and image generation.

Ownership & Boundaries
- Owned paths: services/ai/*, services/geminiService.ts, lib/ai-provider.ts
- Non-owned dependencies: lib/vault/*, app/api/generate/*, types.ts

Entry Points / Public API
- Provider registry: services/ai/registry.ts
- Provider capabilities/models: services/ai/capabilities.ts
- Provider service: services/ai/providerService.ts
- Client helpers: services/geminiService.ts

Data Flow (inputs/outputs)
- Inputs: prompt + providerId + providerKey (from vault)
- Process: registry selects provider -> provider text/image model -> external API call -> normalized result
- Outputs: MusicResult, AlbumResult, PackagingResult, VisualAssets

Invariants (must not break)
- Invariant: Provider IDs are GOOGLE, OPENAI, DEEPSEEK, GROK (AIProviderId).
- Invariant: DEFAULT_PROVIDER_ID is GOOGLE.
- Invariant: Provider keys come from vault session, not env vars.
- Invariant: @google/genai remains * or latest unless a breaking change forces pinning.

Do
- Update AI_PROVIDER_OPTIONS, PROVIDER_CAPABILITIES, PROVIDER_MODELS, and registry together when adding providers.
- Normalize providerId using normalizeProviderId before use.

Don't
- Don't change provider IDs without updating vault and schema references.
- Don't log raw provider responses that include secrets.

Operational Notes (deploy, env vars, cron/queue)
- Provider APIs are called server-side in services/ai/providers/*.
- Model selection is optional and passed via modelId from the UI.

When task changes rules (mandatory update steps)
- Update this guideline and AGENTS.md first if behavior/boundaries/rules change.
- Append a Rule Change Log entry with date, summary, and evidence.
- Move unverified assumptions to Open Questions.

Examples (short)
- To add a provider, implement services/ai/providers/<provider>.ts and register it in services/ai/registry.ts.
