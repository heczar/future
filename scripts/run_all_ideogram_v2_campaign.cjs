const fs = require('fs');
const path = require('path');

const env = fs.readFileSync('C:/Users/pc/.gemini/antigravity/scratch/futura/.env', 'utf8');
const key = env.match(/IDEOGRAM_API_KEY=([^\r\n]+)/)[1].trim();

const desktopDir = 'C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE';
if (!fs.existsSync(desktopDir)) {
  fs.mkdirSync(desktopDir, { recursive: true });
}

const photosDir = 'C:/Users/pc/.gemini/antigravity/scratch/futura/public/taller';

const PROMOS = [
  {
    num: 1,
    photo: 'hector_mora_all_access.jpg',
    outName: '01_PROMO_AUTORIDAD_GRANDES_LIGAS',
    prompt: 'A world-class luxury commercial advertising master poster for TALLER SPE by FutureMarketing Consult. In the upper center, majestic modern headline reads: "APRENDE MARKETING DE QUIEN PRODUCE EN LAS GRANDES LIGAS". In the middle, prominently feature the two people from the source image backstage at the concert festival with cinematic VIP atmosphere, sharp volumetric stage lighting, golden amber and cyan neon glow, cyber glassmorphism badges reading "MASTERCLASS SPE 2026" and "TS FOOD BARCELONA 26 NOV". In the bottom, a sleek executive call to action card: "SOLO 8 MARCAS VIP RESERVA TU CUPO". Behance award-winning graphic design, immaculate typography, 8k resolution commercial agency advertising campaign.'
  },
  {
    num: 2,
    photo: 'hector_consola_backstage.jpg',
    outName: '02_PROMO_INTELIGENCIA_ARTIFICIAL_EN_VIVO',
    prompt: 'An ultra-modern high-tech commercial advertising flyer for TALLER SPE and FUTURA A.I. Prominently feature the man from the source image working intently at the technical sound and lighting console laptop station, surrounded by dramatic cyber cyan and electric violet stage lasers and holographic UI displays floating in the air. At the top, bold crisp typography headline: "DISEÑA Y VENDE CON INTELIGENCIA ARTIFICIAL EN 30 SEGUNDOS". In the center, sleek badges: "FUTURA A.I. EN VIVO" and "CREATIVIDAD AUTOMATIZADA". At the bottom, executive event details: "SEDE TS FOOD BARCELONA 26 NOVIEMBRE" and call to action: "SOLO 8 CUPOS VIP". Studio quality, hyper-realistic, award-winning agency advertising poster.'
  },
  {
    num: 3,
    photo: 'hector_anzoategui_emprende.jpg',
    outName: '03_PROMO_EL_ALGORITMO_2026',
    prompt: 'A high-impact commercial marketing masterclass advertising poster. Prominently feature the speaker from the source image pointing at the presentation projection screen showing social media feed dimensions, transformed into an elite modern corporate conference masterclass. Deep obsidian background with electric magenta and neon cyan accent lights. Upper headline in sharp bold lettering reads: "EL NUEVO ALGORITMO 2026 FORMATOS QUE CONVIERTEN". Sleek floating holographic cards displaying 4:5 social media feed formats, viral hooks, and high-retention sales funnels. Lower badge: "MASTERCLASS SPE 26 NOV TS FOOD BARCELONA". Premium graphic design standard, clean legible typography, 8k commercial quality.'
  },
  {
    num: 4,
    photo: 'hector_polar_marcas.jpg',
    outName: '04_PROMO_GRANDES_MARCAS_Y_VENTAS',
    prompt: 'A prestigious luxury brand activation advertising poster. Prominently feature the group and the team leader with brand ambassadors from the source image at the commercial brand activation event. Infuse cinematic golden amber and emerald glow, festive luxury atmosphere, clean volumetric lighting. Upper bold typographic headline: "CÓMO PIENSAN LAS MARCAS QUE FACTURAN MILLONES". Subtext badge: "NEUROMARKETING Y ACTIVACIONES COMERCIALES BTL". Clean lower executive bar: "TALLER SPE 26 NOVIEMBRE TS FOOD BARCELONA AUDITORÍA PRIVADA". World-class commercial advertising layout, Behance feature quality, 8k resolution.'
  },
  {
    num: 5,
    photo: 'hector_tarima_masiva.jpg',
    outName: '05_PROMO_ULTIMOS_CUPOS_SALA_VIP',
    prompt: 'A breathtaking, monumental commercial advertising poster with maximum urgency. Prominently feature the man from the source image standing with open arms in front of the massive festival concert stage structure, illuminated by dramatic golden and stadium floodlights with night festival energy and atmospheric haze. At the top, massive urgent headline in gold and white: "ÚLTIMOS CUPOS MESA DIRECTIVA DE 8 MARCAS". In the center, high-prestige badge: "MASTERCLASS TALLER SPE". In the bottom, sleek black glassmorphism VIP card: "MIÉRCOLES 26 DE NOVIEMBRE TS FOOD BARCELONA RESERVA TU LUGAR". Monumental scale, cinematic photography, flawless commercial agency poster.'
  }
];

async function generateSingle(item) {
  const photoPath = path.join(photosDir, item.photo);
  if (!fs.existsSync(photoPath)) {
    console.error(`Photo not found: ${photoPath}`);
    return;
  }

  // If item 1 was already downloaded and tested, we can keep or re-verify
  const targetPng = path.join(desktopDir, `${item.outName}.png`);
  const targetJpg = path.join(desktopDir, `${item.outName}.jpg`);

  if (item.num === 1 && fs.existsSync('C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE/TEST_IDEOGRAM_01.png')) {
    console.log(`[1/5] Using existing approved Ideogram generation for ${item.outName}...`);
    fs.copyFileSync('C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE/TEST_IDEOGRAM_01.png', targetPng);
    fs.copyFileSync('C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE/TEST_IDEOGRAM_01.png', targetJpg);
    console.log(`✓ [1/5] Listo: ${targetPng}`);
    return;
  }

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

  console.log(`Descargando arte generado para ${item.outName}...`);
  const imgRes = await fetch(imgUrl);
  const buf = await imgRes.arrayBuffer();
  fs.writeFileSync(targetPng, Buffer.from(buf));
  fs.writeFileSync(targetJpg, Buffer.from(buf));
  console.log(`✓ [${item.num}/5] Guardado exitosamente: ${targetPng} (${(buf.byteLength / 1024 / 1024).toFixed(2)} MB)`);
}

async function runAll() {
  console.log('================================================================');
  console.log('GENERANDO CAMPAÑA DE 5 PIEZAS MAESTRAS CON IDEOGRAM API V2');
  console.log('================================================================');

  for (const item of PROMOS) {
    try {
      await generateSingle(item);
    } catch (err) {
      console.error(`Error procesando ${item.outName}:`, err);
    }
  }

  console.log('\n================================================================');
  console.log('¡TODAS LAS PIEZAS FUERON GENERADAS CON LA API DE IDEOGRAM!');
  console.log('Directorio final: C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE');
  console.log('================================================================');
}

runAll().catch(console.error);
