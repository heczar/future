import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Flame,
  Play,
  Pause,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Plus,
  Clock,
  RotateCcw,
  Radio,
  FileText,
  Sparkles,
  Sliders,
  ArrowDown
} from 'lucide-react';

interface TeleprompterPhrase {
  id: string;
  category: 'spe_vertices' | 'punchlines' | 'objections' | 'hooks' | 'cta' | 'custom';
  categoryLabel: string;
  badgeColor: string;
  phrase: string;
  contextNote?: string;
}

const EXTENDED_PHRASES: TeleprompterPhrase[] = [
  {
    "id": "ph_1",
    "category": "hooks",
    "categoryLabel": "🔴 GANCHO 01",
    "badgeColor": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "phrase": "En los negocios, lo que no se ve de primer nivel... se negocia a la baja.",
    "contextNote": "Dilo en los primeros 3 minutos para fijar autoridad absoluta."
  },
  {
    "id": "ph_2",
    "category": "hooks",
    "categoryLabel": "🔴 GANCHO 02",
    "badgeColor": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "phrase": "Tu marca actual está compitiendo en primera división con uniforme de entrenamiento.",
    "contextNote": "Metáfora deportiva que todo empresario entiende."
  },
  {
    "id": "ph_3",
    "category": "hooks",
    "categoryLabel": "🔴 GANCHO 03",
    "badgeColor": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "phrase": "El mercado no premia al que tiene el mejor producto en silencio; corona al que impone autoridad a primera vista.",
    "contextNote": "Rompe la creencia de que el producto se vende solo."
  },
  {
    "id": "ph_4",
    "category": "hooks",
    "categoryLabel": "🔴 GANCHO 04",
    "badgeColor": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "phrase": "¿Rolex baila en TikTok? ¿Apple usa plantillas de Canva? No. Ellos dominan la Arquitectura de Percepción.",
    "contextNote": "Destruye de golpe el mito del contenido basura."
  },
  {
    "id": "ph_5",
    "category": "hooks",
    "categoryLabel": "🔴 GANCHO 05",
    "badgeColor": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "phrase": "Si un cliente entra a tu perfil y en 3 segundos no siente que eres el líder, ya perdiste la venta.",
    "contextNote": "La regla de la atención instantánea."
  },
  {
    "id": "ph_6",
    "category": "hooks",
    "categoryLabel": "🔴 GANCHO 06",
    "badgeColor": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "phrase": "La mayoría de los negocios no cierran por falta de clientes; cierran por falta de estatus.",
    "contextNote": "Enfoca la conversación en el valor de marca."
  },
  {
    "id": "ph_7",
    "category": "hooks",
    "categoryLabel": "🔴 GANCHO 07",
    "badgeColor": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "phrase": "Dejar que tu negocio se vea barato cuando tu servicio es excelente es el mayor autosabotaje comercial.",
    "contextNote": "Despierta incomodidad productiva en la audiencia."
  },
  {
    "id": "ph_8",
    "category": "hooks",
    "categoryLabel": "🔴 GANCHO 08",
    "badgeColor": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "phrase": "Tu cliente no te compara con la tienda de la esquina; te compara con el estándar visual que ve en su pantalla todo el día.",
    "contextNote": "Explica la competencia por estándares globales."
  },
  {
    "id": "ph_9",
    "category": "hooks",
    "categoryLabel": "🔴 GANCHO 09",
    "badgeColor": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "phrase": "No existe producto caro; existe presentación que no justifica el precio.",
    "contextNote": "El núcleo de la psicología del alto ticket."
  },
  {
    "id": "ph_10",
    "category": "hooks",
    "categoryLabel": "🔴 GANCHO 10",
    "badgeColor": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "phrase": "Si estás cansado de que te pidan rebajas, el problema no es lo que cobras, es cómo te ves.",
    "contextNote": "Diagnóstico directo a la herida del negocio."
  },
  {
    "id": "ph_11",
    "category": "hooks",
    "categoryLabel": "🔴 GANCHO 11",
    "badgeColor": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "phrase": "El dinero sigue a la autoridad; la desconfianza persigue a lo genérico.",
    "contextNote": "Axioma comercial para repetir como punchline."
  },
  {
    "id": "ph_12",
    "category": "hooks",
    "categoryLabel": "🔴 GANCHO 12",
    "badgeColor": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "phrase": "Un logo pixelado es una declaración pública de que tu empresa no cuida los detalles.",
    "contextNote": "Cuestiona el estándar actual del espectador."
  },
  {
    "id": "ph_13",
    "category": "hooks",
    "categoryLabel": "🔴 GANCHO 13",
    "badgeColor": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "phrase": "La estética es el primer filtro cognitivo del cerebro humano: o enamoras a primera vista, o te ignoran.",
    "contextNote": "Argumento neurocientífico de compra."
  },
  {
    "id": "ph_14",
    "category": "hooks",
    "categoryLabel": "🔴 GANCHO 14",
    "badgeColor": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "phrase": "Vender con mala imagen es empujar un auto sin ruedas: cuesta el triple y no llegas a ninguna parte.",
    "contextNote": "Metáfora de fricción comercial."
  },
  {
    "id": "ph_15",
    "category": "hooks",
    "categoryLabel": "🔴 GANCHO 15",
    "badgeColor": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "phrase": "Si tu presencia digital no te da orgullo mostrarla en una reunión, tu cliente tampoco confiará en ti.",
    "contextNote": "Confrontación de coherencia empresarial."
  },
  {
    "id": "ph_16",
    "category": "pricing",
    "categoryLabel": "🟠 PRECIOS 16",
    "badgeColor": "text-orange-400 border-orange-400/30 bg-orange-400/10",
    "phrase": "Cuando tu marca luce monumental, tus precios dejan de discutirse.",
    "contextNote": "La ley de la percepción incuestionable."
  },
  {
    "id": "ph_17",
    "category": "pricing",
    "categoryLabel": "🟠 PRECIOS 17",
    "badgeColor": "text-orange-400 border-orange-400/30 bg-orange-400/10",
    "phrase": "El cliente asume que eres caro porque eres el mejor; cuando te ve barato, asume que algo escondes.",
    "contextNote": "La sospecha natural ante lo barato."
  },
  {
    "id": "ph_18",
    "category": "pricing",
    "categoryLabel": "🟠 PRECIOS 18",
    "badgeColor": "text-orange-400 border-orange-400/30 bg-orange-400/10",
    "phrase": "El cliente que te busca por barato, por barato te va a abandonar cuando aparezca alguien 10 centavos menor.",
    "contextNote": "Destruye la trampa de la guerra de precios."
  },
  {
    "id": "ph_19",
    "category": "pricing",
    "categoryLabel": "🟠 PRECIOS 19",
    "badgeColor": "text-orange-400 border-orange-400/30 bg-orange-400/10",
    "phrase": "El cliente de alto ticket no busca una ganga; busca seguridad, estatus y certeza.",
    "contextNote": "Perfil del comprador premium."
  },
  {
    "id": "ph_20",
    "category": "pricing",
    "categoryLabel": "🟠 PRECIOS 20",
    "badgeColor": "text-orange-400 border-orange-400/30 bg-orange-400/10",
    "phrase": "El diseño barato te ahorra cien dólares hoy, pero te cuesta cincuenta mil en ventas perdidas en un año.",
    "contextNote": "El ROI real de la inversión en branding."
  },
  {
    "id": "ph_21",
    "category": "pricing",
    "categoryLabel": "🟠 PRECIOS 21",
    "badgeColor": "text-orange-400 border-orange-400/30 bg-orange-400/10",
    "phrase": "Lo barato te mantiene ocupado; la autoridad te hace millonario.",
    "contextNote": "Frase insignia para elevar la energía del chat."
  },
  {
    "id": "ph_22",
    "category": "pricing",
    "categoryLabel": "🟠 PRECIOS 22",
    "badgeColor": "text-orange-400 border-orange-400/30 bg-orange-400/10",
    "phrase": "Subir precios no es un acto de valentía; es consecuencia de blindar tu percepción de marca.",
    "contextNote": "Cómo justificar aumentos tarifarios."
  },
  {
    "id": "ph_23",
    "category": "pricing",
    "categoryLabel": "🟠 PRECIOS 23",
    "badgeColor": "text-orange-400 border-orange-400/30 bg-orange-400/10",
    "phrase": "Cobrar poco no te hace humilde; te hace vulnerable a cualquier crisis.",
    "contextNote": "Llamado a la responsabilidad financiera."
  },
  {
    "id": "ph_24",
    "category": "pricing",
    "categoryLabel": "🟠 PRECIOS 24",
    "badgeColor": "text-orange-400 border-orange-400/30 bg-orange-400/10",
    "phrase": "El mercado premium existe en todas partes; solo que no le compra a marcas que parecen del montón.",
    "contextNote": "Elimina la excusa de la ubicación geográfica."
  },
  {
    "id": "ph_25",
    "category": "pricing",
    "categoryLabel": "🟠 PRECIOS 25",
    "badgeColor": "text-orange-400 border-orange-400/30 bg-orange-400/10",
    "phrase": "Una marca de lujo no compite por características técnicas; compite por sentimiento de pertenencia.",
    "contextNote": "El valor emocional del estatus."
  },
  {
    "id": "ph_26",
    "category": "pricing",
    "categoryLabel": "🟠 PRECIOS 26",
    "badgeColor": "text-orange-400 border-orange-400/30 bg-orange-400/10",
    "phrase": "Si compites por precio eres una mercancía. Si compites por autoridad eres un monopolio personal.",
    "contextNote": "Principio de diferenciación radical."
  },
  {
    "id": "ph_27",
    "category": "pricing",
    "categoryLabel": "🟠 PRECIOS 27",
    "badgeColor": "text-orange-400 border-orange-400/30 bg-orange-400/10",
    "phrase": "El costo de la inacción es el impuesto más caro que paga un empresario.",
    "contextNote": "Urgencia para tomar decisiones hoy."
  },
  {
    "id": "ph_28",
    "category": "pricing",
    "categoryLabel": "🟠 PRECIOS 28",
    "badgeColor": "text-orange-400 border-orange-400/30 bg-orange-400/10",
    "phrase": "La gente tiene dinero para iPhones de $1,500; lo que no quieren es dárselo a quien se ve amateur.",
    "contextNote": "Evidencia palpable de prioridades de gasto."
  },
  {
    "id": "ph_29",
    "category": "pricing",
    "categoryLabel": "🟠 PRECIOS 29",
    "badgeColor": "text-orange-400 border-orange-400/30 bg-orange-400/10",
    "phrase": "La percepción de valor es la única diferencia entre un café de $1 y un café de $7 en Starbucks.",
    "contextNote": "El caso más claro de arquitectura de percepción."
  },
  {
    "id": "ph_30",
    "category": "pricing",
    "categoryLabel": "🟠 PRECIOS 30",
    "badgeColor": "text-orange-400 border-orange-400/30 bg-orange-400/10",
    "phrase": "Cuando cambias tu presentación visual, cambias el tipo de clientes que tocan a tu puerta.",
    "contextNote": "El filtro automático de clientes indeseados."
  },
  {
    "id": "ph_31",
    "category": "bleeding",
    "categoryLabel": "🟡 SANGRADO 31",
    "badgeColor": "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
    "phrase": "El sangrado invisible: clientes con dinero que vieron tu perfil descuidado y se fueron en silencio.",
    "contextNote": "Revela la pérdida silenciosa de facturación."
  },
  {
    "id": "ph_32",
    "category": "bleeding",
    "categoryLabel": "🟡 SANGRADO 32",
    "badgeColor": "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
    "phrase": "El cliente que no te compra nunca te dice por qué; simplemente le paga a tu competencia.",
    "contextNote": "Muestra la realidad cruda del mercado."
  },
  {
    "id": "ph_33",
    "category": "bleeding",
    "categoryLabel": "🟡 SANGRADO 33",
    "badgeColor": "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
    "phrase": "No te das cuenta de lo que estás perdiendo porque nunca llegó a tu cuenta bancaria.",
    "contextNote": "Incomodidad constructiva para el dueño."
  },
  {
    "id": "ph_34",
    "category": "bleeding",
    "categoryLabel": "🟡 SANGRADO 34",
    "badgeColor": "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
    "phrase": "Tener un buen producto y mala marca es como tener un Ferrari en una cochera de tierra sin motor.",
    "contextNote": "Metáfora visual contundente."
  },
  {
    "id": "ph_35",
    "category": "bleeding",
    "categoryLabel": "🟡 SANGRADO 35",
    "badgeColor": "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
    "phrase": "Las agencias tradicionales venden posts; nosotros construimos imperios visuales para facturar más.",
    "contextNote": "Diferenciador absoluto de Futura."
  },
  {
    "id": "ph_36",
    "category": "bleeding",
    "categoryLabel": "🟡 SANGRADO 36",
    "badgeColor": "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
    "phrase": "Llenar el feed de posts bonitos sin estrategia es coleccionar aplausos mientras la caja sigue vacía.",
    "contextNote": "Likes versus facturación real."
  },
  {
    "id": "ph_37",
    "category": "bleeding",
    "categoryLabel": "🟡 SANGRADO 37",
    "badgeColor": "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
    "phrase": "El branding no es un gasto operativo; es el activo más rentable que jamás vas a construir.",
    "contextNote": "Cambio de mentalidad de gasto a inversión."
  },
  {
    "id": "ph_38",
    "category": "bleeding",
    "categoryLabel": "🟡 SANGRADO 38",
    "badgeColor": "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
    "phrase": "Un buen diseño hace que el cliente sienta que sería un error no comprarte a ti.",
    "contextNote": "El sesgo cognitivo de la alta calidad."
  },
  {
    "id": "ph_39",
    "category": "bleeding",
    "categoryLabel": "🟡 SANGRADO 39",
    "badgeColor": "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
    "phrase": "La mediocridad visual es el impuesto silencioso de los negocios que temen invertir en grande.",
    "contextNote": "Estimula la ambición del espectador."
  },
  {
    "id": "ph_40",
    "category": "bleeding",
    "categoryLabel": "🟡 SANGRADO 40",
    "badgeColor": "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
    "phrase": "Tu negocio no necesita más seguidores; necesita imagen que convierta curiosos en compradores.",
    "contextNote": "Destruye la métrica de vanidad de seguidores."
  },
  {
    "id": "ph_41",
    "category": "bleeding",
    "categoryLabel": "🟡 SANGRADO 41",
    "badgeColor": "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
    "phrase": "Si le tienes miedo a cobrar caro, tu cliente le tendrá miedo a contratarte.",
    "contextNote": "La transferencia emocional de la seguridad."
  },
  {
    "id": "ph_42",
    "category": "bleeding",
    "categoryLabel": "🟡 SANGRADO 42",
    "badgeColor": "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
    "phrase": "Cada día con una marca genérica es un día que le regalas clientes a tu competencia.",
    "contextNote": "Incentiva la acción inmediata."
  },
  {
    "id": "ph_43",
    "category": "bleeding",
    "categoryLabel": "🟡 SANGRADO 43",
    "badgeColor": "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
    "phrase": "Los negocios que dominan no son los que más trabajan, sino los que mejor proyectan su poder.",
    "contextNote": "Trabajo inteligente vs trabajo agotador."
  },
  {
    "id": "ph_44",
    "category": "bleeding",
    "categoryLabel": "🟡 SANGRADO 44",
    "badgeColor": "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
    "phrase": "El mercado es cruel con lo ordinario y generoso con lo monumental.",
    "contextNote": "Frase poética y contundente."
  },
  {
    "id": "ph_45",
    "category": "bleeding",
    "categoryLabel": "🟡 SANGRADO 45",
    "badgeColor": "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
    "phrase": "La calidad de tu cliente es un reflejo exacto de la calidad de tu comunicación visual.",
    "contextNote": "Responsabilidad total sobre los resultados."
  },
  {
    "id": "ph_46",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE I",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice I (Radar): Deja de cazar moscas con descuentos; sal a buscar leones con propuestas de estatus.",
    "contextNote": "Enfoca la prospección en negocios fértiles."
  },
  {
    "id": "ph_47",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE I",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice I: Clientes fértiles ya facturan; con autoridad visual duplican su margen de inmediato.",
    "contextNote": "La clave del alto retorno."
  },
  {
    "id": "ph_48",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE I",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice I: Calificar al cliente antes de hablar de precios es la marca de un profesional de élite.",
    "contextNote": "Postura de médico antes que de vendedor."
  },
  {
    "id": "ph_49",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE I",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice I: En Futura no aceptamos a cualquiera; seleccionamos proyectos con visión de liderazgo.",
    "contextNote": "Marco de escasez real."
  },
  {
    "id": "ph_50",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE II",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice II (Anclaje): La regla de los 3 segundos: o generas una ruptura de patrón visual, o te barren el pulgar.",
    "contextNote": "La batalla por la atención móvil."
  },
  {
    "id": "ph_51",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE II",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice II: Un logo en relieve 3D de titanio no es un dibujo; es un anclaje psicológico de poder.",
    "contextNote": "El valor de la tridimensionalidad."
  },
  {
    "id": "ph_52",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE II",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice II: No expliques con palabras lo que un impacto visual de clase mundial demuestra en 1 segundo.",
    "contextNote": "La imagen vende antes que la voz."
  },
  {
    "id": "ph_53",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE II",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice II: La maqueta personalizada de 30 segundos congela la mente del cliente al ver su futuro.",
    "contextNote": "El gancho del Sistema Pentagonal."
  },
  {
    "id": "ph_54",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE III",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice III (Diagnóstico): Actuamos como cirujanos: primero descubrimos la hemorragia antes de dar la receta.",
    "contextNote": "Protocolo clínico de diagnóstico."
  },
  {
    "id": "ph_55",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE III",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice III: ¿Tu competencia es mejor en el servicio, o se visten mejor para la fiesta comercial?",
    "contextNote": "La pregunta de la herida competitiva."
  },
  {
    "id": "ph_56",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE III",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice III: Cuando el cliente admite su sangrado invisible, la venta se vuelve un alivio.",
    "contextNote": "La venta como rescate profesional."
  },
  {
    "id": "ph_57",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE III",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice III: Las 3 preguntas clínicas desmantelan cualquier excusa de presupuesto en 2 minutos.",
    "contextNote": "El guion de calibración."
  },
  {
    "id": "ph_58",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE IV",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice IV (Despliegue): No entregamos PDFs planos; mostramos la marca esculpida en salones VIP y packaging de lujo.",
    "contextNote": "La entrega monumental."
  },
  {
    "id": "ph_59",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE IV",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice IV: Caso Lewis Barber: la barbería de $10 que ahora cobra $40 porque el entorno grita éxito.",
    "contextNote": "El caso de prueba indiscutible."
  },
  {
    "id": "ph_60",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE IV",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice IV: Efecto cortocircuito: al ver su marca en 3D monumental, le da vergüenza su logo anterior.",
    "contextNote": "La psicología del antes y después."
  },
  {
    "id": "ph_61",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE IV",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice IV: La arquitectura visual convierte un negocio local en una multinacional percibida.",
    "contextNote": "Multiplica el tamaño aparente."
  },
  {
    "id": "ph_62",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE V",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice V (Cierre): Los líderes no suplican ventas; abren cupos limitados para quienes dan el salto.",
    "contextNote": "Autoridad en la negociación."
  },
  {
    "id": "ph_63",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE V",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice V: Si el cliente te siente desesperado, desconfía; si te siente firme en autoridad, te respeta.",
    "contextNote": "El tono emocional del cierre."
  },
  {
    "id": "ph_64",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE V",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice V: El cierre es una sociedad de crecimiento donde el cliente recupera la inversión en 3 tratos.",
    "contextNote": "Demuestra el retorno tangible."
  },
  {
    "id": "ph_65",
    "category": "vertices",
    "categoryLabel": "🟢 VÉRTICE V",
    "badgeColor": "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "phrase": "Vértice V: En Futura no vendemos horas; vendemos la transformación que te pone a la cabeza del sector.",
    "contextNote": "Venta por transformación."
  },
  {
    "id": "ph_66",
    "category": "objections",
    "categoryLabel": "🔵 OBJECIÓN 66",
    "badgeColor": "text-rose-400 border-rose-400/30 bg-rose-400/10",
    "phrase": "\"Está caro\": ¿Caro comparado con qué? Caro es pagarle a alguien barato que no traiga clientes.",
    "contextNote": "Respuesta fulminante a precio."
  },
  {
    "id": "ph_67",
    "category": "objections",
    "categoryLabel": "🔵 OBJECIÓN 67",
    "badgeColor": "text-rose-400 border-rose-400/30 bg-rose-400/10",
    "phrase": "\"No hay dinero\": El dinero cambia de manos. La gente gasta en lo que confía. ¿Tu marca genera confianza?",
    "contextNote": "Reencuadre de confianza vs dinero."
  },
  {
    "id": "ph_68",
    "category": "objections",
    "categoryLabel": "🔵 OBJECIÓN 68",
    "badgeColor": "text-rose-400 border-rose-400/30 bg-rose-400/10",
    "phrase": "\"Yo uso Canva\": Canva sirve para cumpleaños; para liderar un mercado necesitas identidad propietaria.",
    "contextNote": "Diferencia aficionado vs profesional."
  },
  {
    "id": "ph_69",
    "category": "objections",
    "categoryLabel": "🔵 OBJECIÓN 69",
    "badgeColor": "text-rose-400 border-rose-400/30 bg-rose-400/10",
    "phrase": "\"Mi sobrino me hace posts\": Y por eso tus ventas se ven como tarea escolar. Necesitas nivel profesional.",
    "contextNote": "Corta la complacencia familiar."
  },
  {
    "id": "ph_70",
    "category": "objections",
    "categoryLabel": "🔵 OBJECIÓN 70",
    "badgeColor": "text-rose-400 border-rose-400/30 bg-rose-400/10",
    "phrase": "\"Lo voy a pensar\": Pensar no cambia las cosas; decidir sí. Mientras lo piensas, otro cierra tus clientes.",
    "contextNote": "Desmonta la postergación."
  },
  {
    "id": "ph_71",
    "category": "objections",
    "categoryLabel": "🔵 OBJECIÓN 71",
    "badgeColor": "text-rose-400 border-rose-400/30 bg-rose-400/10",
    "phrase": "\"Mándame PDF\": Un PDF no transforma negocios; una maqueta ejecutada a la medida sí. Agendemos 10 min.",
    "contextNote": "Evita perder el control de la llamada."
  },
  {
    "id": "ph_72",
    "category": "objections",
    "categoryLabel": "🔵 OBJECIÓN 72",
    "badgeColor": "text-rose-400 border-rose-400/30 bg-rose-400/10",
    "phrase": "\"Espero al próximo mes\": En 30 días estarás igual, pero con un mes más de ventas perdidas.",
    "contextNote": "Visualiza el costo del tiempo."
  },
  {
    "id": "ph_73",
    "category": "objections",
    "categoryLabel": "🔵 OBJECIÓN 73",
    "badgeColor": "text-rose-400 border-rose-400/30 bg-rose-400/10",
    "phrase": "\"Debo hablar con mi socio\": ¿Tu socio prefiere seguir perdiendo clientes o ver una propuesta que sume?",
    "contextNote": "Involucra al socio positivamente."
  },
  {
    "id": "ph_74",
    "category": "objections",
    "categoryLabel": "🔵 OBJECIÓN 74",
    "badgeColor": "text-rose-400 border-rose-400/30 bg-rose-400/10",
    "phrase": "\"Aquí no pagan caro\": Hay clínicas privadas y joyerías llenas. El problema es tu posicionamiento.",
    "contextNote": "Derriba el mito de la pobreza local."
  },
  {
    "id": "ph_75",
    "category": "objections",
    "categoryLabel": "🔵 OBJECIÓN 75",
    "badgeColor": "text-rose-400 border-rose-400/30 bg-rose-400/10",
    "phrase": "\"Ya probé una agencia\": Te vendieron plantillas; nosotros somos arquitectos de marca de alto ticket.",
    "contextNote": "Diferencia a Futura de las agencias estándar."
  },
  {
    "id": "ph_76",
    "category": "objections",
    "categoryLabel": "🔵 OBJECIÓN 76",
    "badgeColor": "text-rose-400 border-rose-400/30 bg-rose-400/10",
    "phrase": "\"No tengo tiempo\": Por eso necesitas un sistema que atraiga clientes sin que tengas que rogarles.",
    "contextNote": "El tiempo como beneficio."
  },
  {
    "id": "ph_77",
    "category": "objections",
    "categoryLabel": "🔵 OBJECIÓN 77",
    "badgeColor": "text-rose-400 border-rose-400/30 bg-rose-400/10",
    "phrase": "\"¿Garantizan resultados?\": Garantizamos que jamás volverás a verte de segunda. Quien manda en estatus, manda en ventas.",
    "contextNote": "Seguridad institucional."
  },
  {
    "id": "ph_78",
    "category": "objections",
    "categoryLabel": "🔵 OBJECIÓN 78",
    "badgeColor": "text-rose-400 border-rose-400/30 bg-rose-400/10",
    "phrase": "\"Soy muy pequeño\": Ningún negocio crece para verse profesional; se ve profesional para crecer.",
    "contextNote": "La causa antes que el efecto."
  },
  {
    "id": "ph_79",
    "category": "objections",
    "categoryLabel": "🔵 OBJECIÓN 79",
    "badgeColor": "text-rose-400 border-rose-400/30 bg-rose-400/10",
    "phrase": "\"Solo quiero un logo simple\": Logo simple te deja con clientes simples. Emblema 3D te abre puertas premium.",
    "contextNote": "Eleva el requerimiento del cliente."
  },
  {
    "id": "ph_80",
    "category": "objections",
    "categoryLabel": "🔵 OBJECIÓN 80",
    "badgeColor": "text-rose-400 border-rose-400/30 bg-rose-400/10",
    "phrase": "\"Déjamelo barato y recomiendo\": Clientes baratos solo traen más clientes baratos. Buscamos excelencia.",
    "contextNote": "Rechazo digno al regateo."
  },
  {
    "id": "ph_81",
    "category": "cta",
    "categoryLabel": "🟣 URGENCIA 81",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Quédate hasta el min 45: mostraré la pieza exacta que duplicó las ventas de nuestro último cliente.",
    "contextNote": "Loop abierto para retener espectadores."
  },
  {
    "id": "ph_82",
    "category": "cta",
    "categoryLabel": "🟣 URGENCIA 82",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Lo que revelaré en 5 minutos no lo vas a ver en ningún curso de marketing de internet.",
    "contextNote": "Curiosidad y exclusividad."
  },
  {
    "id": "ph_83",
    "category": "cta",
    "categoryLabel": "🟣 URGENCIA 83",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Si estás viendo esto en vivo, eres un privilegiado; los cupos de hoy son estrictos.",
    "contextNote": "Valoración del directo."
  },
  {
    "id": "ph_84",
    "category": "cta",
    "categoryLabel": "🟣 URGENCIA 84",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Solo seleccionaremos a 3 marcas hoy. Al terminar el live, los cupos se cierran.",
    "contextNote": "Escasez estricta."
  },
  {
    "id": "ph_85",
    "category": "cta",
    "categoryLabel": "🟣 URGENCIA 85",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "El que toma acción rápido se queda con el mercado; el que duda se queda con las sobras.",
    "contextNote": "Polarización de mentalidad ganadora."
  },
  {
    "id": "ph_86",
    "category": "cta",
    "categoryLabel": "🟣 DINÁMICA 86",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Escribe en el chat si quieres que analice tu perfil ahora mismo en vivo.",
    "contextNote": "Dispara comentarios inmediatos."
  },
  {
    "id": "ph_87",
    "category": "cta",
    "categoryLabel": "🟣 URGENCIA 87",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Esta información normalmente solo la compartimos con clientes de contratos de cuatro cifras.",
    "contextNote": "Eleva el valor percibido del Live."
  },
  {
    "id": "ph_88",
    "category": "cta",
    "categoryLabel": "🟣 DINÁMICA 88",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Pongan un \"777\" en el chat los que están listos para dejar de regalar su trabajo.",
    "contextNote": "Compromiso público en el chat."
  },
  {
    "id": "ph_89",
    "category": "cta",
    "categoryLabel": "🟣 RETENCIÓN 89",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Si este live te incomoda, es porque en el fondo sabes que tengo toda la razón sobre tu negocio.",
    "contextNote": "Conexión emocional profunda."
  },
  {
    "id": "ph_90",
    "category": "cta",
    "categoryLabel": "🟣 URGENCIA 90",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "El tren de la transformación visual pasa hoy; tú decides si te subes o lo ves alejarse.",
    "contextNote": "Momento de decisión."
  },
  {
    "id": "ph_91",
    "category": "cta",
    "categoryLabel": "🟣 CIERRE 91",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Escribe \"AUDITORÍA\" en el chat ahora mismo si quieres una evaluación de tus 5 vértices gratis.",
    "contextNote": "CTA comercial número uno."
  },
  {
    "id": "ph_92",
    "category": "cta",
    "categoryLabel": "🟣 CIERRE 92",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Si eres closer y buscas comisiones de alto ticket vendiendo este portafolio, comenta \"SQUAD\".",
    "contextNote": "CTA para captar vendedores."
  },
  {
    "id": "ph_93",
    "category": "cta",
    "categoryLabel": "🟣 CIERRE 93",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Ve al enlace de mi biografía o envíame DM con la palabra \"MARCA\" para apartar tu cupo.",
    "contextNote": "Canal alternativo de conversión."
  },
  {
    "id": "ph_94",
    "category": "cta",
    "categoryLabel": "🟣 CIERRE 94",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Escribe \"AUDITORÍA\" y el nombre de tu empresa para revisar tu caso con prioridad.",
    "contextNote": "Califica el lead desde el chat."
  },
  {
    "id": "ph_95",
    "category": "cta",
    "categoryLabel": "🟣 CIERRE 95",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Los primeros 3 que comenten se llevan el diagnóstico completo y la maqueta de su nuevo emblema.",
    "contextNote": "Incentivo de velocidad."
  },
  {
    "id": "ph_96",
    "category": "cta",
    "categoryLabel": "🟣 CIERRE 96",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Si quieres que tu equipo comercial tenga un portafolio que se venda solo, escribe \"SQUAD\".",
    "contextNote": "Atracción de talento comercial."
  },
  {
    "id": "ph_97",
    "category": "cta",
    "categoryLabel": "🟣 CIERRE 97",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "El próximo live mostraremos las 3 marcas elegidas hoy. Asegúrate de ser una de ellas.",
    "contextNote": "FOMO del próximo evento."
  },
  {
    "id": "ph_98",
    "category": "cta",
    "categoryLabel": "🟣 DINÁMICA 98",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Toca la pantalla dos veces para dejar corazones si te comprometes a liderar tu nicho.",
    "contextNote": "Impulso al algoritmo en vivo."
  },
  {
    "id": "ph_99",
    "category": "cta",
    "categoryLabel": "🟣 CIERRE 99",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Comenta \"FUTURA\" para recibir por mensaje el resumen de los 5 Vértices del SPE.",
    "contextNote": "Lead magnet de bajo compromiso."
  },
  {
    "id": "ph_100",
    "category": "cta",
    "categoryLabel": "🟣 DESPEDIDA 100",
    "badgeColor": "text-purple-400 border-purple-400/30 bg-purple-400/10",
    "phrase": "Esto es FUTURA: dejen de competir en primera división con uniforme de entrenamiento. ¡Nos vemos en la cima!",
    "contextNote": "Firma de cierre con autoridad máxima."
  }
];

