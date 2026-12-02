const fs = require('fs');
const env = fs.readFileSync('C:/Users/pc/.gemini/antigravity/scratch/futura/.env', 'utf8');
const key = env.match(/IDEOGRAM_API_KEY=([^\r\n]+)/)[1].trim();

async function regen3() {
  const photoPath = 'C:/Users/pc/.gemini/antigravity/scratch/futura/public/taller/hector_anzoategui_emprende.jpg';
  const fileBytes = fs.readFileSync(photoPath);
  const blob = new Blob([fileBytes], { type: 'image/jpeg' });

  const formData = new FormData();
  formData.append('prompt', 'A high-impact commercial marketing masterclass advertising poster. Prominently feature the speaker from the source image pointing at the presentation projection screen showing social media feed dimensions, in an elite high-tech auditorium. In the upper center, majestic headline reads: "EL NUEVO ALGORITMO 2026: FORMATOS QUE CONVIERTEN". Floating holographic 4:5 social media cards and conversion funnels with cyan and magenta neon glow. In the lower third, clean crisp typography reads: "PONENTE: HÉCTOR SALAZAR · CEO FUTUREMARKETING CONSULT" and "FECHA: 26 NOV · TS FOOD BARCELONA · SOLO 8 MARCAS VIP". Award-winning advertising agency poster, immaculate typography, 8k resolution.');
  formData.append('images', blob, 'hector_anzoategui.jpg');
  formData.append('aspect_ratio', '4x5');

  console.log('Regenerating Design 3 with Ideogram API...');
  const res = await fetch('https://api.ideogram.ai/v2/image/generate/auto', {
    method: 'POST',
    headers: { 'Api-Key': key },
    body: formData
  });

  const data = await res.json();
  const url = data?.data?.[0]?.url;
  if (!url) {
    console.error('Error regen 3:', data);
    return;
  }

  const imgRes = await fetch(url);
  const buf = await imgRes.arrayBuffer();
  fs.writeFileSync('C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE/03_PROMO_EL_ALGORITMO_2026.png', Buffer.from(buf));
  fs.writeFileSync('C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE/03_PROMO_EL_ALGORITMO_2026.jpg', Buffer.from(buf));
  console.log('✓ Design 03 successfully regenerated and saved clean!');
}

regen3().catch(console.error);
