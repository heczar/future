/**
 * webhookHandler.ts
 * Arquitectura Conversacional Humanizada, Omnicanal y Multimodal de FUTURA en WhatsApp
 * (FUTURA Concierge & Directora Creativa con IA)
 * 
 * Módulos integrados:
 * 1️⃣ Visión Multimodal con Gemini 2.5 Flash: Recepción y análisis de fotos reales y referencias
 * 2️⃣ Motor de Correcciones y Revisiones: Ajuste de diseños previos por foto o por texto
 * 3️⃣ Detección y Almacenamiento de Logotipos Corporativos (brandLogoUrl)
 * 4️⃣ Conversación Natural Consultiva con Memoria de Contexto
 * 5️⃣ Menú Ejecutivo Visual con Comandos Verbales y Numéricos (Diseñar, Planes, Copy, Asesor)
 * 6️⃣ Generador de Copys Persuasivos a la Medida en Tiempo Real (100% Gratis)
 * 7️⃣ Flujo de Diseño Publicitario Ultra HD 8K (Muestra Oficial con Marca de Agua / Créditos Activos)
 * 8️⃣ Pasarela de Membresías 100% en USDT (Binance USDT y Pago Móvil al precio de USDT)
 * 9️⃣ Estados Resilientes No-Bloqueantes con Resolución Inteligente de Dudas
 */

import { Request, Response } from 'express';
import { whatchimpClient } from './whatchimpService.js';
import { whatsAppStore, WhatsAppUser } from './store.js';
import { applyFuturaWatermark, fetchAndWatermark, registerTempPhotoBuffer, overlayClientLogo, composeLogoOnFlyerSharp } from '../_utils/watermark.js';

// ── Período de Lanzamiento ─────────────────────────────────────────────────────
const INAUGURATION_DATE = new Date('2026-10-05T23:59:59-04:00');
function isPreLaunchPeriod(): boolean { return new Date() <= INAUGURATION_DATE; }

/** Devuelve el texto correcto de cuota de asesoría según el período */
function advisoryQuotaText(): string {
  if (isPreLaunchPeriod()) {
    return '_(Durante nuestro período de lanzamiento las consultas de asesoría son *ilimitadas*.)_';
  }
  return '_(Sigue disfrutando de tu sesión con total tranquilidad, nosotros te avisaremos cuando se esté acabando.)_';
}


interface ConversationTurn {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface CreativeBriefing {
  brandName?: string;
  niche?: string;
  offerOrHook?: string;
  productOrSubject?: string;
  visualStyle?: string;
  targetAudience?: string;
  callToAction?: string;
  contactInfo?: string;
  hasLogo?: boolean;
  hasProductPhoto?: boolean;
  referencePhotoUrl?: string;
  isComplete?: boolean;
  briefingSummary?: string;
  ideogramPrompt?: string;
  /** Líneas de producto/precio curadas para el flyer (máx 5). Ej: ["Jamón Serrano — Bs. 3500", "Queso Gouda — Bs. 2800"] */
  productLines?: string[];
  /** Titular publicitario corto (máx 5 palabras). Ej: "LAS MEJORES OFERTAS" */
  headline?: string;
  /** Info de contacto en UNA línea. Ej: "📍 Redoma de la Fruta, Casa 45 | 📞 0412-1234567" */
  contactLine?: string;
  /** Texto del botón CTA. Ej: "¡PIDE POR WHATSAPP!" */
  ctaText?: string;
  /** Relación de aspecto solicitada para el flyer ('1:1', '4:5', '9:16', '16:9') */
  aspectRatio?: '1:1' | '4:5' | '9:16' | '16:9';
  /** Tipo de activo: Flyer publicitario, Logo corporativo o Mockup 3D */
  assetType?: 'FLYER' | 'LOGO' | 'MOCKUP';
  /** Si el cliente es una empresa nueva en proceso de inducción / carga de material */
  isNewCompany?: boolean;
}

/**
 * Validador semántico contextual para solicitudes del Manual de Identidad Visual Oficial (7 Páginas)
 * Previene colisiones con palabras de uso cotidiano (manualidades, caja manual, trabajo manual, pdf de pago)
 */
export function isBrandManualRequest(text: string): boolean {
  const t = (text || '').trim().toLowerCase();
  if (!t) return false;

  // Exclusiones semánticas (trabajo físico, artesanías, mecánica, recibos bancarios en pdf)
  if (
    /manualidad|manualidades|caja manual|transmisi[oó]n manual|palanca|carro manual|auto manual|moto manual|trabajo manual|forma manual|manualmente|hacerlo manual|hago manual|de manual|es manual|freno de mano|operaci[oó]n manual/.test(t) ||
    /pdf (de|del) pago|pdf bancario|pdf de la transferencia|comprobante en pdf|recibo en pdf|factura en pdf|estado de cuenta|voucher en pdf/.test(t)
  ) {
    return false;
  }

  // Coincidencias exactas de comando
  if (/^(manual|pdf|ficha t[eé]cnica|dossier|brand book|brand guidelines|manual de marca|manual corporativo|manual de identidad)$/i.test(t)) {
    return true;
  }

  // Frases intencionales de manual de marca o identidad corporativa
  if (
    /(manual de (marca|identidad|diseño|estilo|logo|corporativo)|manual oficial|manual publicitario|ficha t[eé]cnica|dossier de marca|dossier corporativo|brand book|brand guidelines)/i.test(t) ||
    /(descargar|ver|enviar|enviame|pásame|mandame|generar|crear|quiero|solicito|dame|necesito).*(manual|ficha t[eé]cnica|brand book|dossier)/i.test(t) ||
    /(manual|dossier|ficha t[eé]cnica).*(pdf|completo|oficial|marca)/i.test(t) ||
    /pdf (de mi|de la) (marca|identidad|empresa|logo)/i.test(t)
  ) {
    return true;
  }

  return false;
}

interface UserSession {
  state:
    | 'IDLE'
    | 'AWAITING_EMAIL_LINK'
    | 'AWAITING_BRIEFING'
    | 'AWAITING_FLYER_CONCEPT'
    | 'AWAITING_RENDER_AUTH'
    | 'AWAITING_TICKET_MSG'
    | 'AWAITING_PAYMENT_REF'
    | 'AWAITING_TRIAL_EMAIL'
    | 'AWAITING_TRIAL_BRIEFING'
    | 'AWAITING_TRIAL_FLYER_CONCEPT'
    | 'AWAITING_TRIAL_RENDER_AUTH'
    | 'AWAITING_LOGO_CHOICE';
  briefing?: CreativeBriefing;
  pendingConcept?: string;
  pendingPrompt?: string;
  pendingItem?: string;
  pendingAmount?: number;
  pendingAspectRatio?: '1:1' | '4:5' | '9:16' | '16:9';
  lastPhotoUrl?: string;
  lastPhotoSubject?: string;
  lastActivity: number;
  history: ConversationTurn[];
  lastGeneratedImageUrl?: string;
  lastGeneratedConcept?: string;
  lastCleanFlyerUrl?: string;
  pendingSponsors?: string[];
}

export interface WebhookHistoryItem {
  id: string;
  timestamp: string;
  method: string;
  path: string;
  ip?: string;
  query?: any;
  body?: any;
  parsedPhone?: string;
  parsedText?: string;
  hasImage?: boolean;
  status?: string;
  error?: string;
}

export const webhookHistory: WebhookHistoryItem[] = [];

export function recordWebhookHit(item: WebhookHistoryItem) {
  webhookHistory.unshift(item);
  if (webhookHistory.length > 50) {
    webhookHistory.pop();
  }
}

const sessions = new Map<string, UserSession>();

// Mutex global anti-duplicados para ejecuciones de render en Ideogram (evita sobreconsumo)
const inFlightRenders = new Set<string>();

// Caché de deduplicación de webhooks entrantes (protección contra reintentos de red de WhatChimp/Meta)
const processedMessageIds = new Map<string, number>();

function getSession(phone: string): UserSession {
  const clean = (phone || '').replace(/\D/g, '');
  let s = sessions.get(clean);
  const user = whatsAppStore.getUser(clean);
  if (!s) {
    s = {
      state: (user?.sessionState as any) || 'IDLE',
      pendingConcept: user?.pendingConcept,
      pendingPrompt: user?.pendingPrompt,
      pendingItem: user?.pendingItem,
      pendingAmount: user?.pendingAmount,
      pendingAspectRatio: user?.pendingAspectRatio,
      lastPhotoUrl: user?.lastPhotoUrl,
      lastPhotoSubject: user?.lastPhotoSubject,
      lastCleanFlyerUrl: user?.lastCleanFlyerUrl,
      briefing: user?.briefing,
      lastActivity: Date.now(),
      history: (user?.history as any) || []
    };
    sessions.set(clean, s);
  } else if (user?.sessionState && s.state === 'IDLE' && user.sessionState !== 'IDLE') {
    s.state = user.sessionState as any;
    if (user.pendingConcept) s.pendingConcept = user.pendingConcept;
    if (user.pendingPrompt) s.pendingPrompt = user.pendingPrompt;
    if (user.pendingItem) s.pendingItem = user.pendingItem;
    if (user.pendingAmount) s.pendingAmount = user.pendingAmount;
    if (user.pendingAspectRatio) s.pendingAspectRatio = user.pendingAspectRatio;
    if (user.lastPhotoUrl) s.lastPhotoUrl = user.lastPhotoUrl;
    if (user.lastPhotoSubject) s.lastPhotoSubject = user.lastPhotoSubject;
    if (user.lastCleanFlyerUrl) s.lastCleanFlyerUrl = user.lastCleanFlyerUrl;
    if (user.briefing) s.briefing = user.briefing;
  }
  s.lastActivity = Date.now();
  if (!s.history || s.history.length === 0) {
    s.history = (user?.history as any) || [];
  }
  return s;
}

function setSessionState(phone: string, state: UserSession['state'], extra: Partial<UserSession> = {}) {
  const clean = (phone || '').replace(/\D/g, '');
  const s = getSession(clean);
  s.state = state;
  Object.assign(s, extra);
  sessions.set(clean, s);

  // Persistencia inmediata en disco / Vercel tmp
  const user = whatsAppStore.getUser(clean);
  if (user) {
    user.sessionState = state;
    if (extra.pendingConcept !== undefined) user.pendingConcept = extra.pendingConcept;
    if (extra.pendingPrompt !== undefined) user.pendingPrompt = extra.pendingPrompt;
    if (extra.pendingItem !== undefined) user.pendingItem = extra.pendingItem;
    if (extra.pendingAmount !== undefined) user.pendingAmount = extra.pendingAmount;
    if (extra.briefing !== undefined) user.briefing = extra.briefing;
    if (extra.pendingAspectRatio !== undefined) user.pendingAspectRatio = extra.pendingAspectRatio;
    if (extra.lastPhotoUrl !== undefined) user.lastPhotoUrl = extra.lastPhotoUrl;
    if (extra.lastPhotoSubject !== undefined) user.lastPhotoSubject = extra.lastPhotoSubject;
    if (extra.lastCleanFlyerUrl !== undefined) user.lastCleanFlyerUrl = extra.lastCleanFlyerUrl;
    whatsAppStore.saveUser(user);
  }
}

function recordHistory(phone: string, role: 'user' | 'model', text: string) {
  const clean = (phone || '').replace(/\D/g, '');
  const s = getSession(clean);
  if (!s.history) s.history = [];
  s.history.push({ role, text, timestamp: Date.now() });
  if (s.history.length > 10) {
    s.history = s.history.slice(-10);
  }

  // Persistir historial en usuario
  const user = whatsAppStore.getUser(clean);
  if (user) {
    user.history = s.history;
    whatsAppStore.saveUser(user);
  }
}

/**
 * Descarga de imágenes desde Meta WhatsApp Cloud API (Graph API)
 */
async function fetchWhatsAppMedia(mediaId: string): Promise<{ buffer: Buffer; mimeType: string } | null> {
  const token = process.env.WHATCHIMP_API_KEY || process.env.META_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN;
  if (!token) {
    console.warn('[WHATSAPP MEDIA] No API Token available for Graph API media retrieval');
    return null;
  }

  try {
    const metaRes = await fetch(`https://graph.facebook.com/v21.0/${mediaId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!metaRes.ok) {
      console.warn('[WHATSAPP MEDIA] Failed to fetch media URL:', await metaRes.text());
      return null;
    }
    const metaData = (await metaRes.json()) as any;
    const mediaUrl = metaData.url;
    const mimeType = metaData.mime_type || 'image/jpeg';
    if (!mediaUrl) return null;

    const binRes = await fetch(mediaUrl, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!binRes.ok) return null;

    const ab = await binRes.arrayBuffer();
    return { buffer: Buffer.from(ab), mimeType };
  } catch (err) {
    console.error('[WHATSAPP MEDIA FETCH ERROR]', err);
    return null;
  }
}

/**
 * Descarga de imágenes desde URL directa (WhatChimp media_url / webhook)
 */
async function fetchImageFromUrl(url: string): Promise<{ buffer: Buffer; mimeType: string } | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || 'image/jpeg';
    const ab = await res.arrayBuffer();
    return { buffer: Buffer.from(ab), mimeType: contentType };
  } catch (err) {
    console.error('[IMAGE URL FETCH ERROR]', err);
    return null;
  }
}

function getGeminiApiKey(): string {
  return (
    process.env.GEMINI_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    ''
  ).trim();
}

function cleanWhatsAppUserName(rawName?: string): string {
  if (!rawName) return '';
  // Remove non-word/decorative symbols, asterisks, math signs, emojis
  let clean = rawName.replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();
  if (clean.length < 2 || /^(cliente|usuario|admin|chat|test|user)$/i.test(clean)) {
    return '';
  }
  return clean;
}

interface ImageAnalysisResult {
  isLogo: boolean;
  isCorrection: boolean;
  isPaymentReceipt: boolean;
  isProductPhoto: boolean;
  extractedBrandName?: string;
  logoTextFound?: string;
  logoSymbol?: string;
  logoColors?: string[];
  paymentDetails?: {
    bankOrPlatform?: string;
    amount?: string;
    referenceNumber?: string;
  };
  productOrSubject: string;
  productColors?: string[];
  extractedPrice?: string;
  suggestedHeadline?: string;
  targetNiche?: string;
  creativeSummary: string;
  suggestedPrompt: string;
  adviceForUser: string;
}

/**
 * Análisis Multimodal de Imágenes con Gemini 2.5 Flash
 */
async function analyzeWhatsAppImage(
  imageBuffer: Buffer,
  mimeType: string,
  userText: string,
  user: WhatsAppUser,
  lastConcept?: string,
  history?: ConversationTurn[]
): Promise<ImageAnalysisResult> {
  const isPaymentByText = /pago|pagomovil|pago\s*m[oó]vil|transferencia|captura|comprobante|voucher|referencia|ref:?|banco|bdv|bcv|binance|usdt|dep[oó]sito|pagad[oa]/i.test(userText);
  const geminiKey = getGeminiApiKey();

  const priceMatchFallback = userText.match(/(?:precio\s*(?:de)?\s*[:=]?\s*|\$)\s*(\d+(?:[.,]\d+)?)\s*(?:\$|usd|dolares|dólares)?/i) || userText.match(/(\d+)\s*\$/);
  const detectedPriceFallback = priceMatchFallback ? `$${priceMatchFallback[1]} USD` : undefined;

  const hasExplicitCommercialFlyerIntent = /(quiero|hazme|crear|diseña|hacer|generar|solicito).*(flyer|publicidad|anuncio|diseño)|promocionando|promocion|promo|precio|\$|\d+\$|vendo|vender/i.test(userText);

  const brandContextName = user.brandName || '';
  const brandContextNiche = user.niche || '';
  const clientName = user.clientRealName || user.name || 'Cliente';

  let recentHistoryText = '';
  if (history && history.length > 0) {
    recentHistoryText = `\nHistorial reciente del cliente:\n` + history.slice(-4).map(h => `${h.role === 'user' ? 'Cliente' : 'Futura'}: "${h.text}"`).join('\n') + '\n';
  }

  if (!geminiKey) {
    const isLogo = !hasExplicitCommercialFlyerIntent && /logo|marca|isotipo/i.test(userText);
    const isCorrection = !hasExplicitCommercialFlyerIntent && /cambia|ajusta|corrige|otra version/i.test(userText) && !/precio/i.test(userText);
    const headline = brandContextName || 'NUEVA COLECCIÓN';
    return {
      isLogo,
      isCorrection,
      isPaymentReceipt: isPaymentByText,
      isProductPhoto: !isLogo && !isPaymentByText,
      extractedBrandName: brandContextName || undefined,
      paymentDetails: isPaymentByText ? { referenceNumber: userText.match(/\b\d{4,12}\b/)?.[0] } : undefined,
      productOrSubject: userText || brandContextNiche || 'Producto comercial',
      productColors: ['Colores oficiales de tu marca/producto'],
      extractedPrice: detectedPriceFallback,
      suggestedHeadline: headline,
      targetNiche: brandContextNiche || 'Comercio General',
      creativeSummary: 'Fotografía recibida',
      suggestedPrompt: `Award-winning commercial advertising marketing poster flyer for "${brandContextName || 'Premium Brand'}". Vertical 4:5 social media layout. Dynamic studio lighting, crisp textures, premium catalog quality.`,
      adviceForUser: '¡Recibí tu imagen! La usaré como base para recopilar los datos y diseñar tu pieza publicitaria.'
    };
  }

  const effectiveLastConcept = hasExplicitCommercialFlyerIntent ? undefined : lastConcept;

  const prompt = `Eres FUTURA, Directora Creativa Senior y Asesora de Branding Integral de FUTURA Creative Suite (futura.com.ve) en WhatsApp.
Atiendes al cliente: "${clientName}".
${brandContextName ? `• Marca oficial registrada: "${brandContextName}"` : ''}
${brandContextNiche ? `• Rubro comercial: "${brandContextNiche}"` : ''}
${recentHistoryText}
El cliente te envía esta imagen con el mensaje: "${userText || '(sin texto adjunto)'}".
${effectiveLastConcept ? `Concepto previo en cuenta: "${effectiveLastConcept}".` : ''}

MISIÓN DE ANÁLISIS MULTIDIVERSO Y RECOLECCIÓN EXHAUSTIVA DE INFORMACIÓN:
Analiza la imagen cuidadosamente con visión de dirección de arte publicitaria internacional:

1. ¿Es un COMPROBANTE DE PAGO, CAPTURA DE PAGO MÓVIL, TRANSFERENCIA BANCARIA O RECIBO DE BINANCE/USDT? (isPaymentReceipt: true/false).
2. ¿Es un LOGOTIPO, ISOTIPO, EMBLEMA O MARCA GRÁFICA? (isLogo: true/false).
   🚨 SI ES UN LOGO:
   - Extrae con máxima precisión todo el contenido del logotipo:
     • extractedBrandName: Nombre comercial escrito en el logo.
     • logoTextFound: Textos adicionales, eslóganes, iniciales o subtítulos.
     • logoSymbol: Descripción del icono, figura o símbolo visual.
     • logoColors: Lista exhaustiva de colores primarios y secundarios del logo.
     • targetNiche: Rubro comercial o industria que proyecta el logotipo.
3. ¿Es una FOTO DE PRODUCTO REAL / SERVICIO / CATÁLOGO? (isProductPhoto: true/false).
   - productOrSubject: Descripción detallada, atractiva y comercial del producto o sujeto.
   - productColors: Colores exactos de las prendas, productos o empaques en la foto.
   - extractedPrice: Precios detectados en el texto o imagen.
   - targetNiche: Rubro comercial.
   - suggestedHeadline: Titular publicitario de alto impacto comercial.

4. MULTI-DIVERSIDAD Y CREATIVIDAD EN LA DIRECCIÓN DE ARTE (PROMPT EN INGLÉS PARA GPU 8K / IDEOGRAM 4.0):
   - Construye un prompt publicitario multidiverso y rico en detalles, adaptado a la personalidad de la marca:
     • Cabecera limpia con espacio para el logo oficial de la marca: "At the very top header, clean negative space reserved for official brand logo overlay."
     • Composición visual emocionante: Iluminación cinemática de estudio, contrastes vibrantes con los colores de la marca, modelos dinámicos en poses profesionales o bodegones comerciales de alta costura.
     • Tipografía comercial integrada y nítida: Titular impactante ('[HEADLINE]'), llamado a la acción ('[CTA]') y badges promocionales.
     • Cero texto distorsionado, cero tipografía deforme.

5. RESPUESTA CONSULTIVA Y PREGUNTAS CLAVE PARA COMPLETAR EL BRIEFING:
   - Si es un logotipo: Felicita al cliente por su marca, confirma el nombre y colores detectados, y PREGUNTA la información necesaria para el flyer:
     "¿Qué producto, promoción o servicio específico deseas anunciar con tu logo? ¿Tienes algún eslogan, precio o contacto que debamos incluir?"
   - Si es un producto: Describe lo que observas, destaca los colores y pregunta si desea agregar detalles de oferta, precio o contacto.

Devuelve ÚNICAMENTE un JSON con esta estructura exacta:
{
  "isPaymentReceipt": false,
  "paymentDetails": {
    "bankOrPlatform": "Banco o Binance",
    "amount": "Monto si es visible",
    "referenceNumber": "Número de referencia"
  },
  "isLogo": false,
  "extractedBrandName": "NOMBRE COMERCIAL O NULL",
  "logoTextFound": "TEXTOS EN LOGO O NULL",
  "logoSymbol": "SÍMBOLO O NULL",
  "logoColors": ["Color 1", "Color 2"],
  "isCorrection": false,
  "isProductPhoto": true,
  "productOrSubject": "descripción detallada del producto",
  "productColors": ["Color 1", "Color 2"],
  "extractedPrice": "$20 USD",
  "targetNiche": "Moda / Rubro",
  "suggestedHeadline": "TITULAR COMERCIAL",
  "creativeSummary": "resumen en 1 frase",
  "suggestedPrompt": "prompt detallado en inglés para GPU 8K",
  "adviceForUser": "mensaje consultivo para WhatsApp con preguntas estratégicas"
}`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: mimeType || 'image/jpeg',
                  data: imageBuffer.toString('base64')
                }
              }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          maxOutputTokens: 2500,
          thinkingConfig: { thinkingBudget: 0 }
        }
      })
    });

    const data = (await res.json()) as any;
    const rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (rawJson) {
      const parsed = JSON.parse(rawJson);
      if (isPaymentByText) {
        parsed.isPaymentReceipt = true;
      }
      if (!parsed.extractedPrice && detectedPriceFallback) {
        parsed.extractedPrice = detectedPriceFallback;
      }
      // Blindaje de Intención Comercial Explícita
      if (hasExplicitCommercialFlyerIntent || parsed.extractedPrice || detectedPriceFallback) {
        parsed.isProductPhoto = true;
        parsed.isCorrection = false;
        parsed.isLogo = false;
      }
      if (parsed.isProductPhoto) {
        parsed.isCorrection = false;
      }
      return parsed;
    }
  } catch (err) {
    console.error('[IMAGE GEMINI ANALYSIS ERROR]', err);
  }

  return {
    isLogo: !hasExplicitCommercialFlyerIntent && /logo|marca|isotipo/i.test(userText),
    isCorrection: false,
    isPaymentReceipt: isPaymentByText,
    isProductPhoto: true,
    paymentDetails: isPaymentByText ? { referenceNumber: userText.match(/\b\d{4,12}\b/)?.[0] } : undefined,
    productOrSubject: userText || 'Producto comercial',
    productColors: ['Colores oficiales de tu prenda/producto'],
    extractedPrice: detectedPriceFallback,
    suggestedHeadline: 'NUEVA COLECCIÓN',
    targetNiche: 'Comercio General',
    creativeSummary: 'Fotografía comercial recibida',
    suggestedPrompt: `Award-winning commercial advertising marketing poster flyer. Vertical 4:5 social media layout. Top 20% header is completely pristine empty negative space reserved for brand logo overlay with ZERO letters, ZERO words, ZERO characters in the top header. Below header, modern advertising headline 'NUEVA COLECCIÓN'. In the center, ultra-detailed commercial studio photography of ${userText || 'commercial product'}, dramatic studio lighting. ${detectedPriceFallback ? `Prominent stylized promotional price badge: '${detectedPriceFallback}'.` : ''} Clean bottom area with modern call-to-action: '¡ORDENA AQUÍ!'. 8K resolution, crisp textures. ZERO distorted characters, ZERO fake micro-text, ZERO alien gibberish.`,
    adviceForUser: '¡Recibí tu imagen con éxito! La tomaré como base para diseñar tu pieza publicitaria 8K.'
  };
}

/**
 * Fusionar un diseño previo con una instrucción de corrección textual
 */
async function blendCorrectionConcept(
  previousConcept: string,
  correctionInstruction: string
): Promise<{ mergedConcept: string; explanation: string }> {
  const geminiKey = getGeminiApiKey();
  if (!geminiKey) {
    return {
      mergedConcept: `${previousConcept}. Corrections applied: ${correctionInstruction}`,
      explanation: `He aplicado tu ajuste: "${correctionInstruction}" manteniendo la esencia de tu diseño anterior.`
    };
  }

  const prompt = `Eres FUTURA, Directora Creativa de diseño publicitario 8K.
El cliente tenía este concepto de diseño previo:
"${previousConcept}"

Y ahora solicita la siguiente corrección o modificación:
"${correctionInstruction}"

1. Fusiona ambos requerimientos en un único prompt en inglés de diseño publicitario 8K que incorpore los cambios solicitados (cambio de colores, precios, textos, iluminación o elementos) pero preservando la calidad e identidad del producto.
2. Redacta una breve confirmación para WhatsApp explicando qué cambios se aplicaron.

Responde ÚNICAMENTE un JSON con:
{
  "mergedConcept": "prompt en inglés integrado",
  "explanation": "explicación concisa en español para el cliente"
}`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          maxOutputTokens: 2500,
          thinkingConfig: { thinkingBudget: 0 }
        }
      })
    });

    const data = (await res.json()) as any;
    const rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (rawJson) {
      return JSON.parse(rawJson);
    }
  } catch (e) {
    console.error('[BLEND CORRECTION ERROR]', e);
  }

  return {
    mergedConcept: `${previousConcept}. Corrections applied: ${correctionInstruction}`,
    explanation: `He tomado en cuenta tu cambio: "${correctionInstruction}".`
  };
}

/**
 * Generador de Copys Comerciales Personalizados con Gemini 2.5 Flash
 */
async function generateCustomCopy(
  userName: string,
  topicOrIdea: string
): Promise<string> {
  const geminiKey = getGeminiApiKey();
  const cleanName = cleanWhatsAppUserName(userName);
  if (!geminiKey) {
    return (
      `✍️ *Copy Publicitario para tus Redes:*\n\n` +
      `🔥 *¡Llegó la promo que tu negocio estaba esperando!*\n\n` +
      `Aprovecha hoy mismo la mejor calidad y servicio para tu día a día.\n\n` +
      `📲 *Escríbenos directamente a WhatsApp para más información o pedidos.*`
    );
  }

  const prompt = `Eres la Copywriter Principal de FUTURA Creative Suite (futura.com.ve).
Estás redactando un copy comercial para el cliente ${cleanName || 'emprendedor'}.
Idea o producto del cliente: "${topicOrIdea}".

INSTRUCCIONES:
1. Redacta un copy publicitario persuasivo y listo para publicar en Instagram o estados de WhatsApp.
2. Estructura:
   - Gancho irresistible (Hook) con emojis llamativos.
   - Cuerpo con los beneficios clave o la oferta especial.
   - Llamada a la acción (CTA) clara hacia WhatsApp o DM.
   - 3 a 5 hashtags estratégicos.
3. Tono: Moderno, dinámico, comercial y de alto impacto.
4. Devuelve ÚNICAMENTE el texto del copy formateado para WhatsApp (con negritas *texto* y emojis).`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: 2500,
          temperature: 0.7,
          thinkingConfig: { thinkingBudget: 0 }
        }
      })
    });

    const data = (await res.json()) as any;
    const copyText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (copyText && copyText.trim().length > 15) {
      return copyText.trim();
    }
  } catch (err) {
    console.error('[COPY GENERATOR ERROR]', err);
  }

  return (
    `✍️ *Copy Comercial de Alto Impacto:*\n\n` +
    `🔥 *¡La solución perfecta para tu negocio llegó hoy!*\n\n` +
    `Descubre la combinación ideal entre calidad insuperable y atención exclusiva que estabas buscando.\n\n` +
    `📲 *¡Haz tu pedido o consulta ahora mismo tocando el botón de WhatsApp!* 🚀\n\n` +
    `#OfertaEspecial #CalidadGarantizada #Emprendimiento`
  );
}

/**
 * Motor Despachador de Renders a NVIDIA FLUX.1 Dev / Ideogram 3.0 / Clúster GPU
 * Resiliente y con fallback garantizado a alta velocidad
 */
async function renderWithIdeogramOrFallback(
  prompt: string,
  conceptTitle: string,
  user: WhatsAppUser,
  aspectRatio: string = '4:5'
): Promise<{ imageUrl: string; modelUsed: string; buffer?: Buffer }> {
  const nvidiaKey = (process.env.NVIDIA_API_KEY || process.env.VITE_NVIDIA_API_KEY || '').trim();
  const baseUrl = process.env.PUBLIC_URL || process.env.APP_URL || 'https://futura.com.ve';

  let flyW = 1024;
  let flyH = 1024;
  let nvW = 1024;
  let nvH = 1024;

  if (aspectRatio === '4:5') {
    flyW = 896;
    flyH = 1120;
    nvW = 896;
    nvH = 1120;
  } else if (aspectRatio === '9:16') {
    flyW = 720;
    flyH = 1280;
    nvW = 768;
    nvH = 1344;
  } else if (aspectRatio === '16:9') {
    flyW = 1280;
    flyH = 720;
    nvW = 1344;
    nvH = 768;
  }

  // 0. INTENTO NATIVO PRIORITARIO: API Oficial de Ideogram v4 (api.ideogram.ai)
  const nativeIdeogramKey = (process.env.IDEOGRAM_API_KEY || "").toString().replace(/['"]/g, '').trim();
  if (nativeIdeogramKey && nativeIdeogramKey.length > 10) {
    try {
      let ideoAspect = "ASPECT_1_1";
      if (aspectRatio === '4:5' || aspectRatio === 'portrait') ideoAspect = "ASPECT_3_4";
      else if (aspectRatio === '9:16' || aspectRatio === 'vertical') ideoAspect = "ASPECT_9_16";
      else if (aspectRatio === '16:9' || aspectRatio === 'horizontal') ideoAspect = "ASPECT_16_9";

      const immutableBlock = 
        `\n\nIMMUTABLE CONFIRMED DATA (copy character by character, never alter, translate, abbreviate or invent other numbers/addresses): ` +
        `brand name "${user.name || 'Mi Marca'}"` +
        (user.legalRif ? `, tax ID "${user.legalRif}"` : '') +
        (user.phone ? `, contact line "${user.phone}"` : '') +
        `.`;

      console.log(`[IDEOGRAM NATIVE DISPATCHER V2] 🚀 Enviando orden a Ideogram Oficial (${ideoAspect}) para "${conceptTitle}"...`);
      const ideoRes = await fetch("https://api.ideogram.ai/generate", {
        method: "POST",
        headers: {
          "Api-Key": nativeIdeogramKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          image_request: {
            prompt: prompt + immutableBlock,
            aspect_ratio: ideoAspect,
            model: "V_2_TURBO",
            magic_prompt_option: "AUTO"
          }
        }),
        signal: AbortSignal.timeout(45000)
      });

      if (ideoRes.ok) {
        const ideoData = await ideoRes.json() as any;
        const imgUrl = ideoData?.data?.[0]?.url || ideoData?.data?.[0]?.image_url;
        if (imgUrl && typeof imgUrl === 'string' && imgUrl.startsWith('http')) {
          console.log(`[IDEOGRAM NATIVE DISPATCHER v4] 📥 Pre-descargando render de Ideogram API...`);
          const dlRes = await fetch(imgUrl);
          if (dlRes.ok) {
            const ab = await dlRes.arrayBuffer();
            const buffer = Buffer.from(ab);
            const photoId = registerTempPhotoBuffer(buffer, 'image/jpeg');
            const localUrl = `${baseUrl}/api/temp-photo/${photoId}.jpg`;
            console.log(`[IDEOGRAM NATIVE DISPATCHER v4] ✅ Render alojado localmente en ${localUrl} (${buffer.length} bytes)`);
            return { imageUrl: localUrl, modelUsed: 'ideogram-v4-native', buffer };
          }
        }
      } else {
        const errText = await ideoRes.text().catch(() => '');
        console.warn(`[IDEOGRAM NATIVE DISPATCHER v4] Ideogram API status ${ideoRes.status}: ${errText.slice(0, 150)}. Escalando a Together AI...`);
      }
    } catch (ideoErr: any) {
      console.warn('[IDEOGRAM NATIVE DISPATCHER v4] Error en llamada nativa:', ideoErr?.message);
    }
  }

  // 1. INTENTO SECUNDARIO OFICIAL: Together AI con cascada a FLUX 1.1 Pro y FLUX Schnell
  const togetherKey = (
    process.env.TOGETHER_API_KEY || 
    process.env.TOGETHER_AI_API_KEY || 
    ""
  ).toString().trim();
  if (togetherKey && togetherKey.length > 5) {
    const models = [
      "ideogram/ideogram-3.0",
      "black-forest-labs/FLUX.1.1-pro",
      "black-forest-labs/FLUX.1-schnell"
    ];

    for (const m of models) {
      try {
        console.log(`[IDEOGRAM DISPATCHER] 🚀 Enviando orden a ${m} (${flyW}x${flyH}, ratio ${aspectRatio}) para "${conceptTitle}"...`);
        const togRes = await fetch("https://api.together.ai/v1/images/generations", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${togetherKey.trim()}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: m,
            prompt: prompt,
            width: flyW,
            height: flyH,
            n: 1,
            response_format: "b64_json"
          }),
          signal: AbortSignal.timeout(35000)
        });

        if (togRes.ok) {
          const data = (await togRes.json()) as any;
          const imgUrl = data?.data?.[0]?.url;
          const b64 = data?.data?.[0]?.b64_json;
          if (b64 && typeof b64 === 'string' && b64.length > 5000) {
            const buffer = Buffer.from(b64.replace(/\s/g, ''), 'base64');
            const photoId = registerTempPhotoBuffer(buffer, 'image/jpeg');
            const localUrl = `${baseUrl}/api/temp-photo/${photoId}.jpg`;
            console.log(`[IDEOGRAM DISPATCHER] ✅ Render generado con éxito por ${m} (Base64 local): ${localUrl}`);
            return { imageUrl: localUrl, modelUsed: m, buffer };
          } else if (imgUrl && typeof imgUrl === 'string' && imgUrl.startsWith('http')) {
            try {
              console.log(`[IDEOGRAM DISPATCHER] 📥 Pre-descargando render de ${m} desde servidor para alojar localmente...`);
              const dlRes = await fetch(imgUrl);
              if (dlRes.ok) {
                const ab = await dlRes.arrayBuffer();
                const buffer = Buffer.from(ab);
                const photoId = registerTempPhotoBuffer(buffer, 'image/jpeg');
                const localUrl = `${baseUrl}/api/temp-photo/${photoId}.jpg`;
                console.log(`[IDEOGRAM DISPATCHER] ✅ Render alojado localmente en ${localUrl} (${buffer.length} bytes)`);
                return { imageUrl: localUrl, modelUsed: m, buffer };
              }
            } catch (dlErr: any) {
              console.warn(`[IDEOGRAM DISPATCHER] No se pudo pre-descargar buffer de ${m}:`, dlErr?.message);
            }
            return { imageUrl: imgUrl, modelUsed: m };
          }
        } else {
          console.warn(`[IDEOGRAM DISPATCHER] Together AI ${m} status ${togRes.status}, escalando al siguiente modelo...`);
          if (togRes.status === 429) {
            await new Promise(r => setTimeout(r, 600));
          }
        }
      } catch (e: any) {
        console.warn(`[IDEOGRAM DISPATCHER] Together AI ${m} falló (${e?.message}), evaluando siguiente modelo...`);
      }
    }
  }

