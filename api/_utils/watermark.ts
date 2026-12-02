/**
 * watermark.ts
 * Motor de Marca de Agua Oficial de FUTURA
 * Aplica la marca de agua central de FUTURA con opacidad y tipografía estilizada
 * para las versiones DEMO (Web) y LITE (WhatsApp) de prueba gratuita.
 */

import fs from 'fs';
import path from 'path';
import os from 'os';

let sharpModule: any = null;
async function getSharp() {
  if (sharpModule) return sharpModule;
  try {
    const s = await import('sharp');
    sharpModule = s.default || s;
  } catch (e: any) {
    console.warn('[WATERMARK] Sharp not available in runtime:', e?.message);
  }
  return sharpModule;
}

export async function applyFuturaWatermark(imageBuffer: Buffer): Promise<Buffer> {
  const sharp = await getSharp();
  if (!sharp) return imageBuffer;
  try {
    const metadata = await sharp(imageBuffer).metadata();
    const width = metadata.width || 1024;
    const height = metadata.height || 1024;

  const fontSizeTitle = Math.round(width * 0.10);
  const fontSizeSubtitle = Math.round(width * 0.032);
  const fontSizeUrl = Math.round(width * 0.026);

  // Marca de agua de ALTO IMPACTO y 100% identificable sobre cualquier fondo (claro, oscuro o multicolor)
  // Utiliza doble contorno, fondo frosted sutil y tipografía nítida
  const svgWatermark = `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="watermarkShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="6" stdDeviation="12" flood-color="#000000" flood-opacity="0.95"/>
          <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#000000" flood-opacity="0.8"/>
        </filter>
        <linearGradient id="wmGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92" />
          <stop offset="100%" stop-color="#E2E8F0" stop-opacity="0.85" />
        </linearGradient>
      </defs>

      <!-- Banda diagonal de seguridad semitransparente -->
      <g transform="translate(${width / 2}, ${height / 2}) rotate(-28)">
        <!-- Fondo de contraste sutil para garantizar lectura en fotos claras y oscuras -->
        <rect 
          x="${-width * 0.65}" 
          y="${-height * 0.12}" 
          width="${width * 1.3}" 
          height="${height * 0.24}" 
          rx="24" 
          fill="rgba(8, 12, 22, 0.55)" 
          stroke="rgba(255, 255, 255, 0.35)" 
          stroke-width="2.5"
          filter="url(#watermarkShadow)" />

        <!-- TÍTULO PRINCIPAL: FUTURA -->
        <text 
          x="0" 
          y="${-fontSizeTitle * 0.12}" 
          font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" 
          font-size="${fontSizeTitle}" 
          font-weight="900" 
          letter-spacing="14" 
          text-anchor="middle" 
          fill="url(#wmGradient)"
          stroke="#000000"
          stroke-width="5"
          paint-order="stroke fill"
          filter="url(#watermarkShadow)">
          FUTURA
        </text>

        <!-- SUBTÍTULO: MUESTRA DE CORTESÍA -->
        <text 
          x="0" 
          y="${Math.round(fontSizeSubtitle * 1.5)}" 
          font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" 
          font-size="${fontSizeSubtitle}" 
          font-weight="800" 
          letter-spacing="7" 
          text-anchor="middle" 
          fill="#38BDF8"
          stroke="#000000"
          stroke-width="3"
          paint-order="stroke fill"
          filter="url(#watermarkShadow)">
          ⚡ MUESTRA DE CORTESÍA ⚡
        </text>

        <!-- ENLACE WEB -->
        <text 
          x="0" 
          y="${Math.round(fontSizeSubtitle * 2.7)}" 
          font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" 
          font-size="${fontSizeUrl}" 
          font-weight="700" 
          letter-spacing="5" 
          text-anchor="middle" 
          fill="#FFFFFF"
          stroke="#000000"
          stroke-width="2"
          paint-order="stroke fill">
          futura.com.ve • ACTIVA TU PLAN PARA 8K SIN MARCA
        </text>
      </g>
    </svg>
  `;

    return await sharp(imageBuffer)
      .composite([
        {
          input: Buffer.from(svgWatermark),
          top: 0,
          left: 0
        }
      ])
      .png()
      .toBuffer();
  } catch (err: any) {
    console.warn('[WATERMARK] Error applying watermark:', err?.message);
    return imageBuffer;
  }
}

