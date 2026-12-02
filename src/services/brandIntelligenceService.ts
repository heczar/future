/**
 * brandIntelligenceService.ts
 * Motor Centralizado de Criterio Semántico de Marca de FUTURA IA.
 * 
 * Interpreta las palabras del cliente en lenguaje natural (creación, ajustes/feedback, 
 * y comandos de asesoría) convirtiéndolas en especificaciones de diseño precisas,
 * protegiendo el símbolo visual, desacoplando fondo y colores, y garantizando
 * que el material avance de forma coherente.
 */

import { analyzeBrandSemantics, separateBrandAndDescriptor } from './universalSemanticEngine.js';
import { synthesizeVectorGlyph } from './universalVectorGlyphEngine.js';
import { resolveBrandTypography, GOOGLE_FONTS_SVG_IMPORT } from './brandTypographyEngine.js';

export interface SemanticBrandIntent {
  symbolConcept: string;           // Isotipo o símbolo central exacto (ej. "modern stylized cloud vector icon")
  brandName: string;               // Nombre comercial de la marca ("DREAM Marketing")
  cleanDisplayWordmark: string;    // Nombre optimizado para tipografía ("DREAM")
  colorPalette: { hex: string; name: string }[]; // Colores del logo/marca
  canvasBackground: string;        // Color/estilo del fondo (#FFFFFF, oscuro, etc.)
  styleCategory: '2d_vector_flat' | 'line_art' | 'dynamic_mark' | 'emblem_badge';
  userRequestedAdjustments?: string; // Ajustes solicitados si es un refinamiento
  actionTarget: 'logos' | 'flyers' | 'products' | 'advisory';
  actionCommands?: {
    type: 'create_logo' | 'create_flyer' | 'create_product';
    suggestedPrompt: string;
    targetTab: 'logos' | 'flyers' | 'products';
    label: string;
  }[];
  explanationSummary: string;      // Resumen amigable en español de lo interpretado
}

export interface BrandCreativeDna {
  brandId?: string;
  brandName: string;
  coreConcept: string;
  keySymbol: string;
  primaryColors: { hex: string; name: string }[];
  styleAesthetic: string;
  activeCampaignTheme?: string;
  recentDirectives: string[];
  updatedAt: number;
}

// Catálogo de símbolos universales para protección prioritaria del símbolo solicitado
const UNIVERSAL_SYMBOL_DICTIONARY: Record<string, string> = {
  nube: 'modern stylized cloud vector icon',
  cloud: 'modern stylized cloud vector icon',
  sol: 'geometric sun rays vector icon',
  sun: 'geometric sun rays vector icon',
  luna: 'crescent moon vector icon',
  moon: 'crescent moon vector icon',
  estrella: 'geometric star vector icon',
  star: 'geometric star vector icon',
  ala: 'modern stylized wings vector icon',
  alas: 'modern stylized wings vector icon',
  wing: 'modern stylized wings vector icon',
  wings: 'modern stylized wings vector icon',
  fuego: 'modern geometric flame vector icon',
  flama: 'modern geometric flame vector icon',
  llamas: 'modern geometric flame vector icon',
  fire: 'modern geometric flame vector icon',
  flame: 'modern geometric flame vector icon',
  gota: 'water droplet vector icon',
  agua: 'water droplet vector icon',
  water: 'water droplet vector icon',
  ojo: 'vision eye vector icon',
  eye: 'vision eye vector icon',
  vision: 'vision eye vector icon',
  corazon: 'modern heart vector icon',
  heart: 'modern heart vector icon',
  diamante: 'geometric diamond vector icon',
  diamond: 'geometric diamond vector icon',
  joya: 'gem luxury vector icon',
  corona: 'modern crown vector icon',
  crown: 'modern crown vector icon',
  rayo: 'lightning bolt vector icon',
  lightning: 'lightning bolt vector icon',
  arbol: 'botanical tree vector icon',
  tree: 'botanical tree vector icon',
  flor: 'blooming flower botanical vector icon',
  flower: 'blooming flower botanical vector icon',
  rosa: 'rose flower botanical vector icon',
  hoja: 'botanical leaf vector icon',
  leaf: 'botanical leaf vector icon',
  planta: 'botanical leaf vector icon',
  paquete: 'shipping parcel delivery box with tape and speed lines vector icon',
  paquetes: 'shipping parcel delivery box with tape and speed lines vector icon',
  correo: 'airmail envelope with postal speed wings vector icon',
  carrito: 'shopping cart grocery retail market vector icon',
  supermercado: 'shopping cart grocery retail market vector icon',
  mercado: 'shopping cart grocery retail market vector icon',
  tienda: 'retail storefront grocery shopping basket vector icon',
  abarrotes: 'grocery shopping basket and fresh goods vector icon',
  viveres: 'grocery shopping basket and fresh produce vector icon',
  víveres: 'grocery shopping basket and fresh produce vector icon',
  compras: 'shopping bag retail store vector icon',
  envio: 'courier delivery shipping box with motion arrow vector icon',
  envios: 'courier delivery shipping box with motion arrow vector icon',
  envíos: 'courier delivery shipping box with motion arrow vector icon',
  caja: 'isometric delivery shipping box package vector icon',
  cajas: 'isometric delivery shipping box package vector icon',
  delivery: 'express delivery box and speed arrow vector icon',
  logistica: 'global logistics arrows and shipping parcel vector icon',
  logística: 'global logistics arrows and shipping parcel vector icon',
  courier: 'express courier parcel delivery vector icon',
  postal: 'postal delivery envelope stamp and speed arrows vector icon',
  camion: 'delivery transport truck vehicle vector icon',
  camión: 'delivery transport truck vehicle vector icon',
  transporte: 'cargo logistics transport vehicle vector icon',
  foco: 'glowing modern led light bulb vector icon',
  bombilla: 'glowing modern led light bulb vector icon',
  led: 'energy efficient led light diode vector icon',
  electricidad: 'lightning energy bolt circuit vector icon',
  electrico: 'lightning energy bolt circuit vector icon',
  eléctrico: 'lightning energy bolt circuit vector icon',
  burger: 'gourmet smash burger flame vector icon',
  hamburguesa: 'gourmet smash burger flame vector icon',
  pizza: 'artisan pizza slice wheat vector icon',
  taco: 'traditional taco mexican vector icon',
  sushi: 'chopsticks bowl sushi roll vector icon',
  leon: 'stylized geometric lion vector icon',
  lion: 'stylized geometric lion vector icon',
  aguila: 'stylized eagle vector icon',
  eagle: 'stylized eagle vector icon',
  lobo: 'stylized wolf vector icon',
  wolf: 'stylized wolf vector icon',
  toro: 'stylized bull vector icon',
  bull: 'stylized bull vector icon',
  avion: 'modern airplane vector icon',
  plane: 'modern airplane vector icon',
  montaña: 'geometric mountain peaks vector icon',
  mountain: 'geometric mountain peaks vector icon',
  ola: 'ocean wave vector icon',
  wave: 'ocean wave vector icon',
  mar: 'ocean wave vector icon',
  brujula: 'compass vector icon',
  compass: 'compass vector icon',
  ancla: 'anchor vector icon',
  anchor: 'anchor vector icon',
  escudo: 'geometric shield vector icon',
  shield: 'geometric shield vector icon',
  infinito: 'infinity loop vector icon',
  loop: 'infinity loop vector icon',
  taza: 'modern steaming coffee cup vector icon',
  vaso: 'stylized refreshing beverage cup with straw and condensation ice drops vector icon',
  copa: 'elegant modern glass cup vector icon',
  raspao: 'colorful refreshing shaved ice snow cone cup vector icon',
  raspado: 'colorful refreshing shaved ice snow cone cup vector icon',
  granizado: 'colorful refreshing shaved ice snow cone cup vector icon',
  cafe: 'modern steaming coffee cup vector icon',
  coffee: 'modern steaming coffee cup vector icon',
  pescado: 'sleek minimalist geometric fish vector icon',
  pez: 'sleek minimalist geometric fish vector icon',
  fish: 'sleek minimalist geometric fish vector icon',
  huella: 'paw print animal heart vector icon',
  perro: 'paw print animal dog vector icon',
  gato: 'sleek cat silhouette vector icon',
  mascota: 'paw print animal heart vector icon',
  veterinaria: 'paw print animal medical cross vector icon',
  casa: 'modern geometric house rooftop vector icon',
  hogar: 'modern geometric house rooftop vector icon',
  inmobiliaria: 'modern skyscraper rooftop key vector icon',
  edificio: 'geometric architecture skyscraper vector icon',
  llave: 'minimalist security key vector icon',
  auto: 'aerodynamic sports car speed vector icon',
  carro: 'aerodynamic sports car speed vector icon',
  mecanica: 'precision gear mechanic vector icon',
  taller: 'precision gear mechanic wrench vector icon',
  engranaje: 'industrial precision gear vector icon',
  motor: 'piston engine mechanical vector icon',
  balanza: 'scales of justice legal vector icon',
  justicia: 'scales of justice legal vector icon',
  abogado: 'scales of justice legal pillar vector icon',
  ley: 'scales of justice legal pillar vector icon',
  birrete: 'academic graduation cap diploma vector icon',
  escuela: 'open book education torch vector icon',
  academia: 'academic graduation cap diploma vector icon',
  pan: 'artisan bread wheat vector icon',
  panaderia: 'artisan bread wheat vector icon',
  pastel: 'gourmet cake bakery vector icon',
  reposteria: 'gourmet cake bakery vector icon',
  trigo: 'golden wheat stalk vector icon',
  vestido: 'haute couture fashion gown vector icon',
  ropa: 'minimalist clothes hanger vector icon',
  boutique: 'luxury diamond boutique vector icon',
  tijera: 'sleek barber shears vector icon',
  tijeras: 'sleek barber shears vector icon',
  shears: 'sleek barber shears vector icon',
  lazo: 'elegant minimalist ribbon bow vector icon',
  moño: 'elegant minimalist ribbon bow vector icon',
  ribbon: 'elegant minimalist ribbon bow vector icon',
  bow: 'elegant minimalist ribbon bow vector icon',
  diente: 'modern geometric tooth vector icon',
  dental: 'modern geometric tooth vector icon',
  muela: 'modern geometric tooth vector icon',
  cruz: 'modern medical cross vector icon',
  cross: 'modern cross vector icon',
  libro: 'open book wisdom vector icon',
  book: 'open book wisdom vector icon',
  pesas: 'bold dumbbell fitness vector icon',
  mancuerna: 'bold dumbbell fitness vector icon',
  camara: 'camera lens aperture vector icon',
  camera: 'camera lens aperture vector icon',
  futura: 'futuristic sleek geometric monogram letter F with quantum neural nodes, cybernetic precision and dynamic speed lines'
};

