/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * FUTURA INTELLIGENT DESIGNER ENGINE — 24 COMANDOS TÁCTICOS Y GUARDRAILS ANTI-IA
 * Motor central compartido (Frontend Studio + Backend API + WhatsApp LITE).
 *
 * Permite:
 * 1. Interpretar comandos explícitos (/infographic, /keepproduct, /christmasset, etc.).
 * 2. Autoseleccionar comandos inteligentes según la intención real del cliente
 *    cuando no escribe comandos "/" (Diseñador Inteligente Automático).
 * 3. Evitar alucinaciones típicas de IA (sellos inventados, ortografía rota,
 *    producto alterado, sombras irreales o exceso de texto).
 * 4. Detectar datos reales faltantes (precios, tallas, años) antes de renderizar.
 */

export type DesignCommandCategory = 'layout' | 'season' | 'quality';

export type DesignCommandId =
  // 1. Formatos y Estructuras
  | 'infographic'
  | 'stepbystep'
  | 'comparison'
  | 'pricecard'
  | 'featuremap'
  | 'sizechart'
  | 'howitworks'
  | 'faqcard'
  // 2. Fechas y Temporadas
  | 'christmasset'
  | 'mothersday'
  | 'blackfriday'
  | 'valentine'
  | 'summerscene'
  | 'rainyscene'
  | 'anniversary'
  | 'newyear'
  // 3. Calidad Anti-IA y Fidelidad de Marca
  | 'keepproduct'
  | 'nofakelabel'
  | 'brandcolors'
  | 'samefont'
  | 'lesstext'
  | 'fixspelling'
  | 'realshadow'
  | 'printready';

export interface DesignCommandSpec {
  id: DesignCommandId;
  slash: `/${DesignCommandId}`;
  category: DesignCommandCategory;
  categoryLabel: string;
  icon: string;
  titleEs: string;
  descriptionEs: string;
  aliases: string[];
  autoDetectRegex: RegExp;
  advisorGuidanceEs: string;
  promptDirectiveEn: string;
  negativeDirectiveEn?: string;
  requiresRealDataLabel?: string;
  recommendedAspectRatio?: '1:1' | '4:5' | '9:16' | '16:9';
}

