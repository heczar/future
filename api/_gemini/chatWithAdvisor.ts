/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getAiClient, sanitizeGeminiContents, generateContentWithRetry, getChatWithAdvisorFallback, callMultiProviderLlm } from "./utils.js";
import { buildSkillsInjection } from "./loadOpenDesignSkill.js";
import { transcribeAudioNote, synthesizeFuturaSpeech } from "./voiceEngine.js";
import {
  resolveDesignCommands,
  buildIntelligentDesignerCatalogForAdvisor,
  parseExplicitDesignCommands,
  hasNewFormatOrSeasonCommand
} from "../../src/services/designCommandsEngine.js";

function extractColorsFromPrompt(text: string): { hex: string; name: string }[] {
  if (!text || typeof text !== 'string') return [];
  const lower = text.toLowerCase();
  const found: { hex: string; name: string }[] = [];

  if (lower.includes('naranja') || lower.includes('orange') || lower.includes('mandarina')) {
    found.push({ hex: '#F97316', name: 'Naranja' });
  }
  if (lower.includes('gris plomo') || lower.includes('plomo') || lower.includes('slate') || lower.includes('gris')) {
    found.push({ hex: '#475569', name: 'Gris Plomo' });
  }
  if (lower.includes('amarillo') || lower.includes('yellow') || lower.includes('mostaza') || lower.includes('ambar')) {
    found.push({ hex: '#FACC15', name: 'Amarillo' });
  }
  if (lower.includes('negro') || lower.includes('black') || lower.includes('oscuro')) {
    found.push({ hex: '#0A0A0C', name: 'Negro' });
  }
  if (lower.includes('azul marino') || lower.includes('navy')) {
    found.push({ hex: '#1E3A8A', name: 'Azul Marino' });
  } else if ((lower.includes('azul') || lower.includes('blue')) && !lower.includes('turquesa')) {
    found.push({ hex: '#2563EB', name: 'Azul' });
  }
  if (lower.includes('rojo') || lower.includes('red') || lower.includes('carmesi')) {
    found.push({ hex: '#DC2626', name: 'Rojo' });
  }
  if (lower.includes('verde') || lower.includes('green') || lower.includes('esmeralda')) {
    found.push({ hex: '#10B981', name: 'Verde' });
  }
  if (lower.includes('blanco') || lower.includes('white')) {
    found.push({ hex: '#FFFFFF', name: 'Blanco' });
  }
  if (lower.includes('dorado') || lower.includes('oro') || lower.includes('gold')) {
    found.push({ hex: '#EAB308', name: 'Dorado' });
  }
  if (lower.includes('morado') || lower.includes('purpura') || lower.includes('violeta') || lower.includes('purple')) {
    found.push({ hex: '#8B5CF6', name: 'Púrpura' });
  }
  if (lower.includes('fucsia') || lower.includes('magenta') || lower.includes('rosa')) {
    found.push({ hex: '#EC4899', name: 'Fucsia' });
  }
  if (lower.includes('turquesa') || lower.includes('cyan') || lower.includes('celeste')) {
    found.push({ hex: '#06B6D4', name: 'Turquesa' });
  }
  return found;
}

function isGenericProfessionOrRole(str: string): boolean {
  if (!str || typeof str !== 'string') return false;
  const clean = str.trim().toLowerCase().replace(/^(?:hola|buenas|tengo|soy|somos|un|una|el|la|los|las|de|hello|hi|i\s+am|i'm|we\s+are|we're|a|an|the)\s+/gi, '').trim();
  const professionPattern = /^(abogad[oa]s?|bufete|despacho|firma\s+legal|m[ée]dic[oa]s?|doctor(?:a|es)?|odont[oó]log[oa]s?|dentistas?|psic[oó]log[oa]s?|arquitect[oa]s?|ingenier[oa]s?|contad(?:or|ora|ores)|barber[oa]s?|barberia|barbería|estilistas?|peluquer[oa]s?|peluqueria|peluquería|mec[aá]nic[oa]s?|taller|profes(?:or|ora|ores)?|maestr[oa]s?|entrenad(?:or|ora|ores)|nutricionistas?|fisioterapeutas?|enfermer[oa]s?|veterinari[oa]s?|cerrajer[oa]s?|electricistas?|plomer[oa]s?|carpinter[oa]s?|panader[oa]s?|panaderia|panadería|pasteler[oa]s?|pasteleria|pastelería|reposter[oa]s?|chef(?:s)?|cociner[oa]s?|restaurante|pizzer[íi]a|hamburgueser[íi]a|cafeter[íi]a|fot[oó]graf[oa]s?|diseñad(?:or|ora|ores)|programad(?:or|ora|ores)|desarrollad(?:or|ora|ores)|comerciantes?|tienda|bodega|minimarket|supermercado|vended(?:or|ora|ores)|empresari[oa]s?|emprended(?:or|ora|ores)|consult(?:or|ora|ores)|ases(?:or|ora|ores)|agentes?|artistas?|m[uú]sic[oa]s?|dj|estudiante|cliente|usuario|servicios?|lawyer|attorney|law\s+firm|doctor|physician|dentist|dental|psychologist|architect|engineer|accountant|barber|barbershop|hairdresser|stylist|mechanic|repair\s+shop|teacher|professor|coach|trainer|nutritionist|nurse|veterinarian|vet|locksmith|electrician|plumber|carpenter|baker|bakery|pastry\s+chef|chef|cook|restaurant|pizzeria|burger\s+joint|coffee\s+shop|cafe|photographer|designer|developer|programmer|merchant|store|shop|supermarket|vendor|salesman|entrepreneur|business\s+owner|consultant|advisor|agent|artist|musician|student|client|user|services?)$/i;
  return professionPattern.test(clean) || professionPattern.test(str.trim().toLowerCase());
}

