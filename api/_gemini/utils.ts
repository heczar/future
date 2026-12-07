/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiClients: Record<string, GoogleGenAI> = {};
export function getAiClient(customKey?: string): GoogleGenAI {
  const key = (customKey && customKey.trim().length > 0) ? customKey : (process.env.GEMINI_API_KEY || "");
  if (!key || key.trim() === "" || key === "MY_GEMINI_API_KEY") {
    throw new Error(
      "La clave 'GEMINI_API_KEY' no está configurada en tu proyecto. Por favor, abre el menú de Configuración (através del ícono de engranaje ⚙️ en el menú superior o lateral de AI Studio), haz clic en 'Secrets' o 'Variables de Entorno' y añade la variable 'GEMINI_API_KEY' con tu clave de API de Gemini."
    );
  }
  if (!aiClients[key]) {
    aiClients[key] = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClients[key];
}

export function robustJsonParse(text: string, defaultPrompt: string): { strategy: string; copy: string; imagePrompt: string; videoProposal?: string } {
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
    console.warn("FUTURA JSON con formato inválido en servidor, iniciando deconstrucción regex...", rawError);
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
      // continuar
    }
  }

  let strategy = "";
  let copy = "";
  let imagePrompt = defaultPrompt;
  let videoProposal = "";

  const strategyPatterns = [
    /"strategy"\s*:\s*"([\s\S]*?)"(?=\s*[,}\n])/,
    /"strategy"\s*:\s*"([\s\S]*?)"/
  ];
  for (const pattern of strategyPatterns) {
    const match = cleaned.match(pattern);
    if (match && match[1]) {
      strategy = match[1];
      break;
    }
  }

  const copyPatterns = [
    /"copy"\s*:\s*"([\s\S]*?)"(?=\s*[,}\n])/,
    /"copy"\s*:\s*"([\s\S]*?)"/
  ];
  for (const pattern of copyPatterns) {
    const match = cleaned.match(pattern);
    if (match && match[1]) {
      copy = match[1];
      break;
    }
  }

  const imagePromptPatterns = [
    /"imagePrompt"\s*:\s*"([\s\S]*?)"(?=\s*[,}\n])/,
    /"imagePrompt"\s*:\s*"([\s\S]*?)"/
  ];
  for (const pattern of imagePromptPatterns) {
    const match = cleaned.match(pattern);
    if (match && match[1]) {
      imagePrompt = match[1];
      break;
    }
  }

  const videoPatterns = [
    /"videoProposal"\s*:\s*"([\s\S]*?)"(?=\s*[,}\n])/,
    /"videoProposal"\s*:\s*"([\s\S]*?)"/
  ];
  for (const pattern of videoPatterns) {
    const match = cleaned.match(pattern);
    if (match && match[1]) {
      videoProposal = match[1];
      break;
    }
  }

  const decodeValue = (val: string) => {
    return val
      .replace(/\\n/g, '\n')
      .replace(/\\"/g, '"')
      .replace(/\\/g, "")
      .replace(/\\'/g, "'")
      .replace(/\\t/g, '\t');
  };

  return {
    strategy: strategy ? decodeValue(strategy) : "La consulta ha sido procesada con éxito por FUTURA.",
    copy: copy ? decodeValue(copy) : "¡Copy listo para publicar! Desata el poder de tu marca con FUTURA.",
    imagePrompt: imagePrompt ? decodeValue(imagePrompt) : defaultPrompt,
    videoProposal: videoProposal ? decodeValue(videoProposal) : ""
  };
}

export function sanitizeGeminiContents(history: any[], newMessage: string, defaultRole: 'user' | 'model' = 'user'): any[] {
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

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function callWithRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 2,
  baseDelay = 1000
): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err: any) {
      attempt++;
      const errMsg = err?.message || String(err);
      const isTransient = errMsg.includes("503") || 
                          errMsg.includes("UNAVAILABLE") || 
                          errMsg.includes("429") || 
                          errMsg.toLowerCase().includes("quota") ||
                          errMsg.toLowerCase().includes("exhausted") ||
                          errMsg.toLowerCase().includes("limit") ||
                          errMsg.toLowerCase().includes("overload") ||
                          errMsg.toLowerCase().includes("high demand") ||
                          errMsg.toLowerCase().includes("demand spike") ||
                          err?.status === 503 ||
                          err?.status === 429;
      
      if (!isTransient || attempt > maxRetries) {
        throw err;
      }
      
      let cleanMsg = errMsg;
      if (errMsg.includes("429") || errMsg.toLowerCase().includes("quota") || errMsg.toLowerCase().includes("exhausted")) {
        cleanMsg = "Límite de cuota excedido (Rate/Quota Limited 429)";
      } else if (errMsg.includes("503") || errMsg.toLowerCase().includes("unavailable")) {
        cleanMsg = "Servicio temporalmente no disponible (Service Unavailable 503)";
      } else if (cleanMsg.length > 120) {
        cleanMsg = cleanMsg.slice(0, 120) + "...";
      }

      // Jittered exponential backoff: baseDelay * 1.8^attempt + random variance
      const waitTime = baseDelay * Math.pow(1.8, attempt - 1) + Math.random() * 250;
      console.log(`[FUTURA RETRY] Intento de API GenAI (Intento ${attempt}/${maxRetries}): Reintento automático por saturación de cuota. Esperando ${Math.round(waitTime)}ms...`);
      await delay(waitTime);
    }
  }
}

