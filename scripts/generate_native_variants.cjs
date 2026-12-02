const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: 'C:/Users/pc/.gemini/antigravity/scratch/futura/.env' });

const ideogramKey = process.env.IDEOGRAM_API_KEY;
const outVariantA = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_propuesta_nativa_A.jpg';
const outVariantB = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_propuesta_nativa_B.jpg';

// Variant A: Dynamic 3D metallic space poster
const promptA = `A sleek, high-impact commercial vector and 3D event poster.
Top section is deep starry cosmos negative space left completely clear for institutional logos.
Hero Title in bold ultra-crisp white typography: "SEMANA MUNDIAL" "DEL ESPACIO".
Center artwork features an aerospace space exploration shuttle rocket launching into orbit with a vibrant plasma engine trail, planet Earth and Saturn with rings.
Bottom container features crisp, clear, bold typography:
"LUNES, MIERCOLES Y VIERNES"
"DESDE LAS 9:00 AM"
"U.E. JOSE GIL FORTOUL"
No extra text, no random words, clean modern aesthetic, 8k resolution.`;

// Variant B: Modern sci-fi badge event poster
const promptB = `A stunning modern graphic design poster for World Space Week.
Top 20% is dark deep cosmos negative space for official logos.
Upper-center features the massive, prominent 3D text: "SEMANA MUNDIAL DEL ESPACIO".
Centered artwork shows a futuristic spaceship rocket soaring towards the cosmos, surrounded by stars and nebulae in blue, cyan and purple.
Lower footer has a clean dark banner displaying:
"LUNES, MIERCOLES Y VIERNES - 9:00 AM"
"U.E. JOSE GIL FORTOUL"
Clean layout, flawless graphic design composition, 8k quality.`;

async function generateBoth() {
  console.log('--- Generating Variant A ---');
  try {
    const resA = await fetch('https://api.ideogram.ai/generate', {
      method: 'POST',
      headers: {
        'Api-Key': ideogramKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_request: {
          prompt: promptA,
          aspect_ratio: 'ASPECT_3_4',
          model: 'V_2',
          magic_prompt_option: 'AUTO',
          style_type: 'DESIGN'
        }
      })
    });

    if (resA.ok) {
      const dataA = await resA.json();
      if (dataA.data && dataA.data[0] && dataA.data[0].url) {
        const imgRes = await fetch(dataA.data[0].url);
        const buffer = Buffer.from(await imgRes.arrayBuffer());
        fs.writeFileSync(outVariantA, buffer);
        console.log('Saved Variant A to:', outVariantA);
      }
    } else {
      console.warn('Error A:', await resA.text());
    }
  } catch (e) {
    console.error('Error A:', e);
  }

  console.log('--- Generating Variant B ---');
  try {
    const resB = await fetch('https://api.ideogram.ai/generate', {
      method: 'POST',
      headers: {
        'Api-Key': ideogramKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_request: {
          prompt: promptB,
          aspect_ratio: 'ASPECT_3_4',
          model: 'V_2',
          magic_prompt_option: 'OFF',
          style_type: 'DESIGN'
        }
      })
    });

    if (resB.ok) {
      const dataB = await resB.json();
      if (dataB.data && dataB.data[0] && dataB.data[0].url) {
        const imgRes = await fetch(dataB.data[0].url);
        const buffer = Buffer.from(await imgRes.arrayBuffer());
        fs.writeFileSync(outVariantB, buffer);
        console.log('Saved Variant B to:', outVariantB);
      }
    } else {
      console.warn('Error B:', await resB.text());
    }
  } catch (e) {
    console.error('Error B:', e);
  }
}

generateBoth();
