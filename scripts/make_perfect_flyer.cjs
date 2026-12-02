const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function makePerfectIntegratedFlyer() {
  const v2Raw = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_mundial_espacio_flyer_v2.jpg';
  const outPerfect = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_flyer_integrado_oficial.jpg';

  const overlaySvg = `
  <svg width="864" height="1152" viewBox="0 0 864 1152" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="blackSolidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#06070d" />
        <stop offset="70%" stop-color="#06070d" />
        <stop offset="100%" stop-color="#06070d" stop-opacity="0" />
      </linearGradient>

      <linearGradient id="neonCyan" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="55%" stop-color="#E0F7FA" />
        <stop offset="100%" stop-color="#80DEEA" />
      </linearGradient>

      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="8" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#000000" flood-opacity="0.95" />
      </filter>
    </defs>

    <!-- Solid clean black backdrop down to y=380 completely covering the old text block -->
    <rect x="0" y="0" width="864" height="385" fill="#06070d" />
    <rect x="0" y="380" width="864" height="40" fill="url(#blackSolidGrad)" />

    <!-- TOP LOGO AREA: y = 0 to 120 (Pristine clean for user logos) -->

    <!-- HERO TITLE: SEMANA MUNDIAL DEL ESPACIO -->
    <text x="432" y="210" text-anchor="middle" font-family="'Segoe UI', 'Montserrat', Arial, sans-serif" font-weight="900" font-size="46" fill="#00E5FF" opacity="0.5" filter="url(#glow)" letter-spacing="4">SEMANA MUNDIAL</text>
    <text x="432" y="290" text-anchor="middle" font-family="'Segoe UI', 'Montserrat', Arial, sans-serif" font-weight="900" font-size="62" fill="#00E5FF" opacity="0.6" filter="url(#glow)" letter-spacing="6">DEL ESPACIO</text>

    <text x="432" y="210" text-anchor="middle" font-family="'Segoe UI', 'Montserrat', Arial, sans-serif" font-weight="900" font-size="46" fill="url(#neonCyan)" filter="url(#shadow)" letter-spacing="4">SEMANA MUNDIAL</text>
    <text x="432" y="290" text-anchor="middle" font-family="'Segoe UI', 'Montserrat', Arial, sans-serif" font-weight="900" font-size="62" fill="url(#neonCyan)" filter="url(#shadow)" letter-spacing="6">DEL ESPACIO</text>

    <line x1="260" y1="318" x2="604" y2="318" stroke="#00E5FF" stroke-width="2.5" opacity="0.8" filter="url(#glow)" />
    <circle cx="432" cy="318" r="4" fill="#FFFFFF" filter="url(#glow)" />
  </svg>
  `;

  await sharp(v2Raw)
    .composite([
      { input: Buffer.from(overlaySvg), top: 0, left: 0 }
    ])
    .jpeg({ quality: 98 })
    .toFile(outPerfect);

  console.log('Saved Seamless Perfect Flyer to:', outPerfect);
}

makePerfectIntegratedFlyer();