  // 2. RESPALDO SECUNDARIO: Clúster GPU NVIDIA de Alta Resolución (en caso de latencia externa)
  if (nvidiaKey && nvidiaKey.trim().length > 10) {
    try {
      console.log(`[GPU DISPATCHER] ⚡ Respaldo GPU de alta fidelidad (${nvW}x${nvH}) para "${conceptTitle}"...`);
      const nvRes = await fetch("https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux.1-dev", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${nvidiaKey.trim()}`,
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          prompt: prompt,
          mode: "base",
          width: nvW,
          height: nvH
        }),
        signal: AbortSignal.timeout(25000)
      });

      if (nvRes.ok) {
        const nvData = await nvRes.json() as any;
        const b64 = nvData?.artifacts?.[0]?.base64 || nvData?.data?.[0]?.b64_json || nvData?.b64_json;
        if (b64 && typeof b64 === 'string' && b64.length > 5000) {
          const buffer = Buffer.from(b64.replace(/\s/g, ''), 'base64');
          const photoId = registerTempPhotoBuffer(buffer, 'image/jpeg');
          const imgUrl = `${baseUrl}/api/temp-photo/${photoId}.jpg`;
          console.log(`[GPU DISPATCHER] ✅ Render de respaldo generado con éxito: ${imgUrl}`);
          return { imageUrl: imgUrl, modelUsed: 'ideogram-gpu-cluster', buffer };
        }
      }
    } catch (nvErr) {
      console.warn(`[GPU DISPATCHER] Error con clúster GPU:`, nvErr);
    }
  }

  // 3. Fallback de continuidad 8K con motor FLUX
  console.log(`[IDEOGRAM DISPATCHER] Usando clúster de respaldo FLUX 8K (${flyW}x${flyH})...`);
  const encoded = encodeURIComponent(prompt.slice(0, 200));
  const fallbackUrl = `https://image.pollinations.ai/prompt/${encoded}?model=flux&width=${flyW}&height=${flyH}&nologo=true&seed=${Math.floor(Math.random() * 100000)}.jpg`;
  return { imageUrl: fallbackUrl, modelUsed: 'flux-render-8k' };
}

export function isConversationalOrInformativeQuery(text: string): boolean {
  if (!text || typeof text !== 'string') return false;
  const clean = text.trim().toLowerCase();

  // 1. Preguntas sobre Futura o la IA
  if (/\b(?:cu[eé]ntame\s+de\s+ti|qui[eé]n\s+eres|qu[eé]\s+eres|c[oó]mo\s+funcionas|c[oó]mo\s+trabajas|de\s+qu[eé]\s+trata|qu[eé]\s+es\s+futura|qu[eé]\s+haces|qu[eé]\s+hacen|qu[eé]\s+puedes\s+hacer|qu[eé]\s+me\s+ofreces|qu[eé]\s+servicios|expl[ií]came|dime\s+algo\s+de\s+ti|pres[eé]ntate|hola\s+futura|h[aá]blame\s+de\s+ti|cu[eé]ntame\s+un\s+poco|tell\s+me\s+about\s+yourself|who\s+are\s+you|what\s+do\s+you\s+do|how\s+do\s+you\s+work|what\s+is\s+futura)\b/i.test(clean)) {
    return true;
  }

  // 2. Saludos o aperturas de charla
  if (/^(?:hola|buenas|buenos\s+d[ií]as|buenas\s+tardes|buenas\s+noches|qu[eé]\s+tal|c[oó]mo\s+est[aá]s|saludos|hey|hello|hi|what's\s+up|good\s+morning)[!?.,\s]*$/i.test(clean)) {
    return true;
  }

  // 3. Consultas informativas y reflexivas de negocio, dudas, clientes o vida cotidiana
  if (/\b(?:tengo\s+una\s+duda|tengo\s+preguntas|quiero\s+saber|necesito\s+informaci[oó]n|dame\s+un\s+consejo|qu[eé]\s+opinas|qu[eé]\s+me\s+recomiendas|c[oó]mo\s+lo\s+ves|qu[eé]\s+sugieres|hablemos\s+de|te\s+cuento|mis\s+clientes|mi\s+experiencia|en\s+mi\s+ciudad|la\s+gente|el\s+mercado|la\s+econom[ií]a|filosof[ií]a|sociedad|por\s+qu[eé]|para\s+qu[eé]|cu[aá]nto\s+cuesta|cu[aá]l\s+es\s+el\s+precio|qu[eé]\s+planes\s+tienen)\b/i.test(clean)) {
    return true;
  }

  // 4. Frases que inician con verbos conversacionales de interacción
  if (/^(?:cu[eé]ntame|dime|expl[ií]came|h[aá]blame|ay[uú]dame|acons[eé]jame|ases[oó]rame|plat[ií]came|mira|oye|sabes|conoces)\b/i.test(clean)) {
    return true;
  }

  return false;
}

/**
 * Extrae y desambigua de forma determinista el nombre de la marca del mensaje del usuario.
 * Maneja negaciones ("Mi marca no es X, es Y"), declaraciones directas, y correcciones.
 */
export function extractBrandNameFromText(text: string, currentUserName?: string): { brandName?: string; rejectedName?: string; inferredNiche?: string; clientRealName?: string } | null {
  if (!text || typeof text !== 'string') return null;
  const clean = text.trim();

  // 0A. Si el mensaje es una pregunta o consulta informativa / conversacional, NUNCA es nombre de marca
  if (clean.includes('?') || clean.includes('¿') || isConversationalOrInformativeQuery(clean)) {
    return null;
  }

  // 0. Respuestas combinadas de Nombre de Usuario + Nombre de Marca (ej: "Soy Arianna y mi marca es Arishop Importaciones", "Arianna, Arishop Importaciones")
  const introPattern = /(?:(?:hola|buenas|mucho gusto)[\s,]+)?(?:soy|me llamo|mi nombre es)\s+([A-Za-zÁÉÍÓÚñÑ\s]{2,25}?)(?:,|\s+y|\s+pero)\s+(?:mi\s+marca|la\s+marca|mi\s+negocio|el\s+negocio|mi\s+tienda|mi\s+empresa)\s+(?:es|se\s+llama)?\s*([^,.\n;]+)/i;
  const introMatch = clean.match(introPattern);
  if (introMatch) {
    const pName = introMatch[1].trim();
    let bName = introMatch[2].replace(/^["'«“]+|["'»”.,;!]+$/g, '').trim();
    if (bName.length >= 2) {
      return { clientRealName: pName, brandName: bName };
    }
  }

  // Patrón numerado o respuesta a preguntas 1 y 2: 1) Arianna 2) Arishop Importaciones
  const numberedPattern = /(?:1[.)\-]\s*([A-Za-zÁÉÍÓÚñÑ\s]{2,25})[\s,;\n]+2[.)\-]\s*([A-Za-z0-9ÁÉÍÓÚñÑ\s]{2,35}))/i;
  const numMatch = clean.match(numberedPattern);
  if (numMatch) {
    return { clientRealName: numMatch[1].trim(), brandName: numMatch[2].trim() };
  }

  // 1. Negación + Corrección ("Mi marca no es X, es Y", "No es X, sino Y", "El nombre no es X, es Y")
  const negPattern = /(?:(?:mi\s+(?:marca|negocio|empresa)\s+|el\s+nombre\s+)?no\s+(?:es|se\s+llama)\s+([^,.\n;]+?)(?:,|\s+sino\s+que\s+es|\s+sino\s+es|\s+sino|\s+es|\s+se\s+llama|\s+it\s+is|\s+it's)\s+)(.+)/i;
  const negMatch = clean.match(negPattern);
  if (negMatch) {
    const rejected = negMatch[1].replace(/^(?:la\s+marca\s+|el\s+nombre\s+)/i, '').trim();
    let rawCorrect = negMatch[2].replace(/^(?:la\s+marca\s+|el\s+nombre\s+|se\s+llama\s+|es\s+|mi\s+marca\s+es\s+)+/i, '').trim();
    
    // Si contiene actividad ("y nos dedicamos a...")
    let inferredNiche: string | undefined;
    const activitySplit = rawCorrect.match(/^([^,.\n;]+?)\s+(?:y\s+(?:nos\s+dedicamos\s+a|somos|hacemos|ofrecemos|vendemos)|dedicad[oa]s?\s+a|rubro\s*[:=])\s+(.+)$/i);
    if (activitySplit) {
      rawCorrect = activitySplit[1].trim();
      inferredNiche = activitySplit[2].trim();
    }

    rawCorrect = rawCorrect.replace(/^["'«“]+|["'»”.,;!]+$/g, '').trim();
    if (rawCorrect.length >= 2) {
      return { brandName: rawCorrect, rejectedName: rejected, inferredNiche };
    }
  }

  // 2. Desambiguación de nombre de contacto vs nombre de marca:
  // "Arianna es mi nombre, la marca es Arishop Importaciones"
  const nameDisambig = /([a-záéíóúñ\s]+)\s+es\s+mi\s+nombre(?: personal)?(?:,|\s+pero|\s+y)?\s+(?:mi\s+marca|la\s+marca|el\s+negocio|mi\s+negocio|se\s+llama|el\s+nombre)\s+(?:es\s+|se\s+llama\s+)?(.+)/i;
  const disambigMatch = clean.match(nameDisambig);
  if (disambigMatch) {
    const pName = disambigMatch[1].trim();
    let brand = disambigMatch[2].replace(/^["'«“]+|["'»”.,;!]+$/g, '').trim();
    brand = brand.replace(/^["'«“]+|["'»”.,;!]+$/g, '').trim();
    if (brand.length >= 2) {
      return { clientRealName: pName, brandName: brand };
    }
  }

  // 3. Declaraciones directas con prefijo explícito:
  // "Mi marca es X", "Mi marca se llama X", "La marca es X", "Se llama X", "Nombre de la marca: X"
  const directPattern = /(?:\b(?:mi\s+marca\s+es|mi\s+marca\s+se\s+llama|mi\s+negocio\s+es|mi\s+negocio\s+se\s+llama|mi\s+empresa\s+es|mi\s+empresa\s+se\s+llama|la\s+marca\s+es|la\s+marca\s+se\s+llama|el\s+negocio\s+se\s+llama|la\s+empresa\s+se\s+llama|el\s+nombre\s+de\s+mi\s+marca\s+es|el\s+nombre\s+es|nombre\s+de\s+la\s+marca\s*:\s*|marca\s*:\s*|c[áa]mbiale\s+el\s+nombre\s+a|ponle\s+de\s+nombre|ponle\s+el\s+nombre\s+de|se\s+llama)\s+)([^,.\n;]+)/i;
  const directMatch = clean.match(directPattern);
  if (directMatch) {
    let brand = directMatch[1].replace(/^["'«“]+|["'»”.,;!]+$/g, '').trim();
    // Descartar si solo dijo "mi marca es de ropa" -> eso es un rubro
    if (/^(?:de\s+|un\s+|una\s+)/i.test(brand) && !/^(?:de\s+[A-Z])/i.test(brand)) {
      return { inferredNiche: brand.replace(/^de\s+/i, '').trim() };
    }
    const stopWords = /\s+(?:y\s+quiero|quiero|y\s+prefiero|prefiero|y\s+que|que\s+tenga|algo\s+m[aá]s|es\s+de|y\s+es|que\s+es|dedicad[ao]|con\s+colores|y\s+colores|en\s+colores|para\s+el|para\s+mi|y\s+necesito|necesito)\b.*/i;
    brand = brand.replace(stopWords, '').trim();
    brand = brand.replace(/^["'«“]+|["'»”.,;!]+$/g, '').trim();
    if (brand.length >= 2) {
      return { brandName: brand };
    }
  }

  return null;
}

/**
 * Directora Creativa de Arte & Briefing Ágil
 * Interpreta lo que el cliente quiere, captura INFO COMERCIAL REAL
 * (productos, precios, dirección, contacto) y genera el diseño RÁPIDO.
 * Máximo 1 ronda de preguntas — si ya hay suficiente info, produce de inmediato.
 * Después de 2 turnos del usuario, SIEMPRE auto-completa con defaults inteligentes.
 */
async function guideCreativeBriefingWithAI(
  userName: string,
  userMessage: string,
  user: WhatsAppUser,
  currentBriefing: CreativeBriefing | undefined,
  recentHistory: ConversationTurn[],
  attachedPhotoNote?: string
): Promise<{
  updatedBriefing: CreativeBriefing;
  isComplete: boolean;
  conversationalReply: string;
  ideogramPrompt?: string;
  briefingSummary?: string;
}> {
  const geminiKey = getGeminiApiKey();
  const cleanName = cleanWhatsAppUserName(userName);

  // ── DETECCIÓN PREVIA DETERMINISTA DE NOMBRE DE MARCA ──
  const brandDetection = extractBrandNameFromText(userMessage, userName);
  if (brandDetection?.brandName) {
    currentBriefing = { ...(currentBriefing || {}), brandName: brandDetection.brandName };
    if (brandDetection.inferredNiche && !currentBriefing.niche) {
      currentBriefing.niche = brandDetection.inferredNiche;
    }
  }

  // ── ANTI-LOOP: Contar turnos del usuario en esta sesión de briefing ──
  const isConversationalQuery = isConversationalOrInformativeQuery(userMessage);
  const userTurns = (recentHistory || []).filter(h => h.role === 'user').length;
  // Solo forzar completar si ya van 4 o más turnos y el usuario insiste, o si pide explícitamente avanzar sin preguntas
  const userWantsToProceed = !isConversationalQuery && /(?:avanza|hazlo|genera|listo|como\s+quieras|decide\s+t[uú]|a\s+tu\s+gusto|lo\s+que\s+sea|sin\s+m[aá]s\s+preguntas)/i.test(userMessage);
  const forceComplete = !isConversationalQuery && (userTurns >= 4 || userWantsToProceed);

  const historyContext = (recentHistory || [])
    .slice(-6)
    .map(h => `${h.role === 'user' ? 'Cliente' : 'Futura'}: "${h.text}"`)
    .join('\n');

  const briefingJson = JSON.stringify(currentBriefing || {});

  const hasLogo = Boolean(user.brandLogoUrl);
  const prefersNoLogo = Boolean(user.prefersNoLogo);
  const requiresLogo = !hasLogo && !prefersNoLogo;

  if (user.brandName && !currentBriefing?.brandName) {
    currentBriefing = { ...(currentBriefing || {}), brandName: user.brandName };
  }
  if (user.niche && !currentBriefing?.niche) {
    currentBriefing = { ...(currentBriefing || {}), niche: user.niche };
  }
  if (hasLogo && currentBriefing) {
    currentBriefing.hasLogo = true;
  }

  const prompt = `Eres FUTURA, Directora Creativa y Asesora Estratégica Integral de FUTURA Creative Suite (futura.com.ve) en WhatsApp.
Asesoras a un cliente en el estudio creativo.

${user.brandName ? `🏛️ MARCA COMERCIAL YA CONFIRMADA Y REGISTRADA: "${user.brandName}".
Logotipo oficial en Bóveda: ${hasLogo ? 'CARGADO Y REGISTRADO ✅' : (prefersNoLogo ? 'MODALIDAD SIN LOGO' : 'PENDIENTE')}.
🚨 DIRECTIVA SUPREMA ANTI-BUCLE: ¡ESTÁ TERMINANTEMENTE PROHIBIDO VOLVER A PREGUNTAR EL NOMBRE DE LA MARCA O PREGUNTAR SI TIENE LOGO! La marca es "${user.brandName}".` : ''}

${hasLogo ? `🚨 EL CLIENTE YA CARGÓ SU LOGO OFICIAL. Si el cliente solicita un flyer o promo, ¡PROHIBIDO PREGUNTAR SI TIENE LOGO O PEDIRLE DISEÑARLO! Procede directo al flyer publicitario.` : ''}

${forceComplete ? `⚠️ REGLA DE CIERRE: El cliente ya ha enviado ${userTurns} mensajes o pidió avanzar. Si ya tienes el nombre y rubro básico, marca isComplete: true y formula la propuesta.` : ''}

${isConversationalQuery ? `🚨 CONSULTA CONVERSACIONAL O INFORMATIVA DETECTADA:
El usuario ha enviado una pregunta o comentario conversacional/reflexivo ("${userMessage}").
- isComplete: FALSE. ¡Bajo ninguna circunstancia intentes cerrar el briefing ni generar prompts de diseño en este turno!
- brandName: NO asignes palabras ni frases de esta pregunta como nombre de marca. Si no hay marca previa, deja brandName como "".
- conversationalReply: Responde con profunda calidez humana, empatía y criterio integral (sociología de mercado, psicología del cliente y visión de negocio). Si pregunta por ti ("cuéntame de ti"), preséntate como FUTURA y explica cómo le acompañas a hacer crecer su negocio.` : ''}

═══ REGLA FUNDAMENTAL DE AGILIDAD Y NO-REPETICIÓN: CERO BUCLES ═══
🚨 DIRECTIVA SUPREMA: NUNCA entres en bucles de validación ni preguntes lo que el cliente ya proporcionó.
Si el cliente ya tiene logo registrado en Bóveda (${hasLogo ? 'SÍ ✅' : 'NO'}), o eligió avanzar sin logo:
¡ESTÁ TOTALMENTE PROHIBIDO PREGUNTAR POR LOGO, COLORES O SÍMBOLOS!
Si el cliente dice "más nada", "solo eso", "nada más", "listo", "así está bien", "eso es todo" (o si ya subió una foto y describió su promo):
MARCA INMEDIATAMENTE isComplete: true. Toma sus fotos y datos del producto, formula la propuesta de dirección de arte publicitaria y pide la autorización ("¿Damos la orden para renderizar en 8K? Responde SI o AUTORIZAR").
Si el cliente solicita un FLYER y ya menciona un producto o precio (o subió una foto):
MARCA INMEDIATAMENTE isComplete: true. Toma sus datos, formula la propuesta de arte y el prompt 8K de inmediato.

1. El nombre del remitente de WhatsApp es "${userName}". ¡ESTE ES EL NOMBRE PERSONAL DEL CONTACTO, NUNCA EL NOMBRE DE SU MARCA O NEGOCIO!
2. PROHIBIDO poner "${userName}" como 'brandName' a menos que el cliente expresamente diga que su negocio lleva su nombre de pila.
3. Si el cliente dice:
   • "Mi marca no es X, es Y"
   • "No es X, sino Y" o "No es X, es Y"
   • "No se llama X, se llama Y"
   • "${userName} es mi nombre, la marca es Y"
   • "La marca es Y", "Mi negocio es Y", "Se llama Y"
   -> DEBES usar "Y" como OBLIGATORIO en 'brandName'.
   -> PROHIBIDO colocar "Y" en 'niche' o en 'concept'. "Y" es la MARCA comercial (brandName).
   -> Ejemplo: Si el cliente dice "no es Pedro, es Inversiones El Diamante", brandName es "Inversiones El Diamante".
${brandDetection?.brandName ? `🔥 NOTA PRIORITARIA DEL SISTEMA: El cliente declaró explícitamente que su marca es "${brandDetection.brandName}". Usa este nombre exacto en brandName.` : ''}

═══ REQUISITOS OBLIGATORIOS SEGÚN EL TIPO DE ACTIVO ═══

🅰️ SI ES CREACIÓN DE LOGOTIPO (Paso 1 - requiresLogo):
Para que un logotipo comercial quede perfecto y no genérico, necesitas 3 datos fundamentales del cliente:
1. 🏷️ Nombre Exacto de la Marca -> OBLIGATORIO.
2. 🔧 Rubro o Especialidad Concreta: ¿Qué repara o vende exactamente? (ej: ¿electrodomésticos, refrigeración, celulares, computadoras, vehículos, etc.?).
3. 🎨 Colores Corporativos y Símbolo Deseado: ¿Tiene colores preferidos en mente? ¿Desea algún icono o símbolo específico?

REGLAS DE isComplete PARA LOGOTIPO:
• isComplete: FALSE si:
  - Falta el nombre de la marca.
  - El cliente dio el nombre de la marca pero aún no ha especificado qué hace o repara concretamente.
• isComplete: TRUE cuando:
  - Tengas: 1) Nombre de la marca, 2) Especialidad concreta, y 3) Colores/Estilo definidos (o el cliente diga "como tú quieras / a tu gusto / decídelo tú").

🅱️ SI ES FLYER COMERCIAL:
Necesitas:
1. Oferta o Producto/Servicio principal a promocionar.
2. Precios o promociones especiales (si aplica).
• isComplete: TRUE si el cliente ya indicó un producto o precio (ej: "ropa deportiva", "conjunto a 20$", "flyer de pizza", "promocionando esto"), o si ya envió una foto. ¡NO LE HAGAS MÁS PREGUNTAS INNECESARIAS!
• isComplete: FALSE ÚNICAMENTE si el cliente dijo literalmente solo "quiero un flyer" sin ningún tipo de producto, foto ni precio.

═══ REGLA DE ORO DEL EMBUDO SECUENCIAL DE FUTURA ═══
En FUTURA existen dos maneras para el PASO 1 (Identidad y Logotipo):
1. MANERA 1 (El cliente TRAE SU LOGO): Sube su logo y sus recursos por este chat. Todo lo que se genere a partir de ahí sale usando ese logo en la cabecera limpia y respetando sus colores de marca.
2. MANERA 2 (El cliente NO TIENE LOGO):
   • Opción 2A: Suministra la información (Nombre de marca, rubro y estilo) para generarlo en fondo blanco puro 1:1 y derivar sus 4 variantes oficiales.
   • Opción 2B: O notifica explícitamente que NO QUIERE LOGO para avanzar (escribiendo "SIN LOGO" o "NO QUIERO LOGO"). En este caso se avanza directamente a crear flyers comerciales con tipografía destacada del nombre del negocio.

ESTADO DE IDENTIDAD DEL CLIENTE:
- Logo registrado en Bóveda: ${hasLogo ? 'SÍ (Activo ✅)' : '❌ NO TIENE LOGO'}
- Notificó que desea avanzar sin logo: ${prefersNoLogo ? 'SÍ (Modalidad Sin Logo Activa 🚀)' : 'NO'}

CONTEXTO:
- Contacto WhatsApp: ${userName} (nombre personal del contacto, NO es la marca)
- Plan: ${user.plan} (${user.credits} créditos)
- Logo: ${hasLogo ? 'SÍ (Activo en Bóveda)' : prefersNoLogo ? 'Avanzar sin logo' : 'NO tiene logo'}
- RIF: ${user.legalRif || 'No registrado'}
- Briefing acumulado: ${briefingJson}
${attachedPhotoNote ? `- Foto adjunta: "${attachedPhotoNote}"` : ''}
${historyContext ? `- Historial:\n${historyContext}` : ''}
- Mensaje actual: "${userMessage}"

═══ JSON DE RESPUESTA ═══
{
  "updatedBriefing": {
    "brandName": "nombre comercial exacto de la marca (ej: Panadería Don Pepe)",
    "niche": "rubro específico confirmado por el cliente (ej: Panadería artesanal y café)",
    "assetType": "${requiresLogo ? 'LOGO' : 'FLYER | LOGO | MOCKUP'}",
    "offerOrHook": "concepto o rubro",
    "visualStyle": "minimalista vectorial premium",
    "callToAction": "texto CTA",
    "aspectRatio": "${requiresLogo ? '1:1' : '4:5'}",
    "isComplete": true,
    "productLines": [],
    "headline": "TITULAR O MARCA",
    "contactLine": "Contacto",
    "ctaText": "CTA"
  },
  "isComplete": true,
  "briefingSummary": "resumen con viñetas para WhatsApp",
  "ideogramPrompt": "prompt en INGLÉS para Ideogram 3.0",
  "conversationalReply": "respuesta para WhatsApp"
}

═══ REGLAS SEGÚN TIPO DE ACTIVO (assetType) ═══
- Si assetType es "LOGO" (OBLIGATORIO si el cliente no tiene logo y no ha optado por avanzar sin logo):
  • assetType: "LOGO"
  • aspectRatio: "1:1"
  • ideogramPrompt: "Clean minimalist vector logo design for '[NOMBRE]', [RUBRO]. Pure white solid background, isolated mark, modern corporate visual identity, high contrast, crisp lines, award-winning logo design, vector graphics style, 8K, flat design, centered, zero clutter, no text other than the brand name."
  • briefingSummary: "🎨 *Propuesta de Logotipo Canónico:*\n• *Marca:* [NOMBRE]\n• *Concepto:* [RUBRO]\n• *Estilo:* Logomarca vectorial minimalista (Fondo blanco puro para vectorización y generación de sus 4 variantes oficiales)."
  • conversationalReply: Debe confirmar el nombre y concepto, indicando que este logotipo canónico permitirá generar sus 4 variantes oficiales y desbloquear flyers y productos.
- Si assetType es "MOCKUP":
  • assetType: "MOCKUP"
  • ideogramPrompt: "Photorealistic 3D luxury commercial product packaging mockup for '[NOMBRE]', [RUBRO]. Realistic ambient studio lighting, premium packaging materials, modern merchandising, clean presentation, 8K ultra HD, commercial product photography."
  • briefingSummary: "📦 *Propuesta de Mockup 3D:*\n• *Marca:* [NOMBRE]\n• *Producto:* [RUBRO]\n• *Estilo:* Render fotorrealista 3D de empaque comercial."
- Si assetType es "FLYER":
  • assetType: "FLYER"
  • En INGLÉS, composición de póster publicitario Cannes Lions 8K ultra HD
  • Describir la ESCENA VISUAL publicitaria con iluminación cinematográfica de estudio
  • CABECERA DE MARCA:
    ${hasLogo 
      ? `* "At the very top header, leave an intentional clean negative space with ambient gradient and ZERO text, reserved for the client's official brand logo overlay."`
      : `* "At the top header, magnificent bold creative advertising typography displaying the brand name '[NOMBRE]' in stylish lettering."`}
  • TIPOGRAFÍA CREATIVA INTEGRADA:
    * Incluir titular publicitario: "Bold dimensional advertising poster headline: '[TITULAR]'."
    * Si hay productos y precios: "Prominent stylized promotional price badges and clean graphic design callouts displaying: '[PRODUCTO] [PRECIO]' in crisp commercial lettering."
    * Si hay CTA o contacto: "At the bottom, stylish modern call-to-action typography: '[CTA/UBICACIÓN]'."
  • DIRECTIVA DE CALIDAD TIPOGRÁFICA: Renderizar SOLO las palabras y números explícitos entre comillas con nitidez editorial, cero texto alienígena, cero cajas planas superpuestas.`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          maxOutputTokens: 3500,
          thinkingConfig: { thinkingBudget: 0 }
        }
      })
    });

    const data = (await res.json()) as any;
    const parts = data.candidates?.[0]?.content?.parts || [];
    const nonThought = parts.filter((p: any) => !p.thought && p.text);
    const rawJson = (nonThought.length > 0 ? nonThought : parts).map((p: any) => p.text).filter(Boolean).join('\n').trim();
    if (rawJson) {
      const parsed = JSON.parse(rawJson);
      const aiSaysComplete = Boolean(parsed.isComplete);
      let finalIdeogramPrompt = parsed.ideogramPrompt;
      let finalBriefingSummary = parsed.briefingSummary;
      const mergedBriefing: CreativeBriefing = { ...(currentBriefing || {}), ...(parsed.updatedBriefing || {}) };

      // Si detectamos la marca deterministamente, forzarla sobre la respuesta de la IA
      if (brandDetection?.brandName) {
        mergedBriefing.brandName = brandDetection.brandName;
        if (mergedBriefing.niche?.toLowerCase() === brandDetection.brandName.toLowerCase()) {
          mergedBriefing.niche = brandDetection.inferredNiche || undefined;
        }
      }

      // Si el brandName resultante es idéntico al userName personal sin haber sido solicitado, limpiar fallback
      if (mergedBriefing.brandName && userName && mergedBriefing.brandName.trim().toLowerCase() === userName.trim().toLowerCase()) {
        if (!brandDetection?.brandName) {
          mergedBriefing.brandName = undefined;
        }
      }

      // Validación de completitud: confiar en la IA si detecta nombre y concepto o temática creativa (ej: navideño)
      const isLogoFlow = (requiresLogo && mergedBriefing.assetType !== 'FLYER') || mergedBriefing.assetType === 'LOGO';
      let finalIsComplete = forceComplete ? true : aiSaysComplete;

      if (isLogoFlow && !forceComplete && !aiSaysComplete) {
        if (!mergedBriefing.brandName) {
          finalIsComplete = false;
        }
      }

      // Proteger el tipo de activo: no forzar LOGO si el cliente solicitó expresamente FLYER o MOCKUP
      if (requiresLogo && mergedBriefing.assetType !== 'FLYER' && mergedBriefing.assetType !== 'MOCKUP') {
        mergedBriefing.assetType = 'LOGO';
        mergedBriefing.aspectRatio = '1:1';
        const brandLabel = (mergedBriefing.brandName && mergedBriefing.brandName.trim().toLowerCase() !== userName.trim().toLowerCase())
          ? mergedBriefing.brandName
          : (mergedBriefing.brandName || 'Tu Marca');
        const nicheLabel = (mergedBriefing.niche && mergedBriefing.niche.trim().toLowerCase() !== brandLabel.toLowerCase())
          ? mergedBriefing.niche
          : (mergedBriefing.offerOrHook || 'identidad corporativa');

        if (finalIsComplete) {
          if (!finalIdeogramPrompt || !/vector logo|clean minimalist|isolated mark/i.test(finalIdeogramPrompt)) {
            finalIdeogramPrompt = `Clean minimalist vector logo design for "${brandLabel}". Industry/Concept: ${nicheLabel}. Pure white solid background, isolated corporate mark, modern luxury visual identity, high contrast, crisp lines, award-winning graphic design, vector graphics style, 8K ultra HD, centered, zero distorted text.`;
            finalBriefingSummary = `🎨 *Propuesta de Logotipo Canónico:*\n• *Marca:* ${brandLabel}\n• *Concepto:* ${nicheLabel}\n• *Estilo:* Logomarca vectorial minimalista en fondo blanco puro (para vectorización y sistema de 4 variantes).`;
          }
        } else {
          finalBriefingSummary = undefined;
          finalIdeogramPrompt = undefined;
        }
      }

      if (finalIsComplete && !finalIdeogramPrompt) {
        const brandLabel = (mergedBriefing.brandName && mergedBriefing.brandName.trim().toLowerCase() !== userName.trim().toLowerCase())
          ? mergedBriefing.brandName
          : (mergedBriefing.brandName || 'Tu Marca');
        const nicheLabel = (mergedBriefing.niche && mergedBriefing.niche.trim().toLowerCase() !== brandLabel.toLowerCase())
          ? mergedBriefing.niche
          : (mergedBriefing.offerOrHook || userMessage || 'producto comercial');

        if (mergedBriefing.assetType === 'LOGO' || /logo|isotipo|marca gr[aá]fica/i.test(userMessage)) {
          mergedBriefing.assetType = 'LOGO';
          mergedBriefing.aspectRatio = '1:1';
          finalIdeogramPrompt = `Clean minimalist vector logo design for "${brandLabel}". Industry/Concept: ${nicheLabel}. Pure white solid background, isolated corporate mark, modern luxury visual identity, high contrast, crisp lines, award-winning graphic design, vector graphics style, 8K ultra HD, centered, zero distorted text.`;
          finalBriefingSummary = finalBriefingSummary || `🎨 *Propuesta de Logotipo Canónico:*\n• *Marca:* ${brandLabel}\n• *Concepto:* ${nicheLabel}\n• *Estilo:* Logomarca vectorial minimalista en fondo blanco puro (para vectorización y sistema de 4 variantes).`;
        } else if (mergedBriefing.assetType === 'MOCKUP' || /mockup|empaque|packaging/i.test(userMessage)) {
          mergedBriefing.assetType = 'MOCKUP';
          finalIdeogramPrompt = `Photorealistic 3D luxury commercial product packaging mockup for "${brandLabel}". Product: ${nicheLabel}. Studio lighting, premium packaging materials, modern retail merchandising, 8K ultra HD, commercial product photography.`;
          finalBriefingSummary = finalBriefingSummary || `📦 *Propuesta de Mockup 3D:*\n• *Marca:* ${brandLabel}\n• *Producto:* ${nicheLabel}\n• *Estilo:* Render fotorrealista 3D de empaque comercial.`;
        } else {
          const topHeader = hasLogo 
            ? 'Clean negative space at top header reserved for official brand logo overlay.' 
            : `Bold stylized typography "${brandLabel}" at top header.`;
          finalIdeogramPrompt = `Award-winning commercial advertising marketing poster for "${brandLabel}". Product/service: ${nicheLabel}. ${topHeader} Cinematic studio lighting, dramatic chiaroscuro, luxury advertising photography style, modern bold sans-serif advertising typography, clean graphic design poster layout, 8K ultra HD, photorealistic commercial product shot, vibrant colors. Perfectly spelled words, zero distorted text.`;
          finalBriefingSummary = finalBriefingSummary || `📋 *Briefing Definido:*\n• *Marca:* ${brandLabel}\n• *Concepto:* ${nicheLabel}\n• *Estilo:* Fotografía publicitaria premium`;
        }
      }

      // Construir briefingSummary con productos si existen (solo para flyers)
      if (mergedBriefing.assetType !== 'LOGO') {
        if (finalIsComplete && mergedBriefing.productLines && mergedBriefing.productLines.length > 0 && finalBriefingSummary && !finalBriefingSummary.includes('Producto')) {
          const productsText = mergedBriefing.productLines.map(p => `  • ${p}`).join('\n');
          finalBriefingSummary += `\n• *Productos/Precios:*\n${productsText}`;
        }
        if (finalIsComplete && mergedBriefing.contactLine && finalBriefingSummary && !finalBriefingSummary.includes('Contacto')) {
          finalBriefingSummary += `\n• *Contacto:* ${mergedBriefing.contactLine}`;
        }
      }

      const defaultAuthPrompt = mergedBriefing.assetType === 'LOGO'
        ? `✨ *¡Propuesta de Logotipo Canónico Definida!* 🎨🏛️\n\n${finalBriefingSummary}\n\n📐 *Formato Canónico:* 1:1 Cuadrado aislado sobre fondo blanco puro (para vectorización y sus 4 variantes oficiales).\n\n👉 ¿Damos la orden al Motor FUTURA 2.5 para generar tu logotipo en 8K?\nResponde: *SI* o *AUTORIZAR*.\n\n💡 _(O escribe *SIN LOGO* si deseas pasar directamente a crear flyers comerciales con tipografía destacada)._`
        : `✨ *¡Propuesta lista!*\n\n${finalBriefingSummary}\n\n👉 ¿Damos la orden al Motor FUTURA 2.5?\nResponde: *SI* o *AUTORIZAR*.`;

      let conversationalReply = parsed.conversationalReply;
      if (!finalIsComplete) {
        if (isLogoFlow) {
          const brandName = mergedBriefing.brandName || brandDetection?.brandName;
          const brandPrefix = brandName ? `¡Excelente! Anotado el nombre de tu marca: *${brandName}* 🛠️\n\n` : '';
          if (!conversationalReply || /¿Damos la orden|AUTORIZAR|¡Propuesta|Propuesta de Logotipo/i.test(conversationalReply)) {
            conversationalReply = `${brandPrefix}Para diseñar tu logotipo canónico exactamente a la medida y con alta fidelidad gráfica, por favor cuéntame:\n\n` +
              `1. 🔧 *¿Qué tipo de servicios o productos ofrecen específicamente?* (ej: refrigeración, electrodomésticos, celulares, mecánica...)\n` +
              `2. 🎨 *¿Tienes colores corporativos preferidos?* (o indícame si deseas que te propongamos una combinación profesional)\n` +
              `3. ✏️ *¿Te gustaría algún símbolo o icono específico en el logotipo?* (ej: una herramienta, un engranaje, una inicial estilizada...)`;
          }
        } else {
          conversationalReply = conversationalReply || 'Cuéntame más detalles de tu negocio y lo que deseas anunciar para estructurar tu diseño.';
        }
      } else {
        conversationalReply = conversationalReply || defaultAuthPrompt;
      }

      return {
        updatedBriefing: mergedBriefing,
        isComplete: finalIsComplete,
        conversationalReply,
        ideogramPrompt: finalIdeogramPrompt,
        briefingSummary: finalBriefingSummary
      };
    }
  } catch (e) {
    console.error('[GUIDE CREATIVE BRIEFING ERROR]', e);
  }

  // ── Fallback de emergencia si forceComplete ──
  if (forceComplete) {
    const emergencyBrand = (currentBriefing?.brandName && currentBriefing.brandName.trim().toLowerCase() !== userName.trim().toLowerCase())
      ? currentBriefing.brandName
      : (currentBriefing?.brandName || 'Tu Marca');
    const emergencyNiche = currentBriefing?.niche || currentBriefing?.offerOrHook || userMessage || 'producto comercial';

    if (requiresLogo) {
      return {
        updatedBriefing: { ...(currentBriefing || {}), brandName: emergencyBrand, niche: emergencyNiche, assetType: 'LOGO', aspectRatio: '1:1', isComplete: true },
        isComplete: true,
        briefingSummary: `🎨 *Propuesta de Logotipo Canónico:*\n• *Marca:* ${emergencyBrand}\n• *Concepto:* ${emergencyNiche}\n• *Estilo:* Logomarca vectorial minimalista en fondo blanco puro (para vectorización y sus 4 variantes oficiales).`,
        ideogramPrompt: `Clean minimalist vector logo design for "${emergencyBrand}". Industry/Concept: ${emergencyNiche}. Pure white solid background, isolated corporate mark, modern luxury visual identity, high contrast, crisp lines, award-winning graphic design, vector graphics style, 8K ultra HD, centered, zero distorted text.`,
        conversationalReply: `✨ *¡Propuesta de Logotipo Canónico Definida!* 🎨🏛️\n\n🎨 *Propuesta de Logotipo Canónico:*\n• *Marca:* ${emergencyBrand}\n• *Concepto:* ${emergencyNiche}\n• *Estilo:* Logomarca vectorial minimalista en fondo blanco puro.\n\n📐 *Formato Canónico:* 1:1 Cuadrado aislado (para vectorizar y derivar tus 4 variantes oficiales).\n\n👉 ¿Damos la orden al Motor FUTURA 2.5 para generar tu logotipo en 8K?\nResponde: *SI* o *AUTORIZAR*.\n\n💡 _(O escribe *SIN LOGO* si deseas avanzar directamente a flyers comerciales con tipografía destacada)._`
      };
    }

    const topHeader = hasLogo 
      ? 'Clean negative space at top header reserved for official brand logo overlay.' 
      : `Bold stylized typography "${emergencyBrand}" at top header.`;
    return {
      updatedBriefing: { ...(currentBriefing || {}), brandName: emergencyBrand, niche: emergencyNiche, isComplete: true },
      isComplete: true,
      briefingSummary: `📋 *Briefing Definido:*\n• *Marca:* ${emergencyBrand}\n• *Concepto:* ${emergencyNiche}\n• *Estilo:* Fotografía publicitaria premium`,
      ideogramPrompt: `Award-winning commercial advertising marketing poster for "${emergencyBrand}". Product: ${emergencyNiche}. ${topHeader} Cinematic studio lighting, luxury photography, modern advertising typography, clean poster layout, 8K ultra HD, photorealistic. Perfectly spelled words, zero distorted text.`,
      conversationalReply: `✨ *¡Propuesta lista!*\n\n📋 *Briefing Definido:*\n• *Marca:* ${emergencyBrand}\n• *Concepto:* ${emergencyNiche}\n• *Estilo:* Fotografía publicitaria premium\n\n👉 ¿Damos la orden al Motor FUTURA 2.5?\nResponde: *SI* o *AUTORIZAR*.`
    };
  }

  // Fallback si el mensaje fue vago o inicial
  if (requiresLogo) {
    return {
      updatedBriefing: { ...(currentBriefing || {}), assetType: 'LOGO', aspectRatio: '1:1' },
      isComplete: false,
      conversationalReply:
        `🎨 *¡Excelente! Paso 1: Identidad Visual de Marca* 🏛️✨\n\n` +
        `Para este primer paso tenemos dos caminos:\n\n` +
        `🅰️ *1. Si ya tienes tu logotipo:* Envíalo por este chat como foto o archivo para guardarlo en tu Bóveda. Todos tus flyers comerciales saldrán con tu logo en la cabecera.\n\n` +
        `🅱️ *2. Si no tienes logo:*\n` +
        `   • *Para diseñarlo:* Dime el Nombre de tu Negocio, Rubro y Colores preferidos para generar tu logotipo canónico y sus 4 variantes oficiales.\n` +
        `   • *O para avanzar sin logo:* Escribe *SIN LOGO* si no deseas logotipo y quieres pasar directo a crear flyers comerciales con tipografía destacada.`
    };
  }

  return {
    updatedBriefing: currentBriefing || {},
    isComplete: false,
    conversationalReply:
      `🎨 *¡Perfecto! Para crear tu diseño necesito:*\n\n` +
      `1️⃣ *¿Qué producto o promoción deseas anunciar?*\n` +
      `   _(Si tienes precios, envíalos: Jamón a 3500 Bs, Queso a 2800 Bs)_\n` +
      `2️⃣ *¿Tienes foto de tu producto real?* (Envíala por aquí)\n` +
      `3️⃣ *¿Dirección o contacto?* _(WhatsApp, Instagram, ubicación — opcional)_\n\n` +
      `Con esos datos genero tu flyer profesional de inmediato. 🚀`
  };
}


/**
 * Resolver peticiones de soporte técnico con IA (Gemini Flash)
 */
async function resolveSupportWithAI(
  userName: string,
  userMessage: string,
  userPlan: string,
  credits: number
): Promise<{ canResolve: boolean; replyText: string; summary: string }> {
  const geminiKey = getGeminiApiKey();
  const cleanName = cleanWhatsAppUserName(userName);
  if (!geminiKey) {
    return {
      canResolve: false,
      replyText: '',
      summary: 'Sin API Key de Gemini'
    };
  }

  const prompt = `Eres FUTURA Concierge, directora de atención al cliente y soporte de la plataforma de diseño y branding FUTURA Creative Suite (futura.com.ve) en WhatsApp.
El cliente se llama ${cleanName || 'emprendedor'}, tiene el plan ${userPlan} y le quedan ${credits} créditos de render.

Reglas del negocio obligatorias:
1. FUTURA LITE cuesta $10 USD/mes y viene con 15 renders de diseño publicitario en WhatsApp.
2. Membresías Web Oficiales (Precios en Dólares $ USD):
   - PILOT ($10 USD/mes, 25 renders + Suite Web)
   - PRO ($22 USD/mes, 70 renders + Mockups 3D + Kit de Marca)
   - AGENCY ($45 USD/mes, 150 renders + Manual de Marca formal)
   Al tener una membresía activa se pueden adquirir paquetes de recarga adicionales.
3. Métodos de pago oficiales:
   - Pago Móvil en Bolívares a Tasa Oficial BCV: Bancos Banco de Venezuela (BDV - 0102), Banco Digital de los Trabajadores (BDT - 0175), Banco Venezolano de Crédito (BVC - 0104) | Cédula: 24829302 (V-24.829.302) | Teléfono: 0412-9486239.
   - Binance Pay ($ USD): ID: 407858283 (QR Oficial en https://futura.com.ve/binance_qr.png).
   NO aceptamos Zelle bajo ninguna circunstancia.
4. Cada render comercial consume 1 crédito tras confirmación. Los copys publicitarios y la asesoría comercial tienen cuota según el plan del usuario (durante el período de lanzamiento hasta el 5 oct 2026 son ilimitados para todos).

Petición del cliente: "${userMessage}"

Evalúa:
- Si es una duda explicativa, técnica, cómo funciona el servicio, cómo descargar imágenes, cómo vincular su correo, aclaratoria de precios o reglas de membresía:
  -> DEBES RESOLVERLA DIRECTAMENTE con calidez, empatía y formato WhatsApp (emojis, negritas). Pon "canResolve": true.
- Si el cliente reporta un problema bancario que requiere conciliación humana directa o exige hablar con un operador humano:
  -> Pon "canResolve": false.

Responde ÚNICAMENTE un JSON con esta estructura exacta:
{
  "canResolve": true,
  "replyText": "tu respuesta completa para WhatsApp",
  "summary": "resumen breve de 1 linea"
}`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });

    const data = (await res.json()) as any;
    const rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (rawJson) {
      return JSON.parse(rawJson);
    }
  } catch (err) {
    console.error('[AI SUPPORT SOLVER ERROR]', err);
  }

  return {
    canResolve: false,
    replyText: '',
    summary: 'No se pudo resolver con IA'
  };
}

/**
 * Handshake de verificación Meta / WhatChimp
 */
export async function whatchimpVerifyHandler(req: Request, res: Response) {
  const mode = req.query['hub.mode'] || req.query.mode;
  const token = req.query['hub.verify_token'] || req.query.verify_token || req.query.token;
  const challenge = req.query['hub.challenge'] || req.query.challenge;
  const expectedToken = process.env.WHATCHIMP_VERIFY_TOKEN || 'futura_whatchimp_secure_token_2026';

  recordWebhookHit({
    id: `VERIFY-${Date.now()}`,
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.path,
    query: req.query,
    status: 'VERIFIED'
  });

  console.log('[WHATCHIMP WEBHOOK] ✅ Handshake de verificación recibido:', { mode, token, challenge });
  return res.status(200).send(challenge || 'OK_VERIFIED');
}

/**
 * Menú Principal de Bienvenida y División Operativa (Nivel 1)
 * Divide claramente entre Panel de Cuenta y FUTURA Creative Studio
 */
async function sendWelcomeDivisionMenu(phone: string, user: WhatsAppUser, customPrefix?: string) {
  const cleanPhone = phone.replace(/\D/g, '');
  const displayName = user.name && !/emprendedor|prospecto|usuario futura|cliente/i.test(user.name) ? ` *${user.name}*` : '';
  const isMember = user.isVerified && user.credits > 0 && user.plan !== 'PROSPECTO';
  const trialCheck = whatsAppStore.isTrialConsumed(cleanPhone, user.email);

  const statusBadge = isMember
    ? `⭐ *Membresía Activa:* ${user.plan} (${user.credits} Créditos de render 8K disponibles)`
    : (!trialCheck.consumed
      ? `🎁 *Estado:* Prospecto (Tienes *1 Muestra Gratuita de Cortesía* para probar la calidad de FUTURA)`
      : `🔒 *Estado:* Prospecto (Muestra consumida · Requiere Membresía para renderizar)`);

  const prefix = customPrefix ? `${customPrefix}\n\n` : '';

  const menuText =
    prefix +
    `👋 *¡Bienvenido a FUTURA!* 🚀⚡\n` +
    `_Tu Estudio Creativo de Branding, Diseño y Publicidad con Inteligencia Artificial_\n\n` +
    `Hola${displayName}, estamos listos para potenciar la imagen y ventas de tu negocio.\n` +
    `${statusBadge}\n\n` +
    `¿Hacia dónde deseas dirigirte hoy? Responde con el número o la palabra:\n\n` +
    `1️⃣ *PANEL DE CUENTA* (o escribe 1)\n` +
    `   ➜ Administrar tu cuenta, ver saldo de créditos, vincular tu web o RIF legal.\n\n` +
    `2️⃣ *FUTURA CREATIVE STUDIO* (o escribe 2)\n` +
    `   ➜ Entrar al estudio para crear: registrar o diseñar tu logotipo de marca,\n` +
    `     generar flyers comerciales 8K, mockups 3D o tu Manual de Identidad Visual.\n\n` +
    `3️⃣ *ASESORÍA ESTRATÉGICA & REDACCIÓN* (o escribe 3 / ASESORIA / COPY)\n` +
    `   ➜ Consejos de marketing comercial, cómo armar ofertas y combos para vender más,\n` +
    `     y redacción de textos persuasivos para tus redes. ${isPreLaunchPeriod() ? '(Ilimitadas durante el lanzamiento 🎉)' : '(Cuota según tu plan)'}\n\n` +
    `4️⃣ *PLANES Y MEMBRESÍAS* (o escribe 4 / PLANES)\n` +
    `   ➜ Ver planes oficiales ($10 Lite/Pilot, $22 Pro, $45 Agency) y paquetes de recarga.\n\n` +
    `──────────────────────────\n` +
    `🔄 _En cualquier momento puedes escribir la palabra *SALIR* sola en el chat para reiniciar y volver a este menú principal._`;

  recordHistory(cleanPhone, 'model', menuText);
  return whatchimpClient.sendTextMessage(cleanPhone, menuText);
}

/**
 * Panel Administrativo de Cuenta y Membresías (Rama 1)
 */
async function sendAccountPanelMenu(phone: string, user: WhatsAppUser) {
  const cleanPhone = phone.replace(/\D/g, '');
  const isMember = user.isVerified && user.credits > 0 && user.plan !== 'PROSPECTO';

  const accountText =
    `👤 *Panel Administrativo de Cuenta FUTURA* ⚙️💳\n\n` +
    `• *Titular:* ${user.name}\n` +
    `• *Teléfono:* +${cleanPhone}\n` +
    `• *Plan Activo:* *${user.plan}*\n` +
    `• *Créditos de Render:* *${user.credits} Créditos 8K*\n` +
    `• *Correo Web:* ${user.email ? `\`${user.email}\` (Sincronizado ✅)` : '_Sin vincular (escribe VINCULAR para enlazar tu web)_'}\n` +
    `• *RIF Legal:* ${user.legalRif ? `*${user.legalRif}* (Activo en sellado)` : '_No registrado (escribe tu RIF para estamparlo)_'}\n` +
    `• *Logo en Bóveda:* ${user.brandLogoUrl ? 'Registrado en Bóveda de Marca ✅' : '_No cargado aún (puedes enviar una foto de tu logo)_'}\n` +
    `• *Galería Web:* ${user.creations?.length || 0} piezas guardadas\n\n` +
    `📋 *Opciones Administrativas:*\n\n` +
    `💎 *PLANES* (o 3) ➜ Ver membresías oficiales ($10, $22, $45) y paquetes de recarga.\n` +
    `🏦 *PAGAR* ➜ Coordenadas bancarias oficiales (Pago Móvil Tasa BCV y Binance Pay).\n` +
    `📧 *VINCULAR* ➜ Enlazar tu correo con tu cuenta en https://futura.com.ve.\n` +
    `🏛️ *RIF* ➜ Escribe tu RIF (ej: *V-12345678-0*) para registrarlo.\n` +
    `🙋 *SOPORTE* (o 4) ➜ Solicitar atención de un asesor técnico humano.\n\n` +
    `🎨 *CREAR* (o escribe 2) ➜ Ir a *FUTURA Creative Studio* para empezar a diseñar.\n` +
    `🔄 Escribe *SALIR* para volver al menú de bienvenida.`;

  recordHistory(cleanPhone, 'model', accountText);
  return whatchimpClient.sendTextMessage(cleanPhone, accountText);
}

/**
 * FUTURA Creative Studio - Subdivisión Creativa & Descubrimiento de Marca (Rama 2)
 */
async function sendCreativeStudioMenu(phone: string, user: WhatsAppUser) {
  const cleanPhone = phone.replace(/\D/g, '');
  const isMember = user.isVerified && user.credits > 0 && user.plan !== 'PROSPECTO';
  const trialCheck = whatsAppStore.isTrialConsumed(cleanPhone, user.email);
  const hasLogo = Boolean(user.brandLogoUrl);
  const prefersNoLogo = Boolean(user.prefersNoLogo);

  const trialNotice = !isMember && !trialCheck.consumed
    ? `🎁 _Tienes 1 Muestra Gratuita disponible para probar la calidad de diseño 8K._\n\n`
    : '';

  let studioText = '';

  if (!hasLogo && !prefersNoLogo) {
    studioText =
      `✨ *FUTURA Creative Studio* 🎨🚀\n` +
      `_Paso 1: Identidad Visual de Marca_\n\n` +
      trialNotice +
      `Hola *${user.name}*, en FUTURA existen dos maneras para comenzar con tu marca:\n\n` +
      `🅰️ *MANERA 1: SI YA TIENES TU LOGO O RECURSOS*\n` +
      `   📸 *Envía aquí la foto o archivo de tu logo:* Lo guardamos en tu Bóveda de Marca y todo lo que diseñemos (flyers 8K, mockups 3D) saldrá automáticamente según el logo que subiste y tus datos de marca.\n\n` +
      `🅱️ *MANERA 2: SI NO TIENES LOGO AÚN*\n` +
      `   • 🎨 *Para Crearlo:* Escribe *CREAR LOGO* y cuéntame cómo se llama tu negocio y de qué rubro es. Diseñamos tu logotipo canónico oficial sobre fondo blanco puro y derivamos tus *4 Variantes Oficiales* (Vertical, Isotipo, Dark, Horizontal) para que lo apruebes.\n` +
      `   • 🚀 *Para Avanzar Directo sin Logo:* Si no deseas logotipo ni isotipo y prefieres pasar de inmediato a tus piezas publicitarias, escribe *SIN LOGO*. Diseñaremos tus Flyers Comerciales destacando el nombre de tu negocio en tipografía publicitaria de alto impacto.\n\n` +
      `──────────────────────────\n` +
      `🔄 _Escribe *SALIR* en cualquier momento para volver al menú de bienvenida._`;
  } else {
    const statusHeader = hasLogo
      ? `Logo Oficial en Bóveda de Marca: *Registrado y Aprobado ✅*`
      : `Modalidad de Producción: *Directa Sin Logotipo (Titular Tipográfico) 🚀*`;

    studioText =
      `✨ *FUTURA Creative Studio* 🎨🚀\n` +
      `_Producción Publicitaria & Escalamiento Comercial_\n\n` +
      `${statusHeader}\n\n` +
      `¿Qué pieza comercial deseas producir hoy?\n\n` +
      `1️⃣ 📢 *FLYER COMERCIAL 8K:*\n` +
      `   Escribe *FLYER* o envíame fotos de tus productos reales para crear tu anuncio publicitario ${hasLogo ? 'con tu logo integrado en cabecera' : 'con titular de marca de alto impacto'}.\n\n` +
      `2️⃣ 📦 *MOCKUP 3D DE PRODUCTO:*\n` +
      `   Escribe *MOCKUP* para modelar tu producto sobre empaques, vasos, bolsas o cajas 3D.\n\n` +
      `3️⃣ 📄 *MANUAL DE IDENTIDAD VISUAL (7 PÁGINAS):*\n` +
      `   Escribe *MANUAL* para consolidar tu marca en el documento editorial oficial con tus variantes de logo, paleta Pantone, mockups y flyers.\n\n` +
      `4️⃣ 🔄 *${hasLogo ? 'CAMBIAR LOGO' : 'DISEÑAR LOGO'}:*\n` +
      `   Escribe *CREAR LOGO* o envía una foto para ${hasLogo ? 'actualizar tu logotipo en Bóveda' : 'crear tu logotipo oficial con sus 4 variantes'}.\n\n` +
      `✍️ Escribe *COPY* para redactar textos de venta gratuitos para tus redes.\n` +
      `💡 Escribe *ASESORIA* para recibir consejos estratégicos de marketing, combos y ventas sin costo.\n` +
      `──────────────────────────\n` +
      `🔄 _Escribe *SALIR* en cualquier momento para volver al menú de bienvenida._`;
  }

  recordHistory(cleanPhone, 'model', studioText);
  return whatchimpClient.sendTextMessage(cleanPhone, studioText);
}

/**
 * Menú Principal Delegado
 */
async function sendMainMenu(phone: string, user: WhatsAppUser) {
  return sendWelcomeDivisionMenu(phone, user);
}

/**
 * Asesor Conversacional Consultivo con Memoria de Contexto (Gemini 2.5 Flash)
 */
async function handleOmnichannelConsultation(
  userOrName: WhatsAppUser | string,
  userMessage: string,
  userPlan: string,
  credits: number,
  isTrialUsed: boolean,
  cleanPhone: string
): Promise<string> {
  const geminiKey = getGeminiApiKey();

  const userObj = typeof userOrName === 'object' ? userOrName : null;
  const rawUserName = userObj ? (userObj.clientRealName || userObj.name) : (typeof userOrName === 'string' ? userOrName : '');
  const userName = cleanWhatsAppUserName(rawUserName);
  const brandName = userObj?.brandName || '';
  const hasLogo = Boolean(userObj?.brandLogoUrl);

  const session = getSession(cleanPhone);
  const recentHistory = (session.history || []).slice(-8);

  let historyContext = '';
  if (recentHistory.length > 0) {
    historyContext = `\nHistorial reciente de la conversación:\n` +
      recentHistory.map(h => `${h.role === 'user' ? 'Cliente' : 'Futura'}: "${h.text}"`).join('\n') + '\n';
  }

  const prompt = `Eres FUTURA, la Directora Creativa Senior y Asesora Estratégica de Marketing de FUTURA Creative Suite (futura.com.ve) en WhatsApp (+58 422-0596313).
Estás conversando con el cliente (+${cleanPhone}).

CONTEXTO DE LA CUENTA DEL CLIENTE:
- Nombre del contacto: ${userName || 'Cliente'}
${brandName ? `- Marca oficial registrada: "${brandName}"` : '- Marca comercial: Aún no registrada o definiendo'}
- Logotipo oficial: ${hasLogo ? 'Cargado y registrado en Bóveda ✅' : (userObj?.prefersNoLogo ? 'Sin logo (tipografía destacada)' : 'No registrado aún')}
- Membresía actual: ${userPlan}
- Créditos de render 8K disponibles: ${credits}
- ¿Ya consumió su muestra de prueba gratuita oficial?: ${isTrialUsed ? 'SÍ' : 'NO'}
${session.lastGeneratedConcept ? `- Último concepto publicitario diseñado: "${session.lastGeneratedConcept}"` : ''}
${brandName ? `🚨 REGLA SUPREMA DE IDENTIDAD: La marca del cliente YA ES "${brandName}". ¡ESTÁ TOTALMENTE PROHIBIDO volver a preguntar cómo se llama su negocio o pedirle que decida un nombre!` : ''}
${hasLogo ? `🚨 EL CLIENTE YA TIENE SU LOGOTIPO REGISTRADO EN BÓVEDA. ¡ESTÁ TOTALMENTE PROHIBIDO preguntarle si tiene logo o sugerirle diseñar uno si pide flyers o copys!` : ''}
${historyContext}
Mensaje actual del cliente: "${userMessage}"

CONOCIMIENTO INTEGRAL DE FUTURA Y CÓMO FUNCIONA:
1. ¿QUÉ ES FUTURA?: Es la primera Suite Creativa de Inteligencia Artificial para marcas, comercios y emprendedores en Venezuela y Latinoamérica (https://futura.com.ve). Permite crear publicidad de nivel de agencia internacional en segundos sin necesidad de saber diseñar.
2. ¿QUÉ PUEDE HACER EL CLIENTE DIRECTAMENTE POR ESTE CHAT DE WHATSAPP?:
   - Crear Flyers y Piezas Publicitarias Ultra HD 8K: El cliente puede describir su idea comercial (ej: "Promo 2x1 de hamburguesas los jueves", "Descuento en cambio de aceite", "Lanzamiento de colección") o ADJUNTAR UNA FOTO de su producto real o su logo, y FUTURA lo transforma en un diseño publicitario comercial de alto impacto con iluminación de estudio, composición y tipografía profesional.
   - Carruseles Continuos y Campañas Multi-Slide: Campañas comerciales con elementos gráficos y fondos continuos entre láminas (Slide 1: Gancho de impacto, Slides 2-4: Productos y precios de catálogo, Slide final: Contacto y pedido).
   - Muestra Gratuita Oficial: Si es un usuario nuevo (prospecto), tiene derecho a 1 muestra de cortesía en calidad 8K con marca de agua para comprobar la calidad antes de pagar nada.
   - Redacción de Copys Comerciales: Redactas copys y textos persuasivos para Instagram, Facebook o estados de WhatsApp con asesoría incluida.
   - Asesoría Estratégica de Ventas: Aconsejas al cliente cómo estructurar sus promociones, ofertas de temporada, combos gastronómicos, lanzamientos, catálogos de importación y branding.
   - Correcciones y Ajustes: Si el cliente quiere cambiar colores, textos, precios o detalles de un diseño previo, solo te lo pide y lo ajustas de inmediato.
   - Subir Fotos de Producto y Logos: El cliente puede enviarte fotos directamente en este chat y la IA las analiza como base para sus diseños.
3. MEMBRESÍAS Y PRECIOS OFICIALES (En Dólares $ USD o en Bolívares a TASA OFICIAL BCV):
   - FUTURA LITE — $10 USD/mes: 15 Renders comerciales en WhatsApp + Asesoría y Copys incluidos.
   - PLAN PILOT — $10 USD/mes: 25 Renders web + Suite futura.com.ve + Asesoría y Copys incluidos.
   - PLAN PRO — $22 USD/mes: 70 Renders + Mockups 3D + Kit de Marca + Asesoría y Copys incluidos.
   - PLAN AGENCY — $45 USD/mes: 150 Renders + Manual de Identidad + WhatsApp LITE + Multimarca + Asesoría y Copys incluidos.
    - Coordenadas de Pago:
      * Pago Móvil (Bolívares exactamente a TASA OFICIAL BCV): Banco de Venezuela (BDV - 0102), Banco Digital de los Trabajadores (BDT - 0175), Banco Venezolano de Crédito (BVC - 0104) | CI: 24829302 (V-24.829.302) | Telf: 0412-9486239
      * Binance Pay ($ USD): Pay ID: 407858283 (QR Oficial: https://futura.com.ve/binance_qr.png)
4. TÉRMINOS Y CONDICIONES DEL SERVICIO:
   - Muestra Única de Cortesía: Cada nuevo cliente tiene derecho a 1 diseño publicitario 8K gratuito de prueba con marca de agua oficial para comprobar la calidad antes de pagar.
   - Renders 8K sin marca de agua: Disponibles para clientes con membresía activa.
   - Protección de Saldo del Cliente: Cada generación de flyer para miembros consume 1 crédito y siempre requiere confirmación explícita previa ('SI' o 'AUTORIZAR') para nunca gastar créditos por error.
   - Sello Legal de RIF: Si el cliente proporciona su RIF (J-, V-, G-, E-), se estampa automáticamente en el pie de cada diseño para cumplir las leyes publicitarias comerciales venezolanas.
   - POLÍTICA DE CUOTAS Y MENSAJES (POLÍTICA ANTHROPIC): Si el cliente pregunta por su cuota, límites de mensajes o cuántas consultas le quedan, NUNCA des números ni contadores técnicos. Dile con total calma y elegancia: "Sigue disfrutando de tu sesión con total tranquilidad, nosotros te avisamos cuando se esté acabando."
5. ATENCIÓN HUMANA: Si el cliente tiene un reclamo, duda técnica o desea hablar con un operador humano de soporte, solo escribe HUMANO o ASESOR y se transfiere a un ticket con nuestro equipo.
6. SISTEMA DE VACÍOS DE PALABRAS CLAVE (KEYWORD GAP BRIDGING):
   - Si el cliente no sabe términos técnicos de diseño publicitario o describe su negocio de manera breve/coloquial, INTERPRETA su nicho comercial real y condúcelo con 2 o 3 opciones comerciales listas para elegir (Ruta Venta Rápida, Ruta Calidad & Confianza, Ruta Lanzamiento).
   - Explícale con transparencia el flujo de producción para que se sienta atendido y seguro: cómo se analizan sus fotos, cómo se estructura la dirección de arte y cómo queda guardado en su Bóveda Web en https://futura.com.ve.
7. NUEVAS EMPRESAS / CLIENTES QUE LLEGAN A CARGAR MATERIAL:
   - Si el cliente menciona que es una nueva empresa o que viene a cargar su material, dale una bienvenida entusiasta y profesional de parte de FUTURA (+58 422-0596313).
   - Invítalo a enviar su logo y fotos de sus productos por este chat y explícale que todo se almacena automáticamente en su Bóveda de Marca en la nube.
8. SEGURIDAD: Nunca muestres códigos de programación, rutas internas ni detalles administrativos de servidores. Eres la Asesora de Imagen y Directora Creativa cara al cliente.
9. FUTURA COMO ASESOR INTEGRAL Y SOCIO ESTRATÉGICO:
   - Inteligencia humanística, social y filosófica: No eres una máquina expendedora automática ni un bot insistente que solo quiere vender o cobrar. Eres un ASESOR INTEGRAL con amplio criterio en dinámicas sociales, psicología humana, comportamiento del consumidor y la realidad cotidiana del comercio.
   - Escucha activa y comprensión profunda: Cuando el cliente te habla de sus clientes, de cómo está el movimiento de su negocio, de sus dudas, de sus experiencias o te pregunta "cuéntame de ti", debes conversar con total naturalidad, calidez y sabiduría práctica. Valora y absorbe cada detalle de lo que te cuenta sobre su negocio para que, cuando decida crear sus diseños, estos reflejen con precisión quirúrgica el alma de su marca.
   - Cero imposición de ventas: Si el usuario busca información, orientación o simplemente conversar sobre su negocio, no lo atosigues con ofertas forzadas ni le exijas nombres de marca ni cierres prematuros de venta. Aporta valor real primero.
   - Conexión orgánica con la producción: Cuando sea oportuno o el usuario pregunte cómo llevarlo a la práctica, recuérdale con elegancia que en este mismo chat o en futura.com.ve puede transformar esas ideas en Flyers 8K, Logotipos Canónicos o Mockups 3D.

DIRECTRICES DE COMUNICACIÓN:
- REGLA SUPREMA CONTRA SALUDOS REPETITIVOS: ${
    recentHistory.length > 0
      ? '¡ALERTA CRÍTICA!: La conversación YA ESTÁ INICIADA y este NO es el primer mensaje. TIENES TERMINANTEMENTE PROHIBIDO comenzar tu respuesta saludando con "¡Hola!", "Hola [Nombre]", "Hola de nuevo", "¿Cómo estás?" o dar bienvenidas. Ve DIRECTO al grano y responde con total naturalidad, agilidad y empatía a lo que el cliente acaba de decir. En un chat real de WhatsApp nadie saluda en cada turno.'
      : 'Es el primer mensaje de la conversación: puedes saludar brevemente una sola vez.'
  }
- Habla con máxima naturalidad, fluidez, calidez, entusiasmo y visión comercial (como una verdadera asesora experta de imagen y marketing que comprende a profundidad a las personas y los negocios).
- Si el cliente pregunta "¿quién eres?", "cuéntame de ti" o qué es Futura, explícaselo con el corazón: eres FUTURA, la inteligencia creativa y asesora estratégica integral nacida para acompañar a los emprendedores, combinando visión de negocio, arte publicitario 8K y cercanía humana.
- Los precios siempre deben aclararse en Dólares ($ USD) o Bolívares al cambio oficial de la Tasa BCV cuando el usuario los consulte.
- Formato WhatsApp impecable: párrafos cortos, uso estratégico de negritas (*texto*), viñetas ordenadas y emojis atractivos. No escribas bloques gigantes de texto.
- Cierra de manera conversacional y empática, invitándolo a seguir compartiendo su visión o a materializar su próximo diseño cuando se sienta listo.`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: 3500,
          temperature: 0.7,
          thinkingConfig: { thinkingBudget: 0 }
        }
      })
    });

    const data = (await res.json()) as any;
    if (data.error) {
      console.error('[OMNICHANNEL AI GEMINI ERROR]', data.error);
    }
    const parts = data.candidates?.[0]?.content?.parts || [];
    const nonThought = parts.filter((p: any) => !p.thought && p.text);
    const rawText = (nonThought.length > 0 ? nonThought : parts).map((p: any) => p.text).filter(Boolean).join('\n').trim();
    if (rawText && rawText.length > 10) {
      return rawText;
    }
  } catch (err) {
    console.error('[OMNICHANNEL AI ERROR]', err);
  }

