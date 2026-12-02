const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const width = 864;
const height = 1152;

async function refineConcept2() {
  const svgOverlay = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="topFade" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0a0a0f" stop-opacity="1" />
        <stop offset="75%" stop-color="#0a0a0f" stop-opacity="1" />
        <stop offset="100%" stop-color="#0a0a0f" stop-opacity="0" />
      </linearGradient>

      <linearGradient id="bottomFade" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#020b17" stop-opacity="1" />
        <stop offset="100%" stop-color="#01060d" stop-opacity="1" />
      </linearGradient>

      <linearGradient id="titleGlow" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="100%" stop-color="#FFF9C4" />
      </linearGradient>

      <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000000" flood-opacity="0.9" />
      </filter>
    </defs>

    <!-- CLEAN SOLID TOP AREA FOR LOGOS (100% covers any AI artifact icons) -->
    <rect x="0" y="0" width="${width}" height="110" fill="#08080f" />

    <!-- CLEAN BOTTOM BAR (100% solid & legible) -->
    <rect x="0" y="1080" width="${width}" height="72" fill="url(#bottomFade)" />
    <line x1="0" y1="1080" x2="${width}" y2="1080" stroke="#00E5FF" stroke-width="2" opacity="0.8" />

    <!-- EXACT TEXT IN CLEAN MODERN FONT -->
    <g transform="translate(432, 1125)">
      <text x="-240" y="0" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="800" font-size="16" fill="#FFFFFF" letter-spacing="0.5">
        LUNES, MIÉRCOLES Y VIERNES
      </text>

      <line x1="-80" y1="-16" x2="-80" y2="8" stroke="#00E5FF" stroke-width="1.5" opacity="0.6" />

      <text x="35" y="0" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="800" font-size="17" fill="#FFCA28" letter-spacing="1">
        DESDE LAS 9:00 AM
      </text>

      <line x1="150" y1="-16" x2="150" y2="8" stroke="#00E5FF" stroke-width="1.5" opacity="0.6" />

      <text x="280" y="0" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="700" font-size="16" fill="#80DEEA" letter-spacing="0.5">
        📍 U.E. JOSÉ GIL FORTOUL
      </text>
    </g>
  </svg>
  `;

  const bgPath = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_nuevo_concepto_2.jpg';
  const outRefined = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_concepto_astronauta_final.jpg';

  await sharp(bgPath)
    .composite([
      { input: Buffer.from(svgOverlay), top: 0, left: 0 }
    ])
    .jpeg({ quality: 98 })
    .toFile(outRefined);

  console.log('Saved Refined Concept 2 to:', outRefined);
}

refineConcept2();
