const fs = require('fs');
const path = require('path');
require('dotenv').config();

const key = process.env.IDEOGRAM_API_KEY;

async function generateProperLogo() {
  const desktopDir = path.join(process.env.USERPROFILE || 'C:\\Users\\pc', 'Desktop');

  const text_prompt = 'Bold modern corporate 2D flat vector branding logo for "Juventud ANZOÁTEGUI". Centered on a solid pure black background #000000. Top line: The wordmark "Juventud" in large, bold, clean geometric sans-serif typography in solid white. Directly below, centered: The word "ANZOÁTEGUI" in uppercase modern sans-serif with a stylized modern geometric triangular delta / arrow icon integrated into the lockup. Tight, balanced, centered graphic design composition, perfectly framed, razor sharp edges, vector logo standard.';

  console.log('🚀 Generando logotipo centrado y profesional en 1:1 sobre fondo negro...');

  const res = await fetch('https://api.ideogram.ai/v1/ideogram-v4/generate', {
    method: 'POST',
    headers: { 'Api-Key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text_prompt,
      aspect_ratio: 'ASPECT_1_1',
      rendering_speed: 'TURBO'
    })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Error: ${res.status} ${err}`);
  }

  const data = await res.json();
  const url = data?.data?.[0]?.url;
  if (!url) throw new Error('No URL in response');

  const imgRes = await fetch(url);
  const buffer = Buffer.from(await imgRes.arrayBuffer());
  const outputPath = path.join(desktopDir, 'Logo_Juventud_Anzoategui_Oficial.png');
  fs.writeFileSync(outputPath, buffer);

  console.log('✅ Guardado en:', outputPath);
}

generateProperLogo().catch(console.error);
