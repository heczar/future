const fs = require('fs');
const env = fs.readFileSync('C:/Users/pc/.gemini/antigravity/scratch/futura/.env', 'utf8');
const key = env.match(/IDEOGRAM_API_KEY=([^\r\n]+)/)[1].trim();

async function testUpload() {
  const photoPath = 'C:/Users/pc/.gemini/antigravity/scratch/futura/public/taller/hector_mora_all_access.jpg';
  const fileBytes = fs.readFileSync(photoPath);
  const blob = new Blob([fileBytes], { type: 'image/jpeg' });

  const formData = new FormData();
  formData.append('prompt', 'A world-class luxury commercial advertising master poster for TALLER SPE by FutureMarketing Consult. In the upper center, majestic modern headline reads: "APRENDE MARKETING DE QUIEN PRODUCE EN LAS GRANDES LIGAS". In the middle, prominently feature the two people from the source image backstage at the concert festival with cinematic VIP atmosphere, sharp volumetric stage lighting, golden amber and cyan neon glow, cyber glassmorphism badges reading "MASTERCLASS SPE 2026" and "TS FOOD BARCELONA 26 NOV". In the bottom, a sleek executive call to action card: "SOLO 8 MARCAS VIP RESERVA TU CUPO". Behance award-winning graphic design, immaculate typography, 8k resolution commercial agency advertising campaign.');
  formData.append('images', blob, 'hector_mora.jpg');
  formData.append('aspect_ratio', '4x5');

  console.log('Sending multipart request to Ideogram v2 auto...');
  const res = await fetch('https://api.ideogram.ai/v2/image/generate/auto', {
    method: 'POST',
    headers: {
      'Api-Key': key
    },
    body: formData
  });

  console.log('Status:', res.status);
  const data = await res.json();
  console.log('Response:', JSON.stringify(data, null, 2).slice(0, 800));
}

testUpload().catch(console.error);
