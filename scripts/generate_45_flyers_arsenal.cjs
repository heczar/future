const fs = require('fs');
const path = require('path');

const env = fs.readFileSync('C:/Users/pc/.gemini/antigravity/scratch/futura/.env', 'utf8');
const key = env.match(/IDEOGRAM_API_KEY=([^\r\n]+)/)[1].trim();

const targetDir = 'C:/Users/pc/Desktop/ARSENAL_45_FLYERS_TALLER_SPE';
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const photosDir = 'C:/Users/pc/.gemini/antigravity/scratch/futura/public/taller';

// Copy the first 10 existing high quality ones
const vol1Dir = 'C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE';
const vol2Dir = 'C:/Users/pc/Desktop/CAMPANA_PROMO_TALLER_SPE_VOL2';

const existingMap = [
  { src: path.join(vol1Dir, '01_PROMO_AUTORIDAD_GRANDES_LIGAS.png'), dest: 'FLYER_01_AUTORIDAD_MORA_ALL_ACCESS.png' },
  { src: path.join(vol1Dir, '02_PROMO_INTELIGENCIA_ARTIFICIAL_EN_VIVO.png'), dest: 'FLYER_02_IA_FUTURA_CONSOLA_TECNICA.png' },
  { src: path.join(vol1Dir, '03_PROMO_EL_ALGORITMO_2026.png'), dest: 'FLYER_03_ALGORITMO_FORMATOS_QUE_VENDEN.png' },
  { src: path.join(vol1Dir, '04_PROMO_GRANDES_MARCAS_Y_VENTAS.png'), dest: 'FLYER_04_MARCAS_POLAR_HARINA_PAN.png' },
  { src: path.join(vol1Dir, '05_PROMO_ULTIMOS_CUPOS_SALA_VIP.png'), dest: 'FLYER_05_URGENCIA_TARIMA_MONUMENTAL.png' },
  { src: path.join(vol2Dir, '06_PROMO_MAGNETISMO_Y_SHOW_EN_VIVO.png'), dest: 'FLYER_06_MAGNETISMO_SHOW_EN_VIVO.png' },
  { src: path.join(vol2Dir, '07_PROMO_NETWORKING_Y_ALIANZAS.png'), dest: 'FLYER_07_NETWORKING_ARTISTAS_PLAYA.png' },
  { src: path.join(vol2Dir, '08_PROMO_PRODUCCION_AUDIOVISUAL_PRO.png'), dest: 'FLYER_08_PRODUCCION_AUDIOVISUAL_PRO.png' },
  { src: path.join(vol2Dir, '09_PROMO_SISTEMA_Y_EQUIPO_DE_VENTAS.png'), dest: 'FLYER_09_SISTEMA_EQUIPO_ALTO_IMPACTO.png' },
  { src: path.join(vol2Dir, '10_PROMO_CIERRA_EL_ANO_FACTURANDO.png'), dest: 'FLYER_10_CIERRA_EL_ANO_FACTURANDO.png' }
];

console.log('--- COPIANDO PRIMEROS 10 FLYERS MAESTROS ---');
for (const item of existingMap) {
  if (fs.existsSync(item.src)) {
    const destPath = path.join(targetDir, item.dest);
    fs.copyFileSync(item.src, destPath);
    // Also jpg copy
    fs.copyFileSync(item.src, destPath.replace('.png', '.jpg'));
    console.log(`✓ Copiado: ${item.dest}`);
  }
}