export const DESIGN_COMMANDS: DesignCommandSpec[] = [
  // ─────────────────────────────────────────────────────────────────────────
  // A. FORMATOS Y ESTRUCTURAS VISUALES
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'infographic',
    slash: '/infographic',
    category: 'layout',
    categoryLabel: 'Estructura & Datos',
    icon: '📊',
    titleEs: 'Infografía de Producto',
    descriptionEs: 'Infografía limpia con los datos del producto.',
    aliases: ['infografia', 'infografía', 'info'],
    autoDetectRegex: /\b(?:infograf[ií]a|datos\s+del\s+producto|ficha\s+visual|resumen\s+visual)\b/i,
    advisorGuidanceEs: 'Estructura el diseño en 3-4 bloques de datos reales limpios, iconos vectoriales simples y jerarquía editorial sin recargar el lienzo.',
    promptDirectiveEn: 'Clean modern editorial product infographic poster layout with modular data cards, crisp thin divider lines, balanced whitespace, clear hierarchy highlighting real product benefits without clutter.',
    recommendedAspectRatio: '4:5'
  },
  {
    id: 'stepbystep',
    slash: '/stepbystep',
    category: 'layout',
    categoryLabel: 'Estructura & Datos',
    icon: '🪜',
    titleEs: 'Paso a Paso',
    descriptionEs: 'Paso a paso de cómo se usa.',
    aliases: ['step-by-step', 'pasoapaso', 'pasos', 'steps'],
    autoDetectRegex: /\b(?:paso\s+a\s+paso|c[oó]mo\s+se\s+usa|instrucciones\s+de\s+uso|gu[ií]a\s+r[aá]pida|step\s*by\s*step)\b/i,
    advisorGuidanceEs: 'Organiza exactamente 3 o 4 pasos numerados (1, 2, 3...) cortos y accionables de cómo usar el producto.',
    promptDirectiveEn: 'Clean sequential step-by-step visual guide composition with clearly numbered circular badges (1, 2, 3), directional flow spacing, and crisp visual demonstration panels.',
    recommendedAspectRatio: '4:5'
  },
  {
    id: 'comparison',
    slash: '/comparison',
    category: 'layout',
    categoryLabel: 'Estructura & Datos',
    icon: '⚖️',
    titleEs: 'Comparativa Honesta',
    descriptionEs: 'Comparación honesta con otra opción.',
    aliases: ['comparativa', 'compare', 'vs'],
    autoDetectRegex: /\b(?:comparaci[oó]n|comparativa|vs\b|versus|frente\s+a|diferencia\s+con|antes\s+y\s+despu[eé]s)\b/i,
    advisorGuidanceEs: 'Diseña una comparación honesta en 2 columnas equilibradas (Tu Opción vs. Opción Tradicional) basada en hechos verificables, sin ataques falsos.',
    promptDirectiveEn: 'Balanced two-column side-by-side editorial comparison poster layout with crisp vertical divider, clean check/dash indicators, honest factual contrast, zero visual noise.',
    recommendedAspectRatio: '4:5'
  },
  {
    id: 'pricecard',
    slash: '/pricecard',
    category: 'layout',
    categoryLabel: 'Estructura & Datos',
    icon: '🏷️',
    titleEs: 'Tarjeta de Precio',
    descriptionEs: 'Tarjeta de precio, clara y sin ruido.',
    aliases: ['price-card', 'preciocard', 'precio', 'tarifario'],
    autoDetectRegex: /\b(?:tarjeta\s+de\s+precio|lista\s+de\s+precios|precios?\s+visible|tarifa|cotizaci[oó]n\s+visual|price\s*card)\b/i,
    advisorGuidanceEs: 'Coloca el producto o plan protagonista con su precio real exacto en una tarjeta de alto contraste, sin adornos que distraigan.',
    promptDirectiveEn: 'Clean minimalist pricing showcase card layout: hero product focus on sleek surface, crisp high-contrast price callout badge, generous clean margin, zero background clutter.',
    requiresRealDataLabel: 'el precio exacto (en $ o Bs.) y qué incluye cada opción',
    recommendedAspectRatio: '4:5'
  },
  {
    id: 'featuremap',
    slash: '/featuremap',
    category: 'layout',
    categoryLabel: 'Estructura & Datos',
    icon: '📍',
    titleEs: 'Mapa de Características',
    descriptionEs: 'Las características señaladas sobre la foto.',
    aliases: ['feature-map', 'caracteristicas', 'anatonomia'],
    autoDetectRegex: /\b(?:caracter[ií]sticas\s+se[ñn]aladas|se[ñn]alar\s+partes|flechas\s+sobre\s+la\s+foto|feature\s*map|callouts?|anatom[ií]a\s+del\s+producto)\b/i,
    advisorGuidanceEs: 'Usa líneas señaladoras finas apuntando directo a partes reales de la foto del producto, con etiquetas de máximo 2-4 palabras cada una.',
    promptDirectiveEn: 'Studio hero product shot centered with generous clean surrounding margin, ultra-thin minimal pointer callout lines and small anchor dots pointing neatly to specific product features with ultra-short clean labels.',
    recommendedAspectRatio: '4:5'
  },
  {
    id: 'sizechart',
    slash: '/sizechart',
    category: 'layout',
    categoryLabel: 'Estructura & Datos',
    icon: '📏',
    titleEs: 'Tabla de Tallas / Medidas',
    descriptionEs: 'Tabla de tallas o medidas reales.',
    aliases: ['size-chart', 'tallas', 'medidas'],
    autoDetectRegex: /\b(?:tabla\s+de\s+tallas|gu[ií]a\s+de\s+tallas|medidas\s+reales|dimensiones|cm\b|pulgadas|size\s*chart)\b/i,
    advisorGuidanceEs: 'Respeta al milímetro las tallas y medidas reales proporcionadas por el cliente; nunca inventes centímetros ni equivalencias.',
    promptDirectiveEn: 'Clean structured commercial specification and dimension chart poster layout, crisp grid rows, scale silhouette beside structured alignment zone, pristine Swiss grid typography.',
    requiresRealDataLabel: 'las tallas y medidas reales exactas (ej. S/M/L en cm)',
    recommendedAspectRatio: '4:5'
  },
  {
    id: 'howitworks',
    slash: '/howitworks',
    category: 'layout',
    categoryLabel: 'Estructura & Datos',
    icon: '⚙️',
    titleEs: 'Cómo Funciona',
    descriptionEs: 'Explicación visual de cómo funciona.',
    aliases: ['how-it-works', 'comofunciona', 'proceso'],
    autoDetectRegex: /\b(?:c[oó]mo\s+funciona|explicaci[oó]n\s+visual|proceso\s+de\s+servicio|mec[aá]nica\s+visual|how\s+it\s+works)\b/i,
    advisorGuidanceEs: 'Explica el mecanismo o servicio en una secuencia visual simple de Entrada -> Proceso -> Resultado comprensible en 3 segundos.',
    promptDirectiveEn: 'Clear visual mechanism explainer graphic layout arranged in 3 connected stages (input, core action, final result) with minimalist editorial icons and clean visual flow.',
    recommendedAspectRatio: '4:5'
  },
  {
    id: 'faqcard',
    slash: '/faqcard',
    category: 'layout',
    categoryLabel: 'Estructura & Datos',
    icon: '💬',
    titleEs: 'Preguntas Frecuentes',
    descriptionEs: 'Las preguntas que más te hacen, respondidas.',
    aliases: ['faq-card', 'faq', 'preguntas'],
    autoDetectRegex: /\b(?:preguntas\s+frecuentes|dudas\s+comunes|faq|respuestas\s+r[aá]pidas)\b/i,
    advisorGuidanceEs: 'Incluye máximo 3 preguntas frecuentes reales con respuestas de 1 línea directa para no saturar la pieza.',
    promptDirectiveEn: 'Clean modern editorial FAQ card graphic layout with 3 cleanly separated rounded Q&A containers, strong visual typographic hierarchy, calm studio backdrop and zero noise.',
    requiresRealDataLabel: 'las 2 o 3 preguntas frecuentes clave con sus respuestas exactas',
    recommendedAspectRatio: '4:5'
  },

  // ─────────────────────────────────────────────────────────────────────────
  // B. FECHAS Y TEMPORADAS
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'christmasset',
    slash: '/christmasset',
    category: 'season',
    categoryLabel: 'Fechas & Temporadas',
    icon: '🎄',
    titleEs: 'Set Navideño',
    descriptionEs: 'Ambientado en navidad, sin perder tu marca.',
    aliases: ['christmas', 'navidad', 'navideno', 'navideño'],
    autoDetectRegex: /\b(?:navidad|navide[ñn][oa]|decembrin[oa]|christmas|xmas|nochebuena|santa)\b/i,
    advisorGuidanceEs: 'Ambientación navideña sofisticada (luces cálidas, pino sutil, destellos dorados) manteniendo el protagonismo de los colores y logo de tu marca.',
    promptDirectiveEn: 'Refined festive Christmas commercial studio staging with subtle warm pine sprigs, soft golden fairy light bokeh, architectural surfaces keeping the brand identity colors and hero product dominant — never cheesy clipart.',
    negativeDirectiveEn: 'cartoon Santa clipart, tacky red-green overload overpowering the brand palette'
  },
  {
    id: 'mothersday',
    slash: '/mothersday',
    category: 'season',
    categoryLabel: 'Fechas & Temporadas',
    icon: '💐',
    titleEs: 'Día de la Madre',
    descriptionEs: 'Día de la madre, tono cálido.',
    aliases: ['mothers-day', 'diadelamadre', 'madre', 'mama'],
    autoDetectRegex: /\b(?:d[ií]a\s+de\s+(?:la\s+)?madre[s]?|para\s+mam[aá]|mothers?\s*day)\b/i,
    advisorGuidanceEs: 'Estética cálida, emocional y elegante con luz suave dorada y detalles florales finos.',
    promptDirectiveEn: 'Warm heartfelt Mother’s Day commercial editorial photography, soft morning golden daylight, delicate fresh botanical floral accents, cream stone plinth and refined affectionate mood.',
  },
  {
    id: 'blackfriday',
    slash: '/blackfriday',
    category: 'season',
    categoryLabel: 'Fechas & Temporadas',
    icon: '🖤',
    titleEs: 'Black Friday',
    descriptionEs: 'Black Friday, con la oferta visible.',
    aliases: ['black-friday', 'cybermonday', 'cyber'],
    autoDetectRegex: /\b(?:black\s*friday|viernes\s+negro|cyber\s*monday|mega\s+oferta|descuento\s+especial)\b/i,
    advisorGuidanceEs: 'Estética de alto contraste oscuro/grafito con la oferta o porcentaje real claramente visible desde el primer segundo.',
    promptDirectiveEn: 'High-contrast luxury Black Friday commercial campaign poster backdrop, sleek matte obsidian dark pedestal, dramatic spotlighting carving crisp contrast around a clear focal offer callout zone.',
    requiresRealDataLabel: 'el porcentaje de descuento u oferta exacta de Black Friday'
  },
  {
    id: 'valentine',
    slash: '/valentine',
    category: 'season',
    categoryLabel: 'Fechas & Temporadas',
    icon: '❤️',
    titleEs: 'Amor y Amistad / Combo para Dos',
    descriptionEs: 'Amor y amistad, combo para dos.',
    aliases: ['valentines', 'sanvalentin', 'amoryamistad', 'pareja'],
    autoDetectRegex: /\b(?:san\s+valent[ií]n|amor\s+y\s+amistad|d[ií]a\s+de\s+los\s+enamorados|combo\s+para\s+dos|valentine)\b/i,
    advisorGuidanceEs: 'Presenta una escena pensada para compartir en pareja/dúo (2 unidades o combo) con acentos cálidos románticos elegantes.',
    promptDirectiveEn: 'Sophisticated Valentine and friendship duo commercial staging showing a paired combo arrangement for two, warm rose-crimson rim lighting on sleek travertine or satin podium, tasteful romantic atmosphere.',
  },
  {
    id: 'summerscene',
    slash: '/summerscene',
    category: 'season',
    categoryLabel: 'Fechas & Temporadas',
    icon: '☀️',
    titleEs: 'Escena Verano / Playa',
    descriptionEs: 'Verano, playa, luz fuerte.',
    aliases: ['summer-scene', 'verano', 'playa', 'summer'],
    autoDetectRegex: /\b(?:verano|playa|sol\s+fuerte|vacaciones\s+de\s+verano|summer|beach|piscina)\b/i,
    advisorGuidanceEs: 'Iluminación solar directa intensa, sombras nítidas de verano, frescura costera y colores vivos.',
    promptDirectiveEn: 'Crisp high-noon summer coastal sunlight scene, sharp natural sunlight shadows, warm sand and sun-bleached architectural stone textures, vibrant fresh beach atmosphere lighting.',
  },
  {
    id: 'rainyscene',
    slash: '/rainyscene',
    category: 'season',
    categoryLabel: 'Fechas & Temporadas',
    icon: '🌧️',
    titleEs: 'Día de Lluvia / Domicilios',
    descriptionEs: 'Día de lluvia, ideal para domicilios.',
    aliases: ['rainy-scene', 'lluvia', 'delivery', 'domicilio'],
    autoDetectRegex: /\b(?:d[ií]a\s+de\s+lluvia|lluvia|lluvioso|domicilio|delivery\s+hoy|rainy)\b/i,
    advisorGuidanceEs: 'Atmósfera acogedora frente a ventana con gotas de lluvia o reflejos húmedos urbanos que incentiven pedir a domicilio sin salir.',
    promptDirectiveEn: 'Cozy rainy day commercial scene beside glass window with realistic raindrops and wet evening city bokeh outside, warm inviting indoor lighting emphasizing comfort and ready-to-deliver convenience.',
  },
  {
    id: 'anniversary',
    slash: '/anniversary',
    category: 'season',
    categoryLabel: 'Fechas & Temporadas',
    icon: '🏆',
    titleEs: 'Aniversario del Negocio',
    descriptionEs: 'Aniversario del negocio, con los años visibles.',
    aliases: ['aniversario', 'birthday', 'trayectoria'],
    autoDetectRegex: /\b(?:aniversario|\d+\s+a[ñn]os\s+con|celebramos\s+\d+\s+a[ñn]os|anniversary)\b/i,
    advisorGuidanceEs: 'Destaca de forma elegante y protagónica los años exactos de trayectoria del negocio sin recargar de globos infantiles.',
    promptDirectiveEn: 'Prestigious business anniversary editorial showcase stage, architectural metallic-gold and stone accents, prominent clean milestone badge zone celebrating brand heritage and trust.',
    requiresRealDataLabel: 'cuántos años cumple exactamente la empresa/negocio'
  },
  {
    id: 'newyear',
    slash: '/newyear',
    category: 'season',
    categoryLabel: 'Fechas & Temporadas',
    icon: '🥂',
    titleEs: 'Año Nuevo / Temporada',
    descriptionEs: 'Año nuevo, cierre o arranque de temporada.',
    aliases: ['new-year', 'anonuevo', 'añonuevo', 'findeano', 'temporada'],
    autoDetectRegex: /\b(?:a[ñn]o\s+nuevo|fin\s+de\s+a[ñn]o|cierre\s+de\s+temporada|arranque\s+de\s+temporada|new\s*year|2027)\b/i,
    advisorGuidanceEs: 'Ambiente limpio de renovación, cierre de metas o arranque de temporada con iluminación champagne/dorado sutil.',
    promptDirectiveEn: 'Refined New Year season launch and closing commercial backdrop, subtle warm champagne gold ambient light streaks over midnight dark or crisp ivory architectural pedestal, clean forward-looking momentum.',
  },

  // ─────────────────────────────────────────────────────────────────────────
  // C. CALIDAD ANTI-IA Y FIDELIDAD DE MARCA
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'keepproduct',
    slash: '/keepproduct',
    category: 'quality',
    categoryLabel: 'Anti-IA & Marca',
    icon: '🔒',
    titleEs: 'Mantener Producto Exacto',
    descriptionEs: 'Mantén el producto exacto, cambia solo el entorno.',
    aliases: ['keep-product', 'mantenproducto', 'exactproduct'],
    autoDetectRegex: /\b(?:mant[eé]n\s+el\s+producto|no\s+cambies\s+el\s+producto|producto\s+exacto|solo\s+cambia\s+el\s+fondo|misma\s+foto\s+del\s+producto|keep\s*product)\b/i,
    advisorGuidanceEs: 'Preserva intacta la silueta, etiqueta, empaque y colores del producto original; solo sustituye el entorno, superficie e iluminación.',
    promptDirectiveEn: 'STRICT PRODUCT PRESERVATION LOCK: Preserve the exact uploaded reference product silhouette, shape, proportions, label graphics, surface markings, and authentic colors completely unchanged — replace ONLY the background environment, studio surface, and lighting around it.',
    negativeDirectiveEn: 'redesigned product, altered packaging label, morphed object geometry, different product colors, invented bottles or boxes'
  },
  {
    id: 'nofakelabel',
    slash: '/nofakelabel',
    category: 'quality',
    categoryLabel: 'Anti-IA & Marca',
    icon: '🚫',
    titleEs: 'Cero Sellos Falsos',
    descriptionEs: 'Prohíbe inventar etiquetas, sellos o certificaciones.',
    aliases: ['no-fake-label', 'nofakelabels', 'cintillos', 'nosellos'],
    autoDetectRegex: /\b(?:sin\s+sellos\s+falsos|no\s+inventes\s+etiquetas|sin\s+certificaciones|no\s*fake\s*labels?)\b/i,
    advisorGuidanceEs: 'Prohibido inventar sellos ISO, medallas de calidad, códigos QR falsos, códigos de barras o certificaciones que la empresa no tenga.',
    promptDirectiveEn: 'AUTHENTICITY COMPLIANCE: Zero fabricated quality stamps, zero fake ISO or organic certification seals, zero invented guarantee badges, zero fake awards or made-up nutritional stickers.',
    negativeDirectiveEn: 'fake certification seals, ISO stamps, invented quality badges, ribbon awards, fake warranty stickers, QR codes, barcodes, simulated FDA or organic stamps'
  },
  {
    id: 'brandcolors',
    slash: '/brandcolors',
    category: 'quality',
    categoryLabel: 'Anti-IA & Marca',
    icon: '🎨',
    titleEs: 'Colores Exactos de Marca',
    descriptionEs: 'Usa los colores de tu marca en todo el arte.',
    aliases: ['brand-colors', 'coloresdemarca', 'paleta'],
    autoDetectRegex: /\b(?:colores\s+de\s+(?:tu|mi|la)\s+marca|paleta\s+oficial|brand\s*colors?)\b/i,
    advisorGuidanceEs: 'Aplica estrictamente los códigos HEX de la marca en fondos, luces de acento, botones CTA y tarjetas, sin introducir colores ajenos.',
    promptDirectiveEn: 'STRICT BRAND PALETTE LOCK: Harmonize the entire composition lighting, surface accents, badges, and contrast strictly to the active brand hexadecimal color palette without introducing unrelated off-brand hues.',
  },
  {
    id: 'samefont',
    slash: '/samefont',
    category: 'quality',
    categoryLabel: 'Anti-IA & Marca',
    icon: '🔤',
    titleEs: 'Misma Tipografía en Todo',
    descriptionEs: 'Repite la misma tipografía en todas las piezas.',
    aliases: ['same-font', 'mismafuente', 'tipografia'],
    autoDetectRegex: /\b(?:misma\s+tipograf[ií]a|misma\s+fuente|coherencia\s+tipogr[aá]fica|same\s*font)\b/i,
    advisorGuidanceEs: 'Mantén una sola familia tipográfica consistente en titular, subtítulo y cierre en toda la campaña para construir reconocimiento visual.',
    promptDirectiveEn: 'TYPOGRAPHIC CONSISTENCY LOCK: Enforce a single unified clean geometric sans-serif or brand-locked font family system across every headline, label, and callout — never mix random decorative display fonts.',
  },
  {
    id: 'lesstext',
    slash: '/lesstext',
    category: 'quality',
    categoryLabel: 'Anti-IA & Marca',
    icon: '✂️',
    titleEs: 'Menos Texto, Más Aire',
    descriptionEs: 'Quita texto hasta que quede solo lo necesario.',
    aliases: ['less-text', 'menostexto', 'minimaltext'],
    autoDetectRegex: /\b(?:menos\s+texto|poco\s+texto|solo\s+lo\s+necesario|sin\s+mucho\s+texto|minimal\s+text|less\s*text)\b/i,
    advisorGuidanceEs: 'Reduce el texto al mínimo indispensable: 1 titular corto (máx. 5 palabras) + 1 dato o botón CTA. Mínimo 45% de espacio limpio respirable.',
    promptDirectiveEn: 'MINIMAL COPY DISCIPLINE: Strip away all secondary paragraphs and filler text; leave at least 45% clean breathable negative space with only a single ultra-short headline and focal CTA if quoted.',
    negativeDirectiveEn: 'long paragraphs, dense text walls, crowded bullet lists, small fine print, cluttered badges'
  },
  {
    id: 'fixspelling',
    slash: '/fixspelling',
    category: 'quality',
    categoryLabel: 'Anti-IA & Marca',
    icon: '✍️',
    titleEs: 'Cero Errores Ortográficos',
    descriptionEs: 'Revisa que no queden letras raras ni palabras inventadas.',
    aliases: ['fix-spelling', 'ortografia', 'sintextoraro'],
    autoDetectRegex: /\b(?:sin\s+errores\s+ortogr[aá]ficos|ortograf[ií]a\s+perfecta|letras\s+raras|palabras\s+inventadas|fix\s*spelling)\b/i,
    advisorGuidanceEs: 'Verifica ortografía en español impecable y activa validación visual estricta para rechazar letras deformadas o palabras inventadas.',
    promptDirectiveEn: 'ZERO-TYPO SPELLING GUARD: Render ONLY exact quoted Spanish/English words letter-by-letter with crystal-sharp kerning and pristine Spanish accents (á, é, í, ó, ú, ñ); never hallucinate extra words or garbled glyphs.',
    negativeDirectiveEn: 'misspelled Spanish words, garbled text, alien characters, pseudo-Latin gibberish, doubled letters, broken accents, illegible micro-text'
  },
  {
    id: 'realshadow',
    slash: '/realshadow',
    category: 'quality',
    categoryLabel: 'Anti-IA & Marca',
    icon: '🌗',
    titleEs: 'Sombra Física Real',
    descriptionEs: 'Sombra coherente con la luz de la escena.',
    aliases: ['real-shadow', 'sombrareal', 'sombras'],
    autoDetectRegex: /\b(?:sombra\s+real|sombra\s+coherente|iluminaci[oó]n\s+natural|que\s+no\s+parezca\s+pegado|real\s*shadow)\b/i,
    advisorGuidanceEs: 'Cuida sombras de contacto físicas y dirección de luz coherente sobre la superficie para que ningún objeto parezca recortado o flotando.',
    promptDirectiveEn: 'PHYSICALLY COHERENT LIGHTING & SHADOWS: Crisp directional key-light matching realistic ambient occlusion contact shadows grounded naturally on the pedestal or surface — never floating cutout appearance.',
    negativeDirectiveEn: 'floating cutout object, missing contact shadow, conflicting light directions, harsh artificial paste-on glow'
  },
  {
    id: 'printready',
    slash: '/printready',
    category: 'quality',
    categoryLabel: 'Anti-IA & Marca',
    icon: '🖨️',
    titleEs: 'Alta Calidad de Impresión',
    descriptionEs: 'Deja el arte en alta, listo para imprimir.',
    aliases: ['print-ready', 'listoparaimprimir', 'imprimir', 'impresion', 'imprenta'],
    autoDetectRegex: /\b(?:listo\s+para\s+imprimir|para\s+impresi[oó]n|imprenta|pend[oó]n|valla|afiche\s+impreso|300\s*dpi|alta\s+resoluci[oó]n|print\s*ready)\b/i,
    advisorGuidanceEs: 'Prepara encuadre con márgenes de seguridad limpios (sin textos pegados al borde), alto contraste y nitidez apta para imprenta.',
    promptDirectiveEn: 'PRINT-READY MASTER QUALITY: Razor-sharp high-contrast 300-DPI commercial reproduction clarity, generous safe trim margins around all text and focal graphics, zero soft blur or digital compression artifacts.',
    negativeDirectiveEn: 'edge-clipped text, blurred details, JPEG compression noise, dark muddy shadows'
  }
];

