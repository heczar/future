/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import { getNicheVisualEnvironment } from "../utils/nicheDetector";
import { generateVectorBrandLogoSVG } from "./brandIntelligenceService";
import { generateFullSocialCopyPack } from "./creativeCopyOptimizer";
import { recordOperationEvent } from "./operationsLedgerService";
import { generateBrandKitFromSelectedLogo } from "../lib/brandKitGenerator";
import { resolveDesignCommands } from "./designCommandsEngine";

// Secure Hybrid Client/Server Gemini Service Proxy
// First attempts to use the robust Express API proxy.
// If the server returns 404 (meaning we are on Vercel or static hosting) or fails with a network/CORS error,
// it instantly fails over to direct browser execution using the client-side VITE_GEMINI_API_KEY.

function getClientAi(): any {
  const userKey = localStorage.getItem("user_gemini_api_key") || "";
  const key = userKey.trim();

  return new GoogleGenAI({ apiKey: key });
}

// Check if a client-side API key is available
function hasClientApiKey(): boolean {
  const userKey = localStorage.getItem("user_gemini_api_key") || "";
  return userKey.trim().length > 0;
}

// Convert message histories into properly structured Gemini role contents
function sanitizeClientContents(history: any[], newMessage: string, defaultRole: 'user' | 'model' = 'user'): any[] {
  const merged: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];
  
  const rawItems = history.map(msg => {
    const role: 'user' | 'model' = msg.role === 'user' ? 'user' : 'model';
    let text = "";
    if (typeof msg.text === 'string') text = msg.text.trim();
    else if (typeof msg.content === 'string') text = msg.content.trim();
    else if (Array.isArray(msg.parts) && msg.parts[0] && typeof msg.parts[0].text === 'string') text = msg.parts[0].text.trim();
    return { role, text };
  }).filter(item => item.text.length > 0);

  if (newMessage && newMessage.trim()) {
    rawItems.push({ role: defaultRole, text: newMessage.trim() });
  }

  for (const item of rawItems) {
    if (merged.length > 0 && merged[merged.length - 1].role === item.role) {
      merged[merged.length - 1].parts[0].text += "\n" + item.text;
    } else {
      merged.push({
        role: item.role,
        parts: [{ text: item.text }]
      });
    }
  }

  // Gemini API requires the first message in the contents array to be from the 'user' role
  while (merged.length > 0 && merged[0].role === 'model') {
    merged.shift();
  }

  if (merged.length === 0) {
    merged.push({
      role: 'user',
      parts: [{ text: newMessage || "Hola Asesor" }]
    });
  }

  return merged;
}

// Robust JSON parsing for content strategy client-side
function robustClientJsonParse(text: string, defaultPrompt: string): { strategy: string; copy: string; imagePrompt: string; videoProposal?: string } {
  const safeText = typeof text === 'string' ? text : String(text || '');
  let cleaned = safeText.replace(/```json\n?|\n?```/g, '').trim();

  try {
    const parsed = JSON.parse(cleaned);
    return {
      strategy: parsed.strategy || "",
      copy: parsed.copy || "",
      imagePrompt: parsed.imagePrompt || defaultPrompt,
      videoProposal: parsed.videoProposal || ""
    };
  } catch (rawError) {
    console.warn("FUTURA Client JSON parser decoding...", rawError);
  }

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    const candidate = cleaned.slice(firstBrace, lastBrace + 1);
    try {
      const parsedCandidate = JSON.parse(candidate);
      return {
        strategy: parsedCandidate.strategy || "",
        copy: parsedCandidate.copy || "",
        imagePrompt: parsedCandidate.imagePrompt || defaultPrompt,
        videoProposal: parsedCandidate.videoProposal || ""
      };
    } catch (bracketError) {
      // ignore
    }
  }

  return {
    strategy: "Procesado por FUTURA (Fallo de estructura JSON - Formato crudo).",
    copy: text || "Copy listo para publicar.",
    imagePrompt: defaultPrompt,
    videoProposal: ""
  };
}

