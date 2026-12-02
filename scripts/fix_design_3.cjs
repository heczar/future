const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const file3 = 'C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE/03_PROMO_EL_ALGORITMO_2026.png';

async function fixDesign3() {
  console.log('Perfeccionando pie de flyer 03 con los datos de Héctor Salazar...');
  const metadata = await sharp(file3).metadata();
  const W = metadata.width;
  const H = metadata.height;

  // Bottom bar rect from y = 1040 to 1200
  // Let's create an SVG overlay covering the lower text box
  const svgOverlay = `
  <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="barGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#040711" stop-opacity="0.95" />
        <stop offset="100%" stop-color="#02040A" stop-opacity="1.0" />
      </linearGradient>
      <linearGradient id="btnGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#06B6D4" />
        <stop offset="100%" stop-color="#3B82F6" />
      </linearGradient>
    </defs>

    <!-- Clean bottom container -->
    <rect x="0" y="1030" width="${W}" height="210" fill="url(#barGrad)" />
    <line x1="100" y1="1030" x2="${W - 100}" y2="1030" stroke="#06B6D4" stroke-width="2" stroke-opacity="0.6" />

    <!-- Speaker info -->
    <text x="${W / 2}" y="1075" text-anchor="middle" fill="#FFFFFF" font-family="'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="28" letter-spacing="1">
      PONENTE: HÉCTOR SALAZAR · CEO FUTUREMARKETING CONSULT
    </text>

    <!-- Venue & Date -->
    <text x="${W / 2}" y="1120" text-anchor="middle" fill="#06B6D4" font-family="'Segoe UI', Roboto, sans-serif" font-weight="800" font-size="24" letter-spacing="1.5">
      FECHA: MIÉRCOLES 26 NOV 2026 | UBICACIÓN: TS FOOD BARCELONA
    </text>

    <!-- Pill Button -->
    <g transform="translate(${(W - 480) / 2}, 1145)">
      <rect x="0" y="0" width="480" height="52" rx="26" fill="url(#btnGrad)" />
      <text x="240" y="34" text-anchor="middle" fill="#020817" font-family="'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="20" letter-spacing="2">
        RESERVA TU CUPO VIP (SOLO 8 MARCAS)
      </text>
    </g>
  </svg>
  `;

  const updatedBuffer = await sharp(file3)
    .composite([{ input: Buffer.from(svgOverlay), top: 0, left: 0 }])
    .png({ quality: 100 })
    .toBuffer();

  fs.writeFileSync(file3, updatedBuffer);
  fs.writeFileSync('C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE/03_PROMO_EL_ALGORITMO_2026.jpg', updatedBuffer);

  console.log('✓ Diseño 03 perfeccionado y actualizado al 100%!');
}

fixDesign3().catch(console.error);
