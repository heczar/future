/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Futura Creative Suite - Discrete Corner Watermark Engine
 *
 * Small, semi-transparent Gemini-style corner watermark ("✦ futuraia")
 * in the bottom-right corner. Non-invasive — leaves the artwork clean.
 */

import { UserProfile } from '../types';

export const DEMO_WATERMARK_TEXT = "✦ futuraia";

/**
 * Determines if the current user session is in Demo Mode.
 * Demo accounts:
 * - Not Master Administrator (heczaroficial@gmail.com or profile has 'Administrador Principal')
 * - Not an active paid premium tier (isPremium === false or activePlan === 'free')
 */
export function isDemoAccount(profile?: UserProfile | null, currentUserEmail?: string | null): boolean {
  const email = (currentUserEmail || profile?.email || '').toLowerCase().trim();
  const isMaster = email === 'heczaroficial@gmail.com' || Boolean(profile?.roles?.includes('Administrador Principal'));
  if (isMaster) return false;

  if (typeof localStorage !== 'undefined' && localStorage.getItem('futura_test_as_new_user') === 'true') {
    return true;
  }

  const isPaid = Boolean(profile?.isPremium) && profile?.activePlan !== 'free';
  return !isPaid;
}

/**
 * Draws an elegant courtesy pill badge directly onto a 2D Canvas context.
 * Placed in the bottom-right corner (or bottom-left if specified).
 *
 * Design: semi-transparent frosted dark pill with the FUTURA IA brand.
 * Non-invasive — small, croppable, does NOT obstruct the design.
 */
export function stampDemoWatermarkOnCanvas(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  corner: 'bottom-right' | 'bottom-left' = 'bottom-right'
): void {
  ctx.save();

  const W = canvasWidth;
  const H = canvasHeight;

  const fontSize = Math.max(13, Math.min(26, Math.round(W * 0.022)));
  const marginX = Math.max(14, Math.round(W * 0.022));
  const marginY = Math.max(14, Math.round(H * 0.022));

  ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", Roboto, sans-serif`;
  const label = 'futuraia';
  const textWidth = ctx.measureText(label).width;
  const iconRadius = fontSize * 0.44;
  const iconGap = Math.max(5, Math.round(fontSize * 0.3));
  const totalWidth = iconRadius * 2 + iconGap + textWidth;

  const startX =
    corner === 'bottom-left'
      ? marginX
      : Math.max(marginX, W - marginX - totalWidth);
  const textBaselineY = H - marginY;
  const cx = startX + iconRadius;
  const cy = textBaselineY - fontSize * 0.34;
  const rInner = iconRadius * 0.28;

  ctx.globalAlpha = 0.62;
  ctx.shadowColor = 'rgba(5, 7, 14, 0.45)';
  ctx.shadowBlur = Math.max(3, Math.round(fontSize * 0.25));
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 1;

  // 4-point Gemini-style sparkle
  ctx.beginPath();
  ctx.moveTo(cx, cy - iconRadius);
  ctx.quadraticCurveTo(cx + rInner * 0.4, cy - rInner * 0.4, cx + iconRadius, cy);
  ctx.quadraticCurveTo(cx + rInner * 0.4, cy + rInner * 0.4, cx, cy + iconRadius);
  ctx.quadraticCurveTo(cx - rInner * 0.4, cy + rInner * 0.4, cx - iconRadius, cy);
  ctx.quadraticCurveTo(cx - rInner * 0.4, cy - rInner * 0.4, cx, cy - iconRadius);
  ctx.closePath();

  ctx.strokeStyle = 'rgba(8, 12, 24, 0.36)';
  ctx.lineWidth = Math.max(1, fontSize * 0.07);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fill();

  // "futuraia" semi-transparent label
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.strokeText(label, startX + iconRadius * 2 + iconGap, textBaselineY);
  ctx.fillText(label, startX + iconRadius * 2 + iconGap, textBaselineY);

  ctx.restore();
}

function loadAndStampImage(
  srcUrl: string,
  originalUrl: string,
  corner: 'bottom-right' | 'bottom-left',
  allowProxyFallback: boolean
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const cv = document.createElement('canvas');
        cv.width = img.naturalWidth || img.width || 1024;
        cv.height = img.naturalHeight || img.height || 1024;
        const ctx = cv.getContext('2d');
        if (!ctx) {
          resolve(originalUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        stampDemoWatermarkOnCanvas(ctx, cv.width, cv.height, corner);

        const mime = originalUrl.startsWith('data:image/jpeg') ? 'image/jpeg' : 'image/png';
        const quality = mime === 'image/jpeg' ? 0.94 : undefined;
        resolve(cv.toDataURL(mime, quality));
      } catch (err) {
        if (allowProxyFallback && /^https?:\/\//i.test(originalUrl)) {
          loadAndStampImage(
            `/api/proxy-image?url=${encodeURIComponent(originalUrl)}`,
            originalUrl,
            corner,
            false
          ).then(resolve);
          return;
        }
        console.warn('Could not apply futuraia watermark to canvas:', err);
        resolve(originalUrl);
      }
    };
    img.onerror = () => {
      if (allowProxyFallback && /^https?:\/\//i.test(originalUrl)) {
        loadAndStampImage(
          `/api/proxy-image?url=${encodeURIComponent(originalUrl)}`,
          originalUrl,
          corner,
          false
        ).then(resolve);
        return;
      }
      resolve(originalUrl);
    };
    img.src = srcUrl;
  });
}

/**
 * Applies the discrete bottom-right "futuraia" watermark to an image URL/dataURI.
 * If isDemo is false (paid/premium user), returns the original URL unchanged.
 */
export async function applyDemoWatermarkToUrl(
  imageUrl: string,
  isDemo: boolean,
  corner: 'bottom-right' | 'bottom-left' = 'bottom-right'
): Promise<string> {
  if (!isDemo || !imageUrl) return imageUrl;
  return loadAndStampImage(imageUrl, imageUrl, corner, true);
}