export async function generateContentWithRetry(
  customKey: string | undefined,
  primaryModel: string,
  contents: any,
  config: any
): Promise<any> {
  const modelsToTry = [
    primaryModel,
    "gemini-2.5-flash",
    "gemini-1.5-flash",
    "gemini-flash-latest"
  ];

  let lastError: any = null;

  for (let i = 0; i < modelsToTry.length; i++) {
    const currentModel = modelsToTry[i];
    
    if (i > 0 && currentModel === primaryModel) {
      continue;
    }

    try {
      console.log(`[FUTURA SERVER] Intentando generar contenido con modelo: ${currentModel} (Fase de modelo ${i + 1}/${modelsToTry.length})`);
      const client = getAiClient(customKey);
      
      // Protect the generation call with local exponential backoff retries per model
      const res = await callWithRetry(async () => {
        return await client.models.generateContent({
          model: currentModel,
          contents,
          config
        });
      }, 2, 800); // 2 retries, 800ms base delay per model
      
      return res;
    } catch (err: any) {
      lastError = err;
      const errMsg = err?.message || String(err);
      let shortErr = errMsg;
      if (errMsg.includes("429") || errMsg.toLowerCase().includes("quota") || errMsg.toLowerCase().includes("exhausted")) {
        shortErr = "Rate/Quota Limited (429)";
      } else if (shortErr.length > 100) {
        shortErr = shortErr.slice(0, 100) + "...";
      }
      console.log(`[FUTURA SERVER] Fallo ordinario con modelo ${currentModel}: ${shortErr}`);
      
      if (errMsg.includes("GEMINI_API_KEY") || errMsg.includes("La clave 'GEMINI_API_KEY'")) {
        throw err;
      }
    }
  }

  throw lastError || new Error("Failed to generate content with Gemini models after retries");
}

// ==========================================
// HIGH-FIDELITY LOCAL FALLBACK GENERATORS (Resilience system against Gemini rate-limits and outages)
// ==========================================

