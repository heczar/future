const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const width = 864;
const height = 1152;

// Variation A: Using clean cosmos template 4
async function createVariationA() {
  const svgOverlay = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Title Gradients -->
      <linearGradient id="titleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="40%" stop-color="#E0F7FA" />
        <stop offset="100%" stop-color="#80DEEA" />
      </linearGradient>
      
      <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#FFD54F" />
        <stop offset="100%" stop-color="#FFA726" />
      </linearGradient>

      <linearGradient id="badgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="rgba(10, 25, 50, 0.88)" />
        <stop offset="100%" stop-color="rgba(5, 12, 30, 0.95)" />
      </linearGradient>

      <linearGradient id="topFade" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.95" />
        <stop offset="70%" stop-color="#020813" stop-opacity="0.6" />
        <stop offset="100%" stop-color="#020813" stop-opacity="0" />
      </linearGradient>

      <!-- Glow Filters -->
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="8" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      <filter id="strongShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000000" flood-opacity="0.9" />
      </filter>

      <filter id="badgeShadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#000000" flood-opacity="0.8" />
      </filter>
    </defs>

    <!-- TOP VIGNETTE FOR CLEAN LOGO AREA -->
    <rect x="0" y="0" width="${width}" height="140" fill="url(#topFade)" />

    <!-- HERO TITLE: SEMANA MUNDIAL DEL ESPACIO -->
    <!-- Glow Backdrop -->
    <text x="432" y="195" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="44" fill="#00E5FF" opacity="0.5" filter="url(#glow)" letter-spacing="4">SEMANA MUNDIAL</text>
    <text x="432" y="250" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="52" fill="#00E5FF" opacity="0.6" filter="url(#glow)" letter-spacing="6">DEL ESPACIO</text>

    <!-- Main Crisp Text -->
    <text x="432" y="195" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="44" fill="url(#titleGrad)" filter="url(#strongShadow)" letter-spacing="4">SEMANA MUNDIAL</text>
    <text x="432" y="250" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="52" fill="url(#titleGrad)" filter="url(#strongShadow)" letter-spacing="6">DEL ESPACIO</text>

    <!-- Subtle Accent Line -->
    <line x1="260" y1="270" x2="604" y2="270" stroke="#00E5FF" stroke-width="2.5" opacity="0.8" filter="url(#glow)" />
    <circle cx="432" cy="270" r="4" fill="#FFFFFF" filter="url(#glow)" />

    <!-- EVENT INFO CONTAINER (BOTTOM SECTION) -->
    <g transform="translate(100, 930)">
      <!-- Glassmorphic Box -->
      <rect x="0" y="0" width="664" height="160" rx="24" fill="url(#badgeGrad)" stroke="#00E5FF" stroke-width="1.5" stroke-opacity="0.6" filter="url(#badgeShadow)" />
      
      <!-- Date & Schedule Line -->
      <g transform="translate(332, 48)">
        <text x="0" y="0" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="22" fill="#FFFFFF" letter-spacing="1.5">
          LUNES, MIÉRCOLES Y VIERNES
        </text>
      </g>

      <!-- Time Badge -->
      <g transform="translate(332, 90)">
        <text x="0" y="0" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="24" fill="url(#goldGrad)" letter-spacing="2">
          DESDE LAS 9:00 AM
        </text>
      </g>

      <!-- Location Badge -->
      <g transform="translate(332, 130)">
        <text x="0" y="0" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="19" fill="#80DEEA" letter-spacing="1">
          U.E. JOSÉ GIL FORTOUL
        </text>
      </g>
    </g>
  </svg>
  `;

  const bgPath = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_propuesta_4.jpg';
  const outA = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/flyer_semana_espacio_final_A.jpg';

  await sharp(bgPath)
    .composite([
      { input: Buffer.from(svgOverlay), top: 0, left: 0 }
    ])
    .jpeg({ quality: 98 })
    .toFile(outA);

  console.log('Saved Final A to:', outA);
}

// Variation B: Minimalist Modern Edition (with rocket & dark cosmos background 3)
async function createVariationB() {
  const svgOverlay = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="titleB" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="60%" stop-color="#FFFFFF" />
        <stop offset="100%" stop-color="#B2EBF2" />
      </linearGradient>

      <linearGradient id="boxBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="rgba(3, 10, 25, 0.92)" />
        <stop offset="100%" stop-color="rgba(2, 6, 18, 0.98)" />
      </linearGradient>

      <filter id="heavyShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="5" stdDeviation="8" flood-color="#000000" flood-opacity="1" />
      </filter>

      <filter id="glowCyan" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="10" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <!-- Top Area clean for logos (translucent dark gradient) -->
    <rect x="0" y="0" width="${width}" height="150" fill="black" opacity="0.6" />

    <!-- HERO TITLE -->
    <text x="432" y="190" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="46" fill="#00E5FF" opacity="0.7" filter="url(#glowCyan)" letter-spacing="5">SEMANA MUNDIAL</text>
    <text x="432" y="190" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="46" fill="url(#titleB)" filter="url(#heavyShadow)" letter-spacing="5">SEMANA MUNDIAL</text>

    <text x="432" y="248" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="56" fill="#00E5FF" opacity="0.7" filter="url(#glowCyan)" letter-spacing="7">DEL ESPACIO</text>
    <text x="432" y="248" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="56" fill="url(#titleB)" filter="url(#heavyShadow)" letter-spacing="7">DEL ESPACIO</text>

    <!-- Clean floating badge bottom -->
    <g transform="translate(80, 930)">
      <!-- Outer Card -->
      <rect x="0" y="0" width="704" height="165" rx="20" fill="url(#boxBg)" stroke="#00E5FF" stroke-width="2" filter="url(#heavyShadow)" />
      
      <!-- Date Heading -->
      <rect x="180" y="-18" width="344" height="36" rx="18" fill="#00E5FF" />
      <text x="352" y="7" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="14" fill="#020B18" letter-spacing="2">
        CRONOGRAMA OFICIAL
      </text>

      <text x="352" y="55" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="22" fill="#FFFFFF" letter-spacing="1">
        LUNES, MIÉRCOLES Y VIERNES
      </text>

      <text x="352" y="95" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="25" fill="#FFCA28" letter-spacing="2">
        DESDE LAS 9:00 AM
      </text>

      <text x="352" y="136" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="20" fill="#80DEEA" letter-spacing="1">
        📍 U.E. JOSÉ GIL FORTOUL
      </text>
    </g>
  </svg>
  `;

  const bgPath = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_propuesta_4.jpg';
  const outB = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/flyer_semana_espacio_final_B.jpg';

  await sharp(bgPath)
    .composite([
      { input: Buffer.from(svgOverlay), top: 0, left: 0 }
    ])
    .jpeg({ quality: 98 })
    .toFile(outB);

  console.log('Saved Final B to:', outB);
}

async function run() {
  await createVariationA();
  await createVariationB();
}

run();
