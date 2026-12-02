const fs = require('fs');
const path = require('path');

const env = fs.readFileSync('C:/Users/pc/.gemini/antigravity/scratch/futura/.env', 'utf8');
const key = env.match(/IDEOGRAM_API_KEY=([^\r\n]+)/)[1].trim();

const targetDir = 'C:/Users/pc/Desktop/LOGOS_ANIMACION_SISTEMA_SPE';

const FIXES = [
  {
    num: 1,
    outName: 'LOGO_01_PENTAGONO_ORO_OBSIDIANA',
    prompt: 'A pristine isolated 3D metallic golden pentagon emblem centered on pure black background for video animation. Clean typography inside the badge: Top text reads "MASTERCLASS", bold center reads "MARKETING SPE", directly below "SISTEMA PENTAGONAL DE EJECUCIÓN", bottom plaque reads "26 NOV 3PM" and "RESERVA YA". No side text, no vertical letters, no faces, zero distortion. High contrast, raytracing gold reflections, 8k render.'
  },
  {
    num: 5,
    outName: 'LOGO_05_DIAMANTE_FACETADO_CINEMATICO',
    prompt: 'A luxury 3D faceted black obsidian pentagon plaque with liquid gold trim centered on solid black background. Centered clean modern typography: "MASTERCLASS" on top, bold gold letters "MARKETING SPE" in center, subtitle "SISTEMA PENTAGONAL DE EJECUCIÓN", and clean lower tag "26 NOV 3PM · RESERVA YA". Absolutely no people, no portraits. Minimalist executive insignia, volumetric lighting, optimal for Google Flow animation morphing, 8k resolution.'
  }
];

async function runFixes() {
  for (const item of FIXES) {
    console.log(`Perfeccionando ${item.outName}...`);
    const res = await fetch('https://api.ideogram.ai/generate', {
      method: 'POST',
      headers: {
        'Api-Key': key,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_request: {
          prompt: item.prompt,
          aspect_ratio: 'ASPECT_1_1',
          model: 'V_2',
          magic_prompt_option: 'OFF',
          style_type: 'DESIGN'
        }
      })
    });

    const data = await res.json();
    const url = data?.data?.[0]?.url;
    if (url) {
      const imgRes = await fetch(url);
      const buf = await imgRes.arrayBuffer();
      const pPng = path.join(targetDir, `${item.outName}.png`);
      const pJpg = path.join(targetDir, `${item.outName}.jpg`);
      fs.writeFileSync(pPng, Buffer.from(buf));
      fs.writeFileSync(pJpg, Buffer.from(buf));
      console.log(`✓ Perfeccionado: ${item.outName}`);
    } else {
      console.error('Error:', data);
    }
  }
}

runFixes().catch(console.error);