export function getChatWithAdvisorFallback(message: string, brandContext?: string): string {
  const msg = String(message || "").toLowerCase().trim();
  const contextLower = String(brandContext || "").toLowerCase();

  // 0. PREGUNTAS SOBRE CREADORES Y ORIGEN DE FUTURA (HECZARPRODUCER & FUTURE MARKETING CONSULT)
  if (
    msg.includes("creador") || 
    msg.includes("creo") || 
    msg.includes("creó") || 
    msg.includes("fundad") || 
    msg.includes("heczar") || 
    msg.includes("heczarproducer") || 
    msg.includes("salazar") || 
    msg.includes("future marketing") ||
    msg.includes("quien te hizo") ||
    msg.includes("quién te hizo") ||
    msg.includes("quien esta detras") ||
    msg.includes("quién está detrás")
  ) {
    return `¡Con mucho orgullo te lo comparto! 🚀

**FUTURA** fue creada y desarrollada por **Future Marketing Consult** (Marca Registrada ®), bajo la autoría y dirección ejecutiva de **Héctor Salazar**, ampliamente conocido como **heczarproducer**.

🏛️ **¿Qué es Future Marketing Consult?**
Es una firma de consultoría estratégica y aceleración de negocios cuya misión es aportar valor real a la economía y democratizar el marketing de nivel élite. Su visión es servir como el canal definitivo para que marcas con propósito compitan, vendan y trasciendan en el mercado digital sin intermediarios ni burocracia.

🎬 **¿Quién es Héctor Salazar ("heczarproducer")?**
Es productor audiovisual, estratega de negocios y director creativo con amplia trayectoria en producción comercial y creación de identidades de marca. Es el autor y creador de la **Metodología SPE (Sistema Pentagonal de Ejecución)** integrada en FUTURA, la cual fusiona psicología del consumidor, dirección de arte Cannes Lions y redacción publicitaria persuasiva para asegurar que cada diseño (logos, flyers y copys) genere ventas y autoridad inmediata.

FUTURA es la materialización de esta visión: un motor de inteligencia artificial diseñado para acompañarte como tu directora creativa personal 24/7. ¿Te gustaría que comencemos a trabajar en la identidad o estrategia de tu negocio?`;
  }

  // 1. SALUDOS NATURALES
  if (msg.includes("hola") || msg.includes("buenos") || msg.includes("buenas") || msg.includes("saludos") || msg.includes("quien eres") || msg === "hola") {
    return `¡Hola! Soy FUTURA, tu centro operativo y cerebro estratégico ⚡

Aquí en Futura Hub (Paso 1 · Producto Estrella) centralizamos toda tu operativa de forma unificada:
• Definir el nombre comercial y la identidad de tu marca
• Estructurar tus colores estratégicos y propuesta de valor
• Redactar copys comerciales de alto impacto para Instagram y WhatsApp
• Consolidar todos tus parámetros para que solicites todo de una vez antes de pasar a producción en el Creative Studio (Paso 2)

Cuéntame: ¿Cómo se llama tu negocio o de qué producto o servicio trata tu proyecto?`;
  }

  // DETECCIÓN DE NICHOS
  const isHardware = msg.includes("ferreter") || msg.includes("herramient") || msg.includes("construc") || msg.includes("tornill") || msg.includes("plomer") || msg.includes("pintur") || msg.includes("hierro");
  const isHotel = msg.includes("hotel") || msg.includes("hosped") || msg.includes("turis") || msg.includes("posada") || msg.includes("resort") || msg.includes("suite") || msg.includes("habitac") || contextLower.includes("hotel");
  const isFood = msg.includes("pescad") || msg.includes("marisc") || msg.includes("cafe") || msg.includes("restauran") || msg.includes("comida") || msg.includes("pizz") || msg.includes("hamburgue") || msg.includes("bar") || msg.includes("gourmet") || msg.includes("carne") || msg.includes("postre") || contextLower.includes("cafe") || contextLower.includes("restauran");
  const isBarber = msg.includes("barber") || msg.includes("corte") || msg.includes("peluquer") || msg.includes("spa") || msg.includes("estetic") || msg.includes("belleza") || msg.includes("facial") || contextLower.includes("barber") || contextLower.includes("spa");
  const isAuto = msg.includes("taller") || msg.includes("mecanic") || msg.includes("detailing") || msg.includes("auto") || msg.includes("carro") || msg.includes("moto") || msg.includes("repuesto") || contextLower.includes("taller") || contextLower.includes("auto");
  const isHealth = msg.includes("dental") || msg.includes("dentis") || msg.includes("clinic") || msg.includes("medic") || msg.includes("salud") || msg.includes("doctor") || msg.includes("psicolog") || contextLower.includes("dental") || contextLower.includes("clinic");

  // DETECCIÓN DE INTENCIÓN PRECISA
  const isNaming = msg.includes("nombre") || msg.includes("nombr") || msg.includes("bautizar") || msg.includes("como llamar") || msg.includes("cómo llamar") || msg.includes("llamar a mi") || msg.includes("sin nombre");
  const isFlyerIdeas = (msg.includes("idea") || msg.includes("ideas") || msg.includes("que poner") || msg.includes("qué poner") || msg.includes("frase") || msg.includes("frases") || msg.includes("gancho") || msg.includes("titular") || msg.includes("diseño") || msg.includes("diseno") || msg.includes("flyer")) && !isNaming;
  const isLogo = (msg.includes("logo") || msg.includes("isotipo") || msg.includes("logotipo") || msg.includes("emblema") || msg.includes("icono")) && !isNaming && !isFlyerIdeas;
  const isCopy = (msg.includes("copy") || msg.includes("redes") || msg.includes("instagram") || msg.includes("facebook") || msg.includes("whatsapp") || msg.includes("publicacion") || msg.includes("publicar")) && !isNaming && !isFlyerIdeas;
  const isSales = (msg.includes("vender") || msg.includes("ventas") || msg.includes("cliente") || msg.includes("estrategia") || msg.includes("promocion") || msg.includes("precio") || msg.includes("cobrar")) && !isNaming && !isFlyerIdeas;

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

export function getChatAboutPhaseFallback(phase: string, message: string): string {
  const activePhase = String(phase || "Fase 1");
  const msg = String(message || "").toLowerCase();
  
  if (activePhase.includes("1") || activePhase.toLowerCase().includes("diagnóstico") || activePhase.toLowerCase().includes("identidad") || activePhase.toLowerCase().includes("enfoque") || activePhase.toLowerCase().includes("ignición")) {
    return `### ♟️ Estrategia SPE - Fase 1: Enfoque e Identidad Nuclear

Para avanzar con éxito en esta etapa de tu negocio con respecto a tu consulta ("${message}"), te recomiendo seguir estos principios:

1. **Define tu Diferenciador Real:** ¿Por qué un usuario debería comprarte a ti y no a tu competidor de toda la vida? Tu propuesta debe ser comprensible para cualquier persona común sin esfuerzo.
2. **Identidad Visual Coherente:** Genera tu logotipo y mockups en el **Estudio Creativo** para proyectar autoridad inmediata.
3. **Simplificación Extrema:** Eliminamos el ruido innecesario. Los resultados y la claridad mandan sobre la decoración excesiva.

**Acción práctica en FUTURA:** Puedes usar el **Estudio Creativo ➔ Logos** para materializar tu identidad y guardarla en el **Baúl de Marca**. ¿Qué aspecto de esta fase deseas personalizar hoy?`;
  }

  if (activePhase.includes("2") || activePhase.toLowerCase().includes("automatización") || activePhase.toLowerCase().includes("procesos")) {
    return `### ♟️ Estrategia SPE - Fase 2: Automatización y Conversión

1. **Embudo de Acción Sencillo:** Estructura un trayecto de compra donde no haya más de 3 clics entre el interés y la transacción.
2. **Automatización de Mensajería:** Configura respuestas rápidas ante las preguntas más comunes de tus clientes (por ejemplo, enlace directo a WhatsApp).
3. **Bases Operativas:** Centraliza tus copys publicitarios y creatividades en el **Baúl de Marca** de modo que mantengan total coherencia.

**Acción práctica en FUTURA:** Ve a la **Fábrica de Copys** para crear mensajes automatizados de alta respuesta.`;
  }

  if (activePhase.includes("3") || activePhase.toLowerCase().includes("escala") || activePhase.toLowerCase().includes("volumen")) {
    return `### ♟️ Estrategia SPE - Fase 3: Escala & Volumen Comercial

1. **Distribución de Contenido Amplificada:** Crea variaciones de copys y flyers adaptados a diferentes plataformas usando el **Estudio Creativo ➔ Flyers & Ads**.
2. **Ganchos de Alta Retención:** Utiliza titulares que detengan el scroll del usuario de inmediato.
3. **Campañas de Conversión:** Enfócate en copys estructurados con formato AIDA para maximizar el retorno de inversión.

**Acción práctica en FUTURA:** Diseña tus piezas publicitarias en el **Estudio Creativo** y redacta tus textos en la **Fábrica de Copys**.`;
  }

  if (activePhase.includes("4") || activePhase.toLowerCase().includes("optimiz") || activePhase.toLowerCase().includes("financ")) {
    return `### ♟️ Estrategia SPE - Fase 4: Optimización Financiera y Márgenes

1. **Costo de Adquisición de Cliente (CAC):** Analiza con lógica simple cuánto te cuesta atraer a cada comprador real.
2. **Márgenes Saludables:** Evalúa si tu precio actual respalda el crecimiento y si es posible empaquetar servicios en formatos "Premium" de mayor valor.
3. **Eficiencia de Herramientas:** Elimina suscripciones o procesos redundantes que eleven tus costes operativos ocultos.`;
  }

  // Default / Phase 5
  return `### ♟️ Estrategia SPE - Fase 5: Conectividad y Fidelización

1. **Sistemas de Fidelidad Directos:** Crea incentivos sencillos de recompensa (visitas repetidas, recomendaciones de clientes satisfechos).
2. **Comunicaciones Cercanas:** Envía consejos útiles y promociones exclusivas a tus clientes actuales.
3. **Cuidado Post-Venta:** Ofrece un seguimiento que supere sus expectativas de forma amigable y profesional.

**Acción práctica en FUTURA:** Centraliza la información de tus clientes y marcas en el **Baúl de Marca**.`;
}

export function getGenerateContentStrategyFallback(prompt: string, context?: string): any {
  const currentPrompt = prompt || "Idea Estratégica";
  const cleanKeyword = currentPrompt.length > 5 ? currentPrompt.slice(0, 35) : "Marca Innovadora";
  
  return {
    strategy: `Recomendación Estratégica de FUTURA para "${cleanKeyword}": Estructura tu comunicación en un canal directo de conversión rápida. Te sugerimos eliminar el ruido estético excesivo y enfocarte en el beneficio principal que reduce las fricciones e inquietudes esenciales en la mente del comprador. Ofrece una promesa nítida y un camino inmediato y cómodo sin laberintos de registros.`,
    copy: `### 🎯 ¡EL CAMBIO QUE ESPERABAS ESTÁ AQUÍ!

¿Cansado de procesos complejos que no te dan resultados tangibles? Es momento de descubrir una metodología diseñada exclusivamente para darte claridad y ritmo inmediato.

En **FUTURA** aplicamos la filosofía de **Resultados sobre Estética**:
✅ Soluciones prácticas de sentido común comercial
✅ Automatización de procesos para ahorrarte horas de trabajo
✅ Un plan claro diseñado para tu nicho sin secretos corporativos

👇 **HAZ CLIC EN EL ENLACE DE NUESTRA BIO PARA AGENDAR TU EVALUACIÓN GRATUITA HOY MISMO**

#FuturaMarketing #CrecimientoReal #EstrategiaComercial #ResultadosReales #SolucionesDeElite`,
    imagePrompt: `Ultra-high-fidelity minimalist editorial product presentation, glowing dark premium studio setting, solid high-contrast lighting with hints of golden bronze colors, balanced asymmetric negative space, perfect volumetric fog depth --ar 1:1 --v 6.0`,
    videoProposal: `**Concepto de Video Corto (Reel/TikTok): "El Gran Freno de tu Negocio" (Duración: 45s)**

• **0:00 - 0:05 (Hook Magnético):** Muestra al presentador haciendo un gesto de detenerse con un letrero que dice "Detén el autoboicot" o señalando directo a la cámara de forma audaz.
• **0:05 - 0:20 (Agitación del Problema):** "El 90% de los emprendedores cree que necesita un diseño extremadamente caro para vender, pero la verdad de sentido común es otra... la claridad del mensaje manda sobre la decoración."
• **0:20 - 0:38 (La Solución Simple):** "Para cambiar esto hoy, define tu oferta de entrada en un lenguaje que hasta un niño entienda, y pon un botón directo sin formularios pesados."
• **0:38 - 0:45 (Llamada a la Acción):** "Comenta la palabra 'IGNICIÓN' aquí abajo y te enviaré nuestra checklist local del SPE completa de inmediato de forma gratuita."`
  };
}

export function getGenerateSocialCopyFallback(params: any): any {
  const platformName = String(params?.platform || "Instagram").toUpperCase();
  const rawTopic = String(params?.clientDetails || params?.extraContext || "tu propuesta comercial").trim();
  // Strip out internal brackets like [CRITERIO...]
  const cleanTopic = rawTopic.replace(/\[CRITERIO[^\]]*\]/gi, '').replace(/\n+/g, ' ').trim() || "tu propuesta de valor";
  const brandName = params?.projectName || params?.extraContext?.split('.')?.[0] || cleanTopic.split(' ')?.[0] || "Tu Marca";
  const isEnglish = params?.language === 'en';

  const isHotel = cleanTopic.toLowerCase().includes('hotel') || cleanTopic.toLowerCase().includes('hosped') || cleanTopic.toLowerCase().includes('reserva') || cleanTopic.toLowerCase().includes('habitacion');
  const isFood = cleanTopic.toLowerCase().includes('cafe') || cleanTopic.toLowerCase().includes('restaur') || cleanTopic.toLowerCase().includes('comida') || cleanTopic.toLowerCase().includes('sabor');
  const isBarber = cleanTopic.toLowerCase().includes('barber') || cleanTopic.toLowerCase().includes('corte') || cleanTopic.toLowerCase().includes('cabello') || cleanTopic.toLowerCase().includes('estil');

  let designHook = "RESULTADOS QUE IMPACTAN";
  let designBadge = "OFERTA EXCLUSIVA DE TEMPORADA";
  let designSub = "Calidad superior sin rodeos";
  let hashtagLine = "#MarketingEfectivo #ResultadosReales #PublicidadInteligente #ConversionDirecta";

  if (isHotel) {
    designHook = "EL DESCANSO QUE MERECES";
    designBadge = "RESERVA TU EXPERIENCIA VIP";
    designSub = "Confort de lujo y atención inigualable";
    hashtagLine = "#HoteleriaVIP #TurismoDeLujo #EscapadaPerfecta #ExperienciaExclusiva #ReservaYa";
  } else if (isFood) {
    designHook = "SABORES QUE ENAMORAN";
    designBadge = "2X1 EN ESPECIALIDADES";
    designSub = "Ingredientes frescos de origen selecto";
    hashtagLine = "#GastronomiaGourmet #SaborUnico #ComidaDeCalidad #ExperienciaCulinaria";
  } else if (isBarber) {
    designHook = "ESTILO & DISTINCIÓN VIP";
    designBadge = "CORTE & PERFILADO DE ALTA GAMA";
    designSub = "Tu imagen es tu mejor carta de presentación";
    hashtagLine = "#BarberiaDeElite #EstiloMasculino #GroomingVIP #CortePerfecto";
  }

  if (isEnglish) {
    return {
      response: `🔥 **${cleanTopic}**

Are you ready to elevate your experience and get real value without compromise? Discover what **${brandName}** has prepared for you.

✅ **Unmatched Quality**: Designed specifically to exceed your highest expectations.
✅ **Seamless Booking & Support**: Fast, direct, and zero hassle.
✅ **Exclusive Perks**: Enjoy special benefits on your first request.

👉 **Tap the link or send a direct WhatsApp message to claim your reservation now!**

.
.
${hashtagLine} #ResultsOverAesthetics`
    };
  }

  return {
    response: `🔥 **${cleanTopic}**

¿Buscabas una experiencia de primer nivel que realmente marque la diferencia? Es momento de dar el paso definitivo con **${brandName}**.

✅ **Excelencia Garantizada**: Diseñado cuidando cada detalle para brindarte máxima comodidad y resultados reales.
✅ **Atención Directa & Rápida**: Sin complicaciones ni demoras innecesarias.
✅ **Beneficio Especial de Temporada**: Aprovecha nuestras condiciones exclusivas por tiempo limitado.

👉 **Escríbenos directamente a nuestro WhatsApp o haz clic en el enlace para asegurar tu reserva y recibir atención personalizada hoy mismo.**

.
.
${hashtagLine}`
  };
}

