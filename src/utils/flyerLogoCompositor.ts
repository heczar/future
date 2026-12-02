/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * FUTURA Creative Suite - COMPOSITOR SPE (Sistema de Posicionamiento Estratégico)
 * CAPA 4 DEL SISTEMA DE PRODUCCIÓN CREATIVA DE FUTURA.
 * Motor Determinístico de Diagramación Editorial, Tipografía Vectorial
 * e Integración Inteligente de Logotipos y Elementos Estructurales.
 * Permite múltiples arquetipos de diagramación (Hero Split, Minimalist Center, Magazine Editorial, etc.),
 * formas de integración (transparencia limpia, burbuja blanca, cápsula glassmorphic, sello circular)
 * y tratamientos tonales (original, blanco puro, negro grafito, dorado lujo, neón glow).
 */

export type LogoPosition = 
  | 'auto' 
  | 'top-center' 
  | 'top-left' 
  | 'top-right' 
  | 'bottom-left' 
  | 'bottom-right'
  | 'floating-badge';

export type LogoContainerStyle = 
  | 'auto'
  | 'none'                // Transparencia directa sin contenedor
  | 'white-bubble'        // Cápsula o burbuja blanca pulida (retail moderno)
  | 'glassmorphic'        // Micro-placa de cristal esmerilado translúcido con borde de luz
  | 'dark-pill'           // Píldora oscura satinada con borde sutil
  | 'circle-badge';       // Sello circular tipo insignia de marca

export type LogoColorTreatment = 
  | 'auto'
  | 'original'            // Colores originales del logotipo con canal alfa
  | 'monochrome-white'    // Silueta en blanco puro #FFFFFF para fondos oscuros
  | 'monochrome-black'    // Silueta en negro grafito #111827 para fondos claros
  | 'gold-luxury'         // Tinte dorado / champagne para marcas de lujo
  | 'silver-metallic';    // Tinte plateado / titanio pulido

/**
 * Catálogo Maestro de Tipografías Google Fonts para el COMPOSITOR SPE
 */
export type FontIndustryStyle = 
  | 'auto'
  | 'impact_promo'       // Bebas Neue / Anton (Ofertas flash, comida rápida, retail)
  | 'luxury_prestige'     // Playfair Display / Cinzel (Lujo, spas, joyería)
  | 'corporate_health'    // Montserrat / Plus Jakarta Sans (Clínicas, legal, firmas)
  | 'tech_modern'         // Orbitron / Syne (Tecnología, software, agencias, FUTURA)
  | 'friendly_human';     // Poppins / Outfit / Inter (Educación, idiomas, bienestar)

export function resolveHeadlineFont(niche?: string, preferredStyle?: FontIndustryStyle): string {
  if (preferredStyle && preferredStyle !== 'auto') {
    switch (preferredStyle) {
      case 'impact_promo': return `'Bebas Neue', 'Anton', sans-serif`;
      case 'luxury_prestige': return `'Playfair Display', 'Cinzel', serif`;
      case 'corporate_health': return `'Montserrat', 'Plus Jakarta Sans', sans-serif`;
      case 'tech_modern': return `'Orbitron', 'Syne', sans-serif`;
      case 'friendly_human': return `'Poppins', 'Outfit', sans-serif`;
    }
  }

  const n = (niche || '').toLowerCase();
  if (n.includes('hamburg') || n.includes('pizza') || n.includes('comida') || n.includes('oferta') || n.includes('promo') || n.includes('flash') || n.includes('descuento') || n.includes('barber') || n.includes('gym') || n.includes('fitness')) {
    return `'Bebas Neue', 'Anton', 'Montserrat', sans-serif`;
  }
  if (n.includes('joya') || n.includes('spa') || n.includes('estetic') || n.includes('lujo') || n.includes('hotel') || n.includes('moda') || n.includes('boutique') || n.includes('perfum')) {
    return `'Playfair Display', 'Cinzel', serif`;
  }
  if (n.includes('tech') || n.includes('software') || n.includes('ia') || n.includes('futura') || n.includes('web') || n.includes('digital') || n.includes('crypto')) {
    return `'Orbitron', 'Syne', 'Montserrat', sans-serif`;
  }
  if (n.includes('ingles') || n.includes('idioma') || n.includes('clarity') || n.includes('curso') || n.includes('academia') || n.includes('colegio') || n.includes('psico') || n.includes('terapia')) {
    return `'Poppins', 'Outfit', 'Plus Jakarta Sans', sans-serif`;
  }

  // Por defecto: Montserrat Ultra Bold (estándar publicitario internacional)
  return `'Montserrat', 'Inter', -apple-system, sans-serif`;
}

