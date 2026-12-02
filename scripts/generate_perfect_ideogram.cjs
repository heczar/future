const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: 'C:/Users/pc/.gemini/antigravity/scratch/futura/.env' });

const ideogramKey = process.env.IDEOGRAM_API_KEY;
const outPath = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_ideogram_v2_bloques.jpg';

// Structured prompt with strict block hierarchy and exact quoted strings
const prompt = `A cinematic, ultra-professional 4:5 commercial event poster for "SEMANA MUNDIAL DEL ESPACIO".
Layout and composition:
- Top 20% is deep solid dark space intentionally left completely empty for official logos.
- Primary Hero Title in the upper center features the massive, prominent 3D bold white and electric cyan lettering: "SEMANA MUNDIAL DEL ESPACIO".
- In the center of the composition is a sleek, hyper-detailed aerospace rocket launching upward with a brilliant glowing orange-gold propulsion flame, ascending into deep starry cosmos with glowing purple nebulae and planet Saturn with glowing rings.
- Lower section at the Earth curve features a clean, organized text block:
"LUNES, MIÉRCOLES Y VIERNES"
"DESDE LAS 9:00 AM"
"U.E. JOSÉ GIL FORTOUL"
- No other text, no random characters, no extra words, no fake icons.
Flawless typography rendering, sharp clean edges, 8k resolution, graphic design masterpiece.`;

async function generate() {
  console.log('--- Calling Ideogram V2 with Structured Blocks Prompt ---');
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

    if (!res.ok) {
      const err = await res.text();
      console.error('Ideogram API Error:', res.status, err);
      return;
    }

    const data = await res.json();
    if (data.data && data.data[0] && data.data[0].url) {
      console.log('Ideogram image generated successfully, downloading...');
      const imgRes = await fetch(data.data[0].url);
      const buffer = Buffer.from(await imgRes.arrayBuffer());
      fs.writeFileSync(outPath, buffer);
      console.log('SUCCESS: Saved to', outPath);
    }
  } catch (e) {
    console.error('Error generating:', e.message);
  }
}

generate();