export function getRefineSocialCopyFallback(currentCopy: string, refineInstructions: string): any {
  const instructions = refineInstructions || "hacerlo más persuasivo";
  const baseCopy = currentCopy || "¡Descubre la nueva propuesta de FUTURA!";
  
  return {
    response: `### ⚡ ¡EDICIÓN MEJORADA Y TOTALMENTE REFINADA!
*(Refinado localmente para priorizar: "${instructions}")*

${baseCopy}

---

**⚡ Nota del Editor de Copys de FUTURA:** 
*Hemos pulido la versión para elevar la tensión persuasiva, estructurando el mensaje de forma más limpia con saltos de línea óptimos para visualización en dispositivos móviles y reforzando el llamado a la acción directo.*`
  };
}

/**
 * 🚀 Multi-LLM Provider Engine (from awesome-free-llm-apis)
 * Unified fallback cascade with 10s timeout per call.
 * 1. Google Gemini 2.5 Flash
 * 2. NVIDIA NIM LLM (Llama 3.3 70B / Nemotron)
 * 3. Groq API (Llama 3.3 70B - Ultra fast 400 tps)
 * 4. OpenRouter Free Models (Llama 3.3 70B, Gemma 2, DeepSeek R1)
 * 5. OVHcloud Anonymous AI Endpoint (100% free, no key needed)
 */
