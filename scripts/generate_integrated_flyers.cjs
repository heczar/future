const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
require('dotenv').config({ path: 'C:/Users/pc/.gemini/antigravity/scratch/futura/.env' });

const ideogramKey = process.env.IDEOGRAM_API_KEY;

// 1. Clean retouch of v2 to remove the 2 tiny artifacts while preserving the 100% native 3D artwork
async function retouchV2() {
  const v2Path = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_mundial_espacio_flyer_v2.jpg';
  const outRetouched = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_integrado_opcion1.jpg';

  // SVG patch to cleanly cover the top gibberish line with pure solid black (leaving perfect logo space)
  // and cover the small 'DEEH' artifact to the left of ESPACIO with seamless cosmic black
  const patchSvg = `
  <svg width="864" height="1152" viewBox="0 0 864 1152" xmlns="http://www.w3.org/2000/svg">
    <!-- Top pure black header for user logos, removing 'SERRNAI...' -->
    <rect x="0" y="0" width="864" height="75" fill="#0b0b10" />
    
    <!-- Retouch the small side artifact next to ESPACIO -->
    <rect x="135" y="248" width="55" height="90" fill="#0b0b10" />
    <text x="210" y="320" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="28" fill="#FFFFFF">DEL</text>
  </svg>
  `;

  await sharp(v2Path)
    .composite([
      { input: Buffer.from(patchSvg), top: 0, left: 0 }
    ])
    .jpeg({ quality: 98 })
    .toFile(outRetouched);

  console.log('Retouched V2 saved to:', outRetouched);
}

// 2. Generate another native prompt in Ideogram with full text integrated
async function generateNativeConcept() {
  const outNative = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_integrado_opcion2.jpg';
  
  const prompt = `A stunning professional event poster for "SEMANA MUNDIAL DEL ESPACIO".
Top 15% is solid deep black empty space for official institution logos.
Upper center has the huge, bold headline: "SEMANA MUNDIAL DEL ESPACIO" in glowing white 3D block letters.
Center illustration features a sleek white futuristic spaceship soaring upward with powerful glowing orange thruster flame trail towards Saturn and a brilliant starry cosmic nebula.
Bottom section of the image is the curved blue atmosphere of Earth with crisp, bold, legible typography integrated on it:
"LUNES, MIÉRCOLES Y VIERNES"
"DESDE LAS 9:00 AM"
"U.E. JOSÉ GIL FORTOUL"
No other text, no subtitle, no small credit lines, clean graphic composition, 8k resolution.`;

  try {
    const res = await fetch('https://api.ideogram.ai/generate', {
      method: 'POST',
      headers: {
        'Api-Key': ideogramKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_request: {
          prompt: prompt,
          aspect_ratio: 'ASPECT_3_4',
          model: 'V_2',
          magic_prompt_option: 'OFF',
          style_type: 'DESIGN'
        }
      })
    });

    if (res.ok) {
      const data = await res.json();
      if (data.data && data.data[0] && data.data[0].url) {
        const imgRes = await fetch(data.data[0].url);
        const buffer = Buffer.from(await imgRes.arrayBuffer());
        
        // Ensure top 60px is clean black for logos
        const topCleanSvg = `
        <svg width="864" height="1152" viewBox="0 0 864 1152" xmlns="http://www.w3.org/2000/svg">
          <rect x="0" y="0" width="864" height="65" fill="#09090e" />
        </svg>
        `;
        
        await sharp(buffer)
          .composite([{ input: Buffer.from(topCleanSvg), top: 0, left: 0 }])
          .jpeg({ quality: 98 })
          .toFile(outNative);
          
        console.log('Saved Native Option 2 to:', outNative);
      }
    } else {
      console.warn('Ideogram error:', await res.text());
    }
  } catch (e) {
    console.error('Generation error:', e.message);
  }
}

async function main() {
  await retouchV2();
  await generateNativeConcept();
}

main();
