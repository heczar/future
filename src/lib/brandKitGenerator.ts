/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BrandKitLockup {
  id: string;
  name: string;
  imageUrl: string;
  description: string;
}

/**
 * Loads an image from a Data URI or URL safely.
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image for brand kit'));
    img.src = src;
  });
}

interface BoundingBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

/**
 * Intelligent segmentation that accurately separates the graphical Isotype from the text Wordmark.
 * Uses priority row-gap detection so that vertical logos (Icon on Top, Text on Bottom)
 * never get mistaken for horizontal layouts even if the brand name is long.
 */
function segmentLogoEmblemAndText(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): {
  overallBox: BoundingBox;
  isotypeBox: BoundingBox;
  wordmarkBox: BoundingBox;
  hasText: boolean;
  isSourceHorizontal: boolean;
} {
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  const rowCounts = new Array(h).fill(0);
  const colCounts = new Array(w).fill(0);

  // Identify foreground pixels (non-background, non-white)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      if (a < 25) continue;
      const luma = r * 0.299 + g * 0.587 + b * 0.114;

      if (luma < 242 && (r < 246 || g < 246 || b < 246)) {
        rowCounts[y]++;
        colCounts[x]++;
      }
    }
  }

  // Find overall vertical bounds
  let overallTop = 0;
  while (overallTop < h && rowCounts[overallTop] < 4) overallTop++;

  let overallBottom = h - 1;
  while (overallBottom >= 0 && rowCounts[overallBottom] < 4) overallBottom--;

  // Find overall horizontal bounds
  let overallLeft = 0;
  while (overallLeft < w && colCounts[overallLeft] < 4) overallLeft++;

  let overallRight = w - 1;
  while (overallRight >= 0 && colCounts[overallRight] < 4) overallRight--;

  const contentW = Math.max(1, overallRight - overallLeft + 1);
  const contentH = Math.max(1, overallBottom - overallTop + 1);

  if (overallTop >= overallBottom || overallLeft >= overallRight) {
    const fallbackBox = {
      left: 0,
      top: 0,
      right: w - 1,
      bottom: h - 1,
      width: w,
      height: h
    };
    return {
      overallBox: fallbackBox,
      isotypeBox: { ...fallbackBox, bottom: Math.floor(h * 0.6), height: Math.floor(h * 0.6) },
      wordmarkBox: { ...fallbackBox, top: Math.floor(h * 0.6), height: Math.floor(h * 0.4) },
      hasText: true,
      isSourceHorizontal: false
    };
  }

  // ─────────────────────────────────────────────────────────────
  // 1. EVALUAR SI EXISTE UN ESPACIO HORIZONTAL (ROW GAP) ENTRE ARRIBA Y ABAJO
  // ─────────────────────────────────────────────────────────────
  const searchRowStart = overallTop + Math.floor(contentH * 0.25);
  const searchRowEnd = overallTop + Math.floor(contentH * 0.85);

  let bestSplitY = Math.floor(overallTop + contentH * 0.60);
  let minRowDensity = Infinity;
  let currentGapLen = 0;
  let currentGapStart = -1;
  let largestGapLen = 0;
  let largestGapMid = bestSplitY;

  for (let y = searchRowStart; y <= searchRowEnd; y++) {
    const density = rowCounts[y];
    if (density < minRowDensity) {
      minRowDensity = density;
      bestSplitY = y;
    }

    if (density <= 12) {
      if (currentGapStart === -1) currentGapStart = y;
      currentGapLen++;
      if (currentGapLen > largestGapLen) {
        largestGapLen = currentGapLen;
        largestGapMid = currentGapStart + Math.floor(currentGapLen / 2);
      }
    } else {
      currentGapStart = -1;
      currentGapLen = 0;
    }
  }

  // Si hay un espacio horizontal claro (gap de filas sin píxeles o densidad muy baja),
  // el logo es DEFINITIVAMENTE VERTICAL (Ícono arriba, Texto abajo).
  const hasRowGap = (largestGapLen >= 4) || (minRowDensity <= 8);

  if (hasRowGap) {
    const splitY = largestGapLen >= 4 ? largestGapMid : bestSplitY;

    // Calcular límites exactos del Isotipo Superior (y < splitY)
    let isoTop = overallTop;
    let isoBottom = splitY;
    while (isoBottom > isoTop && rowCounts[isoBottom] < 3) isoBottom--;

    let isoLeft = w - 1;
    let isoRight = 0;
    for (let y = isoTop; y <= isoBottom; y++) {
      for (let x = overallLeft; x <= overallRight; x++) {
        const idx = (y * w + x) * 4;
        if (data[idx + 3] >= 25 && (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114 < 242)) {
          if (x < isoLeft) isoLeft = x;
          if (x > isoRight) isoRight = x;
        }
      }
    }
    if (isoLeft > isoRight) { isoLeft = overallLeft; isoRight = overallRight; }

    // Calcular límites exactos del Wordmark Inferior (y > splitY)
    let textTop = splitY;
    while (textTop < overallBottom && rowCounts[textTop] < 3) textTop++;

    let textBottom = overallBottom;
    while (textBottom > textTop && rowCounts[textBottom] < 3) textBottom--;

    let textLeft = w - 1;
    let textRight = 0;
    for (let y = textTop; y <= textBottom; y++) {
      for (let x = overallLeft; x <= overallRight; x++) {
        const idx = (y * w + x) * 4;
        if (data[idx + 3] >= 25 && (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114 < 242)) {
          if (x < textLeft) textLeft = x;
          if (x > textRight) textRight = x;
        }
      }
    }
    if (textLeft > textRight) { textLeft = overallLeft; textRight = overallRight; }

    const hasText = (textBottom - textTop >= 10) && (textRight - textLeft >= 20);

    return {
      overallBox: {
        left: overallLeft,
        top: overallTop,
        right: overallRight,
        bottom: overallBottom,
        width: contentW,
        height: contentH
      },
      isotypeBox: {
        left: isoLeft,
        top: isoTop,
        right: isoRight,
        bottom: isoBottom,
        width: Math.max(1, isoRight - isoLeft + 1),
        height: Math.max(1, isoBottom - isoTop + 1)
      },
      wordmarkBox: {
        left: textLeft,
        top: textTop,
        right: textRight,
        bottom: textBottom,
        width: Math.max(1, textRight - textLeft + 1),
        height: Math.max(1, textBottom - textTop + 1)
      },
      hasText,
      isSourceHorizontal: false
    };
  }

  // ─────────────────────────────────────────────────────────────
  // 2. SI NO HAY ESPACIO ENTRE FILAS: Evaluar si los elementos están lado a lado (Horizontal)
  // ─────────────────────────────────────────────────────────────
  const searchColStart = overallLeft + Math.floor(contentW * 0.15);
  const searchColEnd = overallLeft + Math.floor(contentW * 0.65);

  let bestSplitX = overallLeft + Math.floor(contentW * 0.35);
  let minColDensity = Infinity;
  let currentColGapLen = 0;
  let currentColGapStart = -1;
  let largestColGapLen = 0;
  let largestColGapMid = bestSplitX;

  for (let x = searchColStart; x <= searchColEnd; x++) {
    const density = colCounts[x];
    if (density < minColDensity) {
      minColDensity = density;
      bestSplitX = x;
    }
    if (density <= 12) {
      if (currentColGapStart === -1) currentColGapStart = x;
      currentColGapLen++;
      if (currentColGapLen > largestColGapLen) {
        largestColGapLen = currentColGapLen;
        largestColGapMid = currentColGapStart + Math.floor(currentColGapLen / 2);
      }
    } else {
      currentColGapStart = -1;
      currentColGapLen = 0;
    }
  }

  const hasColGap = largestColGapLen >= 4 || minColDensity <= 8;

  if (hasColGap && contentW > contentH * 1.4) {
    const splitX = largestColGapLen >= 4 ? largestColGapMid : bestSplitX;

    // Isotipo a la izquierda (x < splitX)
    let isoLeft = overallLeft;
    let isoRight = splitX;
    while (isoRight > isoLeft && colCounts[isoRight] < 3) isoRight--;

    let isoTop = h - 1;
    let isoBottom = 0;
    for (let y = overallTop; y <= overallBottom; y++) {
      for (let x = isoLeft; x <= isoRight; x++) {
        const idx = (y * w + x) * 4;
        if (data[idx + 3] >= 25 && (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114 < 242)) {
          if (y < isoTop) isoTop = y;
          if (y > isoBottom) isoBottom = y;
        }
      }
    }
    if (isoTop > isoBottom) { isoTop = overallTop; isoBottom = overallBottom; }

    // Wordmark a la derecha (x > splitX)
    let textLeft = splitX;
    while (textLeft < overallRight && colCounts[textLeft] < 3) textLeft++;
    let textRight = overallRight;

    let textTop = h - 1;
    let textBottom = 0;
    for (let y = overallTop; y <= overallBottom; y++) {
      for (let x = textLeft; x <= textRight; x++) {
        const idx = (y * w + x) * 4;
        if (data[idx + 3] >= 25 && (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114 < 242)) {
          if (y < textTop) textTop = y;
          if (y > textBottom) textBottom = y;
        }
      }
    }
    if (textTop > textBottom) { textTop = overallTop; textBottom = overallBottom; }

    const hasText = (textRight - textLeft >= 20) && (textBottom - textTop >= 10);

    return {
      overallBox: {
        left: overallLeft,
        top: overallTop,
        right: overallRight,
        bottom: overallBottom,
        width: contentW,
        height: contentH
      },
      isotypeBox: {
        left: isoLeft,
        top: isoTop,
        right: isoRight,
        bottom: isoBottom,
        width: Math.max(1, isoRight - isoLeft + 1),
        height: Math.max(1, isoBottom - isoTop + 1)
      },
      wordmarkBox: {
        left: textLeft,
        top: textTop,
        right: textRight,
        bottom: textBottom,
        width: Math.max(1, textRight - textLeft + 1),
        height: Math.max(1, textBottom - textTop + 1)
      },
      hasText,
      isSourceHorizontal: true
    };
  }

  // Fallback seguro: Proporción 60/40 estándar
  const splitY = Math.floor(overallTop + contentH * 0.65);
  return {
    overallBox: {
      left: overallLeft,
      top: overallTop,
      right: overallRight,
      bottom: overallBottom,
      width: contentW,
      height: contentH
    },
    isotypeBox: {
      left: overallLeft,
      top: overallTop,
      right: overallRight,
      bottom: splitY,
      width: contentW,
      height: Math.max(1, splitY - overallTop)
    },
    wordmarkBox: {
      left: overallLeft,
      top: splitY,
      right: overallRight,
      bottom: overallBottom,
      width: contentW,
      height: Math.max(1, overallBottom - splitY)
    },
    hasText: true,
    isSourceHorizontal: false
  };
}

