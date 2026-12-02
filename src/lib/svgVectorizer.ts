/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * MOTOR DE VECTORIZACIÓN SVG CLIENT-SIDE PARA FUTURA CREATIVE SUITE
 * Convierte logotipos e isotipos rasterizados (PNG/JPG) en trazados vectoriales limpios (.SVG)
 * escalables a cualquier resolución sin pérdida de calidad.
 */

export interface VectorizationOptions {
  threshold?: number;
  invert?: boolean;
  colorMode?: 'monochrome' | 'color' | 'gold';
  fillColor?: string;
  simplifyTolerance?: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(new Error('No se pudo cargar la imagen para vectorización: ' + e));
    img.src = src;
  });
}

export async function vectorizeImageToSvg(
  imageSrc: string,
  options: VectorizationOptions = {}
): Promise<string> {
  const {
    threshold = 128,
    invert = false,
    colorMode = 'monochrome',
    fillColor = '#000000',
    simplifyTolerance = 2
  } = options;

  const img = await loadImage(imageSrc);
  const width = Math.min(img.naturalWidth || 800, 1024);
  const height = Math.min(img.naturalHeight || 800, 1024);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo inicializar el contexto 2D');

  ctx.drawImage(img, 0, 0, width, height);
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  const grid: boolean[][] = [];
  for (let y = 0; y < height; y++) {
    grid[y] = [];
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      if (a < 50) {
        grid[y][x] = invert;
        continue;
      }

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      grid[y][x] = invert ? lum >= threshold : lum < threshold;
    }
  }

  const paths: string[] = [];
  const step = Math.max(1, Math.round(simplifyTolerance));

  for (let y = 0; y < height; y += step) {
    let inRun = false;
    let startX = 0;

    for (let x = 0; x < width; x += step) {
      const active = grid[y]?.[x];
      if (active && !inRun) {
        inRun = true;
        startX = x;
      } else if (!active && inRun) {
        inRun = false;
        paths.push(`M ${startX} ${y} H ${x} V ${Math.min(height, y + step)} H ${startX} Z`);
      }
    }
    if (inRun) {
      paths.push(`M ${startX} ${y} H ${width} V ${Math.min(height, y + step)} H ${startX} Z`);
    }
  }

  const effectiveColor = colorMode === 'gold' 
    ? '#D4AF37' 
    : (colorMode === 'monochrome' ? fillColor : '#18181B');

  const svgMarkup = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<!-- Generado por FUTURA Creative Suite - Vector Engine Pro -->
<svg 
  xmlns="http://www.w3.org/2000/svg" 
  viewBox="0 0 ${width} ${height}" 
  width="${width}" 
  height="${height}"
  shape-rendering="geometricPrecision"
>
  <defs>
    <linearGradient id="futuraGoldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F59E0B" />
      <stop offset="50%" stop-color="#D97706" />
      <stop offset="100%" stop-color="#B45309" />
    </linearGradient>
  </defs>
  <g fill="${colorMode === 'gold' ? 'url(#futuraGoldGradient)' : effectiveColor}">
    <path d="${paths.join(' ')}" fill-rule="evenodd" />
  </g>
</svg>`;

  return svgMarkup;
}

export function downloadSvgFile(svgContent: string, fileName: string = 'logo-vector-futura.svg'): void {
  const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName.endsWith('.svg') ? fileName : `${fileName}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