// 35 NEW PROMOS (11 to 45)
const NEW_PROMOS = [
  // BLOQUE A: AUTORIDAD & GRANDES LIGAS (11-14)
  {
    num: 11,
    photo: 'hector_mora_all_access.jpg',
    filename: 'FLYER_11_EL_MARKETING_QUE_NO_TE_ENSENAN_EN_LA_UNIVERSIDAD',
    prompt: 'A bold luxury commercial poster for TALLER SPE by FutureMarketing Consult. Prominently feature the two men from the source image backstage in dark VIP area with glowing neon amber frames. Upper title reads: "EL MARKETING QUE NO TE ENSEÑAN EN LA UNIVERSIDAD". Center badge: "EXPERIENCIA REAL EN GRANDES LIGAS". Lower footer: "26 NOVIEMBRE · TS FOOD BARCELONA · AUDITORÍA VIP". Pristine typography, 8k resolution.'
  },
  {
    num: 12,
    photo: 'hector_artistas_playa.jpg',
    filename: 'FLYER_12_COMO_POSICIONAR_TU_MARCA_CON_AUTORIDAD',
    prompt: 'An ultra-luxury editorial commercial flyer. Prominently feature the two men from the source image at the beach lounge with sunglasses and summer hat, surrounded by golden sunset atmospheric glow. Header: "CÓMO POSICIONAR TU MARCA CON AUTORIDAD TOTAL". Badge: "RELACIONES PÚBLICAS & ALIANZAS ESTRATÉGICAS". Footer: "TALLER SPE · TS FOOD BARCELONA · SOLO 8 MARCAS". Immaculate design, 8k commercial quality.'
  },
  {
    num: 13,
    photo: 'hector_mora_all_access.jpg',
    filename: 'FLYER_13_DE_CERO_A_PRODUCCIONES_INTERNACIONALES',
    prompt: 'A prestigious commercial advertising poster. Feature the two people from the source image with deep cyan and electric gold stage backlight and holographic badges. Top text: "DE CERO A PRODUCCIONES INTERNACIONALES: EL MÉTODO SPE". Center badge: "HÉCTOR SALAZAR · CEO FUTUREMARKETING CONSULT". Bottom: "MIÉRCOLES 26 DE NOVIEMBRE · TS FOOD BARCELONA". Award-winning graphic layout.'
  },
  {
    num: 14,
    photo: 'hector_stage.jpg',
    filename: 'FLYER_14_EL_PODER_DE_UN_EVENTO_INOLVIDABLE',
    prompt: 'A massive concert stage commercial advertising poster. Feature the man from the source image at the concert stage with bright stadium spotlights and night sky haze. Bold headline: "EL PODER DE UN EVENTO INOLVIDABLE: MARKETING EXPERIENCIAL". Center badge: "TALLER SPE". Lower card: "26 NOV TS FOOD BARCELONA · RESERVA TU LUGAR". 8k resolution.'
  },

  // BLOQUE B: INTELIGENCIA ARTIFICIAL & FUTURA A.I. (15-18)
  {
    num: 15,
    photo: 'hector_consola_backstage.jpg',
    filename: 'FLYER_15_LA_REVOLUCION_DE_FUTURA_AI_EN_TU_EMPRESA',
    prompt: 'A high-tech sci-fi advertising poster for FUTURA A.I. Feature the man working at the audio/lighting console laptop from the source image surrounded by glowing cyan holographic HUD displays and neural network nodes. Headline: "LA REVOLUCIÓN DE FUTURA A.I. EN TU EMPRESA". Subtext badge: "CREA ANUNCIOS EN 30 SEGUNDOS". Lower: "DEMO EN VIVO · 26 NOVIEMBRE TS FOOD BARCELONA". High-end agency aesthetic.'
  },
  {
    num: 16,
    photo: 'hector_trabajando.jpg',
    filename: 'FLYER_16_AUTOMATIZA_TUS_VENTAS_SIN_COMPLICACIONES',
    prompt: 'A sleek modern corporate tech flyer. Feature the professional from the source image working intently at his computer station, elevated with glowing blue glassmorphism cards and automated sales graphs. Headline: "AUTOMATIZA TUS VENTAS Y DISEÑO SIN COMPLICACIONES". Center badge: "SISTEMAS INTELIGENTES". Footer: "TALLER SPE · 26 NOV TS FOOD · SOLO 8 CUPOS VIP". Studio quality, 8k.'
  },
  {
    num: 17,
    photo: 'hector_consola_backstage.jpg',
    filename: 'FLYER_17_DEJA_DE_PERDER_CLIENTES_POR_LENTITUD',
    prompt: 'An energetic commercial advertising poster. Feature the technical operator from the source image with electric violet and cyan laser lighting. Top headline: "DEJA DE PERDER CLIENTES POR LENTITUD: PUBLICIDAD CON IA". Badge: "FUTURA A.I. · METODOLOGÍA SPE". Bottom: "MIÉRCOLES 26 NOV · TS FOOD BARCELONA · AUDITORÍA EN VIVO". 8k commercial quality.'
  },
  {
    num: 18,
    photo: 'hector_trabajando.jpg',
    filename: 'FLYER_18_TU_DEPARTAMENTO_DE_MARKETING_EN_UN_CLIC',
    prompt: 'A minimalist futuristic commercial flyer. Feature the man working at his desk from the source image with clean obsidian studio lighting and neon lime accents. Headline: "TU DEPARTAMENTO DE MARKETING EN UN SOLO CLIC". Badge: "FUTURA.COM.VE · TALLER SPE". Footer: "26 DE NOVIEMBRE · TS FOOD BARCELONA · CUPOS ESTRICTAMENTE LIMITADOS".'
  },

  // BLOQUE C: EL ALGORITMO 2026 & FORMATOS COMERCIALES (19-22)
  {
    num: 19,
    photo: 'hector_anzoategui_emprende.jpg',
    filename: 'FLYER_19_POR_QUE_TUS_POSTS_NO_VENDEN',
    prompt: 'A high-converting educational advertising poster. Feature the speaker pointing at the screen from the source image in an elite high-tech auditorium. Top text: "¿POR QUÉ TUS POSTS NO VENDEN? EL ALGORITMO 2026 EXPLICADO". Floating holographic feed analytics cards showing conversion metrics. Bottom: "TALLER SPE · 26 NOV TS FOOD BARCELONA · MESA VIP". Clean typography, 8k.'
  },
  {
    num: 20,
    photo: 'hector_future_marketing_clase.jpg',
    filename: 'FLYER_20_ANATOMIA_DE_UN_ANUNCIO_PERFECTO',
    prompt: 'An executive masterclass advertising flyer. Feature the instructor at the front of the classroom with audience from the source image in a luxury modern conference room. Headline: "ANATOMÍA DE UN ANUNCIO PERFECTO: HOOKS Y RETENCIÓN". Center badge: "FUTUREMARKETING CONSULT". Footer: "26 NOVIEMBRE · SEDE TS FOOD BARCELONA · SOLO 8 MARCAS". Immaculate design.'
  },
  {
    num: 21,
    photo: 'hector_capacitacion_formacion.jpg',
    filename: 'FLYER_21_EL_SECRETO_DEL_FEED_4_5_QUE_DUPLICA_VENTAS',
    prompt: 'A modern marketing masterclass poster. Feature the speaker in front of the workshop screen from the source image with vibrant magenta and cyan illumination. Headline: "EL SECRETO DEL FEED 4:5 QUE DUPLICA TUS VENTAS". Floating cards showing social media feed dimensions. Lower: "MASTERCLASS TALLER SPE · 26 NOV · TS FOOD BARCELONA". 8k.'
  },
  {
    num: 22,
    photo: 'hector_future_marketing_clase.jpg',
    filename: 'FLYER_22_METODOLOGIA_SPE_CIENCIA_DE_CONVERSION',
    prompt: 'A prestigious business flyer. Feature the instructor from the source image presenting to students with sleek curved holographic glass screen showing sales funnels. Headline: "METODOLOGÍA SPE: LA CIENCIA DETRÁS DE CADA VENTA". Footer: "MIÉRCOLES 26 DE NOVIEMBRE · TS FOOD BARCELONA · CUPOS LIMITADOS".'
  },

  // BLOQUE D: GRANDES MARCAS & ACTIVACIONES BTL (23-26)
  {
    num: 23,
    photo: 'hector_polar_marcas.jpg',
    filename: 'FLYER_23_EL_ARTE_DE_VENDER_SIN_PARECER_QUE_VENDES',
    prompt: 'A luxury brand activation commercial poster. Feature the team leader and hostesses with brand setup from the source image inside an ultra-luxury shopping plaza with golden chandelier lights. Headline: "EL ARTE DE VENDER SIN PARECER QUE VENDES: NEUROMARKETING". Subtext badge: "ACTIVACIONES DE CONSUMO MASIVO". Footer: "TALLER SPE · 26 NOV · TS FOOD BARCELONA". 8k commercial quality.'
  },
  {
    num: 24,
    photo: 'hector_polar_marcas.jpg',
    filename: 'FLYER_24_COMO_DOMINAR_EL_MERCADO_LOCAL',
    prompt: 'A high-impact commercial marketing flyer. Feature the group from the source image at the event activation with emerald green and gold ambient lighting. Headline: "CÓMO DOMINAR TU MERCADO LOCAL CON ESTRATEGIAS DE MARCA GIGANTE". Badge: "EXPERIENCIA POLAR LIGHT & PAN". Footer: "26 NOVIEMBRE TS FOOD BARCELONA · SOLO 8 CUPOS".'
  },
  {
    num: 25,
    photo: 'hector_evento.jpg',
    filename: 'FLYER_25_ACTIVACIONES_BTL_QUE_CONVIERTEN',
    prompt: 'An exciting event marketing advertising poster. Feature the event host from the source image in vibrant commercial event setting with stage lasers and party atmosphere. Headline: "ACTIVACIONES BTL QUE CONVIERTEN CURIOSOS EN COMPRADORES". Footer: "TALLER SPE · 26 NOV · TS FOOD BARCELONA · MESA VIP". 8k.'
  },
  {
    num: 26,
    photo: 'hector_polar_marcas.jpg',
    filename: 'FLYER_26_ELEVA_EL_VALOR_PERCIBIDO_DE_TU_NEGOCIO',
    prompt: 'A glamorous commercial flyer. Feature the team and director from the source image in luxury golden lighted venue. Headline: "ELEVA EL VALOR PERCIBIDO DE TU NEGOCIO: COBRA LO QUE VALES". Badge: "FUTUREMARKETING CONSULT". Footer: "MIÉRCOLES 26 NOVIEMBRE · TS FOOD BARCELONA · RESERVA TU CUPO".'
  },

  // BLOQUE E: SHOW, CARISMA & STORYTELLING (27-30)
  {
    num: 27,
    photo: 'hector_cantando_show.jpg',
    filename: 'FLYER_27_EL_MAGNETISMO_QUE_TU_MARCA_NECESITA',
    prompt: 'A dramatic live performance commercial poster. Feature the singer from the source image holding the microphone in golden concert lighting with crowd silhouettes and lens flares. Headline: "EL MAGNETISMO QUE TU MARCA NECESITA PARA DESTACAR". Subtext: "STORYTELLING EMOCIONAL & CONEXIÓN TOTAL". Footer: "TALLER SPE · 26 NOV · TS FOOD BARCELONA". 8k.'
  },
  {
    num: 28,
    photo: 'hector_cantando.jpg',
    filename: 'FLYER_28_PIERDE_EL_MIEDO_A_LA_CAMARA',
    prompt: 'An inspiring commercial advertising flyer. Feature the artist from the source image singing into the mic with passion under warm spotlights. Headline: "PIERDE EL MIEDO A LA CÁMARA Y LIDERA TU COMUNIDAD". Center badge: "PRESENCIA DE MARCA". Footer: "26 NOVIEMBRE · TS FOOD BARCELONA · AUDITORÍA PRIVADA".'
  },
  {
    num: 29,
    photo: 'hector_cantando_show.jpg',
    filename: 'FLYER_29_CONVIERTE_TU_MENSAJE_EN_UN_FENOMENO',
    prompt: 'An electric stadium concert advertising poster. Feature the performer from the source image with dynamic arena lasers and fireworks in the background. Headline: "CONVIERTE TU MENSAJE EN UN FENÓMENO MASIVO". Badge: "MASTERCLASS SPE 2026". Footer: "MIÉRCOLES 26 NOV · TS FOOD BARCELONA · SOLO 8 MARCAS VIP".'
  },
  {
    num: 30,
    photo: 'hector_artistas_playa.jpg',
    filename: 'FLYER_30_MARCA_PERSONAL_QUE_ABRE_PUERTAS',
    prompt: 'A sophisticated beach lounge commercial flyer. Feature the two men from the source image with summer hats and glasses in luxury tropical resort glow. Headline: "MARCA PERSONAL QUE ABRE PUERTAS DE ALTO NIVEL". Footer: "TALLER SPE · 26 NOV · TS FOOD BARCELONA · RESERVA TU LUGAR". 8k.'
  },

  // BLOQUE F: FESTIVALES & ESCENARIOS MASIVOS (31-34)
  {
    num: 31,
    photo: 'hector_tarima_masiva.jpg',
    filename: 'FLYER_31_LA_INGENIERIA_DETRAS_DE_LOS_GRANDES_EVENTOS',
    prompt: 'A monumental festival stage advertising poster. Feature the man with open arms in front of the huge concert stage from the source image under massive stadium lighting and night haze. Headline: "LA INGENIERÍA DETRÁS DE LOS GRANDES EVENTOS APLICADA A TU NEGOCIO". Footer: "TALLER SPE · 26 NOV · TS FOOD BARCELONA". 8k.'
  },
  {
    num: 32,
    photo: 'hector_stage.jpg',
    filename: 'FLYER_32_COMO_LLENAR_TU_NEGOCIO_COMO_UN_CONCIERTO',
    prompt: 'An explosive concert arena commercial flyer. Feature the event director from the source image on stage with crowd and lasers. Headline: "¿CÓMO LLENAR TU NEGOCIO COMO UN CONCIERTO? EL EMBUDO SPE". Badge: "FUTUREMARKETING CONSULT". Footer: "26 NOVIEMBRE · TS FOOD BARCELONA · SOLO 8 CUPOS".'
  },
  {
    num: 33,
    photo: 'hector_tarima_masiva.jpg',
    filename: 'FLYER_33_PIENSA_EN_GRANDE_ESCALA_EN_GRANDE',
    prompt: 'An awe-inspiring architectural festival poster. Feature the man in front of the massive stage backdrop from the source image illuminated by golden beams. Headline: "PIENSA EN GRANDE, ESCALA EN GRANDE: LA MESA EJECUTIVA SPE". Footer: "MIÉRCOLES 26 NOV · TS FOOD BARCELONA · CUPOS LIMITADOS".'
  },
  {
    num: 34,
    photo: 'hector_stage.jpg',
    filename: 'FLYER_34_LOGISTICA_Y_ESTRATEGIA_DE_IMPACTO',
    prompt: 'A dark cyber-luxury stage flyer. Feature the figure at the concert stage from the source image with deep blue and gold atmospheric spotlights. Headline: "LOGÍSTICA Y ESTRATEGIA: CADA DETALLE CUENTA". Footer: "TALLER SPE · 26 NOVIEMBRE · TS FOOD BARCELONA". 8k.'
  },

  // BLOQUE G: PRODUCCIÓN AUDIOVISUAL & CONTENIDO ÉPICO (35-38)
  {
    num: 35,
    photo: 'hector_produccion_audiovisual.jpg',
    filename: 'FLYER_35_DEJA_DE_GRABAR_VIDEOS_QUE_NADIE_MIRA',
    prompt: 'A high-end cinematic video production commercial poster. Feature the media crew with cameras and lights from the source image in dark studio setting with teal and amber backlights. Headline: "DEJA DE GRABAR VIDEOS QUE NADIE MIRA: DIRECCIÓN AUDIOVISUAL". Footer: "TALLER SPE · 26 NOV · TS FOOD BARCELONA · MESA VIP". 8k.'
  },
  {
    num: 36,
    photo: 'hector_produccion_audiovisual.jpg',
    filename: 'FLYER_36_LA_ILUMINACION_Y_EL_RITMO_QUE_VENDEN',
    prompt: 'A sleek film-studio commercial flyer. Feature the technical crew from the source image operating camera sliders and boom lights. Headline: "LA ILUMINACIÓN Y EL RITMO QUE VENDEN: METODOLOGÍA SPE". Footer: "26 NOVIEMBRE · TS FOOD BARCELONA · SOLO 8 MARCAS".'
  },
  {
    num: 37,
    photo: 'hector_evento.jpg',
    filename: 'FLYER_37_CONTENIDO_QUE_SE_HACE_VIRAL_CON_PROPOSITO',
    prompt: 'A vibrant multimedia event advertising flyer. Feature the presenter from the source image under colorful studio event lights. Headline: "CONTENIDO QUE SE HACE VIRAL CON PROPÓSITO COMERCIAL". Footer: "MIÉRCOLES 26 NOV · TS FOOD BARCELONA · RESERVA TU LUGAR". 8k.'
  },
  {
    num: 38,
    photo: 'hector_produccion_audiovisual.jpg',
    filename: 'FLYER_38_CALIDAD_DE_CINE_CON_TU_CELULAR',
    prompt: 'A modern creator studio commercial poster. Feature the media setup from the source image with clean neon violet and blue glow. Headline: "CALIDAD DE CINE PARA TU NEGOCIO: HERRAMIENTAS Y SECRETOS". Footer: "TALLER SPE · 26 NOV · TS FOOD BARCELONA". 8k.'
  },

  // BLOQUE H: EQUIPOS & ESCALABILIDAD (39-41)
  {
    num: 39,
    photo: 'hector_equipo_produccion_eventos.jpg',
    filename: 'FLYER_39_CONSTRUYE_UN_EQUIPO_QUE_FUNCIONE_SIN_TI',
    prompt: 'An executive corporate leadership advertising flyer. Feature the staff group from the source image in concert venue with dramatic overhead spotlights. Headline: "CONSTRUYE UN EQUIPO QUE FUNCIONE SIN TI: DELEGACIÓN EFECTIVA". Footer: "TALLER SPE · 26 NOVIEMBRE · TS FOOD BARCELONA · SOLO 8 MARCAS". 8k.'
  },
  {
    num: 40,
    photo: 'hector_capacitacion_formacion.jpg',
    filename: 'FLYER_40_SISTEMAS_OPERATIVOS_PARA_EMPRESAS_DIGITALES',
    prompt: 'A modern business summit poster. Feature the speaker in front of the workshop screen from the source image in clean corporate auditorium. Headline: "SISTEMAS OPERATIVOS PARA EMPRESAS DIGITALES EN ANZOÁTEGUI". Footer: "MIÉRCOLES 26 NOV · TS FOOD BARCELONA". 8k.'
  },
  {
    num: 41,
    photo: 'hector_equipo_produccion_eventos.jpg',
    filename: 'FLYER_41_DE_EMPRENDEDOR_A_EMPRESARIO_EL_SALTO_SPE',
    prompt: 'A prestigious business leadership flyer. Feature the team from the source image with clean obsidian and gold lighting. Headline: "DE EMPRENDEDOR A EMPRESARIO: EL SALTO ESTRATÉGICO SPE". Footer: "26 NOVIEMBRE · TS FOOD BARCELONA · MESA DIRECTIVA VIP". 8k.'
  },

  // BLOQUE I: URGENGIA TOTAL & CIERRE DE CUPOS (42-45)
  {
    num: 42,
    photo: 'hector_conferencia_marketing.jpg',
    filename: 'FLYER_42_SOLO_8_SILLAS_EN_LA_MESA_DIRECTIVA',
    prompt: 'An ultra-urgent, highly exclusive commercial advertising poster. Feature the keynote speaker from the source image under intense golden spotlight. Massive headline: "SOLO 8 SILLAS EN LA MESA DIRECTIVA: AUDITORÍA EN VIVO". Badge: "TALLER SPE · 26 NOVIEMBRE". Footer: "TS FOOD BARCELONA · ÚLTIMOS CUPOS DISPONIBLES". 8k.'
  },
  {
    num: 43,
    photo: 'hector_exponiendo.jpg',
    filename: 'FLYER_43_NO_TE_QUEDES_AFUERA_DEL_EVENTO_DEL_ANO',
    prompt: 'A dramatic high-urgency commercial flyer. Feature the keynote speaker gesturing with passion on stage from the source image. Top headline in gold: "NO TE QUEDES AFUERA DEL EVENTO DEL AÑO EN ANZOÁTEGUI". Center badge: "METODOLOGÍA SPE". Footer: "MIÉRCOLES 26 DE NOVIEMBRE · TS FOOD BARCELONA · CIERRE INMINENTE". 8k.'
  },
  {
    num: 44,
    photo: 'hector_conferencia_marketing.jpg',
    filename: 'FLYER_44_ESTA_MESA_TRANSFORMARA_TU_NEGOCIO',
    prompt: 'A show-stopping executive advertising poster. Feature the speaker on keynote stage from the source image with deep blue and amber cinematic backlights. Headline: "ESTA MESA TRANSFORMARÁ TU NEGOCIO: SAL CON TU PLAN LISTO". Footer: "26 NOV · SEDE TS FOOD BARCELONA · RESERVA TU LUGAR". 8k.'
  },
  {
    num: 45,
    photo: 'hector_tarima_masiva.jpg',
    filename: 'FLYER_45_ULTIMA_LLAMADA_EL_FUTURO_ES_HOY',
    prompt: 'A climactic, monumental campaign finale poster. Feature the man in front of the massive festival stage with open arms from the source image illuminated by brilliant golden fireworks and stadium beams. Massive top headline: "ÚLTIMA LLAMADA: EL FUTURO DE TU MARCA ES HOY". Center emblem: "MASTERCLASS TALLER SPE". Lower VIP plaque: "MIÉRCOLES 26 DE NOVIEMBRE · TS FOOD BARCELONA · SALA A PUNTO DE CERRAR". World-class commercial advertising masterpiece.'
  }
];

