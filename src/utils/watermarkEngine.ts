/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Futura Creative Suite - Courtesy Badge Engine
 *
 * Replaces the old invasive diagonal watermark with a small, elegant
 * pill badge in the bottom-right corner. Non-invasive — the design
 * remains fully visible and the badge can be cropped by the user.
 *
 * Badge text: "✦ Diseño generado a través de FUTURA IA · Adquiere membresía"
 */

import { UserProfile } from '../types';

export const DEMO_WATERMARK_TEXT = "Diseño generado a través de FUTURA IA · No posee licencia comercial · Adquiere membresía para beneficios";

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

  // ── Pill sizing ──────────────────────────────────────────────────────────
  // Font scales with image width but stays modest (11–16px rendered size)
  const fontSize = Math.max(11, Math.min(16, Math.round(W * 0.013)));
  const font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", Roboto, sans-serif`;
  ctx.font = font;

  // Short line that fits cleanly; separator · keeps it readable at small sizes
  const line1 = "✦ FUTURA IA · MUESTRA DE CORTESÍA";
  const line2 = "No posee licencia comercial · Adquiere membresía para beneficios";

  const metrics1 = ctx.measureText(line1);
  const metrics2 = ctx.measureText(line2);
  const maxTextWidth = Math.max(metrics1.width, metrics2.width);

  const padX = Math.round(fontSize * 1.0);
  const padY = Math.round(fontSize * 0.6);
  const lineGap = Math.round(fontSize * 0.35);

  const pillWidth  = Math.round(maxTextWidth + padX * 2);
  const pillHeight = Math.round(fontSize * 2 + lineGap + padY * 2);
  const radius     = Math.round(pillHeight / 2.4);

  // Margin from edges — scales slightly with canvas size
  const margin = Math.max(12, Math.round(W * 0.018));

  const pillX = corner === 'bottom-left'
    ? margin
    : Math.max(margin, W - margin - pillWidth);
  const pillY = Math.max(margin, H - margin - pillHeight);

  // ── Shadow ───────────────────────────────────────────────────────────────
  ctx.shadowColor    = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur     = Math.round(fontSize * 1.2);
  ctx.shadowOffsetX  = 0;
  ctx.shadowOffsetY  = Math.round(fontSize * 0.3);

  // ── Pill background — frosted dark glass ─────────────────────────────────
  ctx.fillStyle   = 'rgba(8, 10, 20, 0.78)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth   = Math.max(1, Math.round(fontSize * 0.07));

  ctx.beginPath();
  if (typeof (ctx as any).roundRect === 'function') {
    (ctx as any).roundRect(pillX, pillY, pillWidth, pillHeight, radius);
  } else {
    // Fallback for older browsers
    const r = radius;
    ctx.moveTo(pillX + r, pillY);
    ctx.lineTo(pillX + pillWidth - r, pillY);
    ctx.quadraticCurveTo(pillX + pillWidth, pillY, pillX + pillWidth, pillY + r);
    ctx.lineTo(pillX + pillWidth, pillY + pillHeight - r);
    ctx.quadraticCurveTo(pillX + pillWidth, pillY + pillHeight, pillX + pillWidth - r, pillY + pillHeight);
    ctx.lineTo(pillX + r, pillY + pillHeight);
    ctx.quadraticCurveTo(pillX, pillY + pillHeight, pillX, pillY + pillHeight - r);
    ctx.lineTo(pillX, pillY + r);
    ctx.quadraticCurveTo(pillX, pillY, pillX + r, pillY);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();

  // ── Reset shadow for text ────────────────────────────────────────────────
  ctx.shadowColor   = 'transparent';
  ctx.shadowBlur    = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // ── Line 1: Brand name (brighter, slightly larger) ───────────────────────
  const line1FontSize = Math.round(fontSize * 1.05);
  ctx.font        = `700 ${line1FontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", Roboto, sans-serif`;
  ctx.fillStyle   = '#E2E8F0'; // near-white
  ctx.textAlign   = 'center';
  ctx.textBaseline = 'alphabetic';

  const centerX   = pillX + pillWidth / 2;
  const textTop   = pillY + padY + fontSize;

  ctx.fillText(line1, centerX, textTop);

  // ── Line 2: Subtitle (smaller, muted) ────────────────────────────────────
  const line2FontSize = Math.max(9, Math.round(fontSize * 0.78));
  ctx.font      = `500 ${line2FontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", Roboto, sans-serif`;
  ctx.fillStyle = 'rgba(148, 163, 184, 0.90)'; // slate-400 tinted

  ctx.fillText(line2, centerX, textTop + fontSize + lineGap);

  ctx.restore();
}

/**
 * Applies the courtesy badge to an image URL/dataURI.
 * Returns a new dataURI with the baked-in badge.
 * If isDemo is false (paid/premium user), returns the original URL unchanged.
 */
export async function applyDemoWatermarkToUrl(
  imageUrl: string,
  isDemo: boolean,
  corner: 'bottom-right' | 'bottom-left' = 'bottom-right'
): Promise<string> {
  if (!isDemo || !imageUrl) return imageUrl;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const cv = document.createElement('canvas');
        cv.width  = img.naturalWidth  || img.width  || 1024;
        cv.height = img.naturalHeight || img.height || 1024;
        const ctx = cv.getContext('2d');
        if (!ctx) {
          resolve(imageUrl);
          return;
        }

        // Draw original image first
        ctx.drawImage(img, 0, 0, cv.width, cv.height);

        // Stamp courtesy pill badge in bottom-right corner
        stampDemoWatermarkOnCanvas(ctx, cv.width, cv.height, corner);

        const mime    = imageUrl.startsWith('data:image/jpeg') ? 'image/jpeg' : 'image/png';
        const quality = mime === 'image/jpeg' ? 0.94 : undefined;
        resolve(cv.toDataURL(mime, quality));
      } catch (err) {
        console.warn('Could not apply courtesy badge to canvas:', err);
        resolve(imageUrl);
      }
    };
    img.onerror = () => {
      resolve(imageUrl);
    };
    img.src = imageUrl;
  });
}
