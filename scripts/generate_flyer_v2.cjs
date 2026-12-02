const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: 'C:/Users/pc/.gemini/antigravity/scratch/futura/.env' });

const ideogramKey = process.env.IDEOGRAM_API_KEY;
const outPath2 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_mundial_espacio_flyer_v2.jpg';

const prompt = `A clean, modern, high-impact science event poster design for World Space Week.
Top 20% is dark solid space left clean for logos.
Upper-center features massive ultra-bold 3D text: "SEMANA MUNDIAL DEL ESPACIO".
Center area has a sleek spacecraft rocket ascending through Earth atmosphere into starry cosmos with glowing blue and violet nebula.
Bottom section has clean, legible bold white typography:
"LUNES, MIÉRCOLES Y VIERNES"
"DESDE LAS 9:00 AM"
"U.E. JOSÉ GIL FORTOUL"
Clean graphic design layout, crisp typography, 8k resolution, professional presentation.`;

async function generate() {
  console.log('--- Generating Poster V2 with Ideogram V_2 ---');
  
  if (ideogramKey) {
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
          console.log('Downloading image from:', data.data[0].url);
          const imgRes = await fetch(data.data[0].url);
          const buffer = Buffer.from(await imgRes.arrayBuffer());
          fs.writeFileSync(outPath2, buffer);
          console.log('SUCCESS: Saved flyer v2 to', outPath2);
          return;
        }
      } else {
        const err = await res.text();
        console.warn('Ideogram error:', res.status, err);
      }
    } catch (e) {
      console.warn('Failed:', e.message);
    }
  }
}

generate();