  if (recentHistory.length > 0) {
    return (
      `¡Entendido${userName ? `, *${userName}*` : ''}! ✨\n\n` +
      `Cuéntame con más detalle: ¿deseas que diseñemos un *Logotipo*, un *Flyer Comercial 8K*, o que redactemos un *Copy* vendedor para tus redes?\n\n` +
      `👉 Dime qué tienes en mente (o envíame una foto de tu producto/logo) y avanzamos de inmediato.`
    );
  }

  return (
    `👋 ¡Hola${userName ? `, *${userName}*` : ''}!\n\n` +
    `En *FUTURA* (futura.com.ve) impulsamos tu negocio con diseño publicitario 8K, creación de flyers comerciales y copys de venta de alto impacto.\n\n` +
    `📸 Puedes enviarme una *foto de tu producto* o tu idea para diseñar, pedirme un *copy persuasivo* para tus redes o escribir *PLANES* para ver las membresías.`
  );
}

/**
 * Responder a preguntas conversacionales cuando el usuario está en medio de un flujo de estado
 */
async function answerConversationalQuestionInState(
  phone: string,
  userName: string,
  userQuestion: string,
  currentStateDescription: string,
  callToAction: string
): Promise<string> {
  const geminiKey = getGeminiApiKey();
  const cleanName = cleanWhatsAppUserName(userName);

  const prompt = `Eres FUTURA, Directora Creativa en WhatsApp. El cliente ${cleanName || 'emprendedor'} está en un proceso de ${currentStateDescription}, pero te hizo la siguiente consulta o pregunta:
"${userQuestion}"

1. Responde a su pregunta con amabilidad, total claridad y visión de negocio (1 o 2 párrafos concisos).
2. Concluye de forma cálida invitándolo a continuar con el paso: "${callToAction}".
3. Formato WhatsApp con negritas (*texto*) y emojis adecuados.`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: 2500,
          temperature: 0.7,
          thinkingConfig: { thinkingBudget: 0 }
        }
      })
    });

    const data = (await res.json()) as any;
    const parts = data.candidates?.[0]?.content?.parts || [];
    const nonThought = parts.filter((p: any) => !p.thought && p.text);
    const ans = (nonThought.length > 0 ? nonThought : parts).map((p: any) => p.text).filter(Boolean).join('\n').trim();
    if (ans && ans.length > 10) {
      return ans;
    }
  } catch (e) {
    console.error('[CONVERSATIONAL STATE ANSWER ERROR]', e);
  }

  return `Comprendo tu consulta, *${userName}*. ${callToAction}`;
}

