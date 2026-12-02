/**
 * mockupTemplateEngine.ts
 * Master Pre-Calibrated Mockup Templates & 3D Perspective Compositor
 * Futura Creative Suite - High Definition Standardized Studio Architecture
 */

export type MockupFinish = 'original' | 'gold-foil' | 'embroidery' | 'white-print' | 'silver-foil';
export type MockupTier = 'free' | 'pilot' | 'pro' | 'agency';

export interface MockupPlacement {
  x: number; // 0 to 1 relative to base image width
  y: number; // 0 to 1 relative to base image height
  targetWidth: number; // in pixels for 1024x1024 canvas
  rotationDeg: number; // exact angular tilt
  perspectiveTilt: number; // vanishing convergence (-100 to 100)
  shearY: number; // vertical shear factor
  widthCompression: number; // 0 to 100%
  isCylinder?: boolean;
  blendMode: GlobalCompositeOperation;
  shadowColor?: string;
  shadowBlur?: number;
  shadowOffsetY?: number;
  opacity?: number;
}

export interface MockupTemplate {
  id: string;
  name: string;
  category: 'packaging' | 'apparel' | 'merch' | 'stationery';
  tier: MockupTier;
  icon: string;
  description: string;
  imageUrl: string;
  defaultFinish: MockupFinish;
  allowedFinishes: MockupFinish[];
  placement: MockupPlacement;
}

export function isTemplateAccessibleByPlan(templateTier: MockupTier, userPlan: string = 'free'): boolean {
  const planWeights: Record<string, number> = {
    free: 0,
    pilot: 1,
    pro: 2,
    agency: 3
  };
  const userWeight = planWeights[(userPlan || 'free').toLowerCase()] ?? 0;
  const templateWeight = planWeights[templateTier.toLowerCase()] ?? 0;
  return userWeight >= templateWeight;
}