export type LayoutArchetype = 
  | 'auto'
  | 'monumental_minimal' // Modo 1: Lujo, Alta Costura, Silencio & Autoridad (70% espacio negativo)
  | 'dimensional_3d'     // Modo 2: Showcase 3D, Apps, Membresías & Zócalo Flotante Frosted Glass
  | 'kinetic_energy'     // Modo 3: Fitness, Streetwear, Gastronomía & Tensión Dinámica
  | 'depth_sandwich'    // Tipografía monumental DETRÁS del sujeto 3D + Kicker al frente
  | 'editorial_split'   // Magazine lateral 35% texto, 65% imagen
  | 'floating_cards'    // Islas flotantes con anclas en diagonal
  | 'bottom_scrum'      // Zócalo cinematográfico (70% foto, 30% texto)
  | 'diagonal_cut';     // Corte dinámico angular

export interface FlyerCompositorOptions {
  brandName?: string;
  legalRif?: string;
  niche?: string;
  fontStyle?: FontIndustryStyle;
  layoutArchetype?: LayoutArchetype;
  position?: LogoPosition;
  containerStyle?: LogoContainerStyle;
  colorTreatment?: LogoColorTreatment;
  cleanHeaderArea?: boolean;
  headerHeightPercent?: number; // default 0.16 (top 16%)
  headline?: string;
  bulletPoints?: string[];
  ctaText?: string;
  contactInfo?: string;
  brandNameFallback?: boolean;
  aspectRatio?: string; // '1:1' | '4:5' | '9:16' | '16:9'
}

/**
 * Convierte cualquier logotipo en un Canvas PNG con canal alfa transparente
 * y aplica tratamientos tonales profesionales (blanco, negro, dorado, plateado o full color).
 */