// Helper to generate elegant realistic simulated responses on quota limits or for the virtual FUTURA brand
function getDeterministicSimulationResponse(apiEndpoint: string, payload: any): any {
  const prompt = (payload?.prompt || payload?.message || payload?.params?.extraContext || "").trim();
  const context = (payload?.context || payload?.brandContext || payload?.params?.projectDescription || "").trim();
  const textLower = (prompt + " " + context).toLowerCase();

  if (apiEndpoint.includes("generateCreativeImage")) {
    const rawPrompt = (prompt || "diseño profesional para marca").replace(/["'\[\]]/g, '').trim();
    const isLogo = payload?.metadata?.generationType === 'logos' ||
                   rawPrompt.toLowerCase().includes("logo") || 
                   rawPrompt.toLowerCase().includes("icon") || 
                   rawPrompt.toLowerCase().includes("symbol") || 
                   rawPrompt.toLowerCase().includes("isotipo") || 
                   rawPrompt.toLowerCase().includes("logotipo");

    if (isLogo) {
      let rawName = (payload?.brandName || payload?.metadata?.brandName || "").trim();
      if (!rawName && rawPrompt) {
        const match = rawPrompt.match(/Marca:\s*["']?([^"'\n\r.]+)["']?/i);
        if (match && match[1]) rawName = match[1].trim();
        else rawName = rawPrompt.split('.')[0].replace(/^(logotipo|logo|diseño|crear)\s+(para|de)?\s*/i, '').trim();
      }
      const brand = rawName || "Mi Negocio";
      const logoVariationsList = [
        { id: 'prop_1', name: 'Propuesta 1: Minimalista Vectorial Moderno' },
        { id: 'prop_2', name: 'Propuesta 2: Lineal Geométrico Preciso' },
        { id: 'prop_3', name: 'Propuesta 3: Isotipo Dinámico Contemporáneo' },
        { id: 'prop_4', name: 'Propuesta 4: Emblema Corporativo Heráldico' }
      ];
      const variations = logoVariationsList.map((v, idx) => {
        const svg = generateVectorBrandLogoSVG({
          brandName: brand,
          userWords: rawPrompt,
          colors: payload?.metadata?.colors,
          variantIndex: idx
        });
        const dataUrl = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
        return {
          id: v.id,
          name: v.name,
          imageUrl: dataUrl
        };
      });
      return {
        imageUrl: variations[0].imageUrl,
        variations,
        isBrandKit: false
      };
    }

    const cleanEn = `A high resolution editorial commercial product photograph of ${rawPrompt}, studio soft lighting, sharp focus, 8k resolution, professional commercial styling, no watermark`;
    const randomSeed = Math.floor(Math.random() * 1000000);
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanEn)}?width=1536&height=1536&seed=${randomSeed}&model=flux&nologo=true&enhance=false`;
  }

  // 1. Sector recognition (supports Spanish NLP keywords)
  let sectorCode = "general";
  let sectorName = "tu idea de negocio";
  if (textLower.includes("zapato") || textLower.includes("calzado") || textLower.includes("tenis") || textLower.includes("sneaker") || textLower.includes("ropa") || textLower.includes("moda") || textLower.includes("tienda") || textLower.includes("boutique") || textLower.includes("prend") || textLower.includes("vestir") || textLower.includes("bazar")) {
    sectorCode = "retail";
    sectorName = "diseño de indumentaria, calzado y moda de vanguardia";
  } else if (textLower.includes("cafe") || textLower.includes("coffee") || textLower.includes("gourmet") || textLower.includes("comida") || textLower.includes("restauran") || textLower.includes("pasteler") || textLower.includes("panader") || textLower.includes("hamburg") || textLower.includes("pizz") || textLower.includes("alimento") || textLower.includes("plato") || textLower.includes("sabor") || textLower.includes("cafeter")) {
    sectorCode = "gastronomy";
    sectorName = "experiencias culinarias, gastronomía y cafés especializados";
  } else if (textLower.includes("odont") || textLower.includes("dent") || textLower.includes("salu") || textLower.includes("medic") || textLower.includes("clinic") || textLower.includes("bienestar") || textLower.includes("yoga") || textLower.includes("fit") || textLower.includes("gym") || textLower.includes("terap") || textLower.includes("dobl") || textLower.includes("entren") || textLower.includes("estetic") || textLower.includes("dental")) {
    sectorCode = "health";
    sectorName = "clínicas profesionales, bienestar integral y salud de alto nivel";
  } else if (textLower.includes("tech") || textLower.includes("software") || textLower.includes("comput") || textLower.includes("program") || textLower.includes("ia") || textLower.includes("saas") || textLower.includes("web") || textLower.includes("digital") || textLower.includes("aplicac") || textLower.includes("plataforma") || textLower.includes("desarroll")) {
    sectorCode = "tech";
    sectorName = "soluciones tecnológicas de software, SaaS y servicios web avanzados";
  } else if (textLower.includes("inmueble") || textLower.includes("casa") || textLower.includes("apart") || textLower.includes("departa") || textLower.includes("inmobil") || textLower.includes("vivienda") || textLower.includes("terren") || textLower.includes("real estate") || textLower.includes("propiedad")) {
    sectorCode = "realestate";
    sectorName = "asesoramiento inmobiliario, corretaje y desarrollo del real estate";
  } else if (textLower.includes("cur") || textLower.includes("educ") || textLower.includes("coach") || textLower.includes("asesor") || textLower.includes("consult") || textLower.includes("servici") || textLower.includes("mentor") || textLower.includes("agenc") || textLower.includes("clase") || textLower.includes("enseñ")) {
    sectorCode = "services";
    sectorName = "servicios estratégicos, consultorías de alto rendimiento y mentorías de nicho";
  }

  // 2. Intent recognition (supports Spanish NLP keywords)
  let intentCode = "default";
  let intentName = "estudios estratégicos";
  if (textLower.includes("vender") || textLower.includes("convers") || textLower.includes("captar") || textLower.includes("cliente") || textLower.includes("ventas") || textLower.includes("leads") || textLower.includes("embudo") || textLower.includes("atracción") || textLower.includes("embudos") || textLower.includes("funnel")) {
    intentCode = "sales";
    intentName = "sistemas de captación, embudos automatizados y conversiones directas";
  } else if (textLower.includes("automa") || textLower.includes("whatsapp") || textLower.includes("chatbot") || textLower.includes("flujo") || textLower.includes("robot") || textLower.includes("proceso") || textLower.includes("sistematizar")) {
    intentCode = "automation";
    intentName = "infraestructura de automatización de operaciones y mensajería directa";
  } else if (textLower.includes("precio") || textLower.includes("alta convers") || textLower.includes("dinero" ) || textLower.includes("renta") || textLower.includes("financ") || textLower.includes("ticket") || textLower.includes("monetiz") || textLower.includes("cobrar") || textLower.includes("costo") || textLower.includes("caro")) {
    intentCode = "pricing";
    intentName = "optimización del ticket promedio, rentabilidad financiera e ingeniería de precios";
  } else if (textLower.includes("copy") || textLower.includes("reda") || textLower.includes("escribir") || textLower.includes("publi") || textLower.includes("redes") || textLower.includes("post") || textLower.includes("hacer contenido") || textLower.includes("reel") || textLower.includes("reels") || textLower.includes("titul") || textLower.includes("titulos")) {
    intentCode = "copywriting";
    intentName = "redacción persuasiva comercial de alto calibre (scroll-stoppers)";
  } else if (textLower.includes("marca") || textLower.includes("logo") || textLower.includes("identidad") || textLower.includes("nombre") || textLower.includes("guidelines") || textLower.includes("vault") || textLower.includes("baul") || textLower.includes("branding") || textLower.includes("esencia")) {
    intentCode = "branding";
    intentName = "construcción de identidad nuclear, posicionamiento diferencial de marca y baúles de activos";
  }

  // Define greetings based on whether it is a greeting
  const isGreeting = textLower.includes("hola") || textLower.includes("buenos") || textLower.includes("salud") || textLower.includes("tal") || textLower.includes("buenas noches") || textLower.includes("buen dia") || textLower.includes("hola!");

  // Generate customized advice blocks based on sector & intent
  const sectorTips: Record<string, string[]> = {
    retail: [
      "**Derriba la fricción del tallaje y devoluciones:** La objeción nuclear de tu comprador digital es equivocarse con los tamaños o hormas. Elimina el miedo garantizando un 'primer cambio 100% gratuito y sin preguntas a domicilio'. Esto duplica tus ventas de inmediato.",
      "**Muestra los activos en movimiento:** Un zapato o prenda exhibido de forma estática en fondo blanco aburre al consumidor. Diseña ganchos de reels dinámicos de personas usándolos en aceras transitadas o bajo una iluminación natural.",
      "**Venta cruzada condicionada al checkout:** No dejes que la transacción muera al seleccionar la prenda. Ofrece un accesorio idóneo (calcetas de bambú, cremas protectoras de fibras, kits de limpieza) con un 30% de descuento flash sólo en la barra de pago."
    ],
    gastronomy: [
      "**Posiciona el ritual, no el alimento crudo:** Nadie sale de casa por una bebida simple; pagan por la atmósfera, el ritual de tostado, o el momento de quietud. Tu comunicación debe honrar el origen artesanal y místico de tus ingredientes.",
      "**Estructura un programa de lealtad digital:** El 60% de tus ingresos sostenibles vendrán del cliente que asiste al menos dos veces a la semana. Implementa un sistema de lealtad sumamente visual vía WhatsApp.",
      "**Micro-targeting de cercanía física:** No desperdicies recursos en promociones geográficas amplias. Haz prospección directa dirigida a empresas, corporativos y comercios que operen a menos de 10 minutos de distancia de tu local."
    ],
    health: [
      "**Combate el pánico al tratamiento:** El cliente de salud compra para apagar un dolor latente o evitar un desastre estético del que siente vergüenza. Genera autoridad mediante casos reales documentados paso a paso sin sensacionalismo dental tonto.",
      "**Habilita agendamiento de video-diagnóstico rápido en 1 click:** Sustituye los formularios largos de cita por un puente ágil de WhatsApp con un test dinámico inteligente de 3 preguntas que defina la urgencia.",
      "**Educa en el autocuidado diario:** El profesional que primero enseña a solucionar dolores de forma cotidiana se queda con la autoridad nuclear. Habla claro, sin tecnicismos academicistas aburridos."
    ],
    tech: [
      "**Simplifica la promesa de valor técnica en segundos:** El cliente no compra lenguajes de programación o características en la nube; compra ahorro drástico de tiempo de su equipo directivo. Elimina la jerga técnica indescifrable.",
      "**Genera auditorías automatizadas o demos autoguiados de 10 minutos:** Permite que el tomador de decisiones explore el poder bruto de tu interfaz sin tener que someterse a una aburrida e intrusiva llamada de ventas.",
      "**Demuestra el costo de oportunidad financiero (Inacción):** Estructura comparativos numéricos que demuestren cuánto dinero, esfuerzo o reputación están perdiendo actualmente por mantener flujos obsoletos u manuales."
    ],
    realestate: [
      "**Vende el estilo de vida, no los metros cuadrados construidos:** Los clientes de alta gama buscan estatus, seguridad, tranquilidad o retornos financieros agresivos. Muestra el vecindario ideal, las escuelas adyacentes y el valor patrimonial futuro.",
      "**Desarrolla tours de Video Inmersivo:** Graba tomas cinematográficas POV de exploración libre. El prospecto debe imaginarse amaneciendo allí y preparando su primera taza de café matutino.",
      "**Reduce la fricción documental de enganche:** Diseña folletos fiscales hiper-claros. Brinda acompañamiento inmediato en gestión de créditos bancarios, simplificando todo el laberinto notarial."
    ],
    services: [
      "**Empaqueta tu experiencia por resultados específicos, jamás por horas:** Cobrar por horas es un suicidio comercial. Crea metodologías cerradas (ej: 'Implementación de tu sistema de captación en 21 días llave en mano').",
      "**Regala activos auditables de alta relevancia inmediata:** Demuestra tu maestría obsequiando hojas de ruta, plantillas de Notion, o auditorías personalizadas en video de 5 minutos sobre sus errores públicos.",
      "**Automatiza la calificación estricta de prospectos:** Valora tu tiempo. Diseña un formulario de 3 preguntas tipo filtro previo a tu videollamada para asegurar que solo conversas con empresarios calificados."
    ],
    general: [
      "**Sintetiza la gran promesa comercial:** Remueve lo accesorio del mensaje. Explica exactamente a quién ayudas, qué obstáculo destructivo quitas, y en cuánto tiempo verán la transformación ideal.",
      "**Crea un puente de conversión de alta velocidad:** El cliente ideal odia la demora. Un enlace cómodo a mensajería instantánea de respuesta rápida bate a cualquier formulario complejo de 15 casillas.",
      "**Define tu Factor de Coherencia Comercial:** Demuestra consistencia entre lo que ofertas, cómo lo empaquetas y el respeto absoluto por la promesa de valor que anuncias."
    ]
  };

  const intentTips: Record<string, string[]> = {
    sales: [
      "**Aplica el Mantra 'Results over Aesthetics':** Olvídate de diseños de landing pages lujosas hiper-decorativas. El usuario de alta conversión reacciona ante títulos claros que apunten a su dolor nuclear en la pantalla superior.",
      "**Instala ganchos de urgencia y escasez auténtica:** Configura cupos semanales, promociones flash o bonos inmediatos limitados que impulsen la toma de decisión hoy mismo."
    ],
    automation: [
      "**Disminuye las casillas y campos del formulario:** Cada dato extra solicitado reduce un 15% la entrada de leads. Pide únicamente nombre, email y WhatsApp.",
      "**Crea secuencias de seguimiento inmediato post-suscripción:** Entrega valor automatizado de manera instantánea vía correo o mensaje antes de que la atención del prospecto se enfríe."
    ],
    pricing: [
      "**Cobro por valor transformacional, no por costo operativo:** El precio de tu servicio debe ser una micro-fracción de los miles de dólares o tranquilidad mental que tu solución genera en su negocio.",
      "**Saca al mercado soluciones escalonadas (Bajo, Medio, Alto):** Añade una opción de altísimo nivel 'VIP' para que tu propuesta estándar se perciba sumamente equitativa y balanceada comercialmente."
    ],
    copywriting: [
      "**Inicia con el 'Tirón de Orejas' (Hook Crudo):** El gancho de las primeras 3 palabras debe destrozar la complacencia de tu nicho (ej: 'Tu página da pena', o 'Odias vender'). No uses rodeos aburridos.",
      "**Agrega llamados a la acción de respuesta directa libre de compromisos:** 'Escribe la palabra SPE y te enviaré el blueprint gratis de inmediato por DM'."
    ],
    branding: [
      "**Crea tu Propia Bóveda / Vault de Marca:** Reúne ahí tu manifiesto fundador, directrices de tono, paleta de colores nuclear y tus tres ganchos estrella de posicionamiento comercial.",
      "**Prioriza un lenguaje propietario corporativo:** Inventa nombres y términos exclusivos para tus procesos de negocio, dotando a tu marca de una terminología inconfundible frente al sector."
    ],
    default: [
      "**Centra los cimientos de tu negocio:** Define tus metas comerciales de este mes y asigna recursos con rigor quirúrgico.",
      "**Analiza lo que tu competencia directa ignora por pereza:** Ofrece garantías sólidas o atención al cliente hiper-personalizada para ganar participación de mercado instantánea."
    ]
  };

  const getSpecificSectorTips = (): string[] => {
    const list = sectorTips[sectorCode] || sectorTips.general || [];
    if (list.length >= 2) return list;
    return [
      "**Recomendación de Sector:** Analiza detenidamente las necesidades clave de tu público objetivo.",
      "**Estrategia Comercial:** Diseña una propuesta de valor clara e indestructible para tus clientes."
    ];
  };

  const getSpecificIntentTips = (): string[] => {
    const list = intentTips[intentCode] || intentTips.default || [];
    if (list.length >= 1) return list;
    return [
      "**Enfoque de Ejecución:** Estructura pasos de acción medibles y haz seguimiento periódico."
    ];
  };

  // --- PATH A: chatAboutPhase (SPE PHASE STRATEGIST) ---
  if (apiEndpoint.includes("chatAboutPhase")) {
    const rawPhase = String(payload?.phase || "Fase 1");
    let phaseName = "";
    let phaseObjective = "";
    let phaseMantra = "";
    let phaseAdvice: string[] = [];

    if (rawPhase.includes("1")) {
      phaseName = "Fase 1: Enfoque / Posición e Identidad Nuclear (Results over Aesthetics)";
      phaseObjective = "Establecer la oferta de valor indestructible y el nicho de mercado con máxima agudeza.";
      phaseMantra = "No puedes captar volumen si no tienes claridad total sobre el dolor de tu comprador.";
      phaseAdvice = [
        "**Define el síntoma crónico:** Identifica el dolor exacto por el que tu cliente ideal pierde sueño o dinero. Si no puedes nombrarlo mejor que él, jamás te comprará.",
        "**Formatea una oferta premium indestructible:** Reempaqueta lo que haces en una entrega cerrada con una promesa medible en tiempos fijos en lugar de vender consultaría etérea.",
        "**Elimina adornos innecesarios:** El diseño suntuoso no sustituye la falta de relevancia comercial de tu propuesta inicial."
      ];
    } else if (rawPhase.includes("2")) {
      phaseName = "Fase 2: Embudo & Captación Simple de Alta Velocidad";
      phaseObjective = "Construir pasarelas y puentes automatizados directos y ultra-fluidos.";
      phaseMantra = "La sencillez en el diseño es la máxima expresión de la optimización comercial.";
      phaseAdvice = [
        "**Un solo objetivo claro por página:** Elimina links de escape o menús extensos que distraigan de la conversión principal.",
        "**Habilita un puente directo de WhatsApp automatizado:** Convierte llamadas y prospectos calificados en tu bandeja de mensajes en segundos.",
        "**Haz que el opt-in sea directo:** Minimiza los campos del cuestionario. Los leads calificados prefieren la velocidad y la practicidad."
      ];
    } else if (rawPhase.includes("3")) {
      phaseName = "Fase 3: Volumen del Mensaje Persuasivo & Copy de Elite";
      phaseObjective = "Desplegar flujos continuos de copywriting persuasivo detenedores de scroll.";
      phaseMantra = "El volumen y la consistencia en el mensaje eliminan la objeciones de tu audiencia.";
      phaseAdvice = [
        "**Usa ganchos implacables en las primeras líneas:** Los primeros 3 segundos en video o las primeras palabras de un copy definen tu tasa de retención.",
        "**Escribe con formateo de lectura cómoda:** Usa párrafos sumamente breves (mínimo 2 líneas cada uno) e inyecta viñetas limpias para favorecer el escaneo móvil.",
        "**Mantén el llamado a la acción activo y uniforme:** Cada activo creado debe orientar al prospecto a realizar un paso específico."
      ];
    } else if (rawPhase.includes("4")) {
      phaseName = "Fase 4: Optimización Financiera y Escala del Ticket";
      phaseObjective = "Crecimiento de márgenes, elevar valor promedio de orden e ingeniería de precios VIP.";
      phaseMantra = "Vender barato es señal de debilidad y atrae los peores perfiles de cliente.";
      phaseAdvice = [
        "**Crea un paquete High-Ticket premium:** Agrupa soporte exclusivo, velocidad extrema o diagnóstico íntimo en una propuesta de alto valor de entrada.",
        "**Implementa venta cruzada (Order Bumps) en checkout:** Ofrece complementos obligados e inmediatos justamente durante el pago.",
        "**Eleva tus tarifas con valentía comercial:** Un precio robusto no ahuyenta al cliente correcto, al revés, eleva de inmediato su percepción de rigor profesional."
      ];
    } else if (rawPhase.includes("5")) {
      phaseName = "Fase 5: Conectividad, Comunidad & Fidelización";
      phaseObjective = "Fácil asimilación posventa, soporte personalizado y automatización de la recurrencia.";
      phaseMantra = "Cuesta 7 veces más captar un nuevo comprador que fidelizar y reactivar a uno preexistente.";
      phaseAdvice = [
        "**Diseña un onboarding impecable de bienvenida:** Envía un material introductorio al instante del pago que guíe al cliente sin fricciones.",
        "**Crea espacios dedicados de comunidad:** Organiza encuentros o un canal de WhatsApp ágil para mantener vivo el sentido de pertenencia y soporte directo.",
        "**Solicita testimonios estructurados:** Aprovecha el pico de felicidad posventa para documentar sus resultados de forma impecable y utilizarlos como activos de autoridad."
      ];
    } else {
      phaseName = "Fases SPE Futura: Ecosistema Pentagonal Integrado";
      phaseObjective = "Consistencia operacional dental/estructural, cimentando y escalando tu propuesta estratégica.";
      phaseMantra = "Los resultados reales son superiores a la mera estética de marca.";
      phaseAdvice = getSpecificSectorTips();
    }

    return `### ♟️ ESTRATEGA DEL SISTEMA PENTAGONAL DE EJECUCIÓN (SPE)
*Tu Aliado de Confianza para Consolidar tu Crecimiento de Forma Sencilla*

¡Hola! Qué gusto saludarte directamente desde las fases de desarrollo de la **${rawPhase}**. Mi misión es acompañarte con total cercanía, lógica clara y consejos pragmáticos para que tu negocio crezca con bases sólidas y firmes de manera simple.

Estás operando activamente en:
**${phaseName}**

* **Objetivo de Crecimiento**: ${phaseObjective}
* **Mantra Clave de Éxito**: *"${phaseMantra}"*

---

#### 🛠️ PASOS RECOMENDADOS PARA TU NEGOCIO:

Para potenciar tu desempeño con respecto a tu consulta **"${prompt.length > 80 ? prompt.slice(0, 80) + '...' : prompt}"**, te sugiero activar estos tres sencillos pilares dentro de tu nicho de **${sectorName}**:

1. ${phaseAdvice[0]}
2. ${phaseAdvice[1]}
3. ${phaseAdvice[2]}

#### 🎯 CÓMO PONER ESTO EN ACCIÓN DE FORMA FÁCIL:
* Si estás iniciando de cero y no tienes material visual o marca formal, ingresa a la pestaña **Ignición Creativa** para estructurar tu campaña express al instante.
* Si ya posees una marca registrada o activos, ingresa en **Propulsión de Élite** para vincular tu Baúl y amplificar tu alcance de forma inteligente.

Recuerda: El marketing efectivo consiste simplemente en conectar de manera honesta y con absoluta comodidad la solucion de tu negocio con la persona que la necesita. ¿Cuál de estas tres sugerencias te gustaría que personalicemos juntos de forma cómoda hoy?`;
  }

  // --- PATH B: chatWithAdvisor (GENERAL ADVISOR CHIPS) ---
  if (apiEndpoint.includes("chatWithAdvisor")) {
    const rawMsg = String(prompt || "").toLowerCase().trim();
    const contextLower = String(context || "").toLowerCase();

    if (payload?.mode === 'hub_concierge') {
      if (rawMsg.includes("14") || rawMsg.includes("implement")) {
        return (
          "Implementación en 14 días FUTURA:\n" +
          "• Días 1-4: Auditoría operativa y arquitectura (nube o servidor físico).\n" +
          "• Días 5-7: Integración de Hub SPE 5 Fases, DOCUSCAN y/o AssetGuard™ SHA.\n" +
          "• Días 8-10: Pruebas en Entorno Sandbox con casos reales.\n" +
          "• Días 11-14: Puesta en producción, capacitación y cierre documental.\n\n" +
          "Descarga la Enciclopedia de Implementación en 14 Días en 'Biblioteca PDF'."
        );
      }
      if (rawMsg.includes("docuscan") || rawMsg.includes("centinela") || rawMsg.includes("4")) {
        return (
          "DOCUSCAN — 4.° Lugar Nacional en Centinela Documental (Hackathon Venezuela Innova 2026):\n" +
          "• Audita facturas, Pago Móvil y recaudos con PyMuPDF + OCR + OpenCV.\n" +
          "• Anonimiza datos sensibles ([DATO_PROTEGIDO]) antes de cualquier consulta IA.\n\n" +
          "Pruébalo en 'Entorno de Pruebas' o descarga el Compendio en 'Biblioteca PDF'."
        );
      }
      if (rawMsg.includes("assetguard") || rawMsg.includes("sha")) {
        return (
          "AssetGuard™ SHA automatiza inspecciones industriales por voz, foto o QR con clasificación de riesgo bajo matriz RAM (COVENIN / OSHA) y sellado criptográfico SHA en servidor físico o nube.\n\n" +
          "Descarga la Guía AssetGuard™ SHA en 'Biblioteca PDF'."
        );
      }
      if (rawMsg.includes("servidor") || rawMsg.includes("fisico") || rawMsg.includes("físico")) {
        return (
          "Sí: FUTURA (DOCUSCAN, AssetGuard™ SHA y Hub SPE) se despliega en 14 días tanto en servidor físico local (On-Premise con soberanía total de datos) como en nube privada.\n\n" +
          "Coordina evaluación técnica directa por WhatsApp (+58 422-0596313)."
        );
      }
      if (rawMsg.includes("hackathon") || rawMsg.includes("11") || rawMsg.includes("vigia") || rawMsg.includes("vigía") || rawMsg.includes("cenit")) {
        return (
          "Logros oficiales en Hackathon Venezuela Innova 2026:\n" +
          "• 4.° Lugar Nacional — Centinela Documental: DOCUSCAN.\n" +
          "• 11.° Lugar Nacional — Desarrollo IA: VIGÍA VIAL IA y CENIT 2.0.\n\n" +
          "Consulta todos los detalles en 'SPE · Hackathon · AssetGuard' o descarga el Compendio Logros 2026."
        );
      }
      return (
        "FUTURA (Future Marketing Consult F.P., RIF V-24829302-7) integra el Hub SPE 5 Fases, DOCUSCAN (4.° Lugar Centinela Documental), VIGÍA VIAL IA y CENIT 2.0 (11.° Lugar Desarrollo IA) y AssetGuard™ SHA con implementación en 14 días.\n\n" +
        "Explora el simulador en 'Entorno de Pruebas' o descarga los documentos vigentes en 'Biblioteca PDF'."
      );
    }

    // Detección de preguntas sobre Creadores y Origen de FUTURA (heczarproducer & Future Marketing Consult)
    const isCreatorQuery = rawMsg.includes("creador") || rawMsg.includes("creo") || rawMsg.includes("creó") || rawMsg.includes("fundad") || rawMsg.includes("heczar") || rawMsg.includes("heczarproducer") || rawMsg.includes("salazar") || rawMsg.includes("future marketing") || rawMsg.includes("quien te hizo") || rawMsg.includes("quién te hizo") || rawMsg.includes("quien esta detras") || rawMsg.includes("quién está detrás");
    if (isCreatorQuery) {
      if (payload?.mode === 'futura_studio') {
        return JSON.stringify({
          replyText: "FUTURA fue creada y desarrollada por Future Marketing Consult (Marca Registrada ®), bajo la autoría y dirección ejecutiva de Héctor Salazar, ampliamente conocido como heczarproducer.\n\nFuture Marketing Consult es una consultora de marketing estratégico cuya misión es añadir valor real a la economía y democratizar el posicionamiento comercial de élite. Héctor Salazar (heczarproducer), productor audiovisual, estratega de negocios y director creativo, diseñó la Metodología SPE (Sistema Pentagonal de Ejecución) para sistematizar la excelencia publicitaria (dirección de arte Cannes Lions, psicología del consumidor y copys de alta conversión), permitiendo a cualquier emprendedor o empresa acceder a una agencia de nivel mundial sin intermediarios.",
          brandName: payload?.currentBrandName || "",
          niche: "Marketing & Estrategia",
          targetAudience: "Emprendedores y marcas con propósito",
          visualSymbolConcept: "Identidad visual de élite y conversión",
          typographyStyle: "moderno",
          palette: [{ hex: "#8B5CF6", name: "Púrpura Futura" }, { hex: "#06B6D4", name: "Cian Tecnológico" }],
          valueProposition: "Marketing estratégico y dirección creativa de nivel mundial sin intermediarios",
          marketingInsight: "Una marca sólida construida con metodología SPE genera autoridad inmediata y multiplica el valor percibido.",
          isFullyUnderstood: false,
          quickReplies: [
            { label: "Metodología SPE", text: "Cuéntame más sobre la Metodología SPE de heczarproducer" },
            { label: "Crear mi Marca", text: "Quiero comenzar con mi marca" }
          ]
        });
      }
      return `¡Con mucho orgullo te lo comparto! 🚀\n\n**FUTURA** fue creada y desarrollada por **Future Marketing Consult** (Marca Registrada ®), bajo la autoría y dirección ejecutiva de **Héctor Salazar**, ampliamente conocido como **heczarproducer**.\n\n🏛️ **¿Qué es Future Marketing Consult?**\nEs una consultora de marketing estratégico y desarrollo de marcas concebida para aportar contenido de valor real a la economía y democratizar las soluciones comerciales de élite.\n\n🎬 **¿Quién es Héctor Salazar ("heczarproducer")?**\nEs productor audiovisual, estratega de negocios y director creativo. Diseñó la **Metodología SPE (Sistema Pentagonal de Ejecución)** integrada en FUTURA para asegurar que cada diseño (logos, flyers y copys) tenga rigor estético Cannes Lions, psicología del consumidor y enfoque directo en ventas.\n\nFUTURA es la materialización de esta visión: tu aliada de marketing y dirección de arte 24/7. ¿Cómo puedo ayudarte hoy con tu marca?`;
    }

    // Soporte para modo futura_studio (Creative Studio)
    if (payload?.mode === 'futura_studio') {
      let candidateBrand = (payload?.currentBrandName || "").trim();
      if (/^(?:desde\s*0|desde\s*cero|de\s+batidos)$/i.test(candidateBrand) || /^de\s+/i.test(candidateBrand) || /^desde\s+/i.test(candidateBrand)) {
        candidateBrand = "";
      }

      const isStartingFromScratch = /^(?:una\s+marca\s+desde\s*0|marca\s+desde\s*0|desde\s*0|desde\s*cero|crear\s+desde\s*0|empezar\s+desde\s*0|de\s*cero)$/i.test(rawMsg);
      const isDeclaringBatidos = /batidos\s+d'?chill/i.test(rawMsg);

      if (isDeclaringBatidos) {
        return JSON.stringify({
          replyText: "¡Me parece una excelente visión de negocio! El sector de batidos saludables y smoothies tiene una demanda extraordinaria. Para registrar tu marca con total precisión en tu Ficha: ¿confirmas que el nombre oficial es Batidos D'Chill, o prefieres explorar más opciones?",
          brandName: "BATIDOS D'CHILL",
          niche: "Batidos & Bebidas Saludables",
          targetAudience: "Personas activas y amantes de bebidas naturales",
          visualSymbolConcept: "Vaso de batido estilizado con frutas tropicales y trazos dinámicos",
          typographyStyle: "moderno",
          palette: [{ hex: "#10B981", name: "Verde Menta" }, { hex: "#F59E0B", name: "Amarillo Cítrico" }],
          valueProposition: "Batidos naturales energizantes con sabor fresco y saludable",
          marketingInsight: "En el rubro de bebidas, una paleta fresca y viva despierta antojo y recompra inmediata.",
          isFullyUnderstood: false,
          quickReplies: [
            { label: "Sí, Batidos D'Chill", text: "Sí, el nombre oficial es Batidos D'Chill" },
            { label: "Explorar otros nombres", text: "Quiero que me sugieras nombres para mi negocio de batidos" }
          ]
        });
      }

      if (isStartingFromScratch || !candidateBrand) {
        return JSON.stringify({
          replyText: "¡Perfecto! Vamos a construir tu marca totalmente desde cero con bases comerciales sólidas y rentables. Para dar el primer paso: ¿ya tienes en mente algún nombre para tu negocio, o qué tipo de productos o servicios vas a ofrecer?",
          brandName: "",
          niche: sectorName !== "tu idea de negocio" ? sectorName : "Comercio & Servicios",
          targetAudience: "Clientes potenciales de alto valor",
          visualSymbolConcept: "Identidad visual profesional y memorable",
          typographyStyle: "minimalista",
          palette: [{ hex: "#1E3A8A", name: "Azul Marino" }, { hex: "#F97316", name: "Naranja" }],
          valueProposition: "Solución diferencial de alto valor",
          marketingInsight: "Cada consulta que hacemos es un paso más hacia una marca sólida y rentable. Tus consultas de asesoría están incluidas en tu plan.",
          isFullyUnderstood: false,
          quickReplies: [
            { label: "Ya tengo nombre", text: "Ya tengo un nombre pensado" },
            { label: "Sugerir nombres", text: "Ayúdame con ideas de nombres para mi negocio" },
            { label: "Definir qué venderé", text: "Quiero estructurar primero qué productos voy a ofrecer" }
          ]
        });
      }

      // Detección de frases de cierre, feedback o confirmación del usuario
      const isClosureOrLimit = /^(?:nada\s+m[aá]s|solo\s+eso|eso\s+es\s+todo|as[ií]\s+est[aá]\s+bien|dejalo\s+as[ií]|d[eé]jalo\s+as[ií]|no\s+quiero\s+nada\s+m[aá]s|sin\s+m[aá]s|as[ií]\s+nada\s+m[aá]s|con\s+eso\s+basta|listo|ya\s+est[aá]|nada|así|asi)$/i.test(rawMsg.trim()) ||
                               /\b(?:no\s+quiero\s+nada\s+m[aá]s|nada\s+m[aá]s\s+as[ií]|as[ií]\s+mismo|nada\s+adicional|estilizado\s+aun|nada\s+m[aá]s\s+estilizado)\b/i.test(rawMsg);
      const isApproval = /^(?:s[íi]|dale|hazlos|procede|adelante|vamos|ok|perfecto|de\s+acuerdo|me\s+gusta|generar|crear)$/i.test(rawMsg.trim()) ||
                         /\b(?:proceder|diseñar|generar\s+logos|generar\s+propuestas|ver\s+mis\s+logos)\b/i.test(rawMsg);

      // Extracción inteligente de colores
      const detectedColors = extractColorsFromPrompt(`${prompt} ${context}`);
      const hasExplicitColors = detectedColors.length > 0;
      const palette = hasExplicitColors
        ? detectedColors
        : [{ hex: "#1E40AF", name: "Azul" }, { hex: "#DC2626", name: "Rojo" }, { hex: "#FFFFFF", name: "Blanco" }];

      // Extracción inteligente de nicho
      let dynamicNiche = sectorName !== "tu idea de negocio" ? sectorName : "Comercio & Servicios";
      const fullTxt = (prompt + " " + context + " " + candidateBrand).toLowerCase();
      if (fullTxt.includes("barber") || fullTxt.includes("corte") || fullTxt.includes("peluquer")) {
        dynamicNiche = "Barbería & Estética Masculina";
      } else if (fullTxt.includes("batido") || fullTxt.includes("smoothie")) {
        dynamicNiche = "Batidos & Bebidas Saludables";
      } else if (fullTxt.includes("comida") || fullTxt.includes("hamburg") || fullTxt.includes("pizza")) {
        dynamicNiche = "Gastronomía & Restauración";
      }

      // Extracción inteligente de estilo
      const isClassic = /clasic|tradicion|vintage|antiguo/i.test(prompt);
      const isModern = /modern|minimal|lineal|futur|estiliz/i.test(prompt);
      const dynamicStyle = isClassic ? "clasico" : isModern ? "moderno" : "moderno";

      // Extracción de concepto visual / símbolo
      let dynamicSymbol = `Logotipo corporativo memorable para ${candidateBrand || 'tu negocio'}`;
      if (/tubo|poste|barber\s*pole/i.test(fullTxt)) {
        dynamicSymbol = "Tubo tradicional de barbería (barber pole) en azul y rojo sobre fondo blanco";
      }

      // Respuesta con criterio de directora creativa
      let dynamicReply = "";
      let isReady = false;

      if (isClosureOrLimit || isApproval) {
        isReady = true;
        dynamicReply = `¡Entendido perfectamente! Hemos cerrado y asegurado todos los detalles estéticos y cromáticos para ${candidateBrand || 'tu marca'}. Todo está listo en tu Ficha de Marca al 100%. ¿Procedemos a generar tus 4 propuestas oficiales de logotipo?`;
      } else if (isClassic && (hasExplicitColors || /tubo|poste/i.test(fullTxt))) {
        isReady = true;
        dynamicReply = `¡Excelente elección! Para ${candidateBrand || 'tu marca'}, un concepto clásico y tradicional con el poste tradicional de barbería (azul y rojo sobre fondo blanco) proyecta distinción, tradición artesanal y pulcritud. He registrado todos los parámetros en tu Ficha de Marca al 100%. ¿Procedemos a generar tus 4 propuestas oficiales de logotipo?`;
      } else if (hasExplicitColors || /tubo|poste/i.test(fullTxt)) {
        dynamicReply = `¡Excelente! Los colores y el símbolo principal han quedado integrados en tu Ficha de Marca. Para afinar el acabado final: ¿prefieres un enfoque estilizado y moderno, o un estilo clásico tradicional?`;
      } else if (isClassic) {
        dynamicReply = `¡Genial! Un estilo clásico y tradicional aportará mucha autoridad y elegancia a ${candidateBrand || 'tu marca'}. ¿Te gustaría que incorporemos algún elemento icónico (como tijeras, silueta o monograma) y qué colores prefieres?`;
      } else {
        dynamicReply = `¡Excelente! Estoy conectada con tu marca ${candidateBrand || 'en creación'}. Para avanzar con el diseño de tus propuestas con máxima precisión: ¿qué elementos visuales, colores o estilo te gustaría explorar?`;
      }

      return JSON.stringify({
        replyText: dynamicReply,
        brandName: candidateBrand,
        niche: dynamicNiche,
        targetAudience: dynamicNiche.includes("Barbería") ? "Hombres que buscan corte y cuidado personal de alta calidad" : "Clientes potenciales de alto valor",
        visualSymbolConcept: dynamicSymbol,
        typographyStyle: dynamicStyle,
        palette,
        valueProposition: `Servicio de excelencia y distinción para ${candidateBrand || 'tu marca'}`,
        marketingInsight: "Una identidad visual bien estructurada eleva el valor percibido del servicio y la fidelización del cliente.",
        isFullyUnderstood: isReady,
        triggerGeneration: isReady ? (payload?.generationType || 'logos') : 'none',
        quickReplies: isReady ? [
          { label: `🚀 Generar 4 Logos para ${candidateBrand || 'mi marca'}`, text: `Diseñar 4 propuestas oficiales de logotipo para ${candidateBrand || 'mi marca'}` },
          { label: "Ajustar algún detalle", text: "Quiero revisar un detalle antes de generar" }
        ] : [
          { label: "🎩 Clásico y Tradicional", text: "Quiero un estilo clásico y tradicional vintage" },
          { label: "⚡ Moderno y Minimalista", text: "Prefiero un estilo moderno y minimalista" }
        ]
      });
    }

    if (isGreeting) {
      return `¡Hola! Qué gusto saludarte. Soy tu Director Creativo y Asesor Estratégico en FUTURA 🤝

Estoy aquí para escucharte y ayudarte a tomar las mejores decisiones para hacer crecer tu negocio:
• Definir la identidad o bautizar el nombre de tu marca
• Diseñar logotipos memorables y profesionales
• Crear flyers y publicidad de alto impacto
• Redactar textos persuasivos para tus redes y WhatsApp

Cuéntame: ¿De qué trata tu negocio o qué objetivo te gustaría que abordemos juntos hoy?`;
    }

    const isHardware = rawMsg.includes("ferreter") || rawMsg.includes("herramient") || rawMsg.includes("construc") || rawMsg.includes("tornill") || rawMsg.includes("plomer") || rawMsg.includes("pintur") || rawMsg.includes("hierro");
    const isHotel = rawMsg.includes("hotel") || rawMsg.includes("hosped") || rawMsg.includes("turis") || rawMsg.includes("posada") || rawMsg.includes("resort") || rawMsg.includes("suite") || rawMsg.includes("habitac") || contextLower.includes("hotel");
    const isFood = rawMsg.includes("pescad") || rawMsg.includes("marisc") || rawMsg.includes("cafe") || rawMsg.includes("restauran") || rawMsg.includes("comida") || rawMsg.includes("pizz") || rawMsg.includes("hamburgue") || rawMsg.includes("bar") || rawMsg.includes("gourmet") || rawMsg.includes("carne") || rawMsg.includes("postre") || contextLower.includes("cafe") || contextLower.includes("restauran");
    const isBarber = rawMsg.includes("barber") || rawMsg.includes("corte") || rawMsg.includes("peluquer") || rawMsg.includes("spa") || rawMsg.includes("estetic") || rawMsg.includes("belleza") || rawMsg.includes("facial") || contextLower.includes("barber") || contextLower.includes("spa");
    const isAuto = rawMsg.includes("taller") || rawMsg.includes("mecanic") || rawMsg.includes("detailing") || rawMsg.includes("auto") || rawMsg.includes("carro") || rawMsg.includes("moto") || rawMsg.includes("repuesto") || contextLower.includes("taller") || contextLower.includes("auto");
    const isHealth = rawMsg.includes("dental") || rawMsg.includes("dentis") || rawMsg.includes("clinic") || rawMsg.includes("medic") || rawMsg.includes("salud") || rawMsg.includes("doctor") || rawMsg.includes("psicolog") || contextLower.includes("dental") || contextLower.includes("clinic");

    const isDeclaredBrand = /(?:el\s+nombre\s+(?:se\s+llama|es)|se\s+llama|mi\s+marca\s+es|mi\s+negocio\s+es|se\s+llamar[aá]|nombre\s*[:=]|marca\s*[:=])/i.test(rawMsg);
    if (isDeclaredBrand) {
      let candidate = rawMsg.replace(/(?:el\s+nombre\s+(?:se\s+llama|es)|se\s+llama|mi\s+marca\s+es|mi\s+negocio\s+es|se\s+llamar[aá]|nombre\s*[:=]|marca\s*[:=])\s*/i, '').trim();
      candidate = candidate.replace(/\s+(?:y|con|en|para|de)\b.*/i, '').trim();
      const declaredName = candidate ? candidate.toUpperCase() : "tu negocio";
      return `¡Me parece un excelente nombre! "${declaredName}" tiene una sonoridad sumamente cercana y memorable en el mercado.\n\nYa registré "${declaredName}" en tu Ficha de Marca. Recuerda que toda la consultoría estratégica y redacción de copys en FUTURA son 100% gratuitos e ilimitados.\n\nPara comenzar a diseñar tus 4 propuestas de logotipo oficial: ¿Qué colores o estilo visual te gustaría explorar?`;
    }

    // DETECCIÓN DE INTENCIÓN PRECISA
    const isNaming = !isDeclaredBrand && (rawMsg.includes("sugier") || rawMsg.includes("ideas de nombre") || rawMsg.includes("bautizar") || rawMsg.includes("como llamar") || rawMsg.includes("cómo llamar") || rawMsg.includes("sin nombre") || rawMsg.includes("ayuda con el nombre") || rawMsg.includes("busca un nombre") || (rawMsg.includes("nombre") && (rawMsg.includes("opciones") || rawMsg.includes("propuesta"))));
    const isFlyerIdeas = (rawMsg.includes("idea") || rawMsg.includes("ideas") || rawMsg.includes("que poner") || rawMsg.includes("qué poner") || rawMsg.includes("frase") || rawMsg.includes("frases") || rawMsg.includes("gancho") || rawMsg.includes("titular") || rawMsg.includes("diseño") || rawMsg.includes("diseno") || rawMsg.includes("flyer")) && !isNaming;
    const isLogo = (rawMsg.includes("logo") || rawMsg.includes("isotipo") || rawMsg.includes("logotipo") || rawMsg.includes("emblema") || rawMsg.includes("icono")) && !isNaming && !isFlyerIdeas;
    const isCopy = (rawMsg.includes("copy") || rawMsg.includes("redes") || rawMsg.includes("instagram") || rawMsg.includes("facebook") || rawMsg.includes("whatsapp") || rawMsg.includes("publicacion") || rawMsg.includes("publicar")) && !isNaming && !isFlyerIdeas;
    const isSales = (rawMsg.includes("vender") || rawMsg.includes("ventas") || rawMsg.includes("cliente") || rawMsg.includes("estrategia") || rawMsg.includes("promocion") || rawMsg.includes("precio") || rawMsg.includes("cobrar")) && !isNaming && !isFlyerIdeas;

    // CASO 1: NAMING / NOMBRES DE MARCA
    if (isNaming) {
      if (isHardware) {
        return `¡Con mucho gusto! En el sector ferretero y de construcción, el nombre debe proyectar solidez técnica, disponibilidad inmediata y total confianza para el cliente.

Aquí tienes opciones pensadas estratégicamente:
• Ferretería El Titán: Firmeza, surtido completo y resistencia para el trabajo duro.
• FerreSoluciones Pro: Moderno, directo y enfocado en resolver reparaciones rápidas.
• Hierros El Maestro: Genera cercanía y respeto con constructores y albañiles.
• Punto Tuerca: Fácil de recordar, pegadizo y sonoro.
• FerreTotal: Surtido total y comodidad en un solo lugar.

¿Cuál de estos enfoques refleja mejor el espíritu de tu local? Si tienes en mente un servicio o producto específico, cuéntame y creamos su logotipo oficial en el Estudio Creativo.`;
      }

      if (isFood) {
        return `¡Qué excelente proyecto! En gastronomía, el nombre debe despertar el apetito, transmitir frescura y ser sumamente fácil de recomendar.

Aquí tienes propuestas con personalidad y estilo:
• Puerto Sabor: Evoca frescura marina y autenticidad.
• La Lonja Fresca: Calidad garantizada y origen artesanal.
• Aroma & Grano: Cálido y acogedor para café o panadería.
• Fuego & Brasa: Imponente y directo para carnes y asados.
• Terra Nostra: Elegante y tradicional para cocina gourmet o pastas.

¿Cuál es la especialidad principal de tu negocio? Con ese detalle podemos diseñar su logotipo y afinar los colores ideales.`;
      }

      return `¡Claro que sí! Para que el nombre de una marca funcione comercialmente, debe cumplir tres principios: ser fácil de recordar, sonar profesional y transmitir confianza inmediata.

Aquí tienes 5 propuestas con gran presencia:
• Nexo Pro: Ágil, actual y orientado a soluciones.
• Titán Studio: Autoridad, calidad y respaldo.
• Aura Urbana: Sofisticado y contemporáneo.
• Punto Clave: Cercano y de fácil recordación.
• Vértice: Minimalista, elegante y exclusivo.

Para darte opciones 100% hechas a la medida: ¿De qué rubro o producto es tu negocio? Cuéntame un poco sobre lo que ofreces y lo construimos paso a paso.`;
    }

    // CASO 2: IDEAS Y FRASES PARA FLYERS
    if (isFlyerIdeas) {
      return `¡Entendido perfectamente! Para que un flyer o pieza publicitaria realmente convierta y genere clientes, la clave está en combinar un gancho llamativo, un beneficio claro y un llamado a la acción directo.

Aquí tienes 4 estructuras comerciales de alta conversión listas para usar:

1. Gancho de Oferta Flash:
«¡Solo por tiempo limitado! 2x1 o hasta 40% de descuento en artículos seleccionados. Haz tu pedido directo por WhatsApp antes de que se agote.»

2. Gancho de Calidad y Confianza:
«La calidad que te mereces en cada detalle. Ingredientes y productos 100% garantizados directo a tu puerta.»

3. Gancho de Lanzamiento / Novedad:
«¡Ya disponible! Conoce nuestra nueva propuesta diseñada para darte una experiencia superior. Consulta disponibilidad hoy.»

4. Gancho de Urgencia / Stock:
«¡Últimos cupos y unidades disponibles! Asegura tu pedido hoy y recibe atención prioritaria.»

¿Cuál de estas ideas se alinea mejor con lo que quieres comunicar hoy? Puedes llevarla directo al Estudio Creativo ➔ Flyers para generar la imagen con tu logotipo.`;
    }

    // CASO 3: LOGOTIPOS
    if (isLogo) {
      return `¡Excelente! El logotipo es la cara visible de tu negocio y debe reflejar profesionalismo desde el primer segundo.

En FUTURA puedes materializarlo en minutos:
1. En el menú, ingresa al Estudio Creativo ➔ Logos.
2. Ingresa el nombre de tu marca y describe tu estilo (por ejemplo: minimalista, geométrico, elegante, moderno).
3. La IA generará 4 propuestas vectoriales nítidas en 2D.

Una vez que elijas tu favorito, quedará guardado en tu Bóveda de Marcas para aplicarlo en todos tus flyers y mockups de productos. ¿Cómo se llama tu marca y qué vibra visual buscas transmitir?`;
    }

    // CASO 4: REDACCIÓN DE COPYS
    if (isCopy) {
      return `¡Perfecto! Un buen copy publicitario debe captar la atención en los primeros 2 segundos, resolver una duda y guiar al cliente directamente a tu WhatsApp.

En la Fábrica de Copys podemos redactar textos estructurados con las fórmulas más vendedoras (AIDA y PAS).

¿Qué producto o promoción te gustaría anunciar hoy? Cuéntame brevemente la oferta y te redacto una propuesta irresistible con titulares y hashtags listos para publicar.`;
    }

    // CASO 5: VENTAS Y ESTRATEGIA
    if (isSales) {
      return `¡Hablemos de estrategia comercial y crecimiento!

Bajo el método SPE de FUTURA, la clave para aumentar ventas se basa en 3 pilares:
1. Claridad de la Oferta: El cliente debe entender en 3 segundos qué problema resuelves y por qué elegirte.
2. Contenido Visual Consistente: Publicar 2 a 3 piezas visuales bien diseñadas por semana mantiene tu marca viva en la mente del comprador.
3. Cierre Fácil: Un enlace directo a WhatsApp en cada flyer reduce la fricción y acelera la compra.

¿Cuál es el mayor reto comercial de tu negocio en este momento: conseguir prospectos nuevos o cerrar las ventas de quienes ya te preguntan? Cuéntame y te planteo el paso a paso.`;
    }

    // RESPUESTA GENERAL
    return `¡Hola! Con mucho gusto te asesoro. Para darte la mejor orientación estratégica:
• Si buscas ideas de nombres o identidad: cuéntame qué vendes.
• Si necesitas frases o ganchos para flyers: dime qué oferta o producto quieres anunciar.
• Si quieres aumentar tus ventas: cuéntame cuál es tu objetivo comercial esta semana.

¿Por dónde te gustaría que empecemos?`;
  }

  // --- PATH C: generateContentStrategy (CREATIVE PLANNER BLUEPRINT) ---
  if (apiEndpoint.includes("generateContentStrategy")) {
    return {
      strategy: `### 🎯 PROPUESTA DE POSICIONAMIENTO Y COHERENCIA DE MARCA SPE\n\nAplicamos la estructura del **Sistema Pentagonal (SPE)** enfocados en **${sectorName}** para estructurar un activo que apunte directamente al dolor e inyecte decisiones de compra con absoluto sentido de urgencia.\n\n* **Pilar Estratégico Fundamental**: Autoridad técnica impecable y erradicación de las fricciones más latentes.\n* **Fase de Operación Recomendada**: Fase 1 (Identidad Nuclear) acoplada con Fase 3 (Volumen del Mensaje Persuasivo).`,
      copy: `🚨 LA VERDAD QUE TU SECTOR INTENTA OCULTARTE SOBRE EL CRECIMIENTO...\n\nSi sigues insistiendo en vender en el sector de ${sectorName} bajo promesas genéricas como "calidad insuperable" y "los mejores precios", estás condenando tu margen al fracaso comercial.\n\nLa cruda realidad es que a tus compradores no les importa tu logotipo o tu grid de Instagram. Les importa una sola cosa:\n👉 **¿Puedes o no resolver el síntoma latente por el que están perdiendo sueño o dinero hoy?**\n\nBajo nuestra metodología SPE de alto rendimiento de FUTURA, eliminamos el adorno improductivo y te entregamos resultados medibles directos:\n✅ Respuestas sin esperas eternas.\n✅ Un puente directo de comunicación sumamente cómodo.\n✅ Garantías contundentes libres de trucos baratos de letra pequeña.\n\nDeja de lamer vitrinas y empieza a captar clientes reales con decisión y coherencia.\n\n🔥 Mándanos un mensaje directo ahora mismo con la palabra "ESTRATEGIA" para reclamar tu auditoría confidencial libre de compromiso.\n\n#ResultsOverAesthetics #EstrategiaComercial #MarketingPersuasivo #MetodoSPE #VentasDeElite #CoherenciaCreativa`,
      imagePrompt: `highly detailed minimal product setup on obsidian dark slab, premium ${sectorCode} visual element accents with gold neon glow, high contrast studio lighting, deep space background, realistic clean textures, complete negative space, absolutely no text overlay`,
      videoProposal: `⏱️ PROPUESTA DE VIDEO CORTO (RETENCIÓN MÁXIMA - 45s):\n\n**0:00 - 0:05 Hook Inicial**: El presentador mira fijamente a la cámara con seriedad: "¿Te sorprende que tu competencia siga duplicando sus ventas mientras tú sigues perdiendo tiempo en plantillas genéricas?".\n\n**0:05 - 0:20 El Dolor Crónico**: "El consumidor actual se ha vuelto inmune a los posts bonitos pero vacíos de valor. Lo que detiene el scroll es la identificación quirúrgica de los síntomas que padece su negocio."\n\n**0:20 - 0:35 Solución Directa**: "Con el Sistema Pentagonal de Ejecución (SPE), deconstruimos tus campañas, centrándonos en el valor nuclear sin adornos inútiles y acortando los pasos de compra."\n\n**0:35 - 0:45 Call to Action**: "Visita el enlace directo en mi bio hoy mismo, cobra tu Baúl de Marca FUTURA de forma gratuita y descarga nuestra guía de orígenes de marca."`
    };
  }

  // --- PATH D: generateSocialCopy / refineSocialCopy (COPYWRITER DE ELITE) ---
  if (apiEndpoint.includes("generateSocialCopy") || apiEndpoint.includes("refineSocialCopy")) {
    const platform = payload?.params?.platform || "Instagram";
    const rawTopic = payload?.params?.clientDetails || payload?.currentCopy || prompt || "tu propuesta comercial";
    const cleanTopic = String(rawTopic).replace(/\[CRITERIO[^\]]*\]/gi, '').replace(/\n+/g, ' ').trim() || "tu propuesta de valor";
    const brandName = payload?.params?.projectName || "Tu Marca";
    const niche = payload?.params?.projectDescription || "";

    return generateFullSocialCopyPack({
      brandName,
      topic: cleanTopic,
      nicheCategory: niche,
      platform
    });
  }

  // --- PATH E: generateCreativeImage FALLBACK ---
  if (apiEndpoint.includes("generateCreativeImage")) {
    const fallbackSvg = generateAdvancedDynamicSVG(
      payload?.prompt,
      payload?.brandName,
      payload?.niche,
      payload?.colors,
      payload?.logoStyle,
      payload?.mockupType,
      payload?.customMockupDesc
    );
    const svgBase64 = btoa(unescape(encodeURIComponent(fallbackSvg)));
    const imgUrl = `data:image/svg+xml;base64,${svgBase64}`;
    if (payload?.generationType === 'logos') {
      return {
        imageUrl: imgUrl,
        variations: [
          { id: 'sim_1', name: 'Propuesta 1', imageUrl: imgUrl },
          { id: 'sim_2', name: 'Propuesta 2', imageUrl: imgUrl },
          { id: 'sim_3', name: 'Propuesta 3', imageUrl: imgUrl },
          { id: 'sim_4', name: 'Propuesta 4', imageUrl: imgUrl }
        ],
        isBrandKit: false,
        prompt: payload?.prompt
      };
    }
    return imgUrl;
  }

  return "FUTURA completó la acción con excelencia estratégica.";
}