const COMMAND_BY_ID: Record<DesignCommandId, DesignCommandSpec> = Object.fromEntries(
  DESIGN_COMMANDS.map((cmd) => [cmd.id, cmd])
) as Record<DesignCommandId, DesignCommandSpec>;

const ALIAS_TO_ID: Map<string, DesignCommandId> = new Map();
for (const cmd of DESIGN_COMMANDS) {
  ALIAS_TO_ID.set(cmd.id.toLowerCase(), cmd.id);
  for (const alias of cmd.aliases) {
    ALIAS_TO_ID.set(alias.toLowerCase().replace(/[^a-z0-9áéíóúñ-]/g, ''), cmd.id);
  }
}

export function getDesignCommandSpec(id: string): DesignCommandSpec | undefined {
  return COMMAND_BY_ID[id as DesignCommandId];
}

export interface ParsedExplicitCommandsResult {
  explicitCommands: DesignCommandId[];
  unknownCommands: string[];
  cleanedText: string;
}

/**
 * Extrae tokens `/comando` explícitos del mensaje del usuario,
 * preservando el resto del texto natural limpio para titulares y prompts.
 */
export function parseExplicitDesignCommands(rawText: string): ParsedExplicitCommandsResult {
  const input = (rawText || '').trim();
  if (!input) {
    return { explicitCommands: [], unknownCommands: [], cleanedText: '' };
  }

  const found: DesignCommandId[] = [];
  const unknown: string[] = [];

  // Coincide con "/comando" al inicio o precedido por espacio/puntuación (no URLs como futura.com.ve/ramaxservices)
  const slashRegex = /(^|[\s,(])\/([a-zA-ZáéíóúÁÉÍÓÚñÑ0-9_-]{2,28})(?=$|[\s.,;:!?)])/g;

  const cleanedText = input
    .replace(slashRegex, (fullMatch, prefix, rawToken) => {
      const normalized = String(rawToken).toLowerCase().replace(/[\s_]/g, '');
      const normalizedWithHyphen = String(rawToken).toLowerCase().replace(/_/g, '-');
      const matchedId =
        ALIAS_TO_ID.get(normalized) ||
        ALIAS_TO_ID.get(normalizedWithHyphen) ||
        ALIAS_TO_ID.get(normalized.replace(/-/g, ''));

      if (matchedId) {
        if (!found.includes(matchedId)) found.push(matchedId);
        return prefix; // limpia el token del texto natural
      }
      unknown.push(`/${rawToken}`);
      return fullMatch;
    })
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s,.;:-]+/, '')
    .trim();

  return {
    explicitCommands: found,
    unknownCommands: unknown,
    cleanedText,
  };
}

