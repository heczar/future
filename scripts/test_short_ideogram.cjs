const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: 'C:/Users/pc/.gemini/antigravity/scratch/futura/.env' });

const ideogramKey = process.env.IDEOGRAM_API_KEY;
const outTest = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_ideogram_test_short.jpg';

// Very concise prompt with only the two critical text targets
const prompt = `Poster design with typography.
At the top in massive bold 3D letters: "SEMANA MUNDIAL DEL ESPACIO".
At the bottom in bold clean letters: "LUNES MIERCOLES VIERNES 9:00 AM" and "U.E. JOSE GIL FORTOUL".
Illustration of a space rocket launching over Earth with Saturn in background.
Deep space cosmos, stars, 8k resolution, clean modern poster.`;

async function run() {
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
        fs.writeFileSync(outTest, buffer);
        console.log('Saved to:', outTest);
      }
    }
  } catch (e) {
    console.error(e);
  }
}

run();
