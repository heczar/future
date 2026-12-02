const fs = require('fs');
const path = require('path');

const env = fs.readFileSync('C:/Users/pc/.gemini/antigravity/scratch/futura/.env', 'utf8');
const key = env.match(/IDEOGRAM_API_KEY=([^\r\n]+)/)[1].trim();

const desktopDir = 'C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE_VOL2';
if (!fs.existsSync(desktopDir)) {
  fs.mkdirSync(desktopDir, { recursive: true });
}

const photosDir = 'C:/Users/pc/.gemini/antigravity/scratch/futura/public/taller';

const PROMOS_VOL2 = [
  {
    num: 6,
    photo: 'hector_cantando_show.jpg',
    outName: '06_PROMO_MAGNETISMO_Y_SHOW_EN_VIVO',
    prompt: 'A world-class luxury commercial advertising master poster for TALLER SPE by FutureMarketing Consult. Prominently feature the artist from the source image singing with passion into the microphone wearing the gold jersey, elevated into an epic arena concert under dramatic golden volumetric stage floodlights, atmospheric haze, and glowing cyan neon light beams. In the upper center, majestic modern headline reads: "HAZ QUE TU MARCA SE ESCUCHE EN TODAS PARTES". In the middle, sleek cyber badges: "MASTERCLASS SPE 2026" and "STORYTELLING DE ALTO IMPACTO". In the lower third, clean executive card: "MIÉRCOLES 26 DE NOVIEMBRE · TS FOOD BARCELONA · SOLO 8 MARCAS VIP". Award-winning advertising agency poster, immaculate typography, 8k resolution.'
  },
  {
    num: 7,
    photo: 'hector_artistas_playa.jpg',
    outName: '07_PROMO_NETWORKING_Y_ALIANZAS',
    prompt: 'A prestigious luxury commercial advertising poster. Prominently feature the two men from the source image posing together in the beach festival lounge with sunglasses and summer hat, elevated into an elite VIP beach club networking event with warm golden sunset glow, tropical cyber aesthetics, and clean volumetric lighting. Upper modern typographic headline: "NETWORKING DE ALTO CALIBRE: RELACIONES QUE FACTURAN". Middle subtext badge: "ALIANZAS CON CREADORES Y ARTISTAS". Lower executive footer: "TALLER SPE · 26 NOVIEMBRE · TS FOOD BARCELONA · CUPOS LIMITADOS". Behance award-winning graphic design, immaculate typography, 8k commercial quality.'
  },
  {
    num: 8,
    photo: 'hector_produccion_audiovisual.jpg',
    outName: '08_PROMO_PRODUCCION_AUDIOVISUAL_PRO',
    prompt: 'An ultra-modern high-tech commercial advertising flyer for FutureMarketing Consult. Prominently feature the media production crew and director from the source image operating camera rigs and studio lighting equipment, surrounded by cinematic neon teal and electric amber backlight. Upper bold headline reads: "PRODUCCIÓN AUDIOVISUAL QUE DETIENE EL SCROLL". Subheadline badge: "ESTÉTICA DE CINE PARA TU NEGOCIO". Lower executive event badge: "TALLER SPE · 26 NOVIEMBRE · SEDE TS FOOD BARCELONA · RESERVA TU CUPO". Pristine graphic design standard, ultra-crisp typography, 8k resolution.'
  },
  {
    num: 9,
    photo: 'hector_equipo_produccion_eventos.jpg',
    outName: '09_PROMO_SISTEMA_Y_EQUIPO_DE_VENTAS',
    prompt: 'A powerful corporate commercial advertising poster for business leaders. Prominently feature the staff team from the source image in the concert venue, elevated into an elite executive marketing powerhouse team with dramatic spotlights and deep graphite obsidian aesthetics. Upper majestic headline reads: "DEJA DE HACERLO TODO TÚ SOLO: SISTEMAS QUE ESCALAN". Subtext badge: "AUTOMATIZACIÓN CON IA Y EQUIPOS ÁGILES". Lower executive bar: "MASTERCLASS SPE · 26 NOV TS FOOD BARCELONA · SOLO 8 EMPRESAS VIP". Commercial advertising masterpiece, clean legible typography, 8k resolution.'
  },
  {
    num: 10,
    photo: 'hector_conferencia_marketing.jpg',
    outName: '10_PROMO_CIERRA_EL_ANO_FACTURANDO',
    prompt: 'A show-stopping, highly urgent commercial advertising poster. Prominently feature the keynote speaker from the source image speaking on stage under auditorium spotlights, elevated into a prestigious corporate keynote stage with gold and electric blue stage lighting. At the top, bold urgent headline in gold and white: "CIERRA EL AÑO FACTURANDO: TU CAMPAÑA DE TEMPORADA LISTA". In the center, high-prestige badge: "PLAN DE VENTAS INMEDIATO". In the bottom, sleek black glassmorphism VIP card: "MIÉRCOLES 26 DE NOVIEMBRE · TS FOOD BARCELONA · ÚLTIMOS CUPOS VIP". Monumental scale, cinematic photography, flawless commercial agency poster.'
  }
];

async function generateSingle(item) {
  const photoPath = path.join(photosDir, item.photo);
  if (!fs.existsSync(photoPath)) {
    console.error(`Photo not found: ${photoPath}`);
    return;
  }

  const targetPng = path.join(desktopDir, `${item.outName}.png`);
  const targetJpg = path.join(desktopDir, `${item.outName}.jpg`);

  console.log(`\n🚀 [${item.num}/10] Generando con Ideogram API v2: "${item.outName}"...`);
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
  console.log(`✓ [${item.num}/10] Guardado exitosamente: ${targetPng} (${(buf.byteLength / 1024 / 1024).toFixed(2)} MB)`);
}

async function runAll() {
  console.log('================================================================');
  console.log('GENERANDO VOLUMEN 2: 5 PIEZAS ADICIONALES CON IDEOGRAM API V2');
  console.log('================================================================');

  for (const item of PROMOS_VOL2) {
    try {
      await generateSingle(item);
    } catch (err) {
      console.error(`Error procesando ${item.outName}:`, err);
    }
  }

  console.log('\n================================================================');
  console.log('¡VOLUMEN 2 COMPLETADO CON ÉXITO!');
  console.log('Directorio final: C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE_VOL2');
  console.log('================================================================');
}

runAll().catch(console.error);
