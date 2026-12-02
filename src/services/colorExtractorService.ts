/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * COLOR EXTRACTOR SERVICE & BRAND IDENTITY CHROMATIC FILTER
 * Analiza imágenes de logotipos mediante Canvas HTML5 y cuantización cromática
 * para extraer con precisión milimétrica los colores dominantes reales de la marca.
 * Asigna nombres de alta gama estilo Pantone y clasifica roles de diseño (60-30-10).
 */

export interface ExtractedBrandColor {
  hex: string;
  name: string;
  role?: string;
  rgb?: string;
  cmyk?: string;
}

// Diccionario de referencia cromática de alta fidelidad en Español (Estilo Pantone / Identidad Visual)
const COLOR_REFERENCE_DICTIONARY: Array<{ hex: string; name: string; r: number; g: number; b: number }> = [
  // Rojos y Granates
  { hex: '#881337', name: 'Granate Artesanal', r: 136, g: 19, b: 55 },
  { hex: '#9F1239', name: 'Rojo Borgoña', r: 159, g: 18, b: 57 },
  { hex: '#BE123C', name: 'Carmesí Real', r: 190, g: 18, b: 60 },
  { hex: '#E11D48', name: 'Rojo Carmesí', r: 225, g: 29, b: 72 },
  { hex: '#DC2626', name: 'Rojo Escarlata', r: 220, g: 38, b: 38 },
  { hex: '#B91C1C', name: 'Rojo Fuego', r: 185, g: 28, b: 28 },
  { hex: '#991B1B', name: 'Rojo Carmín', r: 153, g: 27, b: 27 },

  // Naranjas, Corales y Cobrizos
  { hex: '#EA580C', name: 'Naranja Cítrico', r: 234, g: 88, b: 12 },
  { hex: '#C2410C', name: 'Terracota Cálida', r: 194, g: 65, b: 12 },
  { hex: '#F97316', name: 'Coral Vibrante', r: 249, g: 115, b: 22 },
  { hex: '#FB923C', name: 'Melocotón Intenso', r: 251, g: 146, b: 60 },
  { hex: '#D97706', name: 'Ámbar Especiado', r: 217, g: 119, b: 6 },
  { hex: '#B45309', name: 'Bronce Antiguo', r: 180, g: 83, b: 9 },

  // Dorados y Amarillos
  { hex: '#D4AF37', name: 'Oro Champagne', r: 212, g: 175, b: 55 },
  { hex: '#F59E0B', name: 'Vainilla Dorada', r: 245, g: 158, b: 11 },
  { hex: '#EAB308', name: 'Dorado Solar', r: 234, g: 179, b: 8 },
  { hex: '#CA8A04', name: 'Mostaza Real', r: 202, g: 138, b: 4 },
  { hex: '#FEF08A', name: 'Crema Brillante', r: 254, g: 240, b: 138 },
  { hex: '#FFFBEB', name: 'Crema Pastelera', r: 255, g: 251, b: 235 },

  // Verdes y Esmeraldas
  { hex: '#065F46', name: 'Verde Pino Profundo', r: 6, g: 95, b: 70 },
  { hex: '#047857', name: 'Verde Esmeralda', r: 4, g: 120, b: 87 },
  { hex: '#059669', name: 'Verde Jade', r: 5, g: 150, b: 105 },
  { hex: '#10B981', name: 'Menta Vital', r: 16, g: 185, b: 129 },
  { hex: '#34D399', name: 'Verde Menta Suave', r: 52, g: 211, b: 153 },
  { hex: '#0D9488', name: 'Verde Quirúrgico', r: 13, g: 148, b: 136 },
  { hex: '#0F766E', name: 'Verde Petróleo', r: 15, g: 118, b: 110 },
  { hex: '#65A30D', name: 'Verde Lima Botánico', r: 101, g: 163, b: 13 },
  { hex: '#4D7C0F', name: 'Verde Olivo', r: 77, g: 124, b: 15 },

  // Azules y Cianes
  { hex: '#0891B2', name: 'Cian Océano', r: 8, g: 145, b: 178 },
  { hex: '#06B6D4', name: 'Turquesa Neón', r: 6, g: 182, b: 212 },
  { hex: '#0284C7', name: 'Azul Eléctrico', r: 2, g: 132, b: 199 },
  { hex: '#38BDF8', name: 'Cian Glaciar', r: 56, g: 189, b: 248 },
  { hex: '#2563EB', name: 'Azul Cobalto', r: 37, g: 99, b: 235 },
  { hex: '#1D4ED8', name: 'Azul Zafiro', r: 29, g: 78, b: 216 },
  { hex: '#1E3A8A', name: 'Azul Marino Profundo', r: 30, g: 58, b: 138 },
  { hex: '#0F172A', name: 'Obsidiana Carbono', r: 15, g: 23, b: 42 },
  { hex: '#1E293B', name: 'Gris Grafito', r: 30, g: 41, b: 59 },

  // Púrpuras, Violetas y Magentas
  { hex: '#4F46E5', name: 'Índigo Real', r: 79, g: 70, b: 229 },
  { hex: '#6366F1', name: 'Lavanda Eléctrica', r: 99, g: 102, b: 241 },
  { hex: '#7C3AED', name: 'Violeta Magistral', r: 124, g: 58, b: 237 },
  { hex: '#9333EA', name: 'Púrpura Imperial', r: 147, g: 51, b: 234 },
  { hex: '#A855F7', name: 'Amatista Radiante', r: 168, g: 85, b: 247 },
  { hex: '#C026D3', name: 'Fucsia Neón', r: 192, g: 38, b: 211 },
  { hex: '#DB2777', name: 'Frambuesa Silvestre', r: 219, g: 39, b: 119 },
  { hex: '#EC4899', name: 'Rosa Magenta', r: 236, g: 72, b: 153 },

  // Cafés, Chocolates y Maderas
  { hex: '#451A03', name: 'Café Espresso', r: 69, g: 26, b: 3 },
  { hex: '#78350F', name: 'Chocolate Artesanal', r: 120, g: 53, b: 15 },
  { hex: '#92400E', name: 'Caramelo Tostado', r: 146, g: 64, b: 14 },
  { hex: '#A16207', name: 'Avellana Dorado', r: 161, g: 98, b: 7 },

  // Neutros, Metálicos y Blancos
  { hex: '#18181B', name: 'Negro Ébano', r: 24, g: 24, b: 27 },
  { hex: '#27272A', name: 'Carbón Mate', r: 39, g: 39, b: 42 },
  { hex: '#71717A', name: 'Platino Satinado', r: 113, g: 113, b: 122 },
  { hex: '#94A3B8', name: 'Gris Acero', r: 148, g: 163, b: 184 },
  { hex: '#CBD5E1', name: 'Plata Luminosa', r: 203, g: 213, b: 225 },
  { hex: '#F1F5F9', name: 'Blanco Nieve', r: 241, g: 245, b: 249 },
  { hex: '#F8FAFC', name: 'Blanco Plata', r: 248, g: 250, b: 252 },
  { hex: '#FAFAFA', name: 'Seda Marfil', r: 250, g: 250, b: 250 },
  { hex: '#FFFFFF', name: 'Blanco Puro', r: 255, g: 255, b: 255 }
];

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (c: number) => {
    const clamped = Math.max(0, Math.min(255, Math.round(c)));
    return clamped.toString(16).padStart(2, '0');
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let c = (hex || '#000000').replace('#', '').trim();
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const num = parseInt(c, 16);
  if (isNaN(num)) return { r: 0, g: 0, b: 0 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

export function colorDistance(
  c1: { r: number; g: number; b: number },
  c2: { r: number; g: number; b: number }
): number {
  // Distancia euclidiana ponderada por percepción humana (Redmean color difference)
  const rmean = (c1.r + c2.r) / 2;
  const dr = c1.r - c2.r;
  const dg = c1.g - c2.g;
  const db = c1.b - c2.b;
  return Math.sqrt(
    (((512 + rmean) * dr * dr) >> 8) +
    (4 * dg * dg) +
    (((767 - rmean) * db * db) >> 8)
  );
}

/**
 * Encuentra el nombre en español más cercano y descriptivo para cualquier color HEX
 */
export function getClosestColorName(hex: string): string {
  const rgb = hexToRgb(hex);
  let minDistance = Infinity;
  let closestName = 'Tono de Identidad';

  for (const ref of COLOR_REFERENCE_DICTIONARY) {
    const dist = colorDistance(rgb, ref);
    if (dist < minDistance) {
      minDistance = dist;
      closestName = ref.name;
    }
  }

  return closestName;
}

/**
 * Carga una imagen de forma segura evitando bloqueos por CORS
 */
function loadImageSafely(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => resolve(img);
    img.onerror = () => {
      // Si la carga directa falla por CORS y es una URL http/https remota, intentar con el proxy
      if (src.startsWith('http://') || src.startsWith('https://')) {
        const proxyUrl = `/api/proxy-image?url=${encodeURIComponent(src)}`;
        const fallbackImg = new Image();
        fallbackImg.crossOrigin = 'anonymous';
        fallbackImg.onload = () => resolve(fallbackImg);
        fallbackImg.onerror = (e) => reject(new Error(`No se pudo cargar la imagen para extracción: ${e}`));
        fallbackImg.src = proxyUrl;
      } else {
        reject(new Error("No se pudo cargar la imagen para extracción cromática"));
      }
    };

    img.src = src;
  });
}

