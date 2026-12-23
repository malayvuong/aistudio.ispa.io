import type { AIProviderId, ProviderCapability } from "./types";

export const PROVIDER_CAPABILITIES: Record<AIProviderId, ProviderCapability> = {
  GOOGLE: { text: true, image: true },
  OPENAI: { text: true, image: true },
  DEEPSEEK: { text: true, image: true },
  GROK: { text: true, image: true },
};

export const PROVIDER_MODELS: Record<AIProviderId, { id: string; label: string; isDefault?: boolean }[]> = {
  GOOGLE: [
    { id: "gemini-3-pro-latest", label: "Gemini 3 Pro", isDefault: true },
    { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro" },
    { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash" },
    { id: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash Lite" },
    { id: "gemini-1.5-pro", label: "Gemini 1.5 Pro" },
    { id: "gemini-1.5-flash", label: "Gemini 1.5 Flash" },
    { id: "gemini-1.5-flash-8b", label: "Gemini 1.5 Flash 8B" },
    // Image
    { id: "gemini-2.5-flash-image", label: "Gemini 2.5 Flash Image" },
    { id: "gemini-3-pro-image-preview", label: "Gemini 3 Pro Image Preview" },
    { id: "imagen-4.0-generate-001", label: "Imagen 4.0" },
    { id: "imagen-3.0-generate-002", label: "Imagen 3.0" },
  ],
  OPENAI: [
    { id: "gpt-5.2", label: "GPT-5.2 (Flagship)", isDefault: true },
    { id: "gpt-5", label: "GPT-5" },
    { id: "gpt-4.1", label: "GPT-4.1" },
    { id: "gpt-4.1-mini", label: "GPT-4.1 Mini" },
    { id: "gpt-4.1-nano", label: "GPT-4.1 Nano" },
    { id: "gpt-4o", label: "GPT-4o" },
    { id: "gpt-4o-mini", label: "GPT-4o Mini" },
    { id: "o1", label: "o1" },
    { id: "o1-mini", label: "o1 Mini" },
    { id: "o3", label: "o3" },
    { id: "o3-mini", label: "o3 Mini" },
    { id: "o4-mini", label: "o4 Mini" },
    // Image
    { id: "gpt-image-1", label: "GPT Image 1" },
    { id: "dall-e-3", label: "DALL-E 3" },
    { id: "dall-e-2", label: "DALL-E 2" },
  ],
  DEEPSEEK: [
    { id: "deepseek-v3", label: "DeepSeek V3", isDefault: true },
    { id: "deepseek-v3.2", label: "DeepSeek V3.2" },
    { id: "deepseek-r1", label: "DeepSeek R1" },
    // Image
    { id: "janus-pro-1b", label: "Janus Pro 1B" },
    { id: "janus-pro-3b", label: "Janus Pro 3B" },
    { id: "janus-pro-7b", label: "Janus Pro 7B" },
  ],
  GROK: [
    { id: "grok-4", label: "Grok 4", isDefault: true },
    { id: "grok-4-1-fast-reasoning", label: "Grok 4.1 Fast Reasoning" },
    { id: "grok-4-1-fast-non-reasoning", label: "Grok 4.1 Fast" },
    { id: "grok-3", label: "Grok 3" },
    { id: "grok-3-mini", label: "Grok 3 Mini" },
    { id: "grok-2", label: "Grok 2" },
    // Image
    { id: "grok-2-image-1212", label: "Grok 2 Image" },
  ],
};

export const normalizeProviderId = (value?: string | null): AIProviderId | null => {
  if (!value) return null;
  const normalized = value.trim().toUpperCase();
  return normalized in PROVIDER_CAPABILITIES ? (normalized as AIProviderId) : null;
};

export const isProviderId = (value?: string | null): value is AIProviderId => {
  return !!normalizeProviderId(value);
};