export function createCleanTransparentLogo(
  img: HTMLImageElement,
  treatment: LogoColorTreatment = 'auto',
  isDarkBackground = true
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width || 512;
  canvas.height = img.naturalHeight || img.height || 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  try {
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imgData.data;
    const W = canvas.width;
    const H = canvas.height;

    // 1. Verificar si ya tiene transparencia perimetral
    let transparentCount = 0;
    let sampleCount = 0;
    for (let x = 0; x < W; x += 4) {
      if (d[x * 4 + 3] < 50) transparentCount++;
      if (d[((H - 1) * W + x) * 4 + 3] < 50) transparentCount++;
      sampleCount += 2;
    }
    for (let y = 1; y < H - 1; y += 4) {
      if (d[(y * W) * 4 + 3] < 50) transparentCount++;
      if (d[(y * W + (W - 1)) * 4 + 3] < 50) transparentCount++;
      sampleCount += 2;
    }

    const isAlreadyTransparent = sampleCount > 0 && (transparentCount / sampleCount) > 0.35;

    // 2. Si tiene fondo sólido (blanco/negro), aplicar Flood-fill alpha removal
    if (!isAlreadyTransparent) {
      let bgSumR = 0, bgSumG = 0, bgSumB = 0, bgSamples = 0;
      const cornerIndices = [0, (W - 1), ((H - 1) * W), ((H - 1) * W + (W - 1))];
      for (const pos of cornerIndices) {
        const i = pos * 4;
        bgSumR += d[i]; bgSumG += d[i + 1]; bgSumB += d[i + 2];
        bgSamples++;
      }
      for (let x = 0; x < W; x += 4) {
        const topI = x * 4;
        const botI = ((H - 1) * W + x) * 4;
        bgSumR += d[topI] + d[botI];
        bgSumG += d[topI + 1] + d[botI + 1];
        bgSumB += d[topI + 2] + d[botI + 2];
        bgSamples += 2;
      }
      const bgR = Math.round(bgSumR / bgSamples);
      const bgG = Math.round(bgSumG / bgSamples);
      const bgB = Math.round(bgSumB / bgSamples);

      const colorDist = (r: number, g: number, b: number) =>
        Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);

      const isBg = (idx: number) => {
        const r = d[idx], g = d[idx + 1], b = d[idx + 2], a = d[idx + 3];
        if (a < 50) return true;
        return colorDist(r, g, b) < 65;
      };

      const visited = new Uint8Array(W * H);
      const queue = new Int32Array(W * H);
      let head = 0, tail = 0;

      for (let x = 0; x < W; x++) {
        const tIdx = x;
        const bIdx = (H - 1) * W + x;
        if (!visited[tIdx] && isBg(tIdx * 4)) { visited[tIdx] = 1; queue[tail++] = tIdx; }
        if (!visited[bIdx] && isBg(bIdx * 4)) { visited[bIdx] = 1; queue[tail++] = bIdx; }
      }
      for (let y = 0; y < H; y++) {
        const lIdx = y * W;
        const rIdx = y * W + (W - 1);
        if (!visited[lIdx] && isBg(lIdx * 4)) { visited[lIdx] = 1; queue[tail++] = lIdx; }
        if (!visited[rIdx] && isBg(rIdx * 4)) { visited[rIdx] = 1; queue[tail++] = rIdx; }
      }

      while (head < tail) {
        const curr = queue[head++];
        const cx = curr % W;
        const cy = (curr / W) | 0;

        if (cx > 0) {
          const n = curr - 1;
          if (!visited[n] && isBg(n * 4)) { visited[n] = 1; queue[tail++] = n; }
        }
        if (cx < W - 1) {
          const n = curr + 1;
          if (!visited[n] && isBg(n * 4)) { visited[n] = 1; queue[tail++] = n; }
        }
        if (cy > 0) {
          const n = curr - W;
          if (!visited[n] && isBg(n * 4)) { visited[n] = 1; queue[tail++] = n; }
        }
        if (cy < H - 1) {
          const n = curr + W;
          if (!visited[n] && isBg(n * 4)) { visited[n] = 1; queue[tail++] = n; }
        }
      }

      for (let i = 0; i < W * H; i++) {
        if (visited[i]) {
          d[i * 4 + 3] = 0;
        }
      }
    }

    // 3. Aplicar Tratamiento Tonal
    let effectiveTreatment = treatment;
    if (effectiveTreatment === 'auto') {
      // Si el tratamiento es auto, se deja en color original salvo si el contraste sobre fondo oscuro requiere realce
      effectiveTreatment = 'original';
    }

    if (effectiveTreatment === 'monochrome-white') {
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] > 25) {
          d[i] = 255;
          d[i + 1] = 255;
          d[i + 2] = 255;
        }
      }
    } else if (effectiveTreatment === 'monochrome-black') {
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] > 25) {
          d[i] = 18;
          d[i + 1] = 20;
          d[i + 2] = 26;
        }
      }
    } else if (effectiveTreatment === 'gold-luxury') {
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] > 25) {
          const gray = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 255;
          d[i] = Math.round(235 * (0.5 + 0.5 * gray));       // R: Dorado cálido
          d[i + 1] = Math.round(180 * (0.5 + 0.5 * gray));   // G: Champagne
          d[i + 2] = Math.round(75 * (0.5 + 0.5 * gray));    // B: Destello ámbar
        }
      }
    } else if (effectiveTreatment === 'silver-metallic') {
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] > 25) {
          const gray = Math.round((d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114));
          const silver = Math.min(255, Math.round(gray * 0.6 + 100));
          d[i] = silver;
          d[i + 1] = silver + 4;
          d[i + 2] = silver + 12;
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
  } catch (err) {
    console.warn("[FlyerCompositor] Error procesando canal alfa de logo:", err);
  }

  return canvas;
}