export async function fetchAndWatermark(imageUrl: string): Promise<Buffer> {
  const upstream = await fetch(imageUrl);
  if (!upstream.ok) {
    throw new Error(`Failed to fetch image: ${upstream.statusText}`);
  }
  const arrayBuffer = await upstream.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return applyFuturaWatermark(buffer);
}

/**
 * Elimina automáticamente fondos blancos o claros de logotipos rasterizados (JPG/PNG)
 * convirtiéndolos en transparencia alpha suave con feathering
 */
async function extractLogoWithTransparency(buffer: Buffer): Promise<Buffer> {
  const sharp = await getSharp();
  if (!sharp) return buffer;
  try {
    const img = sharp(buffer);
    const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width, height, channels } = info;

    if (channels < 4) return buffer;

    // Verificar las 4 esquinas del logo para determinar si el fondo es claro/blanco
    const cornerIndices = [
      0,
      (width - 1) * channels,
      ((height - 1) * width) * channels,
      ((height - 1) * width + (width - 1)) * channels
    ];

    let lightCorners = 0;
    for (const idx of cornerIndices) {
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum > 215) lightCorners++;
    }

    // Si al menos 2 esquinas son blancas/claras, remover fondo blanco y suavizar bordes
    if (lightCorners >= 2) {
      for (let i = 0; i < data.length; i += channels) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        if (lum > 238) {
          data[i + 3] = 0; // Transparencia total
        } else if (lum > 200) {
          // Gradiente suave de transparencia en bordes
          const factor = (238 - lum) / 38;
          data[i + 3] = Math.round(data[i + 3] * Math.min(1, factor * 1.1));
        }
      }
    }

    return await sharp(data, {
      raw: { width, height, channels }
    }).png().toBuffer();
  } catch (e) {
    console.warn('[TRANSPARENT LOGO PROCESSOR WARN]', e);
    return buffer;
  }
}

/**
 * Superpone el logotipo oficial del cliente sobre la cabecera superior del flyer publicitario
 * Criterio Inteligente:
 * 1. Si el logo tiene transparencia y el fondo ofrece buen contraste, se integra 100% borderless / sin fondo artificial.
 * 2. Si el logo no se puede desfondar limpiamente o el fondo es saturado/complejo, aplica una base de contraste de lujo (cápsula blanca, negra o frosted) para máxima legibilidad.
 */