/**
 * Creates a clean transparent canvas of the cropped logo,
 * with background removed cleanly using alpha anti-aliasing.
 */
function createCroppedTransparentLogo(
  img: HTMLImageElement,
  bbox: BoundingBox,
  mode: 'original' | 'dark' | 'monochrome'
): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = bbox.width;
  cv.height = bbox.height;
  const ctx = cv.getContext('2d', { willReadFrequently: true })!;

  ctx.drawImage(
    img,
    bbox.left, bbox.top, bbox.width, bbox.height,
    0, 0, bbox.width, bbox.height
  );

  const imgData = ctx.getImageData(0, 0, bbox.width, bbox.height);
  const data = imgData.data;

  let transparentBorderPixels = 0;
  let borderSampleCount = 0;
  for (let x = 0; x < bbox.width; x += 4) {
    if (data[x * 4 + 3] < 50) transparentBorderPixels++;
    if (data[((bbox.height - 1) * bbox.width + x) * 4 + 3] < 50) transparentBorderPixels++;
    borderSampleCount += 2;
  }
  const isAlreadyTransparent = borderSampleCount > 0 && (transparentBorderPixels / borderSampleCount) > 0.35;

  // BFS flood-fill background removal (matching CreativeStudio algorithm)
  if (!isAlreadyTransparent) {
    const W = bbox.width;
    const H = bbox.height;
    const totalPixels = W * H;

    // Sample background color from corners + perimeter
    let bgSumR = 0, bgSumG = 0, bgSumB = 0, bgSamples = 0;
    const corners = [0, W - 1, (H - 1) * W, (H - 1) * W + W - 1];
    for (const pos of corners) {
      const ci = pos * 4;
      bgSumR += data[ci]; bgSumG += data[ci + 1]; bgSumB += data[ci + 2];
      bgSamples++;
    }
    for (let x = 0; x < W; x += 3) {
      const topI = x * 4;
      const botI = ((H - 1) * W + x) * 4;
      bgSumR += data[topI] + data[botI];
      bgSumG += data[topI + 1] + data[botI + 1];
      bgSumB += data[topI + 2] + data[botI + 2];
      bgSamples += 2;
    }
    const bgR = Math.round(bgSumR / bgSamples);
    const bgG = Math.round(bgSumG / bgSamples);
    const bgB = Math.round(bgSumB / bgSamples);

    const colorDist = (r: number, g: number, b: number) =>
      Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);

    const tolerance = 42;
    const featherTolerance = 65;
    const visited = new Uint8Array(totalPixels);
    const isBg = new Uint8Array(totalPixels);
    const queue: number[] = [];

    // Seed BFS from perimeter pixels
    for (let x = 0; x < W; x++) { queue.push(x); queue.push((H - 1) * W + x); }
    for (let y = 1; y < H - 1; y++) { queue.push(y * W); queue.push(y * W + W - 1); }

    for (const idx of queue) {
      visited[idx] = 1;
      const pi = idx * 4;
      if (colorDist(data[pi], data[pi + 1], data[pi + 2]) < tolerance) isBg[idx] = 1;
    }

    let head = 0;
    while (head < queue.length) {
      const pos = queue[head++];
      if (!isBg[pos]) continue;
      const px = pos % W, py = Math.floor(pos / W);
      const neighbors = [];
      if (px > 0) neighbors.push(pos - 1);
      if (px < W - 1) neighbors.push(pos + 1);
      if (py > 0) neighbors.push(pos - W);
      if (py < H - 1) neighbors.push(pos + W);
      for (const nIdx of neighbors) {
        if (visited[nIdx]) continue;
        visited[nIdx] = 1;
        const ni = nIdx * 4;
        if (colorDist(data[ni], data[ni + 1], data[ni + 2]) < tolerance) {
          isBg[nIdx] = 1;
          queue.push(nIdx);
        }
      }
    }

    for (let i = 0; i < totalPixels; i++) {
      const dIdx = i * 4;
      if (isBg[i]) {
        data[dIdx + 3] = 0;
      } else {
        const dist = colorDist(data[dIdx], data[dIdx + 1], data[dIdx + 2]);
        if (dist < featherTolerance && dist >= tolerance) {
          const px = i % W, py = Math.floor(i / W);
          let hasBgN = false;
          if (px > 0 && isBg[i - 1]) hasBgN = true;
          if (px < W - 1 && isBg[i + 1]) hasBgN = true;
          if (py > 0 && isBg[i - W]) hasBgN = true;
          if (py < H - 1 && isBg[i + W]) hasBgN = true;
          if (hasBgN) {
            const factor = (dist - tolerance) / (featherTolerance - tolerance);
            data[dIdx + 3] = Math.round(255 * Math.min(1, factor));
          }
        }
      }
    }
  }

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];

    if (a < 10) {
      data[i + 3] = 0;
      continue;
    }

    const luma = r * 0.299 + g * 0.587 + b * 0.114;

    if (mode === 'dark') {
      // For dark background: transform dark letters to clean white, while boosting vibrant colors
      if (luma < 90) {
        data[i] = 255;
        data[i + 1] = 255;
        data[i + 2] = 255;
      } else {
        const boost = 1.3;
        data[i] = Math.min(255, Math.round(r * boost));
        data[i + 1] = Math.min(255, Math.round(g * boost));
        data[i + 2] = Math.min(255, Math.round(b * boost));
      }
    } else if (mode === 'monochrome') {
      // Pure solid black silhouette for rubber stamps, embroidery, invoices
      data[i] = 17;
      data[i + 1] = 24;
      data[i + 2] = 39;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return cv;
}

