/**
 * brandBriefingHubService.ts
 * HUB DE ATENCIÓN CON INTELIGENCIA ARTIFICIAL PARA LOS 3 MOTORES DE DISEÑO
 * Futura Creative Suite - Master Brand Briefing & Noise Filter Engine
 * 
 * Función:
 * 1. Recibir cualquier solicitud del cliente (incluso informal, desordenada o contradictoria).
 * 2. Desechar todo el ruido verbal ("no sé", "algo así", "para mi primo", "que se vea bonito").
 * 3. Aislar la esencia: Nombre Real, Nicho Comercial, Isotipo Maestro y Paleta Armónica.
 * 4. Sincronizar coherentemente los 3 Motores: Logotipos, Flyers y Mockups.
 */

import { analyzeBrandSemantics, separateBrandAndDescriptor } from './universalSemanticEngine.js';
import { matchExhaustiveTaxonomy } from './taxonomyDictionary.js';

export interface DistilledBrandDNA {
  cleanBrandName: string;
  nicheName: string;
  visualSymbolConcept: string;
  palette: { hex: string; name: string }[];
  typographyStyle: 'elegante' | 'moderno' | 'tecnologico' | 'artesanal' | 'audaz';
  archetype: string;
  summary: string;
  discardedNoise: string[];
}

// Lista exhaustiva de ruido y muletillas que los clientes suelen escribir
const NOISE_PATTERNS = [
  /\b(no\s+s[ée]|no\s+se)\b/gi,
  /\b(algo\s+as[íi]|algo\s+asi)\b/gi,
  /\b(algo\s+como|tipo|mas\s+o\s+menos|m[áa]s\s+o\s+menos)\b/gi,
  /\b(para\s+ver\s+que\s+sale|para\s+probar)\b/gi,
  /\b(que\s+tenga|que\s+lleve|con\s+algo\s+de|con\s+un\s+poco\s+de)\b/gi,
  /\b(quiero\s+que\s+sea|me\s+gustar[íi]a\s+que|quisiera\s+un|hazme\s+un)\b/gi,
  /\b(que\s+se\s+vea\s+bonito|que\s+quede\s+bien|que\s+llame\s+la\s+atenci[óo]n)\b/gi,
  /\b(para\s+mi\s+negocio|para\s+mi\s+empresa|para\s+un\s+amigo|para\s+mi\s+primo)\b/gi,
  /\b(por\s+favor|hola|buenas?\s+tardes?|buenos?\s+d[íi]as?|gracias)\b/gi,
  /\b(a\s+ver\s+que\s+tal|inventa\s+algo|lo\s+que\s+sea)\b/gi
];

/**
 * Extrae colores de forma limpia del texto informal del cliente
 */
export function extractColorsFromText(text: string): { hex: string; name: string }[] {
  const t = text.toLowerCase();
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
    const match = t.match(def.regex);
    if (match && match.index !== undefined) {
      foundMap.push({ index: match.index, hex: def.hex, name: def.name });
    }
  }

  foundMap.sort((a, b) => a.index - b.index);
  return foundMap.map(c => ({ hex: c.hex, name: c.name }));
}

export function isGenericProfessionOrRole(str: string): boolean {
  if (!str || typeof str !== 'string') return false;
  const clean = str.trim().toLowerCase().replace(/^(?:hola|buenas|tengo|soy|somos|un|una|el|la|los|las|de)\s+/gi, '').trim();
  const professionPattern = /^(abogad[oa]s?|bufete|despacho|firma\s+legal|m[ée]dic[oa]s?|doctor(?:a|es)?|odont[oó]log[oa]s?|dentistas?|psic[oó]log[oa]s?|arquitect[oa]s?|ingenier[oa]s?|contad(?:or|ora|ores)|barber[oa]s?|barberia|barbería|estilistas?|peluquer[oa]s?|peluqueria|peluquería|mec[aá]nic[oa]s?|taller|profes(?:or|ora|ores)?|maestr[oa]s?|entrenad(?:or|ora|ores)|nutricionistas?|fisioterapeutas?|enfermer[oa]s?|veterinari[oa]s?|cerrajer[oa]s?|electricistas?|plomer[oa]s?|carpinter[oa]s?|panader[oa]s?|panaderia|panadería|pasteler[oa]s?|pasteleria|pastelería|reposter[oa]s?|chef(?:s)?|cociner[oa]s?|restaurante|pizzer[íi]a|hamburgueser[íi]a|cafeter[íi]a|fot[oó]graf[oa]s?|diseñad(?:or|ora|ores)|programad(?:or|ora|ores)|desarrollad(?:or|ora|ores)|comerciantes?|tienda|bodega|minimarket|supermercado|vended(?:or|ora|ores)|empresari[oa]s?|emprended(?:or|ora|ores)|consult(?:or|ora|ores)|ases(?:or|ora|ores)|agentes?|artistas?|m[uú]sic[oa]s?|dj|estudiante|cliente|usuario|servicios?)$/i;
  return professionPattern.test(clean) || professionPattern.test(str.trim().toLowerCase());
}

