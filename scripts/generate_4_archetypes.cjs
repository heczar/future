const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: 'C:/Users/pc/.gemini/antigravity/scratch/futura/.env' });

const ideogramKey = process.env.IDEOGRAM_API_KEY;

const out1 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/arquetipo_1_simetrico.jpg';
const out2 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/arquetipo_2_asimetrico.jpg';
const out3 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/arquetipo_3_tarjeta.jpg';
const out4 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/arquetipo_4_editorial.jpg';

// Arquetipo 1: Eje Central Simétrico
const prompt1 = `A 4:5 vertical event poster for "SEMANA MUNDIAL DEL ESPACIO".
Composition: Symmetrical vertical hero axis.
- Top 15% is clean dark negative space for official logos.
- Upper-center features the massive hero title: "SEMANA MUNDIAL DEL ESPACIO" in 3D glowing white lettering.
- Center features a sleek white aerospace rocket launching vertically upwards with powerful yellow thrusters through Earth atmosphere.
- Lower section has clean split negative space for schedule and location.
Clean graphic design, high contrast, 8k resolution.`;

// Arquetipo 2: Asimétrico / Regla de Tercios
const prompt2 = `A dynamic 4:5 vertical event poster for "SEMANA MUNDIAL DEL ESPACIO".
Composition: Asymmetrical rule-of-thirds split.
- Left 45% side is deep dark cosmic background with bold left-aligned typography: "SEMANA MUNDIAL" "DEL ESPACIO" and organized event details.
- Right 55% side features a massive glowing planet Saturn with realistic icy rings and a space probe satellite in rich cyan and purple nebulae.
- Top area clean for logos.
Professional modern commercial poster, crisp typography, 8k quality.`;

// Arquetipo 3: Tarjeta Inferior Flotante (Glassmorphism)
const prompt3 = `A cinematic 4:5 event poster for "SEMANA MUNDIAL DEL ESPACIO".
Composition: Floating lower info card with cinematic visual above.
- Upper 65% is an epic cinematic scene of a deep space observation telescope floating near Earth with vibrant cosmic galaxy spiral.
- In the scene headline reads: "SEMANA MUNDIAL DEL ESPACIO".
- Lower 35% is a sleek dark frosted glassmorphic card container with clean borders for event dates and venue.
- Top clean for institutional badges.
Blockbuster movie poster finish, 8k resolution.`;

// Arquetipo 4: Tipografía Gigante Editorial
const prompt4 = `A high-end editorial 4:5 poster design for "SEMANA MUNDIAL DEL ESPACIO".
Composition: Architectural background typography.
- Background features giant, semi-transparent monumental 3D block letters: "ESPACIO" spanning the full poster width.
- In the foreground, a detailed astronaut floating weightlessly in front of glowing planets and starlight lens flares.
- Headline in modern sans-serif: "SEMANA MUNDIAL DEL ESPACIO".
- Clean perimeter margins with minimalist negative space for institutional logos and details.
Masterpiece graphic design, Behance award-winning aesthetic, 8k resolution.`;

async function generateArchetype(prompt, outPath, name) {
  console.log(`Generating ${name}...`);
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
        console.log(`SUCCESS: ${name} saved to ${outPath}`);
      }
    } else {
      console.warn(`Error on ${name}:`, await res.text());
    }
  } catch (e) {
    console.error(`Failed ${name}:`, e.message);
  }
}

async function runAll() {
  await generateArchetype(prompt1, out1, 'Arquetipo 1 (Simétrico)');
  await generateArchetype(prompt2, out2, 'Arquetipo 2 (Asimétrico)');
  await generateArchetype(prompt3, out3, 'Arquetipo 3 (Tarjeta Flotante)');
  await generateArchetype(prompt4, out4, 'Arquetipo 4 (Editorial)');
}

runAll();
