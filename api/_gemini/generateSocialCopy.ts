/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { callMultiProviderLlm, getGenerateSocialCopyFallback } from "./utils.js";
import { buildSkillsInjection } from "./loadOpenDesignSkill.js";
import { resolveDesignCommands, buildIntelligentDesignerCatalogForAdvisor } from "../../src/services/designCommandsEngine.js";

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-gemini-api-key, X-Gemini-Api-Key');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const customKey = req.headers['x-gemini-api-key'] || "";
  const { params } = req.body || {};
  if (!params) {
    return res.status(400).json({ error: "Missing campaign params" });
  }

  console.log(`[FUTURA SERVER] generateSocialCopy invocado para plataforma "${params.platform || ""}", tema: "${(params.clientDetails || "").slice(0, 40)}..."`);

  const copyCmdPlan = resolveDesignCommands({
    prompt: params.clientDetails || '',
    advisoryContext: params.extraContext || '',
    generationType: 'copys',
  });

  const systemPrompt = `
    Eres el REDACTOR CREATIVO DE ÉLITE Y DIRECTOR DE COPYWRITING de FUTURA (de Future Marketing Consult).
    Tu misión es redactar un COPY PERSUASIVO DE ALTA CONVERSIÓN LISTO PARA COPIAR Y PEGAR DIRECTAMENTE EN REDES SOCIALES (${(params.platform || "Instagram").toUpperCase()}).
    
    FILOSOFÍA FUNDAMENTAL: "Results over Aesthetics" (Resultados sobre Estética):
    - Redacción directa, persuasiva, de alto impacto y orientada a la acción y venta real.
    - Cero textos genéricos o vacíos. El copy DEBE hablar específicamente del producto, servicio o negocio solicitado.
    - Cero comentarios de preámbulo (NUNCA digas "¡Claro!", "Aquí tienes el copy...", etc.). Empieza directamente con el gancho del post.
    - NO incluyas frases de diseño para flyers, ni notas de boceto, ni encabezados numerados (como "### 1. FRASES", "### 2. COPY", etc.). El texto debe estar 100% listo para copiar y pegar en la red social.

    ESTRUCTURA DEL COPY PARA PUBLICAR:
    🔥 [Gancho demoledor de scroll en la primera línea que detenga al usuario al instante]

    [Desarrollo persuasivo breve y magnético que conecte con el deseo o dolor del cliente y presente la solución de la marca de forma irresistible, con saltos de línea para lectura ágil en móviles]

    ✅ [Beneficio o valor 1 específico del negocio]
    ✅ [Beneficio o valor 2 específico del negocio]
    ✅ [Beneficio o valor 3 específico del negocio]

    👉 [Llamado a la Acción (CTA) directo y claro, invitando a escribir al WhatsApp, ingresar al enlace de la bio o visitar el local]

    .
    .
    [5 a 6 hashtags estratégicos de nicho y de la marca]

    ${buildIntelligentDesignerCatalogForAdvisor(copyCmdPlan)}
    ${buildSkillsInjection(['copywriting', 'ad-creative', 'video-social-short', 'intelligent-designer'])}
  `;

  const userPrompt = `
    Genera el paquete completo de copy y frases para diseño con la siguiente configuración:
    - Plataforma: ${(params.platform || "Instagram").toUpperCase()}
    - Enfoque / Tono: ${params.tone || "Persuasivo y directo (Results over Aesthetics)"}
    - Idioma: ${params.language === 'en' ? 'Inglés' : 'Español'}
    
    --- TEMA Y DETALLES DEL USUARIO ---
    ${params.clientDetails || "Promoción comercial de marca"}

    --- CONTEXTO DE LA MARCA (SI APLICA) ---
    ${params.extraContext ? `Marca: ${params.extraContext}` : "Sin marca adicional"}

    ${params.imageUrl ? "[NOTA: El usuario adjuntó una fotografía o render de apoyo. Inspira las frases y el copy en los elementos visuales del diseño.]" : ""}
  `;

  try {
    const text = await callMultiProviderLlm({
      systemPrompt,
      userPrompt,
      customGeminiKey: customKey,
      temperature: 0.75
    });

    if (text && text.trim().length > 20) {
      return res.status(200).json({ response: text });
    }

    const fallbackResponse = getGenerateSocialCopyFallback(params);
    return res.status(200).json(fallbackResponse);
  } catch (error: any) {
    console.warn("[FUTURA] generateSocialCopy multi-provider fallback triggered:", error?.message || error);
    const fallbackResponse = getGenerateSocialCopyFallback(params);
    return res.status(200).json(fallbackResponse);
  }
}