export const CALIBRATED_MOCKUP_TEMPLATES: MockupTemplate[] = [
  {
    id: 'bag_luxury_boutique',
    name: 'Bolsa de Boutique Negra Mate',
    category: 'packaging',
    tier: 'pro',
    icon: '🛍️',
    description: 'Bolsa boutique de lujo negra mate 100% frontal sobre mármol con cinta de satén',
    imageUrl: '/mockup-templates/bag_luxury_boutique.jpg',
    defaultFinish: 'gold-foil',
    allowedFinishes: ['gold-foil', 'silver-foil', 'white-print', 'original'],
    placement: {
      x: 0.501,
      y: 0.672,
      targetWidth: 235,
      rotationDeg: 0,
      perspectiveTilt: 0,
      shearY: 0,
      widthCompression: 100,
      blendMode: 'source-over',
      shadowColor: 'rgba(0,0,0,0.6)',
      shadowBlur: 4,
      shadowOffsetY: 2
    }
  },
  {
    id: 'apparel_cap_front',
    name: 'Gorra Snapback Frontal Recta',
    category: 'apparel',
    tier: 'free',
    icon: '🧢',
    description: 'Gorra snapback técnica vista 100% frontal con costura vertical simétrica',
    imageUrl: '/mockup-templates/apparel_cap_front.jpg',
    defaultFinish: 'embroidery',
    allowedFinishes: ['embroidery', 'original', 'white-print', 'gold-foil'],
    placement: {
      x: 0.504,
      y: 0.486,
      targetWidth: 320,
      rotationDeg: 0,
      perspectiveTilt: 0,
      shearY: 0,
      widthCompression: 100,
      blendMode: 'source-over',
      shadowColor: 'rgba(0,0,0,0.6)',
      shadowBlur: 5,
      shadowOffsetY: 2
    }
  },
  {
    id: 'tag_cotton_hangtag',
    name: 'Etiqueta Textil Papel Algodón',
    category: 'apparel',
    tier: 'free',
    icon: '🏷️',
    description: 'Etiqueta de algodón artesanal con ojal de latón sobre lino beige',
    imageUrl: '/mockup-templates/tag_cotton_hangtag.jpg',
    defaultFinish: 'original',
    allowedFinishes: ['original', 'gold-foil'],
    placement: {
      x: 0.485,
      y: 0.540,
      targetWidth: 250,
      rotationDeg: -25.3,
      perspectiveTilt: 0,
      shearY: 0,
      widthCompression: 100,
      blendMode: 'multiply',
      shadowColor: 'rgba(0,0,0,0.15)',
      shadowBlur: 2,
      shadowOffsetY: 1
    }
  },
  {
    id: 'apparel_tshirt_front',
    name: 'Camiseta Heavyweight Frontal',
    category: 'apparel',
    tier: 'free',
    icon: '👕',
    description: 'Camiseta de algodón negro pesado vista 100% frontal con estampado en pecho superior',
    imageUrl: '/mockup-templates/apparel_tshirt_front.jpg',
    defaultFinish: 'original',
    allowedFinishes: ['original', 'white-print', 'gold-foil', 'embroidery'],
    placement: {
      x: 0.500,
      y: 0.345, // Pecho anatómico superior entre costuras de axilas
      targetWidth: 270,
      rotationDeg: 0,
      perspectiveTilt: 0,
      shearY: 0,
      widthCompression: 100,
      blendMode: 'source-over',
      shadowColor: 'rgba(0,0,0,0.5)',
      shadowBlur: 4,
      shadowOffsetY: 2
    }
  },
  {
    id: 'packaging_coffee_cup',
    name: 'Vaso Takeaway Barista',
    category: 'packaging',
    tier: 'pilot',
    icon: '☕',
    description: 'Vaso térmico negro mate con faja kraft natural sobre mostrador de madera',
    imageUrl: '/mockup-templates/packaging_coffee_cup.jpg',
    defaultFinish: 'original',
    allowedFinishes: ['original', 'white-print', 'gold-foil'],
    placement: {
      x: 0.500,
      y: 0.585,
      targetWidth: 155,
      rotationDeg: 0,
      perspectiveTilt: 0,
      shearY: 0,
      widthCompression: 92,
      isCylinder: true,
      blendMode: 'multiply',
      shadowColor: 'rgba(0,0,0,0.2)',
      shadowBlur: 3,
      shadowOffsetY: 1
    }
  },
  {
    id: 'merch_ceramic_mug',
    name: 'Taza Cerámica de Café',
    category: 'merch',
    tier: 'free',
    icon: '☕',
    description: 'Taza cilíndrica de cerámica blanca sobre mesa de roble natural',
    imageUrl: '/mockup-templates/merch_ceramic_mug.jpg',
    defaultFinish: 'original',
    allowedFinishes: ['original', 'gold-foil', 'white-print'],
    placement: {
      x: 0.485,
      y: 0.540,
      targetWidth: 265, // Calibrado a 265px para presencia de marca nítida
      rotationDeg: 0,
      perspectiveTilt: 0,
      shearY: 0,
      widthCompression: 90,
      isCylinder: true,
      blendMode: 'source-over',
      shadowColor: 'rgba(0,0,0,0.2)',
      shadowBlur: 3,
      shadowOffsetY: 1
    }
  },
  {
    id: 'apparel_tshirt_streetwear',
    name: 'Camiseta Streetwear Frontal',
    category: 'apparel',
    tier: 'free',
    icon: '👕',
    description: 'Camiseta flat-lay de algodón pesado negro a 90° ortogonal',
    imageUrl: '/mockup-templates/apparel_tshirt_front.jpg',
    defaultFinish: 'white-print',
    allowedFinishes: ['white-print', 'original', 'gold-foil', 'embroidery'],
    placement: {
      x: 0.500,
      y: 0.480,
      targetWidth: 240,
      rotationDeg: 0,
      perspectiveTilt: 0,
      shearY: 0,
      widthCompression: 100,
      blendMode: 'source-over',
      shadowColor: 'rgba(0,0,0,0.35)',
      shadowBlur: 3,
      shadowOffsetY: 1
    }
  }
];

/**
 * Prepara la versión procesada del logo según el acabado seleccionado
 */
