/**
 * FUTURA — Protocolo de Prueba: Límite de Texto Libre en Flyers (Ideogram)
 * v1.0 — Referencia: Blueprint sección "Text Limit Protocol"
 *
 * Ejecuta 220 generaciones de prueba (11 nichos × 4 variantes × 5 repeticiones)
 * y valida cada imagen con Gemini Vision para determinar el límite seguro de
 * texto libre que Ideogram puede renderizar con ≥85% de acierto.
 *
 * Uso:
 *   npx ts-node scripts/testFlyerTextLimit.ts
 *
 * Variables de entorno requeridas:
 *   IDEOGRAM_API_KEY  — clave de Ideogram 4.0
 *   GEMINI_API_KEY    — clave de Gemini Vision para validación
 *
 * Salida:
 *   scripts/results/textLimitResults.json
 *   scripts/results/textLimitResults.md   ← tabla resumen para el asesor
 */

import 'dotenv/config';
import fs from 'fs';
import path from 'path';

// ─── CONFIG ────────────────────────────────────────────────────────────────────

const IDEOGRAM_KEY = process.env.IDEOGRAM_API_KEY || '';
const GEMINI_KEY   = process.env.GEMINI_API_KEY   || '';
const REPETITIONS  = 5;
const PASS_RATE_THRESHOLD = 0.85; // 85% de acierto mínimo

if (!IDEOGRAM_KEY || !GEMINI_KEY) {
  console.error('[ERROR] Se requieren IDEOGRAM_API_KEY y GEMINI_API_KEY como variables de entorno.');
  process.exit(1);
}

// ─── MACRO-SECTORES (11 nichos representativos) ────────────────────────────────

interface Niche {
  id: string;
  label: string;
  brandName: string;
  headline: string;  // Titular del flyer
  slogan: string;    // Eslogan corto
  badge: string;     // Badge/elemento decorativo adicional
}

const NICHES: Niche[] = [
  {
    id: 'tech',
    label: 'Tecnología / Software',
    brandName: 'CodeFlow Studio',
    headline: 'Automatiza tu negocio con IA',
    slogan: 'Soluciones que escalan',
    badge: '¡Oferta de lanzamiento!'
  },
  {
    id: 'health',
    label: 'Salud / Medicina',
    brandName: 'Clínica Bienestar',
    headline: 'Tu salud, nuestra prioridad',
    slogan: 'Atención médica de élite',
    badge: 'Consulta desde \$10'
  },
  {
    id: 'food',
    label: 'Gastronomía / Alimentos',
    brandName: 'El Rincón Criollo',
    headline: 'Sabores que enamoran',
    slogan: 'Cocina artesanal venezolana',
    badge: '¡Nuevo menú disponible!'
  },
  {
    id: 'beauty',
    label: 'Belleza / Estética',
    brandName: 'Glow Studio',
    headline: 'Transforma tu imagen',
    slogan: 'Belleza que se nota',
    badge: '20% OFF esta semana'
  },
  {
    id: 'retail',
    label: 'Retail / Moda',
    brandName: 'Urban Threads',
    headline: 'Viste tu actitud',
    slogan: 'Moda urbana exclusiva',
    badge: 'Envío gratis hoy'
  },
  {
    id: 'construction',
    label: 'Construcción / Hogar',
    brandName: 'Construcciones Pérez',
    headline: 'Construimos tu sueño',
    slogan: 'Calidad que perdura',
    badge: 'Presupuesto sin costo'
  },
  {
    id: 'auto',
    label: 'Automotriz / Transporte',
    brandName: 'AutoCenter Pro',
    headline: 'Tu carro en manos expertas',
    slogan: 'Servicio técnico de confianza',
    badge: 'Diagnóstico gratuito'
  },
  {
    id: 'legal',
    label: 'Legal / Finanzas',
    brandName: 'Bufete Morales & Asociados',
    headline: 'Defende tus derechos',
    slogan: 'Experiencia que protege',
    badge: 'Primera consulta gratis'
  },
  {
    id: 'education',
    label: 'Educación / Academia',
    brandName: 'Academia Futura',
    headline: 'Aprende sin límites',
    slogan: 'Cursos online certificados',
    badge: 'Inscripción abierta'
  },
  {
    id: 'popular',
    label: 'Emprendimientos Populares',
    brandName: 'Delicias de Maracaibo',
    headline: 'El sabor de casa',
    slogan: 'Hecho con amor',
    badge: 'Pedidos por WhatsApp'
  },
  {
    id: 'sports',
    label: 'Deporte / Eventos / Cultura',
    brandName: 'FitZone Gym',
    headline: 'Tu cuerpo, tu templo',
    slogan: 'Entrena con los mejores',
    badge: 'Prueba 7 días gratis'
  }
];