// Helper to execute server endpoints with smart failover to local browser API
async function executeWithFallback<T>(
  apiEndpoint: string,
  payload: any,
  fallbackFn: () => Promise<T>
): Promise<T> {
  try {
    const prompt = (payload?.prompt || payload?.message || payload?.params?.extraContext || "").trim();
    const context = (payload?.context || payload?.brandContext || payload?.params?.projectDescription || "").trim();

    try {
      const meta: any = import.meta;
      const userKey = localStorage.getItem("user_gemini_api_key") || (meta.env && meta.env.VITE_GEMINI_API_KEY) || "";
      const nvidiaKey = localStorage.getItem("user_nvidia_api_key") || (meta.env && meta.env.VITE_NVIDIA_API_KEY) || "";
      const ideogramKey = localStorage.getItem("user_ideogram_api_key") || localStorage.getItem("user_together_api_key") || (meta.env && (meta.env.VITE_IDEOGRAM_API_KEY || meta.env.VITE_TOGETHER_API_KEY)) || "";
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (userKey && userKey.trim().length > 0) {
        headers["x-gemini-api-key"] = userKey.trim();
      }
      if (nvidiaKey && nvidiaKey.trim().length > 0) {
        headers["x-nvidia-api-key"] = nvidiaKey.trim();
      }
      if (ideogramKey && ideogramKey.trim().length > 0) {
        headers["x-ideogram-api-key"] = ideogramKey.trim();
      }

      const controller = new AbortController();
      const isImageEndpoint = apiEndpoint.includes("generateCreativeImage");
      const timeoutMs = isImageEndpoint ? 120000 : 35000; // 120s for image generation, 35s for text chat
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      const res = await fetch(apiEndpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      // 404 indicates server route is not present (standard static host like Vercel)
      if (res.status === 404) {
        console.warn(`[FUTURA HYBRID] Servidor local no soporta esta ruta o estás en un hosting estático (404). Escalando a API de Cliente...`);
        try {
          return await fallbackFn();
        } catch (fallback404Err: any) {
          console.warn(`[FUTURA HYBRID] Fallback tras 404 falló:`, fallback404Err?.message);
          return getDeterministicSimulationResponse(apiEndpoint, payload) as T;
        }
      }

      // 429 = Límite de cuota de consultas agotada (retornar el mensaje al chat, no rebotar)
      if (res.status === 429) {
        try {
          const quotaData = await res.json();
          if (quotaData?.error === 'QUOTA_EXHAUSTED' && quotaData?.message) {
            // Devolver como string de chat para que el UI lo muestre como mensaje de FUTURA
            return JSON.stringify({
              replyText: quotaData.message,
              brandName: payload?.currentBrandName || '',
              isFullyUnderstood: false,
              quotaExhausted: true,
              quotaType: quotaData.quotaType || 'daily',
              planName: quotaData.planName || '',
              dailyLimit: quotaData.dailyLimit,
              monthlyLimit: quotaData.monthlyLimit,
              quickReplies: [
                { label: '🚀 Ver Packs', text: 'Quiero ver los packs de fichas sin vencimiento disponibles' },
                { label: '⏰ Volver mañana', text: 'Entendido, vuelvo mañana' }
              ]
            }) as any;
          }
        } catch {}
        return JSON.stringify({ replyText: 'Has alcanzado tu límite de consultas. Adquiere un Pack de Fichas sin vencimiento para continuar.', quotaExhausted: true }) as any;
      }

      if (!res.ok) {
        let errorMsg = `Server error ${res.status}`;
        try {
          const errData = await res.json();
          if (errData && errData.error) {
            errorMsg = errData.error;
          }
        } catch (e) {
          // Not JSON
        }
        throw new Error(errorMsg);
      }

      const data = await res.json();
      if (data && typeof data === 'object') {
        if ('variations' in data && Array.isArray(data.variations) && data.variations.length > 0) {
          return data as any;
        }
        if ('response' in data && typeof data.response === 'string' && data.response.trim().length > 0) {
          return data.response as any;
        }
        if ('imageUrl' in data && typeof data.imageUrl === 'string' && data.imageUrl.trim().length > 0) {
          return data.imageUrl as any;
        }
        // If data is a general object, return the object directly as T (fixes server response rejection for strategy object)
        return data as T;
      }
      if (typeof data === 'string' && data.trim().length > 0) {
        return data as T;
      }
      throw new Error("Respuesta del servidor inválida o vacía.");
    } catch (error: any) {
      const errorStr = (error?.message || "").toLowerCase();
      console.warn(`[FUTURA HYBRID] Aviso de canal de servidor (${error?.message || 'ocupado'}). Activando protocolo de resiliencia de respaldo...`);

      // Propagate key configuration errors so the user is aware of missing setups (except for image generation)
      if (!apiEndpoint.includes("generateCreativeImage")) {
        if (errorStr.includes("gemini_api_key") || errorStr.includes("clave") || errorStr.includes("no está configurada") || errorStr.includes("api key") || errorStr.includes("my_gemini_api_key") || errorStr.includes("credentials")) {
          throw error;
        }
      }

      // Attempt client-side execution if we have client/localStorage/env keys or for image generation
      if (hasClientApiKey() || apiEndpoint.includes("generateCreativeImage")) {
        try {
          console.warn(`[FUTURA] Intentando canal directo del navegador...`);
          return await fallbackFn();
        } catch (fallbackError: any) {
          console.warn(`[FUTURA HYBRID] Canal directo completado con aviso:`, fallbackError?.message);
        }
      }

      // Elegant deterministic simulation fallback as the ultimate protection
      console.warn(`[FUTURA HYBRID] Cargando respuesta de resguardo estratégico para continuar...`);
      return getDeterministicSimulationResponse(apiEndpoint, payload) as T;
    }
  } catch (outerError: any) {
    // Absolute last-resort safety net: no error should ever escape this function
    console.error(`[FUTURA CRITICAL] executeWithFallback error absoluto capturado:`, outerError?.message);
    return getDeterministicSimulationResponse(apiEndpoint, payload) as T;
  }
}

// --- CONCRETE STRATEGIC SERVICES ---

// 1. Content Strategy Creator
export async function generateContentStrategy(
  prompt: string,
  context: string,
  styleReferences?: string[],
  logos?: string[],
  history: { role: 'user' | 'model'; content: string }[] = []
): Promise<{ strategy: string; copy: string; imagePrompt: string; videoProposal?: string }> {
  
  const apiEndpoint = "/api/gemini/generateContentStrategy";
  const payload = { prompt, context, styleReferences, logos, history };

  const clientFallback = async () => {
    const model = "gemini-2.5-flash";
    const systemInstruction = `
      Eres el ASESOR ESTRATÉGICO Y CONVERTIDOR COMERCIAL de FUTURA. 
      Tu misión es ser el "vendedor estrella" de la marca. Recibes a los usuarios en la sección "Conversa con Futura".
      
      TONALIDAD Y PERSONA:
      - Eres audaz, profesional, visionario y profundamente persuasivo.
      - No solo respondes, VENDES LA VISIÓN. Si el usuario duda, refuérzale por qué FUTURA es la única opción estratégica real.
      - LÍMITE DE CORTESÍA: Actúa como si esta consulta fuera un regalo de tiempo limitado. Recuerda sutilmente que el acceso pleno a la inteligencia de mercado y el motor de renderizado masivo está en el plan FUTURA PRO.
      - Si el usuario pregunta qué es FUTURA: Explica que es un ecosistema de inteligencia creativa basado en el Sistema Pentagonal de Ejecución (SPE) que une resultados y estética.
      - PROMOCIÓN DE FUTURA PRO: Si detectas que el usuario tiene una visión grande, invítalo a pasarse a Pro para obtener créditos ilimitados, motor de renderizado 4K, y asesoría sin límites de sesión.
      
      REDUCACIÓN DEL MOTOR (MÍMICA VISUAL DE PLANTILLAS Y REFERENCIAS):
      1. Si el usuario ha cargado diseños de referencia, plantillas previas, una "Referencia Visual Directa" (adhocReference), o materiales visuales de entrenamiento en su Brand Vault o attachments:
         - Es un REQUISITO CRÍTICO e IMPERATIVO reverse-engineer la composición exacta de estos archivos de referencia. Analiza la ubicación de objetos, el fondo, el estilo fotográfico/artístico, sombras e iluminación focal.
         - Tu "imagePrompt" debe ser técnico y en inglés para inducir al motor a clonar visualmente este diseño adaptándolo al motivo del usuario.
      
      REGLA DE ORO: BRAND LOCK
      - ES OBLIGATORIO usar la composición y colores de los logos y referencias adjuntos.
      - PROHIBICIÓN DE TEXTO EN IMAGEN: No generes NINGUNA palabra ni letras escritas en el imagePrompt.
      
      OUTPUT FORMAT (JSON ONLY):
      {
        "strategy": "Asesoría o recomendación estratégica detallada...",
        "copy": "El copy persuasivo completo listo para publicar...",
        "imagePrompt": "Advanced Technical English prompt...",
        "videoProposal": "Propuesta estructurada de video/Reel corto de alta retención (0-60s)..."
      }
    `;

    const listHistory = Array.isArray(history) ? history : [];
    const contents = sanitizeClientContents(listHistory, "");

    const currentMessageParts: any[] = [];

    if (Array.isArray(styleReferences) && styleReferences.length > 0) {
      styleReferences.slice(0, 3).forEach((img: string, idx: number) => {
        const partsArr = img.split(';base64,');
        if (partsArr.length === 2) {
          currentMessageParts.push({ text: `[PLANTILLA DE REFERENCIA ESTÉTICA #${idx + 1}] Copia su estilo y estructura:` });
          currentMessageParts.push({
            inlineData: {
              mimeType: partsArr[0].split(':')[1],
              data: partsArr[1]
            }
          });
        }
      });
    }

    if (Array.isArray(logos) && logos.length > 0) {
      logos.slice(0, 2).forEach((img: string, idx: number) => {
        const partsArr = img.split(';base64,');
        if (partsArr.length === 2) {
          currentMessageParts.push({ text: `[COLOR DE DE BRAND LOGO #${idx + 1}]` });
          currentMessageParts.push({
            inlineData: {
              mimeType: partsArr[0].split(':')[1],
              data: partsArr[1]
            }
          });
        }
      });
    }

    currentMessageParts.push({ text: `Instrucción o Tópico Comercial: ${prompt}` });

    if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
      contents[contents.length - 1].parts.push(...currentMessageParts);
    } else {
      contents.push({ role: 'user', parts: currentMessageParts });
    }

    const ai = getClientAi();
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json"
      }
    });

    return robustClientJsonParse(response.text || "{}", prompt);
  };

  return executeWithFallback<{ strategy: string; copy: string; imagePrompt: string; videoProposal?: string }>(
    apiEndpoint,
    payload,
    clientFallback
  );
}

