const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: 'C:/Users/pc/.gemini/antigravity/scratch/futura/.env' });

const ideogramKey = process.env.IDEOGRAM_API_KEY;
const outPath3 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_propuesta_3.jpg';
const outPath4 = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/semana_espacio_propuesta_4.jpg';

// Proposal 3: Only the main title "SEMANA MUNDIAL DEL ESPACIO", strictly no other text, no logos, no gibberish
const prompt3 = `Minimalist, clean, epic vertical 4:5 poster art.
Deep space with glowing nebulae in cyan and electric purple, bright stars, and the curved blue horizon of planet Earth at the bottom.
In the center, a hyper-detailed modern spacecraft rocket with glowing thruster trail ascending into space.
Only one single text element in the entire image, written in large bold white typography: "SEMANA MUNDIAL DEL ESPACIO".
Strictly no other words, no small text, no subtitles, no dates, no gibberish letters, no fake logos, no badges, no watermarks. Top 25% and bottom 20% are completely clean solid dark space.`;

// Proposal 4: A 100% clean cinematic background poster template with zero text/logos, perfect for custom typography and logo overlay
const prompt4 = `Professional vertical 4:5 cosmic event poster background template.
A breathtaking view of deep space cosmos: glowing violet, deep blue, and golden nebulae, planet Saturn with majestic glowing rings, planet Mars in the distance, and the glowing blue curve of Earth at the base. A gleaming futuristic spacecraft explorer rocket soaring upwards with brilliant orange thruster fire.
Completely clean composition with ample dark negative space in the upper third and lower third.
Strictly textless, zero text, no letters, no words, no logos, no icons, no badges, no watermark, pristine clean artwork ready for graphic design typography overlay.`;

async function generateBoth() {
  console.log('--- Generating Proposal 3 ---');
  try {
    const res3 = await fetch('https://api.ideogram.ai/generate', {
      method: 'POST',
      headers: {
        'Api-Key': ideogramKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_request: {
          prompt: prompt3,
          aspect_ratio: 'ASPECT_3_4',
          model: 'V_2',
          magic_prompt_option: 'OFF',
          style_type: 'DESIGN'
        }
      })
    });

    if (res3.ok) {
      const data3 = await res3.json();
      if (data3.data && data3.data[0] && data3.data[0].url) {
        const imgRes = await fetch(data3.data[0].url);
        const buffer = Buffer.from(await imgRes.arrayBuffer());
        fs.writeFileSync(outPath3, buffer);
        console.log('SUCCESS: Saved proposal 3 to', outPath3);
      }
    } else {
      console.warn('Error prop 3:', await res3.text());
    }
  } catch (e) {
    console.error('Prop 3 failed:', e.message);
  }

  console.log('--- Generating Proposal 4 ---');
  try {
    const res4 = await fetch('https://api.ideogram.ai/generate', {
      method: 'POST',
      headers: {
        'Api-Key': ideogramKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_request: {
          prompt: prompt4,
          aspect_ratio: 'ASPECT_3_4',
          model: 'V_2',
          magic_prompt_option: 'OFF',
          style_type: 'GENERAL'
        }
      })
    });

    if (res4.ok) {
      const data4 = await res4.json();
      if (data4.data && data4.data[0] && data4.data[0].url) {
        const imgRes = await fetch(data4.data[0].url);
        const buffer = Buffer.from(await imgRes.arrayBuffer());
        fs.writeFileSync(outPath4, buffer);
        console.log('SUCCESS: Saved proposal 4 to', outPath4);
      }
    } else {
      console.warn('Error prop 4:', await res4.text());
    }
  } catch (e) {
    console.error('Prop 4 failed:', e.message);
  }
}

generateBoth();