export function applyLogoFinish(
  sourceCanvas: HTMLCanvasElement,
  finish: MockupFinish
): HTMLCanvasElement {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;

  const outCv = document.createElement('canvas');
  outCv.width = w;
  outCv.height = h;
  const ctx = outCv.getContext('2d');
  if (!ctx) return sourceCanvas;

  ctx.drawImage(sourceCanvas, 0, 0);

  if (finish === 'original') {
    return outCv;
  }

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const total = w * h;

  for (let i = 0; i < total; i++) {
    const idx = i * 4;
    const a = data[idx + 3];
    if (a < 15) continue;

    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const luma = r * 0.299 + g * 0.587 + b * 0.114;

    if (finish === 'gold-foil') {
      // Hot-stamping champagne gold (#D4AF37)
      if (luma < 140) {
        data[idx] = 212;
        data[idx + 1] = 175;
        data[idx + 2] = 55;
      }
    } else if (finish === 'silver-foil') {
      // Lustrous silver foil (#CBD5E1)
      if (luma < 140) {
        data[idx] = 203;
        data[idx + 1] = 213;
        data[idx + 2] = 225;
      }
    } else if (finish === 'white-print') {
      // Crisp white screenprint
      if (luma < 150) {
        data[idx] = 255;
        data[idx + 1] = 255;
        data[idx + 2] = 255;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Acabado de Bordado: añade un parche de contorno si es 'embroidery'
  if (finish === 'embroidery') {
    const patchCv = document.createElement('canvas');
    patchCv.width = w + 40;
    patchCv.height = h + 40;
    const pCtx = patchCv.getContext('2d');
    if (pCtx) {
      pCtx.save();
      pCtx.shadowColor = 'rgba(0,0,0,0.5)';
      pCtx.shadowBlur = 8;
      pCtx.shadowOffsetY = 4;

      pCtx.beginPath();
      pCtx.roundRect(10, 10, w + 20, h + 20, 24);
      pCtx.fillStyle = '#111317';
      pCtx.fill();
      pCtx.lineWidth = 3;
      pCtx.strokeStyle = '#D4AF37'; // Hilo dorado
      pCtx.stroke();
      pCtx.restore();

      pCtx.drawImage(outCv, 20, 20);
      return patchCv;
    }
  }

  return outCv;
}

/**
 * Renderiza el mockup pre-calibrado completo en un Canvas HTML5
 */
export async function renderPreCalibratedMockup(
  template: MockupTemplate,
  cleanLogoCanvas: HTMLCanvasElement,
  finish: MockupFinish = template.defaultFinish,
  targetCanvas?: HTMLCanvasElement
): Promise<HTMLCanvasElement> {
  const canvas = targetCanvas || document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1. Cargar imagen base del producto
  const baseImg = new Image();
  baseImg.crossOrigin = 'anonymous';

  await new Promise<void>((resolve, reject) => {
    baseImg.onload = () => resolve();
    baseImg.onerror = (e) => reject(e);
    baseImg.src = template.imageUrl;
  });

  // Dibujar producto base en el lienzo
  ctx.drawImage(baseImg, 0, 0, 1024, 1024);

  // 2. Procesar el acabado del logo
  const processedLogo = applyLogoFinish(cleanLogoCanvas, finish);

  // 3. Aplicar perspectiva pre-calibrada
  const p = template.placement;
  const centerX = Math.round(p.x * 1024);
  const centerY = Math.round(p.y * 1024);

  const logoAspect = processedLogo.height / processedLogo.width;
  const targetW = p.targetWidth;
  const targetH = Math.round(targetW * logoAspect);

  const numStrips = 48;
  const srcW = processedLogo.width;
  const srcH = processedLogo.height;
  const stripW = srcW / numStrips;

  const tilt = (p.perspectiveTilt || 0) / 100.0;
  const rotRad = ((p.rotationDeg || 0) * Math.PI) / 180.0;
  const shear = (p.shearY || 0) / 100.0;
  const compress = (p.widthCompression || 100) / 100.0;
  const cosR = Math.cos(rotRad);
  const sinR = Math.sin(rotRad);

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(rotRad);

  ctx.globalCompositeOperation = p.blendMode || 'source-over';
  ctx.globalAlpha = p.opacity !== undefined ? p.opacity : 1.0;

  if (p.shadowColor) {
    ctx.shadowColor = p.shadowColor;
    ctx.shadowBlur = p.shadowBlur || 4;
    ctx.shadowOffsetY = p.shadowOffsetY || 2;
  }

  for (let i = 0; i < numStrips; i++) {
    const sx = i * stripW;
    const sw = stripW;
    const u = (i + 0.5) / numStrips - 0.5;

    let dx = 0;
    let dy = 0;
    let dw = 0;
    let dh = 0;

    if (p.isCylinder) {
      const theta = u * (Math.PI / 2.3);
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      dx = sinT * (targetW * compress * 0.5);
      dw = (targetW / numStrips) * compress * cosT * 1.08;
      dh = targetH * (1.0 + tilt * u) * (0.94 + cosT * 0.06);
      dy = (u * shear * targetH) - (dh / 2);
    } else {
      const scaleAtU = Math.max(0.15, 1.0 + (tilt * u * 2.0));
      dx = u * targetW * compress;
      dw = (targetW / numStrips) * compress * scaleAtU * 1.05;
      dh = targetH * scaleAtU;
      dy = (u * shear * targetH) - (dh / 2);
    }

    ctx.drawImage(
      processedLogo,
      sx, 0, sw, srcH,
      dx - dw / 2, dy, dw, dh
    );
  }

  ctx.restore();
  return canvas;
}
