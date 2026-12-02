const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const width = 864;
const height = 1152;

async function createVariationC() {
  const svgOverlay = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="titleC" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="60%" stop-color="#E1F5FE" />
        <stop offset="100%" stop-color="#80D8FF" />
      </linearGradient>

      <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#FFD54F" />
        <stop offset="100%" stop-color="#FFA726" />
      </linearGradient>

      <linearGradient id="boxBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="rgba(5, 12, 30, 0.88)" />
        <stop offset="100%" stop-color="rgba(2, 6, 18, 0.96)" />
      </linearGradient>

      <filter id="strongShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000000" flood-opacity="0.95" />
      </filter>

      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="8" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <!-- Top Area clean for logos -->
    <rect x="0" y="0" width="${width}" height="140" fill="black" opacity="0.4" />

    <!-- HERO TITLE: Placed prominently in upper section -->
    <text x="432" y="175" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="44" fill="#00E5FF" opacity="0.5" filter="url(#glow)" letter-spacing="4">SEMANA MUNDIAL</text>
    <text x="432" y="230" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="52" fill="#00E5FF" opacity="0.6" filter="url(#glow)" letter-spacing="6">DEL ESPACIO</text>

    <text x="432" y="175" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="44" fill="url(#titleC)" filter="url(#strongShadow)" letter-spacing="4">SEMANA MUNDIAL</text>
    <text x="432" y="230" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="52" fill="url(#titleC)" filter="url(#strongShadow)" letter-spacing="6">DEL ESPACIO</text>

    <!-- Accent line -->
    <line x1="260" y1="250" x2="604" y2="250" stroke="#00E5FF" stroke-width="2" opacity="0.8" filter="url(#glow)" />

    <!-- EVENT INFO CONTAINER (BOTTOM SECTION) -->
    <g transform="translate(100, 930)">
      <rect x="0" y="0" width="664" height="155" rx="22" fill="url(#boxBg)" stroke="#00E5FF" stroke-width="1.5" stroke-opacity="0.6" filter="url(#strongShadow)" />
      
      <g transform="translate(332, 45)">
        <text x="0" y="0" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="21" fill="#FFFFFF" letter-spacing="1.5">
          LUNES, MIÉRCOLES Y VIERNES
        </text>
      </g>

      <g transform="translate(332, 85)">
        <text x="0" y="0" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="23" fill="url(#goldGrad)" letter-spacing="2">
          DESDE LAS 9:00 AM
        </text>
      </g>

      <g transform="translate(332, 125)">
        <text x="0" y="0" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="19" fill="#80DEEA" letter-spacing="1">
          📍 U.E. JOSÉ GIL FORTOUL
        </text>
      </g>
    </g>
  </svg>
  `;

  // Start with clean raw background
  const bgPath = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_propuesta_4.jpg';
  const outC = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/flyer_semana_espacio_final_C.jpg';

  await sharp(bgPath)
    .composite([
      { input: Buffer.from(svgOverlay), top: 0, left: 0 }
    ])
    .jpeg({ quality: 98 })
    .toFile(outC);

  console.log('Saved Final C to:', outC);
}

createVariationC();