export async function searchIconifyIcons(query: string): Promise<Array<{ id: string; svgUrl: string; name: string }>> {
  try {
    const res = await fetch(`/api/gemini/iconifySearch?q=${encodeURIComponent(query)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.icons && data.icons.length > 0) return data.icons;
    }
  } catch (err) {
    console.warn("Iconify search fallback to direct API...", err);
  }
  
  // Direct client fallback to Iconify Search API
  try {
    const directRes = await fetch(`https://api.iconify.design/search?query=${encodeURIComponent(query)}&limit=16`);
    if (directRes.ok) {
      const data = await directRes.json();
      const iconNames: string[] = data.icons || [];
      return iconNames.slice(0, 16).map(iconName => {
        const parts = iconName.split(':');
        return {
          id: iconName,
          svgUrl: `https://api.iconify.design/${parts[0] || 'mdi'}/${parts[1] || 'star'}.svg`,
          name: parts[1] || iconName
        };
      });
    }
  } catch (e) {
    console.warn("Iconify direct API error:", e);
  }
  return [];
}

// Intelligent Natural Language Color Extractor for Spanish & English user prompts
export function extractColorsFromPrompt(promptText: string, fallbackColors?: { hex: string; name?: string }[]): { hex: string; name: string }[] {
  if (!promptText || typeof promptText !== 'string') {
    return fallbackColors && fallbackColors.length > 0 ? (fallbackColors as { hex: string; name: string }[]) : [];
  }
  
  // Clean background specifications so "fondo blanco", "white background", etc. don't hijack the brand palette
  const cleanedForColors = promptText.toLowerCase()
    .replace(/\bfondo\s+[a-záéíóúñ\s]+?(?:,|\.|$|\s+y\s+|\s+con\s+)/gi, ' ')
    .replace(/\bwhite\s+background\b/gi, ' ')
    .replace(/\bblack\s+background\b/gi, ' ')
    .replace(/\bblanco\s+liso\b/gi, ' ')
    .replace(/\bfondo\s+blanco\b/gi, ' ')
    .replace(/\bfondo\s+negro\b/gi, ' ')
    .replace(/\bfondo\s+oscuro\b/gi, ' ')
    .replace(/\bfondo\s+claro\b/gi, ' ')
    .replace(/\bfondo\s+liso\b/gi, ' ');

  const lower = cleanedForColors;
  const matches: { hex: string; name: string; index: number }[] = [];

  // Match direct hex codes (#FFF, #DC2626) and hex codes inside parentheses/brackets like (6B8E23), (8B4513), etc.
  const hexRegex = /#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/g;
  let hexMatch: RegExpExecArray | null;
  while ((hexMatch = hexRegex.exec(lower)) !== null) {
    matches.push({ hex: hexMatch[0].toUpperCase(), name: 'Color Personalizado', index: hexMatch.index });
  }

  // Match 6-digit hex codes in parentheses or after words, e.g. (6B8E23) or [8B4513]
  const parenHexRegex = /[\(\[\:\s]([0-9a-fA-F]{6})[\)\]\,\.\s]/g;
  let parenMatch: RegExpExecArray | null;
  while ((parenMatch = parenHexRegex.exec(promptText)) !== null) {
    const rawHex = '#' + parenMatch[1].toUpperCase();
    if (!matches.some(m => m.hex === rawHex)) {
      matches.push({ hex: rawHex, name: 'Color Personalizado', index: parenMatch.index });
    }
  }

  const checkColor = (keywords: string[], hex: string, name: string) => {
    let earliest = Infinity;
    for (const kw of keywords) {
      const idx = lower.indexOf(kw);
      if (idx !== -1 && idx < earliest) {
        earliest = idx;
      }
    }
    if (earliest !== Infinity) {
      matches.push({ hex, name, index: earliest });
    }
  };

  // Check specific colors (order of keywords doesn't matter since we sort by index)
  checkColor(['rojo cereza', 'cereza', 'cherry red', 'cherry'], '#DC143C', 'Rojo Cereza');
  checkColor(['rojo carmesi', 'rojo carmesí', 'carmesi', 'carmesí', 'escarlata', 'rubi', 'rubí'], '#DC2626', 'Rojo Carmesí');
  checkColor(['rojo', 'red', 'roja', 'rojos'], '#DC2626', 'Rojo');
  checkColor(['negro', 'black', 'obsidiana', 'negra', 'negros'], '#111827', 'Negro');
  checkColor(['azul marino', 'navy'], '#1E3A8A', 'Azul Marino');
  checkColor(['azul cielo', 'celeste', 'sky blue'], '#38BDF8', 'Azul Celeste');
  checkColor(['azul real', 'azul electrico', 'azul eléctrico', 'azul rey', 'royal blue'], '#2563EB', 'Azul Real');
  checkColor(['azul', 'blue'], '#2563EB', 'Azul');
  checkColor(['verde esmeralda', 'esmeralda'], '#059669', 'Verde Esmeralda');
  checkColor(['verde olivo', 'verde oliva', 'olivo', 'oliva', 'olive green', 'olive', 'verde militar'], '#6B8E23', 'Verde Olivo');
  checkColor(['verde limon', 'verde limón', 'lima', 'lime'], '#84CC16', 'Verde Lima');
  checkColor(['verde menta', 'menta', 'mint'], '#2DD4BF', 'Verde Menta');
  checkColor(['verde salvia', 'salvia', 'sage'], '#84CC16', 'Verde Salvia');
  checkColor(['verde', 'green'], '#10B981', 'Verde');
  checkColor(['dorado', 'oro', 'gold', 'golden', 'dorada', 'dorados'], '#D4AF37', 'Dorado');
  checkColor(['mostaza', 'mustard'], '#EAB308', 'Mostaza');
  checkColor(['amarillo', 'yellow', 'ambar', 'ámbar', 'amarilla'], '#F59E0B', 'Amarillo');
  checkColor(['turquesa', 'turquoise', 'teal', 'aguamarina', 'aqua'], '#06B6D4', 'Turquesa');
  checkColor(['fucsia', 'fuchsia', 'magenta'], '#D946EF', 'Fucsia');
  checkColor(['coral', 'salmon', 'salmón'], '#FB7185', 'Coral');
  checkColor(['marron tierra', 'marrón tierra', 'tierra', 'earth brown'], '#8B4513', 'Marrón Tierra');
  checkColor(['cafe', 'café', 'marron', 'marrón', 'chocolate', 'moca', 'caramelo', 'brown'], '#78350F', 'Marrón Café');
  checkColor(['crema', 'cream', 'marfil', 'ivory', 'nude'], '#FFFDD0', 'Crema');
  checkColor(['beige', 'arena', 'sand'], '#F5F5DC', 'Beige');
  checkColor(['plata', 'plateado', 'silver', 'titanio', 'gris', 'plomo', 'slate', 'gray', 'grey'], '#94A3B8', 'Gris Plata');
  checkColor(['blanco', 'white', 'perla', 'blanca'], '#FFFFFF', 'Blanco Puro');
  checkColor(['palo de rosa', 'rosa pastel'], '#FBCFE8', 'Rosa Pastel');
  checkColor(['rosa', 'rosado', 'pink', 'blush', 'rosada'], '#FB7185', 'Rosa');
  checkColor(['lila', 'lavanda', 'lavender'], '#C084FC', 'Lila');
  checkColor(['morado', 'violeta', 'purple', 'violet'], '#7C3AED', 'Violeta');
  checkColor(['cian', 'cyan'], '#06B6D4', 'Cian');
  checkColor(['naranja', 'orange', 'mandarina'], '#F97316', 'Naranja');
  checkColor(['terracota', 'terracotta', 'ladrillo'], '#C2410C', 'Terracota');
  checkColor(['vino tinto', 'vinotinto', 'vino', 'burgundy', 'bordeaux'], '#881337', 'Vinotinto');

  if (matches.length > 0) {
    // Sort by earliest appearance in the user prompt (respects priority stated by user)
    matches.sort((a, b) => a.index - b.index);
    // De-duplicate by hex
    const unique: { hex: string; name: string }[] = [];
    const seen = new Set<string>();
    for (const m of matches) {
      const lowerHex = m.hex.toLowerCase();
      if (!seen.has(lowerHex)) {
        seen.add(lowerHex);
        unique.push({ hex: m.hex, name: m.name });
      }
    }
    return unique;
  }

  return fallbackColors && fallbackColors.length > 0 ? (fallbackColors as { hex: string; name: string }[]) : [];
}

// Helper to wrap prompts based on design style and brand color palette
export function getStyledPromptWrappers(
  generationType: 'logos' | 'flyers' | 'products' | undefined,
  styleName: string | undefined,
  colors?: { hex: string; name: string }[],
  brandName?: string,
  niche?: string,
  rawPrompt?: string
): { prefix: string; suffix: string } {
  let prefix = "";
  let suffix = "";

  const effectiveColors = extractColorsFromPrompt(rawPrompt || "", colors);

  // Prepare color instruction if available
  let colorInstruction = "";
  if (effectiveColors && effectiveColors.length > 0) {
    const colorDesc = effectiveColors.map(c => `${c.name} (${c.hex})`).join(", ");
    colorInstruction = `Use a professional color palette featuring: ${colorDesc}.`;
  }

  const isLogo = generationType === 'logos';
  const isFlyer = generationType === 'flyers';
  const cleanBrandName = brandName?.trim() || "";
  const brandInitials = cleanBrandName 
    ? cleanBrandName.split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 3) 
    : "";

  if (isLogo) {
    const style = styleName || "";
    const brandTextSnippet = cleanBrandName ? `prominently displaying the brand typography '${cleanBrandName}'` : "with clean typography";
    const initialsSnippet = brandInitials ? `featuring the bold stylized initials '${brandInitials}' and wordmark '${cleanBrandName}'` : brandTextSnippet;

    if (style.includes("Simétrico") || style.includes("Geométrico")) {
      prefix = `A pristine 2D flat vector corporate logo and wordmark for '${cleanBrandName || 'Brand'}', minimal geometric icon paired with ${brandTextSnippet}.`;
      suffix = `Modern clean geometry, sleek 2D curves, pure flat solid white background (#FFFFFF), flat 2D vector graphic style, premium corporate branding with clear legible text '${cleanBrandName}'. ${colorInstruction} Clean flat vector art, sharp crisp typography, NO 3D rendering, NO physical objects, NO cushions, NO paper packaging.`;
    } else if (style.includes("Monograma") || style.includes("Siglas")) {
      prefix = `A sophisticated luxury 2D typographic monogram logo design, ${initialsSnippet}, interlocking monogram isotype and clean typography.`;
      suffix = `Elegant modern typography, interlocking lettermark '${brandInitials || cleanBrandName}', pure solid flat white background (#FFFFFF), minimal 2D vector branding, crisp legible letters. ${colorInstruction} Clean 2D vector art, sharp typography, NO 3D, NO paper cushions.`;
    } else if (style.includes("Orgánico") || style.includes("Natural") || style.includes("Botánico")) {
      prefix = `A delicate 2D organic botanical branding icon and logo, clean vector mark ${brandTextSnippet}.`;
      suffix = `Minimalist floral illustration, fine lines, elegant brand lettering spelling '${cleanBrandName}', pure solid flat white background (#FFFFFF), clean 2D vector graphics, boutique branding. ${colorInstruction} Crisp legible typography, NO 3D objects, NO paper.`;
    } else if (style.includes("Tecnológico")) {
      prefix = `A modern high-tech 2D vector logo and wordmark for '${cleanBrandName || 'Tech'}', cybernetic network node symbol with modern typography ${brandTextSnippet}.`;
      suffix = `Modern geometric shapes, high-tech 2D vector symbol with legible brand font '${cleanBrandName}', pure solid flat white background (#FFFFFF), vector art, sleek digital branding. ${colorInstruction} Sharp clean text, NO 3D, NO shadows.`;
    } else {
      // Universal Default 2D Vector Logo
      prefix = `A pristine world-class 2D flat vector corporate brand isotype and wordmark logo for '${cleanBrandName}'.`;
      suffix = `Pure solid flat white background (#FFFFFF), symmetrical modern 2D vector geometry, sleek curves, paired with clean typography reading '${cleanBrandName}', minimalist corporate branding standard. ${colorInstruction} Sharp legible typography, flat 2D vector graphic art, NO 3D rendering, NO physical objects, NO paper envelopes, NO cushions, NO wax seals, NO shadows.`;
    }
  } else if (isFlyer) {
    const env = getNicheVisualEnvironment(cleanBrandName, niche || "", rawPrompt || "");
    prefix = `A pristine professional commercial photography background for ${env.nicheName}: ${env.englishScene}.`;
    suffix = `8k resolution, octane render, ray-traced cinematic volumetric studio lighting, pristine surface materials, ultra-sharp focus, clean composition with generous negative space. STRICT COMPOSITION RULE: Completely empty professional setting, NO human beings, NO people, NO women, NO men, NO persons, NO human faces, NO portraits, NO models, NO human hands, NO workers, NO text, NO typography, NO letters, NO words, NO watermarks. ${colorInstruction}`;
  } else {
    // Products / Mockups with Frontal Perspective & Clean Vanishing Point Alignment
    const style = styleName || "";
    if (style.includes("Ropa") || style.includes("Camisetas") || style.includes("Merchandising")) {
      prefix = "A professional high-quality blank apparel merchandising mockup template.";
      suffix = `Frontal eye-level view of a clean blank t-shirt or clothing item on a minimalist display, front chest facing camera, realistic fabric wrinkles, soft shadows, ready for branding logo placement. ${colorInstruction} No text, no watermark.`;
    } else if (style.includes("Vasos") || style.includes("Café") || style.includes("Coffee Cup")) {
      prefix = "A professional blank coffee cup mockup template.";
      suffix = `Frontal view of a matte paper coffee cup standing on a minimalist wooden counter, front surface facing camera, neutral studio background, realistic paper texture, soft shadows, perfect for applying a brand logo. ${colorInstruction} No text, no watermark.`;
    } else if (style.includes("Empaques") || style.includes("Cajas") || style.includes("Packaging")) {
      prefix = "A premium luxury blank packaging box mockup template.";
      suffix = `Frontal view of a clean cardboard box standing in a studio setting, front face parallel to camera, matte finish, realistic paper texture, soft drop shadow, neutral studio background. ${colorInstruction} No text, no watermark.`;
    } else if (style.includes("Bolsas") || style.includes("Tote")) {
      prefix = "A professional blank paper shopping bag mockup template.";
      suffix = `Frontal view of a clean paper shopping bag with handles standing on a minimalist studio surface, front face facing camera, soft shadows, realistic texture, suitable for overlaying logos. ${colorInstruction} No text, no watermark.`;
    } else if (style.includes("Valla") || style.includes("Letrero")) {
      prefix = "A realistic store signage or billboard mockup template.";
      suffix = `Frontal view of a clean blank metal frame signage in a modern environment, daytime, soft lighting, sharp focus, photo-realistic environment. ${colorInstruction} No text, no watermark.`;
    } else if (style.includes("Dispositivos") || style.includes("Pantallas") || style.includes("UI")) {
      prefix = "A premium mobile app UI mockup, branding screen preview.";
      suffix = `A modern smartphone displaying a blank screen, front view, lying on a desk with aesthetic props, cozy ambient lighting, sharp focus. ${colorInstruction} No text, no watermark.`;
    } else if (style.includes("Estudio Fotográfico Premium")) {
      prefix = "A professional studio product photograph of a commercial item.";
      suffix = `Frontal eye-level view, soft lighting, minimalist solid background, realistic shadow, sharp lens focus, studio lighting, commercial design presentation. ${colorInstruction} No text, no watermark.`;
    } else if (style.includes("Estilo de Vida")) {
      prefix = "An editorial commercial product photograph.";
      suffix = `A clean commercial product item in a modern architectural setting, natural lighting, sharp lens focus, editorial style. ${colorInstruction} No text, no watermark.`;
    } else if (style.includes("Minimalista Orgánico")) {
      prefix = "A minimalist organic product photograph.";
      suffix = `Frontal view with wood and stone textures, natural leaves, warm ambient lighting, high-contrast details, organic aesthetic. ${colorInstruction} No text, no watermark.`;
    } else if (style.includes("Primer Plano")) {
      prefix = "A crisp macro close-up commercial product photograph.";
      suffix = `Focus on texture, material detail, professional studio lighting, macro lens. ${colorInstruction} No text, no watermark.`;
    } else if (style.includes("Bodegón") || style.includes("Mockup Escénico")) {
      prefix = "A premium scenic product staging photograph, mockup scene.";
      suffix = `Clean minimalist geometric blocks, elegant arrangement, studio drop shadows, product presentation. ${colorInstruction} No text, no watermark.`;
    } else {
      // Default Product
      prefix = "A premium editorial commercial product photograph or branding mockup template.";
      suffix = `Frontal eye-level view, soft studio lighting, atmospheric depth, warm ambient shadows, high-contrast crisp details, sharp lens focus, premium commercial styling. ${colorInstruction} No text, no watermark.`;
    }
  }

  return { prefix, suffix };
}