export function isConversationalPhraseOrFeedback(str: string): boolean {
  if (!str || typeof str !== 'string') return false;
  const clean = str.trim().toLowerCase().replace(/[¡!¿?,.:;]+$/g, '').trim();

  // 1. Frases de límite, alcance, cierre o feedback delimitador (ES / EN)
  const limitPatterns = /^(?:solo\s+eso|solo\s+esto|solamente\s+eso|solamente\s+esto|eso\s+solo|esto\s+solo|nada\s+m[aá]s|m[aá]s\s+nada|eso\s+es\s+todo|esto\s+es\s+todo|eso\s+ser[ií]a\s+todo|esto\s+ser[ií]a\s+todo|ser[ií]a\s+todo|seria\s+todo|todo\s+por\s+ahora|eso\s+por\s+ahora|por\s+ahora\s+nada\s+m[aá]s|por\s+ahora\s+nada|por\s+ahora\s+solo\s+eso|por\s+ahora\s+eso|por\s+ahora|por\s+los\s+momentos\s+nada\s+m[aá]s|por\s+los\s+momentos|por\s+el\s+momento|solo\s+por\s+ahora|nada\s+adicional|sin\s+m[aá]s|nada\s+de\s+eso|ning[uú]n\s+cambio|ning[uú]n\s+otro|ningun\s+otro|ninguna\s+otra|ninguno\s+m[aá]s|ninguno|ninguna|solo|solamente|[uú]nicamente|[uú]nicamente\s+eso|as[ií]\s+nada\s+m[aá]s|as[ií]\s+no\s+m[aá]s|as[ií]\s+mismo|as[ií]\s+tal\s+cual|tal\s+cual|exactamente\s+eso|exactamente|justo\s+eso|justo\s+as[ií]|d[eé]jalo\s+as[ií]|dejalo\s+as[ií]|as[ií]\s+est[aá]\s+bien|as[ií]\s+queda|queda\s+as[ií]|con\s+eso\s+basta|con\s+eso\s+est[aá]\s+bien|con\s+eso\s+es\s+suficiente|es\s+suficiente|suficiente|basta|ya\s+est[aá]|ya\s+esta|listo\s+as[ií]|listo\s+asi|ya\s+listo|todo\s+listo|nada)$/i;
  if (limitPatterns.test(clean)) return true;

  // 1B. Equivalentes en inglés
  const englishLimits = /^(?:just\s+that|only\s+that|that'?s\s+all|that'?s\s+it|nothing\s+else|nothing\s+more|just\s+this|that\s+is\s+all|that\s+works|leave\s+it\s+like\s+that|leave\s+it\s+as\s+is|that'?s\s+enough|enough|only|just)$/i;
  if (englishLimits.test(clean)) return true;

  // 2. Frases cortas de espera, duda o interacción cotidiana
  const conversationalFillers = /^(?:a\s+ver|vamos\s+a\s+ver|veamos|un\s+momento|espera|aguarda|dame\s+un\s+segundo|un\s+segundo|no\s+s[eé]|no\s+se|a[uú]n\s+no|todav[ií]a\s+no|luego|m[aá]s\s+tarde|despu[eé]s|dime\s+t[uú]|dime\s+tu|qu[eé]\s+opinas|t[uú]\s+dir[aá]s|tu\s+diras|t[uú]\s+qu[eé]\s+dices|seguro|claro|obvio|por\s+supuesto|desde\s+luego|sin\s+duda|en\s+efecto|as[ií]\s+es|correcto|exacto|entendido|comprendido|captado|un\s+detalle|solo\s+un\s+detalle|solo\s+una\s+cosa|una\s+cosa\s+m[aá]s|otra\s+cosa|otro\s+detalle)$/i;
  if (conversationalFillers.test(clean)) return true;

  return false;
}

export function isDesignFeedbackOrInstruction(str: string): boolean {
  if (!str || typeof str !== 'string') return false;
  const clean = str.trim().toLowerCase();

  // 0. Frases conversacionales de delimitación o feedback
  if (isConversationalPhraseOrFeedback(clean)) return true;

  // 1. Colores y tonalidades
  const colorKeywords = /\b(rojo|roja|rojos|rojas|azul|azules|verde|verdes|amarillo|amarilla|amarillos|dorado|dorada|dorados|negro|negra|negros|blanco|blanca|blancos|morado|morada|purpura|púrpura|fucsia|magenta|rosa|rosado|rosada|turquesa|cyan|cian|naranja|marron|marrón|cafe|café|gris|plomo|plateado|plateada|oro|carmesi|carmesí|vino|vinotinto|celeste|lila|beige|pastel|pasteles|neon|neón|oscuro|claro|vibrante|mate|brillante|satinado|cálido|calido|frio|frío)\b/i;
  if (colorKeywords.test(clean)) {
    if (/\b(en|de|con|color|colores|tono|tonos|paleta|fondo|letras|trazos|acabado|iluminacion|iluminación|luz|sombra|estilo|logo|diseño)\b/i.test(clean)) {
      return true;
    }
    if (/^(?:puede\s+ser\s+|podria\s+ser\s+|hazlo\s+|ponlo\s+|lo\s+quiero\s+|en\s+|de\s+|con\s+|color\s+)?(rojo|roja|azul|verde|amarillo|dorado|negro|blanco|morado|fucsia|turquesa|naranja|gris|rosa|rosado)(?:\s+(?:por\s+favor|gracias|plis))?$/i.test(clean)) {
      return true;
    }
  }

  // 2. Verbos modales y directivas de diseño / modificación
  const directiveKeywords = /\b(puede\s+ser|podria\s+ser|podr[íi]a\s+ser|quisiera|me\s+gustar[íi]a|quiero\s+que|hazlo|hazla|ponle|pon|agrega|agr[ée]gale|cambia|c[aá]mbiale|modifica|quita|qu[íi]tale|elimina|deja|d[ée]jalo|diseña|diseñame|crea|haz|hazme|mete|metele|ajusta|ajústale)\b/i;
  if (directiveKeywords.test(clean)) {
    return true;
  }

  // 3. Estilos visuales, composiciones y atributos de diseño
  const styleKeywords = /\b(que\s+sea|que\s+tenga|con\s+un|con\s+una|sin\s+fondo|con\s+fondo|fondo\s+blanco|fondo\s+negro|en\s+3d|en\s+2d|vectorial|minimalista|elegante|moderno|retro|vintage|futurista|lujoso|de\s+lujo|corporativo|geom[ée]trico|artesanal|infantil|serio|formal|informal|divertido|amigable|letras|tipograf[íi]a|fuente|icono|s[íi]mbolo|isotipo|imagotipo|logotipo|logo|emblema|monograma|escudo|marca\s+de\s+agua|m[aá]s\s+(?:grande|pequeño|chico|elegante|oscuro|claro|llamativo|sutil|moderno|simple|complejo|grueso|fino|bold|cursiva|recto|redondo|redonda)|en\s+el\s+centro|al\s+centro|centrado|arriba|abajo|a\s+la\s+derecha|a\s+la\s+izquierda|c[aá]lido|festiv[oa]|alegre|sobri[oa]|navideñ[oa]|veranieg[oa]|otoñal|primaveral|nocturn[oa]|diurn[oa]|urban[oa]|comercial|promocional|evento|reinauguraci[oó]n|inauguraci[oó]n|apertura|aniversario)\b/i;
  if (styleKeywords.test(clean)) {
    return true;
  }

  // 4. Frases conversacionales cortas
  const chatKeywords = /^(hola|buenas|buenos dias|buenas tardes|buenas noches|ok|vale|si|sí|no|gracias|muchas gracias|ayuda|precio|cuanto|cuota|comenzar|empezar|adelante|dale|listo|perfecto|nueva marca|mi marca|sin nombre|probar|prueba|como estas|por favor|de acuerdo|avanza|genera)$/i;
  if (chatKeywords.test(clean)) {
    return true;
  }

  // 5. Frases que empiezan por palabras de requerimiento vago o descriptivo
  if (/^(?:algo|alg[uú]n|alguna|algunos|algunas|otro|otra|otros|otras|m[aá]s|menos|tipo|estilo|tono|vibra)\b/i.test(clean)) {
    return true;
  }

  return false;
}

export function isPlaceholderBrand(name?: string | null): boolean {
  if (!name || typeof name !== 'string' || name.trim().length < 2) return true;
  const n = name.trim().toLowerCase();
  
  // 0. Saludos, cortesías, confirmaciones o palabras de chat (JAMÁS son marcas)
  if (/^(?:hola|holaa+|holas|holi|holis|alo|aló|buenas|buenos|buen|buenos\s+dias|buenos\s+días|buen\s+dia|buen\s+día|buenas\s+tardes|buenas\s+noches|saludos|que\s+tal|qué\s+tal|epale|épale|epa|que\s+mas|qué\s+más|que\s+hubo|que\s+onda|hi|hello|hey|heyy+|howdy|good\s+morning|gracias|muchas\s+gracias|mil\s+gracias|de\s+nada|por\s+favor|ok|okay|vale|listo|entendido|perfecto|bien|muy\s+bien|todo\s+bien|excelente|genial|adios|adiós|chao|hasta\s+luego|nos\s+vemos|thanks|thank\s+you|si|sí|no|dale|comenzar|empezar|ayuda|help|info|usuario|cliente|admin|chat|test|prueba|amigo|amiga)$/i.test(n)) {
    return true;
  }

  // 1. Placeholder names, system names, and relative references
  if (/^(?:mi\s+negocio|mi\s+marca|mi\s+marca\s+principal|nueva\s+marca|tu\s+marca|tu\s+negocio|nuestra\s+marca|nuestro\s+negocio|su\s+marca|su\s+negocio|sin\s+nombre|brand|starter|proyecto|project|my\s+brand|my\s+business|new\s+brand|se\s+llama|se\s+llame|se\s+llamar[aá]|el\s+nombre|un\s+nombre|mi\s+nombre|mismo\s+nombre|el\s+mismo\s+nombre|nombre\s+de\s+marca|nombre\s+comercial|marca\s+comercial|nombre\s+oficial|mi\s+empresa|nuestra\s+empresa|mi\s+negocio\s+o\s+marca\s+se\s+llama|mi\s+marca\s+o\s+negocio\s+se\s+llama|se\s+d[eé]|da\s+la\s+idea|la\s+idea|un\s+logo|el\s+logo|un\s+flyer|el\s+flyer|un\s+mockup|el\s+mockup|un\s+copy|el\s+copy|propuesta|diseño|diseno|nombre|marca|empresa|negocio|local|tienda|supermercado|minimarket)(?:\s+\d+)?$/i.test(n)) {
    return true;
  }

  // 2. Relative phrases indicating lack of explicit name or keeping an unmentioned name
  if (/\b(?:mismo\s+nombre|el\s+mismo\s+nombre|sin\s+nombre|no\s+tiene\s+nombre|a[uú]n\s+no\s+tiene\s+nombre|todav[ií]a\s+no\s+tiene|por\s+definir|a\s+definir|manteniendo\s+el\s+mismo\s+nombre|mantener\s+el\s+mismo\s+nombre)\b/i.test(n)) {
    return true;
  }

  if (isGenericProfessionOrRole(n)) return true;
  if (isConversationalPhraseOrFeedback(n)) return true;
  if (isDesignFeedbackOrInstruction(n)) return true;
  return false;
}

/**
 * Destila la solicitud del cliente desechando ruido y estructurando el ADN para los 3 motores
 */
export function distillBrandIntent(rawBrandName: string, rawDescription: string): DistilledBrandDNA {
  const combinedRaw = `${rawBrandName} ${rawDescription}`.trim();
  const discarded: string[] = [];

  // 1. Detección y eliminación de ruido verbal en la descripción
  let cleanedDesc = rawDescription;
  for (const pattern of NOISE_PATTERNS) {
    const matches = cleanedDesc.match(pattern);
    if (matches) {
      matches.forEach(m => discarded.push(m.trim()));
      cleanedDesc = cleanedDesc.replace(pattern, ' ');
    }
  }
  cleanedDesc = cleanedDesc.replace(/\s+/g, ' ').trim();

  // 2. Extracción y preservación del nombre de la marca (cero mutilaciones)
  let candidateBrandName = (rawBrandName || '').trim();
  const isCandidateEmpty = isPlaceholderBrand(candidateBrandName);

  if (isCandidateEmpty) {
    // 2.0 Reconocimiento explícito si el usuario nombra su negocio como FUTURA
    if (/\b(?:mi\s+marca\s+es|se\s+llama|nombre\s+es|empresa\s+es)\s+futura\b/i.test(rawDescription)) {
      candidateBrandName = "FUTURA";
    }

    // 2.1 Detección directa por verbos y frases de denominación (soporta errores de tipeo como 'de llama', 'se llama', 'mi marca es', etc.)
    const m = rawDescription.match(/(?:(?:mi\s+)?(?:marca|negocio|empresa|proyecto|tienda|local|cl[íi]nica|firma|bufete|despacho|agencia)\s+(?:se|de|le|te|es)?\s*(?:llama|lame|nombre|es|ser[aá])|(?:se|de|le|te)\s+llama|llamado|llamada|nombre\s+es|marca\s+es|negocio\s+es|empresa\s+es|proyecto\s+es|cl[íi]nica\s+es|consultorio\s+es)\s+[:"']?([^,\.\n]+)/i);
    if (m && m[1]) {
      let candidate = m[1].trim();
      // Cortar conectores iniciales huérfanos
      candidate = candidate.replace(/^(?:que\s+)?(?:se\s+llama|se\s+llame|se\s+llamar[aá]|el\s+nombre\s+(?:es|sea)?|mi\s+nombre\s+es|de\s+nombre\s+es|es|ser[aá]|llamado|llamada)\s+/i, '').trim();
      // Cortar en frases conectoras comunes donde termina el nombre y empieza la descripción o colores
      const stopWords = /\s+(?:y\s+quiero|quiero|y\s+prefiero|prefiero|y\s+que|que\s+tenga|algo\s+m[aá]s|es\s+de|y\s+es|que\s+es|dedicad[ao]|y\s+tiene|y\s+se\s+dedica|y\s+ofrece|y\s+hago|y\s+vendo|con\s+colores|y\s+colores|en\s+colores|de\s+color|colores|para\s+el|para\s+ella|para\s+mi|y\s+necesito|necesito)\b.*/i;
      candidate = candidate.replace(stopWords, '').trim();
      if (
        candidate.length >= 2 && 
        !/^(un|una|el|la|los|las|de|mi|a|an|the|my|our)$/i.test(candidate) && 
        !isPlaceholderBrand(candidate) &&
        !isGenericProfessionOrRole(candidate) &&
        !isConversationalPhraseOrFeedback(candidate) &&
        !isDesignFeedbackOrInstruction(candidate)
      ) {
        candidateBrandName = candidate.toUpperCase();
      }
    }

    // 2.2 Detección de títulos profesionales con nombre propio (ej: Odontólogo Miguel Belisario, Dr Jose Gutierrez, Dr. Juan Perez)
    if (!candidateBrandName || /^(nueva marca|mi marca)( \d+)?$/i.test(candidateBrandName)) {
      const profMatch = rawDescription.match(/(?:dr\b|dr\.|dra\b|dra\.|doctor\b|doctora\b|m[ée]dic[oa]\b|odont[oó]log[oa]\b|lic\b|lic\.|licenciad[oa]\b|psic[oó]log[oa]\b|abogad[oa]\b|arquitect[oa]\b|ing\b|ing\.|ingenier[oa]\b|traumat[oó]log[oa]\b|cirujan[oa]\b|fisioterapeut[oa]\b|pediatra\b|cardi[oó]log[oa]\b)\s+([A-Za-zÁÉÍÓÚáéíóúñÑüÜ\s]{2,40}?)(?:\s+(?:prefiero|quiero|y\s+quiero|de|en|con|para|algo)|[\.,\n]|$)/i);
      if (profMatch && profMatch[0]) {
        const cleanProf = profMatch[0].trim().replace(/\s+(?:prefiero|quiero|y\s+quiero|de|en|con|para|algo)$/i, '').trim();
        // Solo aceptar si contiene un nombre propio después del título (más de 1 palabra)
        if (cleanProf.length >= 5 && cleanProf.split(/\s+/).length >= 2 && !isGenericProfessionOrRole(cleanProf)) {
          candidateBrandName = cleanProf.toUpperCase();
        }
      }
    }

    // 2.3 Patrones con prefijo "mi negocio/marca [Nombre]"
    if (!candidateBrandName || /^(nueva marca|mi marca)( \d+)?$/i.test(candidateBrandName)) {
      const m2 = rawDescription.match(/(?:(?:mi|un|el)\s+(?:negocio|marca|empresa|proyecto|servicio|tienda|cl[íi]nica|consultorio|local))\s+([A-Za-z0-9ÁÉÍÓÚáéíóúñÑüÜ&+\.\-\s]{2,25})\b/i);
      if (m2 && m2[1]) {
        let candidate = m2[1].trim();
        const stopWords = /\s+(?:prefiero|quiero|es|se|de|que|para|tiene|hace|vende|ofrece|llamado|llamada)\b.*/i;
        candidate = candidate.replace(stopWords, '').trim();
        if (candidate.length >= 2 && !/^(es|se|de|que|para|tiene|hace|vende|ofrece|llamado|llamada)$/i.test(candidate) && !isGenericProfessionOrRole(candidate)) {
          candidateBrandName = candidate.toUpperCase();
        }
      }
    }

    // 2.4 Patrones estándar adicionales
    if (!candidateBrandName || /^(nueva marca|mi marca)( \d+)?$/i.test(candidateBrandName)) {
      const namePatterns = [
        /(?:el\s+nombre\s+(?:de\s+la\s+marca|de\s+mi\s+negocio|es))\s+[:"']?([A-Za-z0-9ÁÉÍÓÚáéíóúñÑüÜ&+\.\-\s]{2,30}?)(?:[\.,\n]|$)/i,
        /(?:nombre\s*[:=])\s*["']?([A-Za-z0-9ÁÉÍÓÚáéíóúñÑüÜ&+\.\-\s]{2,30}?)["']?(?:[\.,\n]|$)/i,
        /(?:marca\s*[:=])\s*["']?([A-Za-z0-9ÁÉÍÓÚáéíóúñÑüÜ&+\.\-\s]{2,30}?)["']?(?:[\.,\n]|$)/i
      ];
      for (const p of namePatterns) {
        const match = rawDescription.match(p);
        if (match && match[1]) {
          const clean = match[1].trim();
          if (clean.length >= 2 && !/^(un|una|el|la|los|las|de|mi)$/i.test(clean) && !isGenericProfessionOrRole(clean)) {
            candidateBrandName = clean.toUpperCase();
            break;
          }
        }
      }
    }

    // 2.5 Entrada directa de nombre de marca sin prefijos (ej: "Lewis Barber", "Burger King", "Lazos Pauli")
    if (!candidateBrandName || /^(nueva marca|mi marca|mi negocio|sin nombre)( \d+)?$/i.test(candidateBrandName)) {
      const cleanDescTrim = cleanedDesc.trim();
      const isIntroOrProfession = /^(hola|buenas|buenos dias|buenas tardes|soy|somos|tengo|vendo|hago|me dedico)\b/i.test(cleanDescTrim) || isGenericProfessionOrRole(cleanDescTrim);
      if (!isIntroOrProfession) {
        const words = cleanDescTrim.split(/\s+/);
        if (words.length >= 1 && words.length <= 5 && cleanDescTrim.length >= 2 && cleanDescTrim.length <= 45) {
          const isCommonChat = /^(hola|buenas|buenos dias|buenas tardes|buenas noches|ok|vale|si|sí|no|gracias|muchas gracias|quiero|necesito|ayuda|precio|cuanto|cuota|logo|logos|flyer|flyers|mockup|mockups|diseño|diseños|diseñame|crea|haz|hazme|comenzar|empezar|adelante|dale|listo|perfecto|nueva marca|mi marca|sin nombre|probar|prueba|como estas|por favor)$/i.test(cleanDescTrim);
          if (!isCommonChat && !isGenericProfessionOrRole(cleanDescTrim) && !isConversationalPhraseOrFeedback(cleanDescTrim) && !isDesignFeedbackOrInstruction(cleanDescTrim)) {
            candidateBrandName = cleanDescTrim.toUpperCase();
          }
        } else if (cleanDescTrim.length > 2) {
          const prefixBrandMatch = cleanDescTrim.match(/^([A-Za-z0-9ÁÉÍÓÚáéíóúñÑüÜ&+\.\-\s]{2,30}?)\s+(?:quiero|necesito|deseo|con\s+colores|y\s+colores|es\s+un[a]?|dedicad[ao]|para\s+mi|en\s+colores|un\s+logo|un\s+diseño)\b/i);
          if (prefixBrandMatch && prefixBrandMatch[1]) {
            const cand = prefixBrandMatch[1].trim();
            const isNotChat = !/^(hola|buenas|buenos dias|buenas tardes|buenas noches|ok|vale|si|sí|no|gracias|quiero|necesito|ayuda|soy)$/i.test(cand);
            if (isNotChat && cand.split(/\s+/).length <= 4 && !isGenericProfessionOrRole(cand) && !isConversationalPhraseOrFeedback(cand) && !isDesignFeedbackOrInstruction(cand)) {
              candidateBrandName = cand.toUpperCase();
            }
          }
        }
      }
    }
  }

  // Filtrado de seguridad final: jamás permitir profesiones, feedback conversacional o instrucciones como nombre de marca
  if (candidateBrandName && (isGenericProfessionOrRole(candidateBrandName) || isConversationalPhraseOrFeedback(candidateBrandName) || isDesignFeedbackOrInstruction(candidateBrandName))) {
    candidateBrandName = "";
  }

  const hierarchy = separateBrandAndDescriptor(candidateBrandName, cleanedDesc);
  const cleanBrandName = hierarchy.displayName || candidateBrandName || '';

  // 3. Consulta a la Taxonomía Exhaustiva (250+ nichos) y al Motor Semántico
  const combinedContext = `${cleanBrandName} ${cleanedDesc}`.toLowerCase();
  const taxMatch = matchExhaustiveTaxonomy(combinedContext);
  const semMatch = analyzeBrandSemantics(cleanBrandName, cleanedDesc);

  const nicheName = taxMatch?.subIndustry || semMatch.commercialPurpose || 'COMERCIO & SERVICIOS';
  const archetype = taxMatch?.archetype || semMatch.archetype || 'universal_corporate';

  // 4. Extracción de colores (prioridad a los pedidos por el cliente, si no usa los del rubro)
  const userColors = extractColorsFromText(rawDescription);
  const palette = userColors.length > 0 ? userColors : (semMatch.defaultColors || [
    { hex: '#0F172A', name: 'Negro Élite' },
    { hex: '#0284C7', name: 'Azul Primario' }
  ]);

  // 5. Isotipo Maestro Destilado (sin palabras basura ni frases de nombre)
  let visualSymbolConcept = cleanedDesc
    .replace(/(?:(?:hola|buenas|tengo|hay)\s+)?(?:un\s+)?(?:negocio|marca|empresa|proyecto|servicio|tienda|cl[íi]nica|local|consultorio)\s+(?:que\s+)?(?:se\s+llama|es|ser[áa]|lleva\s+por\s+nombre)\s+[^\.,\n]+/gi, ' ')
    .replace(/(?:se\s+llama|llamada|llamado)\s+[^\.,\n]+/gi, ' ')
    .replace(/\b(?:hola|buenas|tengo|un|una|el|la|los|las|de|y|para|que|con|necesito|quiero|hacer|crear|diseñar|logo|logotipo|diseño|servicios?|vender|mis|en)\b/gi, ' ')
    .replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!visualSymbolConcept || visualSymbolConcept.length < 6 || /^(comida|salud|ropa|medicina|servicios)$/i.test(visualSymbolConcept)) {
    visualSymbolConcept = taxMatch?.primaryIconConcept || semMatch.primaryIconConcept || 'símbolo geométrico corporativo representativo';
  }

  // 6. Selección de Estilo Tipográfico Coherente
  let typographyStyle: 'elegante' | 'moderno' | 'tecnologico' | 'artesanal' | 'audaz' = 'moderno';
  if (/joyer|lujo|abogad|hotel|boutique|perfum|vino|spa/i.test(combinedContext)) {
    typographyStyle = 'elegante';
  } else if (/tech|software|saas|ia\b|cripto|cyber|app/i.test(combinedContext)) {
    typographyStyle = 'tecnologico';
  } else if (/panader|caf[ée]|artesan|madera|tostadur/i.test(combinedContext)) {
    typographyStyle = 'artesanal';
  } else if (/gym|fitness|crossfit|seguridad|mecanic|auto/i.test(combinedContext)) {
    typographyStyle = 'audaz';
  }

  const summary = `Marca: "${cleanBrandName}" | Nicho: ${nicheName} | Isotipo: ${visualSymbolConcept} | Colores: ${palette.map(c => c.name).join(', ')}`;

  return {
    cleanBrandName,
    nicheName,
    visualSymbolConcept,
    palette,
    typographyStyle,
    archetype,
    summary,
    discardedNoise: Array.from(new Set(discarded))
  };
}

export interface InquiryAnalysis {
  isFullyUnderstood: boolean;
  clarityScore: number; // 0 - 100
  replyText: string;
  quickReplies: Array<{ label: string; text: string }>;
  dna: DistilledBrandDNA;
  targetMode: 'logos' | 'flyers' | 'products';
}

/**
 * SISTEMA DE INDAGACIÓN ACTIVA Y CERTEZA CREATIVA
 * Evalúa si Futura tiene la información suficiente o si necesita preguntar hasta estar segura.
 * Aplica para Logos, Flyers y Mockups.
 */
export function analyzeAndInquireRequirement(
  currentBrandName: string,
  rawHistory: string,
  currentMode: 'logos' | 'flyers' | 'products'
): InquiryAnalysis {
  // Ignorar nombres genéricos o placeholders de bóveda (incluyendo Nueva Marca 1, 2, etc.)
  const isGenericPlaceholder = !currentBrandName || 
    /^(mi negocio|mi marca|mi marca principal|nueva marca|sin nombre|brand|starter|proyecto)( \d+)?$/i.test(currentBrandName.trim());

  const effectiveBrandName = isGenericPlaceholder ? '' : currentBrandName.trim();
  const dna = distillBrandIntent(effectiveBrandName, rawHistory);
  const contextLower = rawHistory.toLowerCase();

  // Detectar cambio dinámico de modo si el cliente lo pide expresamente
  let targetMode = currentMode;
  if (contextLower.includes('flyer') || contextLower.includes('publicidad') || contextLower.includes('volante') || contextLower.includes('afiche')) {
    targetMode = 'flyers';
  } else if (contextLower.includes('mockup') || contextLower.includes('empaque') || contextLower.includes('bolsa') || contextLower.includes('camiseta') || contextLower.includes('rótulo') || contextLower.includes('rotulo')) {
    targetMode = 'products';
  } else if (contextLower.includes('logo') || contextLower.includes('isotipo') || contextLower.includes('logotipo')) {
    targetMode = 'logos';
  }

  // Comprobar si hay un nombre de marca real y no un placeholder o palabras comunes
  const hasRealBrandName = dna.cleanBrandName && 
                           dna.cleanBrandName !== 'MI NEGOCIO' && 
                           dna.cleanBrandName !== 'MI MARCA PRINCIPAL' &&
                           !/^(mi negocio|mi marca|mi marca principal|nueva marca|sin nombre|brand|starter|proyecto)( \d+)?$/i.test(dna.cleanBrandName) &&
                           !/^(hola|buenas|un|quiero|el|la|los|las|hacer|crear|soy|asistente|enfermera|enfermeria|diseno|diseño)$/i.test(dna.cleanBrandName) &&
                           dna.cleanBrandName.length >= 2;

  const detectedNiche = dna.nicheName;
  const isNicheSpecified = detectedNiche && detectedNiche !== 'COMERCIO & SERVICIOS' && detectedNiche !== 'CORPORATIVO & FINANZAS';

  // ==========================================
  // PASO 1: INDAGACIÓN INICIAL SI FALTA EL NOMBRE O DETALLES
  // ==========================================
  if (!hasRealBrandName) {
    if (isNicheSpecified) {
      return {
        isFullyUnderstood: false,
        clarityScore: 35,
        dna,
        targetMode,
        replyText: `¡Excelente! Para tu línea en **${detectedNiche}**: ¿cómo se llama tu consultorio, clínica o marca para colocarlo en el diseño?`,
        quickReplies: [
          { label: '🔤 Monograma con mis iniciales', text: 'Quiero un monograma moderno con las iniciales de mi nombre profesional.' },
          { label: '💎 Emblema geométrico de lujo', text: 'Prefiero un isotipo geométrico estilizado y de alta gama.' },
          { label: '💙 Azul clínico y blanco pulcro', text: 'Me gustaría una paleta de azul clínico y blanco pulcro.' },
          { label: '✨ Isotipo minimalista', text: 'Quiero un isotipo minimalista representativo de mi especialidad.' }
        ]
      };
    }

    return {
      isFullyUnderstood: false,
      clarityScore: 20,
      dna,
      targetMode,
      replyText: `¡Hola! Cuéntame con total libertad: ¿cómo se llama tu negocio o consultorio y qué te gustaría diseñar hoy?`,
      quickReplies: [
        { label: '🩺 Salud y Medicina', text: 'Mi negocio es del área de salud y bienestar.' },
        { label: '🍽️ Gastronomía y Alimentos', text: 'Mi negocio es gastronómico y de comida.' },
        { label: '🌸 Belleza y Estética', text: 'Mi negocio es de belleza, cosmética o estética.' },
        { label: '💻 Tecnología y Servicios', text: 'Mi negocio es de tecnología y consultoría digital.' }
      ]
    };
  }

  // ==========================================
  // PASO 2: EL NOMBRE YA ESTÁ CLARO, DEFINIR SÍMBOLO E IDENTIDAD
  // ==========================================
  if (targetMode === 'logos') {
    const mentionsSymbolPreference = /(?:monograma|isotipo|emblema|símbolo|simbolo|icono|figura|minimalista|iniciales|estetoscopio|coraz[oó]n|diente|muela|cruz|silueta)/i.test(contextLower);

    if (!mentionsSymbolPreference) {
      const brandSnippet = dna.cleanBrandName ? ` de ${dna.cleanBrandName}` : '';
      let specificReplies = [
        { label: '✨ Símbolo representativo del rubro', text: `Quiero un símbolo icónico que represente mi actividad en ${dna.nicheName}.` },
        { label: '🔤 Monograma con iniciales', text: `Quiero un monograma moderno y minimalista con las iniciales${brandSnippet}.` },
        { label: '💎 Emblema geométrico de lujo', text: 'Prefiero un isotipo geométrico estilizado y de alta gama.' },
        { label: '🌿 Estilo orgánico y limpio', text: 'Me gustaría un diseño orgánico, limpio y moderno.' }
      ];

      let exampleText = 'un símbolo representativo de tu especialidad, un monograma elegante con tus iniciales o un emblema geométrico';

      if (/veterinar|mascota|animal/i.test(contextLower + ' ' + dna.nicheName)) {
        exampleText = 'una cruz médica con mascotas, una huellita con estetoscopio o un monograma con tus iniciales';
        specificReplies = [
          { label: '🐾 Cruz con silueta de perro y gato', text: 'Quiero una cruz médica minimalista integrada con la silueta de un perro y un gato.' },
          { label: '🩺 Huella animal con estetoscopio', text: 'Prefiero una huellita de mascota combinada con un estetoscopio veterinario.' },
          { label: '🔤 Monograma moderno con iniciales', text: `Quiero un monograma moderno con las iniciales${brandSnippet}.` },
          { label: '💙 Azul clínico y verde salud animal', text: 'Me gusta la paleta de azul clínico y verde salud animal.' }
        ];
      } else if (/odont|dental|diente|dentist|enfermer|cl[íi]nic|salud|m[ée]dic/i.test(contextLower + ' ' + dna.nicheName)) {
        exampleText = 'un diente o sonrisa estilizada, un monograma con tus iniciales o una figura médica';
        specificReplies = [
          { label: '🦷 Isotipo dental estilizado de lujo', text: 'Quiero un símbolo dental estilizado y minimalista de alta gama.' },
          { label: '🔤 Monograma profesional elegante', text: `Quiero un monograma tipográfico elegante con las iniciales${brandSnippet}.` },
          { label: '💙 Azul clínico y blanco pulcro', text: 'Prefiero una paleta de azul clínico y blanco pulcro.' },
          { label: '✨ Isotipo geométrico moderno', text: 'Prefiero un emblema geométrico moderno que transmita máxima confianza y precisión.' }
        ];
      } else if (/comida|food|hamburguesa|burger|gastro|restauran|pizza|taco|parrilla|panader|caf/i.test(contextLower + ' ' + dna.nicheName)) {
        exampleText = 'una hamburguesa estilizada con flamas, una corona gourmet o un monograma con iniciales';
        specificReplies = [
          { label: '🍔 Hamburguesa con flamas estilizadas', text: 'Quiero una hamburguesa icónica y apetitosa con flamas dinámicas de parrilla.' },
          { label: '👑 Corona y emblema gourmet', text: 'Prefiero un emblema elegante con una corona y detalles gastronómicos de calidad.' },
          { label: '🔤 Monograma moderno con iniciales', text: `Quiero un monograma tipográfico audaz con las iniciales${brandSnippet}.` },
          { label: '🔥 Rojo fuego y amarillo mostaza', text: 'Me gustaría una paleta de colores cálidos de alto apetito (rojo fuego y amarillo mostaza).' }
        ];
      }

      return {
        isFullyUnderstood: false,
        clarityScore: 70,
        dna,
        targetMode,
        replyText: `¡Registrado **${dna.cleanBrandName}** en **${dna.nicheName}**! ¿Qué tipo de símbolo o figura prefieres? (ej: ${exampleText}).`,
        quickReplies: specificReplies
      };
    }

    // PASO 3: TODO CLARO -> PEDIR AUTORIZACIÓN AL CLIENTE
    return {
      isFullyUnderstood: true,
      clarityScore: 100,
      dna,
      targetMode,
      replyText: `✨ ¡Parámetros listos para **${dna.cleanBrandName}**! Pulsa el botón verde de abajo para generar tus 4 propuestas oficiales de logotipo.`,
      quickReplies: []
    };
  }

  // --- MODO 2: FLYERS & PUBLICIDAD ---
  if (targetMode === 'flyers') {
    const hasFlyerPurpose = /apertura|inaugura|promo|descuento|2x1|oferta|fin\s+de\s+semana|lanzamiento|combo|men[úu]|evento|servicio|black|especial/i.test(contextLower);
    if (!hasFlyerPurpose) {
      return {
        isFullyUnderstood: false,
        clarityScore: 60,
        dna,
        targetMode,
        replyText: `Para el flyer publicitario de **${dna.cleanBrandName}**: ¿cuál es la oferta o motivo de tu anuncio? (ej: descuento, inauguración o servicio clave).`,
        quickReplies: [
          { label: '🎉 Gran Inauguración / Apertura', text: 'Flyer de Gran Inauguración con ofertas de bienvenida.' },
          { label: '🔥 Promoción Especial 2x1', text: 'Flyer publicitario de oferta 2x1 por tiempo limitado.' },
          { label: '⭐ Producto o Servicio Estrella', text: 'Flyer comercial destacando nuestro servicio principal.' },
          { label: '🏷️ Descuento Especial', text: 'Flyer promocional con descuento exclusivo.' }
        ]
      };
    }

    return {
      isFullyUnderstood: true,
      clarityScore: 100,
      dna,
      targetMode,
      replyText: `📢 ¡Campaña lista para **${dna.cleanBrandName}**! Pulsa el botón verde de abajo para iniciar la producción del flyer publicitario.`,
      quickReplies: []
    };
  }

  // --- MODO 3: MOCKUPS 3D & MERCHANDISING ---
  return {
    isFullyUnderstood: true,
    clarityScore: 100,
    dna,
    targetMode,
    replyText: `📦 ¡Mockup listo para **${dna.cleanBrandName}**! Pulsa el botón verde de abajo para renderizar tu diseño en 3D.`,
    quickReplies: []
  };
}

export interface NicheMarketingKit {
  flyerHeadline: string;
  flyerSubtext: string;
  flyerBadge: string;
  flyerCta: string;
  flyerPrompt: string;
  flyerStyleId: string;
  mockupPrompt: string;
  mockupCategory: string;
}

/**
 * Genera el paquete completo de marketing coherente con el nicho y colores de la marca para Flyers y Mockups
 */
export function getNicheMarketingKit(
  brandName: string,
  contextText: string = '',
  colors?: { hex: string; name: string }[]
): NicheMarketingKit {
  const b = brandName || 'MI MARCA';
  const c = contextText.toLowerCase();
  const colorDesc = colors && colors.length > 0
    ? colors.map(x => x.name).join(' y ')
    : 'colores corporativos de la marca';

  // 1. Taller mecánico / Pintura automotriz / Latonería / Detailing
  if (/pintura|taller|mecanic|mecánic|auto|carro|veh[íi]cul|motor|freno|latoner|detailing|tuning/i.test(c)) {
    return {
      flyerHeadline: 'ACABADO & PINTURA AUTOMOTRIZ DE ÉLITE',
      flyerSubtext: `Restauración premium, latonería y pintura al horno con garantía de fábrica · ${b}`,
      flyerBadge: '🔥 OFERTA DE TEMPORADA',
      flyerCta: 'AGENDA TU REVISIÓN HOY',
      flyerPrompt: `Ultra-sleek automotive detailing and paint studio background, glossy dark epoxy floor, modern hexagonal ceiling LED lighting, clean industrial garage atmosphere with warm ambient reflections in ${colorDesc}, high-end commercial layout with generous negative space`,
      flyerStyleId: 'auto_neon_garage',
      mockupPrompt: `Uniforme polo de trabajo de alta gama negro con logo oficial bordado en el pecho de ${b}, lata de spray de pintura automotriz con etiqueta premium de ${b} y vehículo utilitario con rótulo comercial de ${b}`,
      mockupCategory: 'apparel_work'
    };
  }

  // 2. Moda / Boutique / Ropa / Joyería / Calzado / Accesorios
  if (/boutique|ropa|moda|fashion|vestid|prenda|joya|joyer|calzad|zapato|accesorio|bolso|estilo/i.test(c)) {
    return {
      flyerHeadline: 'NUEVA COLECCIÓN EXCLUSIVA 2026',
      flyerSubtext: `Elegancia, tendencia y distinción en cada detalle pensado para ti · ${b}`,
      flyerBadge: '✨ NUEVA TEMPORADA',
      flyerCta: 'DESCUBRE LA COLECCIÓN',
      flyerPrompt: `Luxury fashion boutique showroom advertising background, minimalist floating pedestals, soft warm studio lighting, elegant satin drapes in ${colorDesc}, high-end editorial retail aesthetic with clean space for promotions`,
      flyerStyleId: 'beauty_3d_pearl_glow',
      mockupPrompt: `Bolsa de compras de boutique de lujo con asas de cinta y logo impreso de ${b}, etiqueta colgante de prendas de vestir de cartón rígido mate y caja de empaque para regalos`,
      mockupCategory: 'packaging_luxury'
    };
  }

  // 3. Gastronomía / Restaurante / Cafetería / Comida / Hamburguesas / Sushi / Panadería
  if (/restauran|comida|cafe|café|burger|hamburgue|sushi|pizza|panader|reposter|bar|taco|parrilla|bistro/i.test(c)) {
    return {
      flyerHeadline: 'SABORES ÚNICOS QUE CONQUISTAN',
      flyerSubtext: `Ingredientes seleccionados, recetas maestras y la mejor atención de la ciudad · ${b}`,
      flyerBadge: '🍽️ PROMOCIÓN DEL DÍA',
      flyerCta: 'PIDE A DOMICILIO HOY',
      flyerPrompt: `Cinematic culinary advertising background, warm rustic dark wooden table surface, soft warm bokeh background of a high-end restaurant kitchen, subtle steam wisps, dramatic food photography lighting in ${colorDesc}`,
      flyerStyleId: 'food_rustic_table',
      mockupPrompt: `Vaso de café para llevar con faja térmica y logo impreso de ${b}, bolsa de empaque delivery kraft reciclable y delantal negro de barista con logo bordado de ${b}`,
      mockupCategory: 'food_packaging'
    };
  }

  // 4. Salud / Clínica / Médico / Odontología / Dental / Farmacia
  if (/salud|clinic|clínic|medic|médic|dental|odontolog|diente|farmacia|estetica|estética|terapia/i.test(c)) {
    return {
      flyerHeadline: 'TU BIENESTAR EN MANOS DE EXPERTOS',
      flyerSubtext: `Atención profesional avanzada, tecnología de última generación y calidez · ${b}`,
      flyerBadge: '🩺 EVALUACIÓN ESPECIALIZADA',
      flyerCta: 'AGENDA TU CITA',
      flyerPrompt: `High-end medical clinic advertising background, pristine white Carrara marble counter, soft luminous ambient daylight, sleek modern healthcare facility with soothing clean atmosphere in ${colorDesc} and generous negative space`,
      flyerStyleId: 'health_modern_clinic',
      mockupPrompt: `Uniforme médico scrub azul/negro con logo de ${b} bordado en el pecho, recetario médico corporativo y carnet de identificación profesional en acrílico`,
      mockupCategory: 'stationery_health'
    };
  }

  // 5. Tecnología / Software / Apps / Digital / Agencia
  if (/tech|software|app|digital|sistemas|comput|web|ia\b|cloud|programac|cyber/i.test(c)) {
    return {
      flyerHeadline: 'TECNOLOGÍA QUE IMPULSA TU NEGOCIO',
      flyerSubtext: `Soluciones digitales inteligentes, infraestructura en la nube y soporte continuo · ${b}`,
      flyerBadge: '⚡ 100% EN LA NUBE',
      flyerCta: 'SOLICITA TU ASESORÍA',
      flyerPrompt: `Cutting-edge 3D tech advertising background, floating glowing glass geometric interfaces, cybernetic volumetric light orbs in ${colorDesc}, dark obsidian studio, 8K commercial render`,
      flyerStyleId: '3d_brand_glow',
      mockupPrompt: `MacBook Pro y smartphone en escritorio minimalista de diseño mostrando la identidad de ${b}, libreta corporativa y taza térmica mate con logo`,
      mockupCategory: 'tech_devices'
    };
  }

  // 6. Fitness / Gimnasio / Deporte / Crossfit
  if (/gym|fitness|entrenam|crossfit|gimnasio|deport|nutric|atlet/i.test(c)) {
    return {
      flyerHeadline: 'SUPERA TUS LÍMITES CADA DÍA',
      flyerSubtext: `Planes de entrenamiento personalizado, zona de máquinas y asesoría nutricional · ${b}`,
      flyerBadge: '💪 PLANES EXCLUSIVOS',
      flyerCta: 'INICIA TU CAMBIO HOY',
      flyerPrompt: `High-energy dark athletic gym interior background, rubber sports flooring, dynamic geometric overhead LED laser lighting in ${colorDesc}, intense sports photography atmosphere`,
      flyerStyleId: 'fit_neon_arena',
      mockupPrompt: `Camiseta deportiva técnica transpirable negra con logo oficial de ${b}, botella shaker deportiva y toalla de entrenamiento bordada`,
      mockupCategory: 'apparel_sports'
    };
  }

  // 7. Servicios Generales / Multiservicios / Logística / Corporativo (Default Universal)
  return {
    flyerHeadline: 'SOLUCIONES INTEGRALES & EFICIENCIA TOTAL',
    flyerSubtext: `Calidad garantizada, respuesta rápida y excelencia profesional en cada proyecto · ${b}`,
    flyerBadge: '⭐ SERVICIO CERTIFICADO',
    flyerCta: 'COTIZA AL INSTANTE',
    flyerPrompt: `Modern commercial corporate advertising background, sleek geometric 3D floating podiums, volumetric rim lighting in ${colorDesc}, high-tech corporate office atmosphere with spacious negative space for commercial offers`,
    flyerStyleId: 'general_3d_brand_sphere',
    mockupPrompt: `Carpeta ejecutiva corporativa con membrete oficial de ${b}, tarjeta de presentación de lujo con estampado foil, libreta de notas de cuero y taza térmica corporativa con logo`,
    mockupCategory: 'corporate_stationery'
  };
}
