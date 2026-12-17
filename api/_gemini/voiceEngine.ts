import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const DEFAULT_TTS_VOICE = "Kore";

function resolveGeminiKey(customKey?: string): string {
  const cleanedCustom = (customKey || "").trim();
  if (cleanedCustom.length > 10 && cleanedCustom !== "MY_GEMINI_API_KEY") {
    return cleanedCustom;
  }
  return (process.env.GEMINI_API_KEY || "").trim();
}

export function prepareTextForSpeech(rawText: string, maxChars: number = 440): string {
  if (!rawText || typeof rawText !== "string") return "";

  let cleaned = rawText
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/https?:\/\/[^\s)]+/gi, "nuestra web")
    .replace(/\(\s*#[0-9a-fA-F]{3,8}\s*\)/g, "")
    .replace(/#[0-9a-fA-F]{6}\b/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^[•*-]\s+/gm, "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
    .replace(/\s*\n+\s*/g, ". ")
    .replace(/\.\s*\./g, ".")
    .replace(/\s{2,}/g, " ")
    .trim();

  if (cleaned.length <= maxChars) return cleaned;

  const slice = cleaned.slice(0, maxChars);
  const lastStop = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("! "), slice.lastIndexOf("? "));
  if (lastStop > maxChars * 0.45) {
    return slice.slice(0, lastStop + 1).trim();
  }
  const lastSpace = slice.lastIndexOf(" ");
  return (lastSpace > 40 ? slice.slice(0, lastSpace) : slice).trim() + ".";
}

function normalizeAudioPayload(audioData: string, mimeType?: string): { base64: string; mime: string } {
  const match = audioData.match(/^data:(audio\/[a-zA-Z0-9.+-]+)(?:;[^,]*)?,(.+)$/i);
  if (match) {
    return {
      mime: match[1].split(";")[0].toLowerCase(),
      base64: match[2].replace(/\s/g, ""),
    };
  }
  const fallbackMime = (mimeType || "audio/webm").split(";")[0].trim().toLowerCase();
  return {
    mime: fallbackMime || "audio/webm",
    base64: audioData.replace(/\s/g, ""),
  };
}

export async function transcribeAudioNote(params: {
  audioData: string;
  mimeType?: string;
  customKey?: string;
}): Promise<{ ok: boolean; transcript: string; modelUsed: string; error?: string }> {
  const apiKey = resolveGeminiKey(params.customKey);
  if (!apiKey) {
    return { ok: false, transcript: "", modelUsed: "none", error: "MISSING_GEMINI_API_KEY" };
  }

  const { base64, mime } = normalizeAudioPayload(params.audioData, params.mimeType);
  if (!base64 || base64.length < 32) {
    return { ok: false, transcript: "", modelUsed: "none", error: "EMPTY_AUDIO" };
  }

  const prompt =
    "Transcribe exactamente esta nota de voz en español. Respeta nombres de marcas, productos, precios en dólares o bolívares, y si el usuario dicta comandos como slash o barra (ejemplo: infographic, pricecard, keepproduct) transcríbelo claro y natural. Devuelve ÚNICAMENTE la transcripción literal sin comillas ni explicaciones.";

  const client = new GoogleGenAI({ apiKey });

  // 1. Vía moderna Interactions API (gemini-4-hydrogen, incluido en Free Tier)
  for (const model of ["gemini-4-hydrogen", "gemini-3.8-flash"]) {
    try {
      const interaction: any = await client.interactions.create({
        model,
        input: [
          { type: "text", text: prompt },
          { type: "audio", data: base64, mime_type: mime } as any,
        ],
        store: false,
      } as any);

      const text = (interaction?.output_text || "").trim();
      if (text) {
        return { ok: true, transcript: text, modelUsed: model };
      }
    } catch (err: any) {
      console.warn(`[VOICE STT] ${model} interactions falló:`, err?.message || err);
    }
  }

  // 2. Respaldo compatible via models.generateContent
  for (const model of ["gemini-4-hydrogen", "gemini-3.8-flash", "gemini-2.5-flash"]) {
    try {
      const resp: any = await client.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              { inlineData: { data: base64, mimeType: mime } },
            ],
          },
        ],
      });
      const text = (resp?.text || "").trim();
      if (text) {
        return { ok: true, transcript: text, modelUsed: model };
      }
    } catch (err: any) {
      console.warn(`[VOICE STT] ${model} generateContent falló:`, err?.message || err);
    }
  }

  return { ok: false, transcript: "", modelUsed: "none", error: "STT_UNAVAILABLE" };
}

export async function synthesizeFuturaSpeech(params: {
  text: string;
  voiceName?: string;
  style?: string;
  customKey?: string;
}): Promise<{
  ok: boolean;
  audioBase64?: string;
  mimeType?: string;
  spokenText: string;
  fallback?: "browser_tts";
  modelUsed?: string;
  error?: string;
}> {
  const spokenText = prepareTextForSpeech(params.text);
  if (!spokenText) {
    return { ok: false, spokenText: "", fallback: "browser_tts", error: "EMPTY_TEXT" };
  }

  const apiKey = resolveGeminiKey(params.customKey);
  if (!apiKey) {
    return { ok: false, spokenText, fallback: "browser_tts", error: "MISSING_GEMINI_API_KEY" };
  }

  const voice = params.voiceName || DEFAULT_TTS_VOICE;
  const style =
    params.style ||
    "warm, persuasive, clear executive creative director speaking natural Latin American Spanish at an engaging pace";

  try {
    const client = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: "v1beta" },
    });

    const interaction: any = await client.interactions.create({
      model: "gemini-3.8-flash-tts",
      input: [
        {
          type: "user_input",
          content: [
            {
              type: "text",
              text: spokenText,
              annotations: [
                {
                  type: "speech_metadata",
                  style,
                },
              ],
            },
          ],
        },
      ],
      response_format: { type: "audio" },
      generation_config: {
        speech_config: [{ voice }],
      },
      store: false,
    } as any);

    const audioBase64 = interaction?.output_audio?.data;
    const mimeType = interaction?.output_audio?.mime_type || "audio/wav";
    if (audioBase64 && typeof audioBase64 === "string") {
      return {
        ok: true,
        audioBase64,
        mimeType,
        spokenText,
        modelUsed: "gemini-3.8-flash-tts",
      };
    }

    return { ok: false, spokenText, fallback: "browser_tts", error: "NO_AUDIO_OUTPUT" };
  } catch (err: any) {
    console.warn("[VOICE TTS] gemini-3.8-flash-tts fallback -> browser_tts:", err?.message || err);
    return {
      ok: false,
      spokenText,
      fallback: "browser_tts",
      error: err?.message || "TTS_UNAVAILABLE",
    };
  }
}
