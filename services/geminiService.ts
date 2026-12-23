import type { AIProviderId } from "@/services/ai/types";
import {
  AlbumInput,
  AlbumResult,
  PackagingResult,
  SongInput,
  MusicInput,
  MusicResult,
  VisualAssets,
} from "../types";

const buildHeaders = (providerId?: AIProviderId) => ({
  "Content-Type": "application/json",
  ...(providerId ? { "x-ai-provider": providerId } : {}),
});

const withProvider = <T extends object>(
  input: T,
  providerId?: AIProviderId,
  modelId?: string
): T & { providerId?: AIProviderId; modelId?: string } => {
  const payload: any = { ...input };
  if (providerId) payload.providerId = providerId;
  if (modelId) payload.modelId = modelId;
  return payload;
};

// --- Existing Youtube Packaging ---
export const generatePackage = async (
  input: SongInput,
  providerId?: AIProviderId,
  modelId?: string
): Promise<PackagingResult> => {
  try {
    const response = await fetch("/api/generate/package", {
      method: "POST",
      headers: buildHeaders(providerId),
      body: JSON.stringify(withProvider(input, providerId, modelId)),
    });

    if (!response.ok) {
      const text = await response.text();
      let errorData;
      try {
        errorData = JSON.parse(text);
      } catch {
        // If parsing fails, use the text as the error message
        throw new Error(text || `API Error: ${response.status}`);
      }

      const error = new Error(errorData.error || `API Error: ${response.status}`);
      (error as Error & { code?: string }).code = errorData.code;
      throw error;
    }

    const data = await response.json();
    return data as PackagingResult;
  } catch (error: any) {
    console.error("Service error:", error);
    throw new Error(error.message || "Failed to connect to API");
  }
};

export const generateVisualAssets = async (
  prompt: string,
  songName: string,
  providerId?: AIProviderId,
  channelId?: string,
  modelId?: string
): Promise<VisualAssets> => {
  try {
    const response = await fetch("/api/generate/visuals", {
      method: "POST",
      headers: buildHeaders(providerId),
      body: JSON.stringify(withProvider({ prompt, songName, channelId }, providerId, modelId)),
    });

    if (!response.ok) {
      const text = await response.text();
      let errorData;
      try {
        errorData = JSON.parse(text);
      } catch {
        throw new Error(text || `API Error: ${response.status}`);
      }
      throw new Error(errorData.error || `API Error: ${response.status}`);
    }

    const data = await response.json();

    return data as VisualAssets;
  } catch (error: any) {
    console.error("Service visual error:", error);
    throw new Error(error.message || "Failed to connect to Visual API");
  }
};

// --- New: Music Prompt Generator ---
export const generateMusicPrompt = async (
  input: MusicInput,
  providerId?: AIProviderId,
  modelId?: string
): Promise<MusicResult> => {
  try {
    const response = await fetch("/api/generate/music", {
      method: "POST",
      headers: buildHeaders(providerId),
      body: JSON.stringify(withProvider(input, providerId, modelId)),
    });

    if (!response.ok) {
      const text = await response.text();
      try {
        const data = JSON.parse(text);
        throw new Error(data.error || "Failed to generate music prompt");
      } catch (e: any) {
        if (e.message !== "Failed to generate music prompt" && e.message !== "Unexpected token") throw e;
        throw new Error(text || `API Error: ${response.status}`);
      }
    }
    const data = await response.json();
    return data as MusicResult;
  } catch (error: any) {
    throw new Error(error.message || "API Connection Error");
  }
};

// --- New: Album Generator ---
export const generateAlbum = async (
  input: AlbumInput,
  providerId?: AIProviderId,
  modelId?: string
): Promise<AlbumResult> => {
  try {
    const response = await fetch("/api/generate/album", {
      method: "POST",
      headers: buildHeaders(providerId),
      body: JSON.stringify(withProvider(input, providerId, modelId)),
    });

    if (!response.ok) {
      const text = await response.text();
      try {
        const data = JSON.parse(text);
        throw new Error(data.error || "Failed to generate Album");
      } catch (e: any) {
        if (e.message !== "Failed to generate Album") throw e;
        throw new Error(text || `API Error: ${response.status}`);
      }
    }
    const data = await response.json();
    return data as AlbumResult;
  } catch (error: any) {
    throw new Error(error.message || "API Connection Error");
  }
};
