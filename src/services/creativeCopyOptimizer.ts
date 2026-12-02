/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * MOTOR DE COPYWRITING PUBLICITARIO Y TRANSMISIÓN DE MENSAJES PARA FLYERS
 * Transforma ideas en bruto en frases publicitarias atrayentes, persuasivas y
 * evita por completo que las frases se corten o dividan de forma antinatural.
 */

import { analyzeBrandSemantics } from './universalSemanticEngine';

export interface CompellingFlyerCopy {
  id: string;
  badge: string;
  headline: string;
  subtext: string;
  callToAction: string;
  styleLabel: string;
}

/**
 * Divide de forma inteligente una frase cruda en dos partes sintácticamente completas
 * evitando divisiones arbitrarias o palabras huérfanas como "De tu negocio".
 */
export function splitFlyerCopyNaturally(rawText: string, brandName: string = ''): { headline: string; subtext: string } {
  const clean = rawText.trim().replace(/\s+/g, ' ');
  if (!clean) {
    return {
      headline: 'PROMOCIÓN EXCLUSIVA',
      subtext: brandName ? `Calidad garantizada · ${brandName}` : 'Descubre nuestras novedades'
    };
  }

  // 1. Si el usuario ya usó signos de puntuación explícitos (. , : ; | \n - —)
  const punctMatch = clean.match(/^([^.,:;|\n\—\-]{3,})[.,:;|\n\—\-]\s*(.+)$/i);
  if (punctMatch) {
    const h = punctMatch[1].trim();
    const s = punctMatch[2].trim();
    if (h.length >= 4 && s.length >= 3) {
      return {
        headline: h.toUpperCase(),
        subtext: s.charAt(0).toUpperCase() + s.slice(1)
      };
    }
  }

  // 2. Detección de conectores y verbos de beneficio / llamada a la acción en español
  // Por ejemplo en: "diseña tu pagina web eleva las ventas de tu negocio"
  // "eleva..." es el verbo de acción secundario
  const benefitRegex = /\b(y\s+eleva|eleva|y\s+aumenta|aumenta|y\s+multiplica|multiplica|y\s+duplica|duplica|y\s+haz|haz\s+crecer|impulsa|potencia|transforma|consigue|logra|alcanza|lleva\s+tu|haz\s+que|para\s+tu|para\s+que|descubre|disfruta|conoce|aprovecha|pide\s+hoy|ordena\s+ya|reserva\s+ahora|agenda\s+tu|al\s+mejor\s+precio|con\s+la\s+mejor)\b/i;
  
  const benefitMatch = clean.match(benefitRegex);
  if (benefitMatch && benefitMatch.index && benefitMatch.index >= 8) {
    const part1 = clean.substring(0, benefitMatch.index).trim();
    let part2 = clean.substring(benefitMatch.index).trim();
    
    // Si parte 1 y parte 2 tienen suficiente cuerpo gramatical
    if (part1.split(/\s+/).length >= 2 && part2.split(/\s+/).length >= 2) {
      // Aseguramos que parte 2 empiece con mayúscula
      part2 = part2.charAt(0).toUpperCase() + part2.slice(1);
      return {
        headline: part1.toUpperCase(),
        subtext: part2
      };
    }
  }

  // 3. Conectores de ubicación / acción clásicos
  const ctaRegex = /\b(lo\s+encuentras\s+aqu[íi]|encu[ée]ntranos\s+en|vis[íi]tanos|disponible\s+en|solo\s+en|s[óo]lo\s+en)\b/i;
  const ctaMatch = clean.match(ctaRegex);
  if (ctaMatch && ctaMatch.index && ctaMatch.index >= 8) {
    const h = clean.substring(0, ctaMatch.index).trim();
    const s = clean.substring(ctaMatch.index).trim();
    if (h.length >= 4 && s.length >= 4) {
      return {
        headline: h.toUpperCase(),
        subtext: s.charAt(0).toUpperCase() + s.slice(1)
      };
    }
  }

  // 4. Si la frase es de longitud moderada (hasta 8-9 palabras) y no tiene separación natural,
  // ¡ES MEJOR DEJAR TODO EN EL TITULAR en vez de cortar palabras como "de tu negocio"!
  const words = clean.split(/\s+/);
  if (words.length <= 8) {
    return {
      headline: clean.toUpperCase(),
      subtext: brandName ? `Calidad garantizada · ${brandName}` : 'Impulsa tu negocio hoy'
    };
  }

  // 5. Para frases muy largas sin conectores obvios, buscar preposiciones naturales (con, para, de, en) en la segunda mitad
  const midPoint = Math.floor(words.length / 2);
  let bestSplit = -1;
  for (let i = midPoint; i < words.length - 2; i++) {
    if (/^(con|para|por|hacia|desde)$/i.test(words[i])) {
      bestSplit = i;
      break;
    }
  }

  if (bestSplit !== -1) {
    return {
      headline: words.slice(0, bestSplit).join(' ').toUpperCase(),
      subtext: words.slice(bestSplit).join(' ').charAt(0).toUpperCase() + words.slice(bestSplit).join(' ').slice(1)
    };
  }

  // Fallback: frase completa como titular, evitando oraciones huérfanas
  return {
    headline: clean.toUpperCase(),
    subtext: brandName ? `Excelencia y resultados con ${brandName}` : 'Resultados garantizados'
  };
}

