const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const width = 864;
const height = 1152;

async function createMasterFlyers() {
  // Option 1: Clean Glassmorphic Badge
  const svgOverlay1 = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="titleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="60%" stop-color="#E1F5FE" />
        <stop offset="100%" stop-color="#80D8FF" />
      </linearGradient>

      <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#FFD54F" />
        <stop offset="100%" stop-color="#FFA726" />
      </linearGradient>

      <linearGradient id="boxBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="rgba(4, 12, 28, 0.90)" />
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
    <rect x="0" y="0" width="${width}" height="140" fill="black" opacity="0.3" />

    <!-- HERO TITLE: Placed prominently in upper section -->
    <text x="432" y="175" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="44" fill="#00E5FF" opacity="0.6" filter="url(#glow)" letter-spacing="4">SEMANA MUNDIAL</text>
    <text x="432" y="232" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="52" fill="#00E5FF" opacity="0.7" filter="url(#glow)" letter-spacing="6">DEL ESPACIO</text>

    <text x="432" y="175" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="44" fill="url(#titleGrad)" filter="url(#strongShadow)" letter-spacing="4">SEMANA MUNDIAL</text>
    <text x="432" y="232" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="52" fill="url(#titleGrad)" filter="url(#strongShadow)" letter-spacing="6">DEL ESPACIO</text>

    <!-- Accent line -->
    <line x1="260" y1="252" x2="604" y2="252" stroke="#00E5FF" stroke-width="2" opacity="0.8" filter="url(#glow)" />

    <!-- EVENT INFO CONTAINER (BOTTOM SECTION) -->
    <g transform="translate(90, 935)">
      <rect x="0" y="0" width="684" height="155" rx="24" fill="url(#boxBg)" stroke="#00E5FF" stroke-width="1.5" stroke-opacity="0.7" filter="url(#strongShadow)" />
      
      <!-- Date -->
      <text x="342" y="44" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="800" font-size="22" fill="#FFFFFF" letter-spacing="1.5">
        LUNES, MIÉRCOLES Y VIERNES
      </text>

      <!-- Time -->
      <text x="342" y="86" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="24" fill="url(#goldGrad)" letter-spacing="2">
        DESDE LAS 9:00 AM
      </text>

      <!-- Location with vector pin -->
      <g transform="translate(235, 108)">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="#00E5FF" transform="scale(0.9) translate(0, -2)" />
        <text x="30" y="16" font-family="'Segoe UI', Arial, sans-serif" font-weight="700" font-size="20" fill="#E0F7FA" letter-spacing="1">
          U.E. JOSÉ GIL FORTOUL
        </text>
      </g>
    </g>
  </svg>
  `;

  const bgPath = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_propuesta_4.jpg';
  const out1 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/flyer_semana_espacio_oficial.jpg';

  await sharp(bgPath)
    .composite([
      { input: Buffer.from(svgOverlay1), top: 0, left: 0 }
    ])
    .jpeg({ quality: 99 })
    .toFile(out1);

  console.log('Saved Official Master to:', out1);
}

createMasterFlyers();