/**
 * FILTRO CROMÁTICO INTELIGENTE:
 * Extrae los colores dominantes reales del logotipo analizando sus píxeles en Canvas.
 * Filtra el fondo (blanco/oscuro/transparente) y prioriza los tonos gráficos del isotipo.
 */
export async function extractDominantColorsFromImage(
  imageUrl: string,
  options?: {
    maxColors?: number;
    fallbackNiche?: string;
    brandName?: string;
  }
): Promise<ExtractedBrandColor[]> {
  const maxColors = options?.maxColors || 4;

  if (typeof window === 'undefined' || !imageUrl) {
    return [];
  }

  try {
    const img = await loadImageSafely(imageUrl);

    // Crear canvas para muestreo de píxeles
    const canvas = document.createElement('canvas');
    const width = Math.min(120, img.naturalWidth || img.width || 120);
    const height = Math.min(120, img.naturalHeight || img.height || 120);
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return [];

    ctx.drawImage(img, 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    // 1. Identificar el color predominante del fondo muestreando el perímetro exterior
    const perimeterColors: Array<{ r: number; g: number; b: number }> = [];
    const step = 2;

    for (let x = 0; x < width; x += step) {
      // Borde superior
      const topIdx = (x) * 4;
      if (data[topIdx + 3] > 100) perimeterColors.push({ r: data[topIdx], g: data[topIdx + 1], b: data[topIdx + 2] });
      // Borde inferior
      const btmIdx = ((height - 1) * width + x) * 4;
      if (data[btmIdx + 3] > 100) perimeterColors.push({ r: data[btmIdx], g: data[btmIdx + 1], b: data[btmIdx + 2] });
    }
    for (let y = 0; y < height; y += step) {
      // Borde izquierdo
      const leftIdx = (y * width) * 4;
      if (data[leftIdx + 3] > 100) perimeterColors.push({ r: data[leftIdx], g: data[leftIdx + 1], b: data[leftIdx + 2] });
      // Borde derecho
      const rightIdx = (y * width + (width - 1)) * 4;
      if (data[rightIdx + 3] > 100) perimeterColors.push({ r: data[rightIdx], g: data[rightIdx + 1], b: data[rightIdx + 2] });
    }

    // Color promedio de fondo
    let bgR = 255, bgG = 255, bgB = 255;
    if (perimeterColors.length > 0) {
      bgR = perimeterColors.reduce((acc, c) => acc + c.r, 0) / perimeterColors.length;
      bgG = perimeterColors.reduce((acc, c) => acc + c.g, 0) / perimeterColors.length;
      bgB = perimeterColors.reduce((acc, c) => acc + c.b, 0) / perimeterColors.length;
    }
    const bgColor = { r: bgR, g: bgG, b: bgB };

    // 2. Muestreo y cuantización de píxeles significativos (descartando fondo)
    interface ColorBucket {
      rSum: number;
      gSum: number;
      bSum: number;
      count: number;
      weight: number;
    }

    const buckets = new Map<string, ColorBucket>();
    const quantStep = 24; // Resolución de cuantización cromática

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 80) continue; // Píxel transparente

      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // Descartar si coincide con el fondo muestreado
      const distToBg = colorDistance({ r, g, b }, bgColor);
      if (distToBg < 38) continue;

      // Descartar blanco puro / destellos extremos de fondo
      if (r > 246 && g > 246 && b > 246) continue;

      // Descartar negro profundo sólo si el fondo también era muy oscuro
      if (bgR < 30 && bgG < 30 && bgB < 30 && r < 20 && g < 20 && b < 20) continue;

      // Calcular saturación (priorizar tonos vivos de la identidad)
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const delta = maxC - minC;
      const saturation = maxC > 0 ? delta / maxC : 0;

      // Ponderación: Los colores cromáticos (no grises) tienen mayor peso en la identidad de marca
      const weight = 1 + (saturation * 2.5);

      // Agrupar en cubos discretos
      const qr = Math.floor(r / quantStep) * quantStep;
      const qg = Math.floor(g / quantStep) * quantStep;
      const qb = Math.floor(b / quantStep) * quantStep;
      const key = `${qr},${qg},${qb}`;

      let bucket = buckets.get(key);
      if (!bucket) {
        bucket = { rSum: 0, gSum: 0, bSum: 0, count: 0, weight: 0 };
        buckets.set(key, bucket);
      }
      bucket.rSum += r;
      bucket.gSum += g;
      bucket.bSum += b;
      bucket.count += 1;
      bucket.weight += weight;
    }

    // Convertir cubos a lista ordenada
    let candidates: Array<{ hex: string; r: number; g: number; b: number; weight: number }> = [];
    buckets.forEach(bucket => {
      const rAvg = Math.round(bucket.rSum / bucket.count);
      const gAvg = Math.round(bucket.gSum / bucket.count);
      const bAvg = Math.round(bucket.bSum / bucket.count);
      candidates.push({
        hex: rgbToHex(rAvg, gAvg, bAvg),
        r: rAvg,
        g: gAvg,
        b: bAvg,
        weight: bucket.weight
      });
    });

    // Ordenar por importancia / peso cromático
    candidates.sort((a, b) => b.weight - a.weight);

    // 3. Filtrar colores muy cercanos entre sí (desduplicación por distancia perceptual)
    const selectedColors: Array<{ hex: string; r: number; g: number; b: number }> = [];
    const minDistanceBetweenColors = 45; // Distancia mínima para que sean tonos distinguibles

    for (const cand of candidates) {
      const isTooClose = selectedColors.some(sel => colorDistance(cand, sel) < minDistanceBetweenColors);
      if (!isTooClose) {
        selectedColors.push(cand);
        if (selectedColors.length >= maxColors) break;
      }
    }

    // 4. Si el logo es monocromático o tiene pocos tonos, derivar armónicos complementarios
    if (selectedColors.length === 1) {
      const base = selectedColors[0];
      // Tono más oscuro de contraste
      const darkContrast = {
        r: Math.round(base.r * 0.45),
        g: Math.round(base.g * 0.45),
        b: Math.round(base.b * 0.45),
        hex: rgbToHex(base.r * 0.45, base.g * 0.45, base.b * 0.45)
      };
      // Tono claro de soporte
      const lightSupport = {
        r: Math.min(255, Math.round(base.r * 0.15 + 215)),
        g: Math.min(255, Math.round(base.g * 0.15 + 215)),
        b: Math.min(255, Math.round(base.b * 0.15 + 215)),
        hex: rgbToHex(base.r * 0.15 + 215, base.g * 0.15 + 215, base.b * 0.15 + 215)
      };
      // Acento complementario cálido o frío
      const accentTone = {
        r: Math.min(255, Math.round(255 - base.r * 0.4)),
        g: Math.min(255, Math.round(base.g > 150 ? 50 : 200)),
        b: Math.min(255, Math.round(base.b > 150 ? 50 : 210)),
        hex: rgbToHex(255 - base.r * 0.4, base.g > 150 ? 50 : 200, base.b > 150 ? 50 : 210)
      };
      selectedColors.push(accentTone, darkContrast, lightSupport);
    } else if (selectedColors.length === 2) {
      const c1 = selectedColors[0];
      const c2 = selectedColors[1];
      // Acento secundario intermedio
      const accent = {
        r: Math.round((c1.r + c2.r) / 2),
        g: Math.round((c1.g + c2.g) / 2),
        b: Math.round((c1.b + c2.b) / 2),
        hex: rgbToHex((c1.r + c2.r) / 2, (c1.g + c2.g) / 2, (c1.b + c2.b) / 2)
      };
      // Soporte claro
      const lightSupport = {
        r: Math.min(255, Math.round(c1.r * 0.08 + 235)),
        g: Math.min(255, Math.round(c1.g * 0.08 + 235)),
        b: Math.min(255, Math.round(c1.b * 0.08 + 235)),
        hex: rgbToHex(c1.r * 0.08 + 235, c1.g * 0.08 + 235, c1.b * 0.08 + 235)
      };
      selectedColors.push(accent, lightSupport);
    } else if (selectedColors.length === 3) {
      const c1 = selectedColors[0];
      const lightSupport = {
        r: Math.min(255, Math.round(c1.r * 0.08 + 235)),
        g: Math.min(255, Math.round(c1.g * 0.08 + 235)),
        b: Math.min(255, Math.round(c1.b * 0.08 + 235)),
        hex: rgbToHex(c1.r * 0.08 + 235, c1.g * 0.08 + 235, c1.b * 0.08 + 235)
      };
      selectedColors.push(lightSupport);
    }

    // 5. Asignar nombres profesionales y roles de diseño 60-30-10
    const roles = [
      'Color Primario de Isotipo (60%)',
      'Color Secundario de Contraste (30%)',
      'Acento Gráfico & Badges (10%)',
      'Fondo Neutro & Soporte Técnico'
    ];

    const result: ExtractedBrandColor[] = selectedColors.slice(0, 4).map((c, idx) => {
      return {
        hex: c.hex,
        name: getClosestColorName(c.hex),
        role: roles[idx] || 'Aplicación Gráfica Oficial'
      };
    });

    return result;
  } catch (err) {
    console.warn("Filtro cromático: no se pudo analizar píxeles de imagen:", err);
    return [];
  }
}
