const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: 'C:/Users/pc/.gemini/antigravity/scratch/futura/.env' });

const ideogramKey = process.env.IDEOGRAM_API_KEY;

const out1 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/ideogram_arquetipo_1_simetrico.jpg';
const out2 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/ideogram_arquetipo_2_asimetrico.jpg';

const prompt1 = `Symmetrical vertical center composition for World Space Week.
In the direct vertical center axis, a modern white aerospace rocket launches upwards with a bright golden thruster flame, ascending from the glowing blue Earth at the base into deep starry space.
Upper center has the title: "SEMANA MUNDIAL DEL ESPACIO" in bold white clean letters.
Top margin and bottom footer are clean solid black negative space.
Textless background with zero fake sponsor logos, no random glyphs, no extraneous text, clean modern graphic design, 8k resolution.`;

const prompt2 = `Asymmetrical rule-of-thirds composition for World Space Week.
Right side features a massive planet Saturn with glowing golden rings and a scientific space satellite in rich deep space nebulae.
Left side is solid dark cosmic space with clean left-aligned typography: "SEMANA MUNDIAL DEL ESPACIO".
Top header area is completely clean black space.
No sponsor logos, no fake badges, no random words, elegant high-contrast space composition, 8k resolution.`;

async function gen(prompt, outPath, name) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    console.log(`Generating ${name} (attempt ${attempt})...`);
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
          fs.writeFileSync(outPath, buffer);
          console.log(`SUCCESS: Saved ${name} to ${outPath}`);
          return;
        }
      } else {
        console.warn(`Error on ${name}:`, await res.text());
      }
    } catch (e) {
      console.warn(`Attempt ${attempt} failed for ${name}:`, e.message);
      await new Promise(r => setTimeout(r, 3000));
    }
  }
}

async function run() {
  await gen(prompt1, out1, 'Arquetipo 1 (Simétrico)');
  await new Promise(r => setTimeout(r, 2000));
  await gen(prompt2, out2, 'Arquetipo 2 (Asimétrico)');
}

run();