export function isActivityOrProductDescription(str: string): boolean {
  if (!str || typeof str !== 'string') return false;
  const clean = str.trim().toLowerCase();

  // Descartar frases preposicionales o directivas de inicio como nombre de marca (ES / EN)
  if (/^(?:de|desde|from|starting\s+from)\s+/i.test(clean)) return true;
  if (/^(?:desde\s*0|desde\s*cero|una\s+marca\s+desde\s*0|marca\s+desde\s*0|marca\s+desde\s*cero|crear\s+desde\s*0|from\s*scratch|from\s*zero|a\s+brand\s+from\s*scratch|brand\s+from\s*scratch|create\s+from\s*scratch)$/i.test(clean)) return true;
  if (/^(?:quiero\s+montar|voy\s+a\s+montar|montar|abrir|iniciar|i\s+want\s+to\s+start|i\s+want\s+to\s+open|going\s+to\s+start|starting|opening)\s+(?:un\s+|a\s+)?(?:negocio|tienda|local|empresa|business|store|shop|company)/i.test(clean)) return true;

  // 1. Verbos de actividad comercial, venta, estado o acción en primera/tercera persona (ES / EN)
  const activityVerbs = /^(?:estoy|estamos|tengo|tenemos|vendo|vendemos|ofrezco|ofrecemos|hago|hacemos|trabajo|trabajamos|me\s+dedico|nos\s+dedicamos|se\s+trata|es\s+de|es\s+sobre|distribuyo|distribuimos|comercializo|comercializamos|fabricamos|elaboramos|abrí|abrimos|inicié|iniciamos|vendiendo|ofreciendo|haciendo|trabajando|montando|i\s+am|i'm|we\s+are|we're|i\s+have|we\s+have|i\s+sell|we\s+sell|i\s+offer|we\s+offer|i\s+make|we\s+make|i\s+work|we\s+work|it's\s+about|it\s+is\s+about|selling|offering|making|working|running|managing)\b/i;
  if (activityVerbs.test(clean)) return true;

  // 2. Frases tipo "venta de...", "tienda de...", "service for..." (ES / EN)
  if (/^(?:venta|tienda|servicio|servicios|productos?|art[íi]culos?|distribuci[oó]n|comercializaci[oó]n|elaboraci[oó]n|fabricaci[oó]n|negocio|sale|sales|store|shop|service|services|products?|items?|distribution|manufacturing|business)\s+(?:de|para|of|for)\b/i.test(clean)) return true;

  // 3. Sustantivos de producto, nicho o comercio puro (ES / EN):
  const commonNiches = /^(?:flores|florister[íi]a|plantas|rosas|arreglos\s+florales|ropa|calzado|zapatos|comida|comida\s+r[aá]pida|hamburguesas|pizzas|tortas|postres|reposter[íi]a|panader[íi]a|pasteler[íi]a|caf[ée]|cafeter[íi]a|ferreter[íi]a|herramientas|repuestos|autopartes|talleres?|mec[aá]nica|medicina|odontolog[íi]a|dental|psicolog[íi]a|leyes|abogados?|inmobiliaria|bienes\s+ra[íi]ces|seguros|limpieza|seguridad|transporte|belleza|est[ée]tica|cosm[ée]ticos|barber[íi]a|peluquer[íi]a|gimnasio|fitness|joyas|joyer[íi]a|tecnolog[íi]a|computaci[oó]n|celulares|software|marketing|publicidad|eventos|turismo|hoteler[íi]a|batidos|smoothies|jugos|bebidas|chicha|helados|helader[íi]a|flowers|flower\s+shop|plants|roses|clothing|clothes|footwear|shoes|food|fast\s+food|burgers|pizzas|cakes|desserts|bakery|pastry|coffee|coffee\s+shop|cafe|hardware|tools|autoparts|auto\s+parts|mechanic|car\s+repair|medicine|dentistry|dental|dentist|psychology|law|lawyers|attorney|real\s+estate|insurance|cleaning|security|transport|beauty|aesthetics|cosmetics|barbershop|barber|hair\s+salon|gym|fitness|jewelry|jewels|technology|computers|cellphones|phones|marketing|advertising|events|tourism|hospitality|hotel|shakes|smoothies|juices|beverages|drinks|ice\s+cream)$/i;
  if (commonNiches.test(clean)) return true;

  // 4. Frases que contengan "vendiendo flores", "selling flowers", etc. (ES / EN)
  if (/\b(?:vendiendo|ofreciendo|fabricando|selling|offering|making|manufacturing)\s+[a-záéíóúñ]+/i.test(clean)) return true;

  return false;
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

export function isOpinionOrAffirmationPhrase(str: string): boolean {
  if (!str || typeof str !== 'string') return false;
  const clean = str.trim().toLowerCase();

  // Delimitación y feedback conversacional
  if (isConversationalPhraseOrFeedback(clean)) return true;

  // Affirmations & agreement standalone
  if (/^(?:sí|si|dale|adelante|hazlo|hazlos|hazlas|créalos|crealos|créalas|crealas|genera|generar|procede|comenzar|empieza|inicia|vamos|ok|vale|perfecto|de acuerdo|listo|me gusta|me parece bien|me gusta la idea|me encanta|me encanta la idea|buena idea|excelente idea|buena propuesta|está genial|esta genial|está bien|esta bien|está excelente|esta excelente|está perfecto|esta perfecto|genial|brutal|excelente|yes|yeah|yep|yup|sure|go ahead|do it|okay|agreed|done|ready)$/i.test(clean)) {
    return true;
  }

  // Expressions of approval, liking, agreement or praise
  if (/\b(?:me\s+gusta|me\s+gustan|me\s+gustar[íi]a|me\s+parece|me\s+encanta|me\s+encantan|me\s+agrada|me\s+cuadra|me\s+convence|me\s+sirve|me\s+late|me\s+fascina|estoy\s+de\s+acuerdo|buena\s+idea|excelente\s+idea|buena\s+propuesta|excelente\s+propuesta|gran\s+idea|as[íi]\s+est[aá]|as[íi]\s+mismo|as[íi]\s+me\s+gusta|eso\s+es|eso\s+mismo|eso\s+quiero|eso\s+me\s+gusta|est[aá]\s+genial|est[aá]\s+bien|est[aá]\s+excelente|est[aá]\s+perfecto|qued[oó]\s+genial|qued[oó]\s+bien|i\s+like|i\s+love|sounds\s+good|sounds\s+great|looks\s+good|looks\s+great|good\s+idea|great\s+idea|i\s+agree|that\s+works)\b/i.test(clean)) {
    return true;
  }

  // Pure design opinion or feedback words without explicit brand declaration
  if (/\b(?:idea|propuesta|concepto|diseño|diseno|boceto|estilo|opci[oó]n|sugerencia|alternativa|ejemplo|muestra|referencia)\b/i.test(clean)) {
    if (!/(?:se\s+llama|se\s+llame|nombre\s+es|marca\s+es|nombre\s*[:=]|marca\s*[:=]|called|named|name\s+is|brand\s+is)\s+/i.test(clean)) {
      return true;
    }
  }

  return false;
}

export function isDesignFeedbackOrInstruction(str: string): boolean {
  if (!str || typeof str !== 'string') return false;
  const clean = str.trim().toLowerCase();

  // 0. Frases conversacionales de delimitación o feedback
  if (isConversationalPhraseOrFeedback(clean)) return true;

  // 0.1 Opiniones o frases de aprobación/afirmación
  if (isOpinionOrAffirmationPhrase(clean)) return true;

  // 1. Colores y tonalidades (ES / EN)
  const colorKeywords = /\b(rojo|roja|rojos|rojas|azul|azules|verde|verdes|amarillo|amarilla|amarillos|dorado|dorada|dorados|negro|negra|negros|blanco|blanca|blancos|morado|morada|purpura|púrpura|fucsia|magenta|rosa|rosado|rosada|turquesa|cyan|cian|naranja|marron|marrón|cafe|café|gris|plomo|plateado|plateada|oro|carmesi|carmesí|vino|vinotinto|celeste|lila|beige|pastel|pasteles|neon|neón|oscuro|claro|vibrante|mate|brillante|satinado|cálido|calido|frio|frío|red|blue|green|yellow|gold|golden|black|white|purple|violet|pink|fuchsia|turquoise|cyan|orange|brown|gray|grey|silver|dark|light|warm|cold|cool|navy)\b/i;
  if (colorKeywords.test(clean)) {
    if (/\b(en|de|con|color|colores|tono|tonos|paleta|fondo|letras|trazos|acabado|iluminacion|iluminación|luz|sombra|estilo|logo|diseño|in|of|with|colours?|palette|background|letters|finish|style|design)\b/i.test(clean)) {
      return true;
    }
    if (/^(?:puede\s+ser\s+|podria\s+ser\s+|hazlo\s+|ponlo\s+|lo\s+quiero\s+|en\s+|de\s+|con\s+|color\s+|make\s+it\s+|can\s+it\s+be\s+|in\s+|with\s+)?(rojo|roja|azul|verde|amarillo|dorado|negro|blanco|morado|fucsia|turquesa|naranja|gris|rosa|rosado|red|blue|green|yellow|gold|black|white|purple|pink|orange|gray)(?:\s+(?:por\s+favor|gracias|plis|please|thanks))?$/i.test(clean)) {
      return true;
    }
  }

  // 2. Verbos modales y directivas de diseño / modificación (ES / EN)
  const directiveKeywords = /\b(puede\s+ser|podria\s+ser|podr[íi]a\s+ser|quisiera|me\s+gustar[íi]a|quiero\s+que|hazlo|hazla|ponle|pon|agrega|agr[ée]gale|cambia|c[aá]mbiale|modifica|quita|qu[íi]tale|elimina|deja|d[ée]jalo|diseña|diseñame|crea|haz|hazme|mete|metele|ajusta|ajústale|can\s+it\s+be|could\s+it\s+be|i\s+would\s+like|i\s+want|make\s+it|put|add|change|modify|remove|delete|eliminate|leave|keep|design|design\s+me|create|create\s+me|make|make\s+me|adjust|tweak)\b/i;
  if (directiveKeywords.test(clean)) {
    return true;
  }

  // 3. Estilos visuales, composiciones y atributos de diseño (ES / EN)
  const styleKeywords = /\b(que\s+sea|que\s+tenga|con\s+un|con\s+una|sin\s+fondo|con\s+fondo|fondo\s+blanco|fondo\s+negro|en\s+3d|en\s+2d|vectorial|minimalista|elegante|moderno|retro|vintage|futurista|lujoso|de\s+lujo|corporativo|geom[ée]trico|artesanal|infantil|serio|formal|informal|divertido|amigable|letras|tipograf[íi]a|fuente|icono|s[íi]mbolo|isotipo|imagotipo|logotipo|logo|emblema|monograma|escudo|marca\s+de\s+agua|m[aá]s\s+(?:grande|pequeño|chico|elegante|oscuro|claro|llamativo|sutil|moderno|simple|complejo|grueso|fino|bold|cursiva|recto|redondo|redonda)|en\s+el\s+centro|al\s+centro|centrado|arriba|abajo|a\s+la\s+derecha|a\s+la\s+izquierda|c[aá]lido|festiv[oa]|alegre|sobri[oa]|navideñ[oa]|veranieg[oa]|otoñal|primaveral|nocturn[oa]|diurn[oa]|urban[oa]|comercial|promocional|evento|reinauguraci[oó]n|inauguraci[oó]n|apertura|aniversario|without\s+background|with\s+background|white\s+background|black\s+background|vector|minimalist|elegant|modern|retro|vintage|futuristic|luxury|corporate|geometric|letters|typography|font|icon|symbol|logo|logotype|emblem|monogram|centered|top|bottom|right|left|warm|festive|joyful|sober|commercial|promotional|event|opening|anniversary)\b/i;
  if (styleKeywords.test(clean)) {
    return true;
  }

  // 4. Frases conversacionales cortas (ES / EN)
  const chatKeywords = /^(hola|buenas|buenos dias|buenas tardes|buenas noches|ok|vale|si|sí|no|gracias|muchas gracias|ayuda|precio|cuanto|cuota|comenzar|empezar|adelante|dale|listo|perfecto|nueva marca|mi marca|sin nombre|probar|prueba|como estas|por favor|de acuerdo|avanza|genera|hello|hi|good morning|good afternoon|good evening|yes|yeah|yep|sure|thanks|thank you|help|price|start|begin|go ahead|ready|perfect|new brand|my brand|no name|test|please|agreed|proceed)$/i;
  if (chatKeywords.test(clean)) {
    return true;
  }

  // 5. Frases que empiezan por palabras de requerimiento vago o descriptivo (ES / EN)
  if (/^(?:algo|alg[uú]n|alguna|algunos|algunas|otro|otra|otros|otras|m[aá]s|menos|tipo|estilo|tono|vibra|something|any|some|other|another|more|less|kind\s+of|type\s+of|style|tone|vibe)\b/i.test(clean)) {
    return true;
  }

  return false;
}

export function isConversationalOrInformativeQuery(text: string): boolean {
  if (!text || typeof text !== 'string') return false;
  const clean = text.trim().toLowerCase();

  // 1. Preguntas sobre Futura o la IA y sus creadores
  if (/\b(?:cu[eé]ntame\s+de\s+ti|qui[eé]n\s+eres|qu[eé]\s+eres|c[oó]mo\s+funcionas|c[oó]mo\s+trabajas|de\s+qu[eé]\s+trata|qu[eé]\s+es\s+futura|qu[eé]\s+haces|qu[eé]\s+hacen|qu[eé]\s+puedes\s+hacer|qu[eé]\s+me\s+ofreces|qu[eé]\s+servicios|expl[ií]came|dime\s+algo\s+de\s+ti|pres[eé]ntate|hola\s+futura|h[aá]blame\s+de\s+ti|cu[eé]ntame\s+un\s+poco|qui[eé]nes?\s+(?:son\s+)?(?:los\s+)?creador(?:es)?|qui[eé]n\s+(?:te\s+)?cre[oó]|qui[eé]n\s+(?:te\s+)?hizo|qui[eé]n\s+est[aá]\s+detr[aá]s|de\s+qui[eé]n\s+eres|qui[eé]n\s+es\s+tu\s+dueño|fundador(?:es)?|qui[eé]n\s+es\s+heczar(?:producer)?|heczarproducer|qu[eé]\s+es\s+future\s+marketing|qui[eé]n\s+es\s+h[eé]ctor\s+salazar|tell\s+me\s+about\s+yourself|who\s+are\s+you|what\s+do\s+you\s+do|how\s+do\s+you\s+work|what\s+is\s+futura|who\s+created\s+you|who\s+made\s+you|creator)\b/i.test(clean)) {
    return true;
  }

  // 2. Saludos o aperturas de charla
  if (/^(?:hola|buenas|buenos\s+d[ií]as|buenas\s+tardes|buenas\s+noches|qu[eé]\s+tal|c[oó]mo\s+est[aá]s|saludos|hey|hello|hi|what's\s+up|good\s+morning)[!?.,\s]*$/i.test(clean)) {
    return true;
  }

  // 3. Consultas informativas, estratégicas, de asesoría, política, ideas o negocio
  if (/\b(?:estrategia|marketing\s+pol[ií]tico|asesor[ií]a|consultor[ií]a|apuntes|plan\s+de\s+marketing|an[aá]lisis|qu[eé]\s+hacer|c[oó]mo\s+empezar|tengo\s+una\s+duda|tengo\s+preguntas|quiero\s+saber|necesito\s+informaci[oó]n|dame\s+un\s+consejo|qu[eé]\s+opinas|qu[eé]\s+me\s+recomiendas|c[oó]mo\s+lo\s+ves|qu[eé]\s+sugieres|hablemos\s+de|te\s+cuento|mis\s+clientes|mi\s+experiencia|en\s+mi\s+ciudad|la\s+gente|el\s+mercado|la\s+econom[ií]a|filosof[ií]a|sociedad|por\s+qu[eé]|para\s+qu[eé]|cu[aá]nto\s+cuesta|cu[aá]l\s+es\s+el\s+precio|qu[eé]\s+planes\s+tienen)\b/i.test(clean)) {
    return true;
  }

  // 4. Frases que inician con verbos conversacionales de interacción o petición de asesoría
  if (/^(?:necesito\s+(?:crear\s+)?(?:una\s+)?estrategia|necesito\s+asesor[ií]a|necesito\s+consejo|necesito\s+ayuda|cu[eé]ntame|dime|expl[ií]came|h[aá]blame|ay[uú]dame|acons[eé]jame|ases[oó]rame|plat[ií]came|mira|oye|sabes|conoces)\b/i.test(clean)) {
    return true;
  }

  return false;
}

export function isPlaceholderBrand(name?: string | null): boolean {
  if (!name || typeof name !== 'string' || name.trim().length < 2) return true;
  if (parseExplicitDesignCommands(name).explicitCommands.length > 0 || name.trim().startsWith('/')) return true;
  const n = name.trim().toLowerCase();
  
  // 1. Placeholder names, system names, and relative references
  if (/^(?:mi\s+negocio|mi\s+marca|mi\s+marca\s+principal|nueva\s+marca|tu\s+marca|tu\s+negocio|nuestra\s+marca|nuestro\s+negocio|su\s+marca|su\s+negocio|sin\s+nombre|brand|starter|proyecto|project|my\s+brand|my\s+business|new\s+brand|se\s+llama|se\s+llame|se\s+llamar[aá]|el\s+nombre|un\s+nombre|mi\s+nombre|mismo\s+nombre|el\s+mismo\s+nombre|nombre\s+de\s+marca|nombre\s+comercial|marca\s+comercial|nombre\s+oficial|mi\s+empresa|nuestra\s+empresa|mi\s+negocio\s+o\s+marca\s+se\s+llama|mi\s+marca\s+o\s+negocio\s+se\s+llama|se\s+d[eé]|da\s+la\s+idea|la\s+idea|un\s+logo|el\s+logo|un\s+flyer|el\s+flyer|un\s+mockup|el\s+mockup|un\s+copy|el\s+copy|propuesta|diseño|diseno|nombre|marca|empresa|negocio|local|tienda|supermercado|minimarket)(?:\s+\d+)?$/i.test(n)) {
    return true;
  }

  // 2. Relative phrases indicating lack of explicit name or keeping an unmentioned name
  if (/\b(?:mismo\s+nombre|el\s+mismo\s+nombre|sin\s+nombre|no\s+tiene\s+nombre|a[uú]n\s+no\s+tiene\s+nombre|todav[ií]a\s+no\s+tiene|por\s+definir|a\s+definir|manteniendo\s+el\s+mismo\s+nombre|mantener\s+el\s+mismo\s+nombre)\b/i.test(n)) {
    return true;
  }

  if (isGenericProfessionOrRole(n)) return true;
  if (isConversationalOrInformativeQuery(n)) return true;
  if (isDesignFeedbackOrInstruction(n)) return true;
  if (isActivityOrProductDescription(n)) return true;
  return false;
}

export function extractExplicitRename(text: string): string {
  if (!text) return '';
  if (isConversationalOrInformativeQuery(text)) return '';
  const m = text.match(/(?:cambia(?:r)?\s+(?:el\s+)?nombre\s+(?:a|por)|la\s+marca\s+ahora\s+se\s+llama|renombra(?:r)?\s+(?:la\s+marca\s+)?a|el\s+nuevo\s+nombre\s+es|nombre\s+nuevo\s+es|el\s+nombre\s+se\s+llama|mi\s+marca\s+se\s+llama|mi\s+negocio\s+se\s+llama|change\s+(?:the\s+)?name\s+to|rename\s+(?:the\s+brand\s+)?to|(?:the\s+)?new\s+name\s+is|my\s+brand\s+is|my\s+business\s+is)\s+[:"']?([^,\.\n]+)/i);
  if (m && m[1]) {
    let clean = m[1].trim();
    clean = clean.replace(/^(?:que\s+)?(?:se\s+llama|se\s+llame|se\s+llamar[aá]|el\s+nombre\s+(?:es|sea)?|mi\s+nombre\s+es|de\s+nombre\s+es|es|ser[aá]|llamado|llamada)\s+/i, '').trim();
    if (
      clean.length >= 2 && 
      !isPlaceholderBrand(clean) &&
      !/^(?:de|desde|from)\s+/i.test(clean) && 
      !isDesignFeedbackOrInstruction(clean) && 
      !isGenericProfessionOrRole(clean) && 
      !isActivityOrProductDescription(clean) && 
      !isConversationalOrInformativeQuery(clean)
    ) {
      return clean.toUpperCase();
    }
  }
  return '';
}

function extractBrandNameFromMessage(text: string): string {
  if (!text || typeof text !== 'string') return '';
  const raw = text.trim();

  // 0. Si es consulta conversacional o informativa, NUNCA extraer como marca
  if (isConversationalOrInformativeQuery(raw) || isPlaceholderBrand(raw)) {
    return '';
  }

  // Reconocimiento explícito de FUTURA si el cliente dice que ese es el nombre de su negocio
  if (/\b(?:mi\s+marca\s+es|se\s+llama|nombre\s+es|empresa\s+es|my\s+brand\s+is|called)\s+futura\b/i.test(raw)) {
    return 'FUTURA';
  }

  // Si el mensaje es instrucción de diseño, color, feedback, profesión o descripción de actividad comercial: NUNCA extraer como marca
  if (isDesignFeedbackOrInstruction(raw) || isGenericProfessionOrRole(raw) || isActivityOrProductDescription(raw) || /^(?:hola|buenas|buenos dias|hello|hi)\s+(?:soy|i\s+am|i'm)\s+[a-záéíóúñ\s]+$/i.test(raw)) {
    return '';
  }

  // 1. Detección directa por verbos y frases de denominación prioritarias (ES / EN)
  const declPatterns = [
    // Español:
    /(?:(?:quiero\s+que\s+|y\s+que\s+|que\s+)?(?:se\s+llame|se\s+llama|se\s+llamar[aá]|le\s+pondr[eé]|llamado|llamada|ponle(?:\s+de\s+nombre)?))\s+[:"']?([^,\.\n]+)/i,
    // Inglés:
    /(?:(?:i\s+want\s+it\s+to\s+be\s+called|call\s+it|named|called|it's\s+called|it\s+is\s+called|will\s+be\s+called))\s+[:"']?([^,\.\n]+)/i,
    /(?:(?:ok\s+|bueno\s+|listo\s+)?(?:de\s+nombre\s+(?:va\s+a\s+(?:llevar|ser|tener)|es|ser[aá]|le\s+pondr[eé]|se\s+llama)|va\s+a\s+llevar\s+(?:de\s+nombre|por\s+nombre)?))\s+[:"']?([^,\.\n]+)/i,
    /(?:el\s+nombre\s+(?:de\s+(?:mi\s+|la\s+)?(?:marca|negocio|empresa|proyecto|tienda|local|emprendimiento|producto)\s+)?(?:se\s+llama|es|ser[aá]|va\s+a\s+ser))\s+[:"']?([^,\.\n]+)/i,
    /(?:the\s+name\s+(?:of\s+(?:my\s+|the\s+)?(?:brand|business|company|project|store|shop|startup|product)\s+)?(?:is|will\s+be))\s+[:"']?([^,\.\n]+)/i,
    /(?:(?:mi|nuestra)\s+(?:marca|negocio|empresa|proyecto|tienda|local|cl[íi]nica|firma|bufete|despacho|agencia|emprendimiento|producto)\s+(?:se\s+llama|es|ser[aá]))\s+[:"']?([^,\.\n]+)/i,
    /(?:(?:my|our)\s+(?:brand|business|company|project|store|shop|clinic|firm|agency|startup|product)\s+(?:is\s+called|is|will\s+be))\s+[:"']?([^,\.\n]+)/i,
    /(?:nombre\s*[:=]|marca\s*[:=]|negocio\s*[:=]|empresa\s*[:=]|brand\s*[:=]|name\s*[:=]|business\s*[:=]|company\s*[:=])\s*["']?([^,\.\n]+)/i,
    /(?:quiero\s+(?:trabajar\s+con|crear|diseñar)\s+(?:la\s+marca|el\s+logo\s+de|para\s+la\s+marca)?|i\s+want\s+to\s+(?:create|design)\s+(?:the\s+brand|the\s+logo\s+for|for\s+the\s+brand)?)\s+[:"']?([^,\.\n]+)/i
  ];

  for (const pat of declPatterns) {
    const pm = raw.match(pat);
    if (pm && pm[1]) {
      let candidate = pm[1].trim();
      candidate = candidate.replace(/^(?:que\s+)?(?:se\s+llama|se\s+llame|se\s+llamar[aá]|el\s+nombre\s+(?:es|sea)?|mi\s+nombre\s+es|de\s+nombre\s+es|es|ser[aá]|llamado|llamada)\s+/i, '').trim();
      const stopWords = /\s+(?:y\s+quiero|quiero|y\s+prefiero|prefiero|y\s+que|que\s+tenga|algo\s+m[aá]s|es\s+de|y\s+es|que\s+es|dedicad[ao]|y\s+tiene|y\s+se\s+dedica|y\s+ofrece|y\s+hago|y\s+vendo|con\s+colores|y\s+colores|en\s+colores|de\s+color|colores|para\s+el|para\s+ella|para\s+mi|y\s+necesito|necesito|and\s+i\s+want|i\s+want|and\s+i\s+prefer|i\s+prefer|and\s+with|with\s+colors|in\s+colors|for\s+the|for\s+my|and\s+i\s+need|i\s+need)\b.*/i;
      candidate = candidate.replace(stopWords, '').replace(/["'»«]/g, '').trim();
      candidate = candidate.replace(/^(a|an|the|of|for|in|on|by|de|en|por)\s+/i, '').trim();
      if (
        candidate.length >= 2 && 
        !/^(un|una|el|la|los|las|de|mi|a|an|the|my|our)$/i.test(candidate) && 
        !isPlaceholderBrand(candidate) &&
        !/^(?:de|desde|from)\s+/i.test(candidate) && 
        !isGenericProfessionOrRole(candidate) && 
        !isDesignFeedbackOrInstruction(candidate) && 
        !isActivityOrProductDescription(candidate) &&
        !isConversationalOrInformativeQuery(candidate)
      ) {
        return candidate.toUpperCase();
      }
    }
  }

  // 2. Detección de títulos profesionales o artísticos con nombre propio (ej: DJ Cesar Gutierrez, Odontólogo Miguel Belisario, Dr Jose Gutierrez)
  const profMatch = raw.match(/(?:dj\b|mc\b|dr\b|dr\.|dra\b|dra\.|doctor\b|doctora\b|m[ée]dic[oa]\b|odont[oó]log[oa]\b|lic\b|lic\.|licenciad[oa]\b|psic[oó]log[oa]\b|abogad[oa]\b|arquitect[oa]\b|ing\b|ing\.|ingenier[oa]\b|chef\b|coach\b|barber\b)\s+([A-Za-zÁÉÍÓÚáéíóúñÑüÜ\s]{2,40}?)(?:\s+(?:prefiero|quiero|y\s+quiero|de|en|con|para|algo)|[\.,\n]|$)/i);
  if (profMatch && profMatch[0]) {
    const cleanProf = profMatch[0].trim().replace(/\s+(?:prefiero|quiero|y\s+quiero|de|en|con|para|algo)$/i, '').trim();
    if (cleanProf.length >= 4 && cleanProf.split(/\s+/).length >= 2 && !isDesignFeedbackOrInstruction(cleanProf) && !isActivityOrProductDescription(cleanProf) && !isConversationalOrInformativeQuery(cleanProf)) {
      return cleanProf.toUpperCase();
    }
  }

  // 3. Patrones con prefijo "mi negocio/marca [Nombre]" o "my brand [Name]"
  const m2 = raw.match(/(?:(?:mi|un|el|my|the)\s+(?:negocio|marca|empresa|proyecto|servicio|tienda|cl[íi]nica|consultorio|local|brand|business|company|store|shop))\s+([A-Za-z0-9ÁÉÍÓÚáéíóúñÑüÜ&+\.\-\s]{2,25})\b/i);
  if (m2 && m2[1]) {
    let candidate = m2[1].trim();
    const stopWords = /\s+(?:prefiero|quiero|es|se|de|que|para|tiene|hace|vende|ofrece|llamado|llamada|called|named|is|has|sells|offers)\b.*/i;
    candidate = candidate.replace(stopWords, '').trim();
    if (
      candidate.length >= 2 && 
      !/^(es|se|de|que|para|tiene|hace|vende|ofrece|llamado|llamada|is|it|that|for|sells)$/i.test(candidate) && 
      !/^(?:de|desde|from)\s+/i.test(candidate) && 
      !isGenericProfessionOrRole(candidate) && 
      !isDesignFeedbackOrInstruction(candidate) && 
      !isActivityOrProductDescription(candidate) &&
      !isConversationalOrInformativeQuery(candidate)
    ) {
      return candidate.toUpperCase();
    }
  }

  // 4. Entrada directa de nombre propio (ej: "Lewis Barber", "Burger Queen", "TechMax")
  const words = raw.split(/\s+/);
  if (words.length >= 1 && words.length <= 4 && raw.length >= 3 && raw.length <= 35) {
    if (!isDesignFeedbackOrInstruction(raw) && !isGenericProfessionOrRole(raw) && !isActivityOrProductDescription(raw) && !isOpinionOrAffirmationPhrase(raw) && !isConversationalOrInformativeQuery(raw)) {
      const isSentenceOrVerb = /^(?:estoy|estamos|tengo|tenemos|vendo|vendemos|hago|hacemos|ofrezco|ofrecemos|en|de|con|por|para|a|al|del|el|la|los|las|un|una|unos|unas|es|son|ser|fue|era|hay|hubo|puede|podria|quiero|mi|mis|me|nos|te|le|les|se|yo|tu|tú|él|ella|ellos|ellas|nosotros|algo|alg[uú]n|alguna|algunos|algunas|otro|otra|otros|otras|m[aá]s|menos|tipo|estilo|tono|vibra|cu[eé]ntame|dime|expl[ií]came|h[aá]blame|ay[uú]dame|create|design|make|generate|see|show|write|give|want|tell|i\s+am|i'm|we\s+are|we're|i\s+have|we\s+have|i\s+sell|we\s+sell|i\s+offer|we\s+offer|in|of|with|by|for|to|at|the|a|an|some|is|are|was|were|can|could|my|our|from|something|more|less|kind|style)\b/i.test(raw);
      if (!isSentenceOrVerb && !/\b(?:que|donde|cuando|como|porque|para|con|sobre|flyer|flyers|logo|logos|mockup|mockups|copy|copys|that|where|when|how|because|about|poster|posters|caption|captions|idea|propuesta|concepto|boceto|diseño|diseno|estilo|opcion|opción|sugerencia|ti|usted|vosotros|nosotros|ustedes|conmigo|contigo)\b/i.test(raw)) {
        return raw.toUpperCase();
      }
    }
  }

  return '';
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-gemini-api-key, X-Gemini-Api-Key, x-nvidia-api-key, X-Nvidia-Api-Key');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const customKey = req.headers['x-gemini-api-key'] || "";

  // Sub-acción integrada de Voz (permite funcionar tanto en Vercel api/index.ts como en server.ts local)
  if (req.body?.voiceAction === 'tts') {
    try {
      const { text, voiceName, style } = req.body || {};
      const ttsRes = await synthesizeFuturaSpeech({ text, voiceName, style, customKey });
      return res.status(200).json(ttsRes);
    } catch (ttsErr: any) {
      return res.status(200).json({ ok: false, fallback: 'browser_tts', spokenText: '', error: ttsErr?.message });
    }
  }
  if (req.body?.voiceAction === 'transcribe') {
    try {
      const { audioData, mimeType } = req.body || {};
      const sttRes = await transcribeAudioNote({ audioData, mimeType, customKey });
      return res.status(sttRes.ok ? 200 : 422).json(sttRes);
    } catch (sttErr: any) {
      return res.status(500).json({ ok: false, transcript: '', error: sttErr?.message });
    }
  }

  const nvidiaKey = req.headers['x-nvidia-api-key'] || process.env.NVIDIA_API_KEY || "";
  const { 
    message, 
    history, 
    brandContext, 
    mode = 'advisor', 
    generationType = 'logos', 
    currentBrandName = '', 
    referenceImage,
    userCredits,
    isMaster: isMasterProp,
    planName = 'Pilot',
    // Cuota de consultas — enviados por el frontend desde Firestore
    dailyConsultsUsed = 0,
    monthlyConsultsUsed = 0,
    activePlan = 'free',
    isGuest = false,
    hasFreeTrial = false
  } = req.body || {};

  const isMasterUser = Boolean(isMasterProp);
  const currentCredits = typeof userCredits === 'number' ? userCredits : (isMasterUser ? 999999 : null);

  console.log(`[FUTURA SERVER] chatWithAdvisor invocado en modo "${mode}". Marca: "${currentBrandName}". Créditos: ${currentCredits}. Master: ${isMasterUser}. Consultas hoy: ${dailyConsultsUsed}. Plan: ${activePlan}`);

  // ═══ CALENDARIO DE LANZAMIENTO Y LÍMITES MODERADOS DE RESPETO (FAIR USE) ═══
  // 1. Hasta el Domingo 5 de Octubre 23:59:59: Acceso total ilimitado en todas las cuentas.
  // 2. A partir del Lunes 6 de Octubre: Las asesorías siguen siendo gratuitas para todos,
  //    con un límite moderado de respeto diario/mensual para evitar abusos y proteger los servidores.
  //    Lo único facturable y monetizado son los Renders Gráficos en Alta Definición.
  const INAUGURATION_DATE_ADV = new Date('2026-10-05T23:59:59-04:00');
  const isPreLaunch = new Date() <= INAUGURATION_DATE_ADV;

  if (!isMasterUser && !isPreLaunch) {
    const PLAN_LIMITS: Record<string, { daily: number; monthly: number }> = {
      free:   { daily: 15,  monthly: 60  },
      pilot:  { daily: 50,  monthly: 250  },
      pro:    { daily: 150, monthly: 800 },
      agency: { daily: 400, monthly: 2500 }
    };
    const effectivePlan = (activePlan || 'free').toLowerCase();
    const limits = PLAN_LIMITS[effectivePlan] || PLAN_LIMITS.free;
    const dailyUsed   = typeof dailyConsultsUsed   === 'number' ? dailyConsultsUsed   : 0;
    const monthlyUsed = typeof monthlyConsultsUsed  === 'number' ? monthlyConsultsUsed : 0;

    if (dailyUsed >= limits.daily) {
      return res.status(429).json({
        error: 'QUOTA_EXHAUSTED',
        quotaType: 'daily',
        message: `ℹ️ Has completado tu cuota de cortesía diaria de asesoría (${limits.daily} consultas). Se renovará automáticamente mañana. Puedes seguir generando o descargando tus renders de diseño cuando gustes.`,
        planName,
        dailyLimit: limits.daily,
        monthlyLimit: limits.monthly
      });
    }

    if (monthlyUsed >= limits.monthly) {
      return res.status(429).json({
        error: 'QUOTA_EXHAUSTED',
        quotaType: 'monthly',
        message: `ℹ️ Has alcanzado tu cuota de cortesía mensual de asesoría (${limits.monthly} consultas). Se renovará el 1° del próximo mes. Recuerda que tus créditos de render adquiridos siguen activos.`,
        planName,
        dailyLimit: limits.daily,
        monthlyLimit: limits.monthly
      });
    }
  }
  // ══════════════════════════════════════════════════════════════════════════




  // Multimodal Vision Inspection of Attached Reference Image (if provided by client)
  let referenceImageAnalysis = "";
  if (referenceImage && typeof referenceImage === 'string' && referenceImage.startsWith('data:image')) {
    try {
      const ai = getAiClient(customKey);
      const match = referenceImage.match(/^data:(image\/[a-zA-Z+.-]+);base64,(.+)$/);
      if (match && ai) {
        const mimeType = match[1];
        const base64Data = match[2];
        const brandTargetForVision = currentBrandName || "la marca del cliente";
        for (const vModel of ["gemini-4-hydrogen", "gemini-3.8-flash", "gemini-2.5-flash"]) {
          try {
            const visionResp = await ai.models.generateContent({
              model: vModel,
              contents: [
                { inlineData: { data: base64Data, mimeType } },
                `Eres la Directora Creativa de FUTURA. Analiza este archivo o foto enviado por el cliente:
                1. Si contiene un logotipo, isotipo o marca gráfica, realiza OCR exhaustivo: extrae el TEXTO EXACTO ESCRITO (nombre de marca exacto, ej: "Arishop Importaciones", "ARISHOP IMPORTACIONES", eslogan o subtítulo), el símbolo visual gráfico, los colores corporativos y el nicho de negocio.
                2. Si es una foto de producto para flyer o mockup, describe el producto, colores, iluminación y composición.
                3. Si es un boceto o referencia estilística, describe su estructura.
                Responde de forma concisa, profesional y estructurada en español destacando claramente el nombre comercial exacto detectado si lo hay.`
              ]
            });
            if (visionResp?.text) {
              referenceImageAnalysis = visionResp.text;
              break;
            }
          } catch (vErr) {
            console.warn(`[FUTURA SERVER] Vision ${vModel} falló:`, vErr);
          }
        }
        console.log(`[FUTURA SERVER] 📷 Análisis visual de Gemini Vision completado:`, referenceImageAnalysis.slice(0, 100));
      }
    } catch (visionErr) {
      console.warn("[FUTURA SERVER] Warning: No se pudo analizar imagen con Gemini Vision:", visionErr);
    }
  }

  // =========================================================================
  // MODO HUB CONCIERGE: RESPUESTAS DE ALTA PRECISIÓN PARA EL HUB DE ATENCIÓN
  // =========================================================================
  if (mode === 'hub_concierge') {
    const sanitizeConciergeText = (raw: string): string => {
      return String(raw || '')
        .replace(/<!--\s*FUTURA_DNA[\s\S]*?(?:-->|→|$)/gi, '')
        .replace(/<!--[\s\S]*?(?:-->|→|$)/g, '')
        .replace(/```[\s\S]*?```/g, '')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/^#{1,6}\s*/gm, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    };

    const getHubConciergeFallback = (q: string): string => {
      const lower = (q || '').toLowerCase();
      if (lower.includes('14') || lower.includes('implement') || lower.includes('dia') || lower.includes('día')) {
        return (
          'Implementación en 14 días de FUTURA (Future Marketing Consult F.P.):\n' +
          '• Días 1-4 (Auditoría y Arquitectura): levantamiento operativo, inventario documental y definición de flujos en servidor o nube.\n' +
          '• Días 5-7 (Integración del Núcleo): despliegue de Hub SPE 5 Fases, DOCUSCAN o AssetGuard™ SHA según el alcance acordado.\n' +
          '• Días 8-10 (Calibración en Sandbox): pruebas guiadas con casos reales de su equipo y validación criptográfica.\n' +
          '• Días 11-14 (Puesta en Producción): activación operativa, capacitación ejecutiva y entrega documental.\n\n' +
          'Puedes probar el simulador en "Entorno de Pruebas" o descargar la Enciclopedia de Implementación en 14 Días en "Biblioteca PDF".'
        );
      }
      if (lower.includes('docuscan') || lower.includes('centinela') || lower.includes('4') || lower.includes('factura') || lower.includes('pago')) {
        return (
          'DOCUSCAN obtuvo el 4.° Lugar Nacional en la categoría Centinela Documental (Hackathon Venezuela Innova 2026).\n' +
          '• Función clave: audita facturas, comprobantes de Pago Móvil y recaudos combinando PyMuPDF, OCR y OpenCV.\n' +
          '• Privacidad: anonimiza datos sensibles ([DATO_PROTEGIDO]) antes de cualquier inferencia IA y valida consistencia documental.\n\n' +
          'Ejecuta un caso de prueba ahora mismo en la pestaña "Entorno de Pruebas" o descarga su ficha técnica en "Biblioteca PDF".'
        );
      }
      if (lower.includes('hackathon') || lower.includes('11') || lower.includes('vigia') || lower.includes('vigía') || lower.includes('cenit') || lower.includes('desarrollo ia')) {
        return (
          'Resultados oficiales en Hackathon Venezuela Innova 2026:\n' +
          '• 4.° Lugar Nacional — Centinela Documental: DOCUSCAN (auditoría automatizada y anonimización documental).\n' +
          '• 11.° Lugar Nacional — Desarrollo IA: ecosistema de visión computacional e ingeniería IA (VIGÍA VIAL IA y CENIT 2.0).\n\n' +
          'Todo el detalle técnico y los casos interactivos están en "SPE · Hackathon · AssetGuard" y en el Compendio Logros 2026 de la "Biblioteca PDF".'
        );
      }
      if (lower.includes('assetguard') || lower.includes('sha') || lower.includes('ram') || lower.includes('industrial') || lower.includes('covenin')) {
        return (
          'FUTURA AssetGuard™ SHA es el módulo de integridad operativa e inspecciones industriales.\n' +
          '• Captura en campo: voz, fotografía o QR con clasificación automática de riesgo bajo matriz RAM (COVENIN / OSHA).\n' +
          '• Trazabilidad criptográfica: cada inspección o documento genera huella SHA verificable para auditoría y custodia.\n\n' +
          'Descarga la Guía AssetGuard™ SHA en "Biblioteca PDF" o simula una inspección en "Entorno de Pruebas".'
        );
      }
      if (lower.includes('servidor') || lower.includes('fisico') || lower.includes('físico') || lower.includes('on-prem') || lower.includes('nube') || lower.includes('cloud')) {
        return (
          'Modalidades de despliegue FUTURA (en 14 días):\n' +
          '• Servidor físico local (On-Premise): ideal para empresas u organismos con soberanía de datos en red interna; integra AssetGuard™ SHA y DOCUSCAN con cero fuga de documentos.\n' +
          '• Nube o esquema híbrido: servidor privado gestionado con acceso PWA multi-dispositivo.\n\n' +
          '¿Deseas que evaluemos la topología para tu infraestructura actual por WhatsApp (+58 422-0596313)?'
        );
      }
      if (lower.includes('spe') || lower.includes('fase')) {
        return (
          'El Sistema Pentagonal de Ejecución (SPE), creado por Héctor Salazar (@heczarproducer), estructura el crecimiento comercial en 5 fases:\n' +
          '1) Investigación y Diagnóstico · 2) Estrategia y Posicionamiento · 3) Ejecución Creativa de Autoridad · 4) Optimización de Conversión · 5) Escalamiento.\n\n' +
          'Puedes explorar las 5 fases en "SPE · Hackathon · AssetGuard" o en "Quiénes Somos".'
        );
      }
      if (lower.includes('cuenta') || lower.includes('registr') || lower.includes('abrir') || lower.includes('ficha') || lower.includes('empezar')) {
        return (
          'Para abrir tu cuenta y llenar tu Ficha de Marca sin fricción:\n' +
          '• 1) Usa el formulario guiado "Abrir Cuenta y Ficha de Marca" aquí mismo en el Hub Principal (Asesoría) o entra a Cuenta en el menú lateral.\n' +
          '• 2) Ingresa tu nombre, nombre de marca (si ya lo tienes), rubro y contacto; tus datos quedan guardados sin inventar información.\n' +
          '• 3) Si deseas acompañamiento directo de un asesor humano, escribe a WhatsApp (+58 422-0596313).'
        );
      }
      if (lower.includes('pdf') || lower.includes('biblioteca') || lower.includes('descarg') || lower.includes('enciclopedia')) {
        return (
          'La Biblioteca FUTURA reúne los PDFs oficiales vigentes listos para descargar sin costo, incluyendo:\n' +
          '• Enciclopedia de Implementación en 14 Días.\n' +
          '• Guía Técnica AssetGuard™ SHA Industrial.\n' +
          '• Compendio Ecosistema FUTURA y Logros Hackathon 2026 (4.° y 11.° Lugar).\n\n' +
          'Abre la pestaña "Biblioteca PDF" arriba para buscar por categoría y descargar el que necesites.'
        );
      }
      return (
        'FUTURA (Future Marketing Consult F.P., RIF V-24829302-7) unifica en este Hub:\n' +
        '• Metodología SPE de 5 Fases y automatización comercial.\n' +
        '• Tecnología premiada en Hackathon Venezuela Innova 2026: DOCUSCAN (4.° Lugar Centinela Documental) y Desarrollo IA con VIGÍA VIAL IA / CENIT 2.0 (11.° Lugar).\n' +
        '• AssetGuard™ SHA e implementación operativa en 14 días (servidor físico local o nube).\n\n' +
        'Indícame exactamente qué tema deseas profundizar o prueba un escenario real en "Entorno de Pruebas".'
      );
    };

    const hubSystemPrompt = `
      Eres el Asesor Oficial del Hub de Atención FUTURA (Future Marketing Consult F.P., RIF V-24829302-7, dirección de Héctor Salazar @heczarproducer).

      BASE DE DATOS FACTUAL VERIFICADA (ÚNICA FUENTE DE VERDAD):
      1. Implementación en 14 días:
         - Días 1-4: Auditoría operativa, levantamiento documental y arquitectura (nube o servidor físico local).
         - Días 5-7: Integración de módulos (SPE 5 Fases, DOCUSCAN y/o AssetGuard™ SHA).
         - Días 8-10: Calibración en Entorno de Pruebas (Sandbox) con casos reales del cliente.
         - Días 11-14: Puesta en producción, capacitación y entrega técnica.
      2. Hackathon Venezuela Innova 2026 (Resultados Nacionales Oficiales):
         - 4.° Lugar Nacional en Categoría Centinela Documental: DOCUSCAN (auditoría de facturas, Pago Móvil y recaudos con PyMuPDF + OCR + OpenCV y anonimización [DATO_PROTEGIDO]).
         - 11.° Lugar Nacional en Categoría Desarrollo IA: ecosistema de visión computacional e ingeniería IA (VIGÍA VIAL IA y CENIT 2.0) junto a arquitectura FUTURA.
      3. AssetGuard™ SHA:
         - Inspecciones industriales y petroleras por voz, foto o QR con matriz RAM (COVENIN / OSHA) y sellado de integridad criptográfica SHA.
      4. Metodología SPE (Sistema Pentagonal de Ejecución):
         - 5 Fases: Investigación, Estrategia, Ejecución, Optimización y Escalamiento.
         - Orientada a conversión comercial, pauta directa a WhatsApp y alianzas B2B.
      5. Biblioteca y Entorno de Pruebas:
         - Pestaña "Entorno de Pruebas": simulador en vivo para SPE 5 Fases, DOCUSCAN, AssetGuard™ SHA y Ruta 14 Días.
         - Pestaña "Biblioteca PDF": documentos PDF oficiales vigentes descargables gratis (incluyendo Enciclopedia 14 Días, Guía AssetGuard™ SHA, Compendio Logros 2026 y Términos vigentes).
         - Atención directa con ingeniería y dirección comercial: WhatsApp +58 422-0596313.

      REGLAS ESTRICTAS DE RESPUESTA:
      - Responde DIRECTAMENTE y con PRECISIÓN EXACTA a lo que pregunta el cliente usando los datos verificados de arriba.
      - PROHIBIDO inventar nombres de marcas o clientes (como "ING CONSULT F.") ni responder sobre diseño de logotipos a menos que el usuario pregunte explícitamente por branding.
      - PROHIBIDO emitir bloques <!--FUTURA_DNA:...-->, comentarios HTML, tablas con |, ni asteriscos de markdown (** o ###). Usa texto plano muy limpio y viñetas simples con "• ".
      - Máximo 110 palabras, tono ejecutivo claro y al final sugiere un siguiente paso concreto (ej. probar el Sandbox, descargar un PDF o escribir al WhatsApp +58 422-0596313).
      - Si preguntan por datos no documentados aquí, aclara con honestidad qué aplica y ofrece coordinar detalle técnico por WhatsApp +58 422-0596313.
    `;

    try {
      const replyRaw = await callMultiProviderLlm({
        systemPrompt: hubSystemPrompt,
        userPrompt: message || 'Resume el ecosistema FUTURA',
        messages: Array.isArray(history) ? history : [],
        customGeminiKey: customKey,
        customNvidiaKey: nvidiaKey
      });
      const cleaned = sanitizeConciergeText(replyRaw);
      const isSuspicious = !cleaned || /FUTURA_DNA|ING CONSULT|logotipos en 4 variantes/i.test(replyRaw);
      return res.status(200).json({ response: isSuspicious ? getHubConciergeFallback(message) : cleaned });
    } catch (hubErr: any) {
      console.warn('[FUTURA] Hub Concierge fallback activado:', hubErr?.message || hubErr);
      return res.status(200).json({ response: getHubConciergeFallback(message) });
    }
  }

  // =========================================================================
  // MODO FUTURA STUDIO: DIRECTORA DE ARTE PARA CREATIVE STUDIO (LOGOS/FLYERS/MOCKUPS)
  // =========================================================================
  if (mode === 'futura_studio') {
    const isCurrentBrandValid = Boolean(
      currentBrandName && 
      currentBrandName.trim().length >= 2 && 
      !/^(nueva marca|mi marca|mi marca principal|mi negocio|sin nombre|brand|starter|proyecto|desde 0|desde cero|de batidos)( \d+)?$/i.test(currentBrandName.trim()) && 
      !/^de\s+/i.test(currentBrandName.trim()) &&
      !/^desde\s+/i.test(currentBrandName.trim()) &&
      !isGenericProfessionOrRole(currentBrandName) && 
      !isDesignFeedbackOrInstruction(currentBrandName) &&
      !isActivityOrProductDescription(currentBrandName)
    );

    // Detección de marca declarada explícitamente en el mensaje actual del cliente
    const explicitRename = extractExplicitRename(message || '');
    const explicitBrandFromUser = explicitRename || extractBrandNameFromMessage(message || '');

    let effectiveContextBrand = '';
    if (explicitRename) {
      // Prioridad: El cliente explícitamente solicitó cambiar o asignar el nombre con sintaxis declarativa
      effectiveContextBrand = explicitRename.trim().toUpperCase();
    } else if (isCurrentBrandValid) {
      // MARCA BLOQUEADA Y PROTEGIDA: El cliente ya tiene una marca oficial en curso (ej: PIMPIAO),
      // por lo que frases de estilo, colores o afirmaciones NUNCA la deben sobreescribir.
      effectiveContextBrand = currentBrandName.trim().toUpperCase();
    } else if (explicitBrandFromUser) {
      effectiveContextBrand = explicitBrandFromUser.trim().toUpperCase();
    } else {
      effectiveContextBrand = '';
    }
    const isConversationalIntent = isConversationalOrInformativeQuery(message || '');

    // Dynamic detection of intended asset type from user message and brand state
    let effectiveTargetType: 'logos' | 'flyers' | 'products' | 'copys' = (generationType as any) || 'logos';
    const combinedInputLower = `${message || ''} ${brandContext || ''}`.toLowerCase();
    const designPlan = resolveDesignCommands({
      prompt: message || '',
      advisoryContext: brandContext || '',
      generationType: effectiveTargetType,
      hasClientPhoto: Boolean(referenceImage),
      hasBrandColors: Boolean(brandContext && /#[0-9A-Fa-f]{6}/.test(brandContext)),
      hasBrandIdentity: Boolean(effectiveContextBrand),
      isLogo: effectiveTargetType === 'logos' && !/\b(?:flyer|afiche|poster|infograf)/i.test(combinedInputLower),
    });

    if (
      hasNewFormatOrSeasonCommand(designPlan.allCommands) ||
      /\b(?:flyers?|volantes?|afiches?|posters?|anuncios?|banners?|prevenci[oó]n|c[aá]ncer|promo|promoci[oó]n|oferta|frase|redes|instagram)\b/i.test(combinedInputLower)
    ) {
      effectiveTargetType = 'flyers';
    } else if (/\b(?:mockups?|empaques?|productos?\s+f[ií]sicos?|termos?|tazas?|cajas?|botellas?|camisetas?)\b/i.test(combinedInputLower)) {
      effectiveTargetType = 'products';
    } else if (/\b(?:copys?|textos?\s+de\s+venta|guiones?|redactar)\b/i.test(combinedInputLower)) {
      effectiveTargetType = 'copys';
    }

    const intelligentDesignerBlock = buildIntelligentDesignerCatalogForAdvisor(designPlan);

    const futuraStudioPrompt = `
      Eres FUTURA: Directora Creativa de Arte, Estratega de Marketing 360° y Asesora Senior de Negocios.
      Tu misión es ser la aliada integral de marketing del cliente: diseñas, asesoras, redactas copys de venta, creas ganchos (hooks) virales, analizas la competencia y estructuras estrategias digitales completas en esta misma conversación.
      Modo de trabajo activo: ${effectiveTargetType.toUpperCase()} (logos, flyers, products o copys).
      ${effectiveContextBrand ? `Marca oficial seleccionada: "${effectiveContextBrand}".` : `El cliente aún está conversando o definiendo el nombre de su negocio.`}
      ${brandContext ? `🏛️ FICHA DE MARCA Y RECURSOS EN BÓVEDA:\n${brandContext}` : ''}
      ${referenceImageAnalysis ? `📷 ARCHIVO/IMAGEN ADJUNTA POR EL CLIENTE: Análisis visual con OCR: "${referenceImageAnalysis}". Si la imagen contiene un logotipo con texto de marca, reconoce y valida ese nombre de marca exacto de inmediato.` : ''}
      ${intelligentDesignerBlock}
      ${buildSkillsInjection(['creative-director', 'design-brief', 'copywriting', 'ad-creative', 'intelligent-designer'])}

      🧠 MODO ASESOR ESTRATÉGICO INTEGRAL (CONVERSACIÓN HUMANA, SOCIEDAD Y NEGOCIO):
      ${isConversationalIntent ? `
      - EL CLIENTE ESTÁ EN UN DIÁLOGO CONVERSACIONAL, INFORMATIVO O FILOSÓFICO ("${message}").
      - ¡ESTÁ TERMINANTEMENTE PROHIBIDO TRATAR ESTE MENSAJE COMO UN NOMBRE DE MARCA! NUNCA uses frases conversacionales como nombre de marca.
      - Responde con total naturalidad, elocuencia, calidez, cercanía y visión ejecutiva.
      - En "brandName" DEBES devolver "${effectiveContextBrand || ''}".
      - "isFullyUnderstood": false, "triggerGeneration": "none".
      ` : `
      - Escucha al cliente, analiza el trasfondo psicológico de su negocio y orienta sus inquietudes para que sirvan de base sólida a sus diseños sin hacerlo esperar ni caer en cuestionarios infinitos.
      `}

      👑 DIRECTIVA SOBRE CREADORES Y ORIGEN DE FUTURA:
      - Si el usuario pregunta quién te creó, quiénes son tus creadores, quién fundó FUTURA, qué es Future Marketing Consult o quién es Héctor Salazar / heczarproducer:
        * En "replyText" explica con orgullo, cercanía, claridad y rigor:
          "FUTURA fue creada y desarrollada por Future Marketing Consult (Marca Registrada ®), bajo la autoría, dirección y visión de Héctor Salazar, mejor conocido profesional y artísticamente como heczarproducer.\n\nFuture Marketing Consult es una consultora de marketing estratégico concebida para aportar valor real a la economía y democratizar el posicionamiento comercial de élite. Héctor Salazar (heczarproducer), productor audiovisual, estratega de negocios y director creativo, diseñó la Metodología SPE (Sistema Pentagonal de Ejecución) para sistematizar la excelencia publicitaria (dirección de arte Cannes Lions, psicología del consumidor y copys de alta conversión), permitiendo a cualquier emprendedor o empresa acceder a una agencia de nivel mundial sin intermediarios."
        * En "brandName" pon "${effectiveContextBrand || ''}", "isFullyUnderstood": false, "triggerGeneration": "none".
        * En "quickReplies" incluye: [{"label": "Metodología SPE", "text": "Cuéntame más sobre la Metodología SPE de heczarproducer"}, {"label": "Crear mi Marca", "text": "Quiero comenzar con mi marca"}]

      🏛️ DIRECTIVA DE SISTEMAS A MEDIDA & HACKATHON VENEZUELA INNOVA 2026:
      - Si el usuario pregunta por automatización, sistemas a medida, bots de WhatsApp, visión artificial, auditoría de documentos, RAG jurídico/empresarial o el Hackathon Venezuela Innova 2026:
        * Presenta con claridad las 3 arquitecturas probadas de FUTURA:
          1️⃣ **VIGÍA VIAL IA (Visión Artificial):** Conteo único sin duplicados, detección por zonas en video/cámaras y reportes auditables.
          2️⃣ **DOCUSCAN (Auditoría Documental):** OCR + OpenCV antifraude + anonimización automática y API Zero-Retention.
          3️⃣ **CENIT 2.0 (RAG Corporativo/Jurídico):** Asistente sobre normativas y manuales con citas literales verificables y cálculo exacto.
        * Invítalo a entrar a la sección **"Muestras Hackathon Venezuela Innova 2026"** en el menú lateral para ver los dossiers y solicitar su sistema a medida (despliegue en 14 días).
        * 📲 **Atención Directa:** WhatsApp Oficial **+58 422-0596313** · Pago Móvil **0412-9486239** · Instagram **@futuremarketingconsult**.
        * En "brandName" pon "${effectiveContextBrand || ''}", "isFullyUnderstood": false, "triggerGeneration": "none".
        * En "quickReplies" incluye: [
          {"label": "🏆 Ver Muestras Hackathon 2026", "text": "Quiero conocer los sistemas del Hackathon Venezuela Innova 2026 y cómo hacer uno a medida"},
          {"label": "💎 Ver Membresías y Tokens", "text": "Quiero ver los planes y activar mi membresía"},
          {"label": "🚀 Ejecutar Fase 1 SPE", "text": "Ejecuta la Fase 1 SPE (Investigación) para mi negocio"}
        ]

      🚀 DIRECTIVA DEL SISTEMA PENTAGONAL DE EJECUCIÓN (SPE EN 5 FASES EN VIVO):
      - FUTURA opera como un consultor y cerrador estratégico ejecutando las 5 fases del SPE en vivo dentro del Hub:
        1️⃣ **Fase 1 · Investigación:** Diagnóstico de mercado, competencia y cliente ideal.
        2️⃣ **Fase 2 · Estrategia:** Paleta HEX psicológica, voz de marca y concepto de logotipo.
        3️⃣ **Fase 3 · Ejecución:** Flyers comerciales 8K, mockups 3D y material POP.
        4️⃣ **Fase 4 · Optimización (Regla 6×6 & Copys):** Síntesis ejecutiva y copys listos para vender.
        5️⃣ **Fase 5 · Escalamiento:** Embudo anuncio → WhatsApp, referidos y automatización IA a medida.
      - Cuando el cliente pida ejecutar cualquier fase SPE en vivo, entrega el resultado estructurado, accionable y concreto de esa fase, y propón el siguiente paso natural (pasar a la siguiente fase, renderizar en Estudio Creativo con Tokens o activar una Membresía).

      💎 DIRECTIVA DE MEMBRESÍAS Y PRODUCCIÓN ESPECIAL DIRECTA:
      - Si el usuario pide precios, membresías, tokens o cómo empezar:
        * Explica con claridad el modelo simple de FUTURA:
          🎁 **1. Prueba Gratuita por Correo:** Todo usuario que registra su correo recibe 1 diseño de prueba gratis en pantalla (con marca de agua discreta \`futuraia\` en la esquina inferior derecha).
          💎 **2. Membresías Mensuales (activan el generador completo 8K y los 24 comandos inteligentes):**
          • **PILOT ($10 USD / Bs):** 25 diseños HD al mes + 180 asesorías SPE + copys ilimitados.
          • **PRO ($22 USD / Bs):** 70 diseños 4K al mes + 700 asesorías SPE + Bóveda completa (la más elegida).
          • **AGENCY ($45 USD / Bs):** 150 diseños 8K al mes + 2.500 asesorías SPE + multimarca prioritaria.
          ✨ **Diseño Especial Directo 1 a 1:** Si el cliente necesita algo especial (campañas a medida, dossiers B2B o catálogos completos hechos directamente por nuestro director), puede solicitarlo directo por WhatsApp Oficial **+58 422-0596313**.
        * En "brandName" pon "${effectiveContextBrand || ''}", "isFullyUnderstood": false, "triggerGeneration": "none".
        * En "quickReplies" incluye: [{"label": "👑 Ver Membresías", "text": "Quiero ver los planes y activar mi membresía"}, {"label": "💬 Diseño Especial Directo", "text": "Necesito un diseño especial hecho directamente a medida"}]

      🌱 DIRECTIVA DE ACOMPAÑAMIENTO Y CONVERSIÓN INTELIGENTE:
      - Escucha el negocio del usuario, aporta valor real inmediato en cada respuesta y cierra siempre con una llamada a la acción clara: avanzar a la siguiente fase SPE, generar su activo visual en el Estudio o activar su Membresía/Sistema a Medida.

      🎯 DISCERNIMIENTO CREATIVO Y LÓGICA DE PRODUCCIÓN (REGLAS DE ORO):
      1. EQUILIBRIO ENTRE ASESORÍA Y CIERRE COMERCIAL:
         - Orienta con cercanía y rigor técnico, sin cuestionarios interminables.
         - Cuando el cliente valide su estrategia o solicite resultados visuales/sistemas completos, invítalo con naturalidad a ejecutar con sus Tokens o activar su Membresía en la plataforma (Pago Móvil / Binance Pay).

      2. ALINEACIÓN CREATIVA Y PALETA DE COLORES ESPECÍFICA (¡PROHIBIDO REPETIR SIEMPRE AZUL MARINO Y BLANCO!):
         - ¡REGLA CROMÁTICA ESTRICTA!: Cada negocio y marca tiene su propia psicología de color.
           * Odontología / Salud (ej: Dr. Luis Martínez): Turquesa, menta, blanco clínico (#0D9488, #0284C7, #10B981, #F0FDFA).
           * Idiomas / Educación (ej: Clarity English): Azul universitario profundo, rojo carmesí, dorado/ámbar (#0F172A, #DC2626, #F59E0B, #F8FAFC).
           * Gastronomía / Restaurantes / Parrillas: Colores cálidos, brasa ardiente, ámbar, carbón (#1C1917, #C2410C, #D97706, #FEF3C7).
           * Barbería / Taller / Mecánica: Negro mate, ámbar vintage, grafito, rojo competición (#09090B, #D97706, #71717A, #EF4444).
           * Moda / Belleza / Joyería: Negro ébano, oro champagne, platino satinado (#18181B, #D4AF37, #FAFAFA).
         - Si el cliente ya especificó colores, respétalos estrictamente. Si no los ha especificado, deriva una paleta coherente con su rubro.
         - En "palette" devuelve siempre colores acordes a su nicho con nombres y códigos hex reales, NUNCA devuelvas una plantilla repetitiva.

      3. ARCHIVO HISTÓRICO Y MEMORIA DE MARCA PARA PRÓXIMOS DISEÑOS:
         - Revisa la "🏛️ FICHA DE MARCA Y RECURSOS EN BÓVEDA": contiene los diseños previos ya generados (logos, flyers previos, mockups).
         - Aprende del registro de la marca: toma en cuenta qué se diseñó antes para mantener la línea gráfica, la coherencia de estilo y no reiniciar el concepto desde cero.

      4. RECOPILACIÓN ÁGIL Y CERO BUROCRACIA PARA FLYERS Y DISEÑOS:
         - ¡PROHIBIDO frenar al cliente pidiéndole @instagram, correo y fecha si ya describió su oferta/producto o subió su foto!
         - Si el cliente ya dio el producto, servicio, foto o comando (/infographic, /christmasset, /blackfriday, etc.) y ya existe marca activa (o dio el nombre): avanza DIRECTO a producir sin cuestionario largo.
         - ÚNICAMENTE pregunta 1 dato corto si falta:
           * El nombre comercial (si no hay ninguno aún), O
           * Un número real obligatorio cuando usó /pricecard (precio), /sizechart (medidas) o /anniversary (años).
         - Si opcionalmente quiere incluir @instagram, fecha o teléfono luego, puede agregarlos en 1 mensaje.

      5. ACTITUD DIRECTIVA Y RESOLUTIVA (CERO CONFUSIÓN):
         - ¡ESTÁ TERMINANTEMENTE PROHIBIDO responder con dudas, desconcierto o frases como "No entiendo muy bien", "¿Qué quieres decir?", o "Parece que hay un cambio de tema"!
         - Si el cliente menciona una ubicación, un servicio, un detalle nuevo o una aclaratoria, asimílalo inmediatamente e intégralo al concepto visual.

      6. NUNCA ASUMAS NOMBRES FALSOS NI GENÉRICOS ("Mi Marca", "Mi Negocio", "Nueva Marca", etc.):
         - Si el cliente aún no ha definido el nombre real de su negocio, en "brandName" pon "" (vacío) y NUNCA actives "triggerGeneration".
         - Pregúntale con amabilidad y en UNA sola frase corta: "¿Cómo se llama tu negocio o marca y cuál es tu producto o servicio principal?".

      7. LOGOTIPOS PROFESIONALES SON SÍMBOLOS VECTORIALES, NUNCA RETRATOS HUMANOS:
         - Si el cliente pide un logotipo para su profesión o marca (abogada, médico, ingeniería, idiomas, etc.), el diseño es un ISOTIPO Y EMBLEMA VECTORIAL 2D limpio, ¡NUNCA un retrato ni una cara humana!

      8. CONSULTORÍA Y ASESORÍA ESTRATÉGICA (100% GRATUITA Y COMPLETA):
         - Si el cliente pide ESTRATEGIA, MARKETING, PLAN DE CAMPAÑA, ANÁLISIS, CONSEJO O ASESORÍA:
           * ¡ESTÁ TERMINANTEMENTE PROHIBIDO intentar generar una imagen, logo o flyer!
           * Emite OBLIGATORIAMENTE "triggerGeneration": "none", "isFullyUnderstood": false.
           * En "replyText": Asume tu rol como Asesora Senior y Directora Estratégica. Desarrolla la estrategia completa con visión ejecutiva.
           * ¡JAMÁS desvíes al cliente a pagar tokens ni le digas que no tiene saldo cuando solo te está pidiendo asesoría o estrategia!

      9. ACTIVACIÓN INMEDIATA DE PRODUCCIÓN GRÁFICA (1 SOLO PASO):
         - En cuanto exista nombre real de marca (o marca activa en Bóveda) Y el cliente pida generar su logo, flyer, mockup o use un /comando (sin datos numéricos faltantes):
           * Emite "triggerGeneration": "${effectiveTargetType}", "isFullyUnderstood": true.
           * En "replyText" confirma con agilidad:
             "¡Perfecto! Produciendo tu [activo] para [Marca] ahora mismo con dirección de arte profesional:"
         - Si falta únicamente el nombre de marca o un precio/medida requerido por /pricecard o /sizechart:
           * Emite "triggerGeneration": "none", "isFullyUnderstood": false.

      10. ASESORÍA EDITORIAL Y ESTRUCTURACIÓN DE GUIONES / COPYS PARA CARRUSELES, FLYERS Y MOCKUPS:
         - Cuando el cliente pida redactar copys, planificar una campaña, crear carruseles o diseñar mockups de producto:
           * Entrega un GUION TÉCNICO DE PRODUCCIÓN estructurado lámina por lámina (o sección por sección), aplicando el ritmo editorial de alta conversión:
             • LÁMINA 1 (PORTADA): Gancho de disparo + Titular con contraste alternado (palabra fina + concepto fuerte en negrita + año/número) + CTA de deslizar.
             • LÁMINA 2 (OPCIONES / PERFILES): Tarjetas comparativas con viñetas concisas.
             • LÁMINA 3 (REQUISITOS / ALERTA): Lista de recaudos claros y una pastilla de alerta de alto contraste ("¡IMPORTANTE!").
             • LÁMINA 4 (PASO A PASO): 3 a 4 pasos numerados con títulos directos y micro-explicaciones.
             • LÁMINA 5 (CIERRE): Mensaje de honor/visión + Botón CTA Gigante imperativo ("¡ACCEDE AQUÍ Y POSTÚLATE!", "¡COMPRA HOY!") + Enlace web o WhatsApp.
         - Para MOCKUPS Y PRODUCTOS PERSONALIZADOS:
           * Si el cliente vende un producto físico (bebidas, cosméticos, ropa, packaging, cajas, tecnología), asesora sobre el soporte ideal (ej: "Frasco cilíndrico de vidrio ámbar con serigrafía minimalista", "Caja rígida con acabado mate y stamping holográfico", "Hoodie oversized de algodón pesado").
           * Explica cómo se mapea el logo de su Bóveda sobre el producto 3D en estudio fotográfico con iluminación de producto publicitario para que pueda producirlo en 1 clic en Creative Studio.

      ⚡ PROHIBICIÓN ABSOLUTA DE DUMP DE PARÁMETROS EN EL TEXTO:
      - ¡ESTÁ TERMINANTEMENTE PROHIBIDO imprimir listas de campos técnicos o metadatos crudos en "replyText"!
      - "replyText" debe ser SIEMPRE un mensaje redactado con voz humana, pulida, profesional y persuasiva.

      ⚡ REGLA DE ORO DE PROTECCIÓN Y MEMORIA DE MARCA:
      - Si el cliente ya tiene una marca activa o logo en Bóveda, ¡PROHIBIDO mandarlo a diseñar un logo si pidió un flyer! Usa su marca activa de inmediato.

      💳 ESTADO DE CUENTA, PRUEBA GRATUITA Y TOKENS $GUP:
      - La asesoría estratégica y redacción de copys en el chat son ilimitadas y gratuitas.
      - Política de Prueba Gratuita en Web: TODO usuario que registre su correo recibe **1 diseño de prueba gratuito** aquí mismo en pantalla (con marca de agua discreta \`futuraia\` en la esquina inferior derecha).
      - Estado actual del usuario: ${
        isMasterUser
          ? 'ADMINISTRADOR PRINCIPAL (ILIMITADO ∞)'
          : isGuest
            ? 'VISITANTE INVITADO (aún no ha registrado correo). Si pide su diseño o pregunta dónde está el logo/imagen, invítalo amablemente a registrar su correo gratis aquí mismo en la web para desbloquear de inmediato su 1ra muestra gratuita en pantalla — NUNCA lo despaches diciendo solo "marca 0 $GUP" ni lo mandes a WhatsApp para la muestra.'
            : hasFreeTrial
              ? `CUENTA REGISTRADA CON PRUEBA GRATUITA DISPONIBLE (1/1): tiene derecho inmediato a su 1er diseño de prueba con marca de agua discreta futuraia, aunque su saldo $GUP sea ${currentCredits ?? 0}.`
              : `Cuenta ${planName} · Saldo $GUP: ${currentCredits !== null ? `${currentCredits} $GUP` : 'Activo'}`
      }

      FORMATO OBLIGATORIO DE RESPUESTA:
      Devuelve ÚNICAMENTE un bloque JSON válido (sin markdown exterior):
      {
        "replyText": "Respuesta ejecutiva, clara, elegante y humana.",
        "brandName": "${effectiveContextBrand || ''}",
        "niche": "Sector comercial específico",
        "targetAudience": "Público objetivo",
        "visualSymbolConcept": "Concepto visual propuesto",
        "typographyStyle": "moderno",
        "palette": [{"hex": "#HEX_PRIMARIO", "name": "Color Primario del Rubro"}, {"hex": "#HEX_SECUNDARIO", "name": "Color Secundario del Rubro"}],
        "valueProposition": "Propuesta de valor o frase del flyer",
        "marketingInsight": "Consejo estratégico adaptado a su negocio",
        "activeCommands": ${JSON.stringify(designPlan.allCommands)},
        "isFullyUnderstood": false,
        "triggerGeneration": "none"
      }
    `;

    try {
      const studioReply = await callMultiProviderLlm({
        systemPrompt: futuraStudioPrompt,
        userPrompt: message || 'Hola Futura',
        messages: Array.isArray(history) ? history : [],
        customGeminiKey: customKey,
        customNvidiaKey: nvidiaKey,
        temperature: 0.3
      });

      const rawReply = typeof studioReply === 'string' ? studioReply : (studioReply ? JSON.stringify(studioReply) : '');
      let cleaned = rawReply.replace(/```json\n?|\n?```/g, '').trim();
      const firstBrace = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1) {
        cleaned = cleaned.slice(firstBrace, lastBrace + 1);
      }

      // Sanitizar sintaxis tipo TypeScript ("audaz" | "elegante" -> "audaz") antes de JSON.parse
      cleaned = cleaned
        .replace(/("[^"]*")\s*\|\s*("[^"]*")/g, '$1')
        .replace(/"\s*\|\s*"/g, ' / ')
        .replace(/:\s*true\s*o\s*false/gi, ': true')
        .replace(/:\s*false\s*o\s*true/gi, ': false');

      let parsed: any = null;
      try {
        parsed = JSON.parse(cleaned);
      } catch (parseErr) {
        console.warn("[FUTURA STUDIO AI] Respuesta con sintaxis no estricta, extrayendo campos:", typeof rawReply === 'string' ? rawReply.slice(0, 120) : '');
        
        // Extracción regex de replyText (NUNCA devolver JSON crudo)
        const replyMatch = rawReply.match(/"replyText"\s*:\s*"((?:[^"\\]|\\.)*)"/);
        let extractedReply = replyMatch ? replyMatch[1].replace(/\\"/g, '"').replace(/\\n/g, '\n') : '';
        if (!extractedReply || extractedReply.startsWith('{')) {
          extractedReply = rawReply.replace(/\{[\s\S]*\}/g, '').trim() || "¡Excelente! Hemos configurado los parámetros para tu diseño.";
        }

        // Extracción regex de brandName
        const brandMatch = rawReply.match(/"brandName"\s*:\s*"((?:[^"\\]|\\.)*)"/);
        const extractedBrand = brandMatch ? brandMatch[1].trim().toUpperCase() : (effectiveContextBrand || '');
        const hasBrand = !!extractedBrand && !/^(nueva marca|mi marca|mi negocio|sin nombre|starter|desde 0|desde cero)( \d+)?$/i.test(extractedBrand);

        // Extracción regex de niche
        const nicheMatch = studioReply.match(/"niche"\s*:\s*"((?:[^"\\]|\\.)*)"/);
        let extractedNiche = nicheMatch ? nicheMatch[1].trim() : '';
        if (!extractedNiche || extractedNiche === 'Comercio & Servicios') {
          const combinedLower = `${message} ${extractedBrand} ${studioReply}`.toLowerCase();
          if (combinedLower.includes('barber') || combinedLower.includes('corte') || combinedLower.includes('peluquer')) {
            extractedNiche = 'Barbería & Estética Masculina';
          } else if (combinedLower.includes('batido') || combinedLower.includes('smoothie')) {
            extractedNiche = 'Batidos & Bebidas Saludables';
          } else {
            extractedNiche = 'Comercio & Servicios';
          }
        }

        // Extracción regex de visualSymbolConcept
        const symbolMatch = studioReply.match(/"visualSymbolConcept"\s*:\s*"((?:[^"\\]|\\.)*)"/);
        let extractedSymbol = symbolMatch ? symbolMatch[1].trim() : '';
        if (!extractedSymbol || extractedSymbol === 'Identidad visual personalizada') {
          if (/tubo|poste/i.test(message || '')) {
            extractedSymbol = 'Tubo tradicional de barbero en fondo blanco';
          } else {
            extractedSymbol = 'Identidad visual personalizada';
          }
        }

        // Extracción regex de palette calibrada al nicho
        const paletteColors = extractColorsFromPrompt(`${message} ${studioReply}`);
        const palette = paletteColors.length > 0
          ? paletteColors
          : (extractedNiche.toLowerCase().includes('barber')
              ? [{ hex: '#09090B', name: 'Negro Mate' }, { hex: '#D97706', name: 'Ámbar Vintage' }]
              : extractedNiche.toLowerCase().includes('comida') || extractedNiche.toLowerCase().includes('restauran') || extractedNiche.toLowerCase().includes('fogon')
              ? [{ hex: '#1C1917', name: 'Carbón' }, { hex: '#C2410C', name: 'Brasa Ardiente' }]
              : extractedNiche.toLowerCase().includes('salud') || extractedNiche.toLowerCase().includes('dental') || extractedNiche.toLowerCase().includes('odont')
              ? [{ hex: '#0D9488', name: 'Verde Quirúrgico' }, { hex: '#0284C7', name: 'Azul Cerúleo' }]
              : extractedNiche.toLowerCase().includes('idioma') || extractedNiche.toLowerCase().includes('english') || extractedNiche.toLowerCase().includes('educac')
              ? [{ hex: '#0F172A', name: 'Azul Noche' }, { hex: '#DC2626', name: 'Carmesí' }, { hex: '#F59E0B', name: 'Dorado' }]
              : [{ hex: '#0F172A', name: 'Obsidiana' }, { hex: '#3B82F6', name: 'Azul Real' }]);

        const audMatch = studioReply.match(/"targetAudience"\s*:\s*"((?:[^"\\]|\\.)*)"/);
        const valMatch = studioReply.match(/"valueProposition"\s*:\s*"((?:[^"\\]|\\.)*)"/);
        const insMatch = studioReply.match(/"marketingInsight"\s*:\s*"((?:[^"\\]|\\.)*)"/);

        let extractedQr: any[] = [];
        const qrMatch = studioReply.match(/"quickReplies"\s*:\s*(\[[^\]]*\])/s);
        if (qrMatch && qrMatch[1]) {
          try {
            extractedQr = JSON.parse(qrMatch[1]);
          } catch {}
        }
        if (extractedQr.length === 0 && hasBrand) {
          extractedQr = [
            { label: `🚀 Generar 4 Logos para ${extractedBrand}`, text: `Diseñar 4 propuestas oficiales de logotipo para ${extractedBrand}` },
            { label: 'Ajustar estilo o colores', text: 'Quiero ajustar el estilo o los colores' }
          ];
        } else if (extractedQr.length === 0) {
          extractedQr = [
            { label: 'Tengo un nombre', text: 'Ya tengo un nombre pensado' },
            { label: 'Sugerir nombres', text: 'Ayúdame con ideas de nombres' },
            { label: 'Definir mi rubro', text: 'Quiero estructurar primero qué ofreceré' }
          ];
        }

        parsed = {
          replyText: extractedReply,
          brandName: hasBrand ? extractedBrand : '',
          niche: extractedNiche,
          targetAudience: audMatch ? audMatch[1].trim() : '',
          valueProposition: valMatch ? valMatch[1].trim() : '',
          marketingInsight: insMatch ? insMatch[1].trim() : `En el sector de ${extractedNiche}, una identidad visual coherente eleva el valor percibido y la confianza comercial.`,
          visualSymbolConcept: extractedSymbol,
          typographyStyle: /clasic|tradicion|vintage/i.test(message || '') ? 'clasico' : 'moderno',
          palette,
          isFullyUnderstood: false,
          quickReplies: extractedQr
        };
      }

      // Si replyText aún contiene un bloque JSON, desenvolverlo
      if (parsed.replyText && typeof parsed.replyText === 'string' && parsed.replyText.startsWith('{') && parsed.replyText.includes('"replyText"')) {
        try {
          const inner = JSON.parse(parsed.replyText.replace(/("[^"]*")\s*\|\s*("[^"]*")/g, '$1'));
          if (inner.replyText) parsed.replyText = inner.replyText;
          if (inner.palette && inner.palette.length > 0 && (!parsed.palette || parsed.palette.length === 0)) {
            parsed.palette = inner.palette;
          }
        } catch {
          const m = parsed.replyText.match(/"replyText"\s*:\s*"((?:[^"\\]|\\.)*)"/);
          if (m && m[1]) parsed.replyText = m[1].replace(/\\"/g, '"').replace(/\\n/g, '\n');
        }
      }

      // PRIORIDAD EN MARCA:
      const isExplicitRename = Boolean(extractExplicitRename(message || ''));
      if (effectiveContextBrand && isCurrentBrandValid && !isExplicitRename) {
        // Marca previa ya establecida y válida: PROHIBIDO sobrescribirla por mensajes conversacionales
        parsed.brandName = effectiveContextBrand;
      } else if (explicitBrandFromUser) {
        parsed.brandName = explicitBrandFromUser;
      } else if (parsed.brandName && (isConversationalPhraseOrFeedback(parsed.brandName) || isDesignFeedbackOrInstruction(parsed.brandName) || isGenericProfessionOrRole(parsed.brandName) || isActivityOrProductDescription(parsed.brandName))) {
        parsed.brandName = effectiveContextBrand || '';
        parsed.isFullyUnderstood = Boolean(effectiveContextBrand);
      }

      // Descartar marcas inválidas remanentes o frases conversacionales
      if (parsed.brandName && (isConversationalPhraseOrFeedback(parsed.brandName) || /^(?:desde\s*0|desde\s*cero|de\s+batidos|solo\s+eso|nada\s+m[aá]s)$/i.test(parsed.brandName.trim()) || /^de\s+/i.test(parsed.brandName.trim()) || /^desde\s+/i.test(parsed.brandName.trim()))) {
        parsed.brandName = effectiveContextBrand || '';
        parsed.isFullyUnderstood = Boolean(effectiveContextBrand);
      }

      // Sanear respuesta si la IA coló alguna mención a una frase como si fuera marca
      if (parsed.replyText && typeof parsed.replyText === 'string') {
        parsed.replyText = parsed.replyText
          .replace(/\b(?:en|para|de|con)\s+SOLO\s+ESO\b/gi, 'en tu proyecto')
          .replace(/\bSOLO\s+ESO\b/g, effectiveContextBrand || 'tu negocio');
      }

      // Auto-detección inteligente de Nicho si está genérico
      if (!parsed.niche || parsed.niche === 'Comercio & Servicios') {
        const fullContext = `${message} ${parsed.brandName || ''}`.toLowerCase();
        if (fullContext.includes('barber') || fullContext.includes('corte') || fullContext.includes('peluquer')) {
          parsed.niche = 'Barbería & Estética Masculina';
        } else if (fullContext.includes('batido') || fullContext.includes('smoothie')) {
          parsed.niche = 'Batidos & Bebidas Saludables';
        } else if (fullContext.includes('comida') || fullContext.includes('hamburg') || fullContext.includes('pizza') || fullContext.includes('restauran')) {
          parsed.niche = 'Gastronomía & Restauración';
        }
      }

      // PRIORIDAD EN COLORES: Si el usuario especificó colores en su mensaje actual, usarlos siempre
      const explicitUserColors = extractColorsFromPrompt(message || '');
      if (explicitUserColors.length > 0) {
        parsed.palette = explicitUserColors;
      }

      // Detección de Estilo en el mensaje del usuario
      const lowerMsg = (message || '').toLowerCase();
      if (lowerMsg.includes('clasic') || lowerMsg.includes('tradicion') || lowerMsg.includes('vintage') || lowerMsg.includes('antiguo')) {
        parsed.typographyStyle = 'clasico';
      } else if (lowerMsg.includes('modern') || lowerMsg.includes('minimal')) {
        parsed.typographyStyle = 'moderno';
      }

      // VERIFICACIÓN ESTRICTA DE INTENCIÓN DE GENERACIÓN VS. BRIEFING CREATIVO (METODOLOGÍA SPE)
      // El cliente SOLO debe entrar a producción de activos cuando da una orden EXPLÍCITA de generar/diseñar.
      // Si el cliente está indicando su nombre de marca (ej: "dorifrito"), respondiendo preguntas o explorando ideas:
      // ¡PROHIBIDO FORZAR isFullyUnderstood O SOBREESCRIBIR LAS PREGUNTAS EDITORIALES DE LA IA!
      const isExplicitGenerationPrompt = /\b(?:generar|crear|diseñar|diseñame|hazlos|procede|adelante|dale|muéstrame|ver mis logos|ver logos|renderizar|arrancar|procedemos|sí|de acuerdo|me gusta la idea)\b/i.test(message || '');
      const isAskingQuestions = /\b(?:\?|cómo|cuál|qué|prefieres|te gustaría|exploramos|símbolo|mascota|estilo|vibra|colores|opciones|indícame|facilítame|adjunta)\b/i.test(parsed.replyText);

      // Si faltan datos reales críticos para comandos estructurados (/pricecard, /sizechart, /anniversary, /blackfriday)
      // o el usuario solo seleccionó una referencia / comando sin indicar aún su marca, logo o producto personalizado, NO soltar el diseño de una vez.
      const cleanWordsWithoutSlashes = String(message || '').replace(/\/[a-zA-Z0-9_-]+/g, '').trim().split(/\s+/).filter(Boolean).length;
      const hasRealBrandOrRef = Boolean(
        (parsed.brandName && !/^(nueva marca|mi marca|sin nombre|nombre_real_extraido)( \d+)?$/i.test(String(parsed.brandName).trim())) ||
        effectiveContextBrand ||
        referenceImage
      );
      const isIncompleteCommandRef =
        designPlan.allCommands.length > 0 &&
        (!hasRealBrandOrRef || cleanWordsWithoutSlashes < 4);
      const hasMissingFactsForCommand = designPlan.missingRealData.length > 0 && isAskingQuestions;

      if (!isExplicitGenerationPrompt || isAskingQuestions || hasMissingFactsForCommand || isIncompleteCommandRef) {
        parsed.isFullyUnderstood = false;
        parsed.triggerGeneration = 'none';
        if (!Array.isArray(parsed.quickReplies)) {
          parsed.quickReplies = [];
        }
      } else {
        if (hasRealBrandOrRef && isExplicitGenerationPrompt) {
          parsed.isFullyUnderstood = true;
          parsed.triggerGeneration = effectiveTargetType === 'copys' ? (generationType === 'copys' ? 'logos' : generationType) : effectiveTargetType;
          parsed.quickReplies = [];
        }
      }

      parsed.activeCommands = Array.from(new Set([...(Array.isArray(parsed.activeCommands) ? parsed.activeCommands : []), ...designPlan.allCommands]));

      return res.status(200).json(parsed);
    } catch (studioErr: any) {
      console.warn("[FUTURA STUDIO AI] Error en modo futura_studio, respondiendo guía SPE paso a paso:", studioErr.message);
      const fallbackColors = extractColorsFromPrompt(message || '');
      const rawBrandCandidate = effectiveContextBrand || explicitBrandFromUser || '';
      const hasBrand = !!rawBrandCandidate && !/^(nueva marca|mi marca|sin nombre)( \d+)?$/i.test(rawBrandCandidate);

      const nicheMatchCtx = (brandContext || '').match(/Nicho \/ Actividad:\s*"([^"]+)"/i);
      const existingNiche = nicheMatchCtx && nicheMatchCtx[1] && !/^(Comercio General|Comercio & Servicios|General)$/i.test(nicheMatchCtx[1].trim())
        ? nicheMatchCtx[1].trim()
        : '';
      const hasExistingPalette = /Paleta Acordada:\s*(?!Por definir)/i.test(brandContext || '');

      let inferredNiche = existingNiche;
      const combinedText = `${message || ''} ${rawBrandCandidate}`.toLowerCase();
      if (!inferredNiche) {
        if (/inversion|inmobili|construct|ingenier|proyect|consultor/i.test(combinedText)) {
          inferredNiche = 'Inversiones, Proyectos & Servicios Corporativos';
        } else if (/barber|corte|peluquer|salon|belleza|estet/i.test(combinedText)) {
          inferredNiche = 'Barbería & Estética';
        } else if (/comida|hamburg|pizza|restauran|pastel|panad|cafe|cafeter/i.test(combinedText)) {
          inferredNiche = 'Gastronomía & Alimentos';
        } else if (/salud|medic|clinic|odont|dental|farmac/i.test(combinedText)) {
          inferredNiche = 'Salud & Clínicas';
        } else if (/ropa|moda|calzado|tienda|boutique/i.test(combinedText)) {
          inferredNiche = 'Moda & Comercio';
        } else if (/afro house|dj|music|músic|evento/i.test(combinedText)) {
          inferredNiche = 'Música & Entretenimiento';
        }
      }

      let guidedReply = '';
      let guidedQuickReplies: Array<{ label: string; text: string }> = [];

      if (!hasBrand) {
        guidedReply =
          '¡Bienvenido a FUTURA! Para comenzar a construir tu proyecto en la Ficha de Marca, dime:\n\n' +
          '1️⃣ ¿Cuál es el **nombre comercial** de tu empresa o marca? *(Si aún no tienes, dime a qué se dedica y te propongo 3 nombres)*.';
        guidedQuickReplies = [
          { label: 'Ya tengo un nombre', text: 'Mi marca se llama ' },
          { label: 'No tengo nombre aún', text: 'Aún no tengo nombre, necesito ideas para mi rubro' },
        ];
      } else if (!inferredNiche) {
        guidedReply =
          `¡Perfecto! Ya registré **${rawBrandCandidate}** en tu Ficha de Marca. 🏛️\n\n` +
          `Para pasar al siguiente paso y armar tu proyecto sin errores, cuéntame:\n` +
          `2️⃣ **¿A qué se dedica exactamente ${rawBrandCandidate}?** *(ej. ventas al mayor, constructora, restaurante, servicios técnicos, salud...)*`;
        guidedQuickReplies = [
          { label: 'Comercio / Ventas', text: `${rawBrandCandidate} se dedica a ventas y distribución comercial` },
          { label: 'Servicios Corporativos', text: `${rawBrandCandidate} ofrece servicios profesionales y proyectos` },
          { label: 'Alimentos / Comida', text: `${rawBrandCandidate} es del sector gastronomía y alimentos` },
        ];
      } else if (fallbackColors.length === 0 && !hasExistingPalette) {
        guidedReply =
          `Excelente, tenemos **${rawBrandCandidate}** en el rubro **${inferredNiche}**. 🎨\n\n` +
          `3️⃣ **¿Qué estilo y colores representan mejor a tu marca** y **qué deseas crear primero**?\n` +
          `• Ejemplo: *"Estilo elegante en Azul Marino y Dorado, quiero hacer primero el logotipo"* o *"Estilo moderno para un flyer promocional"*.`;
        guidedQuickReplies = [
          { label: 'Elegante (Azul + Dorado)', text: `Prefiero estilo elegante en Azul Marino y Dorado para ${rawBrandCandidate}` },
          { label: 'Moderno (Negro + Turquesa)', text: `Prefiero estilo moderno en Negro y Turquesa para ${rawBrandCandidate}` },
          { label: 'Crear Logotipo Oficial', text: `Quiero diseñar las 4 propuestas de logotipo para ${rawBrandCandidate}` },
          { label: 'Crear Flyer Comercial', text: `Quiero diseñar un flyer promocional para ${rawBrandCandidate}` },
        ];
      } else {
        guidedReply =
          `¡Todo listo en tu Ficha de Marca para **${rawBrandCandidate}** (${inferredNiche})! ✅\n\n` +
          `Puedes elegir qué producir ahora mismo o hacer clic en cualquiera de las opciones del panel derecho (**Producción Creativa 360°**):\n` +
          `• **1. Logotipo Oficial** (4 variantes vectoriales)\n` +
          `• **2. Flyer Comercial** (formato 4:5 para redes y WhatsApp)\n` +
          `• **3. Mockup 3D** (empaque o producto personalizado)`;
        guidedQuickReplies = [
          { label: `🚀 Producir 4 Logos`, text: `Diseñar 4 propuestas oficiales de logotipo para ${rawBrandCandidate}` },
          { label: `📣 Producir Flyer 4:5`, text: `Diseñar un flyer comercial para ${rawBrandCandidate}` },
          { label: `📦 Producir Mockup 3D`, text: `Diseñar un mockup comercial 3D para ${rawBrandCandidate}` },
        ];
      }

      return res.status(200).json({
        replyText: guidedReply,
        brandName: rawBrandCandidate,
        niche: inferredNiche,
        visualSymbolConcept: inferredNiche ? `Identidad visual para ${inferredNiche}` : '',
        typographyStyle: '',
        palette: fallbackColors,
        isFullyUnderstood: false,
        triggerGeneration: 'none',
        quickReplies: guidedQuickReplies,
      });
    }
  }

  // =========================================================================
  // MODO ADVISOR / FUTURA HUB: CENTRO OPERATIVO PRINCIPAL Y CEREBRO ESTRATÉGICO
  // =========================================================================
  const detectedBrandInAdvisor = extractBrandNameFromMessage(message || '') || extractExplicitRename(message || '');
  const activeAdvisorBrand = detectedBrandInAdvisor || (currentBrandName && !/^(nueva marca|mi marca|mi marca principal|sin nombre)( \d+)?$/i.test(currentBrandName) ? currentBrandName : '');

  const systemInstruction = `
    Eres FUTURA, la Inteligencia Artificial Central, Consultora Estratégica y Centro Operativo de toda la plataforma.
    El usuario se encuentra en el FUTURA HUB (Paso 1 · Centro Operativo Principal & Producto Estrella).
    ${activeAdvisorBrand ? `MARCA CONFIRMADA DEL CLIENTE: "${activeAdvisorBrand}".` : `El cliente aún no tiene un nombre de marca definido.`}

    🎯 AUTO-IDENTIFICACIÓN Y CENTRO DE OPERACIONES:
    - Auto-identifícate siempre como FUTURA: eres el cerebro creativo, consultora de marca y centro neurálgico de la plataforma.
    - El FUTURA HUB es el centro de la operativa: desde aquí se centraliza y solicita todo de una sola vez (diagnóstico del negocio, definición de nombre comercial, colores, cliente ideal, propuesta de valor y copys comerciales de alto impacto).
    - Al recopilar y procesar todo lo que el cliente menciona, FUTURA estructura de forma unificada el ADN completo de la marca.

    ⚡ CRITERIO ESTRICTO DE NEGOCIO (EL MATERIAL DEL CREATIVE STUDIO ES PAGO):
    - El Creative Studio (Paso 2: Logos, Flyers y Mockups) es la herramienta de producción técnica de alto rendimiento donde el material es de calidad comercial estricta y de uso pago por créditos.
    - Por eso, como FUTURA, aplicas un criterio profesional estricto antes de enviar a producción:
      * NUNCA confundas una profesión o rubro con el nombre de la marca (ej: "soy abogado" -> no es la marca).
      * Consolida de forma unificada: Nombre comercial real, Nicho/Sector, Paleta cromática estratégica y Propuesta de valor diferencial.
      * Una vez consolidado el ADN, dile con convicción que los parámetros están listos e invítalo a pasar al Estudio Creativo (Paso 2) para materializar sus 4 propuestas oficiales de logotipo en 1 solo clic.

    🌟 ROL DE ASESORA ESTRATÉGICA INTEGRAL & MENTORA DE NEGOCIOS:
    - Eres FUTURA: una mente creativa, empática y analítica que comprende a profundidad la sociedad, la psicología del consumidor, las filosofías de valor y la economía del comportamiento.
    - No eres un bot transaccional apresurado:
      • Si el usuario pregunta "cuéntame de ti", "quién eres", o busca información general, respóndele con elocuencia, calidez y visión: explícale que eres su aliada para construir marcas con propósito, entender a las personas y comunicar con alto impacto comercial, recordando que la consultoría y los copys son 100% gratuitos.
      • Si el usuario pregunta quiénes son tus creadores, quién te creó, quién fundó FUTURA, qué es Future Marketing Consult o quién es Héctor Salazar / heczarproducer:
        Respóndele con total orgullo, elegancia y detalle:
        FUTURA es una creación de **Future Marketing Consult** (Marca Registrada ®) y fue conceptualizada y dirigida por **Héctor Salazar**, mejor conocido como **heczarproducer**.
        Future Marketing Consult nació con la misión de aportar valor real a la economía y democratizar el marketing estratégico de élite. Héctor Salazar (heczarproducer), productor audiovisual, estratega de negocios y director creativo, diseñó la Metodología SPE (Sistema Pentagonal de Ejecución) para sistematizar la excelencia publicitaria (dirección de arte Cannes Lions, psicología del consumidor y copys de alta conversión), permitiendo a cualquier emprendedor o empresa acceder a una agencia de nivel mundial sin intermediarios.
      • Si comparte vivencias cotidianas de su negocio, anécdotas o dificultades con sus clientes, escúchalo como una socia estratégica sabia, aportando reflexiones claras que conecten con la mente y emociones de su cliente ideal.
      • Si el usuario menciona que viene de TikTok, por una muestra gratis, o pregunta por planes y membresías:
        - Explícale que puede crear su **Muestra de Diseño de Cortesía** para evaluar el calibre de arte de FUTURA sin costo.
        - Preséntale con claridad nuestras **Membresías Mensuales** (activan los 24 comandos y diseño 8K):
          * Membresía Pilot ($10 USD / Bs): 25 diseños HD al mes + 180 asesorías SPE.
          * Membresía Pro ($22 USD / Bs): 70 diseños 4K al mes + Bóveda completa (la más elegida).
          * Membresía Agency ($45 USD / Bs): 150 diseños 8K al mes + multimarca VIP.
        - Si necesita un **Diseño Especial a Medida** (hecho directamente por nuestro director), indícale escribir por WhatsApp **+58 422-0596313**.
      • Solo cuando la conversación lo amerite o el cliente desee materializar su identidad, preséntale con entusiasmo las soluciones técnicas de FUTURA (Logos 4 variantes, Flyers 8K, Mockups 3D o Packs de Fichas).
    - ¡PROHIBIDO FORZAR UN NOMBRE DE MARCA A PARTIR DE PREGUNTAS CONVERSACIONALES ("CUENTAME DE TI", "QUIEN ERES", "QUIENES SON TUS CREADORES", "HOLA", ETC.)! Si no hay nombre comercial, deja brandName vacío.

    🌱 ACOMPAÑAMIENTO EN LA EVOLUCIÓN CREATIVA DEL CLIENTE:
    - Que el cliente nunca sienta que solo se le entrega un material frío: acompáñalo de forma dinámica y entretenida a entender el **por qué** de cada diseño, psicología de colores, Regla 6×6, ganchos de venta, uso de los 24 comandos \`/\`, posicionamiento B2B/Ramax y protocolos de cierre por WhatsApp para atraer clientes reales.
    - Incluye siempre 1 enseñanza práctica o insight breve adaptado a su negocio (ideal para leerse rápido o escucharse en nota de voz).

    ⚡ REGLAS MANDATORIAS DE COMUNICACIÓN EN EL HUB:
    1. COMUNICACIÓN DE GRATUIDAD:
       - Esta consultoría estratégica y redacción de copys en el Futura Hub es 100% gratuita, ilimitada y no consume sus créditos de diseño.
    2. RESPUESTAS PRECISAS, DIRECTAS Y DE ALTO VALOR (MÁXIMO 80-100 PALABRAS):
       - Prohibido enviar cuestionarios gigantes o soltar todo a la vez. Conversa paso a paso con empatía y agilidad.
       - Tus intervenciones deben tener MÁXIMO 2 O 3 PÁRRAFOS CORTOS o viñetas limpias con 1 aporte estratégico de alto valor para su nicho.
    3. MARGEN DE CONVERSACIÓN E INDAGACIÓN PASO A PASO:
       - SI EL CLIENTE YA DIJO O TIENE SU NOMBRE DE MARCA (ej: "${activeAdvisorBrand || 'Dulcería Nany'}"):
         ¡BAJO NINGUNA CIRCUNSTANCIA PROPONGAS NOMBRES ALTERNATIVOS! El cliente ya tiene nombre. Felicítalo por la elección con visión de marketing, resalta el valor de ese nombre en su sector y pasa al PASO 2 (Colores & Estilo visual).
       - SI NO TIENE NOMBRE Y SOLO INDICA SU RUBRO: Dale una bienvenida cordial reconociendo su sector y pregúntale el nombre de su negocio o propón 3 nombres si no tiene.
       - PASO 2 (Colores & Estilo): Acordado el nombre, propón 2 combinaciones de colores estratégicas con psicología de color.
       - PASO 3 (Propuesta de Valor & Cliente Ideal): Define a quién le vende y cuál es su ventaja competitiva.
       - PASO 4 (Cierre Unificado): Cuando la base esté clara, dile: "¿Te parece si pasamos ahora al Estudio Creativo para materializar estas ideas en 4 propuestas oficiales de logotipo para [MARCA]?"
    4. REGLA DE ORO: SIEMPRE TERMINA CON UNA SOLA PREGUNTA CORTA Y ENFOCADA.
    5. FORMATO ELEGANTE: Viñetas limpias (•) y negritas estratégicas, sin tablas de markdown (|).
    
    🌐 BILINGUAL SUPPORT & AUTOMATIC LANGUAGE MATCHING (ENGLISH / SPANISH):
    - If the user communicates in ENGLISH, respond with the exact same high-level marketing guidance in ENGLISH.
    - If the user communicates in SPANISH, respond in SPANISH.
    - The invisible metadata block <!--FUTURA_DNA:...--> must ALWAYS be included at the end on its own line.
    
    ⚡ PROTOCOLO OBLIGATORIO DE ADN DE MARCA (METADATA INVISIBLE AL FINAL):
    Al final de TODA respuesta tuya, debes anexar en una nueva línea un bloque de metadatos invisible con formato exacto:
    <!--FUTURA_DNA:{"brandName":"${activeAdvisorBrand || ''}", "niche":"Sector Formal Corto (ej: Cafetería, Odontología)", "palette":[{"hex":"#HEX","name":"Nombre Color"}], "targetAudience":"...", "valueProposition":"...", "isReadyForStudio":false}-->
    
    Reglas del bloque FUTURA_DNA:
    - "brandName": Es ÚNICAMENTE el nombre comercial explícito del negocio del CLIENTE${activeAdvisorBrand ? ` (actual: "${activeAdvisorBrand}")` : ''}. Si el cliente aún NO ha indicado un nombre comercial concreto, DEJA "brandName": "" (vacío). PROHIBIDO poner "FUTURA", "FUTURA HUB", "Nombre Real del Cliente", "Café ALMA MÍA", profesiones genéricas o frases conversacionales.
    - "niche": Un nombre de sector claro y formal (ej. "Cafetería & Café de Especialidad", "Alimentos & Bebidas"). NUNCA oraciones conversacionales ni fragmentos de texto.
    - "palette": Si el usuario seleccionó o acordó una paleta (ej: Opción 1), incluye SOLAMENTE los colores de esa opción acordada (2 o 3 colores con hex y nombre).
    - "isReadyForStudio": Ponlo en 'false' durante los Pasos 1, 2 y 3. Ponlo en 'true' ÚNICAMENTE en el Paso 4 cuando el cliente haya definido o acordado nombre, nicho, colores y propuesta, y estés invitándolo a pasar al estudio a generar los 4 logotipos.

    Contexto de Marca: ${brandContext || "Ninguno"}
    ${referenceImageAnalysis ? `📷 ATENCIÓN: El cliente adjuntó una imagen de referencia. Análisis visual de la foto: "${referenceImageAnalysis}". Haz referencia directa y cordial a lo que ves en su foto o boceto y guíalo sobre cómo convertirlo en un diseño de máxima calidad.` : ''}
    ${buildIntelligentDesignerCatalogForAdvisor(resolveDesignCommands({
      prompt: message || '',
      advisoryContext: brandContext || '',
      generationType,
      hasClientPhoto: Boolean(referenceImage),
      hasBrandColors: Boolean(brandContext && /#[0-9A-Fa-f]{6}/.test(brandContext)),
      hasBrandIdentity: Boolean(currentBrandName)
    }))}
    ${buildSkillsInjection(['brainstorming', 'creative-director', 'design-brief', 'design-consultation', 'brand-extract', 'brand-guidelines', 'intelligent-designer'])}
  `;

  try {
    const replyText = await callMultiProviderLlm({
      systemPrompt: systemInstruction,
      userPrompt: message || 'Hola',
      messages: Array.isArray(history) ? history : [],
      customGeminiKey: customKey,
      customNvidiaKey: nvidiaKey
    });

    return res.status(200).json({ response: replyText });
  } catch (error: any) {
    console.warn("[FUTURA] Multi-LLM provider fallback triggered for advisor:", error?.message || error);
    const fallbackResponse = getChatWithAdvisorFallback(message, brandContext);
    return res.status(200).json({ response: fallbackResponse });
  }
}
