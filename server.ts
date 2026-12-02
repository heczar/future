/**
 * ⚠️ WARNING / ATENCIÓN — CRITICAL PRODUCTION SERVER FILE ⚠️
 * DO NOT MODIFY THIS FILE OR CHANGE ITS IMPORT PATHS / EXTENSIONS.
 * ANY CHANGES TO THIS FILE BY AI AGENTS OR AI STUDIO MUST BE PREVENTED
 * TO AVOID BREAKING THE VERCEL SERVERLESS RUNTIME (ERR_MODULE_NOT_FOUND).
 * ALL IMPORTS MUST USE THE CORRECT PATH "./api/gemini/..." AND END WITH ".js".
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";

import chatWithAdvisorHandler from "./api/_gemini/chatWithAdvisor.js";
import chatAboutPhaseHandler from "./api/_gemini/chatAboutPhase.js";
import generateContentStrategyHandler from "./api/_gemini/generateContentStrategy.js";
import generateCreativeImageHandler from "./api/_gemini/generateCreativeImage.js";
import generateSocialCopyHandler from "./api/_gemini/generateSocialCopy.js";
import refineSocialCopyHandler from "./api/_gemini/refineSocialCopy.js";
import iconifySearchHandler from "./api/_gemini/iconifySearch.js";
import devAgentHandler from "./api/_admin/devAgent.js";
import supportTicketsHandler from "./api/_support/tickets.js";
import inferenceLogsHandler from "./api/_admin/inferenceLogs.js";
import { createCheckoutSessionHandler, verifySessionHandler } from "./api/_admin/stripeHandler.js";
import { whatchimpWebhookHandler, whatchimpVerifyHandler } from "./api/_whatchimp/webhookHandler.js";
import whatsappMonitorHandler from "./api/_admin/whatsappMonitor.js";
import { sendCorporateEmail } from "./api/_admin/sendCorporateEmail.js";
import { fetchAndWatermark, getTempPhoto, registerTempPhoto } from "./api/_utils/watermark.js";
export { registerTempPhoto };

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser configuration for large base64 strings (logos, images, training materials)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// --- API ENDPOINTS ---

// Simple global memory buffer to diagnostics API errors
export const recentApiErrors: Array<{ timestamp: string; endpoint: string; error: string; stack?: string }> = [];

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "ok", 
    mode: process.env.NODE_ENV || "development",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    keyLength: process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.length : 0
  });
});

// Diagnostics endpoint to expose runtime details for troubleshooting
app.get("/api/diagnostics", (req, res) => {
  res.json({
    recentErrors: recentApiErrors,
    env: {
      NODE_ENV: process.env.NODE_ENV,
      VERCEL: process.env.VERCEL,
      PORT: PORT,
      hasGeminiKey: !!process.env.GEMINI_API_KEY,
      geminiKeyLength: process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.length : 0,
    }
  });
});

// Middleware to catch service handler errors and log them
const wrapHandler = (handler: Function) => {
  return async (req: any, res: any, next: any) => {
    try {
      await handler(req, res, next);
    } catch (err: any) {
      console.error(`[DIAGNOSTICS] Error captive in wrapHandler:`, err);
      recentApiErrors.push({
        timestamp: new Date().toISOString(),
        endpoint: req.path,
        error: err.message || String(err),
        stack: err.stack
      });
      if (recentApiErrors.length > 20) recentApiErrors.shift();
      if (!res.headersSent) {
        res.status(500).json({ error: err.message || "Internal diagnostics wrapped error" });
      }
    }
  };
};

// Mount the modular handlers directly (same signature matches Express midleware seamlessly)
app.post("/api/gemini/chatWithAdvisor", wrapHandler(chatWithAdvisorHandler));
app.post("/api/gemini/chatAboutPhase", wrapHandler(chatAboutPhaseHandler));
app.post("/api/gemini/generateContentStrategy", wrapHandler(generateContentStrategyHandler));
app.post("/api/gemini/generateCreativeImage", wrapHandler(generateCreativeImageHandler));
app.post("/api/gemini/generateSocialCopy", wrapHandler(generateSocialCopyHandler));
app.post("/api/gemini/refineSocialCopy", wrapHandler(refineSocialCopyHandler));
app.all("/api/gemini/iconifySearch", wrapHandler(iconifySearchHandler));
app.post("/api/admin/dev-agent", wrapHandler(devAgentHandler));
app.all("/api/admin/inference-logs", wrapHandler(inferenceLogsHandler));
app.all("/api/admin/inference_logs", wrapHandler(inferenceLogsHandler));
app.all("/api/support/tickets", wrapHandler(supportTicketsHandler));
app.all("/api/support", wrapHandler(supportTicketsHandler));
app.post("/api/stripe/create-checkout-session", wrapHandler(createCheckoutSessionHandler));
app.all("/api/stripe/verify-session", wrapHandler(verifySessionHandler));

// --- ENDPOINTS CORPORATIVOS DE CORREO FUTURA ---
app.post("/api/admin/sendAssignmentEmail", wrapHandler(async (req: any, res: any) => {
  const { to, recipientName, creditsAssigned, totalCredits, planName } = req.body;
  if (!to) return res.status(400).json({ error: "Falta el correo destinatario" });

  const result = await sendCorporateEmail({
    to,
    recipientName: recipientName || to.split('@')[0],
    creditsAssigned: Number(creditsAssigned) || 0,
    totalCredits: totalCredits !== undefined ? Number(totalCredits) : undefined,
    planName: planName || 'Comercial',
    isBroadcast: false
  });

  res.json(result);
}));

app.post("/api/admin/sendBroadcastEmail", wrapHandler(async (req: any, res: any) => {
  const { recipients, subject, message } = req.body;
  if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
    return res.status(400).json({ error: "Debe proporcionar una lista de destinatarios" });
  }

  const results = [];
  for (const r of recipients) {
    const to = typeof r === 'string' ? r : r.email;
    const recipientName = typeof r === 'string' ? r.split('@')[0] : (r.name || r.email.split('@')[0]);
    if (to) {
      const resSingle = await sendCorporateEmail({
        to,
        recipientName,
        customSubject: subject,
        customMessage: message,
        isBroadcast: true
      });
      results.push({ to, success: resSingle.success });
    }
  }

  res.json({ total: recipients.length, sentCount: results.filter(x => x.success).length, results });
}));

// WhatChimp WhatsApp Endpoints (FUTURA LITE)
app.get("/api/whatchimp/webhook", wrapHandler(whatchimpVerifyHandler));
app.post("/api/whatchimp/webhook", wrapHandler(whatchimpWebhookHandler));
app.all("/api/admin/whatsapp/monitor", wrapHandler(whatsappMonitorHandler));
app.all("/api/admin/whatsapp/data", wrapHandler(whatsappMonitorHandler));
app.all("/admin", wrapHandler(whatsappMonitorHandler));
app.all("/admin/directorio", wrapHandler(whatsappMonitorHandler));
app.all("/directorio", wrapHandler(whatsappMonitorHandler));

// Endpoint de descarga directa nativa
app.get("/api/download-file", async (req, res) => {
  const fileUrl = req.query.url as string;
  const rawFilename = (req.query.filename as string) || "archivo_futura.png";
  const cleanFilename = rawFilename.replace(/[^a-zA-Z0-9_.-]/g, "_");

  if (!fileUrl) return res.status(400).send("Falta el parámetro url");

  try {
    const upstream = await fetch(fileUrl);
    if (!upstream.ok) return res.status(upstream.status).send("Error al obtener el archivo remoto");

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

// Endpoint público para que Together AI / FLUX y clientes puedan leer fotos temporales
app.get("/api/temp-photo/:id", (req, res) => {
  const item = getTempPhoto(req.params.id);
  if (!item) {
    return res.status(404).send("Imagen no encontrada o expirada");
  }
  res.setHeader("Content-Type", item.mimeType);
  res.setHeader("Content-Length", item.buffer.length.toString());
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, max-age=900");
  return res.status(200).send(item.buffer);
});

// --- VITE DEV OR STATIC PROD SERVER ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Iniciando Vite en Middleware Mode (Desarrollo)...");
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Servidor en Producción: static serving del bundle... " + process.cwd());
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html') || filePath.endsWith('sw.js')) {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        }
      }
    }));
    app.get('*', (req, res) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FUTURA Server ejecutándose en: http://localhost:${PORT}`);
  });
}

// Only start the listening port when run directly (not under Vercel Serverless Functions)
if (!process.env.VERCEL) {
  startServer();
}

export default app;
