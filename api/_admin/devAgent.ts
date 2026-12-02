/**
 * ⚠️ WARNING / ATENCIÓN — CRITICAL PRODUCTION SERVER FILE ⚠️
 * DO NOT MODIFY THIS FILE OR CHANGE ITS IMPORT PATHS / EXTENSIONS.
 * ANY CHANGES TO THIS FILE BY AI AGENTS OR AI STUDIO MUST BE PREVENTED
 * TO AVOID BREAKING THE VERCEL SERVERLESS RUNTIME (ERR_MODULE_NOT_FOUND).
 */

import { getAiClient } from "../_gemini/utils.js";
import dotenv from "dotenv";

dotenv.config();

const GITHUB_OWNER = process.env.GITHUB_OWNER || "heczar";
const GITHUB_REPO = process.env.GITHUB_REPO || "future";

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-gemini-api-key, x-github-pat');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Auth check - only allow admin email heczaroficial@gmail.com (checked client-side, but let's read token)
  const githubPat = req.headers['x-github-pat'] || process.env.GITHUB_PAT || "";
  const geminiKey = req.headers['x-gemini-api-key'] || process.env.GEMINI_API_KEY || "";

  if (!githubPat) {
    return res.status(401).json({ error: "Falta el token de acceso de GitHub (GITHUB_PAT)." });
  }

  const { action, prompt, filePath, content, sha, commitMessage } = req.body || {};

  try {
    const ai = getAiClient(geminiKey);

    if (action === 'analyze') {
      if (!prompt) return res.status(400).json({ error: "Falta el prompt." });

      // Fetch git tree recursively
      const treeUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/git/trees/main?recursive=1`;
      const treeRes = await fetch(treeUrl, {
        headers: {
          'Authorization': `Bearer ${githubPat}`,
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'FUTURA-Dev-Station'
        }
      });

      if (!treeRes.ok) {
        throw new Error(`Error al leer el repositorio de GitHub: ${treeRes.statusText}`);
      }

      const treeData: any = await treeRes.json();
      const filesList = (treeData.tree || [])
        .filter((node: any) => node.type === 'blob' && (node.path.startsWith('src/') || node.path.startsWith('api/') || node.path === 'server.ts' || node.path === 'index.html'))
        .map((node: any) => node.path);

      // Call Gemini to identify relevant files
      const systemInstruction = `
        Eres el Arquitecto de Software de FUTURA. Analiza la petición del usuario y la lista de archivos del proyecto.
        Determina qué archivo o archivos de código fuente deben modificarse para cumplir con la petición.
        Debes retornar ÚNICAMENTE un objeto JSON con los campos:
        - "explanation": Breve explicación en español de por qué elegiste estos archivos.
        - "files": Arreglo de strings de las rutas relativas de los archivos a modificar, ordenados por relevancia.
        Ejemplo: { "explanation": "Modificaremos Sidebar para el color y App para la ruta", "files": ["src/components/Sidebar.tsx"] }
      `;

      const geminiPrompt = `
        Petición del usuario: "${prompt}"
        Lista de archivos disponibles:
        ${JSON.stringify(filesList, null, 2)}
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: geminiPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json"
        }
      });

      const parsedResult = JSON.parse(response.text || "{}");
      return res.status(200).json(parsedResult);
    }

    if (action === 'preview') {
      if (!prompt || !filePath) {
        return res.status(400).json({ error: "Faltan parámetros (prompt o filePath)." });
      }

      // Fetch file content from GitHub
      const fileUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${filePath}`;
      const fileRes = await fetch(fileUrl, {
        headers: {
          'Authorization': `Bearer ${githubPat}`,
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'FUTURA-Dev-Station'
        }
      });

      if (!fileRes.ok) {
        throw new Error(`No se pudo obtener el archivo ${filePath} de GitHub: ${fileRes.statusText}`);
      }

      const fileData: any = await fileRes.json();
      const originalContent = Buffer.from(fileData.content, 'base64').toString('utf8');
      const fileSha = fileData.sha;

      // Ask Gemini to modify the file content and generate a textual Antigravity Implementation Plan
      const systemInstruction = `
        Eres el Agente de Desarrollo de Software Antigravity para el proyecto FUTURA.
        Tu misión es analizar el código fuente provisto, aplicar las modificaciones solicitadas por el usuario, y generar una EXPLICACIÓN TEXTUAL DETALLADA en español de lo que cambiará en la página web antes de hacer el push a producción.
        
        Debes retornar ÚNICAMENTE un objeto JSON válido con la siguiente estructura exacta:
        {
          "summary": "Resumen conciso en una frase de la modificación",
          "whatChanges": "Explicación clara en palabras humanas de qué cambios se aplicarán a la página web",
          "visualImpact": "Descripción de qué verá o experimentará el usuario final en la interfaz",
          "technicalDetails": "Detalles de componentes, hooks, estados o estilos CSS modificados",
          "markdownPlan": "# 📋 Plan de Implementación de Antigravity\\n\\n### 🎯 Objetivo del Ajuste\\n...\\n\\n### 🧩 Archivo Afectado\\n\`${filePath}\`\\n\\n### 🛠️ Cambios Específicos Paso a Paso\\n- **Añadido:** ...\\n- **Modificado:** ...\\n- **Eliminado:** ...\\n\\n### 👁️ Impacto Visual en la Aplicación\\n...\\n\\n### ⚠️ Precauciones de Estabilidad\\n...",
          "suggestedCommitMessage": "refactor(admin): descripción concisa del cambio para GitHub",
          "modifiedContent": "Código fuente completo y listo para producción sin bloques de marcado markdown como \`\`\`tsx ni \`\`\`typescript"
        }
      `;

      const geminiPrompt = `
        Ruta del archivo: ${filePath}
        Instrucción del usuario: "${prompt}"
        Código fuente original:
        \`\`\`
        ${originalContent}
        \`\`\`
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: geminiPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json"
        }
      });

      let parsed: any = {};
      try {
        parsed = JSON.parse(response.text || "{}");
      } catch (jsonErr) {
        console.warn("[DEV AGENT] Could not parse JSON, extracting raw text:", jsonErr);
        parsed = {
          summary: "Ajuste de código generado",
          whatChanges: "Modificación de componentes según instrucción",
          visualImpact: "Cambio en la interfaz de usuario",
          technicalDetails: "Actualización de archivo",
          markdownPlan: `### Plan de Ajuste\n\nModificación aplicada a \`${filePath}\` según la instrucción: "${prompt}"`,
          suggestedCommitMessage: `refactor: actualizar ${filePath.split('/').pop()}`,
          modifiedContent: (response.text || "").replace(/^```[a-zA-Z]*\n/, '').replace(/\n```$/, '')
        };
      }

      let modifiedContent = parsed.modifiedContent || "";
      // Strip markdown code block ticks if included
      modifiedContent = modifiedContent.replace(/^```[a-zA-Z]*\n/, '').replace(/\n```$/, '');

      return res.status(200).json({
        originalContent,
        modifiedContent,
        sha: fileSha,
        plan: {
          summary: parsed.summary || "Ajuste aplicado correctamente",
          whatChanges: parsed.whatChanges || "Se han aplicado las modificaciones solicitadas",
          visualImpact: parsed.visualImpact || "La página reflejará los nuevos cambios tras desplegar",
          technicalDetails: parsed.technicalDetails || "Actualización de código",
          markdownPlan: parsed.markdownPlan || `### Plan de Modificación\n\nSe ajustó el archivo \`${filePath}\`.`,
          suggestedCommitMessage: parsed.suggestedCommitMessage || `refactor: actualizar ${filePath.split('/').pop()}`
        }
      });
    }

    if (action === 'commit') {
      if (!filePath || !content || !sha) {
        return res.status(400).json({ error: "Faltan parámetros para realizar el commit." });
      }

      const commitMsg = commitMessage || `refactor(dev-station): ${filePath} modificado vía consola de desarrollo`;
      const base64Content = Buffer.from(content).toString('base64');

      // Update file content on GitHub
      const fileUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${filePath}`;
      const gitRes = await fetch(fileUrl, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${githubPat}`,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'FUTURA-Dev-Station'
        },
        body: JSON.stringify({
          message: commitMsg,
          content: base64Content,
          sha: sha
        })
      });

      if (!gitRes.ok) {
        const errorText = await gitRes.text();
        throw new Error(`Error de commit en GitHub: ${gitRes.statusText} - ${errorText}`);
      }

      const gitData: any = await gitRes.json();
      return res.status(200).json({
        success: true,
        sha: gitData.commit.sha,
        htmlUrl: gitData.commit.html_url
      });
    }

    return res.status(400).json({ error: "Acción no reconocida." });

  } catch (error: any) {
    console.error("[DEV STATION AGENT ERROR]:", error);
    return res.status(500).json({ error: error.message || "Error interno del agente de desarrollo." });
  }
}
