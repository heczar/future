const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: 'C:/Users/pc/.gemini/antigravity/scratch/futura/.env' });

const ideogramKey = process.env.IDEOGRAM_API_KEY;
const out3 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/ideogram_arquetipo_3_tarjeta.jpg';

const prompt3 = `A modern graphic design layout for World Space Week.
Split horizontal composition:
Upper 60% features a detailed observation space telescope floating above the curved atmosphere of Earth with a colorful glowing nebula and stars. Headline: "SEMANA MUNDIAL DEL ESPACIO".
Lower 40% is clean, empty, solid deep blue space with smooth gradient floor.
Top margin is clean dark space.
Clean minimalist layout, 8k resolution.`;

async function gen3() {
  const res = await fetch('https://api.ideogram.ai/generate', {
    method: 'POST',
    headers: {
      'Api-Key': ideogramKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      image_request: {
        prompt: prompt3,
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
      fs.writeFileSync(out3, buffer);
      console.log('SUCCESS: Saved clean Arquetipo 3 to:', out3);
    }
  }
}

gen3();