export default function LiveTeleprompter() {
  const [activeMode, setActiveMode] = useState<'script' | 'flashcards'>('script');
  const [fontSize, setFontSize] = useState<'md' | 'lg' | 'xl'>('lg');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // RELOJ CRONÓMETRO 60 MIN
  const [secondsElapsed, setSecondsElapsed] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // AUTO-SCROLL
  const [isAutoScrolling, setIsAutoScrolling] = useState<boolean>(false);
  const [scrollSpeed, setScrollSpeed] = useState<number>(2);

  // FLASHCARDS
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [flashPhrases] = useState<TeleprompterPhrase[]>(EXTENDED_PHRASES);

  const containerRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Timer loop
  useEffect(() => {
    let tInterval: any = null;
    if (isTimerRunning) {
      tInterval = setInterval(() => {
        setSecondsElapsed(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(tInterval);
  }, [isTimerRunning]);

  // Auto-scroll loop
  useEffect(() => {
    let sInterval: any = null;
    if (isAutoScrolling && scrollAreaRef.current) {
      sInterval = setInterval(() => {
        if (scrollAreaRef.current) {
          scrollAreaRef.current.scrollTop += scrollSpeed;
        }
      }, 40);
    }
    return () => clearInterval(sInterval);
  }, [isAutoScrolling, scrollSpeed]);

  const formatTimer = (totalSec: number) => {
    const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const handleNextCard = () => {
    setCardIndex(prev => (prev + 1) % flashPhrases.length);
  };

  const handlePrevCard = () => {
    setCardIndex(prev => (prev - 1 + flashPhrases.length) % flashPhrases.length);
  };

  const handleRandomCard = () => {
    setCardIndex(Math.floor(Math.random() * flashPhrases.length));
  };

  const currentCard = flashPhrases[cardIndex] || flashPhrases[0];

  const speechFontClasses = {
    md: 'text-xl sm:text-2xl leading-relaxed',
    lg: 'text-2xl sm:text-3xl lg:text-4xl leading-snug font-bold',
    xl: 'text-3xl sm:text-4xl lg:text-5xl leading-tight font-extrabold'
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full rounded-[2.5rem] bg-[#07090e] border border-cyan-500/20 shadow-2xl flex flex-col justify-between overflow-hidden select-none transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none h-screen' : 'min-h-[640px] max-h-[85vh]'
      }`}
    >
      {/* Glow ambiental */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* HEADER SUPERIOR */}
      <div className="relative z-10 p-4 sm:p-6 border-b border-white/10 bg-[#0a0e17]/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
        {/* Reloj y Estado */}
        <div className="flex items-center gap-3">
          <div className="px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 font-mono text-xs font-black uppercase tracking-wider flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
            En Vivo 60 Min
          </div>
          <div className="font-mono text-lg sm:text-xl font-black text-[#39FF14] bg-black/60 px-3 py-1 rounded-lg border border-[#39FF14]/30 shadow-inner">
            {formatTimer(secondsElapsed)}
          </div>
          <button
            onClick={() => setIsTimerRunning(!isTimerRunning)}
            className="px-3 py-1 bg-white/5 hover:bg-white/10 text-white rounded-lg text-xs font-mono font-bold cursor-pointer"
          >
            {isTimerRunning ? '⏸ Pausar' : '▶ Iniciar Reloj'}
          </button>
          <button
            onClick={() => {
              setIsTimerRunning(false);
              setSecondsElapsed(0);
            }}
            className="p-1.5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-lg cursor-pointer"
            title="Reiniciar reloj a 00:00"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Selector de Modo */}
        <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/10">
          <button
            onClick={() => setActiveMode('script')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeMode === 'script' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> 📜 Guion 60 Min (Palabra x Palabra)
          </button>
          <button
            onClick={() => setActiveMode('flashcards')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeMode === 'flashcards' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> ⚡ Punchlines & Tarjetas (Aleatorio)
          </button>
        </div>

        {/* Ajustes de Visualización */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white/5 rounded-lg border border-white/10 p-0.5 text-xs font-mono">
            <button
              onClick={() => setFontSize('md')}
              className={`px-2 py-1 rounded ${fontSize === 'md' ? 'bg-cyan-500 text-black font-black' : 'text-slate-400 hover:text-white'}`}
            >
              A
            </button>
            <button
              onClick={() => setFontSize('lg')}
              className={`px-2 py-1 rounded ${fontSize === 'lg' ? 'bg-cyan-500 text-black font-black' : 'text-slate-400 hover:text-white'}`}
            >
              A+
            </button>
            <button
              onClick={() => setFontSize('xl')}
              className={`px-2 py-1 rounded ${fontSize === 'xl' ? 'bg-cyan-500 text-black font-black' : 'text-slate-400 hover:text-white'}`}
            >
              A++
            </button>
          </div>

          <button
            onClick={toggleFullscreen}
            className="p-2 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-lg border border-white/10 transition-all cursor-pointer"
            title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla Completa'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* ÁREA CENTRAL */}
      <div ref={scrollAreaRef} className="relative z-10 flex-1 overflow-y-auto px-6 sm:px-12 py-8">
        {activeMode === 'script' ? (
          /* MODO GUION CONTINUO 60 MINUTOS */
          <div className="max-w-4xl mx-auto space-y-12 pb-24 text-left">
            
            {/* BLOQUE 1 */}
            <div className="border-l-4 border-rose-500 pl-6 space-y-4">
              <span className="font-mono text-xs font-black text-rose-400 uppercase tracking-widest bg-rose-500/10 px-2.5 py-1 rounded">
                🔴 [00:00 - 07:00] APERTURA & GANCHO DEMOLEDOR
              </span>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Si tienes un negocio, vendes servicios o eres un profesional independiente y sientes que la gente te regatea el precio, que te cuesta cerrar clientes o que estás trabajando el triple para ganar lo mismo... no te muevas de este live."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Hoy no te voy a hablar de 'hacer más bailes en TikTok', ni de 'truquitos de algoritmos', ni de esas fórmulas baratas que te venden los gurús de internet. Hoy te voy a revelar el Sistema Pentagonal de Ejecución: la metodología exacta con la que en FUTURA tomamos marcas comunes y las convertimos en autoridades que dominan su mercado."
              </p>

              {/* CAJA DE IMPROVISACIÓN */}
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border-2 border-dashed border-amber-500 text-amber-300 space-y-1">
                <p className="font-mono text-xs font-black uppercase tracking-wider text-amber-400">
                  🟡 [ESPACIO PARA IMPROVISAR: 02:00 a 03:30 (1m 30s)]
                </p>
                <p className="text-sm font-sans leading-relaxed text-amber-200">
                  Saluda a 3 personas en el chat. Pregunta: <em>"¿Desde qué ciudad o país se conectan y qué venden actualmente?"</em>. Lee 2 o 3 respuestas en voz alta con buena energía.
                </p>
              </div>

              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "La mayoría de los dueños de negocios viven con una frustración en el pecho. Saben que su producto es bueno, saben que le ponen el alma, pero cuando un cliente nuevo les pregunta el precio y ellos dicen 'cuesta cien dólares', el cliente responde: '¿y no me dejas eso más barato?'."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Y aquí está la gran verdad que nadie te dice: En los negocios, lo que no se ve de primer nivel... se negocia a la baja."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Tu problema no es tu precio. Tu problema no es tu producto. Tu problema es que tu marca está compitiendo en primera división con uniforme de entrenamiento."
              </p>
            </div>

            {/* BLOQUE 2 */}
            <div className="border-l-4 border-amber-500 pl-6 space-y-4">
              <span className="font-mono text-xs font-black text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2.5 py-1 rounded">
                🟠 [07:00 - 18:00] LA GRAN MENTIRA DEL MARKETING & EL SANGRADO INVISIBLE
              </span>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Nos han metido en la cabeza una gran mentira: nos dijeron que para vender en digital hay que subir 5 historias al día, hacer memes y usar plantillas genéricas de Canva."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Déjame hacerte una pregunta sencilla: ¿Tú has visto a Rolex subiendo memes para vender relojes? ¿Has visto a Apple usando plantillas de tres dólares para presentar un iPhone? ¿Has visto a Mercedes-Benz regateando el precio de un auto?"
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "No. Jamás lo hacen. ¿Por qué? Porque ellos no hacen 'diseñitos para redes'. Ellos entienden lo que nosotros llamamos Arquitectura de Percepción. Cuando tu marca luce monumental, tus precios dejan de discutirse. El cliente asume automáticamente que eres caro porque eres el mejor de tu sector."
              </p>

              {/* CAJA DE IMPROVISACIÓN */}
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border-2 border-dashed border-amber-500 text-amber-300 space-y-1">
                <p className="font-mono text-xs font-black uppercase tracking-wider text-amber-400">
                  🟡 [ESPACIO PARA IMPROVISAR: 11:00 a 13:00 (2m 00s)]
                </p>
                <p className="text-sm font-sans leading-relaxed text-amber-200">
                  Cuenta una anécdota personal sobre un negocio que tenía miedo de subir precios y cómo cambiar su imagen les permitió triplicar sus tarifas de inmediato.
                </p>
              </div>

              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Quiero que en este momento hagas un ejercicio mental conmigo. Esto es lo que en Futura llamamos el Sangrado Invisible."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Cada semana entran a tu perfil o a tu WhatsApp decenas de personas interesadas. Muchas tienen dinero y tarjetas listas. Pero cuando ven un logo pixelado, colores apagados y una imagen amateur... en tres segundos su subconsciente dice: 'Este negocio es pequeño, no es confiable, voy a buscar otra opción'."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Y se van en silencio. Ese es el sangrado invisible. Un diseño barato te ahorra cien dólares hoy, pero te cuesta cincuenta mil dólares en ventas perdidas a lo largo del año."
              </p>
            </div>

            {/* BLOQUE 3 */}
            <div className="border-l-4 border-cyan-500 pl-6 space-y-4">
              <span className="font-mono text-xs font-black text-cyan-400 uppercase tracking-widest bg-cyan-500/10 px-2.5 py-1 rounded">
                🔵 [18:00 - 35:00] REVELACIÓN DE LOS 5 VÉRTICES DEL SPE
              </span>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Ahora sí, entremos al núcleo de esta noche: El Sistema Pentagonal de Ejecución."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "El VÉRTICE NÚMERO UNO: Radar de Precisión. El 90% persigue clientes sin dinero que solo buscan lo más barato. En Futura buscamos Clientes Fértiles: negocios que ya facturan diez o veinte mil dólares pero tienen una imagen descuidada. Al instalarles identidad de élite, sus ventas se duplican sin tocar el producto."
              </p>

              {/* CAJA DE IMPROVISACIÓN */}
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border-2 border-dashed border-amber-500 text-amber-300 space-y-1">
                <p className="font-mono text-xs font-black uppercase tracking-wider text-amber-400">
                  🟡 [ESPACIO PARA IMPROVISAR: 21:00 a 22:30 (1m 30s)]
                </p>
                <p className="text-sm font-sans leading-relaxed text-amber-200">
                  Pregunta al chat: <em>"Escríbeme en un comentario: ¿Tus clientes te buscan por ser el más barato o por tu calidad?"</em>. Responde a 2 comentarios.
                </p>
              </div>

              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "El VÉRTICE NÚMERO DOS: Anclaje Magnético. Tienes exactamente tres segundos antes de que deslicen la pantalla. La estética es el primer filtro cognitivo. El anclaje se hace con una ruptura de patrón: un logotipo en relieve 3D, titanio, fibra de carbono y luces de neón que detienen a cualquiera en seco."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "El VÉRTICE NÚMERO TRES: Diagnóstico Clínico. Un vendedor novato empuja precios. Un profesional de Futura actúa como cirujano: le hace ver al dueño la herida invisible: '¿Tu competencia es realmente mejor que tú, o simplemente se ven más profesionales y por eso cobran más?'."
              </p>

              {/* CAJA DE IMPROVISACIÓN */}
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border-2 border-dashed border-amber-500 text-amber-300 space-y-1">
                <p className="font-mono text-xs font-black uppercase tracking-wider text-amber-400">
                  🟡 [ESPACIO PARA IMPROVISAR: 28:30 a 30:00 (1m 30s)]
                </p>
                <p className="text-sm font-sans leading-relaxed text-amber-200">
                  Pide interacción rápida: <em>"¡Pongan un emoji de fuego 🔥 en el chat los que sienten que su competencia no es mejor, pero se sabe vender mejor!"</em>.
                </p>
              </div>

              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "El VÉRTICE NÚMERO CUATRO: Despliegue Monumental. Nosotros no entregamos un PNG plano sobre fondo blanco. Mostramos la marca instalada en titanio, mármol de lujo, empaques premium y salones reales. El cliente se enamora del futuro de su empresa."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "El VÉRTICE NÚMERO CINCO: Cierre de Autoridad. Nunca rogamos ventas. En Futura trabajamos por cupos limitados y seleccionamos a los proyectos con mentalidad de liderazgo."
              </p>
            </div>

            {/* BLOQUE 4 */}
            <div className="border-l-4 border-emerald-500 pl-6 space-y-4">
              <span className="font-mono text-xs font-black text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2.5 py-1 rounded">
                🟢 [35:00 - 45:00] CASO REAL: LA TRANSFORMACIÓN DE LEWIS BARBER
              </span>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Para que vean esto en el mundo real: el proyecto LEWIS BARBER."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Hay miles de barberías cobrando diez dólares con las mismas tijeras genéricas dibujadas en la ventana. ¿Qué hicimos en Futura? Esculpimos un emblema circular de titanio pulido con anillos de fibra de carbono y canales concéntricos en verde neón fluorescente."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Y lo montamos sobre una pared acanalada de nogal y mármol Nero Marquina en un salón VIP con espejos retroiluminados. ¿Esa barbería puede cobrar cuarenta dólares por corte ahora? ¡Absolutamente! El corte es el mismo; lo que cambió fue la percepción de estatus."
              </p>

              {/* CAJA DE IMPROVISACIÓN */}
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border-2 border-dashed border-amber-500 text-amber-300 space-y-1">
                <p className="font-mono text-xs font-black uppercase tracking-wider text-amber-400">
                  🟡 [ESPACIO PARA IMPROVISAR: 41:00 a 45:00 (4m 00s)]
                </p>
                <p className="text-sm font-sans leading-relaxed text-amber-200">
                  Muestra en tu teléfono o tablet la foto del logo de Lewis Barber y el salón VIP a cámara: <em>"Miren esto en vivo. ¿Un negocio así puede permitirse cobrar barato? Miren el nivel del acabado."</em>.
                </p>
              </div>
            </div>

            {/* BLOQUE 5 */}
            <div className="border-l-4 border-purple-500 pl-6 space-y-4">
              <span className="font-mono text-xs font-black text-purple-400 uppercase tracking-widest bg-purple-500/10 px-2.5 py-1 rounded">
                🟣 [45:00 - 54:00] DESTRUCCIÓN DE OBJECIONES EN VIVO
              </span>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Ahora voy a destruir las tres excusas típicas del mercado:"
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "1. 'Es que la gente no tiene dinero': Mentira. La gente se compra el último teléfono de mil quinientos dólares. Lo que no quieren es gastar en marcas que se ven mediocres."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "2. 'Es que ya le pago a alguien que me hace diseños baratos': Lo barato te mantiene ocupado; la autoridad te hace facturar en serio."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "3. 'Voy a esperar al próximo mes': El costo de esperar es perder un mes más de clientes que se van con tu competencia."
              </p>

              {/* CAJA DE IMPROVISACIÓN */}
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border-2 border-dashed border-amber-500 text-amber-300 space-y-1">
                <p className="font-mono text-xs font-black uppercase tracking-wider text-amber-400">
                  🟡 [ESPACIO PARA IMPROVISAR: 48:00 a 54:00 (6m 00s)]
                </p>
                <p className="text-sm font-sans leading-relaxed text-amber-200">
                  Preguntas y Respuestas del chat en vivo. Di: <em>"Voy a responder 2 o 3 preguntas de los que están conectados ahora mismo"</em>. Elige comentarios y destrúyeles la duda con el SPE.
                </p>
              </div>
            </div>

            {/* BLOQUE 6 */}
            <div className="border-l-4 border-pink-500 pl-6 space-y-4">
              <span className="font-mono text-xs font-black text-pink-400 uppercase tracking-widest bg-pink-500/10 px-2.5 py-1 rounded">
                💖 [54:00 - 60:00] CLÍMAX & EL DOBLE CIERRE (CONVERSIÓN DIRECTA)
              </span>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Estamos llegando al minuto sesenta. Si tienes un negocio que factura pero tu imagen actual te está frenando, no sigas perdiendo clientes en silencio."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Esta noche abro exactamente TRES CUPOS para una Auditoría Pentagonal Gratuita con el equipo de FUTURA. Comenta ahora mismo la palabra 'AUDITORÍA' aquí en el chat o envíamela por mensaje directo."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Y si eres vendedor o closer con hambre de comisiones altas sin techo para vender proyectos de este calibre con nosotros, comenta 'SQUAD' para entrar al equipo de ventas."
              </p>
              <p className={`text-white font-sans ${speechFontClasses[fontSize]}`}>
                "Recuerden siempre: El mercado nunca premia al mejor en silencio; el mercado corona al que tiene la autoridad para demostrarlo a primera vista. ¡Nos vemos en la cima!"
              </p>
            </div>

          </div>
        ) : (
          /* MODO FLASHCARDS Y PUNCHLINES */
          <div className="max-w-4xl mx-auto h-full flex flex-col justify-center items-center text-center py-12 space-y-6">
            <span className={`px-4 py-1.5 rounded-full border text-xs font-mono font-bold tracking-wider ${currentCard.badgeColor}`}>
              {currentCard.categoryLabel}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-snug drop-shadow-lg">
              "{currentCard.phrase}"
            </h2>
            {currentCard.contextNote && (
              <div className="bg-cyan-950/30 border border-cyan-500/20 px-5 py-2.5 rounded-2xl text-cyan-300 text-sm max-w-xl">
                💡 <span className="font-bold text-cyan-200">Tip de Oratoria:</span> {currentCard.contextNote}
              </div>
            )}
            <div className="flex items-center gap-3 pt-6">
              <button
                onClick={handlePrevCard}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 font-mono text-xs cursor-pointer"
              >
                ◀ Anterior
              </button>
              <button
                onClick={handleRandomCard}
                className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black rounded-xl font-mono text-xs font-black uppercase tracking-wider cursor-pointer shadow-lg shadow-cyan-500/20 flex items-center gap-2"
              >
                <Shuffle className="w-4 h-4" /> Tarjeta Aleatoria
              </button>
              <button
                onClick={handleNextCard}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 font-mono text-xs cursor-pointer"
              >
                Siguiente ▶
              </button>
            </div>
          </div>
        )}
      </div>

      {/* FOOTER CONTROLES DE AUTO-SCROLL */}
      <div className="relative z-10 p-3 sm:p-4 border-t border-white/10 bg-[#0a0e17] flex flex-wrap items-center justify-between gap-4">
        {activeMode === 'script' ? (
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsAutoScrolling(!isAutoScrolling)}
              className={`px-5 py-2.5 rounded-xl font-mono font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg ${
                isAutoScrolling
                  ? 'bg-amber-500 text-black hover:bg-amber-400'
                  : 'bg-emerald-500 text-black hover:bg-emerald-400'
              }`}
            >
              {isAutoScrolling ? (
                <>
                  <Pause className="w-4 h-4" /> Pausar Teleprompter
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" /> Iniciar Auto-Scroll
                </>
              )}
            </button>

            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <Sliders className="w-3.5 h-3.5" />
              <span>Velocidad:</span>
              {[1, 2, 3, 4, 5].map(spd => (
                <button
                  key={spd}
                  onClick={() => setScrollSpeed(spd)}
                  className={`px-2 py-0.5 rounded text-xs font-mono font-bold cursor-pointer ${
                    scrollSpeed === spd ? 'bg-cyan-500 text-black' : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-xs font-mono text-slate-400">
            Tarjeta {cardIndex + 1} de {flashPhrases.length}
          </div>
        )}

        <div className="text-right text-[11px] font-mono text-slate-400 hidden sm:block">
          FUTURA BROADCAST ENGINE // 60 MINUTOS
        </div>
      </div>
    </div>
  );
}
