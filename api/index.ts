import express from "express";
import chatWithAdvisorHandler from "./_gemini/chatWithAdvisor.js";
import chatAboutPhaseHandler from "./_gemini/chatAboutPhase.js";
import generateContentStrategyHandler from "./_gemini/generateContentStrategy.js";
import generateCreativeImageHandler from "./_gemini/generateCreativeImage.js";
import generateSocialCopyHandler from "./_gemini/generateSocialCopy.js";
import refineSocialCopyHandler from "./_gemini/refineSocialCopy.js";
import iconifySearchHandler from "./_gemini/iconifySearch.js";
import { transcribeAudioNote, synthesizeFuturaSpeech } from "./_gemini/voiceEngine.js";
import devAgentHandler from "./_admin/devAgent.js";
import supportTicketsHandler from "./_support/tickets.js";
import inferenceLogsHandler from "./_admin/inferenceLogs.js";
import { whatchimpWebhookHandler, whatchimpVerifyHandler, whatchimpDebugLogHandler } from "./_whatchimp/webhookHandler.js";
import whatsappMonitorHandler from "./_admin/whatsappMonitor.js";
import { whatsAppStore } from "./_whatchimp/store.js";
import { fetchAndWatermark, getTempPhoto, registerTempPhoto } from "./_utils/watermark.js";
import { manualPageHandler } from "./_whatchimp/manualRenderer.js";
// Sección 9: Identidad Unificada — endpoints de auth por WhatsApp
import sendWhatsAppCodeHandler from "./_auth/sendWhatsAppCode.js";
import verifyWhatsAppCodeHandler from "./_auth/verifyWhatsAppCode.js";
import { extractClientIp, verifyTurnstileToken } from "./_utils/turnstile.js";
import {
  handleRamaxStatus,
  handleRamaxClientAccess,
  handleRamaxAdminSession,
  handleRamaxAdminInventory,
  handleRamaxAdminKeys,
  handleRamaxAdminAdmins,
  handleRamaxClientQuoteRequest,
  handleRamaxClientQuoteList,
  handleRamaxAdminQuotes,
} from "./_ramax/inventoryPortal.js";
export { registerTempPhoto };

const app = express();

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    mode: "production",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    keyLength: process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.length : 0
  });
});

app.get("/api/diagnostics", (req, res) => {
  res.json({
    status: "ok",
    hasGeminiKey: !!process.env.GEMINI_API_KEY,
    geminiKeyLength: process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.length : 0
  });
});

