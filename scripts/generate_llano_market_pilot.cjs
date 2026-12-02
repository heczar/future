const fs = require('fs');
const path = require('path');
require('dotenv').config();

const key = process.env.IDEOGRAM_API_KEY;
if (!key) {
  console.error('Error: No IDEOGRAM_API_KEY in environment');
  process.exit(1);
}

const desktopDir = path.join(process.env.USERPROFILE || 'C:\\Users\\pc', 'Desktop', 'Muestra_Llano_Market');
if (!fs.existsSync(desktopDir)) {
  fs.mkdirSync(desktopDir, { recursive: true });
}

async function generateAndSave(text_prompt, aspect_ratio, rendering_speed, filename) {
  console.log(`🚀 Generando ${filename}...`);
  const res = await fetch('https://api.ideogram.ai/v1/ideogram-v4/generate', {
    method: 'POST',
    headers: { 'Api-Key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text_prompt, aspect_ratio, rendering_speed })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Error en ${filename}: ${res.status} ${err}`);
  }

  const data = await res.json();
  const url = data?.data?.[0]?.url;
  if (!url) throw new Error(`No url returned for ${filename}`);

  console.log(`⬇️ Descargando ${filename}...`);
  const imgRes = await fetch(url);
  const buffer = Buffer.from(await imgRes.arrayBuffer());
  const filePath = path.join(desktopDir, filename);
  fs.writeFileSync(filePath, buffer);
  console.log(`✅ Guardado: ${filePath} (${buffer.length} bytes)`);
  return { filename, url, filePath, size: buffer.length };
}

async function run() {
  const brand = 'DISTRIBUIDORA LLANO MARKET';

  // 1. LAS 4 PROPUESTAS DE LOGOTIPO (TURBO - 2048x2048)
  const logoTasks = [
    {
      prompt: `Minimalist modern 2D flat vector brand logo for "${brand}". Central icon is a geometric stylized bull head and fertile prairie landscape with sun rays in emerald green, warm golden yellow, and deep navy blue. Centered below is the bold typography "${brand}". Solid pure white background #ffffff, sharp clean edges, vector graphic design branding standard.`,
      aspect: 'ASPECT_1_1',
      speed: 'TURBO',
      file: '1_Logo_Propuesta_1_Toro_y_Sol_Llanero.png'
    },
    {
      prompt: `Modern refined 2D corporate vector logo for "${brand}". Minimalist 2D silhouette emblem of grazing cattle on rolling green pasture with barn silhouette in forest green and warm amber. Clean modern typography "${brand}" centered below. Solid pure white background, flat 2D graphic design.`,
      aspect: 'ASPECT_1_1',
      speed: 'TURBO',
      file: '2_Logo_Propuesta_2_Ganado_y_Pastizal.png'
    },
    {
      prompt: `Luxury modern typographic lettermark logo for "${brand}". Contemporary interlocking geometric monogram of the brand initials DLM with subtle bull horns motif in deep navy blue and gold. Below is the bold modern wordmark "${brand}". Flat 2D vector graphic on solid pure white background.`,
      aspect: 'ASPECT_1_1',
      speed: 'TURBO',
      file: '3_Logo_Propuesta_3_Monograma_DLM.png'
    },
    {
      prompt: `Clean balanced corporate heraldic emblem crest badge for "${brand}". Circular shield framing a majestic livestock bull and wheat stalks in royal navy and golden yellow. Positioned with clean circular typography "${brand}". Solid pure white background, corporate seal standard.`,
      aspect: 'ASPECT_1_1',
      speed: 'TURBO',
      file: '4_Logo_Propuesta_4_Emblema_Sello_Ganadero.png'
    }
  ];

  // 2. LOS 5 FLYERS COMERCIALES (QUALITY - 9:16 / Redes Sociales sin teléfono ni redes)
  const flyerTasks = [
    {
      prompt: `Commercial advertising promotional poster flyer for "${brand}". Theme: Charcutería y Embutidos Premium del Llano. Luxurious display of artisanal cheeses, queso llanero, smoked ham, artisanal sausages, and cold cuts on rustic wood table. Warm cinematic lighting, fresh farm background. Prominent typography headline "CHARCUTERIA Y QUESOS LLANEROS", subheadline "Calidad y Frescura del Campo a tu Mesa". Clean advertising poster layout, NO phone numbers, NO social media icons, NO website.`,
      aspect: 'ASPECT_9_16',
      speed: 'QUALITY',
      file: '5_Flyer_1_Charcuteria_y_Quesos.png'
    },
    {
      prompt: `Commercial advertising promotional poster flyer for "${brand}". Theme: Carnes y Cortes de Ganadería de Primera. Fresh premium beef cuts, ribeye, t-bone, and artisan meats on a dark slate board with fresh rosemary and sea salt. Dramatic culinary studio lighting. Bold typography headline "CARNES Y CORTES SELECTOS", subheadline "Ganado de Primera Calidad". Clean advertising poster layout, NO phone numbers, NO social media icons, NO website.`,
      aspect: 'ASPECT_9_16',
      speed: 'QUALITY',
      file: '6_Flyer_2_Carnes_y_Cortes_Selectos.png'
    },
    {
      prompt: `Commercial advertising promotional poster flyer for "${brand}". Theme: Distribución de Víveres y Alimentos al Mayor. High-volume modern wholesale market warehouse with organized food supplies, grains, dairy, and farm goods on clean wooden pallets. Bright commercial lighting. Bold typography headline "DISTRIBUCION AL MAYOR Y DETAL", subheadline "Los Mejores Precios para tu Negocio". Clean advertising layout, NO phone numbers, NO social media icons, NO website.`,
      aspect: 'ASPECT_9_16',
      speed: 'QUALITY',
      file: '7_Flyer_3_Viveres_y_Distribucion_Mayor.png'
    },
    {
      prompt: `Commercial advertising promotional poster flyer for "${brand}". Theme: Lácteos Artesanales y Mantequilla del Campo. Fresh farm milk glass bottles, artisan cheeses, fresh butter, and dairy products surrounded by green rolling pastures and cows in the distance. Morning sun golden hour lighting. Bold typography headline "LACTEOS 100% ARTESANALES", subheadline "Puro Sabor de la Finca". Clean advertising poster layout, NO phone numbers, NO social media icons, NO website.`,
      aspect: 'ASPECT_9_16',
      speed: 'QUALITY',
      file: '8_Flyer_4_Lacteos_y_Mantequilla.png'
    },
    {
      prompt: `Commercial advertising promotional poster flyer for "${brand}". Theme: Gran Inauguración y Surtido Total Llanero. Grand celebration showcase featuring the full range of products: meats, cheeses, deli, and farm provisions. Festive gold and green ribbons, celebratory atmosphere, modern graphic composition. Bold typography headline "SURTIDO TOTAL PARA TU HOGAR", subheadline "Del Campo Venezolano a tu Hogar". Clean commercial advertising layout, NO phone numbers, NO social media icons, NO website.`,
      aspect: 'ASPECT_9_16',
      speed: 'QUALITY',
      file: '9_Flyer_5_Surtido_Total_del_Campo.png'
    }
  ];

  console.log(`\n======================================================`);
  console.log(`  GENERANDO PILOTO: ${brand}`);
  console.log(`  4 Logos (TURBO) + 5 Flyers (QUALITY)`);
  console.log(`  Destino: ${desktopDir}`);
  console.log(`======================================================\n`);

  for (const t of [...logoTasks, ...flyerTasks]) {
    try {
      await generateAndSave(t.prompt, t.aspect, t.speed, t.file);
      await new Promise(r => setTimeout(r, 2000));
    } catch (e) {
      console.error(`Error generando ${t.file}:`, e.message);
    }
  }

  console.log(`\n🎉 ¡PILOTO COMPLETADO CON ÉXITO! Revisa la carpeta: ${desktopDir}\n`);
}

run();
