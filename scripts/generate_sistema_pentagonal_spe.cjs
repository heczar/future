const fs = require('fs');
const path = require('path');

const env = fs.readFileSync('C:/Users/pc/.gemini/antigravity/scratch/futura/.env', 'utf8');
const key = env.match(/IDEOGRAM_API_KEY=([^\r\n]+)/)[1].trim();

const targetDir = 'C:/Users/pc/Desktop/MASTERCLASS_SISTEMA_SPE_PENTAGONAL';
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const photosDir = 'C:/Users/pc/.gemini/antigravity/scratch/futura/public/taller';

const DESIGNS = [
  {
    num: 1,
    photo: 'hector_mora_all_access.jpg',
    outName: '01_MASTERCLASS_SISTEMA_SPE_AUTORIDAD',
    prompt: 'A world-class luxury executive advertising poster for FutureMarketing Consult. Prominently feature the two men from the source image backstage in the VIP concert festival area, framed by an elegant glowing geometric golden pentagon seal. At the top, bold majestic typography reads: "MASTERCLASS SISTEMA SPE". Directly below, clean executive subtitle reads: "(SISTEMA PENTAGONAL DE EJECUCIÓN)". In the middle, sleek cyber badges reading "HÉCTOR SALAZAR · CEO FUTUREMARKETING CONSULT". At the bottom, prestigious black glassmorphism VIP card: "26 NOVIEMBRE · TS FOOD BARCELONA · SOLO 8 MARCAS VIP". Behance award-winning graphic design, immaculate typography, 8k resolution commercial agency masterpiece.'
  },
  {
    num: 2,
    photo: 'hector_consola_backstage.jpg',
    outName: '02_MASTERCLASS_SISTEMA_SPE_TECNOLOGIA_IA',
    prompt: 'An ultra-modern high-tech commercial advertising flyer. Prominently feature the professional from the source image operating the audio/lighting console laptop station, surrounded by glowing cyber cyan and electric violet laser beams, with a 3D glowing holographic pentagon displaying data execution nodes in the air. At the top, bold crisp typography: "MASTERCLASS SISTEMA SPE". Subtitle: "(SISTEMA PENTAGONAL DE EJECUCIÓN)". Badges: "FUTURA A.I. EN VIVO" and "INGENIERÍA PUBLICITARIA". Lower executive bar: "SEDE TS FOOD BARCELONA · 26 NOVIEMBRE · CUPOS VIP LIMITADOS". Studio quality, hyper-realistic, 8k.'
  },
  {
    num: 3,
    photo: 'hector_future_marketing_clase.jpg',
    outName: '03_MASTERCLASS_SISTEMA_SPE_METODOLOGIA',
    prompt: 'A prestigious executive masterclass commercial poster. Prominently feature the instructor from the source image presenting to students in an elite modern corporate conference auditorium with deep obsidian walls and ambient violet LED lighting. On the main curved glass display, a glowing golden pentagonal diagram represents the 5 pillars of execution. At the top, majestic typography: "MASTERCLASS SISTEMA SPE". Subtitle: "(SISTEMA PENTAGONAL DE EJECUCIÓN)". Lower executive footer reads: "FUTUREMARKETING CONSULT · 26 NOVIEMBRE · TS FOOD BARCELONA · SOLO 8 MARCAS". World-class commercial advertising standard, clean legible typography, 8k.'
  },
  {
    num: 4,
    photo: 'hector_polar_marcas.jpg',
    outName: '04_MASTERCLASS_SISTEMA_SPE_GRANDES_MARCAS',
    prompt: 'A prestigious luxury brand activation commercial advertising poster. Prominently feature the team leader and hostesses from the source image in an ultra-luxury shopping plaza with warm golden chandelier illumination and an elegant gold pentagon emblem. At the top, massive luxury lettering: "MASTERCLASS SISTEMA SPE". Subtitle: "(SISTEMA PENTAGONAL DE EJECUCIÓN)". Center badge: "NEUROMARKETING Y ACTIVACIONES MASIVAS". Bottom VIP bar: "MIÉRCOLES 26 DE NOVIEMBRE · TS FOOD BARCELONA · AUDITORÍA PRIVADA". Behance featured quality, 8k resolution.'
  },
  {
    num: 5,
    photo: 'hector_tarima_masiva.jpg',
    outName: '05_MASTERCLASS_SISTEMA_SPE_URGENCIA_MONUMENTAL',
    prompt: 'A breathtaking monumental festival stage commercial advertising poster. Prominently feature the man with open arms in front of the huge concert stage structure from the source image under massive stadium lighting, golden fireworks, and night festival energy. Above the stage, a massive glowing golden pentagonal insignia shines brightly. At the top, huge urgent headline: "MASTERCLASS SISTEMA SPE". Subtitle: "(SISTEMA PENTAGONAL DE EJECUCIÓN)". In the bottom, sleek black glassmorphism VIP plaque: "MIÉRCOLES 26 DE NOVIEMBRE · TS FOOD BARCELONA · ÚLTIMOS CUPOS DISPONIBLES". Monumental scale, cinematic photography, flawless commercial agency poster.'
  }
];

