const fs = require('fs');
const path = require('path');

const env = fs.readFileSync('C:/Users/pc/.gemini/antigravity/scratch/futura/.env', 'utf8');
const key = env.match(/IDEOGRAM_API_KEY=([^\r\n]+)/)[1].trim();

const targetDir = 'C:/Users/pc/Desktop/LOGOS_ANIMACION_SISTEMA_SPE';
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const LOGOS = [
  {
    num: 1,
    outName: 'LOGO_01_PENTAGONO_ORO_OBSIDIANA',
    prompt: 'A pristine, ultra-luxury 3D corporate logo emblem for motion animation. In the direct center, a majestic 3D faceted metallic gold pentagon emblem. In ultra-sharp modern typography integrated cleanly into the design: "MASTERCLASS" at the top arch, bold center text reads "MARKETING SPE", beneath it: "SISTEMA PENTAGONAL DE EJECUCIÓN", and in a clean lower badge: "26 NOV 3PM · RESERVA YA". No people, no photos, no human faces. Dark obsidian black studio background, cinematic raytracing reflections on polished gold, perfect symmetry for video animation in Google Flow, award-winning logo design, 8k resolution.'
  },
  {
    num: 2,
    outName: 'LOGO_02_CYBER_GLASS_NEON_TECH',
    prompt: 'A futuristic cyber glassmorphism logo badge for motion design. In the center, a glowing translucent holographic glass pentagon with glowing cyan and electric violet neon bevels. Crisp typography reads: "MASTERCLASS" on top, prominent bold center reads "MARKETING SPE", directly below "SISTEMA PENTAGONAL DE EJECUCIÓN", bottom pill badge reads "26 NOV 3PM" and "RESERVA YA". No humans, no faces, no photos. Seamless pure dark matte background, volumetric lighting flares, ideal for Google Flow motion animation, immaculate vector typography standard, 8k.'
  },
  {
    num: 3,
    outName: 'LOGO_03_SELLO_CIRCULAR_EJECUTIVO',
    prompt: 'A prestigious executive round seal crest logo. Inside an intricate double circular luxury border, a central geometric golden pentagon insignia. Elegant typography arranged with surgical precision: "MASTERCLASS" in upper curve, massive center bold lettering reads "MARKETING SPE", straight line below reads "SISTEMA PENTAGONAL DE EJECUCIÓN", lower ribbon badge reads "26 NOV 3PM · RESERVA YA". No people, no portraits. Deep midnight black background, metallic foil texture, perfect for logo reveal animation, Behance master logo design, 8k.'
  },
  {
    num: 4,
    outName: 'LOGO_04_MINIMAL_GEOMETRIC_LUXURY',
    prompt: 'A minimalist high-end Swiss geometric vector logo emblem. Clean, bold lines forming a minimalist golden pentagon monogram. Ultra-clean modern sans-serif typography: "MASTERCLASS" on top, bold center title reads "MARKETING SPE", subtitle reads "SISTEMA PENTAGONAL DE EJECUCIÓN", bottom callout reads "26 NOV 3PM" and "RESERVA YA". Zero photos, no human faces. Pitch black void background with high contrast golden and pure white typographic hierarchy, perfectly balanced for seamless video morphing and motion transitions, 8k resolution.'
  },
  {
    num: 5,
    outName: 'LOGO_05_DIAMANTE_FACETADO_CINEMATICO',
    prompt: 'A breathtaking 3D luxury emblem sculpted from black obsidian stone and liquid gold edges in the shape of a dimensional pentagon. Perfectly legible typographic layout: "MASTERCLASS" at top, central heroic title reads "MARKETING SPE", directly beneath "SISTEMA PENTAGONAL DE EJECUCIÓN", and lower glowing plaque reads "26 NOV 3PM" and "RESERVA YA". Absolutely no people, no faces, isolated centered emblem on clean dark backdrop with soft spotlight for Google Flow animation, 8k render, masterpiece.'
  }
];

async function generateLogo(item) {
  const outPng = path.join(targetDir, `${item.outName}.png`);
  const outJpg = path.join(targetDir, `${item.outName}.jpg`);

  console.log(`\n🎨 [${item.num}/5] Generando con Ideogram API v2: "${item.outName}"...`);

  // We use POST /v2/image/generate/auto or /generate JSON endpoint with aspect_ratio 1x1 or 4x5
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
        magic_prompt_option: 'AUTO',
        style_type: 'DESIGN'
      }
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error(`❌ Error en logo ${item.num}:`, res.status, errText);
    return;
  }

  const data = await res.json();
  const imgUrl = data?.data?.[0]?.url;
  if (!imgUrl) {
    console.error(`❌ No se recibió URL para logo ${item.num}:`, data);
    return;
  }

  console.log(`Descargando logo ${item.outName}...`);
  const imgRes = await fetch(imgUrl);
  const buf = await imgRes.arrayBuffer();
  fs.writeFileSync(outPng, Buffer.from(buf));
  fs.writeFileSync(outJpg, Buffer.from(buf));
  console.log(`✓ [${item.num}/5] Guardado: ${item.outName}.png (${(buf.byteLength / 1024 / 1024).toFixed(2)} MB)`);
}

async function runAll() {
  console.log('================================================================');
  console.log('GENERANDO 5 LOGOS / EMBLEMAS PARA ANIMACIÓN CON GOOGLE FLOW');
  console.log('Texto: MASTERCLASS MARKETING SPE SISTEMA PENTAGONAL DE EJECUCION 26 NOV 3PM RESERVA YA');
  console.log(`Carpeta: ${targetDir}`);
  console.log('================================================================');

  for (const item of LOGOS) {
    try {
      await generateLogo(item);
    } catch (err) {
      console.error(`Error procesando logo ${item.outName}:`, err);
    }
  }

  console.log('\n================================================================');
  console.log('¡LOS 5 LOGOS PARA ANIMAR EN GOOGLE FLOW ESTÁN LISTOS!');
  console.log(`Directorio: ${targetDir}`);
  console.log('================================================================');
}

runAll().catch(console.error);