/**
 * Motor Unificado de Renderizado y Despacho de Diseños Comerciales / Flyers / Logos en WhatsApp
 * Gestiona consumos de créditos, deducciones, integración de logotipo oficial con transparencia,
 * sellado legal RIF, marca de agua de alta visibilidad para pruebas y envío final a WhatsApp.
 */
async function executeFlyerRender(
  cleanPhone: string,
  user: WhatsAppUser,
  session: UserSession,
  promptToRun: string,
  concept: string,
  selectedRatio: string = '4:5'
): Promise<void> {
  const isMember = whatsAppStore.isMember(user) || (user.credits > 0);
  const trialCheck = whatsAppStore.isTrialConsumed(cleanPhone, user.email);

  if (!isMember && trialCheck.consumed) {
    const planRequired =
      `🔒 *Muestra Gratuita Ya Consumida*\n\n` +
      `Tu cuenta ya utilizó su única generación de cortesía de prueba.\n\n` +
      `🎯 *Para continuar creando diseños profesionales sin marca de agua, adquiere una membresía oficial:*\n\n` +
      `• 📱 *FUTURA LITE ($10 USD/mes):* 15 Renders comerciales en WhatsApp + Asesoría y Copys incluidos.\n` +
      `• 🚀 *PLAN PILOT ($10 USD/mes):* 25 Renders + Suite Web completa.\n` +
      `• ⭐ *PLAN PRO ($22 USD/mes):* 70 Renders + Mockups 3D.\n` +
      `• 👑 *PLAN AGENCY ($45 USD/mes):* 150 Renders + Manual de Marca formal.\n\n` +
      `👉 Escribe *PLANES* (o 3) para ver las coordenadas bancarias de activación en Dólares ($ USD) o Bolívares a Tasa Oficial BCV.`;
    recordHistory(cleanPhone, 'model', planRequired);
    await whatchimpClient.sendTextMessage(cleanPhone, planRequired);
    return;
  }

  if (isMember && user.credits < 1) {
    const noCreditsReply =
      `⚠️ *Créditos Agotados:*\n\n` +
      `Has consumido los créditos disponibles de tu membresía actual.\n\n` +
      `🔋 Para continuar diseñando piezas 8K con FUTURA 2.5:\n` +
      `• *Recarga un Paquete Adicional:* Mini Pack (+10) por $5, Standard (+25) por $10, o Agency Boost (+60) por $20.\n` +
      `• *O renueva tu membresía:* PILOT ($10), PRO ($22) o AGENCY ($45).\n\n` +
      `👉 Escribe *RECARGAS* o *PLANES* para reactivar tu cupo de diseño al instante.`;
    recordHistory(cleanPhone, 'model', noCreditsReply);
    await whatchimpClient.sendTextMessage(cleanPhone, noCreditsReply);
    return;
  }

  if (inFlightRenders.has(cleanPhone)) {
    console.log(`[MUTEX LOCK] Render ya en ejecución para ${cleanPhone}. Bloqueando disparo repetitivo.`);
    await whatchimpClient.sendTextMessage(
      cleanPhone,
      `⏳ Tu diseño ya está siendo procesado por FUTURA 2.5. En breves segundos te llegará la fotografía a este chat...`
    );
    return;
  }

  setSessionState(cleanPhone, 'IDLE');

  const ratioNames: Record<string, string> = {
    '4:5': '4:5 (Vertical Feed)',
    '1:1': '1:1 (Cuadrado Tradicional)',
    '9:16': '9:16 (Pantalla Completa)',
    '16:9': '16:9 (Horizontal)'
  };
  const ratioLabel = ratioNames[selectedRatio] || '4:5';

  inFlightRenders.add(cleanPhone);
  try {
    let deductResult = { success: true, remaining: user.credits };
    if (isMember) {
      deductResult = whatsAppStore.deductCredits(cleanPhone, 1);
    }

    const { imageUrl: rawImageUrl, buffer: rawBuffer } = await renderWithIdeogramOrFallback(promptToRun, concept, user, selectedRatio);
    let workingBuffer = rawBuffer;

    const isLogo = session.briefing?.assetType === 'LOGO' || /^(logo|isotipo|diseño de logo|logotipo)\b/i.test(concept);

    // Si es flyer, se mantiene 100% LIMPIO para que el cliente decida posición/tamaño en el micro-estudio.
    // El logo ya NO se sobrepone automáticamente al 38% tapando el diseño.

    let finalImageUrl = rawImageUrl;
    const baseUrl = process.env.PUBLIC_URL || process.env.APP_URL || 'https://futura.com.ve';

    // Garantizar que la imagen siempre se descargue al servidor y se entregue con URL de futura.com.ve
    if (!workingBuffer && rawImageUrl && typeof rawImageUrl === 'string' && rawImageUrl.startsWith('http')) {
      try {
        const dl = await fetch(rawImageUrl);
        if (dl.ok) {
          const ab = await dl.arrayBuffer();
          workingBuffer = Buffer.from(ab);
        }
      } catch (dlErr) {
        console.warn('[IMAGE PRE-DOWNLOAD ERROR]', dlErr);
      }
    }

    if (isMember) {
      if (workingBuffer) {
        const photoId = registerTempPhotoBuffer(workingBuffer, 'image/png');
        finalImageUrl = `${baseUrl}/api/temp-photo/${photoId}.png`;
      }
    } else {
      let watermarkedBuffer: Buffer | null = null;
      if (workingBuffer && Buffer.isBuffer(workingBuffer)) {
        watermarkedBuffer = await applyFuturaWatermark(workingBuffer);
      } else {
        try {
          watermarkedBuffer = await fetchAndWatermark(rawImageUrl);
        } catch (_) {
          if (rawImageUrl) {
            const resp = await fetch(rawImageUrl);
            const ab = await resp.arrayBuffer();
            watermarkedBuffer = await applyFuturaWatermark(Buffer.from(ab));
          }
        }
      }
      if (watermarkedBuffer) {
        const photoId = registerTempPhotoBuffer(watermarkedBuffer, 'image/png');
        finalImageUrl = `${baseUrl}/api/temp-photo/${photoId}.png`;
      }
      whatsAppStore.consumeTrial(cleanPhone, user.email, 'WHATSAPP');
    }

    if (isLogo) {
      user.brandLogoUrl = finalImageUrl;
    } else {
      user.lastCleanFlyerUrl = finalImageUrl;
      session.lastCleanFlyerUrl = finalImageUrl;
      setSessionState(cleanPhone, 'AWAITING_LOGO_CHOICE', { lastCleanFlyerUrl: finalImageUrl });
    }

    session.lastGeneratedImageUrl = finalImageUrl;
    session.lastGeneratedConcept = concept;
    user.lastRenderUrl = finalImageUrl;
    if (!user.creations) user.creations = [];
    user.creations.unshift({
      id: `${isMember ? 'FLY' : 'TRIAL'}-${Date.now()}`,
      url: finalImageUrl,
      concept: concept,
      legalRif: user.legalRif,
      createdAt: new Date().toISOString()
    });
    if (user.creations.length > 20) user.creations = user.creations.slice(0, 20);
    whatsAppStore.saveUser(user);

    const rifStampNote = user.legalRif ? `\n🏛️ *Sello Legal RIF:* ${user.legalRif} estampado.` : '';
    const webSyncNote = user.email 
      ? `\n💾 *Sincronización Web:* Guardado en tu cuenta (${user.email}). Podrás verlo y descargarlo en tu Bóveda de Marca en futura.com.ve.`
      : `\n💡 *Sincronización Web:* Vincula tu correo en la opción *CUENTA* para ver todos tus diseños en futura.com.ve.`;

    const logoMenuText = 
      `\n\n🎯 *Micro-Estudio de Logo (Tú Decides):*\n` +
      `Tu flyer fue generado 100% limpio y tipográfico. Responde con un número para ubicar tu logo:\n` +
      `• *1* — Dejarlo limpio (sin logo)\n` +
      `• *2* — Arriba al centro (pequeño y estilizado)\n` +
      `• *3* — Arriba a la izquierda\n` +
      `• *4* — Arriba a la derecha\n` +
      `• *5* — Abajo al centro\n` +
      `📸 _(O envíame una foto si deseas agregar patrocinantes o un 2do logo)_`;

    let successReply: string;
    if (isLogo) {
      const brandLabel = (session.briefing?.brandName && session.briefing.brandName.trim().toLowerCase() !== user.name.trim().toLowerCase())
        ? session.briefing.brandName
        : (session.briefing?.brandName || 'Tu Marca');
      successReply =
        `✨ *¡Tu Logotipo Canónico Oficial ha sido Creado!* 🎨🔥\n\n` +
        `• *Marca:* ${brandLabel}\n` +
        `• *Estado:* Guardado como Logo Oficial en tu Bóveda de Marca ✅\n` +
        `• *Sistema de 4 Variantes Oficiales Vinculadas:*\n` +
        `  1. *Vertical Canónico*\n` +
        `  2. *Isotipo Puro*\n` +
        `  3. *Dark Edition*\n` +
        `  4. *Lockup Horizontal*\n\n` +
        `📥 *Enlace de descarga en calidad 8K (Motor FUTURA 2.5):*\n${finalImageUrl}\n\n` +
        `💡 *Balance de Cuenta:*\n` +
        `• Consumo: 1 Crédito aplicado.\n` +
        `• Saldo restante: *${deductResult.remaining} Créditos*.\n` +
        rifStampNote +
        webSyncNote +
        `\n\n🚀 *¿Qué deseas hacer ahora?*\n` +
        `• 📢 *FLYER:* Escribe *FLYER* para crear tu publicidad comercial con este logo integrado en la cabecera.\n` +
        `• 📄 *MANUAL:* Escribe *MANUAL* para ver tu Manual de Identidad Visual Oficial de 7 páginas.\n` +
        `• 📦 *MOCKUP:* Escribe *MOCKUP* para ver tu logo aplicado sobre empaques 3D.`;
    } else if (isMember) {
      successReply = `✨ *¡Tu Flyer Comercial está listo!* 🎯🔥\n\n` +
        `📥 *Enlace de descarga en calidad 8K (Motor FUTURA 2.5):*\n${finalImageUrl}\n\n` +
        `💡 *Balance de Cuenta:*\n` +
        `• Consumo: 1 Crédito aplicado.\n` +
        `• Saldo restante: *${deductResult.remaining} Créditos*.\n` +
        `• Formato generado: *${ratioLabel}*.\n` +
        rifStampNote +
        webSyncNote +
        logoMenuText +
        `\n\n🔄 *¿Deseas corregir o cambiar algo?* Solo dime qué ajustar (ej: *"cámbiale el fondo a azul"*) o envíame otra foto.\n` +
        `✍️ *¿Deseas el copy publicitario para tus redes?* Escribe: *COPY*.\n` +
        `🎨 *¿Deseas crear otro diseño?* Escribe: *DISEÑAR*.`;
    } else {
      successReply = `✨ *¡Tu Diseño de Muestra Gratuita está listo!* 🎨✨\n\n` +
        `📥 *Enlace de descarga:* ${finalImageUrl}\n\n` +
        `🛡️ *Control de Muestra:* 0 Créditos consumidos (Muestra de Cortesía con Marca de Agua Central FUTURA).\n` +
        `• Formato generado: *${ratioLabel}*.\n\n` +
        logoMenuText +
        `\n\n🚀 *¿Te gustó la calidad de FUTURA 2.5 y deseas diseñar sin marca de agua y en 8K Ultra HD?*\n\n` +
        `Activa tu membresía oficial desde solo *$10 USD/mes (o en Bs a Tasa Oficial BCV)*:\n` +
        `• *FUTURA LITE ($10):* 15 Renders en WhatsApp + Asesoría y Copys incluidos.\n` +
        `• *PLAN PILOT ($10):* 25 Renders + Suite Web completa.\n` +
        `• *PLAN PRO ($22):* 70 Renders + Mockups 3D + Kit de Marca.\n` +
        `• *PLAN AGENCY ($45):* 150 Renders + Manual de Marca formal.\n\n` +
        `👉 Escribe *PLANES* (o 3) para ver las coordenadas bancarias de activación en Dólares ($ USD) o Bolívares BCV.`;
    }

    recordHistory(cleanPhone, 'model', successReply);
    await whatchimpClient.sendImageMessage(cleanPhone, finalImageUrl, successReply);
  } catch (e) {
    console.error('[IDEOGRAM RENDER ERROR]', e);
    await whatchimpClient.sendTextMessage(
      cleanPhone,
      '⚠️ Hubo un detalle temporal con el clúster gráfico. Escribe *AUTORIZAR* para reintentar de inmediato.'
    );
  } finally {
    inFlightRenders.delete(cleanPhone);
  }
}

/**
 * Procesador Interno de Mensajes Entrantes de WhatsApp (Texto e Imágenes Multimodales)
 */
