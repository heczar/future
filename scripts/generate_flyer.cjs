const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: 'C:/Users/pc/.gemini/antigravity/scratch/futura/.env' });

const ideogramKey = process.env.IDEOGRAM_API_KEY;
const togetherKey = process.env.TOGETHER_API_KEY;
const outPath = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_mundial_espacio_flyer.jpg';

const prompt = `A breathtaking, high-impact vertical commercial science event poster for "SEMANA MUNDIAL DEL ESPACIO".
Layout and composition:
- TOP ZONE: Upper 20% is deep, solid cosmic dark space with subtle stars, strictly left empty as clean negative space for institutional logos.
- DOMINANT HERO TITLE: Huge, massive, monumental 3D architectural metallic lettering reading "SEMANA MUNDIAL DEL ESPACIO" in ultra-sharp white and electric cyan metallic finish with starlight gleam and rim lighting. It is the absolute visual protagonist.
- SUBTITLE: Directly beneath the title: "EXPLORANDO EL UNIVERSO: UN VIAJE A TRAVÉS DEL SISTEMA SOLAR" in clean, crisp modern typography.
- VISUAL HERO GRAPHICS: A futuristic white space rocket launching upwards with glowing orange plasma thruster flame, alongside Saturn with glowing rings and a glowing blue Earth atmosphere.
- EVENT DETAILS BOX: Sleek dark glassmorphic badge with glowing border featuring exact text:
"LUNES, MIÉRCOLES Y VIERNES"
"DESDE LAS 9:00 AM"
"📍 U.E. JOSÉ GIL FORTOUL"
- BOTTOM ZONE: Clean, unobstructed cosmic dark footer for contact info and badges.
Ultra-high quality graphic design, flawless typography rendering, 8k resolution, cinematic lighting, movie poster aesthetic.`;

async function generate() {
  console.log('--- Generating Poster with Ideogram V_2 (ASPECT_3_4) ---');
  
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
            aspect_ratio: 'ASPECT_3_4',
            model: 'V_2',
            magic_prompt_option: 'AUTO',
            style_type: 'DESIGN'
          }
        })
      });

      if (res.ok) {
        const data = await res.json();
        console.log('Ideogram response received successfully!');
        if (data.data && data.data[0] && data.data[0].url) {
          console.log('Downloading image from:', data.data[0].url);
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
    console.log('Attempting Together AI FLUX generation at api.together.ai...');
    try {
      const res = await fetch('https://api.together.ai/v1/images/generations', {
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
