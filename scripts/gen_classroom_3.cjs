const fs = require('fs');
const env = fs.readFileSync('C:/Users/pc/.gemini/antigravity/scratch/futura/.env', 'utf8');
const key = env.match(/IDEOGRAM_API_KEY=([^\r\n]+)/)[1].trim();

async function genClassroom3() {
  const photoPath = 'C:/Users/pc/.gemini/antigravity/scratch/futura/public/taller/hector_future_marketing_clase.jpg';
  const fileBytes = fs.readFileSync(photoPath);
  const blob = new Blob([fileBytes], { type: 'image/jpeg' });

  const formData = new FormData();
  formData.append('prompt', 'A world-class luxury commercial advertising master poster for TALLER SPE by FutureMarketing Consult. Prominently feature the instructor from the source image teaching at the front of the classroom with presentation screen, elevated into a prestigious high-end modern corporate conference room with deep obsidian walls and electric violet and cyber cyan LED lighting. In the upper center, majestic modern headline reads: "EL NUEVO ALGORITMO 2026: FORMATOS QUE VENDEN". In the middle, sleek floating holographic data infographics showing 4:5 social media feed growth and sales funnels. Lower executive bar reads: "FUTUREMARKETING CONSULT · 26 NOVIEMBRE TS FOOD BARCELONA · SOLO 8 MARCAS VIP". Award-winning graphic design, immaculate typography, 8k commercial quality.');
  formData.append('images', blob, 'hector_clase.jpg');
  formData.append('aspect_ratio', '4x5');

  console.log('Generating Design 3 with FutureMarketing classroom photo...');
  const res = await fetch('https://api.ideogram.ai/v2/image/generate/auto', {
    method: 'POST',
    headers: { 'Api-Key': key },
    body: formData
  });

  const data = await res.json();
  const url = data?.data?.[0]?.url;
  if (!url) {
    console.error('Error in genClassroom3:', JSON.stringify(data));
    return;
  }

  console.log('Downloading image...');
  const imgRes = await fetch(url);
  const buf = await imgRes.arrayBuffer();
  fs.writeFileSync('C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE/03_PROMO_EL_ALGORITMO_2026.png', Buffer.from(buf));
  fs.writeFileSync('C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE/03_PROMO_EL_ALGORITMO_2026.jpg', Buffer.from(buf));
  console.log('✓ Design 03 (FutureMarketing Class) SAVED!');
}

genClassroom3().catch(console.error);