async function generateSingle(item) {
  const photoPath = path.join(photosDir, item.photo);
  if (!fs.existsSync(photoPath)) {
    console.error(`Foto no encontrada: ${photoPath}`);
    return;
  }

  const outPng = path.join(targetDir, `${item.outName}.png`);
  const outJpg = path.join(targetDir, `${item.outName}.jpg`);

  console.log(`\n🚀 [${item.num}/5] Generando con Ideogram API v2: "${item.outName}"...`);
  const fileBytes = fs.readFileSync(photoPath);
  const blob = new Blob([fileBytes], { type: 'image/jpeg' });

  const formData = new FormData();
  formData.append('prompt', item.prompt);
  formData.append('images', blob, item.photo);
  formData.append('aspect_ratio', '4x5');

  const res = await fetch('https://api.ideogram.ai/v2/image/generate/auto', {
    method: 'POST',
    headers: { 'Api-Key': key },
    body: formData
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error(`❌ Error en diseño ${item.num}:`, res.status, errText);
    return;
  }

  const data = await res.json();
  const imgUrl = data?.data?.[0]?.url;
  if (!imgUrl) {
    console.error(`❌ No se recibió URL de imagen para diseño ${item.num}:`, data);
    return;
  }

  console.log(`Descargando imagen para ${item.outName}...`);
  const imgRes = await fetch(imgUrl);
  const buf = await imgRes.arrayBuffer();
  fs.writeFileSync(outPng, Buffer.from(buf));
  fs.writeFileSync(outJpg, Buffer.from(buf));
  console.log(`✓ [${item.num}/5] Guardado exitosamente: ${item.outName}.png (${(buf.byteLength / 1024 / 1024).toFixed(2)} MB)`);
}

async function runAll() {
  console.log('================================================================');
  console.log('GENERANDO 5 DISEÑOS: MASTERCLASS SISTEMA SPE (SISTEMA PENTAGONAL DE EJECUCIÓN)');
  console.log('Carpeta destino: C:/Users/pc/Desktop/MASTERCLASS_SISTEMA_SPE_PENTAGONAL');
  console.log('================================================================');

  for (const item of DESIGNS) {
    try {
      await generateSingle(item);
    } catch (err) {
      console.error(`Error procesando ${item.outName}:`, err);
    }
  }

  console.log('\n================================================================');
  console.log('¡LOS 5 DISEÑOS DEL SISTEMA PENTAGONAL DE EJECUCIÓN ESTÁN LISTOS!');
  console.log(`Ubicación: ${targetDir}`);
  console.log('================================================================');
}

runAll().catch(console.error);