/**
 * Resuelve la categoría exacta de nicho con prioridad de marca sobre el prompt
 */
export function resolveActiveNicheCategory(brandName: string = '', rawPrompt: string = '', forcedCategory?: string | null): string {
  if (forcedCategory) return forcedCategory;
  
  const cleanBrand = (brandName || '').trim();
  const lowerBrand = cleanBrand.toLowerCase();
  if (cleanBrand && lowerBrand !== 'mi negocio' && lowerBrand !== 'mi marca principal' && lowerBrand !== 'default') {
    const brandSem = analyzeBrandSemantics(cleanBrand, '');
    if (brandSem.category && brandSem.category !== 'universal_corporate') {
      return brandSem.category;
    }
  }

  const promptSem = analyzeBrandSemantics(brandName, rawPrompt);
  return promptSem.category || 'general_commercial';
}

/**
 * Genera un conjunto de opciones de copywriting altamente atrayentes, magnéticas
 * y persuasivas adaptadas al nicho de mercado y a la idea inicial del usuario.
 */
export function generateCompellingCopyOptions(rawPrompt: string, brandName: string = '', forcedCategory?: string | null): CompellingFlyerCopy[] {
  const clean = rawPrompt.trim();
  const cat = resolveActiveNicheCategory(brandName, clean, forcedCategory);
  const natural = splitFlyerCopyNaturally(clean, brandName);

  const options: CompellingFlyerCopy[] = [];

  // Opción 1: La idea del usuario pero perfectamente estructurada sin cortes feos
  options.push({
    id: 'natural_refined',
    styleLabel: '⚡ Frase Original Perfeccionada',
    badge: (brandName || 'SERVICIO EXCLUSIVO').toUpperCase(),
    headline: natural.headline,
    subtext: natural.subtext,
    callToAction: '¡Contáctanos hoy!',
  });

  // Opción 2 & 3: Hooks de Alto Impacto según el Nicho Comercial Exacto
  if (cat === 'tech_software' || cat === 'software' || /web|software|app|digital|ia\b|inteligencia\s*artificial|tech|desarrollo/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'tech_growth',
      styleLabel: '🚀 Impacto y Crecimiento',
      badge: 'DESARROLLO DIGITAL PROFESIONAL',
      headline: 'DISEÑA TU PÁGINA WEB · DUPLICA TUS VENTAS',
      subtext: 'Tu negocio merece una presencia digital moderna que atraiga clientes calificados 24/7.',
      callToAction: 'Cotiza tu proyecto web',
    });
    options.push({
      id: 'tech_authority',
      styleLabel: '💎 Autoridad y Conversión',
      badge: 'TRANSFORMACIÓN DIGITAL',
      headline: 'UNA PLATAFORMA DIGITAL QUE SÍ VENDE',
      subtext: 'Diseño ultra-rápido, responsivo para móviles y optimizado para máxima conversión.',
      callToAction: 'Inicia hoy mismo',
    });
  } else if (cat === 'marketing' || /marketing|publicidad|ads|redes|campa[ñn]a/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'mkt_leads',
      styleLabel: '📈 Más Clientes & Ventas',
      badge: 'ESTRATEGIA & PUBLICIDAD',
      headline: 'CONVIERTE CLICS EN CLIENTES REALES',
      subtext: 'Campañas de publicidad digital diseñadas para generar resultados medibles y escalables.',
      callToAction: 'Pide una auditoría gratis',
    });
    options.push({
      id: 'mkt_branding',
      styleLabel: '🔥 Posicionamiento Imparable',
      badge: 'CRECIMIENTO ACELERADO',
      headline: 'HAZ QUE TU MARCA SEA INOLVIDABLE',
      subtext: 'Estrategias de contenido y anuncios que capturan la atención de tu cliente ideal.',
      callToAction: 'Eleva tus ventas hoy',
    });
  } else if (cat === 'kids_shoes' || /niñ|infantil|calzado\s+infantil/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'kids_comfort',
      styleLabel: '🧸 Comodidad y Alegría',
      badge: 'MODA INFANTIL VIP',
      headline: 'PASOS CÓMODOS, SEGUROS Y DIVERTIDOS',
      subtext: 'El calzado más suave, resistente y flexible para proteger los pies de tus pequeños.',
      callToAction: 'Descubre la colección',
    });
    options.push({
      id: 'kids_offer',
      styleLabel: '👟 Súper Promoción Infantil',
      badge: 'CALIDAD PARA LOS REYES DEL HOGAR',
      headline: 'DIVERSIÓN Y ESTILO EN CADA PASO',
      subtext: 'Modelos ergonómicos y llenos de color con descuentos especiales por temporada.',
      callToAction: 'Aprovecha la promoción',
    });
  } else if (cat === 'footwear' || /zapato|calzado|sneaker|tenis/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'shoes_style',
      styleLabel: '👞 Estilo & Distinción',
      badge: 'COLECCIÓN EXCLUSIVA',
      headline: 'CAMINA CON SEGURIDAD Y ESTILO',
      subtext: 'Calzado premium diseñado para acompañar tus mejores momentos con máximo confort.',
      callToAction: 'Elige tu par ideal',
    });
  } else if (cat === 'supermarket' || /super|mercado|v[íi]veres|alimento|abarrotes/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'super_savings',
      styleLabel: '🛒 Ahorro Familiar Garantizado',
      badge: 'PRECIOS IMBATIBLES',
      headline: 'CALIDAD FRESCA AL MEJOR PRECIO',
      subtext: 'Todo lo que tu hogar necesita con los descuentos y la frescura que mereces.',
      callToAction: 'Aprovecha las ofertas hoy',
    });
    options.push({
      id: 'super_fresh',
      styleLabel: '🥦 Frescura & Variedad',
      badge: 'SURTIDO COMPLETO',
      headline: 'LLENA TU CARRITO POR MUCHO MENOS',
      subtext: 'Frutas, verduras y productos de primera necesidad al mejor precio del mercado.',
      callToAction: 'Visítanos y ahorra',
    });
  } else if (cat === 'burger_grill' || cat === 'restaurant' || /hamburguesa|burger|grill|parrilla|carne/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'food_flavor',
      styleLabel: '🍔 Sabor Irresistible',
      badge: 'PASIÓN POR EL SABOR',
      headline: 'EL VERDADERO SABOR ARTESANAL',
      subtext: 'Carne 100% selecta a la parrilla, ingredientes frescos y combinaciones irresistibles.',
      callToAction: 'Pide tu delivery ahora',
    });
  } else if (cat === 'pizza' || /pizza|pizzer[íi]a/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'pizza_tradition',
      styleLabel: '🍕 Crujiente & Deliciosa',
      badge: 'HORNO DE LEÑA',
      headline: 'AUTÉNTICA PIZZA ARTESANAL',
      subtext: 'Masa madre crujiente, queso fundido de primera y el auténtico sabor tradicional.',
      callToAction: 'Ordena la tuya caliente',
    });
  } else if (cat === 'coffee' || /caf[ée]|cafeter[íi]a/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'coffee_moment',
      styleLabel: '☕ Experiencia de Especialidad',
      badge: 'CAFÉ DE ESPECIALIDAD',
      headline: 'EL AROMA DE TU MEJOR MOMENTO',
      subtext: 'Granos selectos tostados a la perfección para brindarte una pausa inigualable.',
      callToAction: 'Ven por tu café hoy',
    });
  } else if (cat === 'dental' || /dental|odontolog|diente|sonrisa|brackets/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'dental_smile',
      styleLabel: '🦷 Sonrisa Radiante',
      badge: 'ODONTOLOGÍA INTEGRAL',
      headline: 'DISEÑA LA SONRISA DE TUS SUEÑOS',
      subtext: 'Tratamientos avanzados, indoloros y con tecnología de vanguardia para sonreír con confianza.',
      callToAction: 'Agenda tu cita dental',
    });
  } else if (cat === 'psychopedagogy' || /psicopedagog|neuroaprendizaje|terapia\s*de\s*aprendizaje|lectoescritura|tdah|dislexia|discalculia|estimulacion\s*cognitiva|dificultad(?:es)?\s*de\s*aprendizaje|apoyo\s*escolar/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'psychopedagogy_evaluation',
      styleLabel: '🧩 Evaluación y Diagnóstico Integral',
      badge: 'PSICOPEDAGOGÍA & NEUROAPRENDIZAJE',
      headline: 'EVALUACIÓN PSICOPEDAGÓGICA INTEGRAL · POTENCIA SU APRENDIZAJE',
      subtext: 'Identificamos las fortalezas de tu hijo y diseñamos un plan de estimulación cognitiva personalizado que impulsa su futuro.',
      callToAction: 'Agenda su valoración hoy',
    });
    options.push({
      id: 'psychopedagogy_confidence',
      styleLabel: '🌱 Confianza & Superación Escolar',
      badge: 'DESARROLLO COGNITIVO INFANTIL',
      headline: 'TRANSFORMA SUS DIFICULTADES EN GRANDES LOGROS',
      subtext: 'Terapia especializada en lectoescritura, atención, TDAH y hábitos de estudio que devuelven la sonrisa y seguridad escolar.',
      callToAction: 'Contáctanos y acompáñalo a brillar',
    });
  } else if (cat === 'medicine' || /medic|salud|doctor|cl[íi]nica|hospital/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'med_care',
      styleLabel: '🩺 Salud & Confianza',
      badge: 'CONSULTORIO MÉDICO VIP',
      headline: 'TU SALUD EN MANOS DE EXPERTOS',
      subtext: 'Diagnósticos certeros, atención personalizada y la calidez humana que tú y tu familia merecen.',
      callToAction: 'Agenda tu consulta médica',
    });
  } else if (cat === 'barbershop' || /barber|afeitado|corte\s+caballero/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'barber_style',
      styleLabel: '💈 Estilo Masculino Impecable',
      badge: 'BARBERÍA CLÁSICA & MODERNA',
      headline: 'EL CORTE QUE DEFINE TU ESTILO',
      subtext: 'Técnicas de precisión, perfilado de barba al detalle y una experiencia de atención premium.',
      callToAction: 'Reserva tu turno',
    });
  } else if (cat === 'salon_beauty' || /belleza|est[ée]tica|spa|u[ñn]as|peinado/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'beauty_glow',
      styleLabel: '💇 Resalta tu Belleza',
      badge: 'SPA & BELLEZA EXCLUSIVA',
      headline: 'DEDÍCATE EL TIEMPO QUE MERECES',
      subtext: 'Tratamientos capilares, estilismo y cuidado integral para lucir siempre radiante.',
      callToAction: 'Separa tu cita VIP',
    });
  } else if (cat === 'automotive' || /mecanic|taller|frenos|auto|veh[íi]culo/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'auto_trust',
      styleLabel: '🔧 Seguridad & Precisión',
      badge: 'TALLER MECÁNICO CERTIFICADO',
      headline: 'TU VEHÍCULO EN MANOS DE EXPERTOS',
      subtext: 'Diagnóstico computarizado, mantenimiento garantizado y repuestos de máxima confianza.',
      callToAction: 'Agenda tu revisión hoy',
    });
  } else if (cat === 'maritime' || /mar|yate|barco|mar[íi]tim/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'maritime_expert',
      styleLabel: '⚓ Seguridad Náutica',
      badge: 'MANTENIMIENTO MARÍTIMO NAVAL',
      headline: 'TU EMBARCACIÓN EN LAS MEJORES MANOS',
      subtext: 'Servicio técnico naval especializado, motores y mantenimiento preventivo para altamar.',
      callToAction: 'Agenda tu inspección naval',
    });
  } else if (cat === 'real_estate' || /inmobiliar|casa|apartamento|terreno|propiedad/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'real_estate_dream',
      styleLabel: '🏡 Tu Próximo Hogar',
      badge: 'BIENES RAÍCES SELECTOS',
      headline: 'ENCUENTRA EL ESPACIO QUE SIEMPRE SOÑASTE',
      subtext: 'Propiedades exclusivas, asesoría integral y la mejor inversión para tu futuro y patrimonio.',
      callToAction: 'Conoce las propiedades',
    });
  } else if (cat === 'legal' || /abogad|jur[íi]dic|legal|leyes/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'legal_defense',
      styleLabel: '⚖️ Defensa & Asesoría',
      badge: 'ASESORÍA JURÍDICA INTEGRAL',
      headline: 'PROTEGEMOS TUS DERECHOS CON FIRMEZA',
      subtext: 'Soluciones legales transparentes, confidenciales y respaldadas por años de experiencia.',
      callToAction: 'Consulta confidencial',
    });
  } else if (cat === 'gym_fitness' || /gym|gimnasio|fitness|entrenam|crossfit/i.test(`${brandName} ${clean}`)) {
    options.push({
      id: 'gym_power',
      styleLabel: '💪 Transforma tu Cuerpo',
      badge: 'ENTRENAMIENTO DE ALTO RENDIMIENTO',
      headline: 'SUPERA TUS LÍMITES CADA DÍA',
      subtext: 'Equipamiento de última generación, rutinas personalizadas y la motivación que te llevará a la meta.',
      callToAction: 'Inscríbete hoy mismo',
    });
  } else {
    // Genérico comercial persuasivo
    options.push({
      id: 'generic_high_value',
      styleLabel: '✨ Propuesta de Alto Valor',
      badge: (brandName || 'EXCELENCIA GARANTIZADA').toUpperCase(),
      headline: `ELEVA LA EXPERIENCIA CON ${brandName ? brandName.toUpperCase() : 'NOSOTROS'}`,
      subtext: 'Soluciones profesionales diseñadas a tu medida para superar todas tus expectativas.',
      callToAction: 'Conoce más',
    });
  }

  // Opción Final: Llamado a la Acción Directo (Oferta / Oportunidad)
  options.push({
    id: 'action_offer',
    styleLabel: '🔥 Oportunidad Inmediata',
    badge: 'OFERTA POR TIEMPO LIMITADO',
    headline: clean.length <= 32 ? clean.toUpperCase() : natural.headline,
    subtext: `Atención personalizada · Haz crecer tu negocio con ${brandName || 'nosotros'}.`,
    callToAction: '¡Aprovecha hoy!',
  });

  return options;
}