export interface ResolveDesignCommandsInput {
  prompt?: string;
  explicitCommandIds?: string[];
  advisoryContext?: string;
  generationType?: 'logos' | 'flyers' | 'products' | 'copys' | string;
  hasClientPhoto?: boolean;
  hasBrandColors?: boolean;
  hasBrandIdentity?: boolean;
  isLogo?: boolean;
}

export interface ResolvedDesignCommandsPlan {
  explicitCommands: DesignCommandId[];
  autoInferredCommands: DesignCommandId[];
  allCommands: DesignCommandId[];
  cleanedPrompt: string;
  missingRealData: string[];
  sceneDirectivesEn: string;
  negativeConstraintsEn: string;
  recommendedAspectRatio?: '1:1' | '4:5' | '9:16' | '16:9';
  enforceKeepProduct: boolean;
  enforceNoFakeLabel: boolean;
  enforceBrandColors: boolean;
  enforceSameFont: boolean;
  enforceLessText: boolean;
  enforceFixSpelling: boolean;
  enforceRealShadow: boolean;
  enforcePrintReady: boolean;
  summaryBadgesEs: string[];
}

/**
 * MOTOR DE DISEÑADOR INTELIGENTE REAL:
 * Combina comandos explícitos (`/infographic`, `/keepproduct`, etc.) +
 * inferencia autónoma inteligente según foto del cliente, colores de marca,
 * contexto de negocio y buenas prácticas anti-IA.
 */
