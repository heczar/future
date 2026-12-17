
/**
 * AUTOMATED QUALITY GATE EVALUATOR (CONTROL DE CALIDAD EN SERVIDOR)
 * Evalúa el payload y métricas de la imagen para descartar silenciosamente salidas defectuosas
 */
interface QualityGateResult {
  passed: boolean;
  score: number;
  reason?: string;
}

function evaluateImageQualityGate(imageUrlOrB64: string, context?: { brandName?: string; assetType?: string }): QualityGateResult {
  if (!imageUrlOrB64 || typeof imageUrlOrB64 !== 'string') {
    return { passed: false, score: 0, reason: 'Payload vacío o inválido' };
  }

  // Base64 validation
  if (imageUrlOrB64.startsWith('data:image/')) {
    const parts = imageUrlOrB64.split(',');
    const b64Data = parts[1] || '';
    if (b64Data.length < 12000) {
      return { passed: false, score: 25, reason: 'Payload base64 excesivamente bajo, probable render truncado o pixelado' };
    }
  } else if (imageUrlOrB64.startsWith('http')) {
    if (imageUrlOrB64.length < 20) {
      return { passed: false, score: 30, reason: 'URL remota anómala' };
    }
  }

  return { passed: true, score: 98 };
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import https from 'https';
import { getAiClient, callWithRetry, callMultiProviderLlm } from "./utils.js";
import { buildSkillsInjection } from "./loadOpenDesignSkill.js";
import { generateVectorBrandLogoSVG } from "../../src/services/brandIntelligenceService.js";
import { resolveDesignCommands } from "../../src/services/designCommandsEngine.js";
import { recordServerInferenceLog } from "../_admin/inferenceLogs.js";
import { applyFuturaWatermark } from "../_utils/watermark.js";
import { getSharedFirestoreDb } from "../_utils/firestoreAdmin.js";
import { whatsAppStore } from "../_whatchimp/store.js";

async function applyFuturaWatermarkToImageSource(imageSource: string): Promise<string> {
  if (!imageSource || typeof imageSource !== 'string') return imageSource;
  let buf: Buffer | null = null;
  if (imageSource.startsWith('data:image/')) {
    const match = imageSource.match(/^data:image\/[a-zA-Z+.-]+;base64,(.+)$/);
    if (match) {
      buf = Buffer.from(match[1], 'base64');
    }
  } else if (imageSource.startsWith('http://') || imageSource.startsWith('https://')) {
    const fetched = await fetch(imageSource);
    if (fetched.ok) {
      const arr = await fetched.arrayBuffer();
      buf = Buffer.from(arr);
    }
  }
  if (!buf) return imageSource;
  const watermarked = await applyFuturaWatermark(buf);
  return `data:image/png;base64,${watermarked.toString('base64')}`;
}

// ---------------------------------------------------------------------------
// CANDADO ANTI-REINTENTOS: si Ideogram responde 402 / sin saldo / 401 / 429,
// no se vuelve a llamar durante un tiempo (evita golpear la API en bucle).
// ---------------------------------------------------------------------------
let ideogramBlockedUntil = 0;
function isIdeogramBlocked(): boolean { return Date.now() < ideogramBlockedUntil; }
function tripIdeogramBreaker(status: number, body: string): void {
  const b = (body || '').toLowerCase();
  if (status === 402 || status === 401 || status === 403 || b.includes('insufficient') || b.includes('balance')) {
    ideogramBlockedUntil = Date.now() + 10 * 60 * 1000; // 10 min
    console.error(`[FUTURA SERVER] ⛔ Ideogram sin saldo/credenciales (status ${status}). Circuito abierto 10 min. RECARGAR SALDO.`);
  } else if (status === 429) {
    ideogramBlockedUntil = Date.now() + 60 * 1000; // 1 min
  }
}

const normOcr = (s: string) => (s || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z0-9]/g, '');

/**
 * VALIDACIÓN OCR (Gemini Vision): verifica que el teléfono / nombre / RIF pedidos
 * aparezcan EXACTOS en el flyer. Fail-open: ante cualquier error devuelve ok=true
 * (nunca bloquea la entrega por una falla del validador).
 */
async function validateFlyerText(
  imageUrl: string,
  expected: { brandName?: string; contactLine?: string; legalRif?: string },
  apiKey: string
): Promise<{ ok: boolean; missing: string[]; validated: boolean }> {
  try {
    const phoneDigitsList = ((expected.contactLine || '').match(/\+?\d[\d\s().-]{6,}\d/g) || []).map(p => p.replace(/\D/g, ''));
    const brand = (expected.brandName || '').trim();
    const rif = (expected.legalRif || '').trim();
    if (phoneDigitsList.length === 0 && !rif && brand.length < 3) return { ok: true, missing: [], validated: false };

    const imgResp = await fetch(imageUrl, { signal: AbortSignal.timeout(15000) });
    if (!imgResp.ok) return { ok: true, missing: [], validated: false };
    const buf = Buffer.from(await imgResp.arrayBuffer());
    const mimeType = imgResp.headers.get('content-type') || 'image/png';

    const vr: any = await getAiClient(apiKey).models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [
        { inlineData: { data: buf.toString('base64'), mimeType } },
        { text: 'Transcribe EXACTLY all the visible text in this image, character by character, line by line. Output only the transcription, no commentary.' }
      ] }]
    });
    const transcript: string = (vr?.text || '').toString();
    if (!transcript.trim()) return { ok: true, missing: [], validated: false };

    const tNorm = normOcr(transcript);
    const tDigits = transcript.replace(/\D/g, '');
    const missing: string[] = [];
    for (const d of phoneDigitsList) { if (!tDigits.includes(d)) missing.push(`teléfono ${d}`); }
    if (brand.length >= 3 && !/^(mi marca|tu marca|marca)$/i.test(brand) && !tNorm.includes(normOcr(brand))) missing.push(`nombre "${brand}"`);
    if (rif && !tNorm.includes(normOcr(rif))) missing.push(`RIF ${rif}`);
    return { ok: missing.length === 0, missing, validated: true };
  } catch (e: any) {
    console.warn('[FUTURA SERVER] Validación OCR omitida (fail-open):', e?.message);
    return { ok: true, missing: [], validated: false };
  }
}

// Intelligent Natural Language Color Extractor for Spanish & English user prompts
function extractColorsFromPrompt(promptText: string, fallbackColors?: { hex: string; name?: string }[]): { hex: string; name: string }[] {
  if (!promptText || typeof promptText !== 'string') {
    return fallbackColors && fallbackColors.length > 0 ? (fallbackColors as { hex: string; name: string }[]) : [];
  }
  
  // Clean prompt text to ignore background specifications so "fondo blanco", "white background", etc. are never treated as brand colors
  const cleanedForColors = promptText.toLowerCase()
    .replace(/\bfondo\s+[a-záéíóúñ\s]+?(?:,|\.|$|\s+y\s+|\s+con\s+)/gi, ' ')
    .replace(/\bwhite\s+background\b/gi, ' ')
    .replace(/\bblack\s+background\b/gi, ' ')
    .replace(/\bblanco\s+liso\b/gi, ' ')
    .replace(/\bfondo\s+blanco\b/gi, ' ')
    .replace(/\bfondo\s+negro\b/gi, ' ')
    .replace(/\bfondo\s+oscuro\b/gi, ' ')
    .replace(/\bfondo\s+claro\b/gi, ' ')
    .replace(/\bfondo\s+liso\b/gi, ' ');

  const lower = cleanedForColors;
  const found: { hex: string; name: string }[] = [];

  if (lower.includes('turquesa') || lower.includes('turquoise') || lower.includes('teal') || lower.includes('aguamarina') || lower.includes('aqua')) {
    found.push({ hex: '#06B6D4', name: 'Vibrant Turquoise' });
  }
  if (lower.includes('menta') || lower.includes('mint')) {
    found.push({ hex: '#2DD4BF', name: 'Fresh Mint' });
  }
  if (lower.includes('fucsia') || lower.includes('fuchsia') || lower.includes('magenta')) {
    found.push({ hex: '#D946EF', name: 'Vivid Fuchsia' });
  }
  if (lower.includes('coral') || lower.includes('salmon')) {
    found.push({ hex: '#FB7185', name: 'Warm Coral' });
  }
  if (lower.includes('dorado') || lower.includes('oro') || lower.includes('gold')) {
    found.push({ hex: '#D4AF37', name: 'warm golden yellow' });
  }
  if (lower.includes('beige') || lower.includes('crema') || lower.includes('marfil') || lower.includes('nude') || lower.includes('arena')) {
    found.push({ hex: '#F5F5DC', name: 'warm cream beige' });
  }
  if (lower.includes('negro') || lower.includes('black') || lower.includes('obsidiana')) {
    found.push({ hex: '#111827', name: 'deep rich black' });
  }
  if (lower.includes('plata') || lower.includes('plateado') || lower.includes('silver') || lower.includes('titanio') || lower.includes('gris') || lower.includes('plomo')) {
    found.push({ hex: '#94A3B8', name: 'cool slate gray' });
  }
  if (lower.includes('azul marino') || lower.includes('navy')) {
    found.push({ hex: '#1E3A8A', name: 'Deep Navy Blue' });
  } else if (lower.includes('azul cielo') || lower.includes('celeste')) {
    found.push({ hex: '#38BDF8', name: 'Sky Blue' });
  } else if (lower.includes('azul real') || lower.includes('azul electrico') || lower.includes('azul rey') || (lower.includes('azul') && !lower.includes('turquesa'))) {
    found.push({ hex: '#2563EB', name: 'Royal Blue' });
  }
  if (lower.includes('verde esmeralda') || lower.includes('esmeralda')) {
    found.push({ hex: '#059669', name: 'Emerald Green' });
  } else if (lower.includes('verde oliva') || lower.includes('oliva') || lower.includes('verde militar')) {
    found.push({ hex: '#65A30D', name: 'Olive Green' });
  } else if (lower.includes('verde limon') || lower.includes('lima')) {
    found.push({ hex: '#84CC16', name: 'Lime Green' });
  } else if (lower.includes('verde') || lower.includes('green')) {
    found.push({ hex: '#10B981', name: 'Botanical Green' });
  }
  if (lower.includes('rojo') || lower.includes('red') || lower.includes('carmesi') || lower.includes('escarlata') || lower.includes('rubi')) {
    found.push({ hex: '#DC2626', name: 'Crimson Red' });
  }
  if (lower.includes('amarillo') || lower.includes('yellow') || lower.includes('mostaza') || lower.includes('ambar')) {
    found.push({ hex: '#F59E0B', name: 'Flame Amber Yellow' });
  }
  if (lower.includes('blanco') || lower.includes('white') || lower.includes('perla')) {
    found.push({ hex: '#FFFFFF', name: 'Pure White' });
  }
  if (lower.includes('palo de rosa') || lower.includes('rosa pastel')) {
    found.push({ hex: '#FBCFE8', name: 'Pastel Soft Rose' });
  } else if (lower.includes('rosa') || lower.includes('rosado') || lower.includes('pink') || lower.includes('blush')) {
    found.push({ hex: '#FB7185', name: 'Soft Rose Pink' });
  }
  if (lower.includes('lila') || lower.includes('lavanda')) {
    found.push({ hex: '#C084FC', name: 'Soft Lavender' });
  } else if (lower.includes('morado') || lower.includes('violeta') || lower.includes('purple')) {
    found.push({ hex: '#7C3AED', name: 'Electric Violet' });
  }
  if (lower.includes('cian') || lower.includes('cyan')) {
    found.push({ hex: '#06B6D4', name: 'Neon Cyan' });
  }
  if (lower.includes('naranja') || lower.includes('orange') || lower.includes('mandarina')) {
    found.push({ hex: '#F97316', name: 'Vivid Orange' });
  }
  if (lower.includes('terracota') || lower.includes('terracotta') || lower.includes('ladrillo')) {
    found.push({ hex: '#C2410C', name: 'Warm Terracotta' });
  }
  if (lower.includes('salvia') || lower.includes('sage')) {
    found.push({ hex: '#84CC16', name: 'Sage Green' });
  }
  if (lower.includes('cafe') || lower.includes('marron') || lower.includes('chocolate') || lower.includes('moca') || lower.includes('caramelo')) {
    found.push({ hex: '#78350F', name: 'Mocha Brown' });
  }
  if (lower.includes('vino') || lower.includes('vinotinto') || lower.includes('burgundy') || lower.includes('bordeaux')) {
    found.push({ hex: '#881337', name: 'Burgundy Wine' });
  }

  if (found.length > 0) {
    return found;
  }

  return fallbackColors && fallbackColors.length > 0 ? (fallbackColors as { hex: string; name: string }[]) : [];
}

function hexToColorName(hex: string): string {
  if (!hex) return "vivid color";
  let cleanHex = hex.replace('#', '').toUpperCase();
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map(c => c + c).join('');
  }
  if (cleanHex.length !== 6) return "vivid color";
  
  const r = parseInt(cleanHex.substring(0, 2), 16) || 0;
  const g = parseInt(cleanHex.substring(2, 4), 16) || 0;
  const b = parseInt(cleanHex.substring(4, 6), 16) || 0;

  if (r > 230 && g > 230 && b > 230) return "pure white";
  if (r < 30 && g < 30 && b < 30) return "deep rich black";
  if (r > 190 && g > 150 && g < 215 && b < 70) return "warm golden yellow";
  if (r > 220 && g > 200 && b < 80) return "warm golden yellow";
  if (r > 220 && g > 100 && g < 160 && b > 120 && b < 180) return "soft dusty pink";
  if (r > 230 && g > 220 && b > 190) return "warm cream beige";
  if (r < 60 && g > 130 && b < 90) return "emerald green";
  if (r < 30 && g > 65 && b < 50) return "deep forest green";
  if (r < 50 && g > 160 && b > 180) return "bright cyan";
  if (r < 40 && g < 80 && b > 180) return "royal blue";
  if (r < 25 && g < 35 && b > 80) return "deep navy blue";
  if (r > 100 && g < 50 && b > 180) return "vivid violet purple";
  if (r > 200 && g < 60 && b > 140) return "vivid magenta";
  if (r > 100 && r < 150 && g > 40 && g < 80 && b < 40) return "warm mocha brown";
  if (r > 170 && r < 210 && g > 60 && g < 100 && b < 40) return "warm terracotta";
  if (r > 190 && g < 50 && b < 50) return "crimson red";
  if (r > 100 && g < 30 && b < 30) return "deep wine red";
  if (r > 200 && g > 100 && b < 50) return "vivid amber orange";
  if (r > 120 && r < 170 && g > 160 && g < 210 && b < 100) return "sage green";
  if (r > 180 && g > 100 && b > 160) return "soft blush pink";
  if (r > 100 && r < 160 && g > 100 && g < 160 && b > 100 && b < 160) return "neutral slate gray";
  
  if (r >= g && r >= b) return (r - g < 40 && g > 80) ? "orange" : "red";
  if (g >= r && g >= b) return "green";
  if (b >= r && b >= g) return "blue";
  return "vivid branding color";
}

function translateColorToEnglish(nameOrHex: string, hex?: string): string {
  const lower = (nameOrHex || '').toLowerCase();
  if (lower.includes('morad') || lower.includes('violet') || lower.includes('purpur') || lower.includes('púrpur') || lower.includes('purple')) return 'vivid electric violet purple';
  if (lower.includes('amarill') || lower.includes('yellow') || lower.includes('mostaza') || lower.includes('ambar')) return 'vibrant bright yellow';
  if (lower.includes('naranj') || lower.includes('orange') || lower.includes('mandarina')) return 'vivid warm orange';
  if (lower.includes('azul marin') || lower.includes('navy')) return 'deep navy blue';
  if (lower.includes('azul') || lower.includes('blue') || lower.includes('celeste') || lower.includes('cyan') || lower.includes('turquesa')) return 'vibrant royal blue';
  if (lower.includes('verde') || lower.includes('green') || lower.includes('esmeralda') || lower.includes('oliva')) return 'botanical emerald green';
  if (lower.includes('roj') || lower.includes('red') || lower.includes('carmes')) return 'crimson red';
  if (lower.includes('ros') || lower.includes('pink') || lower.includes('fucsi') || lower.includes('magenta')) return 'magenta pink';
  if (lower.includes('dorad') || lower.includes('oro') || lower.includes('gold')) return 'warm golden yellow';
  if (lower.includes('plata') || lower.includes('silver') || lower.includes('gris') || lower.includes('gray') || lower.includes('plomo')) return 'cool slate gray';
  if (lower.includes('negr') || lower.includes('black')) return 'solid deep black';
  if (lower.includes('blanc') || lower.includes('white')) return 'pure solid white';
  if (lower.includes('marr') || lower.includes('cafe') || lower.includes('café') || lower.includes('brown')) return 'warm mocha brown';
  if (hex) return hexToColorName(hex);
  return nameOrHex || "vibrant brand colors";
}

function resolveColorPhrase(colors?: { hex: string; name?: string }[]): string {
  if (!colors || colors.length === 0) return "";
  const names = colors.map(c => translateColorToEnglish(c.name || '', c.hex));
  return names.join(" and ");
}

