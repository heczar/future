const fs = require('fs');
const path = require('path');

const env = fs.readFileSync('C:/Users/pc/.gemini/antigravity/scratch/futura/.env', 'utf8');
const key = env.match(/IDEOGRAM_API_KEY=([^\r\n]+)/)[1].trim();

const targetDir = 'C:/Users/pc/Desktop/CAPTACION_COMPANIAS_PATROCINIO_SPE';
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const sourcePdfDir = 'C:/Users/pc/.gemini/antigravity/scratch/futura/public/taller';

console.log('--- COPIANDO DOCUMENTOS PDF OFICIALES A LA CARPETA B2B ---');

const pdfsToCopy = [
  { src: 'DOSSIER_PATROCINIO_Y_EMPRESAS.pdf', dest: '01_DOSSIER_OFICIAL_PATROCINIO_Y_EMPRESAS.pdf' },
  { src: 'PRESENTACION_VENTA_INTERESADOS.pdf', dest: '02_PRESENTACION_EJECUTIVA_VENTA_B2B.pdf' },
  { src: 'CROQUIS_DISTRIBUCION_8_COMPANIAS.pdf', dest: '03_CROQUIS_DISTRIBUCION_8_COMPANIAS.pdf' },
  { src: 'GUIA_ASISTENTE_TALLER_SPE.pdf', dest: '04_GUIA_OFICIAL_DEL_PARTICIPANTE_SPE.pdf' },
  { src: 'FLYER_TALLER_SPE_26NOV.pdf', dest: '05_FLYER_DESCRIPTIVO_TALLER_SPE.pdf' }
];

for (const pdf of pdfsToCopy) {
  const s = path.join(sourcePdfDir, pdf.src);
  if (fs.existsSync(s)) {
    const d = path.join(targetDir, pdf.dest);
    fs.copyFileSync(s, d);
    console.log(`✓ Copiado PDF: ${pdf.dest}`);
  } else {
    console.warn(`No se encontró PDF: ${s}`);
  }
}