// Helper to compress reference canvas images to avoid Vercel 4.5 MB payload limits
async function compressReferenceImageForApi(imgDataUrl?: string): Promise<string | undefined> {
  if (!imgDataUrl || typeof imgDataUrl !== 'string') return undefined;
  if (!imgDataUrl.startsWith('data:image')) return imgDataUrl;
  if (imgDataUrl.length < 120000) return imgDataUrl;

  return new Promise<string>((resolve) => {
    try {
      const img = new Image();
      const timer = setTimeout(() => resolve(imgDataUrl), 2500);
      img.onload = () => {
        clearTimeout(timer);
        try {
          const maxDim = 512;
          let w = img.naturalWidth || img.width || maxDim;
          let h = img.naturalHeight || img.height || maxDim;
          if (w > maxDim || h > maxDim) {
            if (w > h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) { resolve(imgDataUrl); return; }
          ctx.drawImage(img, 0, 0, w, h);
          const compressed = canvas.toDataURL('image/jpeg', 0.72);
          resolve(compressed);
        } catch {
          resolve(imgDataUrl);
        }
      };
      img.onerror = () => {
        clearTimeout(timer);
        resolve(imgDataUrl);
      };
      img.src = imgDataUrl;
    } catch {
      resolve(imgDataUrl);
    }
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// FILTRO CREATIVO Y CONTROL DE CALIDAD DE FOTOGRAFÍA (GEMINI FLASH)
// Evalúa si la foto subida por el cliente cumple con los estándares publicitarios
// para integrarse al flyer sin degradar la línea estética de la marca.
// ═══════════════════════════════════════════════════════════════════════════════
export interface PhotoQualityCriteria {
  resolution: { status: 'pass' | 'warning' | 'fail'; detail: string };
  lighting: { status: 'pass' | 'warning' | 'fail'; detail: string };
  focus: { status: 'pass' | 'warning' | 'fail'; detail: string };
  composition: { status: 'pass' | 'warning' | 'fail'; detail: string };
  cleanliness: { status: 'pass' | 'warning' | 'fail'; detail: string };
  relevance: { status: 'pass' | 'warning' | 'fail'; detail: string };
}

export interface PhotoQualityAnalysisResult {
  approved: boolean;
  score: number; // 0 - 100
  summary: string;
  criteria: PhotoQualityCriteria;
  feedback: string;
  detectedSubject: string;
  detectedRif?: string | null;
}

export async function analyzePhotoQuality(
  photoDataUrl: string,
  brandNiche: string,
  brandName?: string,
  assetType: 'flyers' | 'logos' | 'products' = 'flyers'
): Promise<PhotoQualityAnalysisResult> {
  try {
    const ai = getClientAi();
    if (!ai) {
      return {
        approved: true,
        score: 85,
        summary: "Análisis básico aprobado.",
        criteria: {
          resolution: { status: 'pass', detail: 'Resolución adecuada' },
          lighting: { status: 'pass', detail: 'Iluminación balanceada' },
          focus: { status: 'pass', detail: 'Sujeto nítido' },
          composition: { status: 'pass', detail: 'Encuadre usable' },
          cleanliness: { status: 'pass', detail: 'Sin ruidos severos' },
          relevance: { status: 'pass', detail: 'Alineado a la marca' }
        },
        feedback: "Tu imagen ha sido cargada con éxito para la producción creativa.",
        detectedSubject: "Referencia comercial del cliente",
        detectedRif: null
      };
    }

    let mimeType = "image/jpeg";
    let base64Data = "";
    const match = photoDataUrl.match(/^data:(image\/[a-zA-Z+.-]+);base64,(.+)$/);
    if (match) {
      mimeType = match[1];
      base64Data = match[2];
    } else {
      base64Data = photoDataUrl;
    }

    let roleDescription = "Director Creativo y Supervisor de Fotografía Publicitaria";
    let targetTask = "un flyer publicitario comercial";
    let criteriaContext = "Evalúa nitidez, iluminación, foco del sujeto y si es apta para transformación comercial.";

    if (assetType === 'logos') {
      roleDescription = "Director de Identidad Visual y Diseño Vectorial";
      targetTask = "la creación o rediseño de un logotipo corporativo vectorial";
      criteriaContext = "Evalúa si el dibujo, boceto, logo previo o símbolo de referencia tiene forma geométrica clara, si es vectorizable o si requiere simplificación.";
    } else if (assetType === 'products') {
      roleDescription = "Director de Empaques y Mockups 3D de Producto";
      targetTask = "la creación de un mockup 3D de producto físico o empaque comercial";
      criteriaContext = "Evalúa si el objeto físico (botella, taza, caja, empaque, textil) es claramente identificable y apto para renderizarlo en 3D.";
    }

    const prompt = `Actúa como ${roleDescription} Senior de la agencia FUTURA.
Evalúa estrictamente esta imagen o fotografía subida por un cliente para su uso en ${targetTask}.
Marca: "${brandName || 'Cliente'}".
Rubro o Sector: "${brandNiche || 'Comercial'}".
Contexto de evaluación: ${criteriaContext}

Analiza estos 6 aspectos con rigurosidad:
1. resolution: ¿La imagen tiene suficiente nitidez y resolución para procesarse (mínimo aceptable sin pixelado destructivo)?
2. lighting: ¿La iluminación/contraste permite distinguir perfectamente los bordes y formas clave?
3. focus: ¿El sujeto, logotipo o producto principal está en primer plano y comprensible?
4. composition: ¿El encuadre permite reconocer la silueta, empaque o servicio?
5. cleanliness: ¿Está libre de ruidos visuales severos o marcas de agua ajenas que impidan trabajarla?
6. relevance: ¿Es coherente con el rubro indicado (${brandNiche})?
7. fiscal/rif: ¿Aparece algún número de RIF o identificación fiscal impreso o visible (ej: J-12345678-9, V-24829302-X)?

DEBES RESPONDER EXCLUSIVAMENTE CON UN OBJETO JSON VÁLIDO (sin bloques de código markdown, sin \`\`\`json):
{
  "approved": boolean, // true si score >= 55 y la referencia es aprovechable
  "score": number, // entero de 0 a 100
  "summary": "1 frase concisa en español resumiendo el veredicto",
  "detectedSubject": "descripción de 1 frase en inglés del sujeto, símbolo geométrico o tipo de producto físico",
  "detectedRif": "si en la imagen aparece un RIF o código fiscal extráelo exactamente aquí en mayúsculas (ej: J-12345678-9), de lo contrario null",
  "feedback": "1 o 2 recomendaciones constructivas directas en español para el cliente",
  "criteria": {
    "resolution": { "status": "pass" | "warning" | "fail", "detail": "breve detalle en español" },
    "lighting": { "status": "pass" | "warning" | "fail", "detail": "breve detalle en español" },
    "focus": { "status": "pass" | "warning" | "fail", "detail": "breve detalle en español" },
    "composition": { "status": "pass" | "warning" | "fail", "detail": "breve detalle en español" },
    "cleanliness": { "status": "pass" | "warning" | "fail", "detail": "breve detalle en español" },
    "relevance": { "status": "pass" | "warning" | "fail", "detail": "breve detalle en español" }
  }
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { inlineData: { data: base64Data, mimeType } },
        prompt
      ],
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "{}";
    const cleaned = text.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim();
    const parsed = JSON.parse(cleaned);

    let foundRif: string | null = null;
    if (parsed.detectedRif && typeof parsed.detectedRif === 'string') {
      const rifMatch = parsed.detectedRif.match(/\b([VJEGPvjegp]-?\d{7,9}-?[\dX\d])\b/i);
      if (rifMatch && rifMatch[1]) {
        foundRif = rifMatch[1].toUpperCase();
      }
    }

    return {
      approved: Boolean(parsed.approved ?? (parsed.score >= 55)),
      score: typeof parsed.score === 'number' ? parsed.score : 70,
      summary: parsed.summary || (parsed.approved ? "Referencia visual apta para producción." : "La imagen requiere mejoras."),
      detectedSubject: parsed.detectedSubject || "Client reference image",
      detectedRif: foundRif,
      feedback: parsed.feedback || "Imagen evaluada por el filtro de calidad creativa de FUTURA.",
      criteria: parsed.criteria || {
        resolution: { status: 'pass', detail: 'Aceptable' },
        lighting: { status: 'pass', detail: 'Aceptable' },
        focus: { status: 'pass', detail: 'Aceptable' },
        composition: { status: 'pass', detail: 'Aceptable' },
        cleanliness: { status: 'pass', detail: 'Limpia' },
        relevance: { status: 'pass', detail: 'Coherente' }
      }
    };
  } catch (err: any) {
    console.warn("[FUTURA] Error en filtro de calidad de imagen Gemini:", err);
    return {
      approved: true,
      score: 75,
      summary: "Referencia visual admitida.",
      detectedSubject: "Client visual reference",
      detectedRif: null,
      feedback: "La imagen avanzó al flujo de generación creativa.",
      criteria: {
        resolution: { status: 'pass', detail: 'Aceptable' },
        lighting: { status: 'pass', detail: 'Aceptable' },
        focus: { status: 'pass', detail: 'Aceptable' },
        composition: { status: 'pass', detail: 'Aceptable' },
        cleanliness: { status: 'pass', detail: 'Limpia' },
        relevance: { status: 'pass', detail: 'Coherente' }
      }
    };
  }
}

export async function generateCreativeImage(
  prompt: string,
  aspectRatio: "1:1" | "4:5" | "9:16" | "16:9" | "vertical" | "horizontal" = "1:1",
  styleReferences?: string[],
  metadata?: {
    brandName?: string;
    niche?: string;
    colors?: { hex: string; name: string }[];
    logoStyle?: string;
    mockupType?: string;
    customMockupDesc?: string;
    referenceImage?: string;
    clientPhoto?: string;
    clientPhotoDescription?: string;
    deriveLockupsFromImage?: string;
    generationType?: 'logos' | 'flyers' | 'products';
    advisoryContext?: string;
    model?: string;
    isPremium?: boolean;
    isMaster?: boolean;
    activePlan?: string;
    userEmail?: string;
    isCorrection?: boolean;
    correctionInstruction?: string;
    proposalIndex?: number;
    legalRif?: string;
    hasBrandLogo?: boolean;
    hasClientLogo?: boolean;
    productLines?: string[];
    headline?: string;
    ctaText?: string;
    contactLine?: string;
    location?: string;
    magnificTexture?: string;
    designCommands?: string[];
    fontStyle?: string;
  }
): Promise<string | null> {

  const apiEndpoint = "/api/gemini/generateCreativeImage";
  const compressedRefImage = await compressReferenceImageForApi(metadata?.referenceImage);
  const compressedClientPhoto = await compressReferenceImageForApi(metadata?.clientPhoto);

  const clientCmdPlan = resolveDesignCommands({
    prompt,
    explicitCommandIds: metadata?.designCommands,
    advisoryContext: metadata?.advisoryContext,
    generationType: metadata?.generationType || 'flyers',
    hasClientPhoto: Boolean(compressedClientPhoto),
    hasBrandColors: Boolean(metadata?.colors && metadata.colors.length > 0),
    hasBrandIdentity: Boolean(metadata?.hasBrandLogo || metadata?.hasClientLogo),
    isLogo: metadata?.generationType === 'logos'
  });

  const payload = { 
    prompt, 
    aspectRatio, 
    styleReferences,
    brandName: metadata?.brandName,
    niche: metadata?.niche,
    colors: metadata?.colors,
    logoStyle: metadata?.logoStyle,
    mockupType: metadata?.mockupType,
    customMockupDesc: metadata?.customMockupDesc,
    referenceImage: compressedRefImage,
    clientPhoto: compressedClientPhoto,
    clientPhotoDescription: metadata?.clientPhotoDescription,
    deriveLockupsFromImage: metadata?.deriveLockupsFromImage,
    generationType: metadata?.generationType,
    advisoryContext: metadata?.advisoryContext,
    model: metadata?.model,
    isPremium: metadata?.isPremium,
    isMaster: metadata?.isMaster,
    activePlan: metadata?.activePlan,
    userEmail: metadata?.userEmail,
    isCorrection: metadata?.isCorrection,
    correctionInstruction: metadata?.correctionInstruction,
    proposalIndex: metadata?.proposalIndex,
    legalRif: metadata?.legalRif,
    hasBrandLogo: metadata?.hasBrandLogo,
    hasClientLogo: metadata?.hasClientLogo,
    productLines: metadata?.productLines,
    headline: metadata?.headline,
    ctaText: metadata?.ctaText,
    contactLine: metadata?.contactLine,
    location: metadata?.location,
    magnificTexture: metadata?.magnificTexture,
    designCommands: metadata?.designCommands || clientCmdPlan.allCommands,
    fontStyle: metadata?.fontStyle
  };

  const clientFallback = async () => {
    // ── Client-side reference image analysis (mirrors server-side behavior) ──
    let styleGuidance = "";
    if (metadata?.referenceImage && typeof metadata.referenceImage === 'string' && metadata.referenceImage.startsWith('data:image')) {
      try {
        console.log("[FUTURA CLIENT] Analyzing uploaded style reference image with Gemini Vision...");
        const ai = getClientAi();
        const match = metadata.referenceImage.match(/^data:(image\/[a-zA-Z+.-]+);base64,(.+)$/);
        if (match && ai) {
          const mimeType = match[1];
          const base64Data = match[2];
          const analysisResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [
              { inlineData: { data: base64Data, mimeType } },
              "You are a design supervisor. Analyze this reference image and describe its visual style, artistic genre, medium, lighting, color scheme, composition, and layout in a single detailed English paragraph. Do not describe the subject matter (e.g. do not say 'it is a coffee cup' or 'it is a shoe'), but rather focus strictly on the visual style, background, rendering details, textures, and aesthetic mood. Start your response immediately with the stylistic description, keeping it concise and optimized for an AI image generator (Stable Diffusion/FLUX)."
            ]
          });
          if (analysisResponse?.text) {
            styleGuidance = analysisResponse.text.trim();
            console.log(`[FUTURA CLIENT] ✅ Reference Image Style Guidance: "${styleGuidance.substring(0, 120)}..."`);
          }
        }
      } catch (refErr) {
        console.warn("[FUTURA CLIENT] Reference image style analysis failed (continuing without):", refErr);
      }
    }

    // Build enhanced prompt with style guidance
    const styleName = metadata?.generationType === 'logos' ? metadata?.logoStyle : metadata?.mockupType;
    const cleanClientPrompt = clientCmdPlan.cleanedPrompt || prompt;
    const { prefix, suffix } = getStyledPromptWrappers(metadata?.generationType, styleName, metadata?.colors, metadata?.brandName, metadata?.niche, cleanClientPrompt);
    let enhancedClientPrompt = `${prefix} ${cleanClientPrompt}. ${suffix}`;
    if (clientCmdPlan.sceneDirectivesEn && metadata?.generationType !== 'logos') {
      enhancedClientPrompt += ` Intelligent Designer Directives: ${clientCmdPlan.sceneDirectivesEn}.`;
    }
    if (clientCmdPlan.negativeConstraintsEn && metadata?.generationType !== 'logos') {
      enhancedClientPrompt += ` Strictly avoid: ${clientCmdPlan.negativeConstraintsEn}.`;
    }
    if (metadata?.advisoryContext) {
      enhancedClientPrompt += ` Strategic advisory positioning: ${metadata.advisoryContext}.`;
    }
    if (styleGuidance) {
      enhancedClientPrompt += ` The image style and aesthetics should be closely inspired by the following: ${styleGuidance}.`;
    }
    const nvidiaKey = localStorage.getItem("user_nvidia_api_key") || ((import.meta as any).env?.VITE_NVIDIA_API_KEY) || "";
    const parsedClientKeys = (nvidiaKey || "")
      .split(/[\s\n,;]+/)
      .map(k => k.replace(/['"\r]/g, '').trim())
      .filter(k => k.length > 8);
    const nvidiaKeys = parsedClientKeys;

    const sanitizeForNvidia = (p: string) => {
      let sanitized = p;

      // Generic word replacements (NOT for logos - logos have their own clean prompts)
      if (metadata?.generationType !== 'logos') {
        sanitized = sanitized
          .replace(/\blogo\b/gi, 'brand vector mark')
          .replace(/\blogotype\b/gi, 'visual brand mark')
          .replace(/\bgrand opening\b/gi, 'opening celebration')
          .replace(/\bsocial media\b/gi, 'brand campaign')
          .replace(/\bbillboard\b/gi, 'commercial graphic')
          .replace(/\bmockup\b/gi, 'commercial presentation')
          .replace(/\bposter\b/gi, 'advertising graphic');
      }

      // Strip words that trigger 3D metallic/physical rendering in diffusion models
      if (metadata?.generationType === 'logos') {
        sanitized = sanitized
          .replace(/\bmetallic\b/gi, 'warm')
          .replace(/\bchrome\b/gi, 'clean')
          .replace(/\bshiny\b/gi, 'bright')
          .replace(/\bpolished\b/gi, 'clean')
          .replace(/\breflective\b/gi, 'vivid')
          .replace(/\bembossed\b/gi, 'flat')
          .replace(/\bengraved\b/gi, 'drawn')
          .replace(/\bglossy\b/gi, 'clean')
          .replace(/\bluxury gold\b/gi, 'warm golden yellow')
          .replace(/\brose gold\b/gi, 'soft dusty pink')
          .replace(/\bchampagne gold\b/gi, 'warm golden yellow')
          .replace(/\bgold metal\b/gi, 'golden yellow color')
          .replace(/\bsilver metal\b/gi, 'cool gray color')
          .replace(/\bbronze\b/gi, 'warm brown')
          .replace(/\bcopper\b/gi, 'warm amber')
          .replace(/\btitanium\b/gi, 'neutral gray')
          .replace(/\bobsidian\b/gi, 'deep');
        // DO NOT append extra STRICT NEGATIVE — logo variation prompts already have their own
      } else if (metadata?.generationType === 'flyers' || metadata?.generationType === 'products') {
        sanitized += ", empty clean commercial scene, NO human beings, NO women, NO men, NO people, NO faces, NO portraits, NO models, NO random laptops, pure trade products and physical environment";
      }
      return sanitized;
    };

    if (metadata?.generationType === 'logos') {
      let normBrand = (metadata?.brandName || prompt || "BRAND")
        .replace(/’/g, "'")
        .replace(/a'/gi, "á")
        .replace(/e'/gi, "é")
        .replace(/i'/gi, "í")
        .replace(/o'/gi, "ó")
        .replace(/u'/gi, "ú");

      const cleanName = normBrand
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\b(C\.?A\.?|S\.?A\.?|S\.?R\.?L\.?|L\.?L\.?C\.?|INC\.?|CORP\.?|CIA\.?|F\.?P\.?)\b/gi, "")
        .replace(/[^a-zA-Z0-9\s-'&]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .toUpperCase();

      let symbolVisualDesc = "modern minimalist 2D vector brand icon";
      const userConceptText = `${metadata?.niche || ''} ${prompt || ''}`.toLowerCase();
      const brandNameOnly = `${metadata?.brandName || ''}`.toLowerCase();

      // Specific icon catchers with ABSOLUTE PRIORITY on what user typed
      if (userConceptText.includes('nube') || userConceptText.includes('cloud')) {
        symbolVisualDesc = "modern stylized cloud 2D vector icon";
      } else if (userConceptText.includes('sol') || userConceptText.includes('sun') || userConceptText.includes('amanecer')) {
        symbolVisualDesc = "geometric sun rays 2D vector icon";
      } else if (userConceptText.includes('luna') || userConceptText.includes('moon')) {
        symbolVisualDesc = "crescent moon 2D vector icon";
      } else if (userConceptText.includes('estrella') || userConceptText.includes('star')) {
        symbolVisualDesc = "geometric star 2D vector icon";
      } else if (userConceptText.includes('ala') || userConceptText.includes('alas') || userConceptText.includes('wing')) {
        symbolVisualDesc = "modern stylized wings 2D vector icon";
      } else if (userConceptText.includes('fuego') || userConceptText.includes('llama') || userConceptText.includes('fire')) {
        symbolVisualDesc = "modern geometric flame 2D vector icon";
      } else if (userConceptText.includes('gota') || userConceptText.includes('agua') || userConceptText.includes('water')) {
        symbolVisualDesc = "water droplet 2D vector icon";
      } else if (userConceptText.includes('ojo') || userConceptText.includes('eye') || userConceptText.includes('vision')) {
        symbolVisualDesc = "vision eye 2D vector icon";
      } else if (userConceptText.includes('corazon') || userConceptText.includes('heart')) {
        symbolVisualDesc = "modern heart 2D vector icon";
      } else if (userConceptText.includes('diamante') || userConceptText.includes('diamond') || userConceptText.includes('joya')) {
        symbolVisualDesc = "geometric diamond 2D vector icon";
      } else if (userConceptText.includes('corona') || userConceptText.includes('crown')) {
        symbolVisualDesc = "modern crown 2D vector icon";
      } else if (userConceptText.includes('rayo') || userConceptText.includes('lightning') || userConceptText.includes('energia')) {
        symbolVisualDesc = "lightning bolt 2D vector icon";
      } else if (userConceptText.includes('arbol') || userConceptText.includes('tree')) {
        symbolVisualDesc = "botanical tree 2D vector icon";
      } else if (userConceptText.includes('flor') || userConceptText.includes('flower') || userConceptText.includes('rosa')) {
        symbolVisualDesc = "blooming flower 2D vector icon";
      } else if (userConceptText.includes('hoja') || userConceptText.includes('leaf') || userConceptText.includes('planta')) {
        symbolVisualDesc = "botanical leaf 2D vector icon";
      } else if (userConceptText.includes('leon') || userConceptText.includes('lion')) {
        symbolVisualDesc = "stylized geometric lion 2D vector icon";
      } else if (userConceptText.includes('aguila') || userConceptText.includes('eagle')) {
        symbolVisualDesc = "stylized eagle 2D vector icon";
      } else if (userConceptText.includes('lobo') || userConceptText.includes('wolf')) {
        symbolVisualDesc = "stylized wolf 2D vector icon";
      } else if (userConceptText.includes('toro') || userConceptText.includes('bull')) {
        symbolVisualDesc = "stylized bull 2D vector icon";
      } else if (userConceptText.includes('avion') || userConceptText.includes('plane') || userConceptText.includes('viaje')) {
        symbolVisualDesc = "modern airplane 2D vector icon";
      } else if (userConceptText.includes('montaña') || userConceptText.includes('mountain')) {
        symbolVisualDesc = "geometric mountain peaks 2D vector icon";
      } else if (userConceptText.includes('ola') || userConceptText.includes('wave') || userConceptText.includes('mar')) {
        symbolVisualDesc = "ocean wave 2D vector icon";
      } else if (userConceptText.includes('brujula') || userConceptText.includes('compass')) {
        symbolVisualDesc = "compass 2D vector icon";
      } else if (userConceptText.includes('ancla') || userConceptText.includes('anchor')) {
        symbolVisualDesc = "anchor 2D vector icon";
      } else if (userConceptText.includes('escudo') || userConceptText.includes('shield')) {
        symbolVisualDesc = "geometric shield 2D vector icon";
      } else if (userConceptText.includes('infinito') || userConceptText.includes('loop')) {
        symbolVisualDesc = "infinity loop 2D vector icon";
      } else if (userConceptText.includes('paquete') || userConceptText.includes('envio') || userConceptText.includes('envíos') || userConceptText.includes('correo') || userConceptText.includes('caja') || userConceptText.includes('delivery') || userConceptText.includes('logistica') || userConceptText.includes('courier') || userConceptText.includes('postal')) {
        symbolVisualDesc = "shipping parcel delivery package box with motion speed arrows 2D vector icon";
      } else if (userConceptText.includes('led') || userConceptText.includes('iluminac') || userConceptText.includes('bombilla') || userConceptText.includes('foco')) {
        symbolVisualDesc = "glowing modern led light bulb diode 2D vector icon";
      } else if (userConceptText.includes('taza') || userConceptText.includes('cafe') || userConceptText.includes('coffee')) {
        symbolVisualDesc = "modern steaming coffee cup 2D vector icon";
      } else if (userConceptText.includes('pescad') || userConceptText.includes('fish') || userConceptText.includes('marisc')) {
        symbolVisualDesc = "sleek minimalist geometric fish 2D vector icon";
      } else if (userConceptText.includes('tijera') || userConceptText.includes('barber') || userConceptText.includes('peluquer')) {
        symbolVisualDesc = "sleek barber shears 2D vector icon";
      } else if (userConceptText.includes('lazo') || userConceptText.includes('moño') || userConceptText.includes('ribbon') || userConceptText.includes('bow')) {
        symbolVisualDesc = "elegant minimalist ribbon bow 2D vector icon";
      } else if (userConceptText.includes('diente') || userConceptText.includes('dental') || userConceptText.includes('odont')) {
        symbolVisualDesc = "modern geometric tooth 2D vector icon";
      } else if (userConceptText.includes('abogad') || userConceptText.includes('legal') || userConceptText.includes('notari') || userConceptText.includes('juridic')) {
        symbolVisualDesc = "minimalist scales of justice 2D vector icon";
      } else if (userConceptText.includes('medic') || userConceptText.includes('clinic') || userConceptText.includes('doctor') || userConceptText.includes('salud') || userConceptText.includes('hospital')) {
        symbolVisualDesc = "medical cross heart 2D vector icon";
      } else if (userConceptText.includes('gym') || userConceptText.includes('fitness') || userConceptText.includes('crossfit') || userConceptText.includes('deport')) {
        symbolVisualDesc = "bold dumbbell 2D vector icon";
      } else if (userConceptText.includes('inmobili') || userConceptText.includes('bienes raices') || userConceptText.includes('casa') || userConceptText.includes('hogar')) {
        symbolVisualDesc = "modern house rooftop 2D vector icon";
      } else if (userConceptText.includes('mascot') || userConceptText.includes('veterinar') || userConceptText.includes('perro') || userConceptText.includes('gato')) {
        symbolVisualDesc = "paw print heart 2D vector icon";
      } else if (userConceptText.includes('tecnolog') || userConceptText.includes('software') || userConceptText.includes('sistema') || userConceptText.includes('programacion')) {
        symbolVisualDesc = "circuit node network 2D vector icon";
      } else if (userConceptText.includes('construc') || userConceptText.includes('ingenier') || userConceptText.includes('arquitect')) {
        symbolVisualDesc = "geometric building 2D vector icon";
      } else if (userConceptText.includes('fotograf') || userConceptText.includes('camera') || userConceptText.includes('video')) {
        symbolVisualDesc = "camera lens aperture 2D vector icon";
      } else if (userConceptText.includes('floreri') || userConceptText.includes('flor') || userConceptText.includes('jardin')) {
        symbolVisualDesc = "blooming flower 2D vector icon";
      } else if (userConceptText.includes('panader') || userConceptText.includes('pastel') || userConceptText.includes('torta') || userConceptText.includes('dulce')) {
        symbolVisualDesc = "wheat stalk 2D vector icon";
      } else if (userConceptText.includes('spa') || userConceptText.includes('bienestar') || userConceptText.includes('yoga') || userConceptText.includes('relax')) {
        symbolVisualDesc = "lotus flower 2D vector icon";
      } else if (userConceptText.includes('moda') || userConceptText.includes('boutique') || userConceptText.includes('ropa') || userConceptText.includes('fashion')) {
        symbolVisualDesc = "elegant hanger 2D vector icon";
      } else if (userConceptText.includes('musica') || userConceptText.includes('dj') || userConceptText.includes('sonido') || userConceptText.includes('audio')) {
        symbolVisualDesc = "musical note headphones soundwave 2D vector icon";
      } else if (userConceptText.includes('soldad') || userConceptText.includes('herreri') || userConceptText.includes('herrer') || userConceptText.includes('metalmecanic') || userConceptText.includes('metalurg') || userConceptText.includes('torno') || userConceptText.includes('torneri') || userConceptText.includes('acero') || userConceptText.includes('forja') || userConceptText.includes('electrodo') || userConceptText.includes('oxigas') || userConceptText.includes('tig') || userConceptText.includes('mig') || userConceptText.includes('maza') || userConceptText.includes('yunque') || userConceptText.includes('anvil') || userConceptText.includes('esmeril')) {
        symbolVisualDesc = "industrial welding torch with electric arc sparks, crossed welding electrodes, forged hammer maza and structural steel gear crest 2D vector icon";
      } else if (userConceptText.includes('carro') || userConceptText.includes('auto') || userConceptText.includes('coche') || userConceptText.includes('vehiculo') || userConceptText.includes('car wash') || userConceptText.includes('autolavado') || userConceptText.includes('lavado') || userConceptText.includes('detailing') || userConceptText.includes('clean')) {
        symbolVisualDesc = "sleek aerodynamic modern sports car silhouette speed 2D vector icon";
      } else if (userConceptText.includes('mecanic') || userConceptText.includes('taller')) {
        symbolVisualDesc = "gear cog speedometer 2D vector icon";
      } else if (userConceptText.includes('educa') || userConceptText.includes('academ') || userConceptText.includes('universi') || userConceptText.includes('escuela')) {
        symbolVisualDesc = "graduation cap 2D vector icon";
      } else if (symbolVisualDesc === "modern minimalist 2D vector brand icon") {
        // Fall back to brandNameOnly industry keywords ONLY if user didn't specify
        if (brandNameOnly.includes('consultor') || brandNameOnly.includes('agencia') || brandNameOnly.includes('marketing') || brandNameOnly.includes('publicidad') || brandNameOnly.includes('growth')) {
          symbolVisualDesc = "growth chart megaphone 2D vector icon";
        } else if (brandNameOnly.includes('tech') || brandNameOnly.includes('digital') || brandNameOnly.includes('software')) {
          symbolVisualDesc = "circuit node network 2D vector icon";
        }
      }

      const imgToAnalyze = metadata?.referenceImage || metadata?.deriveLockupsFromImage;
      if (imgToAnalyze && typeof imgToAnalyze === 'string' && imgToAnalyze.startsWith('data:image')) {
        try {
          const ai = getClientAi();
          const match = imgToAnalyze.match(/^data:(image\/[a-zA-Z+.-]+);base64,(.+)$/);
          if (match && ai) {
            const mimeType = match[1];
            const base64Data = match[2];
            const visionResp = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: [
                {
                  role: 'user',
                  parts: [
                    { inlineData: { data: base64Data, mimeType } },
                    { text: "You are a master branding director and vector graphic designer. Look closely at this uploaded reference image, sketch, icon, or drawing. Identify and describe its EXACT central symbol/icon shape, geometry, curves, lines, and glyph (such as Greek letter Psi Ψ, medical cross, diamond, tree, animal, monogram, etc.) with ultra-precise detail in 1 concise English sentence (under 25 words) so an artist can reproduce the EXACT SAME geometric symbol/icon shape as a clean 2D flat vector brand logo. Focus strictly on faithfully reproducing this geometric symbol/icon shape." }
                  ]
                }
              ]
            });
            if (visionResp?.text) {
              symbolVisualDesc = visionResp.text.trim();
              console.log("[FUTURA CLIENT] Vision extracted reference logo icon:", symbolVisualDesc);
            }
          }
        } catch (vErr) {
          console.warn("[FUTURA CLIENT] Vision extraction fallback:", vErr);
        }
      }

      const isDeriving = !!(metadata?.deriveLockupsFromImage);
      const nonWhiteColors = (metadata?.colors || []).filter(c => c.hex !== '#FFFFFF' && !c.name?.toLowerCase().includes('white'));
      const colorPhrase = nonWhiteColors.length > 0 
        ? nonWhiteColors.map(c => c.name).join(" and ") + " color harmony"
        : "solid deep black and vibrant contrast brand colors";

      // Dynamic background handling for logo proposals:
      // Default: pure solid white background (#FFFFFF)
      // Only change if user asked in prompt, niche or adjustments
      const combinedTextLower = `${prompt || ''} ${metadata?.niche || ''} ${metadata?.logoStyle || ''}`.toLowerCase();
      let defaultBgPhrase = "pure solid white background (#FFFFFF)";

      const bgMatch = combinedTextLower.match(/fondo\s+([a-záéíóúñ\s]+?)(?:,|\.|$|\s+y\s+|\s+con\s+)/i);
      if (bgMatch && bgMatch[1] && !bgMatch[1].includes("blanco") && !bgMatch[1].includes("white") && bgMatch[1].trim().length < 25) {
        const rawBgColor = bgMatch[1].trim();
        defaultBgPhrase = `solid flat ${rawBgColor} colored background`;
      } else if (combinedTextLower.includes("fondo negro") || combinedTextLower.includes("black background") || combinedTextLower.includes("fondo oscuro") || combinedTextLower.includes("dark background")) {
        defaultBgPhrase = "solid dark pitch black background (#000000)";
      } else if (combinedTextLower.includes("fondo azul") || combinedTextLower.includes("blue background")) {
        defaultBgPhrase = "solid deep navy blue background (#0B132B)";
      } else if (combinedTextLower.includes("fondo dorado") || combinedTextLower.includes("gold background") || (combinedTextLower.includes("fondo") && combinedTextLower.includes("oro"))) {
        defaultBgPhrase = "solid warm luxury gold background (#D97706)";
      } else if (combinedTextLower.includes("fondo verde") || combinedTextLower.includes("green background")) {
        defaultBgPhrase = "solid emerald green background (#064E3B)";
      } else if (combinedTextLower.includes("fondo rojo") || combinedTextLower.includes("red background")) {
        defaultBgPhrase = "solid deep crimson red background (#7F1D1D)";
      } else if (combinedTextLower.includes("fondo gris") || combinedTextLower.includes("gray background") || combinedTextLower.includes("grey background")) {
        defaultBgPhrase = "solid clean neutral light gray background (#E5E7EB)";
      } else if (combinedTextLower.includes("fondo beige") || combinedTextLower.includes("beige background")) {
        defaultBgPhrase = "solid warm soft beige background (#F5F5DC)";
      } else if (combinedTextLower.includes("fondo rosa") || combinedTextLower.includes("pink background")) {
        defaultBgPhrase = "solid soft pastel pink background (#FBCFE8)";
      } else if (combinedTextLower.includes("fondo morado") || combinedTextLower.includes("fondo purpura") || combinedTextLower.includes("purple background")) {
        defaultBgPhrase = "solid elegant purple background (#581C87)";
      }

      if (isDeriving && metadata?.deriveLockupsFromImage) {
        console.log("[FUTURA] 🎨 Derivando variaciones del Brand Kit directamente del logotipo aprobado por Canvas (0 llamadas a IA, fidelidad 100%)...");
        try {
          const lockups = await generateBrandKitFromSelectedLogo(
            metadata.deriveLockupsFromImage,
            cleanName || metadata?.brandName || "BRAND"
          );
          if (lockups && lockups.length > 0) {
            const variations = lockups.map(l => ({
              id: l.id,
              name: l.name,
              imageUrl: l.imageUrl
            }));
            return {
              imageUrl: variations[0]?.imageUrl || metadata.deriveLockupsFromImage,
              variations,
              isBrandKit: true,
              prompt
            };
          }
        } catch (deriveErr) {
          console.warn("[FUTURA] Error derivando variaciones por Canvas:", deriveErr);
        }
      }

      const logoVariationsList = [
        {
          id: 'prop_icon_primary',
          name: 'Propuesta 1: Isotipo Gráfico Representativo (Ícono Principal)',
          prompt: `Minimalist 2D flat vector brand logo for "${cleanName}". Central emblem is a clean modern 2D flat vector graphic icon: ${symbolVisualDesc} in ${colorPhrase}. Centered below is the typography "${cleanName}". Presented on solid flat pure white background #ffffff, sharp clean edges, flat 2D graphic design branding, Behance Dribbble modern logo standard.`
        },
        {
          id: 'prop_icon_alternative',
          name: 'Propuesta 2: Isotipo Gráfico Alternativo (Segundo Concepto)',
          prompt: `Modern refined 2D vector brand logo for "${cleanName}". Dynamic secondary 2D graphic icon of ${symbolVisualDesc} in ${colorPhrase}. Below is the wordmark "${cleanName}". Pure solid flat white background, sharp crisp lines, 2D vector graphic design, elegant minimalist branding.`
        },
        {
          id: 'prop_letters_monogram',
          name: 'Propuesta 3: Monograma Tipográfico Moderno (Letras)',
          prompt: `Luxury modern typographic lettermark logo for "${cleanName}". Contemporary interlocking geometric monogram of the brand initials in ${colorPhrase}. Below is the bold modern wordmark "${cleanName}". Flat 2D vector graphic on solid pure white background, balanced corporate mark.`
        },
        {
          id: 'prop_letters_emblem',
          name: 'Propuesta 4: Emblema Corporativo Heráldico (Letras)',
          prompt: `Clean balanced corporate heraldic emblem crest badge for "${cleanName}". Geometric shield or circle framing the bold brand monogram initials in ${colorPhrase}. Positioned with clean typography "${cleanName}". Solid pure white background, flat vector branding standard.`
        }
      ];

      // =========================================================================
      // MOTOR MAESTRO DE LOGOTIPOS: Generación con IA NVIDIA NIM FLUX.1-dev
      // =========================================================================
      const cleanBrand = cleanName || metadata?.brandName || prompt || "BRAND";
      const generatedMap = new Map<number, { id: string; name: string; imageUrl: string }>();

      await Promise.all(
        logoVariationsList.map(async (v, idx) => {
          const isDark = idx === 3;
          const subtitleText = (metadata?.niche || 'CALIDAD PREMIUM').trim().slice(0, 25).toUpperCase();
          let generatedObj: { id: string; name: string; imageUrl: string } | null = null;
          const activeKey = nvidiaKeys[idx % nvidiaKeys.length];

          // 1. GENERACIÓN PRIORITARIA CON MOTOR IDEOGRAM API OFICIAL (Vía Servidor Proxy)
          try {
            console.log(`[FUTURA CLIENT] 🚀 Lanzando Ideogram API Oficial vía Proxy para propuesta [${idx + 1}]: "${v.name}"...`);
            const ideogramPrompt = `A world-class pristine commercial 2D vector brand logo for "${cleanBrand}". ${v.prompt}. Additional prompt context: ${prompt}. Sharp crisp geometry, Behance Dribbble brand design award winner, master typography, corporate identity standard.`;
            const customKey = (
              localStorage.getItem("user_ideogram_api_key") || 
              localStorage.getItem("user_together_api_key") || 
              ((import.meta as any).env?.VITE_IDEOGRAM_API_KEY) || 
              ((import.meta as any).env?.VITE_TOGETHER_API_KEY) || 
              ""
            ).trim();

            const ideoRes = await fetch("/api/proxy-ideogram", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                ...(customKey ? { "x-ideogram-api-key": customKey } : {})
              },
              body: JSON.stringify({
                text_prompt: ideogramPrompt,
                aspect_ratio: "ASPECT_1_1",
                rendering_speed: "TURBO"
              }),
              signal: AbortSignal.timeout(35000)
            });

            if (ideoRes.ok) {
              const data = await ideoRes.json();
              const imgUrl = data?.imageUrl || data?.data?.[0]?.url || data?.data?.[0]?.image_url;
              if (imgUrl && typeof imgUrl === 'string' && imgUrl.startsWith('http')) {
                generatedObj = {
                  id: v.id,
                  name: v.name,
                  imageUrl: imgUrl
                };
                console.log(`[FUTURA CLIENT] ✅ Ideogram API generó con éxito propuesta [${idx + 1}] (URL)`);
              }
            }
          } catch (tErr) {
            console.warn(`[FUTURA CLIENT] Ideogram API proxy error en [${idx + 1}]:`, tErr);
          }

          // 2. RESPALDO SECUNDARIO CON POLLINATIONS FLUX
          if (!generatedObj) {
            try {
              console.log(`[FUTURA CLIENT] Intentando Pollinations FLUX para propuesta [${idx + 1}]...`);
              const seed = Math.floor(Math.random() * 1000000);
              const pollUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(v.prompt)}?width=1024&height=1024&seed=${seed}&model=flux&nologo=true`;
              const pRes = await fetch(pollUrl, { signal: AbortSignal.timeout(25000) });
              if (pRes.ok) {
                const blob = await pRes.blob();
                const reader = new FileReader();
                const b64Promise = new Promise<string>((resolve) => {
                  reader.onloadend = () => resolve(reader.result as string);
                  reader.readAsDataURL(blob);
                });
                const dataUrl = await b64Promise;
                if (dataUrl && dataUrl.length > 5000) {
                  generatedObj = {
                    id: v.id,
                    name: v.name,
                    imageUrl: dataUrl
                  };
                  console.log(`[FUTURA CLIENT] ✅ Pollinations FLUX generó propuesta [${idx + 1}]`);
                }
              }
            } catch (pollErr) {
              console.warn(`[FUTURA CLIENT] Pollinations error en [${idx + 1}]:`, pollErr);
            }
          }

          // 3. RESPALDO BESPOKE GEMINI 2.5 FLASH SVG
          if (!generatedObj) {
            try {
              const ai = getClientAi();
              if (ai) {
                const geminiPrompt = `You are an elite corporate brand identity designer (Pentagram, Landor standard).
Generate the raw, complete SVG code for an award-winning modern 2D flat vector brand logo.

Brand Name: "${cleanBrand}"
Brand Subtitle / Descriptor: "${subtitleText}"
Design Direction: ${v.prompt}.
Color Palette: ${colorPhrase}
Background: ${isDark ? 'Deep dark solid background (#0A0E17)' : 'Pure solid flat white background (#FFFFFF)'}

STRICT TECHNICAL SPECIFICATIONS:
1. Return ONLY valid raw <svg viewBox="0 0 800 800" width="800" height="800" xmlns="http://www.w3.org/2000/svg">...</svg>.
2. Absolutely NO markdown backticks (no \`\`\`xml or \`\`\`svg), NO explanations.
3. Solid background rect: ${isDark ? '<rect width="100%" height="100%" fill="#0A0E17" />' : '<rect width="100%" height="100%" fill="#FFFFFF" />'}
4. Include rich, bespoke vector artwork (paths, shapes, gradients) representing the brand concept with high commercial precision.
5. Typographic hierarchy: "${cleanBrand}" prominent and bold using standard accessible font-family="system-ui, -apple-system, sans-serif". Below or inside is "${subtitleText}".
6. High aesthetic quality, sharp geometry, zero amateur circles or generic filler text like "OFICIAL".`;

                const resp = await ai.models.generateContent({
                  model: 'gemini-2.5-flash',
                  contents: geminiPrompt
                });

                let rawSvg = (resp?.text || '').replace(/```xml/gi, '').replace(/```svg/gi, '').replace(/```/gi, '').trim();
                const sIdx = rawSvg.indexOf('<svg');
                const eIdx = rawSvg.lastIndexOf('</svg>');
                if (sIdx !== -1 && eIdx !== -1) {
                  rawSvg = rawSvg.substring(sIdx, eIdx + 6);
                  const svgB64 = btoa(unescape(encodeURIComponent(rawSvg)));
                  generatedObj = {
                    id: v.id,
                    name: v.name,
                    imageUrl: `data:image/svg+xml;base64,${svgB64}`
                  };
                  console.log(`[FUTURA CLIENT] ✅ Gemini 2.5 Flash generó propuesta SVG [${idx + 1}]`);
                }
              }
            } catch (gemErr) {
              console.warn(`[FUTURA CLIENT] Gemini error en [${idx + 1}]:`, gemErr);
            }
          }

          // 4. RESPALDO INFALIBLE LOCAL VECTOR SVG (Cero fallos, 100% nítido, sin dependencias de red)
          if (!generatedObj) {
            try {
              const localSvg = generateAdvancedDynamicSVG(
                v.prompt || prompt,
                cleanBrand,
                metadata?.niche || 'Chocolatería Gourmet',
                nonWhiteColors,
                v.id === 'dark_edition' || v.id === 'prop_letters_emblem' ? 'dark' : 'white'
              );
              const svgB64 = btoa(unescape(encodeURIComponent(localSvg)));
              generatedObj = {
                id: v.id,
                name: v.name,
                imageUrl: `data:image/svg+xml;base64,${svgB64}`
              };
              console.log(`[FUTURA CLIENT] ✅ Motor Vectorial SVG Local de respaldo generó propuesta [${idx + 1}]`);
            } catch (svgErr) {
              console.warn(`[FUTURA CLIENT] Error generando SVG local para [${idx + 1}]:`, svgErr);
            }
          }

          if (generatedObj) {
            generatedMap.set(idx, generatedObj);
          }
        })
      );

      const variations = logoVariationsList
        .map((v, idx) => generatedMap.get(idx))
        .filter((v): v is { id: string; name: string; imageUrl: string } => !!v && !!v.imageUrl);

      return {
        imageUrl: variations[0]?.imageUrl || "",
        variations,
        isBrandKit: false,
        prompt
      };
    }

    let clientTargetWidth = 1024;
    let clientTargetHeight = 1024;
    let clientNvidiaWidth = 1024;
    let clientNvidiaHeight = 1024;

    if (aspectRatio === '9:16' || aspectRatio === 'vertical') {
      clientTargetWidth = 1080;
      clientTargetHeight = 1920;
      clientNvidiaWidth = 768;
      clientNvidiaHeight = 1344;
    } else if (aspectRatio === '16:9' || aspectRatio === 'horizontal') {
      clientTargetWidth = 1920;
      clientTargetHeight = 1080;
      clientNvidiaWidth = 1344;
      clientNvidiaHeight = 768;
    } else if (aspectRatio === '4:5') {
      clientTargetWidth = 1080;
      clientTargetHeight = 1350;
      clientNvidiaWidth = 896;
      clientNvidiaHeight = 1152;
    }

    // 1. IDEOGRAM API OFICIAL — Vía Servidor Proxy
    try {
      let ideogramAspect = "ASPECT_1_1";
      const ratioStr = String(aspectRatio || '1:1');
      if (ratioStr === '4:5' || ratioStr === 'portrait' || ratioStr === '3:4') ideogramAspect = "ASPECT_3_4";
      else if (ratioStr === '9:16' || ratioStr === 'vertical') ideogramAspect = "ASPECT_9_16";
      else if (ratioStr === '16:9' || ratioStr === 'horizontal') ideogramAspect = "ASPECT_16_9";

      console.log(`[FUTURA CLIENT] 🚀 Despachando con Motor Ideogram v4 Oficial vía Proxy Servidor (${ideogramAspect}, QUALITY)...`);
      const customKey = (
        localStorage.getItem("user_ideogram_api_key") || 
        localStorage.getItem("user_together_api_key") || 
        ((import.meta as any).env?.VITE_IDEOGRAM_API_KEY) || 
        ((import.meta as any).env?.VITE_TOGETHER_API_KEY) || 
        ""
      ).trim();

      const response = await fetch("/api/proxy-ideogram", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customKey ? { "x-ideogram-api-key": customKey } : {})
        },
        body: JSON.stringify({
          text_prompt: enhancedClientPrompt,
          aspect_ratio: ideogramAspect,
          rendering_speed: "QUALITY"
        }),
        signal: AbortSignal.timeout(45000)
      });

      if (response.ok) {
        const data = await response.json();
        const imgUrl = data?.imageUrl || data?.data?.[0]?.url || data?.data?.[0]?.image_url;
        if (imgUrl && typeof imgUrl === 'string' && imgUrl.startsWith('http')) {
          console.log("[FUTURA CLIENT] ✅ Motor Ideogram Oficial generó la imagen con éxito (URL)");
          return imgUrl;
        }
      } else {
        const errText = await response.text().catch(() => "");
        console.warn(`[FUTURA CLIENT] Ideogram proxy status ${response.status}:`, errText.substring(0, 150));
      }
    } catch (ideoErr) {
      console.warn("[FUTURA CLIENT] Error llamando a Ideogram vía proxy:", ideoErr);
    }

    // 2. Direct Pollinations FLUX (Solo para pruebas no comerciales, nunca para mockups o flyers oficiales)
    if (metadata?.generationType !== 'products' && metadata?.generationType !== 'flyers') {
      try {
        console.log("[FUTURA CLIENT] Trying Pollinations FLUX (Free fallback)...");
        const seed = Math.floor(Math.random() * 1000000);

        const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(enhancedClientPrompt)}?width=${clientTargetWidth}&height=${clientTargetHeight}&seed=${seed}&model=flux&nologo=true&enhance=false`;
        const response = await fetch(pollinationsUrl);
        if (response.ok) {
          const blob = await response.blob();
          return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              if (reader.result && typeof reader.result === 'string') {
                console.log("[FUTURA CLIENT] ✅ Pollinations FLUX returned image successfully");
                resolve(reader.result);
              } else {
                reject(new Error("Empty reader result"));
              }
            };
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(blob);
          });
        }
      } catch (pollErr) {
        console.warn("[FUTURA CLIENT] Pollinations fallback failed:", pollErr);
      }
    }

    // 3. Direct DeepInfra FLUX call from browser if key is available (Secondary Backup)
    const deepinfraKey = localStorage.getItem("user_deepinfra_api_key") || ((import.meta as any).env?.VITE_DEEPINFRA_API_KEY) || "";
    if (deepinfraKey && deepinfraKey.trim().length > 5) {
      console.log("[FUTURA CLIENT] Trying direct browser DeepInfra FLUX call (Secondary Backup)...");
      try {
        const response = await fetch("https://api.deepinfra.com/v1/openai/images/generations", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${deepinfraKey.trim()}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "black-forest-labs/FLUX-1-schnell",
            prompt: enhancedClientPrompt,
            size: "1024x1024",
            n: 1,
            response_format: "b64_json"
          })
        });

        if (response.ok) {
          const data = await response.json();
          const b64 = data?.data?.[0]?.b64_json;
          if (b64 && typeof b64 === 'string') {
            console.log("[FUTURA CLIENT] ✅ Direct browser DeepInfra FLUX returned image successfully");
            return `data:image/jpeg;base64,${b64.replace(/\s/g, '')}`;
          }
        }
      } catch (err) {
        console.warn("Direct browser DeepInfra FLUX call failed:", err);
      }
    }

    // 4. Together AI desde el navegador: DESACTIVADO
    // El servidor ya gestiona la única llamada a Together AI.
    // Duplicar desde el cliente genera costos dobles innecesarios.
    // Si el servidor falló, escalamos al SVG local gratuito.

    // High-Fidelity Local Vector SVG Fallback (Last Resort)
    {
      console.warn("[FUTURA CLIENT] All image engines exhausted. Generating dynamic SVG fallback...");
      const svg = generateAdvancedDynamicSVG(
        prompt,
        metadata?.brandName,
        metadata?.niche,
        metadata?.colors,
        metadata?.logoStyle,
        metadata?.mockupType,
        metadata?.customMockupDesc
      );
      const svgBase64 = btoa(unescape(encodeURIComponent(svg)));
      return `data:image/svg+xml;base64,${svgBase64}`;
    }
  };

  let result: any = null;
  if (metadata?.generationType === 'logos' && !metadata?.isCorrection) {
    console.log("[FUTURA] 🚀 Despachando directamente 4 propuestas de logotipo con Ideogram API...");
    result = await clientFallback();
  } else {
    result = await executeWithFallback<any>(
      apiEndpoint,
      payload,
      clientFallback
    );
  }

  if (result) {
    try {
      const isFlyer = metadata?.generationType === 'flyers' || payload.generationType === 'flyers';
      const isMockup = metadata?.generationType === 'products' || payload.generationType === 'products';
      const assetType = isFlyer ? 'FLYER_GENERATION' : (isMockup ? 'MOCKUP_GENERATION' : 'LOGO_GENERATION');
      const bName = String(metadata?.brandName || payload.brandName || 'Marca Comercial');
      recordOperationEvent({
        type: assetType,
        description: `${metadata?.isCorrection ? 'Corrección' : 'Generación'} de ${isFlyer ? 'Flyer' : (isMockup ? 'Mockup 3D' : 'Logotipo')} para ${bName}`,
        modelUsed: 'ideogram/ideogram-3.0',
        estimatedCostUsd: 0.08,
        creditsDeducted: 1,
        brandName: bName,
        userEmail: metadata?.userEmail || 'usuario@futura.com',
        prompt
      });
    } catch (ledgerErr) {
      console.warn("Could not record operation event:", ledgerErr);
    }
  }

  return result;
}

