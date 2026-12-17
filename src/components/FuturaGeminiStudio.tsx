/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * FUTURA GEMINI STUDIO - ESTUDIO CREATIVO CONVERSACIONAL UNIFICADO 360°
 * Interfaz unificada tipo Gemini / ChatGPT:
 * - Conversa de forma natural y ejecutiva sin asteriscos molestos (**).
 * - Indaga primero el nombre y estilo de la marca para garantizar calidad.
 * - Genera INMEDIATAMENTE las imágenes (4 logos, flyers, producto personalizado) tan pronto
 *   el cliente confirma o da el briefing, sin repetir promesas en vano.
 * - Consejos y Copys: 100% gratuitos.
 * - Imágenes (Logos/Flyers/Mockups): Valida y descuenta tokens adecuadamente.
 * - Al cambiar de marca o crear una nueva, inicia automáticamente una conversación fresca.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  ClipboardList,
  Paperclip,
  Send,
  Loader2,
  FolderArchive,
  Download,
  Check,
  X,
  Maximize2,
  Image as ImageIcon,
  Copy,
  Layers,
  ChevronRight,
  Plus,
  Trash2,
  Clock,
  Briefcase,
  Bot,
  User,
  ArrowRight,
  Box,
  Palette,
  Eye,
  Menu,
  CheckCircle2,
  AlertCircle,
  Coins,
  Crown,
  Pencil,
  UploadCloud,
  ShieldCheck,
  Mic,
  LogIn,
  Volume2,
  VolumeX,
  Square
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { ProjectContext, UserProfile } from '../types';
import { db, auth } from '../lib/firebase';
import { doc, updateDoc, serverTimestamp, addDoc, collection } from 'firebase/firestore';
import { 
  generateCreativeImage, 
  generateSocialCopy, 
  chatWithAdvisor,
  extractColorsFromPrompt,
  analyzePhotoQuality,
  generateAdvancedDynamicSVG,
  transcribeVoiceNoteClient,
  synthesizeFuturaVoiceClient
} from '../services/geminiService';
import { vectorizeImageToSvg, downloadSvgFile } from '../lib/svgVectorizer';
import { compressImage, safeDownloadImage } from '../lib/imageUtils';
import { trackActionConsumption, assertHasQuota, getLimits } from '../services/consumptionTracker';
import { VoiceNoteBubble, VoiceAudioSource } from './VoiceNoteBubble';
import StudioBrandSelector from './StudioBrandSelector';
import BrandMigrationModal from './BrandMigrationModal';
import BrandRequirementsDock, { BrandRequirementsData } from './BrandRequirementsDock';
import { exportBrandKitPdf, deriveNichePalette } from '../services/brandKitPdfExporter';
import { generateBrandKitFromSelectedLogo } from '../lib/brandKitGenerator';
import { extractDominantColorsFromImage } from '../services/colorExtractorService';
import { isDemoAccount, applyDemoWatermarkToUrl } from '../utils/watermarkEngine';
import { GenerationProgressWithTips } from './GenerationProgressWithTips';
import { stampOfficialLogoOnFlyer } from '../utils/flyerLogoCompositor';
import { LogoPlacementPanel } from './LogoPlacementPanel';
const lastGenGuard: { key: string; ts: number } = { key: '', ts: 0 };
import { recordOperationEvent } from '../services/operationsLedgerService';
import { buildClientPhotoFlyerPrompt } from '../services/flyerBackgroundEngine';
import FlyerTemplateCatalogModal from './FlyerTemplateCatalogModal';
import { FlyerTemplateItem } from '../constants/flyerCatalog';
import CreditRechargeModal from './CreditRechargeModal';
import {
  DESIGN_COMMANDS,
  DesignCommandId,
  DesignCommandSpec,
  getDesignCommandSpec,
  parseExplicitDesignCommands,
  resolveDesignCommands,
  hasNewFormatOrSeasonCommand
} from '../services/designCommandsEngine';
import { CommandVisualPreview } from './CommandVisualPreview';

// Limpieza elegante de texto: elimina asteriscos dobles, caracteres markdown y filtraciones de metadatos internos
export function cleanFuturaText(rawText: string): string {
  if (!rawText) return '';
  return rawText
    .replace(/(?:Quick\s*replies|Respuestas\s*r[áa]pidas|Opciones\s*sugeridas)\s*:?[\s\S]*$/i, '')
    .replace(/\*\*\*(.*?)\*\*\*/g, '$1')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/#{1,4}\s*/g, '')
    .replace(/---+/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
}

// Limpieza especializada para copys de redes sociales: entrega el texto listo para copiar y pegar de inmediato
export function cleanCopyForSocial(rawText: string): string {
  if (!rawText) return '';
  let text = rawText;

  // 1. Si viene con la estructura previa que incluía "1. FRASES DE IMPACTO PARA EL DISEÑO / FLYER":
  // Extraer únicamente la parte del copy persuasivo para redes
  const copySplitMatch = text.match(/(?:###\s*.*?)?(?:COPY PERSUASIVO PARA REDES|COPY PERSUASIVO|2\.\s*COPY PERSUASIVO)[^\n]*\n+([\s\S]*)/i);
  if (copySplitMatch && copySplitMatch[1]) {
    text = copySplitMatch[1];
  } else {
    // Si no tiene el separador exacto pero tiene el bloque de frases de diseño al inicio, removerlo
    text = text.replace(/^(?:###\s*)?(?:🎨\s*)?(?:1\.\s*)?FRASES (?:DE IMPACTO )?PARA EL DISEÑO[\s\S]*?(?:--+|\n{2,}(?=[A-Z¿¡🔥✨🎯]))/i, '');
  }

  // 2. Limpiar el encabezado de hashtags para que se integren de forma natural al copy
  text = text.replace(/(?:---+|___+)\s*(?:###\s*)?(?:🏷️\s*)?(?:3\.\s*)?(?:HASHTAGS[^\n]*)/i, '\n\n');

  // 3. Eliminar encabezados markdown restantes y separadores
  text = text
    .replace(/^#{1,4}\s+.*$/gm, '') // encabezados h1-h4
    .replace(/---+/g, '') // divisores
    .replace(/<!--[\s\S]*?-->/g, '') // comentarios
    .replace(/\*\*\*(.*?)\*\*\*/g, '$1') // negrita cursiva
    .replace(/\*\*(.*?)\*\*/g, '$1'); // negrita asterisco doble

  // 4. Normalizar saltos de línea repetidos
  text = text.replace(/\n{3,}/g, '\n\n').trim();

  return text;
}

// Verificación de descripciones de actividad comercial, verbos y rubros genéricos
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

export function isPlaceholderBrand(name?: string | null): boolean {
  if (!name || typeof name !== 'string' || name.trim().length < 2) return true;
  const n = name.trim().toLowerCase();
  
  // 1. Placeholder names, system names, and relative references
  if (/^(?:mi\s+negocio|mi\s+marca|mi\s+marca\s+principal|nueva\s+marca|tu\s+marca|tu\s+negocio|nuestra\s+marca|nuestro\s+negocio|su\s+marca|su\s+negocio|sin\s+nombre|brand|starter|proyecto|project|my\s+brand|my\s+business|new\s+brand|se\s+llama|se\s+llame|se\s+llamar[aá]|el\s+nombre|un\s+nombre|mi\s+nombre|mismo\s+nombre|el\s+mismo\s+nombre|nombre\s+de\s+marca|nombre\s+comercial|marca\s+comercial|nombre\s+oficial|mi\s+empresa|nuestra\s+empresa|mi\s+negocio\s+o\s+marca\s+se\s+llama|mi\s+marca\s+o\s+negocio\s+se\s+llama|se\s+d[eé]|da\s+la\s+idea|la\s+idea|un\s+logo|el\s+logo|un\s+flyer|el\s+flyer|un\s+mockup|el\s+mockup|un\s+copy|el\s+copy|propuesta|diseño|diseno|nombre|marca|empresa|negocio|local|tienda|supermercado|minimarket)(?:\s+\d+)?$/i.test(n)) {
    return true;
  }

  // 2. Relative phrases indicating lack of explicit name or keeping an unmentioned name
  if (/\b(?:mismo\s+nombre|el\s+mismo\s+nombre|sin\s+nombre|no\s+tiene\s+nombre|a[uú]n\s+no\s+tiene\s+nombre|todav[ií]a\s+no\s+tiene|por\s+definir|a\s+definir|manteniendo\s+el\s+mismo\s+nombre|mantener\s+el\s+mismo\s+nombre)\b/i.test(n)) {
    return true;
  }

  if (isConversationalPhraseOrFeedback(n)) return true;
  if (isActivityOrProductDescription(n)) return true;
  return false;
}

export function isOpinionOrAffirmationPhrase(str: string): boolean {
  if (!str || typeof str !== 'string') return false;
  const clean = str.trim().toLowerCase();

  // Delimitación y feedback conversacional
  if (isConversationalPhraseOrFeedback(clean)) return true;

  // Affirmations & agreement standalone
  if (/^(?:sí\s+procede|si\s+procede|procede|proceder|sí|si|dale|adelante|hazlo|hazlos|hazlas|créalos|crealos|créalas|crealas|genera|generar|comenzar|empieza|inicia|vamos|ok|vale|perfecto|de acuerdo|listo|me gusta|me parece bien|me gusta la idea|me encanta|me encanta la idea|buena idea|excelente idea|buena propuesta|está genial|esta genial|está bien|esta bien|está excelente|esta excelente|está perfecto|esta perfecto|genial|brutal|excelente|yes|yeah|yep|yup|sure|go ahead|do it|okay|agreed|done|ready)$/i.test(clean)) {
    return true;
  }

  // Expressions of approval, liking, agreement or praise
  if (/\b(?:me\s+gusta|me\s+gustan|me\s+gustar[íi]a|me\s+parece|me\s+encanta|me\s+encantan|me\s+agrada|me\s+cuadra|me\s+convence|me\s+sirve|me\s+late|me\s+fascina|estoy\s+de\s+acuerdo|buena\s+idea|excelente\s+idea|buena\s+propuesta|excelente\s+propuesta|gran\s+idea|as[íi]\s+est[aá]|as[íi]\s+mismo|as[íi]\s+me\s+gusta|eso\s+es|eso\s+mismo|eso\s+quiero|eso\s+me\s+gusta|est[aá]\s+genial|est[aá]\s+bien|est[aá]\s+excelente|est[aá]\s+perfecto|qued[oó]\s+genial|qued[oó]\s+bien|i\s+like|i\s+love|sounds\s+good|sounds\s+great|looks\s+good|looks\s+great|good\s+idea|great\s+idea|i\s+agree|that\s+works)\b/i.test(clean)) {
    return true;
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

  // 0.2 Palabras de diseño o propuesta que no son nombres de marca
  if (/\b(?:idea|ideas|propuesta|propuestas|concepto|conceptos|diseño|diseños|diseno|disenos|boceto|bocetos|estilo|estilos|opci[oó]n|opciones|sugerencia|sugerencias|alternativa|alternativas|ejemplo|ejemplos|muestra|muestras|referencia|referencias|paleta|paletas|color|colores)\b/i.test(clean)) {
    if (!/(?:se\s+llama|se\s+llame|nombre\s+es|marca\s+es|nombre\s*[:=]|marca\s*[:=]|called|named|name\s+is|brand\s+is)\s+/i.test(clean)) {
      return true;
    }
  }

  // 1. Colores y tonalidades (ES / EN)
  const colorKeywords = /\b(rojo|roja|rojos|rojas|azul|azules|verde|verdes|amarillo|amarilla|amarillos|dorado|dorada|dorados|negro|negra|negros|blanco|blanca|blancos|morado|morada|purpura|púrpura|fucsia|magenta|rosa|rosado|rosada|turquesa|cyan|cian|naranja|marron|marrón|cafe|café|gris|plomo|plateado|plateada|c[aá]lido|frio|frío|red|blue|green|yellow|gold|golden|black|white|purple|violet|pink|fuchsia|turquoise|cyan|orange|brown|gray|grey|silver|dark|light|warm|cold|cool|navy)\b/i;
  if (colorKeywords.test(clean)) return true;

  // 2. Directivas y verbos de diseño (ES / EN)
  const directiveKeywords = /\b(puede\s+ser|podria\s+ser|podr[íi]a\s+ser|quisiera|me\s+gustar[íi]a|quiero\s+que|hazlo|hazla|ponle|pon|agrega|agr[ée]gale|cambia|c[aá]mbiale|modifica|quita|qu[íi]tale|elimina|deja|d[ée]jalo|diseña|diseñame|crea|haz|hazme|ajusta|ajústale|can\s+it\s+be|could\s+it\s+be|i\s+would\s+like|i\s+want|make\s+it|put|add|change|modify|remove|delete|eliminate|leave|keep|design|design\s+me|create|create\s+me|make|make\s+me|adjust|tweak)\b/i;
  if (directiveKeywords.test(clean)) return true;

  // 3. Estilos, tonos, ambientes y adjetivos descriptivos de diseño (ES / EN)
  const styleKeywords = /\b(c[aá]lido|c[aá]lida|festiv[oa]|alegre|sobri[oa]|elegante|modern[oa]|vintage|retro|minimalista|llamativ[oa]|juvenil|corporativ[oa]|profesional|creativ[oa]|r[uú]stic[oa]|urban[oa]|premium|lujos[oa]|tradicional|navideñ[oa]|veranieg[oa]|otoñal|primaveral|nocturn[oa]|diurn[oa]|comercial|promocional|evento|reinauguraci[oó]n|inauguraci[oó]n|apertura|aniversario|warm|festive|joyful|sober|elegant|modern|vintage|retro|minimalist|striking|eye-catching|bold|youthful|corporate|professional|creative|rustic|urban|premium|luxury|traditional|christmas|summer|autumn|spring|night|day|commercial|promotional|event|grand\s+opening|opening|anniversary)\b/i;
  if (styleKeywords.test(clean)) return true;

  // 4. Frases que empiezan por palabras de requerimiento vago (ES / EN)
  if (/^(?:algo|alg[uú]n|alguna|algunos|algunas|otro|otra|otros|otras|m[aá]s|menos|tipo|estilo|tono|vibra|something|any|some|other|another|more|less|kind\s+of|type\s+of|style|tone|vibe)\b/i.test(clean)) return true;

  return false;
}

export function isGreetingOrSmallTalk(str: string): boolean {
  if (!str || typeof str !== 'string') return false;
  const clean = str.trim().toLowerCase().replace(/[¡!¿?,.:;]+$/g, '').trim();

  // Saludos exactos o frases de saludo típicas
  if (/^(?:hola|holaa+|holas|holi|holis|alo|aló|buenas|buenos|buen|buenos\s+dias|buenos\s+días|buen\s+dia|buen\s+día|buenas\s+tardes|buenas\s+noches|saludos|que\s+tal|qué\s+tal|epale|épale|epa|que\s+mas|qué\s+más|que\s+hubo|que\s+onda|hi|hello|hey|heyy+|howdy|good\s+morning|good\s+afternoon|good\s+evening|greetings)\b/i.test(clean)) {
    if (/^(?:hola|holaa+|holas|holi|holis|alo|aló|buenas|buenos\s+dias|buenos\s+días|buen\s+dia|buen\s+día|buenas\s+tardes|buenas\s+noches|saludos|que\s+tal|qué\s+tal|epale|épale|epa|que\s+mas|qué\s+más|hi|hello|hey)(\s+(?:futura|amiga|amigo|equipo|chicos|directora|a\s+todos|como\s+estas|cómo\s+estás|como\s+va|cómo\s+va|there))?$/i.test(clean)) {
      return true;
    }
  }

  // Cortesías, despedidas, charla breve
  if (/^(?:gracias|muchas\s+gracias|mil\s+gracias|de\s+nada|por\s+favor|ok|okay|vale|listo|entendido|perfecto|bien|muy\s+bien|todo\s+bien|excelente|genial|adios|adiós|chao|hasta\s+luego|nos\s+vemos|thanks|thank\s+you|please|bye|goodbye)$/i.test(clean)) {
    return true;
  }

  // Preguntas informativas o de ayuda básica sobre el bot
  if (/^(?:quien\s+eres|quién\s+eres|que\s+eres|qué\s+eres|como\s+funciona|cómo\s+funciona|que\s+haces|qué\s+haces|ayuda|help|info|informacion|información|menu|menú)$/i.test(clean)) {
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

  // 3. Consultas informativas y reflexivas de negocio, dudas, clientes o vida cotidiana
  if (/\b(?:tengo\s+una\s+duda|tengo\s+preguntas|quiero\s+saber|necesito\s+informaci[oó]n|dame\s+un\s+consejo|qu[eé]\s+opinas|qu[eé]\s+me\s+recomiendas|c[oó]mo\s+lo\s+ves|qu[eé]\s+sugieres|hablemos\s+de|te\s+cuento|mis\s+clientes|mi\s+experiencia|en\s+mi\s+ciudad|la\s+gente|el\s+mercado|la\s+econom[ií]a|filosof[ií]a|sociedad|por\s+qu[eé]|para\s+qu[eé]|cu[aá]nto\s+cuesta|cu[aá]l\s+es\s+el\s+precio|qu[eé]\s+planes\s+tienen)\b/i.test(clean)) {
    return true;
  }

  // 4. Frases que inician con verbos conversacionales de interacción
  if (/^(?:cu[eé]ntame|dime|expl[ií]came|h[aá]blame|ay[uú]dame|acons[eé]jame|ases[oó]rame|plat[ií]came|mira|oye|sabes|conoces)\b/i.test(clean)) {
    return true;
  }

  return false;
}

// Extractor robusto de nombre de marca cuando el cliente lo declara en el chat (Bilingüe ES / EN)
export function extractDeclaredBrandFromInput(text: string): string {
  if (!text || typeof text !== 'string') return '';
  const raw = parseExplicitDesignCommands(text).cleanedText || text.trim();

  // 0. Preguntas o signos de interrogación NUNCA son nombres de marca
  if (raw.includes('?') || raw.includes('¿')) {
    return '';
  }

  // 0A. Delimitación conversacional, feedback o cierres (ej: "solo eso", "nada más", "eso es todo") NUNCA son nombres de marca
  if (isConversationalPhraseOrFeedback(raw) || isPlaceholderBrand(raw)) {
    return '';
  }

  // 0B. Frases que inician por conjunciones, interrogativas, preposiciones o adverbios de límite NUNCA son nombres de marca
  if (/^(?:y|e|o|u|pero|si|que|qué|cual|cuál|cuáles|quién|quien|cómo|como|dónde|donde|cuándo|cuando|por\s+qué|porque|de|del|en|con|por|para|a|al|los|las|el|la|un|una|solo|solamente|nada|ningún|ningun|ninguna|así|asi)\b/i.test(raw)) {
    return '';
  }

  // 0C. Si el mensaje es un saludo, cortesía o consulta informativa/conversacional, NUNCA es nombre de marca
  if (isGreetingOrSmallTalk(raw) || isConversationalOrInformativeQuery(raw)) {
    return '';
  }

  // 0D. PRIORIDAD ABSOLUTA: Negación y corrección de marca explícita (ES / EN)
  // "Mi marca no es Maryolis, es Reparaciones Salazar"
  // "No es Maryolis, es Reparaciones Salazar"
  // "No se llama Maryolis, se llama Reparaciones Salazar"
  // "No es Maryolis sino Reparaciones Salazar"
  const negMatch = raw.match(/(?:(?:mi\s+(?:marca|negocio|empresa)\s+|el\s+nombre\s+)?no\s+(?:es|se\s+llama)\s+[^,.\n;]+?(?:,|\s+sino\s+que\s+es|\s+sino\s+es|\s+sino|\s+es|\s+se\s+llama|\s+it\s+is|\s+it's)\s+)(.+)/i);
  if (negMatch && negMatch[1]) {
    let candidate = negMatch[1].trim().replace(/["'»«]/g, '');
    const stopWords = /\s+(?:y\s+quiero|quiero|y\s+prefiero|prefiero|y\s+que|que\s+tenga|algo\s+m[aá]s|es\s+de|y\s+es|que\s+es|dedicad[ao]|con\s+colores|y\s+colores|en\s+colores|para\s+el|para\s+mi|y\s+necesito|necesito|y\s+nos\s+dedicamos|nos\s+dedicamos|y\s+hacemos|hacemos|y\s+vendemos|vendemos)\b.*/i;
    candidate = candidate.replace(stopWords, '').trim();
    candidate = candidate.replace(/^(a|an|the|of|for|in|on|by|de|en|por)\s+/i, '').trim();
    if (candidate.length >= 2 && !/^(un|una|el|la|los|las|de|mi)$/i.test(candidate) && !isConversationalPhraseOrFeedback(candidate) && !isPlaceholderBrand(candidate)) {
      return candidate.toUpperCase();
    }
  }

  // 0E. Desambiguación: "Maryolis es mi nombre personal, la marca es Reparaciones Salazar"
  const disambigMatch = raw.match(/(?:[a-záéíóúñ]+)\s+es\s+mi\s+nombre(?: personal)?(?:,|\s+pero|\s+y)?\s+(?:mi\s+marca|la\s+marca|el\s+negocio|mi\s+negocio|se\s+llama|el\s+nombre)\s+(?:es\s+|se\s+llama\s+)?(.+)/i);
  if (disambigMatch && disambigMatch[1]) {
    let candidate = disambigMatch[1].trim().replace(/["'»«]/g, '');
    const stopWords = /\s+(?:y\s+quiero|quiero|y\s+prefiero|prefiero|y\s+que|que\s+tenga|algo\s+m[aá]s|es\s+de|y\s+es|que\s+es|dedicad[ao]|con\s+colores|y\s+colores|en\s+colores|para\s+el|para\s+mi|y\s+necesito|necesito)\b.*/i;
    candidate = candidate.replace(stopWords, '').trim();
    candidate = candidate.replace(/^(a|an|the|of|for|in|on|by|de|en|por)\s+/i, '').trim();
    if (candidate.length >= 2 && !isConversationalPhraseOrFeedback(candidate) && !isPlaceholderBrand(candidate)) {
      return candidate.toUpperCase();
    }
  }

  // Si el mensaje completo es una opinión, descripción de actividad o instrucción de diseño, no es nombre de marca
  if (isOpinionOrAffirmationPhrase(raw) || isActivityOrProductDescription(raw) || isDesignFeedbackOrInstruction(raw) || isConversationalPhraseOrFeedback(raw) || isPlaceholderBrand(raw)) {
    return '';
  }

  const patterns = [
    // Español: "que se llame batidos d'chill", "se llama coldent", "se llame coldent", "quiero que se llame coldent"
    /(?:(?:quiero\s+que\s+|y\s+que\s+|que\s+)?(?:se\s+llame|se\s+llama|se\s+llamar[aá]|le\s+pondr[eé]|llamado|llamada|ponle(?:\s+de\s+nombre)?))\s+[:"']?([^,\.\n]+)/i,
    // Inglés: "i want it to be called coldent", "call it coldent", "named coldent", "it's called coldent"
    /(?:(?:i\s+want\s+it\s+to\s+be\s+called|call\s+it|named|called|it's\s+called|it\s+is\s+called|will\s+be\s+called))\s+[:"']?([^,\.\n]+)/i,
    // Español: "ok de nombre va a llevar coldent", "de nombre va a ser coldent", "va a llevar de nombre coldent"
    /(?:(?:ok\s+|bueno\s+|listo\s+)?(?:de\s+nombre\s+(?:va\s+a\s+(?:llevar|ser|tener)|es|ser[aá]|le\s+pondr[eé]|se\s+llama)|va\s+a\s+llevar\s+(?:de\s+nombre|por\s+nombre)?))\s+[:"']?([^,\.\n]+)/i,
    // Español: "el nombre de mi negocio se llama...", "el nombre es...", "el nombre será...", "el nombre va a ser..."
    /(?:el\s+nombre\s+(?:de\s+(?:mi\s+|la\s+)?(?:marca|negocio|empresa|proyecto|tienda|local|emprendimiento|producto)\s+)?(?:se\s+llama|es|ser[aá]|va\s+a\s+ser))\s+[:"']?([^,\.\n]+)/i,
    // Inglés: "the name of my business is...", "the name is...", "brand name is..."
    /(?:the\s+name\s+(?:of\s+(?:my\s+|the\s+)?(?:brand|business|company|project|store|shop|startup|product)\s+)?(?:is|will\s+be))\s+[:"']?([^,\.\n]+)/i,
    // Español: "mi marca se llama coldent"
    /(?:(?:mi|nuestra)\s+(?:marca|negocio|empresa|proyecto|tienda|local|cl[íi]nica|consultorio|firma|bufete|despacho|agencia|emprendimiento|producto)\s+(?:se\s+llama|es|ser[aá]))\s+[:"']?([^,\.\n]+)/i,
    // Inglés: "my brand is called coldent", "our company is coldent"
    /(?:(?:my|our)\s+(?:brand|business|company|project|store|shop|clinic|firm|agency|startup|product)\s+(?:is\s+called|is|will\s+be))\s+[:"']?([^,\.\n]+)/i,
    // Español & Inglés: "cambiar el nombre a coldent", "change the name to coldent"
    /(?:(?:cambia|cambiar|cambio)\s+(?:el\s+nombre\s+(?:a|por)|de\s+nombre\s+a)|(?:el\s+)?nuevo\s+nombre\s+(?:es|ser[aá])|change\s+(?:the\s+)?name\s+to|(?:the\s+)?new\s+name\s+is)\s+[:"']?([^,\.\n]+)/i,
    // "nombre: coldent", "marca: coldent", "brand: coldent", "name: coldent"
    /(?:nombre\s*[:=]|marca\s*[:=]|negocio\s*[:=]|empresa\s*[:=]|brand\s*[:=]|name\s*[:=]|business\s*[:=]|company\s*[:=])\s*["']?([^,\.\n]+)/i,
    // Español & Inglés: "quiero crear la marca coldent", "i want to create the brand coldent"
    /(?:quiero\s+(?:crear|diseñar)\s+(?:la\s+marca|el\s+logo\s+de|para\s+la\s+marca)?|i\s+want\s+to\s+(?:create|design)\s+(?:the\s+brand|the\s+logo\s+for|for\s+the\s+brand)?)\s+[:"']?([^,\.\n]+)/i,
    // Español: "me llamo Elena el sabor de elena", "me llamo Elena y mi marca es..."
    /(?:me\s+llamo\s+[a-záéíóúñ]+\s+(?:y\s+)?(?:mi\s+(?:marca|negocio|emprendimiento)\s+(?:es|se\s+llama)|el\s+nombre\s+(?:es|ser[aá])|es|se\s+llama)?\s+)([^,.\n]+)/i,
    // Español: "para el negocio/marca...", "para mi negocio..."
    /(?:para\s+(?:el\s+negocio|la\s+marca|mi\s+negocio|mi\s+marca)\s+(?:de\s+nombre\s+|llamado\s+|llamada\s+)?)([^,.\n]+)/i
  ];

  for (const pat of patterns) {
    const m = raw.match(pat);
    if (m && m[1]) {
      let candidate = m[1].trim().replace(/["'»«]/g, '');
      candidate = candidate.replace(/^(?:que\s+)?(?:se\s+llama|se\s+llame|se\s+llamar[aá]|el\s+nombre\s+(?:es|sea)?|mi\s+nombre\s+es|de\s+nombre\s+es|es|ser[aá]|llamado|llamada)\s+/i, '').trim();
      const stopWords = /\s+(?:y\s+quiero|quiero|y\s+prefiero|prefiero|y\s+que|que\s+tenga|algo\s+m[aá]s|es\s+de|y\s+es|que\s+es|dedicad[ao]|con\s+colores|y\s+colores|en\s+colores|para\s+el|para\s+mi|y\s+necesito|necesito|and\s+i\s+want|i\s+want|and\s+i\s+prefer|i\s+prefer|and\s+with|with\s+colors|in\s+colors|for\s+the|for\s+my|and\s+i\s+need|i\s+need)\b.*/i;
      candidate = candidate.replace(stopWords, '').trim();
      candidate = candidate.replace(/^(a|an|the|of|for|in|on|by|de|en|por)\s+/i, '').trim();
      if (
        candidate.length >= 2 && 
        !/^(un|una|el|la|los|las|de|mi|a|an|the|my|our|new|nuevo|nueva|logo|flyer|mockup|copy|desde 0|desde cero|from scratch|from zero|de batidos|hola|buenas|buenos|saludos|gracias|futura|solo eso|nada mas|nada más)$/i.test(candidate) && 
        !/^(?:de|desde|from)\s+/i.test(candidate) &&
        !isGreetingOrSmallTalk(candidate) &&
        !isOpinionOrAffirmationPhrase(candidate) && 
        !isActivityOrProductDescription(candidate) && 
        !isDesignFeedbackOrInstruction(candidate) &&
        !isConversationalPhraseOrFeedback(candidate) &&
        !isPlaceholderBrand(candidate)
      ) {
        return candidate.toUpperCase();
      }
    }
  }

  // Si el mensaje contiene verbos de acción creativa o palabras de entrega, NUNCA es un nombre propio
  if (/\b(?:crear|crea|diseñar|diseña|diseñame|hacer|hazme|haz|genera|generar|quiero|dame|sacar|producir|ver|redactar|ajustar|flyer|flyers|volante|afiche|poster|mockup|mockups|logo|logos|logotipo|logotipos|copy|copys|create|design|make|generate|produce|write|adjust|leaflets?|posters?|captions?)\b/i.test(raw)) {
    if (!/(?:se\s+llame|se\s+llama|nombre\s+es|marca\s+es|nombre\s*[:=]|marca\s*[:=]|called|named|name\s+is|brand\s+is|name\s*[:=]|brand\s*[:=])\s+/i.test(raw)) {
      return '';
    }
  }

  // Entrada directa de nombre propio (ej: "Batidos D'Chill", "Lewis Barber", "Burger Queen", "TechMax")
  // SOLO si NO es frase conversacional ni feedback, y tiene estructura de nombre comercial legítimo
  const words = raw.split(/\s+/);
  if (words.length >= 1 && words.length <= 4 && raw.length >= 3 && raw.length <= 35) {
    if (
      !isConversationalPhraseOrFeedback(raw) && 
      !isPlaceholderBrand(raw) && 
      !isDesignFeedbackOrInstruction(raw) && 
      !isActivityOrProductDescription(raw) && 
      !isOpinionOrAffirmationPhrase(raw) && 
      !isGreetingOrSmallTalk(raw) && 
      !isConversationalOrInformativeQuery(raw)
    ) {
      // Blacklist explícita de saludos, cortesías o palabras de sistema
      if (/^(?:hola|holaa+|holas|holi|holis|alo|aló|buenas|buenos|buen|buenos\s+dias|buenos\s+días|buen\s+dia|buen\s+día|buenas\s+tardes|buenas\s+noches|saludos|que\s+tal|qué\s+tal|epale|épale|epa|que\s+mas|qué\s+más|futura|gracias|muchas\s+gracias|usuario|cliente|admin|chat|prueba|test|amigo|amiga|si|sí|no|dale|ok|okay|menu|menú|inicio|home|start|help|ayuda|solo\s+eso|nada\s+m[aá]s|eso\s+es\s+todo|eso\s+ser[ií]a\s+todo|por\s+ahora|as[ií]\s+est[aá]\s+bien|tal\s+cual|d[eé]jalo\s+as[ií]|eso|esto|todo|ahora)$/i.test(raw.trim())) {
        return '';
      }
      const isSentenceOrVerb = /^(?:crear|crea|diseña|diseñar|haz|hacer|genera|generar|ver|redactar|sacar|dame|quiero|estoy|estamos|tengo|tenemos|vendo|vendemos|hago|hacemos|ofrezco|ofrecemos|en|de|con|por|para|a|al|del|el|la|los|las|un|una|unos|unas|es|son|ser|fue|era|hay|hubo|puede|podria|mi|mis|me|nos|te|le|les|se|yo|tu|tú|él|ella|ellos|ellas|nosotros|desde|algo|alg[uú]n|alguna|algunos|algunas|otro|otra|otros|otras|m[aá]s|menos|tipo|estilo|tono|vibra|y|e|o|u|pero|si|que|qué|cual|cuál|cuáles|quién|quien|cómo|como|dónde|donde|cuándo|cuando|por\s+qué|porque|cuentame|cuéntame|dime|explicame|explícame|hablame|háblame|ayudame|ayúdame|asesorame|asesórame|mira|oye|sabes|solo|solamente|nada|ninguno|ninguna|as[ií]|eso|esto|todo|create|design|make|generate|see|show|write|give|want|tell|who|what|how|where|when|i\s+am|i'm|we\s+are|we're|i\s+have|we\s+have|i\s+sell|we\s+sell|i\s+offer|we\s+offer|in|of|with|by|for|to|at|the|a|an|some|is|are|was|were|can|could|my|our|from|something|more|less|kind|style|just|only|nothing|that|this)\b/i.test(raw);
      if (!isSentenceOrVerb && !/\b(?:que|donde|cuando|como|porque|para|con|sobre|flyer|flyers|logo|logos|mockup|mockups|copy|copys|that|where|when|how|because|about|poster|posters|caption|captions|idea|propuesta|concepto|boceto|diseño|diseno|estilo|opcion|opción|sugerencia|color|colores|paleta|paletas|fuente|fuentes|letra|letras|tipograf[ií]a|tipografia|texto|textos|fondo|fondos|s[ií]mbolo|simbolo|icono|ícono|precio|precios|costo|costos|token|tokens|plan|planes|membres[ií]a|dame|otra|otro|otras|otros|cambia|cambiar|muestra|mu[eé]strame|solo|nada|eso|esto|todo|ahora)\b/i.test(raw)) {
        return raw.toUpperCase();
      }
    }
  }

  return '';
}

export interface DeliverableAsset {
  type: 'logos' | 'flyers' | 'products' | 'copys';
  brandName: string;
  brandId?: string;
  // Logos
  variations?: Array<{ id: string; name: string; imageUrl: string }>;
  selectedLogoUrl?: string;
  // Flyers
  flyerUrl?: string;
  /** Flyer limpio (sin logo) sobre el que se componen las capas de logo */
  baseFlyerUrl?: string;
  officialLogoUrl?: string;
  headline?: string;
  subtext?: string;
  // Mockups
  mockupUrl?: string;
  mockupType?: string;
  // Copys
  copyText?: string;
  // Intelligent Designer active commands
  appliedCommands?: string[];
  // State
  isSavedToVault?: boolean;
  savedAt?: string;
}

export interface TokenValidationRequest {
  taskType: 'logos' | 'flyers' | 'products' | 'copys';
  taskTitle: string;
  tokenCost: number;
  currentBalance: number;
  remainingBalance: number | '∞';
  brandName: string;
  strategicAdvice?: string;
  prompt: string;
  attachment?: string | null;
  isCorrection?: boolean;
  prevAssetUrl?: string;
  isConfirmed?: boolean;
}

export interface PendingTokenTask {
  type: 'logos' | 'flyers' | 'products' | 'copys';
  title: string;
  tokenCost: number;
  prompt: string;
  brandName: string;
  attachment?: string | null;
  isCorrection?: boolean;
  prevAssetUrl?: string;
  previewPalette?: Array<{ hex: string; name: string }>;
  strategicAdvice?: string;
}

export interface StudioMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  attachedImage?: string | null;
  deliverables?: DeliverableAsset;
  quickReplies?: Array<{ 
    label: string; 
    actionPrompt: string; 
    actionType?: 'logos' | 'flyers' | 'products' | 'copys';
  }>;
  isQuotaWarning?: boolean;
  activePalettePreview?: Array<{ hex: string; name: string }>;
  tokenValidationRequest?: TokenValidationRequest;
  audioUrl?: string;
  audioDurationSec?: number;
  spokenText?: string;
  isVoiceNote?: boolean;
}

export interface SavedChatSession {
  id: string;
  title: string;
  brandId?: string;
  brandName: string;
  createdAt: string;
  updatedAt: string;
  messages: StudioMessage[];
}

interface FuturaGeminiStudioProps {
  profile: UserProfile;
  projectsList: ProjectContext[];
  onUpdateProfile: (p: any) => void;
  setActiveTab: (tab: string) => void;
  initialPrompt?: string;
  onPromptConsumed?: () => void;
  initialGenerationType?: 'logos' | 'flyers' | 'products' | 'copys';
  initialBrandId?: string;
  initialLogoUrl?: string;
  initialFlyerData?: any;
  onToggleSidebar?: () => void;
  onOpenAuth?: (isRegister?: boolean) => void;
}

export default function FuturaGeminiStudio({
  profile,
  projectsList,
  onUpdateProfile,
  setActiveTab,
  initialPrompt,
  onPromptConsumed,
  initialGenerationType = 'logos',
  initialBrandId,
  initialLogoUrl,
  initialFlyerData,
  onToggleSidebar,
  onOpenAuth
}: FuturaGeminiStudioProps) {
  const userEmail = (auth.currentUser?.email || profile?.email || '').toLowerCase().trim();
  const isMaster = userEmail === 'heczaroficial@gmail.com' || Boolean(profile?.roles?.includes('Administrador Principal'));
  const credits = isMaster ? 999999 : (profile?.credits ?? 0);
  const isGuest = !auth.currentUser || auth.currentUser.isAnonymous;
  const hasFreeEmailTrial = !isGuest && !isMaster && !profile?.isPremium && !profile?.trialUsed && Boolean(userEmail);

  const markFreeEmailTrialConsumed = () => {
    if (!hasFreeEmailTrial) return;
    onUpdateProfile({
      ...profile,
      trialUsed: true,
      trialChannel: 'WEB',
      trialUsedAt: new Date().toISOString()
    });
  };

  const buildRegistrationRequiredMsg = (taskTitle: string, brandLabel: string): StudioMessage => ({
    id: `auth_trial_${Date.now()}`,
    role: 'assistant',
    text: cleanFuturaText(
      `### 🎁 Registra tu correo para generar tu Prueba Gratuita\n\n` +
      `Para producir **${taskTitle}** en pantalla ahora mismo sin costo, solo registra tu correo gratis en FUTURA.\n\n` +
      `✨ **Qué recibes al registrar tu correo:**\n` +
      `* **1 diseño completo gratis en pantalla** (logo, flyer o producto personalizado).\n` +
      `* Incluye una marca de agua discreta (\`futuraia\`) en la esquina inferior derecha.\n` +
      `* Acceso inmediato para probar la plataforma sin pagar por adelantado.`
    ),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    quickReplies: [
      { label: '🎁 Registrar Correo y Generar Gratis', actionPrompt: '__OPEN_AUTH_REGISTER__' },
      { label: '🔑 Ya tengo cuenta · Iniciar Sesión', actionPrompt: '__OPEN_AUTH_LOGIN__' },
      { label: '✍️ Redactar Copy Gratis', actionPrompt: `Redactar copy de venta para ${brandLabel}` }
    ],
    isQuotaWarning: true
  });

  const buildMembershipRequiredMsg = (taskTitle: string, brandLabel: string, alreadyUsedTrial: boolean): StudioMessage => ({
    id: `val_insufficient_${Date.now()}`,
    role: 'assistant',
    text: cleanFuturaText(
      `### 👑 Activa tu Membresía para Seguir Generando en Alta Resolución\n\n` +
      (alreadyUsedTrial
        ? `Ya disfrutaste de tu **Prueba Gratuita por correo**. Para ejecutar **${taskTitle}** limpio, en máxima resolución y sin marca de agua \`futuraia\`, activa tu plan mensual:\n\n`
        : `Para ejecutar **${taskTitle}** necesitas saldo activo en tu plan:\n\n`) +
      `* **Membresía Pilot ($10/mes):** 25 diseños HD + 180 asesorías IA.\n` +
      `* **Membresía Pro ($22/mes):** 70 diseños 4K + Bóveda completa (Más Elegida).\n` +
      `* **Membresía Agency ($45/mes):** 150 diseños 8K multimarca.\n\n` +
      `💡 *¿Quieres algo especial?* Te lo genero directo 1 a 1 por WhatsApp (**+58 422-0596313**).`
    ),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    quickReplies: [
      { label: '👑 Activar Membresía ($10 · $22 · $45)', actionPrompt: '__VIEW_PLANS__' },
      { label: '✍️ Redactar Copy Gratis', actionPrompt: `Redactar copy de venta para ${brandLabel}` },
      { label: '📲 Diseño Especial Directo (WhatsApp)', actionPrompt: 'Quiero solicitar un diseño especial directo por WhatsApp' }
    ],
    isQuotaWarning: true
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  };

  // Active Brand state — Fricción cero: neutral si no se especificó initialBrandId
  const [selectedBrandId, setSelectedBrandId] = useState<string>(() => {
    if (initialBrandId) return initialBrandId;
    return 'new_brand';
  });

  const [showMigrationModal, setShowMigrationModal] = useState(false);
  const [isFlyerCatalogOpen, setIsFlyerCatalogOpen] = useState(false);
  const [isRechargeModalOpen, setIsRechargeModalOpen] = useState(false);

  const activeBrand = (selectedBrandId && selectedBrandId !== 'new_brand')
    ? (projectsList.find(p => p.id === selectedBrandId) || null)
    : null;

  // Drawer state (Saved Conversations & Designs Archive)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'chats' | 'designs'>('chats');
  const [savedSessions, setSavedSessions] = useState<SavedChatSession[]>(() => {
    try {
      const saved = localStorage.getItem('futura_gemini_saved_sessions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [currentSessionId, setCurrentSessionId] = useState<string>(() => `session_${Date.now()}`);

  // Speech & WhatsApp-style Voice Notes Engine (MediaRecorder + Gemini STT/TTS + Quota)
  const [isListening, setIsListening] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceRecordSeconds, setVoiceRecordSeconds] = useState(0);
  const [isTranscribingVoice, setIsTranscribingVoice] = useState(false);
  const [voiceAutoEnabled, setVoiceAutoEnabled] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const voiceChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const recordStartTimeRef = useRef<number>(0);
  const speechRecognitionRef = useRef<any>(null);
  const speechTranscriptRef = useRef<string>('');
  const voiceAudioCacheRef = useRef<Map<string, VoiceAudioSource>>(new Map());
  const guestSessionConsultsRef = useRef<number>(0);

  const activeTierKey = (profile?.activePlan || (profile?.isPremium ? 'pro' : 'free')).toLowerCase() as 'free' | 'pilot' | 'pro' | 'agency';
  const activeTierLimits = getLimits(activeTierKey);
  const dailyConsultsUsed = profile?.apiConsumption?.dailyConsultsUsed ?? 0;
  const dailyConsultsLimit = profile?.apiConsumption?.dailyConsultsLimit ?? activeTierLimits.dailyConsultsLimit;
  const dailyVoiceUsed = profile?.apiConsumption?.dailyVoiceUsed ?? 0;
  const dailyVoiceLimit = profile?.apiConsumption?.dailyVoiceLimit ?? activeTierLimits.dailyVoiceLimit;

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      try {
        speechRecognitionRef.current?.abort?.();
      } catch {}
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopSpeechRecognition = () => {
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.onend = null;
        speechRecognitionRef.current.onerror = null;
        speechRecognitionRef.current.stop?.();
      } catch {}
      speechRecognitionRef.current = null;
    }
  };

  const stopRecordingMediaTracks = () => {
    if (recordTimerRef.current) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    stopSpeechRecognition();
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
    setIsRecordingVoice(false);
    setVoiceRecordSeconds(0);
  };

  const encodeBlobToWavDataUrl = async (audioBlob: Blob): Promise<string> => {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return '';
    let ctx: AudioContext | null = null;
    try {
      ctx = new AudioCtx();
      const arrayBuf = await audioBlob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      const targetRate = 16000;
      const targetLength = Math.max(1, Math.ceil(decoded.duration * targetRate));
      const OfflineCtx = window.OfflineAudioContext || (window as any).webkitOfflineAudioContext;

      let monoSamples: Float32Array;
      if (OfflineCtx) {
        const offline = new OfflineCtx(1, targetLength, targetRate);
        const src = offline.createBufferSource();
        src.buffer = decoded;
        src.connect(offline.destination);
        src.start(0);
        const rendered = await offline.startRendering();
        monoSamples = rendered.getChannelData(0);
      } else {
        const raw = decoded.getChannelData(0);
        const ratio = decoded.sampleRate / targetRate;
        monoSamples = new Float32Array(targetLength);
        for (let i = 0; i < targetLength; i++) {
          monoSamples[i] = raw[Math.min(raw.length - 1, Math.floor(i * ratio))] || 0;
        }
      }

      const dataSize = monoSamples.length * 2;
      const wavBuffer = new ArrayBuffer(44 + dataSize);
      const view = new DataView(wavBuffer);
      const writeStr = (offset: number, s: string) => {
        for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
      };
      writeStr(0, 'RIFF');
      view.setUint32(4, 36 + dataSize, true);
      writeStr(8, 'WAVEfmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, targetRate, true);
      view.setUint32(28, targetRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      writeStr(36, 'data');
      view.setUint32(40, dataSize, true);

      let offset = 44;
      for (let i = 0; i < monoSamples.length; i++) {
        const sample = Math.max(-1, Math.min(1, monoSamples[i]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }

      const wavBlob = new Blob([wavBuffer], { type: 'audio/wav' });
      return await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.onerror = () => resolve('');
        reader.readAsDataURL(wavBlob);
      });
    } catch {
      return '';
    } finally {
      try {
        await ctx?.close?.();
      } catch {}
    }
  };

  const handleLegacyBrowserDictation = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      triggerToast('Activa el permiso de micrófono para grabar notas de voz o escribe tu mensaje.');
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'es-ES';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0]?.[0]?.transcript;
        if (transcript) {
          setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleCancelVoiceRecording = () => {
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      }
    } catch {}
    voiceChunksRef.current = [];
    stopRecordingMediaTracks();
  };

  const handleStartVoiceRecording = async () => {
    if (isRecordingVoice || isTranscribingVoice || isGenerating || isChatThinking) return;

    if (isGuest && !isMaster) {
      const regMsg = buildRegistrationRequiredMsg('Notas de Voz con FUTURA', activeBrand?.name || pendingBrandName || 'tu marca');
      setMessages((prev) => [...prev, regMsg]);
      return;
    }

    if (!isMaster && auth.currentUser?.uid) {
      try {
        await assertHasQuota(auth.currentUser.uid, Boolean(profile?.isPremium), 'voice', userEmail);
      } catch (qErr: any) {
        triggerToast(qErr?.message || 'Alcanzaste tu cuota de notas de voz de hoy.');
        const quotaNotice = buildMembershipRequiredMsg('Notas de Voz con IA', activeBrand?.name || 'tu marca', Boolean(profile?.trialUsed));
        setMessages((prev) => [...prev, quotaNotice]);
        return;
      }
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      handleLegacyBrowserDictation();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      voiceChunksRef.current = [];

      const candidateTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const chosenMime = candidateTypes.find((t) => MediaRecorder.isTypeSupported?.(t)) || '';
      const recorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          voiceChunksRef.current.push(ev.data);
        }
      };

      mediaRecorderRef.current = recorder;
      recordStartTimeRef.current = Date.now();
      speechTranscriptRef.current = '';
      setVoiceRecordSeconds(0);
      setIsRecordingVoice(true);

      // Respaldo paralelo con SpeechRecognition nativo del navegador cuando esté disponible
      try {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
          const rec = new SpeechRecognition();
          rec.lang = 'es-ES';
          rec.continuous = true;
          rec.interimResults = true;
          rec.onresult = (event: any) => {
            let full = '';
            for (let i = 0; i < event.results.length; i++) {
              const phrase = event.results[i]?.[0]?.transcript;
              if (phrase) full += (full ? ' ' : '') + phrase.trim();
            }
            if (full.trim()) {
              speechTranscriptRef.current = full.trim();
            }
          };
          rec.onerror = () => {};
          rec.onend = () => {};
          speechRecognitionRef.current = rec;
          rec.start();
        }
      } catch {}

      recordTimerRef.current = window.setInterval(() => {
        const secs = Math.floor((Date.now() - recordStartTimeRef.current) / 1000);
        setVoiceRecordSeconds(secs);
        if (secs >= 45) {
          handleStopAndSendVoiceNote();
        }
      }, 250);

      recorder.start(250);
    } catch {
      stopRecordingMediaTracks();
      handleLegacyBrowserDictation();
    }
  };

  const handleStopAndSendVoiceNote = () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === 'inactive') {
      stopRecordingMediaTracks();
      return;
    }

    const durationSec = Math.max(1, Math.round((Date.now() - recordStartTimeRef.current) / 1000));
    const mimeType = recorder.mimeType || 'audio/webm';
    const capturedBrowserSpeech = speechTranscriptRef.current.trim();
    stopSpeechRecognition();

    recorder.onstop = async () => {
      const blobs = [...voiceChunksRef.current];
      voiceChunksRef.current = [];
      const finalBrowserSpeech = (speechTranscriptRef.current || capturedBrowserSpeech).trim();
      speechTranscriptRef.current = '';
      stopRecordingMediaTracks();

      const audioBlob = new Blob(blobs, { type: mimeType });
      if (audioBlob.size < 400 && !finalBrowserSpeech) {
        triggerToast('La nota de voz fue muy corta. Intenta hablar al menos 1 segundo.');
        return;
      }

      const audioDataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.onerror = () => resolve('');
        reader.readAsDataURL(audioBlob);
      });

      if (!audioDataUrl && !finalBrowserSpeech) {
        triggerToast('No se pudo procesar el audio grabado.');
        return;
      }

      setIsTranscribingVoice(true);
      try {
        const wavSttDataUrl = audioBlob.size >= 400 ? await encodeBlobToWavDataUrl(audioBlob) : '';
        const sttPayload = wavSttDataUrl || audioDataUrl;
        const sttMime = wavSttDataUrl ? 'audio/wav' : mimeType;

        const stt = sttPayload
          ? await transcribeVoiceNoteClient(sttPayload, sttMime)
          : { ok: false, transcript: '', modelUsed: 'none' };

        const resolvedTranscript = (stt.ok && stt.transcript ? stt.transcript : finalBrowserSpeech).trim();
        if (!resolvedTranscript) {
          triggerToast('No pude entender el audio con claridad. Intenta hablar más cerca o escríbelo.');
          return;
        }
        if (!isMaster && auth.currentUser?.uid) {
          const trackVoice = await trackActionConsumption(auth.currentUser.uid, Boolean(profile?.isPremium), 'voice');
          if (trackVoice?.cons) {
            onUpdateProfile({ ...profile, apiConsumption: trackVoice.cons });
          }
        }
        setVoiceAutoEnabled(true);
        await handleSendMessage(resolvedTranscript, undefined, audioDataUrl ? {
          audioUrl: audioDataUrl,
          durationSec,
        } : undefined);
      } finally {
        setIsTranscribingVoice(false);
      }
    };

    try {
      recorder.stop();
    } catch {
      stopRecordingMediaTracks();
    }
  };

  const requestAssistantVoiceAudio = async (messageId: string, rawText: string): Promise<VoiceAudioSource | null> => {
    const cached = voiceAudioCacheRef.current.get(messageId);
    if (cached) return cached;

    if (isGuest && !isMaster) {
      const regMsg = buildRegistrationRequiredMsg('Escuchar respuestas de FUTURA con Voz IA', activeBrand?.name || 'tu marca');
      setMessages((prev) => [...prev, regMsg]);
      return null;
    }

    if (!isMaster && auth.currentUser?.uid) {
      try {
        await assertHasQuota(auth.currentUser.uid, Boolean(profile?.isPremium), 'voice', userEmail);
      } catch (qErr: any) {
        triggerToast(qErr?.message || 'Alcanzaste tu cuota de audios de hoy.');
        // Incluso al agotar cuota de servidor, no dejamos mudo: permitimos voz local del navegador
        return {
          spokenText: cleanFuturaText(rawText).slice(0, 320),
        };
      }
    }

    const ttsRes = await synthesizeFuturaVoiceClient(rawText);
    const source: VoiceAudioSource = {
      audioUrl: ttsRes.audioUrl,
      spokenText: ttsRes.spokenText,
    };
    voiceAudioCacheRef.current.set(messageId, source);

    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? { ...m, audioUrl: ttsRes.audioUrl || m.audioUrl, spokenText: ttsRes.spokenText }
          : m
      )
    );

    if (ttsRes.usedServerTts && !isMaster && auth.currentUser?.uid) {
      const tracked = await trackActionConsumption(auth.currentUser.uid, Boolean(profile?.isPremium), 'voice');
      if (tracked?.cons) {
        onUpdateProfile({ ...profile, apiConsumption: tracked.cons });
      }
    }

    return source;
  };

  // Event listener to reset to clean new conversation from sidebar or header
  useEffect(() => {
    const handleNewConv = () => {
      handleStartNewSession(null);
    };
    window.addEventListener('futura_new_conversation', handleNewConv);
    return () => window.removeEventListener('futura_new_conversation', handleNewConv);
  }, []);

  // Create initial welcome message
  const createWelcomeMessage = (brand?: ProjectContext | null, availableProjects: ProjectContext[] = projectsList): StudioMessage => {
    const cleanBrand = brand && brand.name && !isPlaceholderBrand(brand.name) 
      ? brand.name.trim() 
      : '';

    // Filtrar proyectos reales guardados en la Bóveda (excluyendo placeholders)
    const validSavedProjects = availableProjects.filter(p => 
      p.name && 
      p.name.trim().length >= 2 && 
      !isPlaceholderBrand(p.name)
    );

    let text = '';
    let quickReplies: Array<{ label: string; actionPrompt: string; actionType?: 'logos' | 'flyers' | 'products' | 'copys' }> = [];

    if (cleanBrand) {
      text = `¡Hola! Conectada con tu marca **${cleanBrand}**.\n\nAquí te acompaño en cada paso de tu evolución creativa: no solo creamos el material visual, sino que estructuramos la comunicación comercial y la estrategia para hacer crecer a **${cleanBrand}**.\n\nToda la asesoría y redacción de copys son **100% gratuitas**. ¿Qué activo o estrategia desarrollamos hoy para ${cleanBrand}?`;
      quickReplies = [
        { label: '🎨 Logotipo Oficial', actionPrompt: `Diseñar logotipo oficial para ${cleanBrand}`, actionType: 'logos' },
        { label: '🚀 Flyer Comercial', actionPrompt: `Crear un flyer publicitario comercial para ${cleanBrand}`, actionType: 'flyers' },
        { label: '📦 Mockup / Producto', actionPrompt: `Generar un producto personalizado comercial con la marca ${cleanBrand}`, actionType: 'products' },
        { label: '💡 Estrategia de Marca', actionPrompt: `Quiero una estrategia de marketing y posicionamiento para ${cleanBrand}` },
        { label: '👑 Ver Membresías', actionPrompt: `Quiero ver los planes y membresías disponibles para potenciar a ${cleanBrand}` }
      ];
    } else if (validSavedProjects.length > 0) {
      text = `¡Hola! Tienes **${validSavedProjects.length} marcas** en tu Bóveda. Te acompaño en la estrategia y evolución de cada una. La asesoría y redacción de copys son **100% gratuitas**.\n\n¿Con cuál deseas trabajar hoy o prefieres crear una nueva?`;
      quickReplies = [
        ...validSavedProjects.slice(0, 2).map(p => ({
          label: `📁 ${p.name}`,
          actionPrompt: `Quiero trabajar con mi marca ${p.name}`
        })),
        { label: '✨ Nueva Marca', actionPrompt: 'Quiero crear una nueva marca desde cero' },
        { label: '🎁 Muestra de Cortesía', actionPrompt: 'Quiero solicitar una muestra de diseño para mi negocio' },
        { label: '👑 Planes y Membresías', actionPrompt: 'Quiero ver los planes y membresías disponibles' }
      ];
    } else {
      const trialBanner = isGuest
        ? `Si registras tu correo gratis aquí mismo, recibes **1 Prueba Gratuita completa en pantalla** 🎁 (con marca de agua discreta \`futuraia\` en la esquina).\n\n`
        : hasFreeEmailTrial
          ? `Tienes **1 Prueba Gratuita activa** con tu correo registrado 🎁: pídele tu logo, flyer o producto ahora y lo generamos en pantalla al instante.\n\n`
          : '';
      text = `¡Hola! Te doy la bienvenida a **FUTURA**, tu consultora estratégica y suite de diseño con Inteligencia Artificial.\n\n${trialBanner}Aquí no solo generamos gráficos: **te acompañamos en todo el proceso creativo y comercial** para definir la identidad, los colores y el mensaje que harán destacar tu negocio.\n\nPara empezar:\n1️⃣ ¿Cuál es tu nombre?\n2️⃣ ¿Cómo se llama tu marca o de qué se trata tu proyecto?\n\n*(También puedes subir tu logotipo o boceto con el botón **+**).*`;
      quickReplies = [
        ...(isGuest ? [{ label: '🎁 Registrar Correo (1 Diseño Gratis)', actionPrompt: '__OPEN_AUTH_REGISTER__' }] : []),
        { label: '🎨 Diseñar mi Logotipo', actionPrompt: 'Quiero diseñar el logotipo oficial para mi marca', actionType: 'logos' },
        { label: '🚀 Crear Flyer Comercial', actionPrompt: 'Quiero crear un flyer publicitario comercial para mi negocio', actionType: 'flyers' },
        { label: '👑 Ver Planes y Membresías', actionPrompt: 'Quiero conocer los planes y membresías de FUTURA para mi negocio' }
      ];
    }

    return {
      id: `msg_welcome_${Date.now()}`,
      role: 'assistant',
      text: cleanFuturaText(text),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      quickReplies
    };
  };

  // Chat messages
  const [messages, setMessages] = useState<StudioMessage[]>(() => [
    createWelcomeMessage(activeBrand, projectsList)
  ]);

  // Contextual briefing state
  const [briefingTarget, setBriefingTarget] = useState<'logos' | 'flyers' | 'products' | 'copys'>('logos');
  const [pendingBrandName, setPendingBrandName] = useState<string>(
    activeBrand?.name && !isPlaceholderBrand(activeBrand.name) ? activeBrand.name : ''
  );
  const [correctingDeliverableId, setCorrectingDeliverableId] = useState<string | null>(null);
  const [flyerCorrectionInput, setFlyerCorrectionInput] = useState<string>('');
  const [correctingMockupId, setCorrectingMockupId] = useState<string | null>(null);
  const [mockupCorrectionInput, setMockupCorrectionInput] = useState<string>('');
  const [pendingTokenTask, setPendingTokenTask] = useState<PendingTokenTask | null>(null);

  // ──────────────────────────────────────────────────────────────────────────
  // LIVE BRAND REQUIREMENTS (FICHA ESTRATÉGICA DE MARKETING EN VIVO 360°)
  // ──────────────────────────────────────────────────────────────────────────
  const [isDockOpen, setIsDockOpen] = useState<boolean>(false);

  const [brandRequirements, setBrandRequirements] = useState<BrandRequirementsData>(() => {
    const bName = (activeBrand?.name && !isPlaceholderBrand(activeBrand.name))
      ? activeBrand.name.trim()
      : '';
    const bNiche = activeBrand?.description || '';
    const bStyle = activeBrand?.brandGuidelines?.tone || 'Minimalista';
    const bPalette = (activeBrand?.brandGuidelines?.primaryColor)
      ? [
          { hex: activeBrand.brandGuidelines.primaryColor, name: 'Color Primario' },
          { hex: activeBrand.brandGuidelines.secondaryColor || '#ffffff', name: 'Color Secundario' }
        ]
      : (bName || bNiche ? deriveNichePalette(bName, bNiche) : []);

    return {
      brandName: bName,
      niche: bNiche,
      targetAudience: '',
      visualStyle: bStyle,
      palette: bPalette,
      valueProposition: '',
      legalRif: activeBrand?.legalRif || '',
      prefersNoLogo: Boolean(activeBrand?.prefersNoLogo),
      marketingInsight: bNiche
        ? `Para el sector de ${bNiche}, una identidad visual equilibrada y memorable aumentará la retención de clientes.`
        : 'Conversa con FUTURA o ingresa aquí los datos de tu marca para estructurar su identidad comercial.'
    };
  });

  const [isSavingRequirements, setIsSavingRequirements] = useState(false);

  // Sync brandRequirements when active brand changes
  useEffect(() => {
    if (selectedBrandId === 'new_brand' || !activeBrand) {
      setBrandRequirements({
        brandName: pendingBrandName || '',
        niche: '',
        targetAudience: '',
        visualStyle: 'Minimalista',
        palette: [],
        valueProposition: '',
        legalRif: '',
        prefersNoLogo: false,
        marketingInsight: 'Conversa con FUTURA o ingresa aquí los datos de tu marca para estructurar su identidad comercial.'
      });
    } else {
      const bName = activeBrand.name && !isPlaceholderBrand(activeBrand.name)
        ? activeBrand.name.trim()
        : '';
      const bNiche = activeBrand.description || '';
      setBrandRequirements({
        brandName: bName,
        niche: bNiche,
        targetAudience: '',
        visualStyle: activeBrand.brandGuidelines?.tone || 'Minimalista',
        palette: activeBrand.brandGuidelines?.primaryColor
          ? [
              { hex: activeBrand.brandGuidelines.primaryColor, name: 'Color Primario' },
              { hex: activeBrand.brandGuidelines.secondaryColor || '#ffffff', name: 'Color Secundario' }
            ]
          : deriveNichePalette(bName, bNiche),
        valueProposition: '',
        legalRif: activeBrand.legalRif || '',
        prefersNoLogo: Boolean(activeBrand.prefersNoLogo),
        marketingInsight: bNiche
          ? `Optimizando la presencia y materiales visuales para ${bName || 'tu marca'} en el nicho de ${activeBrand.description}.`
          : `Diseñando activos estratégicos para ${bName || 'tu marca'}.`
      });
    }
  }, [selectedBrandId, activeBrand?.id]);

  // Save Brand Requirements to Vault
  const handleSaveBrandRequirementsToVault = async () => {
    const nameToSave = brandRequirements.brandName.trim();
    if (!nameToSave) {
      alert("Por favor ingresa un nombre para la marca antes de guardar.");
      return;
    }

    setIsSavingRequirements(true);
    try {
      let targetBrandId = activeBrand?.id;
      const cleanRif = brandRequirements.legalRif?.trim().toUpperCase() || '';

      if (!targetBrandId) {
        const docRef = await addDoc(collection(db, 'projects'), {
          name: nameToSave,
          description: brandRequirements.niche || 'Marca creada desde el Hub Conversacional FUTURA',
          legalRif: cleanRif,
          logos: [],
          savedFlyers: [],
          savedMockups: [],
          methodology: 'SPE',
          brandGuidelines: {
            primaryColor: brandRequirements.palette[0]?.hex || '#1E3A8A',
            secondaryColor: brandRequirements.palette[1]?.hex || '#EAB308',
            tone: brandRequirements.visualStyle || 'Minimalista'
          },
          ownerId: auth.currentUser?.uid || profile?.id || 'guest',
          prefersNoLogo: Boolean(brandRequirements.prefersNoLogo),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        setSelectedBrandId(docRef.id);
      } else {
        await updateDoc(doc(db, 'projects', targetBrandId), {
          name: nameToSave,
          description: brandRequirements.niche || activeBrand?.description || '',
          legalRif: cleanRif,
          prefersNoLogo: Boolean(brandRequirements.prefersNoLogo),
          brandGuidelines: {
            primaryColor: brandRequirements.palette[0]?.hex || '#1E3A8A',
            secondaryColor: brandRequirements.palette[1]?.hex || '#EAB308',
            tone: brandRequirements.visualStyle || 'Minimalista'
          },
          updatedAt: serverTimestamp()
        });
        if (activeBrand) {
          activeBrand.name = nameToSave;
          activeBrand.description = brandRequirements.niche || activeBrand.description;
          activeBrand.legalRif = cleanRif;
          activeBrand.prefersNoLogo = Boolean(brandRequirements.prefersNoLogo);
        }
      }
      alert(`¡Ficha de marca guardada exitosamente en tu Bóveda!`);
    } catch (err: any) {
      console.error("Error saving brand requirements to vault:", err);
      alert(`No se pudo guardar la ficha: ${err.message || 'Error desconocido'}`);
    } finally {
      setIsSavingRequirements(false);
    }
  };

  // Cargar archivo de logotipo oficial (Manera 1 de Paso 1)
  const handleUploadLogoFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      if (!dataUrl) return;

      const brandTarget = pendingBrandName || activeBrand?.name || brandRequirements.brandName || 'tu marca';
      const updatedLogos = [dataUrl, ...(activeBrand?.logos?.filter(l => l !== dataUrl) || [])];

      if (activeBrand) {
        activeBrand.logos = updatedLogos;
        activeBrand.prefersNoLogo = false;
      }

      setBrandRequirements(prev => ({ ...prev, prefersNoLogo: false }));

      if (activeBrand?.id) {
        try {
          await updateDoc(doc(db, 'projects', activeBrand.id), {
            logos: updatedLogos,
            prefersNoLogo: false,
            updatedAt: serverTimestamp()
          });
        } catch (e) {
          console.warn("Could not save uploaded logo to brand in firestore:", e);
        }
      }

      const uploadConfirmMsg: StudioMessage = {
        id: `asst_logo_upload_${Date.now()}`,
        role: 'assistant',
        text: cleanFuturaText(
          `✨ **¡Logotipo Registrado con Éxito en tu Bóveda de Marca!** 🎨\n\n` +
          `He guardado el logo oficial de **${brandTarget}** en tu bóveda en la nube.\n\n` +
          `A partir de este momento, todos tus **Flyers Comerciales 8K** y **Producto Personalizado** saldrán automáticamente según este logo integrado en la cabecera y respetando tus colores de marca.\n\n` +
          `📸 **Siguiente paso:** Puedes decirme qué oferta o producto deseas promocionar hoy (o adjuntar fotos de tus productos reales).`
        ),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, uploadConfirmMsg]);
    };
    reader.readAsDataURL(file);
  };

  // Alternar preferencia de avanzar sin logo (Manera 2 Opción B)
  const handleTogglePrefersNoLogo = async (prefersNoLogo: boolean) => {
    setBrandRequirements(prev => ({ ...prev, prefersNoLogo }));
    if (activeBrand) {
      activeBrand.prefersNoLogo = prefersNoLogo;
    }

    if (activeBrand?.id) {
      try {
        await updateDoc(doc(db, 'projects', activeBrand.id), {
          prefersNoLogo,
          updatedAt: serverTimestamp()
        });
      } catch (e) {
        console.warn("Could not sync prefersNoLogo in firestore:", e);
      }
    }

    const brandTarget = pendingBrandName || activeBrand?.name || brandRequirements.brandName || 'tu marca';

    if (prefersNoLogo) {
      const noLogoNotice: StudioMessage = {
        id: `asst_toggle_no_logo_${Date.now()}`,
        role: 'assistant',
        text: cleanFuturaText(
          `🚀 **¡Modalidad Sin Logotipo Activada!** ✨\n\n` +
          `Hemos configurado **${brandTarget}** para avanzar directamente sin exigir isotipo. Tus Flyers Comerciales y Producto Personalizado se diseñarán resaltando el nombre comercial en tipografía publicitaria de alto impacto en cabecera.\n\n` +
          `📢 **¿Qué promoción o producto deseas anunciar hoy?**`
        ),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, noLogoNotice]);
    } else {
      const withLogoNotice: StudioMessage = {
        id: `asst_toggle_with_logo_${Date.now()}`,
        role: 'assistant',
        text: cleanFuturaText(
          `🎨 **Modalidad con Logotipo Oficial Reestablecida.** Puedes subir tu archivo de logo o hacer clic en "1. Diseñar 4 Logos" para crearlo desde cero.`
        ),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, withLogoNotice]);
    }
  };

  // Export Brand Kit PDF (Costo oficial: 10 Tokens)
  const handleExportBrandKitPdf = async () => {
    const PDF_TOKEN_COST = 10;

    // Validación estricta de saldo
    if (!isMaster && credits < PDF_TOKEN_COST) {
      triggerToast(`⚠️ Saldo insuficiente: Generar el Manual de Identidad Visual en PDF requiere ${PDF_TOKEN_COST} Tokens (Tu saldo actual es de ${credits} Tokens).`);
      setActiveTab('membership');
      return;
    }

    const bName = brandRequirements.brandName.trim() || activeBrand?.name || pendingBrandName || 'Mi Marca';
    const targetBrandLower = bName.trim().toLowerCase();
    
    // Recopilar activos de la conversación y de la marca activa
    const allLogos: { id: string; name: string; imageUrl: string; description?: string }[] = [];
    const allFlyers: { title: string; imageUrl: string; description?: string }[] = [];
    const allMockups: { title: string; imageUrl: string; description?: string }[] = [];
    let lastCopy = '';

    messages.forEach(m => {
      if (m.deliverables) {
        const d = m.deliverables;

        // AISLAMIENTO ESTRICTO DE MARCA: Descartar si el entregable pertenece a otra marca
        const dBrand = (d.brandName || '').trim().toLowerCase();
        if (dBrand && targetBrandLower && !targetBrandLower.includes(dBrand) && !dBrand.includes(targetBrandLower)) {
          return; // Salta este activo: pertenece a otra marca diferente
        }

        if (d.type === 'logos') {
          if (d.variations && d.variations.length > 0) {
            d.variations.forEach(v => {
              if (v.imageUrl && !allLogos.some(l => l.imageUrl === v.imageUrl)) {
                allLogos.push({ id: v.id, name: v.name, imageUrl: v.imageUrl });
              }
            });
          }
          if (d.selectedLogoUrl && !allLogos.some(l => l.imageUrl === d.selectedLogoUrl)) {
            allLogos.unshift({ id: 'approved', name: 'Logotipo Oficial Seleccionado', imageUrl: d.selectedLogoUrl });
          }
        } else if (d.type === 'flyers' && d.flyerUrl) {
          if (!allFlyers.some(f => f.imageUrl === d.flyerUrl)) {
            let cleanTitle = d.headline || `Campaña Publicitaria Oficial · ${bName}`;
            if (cleanTitle.toLowerCase().startsWith('campaña') && d.subtext) {
              const hlMatch = d.subtext.match(/titular(?: principal)?:\s*["']?([^"'\n]+)["']?/i);
              if (hlMatch && hlMatch[1]) {
                cleanTitle = hlMatch[1].trim();
              }
            }
            allFlyers.push({ title: cleanTitle, imageUrl: d.flyerUrl, description: d.subtext });
          }
        } else if (d.type === 'products' && d.mockupUrl) {
          if (!allMockups.some(mk => mk.imageUrl === d.mockupUrl)) {
            let cleanMockupTitle = `Aplicación en Empaque · ${bName}`;
            const rawType = (d.mockupType || '').toLowerCase();
            if (rawType.includes('botella') || rawType.includes('frasco')) {
              cleanMockupTitle = `Botella Comercial & Etiqueta Oficial`;
            } else if (rawType.includes('caja') || rawType.includes('empaque') || rawType.includes('packaging')) {
              cleanMockupTitle = `Caja de Empaque Premium & Unboxing`;
            } else if (rawType.includes('camiseta') || rawType.includes('textil') || rawType.includes('ropa')) {
              cleanMockupTitle = `Textil Corporativo & Uniforme`;
            } else if (rawType.includes('taza') || rawType.includes('vaso')) {
              cleanMockupTitle = `Vaso Corporativo de Marca`;
            } else if (rawType.includes('sombrero') || rawType.includes('gorra')) {
              cleanMockupTitle = `Indumentaria Comercial Oficial`;
            }
            allMockups.push({ 
              title: cleanMockupTitle, 
              imageUrl: d.mockupUrl, 
              description: `Visualización fotorrealista 3D de la identidad de ${bName} en soporte físico comercial.` 
            });
          }
        } else if (d.type === 'copys' && d.copyText) {
          lastCopy = d.copyText;
        }
      }
    });

    // Sumar activos de Firestore solo si la marca activa coincide
    const activeBrandNameLower = (activeBrand?.name || '').trim().toLowerCase();
    const isActiveBrandMatching = activeBrandNameLower && (activeBrandNameLower === targetBrandLower || targetBrandLower.includes(activeBrandNameLower) || activeBrandNameLower.includes(targetBrandLower));

    if (isActiveBrandMatching) {
      if (activeBrand?.logos && activeBrand.logos.length > 0) {
        activeBrand.logos.forEach((lg, idx) => {
          const url = typeof lg === 'string' ? lg : (lg as any).url;
          if (url && !allLogos.some(l => l.imageUrl === url)) {
            allLogos.push({ id: `vault-logo-${idx}`, name: `Logo Oficial 0${idx + 1}`, imageUrl: url });
          }
        });
      }
      if (activeBrand?.savedFlyers && activeBrand.savedFlyers.length > 0) {
        activeBrand.savedFlyers.forEach((fl, idx) => {
          const url = typeof fl === 'string' ? fl : (fl as any).url;
          if (url && !allFlyers.some(f => f.imageUrl === url)) {
            allFlyers.push({ title: fl.headline || `Flyer Comercial 0${idx + 1}`, imageUrl: url });
          }
        });
      }
      if (activeBrand?.savedMockups && activeBrand.savedMockups.length > 0) {
        activeBrand.savedMockups.forEach((mk, idx) => {
          const url = typeof mk === 'string' ? mk : (mk as any).url;
          if (url && !allMockups.some(m => m.imageUrl === url)) {
            allMockups.push({ title: `Mockup Fotorrealista 0${idx + 1}`, imageUrl: url });
          }
        });
      }
    }

    const mainLogoUrl = allLogos[0]?.imageUrl || '';
    const finalNiche = brandRequirements.niche || activeBrand?.description || 'Comercio & Servicios';

    // Determinar paleta armónica: si la actual es la genérica (#1E3A8A / #EAB308), calcular la paleta específica del nicho
    let finalPalette = brandRequirements.palette;
    const isGenericNavy = (!finalPalette || finalPalette.length === 0 ||
      (finalPalette.length === 2 && finalPalette[0]?.hex === '#1E3A8A' && finalPalette[1]?.hex === '#EAB308'));

    if (isGenericNavy) {
      finalPalette = deriveNichePalette(bName, finalNiche);
    }

    // Descontar los 10 tokens si no es Master Admin
    if (!isMaster) {
      try {
        const targetUid = auth.currentUser?.uid || profile?.id || 'guest';
        const trackRes = await trackActionConsumption(targetUid, Boolean(profile?.isPremium), 'image', PDF_TOKEN_COST);
        const nextCredits = trackRes?.newCredits !== undefined 
          ? trackRes.newCredits 
          : Math.max(0, (profile?.credits ?? credits) - PDF_TOKEN_COST);
        const nextCons = trackRes?.cons || {
          ...(profile?.apiConsumption || {}),
          monthlyImagesUsed: ((profile?.apiConsumption?.monthlyImagesUsed || 0) + PDF_TOKEN_COST)
        };
        onUpdateProfile({
          ...profile,
          credits: nextCredits,
          apiConsumption: nextCons
        });
        triggerToast(`📄 Manual de Marca PDF generado (-${PDF_TOKEN_COST} Tokens consumidos).`);
      } catch (err) {
        console.warn("Error descontando tokens por Manual de Marca PDF:", err);
      }
    } else {
      triggerToast(`📄 Generando Manual de Marca Oficial en PDF (Modo Administrador)...`);
    }

    await exportBrandKitPdf({
      brandName: bName,
      niche: finalNiche,
      targetAudience: brandRequirements.targetAudience,
      valueProposition: brandRequirements.valueProposition,
      visualStyle: brandRequirements.visualStyle,
      palette: finalPalette,
      logoUrl: mainLogoUrl,
      logoVariations: allLogos,
      mockups: allMockups,
      flyers: allFlyers,
      copywriting: {
        slogan: brandRequirements.valueProposition ? `Liderazgo y calidad en ${finalNiche}` : undefined,
        elevatorPitch: brandRequirements.marketingInsight || undefined,
        sampleCopy: lastCopy || undefined
      }
    });
  };

  // Input area state
  const [inputText, setInputText] = useState(initialPrompt || '');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [selectedDesignCommands, setSelectedDesignCommands] = useState<DesignCommandId[]>([
    'nofakelabel',
    'fixspelling',
    'realshadow',
  ]);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [slashFilterQuery, setSlashFilterQuery] = useState<string | null>(null);
  const [previewCommandId, setPreviewCommandId] = useState<DesignCommandId>('infographic');
  const [hoveredChipCmdId, setHoveredChipCmdId] = useState<DesignCommandId | null>(null);

  const toggleDesignCommand = (id: DesignCommandId) => {
    setSelectedDesignCommands((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    setPreviewCommandId(id);
  };

  const handleTryCommandExample = (cmd: DesignCommandSpec, _hintText?: string) => {
    setSelectedDesignCommands((prev) => (prev.includes(cmd.id) ? prev : [...prev, cmd.id]));
    setPreviewCommandId(cmd.id);
    setIsCommandPaletteOpen(false);
    setSlashFilterQuery(null);
    setHoveredChipCmdId(null);

    const existingBrand =
      (pendingBrandName && !isPlaceholderBrand(pendingBrandName) ? pendingBrandName : '') ||
      (activeBrand?.name && !isPlaceholderBrand(activeBrand.name) ? activeBrand.name : '') ||
      (brandRequirements.brandName && !isPlaceholderBrand(brandRequirements.brandName) ? brandRequirements.brandName : '');

    const hasVaultLogo = Boolean(activeBrand?.logos && activeBrand.logos.length > 0);
    const refMsgId = `asst_ref_${Date.now()}`;
    const refImageUrl = `/images/commands/${cmd.id}.jpg`;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const promptText = existingBrand
      ? `Elegiste la referencia **${cmd.slash} (${cmd.titleEs})**.\n\nAntes de generar el arte, dime para personalizarlo al 100%:\n1. ¿Lo trabajamos con tu marca **${existingBrand}**${hasVaultLogo ? ' usando tu logotipo oficial guardado' : ' (puedes adjuntar tu logo o foto con el botón +)'} o prefieres una marca nueva?\n2. ¿Qué producto, servicio, precio o mensaje exacto quieres que aparezca dentro de esta referencia?`
      : `Excelente elección con la referencia **${cmd.slash} (${cmd.titleEs})**.\n\nPara adaptarla exactamente a tu negocio y **no soltar un diseño genérico**, indícamelo antes de producir:\n1. ¿Cuál es el nombre de tu **marca** (o adjunta tu **logotipo personalizado** con el botón **+**)?\n2. ¿Qué producto, oferta, precio o texto puntual deseas colocar en este diseño?`;

    const refMessage: StudioMessage = {
      id: refMsgId,
      role: 'assistant',
      text: cleanFuturaText(promptText),
      timestamp: nowTime,
      attachedImage: refImageUrl,
      quickReplies: [
        { label: '📎 Subir mi Logo / Foto', actionPrompt: '__UPLOAD_LOGO__' },
        ...(existingBrand
          ? [{ label: `✅ Personalizar para ${existingBrand}`, actionPrompt: '__FOCUS_COMPOSER__' }]
          : [{ label: '✍️ Indicar mi marca y producto', actionPrompt: '__FOCUS_COMPOSER__' }]),
      ],
    };

    setMessages((prev) => {
      const next = [...prev, refMessage];
      saveCurrentSession(next, existingBrand || 'Nueva referencia');
      return next;
    });
    setInputText('');
    setTimeout(() => textareaRef.current?.focus(), 60);
  };
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRenderingMedia, setIsRenderingMedia] = useState(false);
  const [isChatThinking, setIsChatThinking] = useState(false);
  const [generatingLabel, setGeneratingLabel] = useState<string>('');

  // Zoom / Lightbox modal state
  const [zoomImage, setZoomImage] = useState<{ url: string; title: string; type: string } | null>(null);

  // Copy feedback state
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // References
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const hasApprovedLogo = Boolean(activeBrand?.logos && activeBrand.logos.length > 0);
  const hasFlyer = Boolean(activeBrand?.savedFlyers && activeBrand.savedFlyers.length > 0);
  const hasMockup = Boolean(activeBrand?.savedMockups && activeBrand.savedMockups.length > 0);

  // Auto-scroll chat to bottom
  const scrollToBottom = () => {
    setTimeout(() => {
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTo({
          top: chatScrollRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }
    }, 80);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isGenerating, isRenderingMedia, isChatThinking]);

  // Persist sessions to localStorage and Cloud (Firestore)
  useEffect(() => {
    try {
      localStorage.setItem('futura_gemini_saved_sessions', JSON.stringify(savedSessions));
    } catch (err) {
      console.warn("Error persisting saved sessions:", err);
    }

    if (auth.currentUser?.uid && savedSessions.length > 0) {
      try {
        const compactSessions = savedSessions.slice(0, 15).map(s => ({
          id: s.id,
          title: s.title,
          brandName: s.brandName,
          brandId: s.brandId || '',
          createdAt: s.createdAt,
          updatedAt: s.updatedAt,
          messages: s.messages.slice(-8).map(m => ({
            id: m.id,
            role: m.role,
            text: m.text,
            timestamp: m.timestamp,
            deliverables: m.deliverables ? {
              type: m.deliverables.type,
              brandName: m.deliverables.brandName,
              flyerUrl: m.deliverables.flyerUrl || '',
              selectedLogoUrl: m.deliverables.selectedLogoUrl || '',
              mockupUrl: m.deliverables.mockupUrl || '',
              copyText: m.deliverables.copyText || ''
            } : undefined
          }))
        }));

        updateDoc(doc(db, 'users', auth.currentUser.uid), {
          savedChatSessions: compactSessions,
          updatedAt: serverTimestamp()
        }).catch(() => {});
      } catch {}
    }
  }, [savedSessions]);

  // Handle cross-navigation from Vault / external triggers (initialBrandId, initialLogoUrl, initialPrompt, initialGenerationType)
  useEffect(() => {
    if (initialBrandId && initialBrandId !== selectedBrandId) {
      setSelectedBrandId(initialBrandId);
    }
    if (initialGenerationType) {
      setBriefingTarget(initialGenerationType);
    }
    const targetRefImage = initialFlyerData?.imageUrl || initialLogoUrl;
    if (targetRefImage) {
      setAttachedImage(targetRefImage);
    }
    if (initialPrompt && initialPrompt.trim()) {
      handleSendMessage(initialPrompt.trim(), targetRefImage || undefined);
      if (onPromptConsumed) onPromptConsumed();
    }
  }, [initialBrandId, initialLogoUrl, initialFlyerData, initialPrompt, initialGenerationType]);

  // Save current conversation session
  const saveCurrentSession = (updatedMessages: StudioMessage[], brandNameStr?: string, brandIdStr?: string) => {
    if (updatedMessages.length <= 1) return;
    const firstUserMsg = updatedMessages.find(m => m.role === 'user');
    const title = firstUserMsg ? firstUserMsg.text.slice(0, 40) + (firstUserMsg.text.length > 40 ? '...' : '') : 'Conversación de diseño';

    const bName = brandNameStr || activeBrand?.name || pendingBrandName || 'Nueva Marca';
    const bId = brandIdStr || activeBrand?.id || '';

    setSavedSessions(prev => {
      const existingIdx = prev.findIndex(s => s.id === currentSessionId);
      const sessionObj: SavedChatSession = {
        id: currentSessionId,
        title,
        brandId: bId,
        brandName: bName,
        createdAt: existingIdx !== -1 ? prev[existingIdx].createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: updatedMessages
      };

      if (existingIdx !== -1) {
        const next = [...prev];
        next[existingIdx] = sessionObj;
        return next;
      }
      return [sessionObj, ...prev].slice(0, 30);
    });
  };

  // Start new conversation
  const handleStartNewSession = (newBrandObj?: ProjectContext | null) => {
    const newId = `session_${Date.now()}`;
    setCurrentSessionId(newId);
    const targetBrand = newBrandObj !== undefined ? newBrandObj : (selectedBrandId === 'new_brand' ? null : activeBrand);
    const welcome = createWelcomeMessage(targetBrand);
    setMessages([welcome]);
    setPendingBrandName(targetBrand?.name || '');
    setIsDrawerOpen(false);

    if (!targetBrand || targetBrand.id === 'new_brand') {
      setBrandRequirements({
        brandName: '',
        niche: '',
        targetAudience: '',
        visualStyle: 'Minimalista',
        palette: [],
        valueProposition: '',
        marketingInsight: 'Conversa con FUTURA o ingresa aquí los datos de tu marca para estructurar su identidad comercial.'
      });
    } else {
      const bName = targetBrand.name && !/^(mi negocio|mi marca|sin nombre|nueva marca|starter)( \d+)?$/i.test(targetBrand.name.trim())
        ? targetBrand.name.trim()
        : '';
      const bNiche = targetBrand.description || '';
      setBrandRequirements({
        brandName: bName,
        niche: bNiche,
        targetAudience: '',
        visualStyle: targetBrand.brandGuidelines?.tone || 'Minimalista',
        palette: targetBrand.brandGuidelines?.primaryColor
          ? [
              { hex: targetBrand.brandGuidelines.primaryColor, name: 'Color Primario' },
              { hex: targetBrand.brandGuidelines.secondaryColor || '#ffffff', name: 'Color Secundario' }
            ]
          : deriveNichePalette(bName, bNiche),
        valueProposition: '',
        marketingInsight: bNiche
          ? `Optimizando la presencia y materiales visuales para ${bName || 'tu marca'} en el nicho de ${bNiche}.`
          : `Diseñando activos estratégicos para ${bName || 'tu marca'}.`
      });
    }
  };

  // When switching brands, automatically switch conversation
  const handleBrandSelect = (brandId: string) => {
    if (brandId === 'new_brand' || !brandId) {
      setSelectedBrandId('new_brand');
      setPendingBrandName('');
      handleStartNewSession(null);
      return;
    }

    setSelectedBrandId(brandId);
    const targetBrand = projectsList.find(p => p.id === brandId);
    if (!targetBrand) return;

    // Check if there is an existing session for this brand
    const existingSession = savedSessions.find(s => s.brandId === brandId);
    if (existingSession) {
      setCurrentSessionId(existingSession.id);
      setMessages(existingSession.messages);
      setPendingBrandName(targetBrand.name);
    } else {
      handleStartNewSession(targetBrand);
    }
  };

  const handleBrandMigrated = (newBrand: ProjectContext) => {
    setSelectedBrandId(newBrand.id);
    setPendingBrandName(newBrand.name);
    
    if (!projectsList.some(p => p.id === newBrand.id)) {
      projectsList.unshift(newBrand);
    }

    const welcomeText = `✨ *¡Tu marca "${newBrand.name}" ha sido migrada con éxito!* 🎉\n\nHe registrado tu logotipo oficial y paleta corporativa en tu Bóveda. A partir de ahora, cada flyer o mockup que diseñes integrará automáticamente tu identidad.\n\n¿Qué pieza publicitaria deseas crear hoy?`;
    
    const welcomeMsg: StudioMessage = {
      id: `msg_${Date.now()}`,
      role: 'assistant',
      text: welcomeText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      quickReplies: [
        {
          label: '🎨 Diseñar Flyer Comercial',
          actionPrompt: `Diseñar flyer publicitario de alto impacto para ${newBrand.name}`,
          actionType: 'flyers'
        },
        {
          label: '📦 Producto Personalizado en Empaque',
          actionPrompt: `Crear producto personalizado fotorealista para ${newBrand.name}`,
          actionType: 'products'
        },
        {
          label: '✍️ Redactar Copy para Redes',
          actionPrompt: `Redactar copy persuasivo para redes sociales de ${newBrand.name}`,
          actionType: 'copys'
        }
      ]
    };

    setMessages([welcomeMsg]);
  };

  // Handle template selection from Flyer Catalog
  const handleSelectFlyerTemplate = (
    template: FlyerTemplateItem,
    customizedData?: {
      headline: string;
      productLines: string[];
      ctaText: string;
      location?: string;
      contactLine?: string;
    }
  ) => {
    const targetBrand = brandRequirements.brandName.trim() || activeBrand?.name || pendingBrandName || 'Mi Marca';
    const finalHeadline = customizedData?.headline || template.headline;
    const finalOffers = customizedData?.productLines || template.productLines;
    const finalCta = customizedData?.ctaText || template.ctaText;
    const finalLoc = customizedData?.location || template.location || '';
    const finalContact = customizedData?.contactLine || template.contactLine || '';

    const promptText = `Flyer publicitario estilo ${template.cannesArtStyle} para ${targetBrand}. Titular: "${finalHeadline}". Ofertas y precios: ${finalOffers.join(', ')}. ${finalLoc ? `Ubicación: ${finalLoc}. ` : ''}${finalContact ? `Contacto: ${finalContact}. ` : ''}Llamado a la acción: "${finalCta}". Micro-Textura 8K: ${template.magnificTexture}`;

    requestTokenValidation({
      type: 'flyers',
      title: `Flyer Publicitario (${template.title})`,
      tokenCost: 1,
      prompt: promptText,
      brandName: targetBrand,
      attachment: attachedImage,
      strategicAdvice: `Compondremos este flyer publicitario con dirección de arte Cannes Lions (${template.cannesArtStyle}), micro-textura hiperrealista 8K (${template.magnificTexture.slice(0, 65)}...) y tipografía comercial nítida Ideogram 3.0 con el logotipo oficial de ${targetBrand}.`
    });
  };

  // Load saved session
  const handleLoadSession = (session: SavedChatSession) => {
    setCurrentSessionId(session.id);
    setMessages(session.messages);
    if (session.brandId) {
      setSelectedBrandId(session.brandId);
    }
    setPendingBrandName(session.brandName);
    setIsDrawerOpen(false);
  };

  // Delete saved session
  const handleDeleteSession = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    setSavedSessions(prev => prev.filter(s => s.id !== sessionId));
    if (currentSessionId === sessionId) {
      handleStartNewSession();
    }
  };

  // Handle Image Upload (📎 Attachment)
  const handleImageFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const rawDataUrl = event.target?.result as string;
        if (rawDataUrl) {
          try {
            const compressed = await compressImage(rawDataUrl, 1200, 0.85);
            setAttachedImage(compressed);
          } catch {
            setAttachedImage(rawDataUrl);
          }
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error("Error reading attached image:", err);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Download SVG Helper
  const handleDownloadSvg = async (imageUrl: string, brandName: string) => {
    try {
      if (imageUrl.startsWith('data:image/svg+xml')) {
        let svgCode = '';
        if (imageUrl.includes(';base64,')) {
          svgCode = decodeURIComponent(escape(atob(imageUrl.split(';base64,')[1])));
        } else {
          svgCode = decodeURIComponent(imageUrl.split(',')[1]);
        }
        const cleanFileName = `${(brandName || 'futura-logo').toLowerCase().replace(/[^a-z0-9]/g, '-')}-vector.svg`;
        downloadSvgFile(svgCode, cleanFileName);
        return;
      }
      const svgMarkup = await vectorizeImageToSvg(imageUrl, {
        threshold: 128,
        colorMode: 'monochrome',
        fillColor: '#000000'
      });
      const cleanFileName = `${(brandName || 'futura-logo').toLowerCase().replace(/[^a-z0-9]/g, '-')}-vector.svg`;
      downloadSvgFile(svgMarkup, cleanFileName);
    } catch (err) {
      console.error("Error vectorizing logo to SVG:", err);
      alert("No se pudo generar el SVG vectorial. Descargando en PNG...");
      safeDownloadImage(imageUrl, `${(brandName || 'futura-logo').toLowerCase().replace(/[^a-z0-9]/g, '-')}.png`);
    }
  };

  // Save to Brand Vault in Firestore
  const handleSaveToVault = async (deliverable: DeliverableAsset) => {
    let targetBrandId = activeBrand?.id || deliverable.brandId;

    // Si aún no existe la marca en Firestore, crearla automáticamente
    if (!targetBrandId) {
      try {
        const newDoc = await addDoc(collection(db, 'projects'), {
          name: deliverable.brandName || 'Mi Marca',
          description: 'Marca creada desde el Hub Conversacional FUTURA',
          logos: [],
          savedFlyers: [],
          savedMockups: [],
          ownerId: auth.currentUser?.uid || profile?.id || 'guest',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        targetBrandId = newDoc.id;
        setSelectedBrandId(newDoc.id);
      } catch (err) {
        console.error("Error creating brand in vault:", err);
      }
    }

    if (!targetBrandId) {
      alert("Por favor selecciona una marca en el selector superior para guardar en su Bóveda.");
      return;
    }

    try {
      if (deliverable.type === 'logos') {
        const imgToSave = deliverable.selectedLogoUrl || deliverable.variations?.[0]?.imageUrl;
        if (!imgToSave) return;
        const currentLogos = activeBrand?.logos || [];
        const updatedLogos = [imgToSave, ...currentLogos.filter(u => u !== imgToSave)].slice(0, 16);
        
        await updateDoc(doc(db, 'projects', targetBrandId), {
          logos: updatedLogos,
          updatedAt: serverTimestamp()
        });
        if (activeBrand) activeBrand.logos = updatedLogos;
      } else if (deliverable.type === 'flyers') {
        if (!deliverable.flyerUrl) return;
        const newFlyer = {
          id: `flyer_${Date.now()}`,
          imageUrl: deliverable.flyerUrl,
          headline: deliverable.headline || 'Flyer Comercial',
          subtext: deliverable.subtext || '',
          prompt: deliverable.headline || '',
          createdAt: new Date().toISOString()
        };
        const currentFlyers = activeBrand?.savedFlyers || [];
        const updatedFlyers = [newFlyer, ...currentFlyers].slice(0, 24);

        await updateDoc(doc(db, 'projects', targetBrandId), {
          savedFlyers: updatedFlyers,
          updatedAt: serverTimestamp()
        });
        if (activeBrand) activeBrand.savedFlyers = updatedFlyers;
      } else if (deliverable.type === 'products') {
        if (!deliverable.mockupUrl) return;
        const newMockup = {
          id: `mockup_${Date.now()}`,
          imageUrl: deliverable.mockupUrl,
          prompt: deliverable.mockupType || 'Producto Personalizado',
          createdAt: new Date().toISOString()
        };
        const currentMockups = (activeBrand as any)?.savedMockups || [];
        const updatedMockups = [newMockup, ...currentMockups].slice(0, 20);

        await updateDoc(doc(db, 'projects', targetBrandId), {
          savedMockups: updatedMockups,
          updatedAt: serverTimestamp()
        });
        if (activeBrand) (activeBrand as any).savedMockups = updatedMockups;
      } else if (deliverable.type === 'copys') {
        if (!deliverable.copyText) return;
        const currentGuidelines = typeof activeBrand?.brandGuidelines === 'string'
          ? activeBrand.brandGuidelines
          : (activeBrand?.brandGuidelines ? JSON.stringify(activeBrand.brandGuidelines) : '');
        const updatedGuidelines = `${currentGuidelines}\n\nCopy Persuasivo Guardado (${new Date().toLocaleDateString()}):\n${deliverable.copyText}`.trim();

        await updateDoc(doc(db, 'projects', targetBrandId), {
          brandGuidelines: updatedGuidelines,
          updatedAt: serverTimestamp()
        });
        if (activeBrand) (activeBrand as any).brandGuidelines = updatedGuidelines;
      }

      // Update state in UI
      setMessages(prev => prev.map(m => {
        if (m.deliverables && m.deliverables.type === deliverable.type) {
          return {
            ...m,
            deliverables: { ...m.deliverables, isSavedToVault: true, savedAt: 'Guardado en Bóveda' }
          };
        }
        return m;
      }));

    } catch (err: any) {
      console.error("Error saving deliverable to vault:", err);
      alert(`No se pudo guardar en la Bóveda: ${err.message || 'Intente nuevamente'}`);
    }
  };

  // ──────────────────────────────────────────────────────────────────────────
  // ASSET LOCK & GUIDED SEQUENTIAL FLOW: Lock approved logo as primary brand asset
  // ──────────────────────────────────────────────────────────────────────────
  const handleSelectAndLockLogo = async (
    logoUrl: string,
    proposalName: string,
    brandNameInput: string,
    brandIdInput?: string
  ) => {
    const finalBrandName = brandNameInput || activeBrand?.name || pendingBrandName || 'Mi Marca';
    let targetBrandId = brandIdInput || activeBrand?.id;

    try {
      if (targetBrandId) {
        const currentLogos = activeBrand?.logos || [];
        const otherLogos = currentLogos.filter(u => u !== logoUrl);
        const updatedLogos = [logoUrl, ...otherLogos];

        await updateDoc(doc(db, 'projects', targetBrandId), {
          logos: updatedLogos,
          updatedAt: serverTimestamp()
        });

        if (activeBrand) {
          activeBrand.logos = updatedLogos;
        }
      } else if (auth.currentUser) {
        const docRef = await addDoc(collection(db, 'projects'), {
          name: finalBrandName,
          description: activeBrand?.description || `Marca ${finalBrandName} creada en FUTURA`,
          logos: [logoUrl],
          savedFlyers: [],
          savedMockups: [],
          methodology: 'SPE',
          ownerId: auth.currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        targetBrandId = docRef.id;
        setSelectedBrandId(docRef.id);
      }

      // Mark deliverable with selectedLogoUrl
      setMessages(prev => prev.map(m => {
        if (m.deliverables && m.deliverables.type === 'logos') {
          return {
            ...m,
            deliverables: {
              ...m.deliverables,
              selectedLogoUrl: logoUrl,
              brandId: targetBrandId || m.deliverables.brandId
            }
          };
        }
        return m;
      }));

      // FILTRO CROMÁTICO: Extraer colores reales del logotipo y calibrar la paleta en vivo
      extractDominantColorsFromImage(logoUrl, {
        maxColors: 4,
        fallbackNiche: brandRequirements.niche || activeBrand?.description,
        brandName: finalBrandName
      }).then(extractedColors => {
        if (extractedColors && extractedColors.length > 0) {
          setBrandRequirements(prev => ({
            ...prev,
            palette: extractedColors
          }));
          if (targetBrandId) {
            updateDoc(doc(db, 'projects', targetBrandId), {
              'brandGuidelines.primaryColor': extractedColors[0]?.hex || '',
              'brandGuidelines.secondaryColor': extractedColors[1]?.hex || '',
              palette: extractedColors,
              updatedAt: serverTimestamp()
            }).catch(e => console.warn("Could not persist extracted palette to project:", e));
          }
        }
      }).catch(e => console.warn("Chromatic filter extraction error:", e));

      // SISTEMA CANÓNICO DE 4 VARIANTES: Al fijar el logo oficial, desplegar automáticamente el sistema de 4 lockups
      generateBrandKitFromSelectedLogo(logoUrl, finalBrandName).then(lockups => {
        if (lockups && lockups.length >= 4) {
          const canonicalVariations = lockups.map(l => ({
            id: l.id,
            name: l.name,
            imageUrl: l.imageUrl
          }));

          setMessages(prev => prev.map(m => {
            if (m.deliverables && m.deliverables.type === 'logos' && m.deliverables.selectedLogoUrl === logoUrl) {
              return {
                ...m,
                deliverables: {
                  ...m.deliverables,
                  variations: canonicalVariations
                }
              };
            }
            return m;
          }));

          // Persistir el kit de 4 variantes en la Bóveda de Marca
          if (targetBrandId) {
            const lockupUrls = canonicalVariations.map(c => c.imageUrl);
            updateDoc(doc(db, 'projects', targetBrandId), {
              logos: lockupUrls,
              updatedAt: serverTimestamp()
            }).catch(e => console.warn("Could not save 4 canonical lockups to project:", e));
          }
        }
      }).catch(err => console.warn("Auto lockup kit generation error:", err));

      // Director Creativo: Followup guiado
      const lockFollowupMsg: StudioMessage = {
        id: `asst_lock_${Date.now()}`,
        role: 'assistant',
        text: cleanFuturaText(
          `¡Excelente elección! He fijado la ${proposalName} como el LOGOTIPO OFICIAL de ${finalBrandName} y he desplegado automáticamente tu **Sistema de 4 Variantes Oficiales** (Vertical, Horizontal, Isotipo y Dark Contrast) en tu Bóveda de Marca.\n\nTu identidad gráfica queda 100% asegurada y sincronizada para tu Manual de Marca PDF y piezas publicitarias.\n\n¿Cuál es el siguiente paso para impulsar tu negocio?`
        ),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickReplies: [
          { label: '📢 Crear Flyer con este Logo', actionPrompt: `Diseñar un flyer comercial de alta gama con el logotipo oficial de ${finalBrandName}` },
          { label: '📦 Ver en Mockup / Producto', actionPrompt: `Crear un producto personalizado de producto con el logo oficial de ${finalBrandName}` },
          { label: '👑 Membresías y Campañas', actionPrompt: `Quiero conocer los planes y membresías para escalar a ${finalBrandName} con campañas continuas` }
        ]
      };

      setMessages(prev => {
        const next = [...prev, lockFollowupMsg];
        saveCurrentSession(next, finalBrandName);
        return next;
      });

    } catch (err: any) {
      console.error("Error locking approved logo:", err);
      alert(`No se pudo fijar el logotipo oficial: ${err.message || 'Error desconocido'}`);
    }
  };

  const handleSaveSingleLogoToVault = async (
    logoUrl: string,
    proposalName: string,
    brandNameInput: string,
    brandIdInput?: string
  ) => {
    let targetBrandId = brandIdInput || activeBrand?.id;
    if (!targetBrandId) {
      if (auth.currentUser) {
        try {
          const docRef = await addDoc(collection(db, 'projects'), {
            name: brandNameInput || 'Nueva Marca',
            logos: [logoUrl],
            savedFlyers: [],
            savedMockups: [],
            methodology: 'SPE',
            ownerId: auth.currentUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
          targetBrandId = docRef.id;
          setSelectedBrandId(docRef.id);
        } catch (e) {
          console.error("Could not create brand doc for logo:", e);
        }
      }
    }

    if (!targetBrandId) {
      triggerToast("Por favor selecciona o crea una marca primero.");
      return;
    }

    try {
      const currentLogos = activeBrand?.logos || [];
      const isAlreadyIn = currentLogos.some(l => (typeof l === 'string' ? l : (l as any).url) === logoUrl);
      if (!isAlreadyIn) {
        const updatedLogos = [...currentLogos, logoUrl];
        await updateDoc(doc(db, 'projects', targetBrandId), {
          logos: updatedLogos,
          updatedAt: serverTimestamp()
        });
        if (activeBrand) activeBrand.logos = updatedLogos;
        triggerToast(`💾 "${proposalName}" guardada en la Bóveda y añadida al Manual PDF.`);
      } else {
        triggerToast(`✓ "${proposalName}" ya está en tu Bóveda de Marca.`);
      }
    } catch (err: any) {
      console.error("Error saving single logo to vault:", err);
      triggerToast("Error al guardar en Bóveda.");
    }
  };

  // ──────────────────────────────────────────────────────────────────────────
  // BRIEFING ESTRATÉGICO CONVERSACIONAL DE FLYERS Y MOCKUPS (DIRECTOR CREATIVO FUTURA)
  // Desarrolla contexto publicitario antes de renderizar para evitar piezas genéricas o descontextualizadas
  // ──────────────────────────────────────────────────────────────────────────
  const hasSpecificFlyerContext = (promptText: string): boolean => {
    const low = promptText.toLowerCase().trim();
    // 1. Si contiene cualquier frase disparadora genérica o estratégica de flyer (ES / EN):
    if (
      low.includes('titular:') || 
      low.includes('beneficios:') || 
      low.includes('cta:') ||
      low.includes('headline:') ||
      low.includes('benefits:') ||
      low.includes('call to action:') ||
      low.includes('promoción especial con descuento exclusivo') ||
      low.includes('presentación de nuevo producto estrella') ||
      low.includes('enfoque culinario/comercial en alta definición') ||
      low.includes('estética comercial moderna para redes sociales') ||
      low.includes('gran promoción 20% off') ||
      low.includes('servicio técnico especializado') ||
      low.includes('servicio especializado') ||
      low.includes('nuevo lanzamiento') ||
      low.includes('auténtico sabor') ||
      low.includes('composición comercial editorial') ||
      low.includes('campaña comercial') ||
      low.includes('special promotion') ||
      low.includes('exclusive discount') ||
      low.includes('new product launch') ||
      low.includes('commercial campaign') ||
      low.includes('grand opening')
    ) {
      return true;
    }

    // 2. Si el usuario escribió un mensaje personalizado con producto, rubro, formato o contexto comercial
    const containsSpecificProductOrOffer = /\b(?:torta|tortas|pastel|pasteles|dulce|dulces|reposter[ií]a|panader[ií]a|comida|food|hamburguesa|burgers?|pizza|salsa|botella|bottle|restaurante|cafe|caf[eé]|postre|desayuno|almuerzo|cena|barber[ií]a|corte|peluquer[ií]a|uñas|est[eé]tica|ropa|moda|tienda|zapato|servicio|taller|mec[aá]nic[oa]|reparaci[oó]n|repair|mantenimiento|maintenance|pantalla|screen|bater[íi]a|battery|servicio\s+t[eé]cnico|technical\s+service|odontolog[ií]a|m[eé]dic[oa]|evento|event|fiesta|concierto|curso|inauguraci[oó]n|opening|lanzamiento|launch|promo|promoci[oó]n|descuento|oferta|2x1|bogo|\d+%\s*off|combo|precio|price|\$|historia|story|stories|estado|whatsapp|instagram|feed|post|vertical|cuadrado|banner|titular|beneficio|beneficios|cta|headline|benefit|black\s+friday|navidad|madres?|padres?)\b/i.test(low);

    if (containsSpecificProductOrOffer) {
      return true;
    }

    // 3. Limpiar comandos genéricos y evaluar si queda contenido sustantivo
    const stripped = low
      .replace(/\b(?:quiero|quisiera|diseña(?:r)?|diseñame|hazme|haz|hacer|crea(?:r)?|genera(?:r)?|dame|sacar|producir|ver(?:\s+en)?|mostrar|mu[eé]strame|design|create|make|generate|produce|show\s+me|give\s+me|i\s+want)\b/gi, '')
      .replace(/\b(?:un|una|uno|el|la|los|las|de|del|en|para|mi|mis|a|an|the|of|for|my|in|on|al|lo|que|con|por)\b/gi, '')
      .replace(/\b(?:flyers?|volantes?|afiches?|posters?|publicidad|comercial|anuncios?|banners?|propuestas?|diseños?)\b/gi, '')
      .replace(/[^a-z0-9áéíóúñ]/gi, ' ')
      .trim();

    return stripped.length >= 3;
  };

  const isPhysicalProductMention = /\b(?:termos?|tumblers?|flasks?|stanley|botellas?|frascos?|tazas?|mugs?|vasos?|copas?|latas?|tarros?|envases?|empaques?|packaging|cajas?|bolsas?|tote\s*bags?|camisetas?|franelas?|remeras?|poleras?|polos?|camisas?|gorras?|sombreros?|caps?|hats?|hoodies?|sueters?|chaquetas?|chalecos?|uniformes?|overoles?|delantales?|maletines?|mochilas?|morrales?|bolsos?|llaveros?|cuadernos?|libretas?|agendas?|carpetas?|bol[íi]grafos?|lapiceros?|plumas?|l[aá]pices?|stickers?|calcoman[íi]as?|etiquetas?|labels?|r[oó]tulos?|letreros?|avisos?|carteles?|placas?|fachadas?|tarjetas?(?:\s+de\s+presentaci[oó]n)?|business\s*cards?|fundas?|cases?|pendrives?|usb|paraguas?|sombrillas?|trofeos?|medallas?|lanyards?|gafetes?|carnets?|pad\s*mouse|mousepads?|veh[íi]culos?|carros?|camiones?|furgonetas?|vans?)\b/i;

  const hasSpecificMockupContext = (promptText: string): boolean => {
    const low = promptText.toLowerCase().trim();
    
    // Si menciona cualquier producto tangible o soporte comercial, es 100% específico
    if (isPhysicalProductMention.test(low)) {
      return true;
    }

    // Limpiar comandos genéricos y artículos para evaluar el remanente sustantivo
    const stripped = low
      .replace(/\b(?:quiero|quisiera|diseña(?:r)?|diseñame|hazme|haz|hacer|crea(?:r)?|genera(?:r)?|dame|sacar|producir|ver(?:\s+en)?|mostrar|mu[eé]strame|design|create|make|generate|produce|show\s+me|give\s+me|i\s+want)\b/gi, '')
      .replace(/\b(?:un|una|uno|el|la|los|las|de|del|en|para|mi|mis|a|an|the|of|for|my|in|on|al|lo|que|pida|cliente|con)\b/gi, '')
      .replace(/\b(?:3d|mockups?|renders?|diseños?|propuestas?|modelos?|soporte(?:\s+comercial)?|producto(?:\s+f[ií]sico)?|branding|identidad|comercial|f[ií]sico)\b/gi, '')
      .replace(/[^a-z0-9áéíóúñ]/gi, ' ')
      .trim();

    return stripped.length >= 3;
  };

  const handleInitiateFlyerBriefing = (targetBrandName?: string) => {
    const finalBrandName = targetBrandName || activeBrand?.name || pendingBrandName || brandRequirements.brandName || 'tu marca';
    const cleanBrand = finalBrandName.trim();
    setBriefingTarget('flyers');

    // Detectar sector si es posible para personalizar las opciones
    const brandLower = `${cleanBrand} ${brandRequirements.industry || ''}`.toLowerCase();
    const isTech = brandLower.includes('tech') || brandLower.includes('comput') || brandLower.includes('repar') || brandLower.includes('electr');
    const isFood = brandLower.includes('salsa') || brandLower.includes('food') || brandLower.includes('restaur') || brandLower.includes('sabor') || brandLower.includes('panolli') || brandLower.includes('cafe');

    const briefingMsg: StudioMessage = {
      id: `asst_flyer_brief_${Date.now()}`,
      role: 'assistant',
      text: cleanFuturaText(
        `¡Excelente! Como tu Directora Creativa y Asesora de Marketing 360°, antes de renderizar configuremos los datos clave de tu campaña comercial para que el flyer salga **completo y listo para publicar**:\n\n` +
        `📋 **Datos esenciales para tu flyer oficial de ${cleanBrand}:**\n` +
        `1. 📅 **Fecha / Vigencia:** ¿Cuándo es el evento, inicio de clases o hasta cuándo dura la oferta? (ej: "Sábado 25 de Octubre", "Inscripciones abiertas")\n` +
        `2. ℹ️ **Información o Servicio:** ¿Qué servicios o precios específicos destacamos? (ej: ${isTech ? '"Diagnóstico gratis y mantenimiento preventivo"' : (isFood ? '"Menú degustación con delivery gratis"' : '"Atención especializada y planes a medida"')})\n` +
        `3. 📧 **Correo de contacto:** Correo comercial para consultas o inscripciones (ej: "contacto@${cleanBrand.toLowerCase().replace(/[^a-z0-9]/g, '')}.com")\n` +
        `4. 📸 **Usuario de Instagram:** @usuario oficial para etiquetar en el diseño\n\n` +
        `📐 **Formato recomendado:** 4:5 (Vertical Feed de Instagram/Facebook) para máxima visibilidad en pantalla.\n\n` +
        `*Puedes escribir estos datos en un solo mensaje o hacer clic en cualquiera de estas opciones pre-configuradas:*`
      ),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      quickReplies: [
        { 
          label: isTech ? '⚡ Servicio Especializado (4:5)' : (isFood ? '🌶️ Sabor & Tradición (4:5)' : '⚡ Campaña Especializada (4:5)'), 
          actionPrompt: isTech 
            ? `Flyer publicitario comercial en formato vertical 4:5 para ${cleanBrand}. Titular: "SERVICIO TÉCNICO ESPECIALIZADO". Beneficios: "Diagnóstico Gratis", "Garantía Escrita", "Repuestos Originales". CTA: "¡AGENDA TU SERVICIO HOY!". Composición comercial editorial con logotipo superior, fotografía central hiperrealista, badges y tipografía publicitaria nítida.`
            : isFood
            ? `Flyer publicitario comercial en formato vertical 4:5 para ${cleanBrand}. Titular: "EL AUTÉNTICO SABOR ARTESANAL". Beneficios: "100% Natural", "Receta de Casa", "Envío Directo a tu Puerta". CTA: "¡ORDENA AHORA!". Composición comercial editorial con logotipo superior, fotografía culinaria comercial de alta gama, viñetas de beneficio y botón de compra.`
            : `Flyer publicitario comercial en formato vertical 4:5 para ${cleanBrand}. Titular: "EXCELENCIA Y CALIDAD GARANTIZADA". Beneficios: "Atención Inmediata", "Garantía Certificada", "Precios Transparentes". CTA: "¡CONTÁCTANOS HOY!". Composición publicitaria completa con cabecera de logotipo, fotografía central de alta resolución, sellos de beneficio y banner de acción.`,
          actionType: 'flyers'
        },
        { 
          label: '🔥 Promo 20% OFF (4:5 Feed)', 
          actionPrompt: `Flyer publicitario promocional en formato vertical 4:5 para ${cleanBrand}. Titular: "GRAN PROMOCIÓN 20% OFF". Beneficios: "Descuento en Toda la Línea", "Calidad Premium Garantizada", "Válido por Tiempo Limitado". CTA: "¡APROVECHA Y COMPRA YA!". Composición comercial de alto impacto con cabecera de marca, fotografía publicitaria nítida, viñetas de oferta y llamado a la acción inferior.`,
          actionType: 'flyers'
        },
        { 
          label: '📲 Estado / Story (9:16 WhatsApp)', 
          actionPrompt: `Flyer publicitario vertical en formato historia 9:16 para Estados de WhatsApp e Instagram Stories de ${cleanBrand}. Titular: "¡OFERTA DISPONIBLE HOY!". Beneficios: "Entrega Inmediata", "Calidad Garantizada". CTA: "¡RESPONDE ESTE ESTADO Y PIDE EL TUYO!". Composición vertical inmersiva con logotipo superior y tipografía publicitaria 8K.`,
          actionType: 'flyers'
        },
        { 
          label: '📐 Cuadrado Tradicional (1:1)', 
          actionPrompt: `Flyer publicitario en formato cuadrado 1:1 para catálogo y redes de ${cleanBrand}. Titular: "NUEVO LANZAMIENTO EXCLUSIVO". Beneficios: "Máxima Calidad", "Disponibilidad Inmediata". CTA: "¡PÍDELO HOY MISMO!". Diseño publicitario equilibrado con logotipo, producto estrella e información comercial nítida.`,
          actionType: 'flyers'
        }
      ]
    };

    setMessages(prev => {
      const next = [...prev, briefingMsg];
      saveCurrentSession(next, cleanBrand);
      return next;
    });
  };

  const handleInitiateMockupBriefing = (targetBrandName?: string) => {
    const finalBrandName = targetBrandName || activeBrand?.name || pendingBrandName || brandRequirements.brandName || 'tu marca';
    const cleanBrand = finalBrandName.trim();
    setBriefingTarget('products');

    const brandLower = `${cleanBrand} ${brandRequirements.industry || ''}`.toLowerCase();
    const isTech = brandLower.includes('tech') || brandLower.includes('comput') || brandLower.includes('repar') || brandLower.includes('electr');
    const isFood = brandLower.includes('salsa') || brandLower.includes('food') || brandLower.includes('restaur') || brandLower.includes('sabor') || brandLower.includes('panolli') || brandLower.includes('cafe');

    const briefingMsg: StudioMessage = {
      id: `asst_mockup_brief_${Date.now()}`,
      role: 'assistant',
      text: cleanFuturaText(
        `¡Excelente visión comercial! Ver tu marca **"${cleanBrand}"** estampada en productos físicos reales eleva de inmediato la confianza del cliente y acelera tus ventas.\n\n` +
        `En nuestro **Motor FUTURA 2.5**, renderizamos tu marca sobre **cualquier producto físico o soporte de merchandising que solicites** (termos, botellas, uniformes, empaques, gorras, tazas, placas, maletines o artículos de autor).\n\n` +
        `📦 **¿Qué producto o soporte te gustaría materializar para "${cleanBrand}" hoy?**\n` +
        `Puedes escribir directamente en el chat lo que desees (ej: *"un termo de agua"*, *"una gorra negra con logo"*, *"caja de empaque de lujo"*), o hacer clic en cualquiera de las siguientes opciones:`
      ),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      quickReplies: [
        { 
          label: '🥤 Termo de Agua / Tumbler Térmico', 
          actionPrompt: `Producto Personalizado publicitario de termo de agua de acero inoxidable y tumbler térmico de alta gama con la marca oficial de ${cleanBrand} grabada con nitidez, acabado mate satinado con detalles metálicos sobre base de mármol y luz de estudio publicitario.`,
          actionType: 'products'
        },
        { 
          label: isFood ? '🧴 Botella Gourmet / Frasco' : (isTech ? '📦 Caja de Empaque Tech' : '📦 Caja de Empaque de Lujo'), 
          actionPrompt: isFood
            ? `Producto Personalizado comercial de botella de vidrio gourmet con etiqueta oficial de ${cleanBrand}, logotipo en relieve, acabado de autor sobre base de mármol y luz de estudio publicitario.`
            : `Producto Personalizado comercial de caja de empaque premium de lujo con la marca ${cleanBrand} estampada en relieve dorado mate, podio minimalista, iluminación cinematográfica de producto.`,
          actionType: 'products'
        },
        { 
          label: '👕 Textil / Camiseta Corporativa', 
          actionPrompt: `Mockup textil fotorrealista de camiseta negra premium con el logotipo oficial de ${cleanBrand} estampado en el pecho, textura de algodón de alta calidad.`,
          actionType: 'products'
        },
        { 
          label: '☕ Taza / Vaso de Marca', 
          actionPrompt: `Producto Personalizado de taza cerámica corporativa con la identidad visual de ${cleanBrand} sobre escritorio minimalista de diseño, renderizado publicitario 8k.`,
          actionType: 'products'
        }
      ]
    };

    setMessages(prev => {
      const next = [...prev, briefingMsg];
      saveCurrentSession(next, cleanBrand);
      return next;
    });
  };

  // ──────────────────────────────────────────────────────────────────────────
  // PRODUCTION ENGINE DISPATCHER: Renders Logos, Flyers, Mockups or Copys
  // Enforces token balance for images, while Copys and Advisory are FREE!
  // ──────────────────────────────────────────────────────────────────────────
  const triggerAssetGeneration = async (
    type: 'logos' | 'flyers' | 'products' | 'copys',
    assetPrompt: string,
    brandNameInput?: string,
    currentAttachmentUrl?: string | null,
    isCorrection?: boolean,
    targetAssetToCorrect?: string,
    tokenCostOverride?: number
  ) => {
    // CANDADO ANTI-REPETICIÓN: misma petición idéntica en <8 s (doble clic / reintento) se ignora.
    {
      const genKey = `${type}|${brandNameInput || ''}|${assetPrompt}|${isCorrection ? 1 : 0}`;
      const nowTs = Date.now();
      if (lastGenGuard.key === genKey && nowTs - lastGenGuard.ts < 8000) {
        console.warn('[FUTURA STUDIO] Generación duplicada ignorada (candado anti-repetición).');
        return;
      }
      lastGenGuard.key = genKey;
      lastGenGuard.ts = nowTs;
    }
    const finalBrandName = brandNameInput || activeBrand?.name || pendingBrandName || 'Mi Marca';
    const rawTokenCost = tokenCostOverride !== undefined
      ? tokenCostOverride
      : (type === 'copys' ? 0 : 1);

    // ── REGLA DE CRÉDITOS & PRUEBA GRATUITA POR CORREO REGISTRADO ───────────
    // Quien registre su correo recibe 1 prueba gratuita en pantalla (marca de agua discreta "futuraia").
    const isUsingFreeEmailTrial =
      type !== 'copys' &&
      !isMaster &&
      credits < rawTokenCost &&
      hasFreeEmailTrial;

    const effectiveTokenCost = isUsingFreeEmailTrial ? 0 : rawTokenCost;
    const hasImageTokens = isMaster || credits >= effectiveTokenCost || isUsingFreeEmailTrial;

    // SYNERGY: If user is creating a brand from scratch, persist it immediately in Firestore
    let targetBrandId = activeBrand?.id;
    if (!targetBrandId && auth.currentUser && finalBrandName && finalBrandName !== 'Mi Marca' && !/^(mi negocio|mi marca|sin nombre|nueva marca)$/i.test(finalBrandName)) {
      try {
        const docRef = await addDoc(collection(db, 'projects'), {
          name: finalBrandName,
          description: activeBrand?.description || `Marca ${finalBrandName} creada en FUTURA`,
          logos: [],
          savedFlyers: [],
          savedMockups: [],
          methodology: 'SPE',
          ownerId: auth.currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        targetBrandId = docRef.id;
        setSelectedBrandId(docRef.id);
        console.log(`[FUTURA SYNERGY] ✅ Marca creada en Bóveda: ${finalBrandName} (${docRef.id})`);
      } catch (err) {
        console.warn("Could not persist brand in triggerAssetGeneration:", err);
      }
    }

    // RULE: Guests must register email first; registered users past their 1 free trial need membership/credits.
    if (type !== 'copys' && !hasImageTokens) {
      const assetLabel = type === 'logos' ? `Logotipo de ${finalBrandName}` : type === 'products' ? `Producto de ${finalBrandName}` : `Flyer de ${finalBrandName}`;
      const gateMsg = isGuest
        ? buildRegistrationRequiredMsg(assetLabel, finalBrandName)
        : buildMembershipRequiredMsg(assetLabel, finalBrandName, Boolean(profile?.trialUsed));
      setMessages(prev => {
        const next = [...prev, gateMsg];
        saveCurrentSession(next, finalBrandName);
        return next;
      });
      return;
    }

    // ── VALIDACIÓN DE CUOTA MENSUAL DE IMÁGENES ──────────────────────────────
    if (type !== 'copys' && !isMaster && !isUsingFreeEmailTrial && auth.currentUser?.uid) {
      try {
        await assertHasQuota(
          auth.currentUser.uid,
          Boolean(profile?.isPremium),
          'image',
          auth.currentUser?.email || '',
          effectiveTokenCost
        );
      } catch (quotaErr: any) {
        const isExhausted = quotaErr?.message?.includes('QUOTA_EXHAUSTED');
        const quotaErrMsg: StudioMessage = {
          id: `quota_monthly_${Date.now()}`,
          role: 'assistant',
          text: cleanFuturaText(
            isExhausted
              ? `Has alcanzado el límite mensual de renders de diseño de tu plan actual. Tu cuota se renueva el 1° del próximo mes.\n\nMientras tanto, la asesoría estratégica y la redacción de copys son **100% gratuitas e ilimitadas**. También puedes actualizar tu plan para continuar generando diseños.`
              : `Ocurrió un problema al verificar tu cuota. Por favor intenta de nuevo.`
          ),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          quickReplies: [{ label: '💎 Ver Planes y $GUP', actionPrompt: '__VIEW_PLANS__' }],
          isQuotaWarning: true
        };
        setMessages(prev => [...prev, quotaErrMsg]);
        return;
      }
    }


    setBriefingTarget(type);
    setIsGenerating(true);
    setIsRenderingMedia(type !== 'copys');

    if (isCorrection) {
      if (type === 'logos') setGeneratingLabel(`Aplicando corrección al logotipo de ${finalBrandName}...`);
      else if (type === 'flyers') setGeneratingLabel(`Aplicando corrección al flyer de ${finalBrandName}...`);
      else if (type === 'products') setGeneratingLabel(`Aplicando corrección al producto personalizado de ${finalBrandName}...`);
      else setGeneratingLabel(`Ajustando copy persuasivo para ${finalBrandName}...`);
    } else {
      if (type === 'logos') {
        setGeneratingLabel(`Diseñando logotipo oficial para ${finalBrandName}...`);
      } else if (type === 'flyers') {
        setGeneratingLabel(`Renderizando flyer comercial publicitario para ${finalBrandName}...`);
      } else if (type === 'products') {
        setGeneratingLabel(`Generando producto personalizado de producto para ${finalBrandName}...`);
      } else {
        setGeneratingLabel(`Redactando copy persuasivo de alta conversión para ${finalBrandName}...`);
      }
    }

    try {
      // 1. DEDUCT TOKENS IF GENERATING IMAGES (LOGOS, FLYERS, MOCKUPS)
      if (type !== 'copys' && !isMaster && effectiveTokenCost > 0) {
        try {
          const targetUid = auth.currentUser?.uid || profile?.id || 'guest';
          const trackRes = await trackActionConsumption(targetUid, Boolean(profile?.isPremium), 'image', effectiveTokenCost);
          const nextCredits = trackRes?.newCredits !== undefined ? trackRes.newCredits : Math.max(0, (profile?.credits ?? credits) - effectiveTokenCost);
          const nextCons = trackRes?.cons || {
            ...(profile?.apiConsumption || {}),
            monthlyImagesUsed: ((profile?.apiConsumption?.monthlyImagesUsed || 0) + effectiveTokenCost)
          };
          onUpdateProfile({ 
            ...profile, 
            credits: nextCredits,
            apiConsumption: nextCons
          });
        } catch (creditErr) {
          console.warn("Could not track token consumption in Firestore:", creditErr);
        }
      }

      // 2. GENERATE ASSET
      if (type === 'logos') {
        const refLogo = targetAssetToCorrect || currentAttachmentUrl || (activeBrand?.logos && activeBrand.logos.length > 0 ? activeBrand.logos[0] : undefined) || (Array.isArray(messages) ? messages : []).slice().reverse().find(m => m.deliverables?.type === 'logos' && (m.deliverables.selectedLogoUrl || m.deliverables.variations?.[0]?.imageUrl))?.deliverables?.selectedLogoUrl;

        const brandPaletteText = (brandRequirements?.palette && brandRequirements.palette.length > 0)
          ? `Paleta de colores corporativos: ${brandRequirements.palette.map(c => typeof c === 'string' ? c : `${c.name} (${c.hex})`).join(", ")}.`
          : (activeBrand?.colors && activeBrand.colors.length > 0)
            ? `Colores corporativos: ${activeBrand.colors.map(c => typeof c === 'string' ? c : `${(c as any).name || ''} (${(c as any).hex})`).join(", ")}.`
            : '';

        const effectiveColors = (brandRequirements?.palette && brandRequirements.palette.length > 0)
          ? brandRequirements.palette.map(p => typeof p === 'string' ? { hex: p, name: p } : { hex: p.hex, name: p.name || p.hex })
          : (activeBrand?.colors && activeBrand.colors.length > 0)
            ? activeBrand.colors.map(p => typeof p === 'string' ? { hex: p, name: p } : { hex: (p as any).hex, name: (p as any).name || (p as any).hex })
            : undefined;

        // ──────────────────────────────────────────────────────────────────────────
        // FILTRO CREATIVO Y EVALUACIÓN DE REFERENCIA / BOCETO DE LOGOTIPO
        // Si el cliente sube su logo actual, un boceto o una foto de inspiración,
        // Gemini Flash evalúa la geometría para vectorizarlo fielmente sin perder nitidez.
        // ──────────────────────────────────────────────────────────────────────────
        let detectedLogoConcept = "";
        if (!isCorrection && currentAttachmentUrl && typeof currentAttachmentUrl === 'string') {
          console.log("[FUTURA STUDIO] 🔍 Evaluando referencia / boceto de logotipo del cliente...");
          const logoQualityCheck = await analyzePhotoQuality(
            currentAttachmentUrl, 
            activeBrand?.description || 'Comercio y Servicios', 
            finalBrandName, 
            'logos'
          );

          if (!logoQualityCheck.approved) {
            const c = logoQualityCheck.criteria;
            const getIcon = (st?: string) => st === 'pass' ? '🟢' : (st === 'warning' ? '🟡' : '🔴');
            const rejectMsg: StudioMessage = {
              id: `logo_quality_reject_${Date.now()}`,
              role: 'assistant',
              text: cleanFuturaText(
                `📋 **Control de Calidad de Referencia de Logotipo** (Puntuación: ${logoQualityCheck.score}/100)\n\n` +
                `Para que el logotipo de **${finalBrandName}** sea nítido, memorable y 100% vectorial, evaluamos tu referencia:\n\n` +
                `• **Resolución / Trazos:** ${getIcon(c.resolution?.status)} ${c.resolution?.detail || 'Ajustable'}\n` +
                `• **Claridad geométrica:** ${getIcon(c.focus?.status)} ${c.focus?.detail || 'Ajustable'}\n` +
                `• **Contraste de bordes:** ${getIcon(c.lighting?.status)} ${c.lighting?.detail || 'Ajustable'}\n` +
                `• **Limpieza visual:** ${getIcon(c.cleanliness?.status)} ${c.cleanliness?.detail || 'Ajustable'}\n\n` +
                `💡 **Consejo de Identidad:** ${logoQualityCheck.feedback}\n\n` +
                `¿Deseas subir otro boceto con trazos más oscuros o prefieres que diseñemos propuestas originales desde cero?`
              ),
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              quickReplies: [
                { label: '✏️ Subir Otro Boceto / Logo', actionPrompt: `Adjuntar otra imagen de referencia de logotipo para ${finalBrandName}` },
                { label: '🚀 Diseñar Logotipo Oficial desde Cero', actionPrompt: `Diseñar logotipo oficial para ${finalBrandName}`, actionType: 'logos' }
              ]
            };
            setMessages(prev => [...prev, rejectMsg]);
            return;
          }

          detectedLogoConcept = logoQualityCheck.detectedSubject;
        }

        const isAffirmationPrompt = isOpinionOrAffirmationPhrase(assetPrompt) || /^(dale|hazlos|procede|adelante|sí|si|ok|listo|__confirm_token_task__)$/i.test(assetPrompt.trim());
        const synthesizedBrandDetails = [
          brandRequirements?.visualStyle ? `Estilo visual: ${brandRequirements.visualStyle}` : '',
          brandRequirements?.visualSymbolConcept ? `Símbolo o elemento clave: ${brandRequirements.visualSymbolConcept}` : '',
          brandRequirements?.niche ? `Rubro comercial: ${brandRequirements.niche}` : '',
          brandRequirements?.valueProposition ? `Enfoque: ${brandRequirements.valueProposition}` : ''
        ].filter(Boolean).join('. ');

        const cleanAssetPromptForLogo = isAffirmationPrompt
          ? (synthesizedBrandDetails || 'Logotipo vectorial limpio y balanceado')
          : [assetPrompt, synthesizedBrandDetails].filter(Boolean).join('. ');

        const effectiveNicheForLogo = brandRequirements?.niche || activeBrand?.description || 'Comercio y Servicios';

        const logoPrompt = isCorrection
          ? `CORRECCIÓN SOLICITADA PARA EL LOGOTIPO: ${cleanAssetPromptForLogo}. Marca: "${finalBrandName}". ${brandPaletteText} Mantener la identidad visual existente aplicando los cambios exactos solicitados.`
          : (detectedLogoConcept
              ? `Logotipo corporativo vectorial oficial para la marca "${finalBrandName}". Inspirado fielmente en el símbolo o concepto geométrico de la referencia del cliente: ${detectedLogoConcept}. ${brandPaletteText} ${cleanAssetPromptForLogo}. Estilo 2D flat vector, líneas limpias, simetría perfecta, fondo blanco puro.`
              : `Logotipo profesional de alta gama para la marca "${finalBrandName}". ${brandPaletteText} ${cleanAssetPromptForLogo}. Estilo limpio, vectorial, memorable, balanceado y alineado a la identidad gráfica acordada.`);

        const res: any = await generateCreativeImage(
          logoPrompt,
          "1:1",
          undefined,
          {
            brandName: finalBrandName,
            niche: effectiveNicheForLogo,
            generationType: 'logos',
            referenceImage: refLogo,
            isCorrection: Boolean(isCorrection),
            colors: effectiveColors,
            isPremium: profile.isPremium,
            isMaster: isMaster,
            activePlan: profile?.activePlan || 'free',
            userEmail
          }
        );

        let primaryUrl = '';
        let proposals: Array<{ id: string; name: string; imageUrl: string }> = [];
        const serverWatermarked = Boolean(res && typeof res === 'object' && res.isWatermarked);

        if (typeof res === 'string') {
          primaryUrl = res;
          if (res.startsWith('data:') || res.startsWith('http')) {
            proposals = [
              { id: 'prop_1', name: isCorrection ? 'Logotipo Corregido' : 'Propuesta 1: Logotipo Oficial', imageUrl: res }
            ];
          }
        } else if (res && typeof res === 'object') {
          primaryUrl = res.imageUrl || (Array.isArray(res.variations) && res.variations[0]?.imageUrl) || '';
          if (Array.isArray(res.variations) && res.variations.length > 0) {
            proposals = res.variations.map((v: any, idx: number) => ({
              id: v.id || `prop_${idx + 1}`,
              name: v.name || (isCorrection ? 'Logotipo Corregido' : `Propuesta ${idx + 1}: Oficial`),
              imageUrl: v.imageUrl || ''
            })).filter((v: any) => Boolean(v.imageUrl));
          }
          if (proposals.length === 0 && primaryUrl) {
            proposals = [
              { id: 'prop_1', name: isCorrection ? 'Logotipo Corregido' : 'Propuesta 1: Logotipo Oficial', imageUrl: primaryUrl }
            ];
          }

          // Aplicar Marca de Agua discreta "futuraia" si es cuenta DEMO o Prueba Gratuita (sin duplicar si ya vino del servidor)
          const isDemo = isUsingFreeEmailTrial || isDemoAccount(profile, userEmail);
          if (isDemo && !serverWatermarked) {
            if (primaryUrl) {
              primaryUrl = await applyDemoWatermarkToUrl(primaryUrl, true);
            }
            if (proposals.length > 0) {
              proposals = await Promise.all(
                proposals.map(async (p) => ({
                  ...p,
                  imageUrl: await applyDemoWatermarkToUrl(p.imageUrl, true)
                }))
              );
            }
          }
          if (isUsingFreeEmailTrial && (primaryUrl || proposals.length > 0)) {
            markFreeEmailTrialConsumed();
          }

          // Auto-enlazar de inmediato el logotipo generado a la Bóveda de Marca
          if (primaryUrl) {
            if (activeBrand) {
              const currentLogos = activeBrand.logos || [];
              const otherLogos = currentLogos.filter(u => u !== primaryUrl);
              activeBrand.logos = [primaryUrl, ...otherLogos];
            }
            if (targetBrandId) {
              updateDoc(doc(db, 'projects', targetBrandId), {
                logos: [primaryUrl, ...(activeBrand?.logos?.filter(u => u !== primaryUrl) || [])],
                updatedAt: serverTimestamp()
              }).catch(e => console.warn("Could not auto-save logo to brand project:", e));
            }
          }
        }

        const isDemo = isUsingFreeEmailTrial || isDemoAccount(profile, userEmail);
        const demoNote = isDemo 
          ? `\n\n✨ **Prueba Gratuita (marca discreta \`futuraia\`):** Tu diseño incluye la marca semitransparente \`futuraia\` en la esquina inferior derecha. Activa Pilot ($10), Pro ($22) o Agency ($45) para descargas limpias en 8K sin marca de agua.` 
          : '';

        const assistantMsg: StudioMessage = {
          id: `asst_${Date.now()}`,
          role: 'assistant',
          text: cleanFuturaText(
            (isCorrection
              ? `¡Listo! He aplicado las correcciones a tu logotipo de ${finalBrandName} con el **Motor FUTURA 2.5**.\n\nDiseño actualizado con tipografía y vector nítido.`
              : `¡Extraordinario! He generado la identidad visual oficial para **${finalBrandName}** con nuestro **Motor FUTURA 2.5**.\n\n` +
                `💡 **Recomendación Estratégica de Futura:**\n` +
                `El logotipo es el corazón de tu identidad. Para comenzar a captar clientes y activar tus ventas hoy mismo, te recomiendo generar tus siguientes piezas comerciales esenciales:\n\n` +
                `1. 🚀 **Flyer Comercial Completo**: Campaña publicitaria con titular de impacto, beneficios y llamado a la acción en un solo render.\n` +
                `2. 📦 **Producto Personalizado en Empaque de Lujo**: Para mostrar tus productos con acabado profesional, empaque tangible y generar deseo de compra.\n\n` +
                `*Tip de Directora Creativa: Genera ambos activos para desbloquear y descargar tu Manual de Marca PDF completo.*`) + demoNote
          ),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          deliverables: {
            type: 'logos',
            brandName: finalBrandName,
            brandId: targetBrandId || activeBrand?.id,
            variations: proposals.length > 0 ? proposals : (primaryUrl ? [
              { id: 'p1', name: isCorrection ? 'Logotipo Corregido' : 'Propuesta Oficial', imageUrl: primaryUrl }
            ] : []),
            selectedLogoUrl: primaryUrl || ''
          },
          quickReplies: [
            { label: '🚀 Crear Flyer Comercial Completo', actionPrompt: `Diseñar un flyer comercial publicitario completo para ${finalBrandName}`, actionType: 'flyers' },
            { label: '📦 Renderizar Producto Personalizado en Empaque', actionPrompt: `Crear un producto personalizado de empaque con la marca ${finalBrandName}`, actionType: 'products' },
            { label: '✍️ Redactar Copy Persuasivo (Gratis)', actionPrompt: `Redactar un copy persuasivo de venta para ${finalBrandName}`, actionType: 'copys' }
          ]
        };

        setMessages(prev => {
          const next = [...prev, assistantMsg];
          saveCurrentSession(next, finalBrandName);
          return next;
        });

        recordOperationEvent({
          type: 'LOGO_GENERATION',
          description: `${isCorrection ? 'Corrección de logotipo' : 'Propuestas oficiales de logotipo'} para ${finalBrandName}`,
          modelUsed: 'ideogram/v2-turbo',
          estimatedCostUsd: 0.06,
          creditsDeducted: 1,
          brandName: finalBrandName,
          userEmail,
          prompt: assetPrompt
        });

      } else if (type === 'flyers') {
        const refFlyer = targetAssetToCorrect || currentAttachmentUrl;
        let flyerRefImage = isCorrection ? refFlyer : (currentAttachmentUrl || undefined);

        const brandPaletteText = (brandRequirements?.palette && brandRequirements.palette.length > 0)
          ? `Paleta de colores corporativos: ${brandRequirements.palette.map(c => typeof c === 'string' ? c : `${c.name} (${c.hex})`).join(", ")}.`
          : (activeBrand?.colors && activeBrand.colors.length > 0)
            ? `Colores corporativos: ${activeBrand.colors.map(c => typeof c === 'string' ? c : `${(c as any).name || ''} (${(c as any).hex})`).join(", ")}.`
            : '';

        const effectiveFlyerColors = (brandRequirements?.palette && brandRequirements.palette.length > 0)
          ? brandRequirements.palette.map(p => typeof p === 'string' ? { hex: p, name: p } : { hex: p.hex, name: p.name || p.hex })
          : (activeBrand?.colors && activeBrand.colors.length > 0)
            ? activeBrand.colors.map(p => typeof p === 'string' ? { hex: p, name: p } : { hex: (p as any).hex, name: (p as any).name || (p as any).hex })
            : undefined;

        const brandNiche = brandRequirements?.niche || activeBrand?.description || 'Comercial y Publicitario';

        // ──────────────────────────────────────────────────────────────────────────
        // FILTRO CREATIVO Y CONTROL DE CALIDAD PREVIO (FOTO DEL CLIENTE)
        // Si el cliente adjunta su propia fotografía (trabajo, local, producto o servicio),
        // pasa primero por el análisis estricto de Gemini Flash para proteger la línea de marca.
        // ──────────────────────────────────────────────────────────────────────────
        const isClientProvidedPhoto = Boolean(
          !isCorrection && 
          currentAttachmentUrl && 
          typeof currentAttachmentUrl === 'string' &&
          (
            /\b(?:foto|trabajo|obra|paciente|consulta|consultorio|diente|instalaci|taller|local|tienda|comida|plato|auto|nuestro|mi\s+foto|mis\s+fotos|foto\s+propia|cliente)\b/i.test(assetPrompt) ||
            attachedImage === currentAttachmentUrl
          )
        );

        let detectedPhotoSubject = "";

        if (isClientProvidedPhoto && currentAttachmentUrl) {
          console.log("[FUTURA STUDIO] 🔍 Evaluando fotografía del cliente con Filtro de Calidad Creativa...");
          const qualityCheck = await analyzePhotoQuality(currentAttachmentUrl, brandNiche, finalBrandName);
          
          if (!qualityCheck.approved) {
            // Rechazo pedagógico con métricas transparentes sin consumir tokens
            const c = qualityCheck.criteria;
            const getIcon = (st?: string) => st === 'pass' ? '🟢' : (st === 'warning' ? '🟡' : '🔴');
            
            const rejectMsg: StudioMessage = {
              id: `quality_reject_${Date.now()}`,
              role: 'assistant',
              text: cleanFuturaText(
                `📋 **Control de Calidad Fotográfica FUTURA** (Puntuación: ${qualityCheck.score}/100)\n\n` +
                `Para garantizar que los flyers de **${finalBrandName}** mantengan un estándar publicitario comercial de alto impacto, examinamos tu imagen antes de procesarla:\n\n` +
                `• **Resolución:** ${getIcon(c.resolution?.status)} ${c.resolution?.detail || 'Ajustable'}\n` +
                `• **Iluminación:** ${getIcon(c.lighting?.status)} ${c.lighting?.detail || 'Ajustable'}\n` +
                `• **Enfoque:** ${getIcon(c.focus?.status)} ${c.focus?.detail || 'Ajustable'}\n` +
                `• **Composición:** ${getIcon(c.composition?.status)} ${c.composition?.detail || 'Ajustable'}\n` +
                `• **Limpieza visual:** ${getIcon(c.cleanliness?.status)} ${c.cleanliness?.detail || 'Ajustable'}\n` +
                `• **Alineación al rubro:** ${getIcon(c.relevance?.status)} ${c.relevance?.detail || 'Ajustable'}\n\n` +
                `💡 **Diagnóstico Creativo:** ${qualityCheck.feedback}\n\n` +
                `¿Deseas subir otra foto con mejor iluminación y encuadre, o prefieres que la IA genere la escena publicitaria completa desde cero?`
              ),
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              quickReplies: [
                { label: '📸 Subir Otra Fotografía', actionPrompt: `Adjuntar otra foto para ${finalBrandName}` },
                { label: '✨ Que la IA genere todo desde cero', actionPrompt: `Diseñar flyer publicitario comercial desde cero para ${finalBrandName}`, actionType: 'flyers' }
              ]
            };
            setMessages(prev => [...prev, rejectMsg]);
            return;
          }

          detectedPhotoSubject = qualityCheck.detectedSubject;

          if (qualityCheck.detectedRif) {
            const detectedPhotoRif = qualityCheck.detectedRif.toUpperCase();
            console.log(`[FUTURA STUDIO] 🏛️ RIF detectado en fotografía del cliente: ${detectedPhotoRif}`);
            try {
              localStorage.setItem('futura_company_rif', detectedPhotoRif);
              localStorage.setItem('futura_predictive_rif', detectedPhotoRif);
            } catch {}
            if (onUpdateProfile && profile?.companyRif !== detectedPhotoRif) {
              onUpdateProfile({ ...profile, companyRif: detectedPhotoRif });
            }
            if (activeBrand?.id) {
              activeBrand.legalRif = detectedPhotoRif;
              updateDoc(doc(db, 'projects', activeBrand.id), { legalRif: detectedPhotoRif }).catch(() => {});
            }
            setBrandRequirements(prev => ({ ...prev, legalRif: detectedPhotoRif }));
          }
        }

        const flyerCmdPlan = resolveDesignCommands({
          prompt: assetPrompt,
          explicitCommandIds: selectedDesignCommands,
          advisoryContext: brandRequirements?.valueProposition || '',
          generationType: 'flyers',
          hasClientPhoto: Boolean(isClientProvidedPhoto),
          hasBrandColors: Boolean(effectiveFlyerColors && effectiveFlyerColors.length > 0),
          hasBrandIdentity: Boolean(hasApprovedLogo || (activeBrand?.logos && activeBrand.logos.length > 0) || isCorrection),
          isLogo: false
        });
        const assetPromptWithoutCommands = flyerCmdPlan.cleanedPrompt || assetPrompt;

        const rawCleanAssetPrompt = assetPromptWithoutCommands
          .replace(/^(?:crear\s+(?:un\s+)?flyer\s+publicitario\s+de\s+alto\s+impacto\s+para|diseñar\s+(?:un\s+)?flyer\s+comercial\s+(?:de\s+alta\s+gama\s+)?con\s+el\s+logotipo\s+oficial\s+de|crear\s+(?:un\s+)?flyer\s+comercial\s+para|create\s+(?:a\s+)?(?:commercial\s+|advertising\s+)?flyer\s+(?:for\s+)?|design\s+(?:a\s+)?(?:commercial\s+)?flyer\s+(?:for\s+)?|make\s+(?:a\s+)?flyer\s+(?:for\s+)?)\s+[^,.:\n]+/i, '')
          .trim();

        const isAffirmationFlyerPrompt = isOpinionOrAffirmationPhrase(rawCleanAssetPrompt) || /^(dale|hazlo|hazlos|procede|adelante|sí|si|ok|listo|__confirm_token_task__)$/i.test(rawCleanAssetPrompt);
        const synthesizedFlyerDetails = [
          brandRequirements?.niche ? `Campaña publicitaria comercial para: ${brandRequirements.niche}` : '',
          brandRequirements?.valueProposition ? `Propuesta de valor: ${brandRequirements.valueProposition}` : '',
          brandRequirements?.visualSymbolConcept ? `Sujeto visual clave: ${brandRequirements.visualSymbolConcept}` : ''
        ].filter(Boolean).join('. ');

        const cleanAssetPrompt = (isAffirmationFlyerPrompt || !rawCleanAssetPrompt)
          ? (synthesizedFlyerDetails || 'Campaña publicitaria comercial de alto impacto')
          : [rawCleanAssetPrompt, synthesizedFlyerDetails].filter(Boolean).join('. ');

        // ──────────────────────────────────────────────────────────────────────────
        // RESOLUCIÓN PREDICTIVA DEL RIF LEGAL Y SELLO EN FLYERS
        // Busca el RIF en: requerimientos de marca -> marca activa -> perfil de usuario -> almacenamiento local -> cuenta master -> regex prompt
        // NOTA: Cuentas Demo/Gratuitas NO reciben sello RIF — es un beneficio exclusivo de membresía.
        // ──────────────────────────────────────────────────────────────────────────
        const _rawResolvedRif = 
          brandRequirements?.legalRif ||
          activeBrand?.legalRif ||
          profile?.companyRif ||
          (typeof localStorage !== 'undefined' ? (localStorage.getItem('futura_company_rif') || localStorage.getItem('futura_predictive_rif')) : '') ||
          (userEmail === 'heczaroficial@gmail.com' ? 'V-24829302-7' : '') ||
          (assetPrompt.match(/[VJEGPvjegp]-?\d{7,9}-?[\dX\d]/i)?.[0]?.toUpperCase() || '') ||
          '';
        // Cuentas Demo no reciben sello RIF en sus generaciones gratuitas
        const resolvedLegalRif = isDemoAccount(profile, userEmail) ? '' : _rawResolvedRif;

        // ── EXTRACCIÓN DE INFO COMERCIAL DEL PROMPT DEL USUARIO ──
        const fullText = `${assetPromptWithoutCommands || ''} ${cleanAssetPrompt || ''}`;
        
        let adHeadline = "";
        const hlMatch = (assetPromptWithoutCommands || "").match(/titular(?: principal)?:\s*["']?([^"'\n]+)["']?/i);
        if (hlMatch && hlMatch[1]) {
          adHeadline = hlMatch[1].trim();
        } else if (cleanAssetPrompt && cleanAssetPrompt.length < 45 && !cleanAssetPrompt.includes(',')) {
          adHeadline = cleanAssetPrompt.trim();
        } else {
          adHeadline = brandNiche.toUpperCase();
        }

        let adCta = "¡CONTÁCTANOS HOY!";
        const ctaMatch = (assetPrompt || "").match(/(?:llamado a la acción|cta|contacto|whatsapp|instagram|pedidos):\s*["']?([^"'\n]+)["']?/i);
        if (ctaMatch && ctaMatch[1]) adCta = ctaMatch[1].trim();

        // Extraer líneas de producto/precio (ej: "jamón a 3500bs", "franelas a $25", "combo 2x1 por Bs. 5000")
        const priceLines: string[] = [];
        const priceRegex = /([a-záéíóúñü\s]{2,40})\s*(?:a|por|x|=|—|–|-)\s*(\$\s*[\d.,]+|Bs\.?\s*[\d.,]+|[\d.,]+\s*(?:Bs|bs|USD|usd|\$))/gi;
        let priceMatch2;
        while ((priceMatch2 = priceRegex.exec(fullText)) !== null) {
          const product = priceMatch2[1].trim();
          const price = priceMatch2[2].trim();
          priceLines.push(`${product} — ${price}`);
        }
        const explicitLines = fullText.match(/(?:^|\n|,\s*)([^,\n]{3,35})\s+\$[\d.,]+/gim);
        if (explicitLines) {
          explicitLines.forEach(line => {
            const clean = line.replace(/^[,\s]+/, '').trim();
            if (!priceLines.some(p => p.includes(clean.split(/\s+\$/)[0]))) {
              priceLines.push(clean);
            }
          });
        }

        // Extraer info de contacto/ubicación (Fecha, Información, Correo, Instagram)
        let contactInfo = '';
        const phoneMatch = fullText.match(/(?:(?:tel[eé]?f?(?:ono)?|cel|whatsapp|wsp|llamar|contacto)\s*[:.]?\s*)?(\+?\d{1,4}[\s.-]?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{2,4})/i);
        const addrMatch = fullText.match(/(?:ubicad[oa]s?\s+en\s+|direcci[oó]n\s*:\s*|(?:en\s+(?:la|el)\s+))([^.,]{8,80})/i);
        const igMatch = fullText.match(/@([a-zA-Z0-9._]{2,30})/);
        const emailMatch = fullText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
        const dateMatch = fullText.match(/(?:fecha|v[aá]lido\s+hasta|desde\s+el|del\s+\d{1,2}|inicia|horario)\s*[:.]?\s*([^\n,.]{4,40})/i);
        
        const contactParts: string[] = [];
        if (dateMatch) contactParts.push(`📅 ${dateMatch[1].trim()}`);
        if (igMatch) contactParts.push(`📸 @${igMatch[1]}`);
        if (emailMatch) contactParts.push(`✉️ ${emailMatch[0].trim()}`);
        if (phoneMatch) contactParts.push(`📞 ${phoneMatch[1].trim()}`);
        if (addrMatch) contactParts.push(`📍 ${addrMatch[1].trim()}`);
        if (contactParts.length > 0) {
          contactInfo = contactParts.join(' | ');
        }

        // Sincronizar automáticamente datos de contacto detectados a la marca en Firestore
        if (activeBrand?.id && (igMatch || emailMatch)) {
          const updatesToBrand: any = {};
          if (igMatch && !activeBrand.instagram) {
            updatesToBrand.instagram = `@${igMatch[1]}`;
            activeBrand.instagram = `@${igMatch[1]}`;
          }
          if (emailMatch && !(activeBrand as any).contactEmail) {
            updatesToBrand.contactEmail = emailMatch[0].trim();
            (activeBrand as any).contactEmail = emailMatch[0].trim();
          }
          if (Object.keys(updatesToBrand).length > 0) {
            updateDoc(doc(db, 'projects', activeBrand.id), {
              ...updatesToBrand,
              updatedAt: serverTimestamp()
            }).catch(e => console.warn("Could not sync detected contact to brand in firestore:", e));
          }
        }

        // Determinar si la marca cuenta con logotipo oficial (cargado o generado en Bóveda)
        const resolvedOfficialLogo = 
          (!isClientProvidedPhoto ? currentAttachmentUrl : undefined) ||
          (activeBrand?.logos && activeBrand.logos.length > 0 ? activeBrand.logos[0] : undefined) ||
          (Array.isArray(messages) ? messages : []).slice().reverse().find(m => m.deliverables?.type === 'logos' && (m.deliverables.selectedLogoUrl || m.deliverables.variations?.[0]?.imageUrl))?.deliverables?.selectedLogoUrl;
        const hasOfficialLogo = Boolean(resolvedOfficialLogo);

        // Si el cliente proveyó su propia foto aprobada, construimos el Comando Maestro de Ideogram con su sujeto; si no, el de Ideogram desde cero
        const flyerPrompt = isClientProvidedPhoto
          ? buildClientPhotoFlyerPrompt({
              brandName: finalBrandName,
              niche: brandNiche,
              colors: effectiveFlyerColors as any,
              photoDescription: detectedPhotoSubject,
              userInstruction: cleanAssetPrompt || assetPromptWithoutCommands,
              legalRif: resolvedLegalRif,
              designCommands: flyerCmdPlan.allCommands
            })
          : (isCorrection
              ? `CORRECCIÓN EXACTA PARA EL FLYER PUBLICITARIO: "${cleanAssetPrompt || assetPromptWithoutCommands}". Marca: "${finalBrandName}". Actividad / Rubro: ${brandNiche}. Mantener la composición de la escena publicitaria previa aplicando los ajustes solicitados. PROHIBIDO DIBUJAR SUBTÍTULOS O PALABRAS EN IDIOMAS FALSOS (cero texto inventado bajo la marca, cero palabras distorsionadas). Dejar el tercio superior limpio para el logotipo corporativo.`
              : `Fotografía publicitaria comercial de alto impacto para la campaña de "${finalBrandName}". Actividad: ${brandNiche}. ${brandPaletteText} ${cleanAssetPrompt || assetPromptWithoutCommands}. Composición publicitaria cinematográfica fotorrealista para redes sociales formato 4:5, espacio negativo amplio en el tercio superior para el logotipo corporativo oficial, iluminación dramática de estudio publicitario. PROHIBIDO dibujar círculos, sellos, sellos de goma, emblemas o medallones planos ocupando el centro del lienzo. PROHIBIDO DIBUJAR SUBTÍTULOS O PALABRAS EN IDIOMAS FALSOS (cero texto inventado bajo la marca, cero palabras distorsionadas).`);

        // Detección de relación de aspecto solicitada en el texto del usuario (default: 4:5 para máximo impacto en feed)
        let targetAspectRatio: '1:1' | '4:5' | '9:16' | '16:9' = flyerCmdPlan.recommendedAspectRatio || '4:5';
        const ratioMatch = (cleanAssetPrompt || assetPromptWithoutCommands).match(/\b(1:1|4:5|9:16|16:9|1\s*a\s*1|4\s*a\s*5|9\s*a\s*16|cuadrad[oa]|vertical|historia[s]?|stor(y|ies)|feed|reels?|estados?|horizontal|banner)\b/i);
        if (ratioMatch) {
          const rm = ratioMatch[1].toLowerCase();
          if (rm.includes('1:1') || rm.includes('1 a 1') || rm.includes('cuadrad')) targetAspectRatio = '1:1';
          else if (rm.includes('9:16') || rm.includes('9 a 16') || rm.includes('historia') || rm.includes('stor') || rm.includes('estado') || rm.includes('reel')) targetAspectRatio = '9:16';
          else if (rm.includes('16:9') || rm.includes('16 a 9') || rm.includes('banner') || rm.includes('horizontal')) targetAspectRatio = '16:9';
          else targetAspectRatio = '4:5';
        }

        if (!isClientProvidedPhoto && hasOfficialLogo && resolvedOfficialLogo) {
          flyerRefImage = resolvedOfficialLogo;
        }

        const res: any = await generateCreativeImage(
          flyerPrompt,
          targetAspectRatio,
          undefined,
          {
            brandName: finalBrandName,
            niche: brandNiche,
            generationType: 'flyers',
            referenceImage: flyerRefImage,
            clientPhoto: isClientProvidedPhoto ? currentAttachmentUrl : undefined,
            clientPhotoDescription: detectedPhotoSubject || undefined,
            isCorrection: Boolean(isCorrection),
            colors: effectiveFlyerColors,
            isPremium: profile.isPremium,
            isMaster: isMaster,
            activePlan: profile?.activePlan || 'free',
            userEmail,
            legalRif: resolvedLegalRif,
            hasBrandLogo: hasOfficialLogo,
            hasClientLogo: hasOfficialLogo,
            productLines: priceLines.length > 0 ? priceLines : undefined,
            headline: adHeadline || undefined,
            ctaText: adCta || undefined,
            contactLine: contactInfo || undefined,
            location: addrMatch ? addrMatch[1].trim() : undefined,
            magnificTexture: (assetPrompt.match(/textura\s+magnific(?:\s*8k)?\s*:\s*([^.\n]+)/i)?.[1]?.trim()) || undefined,
            designCommands: flyerCmdPlan.allCommands,
            fontStyle: brandRequirements?.visualStyle || undefined
          }
        );

        let flyerUrl = typeof res === 'string' 
          ? res 
          : (res?.imageUrl || (Array.isArray(res?.variations) && res.variations[0]?.imageUrl) || '');
        const resolvedFlyerCommands: string[] = Array.isArray(res?.appliedCommands) && res.appliedCommands.length > 0
          ? res.appliedCommands
          : flyerCmdPlan.allCommands;

        // ──────────────────────────────────────────────────────────────────────────
        // COMPOSICIÓN DEL LOGOTIPO OFICIAL Y RIF LEGAL
        // Si el cliente tiene logo, lo estampamos nítido en la cabecera limpia.
        // ──────────────────────────────────────────────────────────────────────────
        // COMPOSICIÓN AUTOMÁTICA DEL LOGOTIPO OFICIAL Y RIF LEGAL
        // Si el cliente tiene logo, lo estampamos automáticamente nítido en la cabecera limpia.
        // Si tiene RIF, estampamos el sello legal en la esquina.
        // ──────────────────────────────────────────────────────────────────────────
        if (flyerUrl && (hasOfficialLogo || (resolvedLegalRif && resolvedLegalRif.trim().length > 2) || (contactInfo && contactInfo.trim().length > 2))) {
          try {
            console.log(`[FUTURA STUDIO] 🎯 Componiendo automáticamente logotipo oficial, datos de contacto y sello legal en el flyer...`);
            flyerUrl = await stampOfficialLogoOnFlyer(
              flyerUrl, 
              hasOfficialLogo ? (resolvedOfficialLogo || undefined) : undefined, 
              {
                brandName: finalBrandName,
                legalRif: resolvedLegalRif || undefined,
                contactInfo: contactInfo || undefined,
                position: 'top-center',
                containerStyle: 'auto',
                colorTreatment: 'auto',
                cleanHeaderArea: false
              }
            );
          } catch (stampErr) {
            console.warn("Could not stamp official logo/RIF on flyer:", stampErr);
          }
        }

        const isDemo = isUsingFreeEmailTrial || isDemoAccount(profile, userEmail);
        if (isDemo && flyerUrl && !res?.isWatermarked) {
          flyerUrl = await applyDemoWatermarkToUrl(flyerUrl, true);
        }
        if (isUsingFreeEmailTrial && flyerUrl) {
          markFreeEmailTrialConsumed();
        }

        const flyerDemoNote = isDemo
          ? `\n\n✨ **Prueba Gratuita (marca discreta \`futuraia\`):** Este flyer incluye la marca semitransparente \`futuraia\` en la esquina inferior derecha. Para obtener renders limpios en 8K sin marca de agua, activa tu membresía en FUTURA.`
          : '';

        const modelUsedLabel = 'FUTURA 2.5';

        const rifBadgeNote = resolvedLegalRif 
          ? `\n\n🏛️ **Sello Legal RIF (${resolvedLegalRif}):** Integrado de forma predictiva y estampado en el pie del afiche con tipografía de alta fidelidad.` 
          : '';

        const assistantMsg: StudioMessage = {
          id: `asst_${Date.now()}`,
          role: 'assistant',
          text: cleanFuturaText(
            (isCorrection
              ? `¡Listo! He aplicado las correcciones a tu flyer publicitario de ${finalBrandName} con tu logotipo oficial y sello legal RIF.`
              : (isClientProvidedPhoto
                  ? `¡Tu flyer publicitario comercial con tu **fotografía de trabajo** para **${finalBrandName}** ha quedado de nivel mundial!\n\n` +
                    `Renderizado con el **Motor FUTURA 2.5**: composición publicitaria completa con vectores, gradientes, iluminación de estudio, tipografía nítida y tu trabajo en el centro de atención.`
                  : `¡Tu flyer publicitario completo para **${finalBrandName}** ha quedado impecable con tu logotipo oficial!\n\n` +
                    `Renderizado en el **Motor FUTURA 2.5**: logotipo oficial integrado con máxima nitidez, titular comercial legible, fotografía fotorrealista de alta definición y llamado a la acción directo.`
                ) +
                rifBadgeNote +
                `\n\n💡 **Opciones directas:** Puedes solicitar correcciones al flyer en cualquier momento o avanzar con tu Producto Personalizado de Producto.`) + flyerDemoNote
          ),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          deliverables: {
            type: 'flyers',
            brandName: finalBrandName,
            brandId: targetBrandId || activeBrand?.id,
            flyerUrl: flyerUrl || '',
            baseFlyerUrl: flyerUrl || undefined,
            officialLogoUrl: hasOfficialLogo ? resolvedOfficialLogo : undefined,
            headline: `Campaña ${finalBrandName}`,
            subtext: assetPromptWithoutCommands,
            appliedCommands: resolvedFlyerCommands
          },
          quickReplies: [
            { label: '✏️ Corregir este Flyer', actionPrompt: `Corregir este flyer: ` },
            { label: '🏛️ Incluir RIF Legal', actionPrompt: `Agregar el RIF legal en la esquina inferior de este flyer de ${finalBrandName}` },
            { label: '📦 Renderizar Mockup en Empaque', actionPrompt: `Crear un producto personalizado comercial de caja de empaque premium de lujo con la marca ${finalBrandName}`, actionType: 'products' },
            { label: '🔥 Crear Otra Versión desde Cero', actionPrompt: `Diseñar otro flyer publicitario para ${finalBrandName}`, actionType: 'flyers' },
            { label: '✍️ Redactar Copy para Redes (Gratis)', actionPrompt: `Redactar un copy persuasivo de venta para acompañar este flyer de ${finalBrandName}`, actionType: 'copys' }
          ]
        };

        setMessages(prev => {
          const next = [...prev, assistantMsg];
          saveCurrentSession(next, finalBrandName);
          return next;
        });

        recordOperationEvent({
          type: 'FLYER_GENERATION',
          description: `${isCorrection ? 'Corrección de flyer publicitario' : (isClientProvidedPhoto ? 'Flyer con foto del cliente' : 'Flyer publicitario comercial')} para ${finalBrandName}`,
          modelUsed: isClientProvidedPhoto ? 'black-forest-labs/FLUX.1-kontext-pro' : 'ideogram/ideogram-3.0',
          estimatedCostUsd: 0.08,
          creditsDeducted: 1,
          brandName: finalBrandName,
          userEmail,
          prompt: assetPrompt
        });

      } else if (type === 'products') {
        const refMockup = targetAssetToCorrect || currentAttachmentUrl || (activeBrand?.savedMockups && activeBrand.savedMockups.length > 0 ? activeBrand.savedMockups[0] : undefined) || (Array.isArray(messages) ? messages : []).slice().reverse().find(m => m.deliverables?.type === 'products')?.deliverables?.mockupUrl;

        const brandPaletteText = (brandRequirements?.palette && brandRequirements.palette.length > 0)
          ? `Paleta de colores corporativos: ${brandRequirements.palette.map(c => typeof c === 'string' ? c : `${c.name} (${c.hex})`).join(", ")}.`
          : (activeBrand?.colors && activeBrand.colors.length > 0)
            ? `Colores corporativos: ${activeBrand.colors.map(c => typeof c === 'string' ? c : `${(c as any).name || ''} (${(c as any).hex})`).join(", ")}.`
            : '';

        const effectiveMockupColors = (brandRequirements?.palette && brandRequirements.palette.length > 0)
          ? brandRequirements.palette.map(p => typeof p === 'string' ? { hex: p, name: p } : { hex: p.hex, name: p.name || p.hex })
          : (activeBrand?.colors && activeBrand.colors.length > 0)
            ? activeBrand.colors.map(p => typeof p === 'string' ? { hex: p, name: p } : { hex: (p as any).hex, name: (p as any).name || (p as any).hex })
            : undefined;

        // ──────────────────────────────────────────────────────────────────────────
        // FILTRO CREATIVO Y EVALUACIÓN DE PRODUCTO / EMPAQUE PARA PRODUCTO PERSONALIZADO
        // Si el cliente sube su empaque real, frasco, termo o soporte físico,
        // Gemini Flash identifica la geometría exacta para reproducir el render 3D.
        // ──────────────────────────────────────────────────────────────────────────
        let detectedProductSubject = "";
        if (!isCorrection && currentAttachmentUrl && typeof currentAttachmentUrl === 'string') {
          console.log("[FUTURA STUDIO] 🔍 Evaluando referencia de producto / empaque del cliente...");
          const productQualityCheck = await analyzePhotoQuality(
            currentAttachmentUrl, 
            activeBrand?.description || 'Empaque Comercial', 
            finalBrandName, 
            'products'
          );

          if (!productQualityCheck.approved) {
            const c = productQualityCheck.criteria;
            const getIcon = (st?: string) => st === 'pass' ? '🟢' : (st === 'warning' ? '🟡' : '🔴');
            const rejectMsg: StudioMessage = {
              id: `mockup_quality_reject_${Date.now()}`,
              role: 'assistant',
              text: cleanFuturaText(
                `📋 **Control de Calidad de Producto / Empaque 3D** (Puntuación: ${productQualityCheck.score}/100)\n\n` +
                `Para que el Producto Personalizado de **${finalBrandName}** conserve un realismo fotorrealista de nivel comercial, evaluamos tu referencia:\n\n` +
                `• **Definición del empaque:** ${getIcon(c.resolution?.status)} ${c.resolution?.detail || 'Ajustable'}\n` +
                `• **Visibilidad del objeto:** ${getIcon(c.focus?.status)} ${c.focus?.detail || 'Ajustable'}\n` +
                `• **Iluminación del volumen:** ${getIcon(c.lighting?.status)} ${c.lighting?.detail || 'Ajustable'}\n` +
                `• **Limpieza visual:** ${getIcon(c.cleanliness?.status)} ${c.cleanliness?.detail || 'Ajustable'}\n\n` +
                `💡 **Recomendación de Packaging:** ${productQualityCheck.feedback}\n\n` +
                `¿Deseas subir otra foto del empaque con mejor ángulo, o prefieres seleccionar uno de nuestros formatos 3D prediseñados?`
              ),
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              quickReplies: [
                { label: '📦 Subir Otra Foto de Empaque', actionPrompt: `Adjuntar otra foto de referencia de empaque para ${finalBrandName}` },
                { label: '🥤 Termo / Tumbler Térmico', actionPrompt: `Producto Personalizado de termo tumbler térmico de acero para ${finalBrandName}`, actionType: 'products' },
                { label: '🎁 Caja de Empaque de Lujo', actionPrompt: `Producto Personalizado de caja de empaque rígido premium de lujo para ${finalBrandName}`, actionType: 'products' }
              ]
            };
            setMessages(prev => [...prev, rejectMsg]);
            return;
          }

          detectedProductSubject = productQualityCheck.detectedSubject;
        }

        const isAffirmationMockupPrompt = isOpinionOrAffirmationPhrase(assetPrompt) || /^(dale|hazlo|hazlos|procede|adelante|sí|si|ok|listo|__confirm_token_task__)$/i.test(assetPrompt.trim());
        const synthesizedMockupDetails = [
          brandRequirements?.niche ? `Empaque y merchandising para: ${brandRequirements.niche}` : '',
          brandRequirements?.visualSymbolConcept ? `Elemento visual: ${brandRequirements.visualSymbolConcept}` : '',
          brandRequirements?.valueProposition ? `Enfoque: ${brandRequirements.valueProposition}` : ''
        ].filter(Boolean).join('. ');

        const cleanAssetPromptForMockup = (isAffirmationMockupPrompt || assetPrompt.length < 5)
          ? synthesizedMockupDetails
          : assetPrompt;

        const effectiveMockupNiche = brandRequirements?.niche || activeBrand?.description || 'Empaque Comercial';

        const mockupPrompt = isCorrection
          ? `CORRECCIÓN SOLICITADA PARA EL PRODUCTO PERSONALIZADO: "${cleanAssetPromptForMockup}". Marca "${finalBrandName}". ${brandPaletteText} Aplicar las modificaciones visuales exactas sobre el producto.`
          : (detectedProductSubject
              ? `Photorealistic 3D product commercial mockup for brand "${finalBrandName}". Faithfully replicating the client reference physical item: ${detectedProductSubject}. ${brandPaletteText} ${cleanAssetPromptForMockup}. Studio lighting, luxury presentation, clean texture, depth of field.`
              : `Photorealistic 3D product mockup for brand "${finalBrandName}". ${brandPaletteText} ${cleanAssetPromptForMockup}. Studio lighting, luxury presentation, clean texture, depth of field.`);

        const mockupCmdPlan = resolveDesignCommands({
          prompt: assetPrompt,
          explicitCommandIds: selectedDesignCommands,
          generationType: 'products',
          hasClientPhoto: Boolean(currentAttachmentUrl),
          hasBrandColors: Boolean(effectiveMockupColors && effectiveMockupColors.length > 0),
          hasBrandIdentity: true,
          isLogo: false
        });
        const rawMockupRef = isCorrection ? (refMockup || currentAttachmentUrl) : (currentAttachmentUrl || undefined);
        const mockupRefStr = typeof rawMockupRef === 'string' ? rawMockupRef : (rawMockupRef as any)?.imageUrl;
        const res: any = await generateCreativeImage(
          mockupPrompt,
          "1:1",
          undefined,
          {
            brandName: finalBrandName,
            niche: effectiveMockupNiche,
            generationType: 'products',
            referenceImage: mockupRefStr,
            clientPhoto: !isCorrection && mockupCmdPlan.enforceKeepProduct ? mockupRefStr : undefined,
            isCorrection: Boolean(isCorrection),
            colors: effectiveMockupColors,
            isPremium: profile.isPremium,
            isMaster: isMaster,
            activePlan: profile?.activePlan || 'free',
            userEmail,
            designCommands: mockupCmdPlan.allCommands,
            fontStyle: brandRequirements?.visualStyle || undefined
          }
        );

        let mockupUrl = typeof res === 'string' 
          ? res 
          : (res?.imageUrl || (Array.isArray(res?.variations) && res.variations[0]?.imageUrl) || '');
        const resolvedMockupCommands: string[] = Array.isArray(res?.appliedCommands) && res.appliedCommands.length > 0
          ? res.appliedCommands
          : mockupCmdPlan.allCommands;

        const isDemo = isUsingFreeEmailTrial || isDemoAccount(profile, userEmail);
        if (isDemo && mockupUrl && !res?.isWatermarked) {
          mockupUrl = await applyDemoWatermarkToUrl(mockupUrl, true);
        }
        if (isUsingFreeEmailTrial && mockupUrl) {
          markFreeEmailTrialConsumed();
        }

        const mockupDemoNote = isDemo
          ? `\n\n✨ **Prueba Gratuita (marca discreta \`futuraia\`):** Este mockup incluye la marca semitransparente \`futuraia\` en la esquina inferior derecha. Activa tu membresía para descargar tus empaques en máxima resolución sin marcas de agua.`
          : '';

        const assistantMsg: StudioMessage = {
          id: `asst_${Date.now()}`,
          role: 'assistant',
          text: cleanFuturaText(
            (isCorrection
              ? `¡Listo! He aplicado las correcciones a tu producto personalizado de ${finalBrandName} en Ideogram 3.0.`
              : `¡Tu Producto Personalizado comercial para **${finalBrandName}** ha sido renderizado con éxito en **Ideogram 3.0**!\n\n` +
                `El nombre y la identidad de marca grabados en relieve sobre el producto físico transmiten una calidad de nivel internacional.\n\n` +
                `💡 **Recomendación de Futura para maximizar tus resultados:**\n` +
                `1. 🚀 Renderiza tu **Flyer Comercial Completo** para lanzar una campaña de venta promocionando este producto.\n` +
                `2. 📦 Genera un segundo formato de producto (caja, botella o textil corporativo) para diversificar tu catálogo visual.\n` +
                `3. 📄 Ya puedes exportar tu **Manual de Marca PDF** con todos tus activos unificados.\n\n` +
                `¿Qué diseño deseas generar ahora?`) + mockupDemoNote
          ),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          deliverables: {
            type: 'products',
            brandName: finalBrandName,
            brandId: targetBrandId || activeBrand?.id,
            mockupUrl: mockupUrl || '',
            mockupType: assetPrompt,
            appliedCommands: resolvedMockupCommands
          },
          quickReplies: [
            { label: '🚀 Crear Flyer Comercial de este Producto', actionPrompt: `Diseñar un flyer comercial publicitario completo para ${finalBrandName}`, actionType: 'flyers' },
            { label: '📦 Renderizar Otro Formato de Mockup', actionPrompt: `Producto Personalizado comercial de caja de empaque premium de lujo con la marca ${finalBrandName}`, actionType: 'products' },
            { label: '👕 Renderizar Camiseta / Textil Corporativo', actionPrompt: `Mockup textil fotorrealista de camiseta negra premium con el logotipo oficial de ${finalBrandName}`, actionType: 'products' },
            { label: '📄 Descargar Manual de Marca PDF', actionPrompt: `Descargar manual de marca completo para ${finalBrandName}` }
          ]
        };

        setMessages(prev => {
          const next = [...prev, assistantMsg];
          saveCurrentSession(next, finalBrandName);
          return next;
        });

        recordOperationEvent({
          type: 'MOCKUP_GENERATION',
          description: `${isCorrection ? 'Corrección de producto personalizado' : 'Producto Personalizado comercial'} para ${finalBrandName}`,
          modelUsed: 'ideogram/ideogram-3.0',
          estimatedCostUsd: 0.08,
          creditsDeducted: 1,
          brandName: finalBrandName,
          userEmail,
          prompt: assetPrompt
        });

      } else if (type === 'copys') {
        const isEnglishCopy = /\b(?:the|and|with|for|make|create|write|caption|post|brand|business|launch|discount|shop|store|sales|offer|product|shoes|food)\b/i.test(assetPrompt) && !/\b(?:de|en|con|para|por|el|la|los|las|marca)\b/i.test(assetPrompt);
        const copyText = await generateSocialCopy({
          copyType: 'advertising',
          platform: 'Instagram',
          tone: isEnglishCopy ? 'High-conversion persuasive direct response (SPE)' : 'Persuasivo y directo de alta conversión (SPE)',
          clientDetails: assetPrompt,
          extraContext: `Marca: ${finalBrandName}. Rubro: ${activeBrand?.description || 'Comercial'}`,
          language: isEnglishCopy ? 'en' : 'es',
          projectName: finalBrandName,
          projectDescription: activeBrand?.description || ''
        });

        const assistantMsg: StudioMessage = {
          id: `asst_${Date.now()}`,
          role: 'assistant',
          text: cleanFuturaText(
            isEnglishCopy
              ? `Copy written and optimized for ${finalBrandName}!\n\nEngineered with psychological scroll-stopping hooks to turn readers into paying customers.`
              : `¡Copy redactado y optimizado para ${finalBrandName}!\n\nEstructurado con ganchos psicológicos para detener el scroll y convertir lectores en clientes.`
          ),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          deliverables: {
            type: 'copys',
            brandName: finalBrandName,
            brandId: targetBrandId || activeBrand?.id,
            copyText: cleanCopyForSocial(copyText)
          },
          quickReplies: isEnglishCopy ? [
            { label: '📢 Create Flyer for this Copy', actionPrompt: `Design a commercial flyer for this copy of ${finalBrandName}` },
            { label: '🎨 Design Logo', actionPrompt: `Design 4 logo proposals for ${finalBrandName}` }
          ] : [
            { label: '📢 Crear Flyer para este Copy', actionPrompt: `Diseñar un flyer comercial para este copy de ${finalBrandName}` },
            { label: '🎨 Diseñar Logo', actionPrompt: `Diseñar 4 propuestas de logotipo para ${finalBrandName}` }
          ]
        };

        setMessages(prev => {
          const next = [...prev, assistantMsg];
          saveCurrentSession(next, finalBrandName);
          return next;
        });
      }

    } catch (err: any) {
      console.error("Generation error:", err);
      setMessages(prev => [
        ...prev,
        {
          id: `asst_err_${Date.now()}`,
          role: 'assistant',
          text: cleanFuturaText(`Hubo un inconveniente al procesar la solicitud: ${err.message || 'Error de conexión'}. Por favor reintenta.`),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsGenerating(false);
      setIsRenderingMedia(false);
      setGeneratingLabel('');
    }
  };

  // ──────────────────────────────────────────────────────────────────────────
  // TOKEN VALIDATION ENGINE: Mandatory advisory & client validation before spending
  // ──────────────────────────────────────────────────────────────────────────
  const requestTokenValidation = async (task: PendingTokenTask) => {
    const userBalance = isMaster ? 999999 : credits;
    const isTrialEligible = task.type !== 'copys' && !isMaster && userBalance < task.tokenCost && hasFreeEmailTrial;
    const hasSufficient = isMaster || userBalance >= task.tokenCost || isTrialEligible;

    if (task.type !== 'copys' && isGuest && !isMaster) {
      const regMsg = buildRegistrationRequiredMsg(task.title, task.brandName);
      setMessages(prev => {
        const next = [...prev, regMsg];
        saveCurrentSession(next, task.brandName);
        return next;
      });
      return;
    }

    if (!hasSufficient) {
      const insufficientMsg = buildMembershipRequiredMsg(task.title, task.brandName, Boolean(profile?.trialUsed));
      setMessages(prev => {
        const next = [...prev, insufficientMsg];
        saveCurrentSession(next, task.brandName);
        return next;
      });
      return;
    }

    // Ejecución directa sin pantalla extra de confirmación cuando ya tiene saldo, membresía o su prueba gratuita por correo
    setPendingTokenTask(null);
    await triggerAssetGeneration(
      task.type,
      task.prompt,
      task.brandName,
      task.attachment,
      Boolean(task.isCorrection),
      task.prevAssetUrl,
      isTrialEligible ? 0 : task.tokenCost
    );
  };

  // Main message sender
  const handleSendMessage = async (
    textToSend?: string,
    attachmentOverride?: string | null,
    voiceMeta?: { audioUrl: string; durationSec: number }
  ) => {
    const rawUserInput = (textToSend !== undefined ? textToSend : inputText).trim();
    const currentAttachment = attachmentOverride !== undefined ? attachmentOverride : attachedImage;

    if (!rawUserInput && !currentAttachment) return;
    if (isGenerating) return;

    const inlineCmdInfo = parseExplicitDesignCommands(rawUserInput);
    const isSpecialToken = /^__.*__$/.test(rawUserInput);
    const isDesignRelatedMsg =
      !isSpecialToken &&
      (inlineCmdInfo.explicitCommands.length > 0 ||
        Boolean(currentAttachment) ||
        /\b(?:flyer|afiche|poster|volante|mockup|empaque|diseñ|crea|haz|genera|campa[ñn]a|infograf|copy|anuncio|promo|oferta)/i.test(rawUserInput));
    const missingChipSlashes = isDesignRelatedMsg
      ? selectedDesignCommands
          .filter((id) => !inlineCmdInfo.explicitCommands.includes(id))
          .map((id) => `/${id}`)
      : [];
    const text = missingChipSlashes.length > 0
      ? `${rawUserInput} ${missingChipSlashes.join(' ')}`.trim()
      : rawUserInput;

    setSlashFilterQuery(null);
    setIsCommandPaletteOpen(false);

    // Interceptar apertura directa de registro / login para reclamar prueba gratuita
    if (text === '__OPEN_AUTH_REGISTER__') {
      onOpenAuth?.(true);
      return;
    }
    if (text === '__OPEN_AUTH_LOGIN__') {
      onOpenAuth?.(false);
      return;
    }

    // Interceptar apertura directa de recarga de créditos
    if (text === '__VIEW_PLANS__' || text === '__OPEN_RECHARGE_MODAL__') {
      setIsRechargeModalOpen(true);
      return;
    }

    // Interceptar subida directa de logo
    if (text === '__UPLOAD_LOGO__') {
      fileInputRef.current?.click();
      return;
    }

    // Interceptar enfoque directo al compositor para describir marca/producto
    if (text === '__FOCUS_COMPOSER__') {
      setTimeout(() => textareaRef.current?.focus(), 40);
      return;
    }

    // Interceptar consultas directas sobre recarga de créditos y pagos
    const lowerRaw = text.toLowerCase();
    const isRechargeQuery = /\b(?:recargar|recarga|comprar|adquirir|paquete|saldo)\s+(?:de\s+)?(?:cr[ée]ditos?|tokens?)|(?:c[oó]mo|d[oó]nde)\s+(?:pago|pagar|recargo|recargar)|(?:datos|coordenadas)\s+de\s+pago|pago\s+m[oó]vil|binance\s+pay\b/i.test(lowerRaw);
    if (isRechargeQuery && !lowerRaw.includes('flyer') && !lowerRaw.includes('logo')) {
      setIsRechargeModalOpen(true);
      const rechargeAsstMsg: StudioMessage = {
        id: `asst_rec_${Date.now()}`,
        role: 'assistant',
        text: cleanFuturaText(
          `### 👑 Membresías Oficiales FUTURA\n\n` +
          `Abrí la ventana rápida de activación para que elijas tu plan en 1 paso:\n\n` +
          `* **Membresía Pilot ($10 USD/mes):** 25 diseños HD + 180 asesorías IA.\n` +
          `* **Membresía Pro ($22 USD/mes):** 70 diseños 4K + Bóveda completa (Más Elegida).\n` +
          `* **Membresía Agency ($45 USD/mes):** 150 diseños 8K multimarca.\n\n` +
          `✨ **¿Necesitas un diseño especial a medida?** Escríbeme directo al WhatsApp **+58 422-0596313** y lo produzco directamente contigo.`
        ),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickReplies: [
          { label: '👑 Activar Membresía', actionPrompt: '__OPEN_RECHARGE_MODAL__' },
          { label: '📲 Diseño Especial Directo', actionPrompt: 'Quiero un diseño especial a medida por WhatsApp' }
        ]
      };
      setMessages(prev => [...prev, rechargeAsstMsg]);
      return;
    }

    // Reset inputs
    setInputText('');
    setAttachedImage(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    const userMessage: StudioMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      text: text || '(Imagen adjuntada como referencia)',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachedImage: currentAttachment,
      audioUrl: voiceMeta?.audioUrl,
      audioDurationSec: voiceMeta?.durationSec,
      isVoiceNote: Boolean(voiceMeta?.audioUrl)
    };

    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    saveCurrentSession(newHistory);

    // Enforcement real de cuota de chat/asesoría (igual que aplicaciones grandes)
    if (isGuest && !isMaster) {
      guestSessionConsultsRef.current += 1;
      if (guestSessionConsultsRef.current > 3) {
        const guestCapMsg = buildRegistrationRequiredMsg('Seguir conversando con FUTURA y desbloquear tu diseño', activeBrand?.name || pendingBrandName || 'tu marca');
        setMessages((prev) => [...prev, guestCapMsg]);
        return;
      }
    } else if (!isMaster && auth.currentUser?.uid) {
      try {
        await assertHasQuota(auth.currentUser.uid, Boolean(profile?.isPremium), 'consult', userEmail);
      } catch (consultQuotaErr: any) {
        const exhaustedMsg = buildMembershipRequiredMsg(
          'Continuar asesorías estratégicas hoy',
          activeBrand?.name || pendingBrandName || 'tu marca',
          Boolean(profile?.trialUsed)
        );
        exhaustedMsg.text = cleanFuturaText(
          `${consultQuotaErr?.message || 'Has alcanzado tu cuota de asesorías de cortesía.'}\n\n` +
          `Puedes activar **Pilot ($10)**, **Pro ($22)** o **Agency ($45)** para ampliar de inmediato tu cuota diaria y mensual de consultas y notas de voz.`
        );
        setMessages((prev) => [...prev, exhaustedMsg]);
        return;
      }
    }

    // ACTUALIZACIÓN INMEDIATA DE COLORES SI EL USUARIO LOS MENCIONA EN EL MENSAJE
    const initialColorsFromUser = extractColorsFromPrompt(text);
    if (initialColorsFromUser.length > 0) {
      setBrandRequirements(prev => {
        const isExplicitAdditive = /\b(?:agrega|agr[ée]gale|a[ñn]ade|a[ñn][aá]dele|tambi[ée]n\s+(?:en|el|con)|adicional|sumar|y\s+tambi[ée]n)\b/i.test(text);
        let nextPal: Array<{ hex: string; name: string }>;
        if (!isExplicitAdditive) {
          // REEMPLAZO LIMPIO: El usuario definió los colores para su marca/diseño
          nextPal = initialColorsFromUser.slice(0, 6);
        } else {
          const newHexes = new Set(initialColorsFromUser.map(c => c.hex.toLowerCase()));
          const existingRemaining = (prev.palette || []).filter(c => !newHexes.has(c.hex.toLowerCase()));
          nextPal = [...initialColorsFromUser, ...existingRemaining].slice(0, 6);
        }

        if (activeBrand?.id) {
          try {
            updateDoc(doc(db, 'projects', activeBrand.id), {
              colors: nextPal,
              'brandGuidelines.primaryColor': nextPal[0]?.hex || '#1E3A8A',
              'brandGuidelines.secondaryColor': nextPal[1]?.hex || '#EAB308',
              updatedAt: serverTimestamp()
            }).catch(err => console.warn("Sync brand colors err:", err));
          } catch {}
        }

        return {
          ...prev,
          palette: nextPal
        };
      });
    }

    // ──────────────────────────────────────────────────────────────────────────
    // DETECCIÓN Y VINCULACIÓN PREDICTIVA DEL RIF LEGAL EN PERFIL Y MARCA
    // Si el usuario escribe su RIF en el chat (o adjunta un documento/foto con él),
    // se guarda automáticamente en el perfil y en la marca activa para todos los diseños.
    // ──────────────────────────────────────────────────────────────────────────
    const rifMatch = text.match(/\b(?:RIF\s*[:#-]?\s*)?([VJEGPvjegp]-?\d{7,9}-?[\dX\d])\b/i);
    if (rifMatch && rifMatch[1]) {
      let cleanRif = rifMatch[1].toUpperCase().replace(/\s+/g, '');
      if (!cleanRif.includes('-')) {
        const letter = cleanRif[0];
        const digits = cleanRif.slice(1, -1);
        const last = cleanRif.slice(-1);
        cleanRif = `${letter}-${digits}-${last}`;
      }

      console.log(`[FUTURA PREDICTIVE] 🏛️ RIF detectado en mensaje: "${cleanRif}". Guardando predictivamente en perfil y marca...`);
      try {
        localStorage.setItem('futura_company_rif', cleanRif);
        localStorage.setItem('futura_predictive_rif', cleanRif);
      } catch {}

      if (onUpdateProfile && profile?.companyRif !== cleanRif) {
        onUpdateProfile({ ...profile, companyRif: cleanRif });
      }

      if (activeBrand?.id) {
        activeBrand.legalRif = cleanRif;
        try {
          updateDoc(doc(db, 'projects', activeBrand.id), {
            legalRif: cleanRif,
            updatedAt: serverTimestamp()
          }).catch(err => console.warn("Sync brand legalRif err:", err));
        } catch {}
      }

      setBrandRequirements(prev => ({
        ...prev,
        legalRif: cleanRif
      }));
    }

    // ──────────────────────────────────────────────────────────────────────────
    // NOTIFICACIÓN EXPLÍCITA DE AVANZAR SIN LOGOTIPO (PASO 1 MANERA 2)
    // ──────────────────────────────────────────────────────────────────────────
    if (/(?:no\s+(?:quiero|deseo|voy\s+a\s+usar|necesito|tengo)\s+(?:un\s+)?logo|avanzar\s+sin\s+logo|omitir\s+logo|continuar\s+sin\s+logo|sin\s+logotipo|sin\s+logo)/i.test(text)) {
      setBrandRequirements(prev => ({ ...prev, prefersNoLogo: true }));
      if (activeBrand) {
        activeBrand.prefersNoLogo = true;
      }
      if (activeBrand?.id) {
        try {
          updateDoc(doc(db, 'projects', activeBrand.id), {
            prefersNoLogo: true,
            updatedAt: serverTimestamp()
          }).catch(err => console.warn("Sync brand prefersNoLogo err:", err));
        } catch {}
      }

      const brandTarget = pendingBrandName || activeBrand?.name || brandRequirements.brandName || 'tu marca';
      const noLogoAssistantMsg: StudioMessage = {
        id: `asst_no_logo_${Date.now()}`,
        role: 'assistant',
        text: cleanFuturaText(
          `🚀 **¡Entendido perfectamente! Avanzamos directo sin logotipo.** ✨\n\n` +
          `Hemos configurado **${brandTarget}** en **Modalidad Sin Logo**: tus Flyers Comerciales y Producto Personalizado se diseñarán resaltando el nombre de tu marca con tipografía publicitaria de alto impacto en la cabecera limpia.\n\n` +
          `📢 **¿Qué producto o promoción deseas anunciar hoy?**\n` +
          `• Cuéntame tu oferta (ej: *"Combo Hamburguesa doble con papas a $6 y delivery gratis"* o *"2x1 en pizzas familiares"*)\n` +
          `• O adjunta fotos reales de tus productos para estructurar tu flyer comercial 8K de inmediato.`
        ),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, noLogoAssistantMsg]);
      return;
    }

    const lower = text.toLowerCase();

    // ──────────────────────────────────────────────────────────────────────────
    // CHECK AFFIRMATION (User says "dale", "hazlos", "sí", "adelante", "créalos", "ver mis logos", "yes", "go ahead", "sure, do it")
    // If the conversation was awaiting confirmation or user wants to proceed, IMMEDIATELY GENERATE!
    // ──────────────────────────────────────────────────────────────────────────
    const cleanAffirmation = text.trim().replace(/^[,.;!\s]+|[,.;!\s]+$/g, '').toLowerCase();
    const isAffirmation = 
      isOpinionOrAffirmationPhrase(cleanAffirmation) ||
      /^(sí|si|dale|adelante|hazlo|hazlos|hazlas|créalos|crealos|créalas|crealas|genera|generar|procede|comenzar|empieza|inicia|vamos|ok|vale|perfecto|de acuerdo|listo|me gusta|me parece bien|me gusta la idea|me encanta|me encanta la idea|buena idea|excelente idea|buena propuesta|haz el logo|haz los logos|haz el flyer|haz el mockup|yes|yeah|yep|yup|sure|go\s+ahead|do\s+it|create\s+it|create\s+them|make\s+it|make\s+them|generate|proceed|start|begin|let's\s+go|okay|agreed|done|ready|make\s+the\s+logo|make\s+the\s+logos|make\s+the\s+flyer|make\s+the\s+mockup|see\s+my\s+logos|i\s+like\s+it|i\s+like\s+the\s+idea|sounds\s+good|looks\s+good)$/i.test(cleanAffirmation) ||
      /\b(?:s[íi]\s*,?\s*(?:dale|adelante|por\s+favor|cr[ée]alos|hazlos|procede|vamos|hazlo)|quiero\s+ver\s+(?:mis\s+)?(?:4\s+)?logos?|ver\s+mis\s+logos?|adelante\s+con\s+los\s+logos|proceder\s+a\s+crearlos?|me\s+gusta\s+la\s+idea|me\s+parece\s+bien|me\s+parece\s+genial|me\s+parece\s+excelente|me\s+parece\s+perfecto|estoy\s+de\s+acuerdo|buena\s+idea|excelente\s+idea|buena\s+propuesta|as[íi]\s+est[aá]\s+bien|eso\s+me\s+gusta|eso\s+quiero|yes\s*,?\s*(?:please|go\s+ahead|do\s+it|proceed|sure|let's\s+go)|sure\s*,?\s*(?:do\s+it|go\s+ahead|proceed)|go\s+ahead|do\s+it|i\s+want\s+to\s+see\s+(?:my\s+)?(?:4\s+)?logos?|see\s+my\s+logos?|proceed\s+to\s+create(?:\s+them)?|i\s+like\s+the\s+idea|sounds\s+good|looks\s+good)\b/i.test(lower);

    // Solo cobrar o procesar directamente si el usuario dio una orden explícita de render o si ya había una tarjeta de confirmación abierta
    const isExplicitRenderCommand = /^(?:autorizar|autorizo|cobrar\s+(?:los\s+)?tokens?|consume\s+(?:los\s+)?tokens?|proceder\s+a\s+renderizar|renderizar\s+(?:los\s+)?(?:4\s+)?logos?|genera\s+(?:los\s+)?(?:4\s+)?logos?|haz\s+(?:los\s+)?(?:4\s+)?logos?|diseña\s+(?:los\s+)?(?:4\s+)?logos?|producir\s+(?:los\s+)?(?:4\s+)?logos?|damos\s+la\s+orden|renderiza\s+ya)$/i.test(cleanAffirmation);

    if (cleanAffirmation === '__confirm_token_task__' || (isAffirmation && pendingTokenTask) || isExplicitRenderCommand) {
      if (pendingTokenTask) {
        const taskToRun = { ...pendingTokenTask };
        setPendingTokenTask(null);
        await triggerAssetGeneration(
          taskToRun.type,
          taskToRun.prompt,
          taskToRun.brandName,
          taskToRun.attachment,
          taskToRun.isCorrection,
          taskToRun.prevAssetUrl,
          taskToRun.tokenCost
        );
        return;
      }

      // Si el usuario dio la orden explícita de renderizado comercial (ej: "autorizar", "renderiza los logos ya")
      if (isExplicitRenderCommand) {
        const targetType = briefingTarget || 'logos';
        const targetBrand = pendingBrandName || activeBrand?.name || brandRequirements.brandName;
        const targetCost = targetType === 'copys' ? 0 : (targetType === 'logos' ? 4 : 1);

        const synthesizedPrompt = [
          brandRequirements.visualStyle ? `Estilo visual: ${brandRequirements.visualStyle}` : '',
          brandRequirements.visualSymbolConcept ? `Símbolo o elemento clave: ${brandRequirements.visualSymbolConcept}` : '',
          brandRequirements.niche ? `Rubro comercial: ${brandRequirements.niche}` : '',
          brandRequirements.valueProposition ? `Propuesta de valor: ${brandRequirements.valueProposition}` : ''
        ].filter(Boolean).join('. ');

        const effectivePromptForAffirmation = synthesizedPrompt || text;

        if (targetBrand && targetBrand !== 'Mi Marca' && (synthesizedPrompt.length > 10 || text.length > 20)) {
          console.log(`[FUTURA STUDIO] 🚀 Ejecutando renderizado directo para ${targetType} (${targetBrand})`);
          await triggerAssetGeneration(
            targetType,
            effectivePromptForAffirmation,
            targetBrand,
            currentAttachment,
            false,
            undefined,
            targetCost
          );
          return;
        }
      }
    }

    // AUTO-SAVE UPLOADED LOGO TO BRAND VAULT
    if (currentAttachment && activeBrand?.id) {
      const isLogoUpload = /\b(?:logo|logotipo|isotipo|este es mi|nuestro logo|marca|brand)\b/i.test(lower) || (!activeBrand.logos || activeBrand.logos.length === 0);
      if (isLogoUpload) {
        try {
          const updatedLogos = [currentAttachment, ...(activeBrand.logos?.filter(l => l !== currentAttachment) || [])];
          activeBrand.logos = updatedLogos;
          updateDoc(doc(db, 'projects', activeBrand.id), {
            logos: updatedLogos,
            updatedAt: serverTimestamp()
          }).catch(e => console.warn("Could not save uploaded logo to brand:", e));
        } catch {}
      }
    }

    // ──────────────────────────────────────────────────────────────────────────
    // CHECK CORRECTION / REVISION INTENT ON EXISTING DESIGN (ES / EN)
    // Permite al usuario hablar con Futura y solicitar cambios directos al mismo diseño
    // ──────────────────────────────────────────────────────────────────────────
    const isCorrectionVerb = /\b(?:cambia|c[áa]mbia|c[áa]mbiale|c[áa]mbialo|c[áa]mbiala|cambiar|cambio|modifica|mod[íi]fica|mod[íi]ficale|mod[íi]ficalo|mod[íi]ficala|modificar|modificaci[oó]n|corrige|corr[íi]ge|corr[íi]gele|corr[íi]gelo|corr[íi]gela|corregir|correcci[oó]n|correccion|ajusta|aj[úu]sta|aj[úu]stale|aj[úu]stalo|ajustar|ajuste|agrega|agr[ée]ga|agr[ée]gale|agr[ée]galo|agregar|a[ñn]ade|a[ñn][áa]de|a[ñn][áa]dele|a[ñn][áa]delo|a[ñn]adir|incluye|incl[úu]ye|incl[úu]yele|incl[úu]yelo|incluir|coloca|col[óo]ca|col[óo]cale|col[óo]calo|colocar|pon|ponle|ponlo|ponla|poner|m[ée]tele|mete|meter|quita|qu[íi]ta|qu[íi]tale|qu[íi]talo|qu[íi]tala|quitar|elimina|elim[íi]na|elim[íi]nale|elim[íi]nalo|eliminar|borra|b[óo]rra|b[óo]rrale|b[óo]rralo|borrar|reemplaza|reempl[áa]za|reempl[áa]zale|reempl[áa]zalo|reemplazar|arregla|arr[ée]gla|arreglar|hazlo\s+con|hazla\s+con|haz\s+que|que\s+diga|que\s+tenga|que\s+lleve|que\s+sea|pero\s+con|pero\s+sin|en\s+vez\s+de|m[áa]s\s+bien|mejor\s+con|no\s+me\s+gust[aó]|change|modify|edit|correct|fix|adjust|tweak|add|put|remove|delete|eliminate|replace|swap)\b/i.test(lower);

    const isExplicitOtherAsset = /\b(?:4\s+logos?|dise[ñn]ar\s+(?:4\s+)?logos?|crear\s+(?:4\s+)?logos?|ver\s+logos?|mockups?\s+3d|en\s+empaque|en\s+botella|en\s+vaso|en\s+caja|redactar\s+copy|nueva\s+marca|desde\s+cero)\b/i.test(lower);

    const isCorrectionIntent = 
      isCorrectionVerb ||
      lower.startsWith('corregir') ||
      lower.includes('corrección') ||
      lower.includes('correccion') ||
      (/\b(?:al\s+logo|al\s+flyer|al\s+mockup|en\s+el\s+logo|en\s+el\s+flyer|en\s+el\s+mockup|in\s+the\s+logo|on\s+the\s+logo|to\s+the\s+logo|in\s+the\s+flyer|on\s+the\s+flyer|to\s+the\s+flyer|in\s+the\s+mockup|on\s+the\s+mockup)\b/i.test(lower) && /\b(?:color|fondo|texto|tipograf[íi]a|icono|s[íi]mbolo|background|text|typography|font|icon|symbol|rif)\b/i.test(lower));

    const lastDeliverable = (Array.isArray(messages) ? messages : []).slice().reverse().find(m => m.deliverables);
    const lastType = lastDeliverable?.deliverables?.type;
    const hasExistingAssets = Boolean(lastType || activeBrand?.logos?.length || activeBrand?.savedFlyers?.length || activeBrand?.savedMockups?.length);

    const isStartingNewCmdPiece = hasNewFormatOrSeasonCommand(inlineCmdInfo.explicitCommands) && !isCorrectionVerb;

    // CRITICAL FIX: Si un flyer ya está generado y el usuario envía especificaciones o ajustes,
    // es una corrección directa al flyer existente, NUNCA mandar a hacer otra propuesta desde cero.
    const isOngoingFlyerRefinement = 
      lastType === 'flyers' && 
      !isExplicitOtherAsset && 
      !isStartingNewCmdPiece &&
      (isCorrectionIntent || /\b(?:marmoler[íi]a|servicio|presupuesto|agenda|reparaci[oó]n|fondo|texto|titular|foto|imagen|rif|precio|descuento|promo|oferta|contacto|tel[ée]fono|whatsapp|@|logo|logotipo)\b/i.test(lower) || lower.length < 250);

    if ((isCorrectionIntent || isOngoingFlyerRefinement) && hasExistingAssets) {
      let corrType: 'logos' | 'flyers' | 'products' = (lastType === 'flyers' || lastType === 'products') ? lastType : 'logos';
      let prevUrl: string | undefined = undefined;

      if (isOngoingFlyerRefinement || /\b(?:flyer|volante|afiche|poster|anuncio|leaflet|ad)\b/i.test(lower)) {
        corrType = 'flyers';
        prevUrl = lastDeliverable?.deliverables?.type === 'flyers' ? lastDeliverable.deliverables.flyerUrl : (activeBrand?.savedFlyers?.[0] as any);
      } else if (/\b(?:mockup|empaque|vaso|bolsa|caja|producto|taza|botella|remera|camiseta|cup|mug|bottle|jar|box|shirt|t-shirt)\b/i.test(lower)) {
        corrType = 'products';
        prevUrl = lastDeliverable?.deliverables?.type === 'products' ? lastDeliverable.deliverables.mockupUrl : (activeBrand?.savedMockups?.[0] as any);
      } else if (/\b(?:logo|logotipo|isotipo|monograma|icono|symbol|logotype)\b/i.test(lower)) {
        corrType = 'logos';
        prevUrl = lastDeliverable?.deliverables?.type === 'logos' ? (lastDeliverable.deliverables.selectedLogoUrl || lastDeliverable.deliverables.variations?.[0]?.imageUrl) : (activeBrand?.logos?.[0] as any);
      } else if (lastType && lastType !== 'copys') {
        corrType = lastType;
        if (corrType === 'logos') prevUrl = lastDeliverable?.deliverables?.selectedLogoUrl || lastDeliverable?.deliverables?.variations?.[0]?.imageUrl;
        else if (corrType === 'flyers') prevUrl = lastDeliverable?.deliverables?.flyerUrl;
        else if (corrType === 'products') prevUrl = lastDeliverable?.deliverables?.mockupUrl;
      }

      setBriefingTarget(corrType);
      const targetBrand = pendingBrandName || activeBrand?.name || brandRequirements.brandName || 'Mi Marca';
      await requestTokenValidation({
        type: corrType,
        title: `Corrección Asistida con IA: ${corrType === 'flyers' ? 'Flyer Comercial' : corrType === 'products' ? 'Producto Personalizado' : 'Logotipo'} (${targetBrand})`,
        tokenCost: 1,
        prompt: text,
        brandName: targetBrand,
        attachment: currentAttachment,
        isCorrection: true,
        prevAssetUrl: prevUrl,
        strategicAdvice: `Aplicaremos la corrección ("${text.slice(0, 90)}") directamente sobre tu diseño existente manteniendo la alta fidelidad visual.`
      });
      return;
    }

    // ──────────────────────────────────────────────────────────────────────────
    // CHECK EXPLICIT INTENT TO GENERATE (SOPORTA ES / EN, INFINITIVOS, PLURALES)
    // ──────────────────────────────────────────────────────────────────────────
    // Excluir solicitudes de otra propuesta/idea/cambio de concepto conversacional o preguntas
    const isAskingAlternativeConcept = /\b(?:otra\s+propuesta|dame\s+otra\s+propuesta|cambiar\s+propuesta|nueva\s+propuesta|otra\s+opci[oó]n|otra\s+idea|otro\s+concepto|qu[eé]\s+colores|y\s+los\s+colores|qu[eé]\s+estilo|qu[eé]\s+fuente)\b/i.test(lower) || lower.includes('?') || lower.includes('¿');

    const isExplicitLogo = !isAskingAlternativeConcept && (
      /\b(?:diseña|diseñar|diseñame|crea|crear|haz|hacer|hazme|genera|generar|renderiza|renderizar|producir|sacar|quiero)\b[\s\S]{0,45}\b(?:4\s+logos?|4\s+logotipos?|los\s+(?:4\s+)?logos?|mis\s+(?:4\s+)?logos?|los\s+logotipos?|mis\s+logotipos?|logos?\s+vectoriales?|logotipos?\s+vectoriales?)\b/i.test(lower) ||
      /\b(?:4\s+logos?|4\s+logotipos?|mis\s+4\s+logos?|renderizar\s+(?:los\s+)?logos?|generar\s+(?:los\s+)?logos?|crear\s+(?:los\s+)?logos?|diseñar\s+(?:los\s+)?logos?)\b/i.test(lower)
    );
    
    const isExplicitFlyer = 
      hasNewFormatOrSeasonCommand(inlineCmdInfo.explicitCommands) ||
      /\b(?:crea|crear|haz|hacer|diseña|diseñar|hazme|genera|generar|quiero|dame|sacar|producir|ver|design|create|make|generate|produce|give\s+me|show\s+me)\b[\s\S]{0,45}\b(?:flyers?|volantes?|afiches?|posters?|publicidad|anuncios?|banners?|leaflets?|ads?|advertisements?)\b/i.test(lower) || 
      /\b(?:usar\s+en\s+flyers?|hacer\s+(?:un\s+)?flyer|crear\s+(?:un\s+)?flyer|generar\s+(?:un\s+)?flyer|ver\s+(?:mi\s+|el\s+)?flyer|use\s+in\s+flyers?|make\s+(?:a\s+)?flyer|create\s+(?:a\s+)?flyer|generate\s+(?:a\s+)?flyer|see\s+(?:my\s+|the\s+)?flyer)\b/i.test(lower);
    
    const isExplicitMockup = 
      /\b(?:crea|crear|haz|hacer|diseña|diseñar|hazme|genera|generar|quiero|dame|sacar|producir|ver|mu[eé]strame|design|create|make|generate|produce|give\s+me|show\s+me)\b[\s\S]{0,50}\b(?:mockups?|soporte\s+comercial|producto\s+f[ií]sico|merchandising|empaques?|packaging|termos?|tumblers?|flasks?|botellas?|frascos?|vasos?|tazas?|mugs?|cajas?|bolsas?|camisetas?|franelas?|polos?|gorras?|hoodies?|uniformes?|overoles?|delantales?|llaveros?|cuadernos?|agendas?|bol[íi]grafos?|placas?|letreros?|fundas?|stickers?|paraguas?|maletines?|t-?shirts?|shirts?|caps?|hats?|bottles?|signs?|facades?)\b/i.test(lower) ||
      /\b(?:mockups?|3d\s+mockups?|mockup\s+3d)\b/i.test(lower) ||
      (briefingTarget === 'products' && (isPhysicalProductMention.test(lower) || lower.length < 60));
    
    const isExplicitCopy = 
      /\b(?:redacta|redactar|escribe|escribir|hazme|crea|crear|genera|generar|quiero|dame|ver|write|draft|make|create|generate|produce|give\s+me|show\s+me)\b[\s\S]{0,45}\b(?:copys?|copies|captions?|publicaci[oó]n|publicaciones|posts?|guiones?|eslogans?|lemas?|taglines?|scripts?)\b/i.test(lower);

    // ──────────────────────────────────────────────────────────────────────────
    // 0. AUTO-DETECCIÓN Y AUTO-REGISTRO INMEDIATO DE MARCA EN FIRESTORE
    // ──────────────────────────────────────────────────────────────────────────
    let effectiveBrandName = activeBrand?.name || pendingBrandName || brandRequirements.brandName || '';
    let autoCreatedBrandId: string | null = null;

    // Intercepción explícita de directivas para empezar desde cero (ES / EN)
    const isStartingFromZero = /^(?:una\s+marca\s+desde\s*0|marca\s+desde\s*0|desde\s*0|desde\s*cero|crear\s+desde\s*0|empezar\s+desde\s*0|de\s*cero|a\s+brand\s+from\s*scratch|brand\s+from\s*scratch|from\s*scratch|from\s*zero|create\s+from\s*scratch|start\s+from\s*scratch|from\s*0)$/i.test(text.trim());
    if (isStartingFromZero) {
      setSelectedBrandId('new_brand');
      setPendingBrandName('');
      effectiveBrandName = '';
      setBrandRequirements(prev => ({
        ...prev,
        brandName: '',
        marketingInsight: 'Vamos a construir tu marca totalmente desde cero. ¿Tienes ya un nombre en mente o qué producto/servicio ofrecerás?'
      }));
    }

    // A) Mención o selección de marca existente en Bóveda (solo marcas válidas, nunca frases conversacionales)
    const matchedExistingBrand = !isStartingFromZero ? projectsList.find(p => 
      p.name && 
      !isPlaceholderBrand(p.name) &&
      !isConversationalPhraseOrFeedback(p.name) &&
      !/^(mi negocio|mi marca|mi marca principal|sin nombre|nueva marca|starter|desde 0|desde cero|from scratch)( \d+)?$/i.test(p.name.trim()) &&
      (
        p.name.toLowerCase() === text.trim().toLowerCase() ||
        (p.name.trim().length >= 3 && new RegExp(`\\b${p.name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text))
      )
    ) : null;

    // B) Declaración explícita de nombre de negocio (ej: "EL NOMBRE SE LLAMA DULCERIA NANY", "THE NAME IS TECHMAX")
    const declaredBrandName = !isStartingFromZero ? extractDeclaredBrandFromInput(text) : '';

    // C) Si el usuario describe su actividad comercial o producto (ej: "estoy vendiendo flores", "selling coffee"), capturarlo como nicho
    if (isActivityOrProductDescription(text)) {
      let inferredNiche = text.trim();
      const matchNicheVerb = text.match(/(?:estoy\s+vendiendo|vendo|ofrezco|tenemos|tengo|se\s+trata\s+de|venta\s+de|tienda\s+de|servicio\s+de|i\s+sell|we\s+sell|i\s+am\s+selling|i'm\s+selling|selling|we\s+offer|i\s+offer|sale\s+of|store\s+of|shop\s+for|service\s+for)\s+([^,\.\n]+)/i);
      if (matchNicheVerb && matchNicheVerb[1]) {
        inferredNiche = matchNicheVerb[1].trim();
      }
      const formattedNiche = inferredNiche.charAt(0).toUpperCase() + inferredNiche.slice(1);
      setBrandRequirements(prev => ({
        ...prev,
        niche: formattedNiche,
        marketingInsight: `Rubro identificado: ${formattedNiche}. Estructuraremos la identidad visual y comercial específica para este sector.`
      }));
    }

    if (
      declaredBrandName && 
      !isActivityOrProductDescription(declaredBrandName) && 
      !isDesignFeedbackOrInstruction(declaredBrandName) &&
      !isConversationalPhraseOrFeedback(declaredBrandName) &&
      !isPlaceholderBrand(declaredBrandName)
    ) {
      // Regla de Protección de Marca: Si la marca activa ya está establecida,
      // NUNCA renombrarla automáticamente salvo instrucción explícita de cambio de nombre o corrección (ES / EN)
      const isExplicitRename = /\b(?:no\s+(?:es|se\s+llama)|cambia(?:r)?\s+(?:el\s+)?nombre\s+(?:a|por)|renombra(?:r)?\s+(?:la\s+marca\s+)?a|el\s+nuevo\s+nombre\s+es|change\s+(?:the\s+)?name\s+to|rename\s+(?:the\s+brand\s+)?to|(?:the\s+)?new\s+name\s+is)\b/i.test(text);
      const isCurrentBrandEstablished = Boolean(
        (activeBrand?.name && !isPlaceholderBrand(activeBrand.name)) ||
        (pendingBrandName && !isPlaceholderBrand(pendingBrandName)) ||
        (brandRequirements?.brandName && !isPlaceholderBrand(brandRequirements.brandName))
      );

      if (!isCurrentBrandEstablished || isExplicitRename) {
        effectiveBrandName = declaredBrandName;
        setPendingBrandName(declaredBrandName);
        setBrandRequirements(prev => ({
          ...prev,
          brandName: declaredBrandName
        }));

        // Si ya hay una marca activa seleccionada, actualizar su nombre en Firestore
        if (activeBrand?.id) {
          try {
            await updateDoc(doc(db, 'projects', activeBrand.id), {
              name: declaredBrandName,
              updatedAt: serverTimestamp()
            });
            activeBrand.name = declaredBrandName;
            console.log(`[FUTURA AUTO-UPDATE] ✅ Nombre actualizado en Bóveda a "${declaredBrandName}"`);
          } catch (upErr) {
            console.warn("Could not update brand name in Firestore:", upErr);
          }
        }
      }

      const existingInList = projectsList.find(p => 
        !isPlaceholderBrand(p.name) && 
        !isConversationalPhraseOrFeedback(p.name) && 
        p.name.toLowerCase() === declaredBrandName.toLowerCase()
      );
      if (existingInList) {
        setSelectedBrandId(existingInList.id);
        console.log(`[FUTURA AUTO-SWITCH] ✅ Cambiado a marca existente: ${existingInList.name}`);
      } else if (!activeBrand?.id && auth.currentUser) {
        // Solo persistir en Firestore si el usuario explícitamente declaró el nombre con un patrón de denominación
        const isExplicitNamingPattern = /(?:(?:se\s+llame|se\s+llama|mi\s+marca\s+es|el\s+nombre\s+es|nombre\s*[:=]|marca\s*[:=]))\s+/i.test(text) || /\b(?:crear|diseñar)\s+(?:la\s+marca|el\s+logo\s+de)\s+/i.test(text);
        if (isExplicitNamingPattern) {
          try {
            const docRef = await addDoc(collection(db, 'projects'), {
              name: declaredBrandName,
              description: `Marca ${declaredBrandName} creada desde el Hub Conversacional FUTURA`,
              logos: [],
              savedFlyers: [],
              savedMockups: [],
              methodology: 'SPE',
              ownerId: auth.currentUser.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp()
            });
            autoCreatedBrandId = docRef.id;
            setSelectedBrandId(docRef.id);
            console.log(`[FUTURA AUTO-REGISTER] ✅ Marca "${declaredBrandName}" registrada en Bóveda (${docRef.id})`);
          } catch (regErr) {
            console.warn("Could not auto-register brand:", regErr);
          }
        }
      }
    } else if (matchedExistingBrand && (selectedBrandId === 'new_brand' || /\b(?:cambia(?:r)?\s+(?:a|de\s+marca\s+a)|abre|abrir|ir\s+a|ver\s+la\s+marca)\b/i.test(text) || text.trim().toLowerCase() === matchedExistingBrand.name.toLowerCase())) {
      setSelectedBrandId(matchedExistingBrand.id);
      effectiveBrandName = matchedExistingBrand.name;
      setPendingBrandName(matchedExistingBrand.name);
      console.log(`[FUTURA AUTO-SWITCH] ✅ Cambiado a marca existente: ${matchedExistingBrand.name}`);
    }

    const hasConfirmedBrand = Boolean(
      effectiveBrandName && 
      effectiveBrandName.trim().length >= 2 && 
      !isPlaceholderBrand(effectiveBrandName) &&
      !isConversationalPhraseOrFeedback(effectiveBrandName) &&
      !/^(mi negocio|mi marca|mi marca principal|sin nombre|nueva marca|starter)( \d+)?$/i.test(effectiveBrandName.trim())
    );



    // ──────────────────────────────────────────────────────────────────────────
    // OTHERWISE: CONSULTATIVE CONVERSATION & INTELLIGENCE
    // ──────────────────────────────────────────────────────────────────────────
    setIsChatThinking(true);

    try {
      const historyForApi = (Array.isArray(newHistory) ? newHistory : (Array.isArray(messages) ? messages : [])).slice(-8).map(m => ({
        role: m.role === 'user' ? ('user' as const) : ('model' as const),
        text: typeof m.text === 'string' ? m.text : ''
      }));

      const hasLogoInVault = Boolean(activeBrand?.logos && activeBrand.logos.length > 0);
      const brandColorsStr = (activeBrand?.colors && activeBrand.colors.length > 0)
        ? activeBrand.colors.map(c => `${c.name} (${c.hex})`).join(', ')
        : (brandRequirements?.palette && brandRequirements.palette.length > 0)
          ? brandRequirements.palette.map(c => `${c.name} (${c.hex})`).join(', ')
          : '';

      const savedFlyersSummary = (Array.isArray(activeBrand?.savedFlyers) && activeBrand.savedFlyers.length > 0)
        ? activeBrand.savedFlyers.map((f: any, i: number) => `Flyer ${i + 1}: "${f?.headline || 'Campaña'}" (${typeof f?.subtext === 'string' ? f.subtext.slice(0, 45) + '...' : ''})`).join('; ')
        : 'Ningún flyer previo en archivo';

      const savedMockupsSummary = (Array.isArray(activeBrand?.savedMockups) && activeBrand.savedMockups.length > 0)
        ? `${activeBrand.savedMockups.length} mockup(s) 3D guardado(s)`
        : 'Ninguno';

      const brandInstagram = activeBrand?.instagram || (brandRequirements as any)?.instagram || '';
      const brandEmail = (activeBrand as any)?.contactEmail || (brandRequirements as any)?.contactEmail || '';
      const brandPhone = (activeBrand as any)?.contactPhone || (brandRequirements as any)?.contactPhone || '';

      // ── Bucle de Retroalimentación de Patrones Exitosos (Auto-aprendizaje por Marca) ──
      const brandPatternsDNA = typeof activeBrand?.brandGuidelines === 'string'
        ? activeBrand.brandGuidelines
        : activeBrand?.brandGuidelines
          ? JSON.stringify(activeBrand.brandGuidelines)
          : '';
      const totalFlyersSaved = activeBrand?.savedFlyers?.length || 0;
      const totalLogosApproved = activeBrand?.logos?.length || 0;
      const winningStyleSummary = totalFlyersSaved > 0 
        ? `La marca tiene ${totalFlyersSaved} flyer(s) comerciales aprobados en Bóveda. DIRECTIVA: Analizar y replicar el tono visual, diagramación y estilo que ya le funcionaron a "${effectiveBrandName}", evitando empezar de cero.`
        : 'Primera sesión de diseño para esta marca. DIRECTIVA: Explorar opciones sólidas y registrar el patrón que más le guste al usuario.';

      const brandContextStr = effectiveBrandName
        ? `🏛️ ARCHIVO HISTÓRICO Y FICHA DE MARCA EN BÓVEDA (MEMORIA PERMANENTE 360°):
- Marca Oficial: "${effectiveBrandName}"
- Nicho / Actividad: "${activeBrand?.description || brandRequirements?.niche || 'Comercio General'}"
- Logotipo Oficial: ${hasLogoInVault ? `REGISTRADO Y DISPONIBLE EN BÓVEDA (${activeBrand!.logos.length} archivo(s) aprobado(s))` : 'Sin logo registrado aún'}
- Paleta Acordada: ${brandColorsStr || 'Por definir (adaptar estrictamente a la psicología cromática de este sector, NUNCA repetir azul y blanco genérico)'}
- Instagram Oficial: ${brandInstagram ? `@${brandInstagram.replace('@', '')}` : 'Pendiente por registrar'}
- Correo Comercial: ${brandEmail || 'Pendiente por registrar'}
- Teléfono / WhatsApp: ${brandPhone || 'No registrado'}
- Sello Legal RIF: ${activeBrand?.legalRif || brandRequirements?.legalRif || 'No registrado'}
- 📂 ARCHIVO DE DISEÑOS PREVIOS EN BÓVEDA:
  * Flyers en archivo: ${savedFlyersSummary}
  * Producto Personalizado en archivo: ${savedMockupsSummary}
- 🧬 PATRONES GANADORES APRENDIDOS (AUTO-ALIMENTACIÓN DE PROMPT):
  * ${winningStyleSummary}
  * Directrices Previas: ${typeof brandPatternsDNA === 'string' && brandPatternsDNA ? brandPatternsDNA.slice(0, 300) + '...' : 'Construyendo identidad'}
- COMPOSITOR SPE (CAPA 4): El sistema utiliza el Compositor SPE con tipografía digital vectorial y el catálogo maestro de Google Fonts para diagramación milimétrica y 0% de errores ortográficos.
- MEMORIA Y DIRECTIVA DE PRODUCCIÓN: Mantener coherencia absoluta con los diseños y colores previos. Si el usuario pide un flyer y aún faltan datos de negocio (Fecha, Info/Servicio, Correo, Instagram), pregúntalos con amabilidad y margen amplio de atención antes de renderizar.`
        : "El cliente está creando una nueva marca o aún no tiene nombre definido.";

      const currentPlan = isMaster ? 'Master VIP' : (profile?.activePlan || (profile?.isPremium ? 'Pro' : 'Pilot'));
      const consumption = profile?.apiConsumption;
      const dailyConsults = consumption?.dailyConsultsUsed ?? 0;
      const monthlyConsults = consumption?.monthlyConsultsUsed ?? 0;
      const responseText = await chatWithAdvisor(
        text,
        historyForApi,
        brandContextStr,
        currentAttachment,
        'futura_studio',
        briefingTarget,
        effectiveBrandName,
        credits,
        isMaster,
        currentPlan,
        dailyConsults,
        monthlyConsults,
        profile?.activePlan || 'free',
        isGuest,
        hasFreeEmailTrial
      );

      // Check if response is JSON (from futura_studio mode)
      let parsedReply: any = null;
      try {
        const rawResponse = typeof responseText === 'string' ? responseText : (responseText ? JSON.stringify(responseText) : '');
        const cleanedJson = rawResponse.replace(new RegExp('\x60{3}json\\n?|\\n?\x60{3}', 'g'), '').trim();
        const firstB = cleanedJson.indexOf('{');
        const lastB = cleanedJson.lastIndexOf('}');
        if (firstB !== -1 && lastB !== -1) {
          parsedReply = JSON.parse(cleanedJson.slice(firstB, lastB + 1));
        }
      } catch {}

      const cleanText = parsedReply?.replyText 
        ? cleanFuturaText(parsedReply.replyText) 
        : cleanFuturaText(responseText);

      // SYNERGY: Detect brand name in conversation and persist brand immediately in Firestore
      const isAffirmation = isOpinionOrAffirmationPhrase(text) ||
        /^(?:ok|si|sí|dale|hazlo|proceder|de acuerdo|adelante|confirmo|confirmar|generar|listo|producir|claro|vamos|perfecto|excelente|procede|de una|hacerlo|hazlos|quiero mis logos|quiero mi logo|quiero el flyer|quiero mi flyer|haz los logos|haz el logo|haz el flyer|genera el flyer|diseña el flyer|me parece bien|me parece perfecto|me gusta|me encanta|está bien|esta bien|está perfecto|esta perfecto|está genial|esta genial|me agrada|me sirve|buena idea|excelente idea|buena propuesta)$/i.test(text.trim()) ||
        /\b(?:me\s+parece\s+(?:bien|perfecto|genial|excelente)|me\s+gusta|me\s+encanta|estoy\s+de\s+acuerdo|de\s+acuerdo|adelante|proceder|confirmar|generar|diseñar|hazlo|dale)\b/i.test(text);

      const isConversationalIntent = !isAffirmation && isConversationalOrInformativeQuery(text);
      let detectedName = isConversationalIntent ? '' : (declaredBrandName || parsedReply?.brandName?.trim() || '');

      // Si detectedName es en realidad un saludo, cortesía, descripción de actividad, frase conversacional o instrucción, descártalo como nombre de marca
      if (detectedName && (
        isGreetingOrSmallTalk(detectedName) || 
        isConversationalOrInformativeQuery(detectedName) ||
        isConversationalIntent ||
        isConversationalPhraseOrFeedback(detectedName) ||
        isPlaceholderBrand(detectedName) ||
        /^(?:hola|buenas|buenos|saludos|futura|gracias|usuario|cliente|admin|chat|test|amigo|amiga)$/i.test(detectedName.trim()) ||
        isActivityOrProductDescription(detectedName) || 
        isDesignFeedbackOrInstruction(detectedName)
      )) {
        if (!parsedReply?.niche || parsedReply.niche === 'Comercio & Servicios') {
          if (parsedReply && !isGreetingOrSmallTalk(detectedName) && !isConversationalOrInformativeQuery(detectedName) && !isConversationalPhraseOrFeedback(detectedName) && !isPlaceholderBrand(detectedName)) {
            parsedReply.niche = detectedName;
          }
        }
        detectedName = '';
      }

      // Extracción de contingencia: Si la IA en su respuesta confirma el nombre (ej. Ya registré "Coldent" o "Coldent" es un nombre)
      if (!isConversationalIntent && (!detectedName || /^(odontologico|odontologia|dental|medico|comercio|starter|mi marca)$/i.test(detectedName))) {
        const textConfirmedMatch = cleanText.match(/(?:ya\s+registr[eé]|registrado|nombre\s+de\s+marca|marca\s+oficial)\s*[:\s]*["'“«]([^"'”»]+)["'”»]/i) ||
          cleanText.match(/["'“«]([A-Za-z0-9áéíóúÁÉÍÓÚñÑ\s]{2,25})["'”»]\s+(?:es\s+un\s+nombre|ser[aá]\s+el\s+nombre|como\s+nombre)/i);
        if (textConfirmedMatch && textConfirmedMatch[1]) {
          const cand = textConfirmedMatch[1].trim();
          if (!/^(un|una|el|la|los|las|nuevo|nueva|logo|flyer|mockup|copy)$/i.test(cand) && !isActivityOrProductDescription(cand) && !isDesignFeedbackOrInstruction(cand) && !isConversationalOrInformativeQuery(cand) && !isConversationalPhraseOrFeedback(cand) && !isPlaceholderBrand(cand)) {
            detectedName = cand.toUpperCase();
          }
        }
      }

      if (!isConversationalIntent && !detectedName && (selectedBrandId === 'new_brand' || !hasConfirmedBrand)) {
        const nameMatch = text.match(/(?:(?:que\s+)?se\s+llame|se\s+llama|mi\s+marca\s+es|mi\s+negocio\s+es|el\s+nombre\s+es|marca\s+llamada|named|called|it's\s+called|my\s+brand\s+is|my\s+business\s+is|the\s+name\s+is)\s+["']?([A-Za-z0-9áéíóúÁÉÍÓÚñÑ\s]{2,25})["']?/i);
        if (nameMatch && nameMatch[1] && !/^(un|una|el|la|los|las|nuevo|nueva|diseño|flyer|logo|mockup|copy|desde 0|desde cero|de batidos|from scratch)$/i.test(nameMatch[1].trim())) {
          let cand = nameMatch[1].trim();
          cand = cand.replace(/^(?:que\s+)?(?:se\s+llama|se\s+llame|se\s+llamar[aá]|el\s+nombre\s+(?:es|sea)?|mi\s+nombre\s+es|de\s+nombre\s+es|es|ser[aá]|llamado|llamada)\s+/i, '').trim();
          if (cand.length >= 2 && !/^(?:de|desde|from)\s+/i.test(cand) && !isActivityOrProductDescription(cand) && !isDesignFeedbackOrInstruction(cand) && !isConversationalOrInformativeQuery(cand) && !isConversationalPhraseOrFeedback(cand) && !isPlaceholderBrand(cand)) {
            detectedName = cand.toUpperCase();
          }
        }
      }

      // Si se detectó o confirmó el nombre legítimo, actualizar de inmediato el estado y Firestore
      if (detectedName && !isConversationalIntent && !isActivityOrProductDescription(detectedName) && !isDesignFeedbackOrInstruction(detectedName) && !isOpinionOrAffirmationPhrase(detectedName) && !isConversationalOrInformativeQuery(detectedName) && !isConversationalPhraseOrFeedback(detectedName) && !isPlaceholderBrand(detectedName)) {
        const isExplicitRename = /\b(?:cambia(?:r)?\s+(?:el\s+)?nombre\s+(?:a|por)|la\s+marca\s+ahora\s+se\s+llama|renombra(?:r)?\s+(?:la\s+marca\s+)?a|el\s+nuevo\s+nombre\s+es|nombre\s+nuevo\s+es|change\s+(?:the\s+)?name\s+to|rename\s+(?:the\s+)?brand\s+to|(?:the\s+)?new\s+name\s+is)\b/i.test(text);
        const isCurrentBrandEstablished = Boolean(
          (activeBrand?.name && !isPlaceholderBrand(activeBrand.name)) ||
          (pendingBrandName && !isPlaceholderBrand(pendingBrandName)) ||
          (brandRequirements?.brandName && !isPlaceholderBrand(brandRequirements.brandName))
        );

        if (!isCurrentBrandEstablished || isExplicitRename) {
          effectiveBrandName = detectedName;
          setPendingBrandName(detectedName);
          if (activeBrand) {
            activeBrand.name = detectedName;
            if (currentAttachment && (!activeBrand.logos || !activeBrand.logos.includes(currentAttachment))) {
              activeBrand.logos = activeBrand.logos ? [...activeBrand.logos, currentAttachment] : [currentAttachment];
            }
          }
          if (activeBrand?.id) {
            try {
              const updates: any = {
                name: detectedName,
                updatedAt: serverTimestamp()
              };
              if (currentAttachment && (!activeBrand?.logos || activeBrand.logos.length <= 1)) {
                updates.logos = activeBrand?.logos || [currentAttachment];
              }
              updateDoc(doc(db, 'projects', activeBrand.id), updates);
            } catch {}
          }
        }
      }

      const userMsgColors = extractColorsFromPrompt(text);
      const assistantColors = extractColorsFromPrompt(cleanText);
      const incomingAiPalette = (Array.isArray(parsedReply?.palette) && parsedReply.palette.length > 0)
        ? parsedReply.palette
        : assistantColors;
      let latestResolvedPalette: Array<{ hex: string; name: string }> = [];

      // ACTUALIZACIÓN AUTOMÁTICA EN VIVO DE LA FICHA DE REQUERIMIENTOS
      setBrandRequirements(prev => {
        let rawCandidate = (detectedName && !isPlaceholderBrand(detectedName))
          ? detectedName
          : (parsedReply?.brandName && !isPlaceholderBrand(parsedReply.brandName)
              ? parsedReply.brandName.trim()
              : prev.brandName);

        if (rawCandidate && (isActivityOrProductDescription(rawCandidate) || isDesignFeedbackOrInstruction(rawCandidate) || isOpinionOrAffirmationPhrase(rawCandidate) || isConversationalPhraseOrFeedback(rawCandidate) || isPlaceholderBrand(rawCandidate))) {
          rawCandidate = prev.brandName;
        }

        // Si ya hay un nombre establecido en la Ficha de Requerimientos y no hay renombre explícito, preservarlo estrictamente
        const isPrevEstablished = Boolean(
          prev.brandName && 
          prev.brandName.trim().length >= 2 && 
          !isPlaceholderBrand(prev.brandName)
        );

        const isExplicitRename = /\b(?:cambia(?:r)?\s+(?:el\s+)?nombre\s+(?:a|por)|la\s+marca\s+ahora\s+se\s+llama|renombra(?:r)?\s+(?:la\s+marca\s+)?a|el\s+nuevo\s+nombre\s+es|nombre\s+nuevo\s+es|change\s+(?:the\s+)?name\s+to|rename\s+(?:the\s+)?brand\s+to|(?:the\s+)?new\s+name\s+is)\b/i.test(text);

        const nextName = (isPrevEstablished && !isExplicitRename) ? prev.brandName : rawCandidate;

        // Auto-detección inteligente de colores con MÁXIMA PRIORIDAD y sincronización con el chat
        let nextPalette = Array.isArray(prev.palette) ? prev.palette : [];
        const isRemoval = /\b(?:quita(?:r)?|elimina(?:r)?|borra(?:r)?|sin|saca(?:r)?|no\s+quiero|no\s+usar)\s+(?:el\s+)?(?:color\s+)?/i.test(text);

        if (isRemoval) {
          const removedHexes = new Set<string>();
          const removedNames = new Set<string>();
          if (Array.isArray(userMsgColors)) {
            userMsgColors.forEach(c => {
              removedHexes.add(c.hex.toLowerCase());
              removedNames.add(c.name.toLowerCase());
            });
          }
          if (/\b(?:rojo|roja|carmes[íi]|red)\b/i.test(text)) {
            removedHexes.add('#dc2626'); removedHexes.add('#ef4444'); removedNames.add('rojo'); removedNames.add('rojo carmesí');
          }
          if (/\b(?:negro|negra|black|obsidiana)\b/i.test(text)) {
            removedHexes.add('#0a0a0c'); removedHexes.add('#000000'); removedHexes.add('#111827'); removedNames.add('negro'); removedNames.add('negro azabache');
          }
          if (/\b(?:blanco|blanca|white)\b/i.test(text)) {
            removedHexes.add('#ffffff'); removedNames.add('blanco'); removedNames.add('blanco puro');
          }
          if (/\b(?:amarillo|amarilla|yellow|mostaza)\b/i.test(text)) {
            removedHexes.add('#eab308'); removedHexes.add('#facc15'); removedNames.add('amarillo');
          }
          if (/\b(?:azul|blue|celeste|cyan)\b/i.test(text)) {
            removedHexes.add('#0284c7'); removedHexes.add('#2563eb'); removedNames.add('azul');
          }
          if (/\b(?:verde|green|esmeralda)\b/i.test(text)) {
            removedHexes.add('#059669'); removedHexes.add('#10b981'); removedNames.add('verde');
          }
          if (/\b(?:rosa|rosado|fucsia|magenta|pink)\b/i.test(text)) {
            removedHexes.add('#ec4899'); removedHexes.add('#f43f5e'); removedNames.add('fucsia'); removedNames.add('rosa');
          }
          if (/\b(?:morado|morada|violeta|purple|p[úu]rpura)\b/i.test(text)) {
            removedHexes.add('#7c3aed'); removedHexes.add('#9333ea'); removedNames.add('morado'); removedNames.add('violeta');
          }

          // Filtrar rigurosamente los colores removidos de la paleta previa
          const cleanedPrev = (Array.isArray(prev.palette) ? prev.palette : []).filter(c => 
            !removedHexes.has((c.hex || '').toLowerCase()) && 
            !removedNames.has((c.name || '').toLowerCase())
          );

          if (Array.isArray(incomingAiPalette) && incomingAiPalette.length > 0) {
            nextPalette = incomingAiPalette.filter(c => 
              !removedHexes.has((c.hex || '').toLowerCase()) && 
              !removedNames.has((c.name || '').toLowerCase())
            ).slice(0, 6);
          } else {
            nextPalette = cleanedPrev.slice(0, 6);
          }
        } else if (Array.isArray(userMsgColors) && userMsgColors.length > 0) {
          const isExplicitAdditive = /\b(?:agrega|agr[ée]gale|a[ñn]ade|a[ñn][aá]dele|tambi[ée]n\s+(?:en|el|con)|adicional|sumar|y\s+tambi[ée]n)\b/i.test(text);
          if (!isExplicitAdditive) {
            nextPalette = userMsgColors.slice(0, 6);
          } else {
            const newHexes = new Set(userMsgColors.map(c => c.hex.toLowerCase()));
            const existingRemaining = (Array.isArray(prev.palette) ? prev.palette : []).filter(c => !newHexes.has(c.hex.toLowerCase()));
            nextPalette = [...userMsgColors, ...existingRemaining].slice(0, 6);
          }
        } else if (Array.isArray(incomingAiPalette) && incomingAiPalette.length > 0) {
          nextPalette = incomingAiPalette.slice(0, 6);
        }

        latestResolvedPalette = nextPalette;

        // Auto-detección de estilo desde el mensaje del usuario
        const lowerMsg = text.toLowerCase();
        let nextStyle = prev.visualStyle;
        if (lowerMsg.includes('clasic') || lowerMsg.includes('tradicion') || lowerMsg.includes('vintage') || lowerMsg.includes('antiguo')) {
          nextStyle = 'Elegante / Lujo';
        } else if (lowerMsg.includes('modern') || lowerMsg.includes('minimal') || lowerMsg.includes('blanco y negro')) {
          nextStyle = 'Minimalista';
        } else if (parsedReply?.typographyStyle && (userMsgColors.length > 0 || /estilo|elegante|corporativ|audaz|modern|minimal|lujo/i.test(lowerMsg))) {
          nextStyle = parsedReply.typographyStyle.trim();
        }

        // Auto-detección de nicho si está en Comercio & Servicios
        let nextNiche = (parsedReply?.niche && parsedReply.niche !== 'Comercio & Servicios' && parsedReply.niche.length > 2)
          ? parsedReply.niche.trim()
          : prev.niche;
        if (!nextNiche || nextNiche === 'Comercio & Servicios') {
          const combined = (text + ' ' + (nextName || '')).toLowerCase();
          if (combined.includes('barber') || combined.includes('corte') || combined.includes('peluquer')) {
            nextNiche = 'Barbería & Estética Masculina';
          } else if (combined.includes('batido') || combined.includes('smoothie')) {
            nextNiche = 'Batidos & Bebidas Saludables';
          } else if (combined.includes('dj') || combined.includes('afro house') || combined.includes('house') || combined.includes('música') || combined.includes('musica') || combined.includes('mezclo') || combined.includes('productor musical') || combined.includes('beats')) {
            nextNiche = combined.includes('afro house') ? 'DJ & Música Electrónica (Afro House)' : 'DJ & Producción Musical';
          } else if (combined.includes('comida') || combined.includes('hamburg') || combined.includes('pizza') || combined.includes('restauran') || combined.includes('carnic') || combined.includes('carne')) {
            nextNiche = 'Gastronomía & Restauración';
          }
        }

        const nextAudience = parsedReply?.targetAudience && parsedReply.targetAudience.length > 2
          ? parsedReply.targetAudience.trim()
          : (nextNiche.includes('Barbería') 
              ? 'Hombres que buscan corte y cuidado personal' 
              : nextNiche.includes('DJ')
                ? 'Público nocturno, fanáticos de la música electrónica y promotores de eventos'
                : prev.targetAudience);

        const nextValueProp = parsedReply?.valueProposition && parsedReply.valueProposition.length > 2
          ? parsedReply.valueProposition.trim()
          : (nextNiche.includes('DJ')
              ? 'Sets envolventes de Afro House y experiencias auditivas memorables para eventos de alto impacto'
              : prev.valueProposition);

        const nextInsight = parsedReply?.marketingInsight && parsedReply.marketingInsight.length > 5
          ? parsedReply.marketingInsight.trim()
          : prev.marketingInsight;

        return {
          brandName: nextName,
          niche: nextNiche,
          targetAudience: nextAudience,
          visualStyle: nextStyle,
          palette: nextPalette,
          valueProposition: nextValueProp,
          marketingInsight: nextInsight
        };
      });

      if (activeBrand?.id && latestResolvedPalette.length > 0) {
        try {
          updateDoc(doc(db, 'projects', activeBrand.id), {
            'brandGuidelines.primaryColor': latestResolvedPalette[0]?.hex || '#1E3A8A',
            'brandGuidelines.secondaryColor': latestResolvedPalette[1]?.hex || '#EAB308',
            colors: latestResolvedPalette,
            updatedAt: serverTimestamp()
          }).catch(e => console.warn("Firestore color update error:", e));
        } catch {}
      }

      if (
        detectedName && 
        !isConversationalIntent &&
        !isActivityOrProductDescription(detectedName) && 
        !isConversationalPhraseOrFeedback(detectedName) &&
        !isPlaceholderBrand(detectedName) &&
        (selectedBrandId === 'new_brand' || !hasConfirmedBrand)
      ) {
        const isLegitName = !isPlaceholderBrand(detectedName) &&
                            !isConversationalPhraseOrFeedback(detectedName) &&
                            !/^de\s+/i.test(detectedName) &&
                            !/^desde\s+/i.test(detectedName);

        if (isLegitName) {
          setPendingBrandName(detectedName);
          if (auth.currentUser && !activeBrand?.id && !isPlaceholderBrand(detectedName)) {
            try {
              const docRef = await addDoc(collection(db, 'projects'), {
                name: detectedName,
                description: parsedReply?.niche || parsedReply?.tagline || `Marca ${detectedName} creada en FUTURA`,
                logos: [],
                savedFlyers: [],
                savedMockups: [],
                methodology: 'SPE',
                ownerId: auth.currentUser.uid,
                brandGuidelines: {
                  tone: brandRequirements.visualStyle || 'Minimalista',
                  primaryColor: latestResolvedPalette[0]?.hex || '#1E3A8A',
                  secondaryColor: latestResolvedPalette[1]?.hex || '#EAB308'
                },
                colors: latestResolvedPalette,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
              });
              setSelectedBrandId(docRef.id);
              console.log(`[FUTURA SYNERGY] ✅ Nueva marca persistida y activada: ${detectedName} (${docRef.id})`);
            } catch (createErr) {
              console.warn("Could not create brand in Firestore:", createErr);
            }
          }
        }
      }

      // INTERCEPCIÓN DE SEGURIDAD CONTRA FALSAS PROMESAS / SIMULACIÓN DE GENERACIÓN:
      const isHallucinatedGeneration = 
        /\b(?:estamos\s+generando|hemos\s+generado|ya\s+est[aá]n\s+listas?|visualiza\s+en\s+pantalla|aqu[íi]\s+tienes\s+tus\s+propuestas?|activando nuestro motor gráfico|renderizar los 4 logotipos|renderizar las 4 propuestas|preparando tus propuestas|generando ahora tus propuestas|parámetros para .* están listos|generando ahora)\b/i.test(cleanText) &&
        /\b(?:logos?|logotipos?|flyers?|mockups?|propuestas?|diseño)\b/i.test(cleanText);

      const serverTriggerType = parsedReply?.triggerGeneration && parsedReply.triggerGeneration !== 'none'
        ? (parsedReply.triggerGeneration as 'logos' | 'flyers' | 'products' | 'copys')
        : (isHallucinatedGeneration ? (/\bflyers?\b/i.test(cleanText) ? 'flyers' : (/\bmockups?\b/i.test(cleanText) ? 'products' : 'logos')) : null);

      // VALIDACIÓN CRÍTICA DE CONSENTIMIENTO Y ACCIÓN DEL CLIENTE:
      const isUserAffirmation = isAffirmation;

      const lastAssistantMsg = (Array.isArray(newHistory) ? newHistory : (Array.isArray(messages) ? messages : [])).slice().reverse().find(m => m.role === 'assistant');
      const wasAwaitingConfirmation = Boolean(
        pendingTokenTask ||
        (lastAssistantMsg && (
          /\b(?:confirmas|deseas proceder|lista para dar vida|la inversión es de \d+ tokens|deseas que procedamos|avanzamos con la generación|renderizar los 4 logotipos|en breve tendrás tus diseños|proceder a generar|te gustaría que procedamos|parámetros\s+para\s+.*están\s+listos|generando\s+ahora\s+tus\s+propuestas|propuesta\s+para\s+tu\s+logotipo|ficha\s+de\s+marca|paleta\s+cromática)\b/i.test(lastAssistantMsg.text) ||
          lastAssistantMsg.tokenValidationRequest
        ))
      );

      const isExplicitGenerationCmd = !isConversationalIntent && (
        Boolean(serverTriggerType) ||
        (isUserAffirmation && wasAwaitingConfirmation) ||
        (/\b(?:diseñar 4 propuestas oficiales|generar 4 logos|diseñar logotipo oficial|diseñar logo oficial|generar logo oficial|diseñar logotipo|renderizar flyer|generar flyer ya|diseñar flyer ya|crear logotipos? oficiales?|ver mis logos oficiales|renderizar mis logotipos)\b/i.test(text) && hasConfirmedBrand)
      );

      // Determinación robusta del tipo de activo:
      let detectedTargetFromContext: 'logos' | 'flyers' | 'products' | 'copys' = (briefingTarget as any) || 'logos';
      const recentContext = (text + ' ' + (lastAssistantMsg?.text || '') + ' ' + cleanText).toLowerCase();
      if (/\bflyers?|volantes?|afiches?|anuncios?|banners?|prevenci[oó]n|c[aá]ncer\b/i.test(recentContext)) {
        detectedTargetFromContext = 'flyers';
      } else if (/\bmockups?|empaques?|productos?\s+f[ií]sicos?|termos?|botellas?|tazas?|cajas?\b/i.test(recentContext)) {
        detectedTargetFromContext = 'products';
      } else if (/\bcopys?|textos?\s+de\s+venta|redactar\b/i.test(recentContext)) {
        detectedTargetFromContext = 'copys';
      }

      const isAdvisoryOrStrategyQuery = isConversationalIntent || /\b(?:estrategia|marketing\s+pol[ií]tico|asesor[ií]a|consultor[ií]a|apuntes|plan\s+de\s+marketing|consejo|an[aá]lisis|qu[eé]\s+hacer|c[oó]mo\s+empezar)\b/i.test(text);

      const effectiveTriggerType: 'logos' | 'flyers' | 'products' | 'copys' | null = isAdvisoryOrStrategyQuery ? null : (serverTriggerType ||
        (wasAwaitingConfirmation && isUserAffirmation ? (pendingTokenTask?.type || detectedTargetFromContext) : null) ||
        (isExplicitGenerationCmd && hasConfirmedBrand ? (briefingTarget !== 'logos' ? briefingTarget : detectedTargetFromContext) : null) ||
        (isHallucinatedGeneration && hasConfirmedBrand ? detectedTargetFromContext : null));

      const hasBrandOrLogoReady = hasConfirmedBrand || Boolean(currentAttachment) || hasApprovedLogo;
      const isShortReferenceOnly =
        inlineCmdInfo.explicitCommands.length > 0 &&
        text.replace(/\/[a-zA-Z0-9_-]+/g, '').trim().split(/\s+/).filter(Boolean).length < 4 &&
        !wasAwaitingConfirmation;

      const mustAskCustomizationFirst =
        (effectiveTriggerType === 'flyers' || effectiveTriggerType === 'products') &&
        (!hasBrandOrLogoReady || isShortReferenceOnly) &&
        !wasAwaitingConfirmation;

      if (!isAdvisoryOrStrategyQuery && !mustAskCustomizationFirst && effectiveTriggerType && (isExplicitGenerationCmd || isUserAffirmation || isHallucinatedGeneration || serverTriggerType)) {
        setBriefingTarget(effectiveTriggerType);
        const rawBrand = detectedName || effectiveBrandName || declaredBrandName || brandRequirements.brandName || activeBrand?.name || '';
        const finalBrand = (rawBrand && rawBrand.trim().length >= 2 && !isPlaceholderBrand(rawBrand)) ? rawBrand.trim() : (effectiveBrandName || 'tu marca');

        if (effectiveTriggerType === 'copys') {
          await triggerAssetGeneration('copys', text, finalBrand, currentAttachment, false, undefined, 0);
          return;
        }

        const tCost = effectiveTriggerType === 'logos' ? 4 : 1;

        // Compilar un prompt enriquecido a partir de los datos conversacionales y ficha de marca
        const compiledContext = [
          text.length > 5 && !isUserAffirmation ? text : '',
          brandRequirements.valueProposition ? `Frase o Titular: "${brandRequirements.valueProposition}"` : '',
          brandRequirements.visualSymbolConcept ? `Concepto visual: ${brandRequirements.visualSymbolConcept}` : '',
          brandRequirements.visualStyle ? `Estilo: ${brandRequirements.visualStyle}` : '',
          brandRequirements.niche ? `Rubro: ${brandRequirements.niche}` : ''
        ].filter(Boolean).join('. ');

        const finalExecutionPrompt = compiledContext.length > 5
          ? compiledContext
          : (pendingTokenTask?.prompt || (effectiveTriggerType === 'flyers' ? `Flyer publicitario comercial de alto impacto para ${finalBrand}` : `Diseño profesional para ${finalBrand}`));

        // 🚀 EJECUCIÓN DIRECTA E INMEDIATA SIN TRABAS:
        console.log(`[FUTURA STUDIO] 🚀 Ejecución directa e inmediata autorizada para ${effectiveTriggerType} (${finalBrand})`);
        setPendingTokenTask(null);
        await triggerAssetGeneration(
          effectiveTriggerType,
          finalExecutionPrompt,
          finalBrand,
          currentAttachment,
          false,
          undefined,
          tCost
        );
        return;
      }

      const brandToUse = detectedName || declaredBrandName || (parsedReply?.brandName && !isPlaceholderBrand(parsedReply.brandName) ? parsedReply.brandName.trim() : '') || effectiveBrandName || 'tu marca';

      // Quick action suggestion chips
      const quickReplies: Array<{ 
        label: string; 
        actionPrompt: string; 
        actionType?: 'logos' | 'flyers' | 'products' | 'copys';
      }> = [];

      // PRIORIDAD 1: Respuestas de Resolución y Confirmación de la IA
      if (Array.isArray(parsedReply?.quickReplies) && parsedReply.quickReplies.length > 0) {
        for (const qr of parsedReply.quickReplies) {
          if (qr && qr.label) {
            const rawPrompt = qr.text || qr.actionPrompt || qr.label;
            let aType: 'logos' | 'flyers' | 'products' | 'copys' | undefined = qr.actionType;
            if (!aType) {
              const low = (qr.label + ' ' + rawPrompt).toLowerCase();
              if (/\b(?:generar|diseñar|crear|producir|ver|haz)\s+(?:\d+\s+)?(?:logos?|logotipos?|propuestas?)/i.test(low)) aType = 'logos';
              else if (/\b(?:generar|diseñar|crear|hacer|ver)\s+(?:un\s+)?(?:flyers?|afiches?|volantes?)/i.test(low)) aType = 'flyers';
              else if (/\b(?:generar|crear|ver)\s+(?:un\s+)?(?:mockups?|empaques?)/i.test(low)) aType = 'products';
              else if (/\b(?:redactar|crear|generar)\s+(?:un\s+)?copys?/i.test(low)) aType = 'copys';
            }
            quickReplies.push({
              label: qr.label,
              actionPrompt: rawPrompt,
              actionType: aType
            });
          }
        }
      } else if (parsedReply?.isFullyUnderstood || /generando|listo|parámetros|producción/i.test(cleanText)) {
        quickReplies.push(
          { label: `🚀 Generar Logotipo para ${brandToUse}`, actionPrompt: `Diseñar logotipo oficial para ${brandToUse}`, actionType: 'logos' },
          { label: '📢 Crear Flyer Publicitario', actionPrompt: `Crear un flyer comercial para ${brandToUse}`, actionType: 'flyers' },
          { label: '✍️ Redactar Copy Persuasivo', actionPrompt: `Redactar un copy persuasivo de venta para ${brandToUse}`, actionType: 'copys' }
        );
      } else if (currentAttachment) {
        quickReplies.push(
          { label: '📸 Usar mi Foto en un Flyer Comercial', actionPrompt: `Diseñar un flyer comercial de alto impacto utilizando mi foto adjunta de mis trabajos/productos para ${brandToUse}`, actionType: 'flyers' },
          { label: '🎨 Vectorizar esta Imagen en Logo', actionPrompt: `Vectorizar y diseñar logotipo con la imagen de referencia para ${brandToUse}`, actionType: 'logos' },
          { label: '📦 Colocar en Producto Personalizado', actionPrompt: `Crear producto personalizado fotorrealista con la imagen para ${brandToUse}`, actionType: 'products' }
        );
      } else {
        quickReplies.push(
          { label: '🎨 Diseñar Logotipo Oficial', actionPrompt: `Diseñar logotipo oficial para ${brandToUse}`, actionType: 'logos' },
          { label: '📢 Crear Flyer Comercial', actionPrompt: `Crear un flyer comercial para redes para ${brandToUse}`, actionType: 'flyers' },
          { label: '✍️ Redactar Copy de Ventas', actionPrompt: `Redactar un copy persuasivo para ${brandToUse}`, actionType: 'copys' }
        );
      }

      // Solo mostrar previsualización de paleta si hay colores explícitos o una marca real en proceso, nunca con un simple saludo
      const shouldShowPalette = latestResolvedPalette.length > 0 && 
        !isGreetingOrSmallTalk(text) && 
        (hasConfirmedBrand || userMsgColors.length > 0 || (parsedReply?.isFullyUnderstood && briefingTarget === 'logos'));

      const assistantMsgId = `asst_${Date.now()}`;
      const assistantMsg: StudioMessage = {
        id: assistantMsgId,
        role: 'assistant',
        text: cleanText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickReplies,
        activePalettePreview: shouldShowPalette ? latestResolvedPalette : undefined
      };

      const finalMessages = [...newHistory, assistantMsg];
      setMessages(finalMessages);
      saveCurrentSession(finalMessages, brandToUse);

      if (!isGuest && !isMaster && auth.currentUser?.uid) {
        trackActionConsumption(auth.currentUser.uid, Boolean(profile?.isPremium), 'consult')
          .then((tracked) => {
            if (tracked?.cons) {
              onUpdateProfile({ ...profile, apiConsumption: tracked.cons });
            }
          })
          .catch(() => {});
      }

      if (voiceAutoEnabled && !isGuest) {
        requestAssistantVoiceAudio(assistantMsgId, cleanText)
          .then((src) => {
            if (src?.audioUrl) {
              try {
                const autoAudio = new Audio(src.audioUrl);
                autoAudio.play().catch(() => {});
              } catch {}
            }
          })
          .catch(() => {});
      }

    } catch (err: any) {
      console.error("Advisor chat error:", err);
      const errMsg: StudioMessage = {
        id: `asst_${Date.now()}`,
        role: 'assistant',
        text: cleanFuturaText(`He experimentado una interrupción temporal: ${err.message || 'Error de conexión'}. Por favor reintenta tu mensaje.`),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...(Array.isArray(prev) ? prev : []), errMsg]);
    } finally {
      setIsChatThinking(false);
      setIsGenerating(false);
      setGeneratingLabel('');
    }
  };

  const isZeroState = messages.length === 0 || (messages.length === 1 && messages[0].id.startsWith('msg_welcome_') && !messages[0].deliverables && !messages[0].attachedImage);

  return (
    <div className="relative w-full h-[100dvh] max-h-[100dvh] flex flex-col bg-[#030408] overflow-hidden">
      {/* ───────────────────────────────────────────────────────────────────── */}
      {/* TOP BAR: Responsive Container-Aware Header (adapta con Sidebar y móvil) */}
      {/* ───────────────────────────────────────────────────────────────────── */}
      <header className="studio-topbar shrink-0 h-13 md:h-14 border-b border-white/10 bg-[#07080f]/90 backdrop-blur-xl px-2 sm:px-3 md:px-4 flex items-center justify-between gap-1.5 sm:gap-2 relative z-40 w-full max-w-full overflow-visible">
        {/* Left: Hamburger Menu, FUTURA Home Button & SPE Hub */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            onClick={() => {
              if (onToggleSidebar) {
                onToggleSidebar();
              } else {
                setIsDrawerOpen(prev => !prev);
              }
            }}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center justify-center active:scale-95 shrink-0"
            title="Abrir menú de navegación"
            aria-label="Abrir menú de navegación"
          >
            <Menu className="w-4 h-4 text-white" />
          </button>

          <button
            type="button"
            onClick={() => handleStartNewSession(null)}
            className="flex items-center gap-1.5 h-8 sm:h-9 px-1.5 sm:px-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-brand-primary/50 transition-all cursor-pointer group active:scale-95 shadow-md text-left shrink-0"
            title="Ir al inicio · Nueva conversación limpia"
          >
            <img 
              src="/logo.png" 
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/favicon-512x512.png'; }}
              alt="FUTURA" 
              className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg object-cover shadow-sm group-hover:scale-105 transition-transform border border-white/15 shrink-0 bg-black"
            />
            <div className="cq-phone-hide flex flex-col">
              <span className="font-display font-black text-[11px] sm:text-xs text-white tracking-wider leading-none">
                FUTURA
              </span>
              <span className="cq-wide-only text-[7px] font-mono font-bold text-slate-400 group-hover:text-brand-primary transition-colors tracking-widest leading-none mt-0.5">
                INICIO
              </span>
            </div>
          </button>

          {/* Botón Destacado: Hub Central SPE (5 Fases en Vivo) */}
          <button
            type="button"
            onClick={() => setActiveTab('advisory')}
            className="flex items-center gap-1 sm:gap-1.5 h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-cyan-600 hover:brightness-110 border border-violet-400/50 text-white shadow-[0_0_12px_rgba(139,92,246,0.4)] transition-all active:scale-95 shrink-0 group cursor-pointer"
            title="Ejecutar las 5 Fases del Sistema SPE en Vivo"
          >
            <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-300 opacity-80"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 sm:h-2 sm:w-2 bg-cyan-400"></span>
            </span>
            <span className="font-display font-black text-[10px] sm:text-[11px] text-white tracking-wider uppercase whitespace-nowrap">
              SPE<span className="cq-wide-only text-cyan-200"> · 5 Fases</span>
            </span>
            <span className="cq-wide-only text-[8.5px] font-mono font-black bg-white/20 px-1.5 py-0.5 rounded-md text-white uppercase tracking-wider group-hover:bg-white group-hover:text-black transition-colors">
              En Vivo
            </span>
          </button>
        </div>

        {/* Center: Sistema Integrado de Marca Activa y Panel de Conversaciones */}
        <div className="flex items-center justify-center min-w-0 flex-1 mx-0.5 sm:mx-1">
          {/* Bloque Unificado: Marca Activa + Acceso Directo al Panel */}
          <div className="flex items-center bg-black/60 border border-white/15 hover:border-white/25 rounded-xl p-0.5 shadow-lg transition-all min-w-0 max-w-full">
            {/* 1. Selector de Marca Activa */}
            <StudioBrandSelector
              projectsList={projectsList}
              selectedBrandId={selectedBrandId}
              onSelectBrand={(bId) => handleBrandSelect(bId)}
              onNavigateToBrands={() => setActiveTab('brands')}
              onOpenMigrationModal={() => setShowMigrationModal(true)}
              brandNameFallback={
                (!isPlaceholderBrand(pendingBrandName) ? pendingBrandName : '') || 
                (!isPlaceholderBrand(brandRequirements.brandName) ? brandRequirements.brandName : '')
              }
            />

            {/* Divisor vertical (solo en contenedores >= 780px) */}
            <div className="cq-tablet-only h-5 w-px bg-white/15 mx-0.5 sm:mx-1 shrink-0" />

            {/* 2. Botón del Panel de Conversaciones y Bóveda integrado */}
            <button
              type="button"
              onClick={() => setIsDrawerOpen(prev => !prev)}
              className={cn(
                "cq-tablet-only flex h-7 sm:h-8 px-2 sm:px-2.5 rounded-lg font-mono text-[10px] font-bold uppercase transition-all items-center gap-1.5 cursor-pointer shrink-0 select-none",
                isDrawerOpen
                  ? "bg-cyan-500/25 border border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                  : "bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-transparent"
              )}
              title="Abrir Panel de Conversaciones Archivadas y Sinergia con la Bóveda"
            >
              <FolderArchive className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="cq-desktop-label">Conversaciones</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">
                {savedSessions.length}
              </span>
            </button>
          </div>
        </div>

        {/* Right: Clean Action Shortcuts */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Iniciar Sesión para invitados */}
          {isGuest && onOpenAuth && (
            <button
              type="button"
              onClick={() => onOpenAuth(false)}
              className="h-8 sm:h-9 px-2 sm:px-2.5 rounded-full bg-brand-primary/20 hover:bg-brand-primary/30 border border-brand-primary/50 text-white font-mono text-[10px] font-black uppercase transition-all cursor-pointer flex items-center gap-1 shadow-sm active:scale-95 shrink-0 whitespace-nowrap"
              title="Iniciar sesión con tu cuenta de FUTURA"
            >
              <LogIn className="w-3 h-3 text-brand-primary shrink-0" />
              <span className="cq-phone-hide">Iniciar Sesión</span>
              <span className="cq-phone-only">Entrar</span>
            </button>
          )}

          {/* Indicador compacto de Cuotas + Toggle de Voz IA */}
          <div className="cq-tablet-only flex items-center gap-1 px-2 h-8 sm:h-9 rounded-full bg-white/[0.04] border border-white/10 text-[9.5px] font-mono text-slate-300 shrink-0 tabular-nums" title="Cuota diaria de asesorías y notas de voz">
            <span>💬 {isMaster ? '∞' : isGuest ? `${Math.max(0, 3 - guestSessionConsultsRef.current)}/3` : `${dailyConsultsUsed}/${dailyConsultsLimit}`}</span>
            <span className="text-slate-600">·</span>
            <span>🎙️ {isMaster ? '∞' : isGuest ? '0' : `${dailyVoiceUsed}/${dailyVoiceLimit}`}</span>
          </div>

          <button
            type="button"
            onClick={() => setVoiceAutoEnabled((v) => !v)}
            className={cn(
              "h-8 sm:h-9 px-2 rounded-full border font-mono text-[10px] font-bold uppercase transition-all cursor-pointer flex items-center gap-1 shrink-0 active:scale-95",
              voiceAutoEnabled
                ? "bg-cyan-500/20 border-cyan-400/60 text-cyan-200 shadow-sm shadow-cyan-500/20"
                : "bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white"
            )}
            title={voiceAutoEnabled ? "Voz automática activada · Clic para silenciar" : "Activar respuesta hablada automática de FUTURA"}
          >
            {voiceAutoEnabled ? <Volume2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
            <span className="cq-desktop-label">Voz</span>
          </button>

          {/* Recargar Créditos Directo */}
          <button
            type="button"
            onClick={() => setIsRechargeModalOpen(true)}
            className="h-8 sm:h-9 px-2 sm:px-2.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-mono text-[10px] font-bold uppercase transition-all cursor-pointer flex items-center gap-1 shadow-sm active:scale-95 shrink-0 whitespace-nowrap"
            title="Recargar Tokens $GUP Directo"
          >
            <Coins className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400 shrink-0" />
            <span className="font-mono font-black">
              {isMaster ? '∞' : credits}
              <span className="cq-phone-hide"> $GUP</span>
            </span>
            <span className="cq-wide-only text-[8px] bg-amber-500/20 px-1.5 py-0.5 rounded-full text-amber-200">+ Recargar</span>
          </button>

          {/* Ficha de Marca */}
          {(() => {
            const hasActiveBrandData = Boolean(
              (activeBrand && activeBrand.name) ||
              (brandRequirements.brandName && !isPlaceholderBrand(brandRequirements.brandName))
            );
            return (
              <button
                type="button"
                onClick={() => setIsDockOpen(prev => !prev)}
                className={cn(
                  "cq-tablet-only flex h-8 sm:h-9 px-2 sm:px-2.5 rounded-full font-mono text-[10px] font-bold uppercase transition-all items-center gap-1 cursor-pointer shadow-sm shrink-0 active:scale-95",
                  hasActiveBrandData
                    ? "bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/60 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.3)] animate-pulse"
                    : "bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white"
                )}
                title={hasActiveBrandData ? `Ficha Activa: ${activeBrand?.name || brandRequirements.brandName}` : "Abrir Ficha de Marca"}
              >
                <ClipboardList className={cn("w-3.5 h-3.5 shrink-0", hasActiveBrandData ? "text-emerald-400" : "text-brand-primary")} />
                <span className="cq-desktop-label">Ficha</span>
                {hasActiveBrandData ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 ring-2 ring-emerald-400/40 animate-ping" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                )}
              </button>
            );
          })()}

          {/* Identidad & Muestra */}
          <button
            type="button"
            onClick={() => setActiveTab('showcase')}
            className="cq-tablet-only flex h-8 sm:h-9 px-2 sm:px-2.5 rounded-full bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-mono text-[10px] font-bold uppercase transition-all items-center gap-1 cursor-pointer shadow-sm shrink-0"
            title="Identidad, 116 imágenes de muestra y metodología SPE"
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="cq-desktop-label">Muestra</span>
          </button>

          {/* + Nueva Conversación */}
          <button
            type="button"
            onClick={() => handleStartNewSession(null)}
            className="cq-phone-hide flex w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all cursor-pointer items-center justify-center active:scale-95 shrink-0"
            title="Nueva conversación limpia"
          >
            <Pencil className="w-3.5 h-3.5 text-brand-primary" />
          </button>
        </div>
      </header>

      {/* ───────────────────────────────────────────────────────────────────── */}
      {/* MAIN CONTAINER: Drawer (Left) + Central Conversation Stream */}
      {/* ───────────────────────────────────────────────────────────────────── */}
      <div className="relative flex-1 flex min-h-0 overflow-hidden">
        {/* DRAWER: CONVERSACIONES GUARDADAS (Slide-in) */}
        <AnimatePresence>
          {isDrawerOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsDrawerOpen(false)}
                className="md:hidden absolute inset-0 bg-black/60 z-30"
              />
              <motion.aside
                initial={{ x: -320 }}
                animate={{ x: 0 }}
                exit={{ x: -320 }}
                transition={{ type: 'spring', damping: 24, stiffness: 220 }}
                className="absolute md:relative inset-y-0 left-0 w-72 md:w-80 bg-[#07080e] border-r border-white/10 z-40 flex flex-col justify-between shadow-2xl"
              >
                {/* Header del Drawer con Selector de Pestañas Duales */}
                <div className="p-3.5 border-b border-white/10 space-y-2.5 bg-black/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FolderArchive className="w-4 h-4 text-cyan-400" />
                      <div>
                        <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
                          Panel de Conversaciones
                        </h3>
                        <p className="text-[9px] text-slate-400 font-sans">
                          Historial archivado & Sinergia con Bóveda
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsDrawerOpen(false)}
                      className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                      title="Cerrar panel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Selector de Pestañas: Chats vs Diseños */}
                  <div className="flex items-center gap-1.5 p-1 bg-white/5 rounded-xl border border-white/10">
                    <button
                      type="button"
                      onClick={() => setDrawerTab('chats')}
                      className={cn(
                        "flex-1 py-1.5 px-2 rounded-lg font-mono text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-1 cursor-pointer",
                        drawerTab === 'chats'
                          ? "bg-brand-primary text-white shadow-sm"
                          : "text-slate-400 hover:text-white"
                      )}
                    >
                      <span>💬 Chats</span>
                      <span className="text-[9px] opacity-75">({savedSessions.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawerTab('designs')}
                      className={cn(
                        "flex-1 py-1.5 px-2 rounded-lg font-mono text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-1 cursor-pointer",
                        drawerTab === 'designs'
                          ? "bg-amber-500 text-black shadow-sm"
                          : "text-slate-400 hover:text-white"
                      )}
                    >
                      <span>🎨 Diseños</span>
                      <span className="text-[9px] opacity-75">
                        ({(activeBrand?.savedFlyers?.length || 0) + (activeBrand?.logos?.length || 0) + (activeBrand?.savedMockups?.length || 0)})
                      </span>
                    </button>
                  </div>
                </div>

                {/* Contenido Pestaña 1: CONVERSACIONES */}
                {drawerTab === 'chats' && (
                  <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    <button
                      onClick={() => handleStartNewSession(null)}
                      className="w-full py-2.5 px-3 bg-brand-primary/10 hover:bg-brand-primary/20 border border-brand-primary/30 text-brand-primary rounded-xl font-mono text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer mb-3"
                    >
                      <Plus className="w-4 h-4" />
                      <span>+ Nueva Conversación</span>
                    </button>

                    {/* Filtro inteligente: Mostrar conversaciones de la marca activa o todas */}
                    <div className="flex items-center justify-between pb-1 px-1">
                      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                        {activeBrand ? `Chats de ${activeBrand.name}` : 'Historial de Conversaciones'}
                      </span>
                      <span className="text-[9px] font-mono text-cyan-400">
                        {savedSessions.filter(s => !activeBrand || s.brandId === activeBrand.id || s.brandName?.toLowerCase() === activeBrand.name?.toLowerCase()).length} sesión(es)
                      </span>
                    </div>

                    {savedSessions.length === 0 ? (
                      <div className="text-center py-10 px-4 space-y-2 text-slate-500">
                        <Clock className="w-6 h-6 mx-auto opacity-40" />
                        <p className="text-xs font-mono">No hay conversaciones guardadas aún.</p>
                        <p className="text-[10px] text-slate-600">A medida que converses con FUTURA, tus sesiones se archivarán automáticamente vinculadas a su marca.</p>
                      </div>
                    ) : (
                      savedSessions.map((s) => {
                        const isActive = s.id === currentSessionId;
                        const isForActiveBrand = activeBrand && (s.brandId === activeBrand.id || s.brandName?.toLowerCase() === activeBrand.name?.toLowerCase());

                        return (
                          <div
                            key={s.id}
                            onClick={() => handleLoadSession(s)}
                            className={cn(
                              "group p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2 relative",
                              isActive 
                                ? "bg-cyan-500/15 border-cyan-400/50 text-white shadow-sm" 
                                : isForActiveBrand
                                  ? "bg-white/[0.04] hover:bg-white/[0.08] border-emerald-500/30 text-white"
                                  : "bg-white/[0.02] hover:bg-white/[0.06] border-white/5 hover:border-white/15 text-slate-300"
                            )}
                          >
                            <div className="space-y-1.5 min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={cn(
                                  "text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded flex items-center gap-1",
                                  isForActiveBrand
                                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                                    : "bg-brand-primary/10 text-brand-primary border border-brand-primary/20"
                                )}>
                                  <Briefcase className="w-2.5 h-2.5 shrink-0" />
                                  <span>{s.brandName || 'Marca General'}</span>
                                </span>

                                {isForActiveBrand && (
                                  <span className="text-[8px] font-mono font-bold uppercase bg-cyan-500/20 text-cyan-300 px-1 rounded">
                                    MARCA EN PANTALLA
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-medium truncate group-hover:text-white">
                                {s.title}
                              </p>
                              <span className="text-[9.5px] font-mono text-slate-500 block">
                                {new Date(s.updatedAt).toLocaleDateString([], { day: '2-digit', month: 'short' })} · {new Date(s.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>

                            <button
                              onClick={(e) => handleDeleteSession(e, s.id)}
                              className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-500 hover:text-red-400 hover:bg-white/5 rounded-lg transition-all cursor-pointer shrink-0"
                              title="Eliminar conversación"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {/* Contenido Pestaña 2: ARCHIVO DE DISEÑOS GUARDADOS */}
                {drawerTab === 'designs' && (
                  <div className="flex-1 overflow-y-auto p-3 space-y-4">
                    {/* Header de Marca Activa */}
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                      <div>
                        <span className="text-[9px] font-mono uppercase text-slate-400 block font-bold">Marca en Consulta</span>
                        <span className="text-xs font-bold text-white truncate block">
                          {activeBrand?.name || pendingBrandName || 'Marca General'}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          setIsDrawerOpen(false);
                          setActiveTab('brands');
                        }}
                        className="text-[9.5px] font-mono text-cyan-400 hover:text-cyan-300 font-bold hover:underline cursor-pointer"
                      >
                        Bóveda ➔
                      </button>
                    </div>

                    {/* 1. Logotipos Oficiales */}
                    {activeBrand?.logos && activeBrand.logos.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono font-bold text-slate-300 uppercase flex items-center gap-1.5">
                          <span>🎨 Logotipos Oficiales ({activeBrand.logos.length})</span>
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          {activeBrand.logos.map((lg, idx) => {
                            const url = typeof lg === 'string' ? lg : (lg as any).url;
                            return (
                              <div key={idx} className="relative group rounded-xl overflow-hidden border border-white/15 bg-black/60 p-1 flex flex-col">
                                <img
                                  src={url}
                                  alt={`Logo ${idx + 1}`}
                                  className="w-full h-20 object-contain rounded-lg cursor-zoom-in group-hover:scale-105 transition-transform"
                                  onClick={() => setZoomImage({ url, title: `Logotipo Oficial · ${activeBrand.name}`, type: 'logo' })}
                                />
                                <div className="mt-1 flex items-center justify-between px-1">
                                  <span className="text-[8.5px] font-mono text-slate-400">Var {idx + 1}</span>
                                  <button
                                    onClick={() => safeDownloadImage(url, `${(activeBrand.name || 'logo').toLowerCase()}-v${idx + 1}.png`)}
                                    className="p-1 text-slate-400 hover:text-white rounded hover:bg-white/10 transition-colors cursor-pointer"
                                    title="Descargar logo"
                                  >
                                    <Download className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* 2. Flyers Comerciales Guardados */}
                    {activeBrand?.savedFlyers && activeBrand.savedFlyers.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono font-bold text-slate-300 uppercase flex items-center gap-1.5">
                          <span>🚀 Flyers Publicitarios ({activeBrand.savedFlyers.length})</span>
                        </span>
                        <div className="space-y-2">
                          {activeBrand.savedFlyers.map((fl, idx) => {
                            const url = typeof fl === 'string' ? fl : fl.imageUrl;
                            const title = typeof fl === 'string' ? `Flyer 0${idx + 1}` : (fl.headline || `Campaña ${idx + 1}`);
                            return (
                              <div key={idx} className="p-2 rounded-xl bg-black/60 border border-white/10 space-y-1.5">
                                <div className="flex gap-2.5 items-start">
                                  <img
                                    src={url}
                                    alt={title}
                                    className="w-14 h-18 object-cover rounded-lg border border-white/15 shrink-0 cursor-zoom-in hover:scale-105 transition-transform"
                                    onClick={() => setZoomImage({ url, title, type: 'flyer' })}
                                  />
                                  <div className="flex-1 min-w-0 space-y-1">
                                    <h5 className="text-[11px] font-bold text-white truncate leading-tight" title={title}>
                                      {title}
                                    </h5>
                                    {typeof fl === 'object' && fl.subtext && (
                                      <p className="text-[9.5px] text-slate-400 line-clamp-2 leading-snug">
                                        {fl.subtext}
                                      </p>
                                    )}
                                    <div className="flex items-center gap-1.5 pt-0.5">
                                      <button
                                        onClick={() => safeDownloadImage(url, `${(activeBrand.name || 'flyer').toLowerCase()}-0${idx + 1}.png`)}
                                        className="px-2 py-0.5 bg-white/10 hover:bg-white/20 text-white rounded text-[9px] font-mono font-bold flex items-center gap-1 cursor-pointer transition-all"
                                      >
                                        <Download className="w-2.5 h-2.5" />
                                        <span>Descargar</span>
                                      </button>
                                      <button
                                        onClick={() => {
                                          setIsDrawerOpen(false);
                                          setInputText(`Quiero hacer una variación comercial de mi flyer "${title}": `);
                                          if (textareaRef.current) textareaRef.current.focus();
                                        }}
                                        className="px-2 py-0.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded text-[9px] font-mono font-bold flex items-center gap-1 cursor-pointer transition-all"
                                        title="Continuar diseñando con este flyer"
                                      >
                                        <span>💬 Reeditar</span>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* 3. Producto Personalizado Guardados */}
                    {activeBrand?.savedMockups && activeBrand.savedMockups.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono font-bold text-slate-300 uppercase flex items-center gap-1.5">
                          <span>📦 Producto Personalizado ({activeBrand.savedMockups.length})</span>
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          {activeBrand.savedMockups.map((mk, idx) => {
                            const url = typeof mk === 'string' ? mk : (mk as any).imageUrl;
                            return (
                              <div key={idx} className="relative group rounded-xl overflow-hidden border border-white/15 bg-black/60 p-1 flex flex-col">
                                <img
                                  src={url}
                                  alt={`Mockup ${idx + 1}`}
                                  className="w-full h-20 object-cover rounded-lg cursor-zoom-in group-hover:scale-105 transition-transform"
                                  onClick={() => setZoomImage({ url, title: `Producto Personalizado · ${activeBrand.name}`, type: 'mockup' })}
                                />
                                <div className="mt-1 flex items-center justify-between px-1">
                                  <span className="text-[8.5px] font-mono text-slate-400">Mockup {idx + 1}</span>
                                  <button
                                    onClick={() => safeDownloadImage(url, `${(activeBrand.name || 'mockup').toLowerCase()}-0${idx + 1}.png`)}
                                    className="p-1 text-slate-400 hover:text-white rounded hover:bg-white/10 transition-colors cursor-pointer"
                                  >
                                    <Download className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Empty State de Diseños */}
                    {(!activeBrand?.logos || activeBrand.logos.length === 0) &&
                     (!activeBrand?.savedFlyers || activeBrand.savedFlyers.length === 0) &&
                     (!activeBrand?.savedMockups || activeBrand.savedMockups.length === 0) && (
                      <div className="text-center py-10 px-4 space-y-2 text-slate-500">
                        <FolderArchive className="w-7 h-7 mx-auto opacity-40 text-amber-400" />
                        <p className="text-xs font-mono text-slate-300 font-bold">Sin diseños guardados en esta marca</p>
                        <p className="text-[10px] text-slate-500 leading-relaxed">
                          Pídele a FUTURA que genere tu logotipo oficial, flyer comercial o producto personalizado. Cada activo aprobado se guardará automáticamente en este archivo permanente.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Footer del Drawer */}
                <div className="p-3 border-t border-white/10 text-center bg-black/40">
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">
                    FUTURA PERSISTENT ARCHIVE 360° · MEMORIA PERMANENTE
                  </span>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* ─────────────────────────────────────────────────────────────────── */}
        {/* CENTRAL CONVERSATION STREAM & INLINE DELIVERABLES                   */}
        {/* ─────────────────────────────────────────────────────────────────── */}
        <main className="flex-1 min-h-0 flex flex-col min-w-0 bg-[#030408] relative overflow-hidden">
          <div 
            ref={chatScrollRef}
            className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 lg:px-14 pt-6 sm:pt-9 pb-12 sm:pb-16 space-y-7 sm:space-y-9 scroll-smooth flex flex-col overscroll-contain"
            style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y', scrollbarGutter: 'stable' }}
          >
            {isZeroState ? (
              <div className="flex-1 flex flex-col items-center justify-center min-h-[54vh] w-full max-w-3xl mx-auto px-4 py-8 text-center my-auto animate-fadeIn select-none">
                {/* Glowing Futura F Icon */}
                <div className="relative group mb-5">
                  <div className="absolute -inset-6 bg-gradient-to-r from-brand-primary/30 via-cyan-500/30 to-purple-600/30 rounded-3xl blur-2xl opacity-75 group-hover:opacity-100 transition duration-700 animate-pulse pointer-events-none" />
                  <img 
                    src="/logo.png" 
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/favicon-512x512.png'; }}
                    alt="FUTURA" 
                    className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl shadow-[0_0_40px_rgba(6,182,212,0.4)] border border-white/20 object-cover bg-black"
                  />
                </div>

                {/* Clean Gemini Typography */}
                <h1 className="text-3xl sm:text-5xl font-display font-medium text-white tracking-tight mb-2 sm:mb-3">
                  ¿Qué diseñamos hoy?
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 font-sans max-w-md mx-auto mb-6 sm:mb-8 font-light">
                  Sube tu foto o escribe qué necesitas. Usa comandos <span className="text-cyan-400 font-mono">/</span> para resultados sin relleno ni errores.
                </p>

                {/* Clean Action Pills (direct, fast, action-oriented) */}
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 max-w-2xl mx-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDesignCommands((prev) => prev.includes('keepproduct') ? prev : [...prev, 'keepproduct']);
                      fileInputRef.current?.click();
                    }}
                    className="px-4 py-2 sm:py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-cyan-500/50 text-slate-200 hover:text-white font-sans text-xs sm:text-sm font-medium transition-all shadow-sm flex items-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-95"
                    title="Sube la foto real de tu producto y la transformamos en anuncio profesional"
                  >
                    <span className="text-cyan-400 text-sm">📸</span>
                    <span>Flyer con mi Foto</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDesignCommands(['infographic', 'brandcolors', 'lesstext', 'nofakelabel', 'fixspelling', 'realshadow']);
                      const spec = getDesignCommandSpec('infographic');
                      if (spec) handleTryCommandExample(spec);
                    }}
                    className="px-4 py-2 sm:py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-emerald-500/50 text-slate-200 hover:text-white font-sans text-xs sm:text-sm font-medium transition-all shadow-sm flex items-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-95"
                    title="Prepara una infografía limpia personalizada para tu marca y producto"
                  >
                    <span className="text-emerald-400 text-sm">📊</span>
                    <span>Infografía (/infographic)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDesignCommands(['pricecard', 'lesstext', 'nofakelabel', 'fixspelling', 'realshadow']);
                      const spec = getDesignCommandSpec('pricecard');
                      if (spec) handleTryCommandExample(spec);
                    }}
                    className="px-4 py-2 sm:py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-amber-500/50 text-slate-200 hover:text-white font-sans text-xs sm:text-sm font-medium transition-all shadow-sm flex items-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-95"
                    title="Tarjeta de precio clara adaptada a tu marca"
                  >
                    <span className="text-amber-400 text-sm">🏷️</span>
                    <span>Precio (/pricecard)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const brand = pendingBrandName || activeBrand?.name || brandRequirements.brandName;
                      if (brand && brand !== 'Mi Marca') {
                        handleSendMessage(`Diseñar logotipo oficial para ${brand}`);
                      } else {
                        setInputText('Quiero un logotipo para mi marca llamada ');
                        textareaRef.current?.focus();
                      }
                    }}
                    className="px-4 py-2 sm:py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-brand-primary/50 text-slate-200 hover:text-white font-sans text-xs sm:text-sm font-medium transition-all shadow-sm flex items-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-95"
                    title="Crear el logotipo vectorial de tu marca"
                  >
                    <span className="text-brand-primary text-sm">🎨</span>
                    <span>Crear Logotipo</span>
                  </button>

                  <a
                    href="https://wa.me/584220596313?text=Hola,%20necesito%20un%20dise%C3%B1o%20especial%20a%20medida%20hecho%20directamente."
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 sm:py-2.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/35 text-emerald-300 hover:text-white font-sans text-xs sm:text-sm font-medium transition-all shadow-sm flex items-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-95"
                    title="Si necesitas algo especial hecho directo contigo por WhatsApp"
                  >
                    <span className="text-sm">📲</span>
                    <span>Diseño Especial Directo</span>
                  </a>
                </div>
              </div>
            ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex w-full max-w-5xl mx-auto gap-3.5 sm:gap-4 items-start",
                    isUser ? "flex-row-reverse" : "flex-row"
                  )}
                >
                  {/* Avatar */}
                  <div className={cn(
                    "w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 border mt-0.5",
                    isUser 
                      ? "bg-purple-600/20 border-purple-500/40 text-purple-300"
                      : "bg-brand-primary/20 border-brand-primary/40 text-brand-primary shadow-md shadow-brand-primary/20"
                  )}>
                    {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  {/* Message Bubble Content */}
                  <div className={cn(
                    "flex flex-col space-y-2.5 flex-1 min-w-0",
                    isUser ? "items-end" : "items-start"
                  )}>
                    {/* Author & Timestamp */}
                    <div className={cn(
                      "flex items-center gap-2 text-[10.5px] font-mono text-slate-400 px-1",
                      isUser ? "justify-end" : "justify-start"
                    )}>
                      <span className={cn("font-bold uppercase tracking-wider", isUser ? "text-purple-400" : "text-brand-primary")}>
                        {isUser ? (profile?.name || 'Tú') : 'FUTURA Directora Creativa'}
                      </span>
                      <span className="text-slate-600">·</span>
                      <span className="tabular-nums text-slate-500">{msg.timestamp}</span>
                    </div>

                    {/* Attached Photo / Visual Reference Preview */}
                    {msg.attachedImage && (
                      <div className={cn("relative inline-block rounded-2xl overflow-hidden border border-white/15 bg-[#050811] p-1 shadow-xl group", isUser ? "ml-auto" : "mr-auto")}>
                        <img 
                          src={msg.attachedImage} 
                          alt="Referencia de diseño" 
                          className="max-w-[205px] sm:max-w-[235px] max-h-[290px] w-auto h-auto object-contain rounded-xl group-hover:scale-[1.02] transition-transform" 
                        />
                        <button
                          type="button"
                          onClick={() => setZoomImage({ url: msg.attachedImage!, title: 'Referencia de Diseño', type: 'image' })}
                          className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white font-mono text-[10px] font-bold gap-1 cursor-pointer"
                        >
                          <Maximize2 className="w-3.5 h-3.5" /> Ampliar referencia
                        </button>
                      </div>
                    )}

                    {/* User Voice Note Bubble (WhatsApp style) */}
                    {isUser && msg.audioUrl && (
                      <div className="mb-1.5">
                        <VoiceNoteBubble
                          variant="user"
                          audioUrl={msg.audioUrl}
                          durationSec={msg.audioDurationSec}
                          label="Tu nota de voz"
                        />
                      </div>
                    )}

                    {/* Message Body Bubble */}
                    <div className={cn(
                      "rounded-2xl whitespace-pre-line border shadow-lg font-sans text-[0.94rem] sm:text-[0.97rem] leading-[1.7] [overflow-wrap:anywhere]",
                      isUser 
                        ? "max-w-[90%] sm:max-w-[78%] md:max-w-[70%] px-5 py-3.5 bg-purple-950/40 border-purple-500/30 text-white rounded-tr-sm text-left"
                        : msg.isQuotaWarning
                          ? "w-full px-5 sm:px-6 py-4 sm:py-5 bg-amber-950/20 border-amber-500/30 text-amber-200 rounded-tl-sm text-left"
                          : "w-full px-5 sm:px-6 py-4 sm:py-5 bg-[#0b0e19]/80 border-white/[0.08] text-slate-100 rounded-tl-sm text-left backdrop-blur-sm"
                    )}>
                      <div className={cn(!isUser && "max-w-[76ch] [text-wrap:pretty]")}>
                        {cleanFuturaText(msg.text)}
                      </div>

                      {/* FUTURA Voice Note Player (WhatsApp Play style inside response) */}
                      {!isUser && !msg.isQuotaWarning && msg.text && msg.text.length > 15 && (
                        <div className="mt-3.5 pt-3 border-t border-white/[0.07]">
                          <VoiceNoteBubble
                            variant="assistant"
                            audioUrl={msg.audioUrl}
                            durationSec={msg.audioDurationSec}
                            label="Escuchar a FUTURA"
                            onRequestAudio={() => requestAssistantVoiceAudio(msg.id, msg.text)}
                          />
                        </div>
                      )}

                      {/* Ficha Técnica: Paleta de Colores en vivo dentro del mensaje */}
                      {msg.activePalettePreview && msg.activePalettePreview.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-white/10 flex flex-col gap-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                              <Palette className="w-3.5 h-3.5 text-brand-primary" />
                              Ficha de Marca · Paleta Cromática ({msg.activePalettePreview.length} {msg.activePalettePreview.length === 1 ? 'color' : 'colores'}):
                            </span>
                            <button
                              type="button"
                              onClick={() => setIsDockOpen(true)}
                              className="text-[9.5px] font-mono text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-0.5 cursor-pointer hover:underline"
                            >
                              <span>Ver en Ficha</span>
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {msg.activePalettePreview.map((col, idx) => (
                              <div key={idx} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 border border-white/15 shadow-sm">
                                <span className="w-3 h-3 rounded-md border border-white/30 shrink-0" style={{ backgroundColor: col.hex }} />
                                <span className="text-[10px] font-mono font-bold text-white">{col.name}</span>
                                <span className="text-[9px] font-mono text-slate-400 font-bold">{col.hex.toUpperCase()}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* ───────────────────────────────────────────────────────────── */}
                    {/* INLINE TOKEN VALIDATION CARD (ALWAYS CONFIRM BEFORE SPENDING) */}
                    {/* ───────────────────────────────────────────────────────────── */}
                    {msg.tokenValidationRequest && (
                      <div className="w-full mt-3 p-4 md:p-5 rounded-2xl bg-gradient-to-b from-[#111322] to-[#070913] border border-amber-500/40 shadow-2xl space-y-3.5 text-left">
                        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-white/10 pb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                              <Coins className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                                  Validación de Inversión en $GUP
                                </h4>
                                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[9.5px] font-mono font-bold">
                                  {msg.tokenValidationRequest.tokenCost} $GUP
                                </span>
                              </div>
                              <p className="text-[10px] font-mono text-slate-400">
                                Confirmación previa obligatoria antes de renderizar
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[10.5px] font-mono px-2.5 py-1 rounded-lg bg-black/50 border border-white/10 text-slate-300">
                              Saldo: <strong className="text-white">{isMaster ? '∞' : `${credits} $GUP`}</strong>
                            </span>
                          </div>
                        </div>

                        {/* Task breakdown table */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex flex-col">
                            <span className="text-[9.5px] font-mono text-slate-400 uppercase font-bold">Activo a Producir</span>
                            <span className="text-[11.5px] font-bold text-white mt-0.5 truncate" title={msg.tokenValidationRequest.taskTitle}>
                              {msg.tokenValidationRequest.taskTitle}
                            </span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex flex-col">
                            <span className="text-[9.5px] font-mono text-slate-400 uppercase font-bold">Marca Vinculada</span>
                            <span className="text-[11.5px] font-bold text-brand-primary mt-0.5 truncate">
                              {msg.tokenValidationRequest.brandName}
                            </span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex flex-col">
                            <span className="text-[9.5px] font-mono text-slate-400 uppercase font-bold">Saldo Posterior</span>
                            <span className="text-[11.5px] font-bold text-emerald-400 mt-0.5">
                              {isMaster ? '∞ (Ilimitado)' : `${msg.tokenValidationRequest.remainingBalance} $GUP`}
                            </span>
                          </div>
                        </div>

                        {/* Strategic advice snippet */}
                        {msg.tokenValidationRequest.strategicAdvice && (
                          <div className="p-2.5 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-start gap-2">
                            <Sparkles className="w-3.5 h-3.5 text-brand-primary shrink-0 mt-0.5" />
                            <p className="text-[11px] text-slate-300 italic leading-snug">
                              {msg.tokenValidationRequest.strategicAdvice}
                            </p>
                          </div>
                        )}

                        {/* Interactive Confirmation Action Bar */}
                        <div className="pt-2 flex items-center justify-end gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => {
                              const inputEl = textareaRef.current;
                              if (inputEl) {
                                inputEl.focus();
                                inputEl.value = 'Quiero hacer un ajuste antes de generar: ';
                              }
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white font-mono text-[10.5px] font-bold uppercase transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <span>💬 Ajustar Requerimientos (0 $GUP)</span>
                          </button>

                          <button
                            type="button"
                            disabled={isGenerating}
                            onClick={async () => {
                              const req = msg.tokenValidationRequest!;
                              setPendingTokenTask(null);
                              await triggerAssetGeneration(
                                req.taskType,
                                req.prompt,
                                req.brandName,
                                req.attachment,
                                req.isCorrection,
                                req.prevAssetUrl,
                                req.tokenCost
                              );
                            }}
                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-mono text-[11px] font-bold uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20 cursor-pointer flex items-center gap-2 active:scale-95 disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>✓ Confirmar y Consumir {msg.tokenValidationRequest.tokenCost} $GUP</span>
                          </button>
                        </div>
                      </div>
                    )}
                    {msg.deliverables && (
                      <div className="w-full mt-3 space-y-3">
                        {/* ─── DELIVERABLE A: LOGOS GRID (4 PROPOSALS) ─── */}
                        {msg.deliverables.type === 'logos' && msg.deliverables.variations && (
                          <div className="p-4 md:p-5 rounded-2xl bg-gradient-to-b from-[#0e101f] to-[#080911] border border-brand-primary/30 shadow-2xl space-y-4 text-left">
                            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-white/10 pb-3">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-brand-primary/20 flex items-center justify-center text-brand-primary">
                                  <Sparkles className="w-4 h-4" />
                                </div>
                                <div>
                                  <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                                    Propuestas Oficiales de Logotipo
                                  </h4>
                                  <span className="text-[10px] font-mono text-slate-400">
                                    Marca: {msg.deliverables.brandName}
                                  </span>
                                </div>
                              </div>

                              <button
                                onClick={() => handleSaveToVault(msg.deliverables!)}
                                className={cn(
                                  "py-1.5 px-3 rounded-xl font-mono text-[10.5px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-sm",
                                  msg.deliverables.isSavedToVault
                                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                                    : "bg-brand-primary hover:bg-brand-primary/90 text-white shadow-brand-primary/20"
                                )}
                              >
                                {msg.deliverables.isSavedToVault ? (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>✓ En Bóveda</span>
                                  </>
                                ) : (
                                  <>
                                    <FolderArchive className="w-3.5 h-3.5" />
                                    <span>Guardar en Bóveda</span>
                                  </>
                                )}
                              </button>
                            </div>

                            {/* Logos Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {msg.deliverables.variations.map((v, idx) => {
                                const isSelected = msg.deliverables!.selectedLogoUrl === v.imageUrl;
                                return (
                                  <div
                                    key={v.id || idx}
                                    className={cn(
                                      "group relative bg-[#06070c] rounded-xl p-3 flex flex-col items-center justify-between transition-all hover:scale-[1.01] border",
                                      isSelected
                                        ? "border-emerald-500/60 shadow-lg shadow-emerald-500/10 bg-[#060a0e]"
                                        : "border-white/10 hover:border-brand-primary/50"
                                    )}
                                  >
                                    <div 
                                      onClick={() => setZoomImage({ url: v.imageUrl, title: v.name, type: 'logo' })}
                                      className="w-full h-44 rounded-lg bg-black/40 flex items-center justify-center p-3 cursor-zoom-in relative overflow-hidden group-hover:bg-black/60 transition-colors"
                                    >
                                      <img 
                                        src={v.imageUrl} 
                                        alt={v.name} 
                                        className="max-h-full max-w-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform"
                                        onError={(e) => {
                                          e.currentTarget.onerror = null;
                                          try {
                                            const fallbackSvg = generateAdvancedDynamicSVG(
                                              v.name || 'Logotipo',
                                              msg.deliverables?.brandName || activeBrand?.name || 'Marca',
                                              activeBrand?.description || 'Comercio',
                                              activeBrand?.colors as any,
                                              'white'
                                            );
                                            const svgB64 = btoa(unescape(encodeURIComponent(fallbackSvg)));
                                            const newSvgUrl = `data:image/svg+xml;base64,${svgB64}`;
                                            e.currentTarget.src = newSvgUrl;
                                            v.imageUrl = newSvgUrl;
                                          } catch {
                                            e.currentTarget.style.display = 'none';
                                            const fb = document.createElement('div');
                                            fb.className = 'flex flex-col items-center justify-center h-full text-center space-y-2';
                                            fb.innerHTML = '<div class="text-3xl">🎨</div><p class="text-slate-400 text-[10px]">Identidad Vectorial Registrada</p>';
                                            e.currentTarget.parentElement?.appendChild(fb);
                                          }
                                        }}
                                      />
                                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1.5 rounded-md bg-black/70 text-white transition-opacity">
                                        <Maximize2 className="w-3.5 h-3.5" />
                                      </div>
                                      {isSelected && (
                                        <div className="absolute top-2 left-2 bg-emerald-500/90 text-black px-2 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 shadow-md">
                                          <CheckCircle2 className="w-3 h-3" />
                                          <span>Oficial</span>
                                        </div>
                                      )}
                                    </div>

                                    <div className="w-full pt-2.5 flex items-center justify-between gap-1 border-t border-white/5 mt-2">
                                      <span className="text-[10px] font-mono text-slate-400 font-bold truncate">
                                        {v.name || `Propuesta ${idx + 1}`}
                                      </span>
                                      <div className="flex items-center gap-1">
                                        <button
                                          onClick={() => handleDownloadSvg(v.imageUrl, msg.deliverables!.brandName)}
                                          className="py-1 px-2 rounded-lg bg-white/5 hover:bg-brand-primary hover:text-white text-slate-300 font-mono text-[9.5px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer"
                                          title="Descargar trazado vectorial limpio en .SVG"
                                        >
                                          <Download className="w-3 h-3" />
                                          <span>.SVG</span>
                                        </button>
                                        <button
                                          onClick={() => {
                                            safeDownloadImage(v.imageUrl, `${msg.deliverables!.brandName.toLowerCase()}-logo-${idx + 1}.png`);
                                          }}
                                          className="py-1 px-2 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 font-mono text-[9.5px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer"
                                          title="Descargar en imagen PNG"
                                        >
                                          <span>PNG</span>
                                        </button>
                                      </div>
                                    </div>

                                    {/* Botones de Decisión: Activar para Flyers o Guardar en Bóveda */}
                                    <div className="w-full pt-2 grid grid-cols-2 gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => handleSelectAndLockLogo(
                                          v.imageUrl,
                                          v.name || `Propuesta ${idx + 1}`,
                                          msg.deliverables!.brandName,
                                          msg.deliverables!.brandId
                                        )}
                                        className={cn(
                                          "py-1.5 px-2 rounded-lg font-mono text-[9px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all cursor-pointer shadow-sm text-center",
                                          isSelected
                                            ? "bg-emerald-500/25 text-emerald-300 border border-emerald-500/50 shadow-emerald-500/10"
                                            : "bg-brand-primary/20 hover:bg-brand-primary text-slate-200 hover:text-white border border-brand-primary/40 hover:border-brand-primary"
                                        )}
                                        title="Fijar esta versión como el logotipo activo que se estampará en los flyers"
                                      >
                                        {isSelected ? (
                                          <>
                                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                            <span>Activo en Flyers</span>
                                          </>
                                        ) : (
                                          <>
                                            <Sparkles className="w-3 h-3 text-amber-300" />
                                            <span>Usar en Flyers</span>
                                          </>
                                        )}
                                      </button>

                                      <button
                                        type="button"
                                        onClick={async () => {
                                          await handleSaveSingleLogoToVault(
                                            v.imageUrl,
                                            v.name || `Propuesta ${idx + 1}`,
                                            msg.deliverables!.brandName,
                                            msg.deliverables!.brandId
                                          );
                                        }}
                                        className="py-1.5 px-2 rounded-lg font-mono text-[9px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all cursor-pointer shadow-sm text-center bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white border border-white/10"
                                        title="Guardar esta propuesta en la Bóveda para que figure en el Manual de Identidad en PDF"
                                      >
                                        <FolderArchive className="w-3 h-3 text-brand-primary" />
                                        <span>+ A Bóveda</span>
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Banner de Versión de Prueba / Membresía Oficial para Logos */}
                            {isDemoAccount(profile, userEmail) && (
                              <div className="mt-3 p-3.5 rounded-xl bg-gradient-to-r from-amber-500/15 via-brand-primary/15 to-purple-500/15 border border-amber-500/35 flex items-center justify-between flex-wrap gap-3 text-left shadow-lg">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                                    <Crown className="w-4 h-4" />
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                                      <span>Logotipos en Muestra de Prueba</span>
                                      <span className="text-[9px] font-mono bg-amber-500/25 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/40">MARCA DE AGUA</span>
                                    </p>
                                    <p className="text-[10px] text-slate-300">
                                      Adquiere un Pack sin vencimiento ($5, $15 o $30) para descargar tus logotipos en vectores .SVG y PNG transparente sin marcas de agua.
                                    </p>
                                  </div>
                                </div>
                                <button
                                  onClick={() => setActiveTab('pro')}
                                  className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-brand-primary hover:from-amber-400 hover:to-brand-primary text-black font-bold text-xs rounded-xl transition-all shadow-lg shadow-amber-500/20 flex items-center gap-1.5 cursor-pointer active:scale-95"
                                >
                                  <Crown className="w-3.5 h-3.5" />
                                  <span>Ver Packs Sin Vencimiento</span>
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {/* ─── DELIVERABLE B: FLYER CARD ─── */}
                        {msg.deliverables.type === 'flyers' && msg.deliverables.flyerUrl && (
                          <div className="p-4 md:p-5 rounded-2xl bg-gradient-to-b from-[#0e101f] to-[#080911] border border-cyan-500/30 shadow-2xl space-y-3 text-left">
                            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-white/10 pb-3">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                                  <ImageIcon className="w-4 h-4" />
                                </div>
                                <div>
                                  <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                                    Flyer Publicitario Comercial
                                  </h4>
                                  <span className="text-[10px] font-mono text-slate-400">
                                    {msg.deliverables.headline || msg.deliverables.brandName}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleSaveToVault(msg.deliverables!)}
                                  className={cn(
                                    "py-1.5 px-3 rounded-xl font-mono text-[10.5px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-sm",
                                    msg.deliverables.isSavedToVault
                                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                                      : "bg-cyan-500 hover:bg-cyan-400 text-black shadow-cyan-500/20"
                                  )}
                                >
                                  {msg.deliverables.isSavedToVault ? (
                                    <>
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>✓ En Bóveda</span>
                                    </>
                                  ) : (
                                    <>
                                      <FolderArchive className="w-3.5 h-3.5" />
                                      <span>Guardar en Bóveda</span>
                                    </>
                                  )}
                                </button>

                                <button
                                  onClick={() => {
                                    safeDownloadImage(msg.deliverables!.flyerUrl!, `${msg.deliverables!.brandName.toLowerCase()}-flyer${isDemoAccount(profile, userEmail) ? '-prueba' : ''}.png`);
                                  }}
                                  className="py-1.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>{isDemoAccount(profile, userEmail) ? 'Descargar Versión Prueba' : 'Descargar HD'}</span>
                                </button>

                                <button
                                  onClick={() => {
                                    setCorrectingDeliverableId(prev => prev === msg.id ? null : msg.id);
                                    setFlyerCorrectionInput('');
                                  }}
                                  className={cn(
                                    "py-1.5 px-3 rounded-xl font-mono text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all border",
                                    correctingDeliverableId === msg.id
                                      ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                                      : "bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/20 hover:border-amber-500/40"
                                  )}
                                  title="Solicitar correcciones al diseño de este flyer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>{correctingDeliverableId === msg.id ? 'Cerrar' : 'Corregir Flyer'}</span>
                                </button>
                              </div>
                            </div>

                            <div 
                              onClick={() => setZoomImage({ url: msg.deliverables!.flyerUrl!, title: msg.deliverables!.headline || 'Flyer', type: 'flyer' })}
                              className="relative max-w-sm mx-auto rounded-xl overflow-hidden border border-white/15 cursor-zoom-in group shadow-2xl"
                            >
                              <img 
                                src={msg.deliverables.flyerUrl} 
                                alt="Flyer Comercial" 
                                className="w-full h-auto object-cover group-hover:scale-102 transition-transform"
                                loading="eager"
                                crossOrigin="anonymous"
                                onError={(e) => {
                                  const target = e.currentTarget;
                                  // Prevenir loop infinito de errores
                                  target.onerror = null;
                                  // Reemplazar imagen rota con placeholder visual
                                  target.style.display = 'none';
                                  const fallback = document.createElement('div');
                                  fallback.className = 'flex flex-col items-center justify-center py-12 px-6 bg-gradient-to-b from-[#12101f] to-[#090812] text-center space-y-3';
                                  fallback.innerHTML = `
                                    <div class="w-14 h-14 rounded-2xl bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-2xl">🎨</div>
                                    <p class="text-white font-bold text-sm">Tu diseño está listo</p>
                                    <p class="text-slate-400 text-xs">La vista previa expiró. Usa el botón <strong class="text-cyan-400">Descargar HD</strong> arriba para obtener tu flyer.</p>
                                  `;
                                  target.parentElement?.appendChild(fallback);
                                }}
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white font-mono text-xs font-bold gap-1.5">
                                <Maximize2 className="w-4 h-4" /> Ampliar Flyer
                              </div>
                            </div>

                            {msg.deliverables.appliedCommands && msg.deliverables.appliedCommands.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1 pt-1">
                                <span className="text-[9px] font-mono text-cyan-300/80 uppercase tracking-wider mr-1">
                                  🧠 Diseñador Inteligente:
                                </span>
                                {msg.deliverables.appliedCommands.map((cmdId) => (
                                  <span
                                    key={cmdId}
                                    className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/25 text-cyan-300"
                                  >
                                    /{cmdId}
                                  </span>
                                ))}
                              </div>
                            )}

                            {msg.deliverables.baseFlyerUrl && (
                              <LogoPlacementPanel
                                key={`logo_${msg.id}`}
                                baseUrl={msg.deliverables.baseFlyerUrl}
                                logoUrl={msg.deliverables.officialLogoUrl}
                                onApply={(url) => setMessages(prev => prev.map(m =>
                                  m.id === msg.id && m.deliverables ? { ...m, deliverables: { ...m.deliverables, flyerUrl: url } } : m
                                ))}
                              />
                            )}

                            {/* Banner de Versión de Prueba / Membresía Oficial para Flyers */}
                            {isDemoAccount(profile, userEmail) && (
                              <div className="mt-3 p-3.5 rounded-xl bg-gradient-to-r from-amber-500/15 via-brand-primary/15 to-purple-500/15 border border-amber-500/35 flex items-center justify-between flex-wrap gap-3 text-left shadow-lg">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                                    <Crown className="w-4 h-4" />
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                                      <span>Versión de Prueba Lista</span>
                                      <span className="text-[9px] font-mono bg-amber-500/25 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/40">MARCA DE AGUA</span>
                                    </p>
                                    <p className="text-[10px] text-slate-300">
                                      Descarga tu muestra de prueba o adquiere un Pack sin vencimiento ($5, $15 o $30) para obtener este flyer sin marcas de agua en máxima resolución 4K.
                                    </p>
                                  </div>
                                </div>
                                <button
                                  onClick={() => setActiveTab('pro')}
                                  className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-brand-primary hover:from-amber-400 hover:to-brand-primary text-black font-bold text-xs rounded-xl transition-all shadow-lg shadow-amber-500/20 flex items-center gap-1.5 cursor-pointer active:scale-95"
                                >
                                  <Crown className="w-3.5 h-3.5" />
                                  <span>Ver Packs Sin Vencimiento</span>
                                </button>
                              </div>
                            )}

                            {/* Inline Flyer Correction Panel */}
                            <AnimatePresence>
                              {correctingDeliverableId === msg.id && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="mt-3 p-3.5 rounded-xl bg-[#090b14] border border-amber-500/30 space-y-2.5 overflow-hidden"
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 text-amber-400 font-mono text-[11px] font-bold uppercase tracking-wider">
                                      <Pencil className="w-3.5 h-3.5" />
                                      <span>Ajustes & Correcciones del Flyer</span>
                                    </div>
                                    <button
                                      onClick={() => setCorrectingDeliverableId(null)}
                                      className="text-slate-400 hover:text-white p-1"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  <p className="text-[11px] text-slate-300 leading-relaxed">
                                    Indica qué cambios deseas en este flyer (textos, colores, servicios, RIF oficial o logotipo):
                                  </p>

                                  {/* Quick action chips */}
                                  <div className="flex flex-wrap gap-1.5">
                                    {[
                                      { label: '🏛️ Incluir RIF', text: 'Coloca el RIF de la empresa en la esquina inferior y mantén el logo oficial nítido' },
                                      { label: '🏷️ Logo Oficial Nítido', text: 'Reemplaza cualquier texto extraño y estampa el logo oficial nítido en la cabecera' },
                                      { label: '✍️ Ajustar Textos', text: 'Cambia los textos y añade los servicios principales de la empresa' },
                                      { label: '🎨 Colores de Marca', text: 'Ajusta los colores y la iluminación según la paleta de la marca' }
                                    ].map((chip, idx) => (
                                      <button
                                        key={idx}
                                        type="button"
                                        onClick={() => setFlyerCorrectionInput(chip.text)}
                                        className="text-[10px] font-mono px-2 py-1 rounded-lg bg-white/5 hover:bg-amber-500/20 text-slate-300 hover:text-amber-300 border border-white/10 hover:border-amber-500/30 transition-colors"
                                      >
                                        {chip.label}
                                      </button>
                                    ))}
                                  </div>

                                  <div className="flex gap-2">
                                    <input
                                      type="text"
                                      value={flyerCorrectionInput}
                                      onChange={(e) => setFlyerCorrectionInput(e.target.value)}
                                      placeholder="Ej: Coloca servicios de marmolería, RIF y mi logo oficial..."
                                      className="flex-1 bg-black/50 border border-white/15 focus:border-amber-500/60 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none"
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          const instruction = flyerCorrectionInput.trim() || 'Ajustar flyer con el logo oficial nítido y corrección de textos';
                                          setCorrectingDeliverableId(null);
                                          setFlyerCorrectionInput('');
                                          requestTokenValidation({
                                            type: 'flyers',
                                            title: `Corrección Asistida con IA: Flyer Comercial (${msg.deliverables!.brandName})`,
                                            tokenCost: 1,
                                            prompt: instruction,
                                            brandName: msg.deliverables!.brandName,
                                            attachment: msg.deliverables!.flyerUrl,
                                            isCorrection: true,
                                            prevAssetUrl: msg.deliverables!.flyerUrl,
                                            strategicAdvice: `Aplicaremos el ajuste ("${instruction.slice(0, 80)}") directamente sobre tu flyer comercial manteniendo la resolución HD.`
                                          });
                                        }
                                      }}
                                    />
                                    <button
                                      onClick={() => {
                                        const instruction = flyerCorrectionInput.trim() || 'Ajustar flyer con el logo oficial nítido y corrección de textos';
                                        setCorrectingDeliverableId(null);
                                        setFlyerCorrectionInput('');
                                        requestTokenValidation({
                                          type: 'flyers',
                                          title: `Corrección Asistida con IA: Flyer Comercial (${msg.deliverables!.brandName})`,
                                          tokenCost: 1,
                                          prompt: instruction,
                                          brandName: msg.deliverables!.brandName,
                                          attachment: msg.deliverables!.flyerUrl,
                                          isCorrection: true,
                                          prevAssetUrl: msg.deliverables!.flyerUrl,
                                          strategicAdvice: `Aplicaremos el ajuste ("${instruction.slice(0, 80)}") directamente sobre tu flyer comercial manteniendo la resolución HD.`
                                        });
                                      }}
                                      className="px-3 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-mono text-[11px] font-bold uppercase rounded-xl flex items-center gap-1.5 shadow-lg shadow-amber-500/20 cursor-pointer transition-all shrink-0"
                                    >
                                      <Sparkles className="w-3.5 h-3.5" />
                                      <span>Aplicar</span>
                                    </button>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )}

                        {/* ─── DELIVERABLE C: 3D MOCKUP CARD ─── */}
                        {msg.deliverables.type === 'products' && msg.deliverables.mockupUrl && (
                          <div className="p-4 md:p-5 rounded-2xl bg-gradient-to-b from-[#0e101f] to-[#080911] border border-amber-500/30 shadow-2xl space-y-3 text-left">
                            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-white/10 pb-3">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400">
                                  <Box className="w-4 h-4" />
                                </div>
                                <div>
                                  <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                                    Producto Personalizado Fotorealista
                                  </h4>
                                  <span className="text-[10px] font-mono text-slate-400">
                                    Marca: {msg.deliverables.brandName}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleSaveToVault(msg.deliverables!)}
                                  className={cn(
                                    "py-1.5 px-3 rounded-xl font-mono text-[10.5px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-sm",
                                    msg.deliverables.isSavedToVault
                                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                                      : "bg-amber-500 hover:bg-amber-400 text-black shadow-amber-500/20"
                                  )}
                                >
                                  {msg.deliverables.isSavedToVault ? (
                                    <>
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>✓ En Bóveda</span>
                                    </>
                                  ) : (
                                    <>
                                      <FolderArchive className="w-3.5 h-3.5" />
                                      <span>Guardar en Bóveda</span>
                                    </>
                                  )}
                                </button>

                                <button
                                  onClick={() => {
                                    safeDownloadImage(msg.deliverables!.mockupUrl!, `${msg.deliverables!.brandName.toLowerCase()}-mockup${isDemoAccount(profile, userEmail) ? '-prueba' : ''}.png`);
                                  }}
                                  className="py-1.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>{isDemoAccount(profile, userEmail) ? 'Descargar Versión Prueba' : 'Descargar HD'}</span>
                                </button>

                                <button
                                  onClick={() => {
                                    setCorrectingMockupId(prev => prev === msg.id ? null : msg.id);
                                    setMockupCorrectionInput('');
                                  }}
                                  className={cn(
                                    "py-1.5 px-3 rounded-xl font-mono text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all border",
                                    correctingMockupId === msg.id
                                      ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                                      : "bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/20 hover:border-amber-500/40"
                                  )}
                                  title="Solicitar correcciones o cambio de producto en este mockup"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>{correctingMockupId === msg.id ? 'Cerrar' : 'Corregir Mockup'}</span>
                                </button>
                              </div>
                            </div>

                            <div 
                              onClick={() => setZoomImage({ url: msg.deliverables!.mockupUrl!, title: 'Producto Personalizado', type: 'mockup' })}
                              className="relative max-w-sm mx-auto rounded-xl overflow-hidden border border-white/15 cursor-zoom-in group shadow-2xl"
                            >
                              <img 
                                src={msg.deliverables.mockupUrl} 
                                alt="Producto Personalizado" 
                                className="w-full h-auto object-cover group-hover:scale-102 transition-transform" 
                                onError={(e) => {
                                  const target = e.currentTarget;
                                  target.onerror = null;
                                  target.style.display = 'none';
                                  const fallback = document.createElement('div');
                                  fallback.className = 'flex flex-col items-center justify-center py-12 px-6 bg-gradient-to-b from-[#12101f] to-[#090812] text-center space-y-3';
                                  fallback.innerHTML = `
                                    <div class="w-14 h-14 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-400 text-2xl">🛍️</div>
                                    <p class="text-white font-bold text-sm">Producto Personalizado Registrado</p>
                                    <p class="text-slate-400 text-xs">La vista previa externa expiró o está protegida. Descárgalo desde tu Bóveda de Marca.</p>
                                  `;
                                  target.parentElement?.appendChild(fallback);
                                }}
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white font-mono text-xs font-bold gap-1.5">
                                <Maximize2 className="w-4 h-4" /> Ampliar Producto Personalizado
                              </div>
                            </div>

                            {msg.deliverables.appliedCommands && msg.deliverables.appliedCommands.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1 pt-1">
                                <span className="text-[9px] font-mono text-amber-300/80 uppercase tracking-wider mr-1">
                                  🧠 Diseñador Inteligente:
                                </span>
                                {msg.deliverables.appliedCommands.map((cmdId) => (
                                  <span
                                    key={cmdId}
                                    className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/25 text-amber-300"
                                  >
                                    /{cmdId}
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Banner de Versión de Prueba / Membresía Oficial para Mockups */}
                            {isDemoAccount(profile, userEmail) && (
                              <div className="mt-3 p-3.5 rounded-xl bg-gradient-to-r from-amber-500/15 via-brand-primary/15 to-purple-500/15 border border-amber-500/35 flex items-center justify-between flex-wrap gap-3 text-left shadow-lg">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                                    <Crown className="w-4 h-4" />
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                                      <span>Producto Personalizado en Muestra de Prueba</span>
                                      <span className="text-[9px] font-mono bg-amber-500/25 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/40">MARCA DE AGUA</span>
                                    </p>
                                    <p className="text-[10px] text-slate-300">
                                      Adquiere un Pack sin vencimiento ($5, $15 o $30) para descargar tus renders comerciales 3D sin marcas de agua en ultra alta definición.
                                    </p>
                                  </div>
                                </div>
                                <button
                                  onClick={() => setActiveTab('pro')}
                                  className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-brand-primary hover:from-amber-400 hover:to-brand-primary text-black font-bold text-xs rounded-xl transition-all shadow-lg shadow-amber-500/20 flex items-center gap-1.5 cursor-pointer active:scale-95"
                                >
                                  <Crown className="w-3.5 h-3.5" />
                                  <span>Ver Packs Sin Vencimiento</span>
                                </button>
                              </div>
                            )}

                            {/* Inline Mockup Correction Panel */}
                            <AnimatePresence>
                              {correctingMockupId === msg.id && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="mt-3 p-3.5 rounded-xl bg-[#090b14] border border-amber-500/30 space-y-2.5 overflow-hidden"
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 text-amber-400 font-mono text-[11px] font-bold uppercase tracking-wider">
                                      <Pencil className="w-3.5 h-3.5" />
                                      <span>Ajustes & Variaciones del Producto Personalizado</span>
                                    </div>
                                    <button
                                      onClick={() => setCorrectingMockupId(null)}
                                      className="text-slate-400 hover:text-white p-1"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  <p className="text-[11px] text-slate-300 leading-relaxed">
                                    Personaliza el soporte, textil, empaque o materiales físicos con los colores y logotipo oficial de tu marca:
                                  </p>

                                  {/* Quick action chips */}
                                  <div className="flex flex-wrap gap-1.5">
                                    {[
                                      { label: '🏛️ Placa de Mármol 3D', text: 'Renderizar placa de mármol pulido oscuro con tipografía en relieve 3D azul rey y plata para ' + msg.deliverables.brandName },
                                      { label: '🎨 Colores Corporativos', text: 'Ajustar producto a la paleta oficial: Negro Ónix y Azul Rey con acabados de lujo' },
                                      { label: '👕 Textil Técnico / Polo', text: 'Renderizar uniforme técnico polo negro con el logo oficial bordado en el pecho' },
                                      { label: '🧰 Maletín de Herramientas', text: 'Renderizar maletín técnico profesional para marmolería y herramientas con la marca' },
                                      { label: '📦 Empaque Premium', text: 'Caja de empaque premium negro mate con grabado en relieve 3D' }
                                    ].map((chip, idx) => (
                                      <button
                                        key={idx}
                                        type="button"
                                        onClick={() => setMockupCorrectionInput(chip.text)}
                                        className="text-[10px] font-mono px-2 py-1 rounded-lg bg-white/5 hover:bg-amber-500/20 text-slate-300 hover:text-amber-300 border border-white/10 hover:border-amber-500/30 transition-colors"
                                      >
                                        {chip.label}
                                      </button>
                                    ))}
                                  </div>

                                  <div className="flex gap-2">
                                    <input
                                      type="text"
                                      value={mockupCorrectionInput}
                                      onChange={(e) => setMockupCorrectionInput(e.target.value)}
                                      placeholder="Ej: Placa de mármol oscuro con letras azul rey en relieve..."
                                      className="flex-1 bg-black/50 border border-white/15 focus:border-amber-500/60 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none"
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          const instruction = mockupCorrectionInput.trim() || 'Ajustar producto personalizado con colores corporativos y logotipo oficial';
                                          setCorrectingMockupId(null);
                                          setMockupCorrectionInput('');
                                          requestTokenValidation({
                                             type: 'products',
                                             title: `Corrección Asistida con IA: Producto Personalizado (${msg.deliverables!.brandName})`,
                                             tokenCost: 1,
                                             prompt: instruction,
                                             brandName: msg.deliverables!.brandName,
                                             attachment: msg.deliverables!.mockupUrl,
                                             isCorrection: true,
                                             prevAssetUrl: msg.deliverables!.mockupUrl,
                                             strategicAdvice: `Aplicaremos el ajuste ("${instruction.slice(0, 80)}") directamente sobre tu producto personalizado manteniendo el fotorrealismo.`
                                           });
                                        }
                                      }}
                                    />
                                    <button
                                      onClick={() => {
                                        const instruction = mockupCorrectionInput.trim() || 'Ajustar producto personalizado con colores corporativos y logotipo oficial';
                                        setCorrectingMockupId(null);
                                        setMockupCorrectionInput('');
                                        requestTokenValidation({
                                             type: 'products',
                                             title: `Corrección Asistida con IA: Producto Personalizado (${msg.deliverables!.brandName})`,
                                             tokenCost: 1,
                                             prompt: instruction,
                                             brandName: msg.deliverables!.brandName,
                                             attachment: msg.deliverables!.mockupUrl,
                                             isCorrection: true,
                                             prevAssetUrl: msg.deliverables!.mockupUrl,
                                             strategicAdvice: `Aplicaremos el ajuste ("${instruction.slice(0, 80)}") directamente sobre tu producto personalizado manteniendo el fotorrealismo.`
                                           });
                                      }}
                                      className="px-3 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-mono text-[11px] font-bold uppercase rounded-xl flex items-center gap-1.5 shadow-lg shadow-amber-500/20 cursor-pointer transition-all shrink-0"
                                    >
                                      <Sparkles className="w-3.5 h-3.5" />
                                      <span>Aplicar</span>
                                    </button>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )}

                        {/* ─── DELIVERABLE D: SOCIAL COPY CARD ─── */}
                        {msg.deliverables.type === 'copys' && msg.deliverables.copyText && (
                          <div className="p-4 md:p-5 rounded-2xl bg-gradient-to-b from-[#0e101f] to-[#080911] border border-purple-500/30 shadow-2xl space-y-3 text-left">
                            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-white/10 pb-3">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400">
                                  <Copy className="w-4 h-4" />
                                </div>
                                <div>
                                  <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                                    Copy Persuasivo de Alta Conversión
                                  </h4>
                                  <span className="text-[10px] font-mono text-slate-400">
                                    Marca: {msg.deliverables.brandName || activeBrand?.name || 'Mi Marca'}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleSaveToVault(msg.deliverables!)}
                                  className={cn(
                                    "py-1.5 px-3 rounded-xl font-mono text-[10.5px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-sm",
                                    msg.deliverables.isSavedToVault
                                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                                      : "bg-purple-600 hover:bg-purple-500 text-white"
                                  )}
                                >
                                  {msg.deliverables.isSavedToVault ? (
                                    <>
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>✓ En Bóveda</span>
                                    </>
                                  ) : (
                                    <>
                                      <FolderArchive className="w-3.5 h-3.5" />
                                      <span>Guardar en Bóveda</span>
                                    </>
                                  )}
                                </button>

                                <button
                                  onClick={() => {
                                    const textToCopy = cleanCopyForSocial(msg.deliverables!.copyText || '');
                                    navigator.clipboard.writeText(textToCopy);
                                    setCopiedId(msg.id);
                                    setTimeout(() => setCopiedId(null), 2000);
                                  }}
                                  className="py-1.5 px-3 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 font-mono text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all"
                                >
                                  {copiedId === msg.id ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                                      <span className="text-emerald-400">¡Copiado para Redes!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" />
                                      <span>Copiar Texto</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>

                            <div className="bg-black/40 border border-white/10 rounded-xl p-4 font-mono text-xs text-slate-200 leading-relaxed whitespace-pre-line select-text">
                              {cleanCopyForSocial(msg.deliverables.copyText)}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}

            {/* Live generation loader with dynamic marketing tips and technical pipeline steps - ONLY FOR IMAGE RENDERS */}
            {isRenderingMedia && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl mx-auto my-4"
              >
                <GenerationProgressWithTips
                  generationType={briefingTarget}
                  brandName={brandRequirements.brandName || activeBrand?.name || pendingBrandName || ''}
                />
              </motion.div>
            )}

            {/* Subtle elegant typing indicator for conversational chat */}
            {isChatThinking && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-5xl mx-auto flex items-start gap-3.5 sm:gap-4 my-2"
              >
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary shrink-0">
                  <Sparkles className="w-4 h-4 animate-spin" />
                </div>
                <div className="flex items-center gap-2 px-5 py-3.5 rounded-2xl rounded-tl-sm bg-[#0b0e19]/80 border border-white/[0.08] shadow-lg">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" />
                  <span className="text-xs font-mono text-slate-300 ml-1 font-bold">FUTURA pensando...</span>
                </div>
              </motion.div>
            )}
          </div>

          {/* ───────────────────────────────────────────────────────────────── */}
          {/* GEMINI BOTTOM CAPSULE PROMPT BAR                                  */}
          {/* ───────────────────────────────────────────────────────────────── */}
          <div className="shrink-0 px-4 sm:px-8 lg:px-14 pt-3 pb-3.5 sm:pb-5 bg-gradient-to-t from-[#030408] via-[#030408]/95 to-transparent z-10">
            <div className="w-full max-w-5xl mx-auto space-y-2.5 relative">
              {/* Slash (/) Command Autocomplete Popover with Live Visual Demo */}
              <AnimatePresence>
                {slashFilterQuery !== null && (() => {
                  const q = slashFilterQuery.toLowerCase();
                  const filtered = DESIGN_COMMANDS.filter((c) =>
                    !q ||
                    c.id.includes(q) ||
                    c.titleEs.toLowerCase().includes(q) ||
                    c.descriptionEs.toLowerCase().includes(q)
                  ).slice(0, 8);
                  if (filtered.length === 0) return null;
                  const activeSlashPreview =
                    filtered.find((c) => c.id === previewCommandId) || filtered[0];
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="rounded-2xl bg-[#0b0e19]/98 border border-cyan-500/35 shadow-2xl p-2.5 max-h-[65vh] overflow-y-auto backdrop-blur-xl space-y-2.5"
                    >
                      <div className="px-2 py-1 flex items-center justify-between border-b border-white/10">
                        <span className="text-[9.5px] font-mono font-bold uppercase tracking-wider text-cyan-300">
                          ⚡ Comandos del Diseñador Inteligente ({filtered.length}) · Pasa el ratón o toca para ver ejemplo
                        </span>
                        <button
                          type="button"
                          onClick={() => setSlashFilterQuery(null)}
                          className="text-[9.5px] font-mono text-slate-400 hover:text-white cursor-pointer"
                        >
                          Esc cerrar
                        </button>
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-start">
                        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-1">
                          {filtered.map((cmd) => (
                            <button
                              key={cmd.id}
                              type="button"
                              onMouseEnter={() => setPreviewCommandId(cmd.id)}
                              onFocus={() => setPreviewCommandId(cmd.id)}
                              onClick={() => {
                                const replaced = inputText.replace(/(^|\s)\/[a-zA-Z0-9_-]*$/, `$1${cmd.slash} `);
                                setInputText(replaced);
                                setSelectedDesignCommands((prev) => prev.includes(cmd.id) ? prev : [...prev, cmd.id]);
                                setPreviewCommandId(cmd.id);
                                setSlashFilterQuery(null);
                                textareaRef.current?.focus();
                              }}
                              className={cn(
                                "flex items-start gap-2 p-2 rounded-xl text-left transition-colors cursor-pointer border",
                                activeSlashPreview?.id === cmd.id
                                  ? "bg-cyan-500/15 border-cyan-500/40"
                                  : "border-transparent hover:bg-cyan-500/10 hover:border-cyan-500/25"
                              )}
                            >
                              <span className="text-sm leading-none mt-0.5">{cmd.icon}</span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[11px] font-mono font-bold text-cyan-300">{cmd.slash}</span>
                                  <span className="text-[9px] font-mono text-slate-500">{cmd.categoryLabel}</span>
                                </div>
                                <p className="text-[10.5px] text-slate-300 truncate">{cmd.descriptionEs}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                        {activeSlashPreview && (
                          <div className="lg:col-span-5">
                            <CommandVisualPreview
                              compact
                              command={activeSlashPreview}
                              activeCommands={selectedDesignCommands}
                              onToggleCommand={toggleDesignCommand}
                              onTryExample={handleTryCommandExample}
                              onZoomImage={(url, title) => setZoomImage({ url, title, type: 'image' })}
                            />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })()}
              </AnimatePresence>

              {/* Floating Preview Mini-Window when hovering an active chip */}
              <AnimatePresence>
                {hoveredChipCmdId && !isCommandPaletteOpen && slashFilterQuery === null && (() => {
                  const chipSpec = getDesignCommandSpec(hoveredChipCmdId);
                  if (!chipSpec) return null;
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      onMouseEnter={() => setHoveredChipCmdId(hoveredChipCmdId)}
                      onMouseLeave={() => setHoveredChipCmdId(null)}
                      className="max-w-xl"
                    >
                      <CommandVisualPreview
                        compact
                        command={chipSpec}
                        activeCommands={selectedDesignCommands}
                        onToggleCommand={toggleDesignCommand}
                        onTryExample={handleTryCommandExample}
                        onZoomImage={(url, title) => setZoomImage({ url, title, type: 'image' })}
                        onClose={() => setHoveredChipCmdId(null)}
                      />
                    </motion.div>
                  );
                })()}
              </AnimatePresence>

              {/* Expandable 24-Command Showcase & Selector Drawer */}
              <AnimatePresence>
                {isCommandPaletteOpen && (() => {
                  const drawerPreviewCmd = getDesignCommandSpec(previewCommandId) || DESIGN_COMMANDS[0];
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="rounded-2xl bg-[#0b0e19]/98 border border-white/15 shadow-2xl p-3 sm:p-4 max-h-[76vh] overflow-y-auto backdrop-blur-xl space-y-3 text-left"
                    >
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <div>
                          <span className="text-[10.5px] font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Diseñador Inteligente · Galería Viva de 24 Comandos</span>
                          </span>
                          <span className="text-[9.5px] text-slate-400 block">
                            Pasa el ratón o toca cualquier comando para ver su referencia y adaptarla a tu marca.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsCommandPaletteOpen(false)}
                          className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
                        {/* Live Ideogram Showcase Window (top on mobile, sticky right on desktop) */}
                        <div className="lg:col-span-6 lg:order-2">
                          <CommandVisualPreview
                            command={drawerPreviewCmd}
                            activeCommands={selectedDesignCommands}
                            onToggleCommand={toggleDesignCommand}
                            onTryExample={handleTryCommandExample}
                            onZoomImage={(url, title) => setZoomImage({ url, title, type: 'image' })}
                          />
                        </div>

                        {/* 24 Command Pills */}
                        <div className="lg:col-span-6 lg:order-1 space-y-2.5">
                          {(['layout', 'season', 'quality'] as const).map((catKey) => {
                            const catItems = DESIGN_COMMANDS.filter((c) => c.category === catKey);
                            const catTitle =
                              catKey === 'layout'
                                ? '📊 Formatos & Estructura'
                                : catKey === 'season'
                                  ? '🎄 Fechas & Temporadas'
                                  : '🛡️ Calidad Anti-IA & Marca';
                            return (
                              <div key={catKey} className="space-y-1.5">
                                <span className="text-[9.5px] font-mono font-bold uppercase tracking-wider text-slate-400 block">
                                  {catTitle}
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {catItems.map((cmd) => {
                                    const active = selectedDesignCommands.includes(cmd.id);
                                    const inspecting = drawerPreviewCmd.id === cmd.id;
                                    return (
                                      <button
                                        key={cmd.id}
                                        type="button"
                                        onMouseEnter={() => setPreviewCommandId(cmd.id)}
                                        onFocus={() => setPreviewCommandId(cmd.id)}
                                        onClick={() => toggleDesignCommand(cmd.id)}
                                        title={cmd.descriptionEs}
                                        className={cn(
                                          "px-2.5 py-1 rounded-xl text-[10px] font-mono font-bold flex items-center gap-1 border transition-all cursor-pointer",
                                          active
                                            ? "bg-cyan-500/20 text-cyan-200 border-cyan-400/60 shadow-sm shadow-cyan-500/15"
                                            : "bg-white/[0.03] text-slate-300 border-white/10 hover:bg-white/10 hover:text-white",
                                          inspecting && "ring-1 ring-cyan-300/70"
                                        )}
                                      >
                                        <span>{cmd.icon}</span>
                                        <span>{cmd.slash}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  );
                })()}
              </AnimatePresence>

              {/* Compact Active Command Chips Row */}
              <div className="flex items-center gap-1.5 flex-wrap px-1">
                <button
                  type="button"
                  onClick={() => setIsCommandPaletteOpen((v) => !v)}
                  className={cn(
                    "px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border flex items-center gap-1 transition-all cursor-pointer",
                    isCommandPaletteOpen
                      ? "bg-cyan-500 text-black border-cyan-400"
                      : "bg-white/5 hover:bg-white/10 text-cyan-300 border-cyan-500/30"
                  )}
                  title="Abrir los 24 comandos y sus demostraciones visuales"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Comandos (24)</span>
                  <Eye className="w-3 h-3 opacity-80" />
                </button>
                {selectedDesignCommands.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onMouseEnter={() => setHoveredChipCmdId(id)}
                    onMouseLeave={() => setHoveredChipCmdId((prev) => (prev === id ? null : prev))}
                    onClick={() => {
                      setSelectedDesignCommands((prev) => prev.filter((x) => x !== id));
                      if (hoveredChipCmdId === id) setHoveredChipCmdId(null);
                    }}
                    className="px-2 py-0.5 rounded-full bg-cyan-500/12 border border-cyan-500/30 text-cyan-300 text-[9.5px] font-mono flex items-center gap-1 hover:bg-rose-500/15 hover:text-rose-300 hover:border-rose-500/30 transition-colors cursor-pointer"
                    title="Pasa el ratón para ver ejemplo · Clic para quitar"
                  >
                    <span>/{id}</span>
                    <X className="w-2.5 h-2.5" />
                  </button>
                ))}
              </div>

              {/* Attached Image Thumbnail Chip (if uploaded or referenced from Vault) */}
              {attachedImage && (
                <div className="flex items-center gap-2.5 bg-[#121420] border border-cyan-500/40 p-1.5 rounded-2xl w-fit animate-fadeIn shadow-xl shadow-black/60">
                  <div className="relative w-11 h-11 rounded-xl overflow-hidden border border-white/20 shrink-0 bg-black">
                    <img src={attachedImage} alt="Referencia visual" className="w-full h-full object-cover" />
                  </div>
                  <div className="space-y-0.5 pr-2 text-left">
                    <span className="text-[10px] font-mono font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-cyan-400" />
                      <span>{briefingTarget === 'flyers' ? 'Foto de Producto (Flyer)' : briefingTarget === 'products' ? 'Empaque (Mockup)' : 'Imagen de Referencia'}</span>
                    </span>
                    <span className="text-[8.5px] font-mono text-emerald-400 block">FUTURA diseñará integrando esta imagen</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachedImage(null)}
                    className="p-1.5 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors cursor-pointer"
                    title="Quitar foto"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Gemini Rounded Capsule Input */}
              <div className="relative flex items-center gap-2.5 bg-[#111420]/95 border border-white/15 focus-within:border-cyan-500/60 rounded-[28px] px-3 sm:px-4 py-2 sm:py-2.5 shadow-[0_10px_36px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-all">
                {/* 📎 (+) Add Product Photo or Logo button */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageFileSelected}
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  className="hidden"
                />
                {!isRecordingVoice && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer shrink-0 hover:scale-105 active:scale-95 shadow-sm"
                    title="Adjuntar foto de tu producto, boceto o logo (+)"
                  >
                    <Plus className="w-5 h-5 text-cyan-400" />
                  </button>
                )}

                {/* Voice Recording Bar OR Textarea */}
                {isRecordingVoice ? (
                  <div className="flex-1 min-w-0 flex items-center justify-between gap-2 px-1.5 sm:px-2 py-0.5">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className="relative flex h-2.5 w-2.5 shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
                      </span>
                      <span className="text-xs sm:text-sm font-mono font-bold text-rose-300 tabular-nums shrink-0">
                        0:{voiceRecordSeconds.toString().padStart(2, '0')}
                      </span>
                      <span className="text-xs font-sans text-slate-300 truncate sm:hidden">
                        Grabando...
                      </span>
                      <span className="text-xs font-sans text-slate-300 truncate hidden sm:inline">
                        Grabando nota de voz (máx 45s)...
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleCancelVoiceRecording}
                        aria-label="Cancelar grabación"
                        title="Cancelar nota de voz"
                        className="w-9 h-9 sm:w-auto sm:px-3 sm:py-1.5 rounded-full bg-white/10 hover:bg-rose-500/25 border border-white/15 text-slate-200 hover:text-rose-200 flex items-center justify-center gap-1 cursor-pointer transition-colors shrink-0"
                      >
                        <X className="w-4 h-4 shrink-0" />
                        <span className="hidden sm:inline text-[11px] font-mono font-bold">Cancelar</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleStopAndSendVoiceNote}
                        aria-label="Enviar nota de voz"
                        title="Enviar nota de voz a FUTURA"
                        className="h-9 sm:h-10 px-3.5 sm:px-4 rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 hover:brightness-110 text-black text-xs font-mono font-black flex items-center gap-1.5 cursor-pointer transition-all shadow-lg shadow-cyan-500/30 active:scale-95 shrink-0 whitespace-nowrap"
                      >
                        <Send className="w-3.5 h-3.5 shrink-0" />
                        <span className="sm:hidden">Enviar</span>
                        <span className="hidden sm:inline">Enviar Voz</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <textarea
                      ref={textareaRef}
                      value={inputText}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        setInputText(nextVal);
                        const slashMatch = nextVal.match(/(?:^|\s)\/([a-zA-Z0-9_-]*)$/);
                        setSlashFilterQuery(slashMatch ? slashMatch[1] : null);
                        e.target.style.height = 'auto';
                        e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape' && slashFilterQuery !== null) {
                          setSlashFilterQuery(null);
                          return;
                        }
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      placeholder={isTranscribingVoice ? "Transcribiendo tu nota de voz..." : "Escribe / para comandos, habla con el micrófono o describe tu diseño..."}
                      disabled={isTranscribingVoice}
                      className="flex-1 bg-transparent border-none text-white text-sm sm:text-[0.95rem] focus:ring-0 outline-none resize-none max-h-36 min-h-[28px] py-1.5 px-1.5 sm:px-2.5 leading-relaxed placeholder:text-slate-500 font-sans disabled:opacity-60"
                      rows={1}
                    />

                    {/* Microphone button (WhatsApp-style Voice Note + Browser Fallback) */}
                    <button
                      type="button"
                      onClick={handleStartVoiceRecording}
                      disabled={isTranscribingVoice || isGenerating || isChatThinking}
                      className={cn(
                        "w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 disabled:opacity-40",
                        isListening || isTranscribingVoice
                          ? "bg-rose-500/30 text-rose-400 border border-rose-500/60 animate-pulse shadow-[0_0_15px_rgba(244,63,94,0.5)]"
                          : "text-slate-300 hover:text-cyan-300 hover:bg-white/10"
                      )}
                      title="Grabar nota de voz para FUTURA"
                    >
                      {isTranscribingVoice ? <Loader2 className="w-4 h-4 animate-spin text-cyan-400" /> : <Mic className="w-4 h-4" />}
                    </button>

                    {/* Send Button */}
                    <button
                      type="button"
                      onClick={() => handleSendMessage()}
                      disabled={isGenerating || isChatThinking || isTranscribingVoice || (!inputText.trim() && !attachedImage)}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-r from-brand-primary to-cyan-500 hover:from-brand-primary/90 hover:to-cyan-400 disabled:opacity-20 text-white flex items-center justify-center transition-all cursor-pointer shrink-0 shadow-lg shadow-brand-primary/25 active:scale-95"
                      title="Enviar mensaje"
                    >
                      {(isGenerating || isChatThinking) ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center justify-between text-[8.5px] font-mono text-slate-500 px-3 pt-0.5 gap-2 overflow-hidden">
                <span className="truncate">FUTURA 4 · Voz & Diseño IA · Resultados sobre Estética</span>
                <span className="shrink-0 hidden xs:inline">Enter para enviar · 🎙️ Nota de voz</span>
              </div>
            </div>
          </div>
        </main>

        {/* ───────────────────────────────────────────────────────────────── */}
        {/* DOCK LATERAL: FICHA DE REQUERIMIENTOS Y ASESORÍA DE MARKETING      */}
        {/* ───────────────────────────────────────────────────────────────── */}
                <BrandRequirementsDock
          isOpen={isDockOpen}
          onClose={() => setIsDockOpen(false)}
          requirements={brandRequirements}
          onChangeRequirements={(updated) => {
            setBrandRequirements(prev => {
              const next = { ...prev, ...updated };
              if (updated.brandName) {
                setPendingBrandName(updated.brandName);
              }
              return next;
            });
          }}
          onGenerateLogos={() => {
            const bName = brandRequirements.brandName.trim() || activeBrand?.name || pendingBrandName || 'Mi Marca';
            const colorStr = (brandRequirements.palette || []).map(c => `${c.name} (${c.hex})`).join(', ');
            const prompt = `Estilo visual ${brandRequirements.visualStyle || 'minimalista'}. Rubro comercial: ${brandRequirements.niche || 'servicios y comercio'}. Paleta sugerida: ${colorStr}. Propuesta de valor: ${brandRequirements.valueProposition || 'calidad de alto nivel'}.`;
            setBriefingTarget('logos');
            requestTokenValidation({
              type: 'logos',
              title: `Propuestas Oficiales de Logotipo (${bName})`,
              tokenCost: 1,
              prompt,
              brandName: bName,
              attachment: attachedImage,
              strategicAdvice: `Diseñaremos tus logotipos vectoriales basados en tu ficha de marca (${brandRequirements.visualStyle || 'minimalista'}) con paleta corporativa y máxima resolución.`
            });
          }}
          onGenerateFlyer={() => {
            const bName = brandRequirements.brandName.trim() || activeBrand?.name || pendingBrandName || 'Mi Marca';
            handleInitiateFlyerBriefing(bName);
          }}
          onGenerateMockup={() => {
            const bName = brandRequirements.brandName.trim() || activeBrand?.name || pendingBrandName || 'Mi Marca';
            handleInitiateMockupBriefing(bName);
          }}
          onGenerateCopy={() => {
            const bName = brandRequirements.brandName.trim() || activeBrand?.name || pendingBrandName || 'Mi Marca';
            const prompt = `Copy persuasivo y ganchos de venta para la marca ${bName}. Nicho: ${brandRequirements.niche || 'comercial'}. Propuesta: ${brandRequirements.valueProposition || 'calidad superior'}.`;
            setBriefingTarget('copys');
            triggerAssetGeneration('copys', prompt, bName, attachedImage);
          }}
          onSaveToVault={handleSaveBrandRequirementsToVault}
          onExportPdf={handleExportBrandKitPdf}
          onUploadLogo={handleUploadLogoFile}
          onTogglePrefersNoLogo={handleTogglePrefersNoLogo}
          logoUrl={activeBrand?.logos?.[0]}
          isSavingToVault={isSavingRequirements}
          isGenerating={isGenerating}
          hasApprovedLogo={hasApprovedLogo}
          activeBrandName={activeBrand?.name || pendingBrandName}
        />
      </div>

      {/* ───────────────────────────────────────────────────────────────────── */}
      {/* ZOOM / LIGHTBOX MODAL                                                 */}
      {/* ───────────────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {zoomImage && (
          <div 
            onClick={() => setZoomImage(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl max-h-[90vh] bg-[#0c0d16] border border-white/20 rounded-2xl overflow-hidden shadow-2xl flex flex-col"
            >
              <div className="p-3 px-4 border-b border-white/10 flex items-center justify-between bg-black/40">
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                  {zoomImage.title}
                </span>
                <div className="flex items-center gap-2">
                  {zoomImage.type === 'logo' && (
                    <button
                      onClick={() => handleDownloadSvg(zoomImage.url, activeBrand?.name || pendingBrandName || 'logo')}
                      className="py-1 px-3 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-lg font-mono text-[10px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Descargar .SVG</span>
                    </button>
                  )}
                  <button
                    onClick={() => {
                      safeDownloadImage(zoomImage.url, `${(activeBrand?.name || pendingBrandName || 'diseno').toLowerCase()}-${zoomImage.type}.png`);
                    }}
                    className="py-1 px-3 bg-white/10 hover:bg-white/20 text-white rounded-lg font-mono text-[10px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar PNG</span>
                  </button>
                  <button
                    onClick={() => setZoomImage(null)}
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-black/60">
                <img 
                  src={zoomImage.url} 
                  alt={zoomImage.title} 
                  className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-2xl" 
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* BRAND MIGRATION & ONBOARDING MODAL */}
      <BrandMigrationModal
        isOpen={showMigrationModal}
        onClose={() => setShowMigrationModal(false)}
        onBrandCreated={handleBrandMigrated}
      />

      {/* FLYER TEMPLATE & INSPIRATION CATALOG (CANVA + MAGNIFIC 8K) */}
      <FlyerTemplateCatalogModal
        isOpen={isFlyerCatalogOpen}
        onClose={() => setIsFlyerCatalogOpen(false)}
        activeBrandName={brandRequirements.brandName || activeBrand?.name || pendingBrandName || ''}
        onSelectTemplate={handleSelectFlyerTemplate}
      />

      {/* RECARGA DIRECTA DE CRÉDITOS & COMPROBACIÓN POR WHATSAPP */}
      <CreditRechargeModal
        isOpen={isRechargeModalOpen}
        onClose={() => setIsRechargeModalOpen(false)}
        profile={profile}
        currentCredits={credits}
        onPaymentReported={async (data) => {
          if (onUpdateProfile && profile && data?.pack) {
            const pagoReq = {
              bank: data.method === 'binance' ? 'Binance Pay (USDT)' : 'Pago Móvil',
              paymentMethod: data.method === 'binance' ? 'Binance Pay (USDT)' : 'Pago Móvil (Bs)',
              id: data.phone || data.email || profile.phone || '',
              reference: data.reference,
              amountUsd: data.pack.priceUsd,
              amountBs: Number(data.amountBs) || undefined,
              requestedPlan: data.pack.id,
              planId: data.pack.id,
              planName: data.pack.name,
              status: 'pending',
              createdAt: new Date().toISOString(),
              date: new Date().toISOString()
            };
            onUpdateProfile({
              ...profile,
              phone: data.phone || profile.phone,
              pagoMovilRequest: pagoReq
            });
          }
        }}
      />

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-[9999] px-4 py-3 rounded-2xl bg-[#0d111d] border border-brand-primary/50 text-white text-xs font-semibold shadow-2xl">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
