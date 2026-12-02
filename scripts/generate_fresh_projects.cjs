const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: 'C:/Users/pc/.gemini/antigravity/scratch/futura/.env' });

const ideogramKey = process.env.IDEOGRAM_API_KEY;
const outFresh1 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_nuevo_concepto_1.jpg';
const outFresh2 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_nuevo_concepto_2.jpg';

// Concept 1: Modern Architectural Sci-Fi Typography Poster
const prompt1 = `A professional modern 4:5 event poster for "SEMANA MUNDIAL DEL ESPACIO".
Layout and composition:
- The top 20% is deep dark cosmos negative space left clean and empty for logos.
- Center-top hero title in massive ultra-bold typography: "SEMANA MUNDIAL DEL ESPACIO".
- In the center is an epic aerospace rocket blasting off into starry space with glowing Earth below and Saturn with rings.
- Lower section has an organized, clear dark banner displaying:
"LUNES, MIÉRCOLES Y VIERNES"
"DESDE LAS 9:00 AM"
"U.E. JOSÉ GIL FORTOUL"
- Bottom margin is clean dark space.
Clean graphic design, high contrast, legible typography, no extraneous characters, cinematic lighting.`;

// Concept 2: Planetarium & Solar System Exploration Poster
const prompt2 = `A vibrant 4:5 vertical science week poster.
Deep cosmos background featuring glowing Earth horizon, Jupiter, and deep nebula clouds.
Top area has ample dark empty room for official partner logos.
Dominant headline in large glowing letters: "SEMANA MUNDIAL DEL ESPACIO".
Centered artwork shows an astronaut and a sleek spacecraft rocket ascending toward the stars.
Bottom footer information clearly rendered:
"LUNES, MIÉRCOLES Y VIERNES"
"DESDE LAS 9:00 AM"
"U.E. JOSÉ GIL FORTOUL"
Ultra-clean graphic composition, commercial poster finish.`;

async function generateFresh() {
  console.log('--- Generating Fresh Concept 1 ---');
  try {
    const res1 = await fetch('https://api.ideogram.ai/generate', {
      method: 'POST',
      headers: {
        'Api-Key': ideogramKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_request: {
          prompt: prompt1,
          aspect_ratio: 'ASPECT_3_4',
          model: 'V_2',
          magic_prompt_option: 'AUTO',
          style_type: 'DESIGN'
        }
      })
    });

    if (res1.ok) {
      const data1 = await res1.json();
      if (data1.data && data1.data[0] && data1.data[0].url) {
        const imgRes = await fetch(data1.data[0].url);
        const buffer = Buffer.from(await imgRes.arrayBuffer());
        fs.writeFileSync(outFresh1, buffer);
        console.log('SUCCESS: Concept 1 saved to', outFresh1);
      }
    } else {
      console.warn('Concept 1 error:', await res1.text());
    }
  } catch (e) {
    console.error('Concept 1 error:', e.message);
  }

  console.log('--- Generating Fresh Concept 2 ---');
  try {
    const res2 = await fetch('https://api.ideogram.ai/generate', {
      method: 'POST',
      headers: {
        'Api-Key': ideogramKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_request: {
          prompt: prompt2,
          aspect_ratio: 'ASPECT_3_4',
          model: 'V_2',
          magic_prompt_option: 'AUTO',
          style_type: 'DESIGN'
        }
      })
    });

    if (res2.ok) {
      const data2 = await res2.json();
      if (data2.data && data2.data[0] && data2.data[0].url) {
        const imgRes = await fetch(data2.data[0].url);
        const buffer = Buffer.from(await imgRes.arrayBuffer());
        fs.writeFileSync(outFresh2, buffer);
        console.log('SUCCESS: Concept 2 saved to', outFresh2);
      }
    } else {
      console.warn('Concept 2 error:', await res2.text());
    }
  } catch (e) {
    console.error('Concept 2 error:', e.message);
  }
}

generateFresh();