// 5 B2B Flyers tailored for corporate acquisition
const B2B_FLYERS = [
  {
    num: 1,
    outName: '01_FLYER_B2B_INVITACION_MARCAS_PATROCINANTES',
    prompt: 'An ultra-prestigious luxury corporate sponsorship advertising poster. In a modern dark obsidian executive boardroom with glowing gold architectural lighting. Bold crisp modern typography: At the top reads "CONVOCATORIA CORPORATIVA EXCLUSIVA". Prominent heroic headline reads: "POSICIONA TU MARCA ANTE LOS LÍDERES COMERCIALES DE ANZOÁTEGUI". Subtitle reads: "PATROCINIO OFICIAL & MESA DIRECTIVA · TALLER SPE". Center badge features an elegant gold pentagon crest. Bottom executive plaque reads: "MIÉRCOLES 26 DE NOVIEMBRE · TS FOOD BARCELONA · AUDITORÍA EMPRESARIAL INCLUIDA". Clean agency design standard, zero distortion, 8k resolution.'
  },
  {
    num: 2,
    outName: '02_FLYER_B2B_MESA_DIRECTIVA_8_COMPANIAS',
    prompt: 'A high-end executive B2B advertising flyer. In an elite corporate conference setting with luxury glass table and ambient cyan and gold lighting. Clean typography: Top headline reads: "SOLO 8 COMPAÑÍAS EN MESA DIRECTIVA". Center bold text: "AUDITORÍA COMERCIAL Y ESTRATÉGICA PARA TU EMPRESA". Badges: "FUTUREMARKETING CONSULT" and "SISTEMA PENTAGONAL DE EJECUCIÓN". Footer reads: "26 NOVIEMBRE · TS FOOD BARCELONA · POSTULA TU EMPRESA HOY". Professional commercial poster standard, immaculate layout, 8k.'
  },
  {
    num: 3,
    outName: '03_FLYER_B2B_ALIANZA_ESTRATEGICA_Y_ROI',
    prompt: 'A dynamic finance and business authority advertising poster. Sleek minimalist dark luxury aesthetic with golden volumetric light beams and holographic business growth graphs. Typographic hierarchy: Header reads "MAXIMIZA EL RETORNO DE TU INVERSIÓN PUBLICITARIA". Center title: "ALIANZA ESTRATÉGICA B2B · TALLER SPE 2026". Subtext: "ALCANCE MASIVO, POSICIONAMIENTO VIP Y RED DE EMPRESARIOS CLAVE". Bottom ribbon: "TS FOOD BARCELONA · 26 NOVIEMBRE · DOSSIER DE PATROCINIO DISPONIBLE". Behance award-winning graphic design, 8k.'
  },
  {
    num: 4,
    outName: '04_FLYER_B2B_TECNOLOGIA_FUTURA_AI_EMPRESAS',
    prompt: 'A futuristic corporate technology commercial flyer. High-tech executive command center with dark glassmorphism and glowing neon cyan data displays. Headline: "IMPLEMENTA INTELIGENCIA ARTIFICIAL EN TU EQUIPO DE VENTAS". Center badge: "FUTURA A.I. EMPRESARIAL". Subhead reads: "AUTOMATIZA DISEÑO, REDACCIÓN DE ANUNCIOS Y CAPTACIÓN DE CLIENTES". Lower card: "MASTERCLASS SPE · 26 NOV TS FOOD BARCELONA · ACCESO CORPORATIVO". 8k commercial quality.'
  },
  {
    num: 5,
    outName: '05_FLYER_B2B_PAQUETES_PATROCINIO_CORPORATIVO',
    prompt: 'A prestigious luxury sponsorship packages advertising flyer. Black and gold executive layout with 3D metallic shields representing sponsorship tiers. Headline: "PAQUETES DE PATROCINIO OFICIAL: ORO · PLATINO · ALIADO SPE". Badges highlight: "EXPOSICIÓN DE MARCA EN VIVO", "AUDITORÍA 1 A 1", "ACCESO A PLATAFORMA FUTURA". Lower bar: "MIÉRCOLES 26 DE NOVIEMBRE · TS FOOD BARCELONA · CUPOS B2B LIMITADOS". World-class commercial advertising layout, 8k.'
  }
];

async function generateB2BFlyers() {
  console.log('\n--- GENERANDO 5 FLYERS B2B DE CAPTACIÓN CORPORATIVA CON IDEOGRAM API ---');

  for (const item of B2B_FLYERS) {
    const outPng = path.join(targetDir, `${item.outName}.png`);
    const outJpg = path.join(targetDir, `${item.outName}.jpg`);

    if (fs.existsSync(outPng)) {
      console.log(`Ya existe: ${item.outName}`);
      continue;
    }

    console.log(`\n🎨 [${item.num}/5] Generando: "${item.outName}"...`);
    const res = await fetch('https://api.ideogram.ai/generate', {
      method: 'POST',
      headers: {
        'Api-Key': key,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_request: {
          prompt: item.prompt,
          aspect_ratio: 'ASPECT_3_4',
          model: 'V_2',
          magic_prompt_option: 'AUTO',
          style_type: 'DESIGN'
        }
      })
    });

    if (!res.ok) {
      const err = await res.text();
      console.error(`Error en flyer B2B ${item.num}:`, res.status, err);
      continue;
    }

    const data = await res.json();
    const url = data?.data?.[0]?.url;
    if (url) {
      const imgRes = await fetch(url);
      const buf = await imgRes.arrayBuffer();
      fs.writeFileSync(outPng, Buffer.from(buf));
      fs.writeFileSync(outJpg, Buffer.from(buf));
      console.log(`✓ [${item.num}/5] Guardado exitosamente: ${item.outName}.png (${(buf.byteLength / 1024 / 1024).toFixed(2)} MB)`);
    } else {
      console.error('No se recibió URL:', data);
    }
  }

  console.log('\n================================================================');
  console.log('¡TODOS LOS FLYERS B2B Y DOCUMENTOS PDF ESTÁN LISTOS!');
  console.log(`Ubicación: ${targetDir}`);
  console.log('================================================================');
}

generateB2BFlyers().catch(console.error);
