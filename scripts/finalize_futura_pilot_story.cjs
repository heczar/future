const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function finalizeStory() {
  const rawPath = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/futura_pilot_story_promo.jpg';
  const outFinal = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/futura_plan_pilot_story_oficial.jpg';

  const meta = await sharp(rawPath).metadata();
  const width = meta.width;
  const height = meta.height;

  const overlaySvg = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Gold Gradient -->
      <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#FFE082" />
        <stop offset="50%" stop-color="#FFB300" />
        <stop offset="100%" stop-color="#FFA000" />
      </linearGradient>

      <!-- Badge Gold -->
      <linearGradient id="badgeGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFB300" />
        <stop offset="50%" stop-color="#FFD54F" />
        <stop offset="100%" stop-color="#FF8F00" />
      </linearGradient>

      <!-- Drop Shadows -->
      <filter id="shadowHeavy" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000000" flood-opacity="0.95" />
      </filter>

      <filter id="glowGold" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="6" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <!-- 1. HERO OFFER PILL: "25 DISEÑOS PROFESIONALES" (Cleanly positioned at y=645) -->
    <g transform="translate(68, 645)">
      <rect x="0" y="0" width="600" height="48" rx="24" fill="#060913" fill-opacity="0.96" stroke="#FFB300" stroke-width="2" filter="url(#shadowHeavy)" />
      
      <circle cx="28" cy="24" r="11" fill="url(#goldGrad)" />
      <text x="28" y="28" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="12" fill="#000">★</text>

      <text x="300" y="31" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="18" fill="#FFFFFF" letter-spacing="1.5" filter="url(#shadowHeavy)">
        25 DISEÑOS PROFESIONALES
      </text>

      <circle cx="572" cy="24" r="11" fill="url(#goldGrad)" />
      <text x="572" y="28" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="12" fill="#000">★</text>
    </g>

    <!-- 2. EXACT 10$ PRICE CALLOUT (Placed at x=470, y=660 to completely cover the old 1$ badge) -->
    <g transform="translate(470, 660)" filter="url(#shadowHeavy)">
      <circle cx="95" cy="95" r="92" fill="url(#badgeGold)" stroke="#FFF8E1" stroke-width="3" filter="url(#glowGold)" />
      <circle cx="95" cy="95" r="80" fill="#070a14" />
      
      <!-- Big Bold 10$ Text -->
      <text x="95" y="95" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="60" fill="url(#goldGrad)" letter-spacing="1">
        10$
      </text>
      
      <!-- Sub-label -->
      <text x="95" y="126" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="16" fill="#FFFFFF" letter-spacing="2">
        / MES
      </text>
    </g>

    <!-- 3. CLEAN BOTTOM CTA BANNER -->
    <g transform="translate(40, 1230)">
      <rect x="0" y="0" width="656" height="52" rx="12" fill="#04060c" stroke="#FFB300" stroke-width="1.5" filter="url(#shadowHeavy)" />
      
      <text x="328" y="33" text-anchor="middle" font-family="'Arial Black', 'Segoe UI', sans-serif" font-weight="900" font-size="16" fill="#00E5FF" letter-spacing="1.5">
        DISEÑA CON INTELIGENCIA ARTIFICIAL · FUTURA.COM.VE
      </text>
    </g>
  </svg>
  `;

  await sharp(rawPath)
    .composite([
      { input: Buffer.from(overlaySvg), top: 0, left: 0 }
    ])
    .jpeg({ quality: 99 })
    .toFile(outFinal);

  console.log('SUCCESS: Saved Perfectly Covered Story to:', outFinal);
}

finalizeStory();