/**
 * Inteligencia de Conversión y Copywriting Autónomo de Élite
 * Basado en las 280 metodologías de alto rendimiento (Hooks, Beneficio Transformacional, Manejo de Objeciones)
 */
export const ELITE_COPYWRITING_PATTERNS = {
  hooks: [
    (topic: string, brand: string) => `Si buscas ${topic}, esto cambiará la forma en que ves a tu negocio.`,
    (topic: string, brand: string) => `Lo que la mayoría no te dice sobre ${topic} (y cómo ${brand} lo soluciona).`,
    (topic: string, brand: string) => `¿Cansado de perder tiempo con resultados a medias? Es hora de hablar de ${topic}.`,
    (topic: string, brand: string) => `La diferencia entre un negocio promedio y uno de élite está en cómo maneja ${topic}.`,
    (topic: string, brand: string) => `3 errores comunes al elegir ${topic} y la fórmula exacta con la que ${brand} te respalda.`
  ],
  benefitTransformations: [
    {
      feature: 'Diseño y Tecnología de Vanguardia',
      benefit: 'Tu marca se posiciona en la mente de tus clientes con la autoridad y elegancia de una multinacional.'
    },
    {
      feature: 'Atención Directa y Personalizada',
      benefit: 'Ahorras horas de incertidumbre con un equipo que entiende exactamente lo que necesitas desde el primer contacto.'
    },
    {
      feature: 'Procesos Rápidos y Transparentes',
      benefit: 'Implementación inmediata sin fricciones técnicas, lista para generar retorno de inversión.'
    }
  ],
  objectionNeutralizers: [
    'No requieres conocimientos técnicos avanzados: todo está diseñado para que funcione a tu favor desde el minuto uno.',
    'La verdadera tranquilidad jurídica y comercial de saber que cada detalle está respaldado profesionalmente.',
    'Inversión estratégica con retorno medible: dejas de gastar a ciegas y comienzas a construir un activo de valor.'
  ]
};

