import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const DEFAULT_TTS_VOICE = "Aoede";

function resolveGeminiKey(customKey?: string): string {
  const cleanedCustom = (customKey || "").trim().replace(/^["']|["']$/g, "");
  if (cleanedCustom.length > 10 && cleanedCustom !== "MY_GEMINI_API_KEY") {
    return cleanedCustom;
  }
  return (process.env.GEMINI_API_KEY || "").trim().replace(/^["']|["']$/g, "");
}

function splitTextForTtsChunks(text: string, maxLen = 175): string[] {
  const rawSentences = text.match(/[^.!?;\n]+[.!?;]?/g) || [text];
  const chunks: string[] = [];

  for (const piece of rawSentences.map((s) => s.trim()).filter(Boolean)) {
    if (piece.length <= maxLen) {
      const last = chunks[chunks.length - 1];
      if (last && last.length + 1 + piece.length <= maxLen) {
        chunks[chunks.length - 1] = `${last} ${piece}`;
      } else {
        chunks.push(piece);
      }
      continue;
    }

    const words = piece.split(/\s+/);
    let current = "";
    for (const w of words) {
      if (!current) {
        current = w;
      } else if (current.length + 1 + w.length <= maxLen) {
        current += ` ${w}`;
      } else {
        chunks.push(current);
        current = w;
      }
    }
    if (current) chunks.push(current);
  }

  return chunks.slice(0, 6);
}

async function synthesizeFemaleEs419Mp3(spokenText: string): Promise<{ ok: boolean; audioBase64?: string; mimeType?: string }> {
  const chunks = splitTextForTtsChunks(spokenText, 175);
  if (chunks.length === 0) return { ok: false };

  try {
    const buffers: Buffer[] = [];
    for (const chunk of chunks) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=es-419&client=tw-ob&q=${encodeURIComponent(chunk)}`;
      const res = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          Referer: "https://translate.google.com/",
        },
        signal: controller.signal,
      }).finally(() => clearTimeout(timer));

      if (!res.ok) {
        return { ok: false };
      }
      const arr = await res.arrayBuffer();
      if (arr.byteLength < 100) {
        return { ok: false };
      }
      buffers.push(Buffer.from(arr));
    }

    const merged = Buffer.concat(buffers);
    if (merged.length < 150) return { ok: false };
    return {
      ok: true,
      audioBase64: merged.toString("base64"),
      mimeType: "audio/mpeg",
    };
  } catch {
    return { ok: false };
  }
}

function isUsableGeminiDevKey(key: string): boolean {
  // Claves Vertex/Express o tokens AQ.* devuelven 401 ACCESS_TOKEN_TYPE_UNSUPPORTED en AI Studio REST/Interactions
  return Boolean(key && key.length > 10 && !key.startsWith("AQ."));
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

function normalizeAudioPayload(audioData: string, mimeType?: string): { base64: string; mime: string; shortFmt: string } {
  const toShortFmt = (mime: string): string => {
    const m = mime.toLowerCase();
    if (m.includes("wav")) return "wav";
    if (m.includes("mp3") || m.includes("mpeg")) return "mp3";
    if (m.includes("mp4") || m.includes("m4a")) return "mp4";
    if (m.includes("ogg")) return "ogg";
    if (m.includes("webm")) return "webm";
    return "wav";
  };

  const match = audioData.match(/^data:(audio\/[a-zA-Z0-9.+-]+)(?:;[^,]*)?,(.+)$/i);
  if (match) {
    const mime = match[1].split(";")[0].toLowerCase();
    return {
      mime,
      shortFmt: toShortFmt(mime),
      base64: match[2].replace(/\s/g, ""),
    };
  }
  const fallbackMime = (mimeType || "audio/webm").split(";")[0].trim().toLowerCase() || "audio/webm";
  return {
    mime: fallbackMime,
    shortFmt: toShortFmt(fallbackMime),
    base64: audioData.replace(/\s/g, ""),
  };
}

function cleanSttTranscript(raw: string): string {
  if (!raw || typeof raw !== "string") return "";
  return raw
    .replace(/^```[\s\S]*?\n/, "")
    .replace(/```$/g, "")
    .replace(/^["'«»]|["'«»]$/g, "")
    .trim();
}

export async function transcribeAudioNote(params: {
  audioData: string;
  mimeType?: string;
  customKey?: string;
}): Promise<{ ok: boolean; transcript: string; modelUsed: string; error?: string }> {
  const { base64, mime, shortFmt } = normalizeAudioPayload(params.audioData, params.mimeType);
  if (!base64 || base64.length < 32) {
    return { ok: false, transcript: "", modelUsed: "none", error: "EMPTY_AUDIO" };
  }

  const prompt =
    "Transcribe exactamente esta nota de voz en español. Respeta nombres de marcas, productos, precios en dólares o bolívares, y si el usuario dicta comandos como slash o barra (ejemplo: infographic, pricecard, keepproduct) transcríbelo claro y natural. Devuelve ÚNICAMENTE la transcripción literal sin comillas ni explicaciones.";

  const apiKey = resolveGeminiKey(params.customKey);

  // 1. Vía Gemini Developer API (solo cuando la clave no es un token AQ.*)
  if (isUsableGeminiDevKey(apiKey)) {
    const client = new GoogleGenAI({ apiKey });

    for (const model of ["gemini-2.5-flash", "gemini-3.8-flash", "gemini-4-hydrogen"]) {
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
        const text = cleanSttTranscript(resp?.text || "");
        if (text) {
          return { ok: true, transcript: text, modelUsed: model };
        }
      } catch (err: any) {
        console.warn(`[VOICE STT] ${model} generateContent falló:`, err?.message || err);
      }
    }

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

        const text = cleanSttTranscript(interaction?.output_text || "");
        if (text) {
          return { ok: true, transcript: text, modelUsed: model };
        }
      } catch (err: any) {
        console.warn(`[VOICE STT] ${model} interactions falló:`, err?.message || err);
      }
    }
  }

  // 2. Respaldo NVIDIA NIM Multimodal Omni (acepta WAV / MP3 sin bloqueo regional)
  const nvidiaKey = (process.env.NVIDIA_API_KEY || process.env.VITE_NVIDIA_API_KEY || "").trim().replace(/^["']|["']$/g, "");
  if (nvidiaKey && (shortFmt === "wav" || shortFmt === "mp3")) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 14000);
      const res = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${nvidiaKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
          messages: [
            {
              role: "system",
              content:
                "Eres un transcriptor exacto de notas de voz en español. Devuelve ÚNICAMENTE las palabras habladas literalmente, sin comillas ni explicaciones.",
            },
            {
              role: "user",
              content: [
                { type: "text", text: "Transcribe exactamente este audio en español:" },
                { type: "input_audio", input_audio: { data: base64, format: shortFmt } },
              ],
            },
          ],
          temperature: 0,
          max_tokens: 1024,
          chat_template_kwargs: { enable_thinking: false },
        }),
        signal: controller.signal,
      }).finally(() => clearTimeout(timer));

      if (res.ok) {
        const data: any = await res.json();
        const text = cleanSttTranscript(data?.choices?.[0]?.message?.content || "");
        if (text) {
          return { ok: true, transcript: text, modelUsed: "nvidia/nemotron-3-nano-omni" };
        }
      } else {
        const errBody = await res.text().catch(() => "");
        console.warn("[VOICE STT] NVIDIA Omni status:", res.status, errBody.slice(0, 180));
      }
    } catch (err: any) {
      console.warn("[VOICE STT] NVIDIA Omni falló:", err?.message || err);
    }
  }

  // 3. Respaldo Together AI / Groq Whisper (acepta wav, mp3, webm, mp4, ogg desde Vercel US)
  const audioBuffer = Buffer.from(base64, "base64");
  const togetherKey = (process.env.TOGETHER_API_KEY || process.env.TOGETHER_AI_API_KEY || "").trim().replace(/^["']|["']$/g, "");
  const groqKey = (process.env.GROQ_API_KEY || "").trim().replace(/^["']|["']$/g, "");
  const whisperTargets = [
    ...(togetherKey
      ? [{ url: "https://api.together.xyz/v1/audio/transcriptions", key: togetherKey, model: "openai/whisper-large-v3", label: "together-whisper" }]
      : []),
    ...(groqKey
      ? [{ url: "https://api.groq.com/openai/v1/audio/transcriptions", key: groqKey, model: "whisper-large-v3-turbo", label: "groq-whisper" }]
      : []),
  ];

  for (const wt of whisperTargets) {
    try {
      const fd = new FormData();
      fd.append("file", new Blob([audioBuffer], { type: mime }), `voice.${shortFmt}`);
      fd.append("model", wt.model);
      fd.append("language", "es");

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(wt.url, {
        method: "POST",
        headers: { Authorization: `Bearer ${wt.key}` },
        body: fd,
        signal: controller.signal,
      }).finally(() => clearTimeout(timer));

      if (res.ok) {
        const data: any = await res.json();
        const text = cleanSttTranscript(data?.text || "");
        if (text) {
          return { ok: true, transcript: text, modelUsed: wt.label };
        }
      } else {
        console.warn(`[VOICE STT] ${wt.label} status:`, res.status);
      }
    } catch (err: any) {
      console.warn(`[VOICE STT] ${wt.label} falló:`, err?.message || err);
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

  const voice = params.voiceName || DEFAULT_TTS_VOICE;
  const style =
    params.style ||
    "soft, warm, feminine corporate creative director speaking smooth Latin American Spanish";

  const apiKey = resolveGeminiKey(params.customKey);
  if (isUsableGeminiDevKey(apiKey)) {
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
    } catch (err: any) {
      console.warn("[VOICE TTS] gemini-3.8-flash-tts fallback -> female es-419:", err?.message || err);
    }
  }

  // Respaldo principal con voz femenina suave latinoamericana en MP3 real
  const mp3Res = await synthesizeFemaleEs419Mp3(spokenText);
  if (mp3Res.ok && mp3Res.audioBase64) {
    return {
      ok: true,
      audioBase64: mp3Res.audioBase64,
      mimeType: mp3Res.mimeType || "audio/mpeg",
      spokenText,
      modelUsed: "futura-female-es419",
    };
  }

  return {
    ok: false,
    spokenText,
    fallback: "browser_tts",
    error: "TTS_UNAVAILABLE",
  };
}