/**
 * Analiza cuadrantes del lienzo para determinar luminosidad y densidad visual
 */
interface CanvasQuadrantAnalysis {
  avgLuma: number;
  isDark: boolean;
  variance: number;
}

function analyzeQuadrant(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): CanvasQuadrantAnalysis {
  try {
    const sample = ctx.getImageData(Math.max(0, x), Math.max(0, y), Math.max(1, w), Math.max(1, h));
    const d = sample.data;
    let sumLuma = 0;
    let count = 0;

    for (let i = 0; i < d.length; i += 16) {
      const luma = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
      sumLuma += luma;
      count++;
    }

    const avgLuma = count > 0 ? sumLuma / count : 40;
    
    // Varianza para medir qué tan ocupado o concurrido está el fondo en ese cuadrante
    let diffSqSum = 0;
    for (let i = 0; i < d.length; i += 16) {
      const luma = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
      diffSqSum += (luma - avgLuma) ** 2;
    }
    const variance = count > 0 ? diffSqSum / count : 0;

    return {
      avgLuma,
      isDark: avgLuma < 128,
      variance
    };
  } catch {
    return { avgLuma: 40, isDark: true, variance: 100 };
  }
}

/**
 * Superpone el logotipo oficial con variedad estructural, selección inteligente de posición
 * y contenedores/burbujas adaptativas.
 */
