const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: 'C:/Users/pc/.gemini/antigravity/scratch/futura/.env' });

const ideogramKey = process.env.IDEOGRAM_API_KEY;

const out1 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/ideogram_arquetipo_1_simetrico.jpg';
const out2 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/ideogram_arquetipo_2_asimetrico.jpg';
const out3 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/ideogram_arquetipo_3_tarjeta.jpg';
const out4 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/ideogram_arquetipo_4_diagonal.jpg';

// Arquetipo 1: Eje Central Simétrico (Vertical Hero Symmetry)
const prompt1 = `Graphic composition for World Space Week.
Symmetrical vertical center composition:
In the direct vertical center axis, a modern white aerospace rocket launches upwards with a bright golden thruster flame, ascending from the glowing blue Earth at the base into deep starry space.
Upper center has the title: "SEMANA MUNDIAL DEL ESPACIO" in bold white clean letters.
Top margin and bottom footer are clean solid black negative space.
No fake sponsor logos, no random glyphs, no extraneous text, clean modern graphic design, 8k resolution.`;

// Arquetipo 2: Asimétrico / Regla de Tercios (Split Screen 1/3 - 2/3)
const prompt2 = `Graphic composition for World Space Week.
Asymmetrical rule-of-thirds composition:
Right side (two thirds of the image) features a massive planet Saturn with glowing golden rings and a scientific space satellite in rich deep space nebulae.
Left side (one third of the image) is solid dark cosmic space with clean left-aligned typography: "SEMANA MUNDIAL DEL ESPACIO".
Top header area is completely clean black space.
No sponsor logos, no fake badges, no random words, elegant high-contrast space composition, 8k resolution.`;

// Arquetipo 3: Escena Cinemática con Tarjeta Inferior
const prompt3 = `Graphic composition for World Space Week.
Composition with upper cinematic scene and lower dark zone:
Upper 65% of the frame is a breathtaking view of deep space with colorful nebulae, glowing Earth atmospheric curve, and a space telescope explorer. Title in the scene: "SEMANA MUNDIAL DEL ESPACIO".
Lower 35% of the frame is a smooth, clean, dark solid cosmic floor with ample room for event details.
Top area is clean and empty.
No sponsor icons, no fake barcodes, no distorted text, 8k resolution.`;

// Arquetipo 4: Diagonal Dinámica
const prompt4 = `Graphic composition for World Space Week.
Dynamic diagonal composition:
A sleek futuristic spacecraft explorer shoots diagonally from the bottom-left toward the top-right across a deep purple and cyan galaxy.
This diagonal motion creates two clean open triangular negative spaces in the top-left and bottom-right.
In the top-left space the text reads: "SEMANA MUNDIAL DEL ESPACIO".
Clean edges, no fake sponsor logos, no random characters, pristine sci-fi art, 8k resolution.`;

async function generate(prompt, outPath, name) {
  console.log(`--- Generating ${name} with Ideogram V2 ---`);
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
      }
    } else {
      console.warn(`Error on ${name}:`, await res.text());
    }
  } catch (e) {
    console.error(`Failed ${name}:`, e.message);
  }
}

async function run() {
  await generate(prompt1, out1, 'Arquetipo 1 (Simétrico)');
  await generate(prompt2, out2, 'Arquetipo 2 (Asimétrico)');
  await generate(prompt3, out3, 'Arquetipo 3 (Tarjeta Inferior)');
  await generate(prompt4, out4, 'Arquetipo 4 (Diagonal)');
}

run();
