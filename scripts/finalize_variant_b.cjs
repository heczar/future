const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function cleanVariantB() {
  const inputPath = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_propuesta_nativa_B.jpg';
  const outputPath = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_propuesta_final_limpia.jpg';

  // SVG to clean top sponsor icons (leaving solid black space for user logos)
  // and clean the tiny tilde mark above the N in SEMAÑA so it reads SEMANA perfectly
  const cleanSvg = `
  <svg width="864" height="1152" viewBox="0 0 864 1152" xmlns="http://www.w3.org/2000/svg">
    <!-- Top 100% pure black zone for user logos -->
    <rect x="0" y="0" width="864" height="75" fill="#08080c" />

    <!-- Seamless dark patch over the tilde above the N in SEMANA -->
    <rect x="620" y="75" width="80" height="25" fill="#08080c" />
  </svg>
  `;

  await sharp(inputPath)
    .composite([
      { input: Buffer.from(cleanSvg), top: 0, left: 0 }
    ])
    .jpeg({ quality: 99 })
    .toFile(outputPath);

  console.log('Saved Clean Final Variant B to:', outputPath);
}

cleanVariantB();
