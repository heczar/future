/**
 * Compositor de logo "bajo demanda" (micro-estudio de logo).
 * El flyer se genera LIMPIO; el cliente decide si agrega logo, dónde, qué tamaño
 * y con qué tratamiento de fondo. Opera en canvas (sin tokens de IA).
 * También soporta logos secundarios (co-branding) y franja de patrocinantes.
 */
import { createCleanTransparentLogo } from './flyerLogoCompositor';

export type LogoSpot = 'none' | 'top-center' | 'top-left' | 'top-right' | 'bottom-center';
export type LogoBox = 'none' | 'white' | 'black' | 'glass';
export type LogoSize = 'S' | 'M' | 'L';

export interface LogoLayerOptions {
  /** 'none' = flyer limpio sin logo */
  position: LogoSpot;
  /** none = sin fondo (transparente), white/black = recuadro, glass = cristal */
  container: LogoBox;
  size: LogoSize;
  /** Quitar fondo del logo (flood-fill) antes de pegarlo */
  removeBg: boolean;
  /** Logos de patrocinantes / colaboradores (franja inferior) */
  sponsors?: string[];
  /** Segundo logo de marca (co-branding), junto al principal */
  coBrandLogo?: string;
}

const SIZE_PCT: Record<LogoSize, number> = { S: 0.09, M: 0.13, L: 0.18 };

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo cargar imagen'));
    img.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLogoCapsule(
  ctx: CanvasRenderingContext2D,
  logo: CanvasImageSource & { width: number; height: number },
  cx: number, y: number, maxW: number, maxH: number,
  container: LogoBox
) {
  const lw0 = (logo as any).naturalWidth || logo.width;
  const lh0 = (logo as any).naturalHeight || logo.height;
  const scale = Math.min(maxW / lw0, maxH / lh0);
  const lw = lw0 * scale;
  const lh = lh0 * scale;
  const pad = container === 'none' ? 0 : Math.max(8, Math.round(lh * 0.22));
  const bx = cx - lw / 2 - pad;
  const by = y;
  const bw = lw + pad * 2;
  const bh = lh + pad * 2;

  ctx.save();
  if (container !== 'none') {
    roundRect(ctx, bx, by, bw, bh, Math.min(bh / 2, 28));
    if (container === 'white') ctx.fillStyle = 'rgba(255,255,255,0.96)';
    else if (container === 'black') ctx.fillStyle = 'rgba(8,8,8,0.92)';
    else ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.shadowColor = 'rgba(0,0,0,0.25)';
    ctx.shadowBlur = 14;
    ctx.fill();
    ctx.shadowBlur = 0;
    if (container === 'glass') {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  ctx.drawImage(logo, cx - lw / 2, by + pad, lw, lh);
  ctx.restore();
  return { w: bw, h: bh };
}

async function prepLogo(src: string, removeBg: boolean): Promise<CanvasImageSource & { width: number; height: number }> {
  const img = await loadImg(src);
  if (!removeBg) return img;
  try {
    return createCleanTransparentLogo(img, 'original', true);
  } catch {
    return img;
  }
}

/** Devuelve un dataURL del flyer base + capas de logo. Si position='none' y sin patrocinantes, devuelve el base. */
export async function composeLogoLayers(baseUrl: string, mainLogoUrl: string | undefined, opts: LogoLayerOptions): Promise<string> {
  const sponsors = (opts.sponsors || []).filter(Boolean).slice(0, 5);
  if ((opts.position === 'none' || !mainLogoUrl) && sponsors.length === 0 && !opts.coBrandLogo) return baseUrl;

  const base = await loadImg(baseUrl);
  const W = base.naturalWidth || base.width;
  const H = base.naturalHeight || base.height;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return baseUrl;
  ctx.drawImage(base, 0, 0, W, H);

  const margin = Math.round(W * 0.04);
  const maxW = W * SIZE_PCT[opts.size];
  const maxH = maxW * 0.9;

  if (opts.position !== 'none' && mainLogoUrl) {
    const logos: string[] = [mainLogoUrl];
    if (opts.coBrandLogo) logos.push(opts.coBrandLogo);
    const prepared = await Promise.all(logos.map(l => prepLogo(l, opts.removeBg)));
    const gap = Math.round(W * 0.025);
    // Anchura total estimada para centrar/alinear el grupo
    const widths = prepared.map(p => {
      const w0 = (p as any).naturalWidth || p.width; const h0 = (p as any).naturalHeight || p.height;
      const sc = Math.min(maxW / w0, maxH / h0); return w0 * sc + (opts.container === 'none' ? 0 : Math.max(8, Math.round(h0 * sc * 0.22)) * 2);
    });
    const total = widths.reduce((a, b) => a + b, 0) + gap * (prepared.length - 1);
    let startX: number;
    if (opts.position === 'top-left') startX = margin;
    else if (opts.position === 'top-right') startX = W - margin - total;
    else startX = (W - total) / 2;
    const y = opts.position === 'bottom-center' ? H - margin - maxH - Math.round(W * 0.05) - (sponsors.length ? maxH * 0.8 : 0) : margin;
    let x = startX;
    prepared.forEach((p, i) => {
      drawLogoCapsule(ctx, p, x + widths[i] / 2, y, maxW, maxH, opts.container);
      x += widths[i] + gap;
    });
  }

  // Franja de patrocinantes / colaboradores (parte inferior, pequeños)
  if (sponsors.length) {
    const prepared = await Promise.all(sponsors.map(s => prepLogo(s, true)));
    const sH = H * 0.06;
    const stripH = sH + margin * 0.8;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.fillRect(0, H - stripH, W, stripH);
    ctx.restore();
    const slotW = (W - margin * 2) / prepared.length;
    prepared.forEach((p, i) => {
      const w0 = (p as any).naturalWidth || p.width; const h0 = (p as any).naturalHeight || p.height;
      const sc = Math.min((slotW * 0.8) / w0, sH / h0);
      const lw = w0 * sc; const lh = h0 * sc;
      ctx.drawImage(p, margin + slotW * i + (slotW - lw) / 2, H - stripH + (stripH - lh) / 2, lw, lh);
    });
  }

  return canvas.toDataURL('image/png');
}