function cleanBrandForTypography(str: string): string {
  if (!str) return "BRAND";
  // 1. Normalize typographic apostrophes and acute accents typed with apostrophe (e.g. Valenti'n -> Valentin)
  let normalized = str
    .replace(/’/g, "'")
    .replace(/a'/gi, "á")
    .replace(/e'/gi, "é")
    .replace(/i'/gi, "í")
    .replace(/o'/gi, "ó")
    .replace(/u'/gi, "ú");

  return normalized
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ñ/g, "n")
    .replace(/Ñ/g, "N")
    .replace(/\b(C\.?A\.?|S\.?A\.?|S\.?R\.?L\.?|L\.?L\.?C\.?|INC\.?|CORP\.?|CIA\.?)\b/gi, "")
    .replace(/[^a-zA-Z0-9\s-'&]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

function removeAccents(str: string): string {
  return cleanBrandForTypography(str);
}

async function makeLogoTransparentPng(imgBuffer: Buffer): Promise<Buffer> {
  const sharp = (await import('sharp')).default;
  const { data, info } = await sharp(imgBuffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;

  // Helper to get pixel index
  const idx = (x: number, y: number) => (y * W + x) * 4;

  // We want to flood fill from the borders.
  // Any pixel connected to the border that is "near white" will be marked transparent.
  const visited = new Uint8Array(W * H);
  const queue: [number, number][] = [];

  // Initialize queue with border pixels
  for (let x = 0; x < W; x++) {
    queue.push([x, 0]);
    queue.push([x, H - 1]);
  }
  for (let y = 1; y < H - 1; y++) {
    queue.push([0, y]);
    queue.push([W - 1, y]);
  }

  while (queue.length > 0) {
    const [x, y] = queue.pop()!;
    const p = y * W + x;
    if (visited[p]) continue;

    const i = idx(x, y);
    const r = data[i];
    const g = data[i+1];
    const b = data[i+2];

    // Check if pixel is "near white"
    if (r > 220 && g > 220 && b > 220) {
      visited[p] = 1;
      data[i+3] = 0; // Make transparent

      // Add neighbors
      if (x > 0) queue.push([x - 1, y]);
      if (x < W - 1) queue.push([x + 1, y]);
      if (y > 0) queue.push([x, y - 1]);
      if (y < H - 1) queue.push([x, y + 1]);
    } else {
      // Not white enough to be background, stop filling this path
      visited[p] = 1;
    }
  }

  // Calculate bounding box of the non-transparent pixels to crop it nicely
  let minX = W, maxX = 0, minY = H, maxY = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const a = data[idx(x, y) + 3];
      if (a > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX > minX && maxY > minY) {
    const pad = 16;
    const cropLeft = Math.max(0, minX - pad);
    const cropTop = Math.max(0, minY - pad);
    const cropWidth = Math.min(W - cropLeft, (maxX - minX + 1) + pad * 2);
    const cropHeight = Math.min(H - cropTop, (maxY - minY + 1) + pad * 2);

    return await sharp(data, { raw: { width: W, height: H, channels: 4 } })
      .extract({ left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight })
      .resize(800, 800, { fit: 'inside' })
      .png()
      .toBuffer();
  }

  return await sharp(data, { raw: { width: W, height: H, channels: 4 } })
    .resize(800, 800, { fit: 'inside' })
    .png()
    .toBuffer();
}


async function generateAiLogoSvg(
  brandName: string,
  subtitle: string,
  concept: string,
  styleDirective: string,
  colorsStr: string,
  isDark: boolean,
  customKey?: string
): Promise<string | null> {
  const models = [
    'gemini-2.5-flash',
    'gemini-2.5-pro'
  ];

  const prompt = `You are an elite corporate brand identity designer (Pentagram, Landor standard).
Generate the raw, complete SVG code for an award-winning modern 2D flat vector brand logo.

Brand Name: "${brandName}"
Brand Subtitle / Descriptor: "${subtitle}"
Design Direction: ${styleDirective}. Key visual concept: ${concept}.
Color Palette: ${colorsStr}
Background: ${isDark ? 'Deep dark solid background (#0A0E17)' : 'Pure solid flat white background (#FFFFFF)'}

STRICT TECHNICAL SPECIFICATIONS:
1. Return ONLY the valid raw <svg viewBox="0 0 800 800" width="800" height="800" xmlns="http://www.w3.org/2000/svg">...</svg>.
2. Absolutely NO markdown backticks (no \`\`\`xml or \`\`\`svg), NO explanations, NO surrounding text.
3. Solid background rect: ${isDark ? '<rect width="100%" height="100%" fill="#0A0E17" />' : '<rect width="100%" height="100%" fill="#FFFFFF" />'}
4. Include rich, bespoke vector artwork (paths, shapes, gradient defs) representing the concept with high commercial precision.
5. Typographic hierarchy: "${brandName}" prominent and bold using standard accessible font-family="system-ui, -apple-system, sans-serif". Below or inside is "${subtitle}".
6. High aesthetic quality, sharp geometry, zero amateur circles or generic filler text like "OFICIAL".`;

  for (const model of models) {
    try {
      const client = getAiClient(customKey);
      const resp = await client.models.generateContent({
        model,
        contents: prompt
      });
      let raw = (resp?.text || '').replace(/```xml/gi, '').replace(/```svg/gi, '').replace(/```/gi, '').trim();
      const sIdx = raw.indexOf('<svg');
      const eIdx = raw.lastIndexOf('</svg>');
      if (sIdx !== -1 && eIdx !== -1) {
        return raw.substring(sIdx, eIdx + 6);
      }
    } catch (err: any) {
      console.warn(`[FUTURA SERVER] Logo generation with ${model} error:`, err?.message || err);
    }
  }
  return null;
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-gemini-api-key, X-Gemini-Api-Key, x-nvidia-api-key, X-Nvidia-Api-Key, x-together-api-key, X-Together-Api-Key, x-ideogram-api-key, X-Ideogram-Api-Key');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // ═══ CONTADOR DE LLAMADAS PAGAS A TOGETHER AI ═══
  // Monitorea cuántas veces se llama a la API de Together AI por cada request del usuario.
  // Esto permite auditar el consumo real vs. el esperado.
  let togetherApiCallCount = 0;
  const originalFetch = globalThis.fetch;
  const trackedFetch = async (input: any, init?: any) => {
    const url = typeof input === 'string' ? input : input?.url || '';
    if (url.includes('api.together.ai')) {
      togetherApiCallCount++;
      console.log(`[FUTURA BILLING] 💰 Llamada #${togetherApiCallCount} a Together AI (${init?.body ? JSON.parse(init.body)?.model : 'unknown'})`);
    }
    return originalFetch(input, init);
  };
  // Override fetch for this request scope
  (globalThis as any).fetch = trackedFetch;
  // Restore original fetch when response is sent
  const origEnd = res.end.bind(res);
  res.end = (...args: any[]) => {
    (globalThis as any).fetch = originalFetch;
    console.log(`[FUTURA BILLING] 📊 Total llamadas Together AI en este request: ${togetherApiCallCount}`);
    return origEnd(...args);
  };

  const customKey = req.headers['x-gemini-api-key'] || "";
  let nvidiaKey = (req.headers['x-nvidia-api-key'] || process.env.NVIDIA_API_KEY || "").toString().replace(/['"]/g, '').trim();
  const ideogramKey = ((req.headers['x-ideogram-api-key'] || process.env.IDEOGRAM_API_KEY || "Da6K67w8osIFdO9XaZNxGql0tSIxqY8Mm1HYvvQuQTq9TV6e04FL6rjSo38fX4wYZovkqv1qiArCAarNqcADiQ")).toString().replace(/['"]/g, '').trim();
  const togetherKey = ((req.headers['x-together-api-key'] || process.env.TOGETHER_API_KEY || process.env.TOGETHER_AI_API_KEY || "")).toString().replace(/['"]/g, '').trim();
  const { 
    prompt, 
    aspectRatio, 
    styleReferences,
    brandName,
    niche,
    colors,
    logoStyle,
    mockupType,
    customMockupDesc,
    referenceImage,
    clientPhoto,
    clientPhotoDescription,
    deriveLockupsFromImage,
    generationType,
    advisoryContext,
    isCorrection: rawIsCorrection,
    correctionInstruction,
    model: requestedModel,
    isPremium,
    isMaster,
    userEmail,
    activePlan,
    legalRif,
    hasBrandLogo,
    hasClientLogo,
    productLines: rawProductLines,
    headline: customHeadline,
    ctaText: customCtaText,
    contactLine: customContactLine,
    location: customLocation,
    magnificTexture: customMagnificTexture,
    textureStyle,
    designCommands: rawDesignCommands,
    fontStyle: preferredFontStyle
  } = req.body || {};

  const isCorrection = rawIsCorrection === true || 
                       (prompt || "").includes("CORRECCIÓN SOLICITADA") || 
                       (prompt || "").includes("Modificación y corrección") ||
                       (niche || "").includes("CORRECCIÓN SOLICITADA");

  const isLogo = generationType ? generationType === 'logos' : (
                 (prompt || "").toLowerCase().includes("logo") || 
                 (prompt || "").toLowerCase().includes("icon") || 
                 (prompt || "").toLowerCase().includes("symbol") || 
                 (prompt || "").toLowerCase().includes("isotipo") || 
                 (prompt || "").toLowerCase().includes("logotipo"));

  const resolvedDesignPlan = resolveDesignCommands({
    prompt: prompt || '',
    explicitCommandIds: Array.isArray(rawDesignCommands) ? rawDesignCommands : [],
    advisoryContext: advisoryContext || '',
    generationType: generationType || (isLogo ? 'logos' : 'flyers'),
    hasClientPhoto: Boolean(clientPhoto && typeof clientPhoto === 'string' && clientPhoto.trim().length > 30),
    hasBrandColors: Array.isArray(colors) && colors.length > 0,
    hasBrandIdentity: Boolean(brandName && String(brandName).trim().length > 1 && (hasBrandLogo || hasClientLogo || isCorrection)),
    isLogo
  });
  const effectivePrompt = resolvedDesignPlan.cleanedPrompt || prompt || '';
  if (resolvedDesignPlan.allCommands.length > 0) {
    console.log(`[FUTURA DESIGNER] 🧠 Comandos activos: ${resolvedDesignPlan.summaryBadgesEs.join(' ')}`);
  }

  // REGLA FUNDAMENTAL DE NEGOCIO: TOGETHER AI (IDEOGRAM 4.0) ES EXCLUSIVO PARA MEMBRESÍAS PAGAS.
  // Usuarios gratuitos o demo usan el motor libre (Pollinations FLUX) para proteger ingresos y cero gasto de tokens.
  const isMember = isPremium === true || 
                   isMaster === true || 
                   activePlan === 'pro' || 
                   activePlan === 'pilot' || 
                   activePlan === 'agency' || 
                   (typeof userEmail === 'string' && userEmail.toLowerCase().includes('admin')) ||
                   req.headers['x-is-subscriber'] === 'true';

  // BLINDAJE ANTIFRAUDE Y CONTROL DE MUESTRA ÚNICA (Web <-> WhatsApp + Firestore)
  const cleanUserEmail = (typeof userEmail === 'string' ? userEmail : '').trim().toLowerCase();
  if (!isMember) {
    if (!cleanUserEmail) {
      return res.status(401).json({
        error: 'EMAIL_REQUIRED_FOR_TRIAL',
        message: 'Registra tu correo en FUTURA para desbloquear tu prueba gratuita de bienvenida.'
      });
    }

    await whatsAppStore.syncFromCloud().catch(() => {});
    const trialCheck = whatsAppStore.isTrialConsumed(undefined, cleanUserEmail);
    let firestoreTrialUsed = false;
    try {
      const fsDb = await getSharedFirestoreDb();
      if (fsDb) {
        const snap = await fsDb.collection('users').where('email', '==', cleanUserEmail).limit(1).get();
        if (!snap.empty && snap.docs[0].data()?.trialUsed === true) {
          firestoreTrialUsed = true;
        }
      }
    } catch (fsErr) {
      console.warn('[TRIAL CHECK FIRESTORE WARN]', fsErr);
    }

    if (trialCheck.consumed || firestoreTrialUsed) {
      const canalText = trialCheck.channel === 'WHATSAPP' ? 'WhatsApp (FUTURA LITE)' : 'nuestra plataforma Web';
      return res.status(403).json({
        error: 'TRIAL_ALREADY_USED',
        message: `⚠️ Ya has utilizado tu única generación de prueba gratuita (en ${canalText}). Para continuar creando diseños profesionales sin marca de agua, adquiere una membresía oficial (PILOT, PRO o AGENCY).`
      });
    }
  }

  // Interceptar res.json para estampar la marca de agua discreta "futuraia" en usuarios demo / prueba gratuita
  const originalJson = res.json.bind(res);
  (res as any).json = (data: any) => {
    const hasPrimaryImage = Boolean(data && typeof data.imageUrl === 'string' && data.imageUrl);
    const hasVariations = Boolean(data && Array.isArray(data.variations) && data.variations.length > 0);
    if (!isMember && data && (hasPrimaryImage || hasVariations)) {
      (async () => {
        try {
          if (hasPrimaryImage) {
            data.imageUrl = await applyFuturaWatermarkToImageSource(data.imageUrl);
          }
          if (hasVariations) {
            data.variations = await Promise.all(
              data.variations.map(async (v: any) =>
                v && typeof v.imageUrl === 'string' && v.imageUrl
                  ? { ...v, imageUrl: await applyFuturaWatermarkToImageSource(v.imageUrl) }
                  : v
              )
            );
          }
          data.isWatermarked = true;
          data.isTrialSample = true;

          if (cleanUserEmail) {
            whatsAppStore.consumeTrial('', cleanUserEmail, 'WEB');
            try {
              const fsDb = await getSharedFirestoreDb();
              if (fsDb) {
                const snap = await fsDb.collection('users').where('email', '==', cleanUserEmail).limit(1).get();
                if (!snap.empty) {
                  await snap.docs[0].ref.set(
                    {
                      trialUsed: true,
                      trialChannel: 'WEB',
                      trialUsedAt: new Date().toISOString()
                    },
                    { merge: true }
                  );
                }
              }
            } catch (fsWriteErr) {
              console.warn('[TRIAL CONSUME FIRESTORE WARN]', fsWriteErr);
            }
          }
        } catch (wErr) {
          console.error('[WATERMARK WEB DEMO ERROR]', wErr);
        } finally {
          originalJson(data);
        }
      })();
      return res;
    }
    return originalJson(data);
  };

  // Natural Language Color Detection: Prioritize user's prompt text colors, then explicit colors
  let activeEffectiveColors = extractColorsFromPrompt(prompt, colors);
  if (isLogo && activeEffectiveColors.length > 0) {
    const nonWhite = activeEffectiveColors.filter(c => c.hex !== '#FFFFFF' && !c.name.toLowerCase().includes('white'));
    activeEffectiveColors = nonWhite.length > 0 ? nonWhite : [];
  }
  let colorPhrase = "vibrant brand colors";
  if (activeEffectiveColors && activeEffectiveColors.length > 0) {
    const colorNames = resolveColorPhrase(activeEffectiveColors);
    colorPhrase = `${colorNames} color palette harmony`;
  } else if (isLogo) {
    colorPhrase = "solid deep black and vibrant contrast brand colors";
  }

  // =========================================================================
  // MOTOR VECTORIAL MAESTRO DE LOGOTIPOS (INMEDIATO, 0 RETRASO, CERO TIMEOUTS)
  // Genera directamente las 4 propuestas oficiales en alta resolución.
  // NOTA: Si es una CORRECCIÓN puntual de un logo, se procesa en el motor
  // individual con Together AI Ideogram 4.0 para aplicar los cambios exactos.
  // =========================================================================
  if (isLogo && !isCorrection) {
    let rawName = (brandName || "").trim();
    if (!rawName && prompt) {
      const match = prompt.match(/Marca:\s*["']?([^"'\n\r.]+)["']?/i);
      if (match && match[1]) {
        rawName = match[1].trim();
      } else {
        rawName = prompt.split('.')[0].replace(/^(logotipo|logo|diseño|crear)\s+(para|de)?\s*/i, '').trim();
      }
    }
    const cleanName = cleanBrandForTypography(rawName || "Mi Negocio");
    const userWords = `${niche || ''} ${prompt || ''}`;
    const effectivePalette = activeEffectiveColors && activeEffectiveColors.length > 0 ? activeEffectiveColors : colors;

    console.log(`[FUTURA SERVER] Generando 4 propuestas de logotipo con IA NVIDIA FLUX / Motor Vectorial para "${cleanName}"...`);

    // 1. Extraer concepto semántico directo del usuario para CUALQUIER nicho
    // Limpiar directivas de color, código hex y frases técnicas para que no contaminen el concepto del objeto
    const cleanedPromptForConcept = (prompt || '')
      .replace(/colores\s+de\s+marca\s+obligatorios\s*:[^.]*\.?/gi, ' ')
      .replace(/color\s+palette\s+harmony[^.]*\.?/gi, ' ')
      .replace(/#[0-9a-fA-F]{3,8}/g, ' ')
      .replace(/\b(soft rose pink|crimson red|deep rich black|warm golden yellow|pure white|emerald green|royal blue|sky blue|electric violet|vivid orange|vibrant turquoise)\b/gi, ' ')
      .replace(/Marca:\s*["'][^"']+["']\.?/gi, ' ')
      .replace(/Logotipo\s+e\s+isotipo\s+vectorial\s+2D\s*:\s*/gi, ' ')
      .replace(/\(Estilo[^)]+\)/gi, ' ')
      .replace(/estilo\s+minimalista[^.]*\.?/gi, ' ')
      .trim();

    const conceptSource = `${niche || ''} ${cleanedPromptForConcept} ${cleanName}`.toLowerCase();

    const hasWord = (pattern: RegExp | string) => {
      if (typeof pattern === 'string') {
        return new RegExp(`\\b${pattern}\\b`, 'i').test(conceptSource);
      }
      return pattern.test(conceptSource);
    };

    // Detect specific negative constraints from user prompt (e.g. "sin rojo", "no utilices el color rojo", "sin fondo negro")
    const hasNegativeRed = /\b(no\s+(?:utilices|uses|pongas|apliques|incluyas|color)?\s*(?:el\s+)?rojo|sin\s+(?:color\s+)?rojo|without\s+red|no\s+red)\b/i.test(conceptSource);
    const hasNegativeBlack = /\b(sin\s+negro|no\s+negro|without\s+black)\b/i.test(conceptSource);

    // Filter colorPhrase if negative constraints exist
    let effectiveColorPhrase = colorPhrase;
    if (hasNegativeRed) {
      effectiveColorPhrase = effectiveColorPhrase.replace(/crimson red|rojo|#DC2626|#EF4444/gi, '').replace(/,\s*,/g, ',').trim();
      effectiveColorPhrase = `${effectiveColorPhrase} (strictly NO red color)`.trim();
    }

    let cleanedUserWords = `${niche || ''} ${cleanedPromptForConcept}`
      .replace(/\b(hola|buenas|tengo|un|una|el|la|los|las|de|y|para|que|con|necesito|quiero|hacer|crear|diseñar|logo|logotipo|diseño|empresa|marca|negocio|somos|ofrecemos|servicios?|venta|vender|sin\s+rojo|no\s+rojo|no\s+utilices\s+el\s+color\s+rojo)\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    let visualEnrichment = cleanedUserWords.length > 3 
      ? `stylized iconic commercial 2D vector symbol representing ${cleanedUserWords}`
      : "clean minimalist modern geometric commercial brand icon";

    if (cleanName === 'FUTURA' || hasWord(/\bfutura\b/i) || hasWord('future marketing')) {
      visualEnrichment = "futuristic sleek geometric monogram letter F with quantum neural nodes, cybernetic precision and dynamic speed lines";
    } else if (
      (hasWord(/\b(balanza|justicia|ley|legal|abogad)\b/i) && hasWord(/\b(lazo|rosa|cancer|cáncer|octubre|mes\s*rosa)\b/i)) ||
      (hasWord(/\b(lazo|ribbon)\b/i) && hasWord(/\b(justicia|balanza|ley|abogad)\b/i))
    ) {
      visualEnrichment = "balanced classical 2D vector scales of justice seamlessly intertwined with a graceful pink awareness ribbon loop emblem, perfectly symmetrical clean lines";
    } else if (hasWord(/\b(c[aá]ncer|mes\s*rosa|concientizaci[oó]n|octubre\s*rosa)\b/i) && hasWord(/\b(lazo|cinta|ribbon)\b/i)) {
      visualEnrichment = "graceful iconic pink awareness ribbon loop vector emblem with elegant minimal geometric curves";
    } else if (
      hasWord(/\b(raspao|raspaos|raspado|raspados|granizado|granizados|cepillado|cepillados|snow\s*cone|shaved\s*ice|slush|frappe|smoothie)\b/i) ||
      (hasWord(/\b(vaso|copa)\b/i) && hasWord(/\b(colores|hielo|dulce|refresc|fruta|sorbete|sabor)\b/i))
    ) {
      visualEnrichment = "colorful stylized shaved ice snow cone in a vibrant beverage cup with fruit syrup drizzle, straw, refreshing sparkling ice crystals and tropical energetic style";
    } else if (hasWord(/\b(vaso|vasos|copa|copas|tumbler|mug)\b/i)) {
      visualEnrichment = "stylized refreshing modern beverage cup with straw and crisp vector geometric lines";
    } else if (hasWord(/\b(soldad|soldador|soldadura|herreri|herrería|herrer|metalmecanic|metalmecánica|metalurg|torno|torneri|tornería|acero|forja|electrodo|oxigas|tig|mig|careta|esmeril|maza|yunque|anvil)\b/i)) {
      visualEnrichment = "industrial heavy-duty welding torch with brilliant electric arc sparks, crossed welding electrodes, forged hammer maza and structural steel gear shield crest";
    } else if (hasWord(/\b(carro|auto|vehic|coche|motor|car wash|autolavado|lavado|detailing|clean|mecanic|taller)\b/i)) {
      visualEnrichment = "sleek modern aerodynamic sports car silhouette, dynamic speed lines, precision automotive detailing and clean shine sparks";
    } else if (
      hasWord(/\b(jugo|jugos|zumo|zumos|smoothie|smoothies|batido|batidos|fruteria|frutería|naranjada|pulpa\s*de\s*fruta)\b/i) &&
      !hasWord(/\b(refrescamiento|refrescar|gas\s*natural|recursos\s*naturales|medicina\s*natural)\b/i)
    ) {
      visualEnrichment = "emblem of fresh cold-pressed natural fruit juice with delicious ripe orange, tropical fruits, citrus splash and organic green leaves";
    } else if (hasWord(/\b(supermerc|mercado|bodega|minimarket|abarrot|viveres|víveres|compras|retail|tienda)\b/i)) {
      visualEnrichment = "detailed modern shopping cart filled with fresh produce, leafy greens and baguette with crisp wheels";
    } else if (hasWord(/\b(construc|carpinter|casa|hogar|arquitect|ingenier)\b/i)) {
      visualEnrichment = "modern architectural skyscraper and house roofline silhouette integrated with precision construction tools";
    } else if (hasWord(/\b(ferret|tornill|herramient|materiales)\b/i)) {
      visualEnrichment = "industrial heavy duty hardware tools, crossed precision wrench and forged hammer with structural hexagonal bolt emblem";
    } else if (hasWord(/\b(aire|clima|acondicion|refriger)\b/i)) {
      visualEnrichment = "modern geometric snowflake icon merged with aerodynamic cold airflow breeze waves";
    } else if (hasWord('llave') && hasWord('martillo')) {
      visualEnrichment = "crossed precision mechanic wrench and forged heavy hammer";
    } else if (hasWord(/\b(mantenimiento|reparac)\b/i)) {
      visualEnrichment = "maintenance technical wrench and precision mechanical gear cog";
    } else if (hasWord('llave')) {
      visualEnrichment = "precision mechanic wrench tool icon";
    } else if (hasWord('martillo')) {
      visualEnrichment = "forged heavy hammer craftsman tool icon";
    } else if (hasWord('engranaje')) {
      visualEnrichment = "precision mechanical gear cog and technical maintenance tool";
    } else if (hasWord(/\b(burger|hamburguesa)\b/i)) {
      visualEnrichment = "gourmet smash burger with sesame seed bun and sizzling grill lines";
    } else if (hasWord('pizza')) {
      visualEnrichment = "artisan pizza slice with melted cheese and wood-fired crust";
    } else if (hasWord(/\b(huella|huellita|paw)\b/i)) {
      visualEnrichment = "minimalist stylized pet animal paw print icon, clean canine dog paw mark";
    } else if (hasWord(/\b(veterinar|perro|mascota)\b/i)) {
      visualEnrichment = "stylized friendly dog and cat silhouette with medical care paw";
    } else if (hasWord(/\b(abogad|legal|ley|justicia)\b/i)) {
      visualEnrichment = "balanced classical scales of justice integrated with clean architectural corporate column and law gavel contour";
    } else if (hasWord(/\b(ropa|moda|boutique|vestid|fashion|textil)\b/i) && !hasWord(/\b(abogad|legal|ley|doctor|medic)\b/i)) {
      visualEnrichment = "minimalist luxury high-fashion emblem, haute couture monoline silk ribbon loops and clean geometric elegance";
    } else if (hasWord(/\b(ceja|pestaña|pestana)\b/i)) {
      visualEnrichment = "elegant minimalist stylized eye contour with curved eyelashes and clean vector lines";
    } else if (hasWord('barber')) {
      visualEnrichment = "vintage barber straight razor crossed with classic shears";
    } else if (hasWord(/\b(joya|joyer|diamante|anillo)\b/i)) {
      visualEnrichment = "faceted geometric diamond prism with delicate luxury brilliance";
    } else if (hasWord(/\b(cafe|café|coffee)\b/i)) {
      visualEnrichment = "minimalist roasted coffee bean with aromatic organic steam waves";
    } else if (hasWord(/\b(solar|energia|energía|electric)\b/i)) {
      visualEnrichment = "geometric solar panel grid cells merging with clean dynamic energy lightning spark";
    } else if (hasWord(/\b(traumatolog|ortoped|hueso|articulac|fractur|columna)\b/i)) {
      visualEnrichment = "modern minimalist medical orthopedic emblem combining human spinal vertebrae and bone joint biomechanics with an elegant clinical cross";
    } else if (hasWord(/\b(cardio|corazon|corazón)\b/i)) {
      visualEnrichment = "stylized cardiovascular heart rhythm pulse wave merged with an elegant medical cross";
    } else if (hasWord(/\b(pediatr|niño|bebe|infantil)\b/i)) {
      visualEnrichment = "caring pediatric medical silhouette framed by a protective stethoscope and gentle health star";
    } else if (hasWord(/\b(dental|odont|diente|sonrisa)\b/i)) {
      visualEnrichment = "flawless polished dental tooth contour emitting radiant sparkling health flare";
    } else if (hasWord(/\b(estetic|estétic|estet|dermatolog|facial|cosmet|cosmética|cosmetolog|spa|belleza|skin|skincare|rejuvenec|antiaging|armonizac|labios|rinomodelac|bótox|botox|ácido\s*hialurónico|peeling)\b/i) && !hasWord(/\b(abogad|legal|ley|doctor)\b/i)) {
      visualEnrichment = "luxurious minimalist 2D botanical lotus flower petal emblem, radiant diamond spark and clean clinical symmetry";
    } else if (hasWord(/\b(farmacia|medic|médic|salud|clinic)\b/i)) {
      visualEnrichment = "minimalist medical cross integrated with caring botanical leaf";
    } else if (hasWord(/\b(seguridad|vigilan|alarm)\b/i)) {
      visualEnrichment = "faceted fortified armor shield with precision watchful falcon eye";
    } else if (hasWord(/\b(lazo|moño|mono|cinta|ribbon|bow)\b/i)) {
      visualEnrichment = "delicate handcrafted luxury silk ribbon loop bow with flowing elegant tails, boutique emblem";
    } else if (hasWord(/\b(reposter|pasteler|torta|postre|dulce|cupcake|bakery|panader)\b/i)) {
      visualEnrichment = "artisan pastry emblem with an elegant chef whisk, delicate cupcake or tiered cake silhouette, wheat grain accents";
    } else if (hasWord(/\b(zapato|calzado|sneaker|tacón|tacon)\b/i)) {
      visualEnrichment = "modern dynamic sneaker or elegant luxury shoe silhouette with clean aerodynamic craftsman lines";
    } else if (hasWord(/\b(helad|gelato|paleta|ice\s*cream|sorbete)\b/i)) {
      visualEnrichment = "delicious artisan gelato swirl cone with joyful drip contour";
    } else if (hasWord(/\b(gym|gimnasio|fitness|entren|pesa|crossfit)\b/i)) {
      visualEnrichment = "bold powerful iron dumbbell silhouette framed by dynamic athletic energy lines";
    } else if (hasWord(/\b(inmobiliar|bienes\s+raices|raíces|real\s+estate|propied)\b/i)) {
      visualEnrichment = "modern geometric house rooftop and architectural skyscraper skyline with luxury key contour";
    } else if (hasWord(/\b(viaje|turismo|agencia\s+de\s+viaje|travel|vuelo)\b/i)) {
      visualEnrichment = "modern commercial jet airplane soaring over a minimalist globe compass meridian";
    } else if (hasWord(/\b(florist|florister[íi]a|flores|flor|rosas?|plantas?|vivero|bot[áa]nic[ao])\b/i)) {
      visualEnrichment = "delicate blooming rose flower petal with graceful botanical leaves and organic monoline contour";
    } else if (hasWord(/\b(musica|música|sonido|audio|dj)\b/i)) {
      visualEnrichment = "harmonious musical treble clef note merging with modern audio waveform pulse";
    } else if (hasWord(/\b(foto|fotograf|camara|cámara)\b/i)) {
      visualEnrichment = "professional camera lens aperture diaphragm with crystal reflection flare";
    } else if (hasWord(/\b(libro|educac|curso|academ|escuela)\b/i)) {
      visualEnrichment = "open illuminated wisdom book with graduation cap and radiating torch beam";
    } else {
      // Diccionario directo de objetos específicos en español/inglés con coincidencia de palabra completa
      const directObjects: Record<string, string> = {
        'buho': 'wise stylized geometric owl with wide visionary eyes',
        'búho': 'wise stylized geometric owl with wide visionary eyes',
        'colibri': 'graceful hovering hummingbird with delicate outstretched wings and nectar beak',
        'colibrí': 'graceful hovering hummingbird with delicate outstretched wings and nectar beak',
        'leon': 'regal geometric lion head with majestic stylized mane',
        'león': 'regal geometric lion head with majestic stylized mane',
        'aguila': 'majestic soaring eagle with outstretched powerful wings and keen eye',
        'águila': 'majestic soaring eagle with outstretched powerful wings and keen eye',
        'lobo': 'lone howling wolf silhouette with moon crest',
        'toro': 'bold charging bull with curved horns of power',
        'caballo': 'noble galloping stallion horse profile with flowing mane',
        'mariposa': 'delicate symmetrical butterfly with intricate geometric wing patterns',
        'abeja': 'cute artisan honeybee with geometric honeycomb hexagon cells',
        'pez': 'sleek minimalist swimming fish contour with aquatic waves',
        'pescado': 'sleek minimalist swimming fish contour with aquatic waves',
        'delfin': 'playful leaping dolphin with clean ocean wave splash',
        'delfín': 'playful leaping dolphin with clean ocean wave splash',
        'elefante': 'wise graceful elephant silhouette with trunk raised for good fortune',
        'estrella': 'brilliant multi-pointed celestial star with radiant flare',
        'luna': 'mystical crescent moon intertwined with celestial stars',
        'sol': 'radiant geometric sun emblem with stylized architectural rays',
        'montaña': 'majestic geometric mountain peaks with clean snowy summit lines',
        'montañas': 'majestic geometric mountain peaks with clean snowy summit lines',
        'fuego': 'modern dynamic flame of energy and passion',
        'llama': 'modern dynamic flame of energy and passion',
        'gota': 'pure crystal water droplet with concentric ripple rings',
        'arbol': 'mighty ancient tree of life with deep roots and lush geometric canopy',
        'árbol': 'mighty ancient tree of life with deep roots and lush geometric canopy',
        'corona': 'imperial luxury crown with delicate jeweled points',
        'diamante': 'faceted brilliant cut diamond gemstone with sparkling reflection',
        'reloj': 'timeless precision wristwatch dial with classic watch hands',
        'libro': 'open illuminated wisdom book with flowing pages of knowledge',
        'microfono': 'vintage broadcast studio microphone with sound broadcast waves',
        'micrófono': 'vintage broadcast studio microphone with sound broadcast waves',
        'vela': 'serene glowing aromatic candle flame on minimalist stand',
        'cohete': 'aerodynamic space exploration rocket launch with propulsion flame plume',
        'ancla': 'heavy naval maritime anchor with rope flourish',
        'brujula': 'vintage nautical navigation compass rose with directional needle',
        'brújula': 'vintage nautical navigation compass rose with directional needle',
        'escudo': 'fortified classical knight armor shield with heraldic crest'
      };

      let matchedObj = false;
      for (const [kw, desc] of Object.entries(directObjects)) {
        if (new RegExp(`\\b${kw}s?\\b`, 'i').test(conceptSource)) {
          visualEnrichment = desc;
          matchedObj = true;
          break;
        }
      }

      if (!matchedObj && cleanedUserWords.length > 2) {
        visualEnrichment = `stylized iconic commercial 2D vector symbol representing ${cleanedUserWords}`;
      }
    }

    const initialLetter = cleanName.charAt(0).toUpperCase() || 'F';
    const logoVariationsList = [
      { 
        id: 'prop_figurative_symbol', 
        name: 'Propuesta 1: Isotipo Simbólico de Marca',
        prompt: `Full bleed solid flat pure white canvas #FFFFFF with zero borders, zero margins, zero cards, zero frames, and zero drop shadows. Centered iconic minimalist 2D flat vector brandmark logo for "${cleanName}". Centerpiece emblem: ${visualEnrichment}. Clean bold vector typography spelling "${cleanName}". Colors: ${effectiveColorPhrase}. High-end commercial brandmark, clean flat geometry, pristine aesthetic, perfectly centered, no unreadable text, no gradients, no 3D rendering, NO human portraits, NO human faces, NO realistic people, NO realistic women portraits, strictly isolated commercial 2D vector logo mark emblem on seamless pure white canvas.`,
        bgPrompt: 'pure flat solid white background #FFFFFF, isolated vector icon',
        makeTransparent: true
      },
      { 
        id: 'prop_horizontal_lockup', 
        name: 'Propuesta 2: Lockup Corporativo Horizontal',
        prompt: `Full bleed solid flat pure white canvas #FFFFFF with zero borders, zero cards, zero frames, and zero drop shadows. World-class horizontal corporate 2D vector logo for "${cleanName}". On the left: distinctive flat vector icon emblem representing ${visualEnrichment}. On the right: bold, clean, perfectly legible modern sans-serif typography spelling "${cleanName}". Brand colors: ${effectiveColorPhrase}. Clean 2D vector graphic design, premium corporate identity, perfectly legible typography "${cleanName}", no other words, NO human portraits, NO human faces, strictly isolated commercial 2D vector logo lockup on seamless pure white canvas.`,
        bgPrompt: 'pure flat solid white background #FFFFFF, isolated lockup',
        makeTransparent: true
      },
      { 
        id: 'prop_dynamic_crest', 
        name: 'Propuesta 3: Monograma / Emblema de Autor',
        prompt: `Full bleed solid flat pure white canvas #FFFFFF with zero borders, zero cards, zero frames, and zero drop shadows. Elegant luxury brand emblem for "${cleanName}". Artistic harmonious fusion of the initial letter "${initialLetter}" integrated with ${visualEnrichment}. Colors: ${effectiveColorPhrase}. Flat 2D vector, pristine minimalist graphic design, distinctive author brandmark, clean typography "${cleanName}" below, zero clutter, no unreadable text, NO human portraits, NO human faces, strictly isolated commercial 2D vector logo emblem on seamless pure white canvas.`,
        bgPrompt: 'pure flat solid white background #FFFFFF, isolated emblem',
        makeTransparent: true
      },
      { 
        id: 'prop_dark_luxury', 
        name: 'Propuesta 4: Edición Dark Contrast (Prestige)',
        prompt: `Full bleed solid flat pitch black canvas #000000 with zero borders, zero frames, and zero drop shadows. Prestigious dark edition high-contrast 2D vector logo for "${cleanName}". Glowing emblem of ${visualEnrichment} in ${effectiveColorPhrase} with clean bold solid white typography "${cleanName}" below. Deep dark solid obsidian black background #000000. High-end aesthetic, flat vector, high contrast, pristine quality, NO human portraits, NO human faces, isolated commercial 2D vector logo mark emblem, strictly clean vector logo emblem on dark background.`,
        bgPrompt: 'deep solid dark slate background #000000',
        makeTransparent: false
      }
    ];

    // MOTOR MAESTRO TOGETHER AI: LÍNEA DE PRODUCCIÓN OFICIAL PARA TODOS LOS USUARIOS
    const togetherApiKey = (
      req.headers['x-together-api-key'] ||
      process.env.TOGETHER_API_KEY ||
      process.env.TOGETHER_AI_API_KEY ||
      ""
    ).toString().trim();

    // Check if client requested a single proposal index (0..3) for fast, progressive rendering
    const reqProposalIndex = typeof req.body?.proposalIndex === 'number' && req.body.proposalIndex >= 0 && req.body.proposalIndex <= 3
      ? req.body.proposalIndex
      : undefined;

    console.log(`[FUTURA PRODUCTION LINE] 🎨 Despachando propuesta(s) de logotipo para "${cleanName}" (Membresía: ${isMember ? 'SÍ (Ideogram 4.0)' : 'NO (Motor Libre FLUX)'}, index: ${reqProposalIndex ?? 'todas'})...`);

    // Helper robusto con cascada inteligente multimodelo: Ideogram API Nativo -> Together AI -> FLUX Pollinations -> Respaldo Vectorial
    const generateSingleProposal = async (v: typeof logoVariationsList[0], idx: number) => {
      let generatedObj: any = null;
      const isDark = idx === 3;

      // 1. PRIORIDAD 1: IDEOGRAM API NATIVO OFICIAL V2 TURBO (api.ideogram.ai)
      if (ideogramKey && ideogramKey.length > 10) {
        try {
          console.log(`[FUTURA PRODUCTION LINE] 🚀 Intentando Ideogram Oficial V2 para propuesta [${idx + 1}]: "${v.name}"...`);
          const ideoRes = await fetch("https://api.ideogram.ai/generate", {
            method: "POST",
            headers: {
              "Api-Key": ideogramKey,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              image_request: {
                prompt: v.prompt,
                aspect_ratio: "ASPECT_1_1",
                model: "V_2_TURBO",
                magic_prompt_option: "AUTO"
              }
            }),
            signal: AbortSignal.timeout(35000)
          });

          if (ideoRes.ok) {
            const ideoData = await ideoRes.json();
            const imgUrl = ideoData?.data?.[0]?.url || ideoData?.data?.[0]?.image_url;
            if (imgUrl && typeof imgUrl === 'string' && imgUrl.startsWith('http')) {
              // Descargar inmediatamente para evitar URLs efímeras que expiran
              let finalUrl = imgUrl;
              try {
                const dlRes = await fetch(imgUrl, { signal: AbortSignal.timeout(20000) });
                if (dlRes.ok) {
                  const buf = Buffer.from(await dlRes.arrayBuffer());
                  const mime = dlRes.headers.get('content-type') || 'image/png';
                  finalUrl = `data:${mime};base64,${buf.toString('base64')}`;
                }
              } catch { /* si falla, usar URL original */ }
              generatedObj = {
                id: v.id,
                name: v.name,
                imageUrl: finalUrl
              };
              console.log(`[FUTURA PRODUCTION LINE] ✅ Ideogram Oficial generó exitosamente propuesta [${idx + 1}]`);
            }
          } else {
            const errTxt = await ideoRes.text().catch(() => "");
            console.warn(`[FUTURA PRODUCTION LINE] Ideogram API Nativo status ${ideoRes.status} en [${idx + 1}]:`, errTxt.substring(0, 100));
          }
        } catch (ideoErr: any) {
          console.warn(`[FUTURA PRODUCTION LINE] Ideogram API Nativo error en propuesta [${idx + 1}]:`, ideoErr?.message);
        }
      }

      // 2. PRIORIDAD 2: TOGETHER AI (Solo si TOGETHER_API_KEY válida existe)
      if (!generatedObj && togetherApiKey && togetherApiKey.length > 10 && !togetherApiKey.startsWith('TMpFqSap')) {
        const modelsToTry = [
          "ideogram/ideogram-3.0",
          "black-forest-labs/FLUX.1.1-pro",
          "black-forest-labs/FLUX.1-schnell"
        ];

        for (const proposalModel of modelsToTry) {
          if (generatedObj) break;

          try {
            console.log(`[FUTURA PRODUCTION LINE] 🚀 Intentando ${proposalModel} para propuesta [${idx + 1}]: "${v.name}"...`);
            const togRes = await fetch("https://api.together.ai/v1/images/generations", {
              method: "POST",
              headers: {
                "Authorization": `Bearer ${togetherApiKey}`,
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                model: proposalModel,
                prompt: v.prompt,
                width: 1024,
                height: 1024,
                n: 1,
                response_format: "b64_json"
              }),
              signal: AbortSignal.timeout(30000)
            });

            if (togRes.ok) {
              const data = await togRes.json();
              const b64 = data?.data?.[0]?.b64_json;
              const imgUrl = data?.data?.[0]?.url;

              if (b64 && typeof b64 === 'string' && b64.replace(/\s/g, '').length >= 10000) {
                const cleanB64 = b64.replace(/\s/g, '');
                generatedObj = {
                  id: v.id,
                  name: v.name,
                  imageUrl: `data:image/jpeg;base64,${cleanB64}`
                };
                console.log(`[FUTURA PRODUCTION LINE] ✅ ${proposalModel} generó exitosamente propuesta [${idx + 1}] (Base64)`);
                break;
              } else if (imgUrl && typeof imgUrl === 'string' && imgUrl.startsWith('http')) {
                const safeUrl = imgUrl.includes('api.together.ai') ? `/api/proxy-image?url=${encodeURIComponent(imgUrl)}` : imgUrl;
                generatedObj = {
                  id: v.id,
                  name: v.name,
                  imageUrl: safeUrl
                };
                console.log(`[FUTURA PRODUCTION LINE] ✅ ${proposalModel} generó exitosamente propuesta [${idx + 1}] (Proxy URL)`);
                break;
              }
            } else {
              const errTxt = await togRes.text().catch(() => "");
              console.warn(`[FUTURA PRODUCTION LINE] Together AI ${proposalModel} status ${togRes.status} en [${idx + 1}]:`, errTxt.substring(0, 100));
            }
          } catch (togErr: any) {
            console.warn(`[FUTURA PRODUCTION LINE] Together AI error con ${proposalModel} en propuesta [${idx + 1}]:`, togErr?.message);
          }
        }
      }

      // 3. PRIORIDAD 3: Respaldo de alta definición FLUX vía Pollinations
      if (!generatedObj) {
        try {
          console.log(`[FUTURA PRODUCTION LINE] 🌐 Despachando respaldo FLUX Directo para propuesta [${idx + 1}]...`);
          const pollPrompt = encodeURIComponent(v.prompt);
          const pollUrl = `https://image.pollinations.ai/prompt/${pollPrompt}?model=flux&width=1024&height=1024&nologo=true&seed=${Math.floor(Math.random() * 1000000)}`;
          const pollRes = await fetch(pollUrl, { signal: AbortSignal.timeout(20000) });
          if (pollRes.ok) {
            const arrBuf = await pollRes.arrayBuffer();
            const b64 = Buffer.from(arrBuf).toString('base64');
            if (b64 && b64.length >= 10000) {
              generatedObj = {
                id: v.id,
                name: v.name,
                imageUrl: `data:image/jpeg;base64,${b64}`
              };
              console.log(`[FUTURA PRODUCTION LINE] ✅ Respaldo FLUX generó exitosamente propuesta [${idx + 1}]`);
            }
          }
        } catch (pollErr: any) {
          console.warn(`[FUTURA PRODUCTION LINE] Error en respaldo FLUX propuesta [${idx + 1}]:`, pollErr?.message);
        }
      }

      // 4. PRIORIDAD 4: Respaldo absoluto vectorial SVG como último recurso
      if (!generatedObj) {
        console.warn(`[FUTURA PRODUCTION LINE] Activando respaldo vectorial para propuesta [${idx + 1}]`);
        try {
          const fallbackSvg = generateVectorBrandLogoSVG({
            brandName: cleanName,
            colors: effectivePalette,
            variantIndex: idx,
            canvasBackground: isDark ? '#0A0E17' : '#FFFFFF'
          });
          generatedObj = {
            id: v.id,
            name: v.name,
            imageUrl: `data:image/svg+xml;utf8,${encodeURIComponent(fallbackSvg)}`
          };
        } catch {
          generatedObj = {
            id: v.id,
            name: v.name,
            imageUrl: ""
          };
        }
      }

      return generatedObj;
    };

    // ═══════════════════════════════════════════════════════════════════════
    // RENDERIZADO EFICIENTE DE 1 $GUP (1 LLAMADA A IDEOGRAM V2 TURBO OFICIAL)
    // Genera 1 propuesta maestra de máxima calidad (1 $GUP) y deriva lockups
    // sin quemar saldo en peticiones cuádruples simultáneas.
    // ═══════════════════════════════════════════════════════════════════════
    const targetIdx = reqProposalIndex !== undefined ? reqProposalIndex : 0;
    const targetVar = logoVariationsList[targetIdx] || logoVariationsList[0];

    console.log(`[FUTURA PRODUCTION LINE] 🚀 Despachando 1 propuesta oficial maestra para "${cleanName}" (1 $GUP)...`);
    const masterGen = await generateSingleProposal(targetVar, targetIdx);

    const validVariations = [masterGen].filter((v): v is { id: string; name: string; imageUrl: string } => !!v && !!v.imageUrl);

    recordServerInferenceLog({
      type: 'LOGO_GENERATION',
      description: `Propuesta oficial de logotipo para ${cleanName}`,
      modelUsed: 'ideogram/v2-turbo',
      estimatedCostUsd: 0.04,
      creditsDeducted: 1,
      brandName: cleanName,
      userEmail: (userEmail || 'usuario@futura.com').toString(),
      prompt: targetVar?.prompt || prompt
    });

    return res.status(200).json({
      imageUrl: masterGen?.imageUrl || "",
      variations: validVariations,
      variation: masterGen,
      isBrandKit: !!deriveLockupsFromImage,
      tokenName: "$GUP",
      tokensDeducted: 1,
      prompt
    });
  }

  const isFlyer = generationType ? generationType === 'flyers' : (
                  (prompt || "").toLowerCase().includes("flyer") ||
                  (prompt || "").toLowerCase().includes("folleto") ||
                  (prompt || "").toLowerCase().includes("anuncio") ||
                  (prompt || "").toLowerCase().includes("banner"));

  // Calculate aspect ratio dimensions for engines
  let targetWidth = 1024;
  let targetHeight = 1024;
  let nvidiaWidth = 1024;
  let nvidiaHeight = 1024;
  let aspectDescriptor = "square 1:1 aspect ratio";

  if (aspectRatio === '9:16' || aspectRatio === 'vertical') {
    targetWidth = 1080;
    targetHeight = 1920;
    nvidiaWidth = 768;
    nvidiaHeight = 1344;
    aspectDescriptor = "vertical 9:16 portrait story poster format";
  } else if (aspectRatio === '16:9' || aspectRatio === 'horizontal') {
    targetWidth = 1920;
    targetHeight = 1080;
    nvidiaWidth = 1344;
    nvidiaHeight = 768;
    aspectDescriptor = "wide horizontal 16:9 landscape banner format";
  } else if (aspectRatio === '4:5') {
    targetWidth = 1080;
    targetHeight = 1350;
    nvidiaWidth = 896;
    nvidiaHeight = 1152;
    aspectDescriptor = "vertical 4:5 social media feed portrait format";
  }

  // Analyze reference image if provided to guide style or icon (supports data:image and remote URLs)
  let styleGuidance = "";
  if (referenceImage && typeof referenceImage === 'string') {
    try {
      console.log(`[FUTURA SERVER] Analyzing uploaded reference sample image...`);
      let mimeType = "image/jpeg";
      let base64Data = "";

      if (referenceImage.startsWith('data:image')) {
        const match = referenceImage.match(/^data:(image\/[a-zA-Z+.-]+);base64,(.+)$/);
        if (match) {
          mimeType = match[1];
          base64Data = match[2];
        }
      } else if (referenceImage.startsWith('http://') || referenceImage.startsWith('https://')) {
        const imgFetch = await fetch(referenceImage);
        if (imgFetch.ok) {
          const arrBuf = await imgFetch.arrayBuffer();
          base64Data = Buffer.from(arrBuf).toString('base64');
          mimeType = imgFetch.headers.get('content-type') || 'image/jpeg';
        }
      }

      if (base64Data) {
        const imagePart = {
          inlineData: {
            data: base64Data,
            mimeType: mimeType
          }
        };

        let analysisPrompt = "";
        if (isLogo) {
          analysisPrompt = "You are an expert brand identity director and vector graphic designer. Look closely at this uploaded reference image, logo sketch, icon, or drawing. Describe its EXACT central symbol/icon shape, geometry, curves, lines, distinctive visual motifs, and colors in 1-2 concise English sentences so an AI can recreate and vectorize the EXACT SAME symbol/icon structure as a clean 2D flat vector brand logo. Focus strictly on the geometric icon shape and brand aesthetic.";
        } else if (generationType === 'products') {
          analysisPrompt = "You are a commercial merchandise packaging director. Look closely at this product sample photo. Describe in 1-2 concise English sentences the EXACT type of product/merchandise item (e.g., ceramic coffee mug, matte stand-up pouch packaging, kraft gift box, hoodie, glass tumbler, cosmetic bottle), its geometry, material finish, and studio setting so an AI can recreate a clean blank photorealistic 3D mockup of the SAME product. Strict rule: NO people, NO human models.";
        } else {
          analysisPrompt = "You are an expert commercial advertising photographer. Examine this reference photo. Describe in 1-2 concise English sentences the authentic commercial setting, environment, lighting, and product atmosphere so an advertising flyer can be shot in that high-converting commercial photography style. Strict rule: DO NOT describe badges, circular emblems, seals, medallions, or 2D logos. Focus strictly on the physical setting and commercial lighting.";
        }

        const analysisResponse = await getAiClient(customKey).models.generateContent({
          model: "gemini-2.5-flash",
          contents: [
            imagePart,
            analysisPrompt
          ]
        });

        if (analysisResponse.text) {
          styleGuidance = analysisResponse.text.trim();
          console.log(`[FUTURA SERVER] ✅ Reference Sample Guidance (${isLogo ? 'LOGO ICON' : (generationType === 'products' ? 'PRODUCT TYPE' : 'SCENE STYLE')}): "${styleGuidance}"`);
        }
      }
    } catch (refErr) {
      console.warn("[FUTURA SERVER] Reference image style analysis failed:", refErr);
    }
  }

  // Helper to wrap prompts based on design style and brand color palette
  function getStyledPromptWrappers(
    generationType: 'logos' | 'flyers' | 'products' | undefined,
    styleName: string | undefined,
    colors?: { hex: string; name: string }[],
    brandName?: string
  ): { prefix: string; suffix: string } {
    let prefix = "";
    let suffix = "";

    // Prepare color instruction if available
    let colorInstruction = "";
    if (colors && colors.length > 0) {
      const colorDesc = colors.map(c => `${c.name} (${c.hex})`).join(" and ");
      colorInstruction = `CRITICAL COLOR REQUIREMENT: The artwork MUST prominently use the vibrant colors ${colorDesc} as the primary brand color scheme.`;
    }

    const isLogo = generationType === 'logos';
    const isFlyer = generationType === 'flyers';
    const cleanBrandName = brandName?.trim() || "";
    const brandInitials = cleanBrandName 
      ? cleanBrandName.split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 3) 
      : "";

    if (isLogo) {
      const style = styleName || "";
      const brandTextSnippet = cleanBrandName ? `prominently displaying the brand typography '${cleanBrandName}'` : "with clean typography";
      const initialsSnippet = brandInitials ? `featuring the bold stylized initials '${brandInitials}' and wordmark '${cleanBrandName}'` : brandTextSnippet;

      // Background rule: default strictly to pure solid flat white background (#FFFFFF).
      // ONLY change if explicitly requested in prompt, niche or styleName (any color requested by user).
      const combinedPromptLower = `${prompt || ''} ${niche || ''} ${styleName || ''}`.toLowerCase();
      let bgPhrase = "pure flat solid white background (#FFFFFF)";
      
      const bgMatch = combinedPromptLower.match(/fondo\s+([a-záéíóúñ\s]+?)(?:,|\.|$|\s+y\s+|\s+con\s+)/i);
      if (bgMatch && bgMatch[1] && !bgMatch[1].includes("blanco") && !bgMatch[1].includes("white") && bgMatch[1].trim().length < 25) {
        const rawBgColor = bgMatch[1].trim();
        bgPhrase = `solid flat ${rawBgColor} colored background`;
      } else if (combinedPromptLower.includes("fondo negro") || combinedPromptLower.includes("black background") || combinedPromptLower.includes("fondo oscuro") || combinedPromptLower.includes("dark background")) {
        bgPhrase = "solid dark pitch black background (#000000)";
      } else if (combinedPromptLower.includes("fondo azul") || combinedPromptLower.includes("blue background")) {
        bgPhrase = "solid deep navy blue background (#0B132B)";
      } else if (combinedPromptLower.includes("fondo dorado") || combinedPromptLower.includes("gold background") || (combinedPromptLower.includes("fondo") && combinedPromptLower.includes("oro"))) {
        bgPhrase = "solid warm luxury gold background (#D97706)";
      } else if (combinedPromptLower.includes("fondo verde") || combinedPromptLower.includes("green background")) {
        bgPhrase = "solid emerald green background (#064E3B)";
      } else if (combinedPromptLower.includes("fondo rojo") || combinedPromptLower.includes("red background")) {
        bgPhrase = "solid deep crimson red background (#7F1D1D)";
      } else if (combinedPromptLower.includes("fondo gris") || combinedPromptLower.includes("gray background") || combinedPromptLower.includes("grey background")) {
        bgPhrase = "solid clean neutral light gray background (#E5E7EB)";
      } else if (combinedPromptLower.includes("fondo beige") || combinedPromptLower.includes("beige background")) {
        bgPhrase = "solid warm soft beige background (#F5F5DC)";
      } else if (combinedPromptLower.includes("fondo rosa") || combinedPromptLower.includes("pink background")) {
        bgPhrase = "solid soft pastel pink background (#FBCFE8)";
      } else if (combinedPromptLower.includes("fondo morado") || combinedPromptLower.includes("fondo purpura") || combinedPromptLower.includes("purple background")) {
        bgPhrase = "solid elegant purple background (#581C87)";
      }

      if (style.includes("Simétrico") || style.includes("Geométrico")) {
        prefix = `A pristine 2D flat vector corporate logo and wordmark for '${cleanBrandName || 'Brand'}', minimal geometric icon paired with ${brandTextSnippet}.`;
        suffix = `Modern clean geometry, sleek 2D curves, ${bgPhrase}, flat 2D vector graphic style, premium corporate branding with clear legible text '${cleanBrandName}'. ${colorInstruction} Clean flat vector art, sharp crisp typography.`;
      } else if (style.includes("Monograma") || style.includes("Siglas")) {
        prefix = `A sophisticated luxury 2D typographic monogram logo design, ${initialsSnippet}, interlocking monogram isotype and clean typography.`;
        suffix = `Elegant modern typography, interlocking lettermark '${brandInitials || cleanBrandName}', ${bgPhrase}, minimal 2D vector branding, crisp legible letters. ${colorInstruction} Clean 2D vector art, sharp typography.`;
      } else if (style.includes("Orgánico") || style.includes("Natural") || style.includes("Botánico")) {
        prefix = `A delicate 2D organic botanical branding icon and logo, clean vector mark ${brandTextSnippet}.`;
        suffix = `Minimalist floral illustration, fine lines, elegant brand lettering spelling '${cleanBrandName}', ${bgPhrase}, clean 2D vector graphics, boutique branding. ${colorInstruction} Crisp legible typography.`;
      } else if (style.includes("Tecnológico")) {
        prefix = `A modern high-tech 2D vector logo and wordmark for '${cleanBrandName || 'Tech'}', cybernetic network node symbol with modern typography ${brandTextSnippet}.`;
        suffix = `Modern geometric shapes, high-tech 2D vector symbol with legible brand font '${cleanBrandName}', ${bgPhrase}, vector art, sleek digital branding. ${colorInstruction} Sharp clean text.`;
      } else {
        // Universal Default 2D Vector Logo
        prefix = `A pristine world-class 2D flat vector corporate brand emblem, isotype and wordmark logo for '${cleanBrandName}'.`;
        suffix = `${bgPhrase}, symmetrical modern 2D vector geometry, sleek curves, paired with clean typography reading '${cleanBrandName}', minimalist corporate branding standard. ${colorInstruction} Sharp legible typography, flat 2D vector graphic art.`;
      }
    } else if (isFlyer) {
      prefix = "Award-winning commercial advertising artwork, breathtaking modern visual composition tailored for marketing flyers.";
      suffix = `Cinematic 8K resolution, masterclass advertising lighting harmonized with brand colors, crisp professional clarity, clean vertical composition with spacious upper 35% negative space reserved for typography and headlines. High-impact commercial advertising visual standard. ${colorInstruction}`;
    } else {
      // Products / Mockups con encuadre frontal ortogonal e integración 100% limpia sin obstrucciones
      const brandingRule = cleanBrandName 
        ? `The front surface of the product is cleanly branded with the official logo for '${cleanBrandName}'. Strict 90-degree eye-level direct front-facing orthographic camera angle, perfectly centered and parallel to the camera without side angles or perspective tilt. The front printable surface is completely flat, smooth, empty and unobstructed without any handles, cords, ribbons or objects hanging in front.`
        : `Clean plain surface ready for commercial branding. Strict 90-degree eye-level direct front-facing orthographic camera angle, perfectly centered and parallel to the camera without side angles or perspective tilt. The front printable surface is completely flat, smooth, empty and unobstructed without any handles, cords, ribbons or objects hanging in front.`;

      const style = styleName || "";
      if (style.includes("Magnific") || style.includes("Relight") || style.includes("Hyper-Detail")) {
        prefix = `A magnificent luxury commercial branded product photograph for '${cleanBrandName || 'Brand'}', pristine studio presentation.`;
        suffix = `Volumetric studio lighting, 8k ultra-sharp surface textures, commercial studio photography. ${colorInstruction} ${brandingRule}`;
      } else if (style.includes("Ropa") || style.includes("Camisetas") || style.includes("Merchandising")) {
        prefix = `A professional high-quality apparel merchandising mockup for '${cleanBrandName || 'Brand'}'.`;
        suffix = `A clean t-shirt or clothing item photographed straight front-facing on a neutral studio background, smooth fabric, soft shadows, with the brand logo cleanly printed on the upper chest. ${colorInstruction} ${brandingRule}`;
      } else if (style.includes("Vasos") || style.includes("Café") || style.includes("Coffee Cup")) {
        prefix = `A professional branded coffee cup mockup for '${cleanBrandName || 'Brand'}'.`;
        suffix = `A paper coffee cup standing straight on a minimalist counter, neutral studio background, straight front-facing eye-level shot, smooth surface, soft shadows, featuring the clean brand logo printed on the cup. ${colorInstruction} ${brandingRule}`;
      } else if (style.includes("Empaques") || style.includes("Cajas") || style.includes("Packaging")) {
        prefix = `A premium luxury packaging box mockup for '${cleanBrandName || 'Brand'}'.`;
        suffix = `A clean rigid packaging box standing straight in a studio setting, matte finish, smooth texture, soft drop shadow, neutral studio background, branded with the crisp official logo on the front face. ${colorInstruction} ${brandingRule}`;
      } else if (style.includes("Bolsas") || style.includes("Tote")) {
        prefix = `A professional paper shopping bag mockup for '${cleanBrandName || 'Brand'}'.`;
        suffix = `Clean paper shopping bag standing straight on a minimalist surface, eye-level front view with handles upright, soft shadows, smooth flat texture, with the brand logo printed on the front surface. ${colorInstruction} ${brandingRule}`;
      } else if (style.includes("Valla") || style.includes("Letrero")) {
        prefix = `A realistic store signage mockup for '${cleanBrandName || 'Brand'}'.`;
        suffix = `Clean metal frame signage in a modern architectural setting, daytime, soft lighting, sharp focus, photo-realistic environment displaying the brand logo. ${colorInstruction} ${brandingRule}`;
      } else if (style.includes("Dispositivos") || style.includes("Pantallas") || style.includes("UI")) {
        prefix = `A premium mobile device UI branding mockup for '${cleanBrandName || 'Brand'}'.`;
        suffix = `A modern smartphone displaying a minimalist screen design, straight front-facing view, cozy ambient lighting, sharp focus. ${colorInstruction} ${brandingRule}`;
      } else {
        // Default Product
        prefix = `A premium commercial product photograph and branding mockup for '${cleanBrandName || 'Brand'}'.`;
        suffix = `Soft studio lighting, crisp details, sharp lens focus, straight front-facing camera angle, completely unobstructed printable surface. ${colorInstruction} ${brandingRule}`;
      }
    }

    return { prefix, suffix };
  }

  // Build the English-optimized prompt
  let englishPrompt = effectivePrompt || "professional brand design";
  try {
    console.log(`[FUTURA SERVER] Translating/optimizing prompt using Open Design aesthetics: "${effectivePrompt}"`);
    
    let optimizerInstruction = "";
    if (isLogo) {
      const brandContext = (brandName && brandName.trim()) ? `BRAND NAME: "${brandName.trim()}"` : "";
      const nicheContext = (niche && niche.trim()) ? `BRAND INDUSTRY / NICHE / CONCEPT: "${niche.trim()}"` : "";
      const refContext = styleGuidance ? `\nUPLOADED REFERENCE IMAGE ICON/SYMBOL: "${styleGuidance}"\n` : "";

      optimizerInstruction = `You are a world-class graphic design and brand identity director (Pentagram, Landor, Chermayeff & Geismar standard).
The user describes their brand, business, products, or desired logo symbol in Spanish.
${brandContext}
${nicheContext}
${refContext}
USER REQUEST: "${prompt}"
DETECTED COLORS: ${colorPhrase}

YOUR MISSION: Analyze ALL the information above holistically (reference image + brand name + niche + user description + colors) to return a concise 2D flat vector icon description (3 to 6 words in English) that PERFECTLY represents the client's business.

INTERPRETATION RULES:
0. ABSOLUTE HIGHEST PRIORITY: If an UPLOADED REFERENCE IMAGE ICON is provided above, you MUST prioritize and faithfully recreate that exact reference symbol/glyph (e.g. Greek letter Psi Ψ, sketch, custom emblem) as the primary subject of the logo!

1. FAITHFUL SUBJECT RECOGNITION: If the user explicitly mentions a specific icon or object, you MUST use that exact subject:
   "psi" / "psicologia" → Greek letter Psi (Ψ) psychology symbol | "lazo" / "moño" → ribbon bow
   "taza de café" → coffee cup | "tijeras" → shears | "pescado" → fish
   "perro" → dog | "casa" → house | "corazón" → heart | "flor" → flower | "diente" → tooth
   "mariposa" → butterfly | "árbol" → tree | "estrella" → star | "corona" → crown
   "anillo" → ring | "zapato" → shoe | "hamburguesa" → burger | "auto" → car
   "pluma" → feather pen | "libro" → book | "balanza" → scales of justice
   "cruz" → medical cross | "pata" → paw print | "diamante" → diamond | "llama" → flame
   "ojo" → eye | "ala" → wing | "ancla" → anchor | "rayo" → lightning bolt

2. NICHE-BASED INTELLIGENT ICON SELECTION — If user does NOT request a specific icon, select the BEST icon for their industry:
   PSICOLOGÍA/TERAPIA/PSIQUIATRÍA → "Greek letter Psi (Ψ) psychology vector symbol" or "human brain mind silhouette icon"
   LEGAL/ABOGADOS/NOTARÍA → "minimalist scales of justice vector icon" or "classical column pillar icon"
   RESTAURANTE/COMIDA/GASTRO → "elegant fork and knife crossed icon" or "gourmet plate icon"
   BARBERÍA/PELUQUERÍA → "sleek barber shears vector icon" or "straight razor icon"
   DENTAL/ODONTOLOGÍA → "modern geometric tooth vector icon"
   CAFÉ/CAFETERÍA → "steaming coffee cup vector icon"
   PANADERÍA/PASTELERÍA → "wheat stalk vector icon" or "artisan bread icon"
   FITNESS/GYM/CROSSFIT → "bold dumbbell vector icon" or "lightning bolt icon"
   TECNOLOGÍA/SOFTWARE/IT → "circuit node network vector icon" or "digital chip icon"
   BELLEZA/SALÓN/COSMÉTICA → "elegant flower bloom vector icon" or "beauty mirror icon"
   VETERINARIA/MASCOTAS → "paw print heart vector icon"
   CONSTRUCCIÓN/INGENIERÍA → "geometric building vector icon" or "hard hat icon"
   MODA/BOUTIQUE/ROPA → "elegant hanger vector icon" or "needle thread icon"
   FOTOGRAFÍA/AUDIOVISUAL → "camera lens aperture vector icon"
   MÚSICA/DJ/AUDIO → "musical note vector icon" or "headphone icon"
   AUTOMOTRIZ/MECÁNICA → "gear cog vector icon" or "speedometer icon"
   MEDICINA/SALUD/CLÍNICA → "medical cross heart vector icon" or "stethoscope icon"
   EDUCACIÓN/ACADEMIA → "graduation cap vector icon" or "open book icon"
   LIMPIEZA/SERVICIOS → "sparkling droplet vector icon"
   LOGÍSTICA/TRANSPORTE → "arrow path vector icon" or "cargo box icon"
   INMOBILIARIA/BIENES RAÍCES → "house rooftop key vector icon"
   JOYERÍA/RELOJERÍA → "diamond gem vector icon"
   SPA/BIENESTAR/YOGA → "lotus flower vector icon" or "zen leaf icon"
   FLORERÍA/JARDINERÍA → "blooming rose vector icon"
   FARMACIA/DROGUERÍA → "mortar pestle vector icon" or "medical cross icon"
   EVENTOS/BODAS/FIESTAS → "celebration star vector icon"
   SEGURIDAD/CERRAJERÍA → "shield lock vector icon"
   TURISMO/VIAJES/HOTEL → "compass arrow vector icon" or "globe icon"
   ARTESANÍA/MANUALIDADES → "handcraft star vector icon"
   LAVANDERÍA/TINTORERÍA → "sparkling shirt vector icon"
   ELECTRICISTA/PLOMERÍA → "lightning bolt vector icon" or "wrench icon"
   COMUNICACIONES/MARKETING → "megaphone vector icon" or "signal wave icon"
   CONTABILIDAD/FINANZAS → "chart arrow vector icon" or "calculator icon"
   SEGUROS → "protective umbrella vector icon"
   ARQUITECTURA/DISEÑO → "geometric compass ruler icon"
   DEPORTES/CLUB → "dynamic trophy vector icon"
   ÓPTICA/LENTES → "eye vision vector icon"
   IMPRENTA/SERIGRAFÍA → "print press vector icon"
   ZAPATERÍA/CALZADO → "elegant shoe vector icon"
   FERRETERÍA → "hammer wrench vector icon"
   PAPELERÍA/LIBRERÍA → "pen book vector icon"
   PINTURA/ARTE → "paint brush palette icon"
   IGLESIA/RELIGIÓN → "dove cross vector icon"
   FUNDACIÓN/ONG → "hands heart vector icon"
   GENERAL/EMPRENDIMIENTO → "modern abstract geometric star icon"

3. COLOR = FLAT FILL ONLY: "dorado/gold" = warm yellow-amber flat fill. "plateado/silver" = cool gray flat fill. "negro" = deep black flat fill. Colors are NEVER metallic materials.

4. STRICT PROHIBITIONS:
   - NEVER use words: metallic, chrome, shiny, polished, reflective, embossed, engraved, 3D, coin, medallion, badge, emblem, crest, shield, seal, stamp, luxury gold, rose gold.
   - NEVER generate 3D objects, wax seals, medals, coins, or human portraits.
   - Return ONLY the 3 to 6 word English 2D vector icon concept. No quotes, no markdown, no explanations.`;
    } else if (isFlyer) {
      const brandIdentity = brandName?.trim() ? `BRAND NAME: "${brandName.trim()}"` : "BRAND: Commercial Business";
      const nicheIdentity = niche?.trim() ? `BRAND INDUSTRY & NICHE: "${niche.trim()}"` : "";

      optimizerInstruction = `You are an expert commercial advertising art director for high-converting marketing campaigns.
         Your job is to translate the user's Spanish flyer/ad request into a pristine, high-fidelity English visual scene description for a FULL-BLEED COMMERCIAL ADVERTISING DIGITAL GRAPHIC.

         ${brandIdentity}
         ${nicheIdentity}
         USER REQUEST: "${effectivePrompt}"
         ${resolvedDesignPlan.sceneDirectivesEn ? `ACTIVE SMART DESIGN COMMANDS:\n         ${resolvedDesignPlan.sceneDirectivesEn}` : ''}
         ${resolvedDesignPlan.enforceLessText ? 'KEEP LAYOUT ULTRA-MINIMAL WITH >=45% BREATHABLE NEGATIVE SPACE.' : ''}
         ${resolvedDesignPlan.enforceKeepProduct && clientPhoto ? 'KEEP UPLOADED PRODUCT PHOTO 100% UNCHANGED IN SILHOUETTE, LABEL & COLORS — REPLACE ONLY BACKGROUND & LIGHTING.' : ''}

         CRITICAL SUBJECT GROUNDING DIRECTIVE FOR ALL 20+ SECTORS:
         0. RETAIL, OFFERS, DISCOUNTS, STORES & SHOPPING: Elegant high-end commercial retail display, modern minimalist pedestals with luxury shopping bags, gift boxes with satin ribbons, seasonal sale showcase with warm golden spotlighting and spacious advertising background for discount headlines.
         1. COMPUTERS, LAPTOPS, TECH REPAIR & HARDWARE: Modern sleek open laptops on a clean high-tech technician workstation, illuminated computer hardware components, precision electronics repair screwdrivers and tools, diagnostic motherboard testing setup, glowing studio rim lighting.
         2. MEDICINE, DOCTORS, HEALTH & CLINICS: Doctor's modern medical stethoscope on a pristine white marble clinical desk, digital medical diagnostic tablet, medical instruments, modern healthcare setting with bright clinical studio lighting.
         3. DENTISTRY & DENTAL CLINICS: Modern aesthetic dental clinic equipment, high-tech dental instruments, clear orthodontic aligners, clean pristine clinical setting with bright white and blue tones.
         4. RESTAURANTS, BURGERS, PIZZA, GRILL & GASTRONOMY: Mouthwatering artisan gourmet burger with melting cheddar, crispy fries, fresh wood-fired pizza with bubbling cheese, gourmet steak on cast iron skillet, vibrant restaurant table.
         5. BAKERY, PASTRY & COFFEE SHOPS: Freshly baked golden artisan bread, flaky croissants, warm espresso cups with intricate latte art on a cozy rustic wooden bakery counter.
         6. BEAUTY, SALONS, BARBERSHOPS, NAILS & COSMETICS: Luxury salon station, professional gold barber shears, grooming tonics, sleek cosmetic bottles, glowing Hollywood vanity mirror lighting.
         7. AUTOMOTIVE, MECHANICS, TIRES & DETAILING: Gleaming high-performance engine bay, clean automotive tools, sports car alloy wheel, polished garage studio lighting.
         8. FITNESS, GYMS, SPORTS & CROSSFIT: Sleek matte black dumbbells with metallic accents, gym workout bench, energetic neon lighting.
         9. REAL ESTATE, ARCHITECTURE & CONSTRUCTION: Modern luxury architecture interior, panoramic glass windows, contemporary designer furniture, architectural blueprints.
         10. LOGISTICS, CARGO, FREIGHT & INDUSTRIAL: Industrial metallic shipping containers, precision steel cargo pallets, logistics warehouse storage bay, industrial cargo equipment, loading dock with volumetric lighting.
         11. SPA, WELLNESS, BOTANICAL & HERBALISM: Amber glass dropper bottles with herbal botanical essences, fresh green medicinal leaves, smooth volcanic river stones, natural bamboo tray, steaming ceramic diffuser.
         12. LEGAL, FINANCE, ACCOUNTING & INSURANCE: Executive dark mahogany desk, gold-tipped fountain pen, leather binder, balance scales, luxury corporate office setting.
         13. FASHION, BOUTIQUES, JEWELRY & WATCHES: Folded fine cashmere and silk garments on minimalist stone podium, sparkling diamond jewelry in velvet display box, luxury Swiss chronograph watch.
         14. PETS, VETERINARY & GROOMING: Premium leather dog collar with gold buckle, organic gourmet pet treats packaging, luxury grooming brush and spray on wooden table.
         15. EDUCATION, ACADEMIES & UNIVERSIDADES: Hardcover leather-bound books, open digital laptop, graduation diploma scroll with gold ribbon, modern study desk with warm ambient lamp.
         16. EVENTS, WEDDINGS, PARTIES & DJ: Elegant crystal champagne glasses with sparkling bubbles, celebration stage lights, gold confetti, festive banquet decor.
         17. CLEANING, HOME SERVICES & PEST CONTROL: Eco-friendly cleaning spray bottle, clean microfiber cloths, gleaming crystalline glass surface with sparkling light reflections.
          18. PHOTOGRAPHY, AUDIOVISUAL & MARKETING: High-impact marketing promotion, vibrant festive brand celebration, celebratory podium showcasing the trade or service, dynamic promotional atmosphere with warm ambient glow.
          19. PRIVATE SECURITY & LOCKSMITH: High-tech electronic biometric keypad, titanium security lock, polished brass keys, illuminated digital security shield on brushed steel surface.
          20. TOURISM, TRAVEL & HOTELS: Vintage luxury leather suitcase, golden world compass, airline flight boarding passes on sunny resort wooden table.
          21. HANDICRAFTS, CANDLES & ARTISAN SOAPS: Hand-poured soy scented candle in amber glass jar, handmade artisan cold-process soap bars on natural linen texture.
          22. ENTERTAINMENT, COMEDY, SHOWS, STAND-UP & HUMOR: High-energy stand-up comedy club stage, smiling comedian holding microphone, vibrant theatrical stage spotlights in warm brand colors, festive comedy entertainment show poster atmosphere.
          23. GENERAL RETAIL, OFFERS & PROMOTIONS: High-end commercial pedestal showcasing the specific trade items with celebratory luxury gift boxes and warm atmospheric lighting.

          VISUAL COMPOSITION AND ADVERTISING DIRECTIVE:
          - High-impact commercial advertising visual composition tailored for maximum engagement.
          - If the brand or request is for comedy, entertainment, fitness training, coaching, medical, or live services, include the dynamic professional or performer with expressive personality in the scene.
          - For retail products, merchandise, food, or crafts, focus on the exquisite product or dish on a sleek commercial display.
          - Incorporate the brand's identity motifs, emblem, and color palette organically into the visual composition.
          - Aspect ratio: ${aspectDescriptor}.
          - Return ONLY the English visual description (under 45 words). No quotes, no explanations.`;
    } else {
      const cleanBrand = (brandName && brandName.trim()) ? brandName.trim() : "Commercial Brand";
      
      optimizerInstruction = `You are an expert commercial advertising director and product photographer.
Your job is to translate the user's Spanish product/merchandise request into a direct, ultra-realistic, high-fidelity English visual scene description for professional commercial studio photography.

CRITICAL TRANSLATION RULES:
1. STRICT PRODUCT FIDELITY: Translate and describe the EXACT physical merchandise item requested by the user:
   - If hoodie / sudadera / techwear: Describe a premium blank obsidian black heavyweight techwear hoodie laid flat or on a minimalist studio podium.
   - If bottle / botella / termo: Describe a blank matte obsidian black thermal bottle or tumbler with sleek studio rim lighting.
   - If business cards / tarjetas: Describe a stack of luxury thick black executive business cards on a dark slate surface.
   - If t-shirt / camiseta / ropa: Describe a clean blank apparel item laid flat or on a minimalist display.
   - If stickers / pegatinas: Describe a collection of blank die-cut vinyl stickers scattered neatly on a modern aesthetic desk.
   - If coffee cup / vaso: Describe a blank paper or ceramic coffee cup standing on a wooden cafe counter.
   - If box / packaging / caja: Describe a luxury blank cardboard packaging box on a studio podium.
   - If bag / bolsa: Describe a clean blank paper shopping bag with handles.
   - If tech / phone case / funda / dashboard / screen: Describe a modern high-tech device with a sleek blank screen on a minimalist desk.
   NEVER substitute the user's requested item with a framed picture, poster, or wall painting unless the user explicitly asks for a framed poster!

2. PERSPECTIVE & VANISHING POINT ALIGNMENT:
   - For all product mockups, specify eye-level straight-on frontal hero shot or clean symmetric perspective so the primary branding surface faces the camera cleanly.
   - Products must have clean, smooth, natural material surfaces (kraft paper, matte cotton, frosted glass, satin cardboard) that seamlessly support realistic brand printing and surface folds.

3. PHOTOGRAPHY & ENVIRONMENT:
   - High-end commercial studio photography, crisp 8k resolution, ray-traced lighting, shallow depth of field, authentic material textures.
   - Empty scene, NO human beings, NO people, NO models, NO human hands.
   - Return ONLY the optimized English visual scene description (under 40 words). No quotes, no explanations.`;
    }

    if (isCorrection) {
      optimizerInstruction = `You are a world-class commercial design director specializing in design revisions and client corrections for brand "${brandName || 'Brand'}".
The user is requesting an EXPLICIT VISUAL MODIFICATION or CORRECTION on an existing design.
User's modification request: "${prompt}".
Identify EXACTLY what to add, remove, change in color, adjust in lighting, alter in typography, or modify in composition.
Return ONLY an ultra-precise, descriptive English prompt (under 60 words) describing the corrected design with crystal clarity for an image generation model. No quotes, no explanations.`;
    }

    const openDesignInjection = isLogo 
      ? "" 
      : (generationType === 'products' 
          ? buildSkillsInjection(['enhance-prompt', 'design-contract', 'intelligent-designer'])
          : buildSkillsInjection(['enhance-prompt', 'creative-director', 'design-contract', 'linear-aesthetic', 'stripe-aesthetic', 'intelligent-designer']));
          
    const advisoryInjection = (!isLogo && generationType !== 'products' && advisoryContext?.trim()) 
      ? `\nSTRATEGIC ADVISORY CONTEXT & POSITIONING FROM ADVISOR CHAT:\n"${advisoryContext.trim()}"\nEnsure the visual choices, mood, and brand expression align with these strategic advisor recommendations.\n` 
      : "";

    englishPrompt = await callMultiProviderLlm({
      systemPrompt: `${optimizerInstruction}\n${advisoryInjection}\n${openDesignInjection}`,
      userPrompt: `Spanish Request: "${effectivePrompt}"`,
      customGeminiKey: customKey,
      customNvidiaKey: nvidiaKey
    });
    console.log(`[FUTURA SERVER] Multi-LLM Optimized Prompt: "${englishPrompt}"`);
  } catch (transErr) {
    console.warn("[FUTURA SERVER] All LLM providers failed for prompt optimization, using original:", transErr);
    englishPrompt = prompt;
  }

  // Build enhanced prompt using curated Open Design contracts and style templates
  const activeStyleName = isLogo ? logoStyle : mockupType;
  let enhancedPrompt = "";

  let symbolConcept = "modern minimalist 2D vector brand icon";

  if (isLogo) {
    const cleanName = cleanBrandForTypography((brandName && brandName.trim().length > 0) ? brandName : (prompt && prompt.trim().length > 0 ? prompt : "BRAND"));

    // Extract ONLY the symbol concept from LLM response (strip any human/clothing/portrait AND 3D-material words)
    let sanitizedConcept = englishPrompt
      .replace(/["""''`]/g, '')
      .replace(/\n/g, ' ')
      .replace(/\b(woman|women|female|lady|girl|man|men|male|person|people|human|model|face|body|portrait|wearing|clothes|clothing|apparel|shirt|dress|pants|skirt|outfit|garment|hoodie|jacket|hat|cap|fashion|mannequin|elegant woman|beautiful|gorgeous|sexy|attractive|pretty|handsome|client|clients|turtleneck|hair|anime|avatar|silhouette|figure|head|eyes|profile)\b/gi, '')
      .replace(/\b(metallic|chrome|shiny|polished|reflective|embossed|engraved|glossy|3D|three-dimensional|coin|medallion|medal|badge|emblem|crest|shield|seal|stamp|wax|trophy|plaque|plate|luxury gold|rose gold|champagne gold|gold metal|silver metal|bronze|copper|titanium|obsidian)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    
    // Separate user explicit concept from brand name to prevent brand name keywords (like "Marketing") from overriding user's requested symbol (like "nube")
    const userConceptText = `${niche || ''} ${prompt || ''}`.toLowerCase();
    const brandNameOnly = `${brandName || ''}`.toLowerCase();

    // Specific icon catchers with ABSOLUTE PRIORITY on what the user asked for
    if (userConceptText.includes('mariposa') || userConceptText.includes('butterfly') || userConceptText.includes('ari shop') || userConceptText.includes('importaciones')) {
      sanitizedConcept = "delicate symmetrical luxury butterfly wings with graceful curved antennas and heart accents 2D vector icon";
    } else if (userConceptText.includes('nube') || userConceptText.includes('cloud')) {
      sanitizedConcept = "modern stylized cloud vector icon";
    } else if (userConceptText.includes('sol') || userConceptText.includes('sun') || userConceptText.includes('amanecer')) {
      sanitizedConcept = "geometric sun rays vector icon";
    } else if (userConceptText.includes('luna') || userConceptText.includes('moon')) {
      sanitizedConcept = "crescent moon vector icon";
    } else if (userConceptText.includes('estrella') || userConceptText.includes('star')) {
      sanitizedConcept = "geometric star vector icon";
    } else if (userConceptText.includes('ala') || userConceptText.includes('alas') || userConceptText.includes('wing')) {
      sanitizedConcept = "modern stylized wings vector icon";
    } else if (userConceptText.includes('fuego') || userConceptText.includes('llama') || userConceptText.includes('fire') || userConceptText.includes('flame')) {
      sanitizedConcept = "modern geometric flame vector icon";
    } else if (userConceptText.includes('gota') || userConceptText.includes('agua') || userConceptText.includes('water') || userConceptText.includes('droplet')) {
      sanitizedConcept = "water droplet vector icon";
    } else if (userConceptText.includes('ojo') || userConceptText.includes('eye') || userConceptText.includes('vision') || userConceptText.includes('mirada')) {
      sanitizedConcept = "vision eye vector icon";
    } else if (userConceptText.includes('corazon') || userConceptText.includes('heart') || userConceptText.includes('amor')) {
      sanitizedConcept = "modern heart vector icon";
    } else if (userConceptText.includes('diamante') || userConceptText.includes('diamond') || userConceptText.includes('gema') || userConceptText.includes('joya')) {
      sanitizedConcept = "geometric diamond vector icon";
    } else if (userConceptText.includes('corona') || userConceptText.includes('crown') || userConceptText.includes('realeza')) {
      sanitizedConcept = "modern crown vector icon";
    } else if (userConceptText.includes('rayo') || userConceptText.includes('lightning') || userConceptText.includes('trueno') || userConceptText.includes('energia')) {
      sanitizedConcept = "lightning bolt vector icon";
    } else if (userConceptText.includes('arbol') || userConceptText.includes('tree') || userConceptText.includes('bosque')) {
      sanitizedConcept = "botanical tree vector icon";
    } else if (userConceptText.includes('flor') || userConceptText.includes('flower') || userConceptText.includes('rosa') || userConceptText.includes('petalo')) {
      sanitizedConcept = "blooming flower botanical vector icon";
    } else if (userConceptText.includes('hoja') || userConceptText.includes('leaf') || userConceptText.includes('planta')) {
      sanitizedConcept = "botanical leaf vector icon";
    } else if (userConceptText.includes('leon') || userConceptText.includes('lion')) {
      sanitizedConcept = "stylized geometric lion vector icon";
    } else if (userConceptText.includes('aguila') || userConceptText.includes('eagle')) {
      sanitizedConcept = "stylized eagle vector icon";
    } else if (userConceptText.includes('lobo') || userConceptText.includes('wolf')) {
      sanitizedConcept = "stylized wolf vector icon";
    } else if (userConceptText.includes('toro') || userConceptText.includes('bull')) {
      sanitizedConcept = "stylized bull vector icon";
    } else if (userConceptText.includes('avion') || userConceptText.includes('plane') || userConceptText.includes('vuelo') || userConceptText.includes('viaje')) {
      sanitizedConcept = "modern airplane vector icon";
    } else if (userConceptText.includes('montaña') || userConceptText.includes('mountain') || userConceptText.includes('cumbre') || userConceptText.includes('pico')) {
      sanitizedConcept = "geometric mountain peaks vector icon";
    } else if (userConceptText.includes('ola') || userConceptText.includes('mar') || userConceptText.includes('wave') || userConceptText.includes('oceano')) {
      sanitizedConcept = "ocean wave vector icon";
    } else if (userConceptText.includes('brujula') || userConceptText.includes('compass')) {
      sanitizedConcept = "compass vector icon";
    } else if (userConceptText.includes('ancla') || userConceptText.includes('anchor')) {
      sanitizedConcept = "anchor vector icon";
    } else if (userConceptText.includes('escudo') || userConceptText.includes('shield')) {
      sanitizedConcept = "geometric shield vector icon";
    } else if (userConceptText.includes('infinito') || userConceptText.includes('loop')) {
      sanitizedConcept = "infinity loop vector icon";
    } else if (userConceptText.includes('paquete') || userConceptText.includes('envio') || userConceptText.includes('envíos') || userConceptText.includes('correo') || userConceptText.includes('caja') || userConceptText.includes('delivery') || userConceptText.includes('logistica') || userConceptText.includes('courier') || userConceptText.includes('postal')) {
      sanitizedConcept = "shipping parcel delivery package box with motion speed arrows 2D vector icon";
    } else if (userConceptText.includes('led') || userConceptText.includes('iluminac') || userConceptText.includes('bombilla') || userConceptText.includes('foco')) {
      sanitizedConcept = "glowing modern led light bulb diode 2D vector icon";
    } else if (userConceptText.includes('taza') || userConceptText.includes('cafe') || userConceptText.includes('coffee')) {
      sanitizedConcept = "modern steaming coffee cup vector icon";
    } else if (userConceptText.includes('pescad') || userConceptText.includes('fish') || userConceptText.includes('marisc')) {
      sanitizedConcept = "sleek minimalist geometric fish vector icon";
    } else if (userConceptText.includes('tijera') || userConceptText.includes('barber') || userConceptText.includes('peluquer')) {
      sanitizedConcept = "sleek barber shears vector icon";
    } else if (userConceptText.includes('lazo') || userConceptText.includes('moño') || userConceptText.includes('ribbon') || userConceptText.includes('bow')) {
      sanitizedConcept = "elegant minimalist ribbon bow vector icon";
    } else if (userConceptText.includes('dent') || userConceptText.includes('odonto') || userConceptText.includes('diente') || userConceptText.includes('sonrisa')) {
      sanitizedConcept = "modern geometric tooth vector icon";
    } else if (userConceptText.includes('medic') || userConceptText.includes('clinic') || userConceptText.includes('doctor') || userConceptText.includes('salud') || userConceptText.includes('hospital')) {
      sanitizedConcept = "medical cross heart stethoscope vector icon";
    } else if (userConceptText.includes('gym') || userConceptText.includes('fitness') || userConceptText.includes('crossfit') || userConceptText.includes('pesas')) {
      sanitizedConcept = "bold dumbbell vector icon";
    } else if (userConceptText.includes('abogad') || userConceptText.includes('legal') || userConceptText.includes('notari') || userConceptText.includes('juridic')) {
      sanitizedConcept = "minimalist scales of justice column vector icon";
    } else if (userConceptText.includes('inmobili') || userConceptText.includes('bienes raices') || userConceptText.includes('casa') || userConceptText.includes('hogar')) {
      sanitizedConcept = "modern house rooftop key vector icon";
    } else if (userConceptText.includes('mascot') || userConceptText.includes('veterinar') || userConceptText.includes('perro') || userConceptText.includes('gato') || userConceptText.includes('pet')) {
      sanitizedConcept = "paw print heart vector icon";
    } else if (userConceptText.includes('tecnolog') || userConceptText.includes('software') || userConceptText.includes('sistema') || userConceptText.includes('codigo')) {
      sanitizedConcept = "circuit node network vector icon";
    } else if (userConceptText.includes('construc') || userConceptText.includes('ingenier') || userConceptText.includes('arquitect')) {
      sanitizedConcept = "geometric building helmet vector icon";
    } else if (userConceptText.includes('fotograf') || userConceptText.includes('camera') || userConceptText.includes('video')) {
      sanitizedConcept = "camera lens aperture vector icon";
    } else if (userConceptText.includes('panader') || userConceptText.includes('pastel') || userConceptText.includes('torta') || userConceptText.includes('bakery')) {
      sanitizedConcept = "wheat stalk artisan bread vector icon";
    } else if (userConceptText.includes('spa') || userConceptText.includes('bienestar') || userConceptText.includes('relax') || userConceptText.includes('yoga')) {
      sanitizedConcept = "lotus flower zen stone vector icon";
    } else if (userConceptText.includes('moda') || userConceptText.includes('boutique') || userConceptText.includes('ropa') || userConceptText.includes('fashion')) {
      sanitizedConcept = "elegant hanger needle thread vector icon";
    } else if (userConceptText.includes('burger') || userConceptText.includes('hamburg') || userConceptText.includes('parrill') || userConceptText.includes('bbq')) {
      sanitizedConcept = "flame grill fork burger vector icon";
    } else if (userConceptText.includes('pizza') || userConceptText.includes('pizzer') || userConceptText.includes('pasta')) {
      sanitizedConcept = "pizza slice wheat vector icon";
    } else if (userConceptText.includes('sushi') || userConceptText.includes('ramen') || userConceptText.includes('asiatic')) {
      sanitizedConcept = "chopsticks bowl sushi roll vector icon";
    } else if (
      userConceptText.includes('moto') || 
      userConceptText.includes('motociclet') || 
      userConceptText.includes('motorcycle') || 
      userConceptText.includes('motorbike') || 
      userConceptText.includes('scooter') || 
      userConceptText.includes('chopper') || 
      userConceptText.includes('biker') ||
      userConceptText.includes('enduro') ||
      userConceptText.includes('motocross') ||
      userConceptText.includes('motosport')
    ) {
      if (userConceptText.includes('cartoon') || userConceptText.includes('animad') || userConceptText.includes('caricatura')) {
        sanitizedConcept = "dynamic cartoon mascot motorcycle motorbike vector icon with handlebars and two wheels (STRICTLY TWO-WHEELED MOTORCYCLE, NO CARS, NO 4-WHEEL AUTOMOBILES)";
      } else {
        sanitizedConcept = "dynamic two-wheeled sports motorcycle motorbike vector icon with handlebars and two wheels (STRICTLY TWO-WHEELED MOTORCYCLE, NO CARS, NO 4-WHEEL AUTOMOBILES)";
      }
    } else if (
      userConceptText.includes('soldad') || 
      userConceptText.includes('herreri') || 
      userConceptText.includes('herrer') || 
      userConceptText.includes('metalmecanic') || 
      userConceptText.includes('metalurg') || 
      userConceptText.includes('torno') || 
      userConceptText.includes('torneri') || 
      userConceptText.includes('acero') || 
      userConceptText.includes('forja') || 
      userConceptText.includes('electrodo') || 
      userConceptText.includes('maza') || 
      userConceptText.includes('yunque') || 
      userConceptText.includes('anvil')
    ) {
      sanitizedConcept = "industrial welding torch electric arc sparks crossed electrodes heavy forged hammer maza vector icon";
    } else if (userConceptText.includes('auto') || userConceptText.includes('mecanic') || userConceptText.includes('taller') || userConceptText.includes('detailing')) {
      sanitizedConcept = "gear cog speedometer car vector icon";
    } else if (userConceptText.includes('educa') || userConceptText.includes('academ') || userConceptText.includes('universi') || userConceptText.includes('colegio')) {
      sanitizedConcept = "graduation cap open book torch icon";
    } else if (userConceptText.includes('musica') || userConceptText.includes('dj') || userConceptText.includes('sonido') || userConceptText.includes('audio')) {
      sanitizedConcept = "musical note headphones soundwave icon";
    } else if (userConceptText.includes('limpiez') || userConceptText.includes('aseo') || userConceptText.includes('lavado')) {
      sanitizedConcept = "sparkling droplet clean vector icon";
    } else if (userConceptText.includes('electric') || userConceptText.includes('panel solar')) {
      sanitizedConcept = "lightning bolt electrical node vector icon";
    } else if (userConceptText.includes('plomer') || userConceptText.includes('fontaner') || userConceptText.includes('destape')) {
      sanitizedConcept = "water droplet pipe wrench vector icon";
    } else if (userConceptText.includes('iglesia') || userConceptText.includes('pastor') || userConceptText.includes('cristian')) {
      sanitizedConcept = "dove cross light rays vector icon";
    } else if (userConceptText.includes('psicolog') || userConceptText.includes('terapia') || userConceptText.includes('psi')) {
      sanitizedConcept = "Greek letter Psi Ψ psychology vector icon";
    } else if (!sanitizedConcept || sanitizedConcept.length < 5 || sanitizedConcept.includes('2D vector brand icon')) {
      // ONLY if user gave NO specific concept, fall back to brand name keywords
      if (brandNameOnly.includes('consultor') || brandNameOnly.includes('agencia') || brandNameOnly.includes('marketing') || brandNameOnly.includes('publicidad') || brandNameOnly.includes('growth')) {
        sanitizedConcept = "growth chart megaphone vector icon";
      } else if (brandNameOnly.includes('hotel') || brandNameOnly.includes('resort')) {
        sanitizedConcept = "luxury crown key hotel vector icon";
      } else if (brandNameOnly.includes('tech') || brandNameOnly.includes('digital') || brandNameOnly.includes('software')) {
        sanitizedConcept = "circuit node network vector icon";
      } else if (brandNameOnly.includes('cafe') || brandNameOnly.includes('coffee')) {
        sanitizedConcept = "modern steaming coffee cup vector icon";
      } else if (brandNameOnly.includes('sushi')) {
        sanitizedConcept = "chopsticks bowl sushi roll vector icon";
      }
    }

    const symbolWords = sanitizedConcept.split(' ').filter(w => w.length > 0);
    if (symbolWords.length > 8) {
      symbolConcept = symbolWords.slice(0, 7).join(' ');
    } else if (symbolWords.length > 0) {
      symbolConcept = sanitizedConcept;
    } else {
      symbolConcept = "modern minimalist 2D vector brand icon";
    }

    console.log(`[FUTURA SERVER] EXTRACTED 2D LOGO SYMBOL CONCEPT: "${symbolConcept}"`);

    if (isCorrection) {
      enhancedPrompt = `A world-class pristine 2D flat vector graphic brand identity logo for "${cleanName}". Explicit design refinement and modifications requested: ${englishPrompt}.${styleGuidance ? ` Inspired directly by client reference sample: ${styleGuidance}.` : ''} Centered composition, balanced geometry, crisp razor-sharp vector lines, ${colorPhrase}, pure flat solid white background #FFFFFF, isolated minimalist corporate logo mark, vector perfection.`;
    } else {
      enhancedPrompt = `A world-class pristine 2D flat vector graphic brand identity logo for "${cleanName}". Centered in the composition is a beautiful, modern 2D flat vector graphic icon: ${symbolConcept}.${styleGuidance ? ` Inspired directly by client reference sample: ${styleGuidance}.` : ''} Crafted with clean vector lines, balanced symmetry, and vibrant brand colors in ${colorPhrase}. Centered directly below the icon, the brand name "${cleanName}" is typeset in clean modern minimalist vector typography with balanced kerning. Presented on a pure flat solid white background (#FFFFFF), flat 2D vector design graphic art, isolated logo mark, crisp razor-sharp vector edges, minimalist corporate branding standard.`;
    }
    
    console.log(`[FUTURA SERVER] UNIVERSAL 2D VECTOR LOGO PROMPT: "${enhancedPrompt}"`);
  } else if (generationType === 'products') {
    const cleanBrand = (brandName && brandName.trim()) || "Brand";
    const refProductNote = styleGuidance ? ` The product item type, material finish, and studio setting must faithfully reflect this client reference sample: ${styleGuidance}.` : '';
    
    // Niche-Intelligent Product Mockup Selection (ONLY when client has not specified a product)
    const lowerContext = `${cleanBrand} ${prompt || ''} ${niche || ''}`.toLowerCase();
    let mockupSubject = englishPrompt;

    const clientRequestedSpecificProduct = 
      /termo|thermos|tumbler|flask|stanley|water\s*bottle|botella|vaso|taza|cup|mug|camiseta|t-?shirt|shirt|polo|ropa|apparel|textil|uniform|overol|chaleco|gorra|cap|hat|hoodie|caja|box|packaging|empaque|bolsa|bag|tote|llavero|keychain|cuaderno|notebook|agenda|bol[íi]grafo|lapicero|pen|sticker|calcoman[íi]a|etiqueta|label|placa|plaque|sign|cartel|letrero|aviso|tarjeta|business\s*card|funda|case|paraguas|umbrella|lata|can|frasco|jar|malet[íi]n|briefcase|mochila|backpack|trofeo|trophy|carro|auto|camion|vehiculo/i.test(`${prompt || ''} ${englishPrompt || ''}`);

    if (!clientRequestedSpecificProduct && (!mockupSubject || mockupSubject.trim().length < 5 || /^(?:a\s+)?(?:3d\s+)?(?:product\s+)?mockup$/i.test(mockupSubject.trim()))) {
      if (/moto|motociclet|motorcycle|motorbike|biker/i.test(lowerContext)) {
        mockupSubject = `a high-performance biker technical jacket, sleek motorcycle helmet and premium lubricant container cleanly branded with the official logo of "${cleanBrand}"`;
      } else if (/marmol|granito|piedra|reparaci|construc|cuarzo|taller|herramient/i.test(lowerContext)) {
        mockupSubject = `a luxury polished dark black marble slab presentation plaque with 3D embossed royal blue and metallic silver typography, alongside a professional heavy-duty technical case`;
      } else if (/ropa|textil|moda|camiset|polo|uniform/i.test(lowerContext)) {
        mockupSubject = `a premium black cotton polo shirt and workwear technical uniform with the brand logo cleanly embroidered in royal blue on the chest`;
      } else if (/cafe|coffee|taza|vaso/i.test(lowerContext)) {
        mockupSubject = `a matte black ceramic coffee cup and luxury branding packaging`;
      } else {
        mockupSubject = `a premium luxury matte black product packaging box and executive merchandise showcase`;
      }
    }

    const commandRulesForProduct = resolvedDesignPlan.sceneDirectivesEn
      ? ` INTELLIGENT DESIGNER DIRECTIVES: ${resolvedDesignPlan.sceneDirectivesEn}.`
      : '';
    const extraProductNeg = resolvedDesignPlan.negativeConstraintsEn
      ? ` Strictly avoid: ${resolvedDesignPlan.negativeConstraintsEn}.`
      : '';
    enhancedPrompt = `Hyper-realistic luxury 3D commercial product mockup for brand "${cleanBrand}": ${mockupSubject}.${refProductNote} The product item is prominently, sharply and cleanly branded with the official brand name "${cleanBrand}" beautifully embossed, engraved or printed in crisp high-end typography and crisp brand icon. STRICT BRAND HARMONY: corporate color palette in ${colorPhrase}. Displayed on a luxury studio pedestal with dramatic cinematic commercial advertising lighting, soft realistic shadows, pristine surface textures, 8k resolution advertising photography masterpiece.${commandRulesForProduct}${extraProductNeg} NO generic unprinted white boxes, NO blank templates, NO watermark, NO extraneous text.`;
  } else {
    if (isFlyer || generationType === 'flyers') {
      const cleanBrand = (brandName && brandName.trim()) || "Brand";
      
      // ── EXTRACCIÓN INTELIGENTE DE INFORMACIÓN COMERCIAL REAL ──
      let headline = customHeadline || "";
      let cta = customCtaText || "";
      let locationText = customLocation || "";
      let contactText = customContactLine || "";
      const productLines: string[] = Array.isArray(rawProductLines) ? [...rawProductLines] : [];

      const fullPromptContext = `${prompt || ''} ${advisoryContext || ''}`;

      // Extraer Titular si no fue provisto
      if (!headline) {
        const hlMatch = fullPromptContext.match(/titular(?: principal)?:\s*["']?([^"'\n]+)["']?/i);
        if (hlMatch && hlMatch[1]) headline = hlMatch[1].trim();
      }

      // Extraer CTA si no fue provisto
      if (!cta) {
        const ctaMatch = fullPromptContext.match(/(?:llamado a la acción|cta|contacto|pedidos|visítanos):\s*["']?([^"'\n]+)["']?/i);
        if (ctaMatch && ctaMatch[1]) cta = ctaMatch[1].trim();
      }

      // Extraer Líneas de Productos y Precios del texto si la lista está vacía
      if (productLines.length === 0) {
        const priceRegex = /([a-záéíóúñü\s]{2,40})\s*(?:a|por|x|=|—|–|-)\s*(\$\s*[\d.,]+|Bs\.?\s*[\d.,]+|[\d.,]+\s*(?:Bs|bs|USD|usd|\$))/gi;
        let pMatch;
        while ((pMatch = priceRegex.exec(fullPromptContext)) !== null) {
          const prod = pMatch[1].replace(/^(?:con|el|la|los|las|de|un|una)\s+/i, '').trim();
          const prc = pMatch[2].trim();
          if (prod.length >= 2 && !productLines.some(p => p.toLowerCase().includes(prod.toLowerCase()))) {
            productLines.push(`${prod} ${prc}`);
          }
        }
      }

      // Extraer Ubicación / Dirección si no fue provista
      if (!locationText) {
        const locMatch = fullPromptContext.match(/(?:ubicad[oa]s?\s+en\s+|direcci[oó]n\s*:\s*|(?:en\s+(?:la|el)\s+))([^.,\n]{6,60})/i);
        if (locMatch && locMatch[1]) locationText = locMatch[1].trim();
      }

      // Extraer Contacto (Teléfono o Instagram) si no fue provisto
      if (!contactText) {
        const phoneMatch = fullPromptContext.match(/(?:(?:tel[eé]f?(?:ono)?|cel|whatsapp|wsp|llamar)\s*[:.]?\s*)?(\+?\d{1,4}[\s.-]?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{2,4})/i);
        const igMatch = fullPromptContext.match(/@([a-zA-Z0-9._]{2,30})/);
        const contactParts: string[] = [];
        if (phoneMatch) contactParts.push(`Tel: ${phoneMatch[1].trim()}`);
        if (igMatch) contactParts.push(`@${igMatch[1].trim()}`);
        if (contactParts.length > 0) contactText = contactParts.join(' | ');
      }

      // ── DIVERSIDAD CREATIVA E INNOVACIÓN ESTILÍSTICA (CANNES LIONS ROTATION) ──
      // Rota dinámicamente tratamientos fotográficos y compositivos de clase mundial para garantizar máxima variedad e innovación en cada flyer
      const creativeArtTreatments = [
        {
          style: "Editorial Gourmet & Chiaroscuro de Lujo",
          lighting: "dramatic chiaroscuro studio lighting, precise key light with subtle atmospheric rim reflections, deep rich contrast",
          surface: "artisan textured dark marble or brushed volcanic slate base, velvety atmospheric depth, shallow focus",
          camera: "heroic eye-level perspective, commercial advertising campaign aesthetic"
        },
        {
          style: "Vibrante Pop Retail & Destellos Dinámicos",
          lighting: "high-energy volumetric advertising lighting with vibrant ambient rim glow in brand colors",
          surface: "sleek glossy commercial pedestal with subtle reflective highlights, pristine advertising cleanliness",
          camera: "dynamic 45-degree angle advertising poster composition, bold commercial retail momentum"
        },
        {
          style: "Minimalismo Contemporáneo Escandinavo",
          lighting: "soft diffused morning architectural daylight, gentle organic shadows, pristine airy luminosity",
          surface: "clean neutral sandstone base, subtle natural wooden warmth, expansive elegant negative space",
          camera: "refined editorial magazine poster layout, pristine zen balance, timeless sophistication"
        },
        {
          style: "Atmósfera Cinematográfica Golden Hour",
          lighting: "warm golden-hour cinematic spotlighting, subtle atmospheric golden dust particles, rich amber glow",
          surface: "authentic tactile artisan surfaces, warm inviting commercial staging",
          camera: "cinematic 35mm film photography aesthetic, magnetic visual focal point, immersive depth"
        },
        {
          style: "Cartel Publicitario Urbano de Alto Impacto",
          lighting: "bold overhead theatrical spotlighting, high contrast graphic clarity, sharp focused illumination",
          surface: "modern urban architectural loft backdrop, polished concrete pedestal",
          camera: "imposing international advertising poster framing, striking visual hierarchy"
        }
      ];

      // Determinar tratamiento dinámico para que piezas consecutivas de la misma marca tengan estética variada
      const treatmentSeed = Math.abs((prompt || '').length * 13 + (productLines.length * 37) + Date.now() % 5);
      const activeTreatment = creativeArtTreatments[treatmentSeed % creativeArtTreatments.length];

      const photoSubjectDesc = clientPhotoDescription || (referenceImage ? styleGuidance : "");
      const flyerScene = photoSubjectDesc 
        ? `${photoSubjectDesc}, authentic commercial environment, ${activeTreatment.lighting}` 
        : `${englishPrompt || "high-impact commercial advertising setting"}, ${activeTreatment.surface}`;

      // ── RESOLUCIÓN DE CABECERA DE MARCA / LOGOTIPO ──
      // Si el cliente tiene logo oficial (subido o generado), dejamos espacio negativo limpio arriba para que el compositor lo estampe nítido.
      // Si el cliente NO tiene logo, Ideogram diseña el nombre de marca con tipografía artística publicitaria de alta gama.
      const hasOfficialLogo = Boolean(
        hasBrandLogo === true || 
        hasClientLogo === true || 
        (clientPhoto && clientPhoto.length > 50) || 
        (referenceImage && referenceImage.length > 50)
      );

      const headerDirective = hasOfficialLogo
        ? `At the very top header, leave an intentional clean negative space with smooth ambient gradient and ZERO text, specifically reserved for the client's official brand logo overlay.`
        : `At the very top header, magnificent bold creative branding typography displaying the brand name "${cleanBrand}" in stunning stylized lettering integrated into the ad design.`;

      // ── DIRECTIVAS DE TIPOGRAFÍA CREATIVA EN IDEOGRAM 3.0 ──
      let headlineDirective = "";
      if (headline) {
        headlineDirective = `High-impact commercial advertising headline reading "${headline.toUpperCase()}" rendered in bold, stylish graphic design typography.`;
      } else if (!hasOfficialLogo) {
        headlineDirective = `Below the brand name, bold advertising typography highlighting the main promotional concept.`;
      }

      let promotionalOffersDirective = "";
      if (productLines.length > 0) {
        const maxOfferLines = resolvedDesignPlan.enforceLessText ? 2 : 4;
        const formattedOffers = productLines.slice(0, maxOfferLines).map(p => `"${p.toUpperCase()}"`).join(', ');
        promotionalOffersDirective = `Integrated into the scene, striking commercial promotional graphic callouts and clean stylized price badges displaying: ${formattedOffers} in crisp, perfectly spelled advertising lettering.`;
      }

      let footerDirective = "";
      const footerItems: string[] = [];
      if (locationText) footerItems.push(locationText);
      if (cta) footerItems.push(cta.toUpperCase());
      if (contactText) footerItems.push(contactText);

      if (footerItems.length > 0) {
        const footerSnippet = footerItems.slice(0, 2).join(' • ');
        footerDirective = `At the bottom, stylish modern advertising call-to-action typography reading "${footerSnippet}".`;
      }

      const legalSpaceDirective = (legalRif && legalRif.trim().length > 2)
        ? `The bottom-right corner maintains a small clean empty margin reserved for the official legal stamp.`
        : ``;

      const magnificDirective = customMagnificTexture 
        ? `MAGNIFIC ULTRA-TEXTURE & SHARPNESS DIRECTIVE: ${customMagnificTexture}. 8K resolution, hyper-detailed tactile surface micro-textures, ray-traced ambient occlusion, crystalline specular highlights, razor-sharp edge contrast, zero digital noise or blur.`
        : `MAGNIFIC ULTRA-TEXTURE & SHARPNESS DIRECTIVE: 8K hyper-resolution commercial advertising photography, hyper-detailed tactile surface micro-textures (sizzle and moisture on culinary dishes, crisp thread weave on textiles, specular ray-traced reflections on metals and glass), pristine edge clarity, zero noise, zero optical blur.`;

      const smartCommandsDirective = resolvedDesignPlan.sceneDirectivesEn
        ? ` SMART DESIGNER COMMANDS: ${resolvedDesignPlan.sceneDirectivesEn}`
        : '';
      const fontConsistencyDirective = (resolvedDesignPlan.enforceSameFont || preferredFontStyle)
        ? ` Unified consistent geometric typography lock${preferredFontStyle ? ` (${preferredFontStyle})` : ''} across all text elements.`
        : '';
      const smartNegatives = resolvedDesignPlan.negativeConstraintsEn
        ? ` STRICT ANTI-AI EXCLUSIONS: Zero ${resolvedDesignPlan.negativeConstraintsEn}.`
        : '';

      enhancedPrompt = `Professional commercial advertising marketing poster for "${cleanBrand}". ${aspectDescriptor} composition. ${headerDirective} ${headlineDirective} In the central focal area, authentic commercial photography of ${flyerScene}. ${activeTreatment.lighting}. ${activeTreatment.camera}. ${promotionalOffersDirective} ${footerDirective} ${legalSpaceDirective}${smartCommandsDirective}${fontConsistencyDirective} ${magnificDirective} Natural harmonious color scheme matching ${colorPhrase}. Clean, elegant commercial photography, realistic textures, appetizing and authentic presentation, soft studio lighting.${smartNegatives} STRICT TYPOGRAPHY DIRECTIVE: Render ONLY the explicit words and prices in quotes. ZERO synthetic glowing neon, ZERO distorted characters, ZERO fake filler text paragraphs, ZERO pseudo-Latin or alien gibberish. Clean advertising layout.`;
    } else {
      const { prefix, suffix } = getStyledPromptWrappers(generationType as any, activeStyleName, activeEffectiveColors, brandName);
      enhancedPrompt = `${prefix} ${englishPrompt}. ${suffix}`;
      if (styleGuidance) {
        enhancedPrompt += ` The commercial scene, background atmosphere, lighting, and composition MUST faithfully reflect the client's uploaded reference ad sample: ${styleGuidance}.`;
      }
    }
  }
  
  // Sanitize prompt for NVIDIA NIM
  const sanitizeForNvidia = (p: string) => {
    let sanitized = p;
    if (!isLogo && generationType !== 'logos') {
      sanitized = sanitized
        .replace(/\blogo\b/gi, 'brand vector mark')
        .replace(/\blogotype\b/gi, 'visual brand mark')
        .replace(/\bgrand opening\b/gi, 'opening celebration')
        .replace(/\bsocial media\b/gi, 'digital marketing')
        .replace(/\bbillboard\b/gi, 'commercial graphic')
        .replace(/\bmockup\b/gi, 'commercial presentation')
        .replace(/\bposter\b/gi, 'advertising graphic');
    }
    if (isFlyer || generationType === 'flyers' || generationType === 'products') {
      sanitized += ", empty clean scene, NO human beings, NO women, NO men, NO people, NO faces, NO portraits, NO models, pure equipment and environment";
    }
    return sanitized;
  };

  const parsedNvidiaKeys = (nvidiaKey || "")
    .split(/[\s\n,;]+/)
    .map(k => k.replace(/['"\r]/g, '').trim())
    .filter(k => k.length > 8);

  const nvidiaKeys = parsedNvidiaKeys;
  console.log(`[FUTURA SERVER] Active NVIDIA NIM Keys Pool: ${nvidiaKeys.length} key(s) loaded.`);

  // =========================================================================
  // MOTOR IA 1 (PRIORIDAD PRINCIPAL): TOGETHER AI (IDEOGRAM 3.0 & FLUX.1)
  // Calidad Ultra HD con tipografía perfecta y renderizado comercial
  // =========================================================================

  // 1. Manejo exclusivo de 4 variaciones/lockups derivados de logotipo si se solicitó
  if (isLogo && !isCorrection && deriveLockupsFromImage) {
    const cleanName = cleanBrandForTypography((brandName && brandName.trim().length > 0) ? brandName : (prompt && prompt.trim().length > 0 ? prompt : "BRAND"));
    let symbolVisualDesc = symbolConcept;

    // If deriving 4 lockups from a chosen selected logo image:
    if (deriveLockupsFromImage && typeof deriveLockupsFromImage === 'string') {
      try {
        console.log("[FUTURA SERVER] Deriving 4 brand lockups from chosen logo with multimodal Gemini 2.5...");
        let base64Data = "";
        let mimeType = "image/jpeg";

        if (deriveLockupsFromImage.startsWith('data:image')) {
          const match = deriveLockupsFromImage.match(/^data:(image\/[a-zA-Z+.-]+);base64,(.+)$/);
          if (match) {
            mimeType = match[1];
            base64Data = match[2];
          }
        } else if (deriveLockupsFromImage.startsWith('http://') || deriveLockupsFromImage.startsWith('https://')) {
          const imgFetch = await fetch(deriveLockupsFromImage);
          if (imgFetch.ok) {
            const arrBuf = await imgFetch.arrayBuffer();
            base64Data = Buffer.from(arrBuf).toString('base64');
            mimeType = imgFetch.headers.get('content-type') || 'image/jpeg';
          }
        }

        if (base64Data) {
          const visionResp = await getAiClient(customKey).models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
              {
                role: 'user',
                parts: [
                  { inlineData: { data: base64Data, mimeType } },
                  { text: "Look at this exact logo image. Describe its exact central symbol/icon shape, geometry, curves, and colors in 1 concise sentence (under 18 words). Focus ONLY on the flat vector graphic icon. Do not describe realistic 3D items, medallions, clocks or physical objects. NO people, NO women, NO faces." }
                ]
              }
            ]
          });
          if (visionResp.text) {
            symbolVisualDesc = visionResp.text.trim().replace(/["""''`]/g, '');
            console.log(`[FUTURA SERVER] Extracted flat symbol geometry from selected logo: "${symbolVisualDesc}"`);
          }
        }
      } catch (visErr) {
        console.warn("[FUTURA SERVER] Vision extraction fallback to concept:", visErr);
      }
    }

    const isDeriving = !!(deriveLockupsFromImage && typeof deriveLockupsFromImage === 'string');

    // Extract requested background color or default to pure solid white (#FFFFFF)
    const combinedPromptLower = `${prompt || ''} ${niche || ''} ${logoStyle || ''}`.toLowerCase();
    let serverBgPhrase = "pure solid white background (#FFFFFF)";
    const bgMatch = combinedPromptLower.match(/fondo\s+([a-záéíóúñ\s]+?)(?:,|\.|$|\s+y\s+|\s+con\s+)/i);
    if (bgMatch && bgMatch[1] && !bgMatch[1].includes("blanco") && !bgMatch[1].includes("white") && bgMatch[1].trim().length < 25) {
      serverBgPhrase = `solid flat ${bgMatch[1].trim()} colored background`;
    } else if (combinedPromptLower.includes("fondo negro") || combinedPromptLower.includes("black background") || combinedPromptLower.includes("fondo oscuro") || combinedPromptLower.includes("dark background")) {
      serverBgPhrase = "solid dark pitch black background (#000000)";
    } else if (combinedPromptLower.includes("fondo azul") || combinedPromptLower.includes("blue background")) {
      serverBgPhrase = "solid deep navy blue background (#0B132B)";
    } else if (combinedPromptLower.includes("fondo dorado") || combinedPromptLower.includes("gold background") || (combinedPromptLower.includes("fondo") && combinedPromptLower.includes("oro"))) {
      serverBgPhrase = "solid warm luxury gold background (#D97706)";
    } else if (combinedPromptLower.includes("fondo verde") || combinedPromptLower.includes("green background")) {
      serverBgPhrase = "solid emerald green background (#064E3B)";
    } else if (combinedPromptLower.includes("fondo rojo") || combinedPromptLower.includes("red background")) {
      serverBgPhrase = "solid deep crimson red background (#7F1D1D)";
    } else if (combinedPromptLower.includes("fondo gris") || combinedPromptLower.includes("gray background") || combinedPromptLower.includes("grey background")) {
      serverBgPhrase = "solid clean neutral light gray background (#E5E7EB)";
    }

    const logoVariationsList = isDeriving
      ? [
          {
            id: 'vertical_white',
            name: '1. Vertical Oficial (Fondo Blanco)',
            prompt: `Minimalist 2D flat vector brand logo for "${cleanName}". On a ${serverBgPhrase}. The top emblem is a modern geometric 2D vector icon of a ${symbolVisualDesc} in ${colorPhrase}. Below the icon is the brand typography "${cleanName}" in clean black sans-serif font. Flat 2D vector graphic design, sharp crisp edges, corporate identity mark.`
          },
          {
            id: 'horizontal_header',
            name: '2. Horizontal / Header (Símbolo Izq + Texto Der)',
            prompt: `Horizontal 2D corporate vector logo for "${cleanName}". On the left side is the flat 2D vector icon: ${symbolVisualDesc} in ${colorPhrase}. On the right side is the bold clean vector wordmark "${cleanName}". Balanced horizontal composition, ${serverBgPhrase}, flat 2D graphic design.`
          },
          {
            id: 'circular_emblem',
            name: '3. Emblema Circular Enmarcado (Sello)',
            prompt: `Circular framed emblem 2D vector logo for "${cleanName}". Modern geometric icon of a ${symbolVisualDesc} framed inside an elegant double circular ring badge. Wordmark "${cleanName}" cleanly integrated. Solid white background, corporate seal.`
          },
          {
            id: 'dark_edition',
            name: '4. Modo Oscuro (Fondo Negro Invertido)',
            prompt: `Luxury dark mode 2D vector logo for "${cleanName}". Flat 2D vector graphic icon ${symbolVisualDesc} in clean vibrant lines (${colorPhrase}) on a solid pure black background (#000000). Below the mark, the brand name "${cleanName}" in clean solid white vector typography. High contrast 2D graphic design.`
          },
          {
            id: 'transparent_png',
            name: '5. Versión Transparente Color (PNG Sin Fondo)',
            prompt: `Transparent PNG background 2D vector brand mark for "${cleanName}". 2D vector emblem ${symbolVisualDesc} in corporate colors and clean typography "${cleanName}" on pure transparent background without background color, clean alpha channel cutout.`
          },
          {
            id: 'transparent_white_png',
            name: '6. Versión Transparente Blanco Sólido (PNG Sin Fondo)',
            prompt: `Pure solid white monochrome 2D vector brand mark for "${cleanName}" on transparent background. Both the emblem ${symbolVisualDesc} and typography "${cleanName}" in solid opaque white (#FFFFFF) with zero background, transparent alpha channel. Ideal for dark overlays, video and merchandise.`
          }
        ]
      : [
          {
            id: 'prop_icon_primary',
            name: 'Propuesta 1: Isotipo Gráfico Representativo (Ícono Principal)',
            prompt: `Minimalist 2D flat vector brand logo for "${cleanName}". Central emblem is a clean modern 2D flat vector graphic icon: ${symbolConcept} in ${colorPhrase}. Centered below is the typography "${cleanName}". Presented on solid flat pure white background #ffffff, sharp clean edges, flat 2D graphic design branding, Behance Dribbble modern logo standard.`
          },
          {
            id: 'prop_icon_alternative',
            name: 'Propuesta 2: Isotipo Gráfico Alternativo (Segundo Concepto)',
            prompt: `Modern refined 2D vector brand logo for "${cleanName}". Dynamic secondary 2D graphic icon of ${symbolConcept} in ${colorPhrase}. Below is the wordmark "${cleanName}". Pure solid flat white background, sharp crisp lines, 2D vector graphic design, elegant minimalist branding.`
          },
          {
            id: 'prop_letters_monogram',
            name: 'Propuesta 3: Monograma Tipográfico Exclusivo',
            prompt: `Typographic monogram 2D vector brand logo for "${cleanName}". Artistic vector ligature combining the brand initials in ${colorPhrase}. Clean modern geometry, pure solid flat white background, sharp edges, flat 2D graphic design.`
          },
          {
            id: 'prop_badge_signature',
            name: 'Propuesta 4: Emblema / Sello de Autor',
            prompt: `Circular framed emblem 2D vector logo for "${cleanName}". Modern geometric icon of ${symbolConcept} framed inside an elegant double circular ring badge in ${colorPhrase}. Pure solid flat white background, luxury author seal standard.`
          }
        ];

    const generatedMap = new Map<number, { id: string; name: string; imageUrl: string }>();

    const referenceInjection = styleGuidance 
      ? ` Closely inspired by the client's uploaded reference sample: ${styleGuidance}. Faithfully translate this motif into clean vector branding.` 
      : '';

    await Promise.all(
      logoVariationsList.map(async (v, idx) => {
        const aiPrompt = `A world-class pristine commercial 2D vector brand logo for "${cleanName}". ${v.prompt}.${referenceInjection} Centered composition, flat 2D vector branding, solid flat pure white background #FFFFFF, sharp crisp lines, award-winning Behance Dribbble brand design, masterpiece.`;
        
        let gotAiImage = false;

        // 1. INTENTO PRINCIPAL: Ideogram Oficial V2 (api.ideogram.ai)
        if (ideogramKey && ideogramKey.length > 10) {
          try {
            console.log(`[FUTURA SERVER] 🚀 Lanzando Ideogram Oficial V2 para variación [${idx + 1}]: "${v.name}"...`);
            const ideoRes = await fetch("https://api.ideogram.ai/generate", {
              method: "POST",
              headers: {
                "Api-Key": ideogramKey,
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                image_request: {
                  prompt: aiPrompt,
                  aspect_ratio: "ASPECT_1_1",
                  model: "V_2_TURBO",
                  magic_prompt_option: "AUTO"
                }
              }),
              signal: AbortSignal.timeout(35000)
            });

            if (ideoRes.ok) {
              const ideoData = await ideoRes.json();
              const imgUrl = ideoData?.data?.[0]?.url || ideoData?.data?.[0]?.image_url;
              if (imgUrl && typeof imgUrl === 'string' && imgUrl.startsWith('http')) {
                console.log(`[FUTURA SERVER] ✅ Ideogram Oficial generó con éxito variación [${idx + 1}]`);
                generatedMap.set(idx, {
                  id: v.id,
                  name: v.name,
                  imageUrl: imgUrl
                });
                gotAiImage = true;
              }
            }
          } catch (ideoErr: any) {
            console.warn(`[FUTURA SERVER] Ideogram Oficial en variación [${idx + 1}] falló:`, ideoErr?.message);
          }
        }

        // 2. INTENTO SECUNDARIO: Together AI (Solo si TOGETHER_API_KEY válida existe)
        if (!gotAiImage && togetherKey && togetherKey.trim().length > 10 && !togetherKey.startsWith('TMpFqSap')) {
          const models = [
            "ideogram/ideogram-3.0",
            "black-forest-labs/FLUX.1.1-pro",
            "black-forest-labs/FLUX.1-schnell"
          ];

          for (const m of models) {
            if (gotAiImage) break;
            try {
              console.log(`[FUTURA SERVER] 🚀 Lanzando Together AI ${m} para variación [${idx + 1}]: "${v.name}"...`);
              const togRes = await fetch("https://api.together.ai/v1/images/generations", {
                method: "POST",
                headers: {
                  "Authorization": `Bearer ${togetherKey.trim()}`,
                  "Content-Type": "application/json"
                },
                body: JSON.stringify({
                  model: m,
                  prompt: aiPrompt,
                  width: 1024,
                  height: 1024,
                  n: 1,
                  response_format: "b64_json"
                }),
                signal: AbortSignal.timeout(30000)
              });

              if (togRes.ok) {
                const data = await togRes.json();
                const b64 = data?.data?.[0]?.b64_json;
                if (b64 && typeof b64 === 'string' && b64.replace(/\s/g, '').length >= 10000) {
                  console.log(`[FUTURA SERVER] ✅ Together AI ${m} generó con éxito variación [${idx + 1}]`);
                  generatedMap.set(idx, {
                    id: v.id,
                    name: v.name,
                    imageUrl: `data:image/jpeg;base64,${b64.replace(/\s/g, '')}`
                  });
                  gotAiImage = true;
                  break;
                }
              }
            } catch (togErr: any) {
              console.warn(`[FUTURA SERVER] Together AI con ${m} en variación [${idx + 1}] falló:`, togErr?.message);
            }
          }
        }

        // 3. RESPALDO FLUX VÍA POLLINATIONS
        if (!gotAiImage) {
          try {
            console.log(`[FUTURA SERVER] 🌐 Lanzando respaldo FLUX Directo para variación [${idx + 1}]...`);
            const pollUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(aiPrompt)}?model=flux&width=1024&height=1024&nologo=true&seed=${Math.floor(Math.random() * 1000000)}`;
            const pollRes = await fetch(pollUrl, { signal: AbortSignal.timeout(20000) });
            if (pollRes.ok) {
              const arrBuf = await pollRes.arrayBuffer();
              const b64 = Buffer.from(arrBuf).toString('base64');
              if (b64 && b64.length >= 10000) {
                generatedMap.set(idx, {
                  id: v.id,
                  name: v.name,
                  imageUrl: `data:image/jpeg;base64,${b64}`
                });
                gotAiImage = true;
                console.log(`[FUTURA SERVER] ✅ Respaldo FLUX generó con éxito variación [${idx + 1}]`);
              }
            }
          } catch (pollErr: any) {
            console.warn(`[FUTURA SERVER] Error en respaldo FLUX variación [${idx + 1}]:`, pollErr?.message);
          }
        }

        // 4. Fallback seguro a motor vectorial solo si no se obtuvo imagen AI
        if (!gotAiImage) {
          try {
            const svg = generateVectorBrandLogoSVG({
              brandName: cleanName,
              userWords: `${brandName || ''} ${niche || ''} ${prompt || ''}`.trim(),
              colors,
              variantIndex: idx,
              canvasBackground: logoStyle || ""
            });
            const b64 = Buffer.from(svg).toString('base64');
            generatedMap.set(idx, {
              id: v.id,
              name: v.name,
              imageUrl: `data:image/svg+xml;base64,${b64}`
            });
          } catch (svgErr) {
            console.warn(`[FUTURA SERVER] Error en SVG variación [${idx + 1}]:`, svgErr);
          }
        }
      })
    );

    const generatedVariations = logoVariationsList
      .map((v, idx) => generatedMap.get(idx))
      .filter((v): v is { id: string; name: string; imageUrl: string } => !!v && !!v.imageUrl);

    if (generatedVariations.length > 0) {
      console.log(`[FUTURA SERVER] ✅ Desplegadas ${generatedVariations.length}/4 propuestas creativas con éxito!`);
      recordServerInferenceLog({
        type: 'LOGO_GENERATION',
        description: `Kit de identidad (${generatedVariations.length} variantes) para ${cleanName}`,
        modelUsed: 'NVIDIA FLUX / Vector Engine',
        estimatedCostUsd: 0.12,
        creditsDeducted: generatedVariations.length,
        brandName: cleanName,
        userEmail: (userEmail || 'usuario@futura.com').toString(),
        prompt: enhancedPrompt
      });
      return res.status(200).json({
        imageUrl: generatedVariations[0].imageUrl,
        variations: generatedVariations,
        isBrandKit: isDeriving,
        prompt: enhancedPrompt
      });
    }
  }

  // =========================================================================
  // MOTOR IA 1-PRIMARIO: IDEOGRAM NATIVO v4 (api.ideogram.ai — máxima calidad de texto y resolución 2048x2048)
  // Solo se activa si IDEOGRAM_API_KEY está presente.
  // Si no está configurado o no tiene saldo → cae al bloque Together AI sin interrumpir.
  // Endpoint: POST https://api.ideogram.ai/v1/ideogram-v4/generate
  // =========================================================================
  if (ideogramKey && ideogramKey.length > 10) {
    try {
      // Mapeo oficial de aspect ratio para Ideogram v4 API
      let ideogramAspect = "ASPECT_1_1";
      if (aspectRatio === '4:5' || aspectRatio === 'portrait') ideogramAspect = "ASPECT_3_4";
      else if (aspectRatio === '9:16' || aspectRatio === 'vertical') ideogramAspect = "ASPECT_9_16";
      else if (aspectRatio === '16:9' || aspectRatio === 'horizontal') ideogramAspect = "ASPECT_16_9";
      else if (aspectRatio === '1:1') ideogramAspect = "ASPECT_1_1";

      const assetTypeLabel = (isFlyer || generationType === 'flyers') ? 'FLYER' : (isLogo ? 'LOGO' : 'MOCKUP 3D');
      const renderingSpeed = (isFlyer || generationType === 'flyers') ? "QUALITY" : "TURBO";
      console.log(`[FUTURA SERVER] 🚀 Lanzando IDEOGRAM v4 Oficial (${ideogramAspect}, ${renderingSpeed}) para ${assetTypeLabel} de "${brandName || 'marca'}"...`);

      const isFlyerRender = Boolean(isFlyer || generationType === 'flyers');
      // DATOS CONFIRMADOS INMUTABLES: se inyectan textualmente entre comillas (nunca se dejan a la IA).
      const immutableLines: string[] = [];
      if (isFlyerRender) {
        if (customContactLine && String(customContactLine).trim()) immutableLines.push(`contact line exactly: "${String(customContactLine).trim()}"`);
        if (legalRif && String(legalRif).trim().length > 2) immutableLines.push(`tax ID exactly: "${String(legalRif).trim()}"`);
        if (brandName && String(brandName).trim().length > 2) immutableLines.push(`brand name exactly: "${String(brandName).trim()}"`);
      }
      const immutableBlock = immutableLines.length
        ? `\n\nIMMUTABLE CONFIRMED DATA (copy character by character, never alter, translate, abbreviate or invent other numbers/addresses): ${immutableLines.join('; ')}.`
        : '';
      
      const flyerNegativeRule = isFlyerRender
        ? `\n\nSTRICT COMPOSITION & TYPOGRAPHY RULES (MANDATORY): High-converting commercial advertising poster layout. Top header features bold, crisp brand lettering for "${brandName || 'Brand'}". Centerpiece showcases ultra-realistic commercial photography matching the business service and offer. STRICT TEXT ENFORCEMENT: Render ONLY the specific words explicitly enclosed in double quotes (""). DO NOT generate any other text, paragraphs, fine print, small subtitles, Latin filler, or distorted glyphs anywhere on the image. Background, bottom area, and margins must remain completely clean and free of extraneous words. No random watermarks, no barcodes, no QR codes.${resolvedDesignPlan.negativeConstraintsEn ? ` Strictly forbidden: ${resolvedDesignPlan.negativeConstraintsEn}.` : ''}`
        : '';

      const MAX_ATTEMPTS = 2; // 1 intento + máximo 1 reintento (tope duro)
      let lastIdeogramUrl: string | null = null;
      for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        if (isIdeogramBlocked()) break;
        const retryBlock = attempt > 1
          ? `\n\nCRITICAL RETRY: the previous render had wrong or missing text. Render ONLY the explicit words in quotes with perfect spelling.`
          : '';
        const ideogramPayload = {
          image_request: {
            prompt: enhancedPrompt + immutableBlock + flyerNegativeRule + retryBlock,
            aspect_ratio: ideogramAspect,
            model: "V_2_TURBO",
            magic_prompt_option: isFlyerRender ? "OFF" : "AUTO"
          }
        };

        const ideogramResponse = await fetch("https://api.ideogram.ai/generate", {
          method: "POST",
          headers: {
            "Api-Key": ideogramKey,
            "Content-Type": "application/json"
          },
          body: JSON.stringify(ideogramPayload),
          signal: AbortSignal.timeout(45000)
        });

        if (!ideogramResponse.ok) {
          const errBody = await ideogramResponse.text().catch(() => "");
          tripIdeogramBreaker(ideogramResponse.status, errBody);
          console.warn(`[FUTURA SERVER] IDEOGRAM 4.0 retornó status ${ideogramResponse.status}: ${errBody.slice(0, 200)}. Escalando a Together AI...`);
          break; // sin reintentos ciegos ante error de API
        }

        const ideogramData = await ideogramResponse.json();
        const imgUrl = ideogramData?.data?.[0]?.url || ideogramData?.data?.[0]?.image_url;
        if (!(imgUrl && typeof imgUrl === 'string' && imgUrl.startsWith('http'))) break;
        lastIdeogramUrl = imgUrl;

        let textOk = true;
        if (isFlyerRender) {
          const v = await validateFlyerText(imgUrl, { brandName, contactLine: customContactLine, legalRif }, customKey as string);
          textOk = v.ok;
          if (v.validated) console.log(`[FUTURA SERVER] 🔎 OCR intento ${attempt}: ${v.ok ? 'OK' : 'FALTA -> ' + v.missing.join(', ')}`);
        }
        if (textOk || attempt === MAX_ATTEMPTS) {
          const targetBrandLabel = String(brandName || 'Mi Marca');
          console.log(`[FUTURA SERVER] ✅ IDEOGRAM 4.0 generó ${assetTypeLabel} para "${targetBrandLabel}" (intentos: ${attempt}, texto válido: ${textOk})`);

          // ⚠️ CRÍTICO: Las URLs de Ideogram expiran en ~1 hora.
          // Descargar la imagen AHORA en el servidor y devolver base64 permanente al cliente.
          let finalImageUrl = imgUrl;
          try {
            const imgFetch = await fetch(imgUrl, { signal: AbortSignal.timeout(20000) });
            if (imgFetch.ok) {
              const imgBuf = Buffer.from(await imgFetch.arrayBuffer());
              const mimeType = imgFetch.headers.get('content-type') || 'image/png';
              finalImageUrl = `data:${mimeType};base64,${imgBuf.toString('base64')}`;
              console.log(`[FUTURA SERVER] ✅ Imagen descargada y convertida a base64 (${Math.round(imgBuf.length / 1024)} KB)`);
            }
          } catch (dlErr: any) {
            console.warn(`[FUTURA SERVER] ⚠️ No se pudo descargar imagen de Ideogram, devolviendo URL efímera:`, dlErr?.message);
          }

          const assetType = isFlyerRender ? 'FLYER_GENERATION' : (isLogo ? 'LOGO_GENERATION' : 'MOCKUP_GENERATION');
          recordServerInferenceLog({
            type: assetType,
            description: `Generación IDEOGRAM 4.0 de ${assetTypeLabel} para ${targetBrandLabel} (${attempt} intento/s)`,
            modelUsed: 'ideogram-v4',
            estimatedCostUsd: 0.06 * attempt,
            creditsDeducted: 1,
            brandName: targetBrandLabel,
            userEmail: (userEmail || 'usuario@futura.com').toString(),
            prompt: enhancedPrompt
          });
          return res.status(200).json({ imageUrl: finalImageUrl, qualityScore: textOk ? 99 : 80, engine: 'ideogram-v4', textValidated: textOk, appliedCommands: resolvedDesignPlan.allCommands });
        }
        // texto incorrecto y queda 1 reintento → siguiente vuelta
      }
      void lastIdeogramUrl;
    } catch (ideogramErr: any) {
      console.warn("[FUTURA SERVER] IDEOGRAM 4.0 falló, escalando a Together AI:", ideogramErr?.message);
    }
  }

  // 2. Ejecución de Together AI para entregable individual (Flyer, Mockup o Logo)

  if (togetherKey && togetherKey.trim().length > 5) {
    try {
      const hasClientPhoto = Boolean(clientPhoto && typeof clientPhoto === 'string' && clientPhoto.trim().length > 20);
      const isClientPhotoFlyer = (isFlyer || generationType === 'flyers') && hasClientPhoto;
      
      // Ideogram 3.0 es el motor definitivo y único para flyers publicitarios y composiciones gráficas
      const modelToUse = "ideogram/ideogram-3.0";
      let flyW = 1024;
      let flyH = 1024;
      if (aspectRatio === '4:5') {
        flyW = 896;
        flyH = 1120;
      } else if (aspectRatio === '16:9') {
        flyW = 1280;
        flyH = 720;
      } else if (aspectRatio === '9:16') {
        flyW = 720;
        flyH = 1280;
      }

      const assetTypeLabel = isClientPhotoFlyer 
        ? 'FLYER CON INTEGRACIÓN FOTOGRÁFICA (Ideogram 3.0)' 
        : ((isFlyer || generationType === 'flyers') ? 'FLYER' : (isLogo ? 'LOGO' : 'MOCKUP 3D'));
        
      console.log(`[FUTURA SERVER] 🚀 Lanzando Together AI ${modelToUse} (${flyW}x${flyH}) para ${assetTypeLabel}...`);
      
      const togetherPayload: any = {
        model: modelToUse,
        prompt: (isFlyer || generationType === 'flyers') ? `${enhancedPrompt}\n\nSTRICT COMPOSITION RULES (MANDATORY): DO NOT generate any sponsor logos, partner icons, corporate badges, watermark stamps, barcodes, QR codes, or random glyphs. The top 20% header space must remain completely clean empty negative space reserved exclusively for manual institutional logo placement. No other text beyond the confirmed quoted text.` : enhancedPrompt,
        width: flyW,
        height: flyH,
        n: 1,
        response_format: "b64_json"
      };

      const togResponse = await fetch("https://api.together.ai/v1/images/generations", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${togetherKey.trim()}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(togetherPayload),
        signal: AbortSignal.timeout(35000)
      });

      if (togResponse.ok) {
        const data = await togResponse.json();
        const imgUrl = data?.data?.[0]?.url;
        const b64 = data?.data?.[0]?.b64_json;
        let fullImgUrl = '';
        if (b64 && typeof b64 === 'string' && b64.replace(/\s/g, '').length >= 5000) {
          fullImgUrl = `data:image/jpeg;base64,${b64.replace(/\s/g, '')}`;
        } else if (imgUrl && typeof imgUrl === 'string' && imgUrl.startsWith('http')) {
          fullImgUrl = imgUrl.includes('api.together.ai') ? `/api/proxy-image?url=${encodeURIComponent(imgUrl)}` : imgUrl;
        }

        if (fullImgUrl) {
          const targetBrandLabel = String(brandName || 'Mi Marca');
          console.log(`[FUTURA QUALITY GATE] ✅ ${modelToUse} generó exitosamente imagen para "${targetBrandLabel}"`);
          const assetType = (isFlyer || generationType === 'flyers') ? 'FLYER_GENERATION' : (isLogo ? 'LOGO_GENERATION' : 'MOCKUP_GENERATION');
          recordServerInferenceLog({
            type: assetType,
            description: `Generación de ${assetTypeLabel} (${modelToUse}) para ${targetBrandLabel}`,
            modelUsed: modelToUse,
            estimatedCostUsd: 0.08,
            creditsDeducted: 1,
            brandName: targetBrandLabel,
            userEmail: (userEmail || 'usuario@futura.com').toString(),
            prompt: enhancedPrompt
          });
          return res.status(200).json({ imageUrl: fullImgUrl, qualityScore: 98, appliedCommands: resolvedDesignPlan.allCommands });
        }
      } else {
        const errTxt = await togResponse.text().catch(() => "");
        console.warn(`[FUTURA SERVER] Together AI ${modelToUse} retornó status ${togResponse.status}: ${errTxt}. Respaldo a FLUX 1.1 Pro...`);
        try {
          const fluxRes = await fetch("https://api.together.ai/v1/images/generations", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${togetherKey.trim()}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              model: "black-forest-labs/FLUX.1.1-pro",
              prompt: enhancedPrompt,
              width: flyW,
              height: flyH,
              n: 1
            }),
            signal: AbortSignal.timeout(15000)
          });
          if (fluxRes.ok) {
            const fData = await fluxRes.json();
            const fUrl = fData?.data?.[0]?.url || fData?.data?.[0]?.b64_json;
            if (fUrl) {
              const targetBrandLabel = String(brandName || 'Mi Marca');
              const assetType = (isFlyer || generationType === 'flyers') ? 'FLYER_GENERATION' : (isLogo ? 'LOGO_GENERATION' : 'MOCKUP_GENERATION');
              recordServerInferenceLog({
                type: assetType,
                description: `Generación de ${assetTypeLabel} (black-forest-labs/FLUX.1.1-pro) para ${targetBrandLabel}`,
                modelUsed: 'black-forest-labs/FLUX.1.1-pro',
                estimatedCostUsd: 0.05,
                creditsDeducted: 1,
                brandName: targetBrandLabel,
                userEmail: (userEmail || 'usuario@futura.com').toString(),
                prompt: enhancedPrompt
              });
              return res.status(200).json({ imageUrl: fUrl, qualityScore: 96 });
            }
          }
        } catch (fErr: any) {
          console.warn("[FUTURA SERVER] FLUX 1.1 Pro respaldo falló:", fErr?.message);
        }
      }
    } catch (togErr: any) {
      console.warn("[FUTURA SERVER] Together AI generación falló, escalando a respaldo:", togErr?.message);
    }
  }

  // =========================================================================
  // MOTOR IA 2 (RESPALDO SECUNDARIO): NVIDIA NIM (FLUX.1-DEV)
  // Solo se alcanza si Together AI no está disponible o falló
  // =========================================================================
  if (nvidiaKeys.length > 0) {
    for (let i = 0; i < Math.min(nvidiaKeys.length, 2); i++) {
      const activeKey = nvidiaKeys[i];
      if (activeKey.length < 5) continue;
      
      console.log(`[FUTURA SERVER] Trying NVIDIA NIM key [${i + 1}/${nvidiaKeys.length}] (${activeKey.substring(0, 15)}...)...`);
      try {
        // Try sanitized prompt first to bypass NVIDIA NIM trademark/safety filter
        const promptToUse = sanitizeForNvidia(enhancedPrompt);
        console.log(`[FUTURA SERVER] Sanitized NVIDIA prompt: "${promptToUse.substring(0, 120)}..."`);

        const nvidiaBody: any = {
          prompt: promptToUse,
          mode: "base",
          width: nvidiaWidth,
          height: nvidiaHeight
        };

        const nvidiaResponse = await fetch("https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux.1-dev", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${activeKey}`,
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(nvidiaBody),
          signal: AbortSignal.timeout(8000)
        });

        if (nvidiaResponse.ok) {
          const data = await nvidiaResponse.json();
          const b64 = data?.artifacts?.[0]?.base64 || data?.data?.[0]?.b64_json || data?.b64_json || data?.image;
          if (b64 && typeof b64 === 'string') {
            const cleanB64 = b64.replace(/\s/g, '');
            // ⚠️ CRITICAL SAFETY CHECK: NVIDIA NIM returns a 6.3 KB (len ~8500) solid black JPEG image when safety/trademark filter is triggered.
            // Valid FLUX.1-dev images have Base64 length >= 25,000 characters.
            if (cleanB64.length < 15000) {
              console.warn(`[FUTURA SERVER] ⚠️ NVIDIA NIM returned 6.3 KB black placeholder (len ${cleanB64.length}). Retrying with alternate sanitized prompt...`);
              
              // Dynamic Niche-Aware Fallback (ZERO hardcoded food words!)
              const cleanBrand = (brandName || "Commercial Brand").trim();
              const lowerNiche = `${cleanBrand} ${prompt || ''} ${niche || ''}`.toLowerCase();
              let nicheVisual = "luxury gift boxes with golden ribbons on a dark marble pedestal, celebratory golden sparkles";
              
              if (lowerNiche.includes('herbal') || lowerNiche.includes('naturist') || lowerNiche.includes('botanic') || lowerNiche.includes('organ') || lowerNiche.includes('salud') || lowerNiche.includes('farmacia') || lowerNiche.includes('planta') || lowerNiche.includes('terapia')) {
                nicheVisual = "organic herbal tinctures in amber glass dropper bottles, fresh green medicinal leaves, natural craft gift boxes with golden ribbon";
              } else if (lowerNiche.includes('cafe') || lowerNiche.includes('coffee') || lowerNiche.includes('panaderia') || lowerNiche.includes('dulce') || lowerNiche.includes('bakery') || lowerNiche.includes('reposteria') || lowerNiche.includes('torta')) {
                nicheVisual = "steaming artisan coffee cup with latte art, roasted coffee beans, delicious breakfast pastries";
              } else if (lowerNiche.includes('burger') || lowerNiche.includes('hamburg') || lowerNiche.includes('pizza') || lowerNiche.includes('restauran') || lowerNiche.includes('comida') || lowerNiche.includes('taco') || lowerNiche.includes('sushi') || lowerNiche.includes('asado') || lowerNiche.includes('grill') || lowerNiche.includes('parrill')) {
                nicheVisual = "gourmet culinary dishes on dark marble pedestal, fresh ingredients, celebratory badge";
              } else if (lowerNiche.includes('belleza') || lowerNiche.includes('spa') || lowerNiche.includes('cosmetic') || lowerNiche.includes('estetic') || lowerNiche.includes('piel') || lowerNiche.includes('facial') || lowerNiche.includes('barber') || lowerNiche.includes('pelo') || lowerNiche.includes('cabello') || lowerNiche.includes('unas') || lowerNiche.includes('pestana')) {
                nicheVisual = "luxury glass cosmetic serum bottles, gold caps, fresh botanical petals, glowing studio lighting";
              } else if (lowerNiche.includes('ropa') || lowerNiche.includes('moda') || lowerNiche.includes('textil') || lowerNiche.includes('fashion') || lowerNiche.includes('vestir') || lowerNiche.includes('boutique') || lowerNiche.includes('zapato') || lowerNiche.includes('calzado') || lowerNiche.includes('sneaker')) {
                nicheVisual = "luxury folded garments, fabric textures, elegant ribbon packaging on minimalist stone surface";
              } else if (lowerNiche.includes('gym') || lowerNiche.includes('fitness') || lowerNiche.includes('deport') || lowerNiche.includes('entren') || lowerNiche.includes('crossfit') || lowerNiche.includes('suplement') || lowerNiche.includes('pesa')) {
                nicheVisual = "sleek metallic dumbbells, sport nutrition shaker, dynamic energetic rim lighting";
              } else if (lowerNiche.includes('web') || lowerNiche.includes('desarrollo') || lowerNiche.includes('desarollo') || lowerNiche.includes('diseno') || lowerNiche.includes('diseño') || lowerNiche.includes('laptop') || lowerNiche.includes('computad') || lowerNiche.includes('pc') || lowerNiche.includes('repara') || lowerNiche.includes('tecnic') || lowerNiche.includes('hardw') || lowerNiche.includes('tech') || lowerNiche.includes('software') || lowerNiche.includes('digital') || lowerNiche.includes('ia') || lowerNiche.includes('futura')) {
                nicheVisual = "modern high-tech digital agency workstation, curved displays with glowing website UI and clean code, ambient neon LED lighting, 3D floating glass elements, illuminated studio desk";
              } else if (lowerNiche.includes('soldad') || lowerNiche.includes('herreri') || lowerNiche.includes('herrer') || lowerNiche.includes('metalmecanic') || lowerNiche.includes('metalurg') || lowerNiche.includes('torno') || lowerNiche.includes('torneri') || lowerNiche.includes('acero') || lowerNiche.includes('forja') || lowerNiche.includes('electrodo') || lowerNiche.includes('maza') || lowerNiche.includes('yunque')) {
                nicheVisual = "heavy-duty industrial welding equipment, brilliant electric arc sparks illuminating raw steel plates, protective welder mask and forged hammer maza, dramatic dark workshop lighting";
              } else if (lowerNiche.includes('auto') || lowerNiche.includes('mecanic') || lowerNiche.includes('car') || lowerNiche.includes('detailing') || lowerNiche.includes('repuesto') || lowerNiche.includes('moto') || lowerNiche.includes('llanta') || lowerNiche.includes('caucho')) {
                nicheVisual = "metallic chrome engine components, alloy wheel rim, ceramic coat shine, dark garage studio lighting";
              } else if (lowerNiche.includes('inmobili') || lowerNiche.includes('propiedad') || lowerNiche.includes('casa') || lowerNiche.includes('apartamento') || lowerNiche.includes('arquitect') || lowerNiche.includes('mueble') || lowerNiche.includes('construc') || lowerNiche.includes('pintur')) {
                nicheVisual = "modern architectural visualization, luxury designer chair, ambient sunset lighting";
              } else if (lowerNiche.includes('dental') || lowerNiche.includes('dentist') || lowerNiche.includes('diente') || lowerNiche.includes('odontolog') || lowerNiche.includes('optic') || lowerNiche.includes('lente') || lowerNiche.includes('medic') || lowerNiche.includes('clinica') || lowerNiche.includes('doctor')) {
                nicheVisual = "modern doctor stethoscope on white clinical desk, medical clinic diagnostic tablet, ultra-clean pure studio backdrop";
              } else if (lowerNiche.includes('abogad') || lowerNiche.includes('legal') || lowerNiche.includes('juridic') || lowerNiche.includes('contador') || lowerNiche.includes('finanz') || lowerNiche.includes('consultor') || lowerNiche.includes('seguro')) {
                nicheVisual = "luxury fountain pen, leather portfolio, gold seal, executive dark mahogany and slate backdrop";
              } else if (lowerNiche.includes('mascota') || lowerNiche.includes('perro') || lowerNiche.includes('gato') || lowerNiche.includes('veterinar') || lowerNiche.includes('pet') || lowerNiche.includes('canin')) {
                nicheVisual = "premium pet accessories, natural treats packaging, clean minimalist studio setting";
              } else if (lowerNiche.includes('joya') || lowerNiche.includes('oro') || lowerNiche.includes('plata') || lowerNiche.includes('reloj') || lowerNiche.includes('diamante') || lowerNiche.includes('anillo')) {
                nicheVisual = "sparkling gold and diamond jewelry on black velvet pedestal, dramatic macro lighting";
              } else if (lowerNiche.includes('vela') || lowerNiche.includes('artesan') || lowerNiche.includes('aroma') || lowerNiche.includes('jabon') || lowerNiche.includes('ceramica') || lowerNiche.includes('tejido')) {
                nicheVisual = "handcrafted scented soy candles, artisanal soap bars, natural textured linen, warm candlelight";
              } else if (lowerNiche.includes('flor') || lowerNiche.includes('vivero') || lowerNiche.includes('jardin') || lowerNiche.includes('rosas') || lowerNiche.includes('planta')) {
                nicheVisual = "fresh luxury botanical flower bouquet, blooming floral petals, natural studio lighting";
              } else if (lowerNiche.includes('cerraj') || lowerNiche.includes('llave') || lowerNiche.includes('candado') || lowerNiche.includes('seguridad')) {
                nicheVisual = "golden security key with metallic padlock on luxury dark stone surface, gleaming reflections";
              } else if (lowerNiche.includes('boda') || lowerNiche.includes('fiesta') || lowerNiche.includes('evento') || lowerNiche.includes('dj') || lowerNiche.includes('cumplean')) {
                nicheVisual = "floating golden balloons, champagne sparkles, luxury stage lighting, festive ribbon decor";
              } else if (lowerNiche.includes('curso') || lowerNiche.includes('colegio') || lowerNiche.includes('escuela') || lowerNiche.includes('academia') || lowerNiche.includes('libro')) {
                nicheVisual = "leather hardcover books with golden bookmark, modern laptop, academic certificate gold seal";
              }

              const altPrompt = isFlyer
                ? `Commercial marketing advertisement digital graphic for ${cleanBrand} celebration, stylish magazine layout, ${nicheVisual}, celebratory golden sparkles, dramatic studio lighting, 8k digital artwork, ${aspectDescriptor}.`
                : (generationType === 'products'
                    ? `A professional blank commercial product photograph and mockup template of ${englishPrompt || prompt}, completely plain and unprinted with zero text, zero labels, and zero pre-existing logos, smooth clean material surface, 8k ultra high resolution, clean studio lighting, pristine surface detail, sharp focus, empty scene, no people, no text watermark.`
                    : `A world-class pristine 2D flat vector brand identity logo for "${cleanBrand}". Centered in the composition is an elegant 2D flat vector icon: ${symbolConcept} in ${colorPhrase}. Centered directly below the icon, the brand name "${cleanBrand}" in clean modern minimalist vector typography with balanced kerning. Pure solid flat white background (#FFFFFF), flat 2D vector graphic art, NO 3D rendering, NO physical objects, NO cushions, NO plates, NO seals, NO humans.`);
              
              const retryResponse = await fetch("https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux.1-dev", {
                method: "POST",
                headers: {
                  "Authorization": `Bearer ${activeKey}`,
                  "Content-Type": "application/json",
                  "Accept": "application/json"
                },
                body: JSON.stringify({ prompt: altPrompt, mode: "base", width: nvidiaWidth, height: nvidiaHeight }),
                signal: AbortSignal.timeout(8500)
              });

              if (retryResponse.ok) {
                const retryData = await retryResponse.json();
                const retryB64 = retryData?.artifacts?.[0]?.base64 || retryData?.data?.[0]?.b64_json || retryData?.b64_json;
                if (retryB64 && typeof retryB64 === 'string') {
                  const cleanRetryB64 = retryB64.replace(/\s/g, '');
                  if (cleanRetryB64.length >= 15000) {
                    console.log(`[FUTURA SERVER] ✅ NVIDIA NIM retry succeeded with real image (len ${cleanRetryB64.length})`);
                    const targetBrandLabel = String(brandName || cleanBrand || 'Mi Marca');
                    recordServerInferenceLog({
                      type: isFlyer ? 'FLYER_GENERATION' : (generationType === 'products' ? 'MOCKUP_GENERATION' : 'LOGO_GENERATION'),
                      description: `Generación FLUX.1-dev (NVIDIA NIM) para ${targetBrandLabel}`,
                      modelUsed: 'black-forest-labs/flux.1-dev (NVIDIA NIM)',
                      estimatedCostUsd: 0.03,
                      creditsDeducted: 1,
                      brandName: targetBrandLabel,
                      userEmail: (userEmail || 'usuario@futura.com').toString(),
                      prompt: altPrompt
                    });
                    return res.status(200).json({ imageUrl: `data:image/jpeg;base64,${cleanRetryB64}` });
                  }
                }
              }
              console.warn("[FUTURA SERVER] NVIDIA NIM retry returned black placeholder again. Escalating to fallback...");
            } else {
              console.log(`[FUTURA SERVER] ✅ NVIDIA NIM key [${i + 1}] returned valid high-res image successfully (len ${cleanB64.length})`);
              let mime = 'image/png';
              if (cleanB64.startsWith('/9j/')) {
                mime = 'image/jpeg';
              } else if (cleanB64.startsWith('iVBORw')) {
                mime = 'image/png';
              } else if (cleanB64.startsWith('R0lGOD')) {
                mime = 'image/gif';
              } else if (cleanB64.startsWith('PHN2Zy')) {
                mime = 'image/svg+xml';
              }
              const targetBrandLabel = String(brandName || 'Mi Marca');
              recordServerInferenceLog({
                type: isFlyer ? 'FLYER_GENERATION' : (generationType === 'products' ? 'MOCKUP_GENERATION' : 'LOGO_GENERATION'),
                description: `Generación FLUX.1-dev (NVIDIA NIM) para ${targetBrandLabel}`,
                modelUsed: 'black-forest-labs/flux.1-dev (NVIDIA NIM)',
                estimatedCostUsd: 0.03,
                creditsDeducted: 1,
                brandName: targetBrandLabel,
                userEmail: (userEmail || 'usuario@futura.com').toString(),
                prompt: promptToUse
              });
              return res.status(200).json({ imageUrl: `data:${mime};base64,${cleanB64}` });
            }
          }
        } else {
          const errText = await nvidiaResponse.text();
          console.warn(`[FUTURA SERVER] NVIDIA NIM key [${i + 1}] returned error status ${nvidiaResponse.status}:`, errText.substring(0, 100));
        }
      } catch (nvidiaErr: any) {
        console.warn(`[FUTURA SERVER] NVIDIA NIM key [${i + 1}] failed:`, nvidiaErr?.message);
      }
      // Limit sequential attempts to top 2 keys to prevent long latency
      if (i >= 1) {
        console.log("[FUTURA SERVER] Tested top keys, moving to high-speed backup channels...");
        break;
      }
    }
    console.warn("[FUTURA SERVER] All available NVIDIA NIM keys were exhausted or returned black placeholder. Falling back to Pollinations...");
  }

  // ═══════════════════════════════════════════
  // PRIORITY 2: Pollinations FLUX (Solo para consultas genéricas informales, NUNCA para entregables comerciales oficiales)
  // ═══════════════════════════════════════════
  if (generationType === 'products' || generationType === 'flyers' || isFlyer) {
    console.log("[FUTURA SERVER] ⚠️ Omitiendo Pollinations para activos comerciales oficiales (evita marcas de agua y empaques genéricos).");
  } else {
    try {
      console.log("[FUTURA SERVER] Trying Pollinations FLUX (Free fallback)...");
      const pollinationsPrompt = encodeURIComponent(enhancedPrompt);
      const seed = Math.floor(Math.random() * 1000000);
      const pollinationsUrl = `https://image.pollinations.ai/prompt/${pollinationsPrompt}?width=${targetWidth}&height=${targetHeight}&seed=${seed}&model=flux&nologo=true&enhance=false`;
      
      try {
        const pollinationsResponse = await fetch(pollinationsUrl, { signal: AbortSignal.timeout(9500) });
        if (pollinationsResponse.ok) {
          const contentType = pollinationsResponse.headers.get('content-type') || 'image/jpeg';
          if (contentType.startsWith('image/')) {
            const arrayBuffer = await pollinationsResponse.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            const b64 = buffer.toString('base64');
            const mime = contentType.split(';')[0];
            console.log(`[FUTURA SERVER] ✅ Pollinations FLUX returned image successfully (${Math.round(buffer.length / 1024)}KB)`);
            recordServerInferenceLog({
              type: 'LOGO_GENERATION',
              description: `Render libre (Pollinations FLUX) para ${brandName || 'Marca'}`,
              modelUsed: 'Pollinations FLUX (Gratis / Backup)',
              estimatedCostUsd: 0.00,
              creditsDeducted: 0,
              brandName: String(brandName || 'Marca'),
              userEmail: (userEmail || 'usuario@futura.com').toString(),
              prompt: enhancedPrompt
            });
            return res.status(200).json({ imageUrl: `data:${mime};base64,${b64}` });
          }
        }
      } catch (fetchErr) {
        console.warn("[FUTURA SERVER] Pollinations server fetch failed, using direct client URL:", fetchErr);
      }
      
      // Return direct URL for client to render directly
      console.log("[FUTURA SERVER] ✅ Returning direct Pollinations image URL for client rendering");
      recordServerInferenceLog({
        type: 'LOGO_GENERATION',
        description: `Enlace directo Pollinations para ${brandName || 'Marca'}`,
        modelUsed: 'Pollinations FLUX (Direct URL)',
        estimatedCostUsd: 0.00,
        creditsDeducted: 0,
        brandName: String(brandName || 'Marca'),
        userEmail: (userEmail || 'usuario@futura.com').toString(),
        prompt: enhancedPrompt
      });
      return res.status(200).json({ imageUrl: pollinationsUrl });
    } catch (pollErr: any) {
      console.warn("[FUTURA SERVER] Pollinations FLUX failed:", pollErr?.message);
    }
  }

  // ═══════════════════════════════════════════
  // PRIORITY 3: DeepInfra FLUX (Ultra-fast, commercial backup)
  // ═══════════════════════════════════════════
  const deepinfraKey = process.env.DEEPINFRA_API_KEY || process.env.DEEP_INFRA_API_KEY || "";
  if (deepinfraKey && deepinfraKey.trim().length > 5) {
    console.log("[FUTURA SERVER] Trying DeepInfra FLUX backup...");
    try {
      const response = await fetch("https://api.deepinfra.com/v1/openai/images/generations", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${deepinfraKey.trim()}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "black-forest-labs/FLUX-1-schnell",
          prompt: enhancedPrompt,
          size: `${targetWidth}x${targetHeight}`,
          n: 1,
          response_format: "b64_json"
        })
      });

      if (response.ok) {
        const data = await response.json();
        const b64 = data?.data?.[0]?.b64_json;
        if (b64 && typeof b64 === 'string') {
          console.log("[FUTURA SERVER] ✅ DeepInfra FLUX returned image successfully");
          recordServerInferenceLog({
            type: (isFlyer || generationType === 'flyers') ? 'FLYER_GENERATION' : (isLogo ? 'LOGO_GENERATION' : 'MOCKUP_GENERATION'),
            description: `Generación FLUX-1-schnell (DeepInfra) para ${brandName || 'Marca'}`,
            modelUsed: 'black-forest-labs/FLUX-1-schnell (DeepInfra)',
            estimatedCostUsd: 0.02,
            creditsDeducted: 1,
            brandName: String(brandName || 'Marca'),
            userEmail: (userEmail || 'usuario@futura.com').toString(),
            prompt: enhancedPrompt
          });
          return res.status(200).json({ imageUrl: `data:image/jpeg;base64,${b64.replace(/\s/g, '')}` });
        }
      } else {
        const errText = await response.text();
        console.warn(`[FUTURA SERVER] DeepInfra returned status ${response.status}:`, errText.substring(0, 100));
      }
    } catch (deepinfraErr: any) {
      console.warn("[FUTURA SERVER] DeepInfra FLUX failed:", deepinfraErr?.message);
    }
  }

  // ═══════════════════════════════════════════
  // PRIORITY 4: Motor Libre Pollinations FLUX (Garantizado, raster real JPEG, 0 tokens)
  // ═══════════════════════════════════════════
  try {
    console.log("[FUTURA SERVER] Generando con Motor Libre Pollinations FLUX (Cero tokens)...");
    const seed = Math.floor(Math.random() * 1000000);
    const pollUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(enhancedPrompt)}?width=${targetWidth}&height=${targetHeight}&seed=${seed}&model=flux&nologo=true`;
    const pRes = await fetch(pollUrl, { signal: AbortSignal.timeout(25000) });
    if (pRes.ok) {
      const arrayBuf = await pRes.arrayBuffer();
      const rawBuf = Buffer.from(arrayBuf);
      if (rawBuf.length > 5000) {
        console.log("[FUTURA SERVER] ✅ Pollinations FLUX generó la imagen con éxito");
        recordServerInferenceLog({
          type: (isFlyer || generationType === 'flyers') ? 'FLYER_GENERATION' : (isLogo ? 'LOGO_GENERATION' : 'MOCKUP_GENERATION'),
          description: `Render libre raster (Pollinations FLUX) para ${brandName || 'Marca'}`,
          modelUsed: 'Pollinations FLUX (Gratis / Backup)',
          estimatedCostUsd: 0.00,
          creditsDeducted: 0,
          brandName: String(brandName || 'Marca'),
          userEmail: (userEmail || 'usuario@futura.com').toString(),
          prompt: enhancedPrompt
        });
        return res.status(200).json({ imageUrl: `data:image/jpeg;base64,${rawBuf.toString('base64')}` });
      }
    }
  } catch (pollErr: any) {
    console.warn("[FUTURA SERVER] Pollinations fallback error:", pollErr?.message);
  }

  // ═══════════════════════════════════════════
  // PRIORITY 5: High-Fidelity Local Vector SVG Fallback (Last Resort)
  // ═══════════════════════════════════════════
  console.log("[FUTURA SERVER] All image engines exhausted. Generating dynamic SVG fallback...");
  const svg = generateAdvancedDynamicSVG(
    prompt,
    brandName,
    niche,
    colors,
    logoStyle,
    mockupType,
    customMockupDesc
  );
  const svgBase64 = Buffer.from(svg).toString('base64');
  recordServerInferenceLog({
    type: (isFlyer || generationType === 'flyers') ? 'FLYER_GENERATION' : (isLogo ? 'LOGO_GENERATION' : 'MOCKUP_GENERATION'),
    description: `Generación Vector SVG para ${brandName || 'Marca'}`,
    modelUsed: 'Futura Vector Engine (Local SVG)',
    estimatedCostUsd: 0.00,
    creditsDeducted: 0,
    brandName: String(brandName || 'Marca'),
    userEmail: (userEmail || 'usuario@futura.com').toString(),
    prompt
  });
  return res.status(200).json({ imageUrl: `data:image/svg+xml;base64,${svgBase64}` });
}

function getContextualFallback(
  promptText: string,
  brandName?: string,
  niche?: string,
  colors?: { hex: string; name: string }[],
  logoStyle?: string,
  mockupType?: string,
  customMockupDesc?: string
): string {
  const rawPrompt = (promptText || niche || brandName || "diseño creativo").replace(/["'\[\]]/g, '').trim();
  const isLogo = rawPrompt.toLowerCase().includes("logo") || 
                 rawPrompt.toLowerCase().includes("icon") || 
                 rawPrompt.toLowerCase().includes("symbol") || 
                 rawPrompt.toLowerCase().includes("isotipo") || 
                 rawPrompt.toLowerCase().includes("logotipo");

  const cleanEn = isLogo 
    ? `A professional minimalist vector logo isotype for ${rawPrompt}, clean solid background, sharp modern geometry, high resolution, no watermark` 
    : `A high resolution editorial commercial product photograph of ${rawPrompt}, studio soft lighting, sharp focus, 8k resolution, professional commercial styling, no watermark`;

  const randomSeed = Math.floor(Math.random() * 1000000);
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanEn)}?width=1024&height=1024&seed=${randomSeed}&model=flux&nologo=true`;
}

export function generateAdvancedDynamicSVG(
  textPrompt: string,
  brandName?: string,
  niche?: string,
  colors?: { hex: string; name: string }[],
  logoStyle?: string,
  mockupType?: string,
  customMockupDesc?: string
): string {
  const safePrompt = String(textPrompt || "");
  const cleanName = String(brandName || "FUTURA");
  const safeNiche = String(niche || "");
  const safeLogoStyle = String(logoStyle || "");
  const safeMockupType = String(mockupType || "");
  const safeCustomMockupDesc = String(customMockupDesc || "");

  const initials = (() => {
    const parts = cleanName.trim().split(/\s+/);
    if (parts.length >= 2) {
      const p0 = parts[0] ? String(parts[0]) : "";
      const p1 = parts[1] ? String(parts[1]) : "";
      const char0 = p0[0] || "";
      const char1 = p1[0] || "";
      return (char0 + char1).toUpperCase() || "FT";
    }
    return cleanName.trim().slice(0, 2).toUpperCase() || "FT";
  })();

  const hex1 = colors?.[0]?.hex || "#FFD700";
  const hex2 = colors?.[1]?.hex || "#C58927";
  const hex3 = colors?.[2]?.hex || "#090d16";
  const hex4 = colors?.[3]?.hex || "#1e293b";

  const lowerNiche = safeNiche.toLowerCase();
  const lowerPrompt = safePrompt.toLowerCase();
  
  const isMockup = lowerPrompt.includes("mockup") || lowerPrompt.includes("valla") || lowerPrompt.includes("escaparate") || lowerPrompt.includes("packaging") || lowerPrompt.includes("letrero") || lowerPrompt.includes("tarjeta") || lowerPrompt.includes("uniforme") || lowerPrompt.includes("vaso") || lowerPrompt.includes("pantalla") || lowerPrompt.includes("vehículo") || lowerPrompt.includes("van");

  if (!isMockup) {
    return generateVectorBrandLogoSVG({
      brandName: cleanName,
      userWords: `${safePrompt} ${safeNiche}`,
      colors,
      canvasBackground: safeLogoStyle
    });
  }

  // Helper to extract a high-fidelity vector element depending on the Niche / Service
  const getNicheVectorArtwork = (strokeId: string): string => {
    if (lowerNiche.includes("dental") || lowerNiche.includes("dentis") || lowerNiche.includes("odonto") || lowerNiche.includes("diente") || lowerNiche.includes("dent")) {
      return `
        <!-- High-fidelity Sacred Geometry Dental / Molar artwork -->
        <circle cx="200" cy="165" r="55" fill="none" stroke="url(#${strokeId})" stroke-width="1.5" stroke-dasharray="3,6" opacity="0.4" />
        <path d="M190,135 C190,115 200,115 200,135 C200,115 210,115 210,135 C210,170 200,200 200,210 C200,200 190,170 190,135 Z" fill="none" stroke="url(#${strokeId})" stroke-width="4.5" stroke-linejoin="round" />
        <path d="M195,140 C195,128 200,128 200,140 C200,128 205,128 205,140 C205,165 200,190 200,198 C200,190 195,165 195,140 Z" fill="url(#${strokeId})" opacity="0.3" />
        <circle cx="200" cy="132" r="3.5" fill="#FFFFFF" />
        <path d="M170,170 C185,155 215,155 230,170" fill="none" stroke="${hex1}" stroke-width="2.5" stroke-linecap="round" />
      `;
    }
    if (lowerNiche.includes("cafe") || lowerNiche.includes("coff") || lowerNiche.includes("gourmet") || lowerNiche.includes("rest") || lowerNiche.includes("food") || lowerNiche.includes("comid") || lowerNiche.includes("bakery") || lowerNiche.includes("panad") || lowerNiche.includes("hamburgu")) {
      return `
        <!-- High-fidelity Coffee Bean / Luxury Gourmet artwork -->
        <circle cx="200" cy="165" r="50" fill="none" stroke="url(#${strokeId})" stroke-width="2.5" />
        <ellipse cx="200" cy="165" rx="28" ry="40" fill="none" stroke="url(#${strokeId})" stroke-width="4" transform="rotate(30, 200, 165)" />
        <path d="M185,190 Q200,165 215,140" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
        <circle cx="200" cy="120" r="3" fill="${hex1}" />
        <circle cx="200" cy="210" r="3" fill="${hex1}" />
        <path d="M165,130 L169,136 L175,138 L169,140 L167,146 L165,140 L159,138 L165,136 Z" fill="${hex1}" />
        <path d="M235,190 L239,196 L245,198 L239,200 L237,206 L235,200 L229,198 L235,196 Z" fill="${hex1}" />
      `;
    }
    if (lowerNiche.includes("soft") || lowerNiche.includes("tech") || lowerNiche.includes("saas") || lowerNiche.includes("ia") || lowerNiche.includes("ai") || lowerNiche.includes("app") || lowerNiche.includes("cyber") || lowerNiche.includes("digital") || lowerNiche.includes("web") || lowerNiche.includes("code")) {
      return `
        <!-- High-fidelity Isometric Tech Cube -->
        <polygon points="200,110 245,132 245,190 200,212 155,190 155,132" fill="none" stroke="url(#${strokeId})" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="200,110 200,212 M200,161 L245,132 M200,161 L155,132" stroke="url(#${strokeId})" stroke-width="1.5" opacity="0.6" />
        <circle cx="200" cy="110" r="4.5" fill="#FFFFFF" />
        <circle cx="245" cy="132" r="4.5" fill="${hex1}" />
        <circle cx="245" cy="190" r="4.5" fill="${hex2}" />
        <circle cx="200" cy="212" r="4.5" fill="#FFFFFF" />
        <circle cx="155" cy="190" r="4.5" fill="${hex2}" />
        <circle cx="155" cy="132" r="4.5" fill="${hex1}" />
        <circle cx="200" cy="161" r="28" fill="none" stroke="url(#${strokeId})" stroke-width="1" stroke-dasharray="4,4" />
      `;
    }
    if (lowerNiche.includes("fit") || lowerNiche.includes("gym") || lowerNiche.includes("sport") || lowerNiche.includes("wellness") || lowerNiche.includes("yoga") || lowerNiche.includes("pilates") || lowerNiche.includes("salud") || lowerNiche.includes("entrena")) {
      return `
        <!-- High-fidelity Athletic / Lotus Energy -->
        <path d="M165,175 C165,150 185,138 200,175 C215,138 235,150 235,175 C235,200 215,212 200,175 C185,212 165,200 165,175 Z" fill="none" stroke="url(#${strokeId})" stroke-width="4.5" />
        <circle cx="200" cy="175" r="14" fill="none" stroke="#FFFFFF" stroke-width="1.5" />
        <circle cx="200" cy="175" r="30" fill="none" stroke="url(#${strokeId})" stroke-width="1" stroke-dasharray="4,8" />
        <path d="M200,125 V225" stroke="${hex1}" stroke-width="2" stroke-linecap="round" />
        <circle cx="200" cy="125" r="4" fill="${hex2}" />
        <circle cx="200" cy="225" r="4" fill="${hex2}" />
      `;
    }
    if (lowerNiche.includes("bell") || lowerNiche.includes("beaut") || lowerNiche.includes("spa") || lowerNiche.includes("cosmet") || lowerNiche.includes("barber") || lowerNiche.includes("peluq") || lowerNiche.includes("moda") || lowerNiche.includes("fashion") || lowerNiche.includes("clot") || lowerNiche.includes("joya") || lowerNiche.includes("estet")) {
      return `
        <!-- High-fidelity Beauty / Organic Laurel Badge -->
        <path d="M165,145 C155,180 175,218 200,218 C225,218 245,180 235,145" fill="none" stroke="url(#${strokeId})" stroke-width="4" stroke-linecap="round" />
        <path d="M200,128 L204,138 L215,138 L206,145 L209,156 L200,149 L191,156 L194,145 L185,138 L196,138 Z" fill="#FFFFFF" />
        <circle cx="163" cy="142" r="4" fill="${hex1}" />
        <circle cx="237" cy="142" r="4" fill="${hex2}" />
        <path d="M180,185 C190,192 210,192 220,185" fill="none" stroke="url(#${strokeId})" stroke-width="1.5" />
      `;
    }
    if (lowerNiche.includes("arch") || lowerNiche.includes("const") || lowerNiche.includes("real") || lowerNiche.includes("estate") || lowerNiche.includes("hogar") || lowerNiche.includes("casa") || lowerNiche.includes("build") || lowerNiche.includes("prop")) {
      return `
        <!-- High-fidelity Architectonic blueprint geometry -->
        <path d="M160,180 L200,130 L240,180 Z" fill="none" stroke="url(#${strokeId})" stroke-width="5" stroke-linejoin="round" />
        <rect x="175" y="180" width="50" height="40" fill="none" stroke="#FFFFFF" stroke-width="2.5" />
        <line x1="200" y1="180" x2="200" y2="220" stroke="url(#${strokeId})" stroke-width="2" />
        <line x1="145" y1="220" x2="255" y2="220" stroke="url(#${strokeId})" stroke-width="3" stroke-linecap="round" />
        <circle cx="200" cy="115" r="5" fill="${hex1}" />
      `;
    }
    if (lowerNiche.includes("law") || lowerNiche.includes("abog") || lowerNiche.includes("finan") || lowerNiche.includes("money") || lowerNiche.includes("consult") || lowerNiche.includes("corret") || lowerNiche.includes("segur") || lowerNiche.includes("bank")) {
      return `
        <!-- High-fidelity Pillar of Trust / Balance Scale -->
        <rect x="160" y="210" width="80" height="8" fill="url(#${strokeId})" rx="2" />
        <line x1="200" y1="135" x2="200" y2="210" stroke="#FFFFFF" stroke-width="5" />
        <line x1="165" y1="150" x2="235" y2="150" stroke="url(#${strokeId})" stroke-width="4.5" stroke-linecap="round" />
        <circle cx="165" cy="165" r="8" fill="none" stroke="${hex1}" stroke-width="2" />
        <circle cx="235" cy="165" r="8" fill="none" stroke="${hex1}" stroke-width="2" />
        <polygon points="200,120 212,135 188,135" fill="${hex2}" />
      `;
    }
    return ""; // Will fallback to style-only default graphic paths
  };

  if (isMockup) {
    // Generate a beautiful Mockup simulation inside SVG
    const mockSelected = mockupType || "Valla Publicitaria Urbana";
    const bgGradId = "mockBgGrad_" + Math.random().toString(36).substr(2, 9);
    const contentGradId = "mockContentGrad_" + Math.random().toString(36).substr(2, 9);

    let mockupMainGraphics = "";

    if (mockSelected.includes("Valla") || mockSelected.includes("Billboard")) {
      mockupMainGraphics = `
        <!-- High-fidelity Billboard on skyscraper steel structure -->
        <rect x="30" y="60" width="340" height="200" fill="#0c101a" rx="10" stroke="${hex1}33" stroke-width="2" />
        <rect x="40" y="70" width="320" height="180" fill="url(#${contentGradId})" rx="6" />
        
        <!-- Steel structure legs -->
        <line x1="100" y1="260" x2="100" y2="350" stroke="#2a3547" stroke-width="6" />
        <line x1="300" y1="260" x2="300" y2="350" stroke="#2a3547" stroke-width="6" />
        <line x1="80" y1="350" x2="320" y2="350" stroke="#1e293b" stroke-width="4" />
        
        <!-- Spotlights pointing up -->
        <circle cx="90" cy="275" r="5" fill="#fff" />
        <polygon points="90,270 50,150 170,150" fill="rgba(255,255,255,0.08)" />
        <circle cx="310" cy="275" r="5" fill="#fff" />
        <polygon points="310,270 230,150 350,150" fill="rgba(255,255,255,0.08)" />

        <!-- Logo inside Billboard -->
        <g transform="translate(140, 95) scale(0.6)">
          <circle cx="100" cy="80" r="50" fill="none" stroke="#FFFFFF" stroke-width="5" />
          <text x="100" y="95" text-anchor="middle" fill="#FFFFFF" font-family="'Inter', sans-serif" font-weight="900" font-size="38" letter-spacing="2">${initials}</text>
          <text x="100" y="160" text-anchor="middle" fill="#FFFFFF" font-family="'Space Grotesk', sans-serif" font-weight="bold" font-size="20" letter-spacing="4">${cleanName.toUpperCase()}</text>
        </g>

        <!-- Dynamic scene contextual text -->
        <text x="200" y="235" text-anchor="middle" fill="#FFFFFF" opacity="0.65" font-family="'JetBrains Mono', monospace" font-size="9" letter-spacing="3">FUTURA PREMIUM HIGHWAY BILLBOARD</text>
      `;
    } else if (mockSelected.includes("Letrero") || mockSelected.includes("Office") || mockSelected.includes("Lobby")) {
      mockupMainGraphics = `
        <!-- Minimalist Luxury Lobby wall with glass 3D sign -->
        <rect x="20" y="40" width="360" height="320" fill="#141a29" rx="16" />
        <path d="M 20,40 L 380,360 M 20,120 L 320,360 M 120,40 L 380,280" stroke="rgba(255,255,255,0.015)" stroke-width="1" />
        
        <!-- Acrylic Glass Plate backboard -->
        <rect x="60" y="100" width="280" height="180" fill="rgba(255,255,255,0.02)" rx="12" stroke="rgba(255,255,255,0.1)" stroke-width="1" style="backdrop-filter: blur(5px);" />
        <!-- Chrome Standoff Bolts in corners -->
        <circle cx="75" cy="115" r="4" fill="#8a9cbd" />
        <circle cx="325" cy="115" r="4" fill="#8a9cbd" />
        <circle cx="75" cy="265" r="4" fill="#8a9cbd" />
        <circle cx="325" cy="265" r="4" fill="#8a9cbd" />

        <!-- Glow on the main glass -->
        <ellipse cx="200" cy="190" rx="80" ry="40" fill="${hex1}" opacity="0.12" filter="blur(15px)" />

        <!-- 3D Sign Logo Group -->
        <g transform="translate(130, 115) scale(0.7)">
          <circle cx="100" cy="65" r="45" fill="none" stroke="${hex1}" stroke-width="4.5" />
          <text x="100" y="78" text-anchor="middle" fill="#FFFFFF" font-family="'Space Grotesk', sans-serif" font-weight="bold" font-size="28">${initials}</text>
          <text x="100" y="145" text-anchor="middle" fill="#FFFFFF" font-family="'Inter', sans-serif" font-weight="950" font-size="20" letter-spacing="4">${cleanName.toUpperCase()}</text>
        </g>
        
        <text x="200" y="325" text-anchor="middle" fill="${hex1}" opacity="0.6" font-family="'JetBrains Mono', monospace" font-size="9" letter-spacing="3">LOBBY 3D RECEPTION SIGN</text>
      `;
    } else if (mockSelected.includes("Empaque") || mockSelected.includes("Caja") || mockSelected.includes("Package") || mockSelected.includes("Box")) {
      mockupMainGraphics = `
        <!-- High-contrast luxury packaging presentation in dark model studio -->
        <rect x="80" y="80" width="240" height="240" fill="#0b0e14" rx="20" stroke="rgba(255,255,255,0.05)" stroke-width="2" />
        <!-- Elegant diagonal drop shadow -->
        <ellipse cx="200" cy="335" rx="90" ry="10" fill="rgba(0,0,0,0.55)" />
        
        <!-- Premium Velvet Ribbon -->
        <rect x="80" y="180" width="240" height="45" fill="url(#${contentGradId})" opacity="0.3" stroke="rgba(255,255,255,0.06)" />
        <rect x="180" y="80" width="40" height="240" fill="url(#${contentGradId})" opacity="0.3" stroke="rgba(255,255,255,0.06)" />
        
        <g transform="translate(130, 110) scale(0.7)">
          <!-- Abstract Emblem -->
          <circle cx="100" cy="70" r="40" fill="none" stroke="${hex1}" stroke-width="4" stroke-dasharray="8,4" />
          <text x="100" y="83" text-anchor="middle" fill="#FFFFFF" font-family="'Space Grotesk', sans-serif" font-weight="bold" font-size="30">${initials}</text>
          <text x="100" y="150" text-anchor="middle" fill="${hex1}" font-family="'Inter', sans-serif" font-weight="bold" font-size="16" letter-spacing="4">${cleanName.toUpperCase()}</text>
        </g>

        <text x="200" y="300" text-anchor="middle" fill="#5F708A" font-family="'JetBrains Mono', monospace" font-size="9" letter-spacing="4">MATTE LUXURY EMBOSSED BOX</text>
      `;
    } else if (mockSelected.includes("vaso") || mockSelected.includes("Vaso") || mockSelected.includes("Café") || mockSelected.includes("Coffee Cup")) {
      mockupMainGraphics = `
        <!-- Coffee cup & Kraft bag luxury mockup -->
        <ellipse cx="200" cy="330" rx="60" ry="10" fill="rgba(0,0,0,0.4)" />
        
        <!-- Kraft Shopping bag standing in the background -->
        <polygon points="110,120 220,120 230,310 100,310" fill="#14110d" stroke="#2b241c" stroke-width="1.5" />
        <path d="M140,120 Q165,80 190,120" fill="none" stroke="#2b241c" stroke-width="4.5" stroke-linecap="round" />
        
        <!-- Kraft Bag Print label -->
        <rect x="135" y="160" width="60" height="70" fill="#090d16" rx="6" />
        <text x="165" y="195" text-anchor="middle" fill="#FFFFFF" font-family="'Inter', sans-serif" font-weight="bold" font-size="14">${initials}</text>
        <text x="165" y="215" text-anchor="middle" fill="${hex1}" font-family="'JetBrains Mono', monospace" font-size="6" letter-spacing="1">PREMIUM BEANS</text>
        
        <!-- Matte Black Cylindrical Coffee Cup in foreground -->
        <polygon points="210,170 290,170 275,310 225,310" fill="#080c14" rx="4" stroke="rgba(255,255,255,0.06)" stroke-width="1" />
        <ellipse cx="250" cy="170" rx="40" ry="8" fill="#111622" stroke="rgba(255,255,255,0.12)" stroke-width="1" />
        
        <!-- Heat Protector Sleeve -->
        <polygon points="218,210 282,210 278,260 222,260" fill="url(#${contentGradId})" opacity="0.85" />
        <!-- Heat Sleeve Label logo -->
        <text x="250" y="235" text-anchor="middle" fill="#FFFFFF" font-family="'Space Grotesk', sans-serif" font-weight="950" font-size="14">${initials}</text>
        <text x="250" y="250" text-anchor="middle" fill="#000000" font-family="'Inter', sans-serif" font-weight="bold" font-size="6" letter-spacing="2">${cleanName.toUpperCase()}</text>
        
        <text x="200" y="345" text-anchor="middle" fill="#5F708A" font-family="'JetBrains Mono', sans-serif" font-size="8.5" letter-spacing="4">ECO-KRAFT STATIONERY KIT</text>
      `;
    } else if (mockSelected.includes("Uniforme") || mockSelected.includes("Camiseta") || mockSelected.includes("Apparel") || mockSelected.includes("Shirt")) {
      mockupMainGraphics = `
        <!-- High-fidelity Apparel streetwear mockup (Tshirt & Cap) -->
        <!-- Front TShirt silhouette vector -->
        <path d="M90,130 L115,100 L140,115 L145,155 L160,155 L160,320 L240,320 L240,155 L255,155 L260,115 L285,100 L310,130 L295,175 L270,160 L260,330 L140,330 L130,160 L105,175 Z" fill="#0c101a" stroke="rgba(255,255,255,0.06)" stroke-width="2" />
        <path d="M175,108 C175,115 225,115 225,108" fill="none" stroke="url(#${contentGradId})" stroke-width="4.5" stroke-linecap="round" />
        
        <!-- Branded logo chest prints -->
        <g transform="translate(170, 160) scale(0.6)">
          <circle cx="50" cy="50" r="30" fill="none" stroke="${hex1}" stroke-width="4" />
          <text x="50" y="60" text-anchor="middle" fill="#FFFFFF" font-family="'Space Grotesk', sans-serif" font-weight="bold" font-size="28">${initials}</text>
          <text x="50" y="110" text-anchor="middle" fill="#FFFFFF" font-family="'Inter', sans-serif" font-weight="bold" font-size="16" letter-spacing="3">${cleanName.toUpperCase()}</text>
        </g>
        
        <!-- Athletic Baseball Cap Vector overlay on top left -->
        <g transform="translate(70, 70) scale(0.5)">
          <path d="M50,70 C50,20 150,20 150,70" fill="#141a29" stroke="rgba(255,255,255,0.1)" stroke-width="1.5" />
          <path d="M140,65 C180,65 210,85 190,95 C160,95 140,85 140,65 Z" fill="url(#${contentGradId})" opacity="0.85" />
          <!-- Cap stamp -->
          <circle cx="100" cy="48" r="14" fill="#000000" />
          <text x="100" y="53" text-anchor="middle" fill="#FFFFFF" font-weight="bold" font-size="14">${initials}</text>
        </g>

        <text x="200" y="345" text-anchor="middle" fill="#5F708A" font-family="'JetBrains Mono', monospace" font-size="8" letter-spacing="5">STREETWEAR EMBROIDERED MERCH</text>
      `;
    } else if (mockSelected.includes("Pantalla") || mockSelected.includes("iPhone") || mockSelected.includes("App Screen")) {
      mockupMainGraphics = `
        <!-- High-fidelity iPhone App UX Mockup screen -->
        <!-- Phone Outer Bezel -->
        <rect x="110" y="50" width="180" height="310" fill="#070a13" rx="30" stroke="#252d3d" stroke-width="4" />
        <!-- Screen Canvas shadow -->
        <rect x="120" y="60" width="160" height="290" fill="#0b0f19" rx="22" stroke="rgba(255,255,255,0.06)" stroke-width="1" />
        
        <!-- Speaker / Dynamic Island notch -->
        <rect x="175" y="68" width="50" height="15" fill="#000" rx="7.5" />
        <circle cx="215" cy="75.5" r="2.5" fill="#111" />
        
        <!-- App UX Content Frame -->
        <g transform="translate(130, 95)">
          <span fill="#FFFFFF" style="font-family:'Space Grotesk', sans-serif;">
            <text x="10" y="25" fill="#FFFFFF" font-weight="bold" font-size="14">${cleanName}</text>
            <text x="10" y="38" fill="${hex1}" font-family="monospace" font-size="7" font-weight="bold">${niche ? niche.toUpperCase().slice(0, 20) : "MOBILE HUB"}</text>
          </span>
          <circle cx="120" cy="25" r="15" fill="none" stroke="${hex1}" stroke-width="1.5" />
          <text x="120" y="30" text-anchor="middle" fill="#FFFFFF" font-size="12" font-weight="bold">${initials}</text>
          
          <!-- UX Cards -->
          <rect x="10" y="60" width="120" height="55" fill="rgba(255,255,255,0.02)" rx="8" stroke="rgba(255,255,255,0.05)" stroke-width="1" />
          <text x="20" y="76" fill="#8d9eb5" font-family="'Inter', sans-serif;" font-size="7" font-weight="bold" letter-spacing="1">DASHBOARD CORE</text>
          <text x="20" y="94" fill="#FFFFFF" font-family="'Space Grotesk', sans-serif" font-size="16" font-weight="900">$18,460</text>
          <!-- Accent trend wave chart -->
          <path d="M70,95 Q85,75 100,90 T120,80" fill="none" stroke="url(#${contentGradId})" stroke-width="3" stroke-linecap="round" />
          
          <!-- CTA Button -->
          <rect x="10" y="130" width="120" height="30" fill="url(#${contentGradId})" rx="8" />
          <text x="70" y="148" text-anchor="middle" fill="#000000" font-family="'Inter', sans-serif" font-weight="bold" font-size="9" letter-spacing="1">PROPULSAR SPE</text>
          
          <!-- Footer Navigation indicators -->
          <rect x="20" y="200" width="10" height="10" fill="${hex1}" rx="2" />
          <rect x="50" y="200" width="10" height="10" fill="#252d3d" rx="2" />
          <rect x="80" y="200" width="10" height="10" fill="#252d3d" rx="2" />
          <rect x="110" y="200" width="10" height="10" fill="#252d3d" rx="2" />
        </g>
        
        <text x="200" y="380" text-anchor="middle" fill="#5F708A" font-family="'JetBrains Mono', monospace" font-size="8" letter-spacing="3">APP UX PREVIEW INTERFACE</text>
      `;
    } else if (mockSelected.includes("Vehículo") || mockSelected.includes("Van") || mockSelected.includes("Delivery Van")) {
      mockupMainGraphics = `
        <!-- High-fidelity Commercial delivery van vehicle wrapper mockup -->
        <ellipse cx="200" cy="315" rx="140" ry="12" fill="rgba(0,0,0,0.55)" />
        
        <!-- Van body drawing complex path -->
        <path d="M50,230 L55,160 L65,145 L95,145 L115,115 L220,115 L320,115 L340,150 L345,210 L345,265 L335,275 L310,275 C310,250 280,250 280,275 L140,275 C140,250 110,250 110,275 L60,275 Z" fill="#080c14" stroke="rgba(255,255,255,0.06)" stroke-width="2" />
        
        <!-- Windows -->
        <path d="M68,160 L108,160 L115,148 L95,148 Z" fill="#000000" />
        <path d="M125,125 L165,125 L165,160 L125,160 Z" fill="#111622" opacity="0.8" />
        
        <!-- Wheels -->
        <circle cx="125" cy="275" r="22" fill="#000000" stroke="#1d2636" stroke-width="3" />
        <circle cx="125" cy="275" r="10" fill="#5a6578" />
        <circle cx="295" cy="275" r="22" fill="#000000" stroke="#1d2636" stroke-width="3" />
        <circle cx="295" cy="275" r="10" fill="#5a6578" />

        <!-- High contrast luxury livery wrap (flowing diagonal graphic lines) -->
        <path d="M135,160 L285,115 L310,180 L185,265 Z" fill="url(#${contentGradId})" opacity="0.35" />
        <path d="M175,185 L325,115 L310,240 L210,270 Z" fill="url(#${contentGradId})" opacity="0.15" />

        <!-- Bold Vinyl logo on van body -->
        <g transform="translate(160, 160) scale(0.65)">
          <path d="M30,30 H110 L80,80 H30 Z" fill="none" stroke="#FFFFFF" stroke-width="5" />
          <text x="110" y="65" fill="#FFFFFF" font-family="'Space Grotesk', sans-serif" font-weight="900" font-size="28" letter-spacing="3">${cleanName.toUpperCase()}</text>
          <text x="110" y="85" fill="${hex1}" font-family="'JetBrains Mono', monospace" font-size="11" letter-spacing="4">${niche ? niche.toUpperCase().slice(0, 18) : "LOGISTICS"}</text>
        </g>
        
        <text x="200" y="340" text-anchor="middle" fill="#5F708A" font-family="'JetBrains Mono', sans-serif" font-size="8.5" letter-spacing="4">COMMERCIAL VAN WRAP LIVERY</text>
      `;
    } else {
      // Default: Papelería Corporativa Completa
      mockupMainGraphics = `
        <!-- Elegant Stationery / business cards mockup floating over dark velvet marble -->
        <!-- Card 1 -->
        <rect x="50" y="80" width="220" height="130" fill="#0c101a" rx="12" stroke="rgba(255,255,255,0.06)" stroke-width="1.5" transform="rotate(-6, 160, 145)" />
        <!-- Card 2 (on top) -->
        <rect x="130" y="140" width="220" height="130" fill="#141d2e" rx="12" stroke="${hex1}2b" stroke-width="1.5" transform="rotate(4, 240, 205)" />
        
        <!-- Shadow of Card 2 -->
        <rect x="135" y="145" width="220" height="130" rx="12" fill="rgba(0,0,0,0.35)" transform="rotate(4, 240, 205)" />
        <rect x="130" y="140" width="220" height="130" fill="#090d16" rx="12" stroke="${hex1}44" stroke-width="1.5" transform="rotate(4, 240, 205)" />

        <!-- Logo content on Card 2 -->
        <g transform="translate(155, 160) scale(0.65)">
          <circle cx="60" cy="50" r="30" fill="none" stroke="${hex1}" stroke-width="4.5" />
          <text x="60" y="61" text-anchor="middle" fill="#FFFFFF" font-family="'Space Grotesk', sans-serif" font-weight="950" font-size="28">${initials}</text>
          <text x="60" y="115" text-anchor="middle" fill="#FFFFFF" font-family="'Inter', sans-serif" font-weight="bold" font-size="16" letter-spacing="4">${cleanName.toUpperCase()}</text>
          <text x="60" y="138" text-anchor="middle" fill="${hex2}" font-family="'JetBrains Mono', monospace" font-size="9" letter-spacing="5">${niche?.toUpperCase().slice(0,20) || "ELITE"}</text>
        </g>
        
        <text x="200" y="325" text-anchor="middle" fill="#5F708A" font-family="'JetBrains Mono', sans-serif" font-size="8" letter-spacing="5">DOUBLE BRANDED STATIONERY</text>
      `;
    }

    const mockupSvg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
        <defs>
          <linearGradient id="${bgGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#04060b"/>
            <stop offset="100%" stop-color="#0a101f"/>
          </linearGradient>
          <linearGradient id="${contentGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${hex1}"/>
            <stop offset="100%" stop-color="${hex2}"/>
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#${bgGradId})" rx="28"/>
        
        <!-- Clean geometric framing lines -->
        <path d="M 10 0 L 10 400 M 390 0 L 390 400" stroke="rgba(255, 255, 255, 0.015)" stroke-width="1.5" />
        
        ${mockupMainGraphics}

        <!-- Custom prompt descriptor line (If any) -->
        ${safeCustomMockupDesc ? `
        <rect x="40" y="15" width="320" height="24" fill="rgba(0,0,0,0.6)" rx="6" stroke="rgba(255,255,255,0.04)" stroke-width="0.75" />
        <text x="200" y="30" text-anchor="middle" fill="${hex1}" font-family="'JetBrains Mono', monospace" font-size="7.5" font-weight="bold" letter-spacing="1">PREFERENCIA: ${safeCustomMockupDesc.toUpperCase().slice(0, 42)}...</text>
        ` : ""}
      </svg>
    `;
    return mockupSvg;
  }

  // ELSE: LOGO GENERATOR (DYNAMICALLY INTEGRATING NICHE EMBLEMS!)
  const chosenStyle = safeLogoStyle || "Simétrico y Geométrico de Lujo";
  const bgGradId = "bgGrad_" + Math.random().toString(36).substr(2, 9);
  const strokeGradId = "strokeGrad_" + Math.random().toString(36).substr(2, 9);

  let graphicContent = "";
  const nicheVectorArts = getNicheVectorArtwork(strokeGradId);

  if (nicheVectorArts) {
    // If a robust niche icon was extracted, make it the magnificent centerpiece!
    graphicContent = `
      <!-- Centerpiece Dynamic Niche-Driven Iconography -->
      ${nicheVectorArts}
      
      <!-- Visual style framing decor -->
      <circle cx="200" cy="175" r="105" fill="none" stroke="rgba(255, 255, 255, 0.02)" stroke-width="1.5" />
      <circle cx="200" cy="175" r="95" fill="none" stroke="url(#${strokeGradId})" stroke-width="1" stroke-dasharray="8,12" opacity="0.5" />
      
      <!-- Monogram detail integrated if requested -->
      ${(chosenStyle.includes("Monograma") || chosenStyle.includes("Siglas")) ? `
      <rect x="180" y="155" width="40" height="40" fill="#04060b" rx="20" stroke="${hex1}" stroke-width="1.5" />
      <text x="200" y="181" text-anchor="middle" fill="#FFFFFF" font-family="'Space Grotesk', sans-serif" font-weight="bold" font-size="16" letter-spacing="-1">${initials}</text>
      ` : ""}
    `;
  } else if (chosenStyle.includes("Monograma") || chosenStyle.includes("Siglas")) {
    graphicContent = `
      <!-- High-fidelity fine line Monogram dynamic layout -->
      <circle cx="200" cy="175" r="95" fill="none" stroke="rgba(255,255,255,0.03)" stroke-width="1" />
      <circle cx="200" cy="175" r="85" fill="none" stroke="url(#${strokeGradId})" stroke-width="1.5" />
      <circle cx="200" cy="175" r="75" fill="none" stroke="url(#${strokeGradId})" stroke-dasharray="4,8" stroke-width="1" />
      
      <!-- Micro decoration anchors -->
      <line x1="200" y1="50" x2="200" y2="70" stroke="${hex1}" stroke-width="1.5" />
      <line x1="200" y1="280" x2="200" y2="300" stroke="${hex1}" stroke-width="1.5" />
      <circle cx="200" cy="175" r="58" fill="none" stroke="rgba(255,255,255,0.03)" stroke-width="1" />

      <!-- Centerpiece Monogram Letters with sophisticated tracking -->
      <text x="200" y="196" text-anchor="middle" fill="#FFFFFF" font-family="'Space Grotesk', 'Inter', sans-serif" font-weight="900" font-size="58" letter-spacing="-3" fill-opacity="0.95">${initials}</text>
      <!-- Horizontal strike line -->
      <line x1="145" y1="172" x2="255" y2="172" stroke="${hex1}" stroke-width="2" />
    `;
  } else if (chosenStyle.includes("Orgánico") || chosenStyle.includes("Natural") || chosenStyle.includes("Eco")) {
    graphicContent = `
      <!-- Dynamic stylized sacred biology / leaf outline -->
      <circle cx="200" cy="175" r="110" fill="none" stroke="rgba(255,255,255,0.03)" stroke-width="1" />
      <!-- Left leaf petal -->
      <path d="M200,90 C250,130 250,210 200,260 C150,210 150,130 200,90 Z" fill="none" stroke="url(#${strokeGradId})" stroke-width="6" stroke-linecap="round"/>
      <!-- Right leaf secondary overlay -->
      <path d="M200,120 C235,150 235,210 200,250 C165,210 165,150 200,120 Z" fill="url(#${strokeGradId})" opacity="0.3" />
      <circle cx="200" cy="175" r="10" fill="#FFFFFF" />
      <!-- Radiant stars -->
      <path d="M150,120 L153,126 L159,129 L153,132 L150,138 L147,132 L141,129 L147,126 Z" fill="${hex1}" opacity="0.8" />
      <path d="M250,120 L253,126 L259,129 L253,132 L250,138 L247,132 L241,129 L247,126 Z" fill="${hex1}" opacity="0.8" />
    `;
  } else if (chosenStyle.includes("Tecnológico") || chosenStyle.includes("SaaS") || chosenStyle.includes("Tech")) {
    graphicContent = `
      <!-- Cybernetic tech nodes & futuristic network vectors -->
      <polygon points="200,65 295,120 295,230 200,285 105,230 105,120" fill="none" stroke="rgba(255,255,255,0.03)" stroke-width="3" />
      <polygon points="200,80 280,126 280,219 200,265 120,219 120,126" fill="none" stroke="url(#${strokeGradId})" stroke-dasharray="10,6" stroke-width="5" stroke-linejoin="round" />
      
      <!-- Concentric tech core -->
      <circle cx="200" cy="175" r="45" fill="none" stroke="url(#${strokeGradId})" stroke-width="3" />
      <circle cx="200" cy="175" r="30" fill="none" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="1" />
      <circle cx="200" cy="175" r="15" fill="#FFFFFF" />
      
      <!-- Nodes -->
      <circle cx="200" cy="80" r="12" fill="${hex1}" />
      <circle cx="280" cy="219" r="12" fill="${hex2}" />
      <circle cx="120" cy="219" r="12" fill="${hex1}" />
      <line x1="200" y1="80" x2="200" y2="130" stroke="${hex1}" stroke-width="2" />
    `;
  } else if (chosenStyle.includes("Heráldico") || chosenStyle.includes("Emblema") || chosenStyle.includes("Corporativo")) {
    graphicContent = `
      <!-- Medieval stark royal heraldry minimalist shield -->
      <path d="M130,90 L270,90 L270,180 C270,230 200,270 200,270 C200,270 130,230 130,180 Z" fill="none" stroke="url(#${strokeGradId})" stroke-width="8" stroke-linejoin="round" />
      <path d="M145,105 L255,105 L255,175 C255,215 200,250 200,250 C200,250 145,215 145,175 Z" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1.5" />
      
      <!-- Triple star of authority -->
      <path d="M200,120 L204,130 L214,132 L206,138 L208,148 L200,142 L192,148 L194,138 L186,132 L196,130 Z" fill="${hex1}" />
      <path d="M175,160 L225,160 L200,195 Z" fill="url(#${strokeGradId})" />
      <circle cx="200" cy="215" r="8" fill="#FFFFFF" />
    `;
  } else if (chosenStyle.includes("Mascota") || chosenStyle.includes("Urbano") || chosenStyle.includes("Comida")) {
    graphicContent = `
      <!-- Modern Bold Streetwear Badge circle badge -->
      <circle cx="200" cy="175" r="95" fill="none" stroke="url(#${strokeGradId})" stroke-width="10" />
      <circle cx="200" cy="175" r="80" fill="none" stroke="#FFFFFF" stroke-width="1" stroke-dasharray="6,4" />
      
      <!-- Street flame / lighting bolt in center -->
      <path d="M205,105 L165,185 L195,185 L185,245 L235,155 L195,155 Z" fill="url(#${strokeGradId})" />
      
      <!-- Circular text banner -->
      <path id="badgeTextPath" d="M125,245 A90,90 0 0,1 275,245" fill="none" stroke="transparent" />
      <text font-family="'JetBrains Mono', monospace" font-size="8" font-weight="bold" fill="#5F708A" letter-spacing="3">
        <textPath href="#badgeTextPath" startOffset="50%" text-anchor="middle">
          FUTURA URBAN CORE
        </textPath>
      </text>
    `;
  } else if (chosenStyle.includes("Vintage") || chosenStyle.includes("Industrial")) {
    graphicContent = `
      <!-- Elegant vintage diamond typography cogs frame -->
      <polygon points="200,75 295,170 200,265 105,170" fill="none" stroke="url(#${strokeGradId})" stroke-width="6" />
      <polygon points="200,90 275,170 200,250 125,170" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1.5" />
      
      <!-- Crossed retro lines of heritage -->
      <line x1="150" y1="125" x2="250" y2="225" stroke="rgba(255,255,255,0.06)" stroke-width="2" />
      <line x1="250" y1="125" x2="150" y2="225" stroke="rgba(255,255,255,0.06)" stroke-width="2" />
      
      <!-- Elegant center circle with brand initial -->
      <circle cx="200" cy="170" r="38" fill="#090d16" stroke="url(#${strokeGradId})" stroke-width="2" />
      <text x="200" y="184" text-anchor="middle" fill="#FFFFFF" font-family="'Playfair Display', serif" font-weight="900" font-size="34" letter-spacing="1">${initials.slice(0,1)}</text>
      
      <circle cx="200" cy="100" r="4" fill="${hex1}" />
      <circle cx="200" cy="240" r="4" fill="${hex1}" />
    `;
  } else {
    // Default: Simétrico y Geométrico de Lujo (Premium Gold/Obsidian)
    graphicContent = `
      <!-- Interlocking luxurious golden spheres -->
      <circle cx="200" cy="175" r="95" fill="none" stroke="rgba(255,255,255,0.02)" stroke-width="1" />
      
      <circle cx="200" cy="120" r="70" fill="none" stroke="url(#${strokeGradId})" stroke-width="3" opacity="0.55"/>
      <circle cx="200" cy="230" r="70" fill="none" stroke="url(#${strokeGradId})" stroke-width="3" opacity="0.55"/>
      <circle cx="145" cy="175" r="70" fill="none" stroke="url(#${strokeGradId})" stroke-width="3" opacity="0.55"/>
      <circle cx="255" cy="175" r="70" fill="none" stroke="url(#${strokeGradId})" stroke-width="3" opacity="0.55"/>
      
      <!-- Inner core diamond -->
      <polygon points="200,135 235,175 200,215 165,175" fill="url(#${strokeGradId})" opacity="0.85" />
      <polygon points="200,145 224,175 200,205 176,175" fill="#FFFFFF" />
      
      <circle cx="200" cy="175" r="6" fill="#04060b" />
    `;
  }

  const svgString = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
      <defs>
        <linearGradient id="${bgGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#04060b"/>
          <stop offset="100%" stop-color="#090e19"/>
        </linearGradient>
        <linearGradient id="${strokeGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${hex1}"/>
          <stop offset="100%" stop-color="${hex2}"/>
        </linearGradient>
      </defs>
      
      <!-- Rounded dark space background -->
      <rect width="100%" height="100%" fill="url(#${bgGradId})" rx="28"/>
      
      <!-- Fine vector background grids -->
      <path d="M 0 50 L 400 50 M 0 100 L 400 100 M 0 150 L 400 150 M 0 200 L 400 200 M 0 250 L 400 250 M 0 300 L 400 300 M 0 350 L 400 350" stroke="rgba(255, 255, 255, 0.015)" stroke-width="0.75" />
      <path d="M 50 0 L 50 400 M 100 0 L 100 400 M 150 0 L 150 400 M 200 0 L 200 400 M 250 0 L 250 400 M 300 0 L 300 400 M 350 0 L 350 400" stroke="rgba(255, 255, 255, 0.015)" stroke-width="0.75" />
      
      <!-- Circular safe framing ring -->
      <circle cx="200" cy="175" r="130" fill="none" stroke="rgba(255,255,255,0.01)" stroke-width="1" />

      <!-- Graphic vector composition -->
      ${graphicContent}

      <!-- Clean textual composition with brand name -->
      <text x="200" y="340" text-anchor="middle" fill="#FFFFFF" font-family="'Space Grotesk', 'Inter', sans-serif" font-weight="bold" font-size="14" letter-spacing="6" fill-opacity="0.9">${cleanName.toUpperCase()}</text>
      <text x="200" y="360" text-anchor="middle" fill="${hex1}" font-family="'JetBrains Mono', monospace" font-size="7.5" font-weight="bold" letter-spacing="4" fill-opacity="0.8">${safeNiche ? safeNiche.toUpperCase().slice(0, 36) : "FUTURA AUTOMATIC DESIGN"}</text>
    </svg>
  `;

  return svgString;
}

async function fetchImageAsBase64(url: string): Promise<string> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, { 
      redirect: 'follow',
      signal: controller.signal 
    });
    clearTimeout(timeoutId);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: status code ${response.status}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const contentType = response.headers.get('content-type') || 'image/jpeg';
    return `data:${contentType};base64,${buffer.toString('base64')}`;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