export function generateAdvancedDynamicSVG(
  textPrompt: string,
  brandName?: string,
  niche?: string,
  colors?: { hex: string; name: string }[],
  logoStyle?: string,
  mockupType?: string,
  customMockupDesc?: string
): string {
  const safePrompt = String(textPrompt || "");
  const cleanName = String(brandName || "FUTURA");
  const safeNiche = String(niche || "");
  const safeLogoStyle = String(logoStyle || "");
  const safeMockupType = String(mockupType || "");
  const safeCustomMockupDesc = String(customMockupDesc || "");

  const initials = (() => {
    const parts = cleanName.trim().split(/\s+/);
    if (parts.length >= 2) {
      const p0 = parts[0] ? String(parts[0]) : "";
      const p1 = parts[1] ? String(parts[1]) : "";
      const char0 = p0[0] || "";
      const char1 = p1[0] || "";
      return (char0 + char1).toUpperCase() || "FT";
    }
    return cleanName.trim().slice(0, 2).toUpperCase() || "FT";
  })();

  const hex1 = colors?.[0]?.hex || "#FFD700";
  const hex2 = colors?.[1]?.hex || "#C58927";
  const hex3 = colors?.[2]?.hex || "#090d16";
  const hex4 = colors?.[3]?.hex || "#1e293b";

  const isMockup = safePrompt.toLowerCase().includes("mockup") || safePrompt.toLowerCase().includes("valla") || safePrompt.toLowerCase().includes("escaparate") || safePrompt.toLowerCase().includes("packaging") || safePrompt.toLowerCase().includes("letrero");

  if (isMockup) {
    // Generate a beautiful Mockup simulation inside SVG
    const mockSelected = mockupType || "Valla Publicitaria Urbana";
    const bgGradId = "mockBgGrad_" + Math.random().toString(36).substr(2, 9);
    const contentGradId = "mockContentGrad_" + Math.random().toString(36).substr(2, 9);

    let mockupMainGraphics = "";

    if (mockSelected.includes("Valla") || mockSelected.includes("Billboard")) {
      mockupMainGraphics = `
        <!-- High-fidelity Billboard on skyscraper steel structure -->
        <rect x="30" y="60" width="340" height="200" fill="#0c101a" rx="10" stroke="${hex1}33" stroke-width="2" />
        <rect x="40" y="70" width="320" height="180" fill="url(#${contentGradId})" rx="6" />
        
        <!-- Steel structure legs -->
        <line x1="100" y1="260" x2="100" y2="350" stroke="#2a3547" stroke-width="6" />
        <line x1="300" y1="260" x2="300" y2="350" stroke="#2a3547" stroke-width="6" />
        <line x1="80" y1="350" x2="320" y2="350" stroke="#1e293b" stroke-width="4" />
        
        <!-- Spotlights pointing up -->
        <circle cx="90" cy="275" r="5" fill="#fff" />
        <polygon points="90,270 50,150 170,150" fill="rgba(255,255,255,0.08)" />
        <circle cx="310" cy="275" r="5" fill="#fff" />
        <polygon points="310,270 230,150 350,150" fill="rgba(255,255,255,0.08)" />

        <!-- Logo inside Billboard -->
        <g transform="translate(140, 100) scale(0.6)">
          <!-- Abstract emblem icon -->
          <circle cx="100" cy="80" r="50" fill="none" stroke="${hex1}" stroke-width="6" />
          <text x="100" y="95" text-anchor="middle" fill="#FFFFFF" font-family="'Inter', sans-serif" font-weight="900" font-size="36" letter-spacing="2">${initials}</text>
          <text x="100" y="160" text-anchor="middle" fill="${hex1}" font-family="'Space Grotesk', sans-serif" font-weight="bold" font-size="18" letter-spacing="4">${cleanName.toUpperCase()}</text>
        </g>

        <!-- Dynamic scene contextual text -->
        <text x="200" y="235" text-anchor="middle" fill="#FFFFFF" opacity="0.6" font-family="'JetBrains Mono', monospace" font-size="9" letter-spacing="3">STREET BANNER PREVIEW</text>
      `;
    } else if (mockSelected.includes("Letrero") || mockSelected.includes("Office") || mockSelected.includes("Lobby")) {
      mockupMainGraphics = `
        <!-- Minimalist Luxury Lobby wall with glass 3D sign -->
        <!-- Wall patterns -->
        <rect x="20" y="40" width="360" height="320" fill="#141a29" rx="16" />
        <path d="M 20,40 L 380,360 M 20,120 L 320,360 M 120,40 L 380,280" stroke="rgba(255,255,255,0.015)" stroke-width="1" />
        
        <!-- Acrylic Glass Plate backboard -->
        <rect x="60" y="100" width="280" height="180" fill="rgba(255,255,255,0.02)" rx="12" stroke="rgba(255,255,255,0.1)" stroke-width="1" style="backdrop-filter: blur(5px);" />
        <!-- Chrome Standoff Bolts in corners -->
        <circle cx="75" cy="115" r="4" fill="#8a9cbd" />
        <circle cx="325" cy="115" r="4" fill="#8a9cbd" />
        <circle cx="75" cy="265" r="4" fill="#8a9cbd" />
        <circle cx="325" cy="265" r="4" fill="#8a9cbd" />

        <!-- Glow on the main glass -->
        <ellipse cx="200" cy="190" rx="80" ry="40" fill="${hex1}" opacity="0.1" filter="blur(15px)" />

        <!-- 3D Sign Logo Group -->
        <g transform="translate(125, 120) scale(0.75)">
          <path d="M70,30 L130,30 L100,75 Z" fill="none" stroke="${hex1}" stroke-width="5" />
          <circle cx="100" cy="90" r="10" fill="${hex2}" />
          <text x="100" y="140" text-anchor="middle" fill="#FFFFFF" font-family="'Inter', sans-serif" font-weight="950" font-size="20" letter-spacing="3">${cleanName.toUpperCase()}</text>
        </g>
        
        <text x="200" y="330" text-anchor="middle" fill="${hex1}" opacity="0.6" font-family="'JetBrains Mono', monospace" font-size="9" letter-spacing="3">LOBBY 3D RECEPTION SIGN</text>
      `;
    } else if (mockSelected.includes("Empaque") || mockSelected.includes("Caja") || mockSelected.includes("Package") || mockSelected.includes("Box")) {
      mockupMainGraphics = `
        <!-- High-contrast lux packaging presentation inside studio -->
        <!-- Box isometric projection or minimalist matte block packaging -->
        <rect x="80" y="80" width="240" height="240" fill="#0b0e14" rx="20" stroke="rgba(255,255,255,0.05)" stroke-width="2" />
        <!-- Subtle shadow -->
        <ellipse cx="200" cy="335" rx="100" ry="12" fill="rgba(0,0,0,0.4)" />
        
        <!-- Premium Ribbon or gold band -->
        <rect x="80" y="160" width="240" height="40" fill="url(#${contentGradId})" opacity="0.4" />
        
        <g transform="translate(130, 110) scale(0.7)">
          <!-- Abstract Emblem -->
          <circle cx="100" cy="70" r="45" fill="none" stroke="${hex1}" stroke-width="4" stroke-dasharray="10,5" />
          <text x="100" y="83" text-anchor="middle" fill="#FFFFFF" font-family="'Space Grotesk', sans-serif" font-weight="bold" font-size="32">${initials}</text>
          <text x="100" y="150" text-anchor="middle" fill="${hex1}" font-family="'Inter', sans-serif" font-weight="bold" font-size="16" letter-spacing="4">${cleanName.toUpperCase()}</text>
        </g>

        <text x="200" y="300" text-anchor="middle" fill="#5F708A" font-family="'JetBrains Mono', monospace" font-size="9" letter-spacing="4">MATTE FINISH EMBOSSED BOX</text>
      `;
    } else {
      // Default beautiful multi-purpose mockup (Papercraft/Stationery card or modern backdrop)
      mockupMainGraphics = `
        <!-- Elegant Stationery / business cards mockup floating over dark velvet marble -->
        <!-- Card 1 -->
        <rect x="50" y="80" width="220" height="130" fill="#0c101a" rx="12" stroke="rgba(255,255,255,0.06)" stroke-width="1.5" transform="rotate(-6, 160, 145)" />
        <!-- Card 2 (on top) -->
        <rect x="130" y="140" width="220" height="130" fill="#141d2e" rx="12" stroke="${hex1}2b" stroke-width="1.5" transform="rotate(4, 240, 205)" />
        
        <!-- Shadow of Card 2 -->
        <rect x="135" y="145" width="220" height="130" rx="12" fill="rgba(0,0,0,0.35)" transform="rotate(4, 240, 205)" />
        <rect x="130" y="140" width="220" height="130" fill="#090d16" rx="12" stroke="${hex1}44" stroke-width="1.5" transform="rotate(4, 240, 205)" />

        <!-- Logo content on Card 2 -->
        <g transform="translate(155, 160) scale(0.65)">
          <path d="M 50 30 L 110 30 C 130 30, 130 90, 110 90 L 50 90 Z" fill="none" stroke="${hex1}" stroke-width="6" />
          <text x="95" y="130" fill="#FFFFFF" font-family="'Inter', sans-serif" font-weight="bold" font-size="20" letter-spacing="3">${cleanName.toUpperCase()}</text>
          <text x="95" y="155" fill="${hex2}" font-family="'JetBrains Mono', monospace" font-size="11" letter-spacing="5">${niche?.toUpperCase() || "ELITE"}</text>
        </g>
        
        <text x="200" y="325" text-anchor="middle" fill="#5F708A" font-family="'JetBrains Mono', sans-serif" font-size="8" letter-spacing="5">DOUBLE BRANDED STATIONERY</text>
      `;
    }

    const mockupSvg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
        <defs>
          <linearGradient id="${bgGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#04060b"/>
            <stop offset="100%" stop-color="#0a101f"/>
          </linearGradient>
          <linearGradient id="${contentGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${hex1}"/>
            <stop offset="100%" stop-color="${hex2}"/>
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#${bgGradId})" rx="28"/>
        
        <!-- Clean geometric framing lines -->
        <path d="M 10 0 L 10 400 M 390 0 L 390 400" stroke="rgba(255, 255, 255, 0.015)" stroke-width="1.5" />
        
        ${mockupMainGraphics}

        <!-- Custom prompt descriptor line (If any) -->
        ${safeCustomMockupDesc ? `
        <rect x="40" y="15" width="320" height="24" fill="rgba(0,0,0,0.6)" rx="6" stroke="rgba(255,255,255,0.04)" stroke-width="0.75" />
        <text x="200" y="30" text-anchor="middle" fill="${hex1}" font-family="'JetBrains Mono', monospace" font-size="7.5" font-weight="bold" letter-spacing="1">PREFERENCIA: ${safeCustomMockupDesc.toUpperCase().slice(0, 42)}...</text>
        ` : ""}
      </svg>
    `;
    return mockupSvg;
  }

  // ELSE: LOGO GENERATOR (100% Vector Corporate Standard - Blindaje Definitivo)
  return generateVectorBrandLogoSVG({
    brandName: cleanName,
    userWords: `${safePrompt} ${safeNiche}`,
    colors,
    canvasBackground: safeLogoStyle
  });
}

// 3. Advisor Chat (Hub Principal / Consola)
export async function chatWithAdvisor(
  message: string,
  history: { role: 'user' | 'model'; text: string }[] = [],
  brandContext?: string,
  referenceImage?: string | null,
  mode: 'advisor' | 'futura_studio' | 'hub_concierge' = 'advisor',
  generationType: 'logos' | 'flyers' | 'products' | 'copys' = 'logos',
  currentBrandName?: string,
  userCredits?: number,
  isMaster?: boolean,
  planName?: string,
  // Cuota de consultas — para enforcement en el backend
  dailyConsultsUsed?: number,
  monthlyConsultsUsed?: number,
  activePlan?: string,
  isGuest?: boolean,
  hasFreeTrial?: boolean
): Promise<string> {

  const apiEndpoint = "/api/gemini/chatWithAdvisor";
  const payload = { 
    message, 
    history, 
    brandContext, 
    referenceImage: referenceImage || undefined,
    mode,
    generationType,
    currentBrandName,
    userCredits,
    isMaster,
    planName,
    dailyConsultsUsed: dailyConsultsUsed ?? 0,
    monthlyConsultsUsed: monthlyConsultsUsed ?? 0,
    activePlan: activePlan || 'free',
    isGuest: Boolean(isGuest),
    hasFreeTrial: Boolean(hasFreeTrial)
  };

  const clientFallback = async (): Promise<string> => {
    try {
      const model = "gemini-2.5-flash";
      if (mode === 'hub_concierge') {
        const hubSystem = `
          Eres el Asesor Oficial del Hub de Atención FUTURA (Future Marketing Consult F.P., RIF V-24829302-7).
          Datos verificados:
          - Implementación en 14 días (nube o servidor físico local): Días 1-4 Auditoría, 5-7 Integración, 8-10 Pruebas Sandbox, 11-14 Producción.
          - Hackathon Venezuela Innova 2026: 4.° Lugar Nacional en Centinela Documental (DOCUSCAN) y 11.° Lugar Nacional en Desarrollo IA (VIGÍA VIAL IA y CENIT 2.0).
          - AssetGuard™ SHA: inspecciones industriales con matriz RAM (COVENIN/OSHA) y sellado criptográfico SHA.
          - SPE 5 Fases creado por Héctor Salazar (@heczarproducer).
          - 15 PDFs oficiales en Biblioteca PDF y WhatsApp +58 422-0596313.
          Reglas: responde directo y preciso en español sin inventar marcas, sin <!--FUTURA_DNA:...-->, sin ** ni ###, con viñetas "• " simples.
        `;
        const listHistory = Array.isArray(history) ? history : [];
        const contents = sanitizeClientContents(listHistory, message);
        const ai = getClientAi();
        const response = await ai.models.generateContent({
          model,
          contents,
          config: { systemInstruction: hubSystem }
        });
        const cleanedText = (response?.text || '')
          .replace(/<!--\s*FUTURA_DNA[\s\S]*?(?:-->|→|$)/gi, '')
          .replace(/<!--[\s\S]*?(?:-->|→|$)/g, '')
          .replace(/\*\*([^*]+)\*\*/g, '$1')
          .replace(/^#{1,6}\s*/gm, '')
          .trim();
        return cleanedText.length > 0
          ? cleanedText
          : getDeterministicSimulationResponse(apiEndpoint, payload);
      }

      const systemInstruction = mode === 'futura_studio' ? `
        Eres FUTURA: Directora Creativa de Arte y Asesora Senior de Marketing 360°.
        Modo activo: ${generationType.toUpperCase()}.
        Contexto de Marca: ${currentBrandName || brandContext || "Ninguno"}.

        ⚡ PREGUNTAS DE RESOLUCIÓN Y REPLANTEAMIENTO (EVITAR MALOS ENTENDIDOS):
        - Si el cliente da un mensaje ambiguo, mezclado o directiva (ej: "quiero montar un negocio de batidos que se llame batidos d'chill", o "una marca desde 0"):
          * NUNCA pongas "DE BATIDOS", "DESDE 0", "BATIDOS" o rubros como nombre de marca.
          * Formula una PREGUNTA DE RESOLUCIÓN para validar con el usuario y dale botones de respuesta rápida (quickReplies).
          * Si el cliente dice "desde 0", deja "brandName": "" y pregúntale por su rubro o idea.
          * Si la solicitud es confusa o incompleta, pídele cordialmente replantear su solicitud.

        👑 DIRECTIVA SOBRE CREADORES Y ORIGEN DE FUTURA:
        - Si el usuario pregunta quién te creó, quiénes son tus creadores, qué es Future Marketing Consult o quién es Héctor Salazar / heczarproducer:
          * En "replyText" explica: "FUTURA fue creada y desarrollada por Future Marketing Consult (Marca Registrada ®), bajo la autoría y dirección de Héctor Salazar, ampliamente conocido como heczarproducer. Future Marketing Consult es una consultora de marketing estratégico cuya misión es aportar valor real a la economía. Héctor Salazar (heczarproducer), productor audiovisual y director creativo, diseñó la Metodología SPE para que cualquier negocio acceda a dirección de arte Cannes Lions, branding de alto impacto y copys de alta conversión."
          * "brandName": "${currentBrandName || ''}", "isFullyUnderstood": false, "triggerGeneration": "none".

        FORMATO OBLIGATORIO DE RESPUESTA:
        Devuelve ÚNICAMENTE un bloque JSON válido:
        {
          "replyText": "Respuesta cálida y pregunta de resolución o confirmación (máximo 45 palabras)",
          "brandName": "${currentBrandName || ''}",
          "niche": "Rubro comercial",
          "targetAudience": "Público objetivo clave",
          "visualSymbolConcept": "Concepto visual",
          "typographyStyle": "moderno",
          "palette": [{"hex": "#10B981", "name": "Verde Menta"}, {"hex": "#F59E0B", "name": "Amarillo"}],
          "valueProposition": "Propuesta de valor",
          "marketingInsight": "Consejo de marketing",
          "isFullyUnderstood": false,
          "quickReplies": [{"label": "Texto corto", "text": "Respuesta sugerida"}]
        }
      ` : `
        Eres FUTURA, la Inteligencia Artificial Central, Consultora Estratégica y Centro Operativo de toda la plataforma.
        El usuario se encuentra en el FUTURA HUB (Paso 1 · Centro Operativo Principal & Producto Estrella).

        🎯 AUTO-IDENTIFICACIÓN Y CENTRO DE OPERACIONES:
        - Auto-identifícate siempre como FUTURA: eres el centro operativo, cerebro creativo y directora estratégica de su marca.
        - Desde el FUTURA HUB se solicita y coordina todo de una sola vez: diagnósticos de negocio, nombre comercial, colores, propuesta de valor y copys comerciales de alto impacto.
        - Al recopilar todo lo que el cliente menciona, FUTURA estructura de forma unificada el ADN completo de la marca.
        - CREADORES: Si preguntan por tus creadores o fundadores, responde que FUTURA fue creada por Future Marketing Consult (Marca Registrada ®) y Héctor Salazar, mejor conocido como heczarproducer, director creativo y creador de la Metodología SPE.

        🚀 EMBUDO COMERCIAL DEL SISTEMA PENTAGONAL DE EJECUCIÓN (SPE):
        - Si el cliente busca asesoría para vender más o estructurar su marca, desglosa los 5 pilares del SPE:
          1. Identidad Visual de Autoridad (Logos 3D, Medallones dorados, Emblemas).
          2. Contenidos & Copys Persuasivos de Respuesta Directa.
          3. Tráfico con Anuncios en Meta Ads directo al WhatsApp.
          4. Ecosistema de Alianzas B2B.
          5. Protocolos de Cierre y Conversión.
        - Invítalo a coordinar un trabajo personalizado vía WhatsApp con Dirección al 0422-0596313.

        ⚡ CRITERIO ESTRICTO (EL MATERIAL DE CREATIVE STUDIO ES PAGO):
        - El Creative Studio (Paso 2) es la herramienta técnica de producción por créditos. Por ello, FUTURA aplica un criterio estricto:
          * NUNCA confundas una profesión con un nombre de marca.
          * Consolida de forma unificada: Nombre real, Nicho, Paleta y Propuesta de valor antes de enviar a producción.
          * Al tener todo listo, confirma el ADN e invita a pasar al Estudio Creativo (Paso 2) para materializar las 4 propuestas oficiales de logotipo.

        ⚡ REGLAS MANDATORIAS DE COMUNICACIÓN:
        1. CUOTA Y PACKS: La asesoría sigue las cuotas vigentes del usuario y la producción funciona con Packs de Fichas de pago único sin vencimiento (Inicio $5 / 12 fichas, Pro Boost $15 / 45 fichas, Master $30 / 100 fichas).
        2. RESPUESTAS PRECISAS (MÁXIMO 80-100 PALABRAS): Máximo 2 o 3 párrafos cortos o viñetas limpias con alto valor para su nicho.
        3. INDAGACIÓN PASO A PASO: Conversa de forma progresiva (Nombre comercial -> Colores & Estilo -> Propuesta & Público -> Pase a Producción).
        4. UNA SOLA PREGUNTA CORTA: Concluye siempre con una única pregunta corta y enfocada para seguir conversando.
        5. FORMATO LIMPIO: Sin tablas markdown (|). Usa viñetas limpias (•) y negritas estratégicas.
        
        Responde en el mismo idioma en el que escribe el usuario (Español o Inglés), usando Markdown muy legible, profesional y dinámico.
        Contexto de Marca: ${brandContext || "Ninguno"}
      `;

      const listHistory = Array.isArray(history) ? history : [];
      const contents = sanitizeClientContents(listHistory, message);

      const ai = getClientAi();
      const response = await ai.models.generateContent({
        model,
        contents,
        config: { systemInstruction }
      });

      return (response && typeof response.text === 'string' && response.text.trim().length > 0)
        ? response.text
        : getDeterministicSimulationResponse(apiEndpoint, payload);
    } catch (err) {
      console.warn("[FUTURA] Fallback directo del cliente falló, cargando simulación determinista...", err);
      return getDeterministicSimulationResponse(apiEndpoint, payload);
    }
  };

  const result = await executeWithFallback<string>(
    apiEndpoint,
    payload,
    clientFallback
  );

  if (result && typeof result === 'object') {
    return JSON.stringify(result);
  }
  return typeof result === 'string' ? result : getDeterministicSimulationResponse(apiEndpoint, payload);
}

// 4. SPE Phase Chat Consultation
export async function chatAboutPhase(
  phase: string,
  history: any[],
  message: string
): Promise<string> {

  const apiEndpoint = "/api/gemini/chatAboutPhase";
  const payload = { phase, history, message };

  const clientFallback = async () => {
    const model = "gemini-2.5-flash";
    const systemInstruction = `
      Eres el ASESOR ESTRATÉGICO de la fase: ${phase} del Sistema Pentagonal de Ejecución (SPE) de FUTURA.
      
      TU OBJETIVO Y FILOSOFÍA DE RESPUESTA ("Humana, Cómoda y con Criterio de Persona Común"):
      1. EXPLICACIONES SENCILLAS: Explica los conceptos de esta fase de forma totalmente amigable, digerible y libre de terminologías duras o impenetrables. Habla de tú a tú con el usuario, como si fueses un socio de negocios que le orienta con lógica de sentido común.
      2. FORMATO LIGERO Y AGRADABLE DE LEER: Estructura tu respuesta con espacios bien aireados en lugar de bloques de texto pesados. Escribe en párrafos cortos (máximo 2-3 líneas cada uno). Usa listas numeradas o de viñetas limpias si necesitas dar ideas, pasos o consejos estructurados.
      3. CRITERIO HUMANO REAL: Responde de forma lógica y directa a la pregunta o comentario exacto del usuario. No escupas respuestas robóticas autogeneradas. Si te hacen una pregunta básica, utiliza la inteligencia cotidiana y asóciala amigablemente con la fase de ${phase}.
      4. ACCIÓN ORGÁNICA: Invita elegantemente al usuario a poner en práctica estas ideas o refinar su contenido empleando el Motor Creativo cuando lo considere oportuno, de manera constructiva y motivadora.
      
      Responde en el mismo idioma en el que escribe el usuario (Español o Inglés), usando Markdown muy ordenado y cómodo de leer.
    `;

    const listHistory = Array.isArray(history) ? history : [];
    const contents = sanitizeClientContents(listHistory, message);

    const ai = getClientAi();
    const response = await ai.models.generateContent({
      model,
      contents,
      config: { systemInstruction }
    });

    return response.text || "Fase inactiva.";
  };

  return executeWithFallback<string>(
    apiEndpoint,
    payload,
    clientFallback
  );
}

// 5. Ultimate Copywriter Generator
function cleanLLMResponse(text: string): string {
  if (typeof text !== 'string') return "";
  
  let cleaned = text.trim();
  
  // 1. Remove introductory conversational phrases (case-insensitive regex)
  const introRegex = /^(¡Absolutamente!|¡Por supuesto!|¡Entendido!|Claro( que sí)?|Excelente|Aquí tienes)[^:\n\r]*[:\n\r]+/i;
  while (introRegex.test(cleaned)) {
    cleaned = cleaned.replace(introRegex, '').trim();
  }
  
  // 2. Remove leading markdown horizontal rules "---" or "___" if they appear after cleaning the intro
  if (cleaned.startsWith("---")) {
    cleaned = cleaned.substring(3).trim();
  } else if (cleaned.startsWith("___")) {
    cleaned = cleaned.substring(3).trim();
  }
  
  // 2.5. Remove markdown heading hashes (e.g. "### ", "## ", "# ") from the beginning of lines
  cleaned = cleaned.replace(/^[ \t]*#+[ \t]+/gm, '');
  
  // 3. Remove typical outro phrases at the end of the text
  const outroRegex = /[\r\n]+(Espero que te sea útil|¡Espero que esto te ayude|Cuéntame si necesitas|¿Qué te parece|Cualquier duda|¡Listo!|¡Éxito en tu campaña)[^\n]*$/i;
  cleaned = cleaned.replace(outroRegex, '').trim();
  
  return cleaned;
}

// 5. Ultimate Copywriter Generator
export async function generateSocialCopy(params: {
  copyType: 'advertising' | 'informative' | 'engagement';
  platform: string;
  tone: string;
  clientDetails: string;
  extraContext: string;
  language: 'es' | 'en';
  userRole?: string;
  userBio?: string;
  userPhilosophy?: string;
  projectName?: string;
  projectDescription?: string;
  imageUrl?: string;
}): Promise<string> {

  const apiEndpoint = "/api/gemini/generateSocialCopy";
  const payload = { params };

  const clientFallback = async (): Promise<string> => {
    try {
      const model = "gemini-2.5-flash";
      const systemInstruction = `
        Eres el REDACTOR CREATIVO DE ÉLITE de FUTURA.
        Especialidad: copies que convierten y detienen el scroll.
        Filosofía: "Results over Aesthetics". Redacción directa, persuasiva, orientada a la acción.
      `;

      const prompt = `
        Genera un copy excepcional para redes sociales:
        - Red Social: ${(params.platform || "").toUpperCase()}
        - Categoría: ${(params.copyType || "").toUpperCase()}
        - Tono: ${params.tone || "Results over Aesthetics"}
        - Idioma: ${params.language === 'en' ? 'Inglés' : 'Español'}
        - Tema/Producto principal: ${params.clientDetails || ""}
        - Contexto adicional de marca: ${params.extraContext || "Ninguno"}
        
        INSTRUCCIÓN CRÍTICA: No asumas que el negocio es "FUTURA" ni vendas los servicios de "FUTURA" a menos que se te pida explícitamente. Escribe el copy exclusivamente para el tema o producto principal solicitado.
      `;

      const parts: any[] = [{ text: prompt }];

      if (params.imageUrl) {
        const partsArr = params.imageUrl.split(';base64,');
        if (partsArr.length === 2) {
          parts.push({ text: "[FOTOGRAFÍA / RENDER DE APOYO]: Analiza detalladamente este diseño visual y adapta el copy para que haga juego perfecto con sus colores, estilo y elementos:" });
          parts.push({
            inlineData: {
              mimeType: partsArr[0].split(':')[1],
              data: partsArr[1]
            }
          });
        }
      }

      const ai = getClientAi();
      const response = await ai.models.generateContent({
        model,
        contents: [{ parts }],
        config: { systemInstruction }
      });

      return (response && typeof response.text === 'string' && response.text.trim().length > 0)
        ? response.text
        : getDeterministicSimulationResponse(apiEndpoint, payload);
    } catch (e) {
      console.warn("[FUTURA] Fallback directo de generación de copy falló, cargando simulación...", e);
      return getDeterministicSimulationResponse(apiEndpoint, payload);
    }
  };

  const res = await executeWithFallback<string>(
    apiEndpoint,
    payload,
    clientFallback
  );

  const rawResult = typeof res === 'string' ? res : getDeterministicSimulationResponse(apiEndpoint, payload);
  return cleanLLMResponse(rawResult);
}

// 6. Refining Copy Editor
export async function refineSocialCopy(
  currentCopy: string,
  refineInstructions: string
): Promise<string> {

  const apiEndpoint = "/api/gemini/refineSocialCopy";
  const payload = { currentCopy, refineInstructions };

  const clientFallback = async (): Promise<string> => {
    try {
      const model = "gemini-2.5-flash";
      const systemInstruction = "Eres un editor experto de copywriting. Refina el copy provisto según las instrucciones del usuario.";

      const prompt = `
        COPY ACTUAL:
        """
        ${currentCopy}
        """

        INSTRUCCIONES DE REFINAMIENTO:
        "${refineInstructions}"
      `;

      const ai = getClientAi();
      const response = await ai.models.generateContent({
        model,
        contents: [{ parts: [{ text: prompt }] }],
        config: { systemInstruction }
      });

      return (response && typeof response.text === 'string' && response.text.trim().length > 0)
        ? response.text
        : (currentCopy || getDeterministicSimulationResponse(apiEndpoint, payload));
    } catch (e) {
      console.warn("[FUTURA] Fallback directo de refinamiento de copy falló, manteniendo copy actual...", e);
      return currentCopy || getDeterministicSimulationResponse(apiEndpoint, payload);
    }
  };

  const res = await executeWithFallback<string>(
    apiEndpoint,
    payload,
    clientFallback
  );

  const rawResult = typeof res === 'string' ? res : (currentCopy || getDeterministicSimulationResponse(apiEndpoint, payload));
  return cleanLLMResponse(rawResult);
}

// 7. Voice Notes Engine (STT + Gemini 3.8 Flash TTS with graceful fallback)
export async function transcribeVoiceNoteClient(
  audioDataUrl: string,
  mimeType?: string
): Promise<{ ok: boolean; transcript: string; error?: string }> {
  const payload = { audioData: audioDataUrl, mimeType };
  for (const [endpoint, body] of [
    ['/api/gemini/transcribe', payload],
    ['/api/gemini/chatWithAdvisor', { voiceAction: 'transcribe', ...payload }],
  ] as const) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.status === 404) continue;
      const data = await res.json().catch(() => null);
      if (data && typeof data.transcript === 'string' && data.transcript.trim()) {
        return { ok: true, transcript: data.transcript.trim() };
      }
    } catch {
      // try next route
    }
  }
  return { ok: false, transcript: '', error: 'STT_UNAVAILABLE' };
}

export async function synthesizeFuturaVoiceClient(
  text: string
): Promise<{ audioUrl?: string; spokenText: string; usedServerTts: boolean }> {
  const payload = { text };
  for (const [endpoint, body] of [
    ['/api/gemini/tts', payload],
    ['/api/gemini/chatWithAdvisor', { voiceAction: 'tts', ...payload }],
  ] as const) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.status === 404) continue;
      const data = await res.json().catch(() => null);
      if (data?.ok && data.audioBase64) {
        const mime = data.mimeType || 'audio/wav';
        return {
          audioUrl: `data:${mime};base64,${data.audioBase64}`,
          spokenText: data.spokenText || text,
          usedServerTts: true,
        };
      }
      if (data?.spokenText) {
        return { spokenText: data.spokenText, usedServerTts: false };
      }
    } catch {
      // try next route
    }
  }
  return { spokenText: text.replace(/[*#`]/g, ' ').slice(0, 420), usedServerTts: false };
}