/**
 * Genera un paquete de copy persuasivo completo para redes sociales
 * (Instagram, Facebook, LinkedIn, WhatsApp) adaptado al nicho del cliente.
 * Aplica de forma 100% autónoma:
 * 1. Gancho Anti-scroll de primer segundo (/ganchoscroll)
 * 2. Conversión Característica -> Beneficio Transformacional (/textobeneficio)
 * 3. Neutralizador de Objeciones (/textoobjecion)
 * 4. Llamado a la Acción claro con sentido de oportunidad (/cierresuave)
 */
export function generateFullSocialCopyPack(params: {
  brandName: string;
  topic: string;
  nicheCategory?: string;
  platform?: string;
  callToAction?: string;
  rif?: string;
}): string {
  const brand = params.brandName || 'Nuestra Marca';
  const topic = params.topic || 'nuestra propuesta exclusiva';
  const platform = (params.platform || 'Instagram').toUpperCase();
  const cta = params.callToAction || 'Escríbenos directamente o agenda tu sesión';
  const cat = resolveActiveNicheCategory(brand, topic, params.nicheCategory);
  const copyOptions = generateCompellingCopyOptions(topic, brand, cat);
  const bestOption = copyOptions.find(o => o.id !== 'natural_refined') || copyOptions[0];

  // Selección autónoma del mejor hook según el tema
  const hookIndex = Math.abs(brand.length + topic.length) % ELITE_COPYWRITING_PATTERNS.hooks.length;
  const autonomousHook = ELITE_COPYWRITING_PATTERNS.hooks[hookIndex](topic, brand);
  const objectionBuster = ELITE_COPYWRITING_PATTERNS.objectionNeutralizers[hookIndex % ELITE_COPYWRITING_PATTERNS.objectionNeutralizers.length];

  const rifLine = params.rif ? `\n⚖️ Registro Legal: ${params.rif}` : '';

  return `🔥 **${bestOption.headline}**
${autonomousHook}

${bestOption.subtext}

En **${brand}**, no nos conformamos con ofrecer servicios convencionales. Diseñamos transformaciones que cambian las reglas del juego para tu negocio:

💎 **Beneficio Real y Tangible**: ${ELITE_COPYWRITING_PATTERNS.benefitTransformations[0].benefit}
⚡ **Eficiencia Inmediata**: ${ELITE_COPYWRITING_PATTERNS.benefitTransformations[1].benefit}
🛡️ **Cero Fricción**: ${objectionBuster}

👉 **${cta}**: Haz clic en el enlace de nuestro perfil o envíanos un mensaje privado para dar el siguiente paso hoy mismo.
${rifLine}
.
.
#${brand.replace(/[^a-zA-Z0-9]/g, '')} #${cat.replace(/[^a-zA-Z0-9]/g, '')} #BrandingDeElite #CrecimientoReal #InnovacionComercial #MarketingEstrategico`;
}