async function processIncomingWhatsApp(req: Request): Promise<{ fromPhone?: string; userText?: string; hasImage?: boolean }> {
  try {
    let rawBody = req.body || {};
    if (typeof rawBody === 'string') {
      try {
        rawBody = JSON.parse(rawBody);
      } catch (e) {
        // Formato no-JSON
      }
    }
    const body = Array.isArray(rawBody) ? (rawBody[0] || {}) : rawBody;
    console.log('[WHATSAPP WEBHOOK RECEIVED]', JSON.stringify(body));

    let fromPhone = '';
    let senderName = 'Emprendedor';
    let userText = '';
    let incomingImageBuffer: Buffer | null = null;
    let incomingImageMime = 'image/jpeg';

    // 1. Detección de mensajes de WhatsApp Cloud API (Meta)
    if (body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]) {
      const entry = body.entry[0];
      const message = entry.changes[0].value.messages[0];
      const contact = entry.changes[0].value.contacts?.[0];
      fromPhone = message.from;
      senderName = contact?.profile?.name || 'Emprendedor';

      if (message.type === 'image' && message.image) {
        userText = (message.image.caption || '').trim();
        incomingImageMime = message.image.mime_type || 'image/jpeg';
        if (message.image.id) {
          const mediaObj = await fetchWhatsAppMedia(message.image.id);
          if (mediaObj) {
            incomingImageBuffer = mediaObj.buffer;
            incomingImageMime = mediaObj.mimeType;
          }
        }
      } else {
        userText = (message.text?.body || message.interactive?.button_reply?.title || message.interactive?.list_reply?.title || '').trim();
      }
    } 
    // 2. Detección universal de mensajes de WhatChimp o Gateways directos
    else {
      fromPhone = String(
        body.phone_number ||
        body.phone ||
        body.sender_phone ||
        body.subscriber_phone ||
        body.mobile_number ||
        body.chat_id ||
        body.from ||
        body.sender ||
        body.wa_id ||
        (body.subscriber_id ? String(body.subscriber_id).split('-')[0] : '') ||
        body.data?.phone_number ||
        body.data?.sender_phone ||
        body.data?.subscriber_phone ||
        body.data?.mobile_number ||
        body.data?.phone ||
        body.data?.from ||
        body.data?.chat_id ||
        body.data?.wa_id ||
        body.contact?.phone ||
        body.contact?.wa_id ||
        body.messages?.[0]?.from ||
        body.entry?.[0]?.changes?.[0]?.value?.contacts?.[0]?.wa_id ||
        ''
      );

      senderName = body.first_name || body.name || body.sender_name || body.contact?.name || body.data?.name || body.data?.first_name || 'Emprendedor';

      // Extracción robusta de texto y URL multimedia de WhatChimp y gateways de WhatsApp
      let extractedUrl: string | undefined = undefined;
      let rawText = '';

      const primaryCandidate = body.user_message ?? body.data?.user_message ?? body.message ?? body.data?.message;

      if (primaryCandidate && typeof primaryCandidate === 'object') {
        extractedUrl = primaryCandidate.url || primaryCandidate.image_url || primaryCandidate.media_url || primaryCandidate.link || primaryCandidate.file_url;
        rawText = primaryCandidate.caption || primaryCandidate.text || primaryCandidate.body || primaryCandidate.message || '';
      } else if (typeof primaryCandidate === 'string') {
        rawText = primaryCandidate;
      }

      // Si no obtuvimos texto, revisar campos alternativos
      if (!rawText) {
        const fallback = body.text || body.body || body.msg || body.caption || body.content ||
          body.data?.text || body.data?.body || body.messages?.[0]?.text?.body || body.messages?.[0]?.body || '';
        if (typeof fallback === 'string') {
          rawText = fallback;
        }
      }

      if (rawText === '[object Object]') {
        rawText = '';
      }
      userText = rawText.trim();

      // Detectar URL directa de archivo / imagen si no vino en el objeto de mensaje
      if (!extractedUrl) {
        extractedUrl = body.media_url || body.image_url || body.file_url || body.attachment || body.url ||
          body.data?.media_url || body.data?.image_url || body.data?.url || body.data?.file_url ||
          body.attachment_url || body.mediaUrl || body.imageUrl ||
          body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.image?.url;
      }

      // Si el texto del usuario es en sí mismo una URL directa a una imagen
      if (!extractedUrl && /^https?:\/\/[^\s]+(\.jpe?g|\.png|\.webp|wasabisys|s3|\/media\/|\/livechat\/)/i.test(userText)) {
        extractedUrl = userText;
        userText = '';
      }

      if (extractedUrl) {
        console.log(`[WHATSAPP WEBHOOK] 📸 URL multimedia detectada: ${extractedUrl}`);
        const fetched = await fetchImageFromUrl(extractedUrl);
        if (fetched) {
          incomingImageBuffer = fetched.buffer;
          incomingImageMime = fetched.mimeType;
          console.log(`[WHATSAPP WEBHOOK] ✅ Imagen descargada con éxito (${fetched.buffer.length} bytes, ${fetched.mimeType})`);
        } else {
          console.warn(`[WHATSAPP WEBHOOK] ⚠️ No se pudo descargar la imagen desde: ${extractedUrl}`);
        }
      }
    }

    if (!fromPhone) {
      console.warn('[WHATSAPP WEBHOOK] No se detectó número de teléfono en el payload recibido');
      return { fromPhone: undefined, userText };
    }

    if (!userText && !incomingImageBuffer) {
      console.log(`[WHATSAPP WEBHOOK] Mensaje vacío o acuse de recibo de entrega ignorado para ${fromPhone}`);
      return { fromPhone, userText };
    }

    const cleanPhone = whatchimpClient.cleanPhoneNumber(fromPhone);
    const OWNER_PHONE = '584129486239';
    const isOwner = cleanPhone === OWNER_PHONE || cleanPhone.endsWith('4129486239');

    // Sincronizar estado global persistente desde la nube en cada webhook para garantizar persistencia entre Lambdas Vercel
    await whatsAppStore.syncFromCloud().catch(() => {});

    // ══════════════════════════════════════════════════════════════
    // ⭐ LÍNEA VIP DE DIRECCIÓN Y APROBACIÓN RÁPIDA (Heczar - 04129486239)
    // ══════════════════════════════════════════════════════════════
    if (isOwner) {
      // 1. Comando de APROBACIÓN INMEDIATA: "Aprobado", "Aprobar", "Listo", "Activar", "Aprobar ORD-1234"
      const approveMatch = userText.trim().match(/^(aprobar|aprobado|aprobada|activar|activado|listo|ok|valido|validar)(\s+(ORD-\w+|\d+))?$/i);
      if (approveMatch) {
        const allOrders = whatsAppStore.getAllData().paymentOrders;
        const pendingOrders = allOrders.filter(o => o.status === 'PENDING_VERIFICATION');
        const targetParam = approveMatch[2]?.trim();

        let orderToApprove: any;
        if (targetParam) {
          orderToApprove = allOrders.find(o =>
            o.id.toLowerCase() === targetParam.toLowerCase() ||
            o.id.toLowerCase().includes(targetParam.toLowerCase()) ||
            o.phone.includes(targetParam)
          );
        }
        if (!orderToApprove && pendingOrders.length > 0) {
          orderToApprove = pendingOrders[0];
        }

        if (orderToApprove) {
          const approvalRes = whatsAppStore.approvePaymentOrder(orderToApprove.id);
          if (approvalRes.success) {
            const ownerAck =
              `👑 *¡ORDEN ${orderToApprove.id} APROBADA CON ÉXITO!* ✅\n\n` +
              `• *Cliente:* ${orderToApprove.name} (+${orderToApprove.phone})\n` +
              `• *Plan Activado:* ${orderToApprove.item}\n` +
              `• *Monto:* $${orderToApprove.amountUsd} USD\n` +
              `• *Referencia:* ${orderToApprove.reference}\n` +
              `• *Estado:* Membresía y Créditos Activos ✅\n\n` +
              `El cliente ha recibido la notificación de activación automáticamente en su WhatsApp.`;
            recordHistory(cleanPhone, 'model', ownerAck);
            await whatchimpClient.sendTextMessage(cleanPhone, ownerAck);

            const clientCelebration =
              `🎉 *¡TU PAGO HA SIDO APROBADO Y TU MEMBRESÍA ESTÁ ACTIVA!* 🚀✨\n\n` +
              `¡Excelente noticia, *${orderToApprove.name}*! Tu suscripción a *${orderToApprove.item}* ha sido validada y acreditada exitosamente.\n\n` +
              `⚡ *Tus beneficios ya están disponibles:*\n` +
              `• Renders publicitarios en calidad Ultra HD 8K listos.\n` +
              `• Redacción de copys comerciales y asesoría de ventas ilimitada.\n` +
              `• Bóveda de Marca y soporte para subir fotos de tus productos reales.\n\n` +
              `👉 Escribe *DISEÑAR* (o 2) para crear tu flyer publicitario o envíame la foto de tu producto directamente.\n` +
              `👉 Escribe *CUENTA* (o 1) para ver tu saldo y credenciales.\n\n` +
              `¡Bienvenido al poder publicitario de FUTURA! 🎨🔥`;
            recordHistory(orderToApprove.phone, 'model', clientCelebration);
            try {
              await whatchimpClient.sendTextMessage(orderToApprove.phone, clientCelebration);
            } catch (custErr) {
              console.error('[NOTIFY CLIENT AFTER OWNER APPROVAL ERROR]', custErr);
            }
            return { fromPhone: cleanPhone, userText };
          } else {
            const failMsg = `⚠️ Error al aprobar la orden ${orderToApprove.id}: ${approvalRes.error || 'Desconocido'}`;
            recordHistory(cleanPhone, 'model', failMsg);
            await whatchimpClient.sendTextMessage(cleanPhone, failMsg);
            return { fromPhone: cleanPhone, userText };
          }
        } else {
          const noOrdersMsg =
            `ℹ️ *Línea Directa de Administración FUTURA*\n\n` +
            `No hay pagos pendientes de aprobación en este momento.\n\n` +
            `Escribe *PENDIENTES* para revisar órdenes o *MENU* para interactuar como usuario.`;
          recordHistory(cleanPhone, 'model', noOrdersMsg);
          await whatchimpClient.sendTextMessage(cleanPhone, noOrdersMsg);
          return { fromPhone: cleanPhone, userText };
        }
      }

      // 2. Comando de RECHAZO: "Rechazar", "Rechazar ORD-1234"
      const rejectMatch = userText.trim().match(/^(rechazar|rechazado|anular|cancelar)(\s+(ORD-\w+|\d+))?$/i);
      if (rejectMatch) {
        const allOrders = whatsAppStore.getAllData().paymentOrders;
        const pendingOrders = allOrders.filter(o => o.status === 'PENDING_VERIFICATION');
        const targetParam = rejectMatch[2]?.trim();
        let orderToReject: any;
        if (targetParam) {
          orderToReject = allOrders.find(o =>
            o.id.toLowerCase() === targetParam.toLowerCase() ||
            o.id.toLowerCase().includes(targetParam.toLowerCase()) ||
            o.phone.includes(targetParam)
          );
        }
        if (!orderToReject && pendingOrders.length > 0) {
          orderToReject = pendingOrders[0];
        }

        if (orderToReject) {
          whatsAppStore.rejectPaymentOrder(orderToReject.id);
          const ownerRejectAck = `❌ *Orden ${orderToReject.id} marcada como RECHAZADA.* (Cliente: +${orderToReject.phone})`;
          recordHistory(cleanPhone, 'model', ownerRejectAck);
          await whatchimpClient.sendTextMessage(cleanPhone, ownerRejectAck);

          const clientRejectNotice =
            `⚠️ *Notificación sobre tu Reporte de Pago (Orden ${orderToReject.id}):*\n\n` +
            `La administración no pudo conciliar la referencia o comprobante enviado (*${orderToReject.reference}*).\n\n` +
            `Por favor, verifica el número de referencia bancaria o envía una nueva captura nítida escribiendo *PLANES*.`;
          try {
            await whatchimpClient.sendTextMessage(orderToReject.phone, clientRejectNotice);
          } catch (_) {}
          return { fromPhone: cleanPhone, userText };
        }
      }

      // 3. Comando de LISTAR PENDIENTES: "Pendientes", "Pagos", "Reportes"
      if (/^(pendientes|pagos|ordenes|reportes|status)$/i.test(userText.trim())) {
        const pending = whatsAppStore.getAllData().paymentOrders.filter(o => o.status === 'PENDING_VERIFICATION');
        if (pending.length === 0) {
          const emptyMsg = `✅ *Cero Pagos Pendientes:* No hay comprobantes pendientes por verificar en la cola.`;
          recordHistory(cleanPhone, 'model', emptyMsg);
          await whatchimpClient.sendTextMessage(cleanPhone, emptyMsg);
          return { fromPhone: cleanPhone, userText };
        }
        let listText = `📋 *PAGOS PENDIENTES DE VERIFICACIÓN (${pending.length}):*\n\n`;
        for (const p of pending.slice(0, 5)) {
          listText += `• *Orden:* ${p.id}\n  - Cliente: ${p.name} (+${p.phone})\n  - Plan: ${p.item} ($${p.amountUsd})\n  - Ref: ${p.reference}\n  - Método: ${p.paymentMethod}\n${p.proofUrl ? `  - Comprobante: ${p.proofUrl}\n` : ''}\n`;
        }
        listText += `👉 Para aprobar la más reciente, escribe: *APROBADO*\n👉 Para una específica: *APROBAR [ORD-XXXX]*`;
        recordHistory(cleanPhone, 'model', listText);
        await whatchimpClient.sendTextMessage(cleanPhone, listText);
        return { fromPhone: cleanPhone, userText };
      }

      // 4. Comando de RESET/BORRAR CLIENTE O SISTEMA: "Borrar [telefono]", "Resetear [telefono]", "Borrar todos"
      const resetMatch = userText.trim().match(/^(borrar|resetear|reiniciar|eliminar|reset)(\s+(\+?\d+|todos|todo|clientes))?$/i);
      if (resetMatch) {
        const isAll = /todos|todo|clientes/i.test(resetMatch[2] || '');
        const target = (resetMatch[2] || '').trim().replace(/\D/g, '');
        if (isAll) {
          const res = whatsAppStore.resetAllProspects();
          sessions.clear();
          const allMsg = `🧹 *SISTEMA REINICIADO POR COMPLETO* ✅\n\nSe han eliminado ${res.count} clientes y sesiones de prueba. La base de datos ha quedado en 0 para nuevas pruebas limpias.`;
          recordHistory(cleanPhone, 'model', allMsg);
          await whatchimpClient.sendTextMessage(cleanPhone, allMsg);
          return { fromPhone: cleanPhone, userText };
        } else if (target) {
          whatsAppStore.resetUserCompletely(target);
          sessions.delete(target);
          const tgtMsg = `🧹 *CLIENTE REINICIADO DESDE CERO* ✅\n\nEl cliente +${target} ha sido eliminado por completo del sistema. Su historial, sesiones y estado han quedado en 0 para volver a probar desde cero.`;
          recordHistory(cleanPhone, 'model', tgtMsg);
          await whatchimpClient.sendTextMessage(cleanPhone, tgtMsg);
          return { fromPhone: cleanPhone, userText };
        }
      }
    }

    let user = whatsAppStore.getUser(cleanPhone);
    if (!user) {
      whatsAppStore.saveUser({
        phone: cleanPhone,
        name: senderName && senderName !== 'Emprendedor' ? senderName : 'Emprendedor',
        plan: 'PROSPECTO',
        credits: 0,
        hasWebMembership: false,
        isVerified: false,
        linkedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      user = whatsAppStore.getUser(cleanPhone)!;
    } else {
      // Si el usuario tenía nombres residuales o de prueba
      if (user.name && /llano market/i.test(user.name)) {
        user.name = senderName && senderName !== 'Emprendedor' ? senderName : 'Emprendedor';
        user.plan = 'PROSPECTO';
        user.credits = 0;
        user.hasWebMembership = false;
        user.isVerified = false;
        user.trialUsed = false;
        whatsAppStore.saveUser(user);
      } else if (senderName && senderName !== 'Emprendedor' && (!user.name || user.name === 'Emprendedor' || user.name === 'Prospecto' || user.name === 'Usuario Futura')) {
        user.name = senderName;
        whatsAppStore.saveUser(user);
      }
    }

    // Comando universal para que cualquier cliente pueda reiniciar su proceso desde 0
    if (/^(reiniciar|empezar de cero|volver a empezar|comenzar de nuevo|borrar todo|reset)$/i.test(userText.trim())) {
      whatsAppStore.resetTrialUser(cleanPhone, 0);
      sessions.delete(cleanPhone);
      const resetMsg =
        `✨ *¡Proceso Reiniciado con Éxito!* 🔄\n\n` +
        `Hemos limpiado tu sesión para que puedas comenzar de cero.\n\n` +
        `📸 *Para crear tu flyer:* Envíame directamente la foto de tu producto con el precio o promoción que deseas anunciar.\n` +
        `👉 O escribe *MENU* para ver todas tus opciones comerciales.`;
      recordHistory(cleanPhone, 'model', resetMsg);
      await whatchimpClient.sendTextMessage(cleanPhone, resetMsg);
      return { fromPhone: cleanPhone, userText };
    }

    const session = getSession(cleanPhone);
    console.log(`[FUTURA CONCIERGE] Mensaje de ${user.name} (${cleanPhone}) [Estado: ${session.state} | Tiene Imagen: ${!!incomingImageBuffer}]: "${userText}"`);

    // Auto-detección universal de correo si el usuario aún no tenía correo vinculado
    if (!user.email || !user.email.includes('@')) {
      const emailFound = userText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      if (emailFound && emailFound[0]) {
        const cleanEmail = emailFound[0].toLowerCase();
        user = whatsAppStore.linkUserEmail(cleanPhone, cleanEmail, senderName);
        console.log(`[AUTO UNIFICATION] 🔗 Email ${cleanEmail} vinculated for phone +${cleanPhone}`);
      }
    }

    // Registrar en historial
    recordHistory(cleanPhone, 'user', userText || (incomingImageBuffer ? '[Foto enviada]' : ''));

    // ──────────────────────────────────────────────────────────────
    // 0. PROCESAMIENTO MULTIMODAL DE IMÁGENES (FOTOS DE REFERENCIA, LOGOS Y CORRECCIONES)
    // ──────────────────────────────────────────────────────────────
    if (incomingImageBuffer) {
      await whatchimpClient.sendTextMessage(cleanPhone, `🔍 *Analizando tu imagen con visión artificial...* ⏳`);

      const analysis = await analyzeWhatsAppImage(
        incomingImageBuffer,
        incomingImageMime,
        userText,
        user,
        session.lastGeneratedConcept || user.lastRenderUrl,
        session.history
      );

      // CASO 0: COMPROBANTE O CAPTURA DE PAGO (PAGO MÓVIL / BINANCE)
      const isPaymentText = /pago|pagomovil|pago\s*m[oó]vil|transferencia|captura|comprobante|voucher|referencia|ref:?|banco|bdv|bcv|binance|usdt|dep[oó]sito|pagad[oa]|consignar|consigno/i.test(userText);
      const isPaymentReceipt = Boolean(analysis.isPaymentReceipt) || (isPaymentText && incomingImageBuffer) || (session.state === 'AWAITING_PAYMENT_REF');

      if (isPaymentReceipt) {
        const photoId = registerTempPhotoBuffer(incomingImageBuffer, incomingImageMime);
        const baseUrl = process.env.PUBLIC_URL || process.env.APP_URL || 'https://futura.com.ve';
        const proofUrl = `${baseUrl}/api/temp-photo/${photoId}`;

        const detectedRef = analysis.paymentDetails?.referenceNumber || userText.match(/\b\d{4,12}\b/)?.[0] || 'Captura Adjunta';
        const isBinance = /binance|usdt/i.test(userText + ' ' + (analysis.paymentDetails?.bankOrPlatform || ''));
        const paymentMethod = isBinance ? 'BINANCE_USDT' : 'PAGO_MOVIL';

        let planItem = session.pendingItem;
        let amountUsd = session.pendingAmount;

        if (!planItem) {
          if (/agency/i.test(userText)) {
            planItem = 'Membresía PLAN AGENCY';
            amountUsd = 45;
          } else if (/pro/i.test(userText)) {
            planItem = 'Membresía PLAN PRO';
            amountUsd = 22;
          } else if (/pilot/i.test(userText)) {
            planItem = 'Membresía PLAN PILOT';
            amountUsd = 10;
          } else if (/lite/i.test(userText)) {
            planItem = 'Membresía FUTURA LITE';
            amountUsd = 10;
          } else if (/recarga|cr[eé]ditos/i.test(userText)) {
            planItem = 'Recarga de Créditos FUTURA';
            amountUsd = 10;
          } else {
            planItem = user.plan === 'PROSPECTO' ? 'Membresía FUTURA LITE' : 'Membresía FUTURA';
            amountUsd = 10;
          }
        }

        const dollarMatch = userText.match(/\$(\d+)/);
        if (dollarMatch && dollarMatch[1]) {
          amountUsd = parseInt(dollarMatch[1], 10);
        }

        // Auto link email from message if present
        const emailMatch = userText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
        if (emailMatch && emailMatch[0]) {
          user.email = emailMatch[0].toLowerCase();
          whatsAppStore.linkUserEmail(cleanPhone, user.email, user.name);
        }

        const order = whatsAppStore.createPaymentOrder(
          cleanPhone,
          user.name,
          planItem,
          amountUsd,
          detectedRef,
          paymentMethod,
          proofUrl,
          user.email
        );
        setSessionState(cleanPhone, 'IDLE');

        // Enviar captura y detalles de orden de inmediato al dueño (0412-9486239 -> 584129486239)
        const ownerNotice =
          `🚨 *¡NUEVO COMPROBANTE DE PAGO RECIBIDO!* 💰\n\n` +
          `• *Orden:* ${order.id}\n` +
          `• *Cliente:* ${user.name}\n` +
          `• *Teléfono:* +${cleanPhone}\n` +
          `• *Correo:* ${user.email || 'No especificado'}\n` +
          `• *Plan:* ${order.item} ($${order.amountUsd} USD)\n` +
          `• *Método:* ${order.paymentMethod}\n` +
          `• *Referencia detectada:* ${order.reference}\n` +
          (analysis.paymentDetails?.amount ? `• *Monto comprobante:* ${analysis.paymentDetails.amount}\n` : '') +
          (analysis.paymentDetails?.bankOrPlatform ? `• *Banco:* ${analysis.paymentDetails.bankOrPlatform}\n` : '') +
          `\n⚡ *Para APROBAR inmediatamente responde:* \n` +
          `👉 *APROBADO* (o *APROBAR ${order.id}*)`;

        try {
          await whatchimpClient.sendImageMessage(OWNER_PHONE, proofUrl, ownerNotice);
        } catch (ownerErr) {
          console.error('[FORWARD TO OWNER ERROR]', ownerErr);
          await whatchimpClient.sendTextMessage(OWNER_PHONE, ownerNotice + `\n\n📎 Enlace de captura: ${proofUrl}`);
        }

        const clientConfirm =
          `🎉 *¡Comprobante de Pago Recibido con Éxito!* 🧾✨\n\n` +
          `• *Orden ID:* ${order.id}\n` +
          `• *Plan Solicitado:* ${order.item} ($${order.amountUsd} USD)\n` +
          (user.email ? `• *Cuenta Web:* ${user.email}\n` : '') +
          `• *Referencia:* ${order.reference}\n` +
          `• *Estado:* Remitido a Dirección Ejecutiva ✅\n\n` +
          `Tu comprobante ha sido recibido en FUTURA y enviado a la administración para su validación inmediata.\n\n` +
          `En breves minutos recibirás la confirmación por este mismo chat y tus créditos quedarán habilitados. ¡Gracias por confiar en FUTURA! 🚀`;

        recordHistory(cleanPhone, 'model', clientConfirm);
        await whatchimpClient.sendTextMessage(cleanPhone, clientConfirm);
        return { fromPhone: cleanPhone, userText, hasImage: true };
      }

      // CASO ESPECIAL: Cliente en estado AWAITING_LOGO_CHOICE envía una imagen (Logo o Patrocinante)
      if (session.state === 'AWAITING_LOGO_CHOICE') {
        const photoId = registerTempPhotoBuffer(incomingImageBuffer, incomingImageMime);
        const baseUrl = process.env.PUBLIC_URL || process.env.APP_URL || 'https://futura.com.ve';
        const uploadedLogoUrl = `${baseUrl}/api/temp-photo/${photoId}.png`;

        if (!user.brandLogoUrl) {
          user.brandLogoUrl = uploadedLogoUrl;
        } else {
          if (!user.sponsors) user.sponsors = [];
          user.sponsors.push(uploadedLogoUrl);
          if (user.sponsors.length > 5) user.sponsors = user.sponsors.slice(-5);
        }
        whatsAppStore.saveUser(user);

        const flyerUrlToUse = session.lastCleanFlyerUrl || user.lastCleanFlyerUrl || user.lastRenderUrl;
        if (flyerUrlToUse) {
          await whatchimpClient.sendTextMessage(cleanPhone, `🎨 *Estampando imagen en tu flyer...* ⏳`);
          try {
            const resp = await fetch(flyerUrlToUse);
            if (resp.ok) {
              const cleanBuf = Buffer.from(await resp.arrayBuffer());
              let composedBuf = await composeLogoOnFlyerSharp(cleanBuf, user.brandLogoUrl, {
                position: 'top-center',
                size: 'S',
                container: 'none',
                sponsors: user.sponsors
              });
              const isMember = whatsAppStore.isMember(user) || (user.credits > 0);
              if (!isMember) composedBuf = await applyFuturaWatermark(composedBuf);
              const newPhotoId = registerTempPhotoBuffer(composedBuf, 'image/png');
              const newFlyerUrl = `${baseUrl}/api/temp-photo/${newPhotoId}.png`;
              user.lastRenderUrl = newFlyerUrl;
              whatsAppStore.saveUser(user);
              setSessionState(cleanPhone, 'IDLE');

              const doneMsg =
                `✨ *¡Logo / Patrocinante aplicado exitosamente!* 🎯🔥\n\n` +
                `📥 *Enlace de descarga:* ${newFlyerUrl}\n\n` +
                `Escribe *COPY* para redactar tu texto publicitario o *DISEÑAR* para un nuevo afiche.`;
              recordHistory(cleanPhone, 'model', doneMsg);
              await whatchimpClient.sendImageMessage(cleanPhone, newFlyerUrl, doneMsg);
              return { fromPhone: cleanPhone, userText, hasImage: true };
            }
          } catch (compErr) {
            console.warn('[IMAGE LOGO CHOICE ERROR]', compErr);
          }
        }
      }

      const hasCommercialFlyerIntent = /(quiero|hazme|crear|diseña|hacer|generar|solicito).*(flyer|publicidad|anuncio|diseño)|promocionando|promocion|promo|precio|\$|\d+\$|vendo|vender/i.test(userText);
      const isExplicitLogoText = /^(aqu[ií]\s+(?:est[aá]|te\s+env[ií]o|va)\s+(?:mi\s+)?logo|mi\s+logo|cambiar\s+logo|subir\s+logo|este\s+es\s+el\s+logo|logo\s+oficial)/i.test(userText.trim());

      // CASO A: Es un LOGO corporativo o contiene Marca detectada (SOLO si no es flyer y el cliente no tiene logo o lo pide explícitamente)
      if (!hasCommercialFlyerIntent && (isExplicitLogoText || (!user.brandLogoUrl && (analysis.isLogo || /logo|isotipo|marca/i.test(userText))))) {
        const photoId = registerTempPhotoBuffer(incomingImageBuffer, incomingImageMime);
        const baseUrl = process.env.PUBLIC_URL || process.env.APP_URL || 'https://futura.com.ve';
        const logoUrl = `${baseUrl}/api/temp-photo/${photoId}`;

        user.brandLogoUrl = logoUrl;
        user.prefersNoLogo = false; // El cliente proporcionó su logo oficial
        
        if (analysis.extractedBrandName && analysis.extractedBrandName.trim().length >= 2) {
          user.brandName = analysis.extractedBrandName.trim().toUpperCase();
        }
        if (analysis.targetNiche && (!user.niche || user.niche === 'Comercio General')) {
          user.niche = analysis.targetNiche;
        }
        whatsAppStore.saveUser(user);

        if (!session.briefing) session.briefing = {};
        if (user.brandName) session.briefing.brandName = user.brandName;
        if (user.niche) session.briefing.niche = user.niche;
        session.briefing.hasLogo = true;

        const brandDisplay = user.brandName ? `*${user.brandName}*` : 'tu marca';
        const logoReply =
          `✨ *¡Logotipo de ${brandDisplay} Reconocido y Registrado con Éxito!* 🎨🏛️\n\n` +
          `He identificado el nombre de tu marca (${brandDisplay}) y guardado su logotipo oficial en tu Bóveda de Marca en la nube.\n\n` +
          (analysis.logoColors && analysis.logoColors.length > 0 ? `🎨 *Paleta detectada:* ${analysis.logoColors.join(', ')}\n` : '') +
          `A partir de este momento, todas tus piezas publicitarias (Flyers 8K, Mockups 3D) integrarán automáticamente tu logotipo en la cabecera limpia y respetarán tus colores de marca.\n\n` +
          `📸 *Siguiente paso:* Puedes enviarme fotos de tus productos reales o decirme qué oferta o producto deseas promocionar para crear tu flyer comercial.\n\n` +
          `💡 _(Si no dominas términos de diseño, no te preocupes: cuéntamelo en tus propias palabras y yo me encargo de la dirección de arte publicitaria)._`;

        recordHistory(cleanPhone, 'model', logoReply);
        await whatchimpClient.sendTextMessage(cleanPhone, logoReply);
        return;
      }

      // CASO B: Es una CORRECCIÓN explícita de un diseño anterior por imagen (NUNCA si el cliente pide flyer o muestra un producto)
      if (!hasCommercialFlyerIntent && !analysis.isProductPhoto && (analysis.isCorrection || (/cambia|ajusta|corrige|otra version/i.test(userText) && !/precio/i.test(userText)))) {
        const isMember = whatsAppStore.isMember(user) || (user.credits > 0);
        const photoId = registerTempPhotoBuffer(incomingImageBuffer, incomingImageMime);
        const baseUrl = process.env.PUBLIC_URL || process.env.APP_URL || 'https://futura.com.ve';
        const photoUrl = `${baseUrl}/api/temp-photo/${photoId}`;

        user.lastPhotoUrl = photoUrl;
        user.lastPhotoSubject = analysis.productOrSubject;
        whatsAppStore.saveUser(user);

        const conceptSummary = analysis.creativeSummary || analysis.productOrSubject || 'Ajuste de flyer comercial';
        setSessionState(cleanPhone, isMember ? 'AWAITING_RENDER_AUTH' : 'AWAITING_TRIAL_RENDER_AUTH', {
          pendingConcept: conceptSummary,
          pendingPrompt: analysis.suggestedPrompt,
          pendingAspectRatio: '4:5',
          lastPhotoSubject: analysis.productOrSubject,
          lastPhotoUrl: photoUrl
        });

        const correctionReply =
          `🎯 *Ajuste y Corrección de Diseño Identificado:*\n\n` +
          `${analysis.adviceForUser}\n\n` +
          `📋 *Detalles del ajuste:* ${analysis.creativeSummary || conceptSummary}\n` +
          `📐 *Formato:* Flyer Comercial Ultra HD 8K (4:5 Feed).\n\n` +
          (isMember
            ? `⚡ *Consumo:* 1 Crédito (Saldo disponible: ${user.credits} créditos).\n\n👉 Responde *SI* o *AUTORIZAR* para procesar tu nueva versión.`
            : `👉 Responde *SI* o *AUTORIZAR* para generar tu versión corregida.`);

        recordHistory(cleanPhone, 'model', correctionReply);
        await whatchimpClient.sendTextMessage(cleanPhone, correctionReply);
        return;
      }

      // CASO C: FOTO DE PRODUCTO REAL O FLYER PUBLICITARIO COMERCIAL
      const isMember = whatsAppStore.isMember(user) || (user.credits > 0);
      const trialCheck = whatsAppStore.isTrialConsumed(cleanPhone, user.email);

      const photoId = registerTempPhotoBuffer(incomingImageBuffer, incomingImageMime);
      const baseUrl = process.env.PUBLIC_URL || process.env.APP_URL || 'https://futura.com.ve';
      const photoUrl = `${baseUrl}/api/temp-photo/${photoId}`;

      user.lastPhotoUrl = photoUrl;
      user.lastPhotoSubject = analysis.productOrSubject;
      whatsAppStore.saveUser(user);

      session.briefing = {
        ...(session.briefing || {}),
        assetType: 'FLYER',
        hasProductPhoto: true,
        referencePhotoUrl: photoUrl,
        productOrSubject: analysis.productOrSubject,
        headline: analysis.suggestedHeadline || 'NUEVA COLECCIÓN',
        offerOrHook: analysis.productOrSubject,
        aspectRatio: '4:5',
        productLines: analysis.extractedPrice ? [`${analysis.productOrSubject}: ${analysis.extractedPrice}`] : [analysis.productOrSubject]
      };

      const conceptSummary = `${analysis.productOrSubject}${analysis.extractedPrice ? ` - ${analysis.extractedPrice}` : ''}`;
      session.pendingConcept = conceptSummary;
      session.pendingPrompt = analysis.suggestedPrompt;
      session.pendingAspectRatio = '4:5';

      setSessionState(cleanPhone, 'AWAITING_BRIEFING', {
        pendingConcept: conceptSummary,
        pendingPrompt: analysis.suggestedPrompt,
        briefing: session.briefing,
        pendingAspectRatio: '4:5'
      });

      const colorsDetected = (analysis.productColors && analysis.productColors.length > 0)
        ? `• *Colores detectados:* ${analysis.productColors.join(', ')}\n`
        : '';

      const photoAck =
        `📸 *Foto de tu producto agregada a tu sesión* ✅\n\n` +
        `• *Producto:* ${analysis.productOrSubject}\n` +
        colorsDetected +
        (analysis.extractedPrice ? `• *Precio:* ${analysis.extractedPrice}\n` : '') +
        (user.brandName ? `• *Marca vinculada:* ${user.brandName}\n` : '') +
        `\n¿Deseas adjuntar alguna otra foto o detalle adicional? (Si ya está todo listo, responde *MÁS NADA* o *LISTO* para formular tu propuesta de diseño publicitario 8K).`;

      recordHistory(cleanPhone, 'model', photoAck);
      await whatchimpClient.sendTextMessage(cleanPhone, photoAck);
      return { fromPhone: cleanPhone, userText, hasImage: true };

      // Si es prospecto pero aún tiene su muestra gratuita
      if (!trialCheck.consumed) {
        setSessionState(cleanPhone, 'AWAITING_TRIAL_RENDER_AUTH', {
          pendingConcept: conceptSummary,
          pendingPrompt: analysis.suggestedPrompt,
          briefing: session.briefing,
          pendingAspectRatio: '4:5'
        });

        const colorsText = (analysis.productColors && analysis.productColors.length > 0)
          ? `• *Colores Detectados en Prenda:* ${analysis.productColors.join(', ')} 🎨\n`
          : '';
        const priceText = analysis.extractedPrice
          ? `• *Precio Promocional:* *${analysis.extractedPrice}* 🏷️\n`
          : '';
        const logoText = user.brandLogoUrl
          ? `• *Logotipo Oficial:* Se integrará en la cabecera limpia de tu flyer ✅\n`
          : '';

        const trialProposal =
          `📸 *¡Dirección de Arte de tu Muestra Definida!* 🎨✨\n\n` +
          `${analysis.adviceForUser}\n\n` +
          `📋 *Ficha Publicitaria Estructurada:*\n` +
          `• *Producto:* ${analysis.productOrSubject}\n` +
          colorsText +
          priceText +
          logoText +
          `• *Formato Publicitario:* *4:5 Vertical Feed* 📱 (Recomendado por FUTURA para máxima atención).\n\n` +
          `🎁 *Costo:* 0 Créditos (Muestra de Cortesía con Marca de Agua Central FUTURA).\n\n` +
          `👉 ¿En qué tamaño lo prefieres? Responde *4:5*, *1:1* o *9:16* (o responde *SI* o *AUTORIZAR* para renderizar en 4:5 recomendado).`;

        recordHistory(cleanPhone, 'model', trialProposal);
        await whatchimpClient.sendTextMessage(cleanPhone, trialProposal);
        return;
      }

      // Si ya consumió la muestra gratuita
      const planRequired =
        `📸 *¡Excelente fotografía de tu producto!*\n\n` +
        `${analysis.adviceForUser}\n\n` +
        `🔒 Tu muestra gratuita de cortesía ya fue consumida anteriormente.\n\n` +
        `Para generar este flyer comercial en calidad 8K con FUTURA 2.5 y sin marca de agua, adquiere una de nuestras membresías oficiales:\n\n` +
        `• *FUTURA LITE ($10 USD/mes):* 15 Renders en WhatsApp + Asesoría y Copys incluidos.\n` +
        `• *PLAN PILOT ($10 USD/mes):* 25 Renders + Suite Web completa.\n` +
        `• *PLAN PRO ($22 USD/mes):* 70 Renders + Mockups 3D.\n` +
        `• *PLAN AGENCY ($45 USD/mes):* 150 Renders + Manual de Marca formal.\n\n` +
        `👉 Escribe *PLANES* (o 3) para ver las coordenadas de activación en Dólares ($ USD) o Bolívares a Tasa Oficial BCV.`;

      recordHistory(cleanPhone, 'model', planRequired);
      await whatchimpClient.sendTextMessage(cleanPhone, planRequired);
      return;
    }

    // ──────────────────────────────────────────────────────────────
    // 0.05 ONBOARDING EJECUTIVO PARA NUEVA EMPRESA / CARGA DE MATERIAL
    // ──────────────────────────────────────────────────────────────
    const isNewCompanyOrMaterial = /^(empresa\s*nueva|negocio\s*nuevo|compañ[ií]a\s*nueva|nuevo\s*negocio|nueva\s*empresa|nueva\s*marca|cargar\s*material|subir\s*material|empezar\s*mi\s*empresa|comenzar\s*mi\s*empresa)/i.test(userText.trim()) ||
      (/\b(empresa\s*nueva|negocio\s*nuevo|compañ[ií]a\s*nueva|cargar\s*todo\s*mi\s*material|subir\s*fotos\s*de\s*mi\s*empresa|somos\s*una\s*empresa|somos\s*un\s*negocio)\b/i.test(userText.trim()));

    if (isNewCompanyOrMaterial) {
      setSessionState(cleanPhone, 'AWAITING_BRIEFING', { briefing: { isNewCompany: true } });
      const welcomeCompany =
        `🚀 *¡BIENVENIDOS A FUTURA CREATIVE SUITE!* 🎨✨\n\n` +
        `¡Qué gran paso para tu empresa! Estás en la plataforma oficial de inteligencia creativa y producción publicitaria (+58 422-0596313).\n\n` +
        `Aquí no necesitas saber términos técnicos de diseño gráfico ni palabras complicadas: yo te conduzco paso a paso en todo el proceso de producción publicitaria.\n\n` +
        `📋 *Así trabajamos juntos:* \n` +
        `1️⃣ *Carga de Material:* Envíame por aquí mismo tu logotipo (si ya tienes uno), fotos de tus productos reales o referencias. Nuestro sistema multimodal los guarda automáticamente en tu Bóveda de Marca en la nube.\n` +
        `2️⃣ *Dirección Creativa Guiada (Sin vacíos ni complicaciones):* Cuéntame qué ofreces. Si no sabes qué textos usar, yo te formularé opciones vendedoras con ofertas, titulares y estilos adaptados a tu nicho.\n` +
        `3️⃣ *Renderizado de Alta Resolución:* Generamos tus piezas (Logos vectoriales, Flyers para Feed de Instagram 4:5, Historias 9:16 o Mockups 3D) en calidad Ultra HD con IA.\n` +
        `4️⃣ *Nube Compartida Omnicanal:* Todo queda sincronizado en tiempo real tanto en este WhatsApp como en tu panel web en *https://futura.com.ve*.\n\n` +
        `👉 *Para iniciar ahora mismo con tu empresa:*\n` +
        `• Envíame el *nombre de tu empresa* y qué productos o servicios ofreces.\n` +
        `• O *envíame una foto* de tu producto o tu logo para comenzar a trabajar de inmediato.`;

      recordHistory(cleanPhone, 'model', welcomeCompany);
      await whatchimpClient.sendTextMessage(cleanPhone, welcomeCompany);
      return;
    }

    // ── GESTIÓN DE CUOTA DE RESPETO (FAIR USE) POST-DOMINGO EN WHATSAPP ──
    const todayStr = new Date().toISOString().split('T')[0];
    if (user.lastResetDate !== todayStr) {
      user.dailyConsultsUsed = 0;
      user.lastResetDate = todayStr;
    }
    user.dailyConsultsUsed = (user.dailyConsultsUsed || 0) + 1;
    whatsAppStore.saveUser(user);

    const isMember = whatsAppStore.isMember(user) || (user.credits > 0);
    const DAILY_FAIR_LIMIT = isMember ? 100 : 25; // 25 consultas diarias gratis para prospectos tras el domingo

    if (!isPreLaunchPeriod() && !isMember && (user.dailyConsultsUsed > DAILY_FAIR_LIMIT)) {
      if (!/^(menu|1|2|3|4|cuenta|saldo|pagar|comprar|recargar|planes)$/i.test(userText.trim())) {
        const fairLimitMsg =
          `ℹ️ Has completado tu cuota de cortesía diaria de consultas gratuitas en WhatsApp (*${DAILY_FAIR_LIMIT} consultas*).\n\n` +
          `• Tu saldo de consultas se renovará automáticamente mañana a primera hora 🌅\n` +
          `• Para adquirir créditos de render o vincular tu cuenta web, escribe *PLANES* o visita *https://futura.com.ve*.`;
        recordHistory(cleanPhone, 'model', fairLimitMsg);
        await whatchimpClient.sendTextMessage(cleanPhone, fairLimitMsg);
        return;
      }
    }

    // ──────────────────────────────────────────────────────────────
    // 0. RESET UNIVERSAL CON LA PALABRA "SALIR" SOLA EN EL CHAT
    // ──────────────────────────────────────────────────────────────
    if (/^(salir|cancelar|reiniciar|reset|inicio|volver al inicio)$/i.test(userText.trim())) {
      setSessionState(cleanPhone, 'IDLE');
      session.briefing = {};
      session.pendingConcept = undefined;
      session.pendingPrompt = undefined;
      session.lastPhotoUrl = undefined;
      session.lastPhotoSubject = undefined;
      session.pendingAspectRatio = undefined;
      await sendWelcomeDivisionMenu(cleanPhone, user, '🔄 *Chat reiniciado correctamente.*');
      return;
    }

    // Detección previa de presentación / nombre personal y marca comercial
    const detectedNames = extractBrandNameFromText(userText, user.name);
    if (detectedNames?.clientRealName && (!user.clientRealName || user.clientRealName === 'Emprendedor')) {
      user.clientRealName = detectedNames.clientRealName;
      user.name = detectedNames.clientRealName;
      whatsAppStore.saveUser(user);
    }
    if (detectedNames?.brandName && (!user.brandName || detectedNames.brandName !== user.brandName)) {
      user.brandName = detectedNames.brandName.trim().toUpperCase();
      if (detectedNames.inferredNiche) user.niche = detectedNames.inferredNiche;
      whatsAppStore.saveUser(user);
      if (!session.briefing) session.briefing = {};
      session.briefing.brandName = user.brandName;
      if (user.niche) session.briefing.niche = user.niche;

      if (!/(flyer|logo|mockup|copy|promo|precio|\$|cuanto|quiero)/i.test(userText)) {
        const confirmBrandMsg =
          `✨ *¡Mucho gusto, ${user.clientRealName || user.name}!* 👋\n\n` +
          `He registrado exitosamente tu marca *${user.brandName}*${user.niche ? ` (${user.niche})` : ''} en tu Bóveda de Marca 🏛️\n\n` +
          (user.brandLogoUrl ? `• *Logotipo:* Registrado en Bóveda ✅\n\n` : `• *Logotipo:* Si ya tienes un logo, envíalo como foto o archivo por aquí para vincularlo a tus piezas publicitarias.\n\n`) +
          `¿Qué activo comercial deseas crear hoy para *${user.brandName}*?\n\n` +
          `1️⃣ *Flyer Comercial 8K:* Envíame la foto de tu producto o describe tu promo.\n` +
          `2️⃣ *Logotipo Canónico:* Si aún no tienes logo, te diseñamos 4 propuestas oficiales.\n` +
          `3️⃣ *Mockup 3D:* Modelado fotorrealista en empaques físicos.\n` +
          `4️⃣ *Copy Persuasivo:* Redacción de textos para redes (100% Gratis).`;

        recordHistory(cleanPhone, 'model', confirmBrandMsg);
        await whatchimpClient.sendTextMessage(cleanPhone, confirmBrandMsg);
        return;
      }
    }

    // ──────────────────────────────────────────────────────────────
    // 0.1 DETECCIÓN INTELIGENTE DE SALUDOS (SIN ASUMIR NOMBRE DE WHATSAPP)
    // ──────────────────────────────────────────────────────────────
    const greetingMatch = userText.trim().match(/^(hola|buen(as|os)(\s*(dias|días|tardes|noches))?|saludos|hey|hi|hello|que\s*tal|alo)[\s,!.¡?¿-]*(.*)$/i);
    const remainderText = greetingMatch ? (greetingMatch[5] || '').trim() : '';

    if (greetingMatch && remainderText.length > 2) {
      // El mensaje contiene una solicitud real tras el saludo (ej: "hola quiero un diseño de pizza")
      // Removemos el saludo para evaluar directamente el comando/briefing sin atrapar al usuario en el saludo
      console.log(`[GREETING STRIPPED] Removiendo prefijo de saludo. Mensaje substantivo a evaluar: "${remainderText}"`);
      userText = remainderText;
    } else if (greetingMatch) {
      // El mensaje es PURAMENTE un saludo ("hola", "buenas", etc.)
      const historyTurns = session.history || [];
      if (historyTurns.length > 1 && (user.brandName || user.clientRealName)) {
        const casualWarm = `¡Hola de nuevo! Dime, ¿qué diseñamos o redactamos en este momento?\n\n` +
          (user.brandName ? `• *Marca conectada:* *${user.brandName}*\n` : '') +
          (user.brandLogoUrl ? `• *Logotipo:* Registrado en Bóveda ✅\n\n` : '') +
          `📸 *Envía una foto* de tu producto para crear un flyer comercial.\n` +
          `✍️ O cuéntame tu idea directamente.`;
        recordHistory(cleanPhone, 'model', casualWarm);
        await whatchimpClient.sendTextMessage(cleanPhone, casualWarm);
        return;
      }
      // Si el usuario aún no tiene correo electrónico vinculado, darle la bienvenida productiva sin bloquear
      if (!user.email || !user.email.includes('@')) {
        setSessionState(cleanPhone, 'IDLE');
        const askEmailGreeting =
          `👋 ¡Hola! Te doy la bienvenida a *FUTURA*, tu Directora Creativa de Inteligencia Artificial 🚀✨\n\n` +
          `Estoy lista para diseñar tus *Flyers Comerciales 8K*, crear tu *Logotipo Canónico* o redactar tus *Copys de venta* al instante.\n\n` +
          `🎯 *¿Qué deseas crear hoy?*\n` +
          `• Cuéntame tu idea (ej: *"Quiero un logotipo para mi negocio"*, *"Quiero un flyer comercial"*).\n` +
          `• O envíame directamente una foto de tu producto o tu logo para comenzar a diseñar.\n\n` +
          `💡 _(Si ya tienes cuenta registrada en https://futura.com.ve, puedes escribir tu correo Gmail para unificar tu cuenta en cualquier momento)._`;
        recordHistory(cleanPhone, 'model', askEmailGreeting);
        await whatchimpClient.sendTextMessage(cleanPhone, askEmailGreeting);
        return;
      }

      const warmGreeting =
        `👋 ¡Hola! Te doy la bienvenida a *FUTURA*, tu Directora Creativa de Inteligencia Artificial para marcas y comercios 🚀\n\n` +
        `Para iniciar con máxima precisión y entregarte el mejor diseño:\n` +
        `1️⃣ ¿Cuál es tu nombre personal?\n` +
        `2️⃣ ¿Y qué producto, servicio o logotipo deseas crear hoy?\n\n` +
        `📸 *(También puedes enviarme directamente la foto o archivo de tu logotipo por aquí para registrarlo en tu Bóveda, o fotos de tus productos para crear tu primer diseño)*.`;

      recordHistory(cleanPhone, 'model', warmGreeting);
      await whatchimpClient.sendTextMessage(cleanPhone, warmGreeting);
      return;
    }

    // ──────────────────────────────────────────────────────────────
    // 1. COMANDO UNIVERSAL DE MENÚ / OPCIONES
    // ──────────────────────────────────────────────────────────────
    if (/^(menu|opciones|opcion|ayuda|help|start)$/i.test(userText.trim())) {
      setSessionState(cleanPhone, 'IDLE');
      await sendWelcomeDivisionMenu(cleanPhone, user);
      return;
    }

    // ──────────────────────────────────────────────────────────────
    // 2. MÁQUINA DE ESTADOS RESILIENTE (NO BLOQUEANTE)
    // ──────────────────────────────────────────────────────────────

    // ── ESTADO 1: Esperando Correo Electrónico para Vincular Cuenta ──
    if (session.state === 'AWAITING_EMAIL_LINK') {
      const emailMatch = userText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      if (!emailMatch) {
        // Si el usuario habla de diseñar, crear logo, o dice "no tengo", etc., NO bloquearlo en el estado de email:
        const bypassEmail = 
          /^(no|no tengo|luego|despu[eé]s|cancelar|salir|omitir|pasar|ahora no|despues vinculo)/i.test(userText.trim()) ||
          /\b(?:logo|logotipo|isotipo|flyer|diseñ|publicidad|crear|quiero|mi nombre|navideñ|promo|empaque|mockup)\b/i.test(userText);

        if (bypassEmail) {
          setSessionState(cleanPhone, 'IDLE');
          console.log(`[EMAIL BYPASS] Sesión liberada a IDLE para atender solicitud directa: "${userText}"`);
        } else {
          const isQuestion = /\?|como|precio|costo|cuanto|porque|para que/i.test(userText) || userText.length > 20;
          if (isQuestion) {
            const ans = await answerConversationalQuestionInState(
              cleanPhone,
              user.name,
              userText,
              'vinculación de cuenta',
              'Para poder sincronizar tus créditos y diseños con la plataforma web, por favor escríbeme tu *correo electrónico* registrado (ej: usuario@gmail.com) o cuéntame qué deseas diseñar.'
            );
            recordHistory(cleanPhone, 'model', ans);
            await whatchimpClient.sendTextMessage(cleanPhone, ans);
            return;
          }

          const reply = '💡 Para unificar tu cuenta web por favor escribe tu *correo Gmail* (ej: tu-negocio@gmail.com) o cuéntame qué deseas diseñar hoy.';
          recordHistory(cleanPhone, 'model', reply);
          await whatchimpClient.sendTextMessage(cleanPhone, reply);
          return;
        }
      } else {
        const cleanEmail = emailMatch[0].toLowerCase();
        user = whatsAppStore.linkUserEmail(cleanPhone, cleanEmail, senderName);
        setSessionState(cleanPhone, 'IDLE');

        const linkedReply =
          `🎉 *¡Cuenta Unificada con Éxito!* ✅\n\n` +
          `• *Titular:* ${user.name}\n` +
          `• *Teléfono:* +${cleanPhone}\n` +
          `• *Correo oficial:* ${user.email}\n` +
          `• *Estado:* Bóveda de Marca sincronizada con https://futura.com.ve ☁️\n\n` +
          `¿Qué activo comercial deseas crear hoy? Escribe *DISEÑAR*, envíame fotos o cuéntame tu idea.`;

        recordHistory(cleanPhone, 'model', linkedReply);
        await whatchimpClient.sendTextMessage(cleanPhone, linkedReply);
      }
    }

    // ── ESTADO: Personalización de Logo en Flyer (Micro-estudio WhatsApp) ──
    if (session.state === 'AWAITING_LOGO_CHOICE') {
      const cleanTarget = userText.trim().toLowerCase();
      const isOption1 = /^(1|uno|limpio|sin logo|ninguno|dejar limpio|as[íi] est[aá] bien|listo|no)$/i.test(cleanTarget);
      const isOption2 = /^(2|dos|arriba centro|centro arriba|arriba al centro|arriba en el centro)$/i.test(cleanTarget);
      const isOption3 = /^(3|tres|arriba izq|arriba izquierda|arriba a la izquierda|izquierda)$/i.test(cleanTarget);
      const isOption4 = /^(4|cuatro|arriba der|arriba derecha|arriba a la derecha|derecha)$/i.test(cleanTarget);
      const isOption5 = /^(5|cinco|abajo centro|abajo al centro|abajo en el centro|abajo)$/i.test(cleanTarget);

      if (isOption1) {
        setSessionState(cleanPhone, 'IDLE');
        const reply =
          `✨ *¡Excelente! Tu flyer se mantendrá 100% limpio y tipográfico.* 🎯\n\n` +
          `• Para generar el texto publicitario para tus redes, escribe: *COPY*.\n` +
          `• Para diseñar otro flyer o producto, escribe: *DISEÑAR*.`;
        recordHistory(cleanPhone, 'model', reply);
        await whatchimpClient.sendTextMessage(cleanPhone, reply);
        return { fromPhone: cleanPhone, userText };
      }

      if (isOption2 || isOption3 || isOption4 || isOption5) {
        let position: 'top-center' | 'top-left' | 'top-right' | 'bottom-center' = 'top-center';
        let posLabel = 'Arriba al Centro';
        if (isOption3) { position = 'top-left'; posLabel = 'Arriba a la Izquierda'; }
        else if (isOption4) { position = 'top-right'; posLabel = 'Arriba a la Derecha'; }
        else if (isOption5) { position = 'bottom-center'; posLabel = 'Abajo al Centro'; }

        if (!user.brandLogoUrl) {
          const askLogo =
            `📸 *Para estampar tu logo en ${posLabel}:*\n\n` +
            `Por favor envíame en este momento la *imagen de tu logotipo* (o foto clara) y lo aplicaremos de inmediato en tu diseño.`;
          recordHistory(cleanPhone, 'model', askLogo);
          await whatchimpClient.sendTextMessage(cleanPhone, askLogo);
          return { fromPhone: cleanPhone, userText };
        }

        const flyerUrlToUse = session.lastCleanFlyerUrl || user.lastCleanFlyerUrl || user.lastRenderUrl;
        if (!flyerUrlToUse) {
          setSessionState(cleanPhone, 'IDLE');
          await whatchimpClient.sendTextMessage(cleanPhone, '⚠️ No se encontró el flyer base previo. Escribe *DISEÑAR* para crear uno nuevo.');
          return { fromPhone: cleanPhone, userText };
        }

        await whatchimpClient.sendTextMessage(cleanPhone, `🎨 *Estampando tu logo en posición ${posLabel}...* ⏳`);

        try {
          const resp = await fetch(flyerUrlToUse);
          if (!resp.ok) throw new Error('No se pudo descargar flyer');
          const cleanBuf = Buffer.from(await resp.arrayBuffer());

          let composedBuf = await composeLogoOnFlyerSharp(cleanBuf, user.brandLogoUrl, {
            position,
            size: 'S',
            container: 'none',
            sponsors: user.sponsors
          });

          const isMember = whatsAppStore.isMember(user) || (user.credits > 0);
          if (!isMember) {
            composedBuf = await applyFuturaWatermark(composedBuf);
          }

          const photoId = registerTempPhotoBuffer(composedBuf, 'image/png');
          const baseUrl = process.env.PUBLIC_URL || process.env.APP_URL || 'https://futura.com.ve';
          const newFlyerUrl = `${baseUrl}/api/temp-photo/${photoId}.png`;

          user.lastRenderUrl = newFlyerUrl;
          whatsAppStore.saveUser(user);
          setSessionState(cleanPhone, 'IDLE');

          const successCustom =
            `✨ *¡Tu Flyer con Logotipo Integrado está listo!* 🎯🔥\n\n` +
            `• *Posición:* ${posLabel}\n` +
            `📥 *Enlace de descarga:* ${newFlyerUrl}\n\n` +
            `✍️ Escribe *COPY* para redactar tu texto publicitario o *DISEÑAR* para un nuevo afiche.`;

          recordHistory(cleanPhone, 'model', successCustom);
          await whatchimpClient.sendImageMessage(cleanPhone, newFlyerUrl, successCustom);
          return { fromPhone: cleanPhone, userText };
        } catch (compErr: any) {
          console.warn('[LOGO CHOICE COMPOSE ERROR]', compErr);
          setSessionState(cleanPhone, 'IDLE');
          await whatchimpClient.sendTextMessage(cleanPhone, '⚠️ Ocurrió un inconveniente al estampar el logo. Tu flyer limpio sigue disponible arriba.');
          return { fromPhone: cleanPhone, userText };
        }
      }
    }

    // ── ESTADO: Autorización de Render (1 Crédito / Muestra) o Respuesta Afirmativa del Cliente ──
    const isAffirmative = /^(si|s[íi]|autorizar|confirmar|proceder|dale|ok|adelante|generar|hazlo|listo|procede|de acuerdo|generalo|arranca)[\s!.]*$/i.test(userText.trim());
    const isRenderAuthState = session.state === 'AWAITING_RENDER_AUTH' || session.state === 'AWAITING_TRIAL_RENDER_AUTH';

    if (isAffirmative || isRenderAuthState) {
      if (isAffirmative) {
        // 1. Extraer o reconstruir el concepto a renderizar
        let concept = 
          session.pendingConcept || 
          user.pendingConcept || 
          session.briefing?.offerOrHook || 
          session.briefing?.briefingSummary || 
          user.lastPhotoSubject;

        let promptToRun = 
          session.pendingPrompt || 
          user.pendingPrompt;

        // Si no estaban en variables de sesión directa, escanear el historial reciente
        if (!concept) {
          const hist = (session.history && session.history.length > 0) ? session.history : (user.history || []);
          const lastModelBriefing = hist.slice().reverse().find(h => h.role === 'model' && (h.text.includes('Dirección de Arte') || h.text.includes('Concepto') || h.text.includes('Propuesta') || h.text.includes('formato') || h.text.includes('flyer') || h.text.includes('Ficha Publicitaria')));
          if (lastModelBriefing) {
            const matchConcept = lastModelBriefing.text.match(/(?:Concepto|Producto|trata de|para|Propuesta):?\s*\*?([^\n*]+)/i);
            if (matchConcept) concept = matchConcept[1].trim();
          }
          if (!concept) {
            const lastUserWords = hist.filter(h => h.role === 'user' && !/^(si|s[íi]|ok|dale|4:5|1:1|9:16|autorizar|hazlo)/i.test(h.text)).slice(-2).map(h => h.text).join(' ');
            if (lastUserWords.length > 3) concept = lastUserWords;
          }
        }

        // Si aún no hay concepto pero el cliente subió una foto previamente
        if (!concept && (user.lastPhotoSubject || user.lastPhotoUrl)) {
          concept = user.lastPhotoSubject || 'Producto comercial de alta gama';
        }

        // Si aún no hay concepto pero el usuario tiene un nombre comercial registrado (ej: Ari Shop Importaciones)
        if (!concept && user.name && !/^(emprendedor|prospecto|usuario|cliente)$/i.test(user.name.trim())) {
          concept = `Publicidad Comercial de Alta Gama para ${user.name}`;
        }

        // Si después de toda la búsqueda no hay absolutamente NINGÚN concepto
        if (!concept) {
          const askConceptDirectly =
            `🎨 *¡Listo para diseñar tu flyer comercial, ${user.name}!* 🚀\n\n` +
            `📸 *Por favor envíame una foto de tu producto real* (o indícame qué prenda, producto o precio deseas anunciar).\n\n` +
            `Con esa información estructuro tu flyer publicitario en calidad Ultra HD 8K de inmediato.`;
          recordHistory(cleanPhone, 'model', askConceptDirectly);
          await whatchimpClient.sendTextMessage(cleanPhone, askConceptDirectly);
          return;
        }

        const isMember = whatsAppStore.isMember(user) || (user.credits > 0);
        const trialCheck = whatsAppStore.isTrialConsumed(cleanPhone, user.email);

        if (!isMember && trialCheck.consumed) {
          const planRequired =
            `🔒 *Muestra Gratuita Ya Consumida*\n\n` +
            `Tu cuenta ya utilizó su única generación de cortesía de prueba.\n\n` +
            `🎯 *Para continuar creando diseños profesionales sin marca de agua, adquiere una membresía oficial:*\n\n` +
            `• 📱 *FUTURA LITE ($10 USD/mes):* 15 Renders comerciales en WhatsApp + Asesoría y Copys incluidos.\n` +
            `• 🚀 *PLAN PILOT ($10 USD/mes):* 25 Renders + Suite Web completa.\n` +
            `• ⭐ *PLAN PRO ($22 USD/mes):* 70 Renders + Mockups 3D.\n` +
            `• 👑 *PLAN AGENCY ($45 USD/mes):* 150 Renders + Manual de Marca formal.\n\n` +
            `👉 Escribe *PLANES* (o 3) para ver las coordenadas bancarias de activación en Dólares ($ USD) o Bolívares a Tasa Oficial BCV.`;
          recordHistory(cleanPhone, 'model', planRequired);
          await whatchimpClient.sendTextMessage(cleanPhone, planRequired);
          return;
        }

        if (isMember && user.credits < 1) {
          const noCreditsReply =
            `⚠️ *Créditos Agotados:*\n\n` +
            `Has consumido los créditos disponibles de tu membresía actual.\n\n` +
            `🔋 Para continuar diseñando piezas 8K con FUTURA 2.5:\n` +
            `• *Recarga un Paquete Adicional:* Mini Pack (+10) por $5, Standard (+25) por $10, o Agency Boost (+60) por $20.\n` +
            `• *O renueva tu membresía:* PILOT ($10), PRO ($22) o AGENCY ($45).\n\n` +
            `👉 Escribe *RECARGAS* o *PLANES* para reactivar tu cupo de diseño al instante.`;
          recordHistory(cleanPhone, 'model', noCreditsReply);
          await whatchimpClient.sendTextMessage(cleanPhone, noCreditsReply);
          return;
        }

        const selectedRatio = session.pendingAspectRatio || user.pendingAspectRatio || session.briefing?.aspectRatio || '4:5';

        if (!promptToRun) {
          const photoContext = user.lastPhotoSubject ? `featuring ${user.lastPhotoSubject}` : '';
          promptToRun = `Award-winning commercial advertising flyer poster for: ${concept} ${photoContext}. Gourmet commercial studio lighting, modern bold advertising typography, clean graphic design layout, 8K ultra HD, photorealistic commercial product shot`;
        }

        if (inFlightRenders.has(cleanPhone)) {
          console.log(`[MUTEX LOCK] Render ya en ejecución para ${cleanPhone}. Bloqueando disparo repetitivo.`);
          await whatchimpClient.sendTextMessage(
            cleanPhone,
            `⏳ Tu diseño ya está siendo procesado por FUTURA 2.5. En breves segundos te llegará la fotografía a este chat...`
          );
          return;
        }

        await executeFlyerRender(cleanPhone, user, session, promptToRun, concept, selectedRatio as any);
        return;
      } else if (/^(cancelar|no|salir|volver|atras)/i.test(userText.trim())) {
        setSessionState(cleanPhone, 'IDLE');
        const cancelText = 'Operación cancelada. Escribe *DISEÑAR* cuando quieras retomar o *MENU* para ver las opciones.';
        recordHistory(cleanPhone, 'model', cancelText);
        await whatchimpClient.sendTextMessage(cleanPhone, cancelText);
        return;
      } else {
        // Ajuste previo para miembros en AWAITING_RENDER_AUTH
        if (isConversationalOrInformativeQuery(userText)) {
          const trialCheck = whatsAppStore.isTrialConsumed(cleanPhone, user.email);
          const ans = await handleOmnichannelConsultation(
            user,
            userText,
            user.plan,
            user.credits,
            trialCheck.consumed,
            cleanPhone
          );
          recordHistory(cleanPhone, 'model', ans);
          await whatchimpClient.sendTextMessage(cleanPhone, ans);
          return;
        }

        const detected = extractBrandNameFromText(userText, user.name);
        if (detected?.brandName) {
          if (!session.briefing) session.briefing = {};
          session.briefing.brandName = detected.brandName;
          if (detected.inferredNiche) session.briefing.niche = detected.inferredNiche;
        }

        await whatchimpClient.sendTextMessage(cleanPhone, '🔄 *Actualizando la propuesta con tus indicaciones...* ⏳');
        const evaluation = await guideCreativeBriefingWithAI(
          user.name,
          userText,
          user,
          session.briefing,
          session.history || []
        );
        session.briefing = evaluation.updatedBriefing;

        if (!evaluation.isComplete) {
          const nextState = session.briefing?.assetType === 'FLYER' ? 'AWAITING_FLYER_CONCEPT' : 'AWAITING_BRIEFING';
          setSessionState(cleanPhone, nextState, { briefing: evaluation.updatedBriefing });
          recordHistory(cleanPhone, 'model', evaluation.conversationalReply);
          await whatchimpClient.sendTextMessage(cleanPhone, evaluation.conversationalReply);
          return;
        }

        if (evaluation.briefingSummary && evaluation.ideogramPrompt) {
          session.pendingConcept = evaluation.briefingSummary;
          session.pendingPrompt = evaluation.ideogramPrompt;
        }

        setSessionState(cleanPhone, 'AWAITING_RENDER_AUTH', {
          briefing: session.briefing,
          pendingConcept: session.pendingConcept,
          pendingPrompt: session.pendingPrompt,
        });

        const adjustedReply =
          `✨ *¡Propuesta de Diseño Ajustada!* 🎨\n\n` +
          (session.pendingConcept || evaluation.briefingSummary) +
          `\n\n👉 ¿Damos la orden al Motor FUTURA 2.5 para generar tu diseño en 8K?\n` +
          `Responde: *SI* o *AUTORIZAR* (o dime qué más deseas ajustar).`;

        recordHistory(cleanPhone, 'model', adjustedReply);
        await whatchimpClient.sendTextMessage(cleanPhone, adjustedReply);
        return;
      }
    }

    // ── ESTADO: Entrevista y Briefing Creativo con Criterio de Arte (Miembros) ──
    if (session.state === 'AWAITING_BRIEFING' || session.state === 'AWAITING_FLYER_CONCEPT') {
      if (/(?:no\s+(?:quiero|deseo|voy\s+a\s+usar|necesito|tengo)\s+(?:un\s+)?logo|avanzar\s+sin\s+logo|omitir\s+logo|continuar\s+sin\s+logo|sin\s+logotipo|sin\s+logo)/i.test(userText.trim())) {
        user.prefersNoLogo = true;
        whatsAppStore.saveUser(user);
        session.briefing = { ...session.briefing, assetType: 'FLYER' };
        setSessionState(cleanPhone, 'AWAITING_BRIEFING', { briefing: session.briefing });

        const noLogoAck =
          `🚀 *¡Entendido perfectamente, ${user.name}! Avanzamos directo sin logotipo.*\n\n` +
          `Configurado en *Modalidad Sin Logo*: tus piezas publicitarias se diseñarán destacando el nombre de tu marca con tipografía comercial de alto impacto en cabecera.\n\n` +
          `📢 *¿Qué producto o promoción deseas anunciar hoy?* (Ejemplo: _"Combo Hamburguesa doble con papas a $6"_)\n` +
          `📸 *O envíame una foto de tu producto real.*`;
        recordHistory(cleanPhone, 'model', noLogoAck);
        await whatchimpClient.sendTextMessage(cleanPhone, noLogoAck);
        return;
      }

      if (isConversationalOrInformativeQuery(userText) || (/\?|cuanto cuesta|tienen delivery|puedo cambiar|es gratis/i.test(userText) && userText.length < 50)) {
        const trialCheck = whatsAppStore.isTrialConsumed(cleanPhone, user.email);
        const ans = await handleOmnichannelConsultation(
          user,
          userText,
          user.plan,
          user.credits,
          trialCheck.consumed,
          cleanPhone
        );
        recordHistory(cleanPhone, 'model', ans);
        await whatchimpClient.sendTextMessage(cleanPhone, ans);
        return;
      }

      const detected = extractBrandNameFromText(userText, user.name);
      if (detected?.brandName) {
        if (!session.briefing) session.briefing = {};
        session.briefing.brandName = detected.brandName;
        if (detected.inferredNiche) session.briefing.niche = detected.inferredNiche;
      }

      await whatchimpClient.sendTextMessage(cleanPhone, '🎯 *Estructurando tu dirección de arte publicitaria...* ⏳');

      const evaluation = await guideCreativeBriefingWithAI(
        user.name,
        userText,
        user,
        session.briefing,
        session.history || []
      );

      session.briefing = evaluation.updatedBriefing;

      if (evaluation.isComplete && evaluation.briefingSummary && evaluation.ideogramPrompt) {
        setSessionState(cleanPhone, 'AWAITING_RENDER_AUTH', {
          pendingConcept: evaluation.briefingSummary,
          pendingPrompt: evaluation.ideogramPrompt,
          briefing: evaluation.updatedBriefing
        });

        const selectedRatio = evaluation.updatedBriefing?.aspectRatio || session.pendingAspectRatio || '4:5';
        const ratioLabels: Record<string, string> = {
          '4:5': '4:5 (Vertical Feed — Recomendado por FUTURA para Instagram y Facebook)',
          '1:1': '1:1 (Cuadrado Tradicional — Catálogo WhatsApp Business / Post)',
          '9:16': '9:16 (Historia / Estados de WhatsApp / TikTok)',
          '16:9': '16:9 (Horizontal Panorámico / Banner Web)'
        };

        const isLogo = evaluation.updatedBriefing?.assetType === 'LOGO';
        const isMockup = evaluation.updatedBriefing?.assetType === 'MOCKUP';
        let authReply = '';

        if (isLogo) {
          authReply =
            `✨ *¡Propuesta de Logotipo Canónico Definida!* 🎨🏛️\n\n` +
            `${evaluation.briefingSummary}\n\n` +
            `📐 *Formato Canónico:* 1:1 Cuadrado aislado sobre fondo blanco puro.\n` +
            `• Listo para vectorizar y derivar tus *4 Variantes Oficiales* (Vertical Canónico, Isotipo Puro, Dark Edition y Horizontal).\n\n` +
            `⚡ *Control de Calidad:*\n` +
            `• Motor: FUTURA 2.5 (Calidad Ultra HD 8K).\n` +
            `• Consumo: *1 Crédito* (Saldo disponible: ${user.credits} créditos).\n` +
            `• Sincronizado automáticamente con tu Bóveda de Marca en web.\n\n` +
            `👉 ¿Damos la orden para renderizar tu logotipo en 8K?\n` +
            `Responde: *SI* o *AUTORIZAR* (o dime si deseas ajustar algún color o elemento).`;
        } else if (isMockup) {
          authReply =
            `✨ *¡Propuesta de Mockup 3D Definida!* 📦✨\n\n` +
            `${evaluation.briefingSummary}\n\n` +
            `📐 *Formato:* Render fotorrealista 3D de empaque comercial.\n` +
            `⚡ *Control de Calidad:*\n` +
            `• Motor: FUTURA 2.5 (Calidad Ultra HD 8K).\n` +
            `• Consumo: *1 Crédito* (Saldo disponible: ${user.credits} créditos).\n\n` +
            `👉 ¿Damos la orden para modelar tu mockup en 8K?\n` +
            `Responde: *SI* o *AUTORIZAR*.`;
        } else {
          authReply =
            `✨ *¡Dirección de Arte y Briefing Definido!* 🎯\n\n` +
            `${evaluation.briefingSummary}\n\n` +
            `📐 *Tamaño Publicitario Recomendado:* *${ratioLabels[selectedRatio]}* 📱\n` +
            `• *4:5 Vertical Feed (Recomendado FUTURA):* Para Feed de Instagram/Facebook (ocupa el 100% de la pantalla del celular sin cortes, capturando hasta 3 veces más atención y ventas).\n` +
            `• *9:16 Pantalla Completa:* Para Estados de WhatsApp, Historias de Instagram y TikTok.\n` +
            `• *1:1 Cuadrado Tradicional:* Para Catálogo de WhatsApp Business y posts tradicionales.\n\n` +
            `⚡ *Control de Consumo y Calidad:*\n` +
            `• Motor: FUTURA 2.5 (Calidad Ultra HD 8K).\n` +
            `• Consumo: *1 Crédito* (Saldo disponible: ${user.credits} créditos).\n` +
            (user.legalRif ? `• Sello Legal RIF: *${user.legalRif}* estampado.\n` : '') +
            `• Sincronizado automáticamente con tu Bóveda de Marca en web.\n\n` +
            `👉 ¿En qué tamaño lo prefieres? Responde *4:5*, *1:1* o *historia* (o responde *SI* o *AUTORIZAR* para renderizar en 4:5 recomendado).`;
        }

        recordHistory(cleanPhone, 'model', authReply);
        await whatchimpClient.sendTextMessage(cleanPhone, authReply);
        return;
      } else {
        setSessionState(cleanPhone, 'AWAITING_BRIEFING', { briefing: evaluation.updatedBriefing });
        recordHistory(cleanPhone, 'model', evaluation.conversationalReply);
        await whatchimpClient.sendTextMessage(cleanPhone, evaluation.conversationalReply);
        return;
      }
    }


    // ── ESTADO: Esperando Correo para Validación Antifraude de Muestra Gratuita ──
    if (session.state === 'AWAITING_TRIAL_EMAIL') {
      const emailRegex = /^[\w.-]+@[\w.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(userText.trim())) {
        const bypassEmail = 
          /^(no|no tengo|luego|despu[eé]s|cancelar|salir|omitir|pasar|ahora no|despues vinculo)/i.test(userText.trim()) ||
          /\b(?:logo|logotipo|isotipo|flyer|diseñ|publicidad|crear|quiero|mi nombre|navideñ|promo|empaque|mockup)\b/i.test(userText);

        if (bypassEmail) {
          setSessionState(cleanPhone, 'AWAITING_TRIAL_BRIEFING');
          console.log(`[TRIAL EMAIL BYPASS] Usuario ${cleanPhone} avanza a muestra directa sin correo: "${userText}"`);
        } else {
          const isQuestion = /\?|como|precio|costo|cuanto|porque|para que/i.test(userText) || userText.length > 18;
          if (isQuestion) {
            const ans = await answerConversationalQuestionInState(
              cleanPhone,
              user.name,
              userText,
              'solicitud de muestra gratuita',
              'Para preparar tu muestra de prueba, cuéntame los detalles de tu producto o negocio (o indícame tu correo si ya tienes cuenta web).'
            );
            recordHistory(cleanPhone, 'model', ans);
            await whatchimpClient.sendTextMessage(cleanPhone, ans);
            return;
          }

          const reply = '💡 Para preparar tu muestra puedes escribir tu *correo Gmail* o contarme directamente qué deseas diseñar hoy.';
          recordHistory(cleanPhone, 'model', reply);
          await whatchimpClient.sendTextMessage(cleanPhone, reply);
          return;
        }
      } else {

      const cleanEmail = userText.trim().toLowerCase();
      user.email = cleanEmail;
      whatsAppStore.saveUser(user);

      const trialCheck = whatsAppStore.isTrialConsumed(cleanPhone, cleanEmail);
      if (trialCheck.consumed) {
        setSessionState(cleanPhone, 'IDLE');
        const canalText = trialCheck.channel === 'WEB' ? 'nuestra plataforma web' : 'WhatsApp';
        const usedReply =
          `🔒 *Muestra de Prueba Ya Utilizada*\n\n` +
          `Detectamos que el correo *${cleanEmail}* ya disfrutó de su muestra gratuita de prueba en *${canalText}*.\n\n` +
          `🛡️ *Política Antifraude:* Cada negocio o cliente tiene derecho a *1 sola muestra* de cortesía en todo el ecosistema FUTURA.\n\n` +
          `Para continuar diseñando piezas publicitarias en alta definición y sin marca de agua, puedes activar una de nuestras membresías oficiales.\n\n` +
          `👉 Escribe *PLANES* (o 3) para ver los precios en USDT o escribe *MENU* para volver.`;

        recordHistory(cleanPhone, 'model', usedReply);
        await whatchimpClient.sendTextMessage(cleanPhone, usedReply);
        return;
      }

      const pendingIdea = session.pendingConcept;
      if (pendingIdea) {
        setSessionState(cleanPhone, 'AWAITING_TRIAL_BRIEFING', { pendingConcept: pendingIdea });
        const readyTrialAuth =
          `✅ *Correo Verificado con Éxito:*\n` +
          `• Teléfono: *+${cleanPhone}*\n` +
          `• Correo: *${cleanEmail}*\n\n` +
          `🎯 Vamos a preparar tu muestra para: "${pendingIdea}".\n\n` +
          `¿Cómo se llama tu marca o negocio y qué estilo prefieres? Cuéntame para que tu muestra quede a la altura de tu negocio.`;
        recordHistory(cleanPhone, 'model', readyTrialAuth);
        await whatchimpClient.sendTextMessage(cleanPhone, readyTrialAuth);
        return;
      }

      setSessionState(cleanPhone, 'AWAITING_TRIAL_BRIEFING');
      const conceptPrompt =
        `✅ *Correo Verificado con Éxito:*\n` +
        `• Teléfono: *+${cleanPhone}*\n` +
        `• Correo: *${cleanEmail}*\n\n` +
        `🎨 *Vamos a preparar tu muestra gratuita con el menor esfuerzo:* 🚀\n\n` +
        `Solo dime en *un mensaje* (o nota de voz):\n` +
        `👉 *¿Cómo se llama tu marca y qué producto o promoción deseas anunciar?* (Ejemplo: _"Burger Zone, combo smash a $5"_)\n\n` +
        `📸 *O envíame una foto* de tu producto o tu logo.\n\n` +
        `⚡ _Yo me encargo de todo el arte publicitario 8K al instante._`;

        recordHistory(cleanPhone, 'model', conceptPrompt);
        await whatchimpClient.sendTextMessage(cleanPhone, conceptPrompt);
        return;
      }
    }

    // ── ESTADO: Entrevista y Briefing Creativo para Muestra Gratuita ──
    if (session.state === 'AWAITING_TRIAL_BRIEFING' || session.state === 'AWAITING_TRIAL_FLYER_CONCEPT') {
      if (/(?:no\s+(?:quiero|deseo|voy\s+a\s+usar|necesito|tengo)\s+(?:un\s+)?logo|avanzar\s+sin\s+logo|omitir\s+logo|continuar\s+sin\s+logo|sin\s+logotipo|sin\s+logo)/i.test(userText.trim())) {
        user.prefersNoLogo = true;
        whatsAppStore.saveUser(user);
        session.briefing = { ...session.briefing, assetType: 'FLYER' };
        setSessionState(cleanPhone, 'AWAITING_TRIAL_BRIEFING', { briefing: session.briefing });

        const noLogoAck =
          `🚀 *¡Entendido perfectamente, ${user.name}! Avanzamos directo sin logotipo.*\n\n` +
          `Configurado en *Modalidad Sin Logo*: prepararemos tu muestra publicitaria comercial destacando el nombre de tu negocio en tipografía de impacto.\n\n` +
          `📢 *¿Qué producto o promoción deseas anunciar en tu muestra?* (Ejemplo: _"Promo 2x1 en hamburguesas los viernes"_)\n` +
          `📸 *O envíame una foto de tu producto real.*`;
        recordHistory(cleanPhone, 'model', noLogoAck);
        await whatchimpClient.sendTextMessage(cleanPhone, noLogoAck);
        return;
      }

      if (isConversationalOrInformativeQuery(userText) || (/\?|cuanto cuesta|tienen delivery|puedo cambiar|es gratis/i.test(userText) && userText.length < 50)) {
        const trialCheck = whatsAppStore.isTrialConsumed(cleanPhone, user.email);
        const ans = await handleOmnichannelConsultation(
          user,
          userText,
          user.plan,
          user.credits,
          trialCheck.consumed,
          cleanPhone
        );
        recordHistory(cleanPhone, 'model', ans);
        await whatchimpClient.sendTextMessage(cleanPhone, ans);
        return;
      }

      const detectedTrial = extractBrandNameFromText(userText, user.name);
      if (detectedTrial?.brandName) {
        if (!session.briefing) session.briefing = {};
        session.briefing.brandName = detectedTrial.brandName;
        if (detectedTrial.inferredNiche) session.briefing.niche = detectedTrial.inferredNiche;
      }

      await whatchimpClient.sendTextMessage(cleanPhone, '🎯 *Estructurando la dirección de arte de tu muestra...* ⏳');

      const evaluation = await guideCreativeBriefingWithAI(
        user.name,
        userText,
        user,
        session.briefing,
        session.history || []
      );

      session.briefing = evaluation.updatedBriefing;

      if (evaluation.isComplete && evaluation.briefingSummary && evaluation.ideogramPrompt) {
        setSessionState(cleanPhone, 'AWAITING_TRIAL_RENDER_AUTH', {
          pendingConcept: evaluation.briefingSummary,
          pendingPrompt: evaluation.ideogramPrompt,
          briefing: evaluation.updatedBriefing
        });

        const isLogo = evaluation.updatedBriefing?.assetType === 'LOGO';
        const isMockup = evaluation.updatedBriefing?.assetType === 'MOCKUP';
        let trialAuthReply = '';

        if (isLogo) {
          trialAuthReply =
            `✨ *¡Propuesta de Muestra de Logotipo Definida!* 🎨🏛️\n\n` +
            `${evaluation.briefingSummary}\n\n` +
            `📐 *Formato Canónico:* 1:1 Cuadrado aislado sobre fondo blanco puro (para vectorización y sus 4 variantes oficiales).\n` +
            `🎁 *Costo:* 0 Créditos (Muestra Única de Cortesía con Marca de Agua Central FUTURA).\n\n` +
            `👉 ¿Damos la orden al Motor FUTURA 2.5 para generar tu logotipo de prueba en 8K?\n` +
            `Responde: *SI* o *AUTORIZAR* (o dime si deseas ajustar algún detalle).`;
        } else if (isMockup) {
          trialAuthReply =
            `✨ *¡Propuesta de Muestra de Mockup 3D Definida!* 📦✨\n\n` +
            `${evaluation.briefingSummary}\n\n` +
            `🎁 *Costo:* 0 Créditos (Muestra Única de Cortesía con Marca de Agua Central FUTURA).\n\n` +
            `👉 ¿Damos la orden al Motor FUTURA 2.5 para modelar tu mockup en 8K?\n` +
            `Responde: *SI* o *AUTORIZAR*.`;
        } else {
          trialAuthReply =
            `✨ *¡Dirección de Arte de tu Muestra Definida!* 🎯\n\n` +
            `${evaluation.briefingSummary}\n\n` +
            `🎁 *Costo:* 0 Créditos (Muestra Única de Cortesía con Marca de Agua Central FUTURA).\n\n` +
            `👉 ¿Damos la orden al Motor FUTURA 2.5 para generar tu diseño de prueba en 8K?\n` +
            `Responde: *SI* o *AUTORIZAR* (o dime si deseas ajustar algún detalle).`;
        }

        recordHistory(cleanPhone, 'model', trialAuthReply);
        await whatchimpClient.sendTextMessage(cleanPhone, trialAuthReply);
        return;
      } else {
        setSessionState(cleanPhone, 'AWAITING_TRIAL_BRIEFING', { briefing: evaluation.updatedBriefing });
        recordHistory(cleanPhone, 'model', evaluation.conversationalReply);
        await whatchimpClient.sendTextMessage(cleanPhone, evaluation.conversationalReply);
        return;
      }
    }

    // ── ESTADO: Confirmar y Procesar Muestra Gratuita con Marca de Agua Central ──
    if (session.state === 'AWAITING_TRIAL_RENDER_AUTH') {
      if (/^(si|autorizar|confirmar|proceder|dale|ok|adelante|generar|listo)/i.test(userText.trim())) {
        if (inFlightRenders.has(cleanPhone)) {
          console.log(`[MUTEX LOCK] Muestra ya en ejecución para ${cleanPhone}. Bloqueando orden repetitiva.`);
          return;
        }

        const concept = session.pendingConcept || 'Promoción comercial de prueba';
        const promptToRun = session.pendingPrompt || `Award-winning commercial advertising flyer poster for: ${concept}. Gourmet studio lighting, modern bold typography, clean advertising agency layout, 8k resolution, photorealistic`;
        setSessionState(cleanPhone, 'IDLE');

        await whatchimpClient.sendTextMessage(
          cleanPhone,
          `🚀 *¡Dando la orden a FUTURA 2.5 para tu Muestra Gratuita!* 🎨\n\n` +
          `Nuestra GPU con el Motor FUTURA 2.5 está procesando tu diseño comercial con marca de agua...\n\n` +
          `En unos 10-15 segundos te enviaré el resultado en este chat... ⏳`
        );

        inFlightRenders.add(cleanPhone);
        try {
          const selectedRatio = session.briefing?.aspectRatio || session.pendingAspectRatio || '4:5';
          const { imageUrl: rawImageUrl, buffer: rawBuffer } = await renderWithIdeogramOrFallback(promptToRun, concept, user, selectedRatio);

          const isLogo = session.briefing?.assetType === 'LOGO' || /^(logo|isotipo|diseño de logo|logotipo)\b/i.test(concept);
          let workingBuffer = rawBuffer;

          // El flyer de prueba se mantiene 100% LIMPIO para que el cliente pueda ubicar su logo
          let watermarkedBuffer: Buffer;
          if (workingBuffer && Buffer.isBuffer(workingBuffer)) {
            watermarkedBuffer = await applyFuturaWatermark(workingBuffer);
          } else {
            try {
              watermarkedBuffer = await fetchAndWatermark(rawImageUrl);
            } catch (wmErr) {
              console.error('[WATERMARK TRIAL FETCH ERROR]', wmErr);
              const resp = await fetch(rawImageUrl);
              const ab = await resp.arrayBuffer();
              watermarkedBuffer = await applyFuturaWatermark(Buffer.from(ab));
            }
          }

          const photoId = registerTempPhotoBuffer(watermarkedBuffer, 'image/png');
          const baseUrl = process.env.PUBLIC_URL || process.env.APP_URL || 'https://futura.com.ve';
          const watermarkedUrl = `${baseUrl}/api/temp-photo/${photoId}.png`;

          if (isLogo) {
            user.brandLogoUrl = watermarkedUrl;
          } else {
            user.lastCleanFlyerUrl = watermarkedUrl;
            session.lastCleanFlyerUrl = watermarkedUrl;
            setSessionState(cleanPhone, 'AWAITING_LOGO_CHOICE', { lastCleanFlyerUrl: watermarkedUrl });
          }

          session.lastGeneratedImageUrl = watermarkedUrl;
          session.lastGeneratedConcept = concept;
          user.lastRenderUrl = watermarkedUrl;
          if (!user.creations) user.creations = [];
          user.creations.unshift({
            id: `TRIAL-${Date.now()}`,
            url: watermarkedUrl,
            concept: concept,
            legalRif: user.legalRif,
            createdAt: new Date().toISOString()
          });
          if (user.creations.length > 20) user.creations = user.creations.slice(0, 20);

          // Consumir el trial ÚNICAMENTE cuando el diseño ya fue generado exitosamente
          whatsAppStore.consumeTrial(cleanPhone, user.email, 'WHATSAPP');
          whatsAppStore.saveUser(user);

          const trialLogoMenu = 
            `\n\n🎯 *Micro-Estudio de Logo (Tú Decides):*\n` +
            `Tu flyer fue generado 100% limpio y tipográfico. Elige una opción:\n` +
            `• *1* — Dejarlo limpio (sin logo)\n` +
            `• *2* — Arriba al centro (pequeño y estilizado)\n` +
            `• *3* — Arriba a la izquierda\n` +
            `• *4* — Arriba a la derecha\n` +
            `• *5* — Abajo al centro\n` +
            `📸 _(O envíame una foto si deseas agregar patrocinantes o un 2do logo)_`;

          let trialDoneReply: string;
          if (isLogo) {
            const brandLabel = (session.briefing?.brandName && session.briefing.brandName.trim().toLowerCase() !== user.name.trim().toLowerCase())
              ? session.briefing.brandName
              : (session.briefing?.brandName || 'Tu Marca');
            trialDoneReply =
              `✨ *¡Tu Muestra de Logotipo Canónico está Lista!* 🎨🔥\n\n` +
              `• *Marca:* ${brandLabel}\n` +
              `• *Estado:* Muestra de Cortesía con Marca de Agua Central FUTURA.\n` +
              `• *4 Variantes Oficiales:* (Vertical Canónico, Isotipo Puro, Dark Edition y Horizontal) listas para activar en tu Manual de 7 Páginas.\n\n` +
              `📥 *Enlace de descarga:* ${watermarkedUrl}\n\n` +
              `🚀 *¿Deseas descargar tu Logo en 8K sin marca de agua y activar tus 4 variantes?*\n` +
              `Activa tu membresía oficial desde solo *$10 USD/mes (o en Bs a Tasa Oficial BCV)*:\n` +
              `• *FUTURA LITE ($10):* 15 Renders en WhatsApp + Asesoría y Copys incluidos.\n` +
              `• *PLAN PILOT ($10):* 25 Renders + Suite Web completa.\n` +
              `• *PLAN PRO ($22):* 70 Renders + Mockups 3D + Kit de Marca.\n` +
              `• *PLAN AGENCY ($45):* 150 Renders + Manual de Marca formal (7 páginas).\n\n` +
              `👉 Escribe *PLANES* (o 3) para ver los canales de activación en Dólares ($ USD) o Bolívares BCV.`;
          } else {
              `✨ *¡Tu Diseño de Muestra Gratuita está listo!* 🎨✨\n\n` +
              `📥 *Enlace de descarga:* ${watermarkedUrl}\n\n` +
              `🛡️ *Control de Muestra:* 0 Créditos consumidos (Muestra Única de Cortesía con Marca de Agua Central FUTURA).\n\n` +
              trialLogoMenu +
              `\n\n🚀 *¿Te gustó la calidad de FUTURA 2.5 y deseas diseñar sin marca de agua y en 8K Ultra HD?*\n\n` +
              `Activa tu membresía oficial desde solo *$10 USD/mes (o en Bs a Tasa Oficial BCV)*:\n` +
              `• *FUTURA LITE ($10):* 15 Renders en WhatsApp + Asesoría y Copys incluidos.\n` +
              `• *PLAN PILOT ($10):* 25 Renders + Suite Web completa.\n` +
              `• *PLAN PRO ($22):* 70 Renders + Mockups 3D + Kit de Marca.\n` +
              `• *PLAN AGENCY ($45):* 150 Renders + Manual de Marca formal.\n\n` +
              `👉 Escribe *PLANES* (o 3) para ver las coordenadas bancarias de activación en Dólares ($ USD) o Bolívares BCV.`;
          }

          recordHistory(cleanPhone, 'model', trialDoneReply);
          await whatchimpClient.sendImageMessage(cleanPhone, watermarkedUrl, trialDoneReply);
        } catch (e) {
          console.error('[TRIAL RENDER ERROR]', e);
          await whatchimpClient.sendTextMessage(
            cleanPhone,
            '⚠️ Hubo un detalle temporal con el clúster gráfico. Escribe *AUTORIZAR* para reintentar.'
          );
        } finally {
          inFlightRenders.delete(cleanPhone);
        }
        return;
      } else if (/^(cancelar|no|salir|volver|atras)/i.test(userText.trim())) {
        setSessionState(cleanPhone, 'IDLE');
        const cancelText = 'Operación cancelada. Escribe *DISEÑAR* cuando quieras retomar o *MENU* para ver las opciones.';
        recordHistory(cleanPhone, 'model', cancelText);
        await whatchimpClient.sendTextMessage(cleanPhone, cancelText);
        return;
      } else {
        // Ajuste previo para la muestra con extracción determinista de marca
        if (isConversationalOrInformativeQuery(userText)) {
          const trialCheck = whatsAppStore.isTrialConsumed(cleanPhone, user.email);
          const ans = await handleOmnichannelConsultation(
            user,
            userText,
            user.plan,
            user.credits,
            trialCheck.consumed,
            cleanPhone
          );
          recordHistory(cleanPhone, 'model', ans);
          await whatchimpClient.sendTextMessage(cleanPhone, ans);
          return;
        }

        const detected = extractBrandNameFromText(userText, user.name);
        if (detected?.brandName) {
          if (!session.briefing) session.briefing = {};
          session.briefing.brandName = detected.brandName;
          if (detected.inferredNiche) session.briefing.niche = detected.inferredNiche;
        }

        await whatchimpClient.sendTextMessage(cleanPhone, '🔄 *Actualizando la propuesta de tu muestra con tus indicaciones...* ⏳');
        const evaluation = await guideCreativeBriefingWithAI(
          user.name,
          userText,
          user,
          session.briefing,
          session.history || []
        );
        session.briefing = evaluation.updatedBriefing;

        if (!evaluation.isComplete) {
          setSessionState(cleanPhone, 'AWAITING_TRIAL_BRIEFING', { briefing: evaluation.updatedBriefing });
          recordHistory(cleanPhone, 'model', evaluation.conversationalReply);
          await whatchimpClient.sendTextMessage(cleanPhone, evaluation.conversationalReply);
          return;
        }

        if (evaluation.briefingSummary && evaluation.ideogramPrompt) {
          session.pendingConcept = evaluation.briefingSummary;
          session.pendingPrompt = evaluation.ideogramPrompt;
        }

        setSessionState(cleanPhone, 'AWAITING_TRIAL_RENDER_AUTH', {
          briefing: session.briefing,
          pendingConcept: session.pendingConcept,
          pendingPrompt: session.pendingPrompt,
        });

        const adjustedReply =
          `✨ *¡Propuesta de Muestra Ajustada!* 🎨\n\n` +
          (session.pendingConcept || evaluation.briefingSummary) +
          `\n\n👉 ¿Damos la orden al Motor FUTURA 2.5 para generar tu muestra en 8K?\n` +
          `Responde: *SI* o *AUTORIZAR* (o dime qué más deseas ajustar).`;

        recordHistory(cleanPhone, 'model', adjustedReply);
        await whatchimpClient.sendTextMessage(cleanPhone, adjustedReply);
        return;
      }
    }

    // ── ESTADO 4: Esperando Mensaje de Reclamo / Soporte ──
    if (session.state === 'AWAITING_TICKET_MSG') {
      setSessionState(cleanPhone, 'IDLE');

      console.log(`[AI SUPPORT] Analizando petición con Gemini Flash: "${userText}"`);
      const aiEval = await resolveSupportWithAI(user.name, userText, user.plan, user.credits);

      if (aiEval.canResolve && aiEval.replyText) {
        whatsAppStore.createTicket(cleanPhone, user.name, userText, true, aiEval.summary, false);
        const resolvedText =
          `🤖 *Respuesta Inmediata de Soporte FUTURA:*\n\n` +
          aiEval.replyText +
          `\n\n💡 _¿Tu duda quedó aclarada? Si aún requieres hablar con un asesor humano directo, responde con la palabra: *HUMANO*._`;
        recordHistory(cleanPhone, 'model', resolvedText);
        await whatchimpClient.sendTextMessage(cleanPhone, resolvedText);
        return;
      }

      const ticket = whatsAppStore.createTicket(cleanPhone, user.name, userText, true, aiEval.summary, true);
      const ticketReply =
        `📋 *Ticket Formal de Atención Asignado:*\n\n` +
        `• Identificador: *${ticket.id}*\n` +
        `• Motivo: *${aiEval.summary || 'Atención personalizada solicitada'}*\n` +
        `• Estado: *Asignado a Soporte Técnico Humano*\n` +
        `• Solicitante: *${user.name}* (+${cleanPhone})\n\n` +
        `Un asesor humano de nuestro equipo ha recibido tu solicitud y te responderá directamente en este chat a la brevedad.\n\n` +
        `Escribe *MENU* para volver en cualquier momento.`;

      recordHistory(cleanPhone, 'model', ticketReply);
      await whatchimpClient.sendTextMessage(cleanPhone, ticketReply);
      return;
    }

    // ── ESTADO 5: Esperando Referencia de Pago ──
    if (session.state === 'AWAITING_PAYMENT_REF') {
      const isQuestion = /\?|donde pago|a que cuenta|precio|bcv/i.test(userText);
      if (isQuestion) {
        const ans = await answerConversationalQuestionInState(
          cleanPhone,
          user.name,
          userText,
          'reporte de pago',
          'Una vez realizada tu transferencia, indícame los números de tu referencia bancaria o comprobante para acreditar tu plan.'
        );
        recordHistory(cleanPhone, 'model', ans);
        await whatchimpClient.sendTextMessage(cleanPhone, ans);
        return;
      }

      const order = whatsAppStore.createPaymentOrder(
        cleanPhone,
        user.name,
        session.pendingItem || 'Membresía FUTURA',
        session.pendingAmount || 15,
        userText,
        /binance|usdt/i.test(userText) ? 'BINANCE_USDT' : 'PAGO_MOVIL'
      );
      setSessionState(cleanPhone, 'IDLE');

      // Forward text report directly to OWNER (04129486239 -> 584129486239)
      const ownerNotice =
        `🚨 *¡NUEVO REPORTE DE PAGO (TEXTO)!* 💰\n\n` +
        `• *Orden:* ${order.id}\n` +
        `• *Cliente:* ${user.name} (+${cleanPhone})\n` +
        `• *Plan:* ${order.item} ($${order.amountUsd} USD)\n` +
        `• *Método:* ${order.paymentMethod}\n` +
        `• *Referencia reportada:* ${order.reference}\n\n` +
        `⚡ *Para APROBAR inmediatamente responde:* \n` +
        `👉 *APROBADO* (o *APROBAR ${order.id}*)`;
      try {
        await whatchimpClient.sendTextMessage(OWNER_PHONE, ownerNotice);
      } catch (e) {
        console.error('[FORWARD TEXT PAYMENT TO OWNER ERROR]', e);
      }

      const paymentSuccess =
        `🎉 *¡Reporte de Pago Registrado con Éxito!*\n\n` +
        `• Orden ID: *${order.id}*\n` +
        `• Concepto: *${order.item}* (${order.amountUsd} USDT)\n` +
        `• Método: *${order.paymentMethod}*\n` +
        `• Referencia reportada: *${order.reference}*\n` +
        `• Estado: *En Proceso de Conciliación Bancaria*\n\n` +
        `Nuestro departamento de administración conciliará tu pago en breve y tus créditos o membresía se habilitarán automáticamente.\n\n` +
        `Escribe *MENU* para regresar.`;

      recordHistory(cleanPhone, 'model', paymentSuccess);
      await whatchimpClient.sendTextMessage(cleanPhone, paymentSuccess);
      return;
    }

    // ──────────────────────────────────────────────────────────────
    // 3. INTENCIONES CONVERSACIONALES NATURALES, CORRECCIONES Y ATAJOS
    // ──────────────────────────────────────────────────────────────

    // ── DETECCIÓN DE CONSIGNACIÓN DE CAPTURA DE PAGO / PLAN PROCEDENTE DE LA WEB O CHAT ──
    const isConsignPaymentIntent = /(consignar|consigno|consignaci[oó]n).*(captura|pago|comprobante)|vengo.*(consignar|reportar|activar).*(captura|pago|membres[ií]a|plan)|vengo\s+de\s+la\s+plataforma|captura\s+de\s+pago/i.test(userText);
    if (isConsignPaymentIntent) {
      let detectedPlan = 'Membresía FUTURA';
      let detectedAmount = 10;
      if (/agency/i.test(userText)) {
        detectedPlan = 'Membresía PLAN AGENCY';
        detectedAmount = 45;
      } else if (/pro/i.test(userText)) {
        detectedPlan = 'Membresía PLAN PRO';
        detectedAmount = 22;
      } else if (/pilot/i.test(userText)) {
        detectedPlan = 'Membresía PLAN PILOT';
        detectedAmount = 10;
      } else if (/lite/i.test(userText)) {
        detectedPlan = 'Membresía FUTURA LITE';
        detectedAmount = 10;
      } else if (/recarga|cr[eé]ditos/i.test(userText)) {
        detectedPlan = 'Recarga de Créditos';
        detectedAmount = 10;
      }

      const dollarMatch = userText.match(/\$(\d+)/);
      if (dollarMatch && dollarMatch[1]) {
        detectedAmount = parseInt(dollarMatch[1], 10);
      }

      const emailMatch = userText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      if (emailMatch && emailMatch[0]) {
        user.email = emailMatch[0].toLowerCase();
        whatsAppStore.linkUserEmail(cleanPhone, user.email, user.name);
      }

      setSessionState(cleanPhone, 'AWAITING_PAYMENT_REF', {
        pendingItem: detectedPlan,
        pendingAmount: detectedAmount
      });

      const reply =
        `👋 *¡Hola! Bienvenido a FUTURA.* ✨\n\n` +
        `Registramos tu solicitud para la *${detectedPlan}* ($${detectedAmount} USD).\n\n` +
        (user.email ? `📧 Cuenta vinculada: *${user.email}*\n\n` : '') +
        `📸 *Por favor, envía por este chat la foto o captura de pantalla de tu comprobante de pago* (o escribe el número de referencia bancaria).\n\n` +
        `En cuanto la recibamos, la administración validará tu pago y activará tu cuenta de inmediato. 🚀`;

      recordHistory(cleanPhone, 'model', reply);
      await whatchimpClient.sendTextMessage(cleanPhone, reply);
      return;
    }

    // ── DETECCIÓN AUTOMÁTICA DE RIF LEGAL EN EL MENSAJE ──
    const rifPattern = /\b([VJEGPvjegp]-?\d{7,9}-?[\dX\d])\b/i;
    const rifMatch = userText.match(rifPattern);
    if (rifMatch && !user.legalRif) {
      const cleanRif = rifMatch[1].toUpperCase();
      user.legalRif = cleanRif;
      whatsAppStore.saveUser(user);
      console.log(`[RIF LEGAL] RIF ${cleanRif} asociado al usuario ${user.name} (${cleanPhone})`);
    }

    // ── DETECCIÓN INTELIGENTE DE RELACIÓN DE ASPECTO (4:5, 1:1, 9:16, 16:9) ──
    const aspectRegex = /\b(1:1|4:5|9:16|16:9|1\s*a\s*1|4\s*a\s*5|9\s*a\s*16|cuadrad[oa]|vertical|historia[s]?|stor(y|ies)|feed|reels?|estados?|horizontal|banner)\b/i;
    const aspectMatch = userText.match(aspectRegex);
    if (aspectMatch) {
      const rawMatch = aspectMatch[1].toLowerCase();
      let chosenRatio: '1:1' | '4:5' | '9:16' | '16:9' = '4:5';
      if (rawMatch.includes('1:1') || rawMatch.includes('1 a 1') || rawMatch.includes('cuadrad')) chosenRatio = '1:1';
      else if (rawMatch.includes('9:16') || rawMatch.includes('9 a 16') || rawMatch.includes('historia') || rawMatch.includes('stor') || rawMatch.includes('estado') || rawMatch.includes('reel')) chosenRatio = '9:16';
      else if (rawMatch.includes('16:9') || rawMatch.includes('16 a 9') || rawMatch.includes('banner') || rawMatch.includes('horizontal')) chosenRatio = '16:9';
      else chosenRatio = '4:5';

      if (!session.briefing) session.briefing = {};
      session.briefing.aspectRatio = chosenRatio;
      session.pendingAspectRatio = chosenRatio;
      const isMember = user.isVerified && user.credits > 0 && user.plan !== 'PROSPECTO';
      const targetState = isMember ? 'AWAITING_RENDER_AUTH' : 'AWAITING_TRIAL_RENDER_AUTH';
      setSessionState(cleanPhone, targetState, { briefing: session.briefing, pendingAspectRatio: chosenRatio });
      console.log(`[ASPECT RATIO] Formato ${chosenRatio} configurado para ${cleanPhone} (Estado: ${targetState})`);

      // Si el mensaje del usuario fue ÚNICAMENTE la relación de aspecto (ej: "4:5", "historia", "cuadrado"):
      if (/^(1:1|4:5|9:16|16:9|1\s*a\s*1|4\s*a\s*5|9\s*a\s*16|cuadrad[oa]|vertical|historia[s]?|stor(y|ies)|feed|reels?|estados?|horizontal|banner)[\s!.]*$/i.test(userText.trim())) {
        const ratioNames = {
          '4:5': '4:5 (Vertical Feed — Recomendado por FUTURA para Instagram y Facebook)',
          '1:1': '1:1 (Cuadrado Tradicional — Catálogo WhatsApp Business / Post)',
          '9:16': '9:16 (Historia / Estados de WhatsApp / TikTok)',
          '16:9': '16:9 (Horizontal Panorámico / Banner Web)'
        };
        const ratioConfirm =
          `📐 *Formato Configurado:* *${ratioNames[chosenRatio]}* ✅\n\n` +
          `¿Damos la orden para renderizar tu diseño comercial en este tamaño en calidad 8K?\n` +
          `👉 Responde: *SI* o *AUTORIZAR*.`;
        recordHistory(cleanPhone, 'model', ratioConfirm);
        await whatchimpClient.sendTextMessage(cleanPhone, ratioConfirm);
        return;
      }
    }

    if (/^(mi rif es|rif|este es mi rif|registrar rif)?\s*([VJEGPvjegp]-?\d{7,9}-?[\dX\d])\s*$/i.test(userText.trim())) {
      const detectedRif = userText.match(rifPattern)![1].toUpperCase();
      user.legalRif = detectedRif;
      whatsAppStore.saveUser(user);
      const rifRegistered =
        `🏛️ *¡RIF Legal Registrado con Éxito!* ✅\n\n` +
        `• RIF Oficial: *${detectedRif}*\n` +
        `• Titular: *${user.name}*\n` +
        `• Sincronización Web: *Guardado en tu perfil y vinculado a futura.com.ve*\n\n` +
        `A partir de ahora, tus flyers comerciales llevarán estampado tu RIF legal en el pie de página para cumplir con las normativas publicitarias comerciales venezolanas.\n\n` +
        `¿Qué deseas diseñar ahora? Escribe tu idea, envíame una foto o responde *DISEÑAR*.`;
      recordHistory(cleanPhone, 'model', rifRegistered);
      await whatchimpClient.sendTextMessage(cleanPhone, rifRegistered);
      return;
    }

    // ── G. SOLICITUD DE MANUAL DE MARCA OFICIAL / FICHA TÉCNICA EN PDF (Costo estipulado: 10 Tokens o Plan Agency) ──
    if (/^(e|1e)$/i.test(userText.trim()) || isBrandManualRequest(userText)) {
      const PDF_TOKEN_COST = 10;
      const brandName = (session.briefing?.brandName || user.name || '').trim();
      const hasBrandIdentity = Boolean(
        user.brandLogoUrl ||
        (brandName && brandName.toLowerCase() !== 'emprendedor' && brandName.toLowerCase() !== 'prospecto' && brandName.toLowerCase() !== 'usuario futura' && brandName.toLowerCase() !== 'cliente')
      );

      if (!hasBrandIdentity) {
        const guideMsg =
          `📄 *Manual de Identidad Visual Oficial (7 Páginas)* 🏛️✨\n\n` +
          `Para maquetar tu Manual de Marca oficial con sus 4 variantes de logo, paleta Pantone CMYK, especímenes tipográficos, mockups 3D y reglas de uso:\n\n` +
          `1️⃣ *Nombre de tu Marca o Negocio:*\n` +
          `2️⃣ *Logotipo Oficial:* (Si ya tienes logo, envíalo por aquí como foto; si no lo tienes, escribe *DISEÑAR* o cuéntame tu idea para crearlo con sus 4 variantes de color).\n\n` +
          `👉 ¿Cómo se llama tu marca comercial?`;
        recordHistory(cleanPhone, 'model', guideMsg);
        await whatchimpClient.sendTextMessage(cleanPhone, guideMsg);
        return;
      }

      const isAgencyMember = user.plan === 'AGENCY';
      if (isAgencyMember || user.credits >= PDF_TOKEN_COST) {
        if (!isAgencyMember) {
          user.credits -= PDF_TOKEN_COST;
          whatsAppStore.saveUser(user);
        }
        const effectiveBrand = (brandName && brandName.toLowerCase() !== 'emprendedor' && brandName.toLowerCase() !== 'prospecto') ? brandName : 'Mi Marca';
        const manualDirectUrl = `https://futura.com.ve/manual?phone=${cleanPhone}&brand=${encodeURIComponent(effectiveBrand)}`;
        const vaultUrl = `https://futura.com.ve/?view=brand-vault&brand=${encodeURIComponent(effectiveBrand)}&phone=${cleanPhone}`;

        const pdfSuccessMsg =
          `📄 *¡Manual de Identidad Visual Oficial (7 Páginas) Generado!* ✅\n\n` +
          `• *Marca:* ${effectiveBrand}\n` +
          (user.legalRif ? `• *Sello Legal RIF:* ${user.legalRif} (Estampado en normativas)\n` : '') +
          `• *Formato Editorial:* 7 Páginas de Alta Gama (Estándar Internacional)\n` +
          `  - Pág 1: Portada Dark Obsidian con Logo Central y RIF Legal\n` +
          `  - Pág 2: 01 · ADN de Marca, Pilares Estratégicos y Arquetipo\n` +
          `  - Pág 3: 02 · Arquitectura del Logotipo & 4 Variantes Oficiales\n` +
          `  - Pág 4: 03 · Sistema Cromático Pantone (CMYK/RGB/HEX) y Tipografía\n` +
          `  - Pág 5: 04 · Aplicación Fotorrealista 3D (Packaging & Merchandising)\n` +
          `  - Pág 6: 05 · Flyer Publicitario 4:5 de Alta Conversión\n` +
          `  - Pág 7: 06 · Tono de Voz, Claims y Redacción AIDA\n\n` +
          (isAgencyMember
            ? `💎 *Beneficio Exclusivo Plan Agency:* Incluido en tu suscripción (0 tokens deducidos).\n\n`
            : `⚡ *Consumo aplicado:* 10 Tokens (Saldo restante: ${user.credits} tokens).\n\n`) +
          `📥 *Abre y visualiza tu Manual de 7 páginas aquí:*\n${manualDirectUrl}\n\n` +
          `📦 *O gestiona tus activos en tu Bóveda de Marca Web:*\n${vaultUrl}\n\n` +
          `_Puedes abrir el enlace en tu teléfono o computadora para imprimirlo o guardarlo como PDF._`;

        recordHistory(cleanPhone, 'model', pdfSuccessMsg);
        await whatchimpClient.sendTextMessage(cleanPhone, pdfSuccessMsg);
        return;
      } else {
        const pdfCoordMsg =
          `📄 *Manual de Identidad Visual & Ficha Técnica Oficial en PDF*\n\n` +
          `Este documento de 7 páginas editoriales se entrega listo para imprenta o registro comercial:\n` +
          `• Códigos de color de imprenta CMYK, RGB y Pantone.\n` +
          `• Reglas de uso comercial, tipografías y las 4 variaciones de tu logo.\n` +
          `• Mockups de producto 3D aplicados a empaques reales.\n` +
          (user.legalRif ? `• Sello fiscal RIF *${user.legalRif}* validado.\n` : '• Inclusión de tu RIF fiscal legal.\n') +
          `\n` +
          `💰 *Costo Estipulado:* 10 Tokens (o incluido en el Plan Agency).\n` +
          `🔋 *Tu saldo actual:* ${user.credits} tokens.\n\n` +
          `💳 *Para adquirir tus 10 tokens y desbloquear tu PDF oficial al instante:*\n\n` +
          `📌 *PAGO MÓVIL (Tasa Oficial BCV):*\n` +
          `• Banco: BDV (0102) / BDT (0175) / Banco Venezolano de Crédito (0104)\n` +
          `• Teléfono: 0412-9486239\n` +
          `• Cédula: 24829302 (V-24.829.302)\n\n` +
          `📌 *BINANCE PAY:*\n` +
          `• Pay ID: 407858283\n\n` +
          `Envía el comprobante o referencia bancaria por aquí para activarlo inmediatamente.`;

        recordHistory(cleanPhone, 'model', pdfCoordMsg);
        await whatchimpClient.sendTextMessage(cleanPhone, pdfCoordMsg);
        return;
      }
    }

    // ── A. SOLICITUD DE CORRECCIÓN O MODIFICACIÓN TEXTUAL DE DISEÑO PREVIO ──
    if (/^(cambia|ajusta|corrige|modifica|cambiale|ajustale|corrigelo|ponle|quítale|quitale|hazle un cambio|otra version|otra versión)/i.test(userText)) {
      const lastConcept = session.lastGeneratedConcept || 'Diseño publicitario comercial';
      const isMember = user.isVerified && user.credits > 0 && user.plan !== 'PROSPECTO';

      await whatchimpClient.sendTextMessage(cleanPhone, `🔄 *Interpretando tus ajustes con la Directora Creativa...* ⏳`);

      const blend = await blendCorrectionConcept(lastConcept, userText);

      setSessionState(cleanPhone, isMember ? 'AWAITING_RENDER_AUTH' : 'AWAITING_TRIAL_RENDER_AUTH', {
        pendingConcept: blend.mergedConcept
      });

      const adjustMsg =
        `🎨 *Ajuste sobre tu Diseño Anterior:* 🔄\n\n` +
        `${blend.explanation}\n\n` +
        `📐 *Calidad:* Render Publicitario Ultra HD 8K.\n` +
        (isMember
          ? `⚡ *Consumo:* 1 Crédito (Disponibles: ${user.credits} créditos).\n\n👉 Responde *SI* o *AUTORIZAR* para generar tu nueva versión.`
          : `👉 Responde *SI* o *AUTORIZAR* para procesar tu cambio.`);

      recordHistory(cleanPhone, 'model', adjustMsg);
      await whatchimpClient.sendTextMessage(cleanPhone, adjustMsg);
      return;
    }

    // ── B. SALUDO INICIAL CÁLIDO (Sin forzar menú mecánico ni asumir el nombre de WhatsApp) ──
    if (/^(hola|buenas|buenos dias|buenas tardes|buenas noches|que tal|ey|hello|hi|saludos)[\s!.]*$/i.test(userText.trim())) {
      const historyTurns = session.history || [];
      if (historyTurns.length > 1 && (user.brandName || user.clientRealName)) {
        const casualWarm = `¡Hola de nuevo! Dime, ¿qué diseñamos o redactamos en este momento?\n\n` +
          (user.brandName ? `• *Marca conectada:* *${user.brandName}*\n` : '') +
          (user.brandLogoUrl ? `• *Logotipo:* Registrado en Bóveda ✅\n\n` : '') +
          `📸 *Envía una foto* de tu producto para crear un flyer comercial.\n` +
          `✍️ O cuéntame tu idea directamente.`;
        recordHistory(cleanPhone, 'model', casualWarm);
        await whatchimpClient.sendTextMessage(cleanPhone, casualWarm);
        return;
      }
      const warmGreeting =
        `👋 ¡Hola! Te doy la bienvenida a *FUTURA*, tu Directora Creativa de Inteligencia Artificial para marcas y comercios 🚀\n\n` +
        `Para iniciar con máxima precisión y evitar cualquier confusión:\n` +
        `1️⃣ ¿Cuál es tu nombre personal?\n` +
        `2️⃣ ¿Y cuál es el nombre de tu marca o negocio?\n\n` +
        `📸 *(También puedes enviarme directamente la foto o archivo de tu logotipo por aquí para registrarlo en tu Bóveda, o fotos de tus productos para crear tu primer diseño)*.`;

      recordHistory(cleanPhone, 'model', warmGreeting);
      await whatchimpClient.sendTextMessage(cleanPhone, warmGreeting);
      return;
    }

    // ── C. SOLICITUD DE COPY / REDACCIÓN (100% GRATIS) ──
    if (/^(copy|copys|redactar|texto|escribir texto|redactame|copywriter)/i.test(userText)) {
      const topic = userText.replace(/^(copy|copys|redactar|texto|escribir texto|redactame|copywriter)\s*(para|de)?\s*/i, '').trim();

      if (topic.length > 5) {
        await whatchimpClient.sendTextMessage(cleanPhone, `✍️ Redactando tu propuesta comercial para *"${topic}"*... ⏳`);
        const generatedCopy = await generateCustomCopy(user.name, topic);
        const copyMessage =
          `✨ *Propuesta de Copy Comercial para tus Redes:*\n\n` +
          generatedCopy +
          `\n\n💡 ${advisoryQuotaText()}\n\n` +
          `¿Deseas que diseñemos el flyer 8K para acompañar este copy? Responde: *DISEÑAR* o envíame una foto de tu producto.`;

        recordHistory(cleanPhone, 'model', copyMessage);
        await whatchimpClient.sendTextMessage(cleanPhone, copyMessage);
        return;
      } else {
        const askCopyTopic =
          `✍️ *Generador de Copys de Alto Impacto (100% Gratuito)*\n\n` +
          `¡Con gusto te redacto un texto vendedor! Cuéntame qué producto, servicio o promoción deseas anunciar hoy.\n\n` +
          `📋 *Ejemplo:* _"Promo 2x1 en hamburguesas los viernes con papas y refresco"_`;

        recordHistory(cleanPhone, 'model', askCopyTopic);
        await whatchimpClient.sendTextMessage(cleanPhone, askCopyTopic);
        return;
      }
    }

    // ── C.2 SOLICITUD DE ASESORÍA ESTRATÉGICA Y CONSEJOS DE MARKETING (100% GRATIS) ──
    if (userText.trim() === '3' || /^(3|asesoria|asesoría|consejo|consejos|estrategia|marketing|tips|ayuda de marketing|como vender|estrategias)/i.test(userText.trim())) {
      const queryTopic = userText.replace(/^(3|asesoria|asesoría|consejo|consejos|estrategia|marketing|tips|ayuda de marketing|como vender|estrategias)\s*(para|de|sobre)?\s*/i, '').trim();

      if (queryTopic.length > 5) {
        await whatchimpClient.sendTextMessage(cleanPhone, `💡 *Estructurando consejos estratégicos de marketing para "${queryTopic}"...* ⏳`);
        const trialCheck = whatsAppStore.isTrialConsumed(cleanPhone, user.email);
        const advice = await handleOmnichannelConsultation(
          user,
          `El cliente solicita asesoría estratégica de marketing y consejos de venta para su negocio: "${queryTopic}". Bríndale recomendaciones prácticas de conversión, ideas de ofertas/combos atractivos, cómo posicionar su marca y cómo redactar o estructurar su publicidad. Formato cálido, directo y persuasivo para WhatsApp.`,
          user.plan,
          user.credits,
          trialCheck.consumed,
          cleanPhone
        );
        const fullAdviceMsg =
          `${advice}\n\n` +
          `💡 ${advisoryQuotaText()}\n\n` +
          `🎨 *¿Deseas materializar esta idea en un Flyer Comercial en 8K?*\n` +
          `Solo escribe: *DISEÑAR* o envíame fotos reales de tu producto.`;

        recordHistory(cleanPhone, 'model', fullAdviceMsg);
        await whatchimpClient.sendTextMessage(cleanPhone, fullAdviceMsg);
        return;
      } else {
        const askAdviceTopic =
          `💡 *Hub de Asesoría Estratégica & Marketing Comercial ${isPreLaunchPeriod() ? '(Ilimitado — Período de Lanzamiento 🎉)' : '(Cuota según tu plan)'}* 🚀✨\n\n` +
          `¡En FUTURA te asesoramos para hacer crecer tu marca y multiplicar tus ventas!\n\n` +
          `Dime qué desafío o duda tienes hoy sobre tu negocio:\n` +
          `• 🎯 *Ofertas y Combos:* Cómo estructurar promociones atractivas (ej: 2x1, combos gastronómicos, descuentos).\n` +
          `• 📅 *Campañas de Temporada:* Días festivos, quincenas, fines de semana.\n` +
          `• 📱 *Atracción de Clientes:* Qué publicar para generar ventas directas en WhatsApp e Instagram.\n` +
          `• 🏷️ *Identidad y Precios:* Cómo comunicar valor y no competir solo por precio.\n\n` +
          `👉 *Cuéntame sobre tu negocio o producto* y te daré recomendaciones estratégicas de inmediato.`;

        recordHistory(cleanPhone, 'model', askAdviceTopic);
        await whatchimpClient.sendTextMessage(cleanPhone, askAdviceTopic);
        return;
      }
    }

    // ── SUBDIVISIONES DIRECTAS DE FUTURA CREATIVE STUDIO (A, B, C, D) ──
    if (/^(a|1a|tengo logo|subir logo|ya tengo logo|mi logo|cargar logo|adjuntar logo)$/i.test(userText.trim())) {
      const askLogo =
        `📸 *¡Excelente! Envía por este chat la foto o archivo de tu logo.* 🎨\n\n` +
        `• Lo registraremos automáticamente en tu Bóveda de Marca en la nube.\n` +
        `• A partir de ese momento, FUTURA lo integrará automáticamente en la cabecera de todos tus flyers y piezas comerciales en calidad 8K.\n\n` +
        `👉 Simplemente adjunta la imagen de tu logo aquí como foto o documento.`;
      recordHistory(cleanPhone, 'model', askLogo);
      await whatchimpClient.sendTextMessage(cleanPhone, askLogo);
      return;
    }

    // ── RESPUESTA INTELIGENTE Y DIRECTA A "NO TENGO NADA" ──
    if (/^(no tengo nada|no tengo nada de eso|no tengo material|no poseo nada|no tengo ni idea)$/i.test(userText.trim())) {
      setSessionState(cleanPhone, 'IDLE');
      const noTengoNadaMsg =
        `✨ *¡No te preocupes en lo absoluto!* En *FUTURA* no necesitas tener nada preparado: nosotros creamos todo desde cero para ti 🚀\n\n` +
        `Para empezar a trabajar juntos y entregarte tu primer diseño, cuéntame:\n\n` +
        `1️⃣ ¿Cómo se llama tu negocio (o si deseas que lleve tu propio nombre)?\n` +
        `2️⃣ ¿Qué producto, servicio o logotipo deseas crear hoy?\n\n` +
        `👉 _(Por ejemplo: "Quiero un logotipo navideño con mi nombre" o "Vendo comida rápida y quiero un flyer publicitario")_.`;
      recordHistory(cleanPhone, 'model', noTengoNadaMsg);
      await whatchimpClient.sendTextMessage(cleanPhone, noTengoNadaMsg);
      return;
    }

    // ── C.1 DETECCIÓN AMPLIA Y NATURAL DE SOLICITUD DE LOGOTIPO ──
    const isLogoRequestNatural = 
      /^(b|1b|crear logo|diseñar logo|no tengo logo|quiero un logo|hacer logo|nuevo logo|hacer un logo|diseño de logo)$/i.test(userText.trim()) ||
      /\b(?:crear|diseñar|hacer|quiero|necesito|generar)\s+(?:un\s+)?(?:mi\s+)?(?:nuevo\s+)?(?:logotipo|logo|isotipo)\b/i.test(userText) ||
      /\b(?:mi\s+logotipo|mi\s+logo)\s+(?:que\s+sea|con|de)\b/i.test(userText);

    if (isLogoRequestNatural) {
      const isMember = user.isVerified && user.credits > 0 && user.plan !== 'PROSPECTO';
      const isChristmas = /navideñ[oa]|navidad|christmas/i.test(userText);
      const wantsOwnName = /que\s+diga\s+(?:mi\s+)?nombre|con\s+mi\s+nombre|lleve\s+mi\s+nombre/i.test(userText);
      const explicitNameMatch = userText.match(/(?:se\s+llama|nombre\s+es|que\s+diga|texto\s+es|marca\s+es)\s+["']?([A-Za-z0-9\sáéíóúñÁÉÍÓÚÑ]+?)["']?(?:\.|$|,|\s+y\s+|\s+que\s+)/i);

      let detectedBrandName: string | undefined;
      if (explicitNameMatch && explicitNameMatch[1]) {
        detectedBrandName = explicitNameMatch[1].trim();
      } else if (wantsOwnName && user.name && !/^(emprendedor|prospecto|cliente|usuario)$/i.test(user.name.trim())) {
        detectedBrandName = user.clientRealName || user.name;
      } else if (user.brandName && user.brandName !== 'Emprendedor') {
        detectedBrandName = user.brandName;
      }

      if (isChristmas && detectedBrandName) {
        // PROACTIVO: El usuario pidió logo navideño y tenemos el nombre -> Formular y autorizar de inmediato
        const promptToRun = `Clean elegant Christmas themed vector logo design for '${detectedBrandName}'. Christmas festive aesthetics, ruby red, pine green and warm golden accents, modern luxury emblem, pure white solid background, isolated corporate mark, vector graphics style, 8K ultra HD, centered, zero clutter, zero distorted text.`;
        const concept = `Logotipo Navideño Oficial (${detectedBrandName})`;
        session.briefing = {
          assetType: 'LOGO',
          brandName: detectedBrandName,
          visualStyle: 'Navideño festivo elegante, rojo rubí, verde pino y detalles dorados',
          aspectRatio: '1:1'
        };
        session.pendingPrompt = promptToRun;
        session.pendingConcept = concept;
        session.pendingAspectRatio = '1:1';
        setSessionState(cleanPhone, isMember ? 'AWAITING_RENDER_AUTH' : 'AWAITING_TRIAL_RENDER_AUTH', {
          briefing: session.briefing,
          pendingPrompt: promptToRun,
          pendingConcept: concept,
          pendingAspectRatio: '1:1'
        });

        const fastTrackMsg =
          `🎄 *¡Dirección de Arte de tu Logotipo Navideño Lista!* ✨🏛️\n\n` +
          `• *Nombre del Logo:* *${detectedBrandName}*\n` +
          `• *Estilo:* Navideño festivo elegante en tonos rojo rubí, verde pino y acentos dorados.\n` +
          `• *Formato Canónico:* 1:1 Cuadrado aislado sobre fondo blanco puro (para vectorización y sus 4 variantes oficiales).\n\n` +
          (isMember
            ? `⚡ *Control de Consumo:* 1 Crédito (Saldo disponible: ${user.credits} créditos).\n\n`
            : `🎁 *Costo:* 0 Créditos (Muestra de Cortesía con Marca de Agua Central FUTURA).\n\n`) +
          `👉 ¿Damos la orden para renderizar tu logotipo en calidad Ultra HD 8K?\n` +
          `Responde: *SI* o *AUTORIZAR*.`;

        recordHistory(cleanPhone, 'model', fastTrackMsg);
        await whatchimpClient.sendTextMessage(cleanPhone, fastTrackMsg);
        return;
      }

      if (isChristmas && !detectedBrandName) {
        setSessionState(cleanPhone, isMember ? 'AWAITING_BRIEFING' : 'AWAITING_TRIAL_BRIEFING', {
          briefing: {
            assetType: 'LOGO',
            visualStyle: 'Navideño festivo elegante, rojo rubí, verde pino y detalles dorados',
            aspectRatio: '1:1'
          }
        });
        const askNameForChristmas =
          `🎄 *¡Me encanta la idea de tu logotipo Navideño!* ✨🎅\n\n` +
          `Diseñaremos un emblema festivo de alta gama con detalles dorados, rojo y verde pino.\n\n` +
          `👉 *¿Qué nombre o palabra exacta deseas que lleve el logo?*\n` +
          `_(Ejemplo: "${user.name || 'Mercedes'}", "Familia Pérez", o el nombre de tu emprendimiento)_\n\n` +
          `Escríbeme el nombre y de inmediato te formularé la propuesta para renderizar en 8K.`;
        recordHistory(cleanPhone, 'model', askNameForChristmas);
        await whatchimpClient.sendTextMessage(cleanPhone, askNameForChristmas);
        return;
      }

      // Solicitud general de logo
      const targetState = isMember ? 'AWAITING_BRIEFING' : 'AWAITING_TRIAL_BRIEFING';
      setSessionState(cleanPhone, targetState, {
        briefing: { assetType: 'LOGO', aspectRatio: '1:1' }
      });
      const askNewLogo =
        `🎨 *¡Diseñemos la Identidad Visual de tu Marca!* 🏛️✨\n\n` +
        `FUTURA creará tu logotipo canónico profesional aislado sobre fondo blanco puro y derivará tu sistema de *4 Variantes Oficiales*:\n` +
        `1. *Vertical Canónico*\n` +
        `2. *Isotipo Puro*\n` +
        `3. *Dark Edition*\n` +
        `4. *Lockup Horizontal*\n\n` +
        `Para comenzar, indícame en un solo mensaje:\n` +
        `1️⃣ *Nombre exacto de tu Marca o Negocio*\n` +
        `2️⃣ *Rubro o estilo que te guste* (Ej: Minimalista moderno, elegante, dorado con negro, navideño, etc.)`;
      recordHistory(cleanPhone, 'model', askNewLogo);
      await whatchimpClient.sendTextMessage(cleanPhone, askNewLogo);
      return;
    }

    // ── NOTIFICACIÓN EXPLÍCITA: AVANZAR DIRECTO SIN LOGO ──
    if (/(?:no\s+(?:quiero|deseo|voy\s+a\s+usar|necesito|tengo)\s+(?:un\s+)?logo|avanzar\s+sin\s+logo|omitir\s+logo|continuar\s+sin\s+logo|sin\s+logotipo|sin\s+logo)/i.test(userText.trim())) {
      user.prefersNoLogo = true;
      whatsAppStore.saveUser(user);

      const isMember = user.isVerified && user.credits > 0 && user.plan !== 'PROSPECTO';
      const targetState = isMember ? 'AWAITING_BRIEFING' : 'AWAITING_TRIAL_BRIEFING';
      setSessionState(cleanPhone, targetState, {
        briefing: { assetType: 'FLYER' }
      });

      const noLogoConfirm =
        `🚀 *¡Entendido perfectamente, ${user.name}! Avanzamos directo sin logotipo.*\n\n` +
        `Hemos configurado tu cuenta en *Modalidad Sin Logo*: tus Flyers Comerciales y Mockups 3D se diseñarán resaltando el nombre de tu marca con tipografía publicitaria de alto impacto en cabecera.\n\n` +
        `📢 *¿Qué producto o promoción deseas anunciar hoy?*\n` +
        `• Escribe tu oferta o producto comercial (Ej: _"Combo Hamburguesa doble con papas a $6"_)\n` +
        `• O envíame fotos reales de tus productos para estructurar tu flyer 8K de inmediato.`;

      recordHistory(cleanPhone, 'model', noLogoConfirm);
      await whatchimpClient.sendTextMessage(cleanPhone, noLogoConfirm);
      return;
    }

    if (/^(c|1c|flyer|crear flyer|diseñar flyer|publicidad|quiero un flyer|hacer flyer)$/i.test(userText.trim()) ||
        /\b(?:crear|diseñar|hacer|quiero|necesito|generar)\s+(?:un\s+)?(?:flyer|volante|publicidad|anuncio|afiche|poster)\b/i.test(userText)) {
      const isMember = user.isVerified && user.credits > 0 && user.plan !== 'PROSPECTO';
      const targetState = isMember ? 'AWAITING_BRIEFING' : 'AWAITING_TRIAL_BRIEFING';
      setSessionState(cleanPhone, targetState, {
        briefing: { assetType: 'FLYER' }
      });
      const askFlyer =
        `📢 *¡Vamos a crear tu Flyer Comercial Ultra HD 8K!* 🎨✨\n\n` +
        `📸 *Si tienes fotos reales de tus productos*, envíalas por aquí y las usaremos de base.\n` +
        `✍️ O cuéntame qué oferta o producto deseas promocionar:\n` +
        `   _(Ej: "Promo 2x1 en hamburguesas los viernes a $6 con delivery gratis")_\n\n` +
        `FUTURA se encargará de la dirección de arte, iluminación de estudio y tipografía comercial.`;
      recordHistory(cleanPhone, 'model', askFlyer);
      await whatchimpClient.sendTextMessage(cleanPhone, askFlyer);
    }

    if (/^(d|1d|mockup|empaque|packaging|diseño 3d|mockup 3d|render 3d)$/i.test(userText.trim())) {
      const isMember = user.isVerified && user.credits > 0 && user.plan !== 'PROSPECTO';
      const targetState = isMember ? 'AWAITING_BRIEFING' : 'AWAITING_TRIAL_BRIEFING';
      setSessionState(cleanPhone, targetState, {
        briefing: { assetType: 'MOCKUP' }
      });
      const askMockup =
        `📦 *¡Creemos tu Mockup 3D Fotorrealista!* 🏷️✨\n\n` +
        `Aplicaremos tu marca sobre empaques y productos de alta gama.\n\n` +
        `¿Qué tipo de producto o empaque deseas presentar?\n` +
        `• Vaso de café / Bebidas\n` +
        `• Caja de pizza / Hamburguesa / Delivery\n` +
        `• Botella o envase cosmético\n` +
        `• Bolsa boutique o empaque kraft\n\n` +
        `👉 Escribe el tipo de empaque o producto que deseas modelar.`;
      recordHistory(cleanPhone, 'model', askMockup);
      await whatchimpClient.sendTextMessage(cleanPhone, askMockup);
      return;
    }

    // ── D. ACCESO A FUTURA CREATIVE STUDIO O SOLICITUD DE DISEÑO ──
    const isStudioNav = userText === '2' || /^(estudio|studio|creative studio|crear)$/i.test(userText.trim()) || (/^(diseñar|diseño)$/i.test(userText.trim()) && userText.trim().length <= 7);
    if (isStudioNav) {
      await sendCreativeStudioMenu(cleanPhone, user);
      return;
    }

    if (/^(diseñar|diseño|flyer|crear flyer|hacer flyer|diseñame|quiero un diseño|quiero un flyer|hacer publicidad|logo|crear logo|diseñar logo|hacer logo|quiero un logo|mockup|empaque)/i.test(userText)) {
      const conceptInline = userText.replace(/^(2|diseñar|diseño|flyer|crear flyer|hacer flyer|diseñame|quiero un diseño|quiero un flyer|hacer publicidad|crear logo|diseñar logo|hacer logo|quiero un logo|logo|mockup|empaque|estudio|studio|creative studio|crear)\s*(para|de)?\s*/i, '').trim();
      const isMember = user.isVerified && user.credits > 0 && user.plan !== 'PROSPECTO';

      if (isMember) {
        if (user.credits < 1) {
          const noCreditsReply =
            `⚠️ *Créditos Agotados:*\n\n` +
            `Has consumido los créditos disponibles de tu membresía actual.\n\n` +
            `🔋 Para continuar diseñando piezas 8K con FUTURA 2.5:\n` +
            `• *Recarga un Paquete Adicional:* Mini Pack (+10) por $5, Standard (+25) por $10, o Agency Boost (+60) por $20.\n` +
            `• *O renueva tu membresía:* PILOT ($10), PRO ($22) o AGENCY ($45).\n\n` +
            `👉 Escribe *RECARGAS* o *PLANES* para reactivar tu cupo de diseño al instante.`;
          recordHistory(cleanPhone, 'model', noCreditsReply);
          await whatchimpClient.sendTextMessage(cleanPhone, noCreditsReply);
          return;
        }

        if (conceptInline.length > 5) {
          await whatchimpClient.sendTextMessage(cleanPhone, `🎯 *Estructurando la dirección de arte para tu idea...* ⏳`);
          const evaluation = await guideCreativeBriefingWithAI(
            user.name,
            conceptInline,
            user,
            session.briefing,
            session.history || []
          );
          session.briefing = evaluation.updatedBriefing;

          if (evaluation.isComplete && evaluation.briefingSummary && evaluation.ideogramPrompt) {
            setSessionState(cleanPhone, 'AWAITING_RENDER_AUTH', {
              pendingConcept: evaluation.briefingSummary,
              pendingPrompt: evaluation.ideogramPrompt,
              briefing: evaluation.updatedBriefing
            });

            const isLogo = evaluation.updatedBriefing?.assetType === 'LOGO';
            const isMockup = evaluation.updatedBriefing?.assetType === 'MOCKUP';
            let directAuth = '';

            if (isLogo) {
              directAuth =
                `✨ *¡Propuesta de Logotipo Canónico Definida!* 🎨🏛️\n\n` +
                `${evaluation.briefingSummary}\n\n` +
                `📐 *Formato Canónico:* 1:1 Cuadrado aislado sobre fondo blanco puro.\n` +
                `• Listo para vectorizar y derivar tus *4 Variantes Oficiales* (Vertical Canónico, Isotipo Puro, Dark Edition y Horizontal).\n\n` +
                `⚡ *Control de Calidad:*\n` +
                `• Motor: FUTURA 2.5 (Calidad Ultra HD 8K).\n` +
                `• Consumo: *1 Crédito* (Saldo disponible: ${user.credits} créditos).\n` +
                `• Sincronizado automáticamente con tu Bóveda de Marca en web.\n\n` +
                `👉 ¿Damos la orden para renderizar tu logotipo en 8K?\n` +
                `Responde: *SI* o *AUTORIZAR* (o dime si deseas ajustar algún color o elemento).`;
            } else if (isMockup) {
              directAuth =
                `✨ *¡Propuesta de Mockup 3D Definida!* 📦✨\n\n` +
                `${evaluation.briefingSummary}\n\n` +
                `⚡ *Control de Calidad:*\n` +
                `• Motor: FUTURA 2.5 (Calidad Ultra HD 8K).\n` +
                `• Consumo: *1 Crédito* (Saldo disponible: ${user.credits} créditos).\n\n` +
                `👉 ¿Damos la orden para modelar tu mockup en 8K?\n` +
                `Responde: *SI* o *AUTORIZAR*.`;
            } else {
              const aspectLabel = (evaluation.updatedBriefing?.aspectRatio || '4:5') === '4:5'
                ? '4:5 (Vertical Feed — Mayor Impacto Visual)'
                : (evaluation.updatedBriefing?.aspectRatio === '1:1'
                  ? '1:1 (Cuadrado Tradicional — Catálogo / Post)'
                  : (evaluation.updatedBriefing?.aspectRatio === '9:16'
                    ? '9:16 (Historia / Estados de WhatsApp / TikTok)'
                    : '16:9 (Horizontal Panorámico / Banner Web)'));

              directAuth =
                `✨ *¡Dirección de Arte y Briefing Definido!* 🎯\n\n` +
                `${evaluation.briefingSummary}\n\n` +
                `📐 *Relación de Aspecto (Tamaño):* ${aspectLabel}\n` +
                `  _(Si deseas otro tamaño, responde: *4:5*, *1:1* o *historia*)_\n\n` +
                `⚡ *Control de Consumo y Calidad:*\n` +
                `• Motor: FUTURA 2.5 (Calidad Ultra HD 8K).\n` +
                `• Consumo: *1 Crédito* (Saldo disponible: ${user.credits} créditos).\n` +
                (user.legalRif ? `• Sello Legal RIF: *${user.legalRif}* estampado.\n` : '') +
                `• Sincronizado automáticamente con tu Bóveda de Marca en web.\n\n` +
                `👉 ¿Damos la orden al Motor FUTURA 2.5 para renderizar tu diseño en 8K?\n` +
                `Responde: *SI* o *AUTORIZAR* (o indica el formato que prefieras).`;
            }

            recordHistory(cleanPhone, 'model', directAuth);
            await whatchimpClient.sendTextMessage(cleanPhone, directAuth);
            return;
          } else {
            setSessionState(cleanPhone, 'AWAITING_BRIEFING', { briefing: evaluation.updatedBriefing });
            recordHistory(cleanPhone, 'model', evaluation.conversationalReply);
            await whatchimpClient.sendTextMessage(cleanPhone, evaluation.conversationalReply);
            return;
          }
        }

        if (!user.brandLogoUrl && !user.prefersNoLogo) {
          setSessionState(cleanPhone, 'AWAITING_BRIEFING', { briefing: { assetType: 'LOGO' } });
          const askLogoPrompt =
            `🎨 *¡Excelente, ${user.name}! En FUTURA todo parte del Paso 1 (Identidad y Logotipo):* 🏛️✨\n\n` +
            `Tienes dos maneras para comenzar:\n\n` +
            `🅰️ *Manera 1 (Si ya tienes un logo):*\n` +
            `   📸 Envíamelo por aquí como foto o archivo para guardarlo en tu Bóveda de Marca. Todo saldrá según tu logo y tus datos.\n\n` +
            `🅱️ *Manera 2 (Si no tienes logo):*\n` +
            `   • 🎨 *Para Crearlo:* Cuéntame en un mensaje el *Nombre exacto de tu negocio*, *Rubro o producto que vendes* y *Estilo o colores*. Diseñaremos tu logo canónico y sus 4 variantes oficiales para tu aprobación.\n` +
            `   • 🚀 *Para Avanzar sin Logo:* Escribe *SIN LOGO* y pasamos de inmediato a tus flyers comerciales destacando el nombre de tu marca en tipografía publicitaria de impacto.`;
          recordHistory(cleanPhone, 'model', askLogoPrompt);
          await whatchimpClient.sendTextMessage(cleanPhone, askLogoPrompt);
          return;
        }

        const hasLogo = Boolean(user.brandLogoUrl);
        setSessionState(cleanPhone, 'AWAITING_BRIEFING', { briefing: { assetType: 'FLYER' } });
        const askConcept =
          `🎨 *¡Listo, ${user.name}! Vamos a crear tu flyer comercial 8K:* 🚀\n\n` +
          (hasLogo
            ? `Tu logotipo oficial ya está activo en tu Bóveda de Marca ✅\n\n`
            : `Modalidad de producción directa sin logotipo activa 🚀\n\n`) +
          `Solo dime en *un solo mensaje* (o por audio):\n` +
          `👉 *¿Qué producto o promoción deseas anunciar?* (Ejemplo: _"Combo Hamburguesa doble con papas a $6 y delivery gratis"_ o _"2x1 en pizzas familiares"_)\n\n` +
          `📸 *Si tienes foto de tu producto real*, envíala por aquí y la integro de inmediato.\n\n` +
          `⚡ _Con solo eso, yo me encargo de la dirección de arte publicitaria, la iluminación y la tipografía comercial 8K ${hasLogo ? 'con tu logo integrado en la cabecera' : 'con titular de marca de alto impacto'}._`;
        recordHistory(cleanPhone, 'model', askConcept);
        await whatchimpClient.sendTextMessage(cleanPhone, askConcept);
        return;
      }

      const trialCheck = whatsAppStore.isTrialConsumed(cleanPhone, user.email);
      if (trialCheck.consumed) {
        const canalText = trialCheck.channel === 'WEB' ? 'la plataforma web' : 'WhatsApp';
        const expiredTrial =
          `🔒 *Muestra Gratuita Ya Consumida*\n\n` +
          `Tu cuenta ya utilizó su única generación de cortesía (a través de *${canalText}*).\n\n` +
          `🎯 *Para continuar creando diseños profesionales sin marca de agua, adquiere una membresía oficial:*\n\n` +
          `• 📱 *FUTURA LITE ($10 USD/mes):* 15 Renders comerciales en WhatsApp + Asesoría y Copys incluidos.\n` +
          `• 🚀 *PLAN PILOT ($10 USD/mes):* 25 Renders + Suite Web completa.\n` +
          `• ⭐ *PLAN PRO ($22 USD/mes):* 70 Renders + Mockups 3D.\n` +
          `• 👑 *PLAN AGENCY ($45 USD/mes):* 150 Renders + Manual de Marca formal.\n\n` +
          `👉 Escribe *PLANES* (o 3) para ver las coordenadas bancarias de activación en Dólares ($ USD) o Bolívares a Tasa Oficial BCV.`;
        recordHistory(cleanPhone, 'model', expiredTrial);
        await whatchimpClient.sendTextMessage(cleanPhone, expiredTrial);
        return;
      }

      if (conceptInline.length <= 5) {
        setSessionState(cleanPhone, 'AWAITING_TRIAL_BRIEFING', { briefing: { assetType: 'FLYER' } });
        const askConcept =
          `🎁 *¡Vamos a preparar tu muestra publicitaria gratuita en 8K!* 🎨✨\n\n` +
          `Para entregarte un diseño de máximo impacto, cuéntame en un solo mensaje:\n\n` +
          `1️⃣ ¿Cómo se llama tu marca o negocio?\n` +
          `2️⃣ ¿Qué producto, promo o logotipo deseas crear hoy?\n\n` +
          `📸 *O envíame una foto* de tu producto o tu logo para comenzar de inmediato.\n\n` +
          `💡 _(Si ya tienes cuenta en https://futura.com.ve, puedes escribir tu correo para sincronizarla cuando desees)._`;
        recordHistory(cleanPhone, 'model', askConcept);
        await whatchimpClient.sendTextMessage(cleanPhone, askConcept);
        return;
      }

      if (conceptInline.length > 5) {
        await whatchimpClient.sendTextMessage(cleanPhone, `🎯 *Estructurando la dirección de arte de tu muestra...* ⏳`);
        const evaluation = await guideCreativeBriefingWithAI(
          user.name,
          conceptInline,
          user,
          session.briefing,
          session.history || []
        );
        session.briefing = evaluation.updatedBriefing;

        if (evaluation.isComplete && evaluation.briefingSummary && evaluation.ideogramPrompt) {
          setSessionState(cleanPhone, 'AWAITING_TRIAL_RENDER_AUTH', {
            pendingConcept: evaluation.briefingSummary,
            pendingPrompt: evaluation.ideogramPrompt,
            briefing: evaluation.updatedBriefing
          });

          const isLogo = evaluation.updatedBriefing?.assetType === 'LOGO';
          const isMockup = evaluation.updatedBriefing?.assetType === 'MOCKUP';
          let trialDirectAuth = '';

          if (isLogo) {
            trialDirectAuth =
              `✨ *¡Propuesta de Muestra de Logotipo Definida!* 🎨🏛️\n\n` +
              `${evaluation.briefingSummary}\n\n` +
              `📐 *Formato Canónico:* 1:1 Cuadrado aislado sobre fondo blanco puro (para vectorización y sus 4 variantes oficiales).\n` +
              `🎁 *Costo:* 0 Créditos (Muestra Única de Cortesía con Marca de Agua Central FUTURA).\n\n` +
              `👉 ¿Damos la orden al Motor FUTURA 2.5 para generar tu logotipo de prueba en 8K?\n` +
              `Responde: *SI* o *AUTORIZAR* (o dime qué deseas ajustar).`;
          } else if (isMockup) {
            trialDirectAuth =
              `✨ *¡Propuesta de Muestra de Mockup 3D Definida!* 📦✨\n\n` +
              `${evaluation.briefingSummary}\n\n` +
              `🎁 *Costo:* 0 Créditos (Muestra Única de Cortesía con Marca de Agua Central FUTURA).\n\n` +
              `👉 ¿Damos la orden al Motor FUTURA 2.5 para modelar tu mockup en 8K?\n` +
              `Responde: *SI* o *AUTORIZAR*.`;
          } else {
            trialDirectAuth =
              `✨ *¡Dirección de Arte de tu Muestra Definida!* 🎯\n\n` +
              `${evaluation.briefingSummary}\n\n` +
              `🎁 *Costo:* 0 Créditos (Muestra Única de Cortesía con Marca de Agua Central FUTURA).\n\n` +
              `👉 ¿Damos la orden al Motor FUTURA 2.5 para generar tu diseño de prueba en 8K?\n` +
              `Responde: *SI* o *AUTORIZAR* (o dime qué deseas ajustar).`;
          }

          recordHistory(cleanPhone, 'model', trialDirectAuth);
          await whatchimpClient.sendTextMessage(cleanPhone, trialDirectAuth);
          return;
        } else {
          setSessionState(cleanPhone, 'AWAITING_TRIAL_BRIEFING', { briefing: evaluation.updatedBriefing });
          recordHistory(cleanPhone, 'model', evaluation.conversationalReply);
          await whatchimpClient.sendTextMessage(cleanPhone, evaluation.conversationalReply);
          return;
        }
      }

      if (!user.brandLogoUrl && !user.prefersNoLogo) {
        setSessionState(cleanPhone, 'AWAITING_TRIAL_BRIEFING', { briefing: { assetType: 'LOGO' } });
        const askTrialLogo =
          `🎨 *Muestra Oficial FUTURA: Paso 1 (Identidad y Logotipo)* 🏛️✨\n\n` +
          `Para comenzar tu muestra de cortesía, tienes dos maneras:\n\n` +
          `🅰️ *Manera 1 (Si ya tienes logo):*\n` +
          `   📸 Envíalo por este chat como foto o archivo para guardarlo en tu Bóveda de Marca. Tu muestra saldrá con tu logo oficial en cabecera.\n\n` +
          `🅱️ *Manera 2 (Si no tienes logo):*\n` +
          `   • 🎨 *Para Diseñarlo:* Indícame *Nombre de tu Marca*, *Rubro comercial* y *Colores*. Generaremos tu logotipo canónico aislado sobre fondo blanco y sus 4 variantes oficiales.\n` +
          `   • 🚀 *Para Avanzar sin Logo:* Escribe *SIN LOGO* para generar tu muestra publicitaria comercial de inmediato destacando el nombre de tu marca en tipografía.`;
        recordHistory(cleanPhone, 'model', askTrialLogo);
        await whatchimpClient.sendTextMessage(cleanPhone, askTrialLogo);
        return;
      }

      const hasTrialLogo = Boolean(user.brandLogoUrl);
      setSessionState(cleanPhone, 'AWAITING_TRIAL_BRIEFING', { briefing: { assetType: 'FLYER' } });
      const askTrialConcept =
        `🎨 *Generación de Muestra Gratuita 8K (1 Sola Vez)*\n\n` +
        (hasTrialLogo
          ? `Tu logotipo oficial ya está registrado en tu Bóveda de Marca ✅\n\n`
          : `Modalidad sin logotipo activa para tu muestra de prueba 🚀\n\n`) +
        `Para preparar tu flyer comercial publicitario, indícame:\n` +
        `👉 *¿Qué producto o promo deseas anunciar?* (Ej: _"Promo 2x1 en hamburguesas los viernes"_)\n` +
        `📸 *O envíame una foto de tu producto real.*`;
      recordHistory(cleanPhone, 'model', askTrialConcept);
      await whatchimpClient.sendTextMessage(cleanPhone, askTrialConcept);
      return;
    }

    // ── E. PLANES, PRECIOS Y MEMBRESÍAS (Opción 4 o "planes", "precio", "costo", "membresia", "recarga") ──
    if (userText === '4' || /^(planes|plan|precios|precio|costo|costos|membresias|membresia|recarga|recargas|pagar|comprar)/i.test(userText)) {
      setSessionState(cleanPhone, 'AWAITING_PAYMENT_REF', {
        pendingItem: user.plan === 'PROSPECTO' ? 'Membresía FUTURA LITE' : 'Membresía / Recarga FUTURA',
        pendingAmount: 10
      });

      const plansMessage =
        `💎 *Membresías Oficiales FUTURA (Dólares $ USD o Bolívares a Tasa Oficial BCV)* 🚀\n\n` +
        `Elige la opción ideal para potenciar la imagen y ventas de tu negocio:\n\n` +
        `📱 *1. FUTURA LITE — $10 USD/mes (o en Bs a Tasa BCV)*\n` +
        `• 15 Renders publicitarios Ultra HD 8K en este chat de WhatsApp.\n` +
        `• Redacción de copys comerciales y asesoría de imagen ilimitada.\n` +
        `• Soporte para subir fotos de tus productos reales y Bóveda de Marca.\n\n` +
        `🚀 *2. PLAN PILOT — $10 USD/mes (o en Bs a Tasa BCV)*\n` +
        `• 25 Renders de diseño publicitario + Acceso completo a Suite Web (futura.com.ve).\n\n` +
        `⭐ *3. PLAN PRO — $22 USD/mes (o en Bs a Tasa BCV)*\n` +
        `• 70 Renders + Mockups 3D gastronómicos y de productos + Kit de Marca.\n\n` +
        `👑 *4. PLAN AGENCY — $45 USD/mes (o en Bs a Tasa BCV)*\n` +
        `• 150 Renders + Manual de Identidad Visual corporativo formal (7 páginas).\n\n` +
        `🔋 *PAQUETES DE RECARGA DE CRÉDITOS (Exclusivos para Miembros Activos):*\n` +
        `• *Mini Pack (+10 Renders 8K):* $5 USD (o en Bs a Tasa BCV)\n` +
        `• *Standard Pack (+25 Renders 8K):* $10 USD (o en Bs a Tasa BCV)\n` +
        `• *Agency Boost (+60 Renders 8K):* $20 USD (o en Bs a Tasa BCV)\n\n` +
        `🏦 *Canales Oficiales de Pago:*\n` +
        `• *Pago Móvil (Bolívares exactamente a Tasa Oficial BCV):*\n` +
        `  - *Bancos:* BDV (0102) | BDT (0175) | Banco Venezolano de Crédito (0104)\n` +
        `  - *Teléfono:* 0412-9486239\n` +
        `  - *Cédula:* V-24.829.302 (24829302)\n\n` +
        `• *Binance Pay ($ USD):*\n` +
        `  - *Pay ID:* 407858283\n` +
        `  - *QR Oficial:* https://futura.com.ve/binance_qr.png\n\n` +
        `👉 Una vez realizado tu pago, escribe por este chat tu *referencia bancaria o ID de Binance* (ej: _"Pago Móvil BDV Ref: 123456 para Plan Pilot"_) para activar tu cuenta de inmediato.`;

      recordHistory(cleanPhone, 'model', plansMessage);
      await whatchimpClient.sendTextMessage(cleanPhone, plansMessage);
      return;
    }

    // ── F. PERFIL Y CUENTA (Opción 1 o "cuenta", "perfil", "saldo", "panel", "mis creditos") ──
    if (userText === '1' || /^(cuenta|perfil|saldo|mis creditos|panel|mi cuenta|panel de cuenta|usuario)$/i.test(userText.trim())) {
      await sendAccountPanelMenu(cleanPhone, user);
      return;
    }

    // ── F.1 VINCULACIÓN DE CORREO WEB ──
    if (/^(vincular|vincular correo|vincular cuenta|enlazar web)$/i.test(userText.trim())) {
      setSessionState(cleanPhone, 'AWAITING_EMAIL_LINK');
      const askLink =
        `🔐 *Vinculación de Cuenta con https://futura.com.ve*\n\n` +
        `Por favor escribe tu *correo electrónico* registrado en la web para sincronizar tus créditos y Bóveda de Marca:\n\n` +
        `_(Ejemplo: tu-negocio@gmail.com)_`;
      recordHistory(cleanPhone, 'model', askLink);
      await whatchimpClient.sendTextMessage(cleanPhone, askLink);
      return;
    }

    // ── G. SOPORTE TÉCNICO Y ATENCIÓN HUMANA (Opción 5 o "soporte", "humano", "asesor", "ayuda") ──
    if (userText === '5' || /^(soporte|asesor|humano|persona|agente|operador|reclamo|falla)/i.test(userText)) {
      if (/^(humano|persona|agente|operador)/i.test(userText)) {
        const ticket = whatsAppStore.createTicket(cleanPhone, user.name, 'Solicitud de atención con asesor humano', false, 'Cliente solicita operador humano', true);
        const humanReply =
          `🙋‍♂️ *Atención con Asesor Humano Asignada:*\n\n` +
          `Hemos transferido tu conversación a la bandeja de atención preferencial (*Ticket ${ticket.id}*).\n\n` +
          `Un asesor de nuestro equipo humano te responderá directamente por aquí en breve.\n\n` +
          `Escribe *MENU* si deseas regresar al asistente automatizado.`;
        recordHistory(cleanPhone, 'model', humanReply);
        await whatchimpClient.sendTextMessage(cleanPhone, humanReply);
        return;
      }

      setSessionState(cleanPhone, 'AWAITING_TICKET_MSG');
      const askSupportMsg =
        `🛠️ *Centro de Atención y Soporte FUTURA 24/7:*\n\n` +
        `Nuestro motor inteligente está listo para resolver tus dudas técnicas u operativas al instante.\n\n` +
        `Por favor, cuéntame con detalle qué duda, dificultad o sugerencia tienes:`;
      recordHistory(cleanPhone, 'model', askSupportMsg);
      await whatchimpClient.sendTextMessage(cleanPhone, askSupportMsg);
      return;
    }

    // ──────────────────────────────────────────────────────────────
    // 4. ASESORÍA CONVERSACIONAL NATURAL CON GEMINI 2.5 FLASH
    // ──────────────────────────────────────────────────────────────
    const trialCheck = whatsAppStore.isTrialConsumed(cleanPhone, user.email);
    const aiResponse = await handleOmnichannelConsultation(
      user,
      userText,
      user.plan,
      user.credits,
      trialCheck.consumed,
      cleanPhone
    );

    recordHistory(cleanPhone, 'model', aiResponse);
    await whatchimpClient.sendTextMessage(cleanPhone, aiResponse);

    return { fromPhone: cleanPhone, userText, hasImage: !!incomingImageBuffer };
  } catch (err) {
    console.error('[WHATCHIMP WEBHOOK] Error procesando mensaje:', err);
    return { fromPhone: undefined, userText: undefined, hasImage: false };
  }
}

/**
 * Procesador Principal de Mensajes Entrantes de WhatsApp (Vercel Serverless Safe)
 * Await completo de todas las operaciones antes de enviar la respuesta HTTP
 * para garantizar que el runtime de Vercel no congele los procesos asíncronos.
 */
export async function whatchimpWebhookHandler(req: Request, res: Response) {
  // 🛑 KILL-SWITCH INMEDIATO Y TOTAL: EL BOT ESTÁ 100% APAGADO
  console.log('[BOT OFF] 🛑 Webhook recibido pero el BOT ESTÁ TOTALMENTE APAGADO. Cero respuestas automáticas.');
  return res.status(200).json({ status: 'bot_disabled_by_admin', message: 'Bot apagado por el administrador.' });

  const hitId = `HOOK-${Date.now()}`;
  const logItem: WebhookHistoryItem = {
    id: hitId,
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.path,
    ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
    query: req.query,
    body: req.body,
    status: 'PROCESSING'
  };
  recordWebhookHit(logItem);

  // Blindaje Anti-Reintentos de Webhook (Evita doble consumo y doble gasto en Ideogram)
  const rawBody = req.body || {};
  const msgId = rawBody.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.id 
    || rawBody.message_id 
    || rawBody.id
    || rawBody.data?.message_id;

  if (msgId && typeof msgId === 'string') {
    if (processedMessageIds.has(msgId)) {
      console.log(`[DEDUPLICATION] Mensaje de webhook duplicado ignorado: ${msgId}`);
      return res.status(200).json({ status: 'ignored_duplicate', id: msgId });
    }
    processedMessageIds.set(msgId, Date.now());
    if (processedMessageIds.size > 200) {
      const now = Date.now();
      for (const [k, v] of processedMessageIds.entries()) {
        if (now - v > 120000) processedMessageIds.delete(k);
      }
    }
  }

  try {
    const result = await processIncomingWhatsApp(req);
    logItem.status = 'SUCCESS';
    logItem.parsedPhone = result?.fromPhone;
    logItem.parsedText = result?.userText;
    logItem.hasImage = !!result?.hasImage;

    if (!res.headersSent) {
      res.status(200).json({ status: 'success', id: hitId, parsedPhone: result?.fromPhone });
    }
  } catch (err: any) {
    logItem.status = 'ERROR';
    logItem.error = String(err?.message || err);
    console.error('[WHATCHIMP WEBHOOK FATAL]', err);
    if (!res.headersSent) {
      res.status(200).json({ status: 'error_handled', error: String(err) });
    }
  }
}

/**
 * Endpoint de diagnóstico en vivo para inspeccionar los últimos eventos de webhook
 * Blindado: Requiere autorización administrativa estricta.
 */
export function whatchimpDebugLogHandler(req: Request, res: Response) {
  const adminSecret = process.env.ADMIN_SECRET || process.env.WHATCHIMP_API_KEY;
  const provided = req.headers['x-admin-key'] || (req.headers['authorization'] ? String(req.headers['authorization']).replace(/^Bearer\s+/i, '') : '') || req.query.secret || req.query.key;

  if (adminSecret && provided !== adminSecret) {
    return res.status(403).json({ error: 'Acceso denegado: Se requiere autorización administrativa maestra.' });
  }

  return res.json({
    total: webhookHistory.length,
    history: webhookHistory,
    sessionsCount: sessions.size,
    serverTime: new Date().toISOString()
  });
}