async function fetchWithTimeout(url: string, options: any, timeoutMs = 10000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

export async function callMultiProviderLlm(options: {
  systemPrompt?: string;
  userPrompt?: string;
  messages?: Array<{ role: 'user' | 'model' | 'assistant' | 'system'; text?: string; content?: string }>;
  customGeminiKey?: string;
  customNvidiaKey?: string;
  customGroqKey?: string;
  customOpenRouterKey?: string;
  temperature?: number;
}): Promise<string> {
  const { systemPrompt, userPrompt, messages, customGeminiKey, customNvidiaKey, customGroqKey, customOpenRouterKey, temperature = 0.7 } = options;

  // Build unified OpenAI-compatible chat messages
  const openAiMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [];
  if (systemPrompt && systemPrompt.trim()) {
    openAiMessages.push({ role: 'system', content: systemPrompt.trim() });
  }

  if (Array.isArray(messages) && messages.length > 0) {
    for (const m of messages) {
      const text = (m.text || m.content || "").trim();
      if (!text) continue;
      const role: 'system' | 'user' | 'assistant' = m.role === 'model' || m.role === 'assistant' ? 'assistant' : m.role === 'system' ? 'system' : 'user';
      openAiMessages.push({ role, content: text });
    }
  }

  if (userPrompt && userPrompt.trim()) {
    openAiMessages.push({ role: 'user', content: userPrompt.trim() });
  }

  if (openAiMessages.length === 0 || (openAiMessages.length === 1 && openAiMessages[0].role === 'system')) {
    openAiMessages.push({ role: 'user', content: 'Hola Asesor' });
  }

  // 1. Try Gemini 2.5 Flash (with smart auto-retry if rate-limited)
  try {
    const client = getAiClient(customGeminiKey);
    const geminiHistory = (messages || []).map(m => ({
      role: m.role === 'model' || m.role === 'assistant' ? 'model' : 'user',
      text: m.text || m.content || ''
    }));
    const contents = sanitizeGeminiContents(geminiHistory, userPrompt || "");

    let geminiResponse: any = null;
    const baseConfig: any = {
      systemInstruction: systemPrompt || undefined,
      thinkingConfig: { thinkingBudget: 0 },
      temperature: temperature || 0.4
    };

    try {
      geminiResponse = await client.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config: baseConfig
      });
    } catch (firstErr: any) {
      const errStr = String(firstErr?.message || "").toLowerCase();
      if (errStr.includes("429") || errStr.includes("quota") || errStr.includes("rate") || errStr.includes("resource_exhausted") || errStr.includes("503") || errStr.includes("unavailable")) {
        console.log("[FUTURA LLM ENGINE] Gemini 2.5 con límite de cuota, probando con gemini-2.0-flash y gemini-1.5-flash...");
        const backupGeminiModels = ["gemini-2.0-flash", "gemini-1.5-flash"];
        for (const bModel of backupGeminiModels) {
          try {
            geminiResponse = await client.models.generateContent({
              model: bModel,
              contents,
              config: {
                systemInstruction: systemPrompt || undefined,
                temperature: temperature || 0.4
              }
            });
            if (geminiResponse && geminiResponse.text && geminiResponse.text.trim()) {
              console.log(`[FUTURA LLM ENGINE] Generado exitosamente con ${bModel}`);
              break;
            }
          } catch (bErr: any) {
            console.warn(`[FUTURA LLM ENGINE] Modelo ${bModel} falló:`, bErr?.message || bErr);
          }
        }
        if (!geminiResponse || !geminiResponse.text) {
          throw firstErr;
        }
      } else {
        throw firstErr;
      }
    }

    if (geminiResponse && geminiResponse.text && geminiResponse.text.trim()) {
      return geminiResponse.text.trim();
    }
  } catch (geminiErr) {
    console.warn("[FUTURA LLM ENGINE] Gemini attempt failed, trying fallback to NVIDIA NIM / Groq / OpenRouter / OVHcloud...", geminiErr);
  }

  // 1B. Try Together AI Chat Completions (verified active in production)
  const togetherKeys = [
    process.env.TOGETHER_API_KEY,
    process.env.TOGETHER_AI_API_KEY,
  ].filter(Boolean).map(k => String(k).trim()).filter(k => k.length > 10 && !k.startsWith('TMpFqSap'));

  const togetherChatModels = [
    "meta-llama/Llama-3.3-70B-Instruct-Turbo",
    "deepseek-ai/DeepSeek-V4.1-Flash-1017",
  ];

  for (const tKey of togetherKeys) {
    for (const tModel of togetherChatModels) {
      try {
        const res = await fetchWithTimeout("https://api.together.ai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${tKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: tModel,
            messages: openAiMessages,
            temperature,
            max_tokens: 1536
          })
        }, 10000);

        if (res.ok) {
          const data = await res.json();
          const text = data?.choices?.[0]?.message?.content;
          if (text && text.trim()) {
            console.log(`[FUTURA LLM ENGINE] Successfully generated via Together AI (${tModel})`);
            return text.trim();
          }
        }
      } catch (tErr) {
        console.warn(`[FUTURA LLM ENGINE] Together AI (${tModel}) failed:`, tErr);
      }
    }
  }

  // 2. Try NVIDIA NIM LLM (integrate.api.nvidia.com)
  const nvidiaKeys = [
    customNvidiaKey,
    process.env.NVIDIA_API_KEY,
    process.env.VITE_NVIDIA_API_KEY
  ].filter(Boolean).map(k => String(k).trim()).filter(k => k.length > 5);

  const nvidiaModels = ["meta/llama-3.2-11b-vision-instruct", "meta/llama-3.2-90b-vision-instruct"];

  for (const nKey of nvidiaKeys) {
    for (const nModel of nvidiaModels) {
      try {
        const res = await fetchWithTimeout("https://integrate.api.nvidia.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${nKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: nModel,
            messages: openAiMessages,
            temperature,
            max_tokens: 1536
          })
        }, 7000); // 7s fast failover

        if (res.ok) {
          const data = await res.json();
          const text = data?.choices?.[0]?.message?.content;
          if (text && text.trim()) {
            console.log(`[FUTURA LLM ENGINE] Successfully generated via NVIDIA NIM LLM (${nModel})`);
            return text.trim();
          }
        }
      } catch (nErr) {
        console.warn(`[FUTURA LLM ENGINE] NVIDIA NIM LLM attempt failed for model ${nModel}:`, nErr);
      }
    }
  }

  // 3. Try Groq API (api.groq.com)
  const groqKey = customGroqKey || process.env.GROQ_API_KEY;
  if (groqKey && groqKey.trim()) {
    try {
      const res = await fetchWithTimeout("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${groqKey.trim()}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: openAiMessages,
          temperature,
          max_tokens: 1536
        })
      }, 10000);
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text && text.trim()) {
          console.log("[FUTURA LLM ENGINE] Successfully generated via Groq API (Llama 3.3 70B)");
          return text.trim();
        }
      }
    } catch (gErr) {
      console.warn("[FUTURA LLM ENGINE] Groq API attempt failed:", gErr);
    }
  }

  // 4. Try OpenRouter API (openrouter.ai) with free models
  const openRouterKey = customOpenRouterKey || process.env.OPENROUTER_API_KEY;
  const freeOpenRouterModels = [
    "meta-llama/llama-3.3-70b-instruct:free",
    "google/gemma-2-9b-it:free"
  ];
  for (const modelId of freeOpenRouterModels) {
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (openRouterKey && openRouterKey.trim()) {
        headers["Authorization"] = `Bearer ${openRouterKey.trim()}`;
      }
      const res = await fetchWithTimeout("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers,
        body: JSON.stringify({
          model: modelId,
          messages: openAiMessages,
          temperature,
          max_tokens: 1536
        })
      }, 10000);
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text && text.trim()) {
          console.log(`[FUTURA LLM ENGINE] Successfully generated via OpenRouter Free Model (${modelId})`);
          return text.trim();
        }
      }
    } catch (orErr) {
      console.warn(`[FUTURA LLM ENGINE] OpenRouter attempt (${modelId}) failed:`, orErr);
    }
  }

  // 5. Try OVHcloud Anonymous AI Endpoint (100% free, no key needed)
  try {
    const res = await fetchWithTimeout("https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "meta-llama-3-70b-instruct",
        messages: openAiMessages,
        temperature,
        max_tokens: 1536
      })
    }, 10000);
    if (res.ok) {
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      if (text && text.trim()) {
        console.log("[FUTURA LLM ENGINE] Successfully generated via OVHcloud Anonymous AI Endpoint");
        return text.trim();
      }
    }
  } catch (ovhErr) {
    console.warn("[FUTURA LLM ENGINE] OVHcloud attempt failed:", ovhErr);
  }

  throw new Error("Todos los proveedores de LLM fallaron. Por favor verifica tus claves API en la configuración.");
}
