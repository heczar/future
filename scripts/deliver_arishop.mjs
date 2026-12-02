import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const IDEOGRAM_API_KEY = (process.env.IDEOGRAM_API_KEY || '').trim();
const WHATCHIMP_API_KEY = (process.env.WHATCHIMP_API_KEY || '23786|3qkb0PUX4W5pYdvWJnCH6kb7RGq1NVOHyoXkop2vbe031d8d').trim();
const WHATCHIMP_PHONE_ID = (process.env.WHATCHIMP_PHONE_ID || '1260565310482666').trim();

const CLIENT_PHONE = '584248355564';
const CLIENT_NAME = 'Arianna';
const BRAND_NAME = 'ARI SHOP IMPORTACIONES';
const NICHE = 'Moda & Ropa Deportiva Femenina';

async function main() {
  console.log(`\n======================================================`);
  console.log(`🚀 GENERANDO Y ENTREGANDO FLYER OFICIAL A: ${BRAND_NAME}`);
  console.log(`📱 Cliente: ${CLIENT_NAME} (+${CLIENT_PHONE})`);
  console.log(`======================================================\n`);

  if (!IDEOGRAM_API_KEY) {
    throw new Error('IDEOGRAM_API_KEY no encontrada en .env');
  }

  const prompt = `Award-winning commercial advertising marketing poster flyer for "${BRAND_NAME}". Vertical 4:5 social media layout. Top 20% header has elegant modern advertising typography headline "ARI SHOP IMPORTACIONES" in crisp uppercase with clean spacing. Below header, modern sub-headline "NUEVA COLECCIÓN FITNESS & ACTIVEWEAR". In the center, ultra-detailed masterclass Hasselblad commercial studio photography of premium imported women athletic sportswear set (luxury seamless mauve rose and dark slate activewear set with high-waist sculpting leggings and matching athletic sports top), worn by an athletic female model, dramatic volumetric studio rim lighting, crisp fabric textures, luxury catalog aesthetic. Bottom area features a stylish promotional callout badge "IMPORTACIÓN EXCLUSIVA" and a modern call-to-action button "¡HAZ TU PEDIDO POR WHATSAPP!". 8K resolution, photorealistic, pristine typography, perfectly spelled words, zero distorted text.`;

  console.log(`🎨 Enviando orden a Ideogram v4 API Oficial (ASPECT_3_4 - 4:5)...`);
  
  const ideoRes = await fetch("https://api.ideogram.ai/v1/ideogram-v4/generate", {
    method: "POST",
    headers: {
      "Api-Key": IDEOGRAM_API_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      text_prompt: prompt,
      aspect_ratio: "ASPECT_3_4",
      rendering_speed: "TURBO"
    })
  });

  if (!ideoRes.ok) {
    const errText = await ideoRes.text();
    throw new Error(`Error Ideogram API (${ideoRes.status}): ${errText}`);
  }

  const ideoData = await ideoRes.json();
  const remoteImageUrl = ideoData?.data?.[0]?.url || ideoData?.data?.[0]?.image_url;

  if (!remoteImageUrl) {
    throw new Error('No se recibió URL de imagen de Ideogram v4');
  }

  console.log(`✅ Render completado con éxito: ${remoteImageUrl}`);

  // Descargar imagen
  console.log(`📥 Descargando archivo en alta resolución...`);
  const dlRes = await fetch(remoteImageUrl);
  const ab = await dlRes.arrayBuffer();
  const buffer = Buffer.from(ab);

  // Guardar en el Escritorio
  const desktopPath = path.join('C:', 'Users', 'pc', 'Desktop', 'Flyer_Oficial_AriShop_Importaciones.jpg');
  fs.writeFileSync(desktopPath, buffer);
  console.log(`💾 Guardado localmente en Escritorio: ${desktopPath}`);

  // Actualizar base de datos de WhatsApp
  const dbPath = path.join(process.cwd(), 'data', 'whatsapp_ecosystem.json');
  if (fs.existsSync(dbPath)) {
    const raw = fs.readFileSync(dbPath, 'utf-8');
    const db = JSON.parse(raw);
    if (!db.users[CLIENT_PHONE]) {
      db.users[CLIENT_PHONE] = {
        phone: CLIENT_PHONE,
        name: CLIENT_NAME,
        clientRealName: CLIENT_NAME,
        brandName: BRAND_NAME,
        niche: NICHE,
        plan: 'FUTURA LITE',
        credits: 9,
        hasWebMembership: true,
        isVerified: true,
        creations: []
      };
    }
    db.users[CLIENT_PHONE].lastRenderUrl = remoteImageUrl;
    if (!db.users[CLIENT_PHONE].creations) db.users[CLIENT_PHONE].creations = [];
    db.users[CLIENT_PHONE].creations.unshift({
      id: `FLY-${Date.now()}`,
      url: remoteImageUrl,
      concept: `Flyer Colección Fitness - ${BRAND_NAME}`,
      createdAt: new Date().toISOString()
    });
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf-8');
    console.log(`✅ Base de datos actualizada con la pieza de ${BRAND_NAME}`);
  }

  // Redactar mensaje de entrega consultiva de Directora Creativa
  const deliveryCaption = 
    `✨ *¡Hola ${CLIENT_NAME}! Aquí tienes tu Flyer Oficial de ${BRAND_NAME} en Calidad 8K!* 🎯🔥\n\n` +
    `• *Marca:* ${BRAND_NAME}\n` +
    `• *Línea:* Nueva Colección Fitness & Ropa Deportiva Femenina Importada 🏋️‍♀️✨\n` +
    `• *Formato:* 4:5 Vertical Feed (Optimizado para máximo alcance en Instagram, Facebook y Estados de WhatsApp).\n` +
    `• *Acabado:* Fotografía publicitaria de estudio comercial de alta gama.\n\n` +
    `📥 *Enlace de descarga en máxima resolución:* \n${remoteImageUrl}\n\n` +
    `✍️ *Copy Sugerido para tu Publicación:* \n` +
    `🔥 *¡Llegó lo nuevo de ARI SHOP IMPORTACIONES!* ✨\n` +
    `Eleva tu entrenamiento con nuestros conjuntos deportivos seamless importados de máxima comodidad, ajuste perfecto y estilo exclusivo.\n\n` +
    `📲 *¡Escríbenos directamente a WhatsApp para ver modelos disponibles y hacer tu pedido!* 🚀\n\n` +
    `#AriShopImportaciones #ModaFitness #RopaDeportiva #Importaciones #OutfitDeportivo\n\n` +
    `──────────────────────────\n` +
    `🔄 *¿Deseas que ajustemos algún color, precio o detalle?* Solo dime qué corregir o envíame más fotos de tus prendas para seguir diseñando. ¡En FUTURA estamos para potenciar tu marca! 🚀🎨`;

  console.log(`📤 Despachando mensaje e imagen a WhatsApp (+${CLIENT_PHONE}) vía WhatChimp...`);
  
  const params = new URLSearchParams();
  params.append('apiToken', WHATCHIMP_API_KEY);
  params.append('phone_number_id', WHATCHIMP_PHONE_ID);
  params.append('phone_number', CLIENT_PHONE);
  params.append('message', deliveryCaption);
  params.append('media_url', remoteImageUrl);
  params.append('media_type', 'image');
  params.append('media_name', 'Flyer_AriShop_Importaciones.jpg');

  const waRes = await fetch('https://app.whatchimp.com/api/v1/whatsapp/send', {
    method: 'POST',
    body: params
  });

  const waData = await waRes.json();
  console.log(`\n[WHATCHIMP STATUS]:`, JSON.stringify(waData, null, 2));

  if (waData.status === '0' || waData.status === 0) {
    console.warn(`⚠️ WhatChimp con media falló, enviando como mensaje de texto con enlace directo...`);
    const textParams = new URLSearchParams();
    textParams.append('apiToken', WHATCHIMP_API_KEY);
    textParams.append('phone_number_id', WHATCHIMP_PHONE_ID);
    textParams.append('phone_number', CLIENT_PHONE);
    textParams.append('message', deliveryCaption);

    await fetch('https://app.whatchimp.com/api/v1/whatsapp/send', {
      method: 'POST',
      body: textParams
    });
    console.log(`✅ Texto de respaldo despachado con éxito.`);
  } else {
    console.log(`🎉 ¡Pieza publicitaria e imagen despachadas exitosamente a Arianna en WhatsApp!`);
  }
}

main().catch(err => {
  console.error('❌ ERROR:', err);
  process.exit(1);
});