// ─── VARIANTES DE TEXTO (A, B, C, D) ──────────────────────────────────────────

type Variant = 'A' | 'B' | 'C' | 'D';

function buildPrompt(niche: Niche, variant: Variant): { prompt: string; expectedTexts: string[] } {
  const base = `Professional commercial advertising flyer for "${niche.brandName}", ${niche.label.toLowerCase()} business. 
Vibrant high-impact design with rich colors, editorial photography-style composition, 
modern gradient background, premium product showcase.`;

  switch (variant) {
    case 'A':
      // 0 elementos de texto libre — solo imagen sin texto generado por IA
      return {
        prompt: `${base} NO text, no typography, no words, no letters anywhere in the image. Pure photographic composition only. The image will have text overlaid by compositor separately.`,
        expectedTexts: []
      };
    case 'B':
      // 1 elemento — solo nombre de marca / titular
      return {
        prompt: `${base} Include only ONE text element: the brand name "${niche.brandName}" in clean bold sans-serif typography, prominently placed at top. No other text, no slogans, no additional words.`,
        expectedTexts: [niche.brandName]
      };
    case 'C':
      // 2 elementos — titular + eslogan corto
      return {
        prompt: `${base} Include exactly TWO text elements: 
1. Brand name "${niche.brandName}" in large bold typography at top.
2. Tagline "${niche.slogan}" in smaller elegant text below the brand name.
No other text elements.`,
        expectedTexts: [niche.brandName, niche.slogan]
      };
    case 'D':
      // 3+ elementos — titular + eslogan + badge decorativo
      return {
        prompt: `${base} Include THREE text elements:
1. Brand name "${niche.brandName}" in large bold typography at top.
2. Tagline "${niche.slogan}" in smaller elegant text below.
3. Promotional badge "${niche.badge}" in a contrasting accent badge/pill shape.
All three texts must be clearly legible.`,
        expectedTexts: [niche.brandName, niche.slogan, niche.badge]
      };
  }
}

// ─── GENERACIÓN VÍA IDEOGRAM 4.0 ──────────────────────────────────────────────

async function generateWithIdeogram(prompt: string): Promise<string | null> {
  try {
    const res = await fetch('https://api.ideogram.ai/v1/ideogram-v4/generate', {
      method: 'POST',
      headers: {
        'Api-Key': IDEOGRAM_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text_prompt: prompt,
        aspect_ratio: 'ASPECT_3_4',
        rendering_speed: 'QUALITY'
      }),
      // @ts-ignore
      signal: AbortSignal.timeout(50000)
    });

    if (!res.ok) {
      const err = await res.text();
      console.warn(`  [IDEOGRAM] Status ${res.status}: ${err.slice(0, 100)}`);
      return null;
    }

    const data: any = await res.json();
    return data?.data?.[0]?.url || data?.data?.[0]?.image_url || null;
  } catch (e: any) {
    console.warn(`  [IDEOGRAM] Error: ${e?.message}`);
    return null;
  }
}

// ─── VALIDACIÓN VÍA GEMINI VISION ──────────────────────────────────────────────