app.get("/api/test-together", async (req, res) => {
  const togetherKey = (process.env.TOGETHER_API_KEY || '').trim();
  try {
    const togRes = await fetch("https://api.together.ai/v1/models", {
      headers: { "Authorization": `Bearer ${togetherKey}` }
    });
    const txt = await togRes.text();
    res.json({
      status: togRes.status,
      cfRay: togRes.headers.get("cf-ray"),
      contentType: togRes.headers.get("content-type"),
      bodySnippet: txt.substring(0, 300)
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Endpoint Proxy Inverso Oficial para Ideogram API Nativo v4 (api.ideogram.ai)
app.post("/api/proxy-ideogram", async (req, res) => {
  try {
    const ideogramKey = (
      req.headers["x-ideogram-api-key"] ||
      process.env.IDEOGRAM_API_KEY ||
      ""
    ).toString().replace(/['"]/g, '').trim();

    if (!ideogramKey) {
      return res.status(401).json({ error: "No IDEOGRAM_API_KEY configured on server" });
    }

    const body = req.body || {};
    const text_prompt = body.text_prompt || body.prompt || body.image_request?.prompt || "";
    let aspectRatio = body.aspect_ratio || body.aspectRatio || "ASPECT_1_1";
    if (aspectRatio === "1:1") aspectRatio = "ASPECT_1_1";
    else if (aspectRatio === "4:5" || aspectRatio === "portrait" || aspectRatio === "3:4") aspectRatio = "ASPECT_3_4";
    else if (aspectRatio === "9:16" || aspectRatio === "vertical") aspectRatio = "ASPECT_9_16";
    else if (aspectRatio === "16:9" || aspectRatio === "horizontal") aspectRatio = "ASPECT_16_9";

    const rendering_speed = body.rendering_speed || body.renderingSpeed || (body.model === "QUALITY" ? "QUALITY" : "TURBO");

    const payload = {
      text_prompt,
      aspect_ratio: aspectRatio,
      rendering_speed
    };

    console.log(`[PROXY IDEOGRAM v4] 🚀 Despachando a Ideogram v4 API Oficial (${aspectRatio}, ${rendering_speed})...`);
    const ideoRes = await fetch("https://api.ideogram.ai/v1/ideogram-v4/generate", {
      method: "POST",
      headers: {
        "Api-Key": ideogramKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(45000)
    });

    const data = await ideoRes.json().catch(() => ({}));
    if (!ideoRes.ok) {
      console.warn(`[PROXY IDEOGRAM v4] Status ${ideoRes.status}:`, data);
      return res.status(ideoRes.status).json(data);
    }

    const imgUrl = data?.data?.[0]?.url || data?.data?.[0]?.image_url;
    return res.status(200).json({
      data: [{ url: imgUrl }],
      imageUrl: imgUrl,
      ...data
    });
  } catch (err: any) {
    console.error("[PROXY IDEOGRAM v4 ERROR]", err?.message || err);
    return res.status(500).json({ error: err?.message || "Error en proxy de Ideogram v4" });
  }
});

// Endpoint Proxy Inverso para Together AI / Ideogram
app.post("/api/proxy-together", async (req, res) => {
  try {
    const ideogramKey = (
      req.headers["x-ideogram-api-key"] ||
      process.env.IDEOGRAM_API_KEY ||
      ""
    ).toString().replace(/['"]/g, '').trim();

    const body = req.body || {};
    const model = (body.model || "ideogram/ideogram-3.0").toString();

    // Si la petición es para Ideogram o el key es de Ideogram, enviar directamente a la API oficial de Ideogram v4
    if (model.includes("ideogram") && ideogramKey && ideogramKey.length > 10) {
      let aspectRatio = "ASPECT_1_1";
      const w = Number(body.width) || 1024;
      const h = Number(body.height) || 1024;
      if (h > w) aspectRatio = (h / w > 1.4) ? "ASPECT_9_16" : "ASPECT_3_4";
      else if (w > h) aspectRatio = (w / h > 1.4) ? "ASPECT_16_9" : "ASPECT_4_3";

      console.log(`[PROXY ROUTER] 🚀 Redirigiendo orden de Ideogram a la API Oficial Ideogram v4 (${aspectRatio})...`);
      const ideoRes = await fetch("https://api.ideogram.ai/v1/ideogram-v4/generate", {
        method: "POST",
        headers: {
          "Api-Key": ideogramKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text_prompt: body.prompt || "",
          aspect_ratio: aspectRatio,
          rendering_speed: body.rendering_speed || "TURBO"
        }),
        signal: AbortSignal.timeout(45000)
      });

      if (ideoRes.ok) {
        const ideoData = await ideoRes.json();
        const imgUrl = ideoData?.data?.[0]?.url || ideoData?.data?.[0]?.image_url;
        if (imgUrl) {
          console.log(`[PROXY ROUTER] ✅ Ideogram v4 API Oficial respondió con éxito`);
          return res.status(200).json({
            data: [{ url: imgUrl, b64_json: "" }],
            imageUrl: imgUrl
          });
        }
      }
    }

    const serverKey = (
      process.env.TOGETHER_API_KEY ||
      process.env.TOGETHER_AI_API_KEY ||
      ""
    ).toString().trim();

    const clientKey = (
      req.headers["x-together-api-key"] ||
      ""
    ).toString().trim();

    const activeKey = clientKey && clientKey.length > 5 ? clientKey : serverKey;

    if (!activeKey) {
      return res.status(401).json({ error: "No Together API key available on server or client" });
    }

    let width = Number(body.width) || 1024;
    let height = Number(body.height) || 1024;
    if (width > 2048) width = 1024;
    if (height > 2048) height = 1024;

    const payload: any = {
      model: model.includes("ideogram") ? "black-forest-labs/FLUX.1.1-pro" : model,
      prompt: body.prompt || "",
      width,
      height,
      n: Number(body.n) || 1
    };

    if (body.response_format) {
      payload.response_format = body.response_format;
    }

    console.log(`[PROXY TOGETHER] 🚀 Reenviando orden a Together AI desde Vercel EE.UU. (${payload.model}, ${width}x${height})...`);

    const togRes = await fetch("https://api.together.ai/v1/images/generations", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${activeKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(45000)
    });

    const data = await togRes.text();
    let parsed: any;
    try {
      parsed = JSON.parse(data);
    } catch {
      parsed = { raw: data };
    }

    if (!togRes.ok) {
      console.warn(`[PROXY TOGETHER] ⚠️ Together AI retornó status ${togRes.status}:`, typeof parsed === 'object' ? JSON.stringify(parsed).slice(0, 200) : parsed);
      return res.status(togRes.status).json(parsed);
    }

    console.log(`[PROXY TOGETHER] ✅ Generación completada con éxito desde servidor EE.UU. (200 OK)`);
    return res.status(200).json(parsed);
  } catch (err: any) {
    console.error(`[PROXY TOGETHER ERROR]`, err?.message || err);
    return res.status(500).json({ error: err?.message || "Error en proxy de Together AI" });
  }
});

app.post("/api/gemini/chatWithAdvisor", chatWithAdvisorHandler);
app.post("/api/gemini/chatAboutPhase", chatAboutPhaseHandler);
app.post("/api/gemini/generateContentStrategy", generateContentStrategyHandler);
app.post("/api/gemini/generateCreativeImage", generateCreativeImageHandler);
app.post("/api/gemini/generateSocialCopy", generateSocialCopyHandler);
app.post("/api/gemini/refineSocialCopy", refineSocialCopyHandler);
app.all("/api/gemini/iconifySearch", iconifySearchHandler);
app.post("/api/admin/dev-agent", devAgentHandler);
app.all("/api/admin/inference-logs", inferenceLogsHandler);
app.all("/api/admin/inference_logs", inferenceLogsHandler);
app.all("/api/support/tickets", supportTicketsHandler);
app.all("/api/support", supportTicketsHandler);

// ── Sección 9: Identidad Unificada — Auth por WhatsApp ──────────────────────
app.post("/api/auth/sendWhatsAppCode", sendWhatsAppCodeHandler);
app.post("/api/auth/verifyWhatsAppCode", verifyWhatsAppCodeHandler);
// ─────────────────────────────────────────────────────────────────────────────

// Endpoint universal para reportar pagos de membresías y recarga de créditos (Pago Móvil / Binance)
app.post("/api/support/submit-payment-report", async (req, res) => {
  try {
    const { userId, userEmail, userName, planId, planName, amountUsd, paymentMethod, senderAccount, reference, phone } = req.body || {};
    const methodEnum = (paymentMethod || '').toLowerCase().includes('binance') ? 'BINANCE_USDT' : 'PAGO_MOVIL';
    
    // Extraer y normalizar estrictamente teléfono y correo electrónico
    let rawPhone = phone || '';
    if (!rawPhone && senderAccount && /^[\d\s+\-()]+$/.test(senderAccount.trim())) {
      rawPhone = senderAccount.trim();
    }
    const cleanPhone = (rawPhone || '').replace(/\D/g, '') || '04129486239';
    const cleanEmail = (userEmail || (senderAccount && senderAccount.includes('@') ? senderAccount : '')).trim().toLowerCase();
    const clientName = userName || (cleanEmail ? cleanEmail.split('@')[0] : 'Cliente Web');
    
    // 1. Guardar en whatsAppStore como PaymentOrder para la consola de administración con TELÉFONO Y CORREO
    const order = whatsAppStore.createPaymentOrder(
      cleanPhone,
      clientName,
      planName || `Membresía (${planId || 'General'})`,
      Number(amountUsd) || 10,
      reference || 'S/R',
      methodEnum,
      undefined,
      cleanEmail
    );

    // 2. Si se recibieron ambos datos, vincular formalmente en la base de datos de usuarios
    if (cleanPhone && cleanEmail) {
      whatsAppStore.linkUserEmail(cleanPhone, cleanEmail, clientName);
    }

    // 3. Generar URL estructurada de WhatsApp oficial de FUTURA (+58 422-0596313)
    const futuraPhone = '584220596313';
    const waText = 
      `Hola FUTURA 👋 Vengo de la plataforma a consignar mi captura de pago:\n\n` +
      `📦 *Concepto:* ${planName || 'Membresía FUTURA'}\n` +
      `💰 *Monto:* $${amountUsd} USD\n` +
      `🏦 *Método:* ${methodEnum === 'BINANCE_USDT' ? 'Binance Pay' : 'Pago Móvil'}\n` +
      `🔢 *Referencia:* ${reference}\n` +
      `📱 *Teléfono:* +${cleanPhone}\n` +
      `📧 *Correo:* ${cleanEmail || 'No especificado'}\n\n` +
      `Adjunto mi captura de pantalla del comprobante para la validación inmediata. 🚀`;

    const whatsappUrl = `https://wa.me/${futuraPhone}?text=${encodeURIComponent(waText)}`;

    console.log(`[PAYMENT REPORT] ✅ Orden registrada ${order.id} por $${amountUsd} (${clientName}) - Tel: ${cleanPhone}, Correo: ${cleanEmail}`);
    return res.status(200).json({
      success: true,
      orderId: order.id,
      whatsappUrl
    });
  } catch (err: any) {
    console.error("[SUBMIT PAYMENT REPORT ERROR]", err);
    return res.status(500).json({ error: err.message || 'Error al registrar el reporte de pago' });
  }
});

app.post("/api/support/cancel-payment-report", async (req, res) => {
  return res.status(200).json({ success: true, message: 'Reporte cancelado' });
});

// Endpoint oficial de vinculación de teléfono (Unificación Web -> WhatsApp)
app.post("/api/user/link-phone", async (req, res) => {
  try {
    const { phone, email, name } = req.body || {};
    if (!phone || !email) {
      return res.status(400).json({ error: 'Teléfono y correo electrónico son requeridos' });
    }
    let cleanPhone = String(phone).replace(/\D/g, '');
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '58' + cleanPhone.slice(1);
    } else if (!cleanPhone.startsWith('58') && cleanPhone.length === 10) {
      cleanPhone = '58' + cleanPhone;
    }
    const cleanEmail = String(email).trim().toLowerCase();

    const linkedUser = whatsAppStore.linkUserEmail(cleanPhone, cleanEmail, name);
    console.log(`[USER UNIFICATION] 🔗 Web user ${cleanEmail} linked to phone +${cleanPhone}`);
    return res.status(200).json({
      success: true,
      message: 'Cuenta unificada con éxito',
      user: {
        phone: linkedUser.phone,
        email: linkedUser.email,
        name: linkedUser.name,
        plan: linkedUser.plan,
        credits: linkedUser.credits
      }
    });
  } catch (err: any) {
    console.error("[LINK PHONE ERROR]", err);
    return res.status(500).json({ error: err.message || 'Error al unificar teléfono' });
  }
});

// WhatChimp WhatsApp Webhook (FUTURA LITE WhatsApp Edition) - Rutas Universales
const webhookRoutes = [
  "/api/whatchimp/webhook",
  "/api/webhook",
  "/api/whatsapp/webhook",
  "/api/whatchimp",
  "/whatchimp/webhook",
  "/webhook"
];
app.get(webhookRoutes, whatchimpVerifyHandler);
app.post(webhookRoutes, whatchimpWebhookHandler);
app.get(["/api/whatchimp/debug-log", "/api/whatchimp/logs", "/api/whatchimp/history"], whatchimpDebugLogHandler);
app.all("/api/admin/whatsapp/monitor", whatsappMonitorHandler);
app.all("/api/admin/whatsapp/data", whatsappMonitorHandler);
app.all("/admin/directorio", whatsappMonitorHandler);
app.all("/directorio", whatsappMonitorHandler);

// Manual de Identidad Visual Oficial (7 Páginas) para WhatsApp y Web
app.all(["/manual", "/api/manual", "/api/brand-manual"], manualPageHandler);

// Bóveda de Marca y sincronización web para clientes de WhatsApp
app.get(["/api/user/brand-vault", "/api/whatsapp/user-profile"], (req, res) => {
  const query = String(req.query.query || req.query.email || req.query.phone || '').trim();
  if (!query) {
    return res.status(400).json({ error: 'Falta parámetro de búsqueda (email o teléfono)' });
  }
  const cleanPhone = query.replace(/\D/g, '');
  let user = whatsAppStore.getUser(cleanPhone);
  if (!user && query.includes('@')) {
    user = whatsAppStore.getUserByEmail(query);
  }
  if (!user) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }
  return res.json({
    user: {
      phone: user.phone,
      name: user.name,
      email: user.email,
      plan: user.plan,
      credits: user.credits,
      hasWebMembership: user.hasWebMembership,
      isVerified: user.isVerified,
      brandLogoUrl: user.brandLogoUrl,
      legalRif: user.legalRif,
      lastRenderUrl: user.lastRenderUrl,
      creations: user.creations || [],
      linkedAt: user.linkedAt,
      updatedAt: user.updatedAt
    }
  });
});

// Protección anti-SSRF para proxies de descarga e imagen
function isSafeRemoteUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host === "0.0.0.0" ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.startsWith("169.254.") ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      host.endsWith(".local") ||
      host.endsWith(".internal")
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

// Endpoint de descarga directa: Descarga imágenes y archivos directamente al dispositivo sin abrir pestañas nuevas
app.get("/api/download-file", async (req, res) => {
  const fileUrl = req.query.url as string;
  const rawFilename = (req.query.filename as string) || "archivo_futura.png";
  const cleanFilename = rawFilename.replace(/[^a-zA-Z0-9_.-]/g, "_");

  if (!fileUrl) {
    return res.status(400).send("Falta el parámetro url");
  }
  const safeUrl = isSafeRemoteUrl(fileUrl);
  if (!safeUrl) {
    return res.status(400).send("URL remota no permitida");
  }

  try {
    const upstream = await fetch(safeUrl.toString());
    if (!upstream.ok) {
      return res.status(upstream.status).send("Error al obtener el archivo remoto");
    }

    const contentType = upstream.headers.get("content-type") || "image/png";
    const arrayBuffer = await upstream.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    res.setHeader("Content-Disposition", `attachment; filename="${cleanFilename}"`);
    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Length", buffer.length.toString());
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "public, max-age=31536000");

    return res.status(200).send(buffer);
  } catch (err: any) {
    console.error("[DOWNLOAD PROXY ERROR]", err);
    return res.status(500).send("Error en proxy de descarga");
  }
});

// Proxy de imagen para Canvas / extracción cromática sin restricciones CORS
app.get("/api/proxy-image", async (req, res) => {
  const fileUrl = req.query.url as string;
  if (!fileUrl) {
    return res.status(400).send("Falta el parámetro url");
  }
  const safeUrl = isSafeRemoteUrl(fileUrl);
  if (!safeUrl) {
    return res.status(400).send("URL remota no permitida");
  }

  try {
    const upstream = await fetch(safeUrl.toString());
    if (!upstream.ok) {
      return res.status(upstream.status).send("Error al obtener la imagen remota");
    }

    const contentType = upstream.headers.get("content-type") || "image/png";
    const arrayBuffer = await upstream.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Length", buffer.length.toString());
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "public, max-age=86400");

    return res.status(200).send(buffer);
  } catch (err: any) {
    console.error("[IMAGE PROXY ERROR]", err);
    return res.status(500).send("Error en proxy de imagen");
  }
});

// Endpoint oficial de Marca de Agua FUTURA (con opacidad central para demos y WhatsApp)
app.get("/api/watermark", async (req, res) => {
  const imageUrl = req.query.url as string;
  if (!imageUrl) return res.status(400).send("Falta el parámetro url");
  try {
    const watermarkedBuffer = await fetchAndWatermark(imageUrl);
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Content-Length", watermarkedBuffer.length.toString());
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.status(200).send(watermarkedBuffer);
  } catch (err: any) {
    console.error("[WATERMARK ERROR]", err);
    return res.status(500).send("Error al aplicar marca de agua");
  }
});

// Endpoint público para que WhatChimp / Meta WhatsApp y clientes puedan leer fotos temporales
app.get("/api/temp-photo/:id", (req, res) => {
  const rawId = req.params.id || '';
  const item = getTempPhoto(rawId);
  if (!item) {
    console.warn(`[TEMP PHOTO] ⚠️ 404 Not found for: ${rawId}`);
    return res.status(404).send("Imagen no encontrada o expirada");
  }
  console.log(`[TEMP PHOTO] ✅ Serving ${rawId} (${item.mimeType}, ${item.buffer.length} bytes) to WhatChimp/Client`);
  res.setHeader("Content-Type", item.mimeType);
  res.setHeader("Content-Length", item.buffer.length.toString());
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, max-age=3600");
  return res.status(200).send(item.buffer);
});

app.post("/api/auth/verify-turnstile", async (req, res) => {
  const result = await verifyTurnstileToken(req.body?.token, extractClientIp(req));
  if (!result.ok) {
    return res.status(result.statusCode).json({
      ok: false,
      configured: result.configured,
      error: result.error,
      codes: result.codes || [],
    });
  }
  return res.status(200).json({ ok: true, configured: result.configured });
});

app.post("/api/gemini/tts", async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  try {
    const customKey = (req.headers["x-gemini-api-key"] || "").toString();
    const { text, voiceName, style } = req.body || {};
    const result = await synthesizeFuturaSpeech({ text, voiceName, style, customKey });
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(200).json({ ok: false, fallback: "browser_tts", spokenText: "", error: err?.message });
  }
});

app.post("/api/gemini/transcribe", async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  try {
    const customKey = (req.headers["x-gemini-api-key"] || "").toString();
    const { audioData, mimeType } = req.body || {};
    const result = await transcribeAudioNote({ audioData, mimeType, customKey });
    return res.status(result.ok ? 200 : 422).json(result);
  } catch (err: any) {
    return res.status(500).json({ ok: false, transcript: "", error: err?.message });
  }
});

app.get("/api/ramax/status", handleRamaxStatus);
app.post("/api/ramax/client-access", handleRamaxClientAccess);
app.post("/api/ramax/client-quotes", handleRamaxClientQuoteRequest);
app.post("/api/ramax/client-quotes/list", handleRamaxClientQuoteList);
app.post("/api/ramax/admin/session", handleRamaxAdminSession);
app.post("/api/ramax/admin/inventory", handleRamaxAdminInventory);
app.post("/api/ramax/admin/keys", handleRamaxAdminKeys);
app.post("/api/ramax/admin/admins", handleRamaxAdminAdmins);
app.post("/api/ramax/admin/quotes", handleRamaxAdminQuotes);

export default app;
