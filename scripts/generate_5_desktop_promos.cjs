const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const desktopDir = 'C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE';
if (!fs.existsSync(desktopDir)) {
  fs.mkdirSync(desktopDir, { recursive: true });
}

const photosDir = 'C:/Users/pc/.gemini/antigravity/scratch/futura/public/taller';

const W = 1080;
const H = 1350;

// Escape text for SVG
function esc(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const DESIGNS = [
  {
    id: 1,
    filename: '01_PROMO_AUTORIDAD_GRANDES_LIGAS.jpg',
    photo: 'hector_mora_all_access.jpg',
    colorHex: '#F59E0B', // Amber Gold
    accentHex: '#D97706',
    tag: 'AUTORIDAD & GRANDES ESCENARIOS',
    photoBadge: 'ALL ACCESS · EVENTOS INTERNACIONALES',
    headlinePre: '¿QUIÉN TE ENSEÑA MARKETING?',
    headlineMain: 'APRENDE DE QUIEN PRODUCE',
    headlineHighlight: 'EN LAS GRANDES LIGAS',
    subtext: 'No aprendas de gurús de salón. Aprende la ingeniería detrás de eventos masivos, marcas comerciales y producción de alto impacto.',
    highlightPill: 'HÉCTOR SALAZAR · CEO FUTUREMARKETING CONSULT & FOUNDER FUTURA A.I.',
    badge1: 'Conciertos Masivos',
    badge2: 'Artistas Top',
    badge3: 'Estrategia Real'
  },
  {
    id: 2,
    filename: '02_PROMO_INTELIGENCIA_ARTIFICIAL_EN_VIVO.jpg',
    photo: 'hector_consola_backstage.jpg',
    colorHex: '#06B6D4', // Cyber Cyan
    accentHex: '#0891B2',
    tag: 'FUTURA A.I. · DEMOSTRACIÓN EN VIVO',
    photoBadge: 'INGENIERÍA & CONTROL DE ALTO RENDIMIENTO',
    headlinePre: 'DESPÍDETE DE DISEÑADORES LENTOS',
    headlineMain: 'DISEÑA Y VENDE COMO UNA AGENCIA',
    headlineHighlight: 'DE $5,000 EN 30 SEGUNDOS',
    subtext: 'Verás en vivo cómo la Inteligencia Artificial genera campañas completas, copys magnéticos y anuncios de alta conversión sin tocar Photoshop.',
    highlightPill: 'TECNOLOGÍA PROPIA · FUTURA.COM.VE · DEMO EN TIEMPO REAL',
    badge1: 'Copys con IA',
    badge2: 'Anuncios 4:5',
    badge3: 'Cierre de Ventas'
  },
  {
    id: 3,
    filename: '03_PROMO_EL_ALGORITMO_2026.jpg',
    photo: 'hector_anzoategui_emprende.jpg',
    colorHex: '#EC4899', // Electric Magenta
    accentHex: '#DB2777',
    tag: 'ALGORITMO & FORMATOS DE ESCALA',
    photoBadge: 'CAPACITACIÓN A EMPRENDEDORES · CASOS REALES',
    headlinePre: 'DEJA DE QUEMAR TU PRESUPUESTO',
    headlineMain: 'EL NUEVO ALGORITMO 2026',
    headlineHighlight: 'PARA FACTURAR EN ANZOÁTEGUI',
    subtext: 'Hooks visuales, retención en 3 segundos y arquitectura de feeds que convierten usuarios distraídos en clientes que pagan.',
    highlightPill: 'METODOLOGÍA SPE · SISTEMA PROBADO · MÉTRICAS VALIDAS',
    badge1: 'Estructura 4:5',
    badge2: 'Ganchos Virales',
    badge3: 'Retención 80%'
  },
  {
    id: 4,
    filename: '04_PROMO_GRANDES_MARCAS_Y_VENTAS.jpg',
    photo: 'hector_polar_marcas.jpg',
    colorHex: '#10B981', // Emerald Green
    accentHex: '#059669',
    tag: 'ACTIVACIONES COMERCIALES & BTL',
    photoBadge: 'POLAR LIGHT · HARINA PAN · ACTIVACIONES',
    headlinePre: 'MARKETING QUE SÍ LLENA CAJA',
    headlineMain: 'CÓMO PIENSAN LAS MARCAS',
    headlineHighlight: 'QUE FACTURAN MILLONES',
    subtext: 'Estrategias de posicionamiento visual, neuromarketing sensorial y activaciones masivas adaptadas al presupuesto de tu negocio local.',
    highlightPill: 'EXPERIENCIA EN GRANDES MARCAS DE CONSUMO MASIVO',
    badge1: 'Activación BTL',
    badge2: 'Neuromarketing',
    badge3: 'Ticket Alto'
  },
  {
    id: 5,
    filename: '05_PROMO_ULTIMOS_CUPOS_SALA_VIP.jpg',
    photo: 'hector_tarima_masiva.jpg',
    colorHex: '#E11D48', // Crimson Red Urgency
    accentHex: '#BE123C',
    tag: 'SALA EJECUTIVA VIP · CUPOS LIMITADOS',
    photoBadge: 'AUDITORÍA PRIVADA DE TU MARCA EN VIVO',
    headlinePre: 'SOLO 8 EMPRESAS EN MESA DIRECTIVA',
    headlineMain: 'ÚLTIMOS CUPOS DISPONIBLES',
    headlineHighlight: 'MIÉRCOLES 26 DE NOVIEMBRE',
    subtext: 'No es una conferencia multitudinaria aburrida. Te sientas con Héctor Salazar a auditar tu negocio y sales con tu plan estratégico listo.',
    highlightPill: 'SEDE TS FOOD · BARCELONA · AUDITORÍA DIRECTA',
    badge1: 'Mesa Exclusiva',
    badge2: 'Plan a la Medida',
    badge3: 'Cierre Inmediato'
  }
];

async function generateAll() {
  console.log('--- INICIANDO RENDERIZADO DE 5 PIEZAS PUBLICITARIAS DE ALTA CONVERSIÓN ---');
  
  for (const item of DESIGNS) {
    const photoPath = path.join(photosDir, item.photo);
    if (!fs.existsSync(photoPath)) {
      console.error(`Foto no encontrada: ${photoPath}`);
      continue;
    }

    console.log(`Renderizando diseño ${item.id}: ${item.filename}...`);

    // Prepare photo resized to 960x540 or suitable banner for top card
    const photoW = 980;
    const photoH = 500;
    const photoBuffer = await sharp(photoPath)
      .resize(photoW, photoH, { fit: 'cover', position: 'center' })
      .modulate({ brightness: 1.05, contrast: 1.15, saturation: 1.1 })
      .toBuffer();

    const photoBase64 = `data:image/jpeg;base64,${photoBuffer.toString('base64')}`;

    // SVG Overlay
    const svgOverlay = `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- Background Gradients -->
        <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="100%">
          <stop offset="0%" stop-color="#070A12" />
          <stop offset="50%" stop-color="#0B1020" />
          <stop offset="100%" stop-color="#030509" />
        </linearGradient>

        <linearGradient id="glowGrad" x1="0" y1="0" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${item.colorHex}" stop-opacity="0.8" />
          <stop offset="100%" stop-color="${item.accentHex}" stop-opacity="0.2" />
        </linearGradient>

        <linearGradient id="btnGrad" x1="0" y1="0" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${item.colorHex}" />
          <stop offset="100%" stop-color="${item.accentHex}" />
        </linearGradient>

        <linearGradient id="cardGrad" x1="0" y1="0" x2="0" y2="100%">
          <stop offset="0%" stop-color="#141B2D" stop-opacity="0.9" />
          <stop offset="100%" stop-color="#090E1A" stop-opacity="0.95" />
        </linearGradient>

        <linearGradient id="photoFade" x1="0" y1="60%" x2="0" y2="100%">
          <stop offset="0%" stop-color="#000000" stop-opacity="0" />
          <stop offset="100%" stop-color="#0B1020" stop-opacity="0.95" />
        </linearGradient>

        <!-- Filters -->
        <filter id="shadowBox" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#000000" flood-opacity="0.9" />
        </filter>
        <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="photoClip">
          <rect x="50" y="110" width="${photoW}" height="${photoH}" rx="24" ry="24" />
        </clipPath>
      </defs>

      <!-- Deep Midnight Canvas -->
      <rect width="${W}" height="${H}" fill="url(#bgGrad)" />

      <!-- Subtle Cyber Grid / Ambient Glow -->
      <circle cx="540" cy="200" r="450" fill="${item.colorHex}" opacity="0.08" filter="url(#neonGlow)" />
      <circle cx="1000" cy="1100" r="350" fill="${item.colorHex}" opacity="0.06" filter="url(#neonGlow)" />

      <!-- TOP HEADER BAR -->
      <g transform="translate(50, 45)">
        <!-- Brand Badge -->
        <rect x="0" y="0" width="460" height="42" rx="21" fill="#111827" stroke="${item.colorHex}" stroke-width="1.5" stroke-opacity="0.6" />
        <circle cx="20" cy="21" r="5" fill="${item.colorHex}" />
        <text x="35" y="27" fill="#FFFFFF" font-family="'Segoe UI', Roboto, sans-serif" font-weight="800" font-size="14" letter-spacing="1.5">FUTUREMARKETING CONSULT</text>
        
        <!-- Live Badge -->
        <g transform="translate(680, 0)">
          <rect x="0" y="0" width="300" height="42" rx="21" fill="url(#glowGrad)" />
          <text x="150" y="26" text-anchor="middle" fill="#FFFFFF" font-family="'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="13" letter-spacing="2">MASTERCLASS SPE · 2026</text>
        </g>
      </g>

      <!-- HERO PHOTO CARD (WITH RETAINED ASPECT & BORDER) -->
      <g filter="url(#shadowBox)">
        <!-- Photo Outer Border Glow -->
        <rect x="48" y="108" width="${photoW + 4}" height="${photoH + 4}" rx="26" ry="26" fill="none" stroke="${item.colorHex}" stroke-width="2" opacity="0.85" />
        
        <!-- Photo Element (embedded image) -->
        <g clip-path="url(#photoClip)">
          <image href="${photoBase64}" x="50" y="110" width="${photoW}" height="${photoH}" preserveAspectRatio="xMidYMid slice" />
          <!-- Inner Bottom Gradient Fade -->
          <rect x="50" y="110" width="${photoW}" height="${photoH}" fill="url(#photoFade)" />
        </g>

        <!-- Floating Badge on Photo -->
        <g transform="translate(80, 550)">
          <rect x="0" y="0" width="450" height="38" rx="10" fill="#030712" fill-opacity="0.9" stroke="${item.colorHex}" stroke-width="1.2" />
          <text x="20" y="24" fill="${item.colorHex}" font-family="'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="13" letter-spacing="1.2">★ ${esc(item.photoBadge)}</text>
        </g>
      </g>

      <!-- MIDDLE CONTENT SECTION: HOOK & VALUE -->
      <g transform="translate(50, 650)">
        <!-- Category Tag -->
        <rect x="0" y="0" width="360" height="34" rx="8" fill="#1F2937" stroke="${item.colorHex}" stroke-width="1" />
        <text x="16" y="22" fill="${item.colorHex}" font-family="'Segoe UI', Roboto, sans-serif" font-weight="800" font-size="12" letter-spacing="2">${esc(item.tag)}</text>

        <!-- Pre-headline -->
        <text x="0" y="70" fill="#9CA3AF" font-family="'Segoe UI', Roboto, sans-serif" font-weight="800" font-size="18" letter-spacing="3">${esc(item.headlinePre)}</text>

        <!-- Main Headline -->
        <text x="0" y="118" fill="#FFFFFF" font-family="'Segoe UI', Montserrat, Arial, sans-serif" font-weight="900" font-size="38" letter-spacing="0.5">${esc(item.headlineMain)}</text>
        
        <!-- Highlight Line with Glow -->
        <text x="0" y="165" fill="${item.colorHex}" font-family="'Segoe UI', Montserrat, Arial, sans-serif" font-weight="900" font-size="38" letter-spacing="0.5" filter="url(#neonGlow)">${esc(item.headlineHighlight)}</text>

        <!-- Explanatory Subtext (Clean & Punchy) -->
        <foreignObject x="0" y="195" width="980" height="85">
          <p xmlns="http://www.w3.org/1999/xhtml" style="color: #D1D5DB; font-family: 'Segoe UI', Roboto, sans-serif; font-size: 20px; line-height: 1.45; margin: 0; font-weight: 500;">
            ${esc(item.subtext)}
          </p>
        </foreignObject>

        <!-- 3 Feature Chips -->
        <g transform="translate(0, 290)">
          <g transform="translate(0, 0)">
            <rect x="0" y="0" width="300" height="42" rx="10" fill="#111827" stroke="#374151" stroke-width="1" />
            <circle cx="22" cy="21" r="5" fill="${item.colorHex}" />
            <text x="38" y="27" fill="#F3F4F6" font-family="'Segoe UI', Roboto, sans-serif" font-weight="700" font-size="15">${esc(item.badge1)}</text>
          </g>
          <g transform="translate(320, 0)">
            <rect x="0" y="0" width="300" height="42" rx="10" fill="#111827" stroke="#374151" stroke-width="1" />
            <circle cx="22" cy="21" r="5" fill="${item.colorHex}" />
            <text x="38" y="27" fill="#F3F4F6" font-family="'Segoe UI', Roboto, sans-serif" font-weight="700" font-size="15">${esc(item.badge2)}</text>
          </g>
          <g transform="translate(640, 0)">
            <rect x="0" y="0" width="340" height="42" rx="10" fill="#111827" stroke="#374151" stroke-width="1" />
            <circle cx="22" cy="21" r="5" fill="${item.colorHex}" />
            <text x="38" y="27" fill="#F3F4F6" font-family="'Segoe UI', Roboto, sans-serif" font-weight="700" font-size="15">${esc(item.badge3)}</text>
          </g>
        </g>
      </g>

      <!-- LOWER EVENT CARD & CALL TO ACTION (CONVERSION ANCHOR) -->
      <g transform="translate(50, 1050)" filter="url(#shadowBox)">
        <!-- Card Frame -->
        <rect x="0" y="0" width="980" height="245" rx="20" fill="url(#cardGrad)" stroke="${item.colorHex}" stroke-width="1.8" stroke-opacity="0.8" />
        
        <!-- Top Details Strip -->
        <g transform="translate(30, 30)">
          <!-- Date Badge -->
          <g>
            <rect x="0" y="0" width="220" height="52" rx="12" fill="#1E293B" />
            <text x="20" y="24" fill="${item.colorHex}" font-family="'Segoe UI', Roboto, sans-serif" font-weight="800" font-size="12" letter-spacing="1">FECHA CONFIRMADA</text>
            <text x="20" y="44" fill="#FFFFFF" font-family="'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="17">MIÉ 26 NOV 2026</text>
          </g>

          <!-- Venue Badge -->
          <g transform="translate(240, 0)">
            <rect x="0" y="0" width="320" height="52" rx="12" fill="#1E293B" />
            <text x="20" y="24" fill="#94A3B8" font-family="'Segoe UI', Roboto, sans-serif" font-weight="800" font-size="12" letter-spacing="1">SEDE EXCLUSIVA</text>
            <text x="20" y="44" fill="#FFFFFF" font-family="'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="17">TS FOOD · BARCELONA</text>
          </g>

          <!-- Capacity Badge -->
          <g transform="translate(580, 0)">
            <rect x="0" y="0" width="340" height="52" rx="12" fill="#1E293B" stroke="${item.colorHex}" stroke-width="1" />
            <text x="20" y="24" fill="${item.colorHex}" font-family="'Segoe UI', Roboto, sans-serif" font-weight="800" font-size="12" letter-spacing="1">AFORO CONTROLADO</text>
            <text x="20" y="44" fill="#FFFFFF" font-family="'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="17">SOLO 8 MARCAS VIP</text>
          </g>
        </g>

        <!-- Big Magnetic CTA Button -->
        <g transform="translate(30, 105)">
          <rect x="0" y="0" width="920" height="74" rx="16" fill="url(#btnGrad)" filter="url(#shadowBox)" />
          <text x="460" y="45" text-anchor="middle" fill="#000000" font-family="'Segoe UI', Montserrat, Arial, sans-serif" font-weight="900" font-size="22" letter-spacing="1.5">
            RESERVAR CUPO VIP POR WHATSAPP &gt;&gt;
          </text>
        </g>

        <!-- Bottom Security / Verification Line -->
        <text x="490" y="215" text-anchor="middle" fill="#94A3B8" font-family="'Segoe UI', Roboto, sans-serif" font-weight="600" font-size="14" letter-spacing="1">
          🔒 Acceso oficial respaldado por FutureMarketing Consult · Info: futura.com.ve/taller-spe
        </text>
      </g>
    </svg>
    `;

    const outJpgPath = path.join(desktopDir, item.filename);
    const outPngPath = path.join(desktopDir, item.filename.replace('.jpg', '.png'));

    await sharp(Buffer.from(svgOverlay))
      .jpeg({ quality: 96 })
      .toFile(outJpgPath);

    await sharp(Buffer.from(svgOverlay))
      .png({ quality: 96 })
      .toFile(outPngPath);

    console.log(`✓ Generado exitosamente: ${outJpgPath}`);
  }

  console.log('\n--- LAS 5 PIEZAS FUERON GUARDADAS EN EL ESCRITORIO ---');
}

generateAll().catch(err => {
  console.error('Error generando flyers:', err);
  process.exit(1);
});
