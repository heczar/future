const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: 'C:/Users/pc/.gemini/antigravity/scratch/futura/.env' });

const ideogramKey = process.env.IDEOGRAM_API_KEY;
const togetherKey = process.env.TOGETHER_API_KEY;
const outPath = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_mundial_espacio_flyer.jpg';

const prompt = `A breathtaking, high-impact 4:5 vertical commercial science flyer for "SEMANA MUNDIAL DEL ESPACIO".
Visual layout and hierarchy:
- TOP AREA: Upper 20% is deep, clean, solid cosmic dark space with subtle stars, intentionally left empty with plenty of negative space for official logos.
- HERO TITLE (MASSIVE & PROMINENT): In the upper-center, the dominant hero title "SEMANA MUNDIAL DEL ESPACIO" in gigantic, bold, ultra-crisp 3D metallic white and electric cyan lettering with subtle lens flares and neon glow.
- SUBTITLE: Below the title, crisp readable text "EXPLORANDO EL UNIVERSO: UN VIAJE A TRAVÉS DEL SISTEMA SOLAR" in modern glowing cyan typography.
- CENTRAL GRAPHIC: Hyper-realistic depiction of a futuristic spacecraft rocket launching upwards with fiery plasma trail, a realistic planet Mars, Jupiter with rings, and deep space nebula in vibrant violet, blue, and gold.
- SCHEDULE & DETAILS BLOCK: Near the bottom, elegant glassmorphic dark container containing the exact text:
"LUNES, MIÉRCOLES Y VIERNES"
"DESDE LAS 9:00 AM"
"📍 U.E. JOSÉ GIL FORTOUL"
- BOTTOM FOOTER: Lower 10% kept clean and unobstructed for institutional contact badges.
Cinematic lighting, 8k resolution, perfect graphic design composition, hyper-legible typography, commercial print poster quality.`;

async function generate() {
  console.log('--- Generating Poster ---');
  
  if (ideogramKey) {
    try {
      console.log('Sending request to Ideogram API...');
      const res = await fetch('https://api.ideogram.ai/generate', {
        method: 'POST',
        headers: {
          'Api-Key': ideogramKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          image_request: {
            prompt: prompt,
            aspect_ratio: 'ASPECT_4_5',
            model: 'V_2',
            magic_prompt_option: 'AUTO',
            style_type: 'DESIGN'
          }
        })
      });

      if (res.ok) {
        const data = await res.json();
        console.log('Ideogram response received');
        if (data.data && data.data[0] && data.data[0].url) {
          const imgRes = await fetch(data.data[0].url);
          const buffer = Buffer.from(await imgRes.arrayBuffer());
          fs.writeFileSync(outPath, buffer);
          console.log('SUCCESS: Saved flyer to', outPath);
          return;
        }
      } else {
        const err = await res.text();
        console.warn('Ideogram response error:', res.status, err);
      }
    } catch (e) {
      console.warn('Ideogram request failed:', e.message);
    }
  }

  if (togetherKey) {
    console.log('Attempting Together AI FLUX generation...');
    try {
      const res = await fetch('https://api.together.xyz/v1/images/generations', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${togetherKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'black-forest-labs/FLUX.1-schnell',
          prompt: prompt,
          width: 864,
          height: 1080,
          steps: 4,
          n: 1,
          response_format: 'b64_json'
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.data && data.data[0] && data.data[0].b64_json) {
          const buffer = Buffer.from(data.data[0].b64_json, 'base64');
          fs.writeFileSync(outPath, buffer);
          console.log('SUCCESS: Saved flyer via Together AI to', outPath);
          return;
        }
      } else {
        const err = await res.text();
        console.warn('Together AI response error:', res.status, err);
      }
    } catch (e) {
      console.error('Together AI failed:', e.message);
    }
  }
}

generate();
