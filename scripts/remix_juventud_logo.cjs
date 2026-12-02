const fs = require('fs');
const path = require('path');
require('dotenv').config();

const key = process.env.IDEOGRAM_API_KEY;
if (!key) {
  console.error('Error: No IDEOGRAM_API_KEY in environment');
  process.exit(1);
}

async function remixLogo() {
  const inputImagePath = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/.user_uploaded/media_1790870546706.png';
  if (!fs.existsSync(inputImagePath)) {
    console.error('Reference logo not found:', inputImagePath);
    return;
  }

  const fileBytes = fs.readFileSync(inputImagePath);
  const blob = new Blob([fileBytes], { type: 'image/png' });

  const text_prompt = 'Modern refined 2D vector corporate logo variation for "Juventud ANZOÁTEGUI". Inspired by the reference geometry: prominent stylized wordmark "Juventud" with connected modern letterforms in clean solid white, with "ANZOÁTEGUI" neatly aligned below featuring an updated sleek geometric arrow/delta emblem. Flat 2D minimalist branding on solid pure black background, razor-sharp vector execution.';

  console.log('🚀 Enviando imagen de referencia y prompt a Ideogram v4 Remix...');
  
  const formData = new FormData();
  formData.append('image', blob, 'reference_logo.png');
  formData.append('text_prompt', text_prompt);
  formData.append('rendering_speed', 'TURBO');

  const res = await fetch('https://api.ideogram.ai/v1/ideogram-v4/remix', {
    method: 'POST',
    headers: { 'Api-Key': key },
    body: formData
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Error en Remix: ${res.status} ${errText}`);
  }

  const data = await res.json();
  const url = data?.data?.[0]?.url;
  if (!url) throw new Error('No image URL in response');

  console.log('⬇️ Descargando nuevo logo generado por Remix...');
  const imgRes = await fetch(url);
  const buffer = Buffer.from(await imgRes.arrayBuffer());

  const desktopDir = path.join(process.env.USERPROFILE || 'C:\\Users\\pc', 'Desktop');
  const outputPath = path.join(desktopDir, 'Nuevo_Logo_Remix_Juventud_Anzoategui.png');
  fs.writeFileSync(outputPath, buffer);

  console.log(`✅ ¡Nuevo logo similar generado y guardado exitosamente en: ${outputPath}!`);
}

remixLogo().catch(console.error);
