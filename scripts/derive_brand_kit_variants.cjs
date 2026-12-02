const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function deriveBrandKit() {
  const baseDir = path.join(process.env.USERPROFILE || 'C:\\Users\\pc', 'Desktop', 'Muestra_Llano_Market');
  const outputDir = path.join(baseDir, 'Variantes_BrandKit_Derivadas');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const masterLogoPath = path.join(baseDir, '1_Logo_Propuesta_1_Toro_y_Sol_Llanero.png');
  if (!fs.existsSync(masterLogoPath)) {
    console.error('Master logo not found at:', masterLogoPath);
    return;
  }

  console.log('🖼️ Procesando derivación determinista del Brand Kit (0 tokens IA, 100% fiel al logo aprobado)...');

  // 1. Cargar imagen master
  const image = sharp(masterLogoPath);
  const { width, height } = await image.metadata();

  // 2. Generar versión con Fondo Transparente (Chroma Key de Blancos Inteligente)
  // Convertimos a raw RGBA para remover el fondo blanco (#ffffff y tonos muy claros)
  const rawBuffer = await image.ensureAlpha().raw().toBuffer();
  const transparentBuffer = Buffer.from(rawBuffer);

  for (let i = 0; i < transparentBuffer.length; i += 4) {
    const r = transparentBuffer[i];
    const g = transparentBuffer[i + 1];
    const b = transparentBuffer[i + 2];
    
    // Si es blanco o casi blanco (fondo puro)
    if (r > 245 && g > 245 && b > 245) {
      transparentBuffer[i + 3] = 0; // Transparente total
    } else if (r > 230 && g > 230 && b > 230) {
      // Suavizado de bordes (antialiasing)
      const diff = 245 - Math.min(r, Math.min(g, b));
      transparentBuffer[i + 3] = Math.min(255, Math.floor((diff / 15) * 255));
    }
  }

  const transparentPngPath = path.join(outputDir, '1_Variante_Transparente_PNG.png');
  await sharp(transparentBuffer, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(transparentPngPath);
  console.log('✅ 1. Variante Transparente PNG creada:', transparentPngPath);

  // 3. Variante Modo Oscuro (Sobre fondo Azul Noche / Slate #0f172a)
  const darkModePath = path.join(outputDir, '2_Variante_Modo_Oscuro_Navy.png');
  const darkBackground = await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 15, g: 23, b: 42, alpha: 1 } // #0f172a
    }
  }).png().toBuffer();

  await sharp(darkBackground)
    .composite([{ input: transparentPngPath, top: 0, left: 0 }])
    .png()
    .toFile(darkModePath);
  console.log('✅ 2. Variante Modo Oscuro creada:', darkModePath);

  // 4. Variante Emblema Circular (Badge)
  const circularEmblemPath = path.join(outputDir, '3_Variante_Emblema_Circular.png');
  const circleSize = Math.min(width, height);
  const circleSvg = Buffer.from(`
    <svg width="${circleSize}" height="${circleSize}">
      <circle cx="${circleSize/2}" cy="${circleSize/2}" r="${(circleSize/2) - 10}" fill="#0f172a" stroke="#d97706" stroke-width="20"/>
    </svg>
  `);

  const innerLogo = await sharp(transparentPngPath)
    .resize(Math.floor(circleSize * 0.7), Math.floor(circleSize * 0.7), { fit: 'inside' })
    .toBuffer();

  const circleBase = await sharp(circleSvg).png().toBuffer();

  await sharp(circleBase)
    .composite([{
      input: innerLogo,
      gravity: 'centre'
    }])
    .png()
    .toFile(circularEmblemPath);
  console.log('✅ 3. Variante Emblema Circular creada:', circularEmblemPath);

  // 5. Variante Horizontal Header (3:1 aspect ratio para Navbar / Membrete)
  const headerWidth = 1200;
  const headerHeight = 400;
  const horizontalHeaderPath = path.join(outputDir, '4_Variante_Horizontal_Header.png');

  const scaledLogo = await sharp(transparentPngPath)
    .resize(null, Math.floor(headerHeight * 0.75), { fit: 'inside' })
    .toBuffer();

  const headerBg = await sharp({
    create: {
      width: headerWidth,
      height: headerHeight,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 0 } // Transparente
    }
  }).png().toBuffer();

  await sharp(headerBg)
    .composite([{
      input: scaledLogo,
      gravity: 'centre'
    }])
    .png()
    .toFile(horizontalHeaderPath);
  console.log('✅ 4. Variante Horizontal Header creada:', horizontalHeaderPath);

  console.log('\n🎉 ¡TODAS LAS VARIANTES DEL BRAND KIT DERIVADAS CON ÉXITO SIN LLAMADAS EXTRA A LA IA!\n');
}

deriveBrandKit().catch(console.error);