// Limpieza de nombre comercial para palabra tipográfica
export function cleanBrandWordmark(rawBrand: string): { fullName: string; wordmark: string } {
  const norm = (rawBrand || "BRAND")
    .replace(/’/g, "'")
    .replace(/a'/gi, "á")
    .replace(/e'/gi, "é")
    .replace(/i'/gi, "í")
    .replace(/o'/gi, "ó")
    .replace(/u'/gi, "ú");

  const clean = norm
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\b(C\.?A\.?|S\.?A\.?|S\.?R\.?L\.?|L\.?L\.?C\.?|INC\.?|CORP\.?|CIA\.?|F\.?P\.?)\b/gi, "")
    .replace(/[^a-zA-Z0-9\s-']/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();

  // El wordmark corto suele ser la primera palabra o dos si es un nombre compuesto
  const words = clean.split(' ').filter(w => w.length > 0);
  const wordmark = words.length > 1 && (words[1] === 'MARKETING' || words[1] === 'STUDIO' || words[1] === 'GROUP' || words[1] === 'AGENCY' || words[1] === 'CONSULTING')
    ? words[0]
    : clean;

  return { fullName: clean || "BRAND", wordmark: wordmark || clean || "BRAND" };
}

// Extractor de colores que blinda el contraste contra el fondo
export function extractHarmoniousColors(
  text: string, 
  existingColors?: { hex: string; name: string }[]
): { hex: string; name: string }[] {
  // Ignorar frases de fondo
  const cleaned = text.toLowerCase()
    .replace(/\bfondo\s+[a-záéíóúñ\s]+?(?:,|\.|$|\s+y\s+|\s+con\s+)/gi, ' ')
    .replace(/\bwhite\s+background\b/gi, ' ')
    .replace(/\bblack\s+background\b/gi, ' ')
    .replace(/\bblanco\s+liso\b/gi, ' ')
    .replace(/\bfondo\s+blanco\b/gi, ' ')
    .replace(/\bfondo\s+negro\b/gi, ' ')
    .replace(/\bfondo\s+oscuro\b/gi, ' ')
    .replace(/\bfondo\s+claro\b/gi, ' ');

  const foundMap: { index: number; hex: string; name: string }[] = [];

  const colorDefs = [
    { regex: /\b(amarillo|amarilla|yellow|mostaza)\b/i, hex: '#EAB308', name: 'Amarillo Brillante' },
    { regex: /\b(negro|negra|black|obsidiana|azabache)\b/i, hex: '#0A0A0C', name: 'Negro Azabache' },
    { regex: /\b(dorado|dorada|oro|gold)\b/i, hex: '#D4AF37', name: 'Oro Imperial' },
    { regex: /\b(azul marino|navy)\b/i, hex: '#0F172A', name: 'Azul Marino Oscuro' },
    { regex: /\b(azul|celeste|cyan|blue|cobalto)\b/i, hex: '#0284C7', name: 'Azul Océano' },
    { regex: /\b(verde|esmeralda|oliva|green)\b/i, hex: '#059669', name: 'Verde Esmeralda' },
    { regex: /\b(rojo|roja|carmesí|carmesi|vino|borgoña|red)\b/i, hex: '#DC2626', name: 'Rojo Carmesí' },
    { regex: /\b(morado|morada|violeta|purpura|púrpura|purple)\b/i, hex: '#7C3AED', name: 'Violeta Eléctrico' },
    { regex: /\b(naranja|ambar|ámbar|orange)\b/i, hex: '#EA580C', name: 'Naranja Cálido' },
    { regex: /\b(rosa|rosado|rosada|fucsia|magenta|pink)\b/i, hex: '#EC4899', name: 'Rosa Magenta' },
    { regex: /\b(blanco|blanca|white)\b/i, hex: '#FFFFFF', name: 'Blanco Puro' },
    { regex: /\b(gris|plata|plateado|plateada|silver|gray|grey)\b/i, hex: '#64748B', name: 'Gris Plata' },
    { regex: /\b(marrón|marron|café|cafe|brown)\b/i, hex: '#78350F', name: 'Marrón Cálido' }
  ];

  for (const def of colorDefs) {
    const match = cleaned.match(def.regex);
    if (match && match.index !== undefined) {
      foundMap.push({ index: match.index, hex: def.hex, name: def.name });
    }
  }

  foundMap.sort((a, b) => a.index - b.index);
  if (foundMap.length > 0) return foundMap.map(c => ({ hex: c.hex, name: c.name }));

  // Si hay colores preexistentes en la marca, filtrar el blanco para que no pinte blanco sobre lienzo blanco
  if (existingColors && existingColors.length > 0) {
    const valid = existingColors.filter(c => c.hex !== '#FFFFFF' && !c.name.toLowerCase().includes('white'));
    if (valid.length > 0) return valid;
  }

  // Por defecto, paleta de alto contraste profesional
  return [
    { hex: '#0A0A0C', name: 'Negro Azabache' },
    { hex: '#D4AF37', name: 'Oro Imperial' }
  ];
}

/**
 * Función principal: Interpreta la intención del cliente
 */
export function interpretBrandIntent(params: {
  brandName: string;
  userWords: string;
  existingColors?: { hex: string; name: string }[];
  contextType: 'logos' | 'flyers' | 'products' | 'advisory';
  previousConcept?: string;
  adjustmentFeedback?: string;
}): SemanticBrandIntent {
  const { brandName, userWords, existingColors, contextType, previousConcept, adjustmentFeedback } = params;
  const rawCombined = `${userWords || ''} ${adjustmentFeedback || ''}`.toLowerCase();
  const sanitizedCombined = rawCombined
    .replace(/\b(?:que\s+)?(?:se\s+llama|se\s+llame|se\s+llamar[aá]|le\s+llama|me\s+llama|mi\s+marca\s+es|el\s+nombre\s+es|llamado|llamada)\b/gi, ' ')
    .replace(/\s+/g, ' ');
  const combinedWords = sanitizedCombined;
  const { fullName, wordmark } = cleanBrandWordmark(brandName);

  // 1. Identificar Símbolo Visual con Blindaje Absoluto
  let symbolConcept = previousConcept || '';

  // Buscar en el diccionario universal de símbolos con límites de palabra estrictos (\b)
  for (const [trigger, canonicalSymbol] of Object.entries(UNIVERSAL_SYMBOL_DICTIONARY)) {
    const wordBoundaryRegex = new RegExp(`(^|[^a-záéíóúñ])${trigger}([^a-záéíóúñ]|$)`, 'i');
    if (wordBoundaryRegex.test(combinedWords)) {
      symbolConcept = canonicalSymbol;
      break;
    }
  }

  // Si no mencionó un símbolo físico universal pero hay un concepto previo, conservarlo
  if (!symbolConcept) {
    if (previousConcept) {
      symbolConcept = previousConcept;
    } else if (combinedWords.includes('modern') || combinedWords.includes('minimalist') || combinedWords.includes('elegante')) {
      symbolConcept = 'modern minimalist geometric brand mark icon';
    } else {
      symbolConcept = 'modern stylized brand emblem vector icon';
    }
  }

  // Si hay un ajuste de refinamiento, enriquecer el símbolo
  if (adjustmentFeedback && adjustmentFeedback.trim().length > 0) {
    const adjLower = adjustmentFeedback.toLowerCase();
    if (adjLower.includes('lineal') || adjLower.includes('lineas') || adjLower.includes('outline')) {
      symbolConcept = `continuous line art ${symbolConcept}`;
    } else if (adjLower.includes('geometric') || adjLower.includes('minimal')) {
      symbolConcept = `refined minimalist geometric ${symbolConcept}`;
    } else if (adjLower.includes('curvas') || adjLower.includes('fluido') || adjLower.includes('dinamico')) {
      symbolConcept = `dynamic fluid curves ${symbolConcept}`;
    }
  }

  // Reconocimiento explícito de FUTURA únicamente si la marca es FUTURA y trata de IA/software
  if (fullName.trim().toUpperCase() === 'FUTURA' && /\b(ai|software|suite|inteligencia artificial)\b/i.test(combinedWords)) {
    symbolConcept = 'futuristic sleek geometric monogram letter F with quantum neural nodes, cybernetic precision and dynamic speed lines';
  }

  // 2. Extraer Colores Armónicos y Desacoplar Fondo
  let colorPalette = extractHarmoniousColors(combinedWords, existingColors);
  if (fullName.trim().toUpperCase() === 'FUTURA' && /\b(ai|software|suite|inteligencia artificial)\b/i.test(combinedWords) && (!existingColors || existingColors.length === 0 || existingColors[0]?.hex === '#0A0A0C')) {
    colorPalette = [
      { hex: '#06B6D4', name: 'Cian Neón' },
      { hex: '#7C3AED', name: 'Violeta Eléctrico' },
      { hex: '#0A0E17', name: 'Negro Obsidiana' }
    ];
  }

  // 3. Determinar Fondo del Lienzo
  let canvasBackground = 'pure solid flat white background (#FFFFFF)';
  if (combinedWords.includes('fondo negro') || combinedWords.includes('dark background') || combinedWords.includes('fondo oscuro')) {
    canvasBackground = 'solid dark pitch black background (#000000)';
  } else if (combinedWords.includes('fondo azul') || combinedWords.includes('blue background')) {
    canvasBackground = 'solid deep navy blue background (#0B132B)';
  }

  // 4. Detectar Comandos Accionables (Especialmente útil en la Asesoría)
  const actionCommands: SemanticBrandIntent['actionCommands'] = [];
  if (combinedWords.includes('flyer') || combinedWords.includes('anuncio') || combinedWords.includes('publicidad') || combinedWords.includes('post') || combinedWords.includes('promo')) {
    actionCommands.push({
      type: 'create_flyer',
      targetTab: 'flyers',
      label: 'Crear Flyer Publicitario Oficial',
      suggestedPrompt: `Flyer publicitario de alta conversión para "${fullName}": ${userWords.slice(0, 180)}`
    });
  }
  if (combinedWords.includes('logo') || combinedWords.includes('marca') || combinedWords.includes('identidad') || combinedWords.includes('isotipo')) {
    actionCommands.push({
      type: 'create_logo',
      targetTab: 'logos',
      label: 'Diseñar Identidad de Logo 2D',
      suggestedPrompt: `Logotipo e isotipo vectorial 2D para "${fullName}": ${userWords.slice(0, 180)}`
    });
  }
  if (combinedWords.includes('producto') || combinedWords.includes('mockup') || combinedWords.includes('gorra') || combinedWords.includes('taza') || combinedWords.includes('camiseta') || combinedWords.includes('bolsa')) {
    actionCommands.push({
      type: 'create_product',
      targetTab: 'products',
      label: 'Crear Mockup de Producto / Merchandising',
      suggestedPrompt: `Mockup comercial de producto personalizado para "${fullName}": ${userWords.slice(0, 180)}`
    });
  }

  const colorsSummary = colorPalette.map(c => c.name).join(' y ');
  const explanationSummary = `Interpretado para ${fullName}: Símbolo de ${symbolConcept} en paleta ${colorsSummary}, sobre ${canvasBackground}.`;

  return {
    symbolConcept,
    brandName: fullName,
    cleanDisplayWordmark: wordmark,
    colorPalette,
    canvasBackground,
    styleCategory: '2d_vector_flat',
    userRequestedAdjustments: adjustmentFeedback,
    actionTarget: contextType,
    actionCommands: actionCommands.length > 0 ? actionCommands : undefined,
    explanationSummary
  };
}

/**
 * Genera 4 Prompts de Propuesta o Refinamiento usando el Criterio Semántico
 */
export function buildSemanticLogoPrompts(intent: SemanticBrandIntent): { id: string; name: string; prompt: string }[] {
  const { symbolConcept, cleanDisplayWordmark, colorPalette, canvasBackground, userRequestedAdjustments } = intent;
  const colorPhrase = colorPalette.map(c => c.name).join(' and ') + ' color harmony';

  const adjustmentClause = userRequestedAdjustments
    ? ` Refined design incorporating client directive: "${userRequestedAdjustments}".`
    : '';

  return [
    {
      id: 'prop_modern_vector',
      name: userRequestedAdjustments ? 'Variante 1: Ajuste Moderno & Equilibrado' : 'Propuesta 1: Isotipo Vectorial Moderno & Equilibrado',
      prompt: `Minimalist 2D flat vector brand logo for "${cleanDisplayWordmark}". Central emblem is a clean modern 2D flat vector graphic icon: ${symbolConcept} in ${colorPhrase}.${adjustmentClause} Centered below is the typography "${cleanDisplayWordmark}". Presented on ${canvasBackground}, sharp clean edges, flat 2D graphic design branding, Behance Dribbble modern logo standard.`
    },
    {
      id: 'prop_line_art',
      name: userRequestedAdjustments ? 'Variante 2: Ajuste Lineal & Geometría Fina' : 'Propuesta 2: Minimalista Lineal & Geometría Fina',
      prompt: `Modern continuous line art 2D vector logo for "${cleanDisplayWordmark}". Refined geometric 2D line art icon of a ${symbolConcept} in ${colorPhrase}.${adjustmentClause} Below is the wordmark "${cleanDisplayWordmark}". ${canvasBackground}, sharp crisp lines, 2D vector graphic design, elegant minimalist branding.`
    },
    {
      id: 'prop_dynamic_curves',
      name: userRequestedAdjustments ? 'Variante 3: Ajuste Dinámico con Formas Fluidas' : 'Propuesta 3: Isotipo Dinámico con Formas Fluidas',
      prompt: `Dynamic modern 2D vector brand mark icon for "${cleanDisplayWordmark}". Fluid geometric flat 2D vector icon of a ${symbolConcept} in ${colorPhrase}.${adjustmentClause} Below is the bold modern wordmark "${cleanDisplayWordmark}". Flat 2D vector graphic on ${canvasBackground}, balanced corporate mark.`
    },
    {
      id: 'prop_clean_composition',
      name: userRequestedAdjustments ? 'Variante 4: Ajuste Tipográfico & Emblema 2D' : 'Propuesta 4: Composición Tipográfica & Símbolo 2D',
      prompt: `Clean balanced corporate 2D vector emblem logo for "${cleanDisplayWordmark}". Modern 2D graphic icon of a ${symbolConcept} positioned with clean typography "${cleanDisplayWordmark}" in ${colorPhrase}.${adjustmentClause} ${canvasBackground}, flat vector branding standard.`
    }
  ];
}

/**
 * Gestión del ADN Creativo de la Marca para sincronización continua con la Asesoría
 */
export function saveBrandCreativeDna(dna: BrandCreativeDna): void {
  try {
    const storageKey = `futura_brand_dna_${dna.brandName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
    localStorage.setItem(storageKey, JSON.stringify(dna));
    localStorage.setItem('futura_active_brand_dna', JSON.stringify(dna));
  } catch (err) {
    console.warn("Failed to persist Brand Creative DNA:", err);
  }
}

export function loadActiveBrandCreativeDna(brandName?: string): BrandCreativeDna | null {
  try {
    if (brandName) {
      const storageKey = `futura_brand_dna_${brandName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    }
    const active = localStorage.getItem('futura_active_brand_dna');
    if (active) return JSON.parse(active);
  } catch {}
  return null;
}

/**
 * Evaluación interna e inteligente de relevancia entre lo que el cliente escribe
 * y lo conversado en la Asesoría Estratégica.
 * Solo si el cliente intenta hacer contenido relacionado a lo hablado en la asesoría,
 * el sistema enriquece internamente la generación sin requerir ningún clic manual.
 */
export function evaluateAdvisoryRelevance(
  userPrompt: string,
  dna: BrandCreativeDna | null
): { isRelevant: boolean; strategicEnrichment?: string } {
  if (!dna || !userPrompt || !userPrompt.trim()) {
    return { isRelevant: false };
  }

  const promptNorm = userPrompt.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  
  // Extraer términos significativos del ADN de la asesoría
  const dnaTerms: string[] = [];
  if (dna.keySymbol) dnaTerms.push(...dna.keySymbol.toLowerCase().split(/\s+/));
  if (dna.coreConcept) dnaTerms.push(...dna.coreConcept.toLowerCase().split(/\s+/));
  if (dna.activeCampaignTheme) dnaTerms.push(...dna.activeCampaignTheme.toLowerCase().split(/\s+/));
  if (dna.recentDirectives) {
    dna.recentDirectives.forEach(dir => {
      dnaTerms.push(...dir.toLowerCase().split(/\s+/));
    });
  }

  // Filtrar palabras comunes cortas
  const stopWords = new Set([
    'de', 'la', 'el', 'en', 'y', 'a', 'un', 'una', 'para', 'con', 'por', 'los', 'las', 'del',
    'que', 'al', 'se', 'o', 'su', 'este', 'esta', 'como', 'mas', 'pero', 'sus', 'le', 'ya',
    'mi', 'tu', 'sin', 'sobre', 'diseno', 'marca', 'logo', 'flyer', 'anuncio', 'hacer', 'crear'
  ]);

  const cleanKeywords = Array.from(
    new Set(
      dnaTerms
        .map(t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, ''))
        .filter(t => t.length > 3 && !stopWords.has(t))
    )
  );

  if (cleanKeywords.length === 0) {
    return { isRelevant: false };
  }

  // Verificar si alguna palabra clave relevante aparece en el prompt del usuario
  const matchedKeywords = cleanKeywords.filter(keyword => promptNorm.includes(keyword));

  if (matchedKeywords.length > 0) {
    // Es relevante: sintetizar directriz estratégica acordada en asesoría
    const directivesSummary = dna.recentDirectives && dna.recentDirectives.length > 0
      ? dna.recentDirectives[dna.recentDirectives.length - 1]
      : `${dna.keySymbol || dna.coreConcept}`;

    return {
      isRelevant: true,
      strategicEnrichment: `[Alineación Estratégica SPE Asesoría: ${directivesSummary}]`
    };
  }

  return { isRelevant: false };
}

function renderTrigCurvedText(
  text: string,
  cx: number,
  cy: number,
  r: number,
  startAngleDeg: number,
  endAngleDeg: number,
  fontSize: number,
  fill: string,
  fontFamily: string,
  isBottom = false
): string {
  const chars = text.split('');
  const n = chars.length;
  if (n === 0) return '';
  const angleStep = (endAngleDeg - startAngleDeg) / (n > 1 ? n - 1 : 1);
  let svg = '';
  for (let i = 0; i < n; i++) {
    const angleDeg = startAngleDeg + i * angleStep;
    const angleRad = (angleDeg * Math.PI) / 180;
    const x = cx + r * Math.cos(angleRad);
    const y = cy + r * Math.sin(angleRad);
    const rotation = isBottom ? angleDeg - 90 : angleDeg + 90;
    const charRaw = chars[i];
    const charEscaped = charRaw === '&' ? '&amp;' : (charRaw === '<' ? '&lt;' : (charRaw === '>' ? '&gt;' : (charRaw === '"' ? '&quot;' : charRaw)));
    svg += `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-family="${fontFamily}" font-weight="900" font-size="${fontSize}" fill="${fill}" text-anchor="middle" dominant-baseline="central" transform="rotate(${rotation.toFixed(2)}, ${x.toFixed(2)}, ${y.toFixed(2)})">${charEscaped}</text>\n`;
  }
  return svg;
}

/**
 * Generador Maestro de Logotipos Vectoriales 2D (Estándar Definitivo de Futura).
 * Produce un SVG auténtico de alta resolución (800x800) con isotipo geométrico puro
 * y tipografía comercial nítida, blindado contra alteraciones indeseadas.
 */
export function generateVectorBrandLogoSVG(params: {
  brandName: string;
  userWords?: string;
  colors?: { hex: string; name: string }[];
  variantIndex?: number;
  canvasBackground?: string;
}): string {
  const intent = interpretBrandIntent({
    brandName: params.brandName,
    userWords: params.userWords || '',
    contextType: 'logos'
  });

  const hierarchy = separateBrandAndDescriptor(params.brandName, params.userWords || '');
  const cleanName = hierarchy.displayName;
  let subtext = hierarchy.commercialDescriptor;
  const initials = hierarchy.initials;

  const semantic = analyzeBrandSemantics(params.brandName, params.userWords || '');
  if (!subtext && semantic.commercialPurpose) {
    subtext = semantic.commercialPurpose.toUpperCase().trim();
  }

  // Limpiar y refinar descriptor para evitar etiquetas fiscales como "COMERCIO MINORISTA DE..."
  if (subtext) {
    if (/\b(?:importaci[óo]n|importaciones|imports?)\b/i.test(subtext) || /\b(?:importaci[óo]n|importaciones)\b/i.test(params.userWords || '')) {
      subtext = 'IMPORTACIONES';
    } else if (/^COMERCIO\s+MINORISTA\s+DE\s+/i.test(subtext)) {
      subtext = subtext.replace(/^COMERCIO\s+MINORISTA\s+DE\s+/i, '').trim();
    } else if (/^COMERCIO\s+MINORISTA/i.test(subtext)) {
      subtext = 'TIENDA & BOUTIQUE';
    }
  }

  const vIdx = Math.abs(params.variantIndex !== undefined ? params.variantIndex % 6 : 0);
  const palette = (params.colors && params.colors.length > 0)
    ? params.colors
    : (intent.colorPalette.length > 0 ? intent.colorPalette : semantic.defaultColors);
  const isWhiteSolid = vIdx === 5;
  const hex1 = isWhiteSolid ? '#FFFFFF' : (palette[0]?.hex || '#0A0A0C');
  const hex2 = isWhiteSolid ? '#FFFFFF' : (palette[1]?.hex || (hex1 === '#0A0A0C' || hex1 === '#000000' ? '#EAB308' : '#0A0A0C'));
  const hex3 = isWhiteSolid ? '#FFFFFF' : (palette[2]?.hex || hex1);

  const isDark = vIdx === 3 ||
                 (params.canvasBackground || '').toLowerCase().includes('black') ||
                 (params.canvasBackground || '').toLowerCase().includes('negro') ||
                 (intent.canvasBackground || '').toLowerCase().includes('black') ||
                 (intent.canvasBackground || '').toLowerCase().includes('negro');

  const isTransparent = vIdx === 4 || vIdx === 5 ||
                        (params.canvasBackground || '').toLowerCase().includes('trans') ||
                        !(params.canvasBackground || '').toLowerCase().includes('white');
  const bgColor = isDark ? '#090D16' : '#FFFFFF';
  const textFill = isDark || isWhiteSolid ? '#FFFFFF' : (hex2 === '#0A0A0C' || hex2 === '#000000' ? hex2 : '#0A0A0C');
  const subtextFill = isDark || isWhiteSolid ? (isWhiteSolid ? '#FFFFFF' : hex1) : (hex1 === '#EAB308' || hex1 === '#FBBF24' ? '#CA8A04' : hex1);

  const conceptLower = `${semantic.category || ''} ${semantic.archetype || ''} ${semantic.primaryIconConcept || ''} ${semantic.commercialPurpose || ''} ${intent.symbolConcept || ''} ${params.userWords || ''} ${params.brandName}`.toLowerCase();
  const gradId = `grad_${Math.random().toString(36).substr(2, 9)}`;
  const accentGradId = `acc_${Math.random().toString(36).substr(2, 9)}`;

  let symbolArtwork = '';

  // =========================================================================
  // 00-FUTURA. AUTO-RECONOCIMIENTO DEL ECOSISTEMA PROPIO: FUTURA
  // =========================================================================
  if (cleanName.trim() === 'FUTURA' && /\b(ai|software|suite|inteligencia artificial)\b/i.test(conceptLower)) {
    if (vIdx === 0) {
      // PROPUESTA 1: Monograma F Cuántico Minimalista con Nodos Neuronales
      symbolArtwork = `
        <g transform="translate(400, 285) scale(1.2)">
          <defs>
            <linearGradient id="futuraGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#06B6D4"/>
              <stop offset="100%" stop-color="#7C3AED"/>
            </linearGradient>
            <filter id="futuraGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <path d="M -45,-70 L 45,-70 L 45,-45 L -15,-45 L -15,-15 L 30,-15 L 30,10 L -15,10 L -15,70 L -45,70 Z" fill="url(#futuraGrad1)" rx="4" />
          <circle cx="45" cy="-57" r="7" fill="#00F5D4" filter="url(#futuraGlow)" />
          <circle cx="30" cy="-2" r="6" fill="#00F5D4" filter="url(#futuraGlow)" />
          <circle cx="-15" cy="70" r="5" fill="#7C3AED" />
          <line x1="5" y1="-70" x2="35" y2="-70" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" />
          <line x1="-5" y1="-15" x2="20" y2="-15" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" />
        </g>
      `;
    } else if (vIdx === 1) {
      // PROPUESTA 2: Lockup Monograma F Interlocking con Facetas Angulares
      symbolArtwork = `
        <g transform="translate(400, 285) scale(1.18)">
          <path d="M -50,-65 L 40,-65 L 25,-35 L -15,-35 L -15,-5 L 20,-5 L 5,20 L -15,20 L -15,70 L -50,70 Z" fill="url(#${gradId})" />
          <path d="M 45,-65 L 55,-40 L 35,-40 Z" fill="${hex1}" opacity="0.9" />
          <path d="M 25,-5 L 35,20 L 15,20 Z" fill="${hex2}" opacity="0.9" />
          <circle cx="0" cy="2" r="78" fill="none" stroke="${hex1}" stroke-width="1.5" stroke-dasharray="8,6" opacity="0.4" />
        </g>
      `;
    } else if (vIdx === 2) {
      // PROPUESTA 3: Isotipo Dinámico Aerodinámico con Ondas de Frecuencia
      symbolArtwork = `
        <g transform="translate(400, 285) scale(1.22)">
          <path d="M -40,-60 C 0,-75 40,-70 50,-50 C 60,-30 40,-10 0,-5 L 0,25 C 25,25 45,35 40,55 C 35,70 10,75 -20,65 L -40,55 L -40,-60 Z" fill="none" stroke="url(#${gradId})" stroke-width="7" stroke-linejoin="round" />
          <path d="M -15,-40 L 25,-40" stroke="${hex1}" stroke-width="5" stroke-linecap="round" />
          <path d="M -15,5 L 15,5" stroke="${hex2}" stroke-width="5" stroke-linecap="round" />
          <circle cx="0" cy="-5" r="8" fill="#FFFFFF" stroke="${hex1}" stroke-width="3" />
        </g>
      `;
    } else {
      // PROPUESTA 4: Edición Dark Luxury Obsidian Prestige
      symbolArtwork = `
        <g transform="translate(400, 285) scale(1.2)">
          <rect x="-75" y="-75" width="150" height="150" rx="24" fill="#0A0E17" stroke="url(#${accentGradId})" stroke-width="3" />
          <path d="M -35,-50 L 35,-50 L 35,-30 L -10,-30 L -10,-5 L 25,-5 L 25,15 L -10,15 L -10,50 L -35,50 Z" fill="url(#${gradId})" />
          <circle cx="35" cy="-40" r="5" fill="#06B6D4" />
          <circle cx="25" cy="5" r="4.5" fill="#7C3AED" />
        </g>
      `;
    }
  }

  // =========================================================================
  // 00-A. NICHO: SALUD, MEDICINA, TRAUMATOLOGÍA, ORTOPEDIA & ESPECIALIDADES MÉDICAS
  // =========================================================================
  else if (conceptLower.includes('traumatolog') || conceptLower.includes('ortoped') || conceptLower.includes('medic') || conceptLower.includes('médic') || conceptLower.includes('doctor') || conceptLower.includes('salud') || conceptLower.includes('clinic') || conceptLower.includes('hospital') || conceptLower.includes('cirug') || conceptLower.includes('cardio') || conceptLower.includes('pediatr')) {
    if (vIdx === 0) {
      // PROPUESTA 1: Cruz Médica de Autor con Columna Vertebral Biomecánica y Articulación Estilizada
      symbolArtwork = `
        <g transform="translate(400, 285) scale(1.15)">
          <!-- Cruz Médica Suiza Estilizada -->
          <path d="M -24,-70 L 24,-70 L 24,-24 L 70,-24 L 70,24 L 24,24 L 24,70 L -24,70 L -24,24 L -70,24 L -70,-24 L -24,-24 Z" fill="url(#${gradId})" stroke="${hex2}" stroke-width="4" rx="8" />
          <!-- Columna Vertebral / Eje Biomecánico Central -->
          <ellipse cx="0" cy="-45" rx="10" ry="7" fill="#FFFFFF" opacity="0.95" />
          <ellipse cx="0" cy="-25" rx="13" ry="8" fill="#FFFFFF" opacity="0.95" />
          <ellipse cx="0" cy="0" rx="16" ry="9" fill="#FFFFFF" opacity="0.95" />
          <ellipse cx="0" cy="25" rx="13" ry="8" fill="#FFFFFF" opacity="0.95" />
          <ellipse cx="0" cy="45" rx="10" ry="7" fill="#FFFFFF" opacity="0.95" />
          <!-- Articulaciones y Nervaduras Anatómicas de Precisión -->
          <circle cx="-45" cy="0" r="6" fill="${hex2}" />
          <circle cx="45" cy="0" r="6" fill="${hex2}" />
          <line x1="-38" y1="0" x2="-18" y2="0" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
          <line x1="18" y1="0" x2="38" y2="0" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
          <!-- Destellos de Pulcritud Médica -->
          <circle cx="58" cy="-52" r="5" fill="url(#${accentGradId})" />
          <circle cx="-58" cy="-52" r="5" fill="url(#${accentGradId})" />
        </g>
      `;
    } else if (vIdx === 1) {
      // PROPUESTA 2: Escudo Heráldico Clínico con Caduceo y Alas de Curación
      symbolArtwork = `
        <g transform="translate(400, 285) scale(1.15)">
          <!-- Escudo Contorno de Alta Autoridad Médica -->
          <path d="M 0,-75 C 55,-75 68,-30 68,20 C 68,60 0,85 0,85 C 0,85 -68,60 -68,20 C -68,-30 -55,-75 0,-75 Z" fill="none" stroke="${hex1}" stroke-width="6" />
          <path d="M 0,-65 C 45,-65 56,-25 56,16 C 56,50 0,72 0,72 C 0,72 -56,50 -56,16 C -56,-25 -45,-65 0,-65 Z" fill="url(#${accentGradId})" opacity="0.15" />
          <!-- Cruz Suiza y Vara de Esculapio -->
          <rect x="-8" y="-50" width="16" height="90" rx="4" fill="${hex1}" />
          <rect x="-35" y="-15" width="70" height="16" rx="4" fill="${hex1}" />
          <circle cx="0" cy="-56" r="8" fill="${hex2}" />
          <!-- Alas Biomecánicas de Restauración -->
          <path d="M -12,-35 C -35,-55 -55,-40 -50,-20 C -35,-25 -20,-28 -12,-28 Z" fill="${hex2}" opacity="0.9" />
          <path d="M 12,-35 C 35,-55 55,-40 50,-20 C 35,-25 20,-28 12,-28 Z" fill="${hex2}" opacity="0.9" />
        </g>
      `;
    } else if (vIdx === 2) {
      // PROPUESTA 3: Isotipo Dinámico con Pulso Biomecánico y Columna de Movilidad
      symbolArtwork = `
        <g transform="translate(400, 285) scale(1.2)">
          <!-- Arco de Movilidad y Salud Articular -->
          <circle cx="0" cy="0" r="70" fill="none" stroke="${hex1}" stroke-width="4" stroke-dasharray="14,8" opacity="0.35" />
          <!-- Pulso de Vida / Electrocardiograma estilizado con articulación central -->
          <path d="M -65,10 L -30,10 L -18,-35 L 0,40 L 18,-25 L 30,10 L 65,10" fill="none" stroke="url(#${gradId})" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Vértebra / Articulación Anatómica Esférica -->
          <circle cx="0" cy="-25" r="14" fill="${hex2}" stroke="#FFFFFF" stroke-width="3" />
          <circle cx="0" cy="-25" r="7" fill="#FFFFFF" />
          <line x1="-35" y1="-50" x2="35" y2="-50" stroke="${hex2}" stroke-width="2" stroke-linecap="round" />
        </g>
      `;
    } else {
      // PROPUESTA 4: Emblema Prestige Dark con Cruz Suiza y Monograma de Especialista
      symbolArtwork = `
        <g transform="translate(400, 285) scale(1.15)">
          <circle cx="0" cy="0" r="80" fill="#0A0E17" stroke="url(#${accentGradId})" stroke-width="5" />
          <circle cx="0" cy="0" r="68" fill="none" stroke="${hex2}" stroke-width="1.5" stroke-dasharray="6,4" opacity="0.6" />
          <!-- Cruz Dorada Central -->
          <path d="M -14,-45 L 14,-45 L 14,-14 L 45,-14 L 45,14 L 14,14 L 14,45 L -14,45 L -14,14 L -45,14 L -45,-14 L -14,-14 Z" fill="url(#${accentGradId})" opacity="0.25" />
          <!-- Iniciales del Especialista en Tipografía de Autor -->
          <text x="0" y="14" text-anchor="middle" fill="#FFFFFF" font-family="'Cinzel', 'Playfair Display', serif" font-weight="bold" font-size="44" letter-spacing="4px">${initials}</text>
        </g>
      `;
    }
  }

  // =========================================================================
  // 00. NICHO: JUGOS NATURALES, FRUTAS, ZUMOS, SMOOTHIES, PULPA & CÍTRICOS
  // =========================================================================
  else if (conceptLower.includes('jugo') || conceptLower.includes('zumo') || conceptLower.includes('smoothie') || conceptLower.includes('batido') || conceptLower.includes('fruta') || conceptLower.includes('frut') || conceptLower.includes('citric') || conceptLower.includes('cítr') || conceptLower.includes('naranja') || conceptLower.includes('pulpa') || conceptLower.includes('refresc')) {
    if (vIdx === 0) {
      // PROPUESTA 1: Rodaja Cítrica Solar Jugosa con Hojas Orgánicas y Gotas de Salpicadura
      symbolArtwork = `
        <g transform="translate(400, 285) scale(1.18)">
          <circle cx="0" cy="0" r="74" fill="${hex1}" stroke="${hex2}" stroke-width="6" />
          <circle cx="0" cy="0" r="64" fill="#FFFFFF" />
          <circle cx="0" cy="0" r="58" fill="url(#${gradId})" />
          <path d="M 0,-48 A 48 48 0 0 1 34,-34 L 6,-6 A 8 8 0 0 0 0,-8 Z" fill="#FFFFFF" opacity="0.92" />
          <path d="M 34,-34 A 48 48 0 0 1 48,0 L 8,-6 A 8 8 0 0 0 6,-6 Z" fill="#FFFFFF" opacity="0.92" />
          <path d="M 48,0 A 48 48 0 0 1 34,34 L 8,6 A 8 8 0 0 0 8,-6 Z" fill="#FFFFFF" opacity="0.92" />
          <path d="M 34,34 A 48 48 0 0 1 0,48 L 6,8 A 8 8 0 0 0 8,6 Z" fill="#FFFFFF" opacity="0.92" />
          <path d="M 0,48 A 48 48 0 0 1 -34,34 L -6,8 A 8 8 0 0 0 6,8 Z" fill="#FFFFFF" opacity="0.92" />
          <path d="M -34,34 A 48 48 0 0 1 -48,0 L -8,6 A 8 8 0 0 0 -6,8 Z" fill="#FFFFFF" opacity="0.92" />
          <path d="M -48,0 A 48 48 0 0 1 -34,-34 L -8,-6 A 8 8 0 0 0 -8,6 Z" fill="#FFFFFF" opacity="0.92" />
          <path d="M -34,-34 A 48 48 0 0 1 0,-48 L -6,-8 A 8 8 0 0 0 -8,-6 Z" fill="#FFFFFF" opacity="0.92" />
          <path d="M -24,-70 C -45,-95 -10,-105 0,-76 C 10,-105 45,-95 24,-70 Z" fill="#16A34A" stroke="#FFFFFF" stroke-width="2" />
          <line x1="0" y1="-76" x2="0" y2="-94" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" />
          <circle cx="68" cy="-55" r="7" fill="url(#${accentGradId})" />
          <circle cx="82" cy="-35" r="4.5" fill="${hex1}" />
          <circle cx="-68" cy="-55" r="6" fill="url(#${accentGradId})" />
        </g>
      `;
    } else if (vIdx === 1) {
      // PROPUESTA 2: Botella Silueta de Jugo Pura con Ventana Cítrica
      symbolArtwork = `
        <g transform="translate(400, 285) scale(1.15)">
          <path d="M -22,-75 L 22,-75 L 22,-60 C 35,-45 42,-25 42,20 C 42,65 30,75 0,75 C -30,75 -42,65 -42,20 C -42,-25 -35,-45 -22,-60 Z" fill="url(#${gradId})" stroke="${hex2}" stroke-width="4" stroke-linejoin="round" />
          <rect x="-16" y="-88" width="32" height="15" rx="3" fill="${hex2}" />
          <circle cx="0" cy="18" r="26" fill="#FFFFFF" />
          <circle cx="0" cy="18" r="20" fill="${hex1}" />
          <circle cx="0" cy="18" r="7" fill="#FFFFFF" />
          <path d="M -36,2 C -20,12 0,-8 36,2 L 38,50 C 25,65 0,65 -38,50 Z" fill="url(#${accentGradId})" opacity="0.85" />
          <path d="M 18,-65 C 38,-75 48,-60 38,-48 C 28,-36 18,-45 18,-65 Z" fill="#16A34A" />
        </g>
      `;
    } else if (vIdx === 2) {
      // PROPUESTA 3: Isotipo Dinámico Fluido con Gota Splash y Hoja Botánica
      symbolArtwork = `
        <g transform="translate(400, 285) scale(1.2)">
          <path d="M 0,-80 C 45,-25 65,10 65,35 C 65,68 36,88 0,88 C -36,88 -65,68 -65,35 C -65,10 -45,-25 0,-80 Z" fill="url(#${gradId})" stroke="${hex2}" stroke-width="4" />
          <path d="M 0,-40 C 28,-10 38,20 18,48 C 0,32 0,0 0,-40 Z" fill="#16A34A" opacity="0.9" />
          <path d="M -42,32 C -42,15 -28,0 -12,-15" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" />
          <circle cx="38" cy="10" r="8" fill="#FCD34D" />
          <circle cx="48" cy="-14" r="5" fill="#FFFFFF" />
        </g>
      `;
    } else {
      // PROPUESTA 4: Escudo Heráldico de Fruta Real con Corona de Reyes
      symbolArtwork = `
        <g transform="translate(400, 285) scale(1.15)">
          <path d="M -45,-55 L -35,-85 L -10,-65 L 0,-92 L 10,-65 L 35,-85 L 45,-55 Z" fill="url(#${accentGradId})" stroke="${hex2}" stroke-width="3" stroke-linejoin="round" />
          <circle cx="0" cy="-94" r="4" fill="#FFFFFF" />
          <circle cx="-35" cy="-87" r="3.5" fill="#FFFFFF" />
          <circle cx="35" cy="-87" r="3.5" fill="#FFFFFF" />
          <path d="M 0,-50 L 65,-25 C 65,40 38,78 0,95 C -38,78 -65,40 -65,-25 Z" fill="${isDark ? '#0A0E17' : '#FFFFFF'}" stroke="url(#${accentGradId})" stroke-width="5" stroke-linejoin="round" />
          <circle cx="0" cy="18" r="32" fill="url(#${gradId})" />
          <path d="M 0,18 L 18,0 L 0,-18 L -18,0 Z" fill="${hex2}" opacity="0.8" />
          <circle cx="0" cy="18" r="8" fill="#FFFFFF" />
          <path d="M -15,-18 C -25,-32 -5,-35 0,-20 C 5,-35 25,-32 15,-18 Z" fill="#16A34A" />
        </g>
      `;
    }
  }
  // =========================================================================
  // 0A. NICHO: ÁRABE, SULTÁN, ORIENTAL, ISLÁMICO & MEDIO ORIENTE (REALEZA Y TRADICIÓN)
  // =========================================================================
  else if (conceptLower.includes('arabe') || conceptLower.includes('árabe') || conceptLower.includes('sultan') || conceptLower.includes('sultán') || conceptLower.includes('oriental') || conceptLower.includes('mezquita') || conceptLower.includes('emiratos') || conceptLower.includes('dubai') || conceptLower.includes('arabesc') || conceptLower.includes('morisc')) {
    if (vIdx === 0) {
      // PROPUESTA 1: Corona Imperial de Sultán con Cúpula Morisca, Media Luna Creciente y Espigas Doradas
      symbolArtwork = `
        <g transform="translate(400, 290) scale(1.15)">
          <!-- Media Luna Árabe en la cúspide con estrella -->
          <path d="M 0,-105 C 16,-105 28,-95 28,-80 C 28,-65 16,-55 0,-55 C -6,-55 -12,-57 -16,-60 C -10,-68 -10,-92 -16,-100 C -12,-103 -6,-105 0,-105 Z" fill="url(#${gradId})" />
          <polygon points="12,-80 15,-72 23,-72 17,-67 19,-59 12,-63 5,-59 7,-67 1,-72 9,-72" fill="url(#${gradId})" />
          
          <!-- Cúpula / Corona de Sultán Otomano Imperial -->
          <path d="M 0,-60 C 28,-40 55,-10 65,30 C 50,30 35,28 0,35 C -35,28 -50,30 -65,30 C -55,-10 -28,-40 0,-60 Z" fill="url(#${gradId})" />
          <path d="M 0,-45 C 16,-30 32,-10 38,20 C 20,20 10,22 0,25 C -10,22 -20,20 -38,20 C -32,-10 -16,-30 0,-45 Z" fill="${isDark ? '#0A0A0E' : hex2}" opacity="0.95" />
          
          <!-- Base de Corona Árabe en Herradura -->
          <path d="M -75,40 C -75,32 -60,25 0,25 C 60,25 75,32 75,40 L 80,60 C 80,68 60,72 0,72 C -60,72 -80,68 -80,60 Z" fill="url(#${gradId})" />
          
          <!-- Gemas reales grabadas en oro -->
          <circle cx="-50" cy="50" r="5" fill="${isDark ? '#0A0A0E' : hex2}" />
          <circle cx="-25" cy="50" r="5" fill="${isDark ? '#0A0A0E' : hex2}" />
          <circle cx="0" cy="50" r="7" fill="${isDark ? '#0A0A0E' : hex2}" />
          <circle cx="25" cy="50" r="5" fill="${isDark ? '#0A0A0E' : hex2}" />
          <circle cx="50" cy="50" r="5" fill="${isDark ? '#0A0A0E' : hex2}" />
          
          <!-- Espigas de trigo entrelazadas a los lados (Panadería Real) -->
          <path d="M -85,25 Q -105,-15 -80,-55" fill="none" stroke="url(#${gradId})" stroke-width="4" stroke-linecap="round" />
          <path d="M -88,-40 Q -100,-48 -90,-60 Q -80,-50 -88,-40 Z" fill="url(#${gradId})" />
          <path d="M -85,-20 Q -98,-28 -90,-38 Q -78,-30 -85,-20 Z" fill="url(#${gradId})" />
          <path d="M 85,25 Q 105,-15 80,-55" fill="none" stroke="url(#${gradId})" stroke-width="4" stroke-linecap="round" />
          <path d="M 88,-40 Q 100,-48 90,-60 Q 80,-50 88,-40 Z" fill="url(#${gradId})" />
          <path d="M 85,-20 Q 98,-28 90,-38 Q 78,-30 85,-20 Z" fill="url(#${gradId})" />
        </g>
      `;
    } else if (vIdx === 1) {
      // PROPUESTA 2: Media Luna Árabe Envolvente con Espiga Central de Trigo y Hogaza
      symbolArtwork = `
        <g transform="translate(400, 290) scale(1.15)">
          <!-- Gran Media Luna Creciente Árabe en Oro Líquido -->
          <path d="M 30,-85 C 75,-70 95,-15 75,45 C 55,95 -10,105 -55,85 C 5,80 50,45 45,-15 C 40,-55 10,-80 30,-85 Z" fill="url(#${gradId})" />
          
          <!-- Espiga de trigo dorada estilizada en el eje central -->
          <line x1="-15" y1="80" x2="-15" y2="-75" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="4" stroke-linecap="round" />
          <path d="M -15,-65 C -30,-75 -35,-60 -15,-50 C 5,-60 0,-75 -15,-65 Z" fill="url(#${gradId})" />
          <path d="M -15,-45 C -35,-55 -40,-40 -15,-30 C 10,-40 5,-55 -15,-45 Z" fill="url(#${gradId})" />
          <path d="M -15,-25 C -35,-35 -40,-20 -15,-10 C 10,-20 5,-35 -15,-25 Z" fill="url(#${gradId})" />
          <path d="M -15,-5 C -35,-15 -40,0 -15,10 C 10,0 5,-15 -15,-5 Z" fill="url(#${gradId})" />
          <path d="M -15,15 C -35,5 -40,20 -15,30 C 10,20 5,5 -15,15 Z" fill="url(#${gradId})" />
          
          <!-- Hogaza de Pan Artesanal Dorada en la base -->
          <path d="M -65,55 C -65,30 -25,25 -15,25 C -5,25 35,30 35,55 C 35,70 -5,75 -15,75 C -25,75 -65,70 -65,55 Z" fill="none" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="6" />
          <path d="M -40,40 Q -35,55 -30,65" stroke="url(#${gradId})" stroke-width="3" stroke-linecap="round" />
          <path d="M -15,35 Q -15,55 -15,68" stroke="url(#${gradId})" stroke-width="3" stroke-linecap="round" />
          <path d="M 10,40 Q 5,55 0,65" stroke="url(#${gradId})" stroke-width="3" stroke-linecap="round" />
        </g>
      `;
    } else if (vIdx === 2) {
      // PROPUESTA 3: Portal Morisco en Herradura con Corona de Sultán en Oro Pulido
      symbolArtwork = `
        <g transform="translate(400, 290) scale(1.15)">
          <!-- Portal / Arco en herradura morisco con remate moroccan arch -->
          <path d="M -70,75 L -70,10 C -70,-35 -40,-80 0,-90 C 40,-80 70,-35 70,10 L 70,75" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-linecap="round" />
          <path d="M -52,75 L -52,15 C -52,-25 -25,-65 0,-72 C 25,-65 52,-25 52,15 L 52,75" fill="none" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="3" stroke-dasharray="6,4" />
          
          <!-- Corona de Sultán central en el interior del arco -->
          <path d="M 0,-45 L 25,-15 L 45,-30 L 35,15 L -35,15 L -45,-30 L -25,-15 Z" fill="url(#${gradId})" />
          <circle cx="0" cy="-55" r="5" fill="url(#${gradId})" />
          <circle cx="-48" cy="-38" r="4" fill="url(#${gradId})" />
          <circle cx="48" cy="-38" r="4" fill="url(#${gradId})" />
          
          <!-- Espiga de trigo horizontal en la base -->
          <line x1="-60" y1="45" x2="60" y2="45" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="4" stroke-linecap="round" />
          <polygon points="0,35 15,45 0,55 -15,45" fill="url(#${gradId})" />
          <polygon points="-25,37 -15,45 -25,53 -35,45" fill="url(#${gradId})" />
          <polygon points="25,37 35,45 25,53 15,45" fill="url(#${gradId})" />
        </g>
      `;
    } else {
      // PROPUESTA 4: Emblema Sagrado Octogonal Islámico (Rub el Hizb) con Corona Real
      symbolArtwork = `
        <g transform="translate(400, 290) scale(1.15)">
          <!-- Estrella Islámica de 8 Puntas (Rub el Hizb) con dos cuadrados entrelazados -->
          <rect x="-80" y="-80" width="160" height="160" fill="none" stroke="url(#${gradId})" stroke-width="5" rx="8" />
          <rect x="-80" y="-80" width="160" height="160" fill="none" stroke="url(#${gradId})" stroke-width="5" rx="8" transform="rotate(45)" />
          
          <!-- Círculo interior con patrón de arabesco geométrico -->
          <circle cx="0" cy="0" r="68" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" stroke="url(#${gradId})" stroke-width="2" stroke-dasharray="4,4" />
          
          <!-- Media Luna Creciente y Estrella en Oro -->
          <path d="M 0,-38 C 12,-38 20,-30 20,-18 C 20,-6 12,2 0,2 C -5,2 -9,0 -12,-3 C -8,-9 -8,-27 -12,-33 C -9,-36 -5,-38 0,-38 Z" fill="url(#${gradId})" />
          <polygon points="8,-18 10,-12 16,-12 11,-8 13,-2 8,-5 3,-2 5,-8 0,-12 6,-12" fill="url(#${gradId})" />
          
          <!-- Corona de Sultán en la base del sello -->
          <path d="M -35,15 L -20,-5 L 0,8 L 20,-5 L 35,15 L 25,32 L -25,32 Z" fill="url(#${gradId})" />
          <circle cx="0" cy="22" r="4" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" />
          <circle cx="-15" cy="22" r="3" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" />
          <circle cx="15" cy="22" r="3" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" />
        </g>
      `;
    }
  }
  // =========================================================================
  // 0B. NICHO: PANADERÍA, PASTELERÍA, REPOSTERÍA, HORNO & TRIGO
  // =========================================================================
  else if (conceptLower.includes('panader') || conceptLower.includes('pan ') || conceptLower.includes('panes') || conceptLower.includes('trigo') || conceptLower.includes('espiga') || conceptLower.includes('pasteler') || conceptLower.includes('reposter') || conceptLower.includes('horno') || conceptLower.includes('bakery') || conceptLower.includes('croissant')) {
    if (vIdx === 0) {
      // Espigas de Trigo Cruzadas con Hogaza Artesanal
      symbolArtwork = `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -60,25 C -60,-5 -20,-15 0,-15 C 20,-15 60,-5 60,25 C 60,50 20,55 0,55 C -20,55 -60,50 -60,25 Z" fill="url(#${gradId})" />
          <path d="M -35,15 Q -25,30 -20,42" stroke="${isDark ? '#0A0A0E' : hex2}" stroke-width="3" stroke-linecap="round" />
          <path d="M 0,10 Q 0,30 0,45" stroke="${isDark ? '#0A0A0E' : hex2}" stroke-width="3" stroke-linecap="round" />
          <path d="M 35,15 Q 25,30 20,42" stroke="${isDark ? '#0A0A0E' : hex2}" stroke-width="3" stroke-linecap="round" />
          <!-- Dos Espigas doradas cruzadas en heráldica -->
          <path d="M -65,55 Q -85,10 -55,-45" fill="none" stroke="url(#${gradId})" stroke-width="5" stroke-linecap="round" />
          <path d="M -60,-35 Q -72,-45 -62,-55 Q -52,-45 -60,-35 Z" fill="url(#${gradId})" />
          <path d="M -58,-15 Q -72,-25 -62,-35 Q -50,-25 -58,-15 Z" fill="url(#${gradId})" />
          <path d="M 65,55 Q 85,10 55,-45" fill="none" stroke="url(#${gradId})" stroke-width="5" stroke-linecap="round" />
          <path d="M 60,-35 Q 72,-45 62,-55 Q 52,-45 60,-35 Z" fill="url(#${gradId})" />
          <path d="M 58,-15 Q 72,-25 62,-35 Q 50,-25 58,-15 Z" fill="url(#${gradId})" />
        </g>
      `;
    } else if (vIdx === 1) {
      // Rodillo panadero y gorro de chef tradicional
      symbolArtwork = `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -45,-15 C -65,-35 -30,-75 0,-65 C 30,-75 65,-35 45,-15 L 40,5 L -40,5 Z" fill="url(#${gradId})" />
          <rect x="-40" y="5" width="80" height="15" rx="4" fill="${isDark ? '#FFFFFF' : hex2}" />
          <!-- Rodillo de amasar -->
          <rect x="-65" y="32" width="130" height="16" rx="6" fill="url(#${gradId})" />
          <line x1="-80" y1="40" x2="-65" y2="40" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="6" stroke-linecap="round" />
          <line x1="65" y1="40" x2="80" y2="40" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="6" stroke-linecap="round" />
        </g>
      `;
    } else if (vIdx === 2) {
      // Sol de horno tradicional y espiga central
      symbolArtwork = `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -55,45 C -55,-25 55,-25 55,45" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-linecap="round" />
          <line x1="0" y1="45" x2="0" y2="-55" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="4" stroke-linecap="round" />
          <path d="M 0,-45 C -15,-55 -20,-40 0,-30 C 20,-40 15,-55 0,-45 Z" fill="url(#${gradId})" />
          <path d="M 0,-25 C -15,-35 -20,-20 0,-10 C 20,-20 15,-35 0,-25 Z" fill="url(#${gradId})" />
          <path d="M 0,-5 C -15,-15 -20,0 0,10 C 20,0 15,-15 0,-5 Z" fill="url(#${gradId})" />
        </g>
      `;
    } else {
      // Sello circular de panadería tradicional
      symbolArtwork = `
        <g transform="translate(400, 290) scale(1.15)">
          <circle cx="0" cy="0" r="75" fill="none" stroke="url(#${gradId})" stroke-width="7" />
          <circle cx="0" cy="0" r="62" fill="none" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="2" stroke-dasharray="6,4" />
          <path d="M -35,10 C -35,-15 35,-15 35,10 C 35,28 -35,28 -35,10 Z" fill="url(#${gradId})" />
          <path d="M -18,0 Q -12,12 -8,22" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="2.5" />
          <path d="M 0,-5 Q 0,12 0,24" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="2.5" />
          <path d="M 18,0 Q 12,12 8,22" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="2.5" />
        </g>
      `;
    }
  }
  // =========================================================================
  // 1. NICHO: MARÍTIMO, NÁUTICO, NAVAL & REPARACIONES MARÍTIMAS
  // =========================================================================
  else if (conceptLower.includes('maritim') || conceptLower.includes('marítim') || conceptLower.includes('yate') || conceptLower.includes('barco') || conceptLower.includes('naval') || conceptLower.includes('nautic') || conceptLower.includes('embarcac') || conceptLower.includes('lancha') || conceptLower.includes('ancla') || conceptLower.includes('timon')) {
    if (vIdx === 0) {
      // ÍCONO 1: Yate Deportivo Aerodinámico con Olas y Llave de Reparación
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.15)">
          <!-- Yate deportivo aerodinámico con casco afilado y cabina -->
          <path d="M -85,15 L -20,15 L 75,-15 L 85,-5 L 50,25 L -75,25 Z" fill="${hex1}" stroke="#0F172A" stroke-width="5" stroke-linejoin="round" />
          <path d="M -35,15 L 15,15 L 45,-5 L 10,-5 Z" fill="${hex2}" opacity="0.9" />
          <!-- Olas marinas fluidas -->
          <path d="M -95,35 C -65,20 -35,45 -5,35 C 25,25 55,45 85,35 C 95,32 105,38 110,40" fill="none" stroke="${hex1}" stroke-width="7" stroke-linecap="round" />
          <path d="M -75,50 C -45,35 -15,60 15,50 C 45,40 75,60 100,50" fill="none" stroke="${hex2}" stroke-width="5" stroke-linecap="round" />
          <!-- Herramienta de reparación mecánica náutica -->
          <line x1="-30" y1="-25" x2="15" y2="10" stroke="${hex2}" stroke-width="8" stroke-linecap="round" />
          <circle cx="-35" cy="-30" r="14" fill="none" stroke="${hex2}" stroke-width="6" />
        </g>
      `;
    } else {
      // ÍCONO 2: Timón Náutico de Barco con Engranaje de Reparación Naval
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.15)">
          <!-- Timón náutico de barco -->
          <circle cx="0" cy="0" r="55" fill="none" stroke="${hex1}" stroke-width="12" />
          <circle cx="0" cy="0" r="22" fill="${hex2}" stroke="#0F172A" stroke-width="4" />
          <line x1="0" y1="-75" x2="0" y2="75" stroke="${hex1}" stroke-width="9" stroke-linecap="round" />
          <line x1="-75" y1="0" x2="75" y2="0" stroke="${hex1}" stroke-width="9" stroke-linecap="round" />
          <line x1="-53" y1="-53" x2="53" y2="53" stroke="${hex1}" stroke-width="8" stroke-linecap="round" />
          <line x1="53" y1="-53" x2="-53" y2="53" stroke="${hex1}" stroke-width="8" stroke-linecap="round" />
          <!-- Olas marinas de fondo -->
          <path d="M -50,68 C -25,58 0,72 25,62 C 38,58 50,64 55,66" fill="none" stroke="${hex2}" stroke-width="6" stroke-linecap="round" />
        </g>
      `;
    }
  }
  // =========================================================================
  // NICHO: ESTATUA DE LA LIBERTAD, LIBERTY & ANTORCHA
  // =========================================================================
  else if (conceptLower.includes('libertad') || conceptLower.includes('estatua') || conceptLower.includes('liberty') || conceptLower.includes('antorcha')) {
    if (vIdx === 0) {
      // ÍCONO 1: Antorcha de la Libertad con Llama Ascendente Geométrica
      symbolArtwork = `
        <g transform="translate(400, 240) scale(1.05)">
          <!-- Llama radiante exterior -->
          <path d="M 0,-85 C 25,-55 35,-30 15,-10 C 35,-15 30,-35 25,-45 C 40,-25 40,0 20,20 C -2,40 -25,25 -25,-5 C -25,-30 -5,-55 0,-85 Z" fill="${hex1}" stroke="#0F172A" stroke-width="4" stroke-linejoin="round" />
          <!-- Núcleo de la llama interior -->
          <path d="M 0,-60 C 15,-40 20,-20 10,-5 C 2,-10 5,-25 0,-35 C -5,-20 -5,5 -10,-5 C -15,-20 0,-40 0,-60 Z" fill="${hex2}" opacity="0.9" />
          <!-- Plato superior de la antorcha -->
          <path d="M -35,18 L 35,18 L 22,35 L -22,35 Z" fill="${hex2}" stroke="#0F172A" stroke-width="5" stroke-linejoin="round" />
          <line x1="-30" y1="22" x2="30" y2="22" stroke="#FFFFFF" stroke-width="3" />
          <!-- Mango cónico de la antorcha -->
          <path d="M -16,35 L 16,35 L 8,95 L -8,95 Z" fill="${hex1}" stroke="#0F172A" stroke-width="5" stroke-linejoin="round" />
          <line x1="0" y1="35" x2="0" y2="95" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
          <!-- Base esférica inferior del mango -->
          <circle cx="0" cy="100" r="10" fill="${hex2}" stroke="#0F172A" stroke-width="4" />
        </g>
      `;
    } else {
      // ÍCONO 2: Corona Radiante de 7 Picos de la Estatua de la Libertad con Código Web </>
      symbolArtwork = `
        <g transform="translate(400, 270) scale(1.15)">
          <!-- Corona de 7 Rayos Radiantes de la Estatua de la Libertad -->
          <path d="M 0,-70 L 6,-25 L -6,-25 Z" fill="${hex1}" stroke="#0F172A" stroke-width="3" />
          <path d="M 28,-64 L 18,-23 L 9,-26 Z" fill="${hex1}" stroke="#0F172A" stroke-width="3" />
          <path d="M -28,-64 L -9,-26 L -18,-23 Z" fill="${hex1}" stroke="#0F172A" stroke-width="3" />
          <path d="M 52,-48 L 28,-18 L 20,-23 Z" fill="${hex1}" stroke="#0F172A" stroke-width="3" />
          <path d="M -52,-48 L -20,-23 L -28,-18 Z" fill="${hex1}" stroke="#0F172A" stroke-width="3" />
          <path d="M 68,-22 L 34,-10 L 29,-16 Z" fill="${hex1}" stroke="#0F172A" stroke-width="3" />
          <path d="M -68,-22 L -29,-16 L -34,-10 Z" fill="${hex1}" stroke="#0F172A" stroke-width="3" />
          <!-- Diadema / Banda de la Corona -->
          <path d="M -45,-12 C -20,-22 20,-22 45,-12 L 40,8 C 20,-2 -20,-2 -40,8 Z" fill="${hex2}" stroke="#0F172A" stroke-width="5" stroke-linejoin="round" />
          <circle cx="-25" cy="-5" r="4" fill="#FFFFFF" />
          <circle cx="0" cy="-10" r="4" fill="#FFFFFF" />
          <circle cx="25" cy="-5" r="4" fill="#FFFFFF" />
          <!-- Corchetes de Código Web </> estilizados abajo -->
          <path d="M -45,28 L -65,48 L -45,68" fill="none" stroke="${hex1}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 45,28 L 65,48 L 45,68" fill="none" stroke="${hex1}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />
          <line x1="-12" y1="72" x2="12" y2="24" stroke="${hex2}" stroke-width="7" stroke-linecap="round" />
        </g>
      `;
    }
  }
  // =========================================================================
  // 2. NICHO: CALZADO INFANTIL, ZAPATOS PARA NIÑOS & KIDS SHOES
  // =========================================================================
  else if (conceptLower.includes('calzado infantil') || conceptLower.includes('zapatos para niños') || conceptLower.includes('zapateria infantil') || conceptLower.includes('zapatería infantil') || conceptLower.includes('zapatito') || conceptLower.includes('kids shoes') || (conceptLower.includes('zapato') && (conceptLower.includes('niño') || conceptLower.includes('infantil') || conceptLower.includes('bebe') || conceptLower.includes('kids')))) {
    if (vIdx === 0) {
      // ÍCONO 1: Zapatito Infantil Sneaker Moderno con Estrella y Agujetas
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.35)">
          <!-- Suela acolchada flexible del zapatito -->
          <path d="M -65,30 C -60,42 -40,45 0,45 C 45,45 75,40 75,25 C 75,18 60,18 45,22 C 10,22 -20,20 -50,20 C -60,20 -65,22 -65,30 Z" fill="${hex2}" stroke="#0F172A" stroke-width="4" />
          <line x1="-55" y1="32" x2="65" y2="32" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
          <!-- Cuerpo del Sneaker / Zapatito Infantil -->
          <path d="M -60,20 C -60,-15 -45,-35 -20,-35 C -5,-35 5,-15 15,-10 C 35,-10 60,0 65,20 Z" fill="${hex1}" stroke="#0F172A" stroke-width="5" stroke-linejoin="round" />
          <!-- Puntera protectora redondeada -->
          <path d="M 35,20 C 35,8 55,8 65,20 Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="4" />
          <!-- Detalle de Estrella infantil en el lateral -->
          <polygon points="-25,-8 -22,-1 -15,-1 -20,4 -18,11 -25,7 -32,11 -30,4 -35,-1 -28,-1" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5" />
          <!-- Agujetas juguetonas -->
          <line x1="-8" y1="-25" x2="8" y2="-18" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" />
          <line x1="-5" y1="-15" x2="12" y2="-8" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" />
          <circle cx="8" cy="-28" r="4" fill="${hex2}" />
          <circle cx="-12" cy="-32" r="4" fill="${hex2}" />
        </g>
      `;
    } else {
      // ÍCONO 2: Huellita de Piecito Infantil con Estrellas de Alegría
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.35)">
          <!-- Planta del piecito infantil -->
          <path d="M -15,35 C -25,35 -30,20 -25,0 C -22,-15 -10,-25 5,-25 C 18,-25 25,-12 20,5 C 16,18 10,35 -15,35 Z" fill="${hex1}" stroke="#0F172A" stroke-width="5" />
          <!-- Deditos redondos del piecito -->
          <circle cx="-12" cy="-36" r="8" fill="${hex2}" stroke="#0F172A" stroke-width="3" />
          <circle cx="2" cy="-38" r="7" fill="${hex2}" stroke="#0F172A" stroke-width="3" />
          <circle cx="15" cy="-34" r="6" fill="${hex2}" stroke="#0F172A" stroke-width="3" />
          <circle cx="25" cy="-26" r="5" fill="${hex2}" stroke="#0F172A" stroke-width="3" />
          <circle cx="31" cy="-16" r="4" fill="${hex2}" stroke="#0F172A" stroke-width="3" />
          <!-- Estrellita mágica de paso juguetón -->
          <polygon points="-40,-15 -37,-8 -30,-8 -35,-3 -33,4 -40,0 -47,4 -45,-3 -50,-8 -43,-8" fill="#FBBF24" stroke="#0F172A" stroke-width="3" />
          <!-- Estela de paso curva -->
          <path d="M -45,25 C -35,48 5,55 35,42" fill="none" stroke="${hex2}" stroke-width="5" stroke-linecap="round" stroke-dasharray="6,6" />
        </g>
      `;
    }
  }
  // =========================================================================
  // 3. NICHO: SUPERMERCADO, MERCADOS, CARRITO DE COMPRAS & VÍVERES
  // =========================================================================
  else if (conceptLower.includes('supermercado') || conceptLower.includes('super mercado') || conceptLower.includes('supermarket') || conceptLower.includes('carrito') || conceptLower.includes('abarrote') || conceptLower.includes('viveres') || conceptLower.includes('víveres') || (conceptLower.includes('mercado') && !conceptLower.includes('mar'))) {
    if (vIdx === 0) {
      // ÍCONO 1: Carrito de Supermercado Moderno con Víveres
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.4)">
          <!-- Cesta del Carrito de Supermercado -->
          <path d="M -70,-35 L -50,-35 L -30,25 L 45,25 L 65,-25 L -40,-25" fill="none" stroke="${hex2}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Rejilla metálica del carrito -->
          <line x1="-15" y1="-25" x2="-10" y2="25" stroke="${hex2}" stroke-width="5" />
          <line x1="10" y1="-25" x2="15" y2="25" stroke="${hex2}" stroke-width="5" />
          <line x1="35" y1="-25" x2="35" y2="25" stroke="${hex2}" stroke-width="5" />
          <line x1="-35" y1="0" x2="55" y2="0" stroke="${hex2}" stroke-width="5" />
          <!-- Manubrio ergonómico -->
          <path d="M -70,-35 L -85,-35" stroke="${hex1}" stroke-width="9" stroke-linecap="round" />
          <!-- Ruedas del Carrito -->
          <circle cx="-20" cy="45" r="14" fill="${hex1}" stroke="#0F172A" stroke-width="4" />
          <circle cx="-20" cy="45" r="5" fill="#FFFFFF" />
          <circle cx="35" cy="45" r="14" fill="${hex1}" stroke="#0F172A" stroke-width="4" />
          <circle cx="35" cy="45" r="5" fill="#FFFFFF" />
          <!-- Artículos / Víveres en el Carrito (Bolsa y frutas frescas) -->
          <path d="M -15,-45 C -15,-55 5,-55 5,-45 L 20,-45 C 20,-60 40,-60 40,-45 L 45,-25 L -20,-25 Z" fill="${hex1}" stroke="#0F172A" stroke-width="4" />
          <circle cx="-5" cy="-35" r="6" fill="${hex2}" />
          <circle cx="25" cy="-35" r="6" fill="${hex2}" />
        </g>
      `;
    } else {
      // ÍCONO 2: Cesta de Compras Fresca & Víveres Ecológicos
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.4)">
          <!-- Cesta de compras -->
          <path d="M -60,-10 L 60,-10 L 45,45 L -45,45 Z" fill="${hex2}" opacity="0.9" stroke="#0F172A" stroke-width="6" stroke-linejoin="round" />
          <!-- Rejilla de la cesta -->
          <line x1="-35" y1="-10" x2="-25" y2="45" stroke="#FFFFFF" stroke-width="4" />
          <line x1="0" y1="-10" x2="0" y2="45" stroke="#FFFFFF" stroke-width="4" />
          <line x1="35" y1="-10" x2="25" y2="45" stroke="#FFFFFF" stroke-width="4" />
          <line x1="-50" y1="18" x2="50" y2="18" stroke="#FFFFFF" stroke-width="4" />
          <!-- Asas de la cesta -->
          <path d="M -40,-10 C -40,-45 40,-45 40,-10" fill="none" stroke="${hex1}" stroke-width="8" stroke-linecap="round" />
          <!-- Hojas / Alimentos frescos sobresaliendo -->
          <path d="M -15,-10 C -25,-40 0,-45 0,-10 Z" fill="${hex1}" />
          <path d="M 5,-10 C 15,-40 30,-35 20,-10 Z" fill="${hex1}" />
        </g>
      `;
    }
  }
  // =========================================================================
  // 4. NICHO: ENVÍOS, PAQUETERÍA, LOGÍSTICA & CORREO POSTAL
  // =========================================================================
  else if (conceptLower.includes('paquete') || conceptLower.includes('envio') || conceptLower.includes('envíos') || conceptLower.includes('correo') || conceptLower.includes('caja') || conceptLower.includes('delivery') || conceptLower.includes('logistica') || conceptLower.includes('courier') || conceptLower.includes('postal')) {
    if (vIdx === 0) {
      // PROPUESTA 1: Isotipo Isométrico 3D - Caja Postal con Cinta y Flecha de Velocidad
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.15)">
          <!-- Caras de la Caja Isométrica -->
          <!-- Tapa superior (Amarillo / Hex1) -->
          <polygon points="0,-75 75,-35 0,5 -75,-35" fill="url(#${gradId})" stroke="#0F172A" stroke-width="4" stroke-linejoin="round" />
          <!-- Cara lateral izquierda en sombra -->
          <polygon points="-75,-35 0,5 0,85 -75,45" fill="${hex1}" opacity="0.82" stroke="#0F172A" stroke-width="4" stroke-linejoin="round" />
          <!-- Cara lateral derecha en luz -->
          <polygon points="0,5 75,-35 75,45 0,85" fill="${hex1}" opacity="0.95" stroke="#0F172A" stroke-width="4" stroke-linejoin="round" />
          <!-- Cinta de Embalaje de Seguridad (Rojo / Hex2) -->
          <polygon points="-16,-67 16,-50 0,5 -32,-12" fill="${hex2}" />
          <polygon points="0,5 16,-3 16,85 0,85" fill="${hex2}" />
          <!-- Flecha de Velocidad / Fast Delivery sobre la caja -->
          <path d="M -45,15 L 45,-25 L 30,-25 L 45,-38 L 8,-20 L 22,-20 Z" fill="${hex2}" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round" />
          <!-- Destellos cinéticos de movimiento -->
          <line x1="-95" y1="20" x2="-80" y2="20" stroke="${hex2}" stroke-width="6" stroke-linecap="round" />
          <line x1="-105" y1="40" x2="-85" y2="40" stroke="${hex2}" stroke-width="6" stroke-linecap="round" />
        </g>
      `;
    } else if (vIdx === 1) {
      // PROPUESTA 2: Minimalista Lineal - Sobre de Correo Postal Aéreo con Alas de Rapidez
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.1)">
          <!-- Alas estilizadas de correo aéreo -->
          <path d="M -20,-10 C -60,-60 -130,-50 -135,10 C -100,5 -50,15 -20,10 Z" fill="url(#${accentGradId})" opacity="0.9" />
          <path d="M 20,-10 C 60,-60 130,-50 135,10 C 100,5 50,15 20,10 Z" fill="url(#${accentGradId})" opacity="0.9" />
          <!-- Sobre Postal Central -->
          <rect x="-65" y="-35" width="130" height="85" rx="8" fill="${hex1}" stroke="#0F172A" stroke-width="7" />
          <!-- Pliegue del sobre -->
          <polyline points="-65,-35 0,15 65,-35" fill="none" stroke="#0F172A" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" />
          <!-- Sello postal rojo de entrega certificada -->
          <circle cx="0" cy="18" r="16" fill="${hex2}" stroke="#FFFFFF" stroke-width="3" />
          <polyline points="-5,18 0,23 7,13" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
        </g>
      `;
    } else if (vIdx === 2) {
      // PROPUESTA 3: Isotipo Dinámico - Flechas de Flujo Continuo y Cubo en Movimiento
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.15)">
          <!-- Flecha envolvente superior (Rojo) -->
          <path d="M -70,-30 C -50,-80 40,-85 70,-40 L 85,-55 L 75,-15 L 35,-25 L 50,-40 C 25,-70 -40,-65 -55,-25 Z" fill="${hex2}" />
          <!-- Flecha envolvente inferior (Amarillo) -->
          <path d="M 70,30 C 50,80 -40,85 -70,40 L -85,55 L -75,15 L -35,25 L -50,40 C -25,70 40,65 55,25 Z" fill="${hex1}" />
          <!-- Paquete central suspendido -->
          <polygon points="0,-40 38,-18 0,4 -38,-18" fill="url(#${gradId})" stroke="#0F172A" stroke-width="4" />
          <polygon points="-38,-18 0,4 0,45 -38,23" fill="${hex1}" opacity="0.85" stroke="#0F172A" stroke-width="4" />
          <polygon points="0,4 38,-18 38,23 0,45" fill="${hex2}" opacity="0.95" stroke="#0F172A" stroke-width="4" />
        </g>
      `;
    } else {
      // PROPUESTA 4: Emblema Monograma - Escudo Heráldico de Seguridad Postal
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.05)">
          <!-- Escudo / Rombo Exterior -->
          <polygon points="0,-115 105,-40 105,45 0,115 -105,45 -105,-40" fill="none" stroke="${hex1}" stroke-width="8" stroke-linejoin="round" />
          <polygon points="0,-100 90,-35 90,38 0,100 -90,38 -90,-35" fill="none" stroke="${hex2}" stroke-width="2.5" stroke-dasharray="8,6" />
          <!-- Silueta de Caja y Monograma de Iniciales -->
          <polygon points="0,-45 50,-15 50,40 0,70 -50,40 -50,-15" fill="${isDark ? '#090D16' : '#FFFFFF'}" stroke="#0F172A" stroke-width="6" />
          <text x="0" y="24" text-anchor="middle" fill="${hex2}" font-family="'Montserrat', sans-serif" font-weight="900" font-size="46" letter-spacing="2px">${initials}</text>
          <!-- Tres estrellas de calidad superior -->
          <polygon points="0,-82 4,-72 15,-72 7,-65 10,-55 0,-61 -10,-55 -7,-65 -15,-72 -4,-72" fill="${hex1}" />
        </g>
      `;
    }
  }
  // =========================================================================
  // 2. NICHO: ILUMINACIÓN, LED & ELECTRICIDAD
  // =========================================================================
  else if (conceptLower.includes('led') || conceptLower.includes('iluminac') || conceptLower.includes('bombilla') || conceptLower.includes('foco') || conceptLower.includes('electric') || conceptLower.includes('luz')) {
    if (vIdx === 0) {
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.05)">
          <path d="M -60,10 C -65,-50 65,-50 60,10 C 45,35 25,45 25,65 L -25,65 C -25,45 -45,35 -60,10 Z" fill="none" stroke="${hex2}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round" />
          <path d="M 8,-35 L -18,0 L 4,0 L -8,38 L 22,-2 L 2,-2 Z" fill="${hex1}" />
          <line x1="0" y1="-65" x2="0" y2="-82" stroke="${hex2}" stroke-width="6" stroke-linecap="round" />
          <line x1="-55" y1="-45" x2="-70" y2="-58" stroke="${hex2}" stroke-width="6" stroke-linecap="round" />
          <line x1="55" y1="-45" x2="70" y2="-58" stroke="${hex2}" stroke-width="6" stroke-linecap="round" />
          <line x1="-20" y1="76" x2="20" y2="76" stroke="${textFill}" stroke-width="6" stroke-linecap="round" />
        </g>
      `;
    } else if (vIdx === 1) {
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.05)">
          <path d="M -50,-50 L 50,-50 L 25,50 L -25,50 Z" fill="none" stroke="${hex1}" stroke-width="10" stroke-linejoin="round" />
          <polygon points="0,-35 15,10 -15,10" fill="${hex2}" />
          <circle cx="0" cy="30" r="8" fill="${hex1}" />
        </g>
      `;
    } else if (vIdx === 2) {
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.1)">
          <path d="M -70,20 C -70,-50 0,-75 70,-40 C 30,-20 0,-10 -20,20 Z" fill="url(#${gradId})" />
          <path d="M 70,-20 C 70,50 0,75 -70,40 C -30,20 0,10 20,-20 Z" fill="url(#${accentGradId})" />
        </g>
      `;
    } else {
      symbolArtwork = `
        <g transform="translate(400, 300) scale(0.95)">
          <circle cx="0" cy="0" r="110" fill="none" stroke="${hex1}" stroke-width="8" />
          <circle cx="0" cy="0" r="95" fill="none" stroke="${hex2}" stroke-width="3" stroke-dasharray="6,6" />
          <path d="M 5,-40 L -20,5 L 5,5 L -10,45 L 25,0 L 0,0 Z" fill="${hex1}" />
        </g>
      `;
    }
  }
  // =========================================================================
  // 3. NICHO: CAFÉ, BEBIDAS & GOURMET
  // =========================================================================
  else if (conceptLower.includes('cafe') || conceptLower.includes('café') || conceptLower.includes('coffee') || conceptLower.includes('taza') || conceptLower.includes('barista')) {
    if (vIdx === 0) {
      symbolArtwork = `
        <g transform="translate(400, 300)">
          <path d="M -80,-20 L 80,-20 L 60,60 C 50,90 -50,90 -60,60 Z" fill="url(#${gradId})" />
          <path d="M 65,-5 C 95,-5 105,35 60,40" fill="none" stroke="${hex1}" stroke-width="12" stroke-linecap="round" />
          <path d="M -30,-50 C -40,-70 -20,-85 -30,-110" fill="none" stroke="${hex2}" stroke-width="6" stroke-linecap="round" />
          <path d="M 0,-45 C -10,-65 10,-80 0,-105" fill="none" stroke="${hex1}" stroke-width="6" stroke-linecap="round" />
          <path d="M 30,-50 C 20,-70 40,-85 30,-110" fill="none" stroke="${hex2}" stroke-width="6" stroke-linecap="round" />
        </g>
      `;
    } else if (vIdx === 1) {
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.1)">
          <ellipse cx="0" cy="0" rx="60" ry="85" fill="none" stroke="${hex1}" stroke-width="10" />
          <path d="M 0,-85 C -25,-40 -25,40 0,85 C 25,40 25,-40 0,-85 Z" fill="url(#${accentGradId})" />
        </g>
      `;
    } else if (vIdx === 2) {
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.1)">
          <path d="M -60,40 C -70,-30 0,-70 60,-30 C 70,40 0,70 -60,40 Z" fill="url(#${gradId})" />
          <circle cx="0" cy="-60" r="16" fill="${hex2}" />
        </g>
      `;
    } else {
      symbolArtwork = `
        <g transform="translate(400, 300) scale(0.95)">
          <circle cx="0" cy="0" r="110" fill="none" stroke="${hex1}" stroke-width="8" stroke-dasharray="10,6" />
          <circle cx="0" cy="0" r="95" fill="none" stroke="${hex2}" stroke-width="3" />
          <text x="0" y="24" text-anchor="middle" fill="${hex1}" font-family="'Montserrat', sans-serif" font-weight="900" font-size="52">${initials}</text>
        </g>
      `;
    }
  }
  // =========================================================================
  // 3.1 NICHO: CERVECERÍA, CERVEZA ARTESANAL, PUB & BAR (GASTRONOMÍA CERVECERA)
  // =========================================================================
  else if (/\b(cerveza|cervecer|cervezas|beer|brewery|artesanal|pub|barril|chopp|lupulo|lúpulo|malta|cebada|lager|ipa|ale|beers|stout)\b/i.test(conceptLower)) {
    if (vIdx === 0) {
      // PROPUESTA 1: Jarra Cervecera Artesanal con Corona de Espuma y Espigas de Cebada
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.15)">
          <!-- Corona de Espigas de Cebada y Malta -->
          <path d="M -70,-30 C -85,-10 -85,25 -65,55 C -55,70 -40,82 -25,90" fill="none" stroke="${hex2}" stroke-width="4.5" stroke-linecap="round" />
          <path d="M 70,-30 C 85,-10 85,25 65,55 C 55,70 40,82 25,90" fill="none" stroke="${hex2}" stroke-width="4.5" stroke-linecap="round" />
          <ellipse cx="-72" cy="-10" rx="6" ry="12" fill="${hex2}" transform="rotate(-25, -72, -10)" />
          <ellipse cx="-78" cy="15" rx="6" ry="12" fill="${hex2}" transform="rotate(-15, -78, 15)" />
          <ellipse cx="72" cy="-10" rx="6" ry="12" fill="${hex2}" transform="rotate(25, 72, -10)" />
          <ellipse cx="78" cy="15" rx="6" ry="12" fill="${hex2}" transform="rotate(15, 78, 15)" />
          <!-- Jarra Cervecera Robusta -->
          <path d="M -42,-15 L 42,-15 L 36,65 C 34,76 -34,76 -36,65 Z" fill="url(#${gradId})" />
          <!-- Canales Verticales de Vidrio en Relieve -->
          <line x1="-22" y1="-5" x2="-18" y2="55" stroke="${isDark ? '#0A0E17' : '#FFFFFF'}" stroke-width="3.5" opacity="0.4" stroke-linecap="round" />
          <line x1="0" y1="-5" x2="0" y2="58" stroke="${isDark ? '#0A0E17' : '#FFFFFF'}" stroke-width="3.5" opacity="0.4" stroke-linecap="round" />
          <line x1="22" y1="-5" x2="18" y2="55" stroke="${isDark ? '#0A0E17' : '#FFFFFF'}" stroke-width="3.5" opacity="0.4" stroke-linecap="round" />
          <!-- Asa Ergonómica de la Jarra -->
          <path d="M 40,-5 C 72,-5 72,50 35,55" fill="none" stroke="${hex1}" stroke-width="11" stroke-linecap="round" />
          <!-- Espuma Cremosa Abundante y Ondulada -->
          <path d="M -48,-15 C -55,-35 -30,-45 -20,-28 C -10,-48 18,-48 24,-28 C 35,-42 55,-32 48,-15 Z" fill="${isDark ? '#F8FAFC' : '#FFFFFF'}" stroke="${hex2}" stroke-width="3.5" />
          <circle cx="28" cy="5" r="4" fill="${isDark ? '#F8FAFC' : '#FFFFFF'}" opacity="0.8" />
        </g>
      `;
    } else if (vIdx === 1) {
      // PROPUESTA 2: Barril de Roble Artesanal de Cervecería con Monograma y Duelas Metálicas
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.18)">
          <!-- Contorno Oval del Barril -->
          <path d="M -45,-75 L 45,-75 C 70,-35 70,35 45,75 L -45,75 C -70,35 -70,-35 -45,-75 Z" fill="url(#${gradId})" stroke="${hex2}" stroke-width="4.5" />
          <!-- Flejes / Aros de Hierro Reforzado -->
          <path d="M -56,-45 C 0,-38 0,-38 56,-45" fill="none" stroke="${hex2}" stroke-width="4.5" stroke-linecap="round" />
          <path d="M -64,0 C 0,8 0,8 64,0" fill="none" stroke="${hex2}" stroke-width="5" stroke-linecap="round" />
          <path d="M -56,45 C 0,38 0,38 56,45" fill="none" stroke="${hex2}" stroke-width="4.5" stroke-linecap="round" />
          <!-- Sello / Medallón Central de Maestro Cervecero con Iniciales -->
          <circle cx="0" cy="0" r="32" fill="${isDark ? '#0A0E17' : '#FFFFFF'}" stroke="${hex2}" stroke-width="3" />
          <text x="0" y="11" text-anchor="middle" fill="${hex1}" font-family="'Cinzel', 'Playfair Display', serif" font-weight="900" font-size="28" letter-spacing="1px">${initials}</text>
          <!-- Grifo / Tap Cervecero Superior -->
          <polygon points="0,-75 7,-88 -7,-88" fill="${hex2}" />
        </g>
      `;
    } else if (vIdx === 2) {
      // PROPUESTA 3: Cono de Lúpulo Botánico Estilizado con Espigas Geométricas Cruzadas
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.15)">
          <!-- Espigas de Cebada Cruzadas de Fondo -->
          <line x1="-55" y1="65" x2="55" y2="-65" stroke="${hex2}" stroke-width="4" stroke-linecap="round" opacity="0.7" />
          <line x1="55" y1="65" x2="-55" y2="-65" stroke="${hex2}" stroke-width="4" stroke-linecap="round" opacity="0.7" />
          <!-- Cono de Lúpulo (Hops) - Capas de Hojas Geométricas Escalonadas -->
          <path d="M 0,-70 C 18,-60 25,-45 0,-32 C -25,-45 -18,-60 0,-70 Z" fill="url(#${gradId})" />
          <path d="M -30,-40 C -12,-30 0,-15 -22,0 C -42,-12 -38,-30 -30,-40 Z" fill="url(#${accentGradId})" />
          <path d="M 30,-40 C 38,-30 42,-12 22,0 C 0,-15 12,-30 30,-40 Z" fill="url(#${accentGradId})" />
          <path d="M -35,5 C -15,15 0,35 -24,48 C -45,35 -45,15 -35,5 Z" fill="url(#${gradId})" />
          <path d="M 35,5 C 45,15 45,35 24,48 C 0,35 15,15 35,5 Z" fill="url(#${gradId})" />
          <path d="M 0,-15 C 22,0 20,25 0,42 C -20,25 -22,0 0,-15 Z" fill="${hex2}" />
          <!-- Cierre Inferior del Lúpulo -->
          <path d="M 0,35 C 14,48 10,65 0,72 C -10,65 -14,48 0,35 Z" fill="url(#${gradId})" />
          <circle cx="0" cy="-78" r="4" fill="${hex2}" />
        </g>
      `;
    } else {
      // PROPUESTA 4: Emblema Dark / Craft Pub con Chopp y Corona de Espigas Doradas
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.15)">
          <!-- Anillo Circular Dentado Estilo Tapa de Botella (Crown Cap) -->
          <circle cx="0" cy="0" r="82" fill="none" stroke="${hex2}" stroke-width="5" stroke-dasharray="10,6" />
          <circle cx="0" cy="0" r="70" fill="url(#${gradId})" opacity="0.15" />
          <!-- Silueta Central de Botella o Jarra y Lúpulo -->
          <path d="M -22,-45 C -22,-60 22,-60 22,-45 L 22,35 C 22,48 -22,48 -22,35 Z" fill="none" stroke="${hex1}" stroke-width="6" stroke-linecap="round" />
          <path d="M -10,-60 L -10,-75 L 10,-75 L 10,-60" fill="none" stroke="${hex2}" stroke-width="5" />
          <!-- Inicial de la Cervecería Tallada en el Centro -->
          <text x="0" y="10" text-anchor="middle" fill="${hex2}" font-family="'Cinzel', 'Montserrat', serif" font-weight="900" font-size="38" letter-spacing="1px">${initials}</text>
          <!-- Año de Fundación o Distintivo Artesanal -->
          <text x="0" y="32" text-anchor="middle" fill="${hex1}" font-family="'Montserrat', sans-serif" font-weight="700" font-size="10" letter-spacing="3px">CRAFT BEER</text>
        </g>
      `;
    }
  }
  // =========================================================================
  // 4. NICHO: BURGERS, FAST FOOD, SMASH & GRILL (ALTA FIDELIDAD DE AUTOR)
  // =========================================================================
  else if (conceptLower.includes('burger') || conceptLower.includes('hamburguesa') || conceptLower.includes('smash') || conceptLower.includes('flame') || conceptLower.includes('fuego') || conceptLower.includes('grill') || conceptLower.includes('parrill')) {
    if (vIdx === 0) {
      // PROPUESTA 1: Minimalista Vectorial Moderno (Icono Gourmet Smash Burger con Sésamo y Cheddar Fundido)
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.35)">
          <!-- Pan Superior Artesanal Dorado -->
          <path d="M -70, -10 C -70, -68 70, -68 70, -10 C 70, -2 -70, -2 -70, -10 Z" fill="url(#${gradId})" />
          <!-- Semillas de Sésamo Finamente Diseñadas -->
          <ellipse cx="-35" cy="-35" rx="3.5" ry="6" fill="#FFFFFF" opacity="0.85" transform="rotate(-20, -35, -35)" />
          <ellipse cx="-10" cy="-46" rx="3.5" ry="6" fill="#FFFFFF" opacity="0.85" />
          <ellipse cx="16" cy="-40" rx="3.5" ry="6" fill="#FFFFFF" opacity="0.85" transform="rotate(18, 16, -40)" />
          <ellipse cx="42" cy="-25" rx="3.5" ry="6" fill="#FFFFFF" opacity="0.85" transform="rotate(32, 42, -25)" />
          <!-- Carne Smash Jugosa a la Parrilla -->
          <rect x="-75" y="0" width="150" height="16" rx="8" fill="#451A03" />
          <line x1="-55" y1="4" x2="-40" y2="12" stroke="#78350F" stroke-width="3" stroke-linecap="round" />
          <line x1="-25" y1="4" x2="-10" y2="12" stroke="#78350F" stroke-width="3" stroke-linecap="round" />
          <line x1="10" y1="4" x2="25" y2="12" stroke="#78350F" stroke-width="3" stroke-linecap="round" />
          <line x1="40" y1="4" x2="55" y2="12" stroke="#78350F" stroke-width="3" stroke-linecap="round" />
          <!-- Queso Cheddar Fundido Dripping -->
          <path d="M -72, 8 L 72, 8 L 68, 22 L 46, 22 L 38, 38 L 26, 22 L -8, 22 L -18, 44 L -32, 22 L -68, 22 Z" fill="#F59E0B" />
          <!-- Capa de Vegetales Frescos y Lechuga -->
          <path d="M -72, 26 C -58, 36 -46, 24 -34, 32 C -22, 40 -10, 26 2, 34 C 14, 42 26, 28 38, 36 C 50, 44 62, 30 72, 26 L -72, 26 Z" fill="#10B981" />
          <!-- Pan Inferior de Autor -->
          <path d="M -66, 40 L 66, 40 C 66, 60 -66, 60 -66, 40 Z" fill="url(#${gradId})" opacity="0.95" />
          <!-- Destellos Estelares de Calidad Gastronómica -->
          <polygon points="-85,-20 -82,-12 -74,-12 -80,-8 -78,0 -85,-4 -92,0 -90,-8 -96,-12 -88,-12" fill="${hex2}" />
          <polygon points="85,-20 88,-12 96,-12 90,-8 92,0 85,-4 78,0 80,-8 74,-12 82,-12" fill="${hex2}" />
        </g>
      `;
    } else if (vIdx === 1) {
      // PROPUESTA 2: Lineal Geométrico Preciso (Sello Gourmet con Espátulas Cruzadas de Chef)
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.15)">
          <!-- Anillo Exterior Geométrico de Alta Gama -->
          <circle cx="0" cy="0" r="105" fill="none" stroke="${hex1}" stroke-width="4" />
          <circle cx="0" cy="0" r="95" fill="none" stroke="${hex2}" stroke-width="2" stroke-dasharray="6,4" />
          <!-- Espátulas Cruzadas de Parrillero Maestro -->
          <g stroke="${hex2}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="0.65">
            <line x1="-70" y1="-70" x2="70" y2="70" />
            <rect x="-85" y="-85" width="26" height="32" rx="4" fill="none" transform="rotate(45, -72, -69)" />
            <line x1="70" y1="-70" x2="-70" y2="70" />
            <rect x="59" y="-85" width="26" height="32" rx="4" fill="none" transform="rotate(-45, 72, -69)" />
          </g>
          <!-- Silueta Central de Burger Lineal Sofisticada -->
          <path d="M -55,-12 C -55,-50 55,-50 55,-12 C 55,-4 -55,-4 -55,-12 Z" fill="none" stroke="${hex1}" stroke-width="7" stroke-linecap="round" />
          <line x1="-60" y1="6" x2="60" y2="6" stroke="${hex2}" stroke-width="8" stroke-linecap="round" />
          <path d="M -50,18 C -35,26 -20,16 0,22 C 20,28 35,18 50,22" fill="none" stroke="${hex1}" stroke-width="5" stroke-linecap="round" />
          <path d="M -52,32 C -52,48 52,48 52,32 Z" fill="none" stroke="${hex1}" stroke-width="7" stroke-linejoin="round" />
          <!-- Estrellas de Excelencia Gastronómica -->
          <polygon points="-30,-65 -27,-58 -20,-58 -25,-54 -23,-47 -30,-51 -37,-47 -35,-54 -40,-58 -33,-58" fill="${hex2}" />
          <polygon points="0,-72 3,-65 10,-65 5,-61 7,-54 0,-58 -7,-54 -5,-61 -10,-65 -3,-65" fill="${hex1}" />
          <polygon points="30,-65 33,-58 40,-58 35,-54 37,-47 30,-51 23,-47 25,-54 20,-58 27,-58" fill="${hex2}" />
        </g>
      `;
    } else if (vIdx === 2) {
      // PROPUESTA 3: Isotipo Dinámico Contemporáneo (Gran Flama de Parrilla integrada con Burger)
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <!-- Gran Flama Dinámica Sizzling de Alto Impacto -->
          <path d="M 0,-105 C 40,-65 75,-20 65,35 C 55,85 -5,105 -50,85 C -85,65 -85,15 -55,-25 C -60,-5 -50,15 -35,25 C -30,-20 0,-60 0,-105 Z" fill="url(#${gradId})" />
          <!-- Fusión Interna: Burger en Relieve de Alto Contraste -->
          <g transform="translate(0, 10)">
            <path d="M -45,-18 C -45,-46 45,-46 45,-18 Z" fill="${isDark ? '#FFFFFF' : '#0F172A'}" opacity="0.95" />
            <rect x="-50" y="-8" width="100" height="12" rx="6" fill="#F59E0B" />
            <path d="M -46,12 C -46,28 46,28 46,12 Z" fill="${isDark ? '#FFFFFF' : '#0F172A'}" opacity="0.95" />
          </g>
          <!-- Chispas y Brasas Voladoras -->
          <circle cx="55" cy="-45" r="5" fill="#F59E0B" />
          <circle cx="70" cy="-25" r="3.5" fill="#EF4444" />
          <circle cx="-65" cy="-40" r="4" fill="#F59E0B" />
        </g>
      `;
    } else {
      // PROPUESTA 4: Emblema Corporativo Heráldico (Black Edition con Escudo y Corona de Sabor)
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.15)">
          <!-- Escudo Heráldico con Borde de Oro Forjado -->
          <path d="M 0,-95 L 85,-45 L 70,45 C 55,85 0,110 0,110 C 0,110 -55,85 -70,45 L -85,-45 Z" fill="${isDark ? '#111420' : '#090D16'}" stroke="url(#${gradId})" stroke-width="6" stroke-linejoin="round" />
          <path d="M 0,-85 L 75,-40 L 62,40 C 48,75 0,98 0,98 C 0,98 -48,75 -62,40 L -75,-40 Z" fill="none" stroke="${hex2}" stroke-width="2" stroke-dasharray="5,4" opacity="0.7" />
          <!-- Corona Imperial en la Cúspide del Burger -->
          <path d="M -30,-45 L -20,-28 L 0,-42 L 20,-28 L 30,-45 L 35,-15 L -35,-15 Z" fill="url(#${gradId})" />
          <circle cx="0" cy="-48" r="4" fill="#FFFFFF" />
          <circle cx="-32" cy="-49" r="3" fill="#FFFFFF" />
          <circle cx="32" cy="-49" r="3" fill="#FFFFFF" />
          <!-- Burger Real en Oro y Relieve -->
          <path d="M -42,-8 C -42,-22 42,-22 42,-8 Z" fill="url(#${gradId})" />
          <rect x="-46" y="-2" width="92" height="10" rx="5" fill="#F59E0B" />
          <path d="M -40,14 C -40,24 40,24 40,14 Z" fill="url(#${gradId})" />
          <!-- Estrellas Doradas de Calidad Premium -->
          <text x="0" y="55" text-anchor="middle" fill="${hex2}" font-family="'Montserrat', sans-serif" font-weight="900" font-size="16" letter-spacing="4px">★ ★ ★</text>
        </g>
      `;
    }
  }
  // =========================================================================
  // 4A_AUTO. NICHO: AUTOMOTRIZ, TALLERES, MECÁNICA, PINTURA, CHAPA, DETAILING & CARROCERÍA DE ÉLITE
  // =========================================================================
  else if (conceptLower.includes('carro') || conceptLower.includes('auto') || conceptLower.includes('mecanic') || conceptLower.includes('taller') || conceptLower.includes('pintura') || conceptLower.includes('chapa') || conceptLower.includes('latoneria') || conceptLower.includes('detailing') || conceptLower.includes('car wash') || conceptLower.includes('autolavado') || conceptLower.includes('lavado') || conceptLower.includes('clean') || conceptLower.includes('carroceria') || conceptLower.includes('motor') || conceptLower.includes('repuesto') || conceptLower.includes('coche') || conceptLower.includes('vehic') || conceptLower.includes('machelo')) {
    if (vIdx === 0) {
      // PROPUESTA 1: Cresta Aerodinámica de Bólido / Velocidad de Laca Brillante con Destello Cerámico
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <!-- Silueta Aerodinámica de Superdeportivo / Velocidad de Laca -->
          <path d="M -75,20 C -60,-10 -25,-42 20,-42 C 45,-42 68,-30 80,-15 C 65,-12 40,-8 15,-8 C -25,-8 -55,6 -75,20 Z" fill="url(#${gradId})" />
          <!-- Línea de Reflejo de Carrocería Cromada de Alta Precisión -->
          <path d="M -80,26 C -40,12 10,2 75,-6 C 55,2 15,14 -40,28 C -60,32 -75,30 -80,26 Z" fill="url(#${accentGradId})" opacity="0.9" />
          <!-- Halo envolvente de túnel de viento y acabado espejo -->
          <path d="M -65,-30 C -20,-60 45,-55 75,-25" fill="none" stroke="${hex1}" stroke-width="4" stroke-linecap="round" stroke-dasharray="10,6" opacity="0.4" />
          <!-- Vórtice de velocidad inferior -->
          <path d="M -50,42 C 0,38 45,26 65,10" fill="none" stroke="url(#${accentGradId})" stroke-width="3.5" stroke-linecap="round" />
          <!-- Destello de Pulido Espejo / Cerámica de 8 Puntas -->
          <g transform="translate(25, -42) scale(0.9)">
            <path d="M 0,-18 L 4,-5 L 17,-5 L 7,3 L 11,16 L 0,8 L -11,16 L -7,3 L -17,-5 L -4,-5 Z" fill="url(#${accentGradId})" stroke="${hex1}" stroke-width="1" />
            <circle cx="0" cy="0" r="3" fill="#FFFFFF" />
          </g>
        </g>
      `;
    } else if (vIdx === 1) {
      // PROPUESTA 2: Isotipo Lineal de Autor (Pistola de Pintura HVLP en Doble Anillo - Estilo Lanchas Lechería)
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.18)">
          <!-- Anillo Exterior Punteado de Ingeniería y Calidad Certificada -->
          <circle cx="0" cy="0" r="88" fill="none" stroke="${hex1}" stroke-width="3" stroke-dasharray="6,5" opacity="0.4" />
          <circle cx="0" cy="0" r="74" fill="none" stroke="url(#${accentGradId})" stroke-width="2" opacity="0.75" />
          <!-- Silueta Lineal Continua de Pistola de Pintura Profesional HVLP -->
          <path d="M -30,-40 L 20,-40 C 26,-40 30,-36 30,-30 L 30,-20 L -30,-20 Z" fill="url(#${gradId})" />
          <rect x="30" y="-35" width="16" height="10" rx="2" fill="url(#${accentGradId})" />
          <!-- Boquilla de Dispersión Micrométrica -->
          <polygon points="46,-35 56,-30 46,-25" fill="url(#${accentGradId})" />
          <!-- Mango Ergonómico Lineal en Ángulo -->
          <path d="M -10,-20 L -25,45 C -27,52 -20,58 -12,58 L 2,58 C 8,58 12,52 10,45 L -2,-20 Z" fill="url(#${gradId})" />
          <!-- Gatillo de Control Preciso -->
          <path d="M 12,-18 C 18,-5 18,10 6,22" fill="none" stroke="url(#${accentGradId})" stroke-width="4.5" stroke-linecap="round" />
          <!-- Cono de Pulverización de Pintura en Partículas Espejo -->
          <path d="M 58,-30 L 80,-52 M 60,-30 L 88,-30 M 58,-30 L 80,-8" stroke="url(#${accentGradId})" stroke-width="3" stroke-linecap="round" opacity="0.8" />
          <!-- Gota de Laca Brillante Pura de Acabado Final -->
          <path d="M 0,-70 C 14,-56 16,-48 0,-44 C -16,-48 -14,-56 0,-70 Z" fill="url(#${accentGradId})" />
        </g>
      `;
    } else if (vIdx === 2) {
      // PROPUESTA 3: Monograma de Autor Deportivo con Inicial de Marca y Disco Metálico (Estilo Bahía Bar)
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <!-- Disco de Textura Metálica Acento en el Lateral (Estilo Bahía Bar) -->
          <circle cx="48" cy="22" r="32" fill="url(#${accentGradId})" opacity="0.85" />
          <circle cx="48" cy="22" r="24" fill="none" stroke="${hex1}" stroke-width="1.5" stroke-dasharray="3,3" opacity="0.6" />
          <!-- 3 Líneas Finas de Precisión Cromadas que Atraviesan el Símbolo -->
          <line x1="-12" y1="-75" x2="-12" y2="75" stroke="${hex1}" stroke-width="2" opacity="0.4" />
          <line x1="0" y1="-80" x2="0" y2="80" stroke="url(#${accentGradId})" stroke-width="2.5" />
          <line x1="12" y1="-75" x2="12" y2="75" stroke="${hex1}" stroke-width="2" opacity="0.4" />
          <!-- Monograma de Autor Imponente con Cortes Geométricos Dinámicos -->
          <text x="-16" y="38" text-anchor="middle" fill="${textFill}" font-family="'Oswald', 'Montserrat', sans-serif" font-weight="900" font-size="110" letter-spacing="-4px">${cleanName.charAt(0).toUpperCase() || 'M'}</text>
          <!-- Destello de Calidad Artesanal en la Unión -->
          <circle cx="48" cy="22" r="5" fill="#FFFFFF" />
        </g>
      `;
    } else {
      // PROPUESTA 4: Escudo Heráldico Blindado de Alta Carrocería (Estilo Yamilet Rodríguez)
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.15)">
          <!-- Escudo Exterior Biselado con Doble Ribete Metálico -->
          <path d="M 0,-85 L 68,-52 C 68,18 42,65 0,90 C -42,65 -68,18 -68,-52 Z" fill="url(#${gradId})" stroke="${hex1}" stroke-width="4" stroke-linejoin="round" />
          <!-- Bisel Interior de Relieve Plateado / Crema -->
          <path d="M 0,-70 L 54,-42 C 54,12 34,50 0,72 C -34,50 -54,12 -54,-42 Z" fill="${isDark ? '#0F172A' : '#F8FAFC'}" stroke="url(#${accentGradId})" stroke-width="3" stroke-linejoin="round" />
          <!-- Cresta de Bólido / Carrocería de Precisión Central -->
          <path d="M -36,8 C -24,-12 -8,-25 15,-25 C 28,-25 36,-18 40,-8 C 30,-5 18,-2 4,-2 C -18,-2 -30,4 -36,8 Z" fill="url(#${accentGradId})" />
          <!-- Corona de 3 Estrellas de Maestría Certificada -->
          <g transform="translate(0, 28) scale(0.8)">
            <text x="-25" y="0" text-anchor="middle" fill="url(#${accentGradId})" font-size="18">★</text>
            <text x="0" y="-4" text-anchor="middle" fill="url(#${accentGradId})" font-size="22">★</text>
            <text x="25" y="0" text-anchor="middle" fill="url(#${accentGradId})" font-size="18">★</text>
          </g>
        </g>
      `;
    }
  }
  // =========================================================================
  // 4B. NICHO: SERVICIOS INTEGRALES, MULTISERVICIOS, SOLUCIONES CORPORATIVAS & MANTENIMIENTO (SERVICIOS LR, ETC.)
  // =========================================================================
  else if (conceptLower.includes('servicio') || conceptLower.includes('solucion') || conceptLower.includes('reparac') || conceptLower.includes('herramient') || conceptLower.includes('llave') || conceptLower.includes('martillo') || conceptLower.includes('mantenimiento') || conceptLower.includes('tecnico') || conceptLower.includes('industri') || conceptLower.includes('corporativ') || conceptLower.includes('profesional')) {
    if (vIdx === 0) {
      // PROPUESTA 1: Isotipo Cinético de Precisión en Corte Diamante (Engranaje + Flecha de Avance + Núcleo)
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.25)">
          <!-- Corona de Engranaje de Precisión en Relieve -->
          <circle cx="0" cy="0" r="76" fill="none" stroke="url(#${gradId})" stroke-width="8" />
          <circle cx="0" cy="0" r="62" fill="none" stroke="${hex2}" stroke-width="2" stroke-dasharray="8,5" opacity="0.65" />
          <!-- Dientes Biselados a 45 Grados -->
          <polygon points="0,-92 12,-76 -12,-76" fill="url(#${gradId})" />
          <polygon points="0,92 12,76 -12,76" fill="url(#${gradId})" />
          <polygon points="-92,0 -76,12 -76,-12" fill="url(#${gradId})" />
          <polygon points="92,0 76,12 76,-12" fill="url(#${gradId})" />
          <polygon points="65,-65 70,-48 48,-70" fill="url(#${gradId})" />
          <polygon points="-65,65 -70,48 -48,70" fill="url(#${gradId})" />
          <polygon points="-65,-65 -48,-70 -70,-48" fill="url(#${gradId})" />
          <polygon points="65,65 48,70 70,48" fill="url(#${gradId})" />
          <!-- Flecha Dinámica de Soluciones y Crecimiento a 45° -->
          <path d="M -42,42 L 35,-35" stroke="${hex1}" stroke-width="12" stroke-linecap="round" />
          <polygon points="46,-46 18,-46 46,-18" fill="${hex1}" />
          <!-- Núcleo Hexagonal de Alta Eficiencia -->
          <polygon points="0,-26 24,-13 24,13 0,26 -24,13 -24,-13" fill="${isDark ? '#0A0A0C' : '#FFFFFF'}" stroke="url(#${gradId})" stroke-width="3.5" stroke-linejoin="round" />
          <text x="0" y="6.5" text-anchor="middle" fill="${hex1}" font-family="'Montserrat', sans-serif" font-weight="900" font-size="15" letter-spacing="1px">${initials}</text>
        </g>
      `;
    } else if (vIdx === 1) {
      // PROPUESTA 2: Monograma de Precisión Modular Interlocking (Estilo Airbus / Raytheon)
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <!-- Marco Hexagonal Isométrico de Precisión -->
          <polygon points="0,-98 85,-49 85,49 0,98 -85,49 -85,-49" fill="none" stroke="url(#${gradId})" stroke-width="7" stroke-linejoin="round" />
          <polygon points="0,-84 72,-42 72,42 0,84 -72,42 -72,-42" fill="none" stroke="${hex2}" stroke-width="2" stroke-dasharray="6,4" opacity="0.6" />
          <!-- Placa Central de Monograma Interlocking -->
          <rect x="-42" y="-38" width="84" height="76" rx="18" fill="${isDark ? '#0A0A0C' : '#FFFFFF'}" stroke="${hex1}" stroke-width="3" />
          <text x="0" y="18" text-anchor="middle" fill="url(#${gradId})" font-family="'Space Grotesk', 'Montserrat', sans-serif" font-weight="900" font-size="48" letter-spacing="3px">${initials}</text>
          <!-- Indicador de Coordenadas de Alta Calidad -->
          <line x1="-55" y1="58" x2="55" y2="58" stroke="${hex2}" stroke-width="2" stroke-linecap="round" />
          <circle cx="0" cy="58" r="3.5" fill="${hex1}" />
        </g>
      `;
    } else if (vIdx === 2) {
      // PROPUESTA 3: Vórtice Cinético Dinámico en Relieve de Autor (Estilo Tesla / Siemens)
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.22)">
          <!-- Anillos Orbitantes de Velocidad y Eficiencia -->
          <circle cx="0" cy="0" r="84" fill="none" stroke="url(#${gradId})" stroke-width="5" stroke-dasharray="16,8" />
          <circle cx="0" cy="0" r="68" fill="none" stroke="${hex2}" stroke-width="2.5" opacity="0.75" />
          <!-- Gran Rayo Dinámico de Reacción Rápida y Potencia Industrial -->
          <polygon points="14,-68 -22,-10 -2,-10 -14,48 24,-10 4,-10" fill="url(#${gradId})" stroke="${isDark ? '#0A0A0C' : '#FFFFFF'}" stroke-width="3" stroke-linejoin="round" />
          <!-- Puntos Orbitantes de Cobertura y Garantía -->
          <circle cx="58" cy="-42" r="5.5" fill="${hex1}" />
          <circle cx="-58" cy="42" r="5.5" fill="${hex1}" />
          <circle cx="0" cy="-78" r="4" fill="${hex2}" />
        </g>
      `;
    } else {
      // PROPUESTA 4: Escudo Corporativo Industrial de Alta Confianza (Siglas LR + 3 Estrellas de Garantía)
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.16)">
          <!-- Escudo Industrial con Biselado de Acero Forjado -->
          <path d="M 0,-102 L 86,-52 L 72,46 C 56,86 0,112 0,112 C 0,112 -56,86 -72,46 L -86,-52 Z" fill="${isDark ? '#111420' : '#0F172A'}" stroke="url(#${gradId})" stroke-width="6" stroke-linejoin="round" />
          <path d="M 0,-88 L 74,-45 L 60,38 C 48,72 0,96 0,96 C 0,96 -48,72 -60,38 L -74,-45 Z" fill="none" stroke="${hex2}" stroke-width="2" stroke-dasharray="6,4" opacity="0.7" />
          <!-- Corona de 3 Estrellas en la Cúspide del Escudo -->
          <g transform="translate(0, -50) scale(0.75)">
            <polygon points="0,-14 4,-4 14,-4 6,2 9,12 0,6 -9,12 -6,2 -14,-4 -4,-4" fill="${hex1}" />
            <polygon points="-32,-11 -28,-1 -18,-1 -26,5 -23,15 -32,9 -41,15 -38,5 -46,-1 -36,-1" fill="${hex2}" opacity="0.85" />
            <polygon points="32,-11 36,-1 46,-1 38,5 41,15 32,9 23,15 26,5 18,-1 28,-1" fill="${hex2}" opacity="0.85" />
          </g>
          <!-- Monograma Central con Siglas de la Marca (ej: LR) -->
          <text x="0" y="24" text-anchor="middle" fill="${hex1}" font-family="'Montserrat', 'Space Grotesk', sans-serif" font-weight="900" font-size="46" letter-spacing="4px">${initials}</text>
          <!-- Sello de Certificación y Solidez -->
          <line x1="-35" y1="42" x2="35" y2="42" stroke="${hex2}" stroke-width="2.5" stroke-linecap="round" />
          <text x="0" y="66" text-anchor="middle" fill="${hex2}" font-family="'Montserrat', sans-serif" font-weight="900" font-size="12" letter-spacing="4px">SOLIDEZ &amp; CALIDAD</text>
        </g>
      `;
    }
  }
  // =========================================================================
  // 5. NICHO: PIZZA & COMIDA ITALIANA
  // =========================================================================
  else if (conceptLower.includes('pizza') || conceptLower.includes('pizzer') || conceptLower.includes('pasta')) {
    if (vIdx === 0) {
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.2)">
          <path d="M -70,-50 C 0,-65 70,-50 70,-50 L 0,80 Z" fill="${hex1}" stroke="#0F172A" stroke-width="6" stroke-linejoin="round" />
          <path d="M -75,-50 C 0,-70 75,-50 75,-50" fill="none" stroke="${hex2}" stroke-width="12" stroke-linecap="round" />
          <circle cx="-15" cy="-20" r="12" fill="${hex2}" />
          <circle cx="20" cy="-10" r="10" fill="${hex2}" />
          <circle cx="0" cy="25" r="11" fill="${hex2}" />
        </g>
      `;
    } else if (vIdx === 1) {
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.15)">
          <path d="M -60,-40 L 60,-40 L 0,70 Z" fill="none" stroke="${hex1}" stroke-width="9" stroke-linejoin="round" />
          <line x1="-65" y1="-45" x2="65" y2="-45" stroke="${hex2}" stroke-width="10" stroke-linecap="round" />
          <circle cx="0" cy="5" r="10" fill="${hex2}" />
        </g>
      `;
    } else {
      symbolArtwork = `
        <g transform="translate(400, 300)">
          <circle cx="0" cy="0" r="100" fill="none" stroke="${hex1}" stroke-width="8" />
          <path d="M 0,-95 L 0,95 M -95,0 L 95,0" stroke="${hex2}" stroke-width="4" stroke-dasharray="6,6" />
          <circle cx="0" cy="0" r="40" fill="${bgColor}" stroke="${hex1}" stroke-width="6" />
          <text x="0" y="16" text-anchor="middle" fill="${textFill}" font-family="'Montserrat', sans-serif" font-weight="900" font-size="34">${initials}</text>
        </g>
      `;
    }
  }
  // =========================================================================
  // 6. NICHO: ODONTOLOGÍA, DENTAL & SONRISA (ALTO CRITERIO CREATIVO DE AUTOR)
  // =========================================================================
  else if (conceptLower.includes('dent') || conceptLower.includes('odonto') || conceptLower.includes('diente') || conceptLower.includes('muela') || conceptLower.includes('sonrisa')) {
    if (vIdx === 0) {
      // PROPUESTA 1: Isotipo Dental de Lujo & Corona Geométrica Facetada con Destello de Salud
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <!-- Silueta de Corona Dental Facetada en Azul Clínico y Oro -->
          <path d="M 0,-68 C 28,-68 56,-45 56,-10 C 56,22 38,58 22,72 C 12,58 6,48 0,48 C -6,48 -12,58 -22,72 C -38,58 -56,22 -56,-10 C -56,-45 -28,-68 0,-68 Z" fill="url(#${gradId})" stroke="${isDark ? '#FFFFFF' : '#0F172A'}" stroke-width="4" stroke-linejoin="round" />
          <!-- Faceta interior pulcra que da relieve y tridimensionalidad plana -->
          <path d="M 0,-50 C 18,-50 36,-34 36,-8 C 36,16 24,42 14,54 C 8,44 4,36 0,36 C -4,36 -8,44 -14,54 C -24,42 -36,16 -36,-8 C -36,-34 -18,-50 0,-50 Z" fill="${isDark ? '#0D1527' : '#F8FAFC'}" opacity="0.95" />
          <!-- Estrella de Salud de 8 Puntas en Oro Cálido -->
          <path d="M 0,-18 L 4,-6 L 16,-6 L 7,2 L 10,14 L 0,6 L -10,14 L -7,2 L -16,-6 L -4,-6 Z" fill="url(#${accentGradId})" stroke="${isDark ? '#FFFFFF' : '#0F172A'}" stroke-width="1.5" />
          <!-- Destello de excelencia médica -->
          <circle cx="0" cy="18" r="3.5" fill="url(#${accentGradId})" />
        </g>
      `;
    } else if (vIdx === 1) {
      // PROPUESTA 2: Isotipo Lineal de Autor & Arco de Sonrisa Estética (Estilo Lanchas / Alama)
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <!-- Anillo exterior de precisión médica -->
          <circle cx="0" cy="0" r="76" fill="none" stroke="${hex2}" stroke-width="3" stroke-dasharray="8,6" opacity="0.65" />
          <!-- Contorno continuo de silueta dental estilizada -->
          <path d="M -42,-42 C -54,-14 -46,24 -20,54 C -10,38 -4,32 0,32 C 4,32 10,38 20,54 C 46,24 54,-14 42,-42 C 26,-54 -26,-54 -42,-42 Z" fill="none" stroke="${hex1}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Arco de Sonrisa Dinámico en Oro -->
          <path d="M -34,2 C -18,24 18,24 34,2" fill="none" stroke="url(#${accentGradId})" stroke-width="5" stroke-linecap="round" />
          <!-- Cruz de salud y bienestar -->
          <path d="M 0,-34 L 0,-14 M -10,-24 L 10,-24" stroke="url(#${accentGradId})" stroke-width="4.5" stroke-linecap="round" />
          <!-- Micro-perlas de pulcritud -->
          <circle cx="-24" cy="-18" r="3" fill="${hex1}" />
          <circle cx="24" cy="-18" r="3" fill="${hex1}" />
        </g>
      `;
    } else if (vIdx === 2) {
      // PROPUESTA 3: Monograma Tipográfico de Autor "MB" con Líneas de Arpa y Círculo Dorado (Estilo Bahia Bar)
      symbolArtwork = `
        <g transform="translate(400, 270) scale(1.15)">
          <!-- Tres líneas verticales doradas de arpa / precisión clínica -->
          <line x1="-12" y1="-75" x2="-12" y2="75" stroke="url(#${accentGradId})" stroke-width="3.5" stroke-linecap="round" />
          <line x1="0" y1="-85" x2="0" y2="85" stroke="url(#${accentGradId})" stroke-width="4.5" stroke-linecap="round" />
          <line x1="12" y1="-75" x2="12" y2="75" stroke="url(#${accentGradId})" stroke-width="3.5" stroke-linecap="round" />
          <!-- Monograma de Autor con Iniciales de la Marca -->
          <text x="-4" y="28" text-anchor="middle" fill="${hex1}" font-family="'Playfair Display', 'Cinzel', 'Times New Roman', serif" font-weight="900" font-size="95" letter-spacing="2px">${initials || 'MB'}</text>
          <!-- Círculo dorado con textura sutil en acento lateral (Estilo Bahia Bar) -->
          <circle cx="46" cy="18" r="14" fill="url(#${accentGradId})" stroke="${isDark ? '#090D16' : '#FFFFFF'}" stroke-width="3" />
        </g>
      `;
    } else {
      // PROPUESTA 4: Escudo Heráldico Blindado de Salud en Oro y Azul Real (Estilo Yamilet Rodriguez)
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.15)">
          <!-- Escudo exterior biselado de alta gama -->
          <path d="M 0,-80 L 68,-52 C 68,22 36,68 0,86 C -36,68 -68,22 -68,-52 Z" fill="url(#${gradId})" stroke="${isDark ? '#FFFFFF' : '#0F172A'}" stroke-width="5" stroke-linejoin="round" />
          <!-- Bisel dorado interior -->
          <path d="M 0,-68 L 56,-44 C 56,16 28,54 0,70 C -28,54 -56,16 -56,-44 Z" fill="${isDark ? '#0A1224' : '#FFFFFF'}" stroke="url(#${accentGradId})" stroke-width="4" stroke-linejoin="round" />
          <!-- Ícono Dental y Destello de Excelencia en el Corazón del Escudo -->
          <path d="M 0,-40 C 18,-40 32,-24 32,-2 C 32,18 20,40 10,48 C 4,40 2,34 0,34 C -2,34 -4,40 -10,48 C -20,40 -32,18 -32,-2 C -32,-24 -18,-40 0,-40 Z" fill="url(#${accentGradId})" />
          <!-- Destello de diamante en el centro del escudo -->
          <polygon points="0,-16 4,-6 14,-6 6,0 9,10 0,4 -9,10 -6,0 -14,-6 -4,-6" fill="${isDark ? '#0A1224' : '#FFFFFF'}" />
        </g>
      `;
    }
  }
  // =========================================================================
  // 7. NICHO: SALUD GENERAL, MEDICINA & CLÍNICAS
  // =========================================================================
  else if (conceptLower.includes('salud') || conceptLower.includes('medic') || conceptLower.includes('clinic') || conceptLower.includes('doctor') || conceptLower.includes('cruz') || conceptLower.includes('hospital')) {
    if (vIdx === 0) {
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.2)">
          <rect x="-22" y="-75" width="44" height="150" rx="14" fill="${hex2}" />
          <rect x="-75" y="-22" width="150" height="44" rx="14" fill="${hex2}" />
          <circle cx="0" cy="0" r="18" fill="#FFFFFF" />
          <path d="M -45,0 L -25,0 L -12,-25 L 0,25 L 12,-15 L 25,0 L 45,0" fill="none" stroke="${hex1}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
        </g>
      `;
    } else if (vIdx === 1) {
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.15)">
          <path d="M -70,-20 C -70,-60 -25,-60 0,-25 C 25,-60 70,-60 70,-20 C 70,35 0,75 0,75 C 0,75 -70,35 -70,-20 Z" fill="none" stroke="${hex2}" stroke-width="9" stroke-linejoin="round" />
          <rect x="-10" y="-30" width="20" height="60" rx="6" fill="${hex1}" />
          <rect x="-30" y="-10" width="60" height="20" rx="6" fill="${hex1}" />
        </g>
      `;
    } else {
      symbolArtwork = `
        <g transform="translate(400, 300)">
          <polygon points="0,-110 95,-45 95,45 0,110 -95,45 -95,-45" fill="none" stroke="${hex2}" stroke-width="8" stroke-linejoin="round" />
          <rect x="-14" y="-45" width="28" height="90" rx="8" fill="${hex1}" />
          <rect x="-45" y="-14" width="90" height="28" rx="8" fill="${hex1}" />
        </g>
      `;
    }
  }
  // =========================================================================
  // 8. NICHO: BARBERÍA, ESTÉTICA & PELUQUERÍA
  // =========================================================================
  else if (conceptLower.includes('barber') || conceptLower.includes('peluquer') || conceptLower.includes('tijera') || conceptLower.includes('barba') || conceptLower.includes('corte')) {
    if (vIdx === 0) {
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.2)">
          <!-- Tijeras profesionales cruzadas -->
          <line x1="-50" y1="-60" x2="50" y2="60" stroke="${hex1}" stroke-width="10" stroke-linecap="round" />
          <line x1="50" y1="-60" x2="-50" y2="60" stroke="${hex1}" stroke-width="10" stroke-linecap="round" />
          <circle cx="-60" cy="-70" r="16" fill="none" stroke="${hex2}" stroke-width="7" />
          <circle cx="60" cy="-70" r="16" fill="none" stroke="${hex2}" stroke-width="7" />
          <circle cx="0" cy="0" r="8" fill="${textFill}" />
          <!-- Peine horizontal estilizado -->
          <line x1="-60" y1="75" x2="60" y2="75" stroke="${hex2}" stroke-width="8" stroke-linecap="round" />
        </g>
      `;
    } else {
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.05)">
          <polygon points="0,-105 90,-40 90,40 0,105 -90,40 -90,-40" fill="none" stroke="${hex1}" stroke-width="8" />
          <path d="M -45,-30 C -45,30 45,30 45,-30 C 25,0 -25,0 -45,-30 Z" fill="${hex2}" />
          <text x="0" y="32" text-anchor="middle" fill="${hex1}" font-family="'Montserrat', sans-serif" font-weight="900" font-size="34">${initials}</text>
        </g>
      `;
    }
  }
  // =========================================================================
  // 9. NICHO: BELLEZA, SPA & CUIDADO PERSONAL
  // =========================================================================
  else if (conceptLower.includes('belleza') || conceptLower.includes('spa') || conceptLower.includes('estetic') || conceptLower.includes('skincare') || conceptLower.includes('cosmet') || conceptLower.includes('loto')) {
    if (vIdx === 0) {
      // Ícono 1: Flor de Loto Zen Sagrada
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.15)">
          <path d="M 0,-70 C -35,-20 -35,30 0,55 C 35,30 35,-20 0,-70 Z" fill="url(#${gradId})" />
          <path d="M -15,-45 C -65,-10 -65,35 -20,50 C -5,55 -10,35 -15,-45 Z" fill="${hex2}" opacity="0.9" />
          <path d="M 15,-45 C 65,-10 65,35 20,50 C 5,55 10,35 15,-45 Z" fill="${hex2}" opacity="0.9" />
        </g>
      `;
    } else {
      // Ícono 2: Gota Zen de Esencia Botánica & Hoja Flotante
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.2)">
          <!-- Gota de agua/aceite de spa -->
          <path d="M 0,-65 C 30,-25 45,5 45,30 C 45,55 25,75 0,75 C -25,75 -45,55 -45,30 C -45,5 -30,-25 0,-65 Z" fill="none" stroke="${hex1}" stroke-width="7" />
          <!-- Hoja botánica interior -->
          <path d="M 0,-30 C 20,-5 20,25 0,45 C -20,25 -20,-5 0,-30 Z" fill="${hex2}" />
          <line x1="0" y1="-25" x2="0" y2="40" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
        </g>
      `;
    }
  }
  // =========================================================================
  // 10. NICHO: MODA, BOUTIQUE, ROPA & JOYERÍA
  // =========================================================================
  else if (conceptLower.includes('moda') || conceptLower.includes('ropa') || conceptLower.includes('boutique') || conceptLower.includes('fashion') || conceptLower.includes('joya') || conceptLower.includes('diamante') || conceptLower.includes('corona')) {
    if (conceptLower.includes('joya') || conceptLower.includes('diamante')) {
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.15)">
          <polygon points="-75,-30 -40,-70 40,-70 75,-30 0,75" fill="none" stroke="${hex1}" stroke-width="8" stroke-linejoin="round" />
          <polygon points="-75,-30 75,-30 0,75" fill="url(#${accentGradId})" opacity="0.8" />
          <line x1="-40" y1="-70" x2="0" y2="75" stroke="${hex1}" stroke-width="4" />
          <line x1="40" y1="-70" x2="0" y2="75" stroke="${hex1}" stroke-width="4" />
        </g>
      `;
    } else {
      symbolArtwork = `
        <g transform="translate(400, 300) scale(1.15)">
          <!-- Gancho de ropa minimalista con diamante -->
          <path d="M 0,-40 C -15,-40 -20,-60 0,-65 C 15,-65 20,-45 0,-30 L 0,0 L -75,35 C -80,45 -70,55 -60,55 L 60,55 C 70,55 80,45 75,35 Z" fill="none" stroke="${hex1}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" />
          <polygon points="0,0 20,25 0,45 -20,25" fill="${hex2}" />
        </g>
      `;
    }
  }
  // =========================================================================
  // 10B. NICHO: FERRETERÍA, HERRAMIENTAS & MATERIALES DE CONSTRUCCIÓN
  // =========================================================================
  else if (conceptLower.includes('ferret') || conceptLower.includes('herramient') || conceptLower.includes('tornill') || conceptLower.includes('materiales') || conceptLower.includes('ferretero')) {
    if (vIdx === 0) {
      // PROPUESTA 1: Tuerca Hexagonal de Precisión Mecánica con Remaches y Núcleo de Autor
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.25)">
          <!-- Tuerca Hexagonal Biselada 3D de Alta Resistencia -->
          <polygon points="0,-85 74,-42 74,42 0,85 -74,42 -74,-42" fill="url(#${gradId})" stroke="${hex2}" stroke-width="4" stroke-linejoin="round" />
          <polygon points="0,-72 62,-36 62,36 0,72 -62,36 -62,-36" fill="${isDark ? '#111827' : '#FFFFFF'}" opacity="0.95" />
          <circle cx="0" cy="0" r="42" fill="none" stroke="${hex1}" stroke-width="8" stroke-dasharray="16,8" />
          <circle cx="0" cy="0" r="28" fill="url(#${gradId})" />
          <text x="0" y="9" text-anchor="middle" fill="${isDark ? '#0A0A0C' : '#FFFFFF'}" font-family="'Montserrat', sans-serif" font-weight="900" font-size="22">${initials}</text>
          <!-- Pernos de Fijación en los Vértices -->
          <circle cx="0" cy="-60" r="4" fill="${hex2}" />
          <circle cx="52" cy="-30" r="4" fill="${hex2}" />
          <circle cx="52" cy="30" r="4" fill="${hex2}" />
          <circle cx="0" cy="60" r="4" fill="${hex2}" />
          <circle cx="-52" cy="30" r="4" fill="${hex2}" />
          <circle cx="-52" cy="-30" r="4" fill="${hex2}" />
        </g>
      `;
    } else if (vIdx === 1) {
      // PROPUESTA 2: Escudo Heráldico Industrial con Martillo & Llave Cruzados en Espacio Negativo
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <!-- Escudo Acorazado de Titanio & Resistencia -->
          <path d="M 0,-95 L 75,-48 C 75,30 45,75 0,105 C -45,75 -75,30 -75,-48 Z" fill="url(#${gradId})" stroke="${hex2}" stroke-width="5" stroke-linejoin="round" />
          <path d="M 0,-82 L 62,-40 C 62,22 36,62 0,88 C -36,62 -62,22 -62,-40 Z" fill="${isDark ? '#0F172A' : '#1E293B'}" />
          <!-- Martillo Geométrico y Llave Inglesa -->
          <rect x="-42" y="-38" width="84" height="14" rx="4" fill="${hex1}" transform="rotate(45)" />
          <rect x="-6" y="-55" width="12" height="70" rx="3" fill="${hex2}" transform="rotate(45)" />
          <polygon points="-35,-45 0,-10 -35,-10" fill="${hex1}" />
          <circle cx="0" cy="38" r="16" fill="${hex1}" />
          <text x="0" y="43" text-anchor="middle" fill="${isDark ? '#0A0A0C' : '#FFFFFF'}" font-family="'Montserrat', sans-serif" font-weight="900" font-size="14">${initials}</text>
        </g>
      `;
    } else if (vIdx === 2) {
      // PROPUESTA 3: Viga Doble T de Acero Estructural con Engranaje de Transmisión
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <!-- Silueta de Viga de Cimentación de Alta Carga -->
          <path d="M -65,-70 L 65,-70 L 65,-45 L 20,-45 L 20,45 L 65,45 L 65,70 L -65,70 L -65,45 L -20,45 L -20,-45 L -65,-45 Z" fill="url(#${gradId})" stroke="${hex2}" stroke-width="4" stroke-linejoin="round" />
          <!-- Núcleo de Precisión Calibrada -->
          <circle cx="0" cy="0" r="32" fill="${isDark ? '#0A0A0C' : '#FFFFFF'}" stroke="${hex1}" stroke-width="4" />
          <polygon points="0,-22 18,12 -18,12" fill="${hex2}" />
          <text x="0" y="8" text-anchor="middle" fill="${hex1}" font-family="'Montserrat', sans-serif" font-weight="900" font-size="14">${initials}</text>
        </g>
      `;
    } else {
      // PROPUESTA 4: Monograma Industrial con Calibre & Coordenadas de Construcción
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.18)">
          <circle cx="0" cy="0" r="80" fill="none" stroke="url(#${gradId})" stroke-width="7" />
          <circle cx="0" cy="0" r="66" fill="none" stroke="${hex2}" stroke-width="2.5" stroke-dasharray="10,6" opacity="0.7" />
          <text x="0" y="24" text-anchor="middle" fill="url(#${gradId})" font-family="'Montserrat', sans-serif" font-weight="900" font-size="44" letter-spacing="3px">${initials}</text>
          <!-- Calibre de Medición Inferior -->
          <line x1="-40" y1="42" x2="40" y2="42" stroke="${hex2}" stroke-width="3" />
          <line x1="-30" y1="36" x2="-30" y2="48" stroke="${hex2}" stroke-width="2" />
          <line x1="-10" y1="38" x2="-10" y2="46" stroke="${hex2}" stroke-width="2" />
          <line x1="10" y1="38" x2="10" y2="46" stroke="${hex2}" stroke-width="2" />
          <line x1="30" y1="36" x2="30" y2="48" stroke="${hex2}" stroke-width="2" />
        </g>
      `;
    }
  }
  // =========================================================================
  // 11. NICHO: INMOBILIARIA, BIENES RAÍCES, ARQUITECTURA & CONSTRUCCIÓN
  // =========================================================================
  else if (conceptLower.includes('inmobil') || conceptLower.includes('casa') || conceptLower.includes('hogar') || conceptLower.includes('propiedad') || conceptLower.includes('bienes raices') || conceptLower.includes('construc') || conceptLower.includes('arquitect') || conceptLower.includes('edific')) {
    if (vIdx === 0) {
      // PROPUESTA 1: Skyline Corporativo Volumétrico en Proporción Áurea
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <!-- Gran Estructura Arquitectónica Central en Perspectiva -->
          <polygon points="0,-85 65,-45 0,-10 -65,-45" fill="url(#${gradId})" />
          <polygon points="-65,-45 0,-10 0,65 -65,30" fill="${hex2}" opacity="0.9" />
          <polygon points="0,-10 65,-45 65,30 0,65" fill="url(#${gradId})" opacity="0.8" />
          <!-- Líneas de Fachada de Cristal y Ventanales Modernos -->
          <line x1="-35" y1="-25" x2="-35" y2="45" stroke="${isDark ? '#0A0A0C' : '#FFFFFF'}" stroke-width="2.5" />
          <line x1="35" y1="-25" x2="35" y2="45" stroke="${isDark ? '#0A0A0C' : '#FFFFFF'}" stroke-width="2.5" />
          <!-- Cúspide de Faro / Antena de Prestigio -->
          <line x1="0" y1="-85" x2="0" y2="-105" stroke="${hex1}" stroke-width="4" stroke-linecap="round" />
          <circle cx="0" cy="-105" r="4" fill="${hex2}" />
        </g>
      `;
    } else if (vIdx === 1) {
      // PROPUESTA 2: Techo Residencial de Vanguardia con Ventanal Geométrico y Sol Naciente
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <!-- Sol Naciente / Arco de Confianza Superior -->
          <path d="M -45,-30 C -45,-60 45,-60 45,-30" fill="none" stroke="${hex2}" stroke-width="4" stroke-linecap="round" stroke-dasharray="8,6" opacity="0.6" />
          <!-- Techo Voladizo de Arquitectura Contemporánea -->
          <polygon points="0,-72 85,-10 70,-10 0,-56 -70,-10 -85,-10" fill="url(#${gradId})" />
          <!-- Estructura de Residencia con Acabado Minimalista -->
          <rect x="-48" y="0" width="96" height="65" rx="8" fill="none" stroke="${hex1}" stroke-width="6" />
          <!-- Ventanal Cuádruple Panorámico -->
          <rect x="-24" y="14" width="48" height="38" rx="4" fill="${hex2}" opacity="0.35" />
          <line x1="0" y1="14" x2="0" y2="52" stroke="${hex1}" stroke-width="2.5" />
          <line x1="-24" y1="33" x2="24" y2="33" stroke="${hex1}" stroke-width="2.5" />
        </g>
      `;
    } else if (vIdx === 2) {
      // PROPUESTA 3: Monograma Arquitectónico Interlocking con Columnas de Solidez
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <!-- Pilares Arquitectónicos de Desarrollo Urbano -->
          <rect x="-65" y="-30" width="30" height="95" rx="6" fill="url(#${gradId})" />
          <rect x="-18" y="-70" width="36" height="135" rx="6" fill="${hex2}" />
          <rect x="28" y="-45" width="30" height="110" rx="6" fill="url(#${gradId})" />
          <!-- Viga Corona de Unión Superior -->
          <polygon points="-75,-30 0,-85 75,-30" fill="none" stroke="${hex1}" stroke-width="5" stroke-linejoin="round" />
          <!-- Siglas Integradas con Estilo Ejecutivo -->
          <circle cx="0" cy="8" r="15" fill="${isDark ? '#0A0A0C' : '#FFFFFF'}" stroke="${hex1}" stroke-width="3" />
          <text x="0" y="13" text-anchor="middle" fill="${hex1}" font-family="'Montserrat', sans-serif" font-weight="900" font-size="12">${initials}</text>
        </g>
      `;
    } else {
      // PROPUESTA 4: Escudo Heráldico Inmobiliario con Llave Maestra y Laureles
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.15)">
          <path d="M 0,-95 L 75,-48 C 75,25 45,75 0,100 C -45,75 -75,25 -75,-48 Z" fill="none" stroke="url(#${gradId})" stroke-width="6" stroke-linejoin="round" />
          <path d="M 0,-82 L 62,-40 C 62,18 36,60 0,82 C -36,60 -62,18 -62,-40 Z" fill="${isDark ? '#111420' : '#0F172A'}" opacity="0.9" />
          <!-- Llave Maestra Dorada / Casa de Autoridad -->
          <polygon points="0,-55 35,-25 -35,-25" fill="${hex1}" />
          <rect x="-22" y="-25" width="44" height="35" fill="none" stroke="${hex1}" stroke-width="4" />
          <circle cx="0" cy="30" r="14" fill="none" stroke="${hex2}" stroke-width="4" />
          <line x1="0" y1="10" x2="0" y2="44" stroke="${hex2}" stroke-width="4" />
          <text x="0" y="65" text-anchor="middle" fill="${hex2}" font-family="'Montserrat', sans-serif" font-weight="900" font-size="12" letter-spacing="3px">EXCELLENCE</text>
        </g>
      `;
    }
  }
  // =========================================================================
  // 12. NICHO: GIMNASIO, FITNESS, CROSSFIT & DEPORTES DE ALTO RENDIMIENTO
  // =========================================================================
  else if (conceptLower.includes('gym') || conceptLower.includes('fitness') || conceptLower.includes('crossfit') || conceptLower.includes('mancuerna') || conceptLower.includes('pesas') || conceptLower.includes('deport') || conceptLower.includes('entrenador') || conceptLower.includes('atleta')) {
    if (vIdx === 0) {
      // PROPUESTA 1: Mancuerna Hexagonal Pro de Titanio con Rayo de Potencia Central
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.25)">
          <!-- Barra de Agarre Estriada de Acero Cromado -->
          <rect x="-55" y="-10" width="110" height="20" rx="6" fill="${textFill}" />
          <line x1="-30" y1="-10" x2="-30" y2="10" stroke="${bgColor}" stroke-width="2" />
          <line x1="-10" y1="-10" x2="-10" y2="10" stroke="${bgColor}" stroke-width="2" />
          <line x1="10" y1="-10" x2="10" y2="10" stroke="${bgColor}" stroke-width="2" />
          <line x1="30" y1="-10" x2="30" y2="10" stroke="${bgColor}" stroke-width="2" />
          <!-- Discos Hexagonales de Potencia Exterior Izquierdo -->
          <polygon points="-55,-48 -78,-28 -78,28 -55,48 -35,28 -35,-28" fill="url(#${gradId})" stroke="${textFill}" stroke-width="3" stroke-linejoin="round" />
          <polygon points="-78,-38 -95,-20 -95,20 -78,38 -65,20 -65,-20" fill="${hex2}" stroke="${textFill}" stroke-width="2" stroke-linejoin="round" />
          <!-- Discos Hexagonales de Potencia Exterior Derecho -->
          <polygon points="55,-48 78,-28 78,28 55,48 35,28 35,-28" fill="url(#${gradId})" stroke="${textFill}" stroke-width="3" stroke-linejoin="round" />
          <polygon points="78,-38 95,-20 95,20 78,38 65,20 65,-20" fill="${hex2}" stroke="${textFill}" stroke-width="2" stroke-linejoin="round" />
          <!-- Rayo Dinámico Central de Energía y Masa Muscular -->
          <polygon points="6,-24 -12,2 2,2 -6,24 12,-2 -2,-2" fill="${hex1}" stroke="${isDark ? '#0A0A0C' : '#FFFFFF'}" stroke-width="2" />
        </g>
      `;
    } else if (vIdx === 1) {
      // PROPUESTA 2: Escudo Espartano / Gladiador con Vórtice de Fuerza
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <circle cx="0" cy="0" r="82" fill="none" stroke="url(#${gradId})" stroke-width="8" />
          <circle cx="0" cy="0" r="70" fill="none" stroke="${hex2}" stroke-width="3" stroke-dasharray="10,6" opacity="0.65" />
          <!-- Letra Griega Lambda / V de Victoria Heroica -->
          <path d="M -45,45 L 0,-45 L 45,45" fill="none" stroke="${hex1}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="0" cy="-45" r="10" fill="${hex2}" />
        </g>
      `;
    } else if (vIdx === 2) {
      // PROPUESTA 3: Alas Dinámicas de Potencia Atlética con Corona de Fuego
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <path d="M -75,-25 C -50,-60 0,-45 0,15 C 0,-45 50,-60 75,-25 C 50,0 20,45 0,55 C -20,45 -50,0 -75,-25 Z" fill="url(#${gradId})" />
          <polygon points="0,-65 14,-25 0,-15 -14,-25" fill="${hex2}" />
          <circle cx="0" cy="20" r="12" fill="${isDark ? '#0A0A0C' : '#FFFFFF'}" />
          <text x="0" y="24" text-anchor="middle" fill="${hex1}" font-family="'Montserrat', sans-serif" font-weight="900" font-size="11">${initials}</text>
        </g>
      `;
    } else {
      // PROPUESTA 4: Sello Hercúleo de Autor con Silueta de León Geométrico
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.15)">
          <polygon points="0,-90 85,-35 65,55 0,90 -65,55 -85,-35" fill="none" stroke="url(#${gradId})" stroke-width="7" stroke-linejoin="round" />
          <polygon points="0,-60 45,-15 35,40 0,60 -35,40 -45,-15" fill="${hex2}" opacity="0.4" />
          <text x="0" y="16" text-anchor="middle" fill="url(#${gradId})" font-family="'Montserrat', sans-serif" font-weight="900" font-size="38" letter-spacing="2px">${initials}</text>
        </g>
      `;
    }
  }
  // =========================================================================
  // 13. NICHO: LEGAL, ABOGADOS, NOTARÍA & ASESORÍA JURÍDICA
  // =========================================================================
  else if (/\b(ley|leyes|abogad[oa]s?|legal|justicia|notar[ií]a?|jur[ií]dic[oa]s?|bufete|litigio|fiscal[ií]a)\b/i.test(conceptLower)) {
    if (vIdx === 0) {
      // PROPUESTA 1: Balanza de la Justicia Imperial Romana con Columnas de Mármol
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <!-- Pilar / Espada Central de la Verdad y la Ley -->
          <line x1="0" y1="-85" x2="0" y2="75" stroke="${hex1}" stroke-width="8" stroke-linecap="round" />
          <circle cx="0" cy="-90" r="10" fill="url(#${accentGradId})" />
          <!-- Haz Horizontal Equilibrado de Precisión -->
          <line x1="-70" y1="-50" x2="70" y2="-50" stroke="${hex1}" stroke-width="7" stroke-linecap="round" />
          <!-- Platillo Izquierdo de Equidad -->
          <line x1="-70" y1="-50" x2="-90" y2="5" stroke="${hex2}" stroke-width="2.5" />
          <line x1="-70" y1="-50" x2="-50" y2="5" stroke="${hex2}" stroke-width="2.5" />
          <path d="M -95,5 C -95,28 -45,28 -45,5 Z" fill="url(#${accentGradId})" stroke="${hex1}" stroke-width="3" />
          <!-- Platillo Derecho de Justicia -->
          <line x1="70" y1="-50" x2="50" y2="5" stroke="${hex2}" stroke-width="2.5" />
          <line x1="70" y1="-50" x2="90" y2="5" stroke="${hex2}" stroke-width="2.5" />
          <path d="M 45,5 C 45,28 95,28 95,5 Z" fill="url(#${accentGradId})" stroke="${hex1}" stroke-width="3" />
          <!-- Base Arquitectónica Dórica -->
          <rect x="-45" y="70" width="90" height="16" rx="4" fill="url(#${gradId})" />
        </g>
      `;
    } else if (vIdx === 1) {
      // PROPUESTA 2: Escudo Heráldico Jurídico con Laurel de Victoria Legal
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.18)">
          <path d="M 0,-95 L 75,-48 C 75,30 45,75 0,105 C -45,75 -75,30 -75,-48 Z" fill="url(#${gradId})" stroke="${hex1}" stroke-width="4" stroke-linejoin="round" />
          <path d="M 0,-82 L 62,-40 C 62,22 36,62 0,88 C -36,62 -62,22 -62,-40 Z" fill="${isDark ? '#0A0A0C' : '#FFFFFF'}" stroke="url(#${accentGradId})" stroke-width="3" stroke-linejoin="round" />
          <text x="0" y="24" text-anchor="middle" fill="${hex1}" font-family="'Playfair Display', 'Cinzel', serif" font-weight="900" font-size="46" letter-spacing="3px">${initials}</text>
          <text x="0" y="-45" text-anchor="middle" fill="${hex2}" font-size="20">⚖</text>
        </g>
      `;
    } else {
      // PROPUESTA 3 & 4: Monograma Soberano con Pluma Caligráfica de Notaría
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <circle cx="0" cy="0" r="78" fill="none" stroke="url(#${gradId})" stroke-width="5" stroke-dasharray="14,8" />
          <path d="M -45,45 C -45,-30 45,-60 45,-60 C 45,-60 25,10 -15,45 Z" fill="url(#${accentGradId})" opacity="0.85" />
          <text x="0" y="18" text-anchor="middle" fill="${hex1}" font-family="'Cinzel', serif" font-weight="900" font-size="42">${initials}</text>
        </g>
      `;
    }
  }
  // =========================================================================
  // 14. NICHO: MASCOTAS, VETERINARIA & CUIDADO ANIMAL
  // =========================================================================
  else if (conceptLower.includes('mascot') || conceptLower.includes('veterin') || conceptLower.includes('perro') || conceptLower.includes('gato') || conceptLower.includes('huella') || conceptLower.includes('pet')) {
    if (vIdx === 0) {
      // PROPUESTA 1: Huella Geométrica de Autor con Corazón Médico Integrado
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.25)">
          <!-- Almohadilla Principal en Forma de Corazón Cálido -->
          <path d="M 0,38 C -40,5 -40,-15 -20,-30 C -8,-40 0,-25 0,-15 C 0,-25 8,-40 20,-30 C 40,-15 40,5 0,38 Z" fill="url(#${gradId})" />
          <!-- 4 Dedos Geométricos Facetados -->
          <ellipse cx="-42" cy="-42" rx="14" ry="20" fill="${hex2}" transform="rotate(-25, -42, -42)" />
          <ellipse cx="-16" cy="-62" rx="14" ry="22" fill="${hex1}" transform="rotate(-8, -16, -62)" />
          <ellipse cx="16" cy="-62" rx="14" ry="22" fill="${hex1}" transform="rotate(8, 16, -62)" />
          <ellipse cx="42" cy="-42" rx="14" ry="20" fill="${hex2}" transform="rotate(25, 42, -42)" />
          <!-- Cruz Médica Veterinaria en el Núcleo del Corazón -->
          <polygon points="-4,-2 4,-2 4,-10 12,-10 12,-2 20,-2 20,6 12,6 12,14 4,14 4,6 -4,6" fill="${isDark ? '#0A0A0C' : '#FFFFFF'}" />
        </g>
      `;
    } else if (vIdx === 1) {
      // PROPUESTA 2: Siluetas Entrelazadas de Perro y Gato en Trazo Continuo Armónico
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.2)">
          <circle cx="0" cy="0" r="82" fill="none" stroke="url(#${gradId})" stroke-width="7" />
          <path d="M -45,45 C -65,10 -35,-45 0,-45 C 35,-45 65,10 45,45" fill="none" stroke="${hex2}" stroke-width="6" stroke-linecap="round" />
          <!-- Orejas de Perro (Curvadas) y Gato (Puntiagudas) -->
          <polygon points="12,-42 28,-65 42,-35" fill="${hex1}" />
          <path d="M -42,-35 C -55,-55 -30,-60 -20,-42" fill="${hex1}" />
          <circle cx="0" cy="10" r="10" fill="url(#${gradId})" />
        </g>
      `;
    } else {
      // PROPUESTA 3 & 4: Escudo de Protección y Cariño Animal con Iniciales
      symbolArtwork = `
        <g transform="translate(400, 275) scale(1.18)">
          <path d="M 0,-85 L 70,-45 C 70,25 40,70 0,90 C -40,70 -70,25 -70,-45 Z" fill="none" stroke="url(#${gradId})" stroke-width="6" stroke-linejoin="round" />
          <ellipse cx="0" cy="-10" rx="35" ry="30" fill="${hex2}" opacity="0.3" />
          <text x="0" y="24" text-anchor="middle" fill="${hex1}" font-family="'Montserrat', sans-serif" font-weight="900" font-size="40">${initials}</text>
        </g>
      `;
    }
  }
  // =========================================================================
  // 15. NICHO: SUPERMERCADO, ABARROTES, MINIMARKET, BODEGA & VÍVERES
  // =========================================================================
  else if (conceptLower.includes('supermerc') || conceptLower.includes('mercado') || conceptLower.includes('bodega') || conceptLower.includes('minimarket') || conceptLower.includes('abarrot') || conceptLower.includes('viveres') || conceptLower.includes('víveres') || conceptLower.includes('compras') || conceptLower.includes('retail') || conceptLower.includes('tienda')) {
    symbolArtwork = `
      <g transform="translate(400, 275) scale(1.15)">
        <!-- Víveres frescos sobresaliendo del carrito -->
        <path d="M -30,-45 C -45,-75 -15,-85 -10,-55 C -5,-80 25,-70 15,-45 Z" fill="#4E9F3D" />
        <path d="M 10,-45 C 5,-70 35,-75 30,-50 C 40,-65 60,-55 45,-38 Z" fill="#82CD47" />
        <ellipse cx="28" cy="-48" rx="12" ry="28" fill="#D4A373" transform="rotate(32, 28, -48)" />
        <path d="M -85,-30 L -65,-30 L -40,35 L 55,35 L 75,-25 L -55,-25" fill="none" stroke="${hex1}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />
        <line x1="-35" y1="-12" x2="65" y2="-12" stroke="${hex2}" stroke-width="4.5" stroke-linecap="round" />
        <line x1="-25" y1="6" x2="55" y2="6" stroke="${hex2}" stroke-width="4.5" stroke-linecap="round" />
        <line x1="-15" y1="20" x2="48" y2="20" stroke="${hex2}" stroke-width="4.5" stroke-linecap="round" />
        <line x1="-15" y1="-25" x2="-25" y2="35" stroke="${hex2}" stroke-width="4" stroke-linecap="round" />
        <line x1="10" y1="-25" x2="0" y2="35" stroke="${hex2}" stroke-width="4" stroke-linecap="round" />
        <line x1="35" y1="-25" x2="25" y2="35" stroke="${hex2}" stroke-width="4" stroke-linecap="round" />
        <path d="M -40,35 L -35,50 L 50,50" fill="none" stroke="${hex1}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="-25" cy="62" r="13" fill="${hex1}" />
        <circle cx="-25" cy="62" r="5" fill="#FFFFFF" />
        <circle cx="42" cy="62" r="13" fill="${hex1}" />
        <circle cx="42" cy="62" r="5" fill="#FFFFFF" />
      </g>
    `;
  }
  // =========================================================================
  // FALLBACK UNIVERSAL MAESTRO: SYNTHESIS DE ISOTIPO GRÁFICO (CERO LETRAS)
  // Garantiza isotipos de diseño comercial para cualquier nicho del universo
  // =========================================================================
  else {
    symbolArtwork = synthesizeVectorGlyph({
      semanticCategory: semantic.category,
      semanticArchetype: semantic.archetype,
      semanticIconConcept: semantic.primaryIconConcept,
      conceptText: conceptLower,
      variantIndex: vIdx,
      hex1,
      hex2,
      hex3,
      gradId,
      accentGradId,
      isDark,
      brandName: cleanName,
      initials
    });
  }

  // Dirección de Arte Tipográfica Dinámica y Diversificada según el Nicho
  const typo = resolveBrandTypography(conceptLower, semantic.archetype, vIdx);
  const effectiveSubtext = subtext && subtext.trim().length > 0 && subtext.trim().toUpperCase() !== cleanName.trim().toUpperCase()
    ? subtext.trim().toUpperCase()
    : (semantic.commercialPurpose 
        ? semantic.commercialPurpose.toUpperCase().trim() 
        : (conceptLower.includes('estetic') || conceptLower.includes('belleza') ? 'ESTÉTICA INTEGRAL' : 'MARCA PROFESIONAL'));

  const numMatch = cleanName.match(/\b(\d{1,4})\b/);
  const badgeNum = numMatch ? numMatch[1] : (hierarchy.commercialDescriptor ? hierarchy.commercialDescriptor.slice(0, 4) : '★');

  if (!symbolArtwork || symbolArtwork.trim().length === 0) {
    const isFeminineOrBoutique = 
      conceptLower.includes('mariposa') || 
      conceptLower.includes('butterfly') || 
      conceptLower.includes('ari shop') || 
      conceptLower.includes('boutique') || 
      conceptLower.includes('femenin') || 
      conceptLower.includes('moda') || 
      conceptLower.includes('import') || 
      conceptLower.includes('accesor') ||
      conceptLower.includes('cosmet') ||
      conceptLower.includes('belleza') ||
      cleanName.toLowerCase().includes('ari');

    if (isFeminineOrBoutique) {
      if (vIdx === 0) {
        // PROPUESTA 1: Mariposa Estilizada de Alta Boutique en Vuelo Elegante
        symbolArtwork = `
          <g transform="translate(400, 285) scale(1.15)">
            <path d="M 0,-15 C -15,-60 -65,-65 -75,-35 C -85,-5 -50,15 -10,8 Z" fill="url(#${gradId})" />
            <path d="M 0,-15 C 15,-60 65,-65 75,-35 C 85,-5 50,15 10,8 Z" fill="url(#${gradId})" />
            <path d="M -5,12 C -25,25 -55,45 -45,65 C -35,80 -10,55 0,25 Z" fill="${hex2}" opacity="0.9" />
            <path d="M 5,12 C 25,25 55,45 45,65 C 35,80 10,55 0,25 Z" fill="${hex2}" opacity="0.9" />
            <ellipse cx="0" cy="5" rx="3.5" ry="32" fill="${isDark ? '#FFFFFF' : (hex1 === '#FFFFFF' ? '#0A0A0C' : hex1)}" />
            <path d="M 0,-25 C -8,-45 -22,-52 -28,-50" fill="none" stroke="${hex2}" stroke-width="2.5" stroke-linecap="round" />
            <circle cx="-28" cy="-50" r="3" fill="${hex1}" />
            <path d="M 0,-25 C 8,-45 22,-52 28,-50" fill="none" stroke="${hex2}" stroke-width="2.5" stroke-linecap="round" />
            <circle cx="28" cy="-50" r="3" fill="${hex1}" />
            <path d="M 0,-12 C -6,-20 -15,-10 0,2 C 15,-10 6,-20 0,-12 Z" fill="#FFFFFF" opacity="0.95" />
          </g>
        `;
      } else if (vIdx === 1) {
        // PROPUESTA 2: Mariposa Geométrica Minimalista de Líneas Finas con Corazón
        symbolArtwork = `
          <g transform="translate(400, 285) scale(1.18)">
            <path d="M 0,-10 C -25,-65 -75,-55 -80,-25 C -85,5 -50,25 0,15 Z" fill="none" stroke="url(#${gradId})" stroke-width="5" stroke-linejoin="round" />
            <path d="M 0,-10 C 25,-65 75,-55 80,-25 C 85,5 50,25 0,15 Z" fill="none" stroke="url(#${gradId})" stroke-width="5" stroke-linejoin="round" />
            <path d="M 0,18 C -30,35 -55,55 -38,72 C -20,85 -5,55 0,28 Z" fill="none" stroke="${hex2}" stroke-width="4" stroke-linejoin="round" />
            <path d="M 0,18 C 30,35 55,55 38,72 C 20,85 5,55 0,28 Z" fill="none" stroke="${hex2}" stroke-width="4" stroke-linejoin="round" />
            <ellipse cx="0" cy="8" rx="4" ry="28" fill="url(#${gradId})" />
            <circle cx="0" cy="-24" r="5" fill="${hex2}" />
          </g>
        `;
      } else if (vIdx === 2) {
        // PROPUESTA 3: Monograma Femenino de Lujo con Ala de Mariposa Lateral
        symbolArtwork = `
          <g transform="translate(400, 285) scale(1.2)">
            <circle cx="0" cy="0" r="70" fill="none" stroke="${hex2}" stroke-width="3" stroke-dasharray="6,4" opacity="0.6" />
            <path d="M 12,-35 C 40,-60 65,-40 60,-15 C 55,10 30,20 12,5 Z" fill="url(#${gradId})" opacity="0.85" />
            <path d="M 12,8 C 35,22 45,45 35,55 C 22,65 10,40 12,18 Z" fill="${hex2}" opacity="0.85" />
            <text x="-12" y="18" text-anchor="middle" font-family="'Playfair Display', 'Cinzel', serif" font-size="52" font-style="italic" font-weight="900" fill="${isDark ? '#FFFFFF' : hex1}">${initials.charAt(0) || 'A'}</text>
          </g>
        `;
      } else {
        // PROPUESTA 4: Sello Circular Emblema Boutique Luxury con Mariposa
        symbolArtwork = `
          <g transform="translate(400, 285) scale(1.15)">
            <circle cx="0" cy="0" r="76" fill="#0A0E17" stroke="url(#${accentGradId})" stroke-width="4" />
            <circle cx="0" cy="0" r="66" fill="none" stroke="${hex2}" stroke-width="1.5" stroke-dasharray="4,4" opacity="0.7" />
            <path d="M 0,-8 C -12,-38 -45,-42 -50,-22 C -55,-2 -32,10 -5,5 Z" fill="url(#${gradId})" />
            <path d="M 0,-8 C 12,-38 45,-42 50,-22 C 55,-2 32,10 5,5 Z" fill="url(#${gradId})" />
            <path d="M -3,8 C -16,18 -34,32 -28,45 C -20,55 -8,38 0,18 Z" fill="${hex2}" />
            <path d="M 3,8 C 16,18 34,32 28,45 C 20,55 8,38 0,18 Z" fill="${hex2}" />
            <ellipse cx="0" cy="4" rx="2.5" ry="20" fill="#FFFFFF" />
          </g>
        `;
      }
    } else {
      symbolArtwork = `
        <g transform="translate(400, 285) scale(1.15)">
          <polygon points="0,-75 65,-38 65,38 0,75 -65,38 -65,-38" fill="url(#${gradId})" stroke="${hex2}" stroke-width="4" />
          <polygon points="0,-60 52,-30 52,30 0,60 -52,30 -52,-30" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.6" />
          <circle cx="0" cy="0" r="42" fill="${hex2}" opacity="0.2" />
          <text x="0" y="14" text-anchor="middle" fill="#FFFFFF" font-family="${typo.fontFamily}" font-weight="900" font-size="42" letter-spacing="3px">${initials}</text>
        </g>
      `;
    }
  }

  // =========================================================================
  // 1. PROPUESTA 0: EMBLEMA CIRCULAR OFICIAL (ESTILO VITRINA / SELLO SÓLIDO COMPLETO)
  // =========================================================================
  if (vIdx === 0) {
    const topArcSpan = Math.min(130, Math.max(70, cleanName.length * 6.5));
    const botArcSpan = Math.min(150, Math.max(80, effectiveSubtext.length * 4.2));
    const topArcText = renderTrigCurvedText(cleanName, 400, 400, 280, -90 - topArcSpan / 2, -90 + topArcSpan / 2, Math.min(34, Math.max(20, 460 / (cleanName.length || 1))), hex1, typo.fontFamily, false);
    const bottomArcText = renderTrigCurvedText(effectiveSubtext, 400, 400, 280, 90 + botArcSpan / 2, 90 - botArcSpan / 2, Math.min(22, Math.max(13, 400 / (effectiveSubtext.length || 1))), hex2, typo.subFontFamily || typo.fontFamily, true);

    return `
      <svg viewBox="0 0 800 800" width="800" height="800" xmlns="http://www.w3.org/2000/svg">
        <circle cx="400" cy="400" r="390" fill="#FFFFFF" />
        <defs>
          ${GOOGLE_FONTS_SVG_IMPORT}
          <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${hex1}" />
            <stop offset="100%" stop-color="${hex3}" />
          </linearGradient>
          <linearGradient id="${accentGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${hex2}" />
            <stop offset="50%" stop-color="#FCD34D" />
            <stop offset="100%" stop-color="${hex2}" />
          </linearGradient>
        </defs>

        <!-- Anillos concéntricos emblemáticos estilo vitrina -->
        <circle cx="400" cy="400" r="365" fill="none" stroke="${hex1}" stroke-width="8" />
        <circle cx="400" cy="400" r="348" fill="none" stroke="${hex2}" stroke-width="2.5" stroke-dasharray="8,5" />
        <circle cx="400" cy="400" r="225" fill="none" stroke="${hex1}" stroke-width="3.5" />

        <!-- Tipografía en arco superior e inferior -->
        ${topArcText}
        ${bottomArcText}

        <!-- Puntos decorativos en los laterales -->
        <circle cx="155" cy="400" r="7" fill="${hex2}" />
        <circle cx="645" cy="400" r="7" fill="${hex2}" />

        <!-- Isotipo central perfectamente alineado y centrado -->
        <g transform="translate(0, 115)">
          ${symbolArtwork}
        </g>
      </svg>
    `.trim();
  }

  // =========================================================================
  // 2. PROPUESTA 1: EMBLEMA CIRCULAR EN MODO OSCURO / PRESTIGE (SEGUNDA DE VITRINA)
  // =========================================================================
  if (vIdx === 1) {
    const topArcSpan = Math.min(130, Math.max(70, cleanName.length * 6.5));
    const botArcSpan = Math.min(150, Math.max(80, effectiveSubtext.length * 4.2));
    const topArcText = renderTrigCurvedText(cleanName, 400, 400, 280, -90 - topArcSpan / 2, -90 + topArcSpan / 2, Math.min(34, Math.max(20, 460 / (cleanName.length || 1))), '#FFFFFF', typo.fontFamily, false);
    const bottomArcText = renderTrigCurvedText(effectiveSubtext, 400, 400, 280, 90 + botArcSpan / 2, 90 - botArcSpan / 2, Math.min(22, Math.max(13, 400 / (effectiveSubtext.length || 1))), hex2, typo.subFontFamily || typo.fontFamily, true);

    return `
      <svg viewBox="0 0 800 800" width="800" height="800" xmlns="http://www.w3.org/2000/svg">
        <circle cx="400" cy="400" r="390" fill="#0A0E17" />
        <defs>
          ${GOOGLE_FONTS_SVG_IMPORT}
          <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${hex1}" />
            <stop offset="100%" stop-color="${hex3}" />
          </linearGradient>
          <linearGradient id="${accentGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${hex2}" />
            <stop offset="50%" stop-color="#FCD34D" />
            <stop offset="100%" stop-color="${hex2}" />
          </linearGradient>
        </defs>

        <!-- Anillos concéntricos dorados de prestigio -->
        <circle cx="400" cy="400" r="365" fill="none" stroke="${hex2}" stroke-width="7" />
        <circle cx="400" cy="400" r="348" fill="none" stroke="${hex1}" stroke-width="3" stroke-dasharray="8,5" />
        <circle cx="400" cy="400" r="225" fill="none" stroke="${hex2}" stroke-width="2.5" />

        <!-- Tipografía en arco superior e inferior -->
        ${topArcText}
        ${bottomArcText}

        <!-- Puntos decorativos en los laterales -->
        <circle cx="155" cy="400" r="7" fill="${hex2}" />
        <circle cx="645" cy="400" r="7" fill="${hex2}" />

        <!-- Isotipo central perfectamente alineado y centrado -->
        <g transform="translate(0, 115)">
          ${symbolArtwork}
        </g>
      </svg>
    `.trim();
  }

  // =========================================================================
  // 3. PROPUESTA 2: STACK VERTICAL CENTRADO (ÍCONO ARRIBA + TIPOGRAFÍA ABAJO)
  // =========================================================================
  if (vIdx === 2) {
    const mainFontSize = Math.min(42, Math.max(24, 650 / (cleanName.length || 1)));
    const subFontSize = Math.min(16, Math.max(11, 500 / (effectiveSubtext.length || 1)));

    return `
      <svg viewBox="0 0 800 800" width="800" height="800" xmlns="http://www.w3.org/2000/svg">
        ${isTransparent ? '' : `<rect width="100%" height="100%" fill="${bgColor}" rx="24" />`}
        <defs>
          ${GOOGLE_FONTS_SVG_IMPORT}
          <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${hex1}" />
            <stop offset="100%" stop-color="${hex3}" />
          </linearGradient>
          <linearGradient id="${accentGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${hex2}" />
            <stop offset="50%" stop-color="#FCD34D" />
            <stop offset="100%" stop-color="${hex2}" />
          </linearGradient>
        </defs>

        <!-- Isotipo centrado arriba en X=400, Y=290 -->
        <g transform="translate(0, 10) scale(1.15)">
          ${symbolArtwork}
        </g>

        <!-- Bloque tipográfico centrado abajo -->
        <g transform="translate(400, 545)">
          <text x="0" y="0" text-anchor="middle" font-family="${typo.fontFamily}" font-weight="${typo.fontWeight}" font-size="${mainFontSize}" fill="${textFill}" letter-spacing="2px">${cleanName.replace(/&/g, '&amp;')}</text>
          <line x1="-200" y1="20" x2="200" y2="20" stroke="${hex2}" stroke-width="3.5" stroke-linecap="round" />
          <circle cx="0" cy="20" r="4.5" fill="${hex1}" />
          <text x="0" y="55" text-anchor="middle" font-family="${typo.subFontFamily || typo.fontFamily}" font-weight="800" font-size="${subFontSize}" fill="${hex2}" letter-spacing="3.5px">${effectiveSubtext.replace(/&/g, '&amp;')}</text>
          <text x="0" y="86" text-anchor="middle" font-family="'Montserrat', sans-serif" font-weight="600" font-size="12" fill="#64748B" letter-spacing="3px">CALIDAD • EXCELENCIA • DISTINCIÓN</text>
        </g>
      </svg>
    `.trim();
  }

  // =========================================================================
  // 4. PROPUESTA 3: LOCKUP HORIZONTAL (SÍMBOLO A LA IZQUIERDA + NOMBRE A LA DERECHA)
  // =========================================================================
  const mainFontSize4 = Math.min(38, Math.max(22, 600 / (cleanName.length || 1)));
  const subFontSize4 = Math.min(16, Math.max(10, 480 / (effectiveSubtext.length || 1)));

  return `
    <svg viewBox="0 0 1020 420" width="1020" height="420" xmlns="http://www.w3.org/2000/svg">
      ${isTransparent ? '' : `<rect width="100%" height="100%" fill="${bgColor}" rx="24" />`}
      <defs>
        ${GOOGLE_FONTS_SVG_IMPORT}
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${hex1}" />
          <stop offset="100%" stop-color="${hex3}" />
        </linearGradient>
        <linearGradient id="${accentGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${hex2}" />
          <stop offset="50%" stop-color="#FCD34D" />
          <stop offset="100%" stop-color="${hex2}" />
        </linearGradient>
      </defs>

      <!-- Símbolo a la izquierda, perfectamente cuadrado en el eje vertical (Y=210) -->
      <g transform="translate(-210, -75) scale(1.0)">
        ${symbolArtwork}
      </g>

      <!-- Divisor vertical elegante centrado simétricamente -->
      <rect x="338" y="75" width="4" height="270" rx="2" fill="${hex2}" />
      <circle cx="340" cy="75" r="6" fill="${hex2}" />
      <circle cx="340" cy="345" r="6" fill="${hex2}" />

      <!-- Bloque tipográfico moderno a la derecha alineado en el mismo eje (Y=210) -->
      <g transform="translate(380, 210)">
        <text x="0" y="-55" font-family="'Montserrat', sans-serif" font-weight="800" font-size="12" fill="${hex2}" letter-spacing="4px">IDENTIDAD OFICIAL DE MARCA</text>
        <text x="0" y="-8" font-family="${typo.fontFamily}" font-weight="${typo.fontWeight}" font-size="${mainFontSize4}" fill="${textFill}" letter-spacing="2px">${cleanName.replace(/&/g, '&amp;')}</text>
        <line x1="0" y1="12" x2="550" y2="12" stroke="${hex1}" stroke-width="3" stroke-linecap="round" />
        <text x="0" y="44" font-family="${typo.subFontFamily || typo.fontFamily}" font-weight="800" font-size="${subFontSize4}" fill="${hex2}" letter-spacing="3px">${effectiveSubtext.replace(/&/g, '&amp;')}</text>
        <text x="0" y="76" font-family="'Montserrat', sans-serif" font-weight="600" font-size="12" fill="#64748B" letter-spacing="3px">EXCELENCIA PROFESIONAL CERTIFICADA</text>
      </g>
    </svg>
  `.trim();
}

