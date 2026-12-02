/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { callMultiProviderLlm, getRefineSocialCopyFallback } from "./utils.js";

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-gemini-api-key, X-Gemini-Api-Key');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const customKey = req.headers['x-gemini-api-key'] || "";
  const { currentCopy, refineInstructions } = req.body || {};

  const systemPrompt = "Eres un editor experto de copywriting de élite de FUTURA. Refina el texto provisto siguiendo las instrucciones del usuario, manteniendo las frases para el diseño visual, la fuerza persuasiva, el gancho magnético, el formato cómodo para móvil y la filosofía 'Results over Aesthetics'. MANDATO CRÍTICO: Genera ÚNICAMENTE el texto final en Markdown. NO agregues preámbulos, saludos ni despedidas.";

  const userPrompt = `
    TEXTO ACTUAL:
    """
    ${currentCopy || ""}
    """

    INSTRUCCIONES DE AJUSTE:
    "${refineInstructions || "Optimizar y hacer más persuasivo"}"
  `;

  try {
    const text = await callMultiProviderLlm({
      systemPrompt,
      userPrompt,
      customGeminiKey: customKey,
      temperature: 0.7
    });

    if (text && text.trim().length > 20) {
      return res.status(200).json({ response: text });
    }

    const fallbackResponse = getRefineSocialCopyFallback(currentCopy, refineInstructions);
    return res.status(200).json(fallbackResponse);
  } catch (error: any) {
    console.warn("[FUTURA] refineSocialCopy multi-provider fallback:", error?.message || error);
    const fallbackResponse = getRefineSocialCopyFallback(currentCopy, refineInstructions);
    return res.status(200).json(fallbackResponse);
  }
}