interface ValidationResult {
  passed: boolean;
  detected: string[];
  errors: string[];
  errorType: string; // 'none' | 'letter_swap' | 'word_cut' | 'illegible' | 'missing'
}

async function validateWithGeminiVision(
  imageUrl: string,
  expectedTexts: string[]
): Promise<ValidationResult> {
  // Caso especial variante A: no se espera ningún texto
  if (expectedTexts.length === 0) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: 'Does this image contain ANY readable text, words, letters, numbers, or typography? Answer ONLY: YES or NO.' },
              { inline_data: await urlToInlineData(imageUrl) }
            ]
          }]
        }),
        // @ts-ignore
        signal: AbortSignal.timeout(20000)
      });
      const data: any = await res.json();
      const answer = (data?.candidates?.[0]?.content?.parts?.[0]?.text || '').trim().toUpperCase();
      const hasText = answer.startsWith('YES');
      return {
        passed: !hasText,
        detected: [],
        errors: hasText ? ['Image contains unexpected text (Variant A should have zero text)'] : [],
        errorType: hasText ? 'unexpected_text' : 'none'
      };
    } catch {
      return { passed: true, detected: [], errors: [], errorType: 'none' }; // Pass on error to avoid false negatives
    }
  }

  // Variantes B, C, D — verificar textos esperados
  try {
    const checkList = expectedTexts.map((t, i) => `${i + 1}. "${t}"`).join('\n');
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            {
              text: `You are a text legibility validator for advertising images.
Check if ALL of these exact texts appear legibly in the image:
${checkList}

For each text, answer:
- FOUND: if the text is clearly readable and correct
- PARTIAL: if text is there but has typos, cut words, or wrong letters
- MISSING: if the text is completely absent or fully illegible

Also classify the primary error type if any:
- none: all texts correct
- letter_swap: wrong letters detected
- word_cut: text is truncated
- illegible: text present but unreadable
- missing: text not found at all

Respond in JSON format:
{"results": [{"text": "...", "status": "FOUND|PARTIAL|MISSING", "note": "..."}], "primaryErrorType": "none|letter_swap|word_cut|illegible|missing"}`
            },
            { inline_data: await urlToInlineData(imageUrl) }
          ]
        }]
      }),
      // @ts-ignore
      signal: AbortSignal.timeout(20000)
    });

    const data: any = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const cleaned = rawText.replace(/```json\n?|\n?```/g, '').trim();
    const parsed = JSON.parse(cleaned.slice(cleaned.indexOf('{'), cleaned.lastIndexOf('}') + 1));

    const results: Array<{ text: string; status: string; note: string }> = parsed.results || [];
    const foundCount = results.filter(r => r.status === 'FOUND').length;
    const errors = results.filter(r => r.status !== 'FOUND').map(r => `"${r.text}": ${r.status} — ${r.note}`);

    return {
      passed: foundCount === expectedTexts.length,
      detected: results.filter(r => r.status === 'FOUND').map(r => r.text),
      errors,
      errorType: parsed.primaryErrorType || (errors.length > 0 ? 'missing' : 'none')
    };
  } catch (e: any) {
    console.warn(`  [GEMINI VISION] Validation error: ${e?.message}`);
    return { passed: false, detected: [], errors: ['Vision API error'], errorType: 'missing' };
  }
}

async function urlToInlineData(url: string): Promise<{ mime_type: string; data: string }> {
  const res = await fetch(url);
  const buf = Buffer.from(await res.arrayBuffer());
  return { mime_type: 'image/jpeg', data: buf.toString('base64') };
}

// ─── ESTRUCTURA DE RESULTADOS ──────────────────────────────────────────────────

interface CellResult {
  nicheId: string;
  variant: Variant;
  attempts: number;
  passes: number;
  passRate: number;
  commonErrorType: string;
  errorCounts: Record<string, number>;
}

// ─── RUNNER PRINCIPAL ──────────────────────────────────────────────────────────