/**
 * Generates the Official Brand Kit Lockups from the chosen logo with 100% FIDELITY.
 */
export async function generateBrandKitFromSelectedLogo(
  selectedLogoSrc: string,
  brandName: string
): Promise<BrandKitLockup[]> {
  const img = await loadImage(selectedLogoSrc);
  const W = 1024;
  const H = 1024;

  // Create high-res analysis canvas
  const srcCv = document.createElement('canvas');
  srcCv.width = img.width;
  srcCv.height = img.height;
  const srcCtx = srcCv.getContext('2d', { willReadFrequently: true })!;
  srcCtx.drawImage(img, 0, 0);

  // Muestrear color de fondo de la imagen seleccionada para mantenerlo 100% fiel
  const srcImgData = srcCtx.getImageData(0, 0, img.width, img.height);
  const sData = srcImgData.data;
  let bgSumR = 0, bgSumG = 0, bgSumB = 0, bgSamples = 0;
  const samplePositions = [0, (img.width - 1) * 4, ((img.height - 1) * img.width) * 4, ((img.height - 1) * img.width + (img.width - 1)) * 4];
  for (const pos of samplePositions) {
    bgSumR += sData[pos]; bgSumG += sData[pos + 1]; bgSumB += sData[pos + 2];
    bgSamples++;
  }
  const srcBgR = Math.round(bgSumR / bgSamples);
  const srcBgG = Math.round(bgSumG / bgSamples);
  const srcBgB = Math.round(bgSumB / bgSamples);
  const srcBgLuma = srcBgR * 0.299 + srcBgG * 0.587 + srcBgB * 0.114;
  const isSourceDark = srcBgLuma < 128;
  const baseBg = isSourceDark ? '#0A0E17' : '#FFFFFF';
  const contrastBg = isSourceDark ? '#FFFFFF' : '#0B0C10';

  // Perform intelligent segmentation of Isotype and Wordmark
  const { overallBox, isotypeBox, wordmarkBox, hasText, isSourceHorizontal } = segmentLogoEmblemAndText(
    srcCtx,
    img.width,
    img.height
  );

  // Aislar isotipo y wordmark en capas 100% transparentes
  const transparentIsoCv = createCroppedTransparentLogo(img, isotypeBox, 'original');
  const transparentTextCv = hasText ? createCroppedTransparentLogo(img, wordmarkBox, 'original') : null;

  // ─────────────────────────────────────────────
  // 1. VERTICAL OFICIAL (Símbolo Arriba + Nombre Abajo · Transparente)
  // ─────────────────────────────────────────────
  const cv1 = document.createElement('canvas');
  cv1.width = W;
  cv1.height = H;
  const ctx1 = cv1.getContext('2d')!;

  if (transparentTextCv) {
    const targetIsoH = 340;
    const isoScale = Math.min(targetIsoH / transparentIsoCv.height, 440 / transparentIsoCv.width);
    const drawIsoW = transparentIsoCv.width * isoScale;
    const drawIsoH = transparentIsoCv.height * isoScale;

    const targetTextW = Math.min(680, W * 0.75);
    const textScale = Math.min(targetTextW / transparentTextCv.width, 140 / transparentTextCv.height);
    const drawTextW = transparentTextCv.width * textScale;
    const drawTextH = transparentTextCv.height * textScale;

    const spacing = 48;
    const totalStackH = drawIsoH + spacing + drawTextH;
    const startY = (H - totalStackH) / 2;

    ctx1.drawImage(transparentIsoCv, (W - drawIsoW) / 2, startY, drawIsoW, drawIsoH);
    ctx1.drawImage(transparentTextCv, (W - drawTextW) / 2, startY + drawIsoH + spacing, drawTextW, drawTextH);
  } else {
    const maxVSize = 720;
    const scaleV = Math.min(maxVSize / overallBox.width, maxVSize / overallBox.height);
    const drawVW = overallBox.width * scaleV;
    const drawVH = overallBox.height * scaleV;
    ctx1.drawImage(transparentIsoCv, (W - drawVW) / 2, (H - drawVH) / 2, drawVW, drawVH);
  }
  const url1 = cv1.toDataURL('image/png');

  // ─────────────────────────────────────────────
  // 2. HORIZONTAL OFICIAL (Símbolo a la Izquierda + Nombre a la Derecha · Transparente)
  // Ideal para cabeceras de flyers publicitarios y barras de navegación
  // ─────────────────────────────────────────────
  const cv2 = document.createElement('canvas');
  cv2.width = W;
  cv2.height = H;
  const ctx2 = cv2.getContext('2d')!;

  if (transparentTextCv) {
    const targetIsoH = 260;
    const isoAspect = transparentIsoCv.width / transparentIsoCv.height;
    let finalIsoW = Math.min(280, targetIsoH * isoAspect);
    let finalIsoH = finalIsoW / isoAspect;

    const textAspect = transparentTextCv.width / transparentTextCv.height;
    let finalWordmarkH = Math.min(finalIsoH * 0.75, 160);
    let finalWordmarkW = finalWordmarkH * textAspect;

    const spacing = 44;
    const maxTotalW = 880;
    let totalW = finalIsoW + spacing + finalWordmarkW;

    if (totalW > maxTotalW) {
      const shrink = maxTotalW / totalW;
      finalIsoW *= shrink;
      finalIsoH *= shrink;
      finalWordmarkW *= shrink;
      finalWordmarkH *= shrink;
      totalW = maxTotalW;
    }

    const startX = (W - totalW) / 2;
    const centerY = H / 2;

    ctx2.drawImage(transparentIsoCv, startX, centerY - (finalIsoH / 2), finalIsoW, finalIsoH);
    ctx2.drawImage(transparentTextCv, startX + finalIsoW + spacing, centerY - (finalWordmarkH / 2), finalWordmarkW, finalWordmarkH);
  } else {
    const drawSize = 460;
    ctx2.drawImage(transparentIsoCv, (W - drawSize) / 2, (H - drawSize) / 2, drawSize, drawSize);
  }
  const url2 = cv2.toDataURL('image/png');

  // ─────────────────────────────────────────────
  // 3. ISOTIPO PURO (Solo el Símbolo a Gran Escala · Transparente)
  // Ideal para avatares de WhatsApp/Instagram, botones de empaque 3D y favicon
  // ─────────────────────────────────────────────
  const cv3 = document.createElement('canvas');
  cv3.width = W;
  cv3.height = H;
  const ctx3 = cv3.getContext('2d')!;

  const isoTargetSize = 650;
  const isoScale = Math.min(isoTargetSize / transparentIsoCv.width, isoTargetSize / transparentIsoCv.height, 1.5);
  const finalDrawIsoW = transparentIsoCv.width * isoScale;
  const finalDrawIsoH = transparentIsoCv.height * isoScale;

  ctx3.drawImage(
    transparentIsoCv,
    (W - finalDrawIsoW) / 2, (H - finalDrawIsoH) / 2, finalDrawIsoW, finalDrawIsoH
  );
  const url3 = cv3.toDataURL('image/png');

  // ─────────────────────────────────────────────
  // 4. WATERMARK TONAL / EMBLEMA DE FONDO (Transparente)
  // Símbolo translúcido de fondo + Nombre al frente
  // Ideal para fondos de flyers, papelería y facturación
  // ─────────────────────────────────────────────
  const cv4 = document.createElement('canvas');
  cv4.width = W;
  cv4.height = H;
  const ctx4 = cv4.getContext('2d')!;

  // Símbolo de fondo grande con opacidad suave
  ctx4.save();
  ctx4.globalAlpha = 0.25;
  const wmSize = 750;
  const wmScale = Math.min(wmSize / transparentIsoCv.width, wmSize / transparentIsoCv.height);
  const wmDrawW = transparentIsoCv.width * wmScale;
  const wmDrawH = transparentIsoCv.height * wmScale;
  ctx4.drawImage(transparentIsoCv, (W - wmDrawW) / 2, (H - wmDrawH) / 2, wmDrawW, wmDrawH);
  ctx4.restore();

  // Nombre nítido al frente
  if (transparentTextCv) {
    const tw = Math.min(700, transparentTextCv.width);
    const th = (tw / transparentTextCv.width) * transparentTextCv.height;
    ctx4.drawImage(transparentTextCv, (W - tw) / 2, (H - th) / 2, tw, th);
  }
  const url4 = cv4.toDataURL('image/png');

  return [
    {
      id: 'vertical_official',
      name: '1. Vertical Oficial (Centrado)',
      imageUrl: url1,
      description: 'Símbolo centrado sobre el nombre de la marca en PNG transparente.'
    },
    {
      id: 'horizontal_header',
      name: '2. Horizontal (Cabecera de Flyer & Web)',
      imageUrl: url2,
      description: 'Símbolo a la izquierda y nombre a la derecha. Optimizado para encabezados de flyers publicitarios.'
    },
    {
      id: 'isotype_only',
      name: '3. Isotipo Solo (Símbolo Puro)',
      imageUrl: url3,
      description: 'Solo el símbolo sin texto, a gran escala en PNG transparente para avatares, bordados y empaques.'
    },
    {
      id: 'watermark_emblem',
      name: '4. Emblema Tonal (Watermark & Papelería)',
      imageUrl: url4,
      description: 'Símbolo translúcido en segundo plano con nombre al frente para fondos publicitarios y membretes.'
    }
  ];
}
