const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: 'C:/Users/pc/.gemini/antigravity/scratch/futura/.env' });

const ideogramKey = process.env.IDEOGRAM_API_KEY;
const outStory = 'C:/Users/pc/.gemini/antigravity/brain/fe84f68e-8b6b-42f0-a6d9-3a3a2f6e65f2/futura_pilot_story_promo.jpg';

// Master prompt for 9:16 Story Promo: FUTURA Plan Pilot - 25 Diseños x $10
const prompt = `A breathtaking 9:16 vertical commercial advertisement story for "FUTURA".
Theme: Futuristic AI Creative Design Agency Membership.
Layout and visual aesthetics:
- Background: Deep luxurious obsidian black and dark brushed titanium with glowing cyber amber, golden electric circuit lines, and volumetric cyan rim lighting.
- Top section: Glowing futuristic brand header: "FUTURA".
- Hero center: Massive, ultra-sharp 3D extruded metallic gold and chrome typography: "PLAN PILOT".
- Center visual elements: Floating holographic 3D design mockups, glowing geometric cubes, a levitating luxury smartphone showing vibrant commercial flyers, and starlight reflections.
- Prominent offer badge in bold glowing gold and white letters: "25 DISEÑOS PROFESIONALES" and a massive luxury golden price tag: "10$".
- Bottom call-to-action bar: "DISEÑA CON INTELIGENCIA ARTIFICIAL".
Octane 3D render, raytraced reflections, hyper-detailed commercial motion graphic style, 8k resolution, award-winning Behance advertising campaign.`;

async function generateStory() {
  console.log('--- Generating FUTURA Pilot Story Promo (9:16) with Ideogram V2 ---');
  try {
    const res = await fetch('https://api.ideogram.ai/generate', {
      method: 'POST',
      headers: {
        'Api-Key': ideogramKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_request: {
          prompt: prompt,
          aspect_ratio: 'ASPECT_9_16',
          model: 'V_2',
          magic_prompt_option: 'AUTO',
          style_type: 'DESIGN'
        }
      })
    });

    if (!res.ok) {
      const err = await res.text();
      console.error('Ideogram API Error:', res.status, err);
      return;
    }

    const data = await res.json();
    if (data.data && data.data[0] && data.data[0].url) {
      console.log('Story image generated, downloading from:', data.data[0].url);
      const imgRes = await fetch(data.data[0].url);
      const buffer = Buffer.from(await imgRes.arrayBuffer());
      fs.writeFileSync(outStory, buffer);
      console.log('SUCCESS: Saved FUTURA Pilot Story Promo to:', outStory);
    }
  } catch (e) {
    console.error('Generation failed:', e.message);
  }
}

generateStory();