export function resolveDesignCommands(input: ResolveDesignCommandsInput): ResolvedDesignCommandsPlan {
  const {
    prompt = '',
    explicitCommandIds = [],
    advisoryContext = '',
    generationType = 'flyers',
    hasClientPhoto = false,
    hasBrandColors = false,
    hasBrandIdentity = false,
    isLogo = false,
  } = input;

  const parsed = parseExplicitDesignCommands(prompt);
  const explicitSet = new Set<DesignCommandId>(parsed.explicitCommands);

  for (const rawId of explicitCommandIds) {
    const cleanId = String(rawId || '').replace(/^\//, '').toLowerCase();
    const mapped = ALIAS_TO_ID.get(cleanId);
    if (mapped) explicitSet.add(mapped);
  }

  const autoSet = new Set<DesignCommandId>();
  const combinedIntentText = `${parsed.cleanedText} ${advisoryContext}`.trim();

  // 1. Auto-detección de formato y temporada por intención natural (si no eligió explícitamente otro)
  if (!isLogo && generationType !== 'logos') {
    for (const cmd of DESIGN_COMMANDS) {
      if (cmd.category === 'layout' || cmd.category === 'season') {
        if (!explicitSet.has(cmd.id) && cmd.autoDetectRegex.test(combinedIntentText)) {
          autoSet.add(cmd.id);
        }
      }
    }
  }

  // 2. Guardrails Anti-IA automáticos del Diseñador Inteligente (activos por defecto en producción comercial)
  if (!isLogo && generationType !== 'logos') {
    // Siempre evitar sellos inventados, errores de ortografía y sombras falsas
    for (const baseQuality of ['nofakelabel', 'fixspelling', 'realshadow'] as DesignCommandId[]) {
      if (!explicitSet.has(baseQuality)) autoSet.add(baseQuality);
    }
    // Si hay foto real de producto, activar preservación estricta automática
    if (hasClientPhoto && !explicitSet.has('keepproduct')) {
      autoSet.add('keepproduct');
    }
    // Si la marca ya tiene paleta definida, bloquear colores de marca automáticamente
    if (hasBrandColors && !explicitSet.has('brandcolors')) {
      autoSet.add('brandcolors');
    }
    // Si la marca ya tiene identidad/piezas previas, bloquear coherencia tipográfica
    if (hasBrandIdentity && !explicitSet.has('samefont')) {
      autoSet.add('samefont');
    }
    // Detección por contexto de reglas de texto/impresión
    for (const qCmd of ['keepproduct', 'brandcolors', 'samefont', 'lesstext', 'printready'] as DesignCommandId[]) {
      const spec = COMMAND_BY_ID[qCmd];
      if (!explicitSet.has(qCmd) && spec.autoDetectRegex.test(combinedIntentText)) {
        autoSet.add(qCmd);
      }
    }
  } else {
    // Incluso en logotipos, proteger ortografía exacta y colores de marca si existen
    if (!explicitSet.has('fixspelling')) autoSet.add('fixspelling');
    if (hasBrandColors && !explicitSet.has('brandcolors')) autoSet.add('brandcolors');
  }

  const explicitCommands = Array.from(explicitSet);
  const autoInferredCommands = Array.from(autoSet);
  const allCommands: DesignCommandId[] = [...explicitCommands, ...autoInferredCommands];

  const specs = allCommands.map((id) => COMMAND_BY_ID[id]).filter(Boolean);

  // Construir directivas en inglés para los motores gráficos
  const sceneDirectivesEn = specs
    .map((s) => `[${s.slash.toUpperCase()}] ${s.promptDirectiveEn}`)
    .join(' ');

  const negativeConstraintsEn = specs
    .map((s) => s.negativeDirectiveEn)
    .filter((v): v is string => Boolean(v && v.trim()))
    .join(', ');

  // Detectar si falta información numérica/factual crítica para ciertos comandos estructurados
  const missingRealData: string[] = [];
  const hasPriceDigits = /(\$|bs\.?|usd|\d+[.,]?\d*\s*(?:%|usd|bs|\$))/i.test(combinedIntentText);
  const hasSizeMetrics = /\b(?:xs|xl|xxl|cm|mm|m²|pulgadas|\d+\s*x\s*\d+|talla\s+[sml0-9]+)\b/i.test(combinedIntentText);
  const hasYearsNumber = /\b\d{1,3}\s*(?:a[ñn]os?|aniversario|years?)\b/i.test(combinedIntentText);

  if (allCommands.includes('pricecard') && !hasPriceDigits) {
    missingRealData.push(COMMAND_BY_ID.pricecard.requiresRealDataLabel!);
  }
  if (allCommands.includes('blackfriday') && !hasPriceDigits && !/\b\d{1,2}x\d{1,2}\b|gratis|mitad\s+de\s+precio/i.test(combinedIntentText)) {
    missingRealData.push(COMMAND_BY_ID.blackfriday.requiresRealDataLabel!);
  }
  if (allCommands.includes('sizechart') && !hasSizeMetrics) {
    missingRealData.push(COMMAND_BY_ID.sizechart.requiresRealDataLabel!);
  }
  if (allCommands.includes('anniversary') && !hasYearsNumber) {
    missingRealData.push(COMMAND_BY_ID.anniversary.requiresRealDataLabel!);
  }

  const firstAspect = specs.find((s) => s.recommendedAspectRatio)?.recommendedAspectRatio;

  return {
    explicitCommands,
    autoInferredCommands,
    allCommands,
    cleanedPrompt: parsed.cleanedText,
    missingRealData,
    sceneDirectivesEn,
    negativeConstraintsEn,
    recommendedAspectRatio: firstAspect,
    enforceKeepProduct: allCommands.includes('keepproduct'),
    enforceNoFakeLabel: allCommands.includes('nofakelabel'),
    enforceBrandColors: allCommands.includes('brandcolors'),
    enforceSameFont: allCommands.includes('samefont'),
    enforceLessText: allCommands.includes('lesstext'),
    enforceFixSpelling: allCommands.includes('fixspelling'),
    enforceRealShadow: allCommands.includes('realshadow'),
    enforcePrintReady: allCommands.includes('printready'),
    summaryBadgesEs: allCommands.map((id) => COMMAND_BY_ID[id].slash),
  };
}

/**
 * Construye el bloque de sistema que convierte a chatWithAdvisor en un
 * Director de Arte / Diseñador Inteligente capaz de usar los 24 comandos.
 */
export function buildIntelligentDesignerCatalogForAdvisor(plan: ResolvedDesignCommandsPlan): string {
  const activeSpecs = plan.allCommands
    .map((id) => {
      const s = COMMAND_BY_ID[id];
      const tag = plan.explicitCommands.includes(id) ? 'SOLICITADO EXPLÍCITAMENTE' : 'AUTO-ACTIVADO POR CRITERIO PROFESIONAL';
      return `- ${s.slash} (${s.titleEs}) [${tag}]: ${s.advisorGuidanceEs}`;
    })
    .join('\n');

  const missingBlock = plan.missingRealData.length > 0
    ? `\n⚠️ DATOS REALES FALTANTES DETECTADOS POR EL DISEÑADOR INTELIGENTE:\nPara ejecutar con precisión sin inventar nada, pregunta de forma concisa al usuario por: ${plan.missingRealData.join('; ')}. PROHIBIDO inventar precios, medidas o años de aniversario.\n`
    : '';

  return `
=== MODO DISEÑADOR INTELIGENTE FUTURA (24 COMANDOS TÁCTICOS Y ANTI-IA) ===
Dominas 24 comandos tácticos de diseño comercial que el usuario puede escribir con "/" o que tú puedes sugerir y activar automáticamente según su necesidad:
• Estructuras visuales: /infographic, /stepbystep, /comparison, /pricecard, /featuremap, /sizechart, /howitworks, /faqcard.
• Temporadas y fechas: /christmasset, /mothersday, /blackfriday, /valentine, /summerscene, /rainyscene, /anniversary, /newyear.
• Guardrails Anti-IA y Marca: /keepproduct, /nofakelabel, /brandcolors, /samefont, /lesstext, /fixspelling, /realshadow, /printready.

COMANDOS ACTIVOS EN ESTA INTERACCIÓN:
${activeSpecs || '- Ninguno específico aún; aplica criterio comercial limpio (/nofakelabel, /fixspelling, /realshadow).'}
${missingBlock}
REGLAS DEL DISEÑADOR INTELIGENTE DE VERDAD:
1. Piensa como Director de Arte real antes de renderizar: elige el formato que mejor vende el producto (ej. si explica uso -> recomienda /stepbystep; si compara -> /comparison; si tiene partes técnicas -> /featuremap; si es ropa/medidas -> /sizechart; si sube su foto -> activa /keepproduct y /realshadow).
2. CERO alucinaciones visuales: con /nofakelabel y /fixspelling jamás propongas sellos inventados, certificaciones falsas ni textos extensos innecesarios (/lesstext).
3. Coherencia de campaña: respeta siempre /brandcolors y /samefont con la ficha de marca en Bóveda.
4. Si sugieres comandos en tu respuesta o en quickReplies, usa su nombre exacto con "/" para que el usuario aprenda a combinarlos (ej: "/infographic /keepproduct /brandcolors").
=== FIN MODO DISEÑADOR INTELIGENTE ===
`;
}

/**
 * Filtra comandos de layout/season para saber si el usuario está iniciando
 * una nueva pieza estructural/estacional vs. refinando la actual.
 */
export function hasNewFormatOrSeasonCommand(commandIds: DesignCommandId[]): boolean {
  return commandIds.some((id) => {
    const c = COMMAND_BY_ID[id];
    return c && (c.category === 'layout' || c.category === 'season');
  });
}