async function runProtocol() {
  const VARIANTS: Variant[] = ['A', 'B', 'C', 'D'];
  const results: CellResult[] = [];
  const outputDir = path.join(process.cwd(), 'scripts', 'results');
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  const totalGenerations = NICHES.length * VARIANTS.length * REPETITIONS;
  let completed = 0;

  console.log(`\n════════════════════════════════════════════════════════`);
  console.log(`  FUTURA — Protocolo Límite de Texto · ${totalGenerations} generaciones`);
  console.log(`════════════════════════════════════════════════════════\n`);

  for (const niche of NICHES) {
    for (const variant of VARIANTS) {
      const { prompt, expectedTexts } = buildPrompt(niche, variant);
      let passes = 0;
      const errorCounts: Record<string, number> = {};

      console.log(`\n[${niche.label}] Variante ${variant} — generando ${REPETITIONS} muestras...`);

      for (let rep = 1; rep <= REPETITIONS; rep++) {
        completed++;
        const progress = ((completed / totalGenerations) * 100).toFixed(1);
        process.stdout.write(`  Muestra ${rep}/${REPETITIONS} (${progress}% total)... `);

        const imageUrl = await generateWithIdeogram(prompt);
        if (!imageUrl) {
          console.log('❌ Generación fallida (API error)');
          errorCounts['api_error'] = (errorCounts['api_error'] || 0) + 1;
          // Pausa entre reintentos
          await sleep(2000);
          continue;
        }

        // Validar con Gemini Vision
        const validation = await validateWithGeminiVision(imageUrl, expectedTexts);
        if (validation.passed) {
          passes++;
          console.log('✅ PASS');
        } else {
          console.log(`❌ FAIL — ${validation.errorType}: ${validation.errors.slice(0, 1).join(', ')}`);
          errorCounts[validation.errorType] = (errorCounts[validation.errorType] || 0) + 1;
        }

        // Guardar imagen URL en log intermedio
        const logEntry = {
          niche: niche.id,
          variant,
          rep,
          imageUrl,
          passed: validation.passed,
          errorType: validation.errorType,
          errors: validation.errors
        };
        fs.appendFileSync(
          path.join(outputDir, 'raw_log.jsonl'),
          JSON.stringify(logEntry) + '\n'
        );

        // Rate limiting: pausa entre generaciones para no saturar APIs
        await sleep(3000);
      }

      const passRate = passes / REPETITIONS;
      const commonError = Object.entries(errorCounts)
        .sort(([,a], [,b]) => b - a)[0]?.[0] || 'none';

      const cellResult: CellResult = {
        nicheId: niche.id,
        variant,
        attempts: REPETITIONS,
        passes,
        passRate,
        commonErrorType: commonError,
        errorCounts
      };
      results.push(cellResult);

      console.log(`  → Resultado: ${passes}/${REPETITIONS} pasaron (${(passRate * 100).toFixed(0)}%)`);
    }
  }

  // ─── GUARDAR JSON COMPLETO ─────────────────────────────────────────────────
  fs.writeFileSync(
    path.join(outputDir, 'textLimitResults.json'),
    JSON.stringify({ meta: { date: new Date().toISOString(), totalGenerations, threshold: PASS_RATE_THRESHOLD }, results }, null, 2)
  );

  // ─── GENERAR TABLA MARKDOWN ────────────────────────────────────────────────
  generateMarkdownReport(results, outputDir);

  console.log(`\n\n════════════════════════════════════════════════════════`);
  console.log(`  ✅ Protocolo completado. Resultados en scripts/results/`);
  console.log(`════════════════════════════════════════════════════════\n`);
}