// Worker function with concurrency
async function processPromo(item) {
  const photoPath = path.join(photosDir, item.photo);
  if (!fs.existsSync(photoPath)) {
    console.error(`Photo not found for ${item.filename}: ${photoPath}`);
    return;
  }

  const outPng = path.join(targetDir, `${item.filename}.png`);
  const outJpg = path.join(targetDir, `${item.filename}.jpg`);

  if (fs.existsSync(outPng)) {
    console.log(`[${item.num}/45] Ya existe: ${item.filename}.png`);
    return;
  }

  console.log(`\n🚀 [${item.num}/45] Generando: "${item.filename}" con Ideogram API v2...`);
  const fileBytes = fs.readFileSync(photoPath);
  const blob = new Blob([fileBytes], { type: 'image/jpeg' });

  const formData = new FormData();
  formData.append('prompt', item.prompt);
  formData.append('images', blob, item.photo);
  formData.append('aspect_ratio', '4x5');

  const res = await fetch('https://api.ideogram.ai/v2/image/generate/auto', {
    method: 'POST',
    headers: { 'Api-Key': key },
    body: formData
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error(`❌ Error en flyer ${item.num}:`, res.status, errText);
    return;
  }

  const data = await res.json();
  const imgUrl = data?.data?.[0]?.url;
  if (!imgUrl) {
    console.error(`❌ No se recibió URL para flyer ${item.num}:`, data);
    return;
  }

  const imgRes = await fetch(imgUrl);
  const buf = await imgRes.arrayBuffer();
  fs.writeFileSync(outPng, Buffer.from(buf));
  fs.writeFileSync(outJpg, Buffer.from(buf));
  console.log(`✓ [${item.num}/45] Guardado exitosamente: ${item.filename}.png (${(buf.byteLength / 1024 / 1024).toFixed(2)} MB)`);
}

async function runQueue(concurrency = 2) {
  console.log('================================================================');
  console.log(`INICIANDO GENERACIÓN DEL ARSENAL DE 45 FLYERS CON IDEOGRAM API`);
  console.log(`Concurrencia: ${concurrency} descargas paralelas`);
  console.log('================================================================');

  let index = 0;
  async function worker() {
    while (index < NEW_PROMOS.length) {
      const item = NEW_PROMOS[index++];
      try {
        await processPromo(item);
      } catch (err) {
        console.error(`Error en worker procesando ${item.filename}:`, err);
      }
    }
  }

  const workers = [];
  for (let i = 0; i < concurrency; i++) {
    workers.push(worker());
  }

  await Promise.all(workers);

  console.log('\n================================================================');
  console.log('¡EL ARSENAL COMPLETO DE 45 FLYERS HA SIDO GENERADO Y GUARDADO!');
  console.log(`Carpeta en el Escritorio: ${targetDir}`);
  console.log('================================================================');
}

runQueue(2).catch(console.error);