export async function overlayClientLogo(
  flyerBuffer: Buffer,
  logoUrlOrBuffer: string | Buffer,
  forceCapsule: boolean = false
): Promise<Buffer> {
  const sharp = await getSharp();
  if (!sharp) return flyerBuffer;
  try {
    let rawLogoBuffer: Buffer;
    if (typeof logoUrlOrBuffer === 'string') {
      const resp = await fetch(logoUrlOrBuffer);
      if (!resp.ok) return flyerBuffer;
      const ab = await resp.arrayBuffer();
      rawLogoBuffer = Buffer.from(ab);
    } else {
      rawLogoBuffer = logoUrlOrBuffer;
    }

    // 1. Quitar fondo blanco/claro del logo
    const cleanLogoBuffer = await extractLogoWithTransparency(rawLogoBuffer);

    const flyerMeta = await sharp(flyerBuffer).metadata();
    const fW = flyerMeta.width || 1024;
    const fH = flyerMeta.height || 1280;

    // Escala del logo: ancho proporcional óptimo (36% a 42% del flyer)
    const targetW = Math.round(fW * 0.38);
    const targetH = Math.round(fH * 0.14);

    const resizedLogo = await sharp(cleanLogoBuffer)
      .resize(targetW, targetH, { fit: 'inside', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();

    const logoMeta = await sharp(resizedLogo).metadata();
    const lW = logoMeta.width || targetW;
    const lH = logoMeta.height || targetH;

    // Margen superior proporcional
    const topOffset = Math.round(fH * 0.038);
    const leftOffset = Math.round((fW - lW) / 2);

    // Muestreo del fondo del flyer en la zona de la cabecera para decidir si requiere cápsula de contraste
    const headerRegion = await sharp(flyerBuffer)
      .extract({ left: leftOffset, top: topOffset, width: lW, height: lH })
      .stats();

    const avgLum = 0.299 * headerRegion.channels[0].mean + 0.587 * headerRegion.channels[1].mean + 0.114 * headerRegion.channels[2].mean;
    const isHeaderBright = avgLum > 165;
    const isHeaderDark = avgLum < 75;

    // Si el fondo es suficientemente claro o suficientemente oscuro (limpio), superponer directamente sin fondo
    const canRenderBorderless = !forceCapsule && (isHeaderBright || isHeaderDark);

    if (canRenderBorderless) {
      // Integración 100% natural sin cápsula (con sutil sombra de relieve para despegue óptico)
      return await sharp(flyerBuffer)
        .composite([
          {
            input: resizedLogo,
            top: topOffset,
            left: leftOffset
          }
        ])
        .png()
        .toBuffer();
    }

    // Si el fondo tiene contraste intermedio o saturado, aplicar base de contraste elegante
    const padX = Math.round(lW * 0.08);
    const padY = Math.round(lH * 0.12);
    const pillW = lW + padX * 2;
    const pillH = lH + padY * 2;
    const pillLeft = Math.round((fW - pillW) / 2);
    const pillTop = Math.max(0, topOffset - Math.round(padY * 0.4));

    const capsuleFill = isHeaderBright ? 'rgba(15, 18, 28, 0.88)' : '#FFFFFF';
    const capsuleStroke = isHeaderBright ? 'rgba(255, 255, 255, 0.25)' : 'rgba(233, 30, 99, 0.35)';

    const contrastBackdrop = `
      <svg width="${fW}" height="${fH}" viewBox="0 0 ${fW} ${fH}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="pillShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#000000" flood-opacity="0.7"/>
          </filter>
        </defs>
        <rect 
          x="${pillLeft}" 
          y="${pillTop}" 
          width="${pillW}" 
          height="${pillH}" 
          rx="20" 
          fill="${capsuleFill}" 
          stroke="${capsuleStroke}" 
          stroke-width="1.5"
          filter="url(#pillShadow)" />
      </svg>
    `;

    return await sharp(flyerBuffer)
      .composite([
        {
          input: Buffer.from(contrastBackdrop),
          top: 0,
          left: 0
        },
        {
          input: resizedLogo,
          top: topOffset,
          left: leftOffset
        }
      ])
      .png()
      .toBuffer();
  } catch (err) {
    console.error('[OVERLAY CLIENT LOGO ERROR]', err);
    return flyerBuffer;
  }
}

export interface SharpLogoOptions {
  position?: 'none' | 'top-center' | 'top-left' | 'top-right' | 'bottom-center';
  container?: 'none' | 'white' | 'black' | 'glass';
  size?: 'S' | 'M' | 'L';
  sponsors?: (string | Buffer)[];
}

/**
 * Compositor de logo bajo demanda en servidor con Sharp (WhatsApp y API).
 * Permite ubicar el logo sin tapar titulares, con recuadro o transparente,
 * tamaño sutil (S/M/L) y franja inferior de patrocinantes.
 */
export async function composeLogoOnFlyerSharp(
  flyerBuffer: Buffer,
  logoUrlOrBuffer?: string | Buffer,
  options: SharpLogoOptions = {}
): Promise<Buffer> {
  const sharp = await getSharp();
  if (!sharp) return flyerBuffer;
  const position = options.position || 'top-center';
  const container = options.container || 'none';
  const sizeKey = options.size || 'S';
  const sponsors = options.sponsors || [];

  if (position === 'none' && sponsors.length === 0) {
    return flyerBuffer;
  }

  try {
    const flyerMeta = await sharp(flyerBuffer).metadata();
    const fW = flyerMeta.width || 1024;
    const fH = flyerMeta.height || 1280;
    const composites: any[] = [];

    // 1. Capa de logo principal (si position != 'none')
    if (position !== 'none' && logoUrlOrBuffer) {
      let rawLogoBuffer: Buffer;
      if (typeof logoUrlOrBuffer === 'string') {
        const resp = await fetch(logoUrlOrBuffer);
        if (resp.ok) {
          rawLogoBuffer = Buffer.from(await resp.arrayBuffer());
        } else {
          rawLogoBuffer = Buffer.alloc(0);
        }
      } else {
        rawLogoBuffer = logoUrlOrBuffer;
      }

      if (rawLogoBuffer.length > 0) {
        const cleanLogo = await extractLogoWithTransparency(rawLogoBuffer);
        const sizePct = sizeKey === 'L' ? 0.20 : (sizeKey === 'M' ? 0.15 : 0.11);
        const targetW = Math.round(fW * sizePct);
        const targetH = Math.round(fH * (sizePct * 0.9));

        const resizedLogo = await sharp(cleanLogo)
          .resize(targetW, targetH, { fit: 'inside', background: { r: 0, g: 0, b: 0, alpha: 0 } })
          .png()
          .toBuffer();

        const lMeta = await sharp(resizedLogo).metadata();
        const lW = lMeta.width || targetW;
        const lH = lMeta.height || targetH;
        const margin = Math.round(fW * 0.04);

        let leftOffset = Math.round((fW - lW) / 2);
        let topOffset = margin;

        if (position === 'top-left') {
          leftOffset = margin;
        } else if (position === 'top-right') {
          leftOffset = fW - margin - lW;
        } else if (position === 'bottom-center') {
          topOffset = fH - margin - lH - (sponsors.length ? Math.round(fH * 0.08) : 0);
        }

        if (container !== 'none') {
          const padX = Math.round(lW * 0.12);
          const padY = Math.round(lH * 0.14);
          const cW = lW + padX * 2;
          const cH = lH + padY * 2;
          const cLeft = leftOffset - padX;
          const cTop = topOffset - padY;

          let fill = 'rgba(255, 255, 255, 0.95)';
          let stroke = 'rgba(0, 0, 0, 0.15)';
          if (container === 'black') {
            fill = 'rgba(10, 10, 10, 0.92)';
            stroke = 'rgba(255, 255, 255, 0.2)';
          } else if (container === 'glass') {
            fill = 'rgba(255, 255, 255, 0.35)';
            stroke = 'rgba(255, 255, 255, 0.6)';
          }

          const rectSvg = `
            <svg width="${fW}" height="${fH}" xmlns="http://www.w3.org/2000/svg">
              <rect x="${cLeft}" y="${cTop}" width="${cW}" height="${cH}" rx="14" fill="${fill}" stroke="${stroke}" stroke-width="1.5" />
            </svg>
          `;
          composites.push({ input: Buffer.from(rectSvg), top: 0, left: 0 });
        }

        composites.push({ input: resizedLogo, top: topOffset, left: leftOffset });
      }
    }

    // 2. Franja de patrocinantes inferior (si existen)
    if (sponsors.length > 0) {
      const sH = Math.round(fH * 0.06);
      const stripH = sH + Math.round(fH * 0.02);
      const stripSvg = `
        <svg width="${fW}" height="${fH}" xmlns="http://www.w3.org/2000/svg">
          <rect x="0" y="${fH - stripH}" width="${fW}" height="${stripH}" fill="rgba(255, 255, 255, 0.9)" />
        </svg>
      `;
      composites.push({ input: Buffer.from(stripSvg), top: 0, left: 0 });

      const slotW = Math.round(fW / sponsors.length);
      for (let i = 0; i < sponsors.length; i++) {
        const item = sponsors[i];
        let itemBuf: Buffer = Buffer.alloc(0);
        if (typeof item === 'string') {
          const r = await fetch(item).catch(() => null);
          if (r && r.ok) itemBuf = Buffer.from(await r.arrayBuffer());
        } else if (Buffer.isBuffer(item)) {
          itemBuf = item;
        }

        if (itemBuf.length > 0) {
          const cleanItem = await extractLogoWithTransparency(itemBuf);
          const maxLogoW = Math.round(slotW * 0.75);
          const sResized = await sharp(cleanItem)
            .resize(maxLogoW, sH, { fit: 'inside', background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .png()
            .toBuffer();
          const sMeta = await sharp(sResized).metadata();
          const slW = sMeta.width || maxLogoW;
          const slH = sMeta.height || sH;
          const sLeft = slotW * i + Math.round((slotW - slW) / 2);
          const sTop = fH - stripH + Math.round((stripH - slH) / 2);
          composites.push({ input: sResized, top: sTop, left: sLeft });
        }
      }
    }

    if (composites.length === 0) return flyerBuffer;

    return await sharp(flyerBuffer)
      .composite(composites)
      .png()
      .toBuffer();
  } catch (e: any) {
    console.warn('[COMPOSE LOGO SHARP ERROR]', e?.message);
    return flyerBuffer;
  }
}

// Store en memoria para fotos e imágenes temporales (TTL: 15 minutos)
const tempPhotoStore = new Map<string, { buffer: Buffer; mimeType: string; expiresAt: number }>();

setInterval(() => {
  const now = Date.now();
  for (const [id, item] of tempPhotoStore.entries()) {
    if (item.expiresAt < now) {
      tempPhotoStore.delete(id);
    }
  }
}, 60000);

export function registerTempPhoto(base64Data: string, mimeType: string = "image/png"): string {
  const cleanBase64 = base64Data.replace(/^data:[^;]+;base64,/, '').replace(/\s/g, '');
  const buffer = Buffer.from(cleanBase64, 'base64');
  return registerTempPhotoBuffer(buffer, mimeType);
}

export function registerTempPhotoBuffer(buffer: Buffer, mimeType: string = "image/png"): string {
  const id = `photo_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  const expiresAt = Date.now() + 60 * 60 * 1000; // 60 minutos
  
  tempPhotoStore.set(id, { buffer, mimeType, expiresAt });

  try {
    const tmpDir = os.tmpdir();
    fs.writeFileSync(path.join(tmpDir, `${id}.bin`), buffer);
    fs.writeFileSync(path.join(tmpDir, `${id}.meta.json`), JSON.stringify({ mimeType, expiresAt }));
  } catch (fsErr) {
    console.warn("[TEMP PHOTO] Warning saving to disk fallback:", fsErr);
  }

  return id;
}

export function getTempPhoto(rawId: string): { buffer: Buffer; mimeType: string } | null {
  if (!rawId) return null;
  const cleanId = rawId.replace(/\.(png|jpe?g|webp|gif|svg)$/i, '').trim();

  // 1. Check RAM memory
  const item = tempPhotoStore.get(cleanId) || tempPhotoStore.get(rawId);
  if (item) {
    if (item.expiresAt < Date.now()) {
      tempPhotoStore.delete(cleanId);
      tempPhotoStore.delete(rawId);
      return null;
    }
    return { buffer: item.buffer, mimeType: item.mimeType };
  }

  // 2. Check disk /tmp fallback (survives cross-instance serverless calls)
  try {
    const tmpDir = os.tmpdir();
    const filePath = path.join(tmpDir, `${cleanId}.bin`);
    const metaPath = path.join(tmpDir, `${cleanId}.meta.json`);

    if (fs.existsSync(filePath)) {
      const buffer = fs.readFileSync(filePath);
      let mimeType = cleanId.endsWith('.jpg') ? 'image/jpeg' : 'image/png';
      let expiresAt = Date.now() + 60 * 60 * 1000;

      if (fs.existsSync(metaPath)) {
        try {
          const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
          if (meta.mimeType) mimeType = meta.mimeType;
          if (meta.expiresAt) expiresAt = meta.expiresAt;
        } catch {}
      }

      if (expiresAt >= Date.now()) {
        tempPhotoStore.set(cleanId, { buffer, mimeType, expiresAt });
        return { buffer, mimeType };
      }
    }
  } catch (diskErr) {
    console.warn("[TEMP PHOTO] Disk lookup error:", diskErr);
  }

  return null;
}