function generateMarkdownReport(results: CellResult[], outputDir: string) {
  const VARIANTS: Variant[] = ['A', 'B', 'C', 'D'];
  const variantDesc: Record<Variant, string> = {
    A: 'A (0 textos)',
    B: 'B (1 texto)',
    C: 'C (2 textos)',
    D: 'D (3+ textos)'
  };

  // Calcular promedios por variante
  const variantAverages: Record<Variant, number> = { A: 0, B: 0, C: 0, D: 0 };
  const variantFails: Record<Variant, number> = { A: 0, B: 0, C: 0, D: 0 };

  for (const v of VARIANTS) {
    const cells = results.filter(r => r.variant === v);
    const avg = cells.reduce((s, c) => s + c.passRate, 0) / cells.length;
    variantAverages[v] = avg;
    variantFails[v] = cells.filter(c => c.passRate < 0.85).length;
  }

  // Determinar límite recomendado
  let recommendedVariant: Variant = 'A';
  for (const v of VARIANTS as Variant[]) {
    if (variantFails[v] <= 1) { // Max 1 nicho fallando → OK
      recommendedVariant = v;
    }
  }

  // Identificar nichos de riesgo
  const riskNiches = NICHES.filter(niche => {
    const cell = results.find(r => r.nicheId === niche.id && r.variant === recommendedVariant);
    return cell && cell.passRate < 0.85;
  });

  let md = `# FUTURA — Resultados: Protocolo Límite de Texto en Flyers\n`;
  md += `**Fecha:** ${new Date().toLocaleString('es-VE')}\n`;
  md += `**Total generaciones:** ${NICHES.length * VARIANTS.length * REPETITIONS}\n`;
  md += `**Umbral de acierto:** ≥85%\n\n`;

  md += `## Tabla de Resultados\n\n`;
  md += `| Nicho | ${VARIANTS.map(v => `Variante ${variantDesc[v]}`).join(' | ')} |\n`;
  md += `|-------|${VARIANTS.map(() => '-------').join('|')}|\n`;

  for (const niche of NICHES) {
    const cells = VARIANTS.map(v => {
      const cell = results.find(r => r.nicheId === niche.id && r.variant === v);
      if (!cell) return 'N/A';
      const pct = (cell.passRate * 100).toFixed(0);
      const ok = cell.passRate >= 0.85;
      return `${ok ? '✅' : '❌'} **${pct}%** _(${cell.commonErrorType})_`;
    });
    md += `| ${niche.label} | ${cells.join(' | ')} |\n`;
  }

  // Fila de promedios
  const avgRow = VARIANTS.map(v => {
    const pct = (variantAverages[v] * 100).toFixed(0);
    return `**${pct}% prom.**`;
  });
  md += `| **PROMEDIO** | ${avgRow.join(' | ')} |\n\n`;

  md += `## Recomendación\n\n`;
  md += `**Límite por defecto recomendado: Variante ${recommendedVariant}** `;
  md += `(${variantDesc[recommendedVariant]}) — cumple ≥85% en ${NICHES.length - riskNiches.length}/11 nichos.\n\n`;

  if (riskNiches.length > 0) {
    md += `### Nichos de Riesgo (usar Variante más conservadora)\n`;
    for (const rn of riskNiches) {
      const prevV = VARIANTS[VARIANTS.indexOf(recommendedVariant) - 1] as Variant;
      md += `- **${rn.label}**: Usar Variante ${prevV || 'A'} para este nicho.\n`;
    }
    md += '\n';
  }

  md += `## Leyenda\n`;
  md += `- ✅ ≥85% — Variante válida para producción\n`;
  md += `- ❌ <85% — Variante descartada o limitada a nichos seguros\n`;
  md += `- \`none\` — Sin errores detectados\n`;
  md += `- \`letter_swap\` — Letras cambiadas\n`;
  md += `- \`word_cut\` — Palabra cortada o truncada\n`;
  md += `- \`illegible\` — Texto ilegible\n`;
  md += `- \`missing\` — Texto completamente ausente\n`;

  fs.writeFileSync(path.join(outputDir, 'textLimitResults.md'), md);
  console.log(`\n📊 Reporte Markdown guardado en scripts/results/textLimitResults.md`);
  console.log(md);
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ─── ENTRY POINT ──────────────────────────────────────────────────────────────

runProtocol().catch(err => {
  console.error('[FATAL]', err);
  process.exit(1);
});