export async function stampOfficialLogoOnFlyer(
  flyerUrl: string,
  logoUrl?: string,
  options: FlyerCompositorOptions = {}
): Promise<string> {
  if (!flyerUrl) return flyerUrl;
  if (flyerUrl.startsWith('data:image/svg+xml')) return flyerUrl;

  return new Promise((resolve) => {
    let resolved = false;
    const safeResolve = (val: string) => {
      if (!resolved) {
        resolved = true;
        resolve(val);
      }
    };

    const watchdogTimer = setTimeout(() => {
      console.warn("[FlyerCompositor] ⏱️ Timeout de seguridad al componer logotipo, continuando con flyer original");
      safeResolve(flyerUrl);
    }, 6000);

    const flyerImg = new Image();
    if (flyerUrl.startsWith('http://') || flyerUrl.startsWith('https://')) {
      flyerImg.crossOrigin = 'anonymous';
    }

    flyerImg.onload = () => {
      const proceedWithRender = (logoImg?: HTMLImageElement) => {
        try {
          clearTimeout(watchdogTimer);
          const W = flyerImg.naturalWidth || flyerImg.width || 1080;
          const H = flyerImg.naturalHeight || flyerImg.height || 1350;

          const canvas = document.createElement('canvas');
          canvas.width = W;
          canvas.height = H;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            safeResolve(flyerUrl);
            return;
          }

          // 1. Dibujar el flyer base
          ctx.drawImage(flyerImg, 0, 0, W, H);

          if (logoImg) {
            // 2. Analizar cuadrantes clave para posicionamiento adaptativo
            const topH = Math.round(H * 0.18);
            const quadW = Math.round(W * 0.35);

            const topLeftAnalysis = analyzeQuadrant(ctx, Math.round(W * 0.04), Math.round(H * 0.02), quadW, topH);
            const topCenterAnalysis = analyzeQuadrant(ctx, Math.round(W * 0.30), Math.round(H * 0.02), Math.round(W * 0.40), topH);
            const topRightAnalysis = analyzeQuadrant(ctx, Math.round(W * 0.61), Math.round(H * 0.02), quadW, topH);
            const bottomLeftAnalysis = analyzeQuadrant(ctx, Math.round(W * 0.04), Math.round(H * 0.78), quadW, topH);

            // 3. Determinar Posición Efectiva
            let effectivePosition: LogoPosition = options.position || 'auto';
            if (effectivePosition === 'auto') {
              // Elige la zona con menor varianza (menos texto/ruido visual) y buen espacio
              if (topLeftAnalysis.variance < topCenterAnalysis.variance && topLeftAnalysis.variance <= topRightAnalysis.variance) {
                effectivePosition = 'top-left';
              } else if (topRightAnalysis.variance < topCenterAnalysis.variance) {
                effectivePosition = 'top-right';
              } else {
                effectivePosition = 'top-center';
              }
            }

            // 4. Determinar Luminosidad de la Zona Elegida
            let activeZoneAnalysis = topCenterAnalysis;
            if (effectivePosition === 'top-left') activeZoneAnalysis = topLeftAnalysis;
            else if (effectivePosition === 'top-right') activeZoneAnalysis = topRightAnalysis;
            else if (effectivePosition === 'bottom-left') activeZoneAnalysis = bottomLeftAnalysis;

            // 5. Determinar Estilo de Contenedor (Container Style)
            let effectiveContainer: LogoContainerStyle = options.containerStyle || 'auto';
            if (effectiveContainer === 'auto') {
              // Si el fondo tiene alto ruido o textura irregular, una burbuja blanca o cápsula glassmorphic garantiza 100% de nitidez
              if (activeZoneAnalysis.variance > 1200) {
                effectiveContainer = 'white-bubble';
              } else {
                effectiveContainer = 'none';
              }
            }

            // 6. Determinar Tratamiento Tonal del Logo
            let effectiveColorTreatment: LogoColorTreatment = options.colorTreatment || 'auto';
            if (effectiveColorTreatment === 'auto') {
              if (effectiveContainer === 'white-bubble') {
                // En burbuja blanca, el logo luce mejor con sus colores originales o negro grafito
                effectiveColorTreatment = 'original';
              } else if (activeZoneAnalysis.isDark) {
                effectiveColorTreatment = 'original';
              } else {
                effectiveColorTreatment = 'original';
              }
            }

            // 7. Limpieza sutil de cabecera solo si es cabecera centrada y sin contenedor flotante
            if (effectivePosition === 'top-center' && effectiveContainer === 'none' && options.cleanHeaderArea !== false) {
              ctx.save();
              const headerH = Math.round(H * (options.headerHeightPercent || 0.16));
              const grad = ctx.createLinearGradient(0, 0, 0, headerH * 1.15);
              if (activeZoneAnalysis.isDark) {
                grad.addColorStop(0, 'rgba(5, 5, 8, 0.95)');
                grad.addColorStop(0.75, 'rgba(8, 10, 18, 0.85)');
                grad.addColorStop(1, 'rgba(8, 10, 18, 0.0)');
              } else {
                grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
                grad.addColorStop(0.75, 'rgba(255, 255, 255, 0.85)');
                grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
              }
              ctx.fillStyle = grad;
              ctx.fillRect(0, 0, W, headerH * 1.15);
              ctx.restore();
            }

            // 8. Crear logo procesado con canal alfa y tonalidad
            const transparentLogo = createCleanTransparentLogo(
              logoImg,
              effectiveColorTreatment,
              activeZoneAnalysis.isDark
            );

            // 9. Dimensionamiento y Cálculo de Coordenadas (Escala Óptica Compacta y Discreta: 18-22%)
            let maxLogoW = Math.round(W * 0.22);
            let maxLogoH = Math.round(H * 0.075);

            if (effectivePosition === 'top-left' || effectivePosition === 'top-right' || effectivePosition === 'bottom-left' || effectivePosition === 'bottom-right') {
              maxLogoW = Math.round(W * 0.18);
              maxLogoH = Math.round(H * 0.065);
            }

            let drawW = transparentLogo.width;
            let drawH = transparentLogo.height;
            const ratio = Math.min(maxLogoW / drawW, maxLogoH / drawH);
            drawW = Math.round(drawW * ratio);
            drawH = Math.round(drawH * ratio);

            if (drawW < 40 || drawH < 14) {
              drawW = Math.round(W * 0.18);
              drawH = Math.round(drawW * (transparentLogo.height / (transparentLogo.width || 1)));
            }

            let drawX = (W - drawW) / 2;
            let drawY = Math.round(H * 0.025);

            if (effectivePosition === 'top-left') {
              drawX = Math.round(W * 0.04);
              drawY = Math.round(H * 0.03);
            } else if (effectivePosition === 'top-right') {
              drawX = W - drawW - Math.round(W * 0.04);
              drawY = Math.round(H * 0.03);
            } else if (effectivePosition === 'bottom-left') {
              drawX = Math.round(W * 0.04);
              drawY = H - drawH - Math.round(H * 0.08);
            } else if (effectivePosition === 'bottom-right') {
              drawX = W - drawW - Math.round(W * 0.04);
              drawY = H - drawH - Math.round(H * 0.08);
            } else if (effectivePosition === 'floating-badge') {
              drawX = Math.round(W * 0.05);
              drawY = Math.round(H * 0.04);
            }

            // 10. Renderizar Micro-Contenedor Estructural (Nube / Cápsula Compacta)
            if (effectiveContainer === 'white-bubble' || effectiveContainer === 'glassmorphic' || effectiveContainer === 'dark-pill' || effectiveContainer === 'circle-badge') {
              ctx.save();
              const padX = Math.round(drawW * 0.08) + 8;
              const padY = Math.round(drawH * 0.08) + 5;
              const boxX = drawX - padX;
              const boxY = drawY - padY;
              const boxW = drawW + padX * 2;
              const boxH = drawH + padY * 2;
              const borderRadius = effectiveContainer === 'circle-badge' 
                ? Math.min(boxW, boxH) / 2 
                : Math.min(12, Math.round(boxH * 0.35));

              // Sombra ultra-suave y elegante
              ctx.shadowColor = 'rgba(0, 0, 0, 0.18)';
              ctx.shadowBlur = 10;
              ctx.shadowOffsetY = 3;

              if (effectiveContainer === 'white-bubble') {
                // Micro-Cápsula Blanca Pulida
                ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
                ctx.beginPath();
                if (ctx.roundRect) ctx.roundRect(boxX, boxY, boxW, boxH, borderRadius);
                else ctx.rect(boxX, boxY, boxW, boxH);
                ctx.fill();

                ctx.strokeStyle = 'rgba(230, 235, 245, 0.7)';
                ctx.lineWidth = 0.8;
                ctx.stroke();
              } else if (effectiveContainer === 'glassmorphic') {
                // Micro-Cápsula Glassmorphic Translúcida
                ctx.fillStyle = activeZoneAnalysis.isDark ? 'rgba(15, 23, 42, 0.70)' : 'rgba(255, 255, 255, 0.75)';
                ctx.beginPath();
                if (ctx.roundRect) ctx.roundRect(boxX, boxY, boxW, boxH, borderRadius);
                else ctx.rect(boxX, boxY, boxW, boxH);
                ctx.fill();

                ctx.strokeStyle = activeZoneAnalysis.isDark ? 'rgba(255, 255, 255, 0.20)' : 'rgba(255, 255, 255, 0.50)';
                ctx.lineWidth = 0.8;
                ctx.stroke();
              } else if (effectiveContainer === 'dark-pill') {
                // Micro-Píldora Oscura Satinada
                ctx.fillStyle = 'rgba(10, 14, 24, 0.88)';
                ctx.beginPath();
                if (ctx.roundRect) ctx.roundRect(boxX, boxY, boxW, boxH, borderRadius);
                else ctx.rect(boxX, boxY, boxW, boxH);
                ctx.fill();

                ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
                ctx.lineWidth = 0.8;
                ctx.stroke();
              }
              ctx.restore();
            }

            // 11. Estampar Logotipo Oficial en el Lienzo
            ctx.save();
            if (effectiveContainer === 'none') {
              ctx.shadowColor = activeZoneAnalysis.isDark ? 'rgba(0, 0, 0, 0.75)' : 'rgba(0, 0, 0, 0.22)';
              ctx.shadowBlur = 10;
              ctx.shadowOffsetY = 2;
            }
            ctx.drawImage(transparentLogo, drawX, drawY, drawW, drawH);
            ctx.restore();
          }

          // 12. Superposición de Botón CTA Vectorial Nítido (Elimina cualquier error tipográfico de la IA)
          if (options.ctaText && options.ctaText.trim().length > 3) {
            ctx.save();
            const ctaString = options.ctaText.trim();
            const btnFontSize = Math.max(14, Math.round(W * 0.030)); // ~32px en 1080p
            ctx.font = `800 ${btnFontSize}px 'Montserrat', -apple-system, sans-serif`;

            const textMetrics = ctx.measureText(ctaString);
            const btnTextWidth = textMetrics.width;
            const btnPadX = Math.round(btnFontSize * 1.2);
            const btnPadY = Math.round(btnFontSize * 0.7);
            const btnWidth = Math.min(W * 0.85, btnTextWidth + btnPadX * 2);
            const btnHeight = Math.round(btnFontSize + btnPadY * 2);
            const btnX = Math.round((W - btnWidth) / 2);
            const btnY = Math.round(H * 0.90);
            const btnRadius = Math.round(btnHeight / 2);

            // Sombra del botón
            ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
            ctx.shadowBlur = 18;
            ctx.shadowOffsetY = 6;

            // Color del botón según sector / paleta (Magenta, Carmesí, Dorado u Obsidiana)
            const btnGrad = ctx.createLinearGradient(btnX, btnY, btnX + btnWidth, btnY + btnHeight);
            btnGrad.addColorStop(0, '#E11D48');
            btnGrad.addColorStop(1, '#BE185D');
            ctx.fillStyle = btnGrad;

            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(btnX, btnY, btnWidth, btnHeight, btnRadius);
            else ctx.rect(btnX, btnY, btnWidth, btnHeight);
            ctx.fill();

            // Borde de luz sutil
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Texto en blanco puro
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#FFFFFF';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
            ctx.shadowBlur = 4;
            ctx.fillText(ctaString, btnX + btnWidth / 2, btnY + btnHeight / 2);
            ctx.restore();
          }

          // 12.B Inserción de Barra Comercial de Contacto (Fecha, Correo, Instagram, Teléfono)
          if (options.contactInfo && options.contactInfo.trim().length > 3) {
            ctx.save();
            const contactText = options.contactInfo.trim();
            const cFontSize = Math.max(10, Math.round(W * 0.016));
            ctx.font = `600 ${cFontSize}px 'Montserrat', -apple-system, sans-serif`;

            const cMetrics = ctx.measureText(contactText);
            const cWidth = Math.min(W * 0.92, cMetrics.width + 24);
            const cHeight = Math.round(cFontSize + 12);
            const cX = Math.round((W - cWidth) / 2);
            const cY = Math.round(H * 0.955);
            const cRadius = Math.round(cHeight / 2);

            ctx.fillStyle = 'rgba(6, 10, 18, 0.78)';
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(cX, cY, cWidth, cHeight, cRadius);
            else ctx.rect(cX, cY, cWidth, cHeight);
            ctx.fill();

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
            ctx.lineWidth = 0.8;
            ctx.stroke();

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#FFFFFF';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
            ctx.shadowBlur = 4;
            ctx.fillText(contactText, cX + cWidth / 2, cY + cHeight / 2);
            ctx.restore();
          }

          // 13. Inserción de RIF Legal estandarizado y discreto (Normativa Publicitaria Venezolana)
          if (options.legalRif && options.legalRif.trim().length > 2) {
            ctx.save();
            const rifText = options.legalRif.toUpperCase().startsWith('RIF') 
              ? options.legalRif.toUpperCase() 
              : `RIF: ${options.legalRif.toUpperCase()}`;
            
            const ratio = W / H;
            const isStoryFormat = ratio < 0.65;
            const isHorizontalFormat = ratio > 1.15;

            const baseDimension = Math.min(W, H);
            const rifFontSize = Math.max(9, Math.round(baseDimension * 0.011));
            ctx.font = `600 ${rifFontSize}px 'Montserrat', -apple-system, sans-serif`;

            let rifPaddingX: number;
            let rifPaddingY: number;

            if (isStoryFormat) {
              rifPaddingX = Math.round(W * 0.04);
              rifPaddingY = Math.round(H * 0.08);
            } else if (isHorizontalFormat) {
              rifPaddingX = Math.round(W * 0.025);
              rifPaddingY = Math.round(H * 0.03);
            } else {
              rifPaddingX = Math.round(W * 0.03);
              rifPaddingY = Math.round(H * 0.02);
            }

            const rifX = W - rifPaddingX;
            const rifY = H - rifPaddingY;

            const metrics = ctx.measureText(rifText);
            const textWidth = metrics.width;
            const badgePadX = Math.round(rifFontSize * 0.7);
            const badgeHeight = Math.round(rifFontSize + 7);
            const badgeWidth = textWidth + badgePadX * 2;
            const badgeX = rifX - badgeWidth;
            const badgeY = rifY - badgeHeight;
            const radius = 4;

            ctx.fillStyle = 'rgba(6, 10, 18, 0.72)';
            ctx.beginPath();
            if (ctx.roundRect) {
              ctx.roundRect(badgeX, badgeY, badgeWidth, badgeHeight, radius);
            } else {
              ctx.rect(badgeX, badgeY, badgeWidth, badgeHeight);
            }
            ctx.fill();

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
            ctx.lineWidth = 0.8;
            ctx.stroke();

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
            ctx.shadowBlur = 3;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
            ctx.fillText(rifText, badgeX + badgeWidth / 2, badgeY + badgeHeight / 2);
            ctx.restore();
          }

          const result = canvas.toDataURL('image/png');
          safeResolve(result);
        } catch (compErr) {
          clearTimeout(watchdogTimer);
          console.warn("[FlyerCompositor] Error al componer flyer:", compErr);
          safeResolve(flyerUrl);
        }
      };

      if (logoUrl) {
        const logoImg = new Image();
        if (logoUrl.startsWith('http://') || logoUrl.startsWith('https://')) {
          logoImg.crossOrigin = 'anonymous';
        }
        logoImg.onload = () => proceedWithRender(logoImg);
        logoImg.onerror = () => {
          clearTimeout(watchdogTimer);
          console.warn("[FlyerCompositor] No se pudo cargar la imagen del logotipo");
          safeResolve(flyerUrl);
        };
        logoImg.src = logoUrl;
      } else {
        proceedWithRender();
      }
    };

    flyerImg.onerror = () => {
      clearTimeout(watchdogTimer);
      console.warn("[FlyerCompositor] No se pudo cargar la imagen del flyer");
      safeResolve(flyerUrl);
    };
    flyerImg.src = flyerUrl;
  });
}
