/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * BIBLIOTECA MAESTRA DE FONDOS Y AMBIENTES FOTOGRÁFICOS PROBADOS POR NICHO
 * Garantiza que cada nicho (software, calzado, comida, náutica, dental, etc.)
 * tenga ambientes visuales 100% coherentes, evitando confusiones de IA.
 */

import { analyzeBrandSemantics } from './universalSemanticEngine';

export interface ProvenBackgroundScene {
  id: string;
  name: string;
  icon: string;
  description: string;
  englishScene: string;
}

export interface NicheBackgroundPreset {
  category: string;
  nicheTitle: string;
  icon: string;
  badgeLabel: string;
  defaultStyle: 'gold' | 'neon' | 'white';
  scenes: ProvenBackgroundScene[];
}

export const NICHE_BACKGROUND_CATALOG: Record<string, NicheBackgroundPreset> = {
  // =========================================================================
  // 1. TECNOLOGÍA, SOFTWARE & DIGITAL
  // =========================================================================
  tech_software: {
    category: 'tech_software',
    nicheTitle: 'Software, Desarrollo Web & Tech',
    icon: '💻',
    badgeLabel: 'DESARROLLO WEB & TECH',
    defaultStyle: 'neon',
    scenes: [
      {
        id: 'tech_macbook_setup',
        name: 'Setup Tech & Pantallas de Código',
        icon: '💻',
        description: 'Escritorio ejecutivo con MacBook Pro, pantallas mostrando código e interfaz moderna',
        englishScene: 'Commercial photography of a high-end modern software development desk, sleek Apple MacBook Pro and curved monitors displaying clean website UI code, minimalist matte black desk, subtle warm neon ambient rim lighting, crisp professional depth of field, NO people, NO retail store, NO products on shelves'
      },
      {
        id: 'tech_minimal_office',
        name: 'Oficina Digital Minimalista',
        icon: '🏢',
        description: 'Espacio de innovación corporativo con luz natural y diseño arquitectónico',
        englishScene: 'Commercial interior photography of an ultra-modern tech agency office, minimalist glass partition, sleek ergonomic wooden desk with designer desk lamp, floor-to-ceiling windows with soft daylight, elegant indoor ficus plant, luxury digital workspace, NO people, NO retail displays'
      },
      {
        id: 'tech_creative_studio',
        name: 'Estudio de Diseño UI/UX',
        icon: '🎨',
        description: 'Mesa de diseño digital con tabletas gráficas y bocetos de wireframes',
        englishScene: 'Top-tier commercial studio photo of a digital product designer workstation, iPad Pro with stylus showing wireframe UI layouts, warm oak desktop, soft directional studio lighting, clean tech company aesthetic, NO people, NO clutter'
      }
    ]
  },
  marketing: {
    category: 'marketing',
    nicheTitle: 'Marketing Digital & Publicidad',
    icon: '🚀',
    badgeLabel: 'MARKETING DIGITAL & ADS',
    defaultStyle: 'gold',
    scenes: [
      {
        id: 'mkt_executive_room',
        name: 'Sala Estratégica de Marketing',
        icon: '📊',
        description: 'Sala de reuniones moderna con gráficos de crecimiento y luz natural',
        englishScene: 'Commercial interior photography of a luxury marketing consultancy board room, glass whiteboard with strategic growth charts, sleek conference table, warm architectural lighting, high-end agency environment, NO people'
      },
      {
        id: 'mkt_content_studio',
        name: 'Estudio de Creación Digital',
        icon: '📱',
        description: 'Espacio audiovisual moderno con iluminación LED y equipo creativo',
        englishScene: 'High-end commercial photo of a digital media studio desk, camera lens, clean mobile mockups, soft neon accent lighting, contemporary branding agency atmosphere, NO people'
      }
    ]
  },

  // =========================================================================
  // 2. MODA & CALZADO INFANTIL
  // =========================================================================
  kids_shoes: {
    category: 'kids_shoes',
    nicheTitle: 'Calzado Infantil & Niños',
    icon: '👟',
    badgeLabel: 'CALZADO INFANTIL VIP',
    defaultStyle: 'white',
    scenes: [
      {
        id: 'kids_boutique_display',
        name: 'Boutique Infantil Nórdica',
        icon: '🧸',
        description: 'Estante de madera clara en tonos pastel con diseño infantil moderno',
        englishScene: 'Commercial studio photography for a luxury kids shoe boutique, minimalist light birch wood shelving, soft pastel baby blue and warm yellow accents, clean joyful daylight, modern Scandinavian children store aesthetic, NO adult clothes, NO messy toys'
      },
      {
        id: 'kids_playful_podium',
        name: 'Podio Lúdico de Presentación',
        icon: '⭐',
        description: 'Podio circular suave con bloques geométricos y luz de estudio',
        englishScene: 'Playful minimalist commercial studio pedestal for children products, smooth rounded pastel shapes, warm soft diffused lighting, clean architectural child-friendly backdrop, high-end catalog photography'
      }
    ]
  },
  footwear: {
    category: 'footwear',
    nicheTitle: 'Calzado & Zapatos General',
    icon: '👞',
    badgeLabel: 'CALZADO & MODA',
    defaultStyle: 'gold',
    scenes: [
      {
        id: 'footwear_luxury_pedestal',
        name: 'Podio de Calzado de Lujo',
        icon: '✨',
        description: 'Pedestal de mármol pulido con iluminación de pasarela',
        englishScene: 'Luxury commercial product photography background, dark Italian marble pedestal, dramatic spotlight with soft fill light, high-fashion footwear campaign backdrop'
      }
    ]
  },

  // =========================================================================
  // 3. GASTRONOMÍA & ALIMENTACIÓN
  // =========================================================================
  supermarket: {
    category: 'supermarket',
    nicheTitle: 'Supermercado & Alimentación',
    icon: '🛒',
    badgeLabel: 'SUPERMERCADO & AHORRO',
    defaultStyle: 'white',
    scenes: [
      {
        id: 'super_gourmet_counter',
        name: 'Mostrador de Alimentos Frescos',
        icon: '🍎',
        description: 'Mostrador de madera rústica con canastas de frutas y verduras frescas',
        englishScene: 'High-end commercial photography of a gourmet organic grocery market, rustic dark wood counter, beautifully arranged fresh citrus and green produce in background, warm natural market lighting, clean depth of field'
      },
      {
        id: 'super_modern_aisle',
        name: 'Pasillo de Mercado Moderno',
        icon: '🏬',
        description: 'Pasillo limpio y luminoso con estanterías ordenadas y luz clara',
        englishScene: 'Pristine modern supermarket interior background, softly blurred clean organized gourmet food aisles, bright hygienic daylight illumination, premium retail grocery environment'
      }
    ]
  },
  burger_grill: {
    category: 'burger_grill',
    nicheTitle: 'Hamburguesas & Grill',
    icon: '🍔',
    badgeLabel: 'BURGER & GRILL',
    defaultStyle: 'gold',
    scenes: [
      {
        id: 'burger_dark_wood',
        name: 'Mesa Rústica de Madera Oscura',
        icon: '🪵',
        description: 'Mesa de nogal con efecto bokeh cálido y atmósfera de restaurante',
        englishScene: 'Commercial food photography background, textured dark walnut wooden restaurant tabletop, warm golden bokeh restaurant ambient lighting, artisan burger smoke atmosphere in background'
      }
    ]
  },
  pizza: {
    category: 'pizza',
    nicheTitle: 'Pizzería & Cocina Italiana',
    icon: '🍕',
    badgeLabel: 'PIZZERÍA ARTESANAL',
    defaultStyle: 'gold',
    scenes: [
      {
        id: 'pizza_stone_oven',
        name: 'Mesa de Piedra & Horno de Leña',
        icon: '🔥',
        description: 'Superficie de piedra rústica con toque de harina y luz cálida',
        englishScene: 'Artisan Italian pizzeria commercial background, rustic floured marble worktop, warm golden glow of a traditional brick wood-fired oven in the soft blurred background'
      }
    ]
  },
  coffee: {
    category: 'coffee',
    nicheTitle: 'Cafetería & Café de Especialidad',
    icon: '☕',
    badgeLabel: 'CAFÉ DE ESPECIALIDAD',
    defaultStyle: 'gold',
    scenes: [
      {
        id: 'coffee_barista_counter',
        name: 'Barra de Barista Especializado',
        icon: '☕',
        description: 'Barra de madera noble con máquina espresso cromada al fondo',
        englishScene: 'Specialty coffee shop commercial photography background, matte dark oak coffee bar, premium chrome espresso machine softly blurred, warm ambient cafe lighting'
      }
    ]
  },

  // =========================================================================
  // 4. SALUD, DENTAL & BIENESTAR
  // =========================================================================
  dental: {
    category: 'dental',
    nicheTitle: 'Odontología & Estética Dental',
    icon: '🦷',
    badgeLabel: 'CLÍNICA DENTAL VIP',
    defaultStyle: 'white',
    scenes: [
      {
        id: 'dental_luxury_clinic',
        name: 'Clínica Dental Moderna',
        icon: '🏥',
        description: 'Consultorio estético con acabados de mármol blanco y luz turquesa',
        englishScene: 'Pristine aesthetic dental clinic interior photography, white marble consultation desk, high-tech dental instruments, soft turquoise and daylight illumination, sterile luxury healthcare environment'
      }
    ]
  },
  psychopedagogy: {
    category: 'psychopedagogy',
    nicheTitle: 'Psicopedagogía & Neuroaprendizaje Infantil',
    icon: '🧩',
    badgeLabel: 'PSICOPEDAGOGÍA & NEUROAPRENDIZAJE',
    defaultStyle: 'gold',
    scenes: [
      {
        id: 'psychopedagogy_nordic_clinic',
        name: 'Consultorio Psicopedagógico Nórdico',
        icon: '🧩',
        description: 'Consultorio cálido y luminoso con mesas de madera clara, material didáctico Montessori y ambiente estimulante',
        englishScene: 'Commercial interior photography of a warm high-end modern pediatric psychopedagogy clinic, light natural oak children activity table, elegant minimalist Montessori wooden learning puzzles, soft warm daylight through sheer curtains, calm reassuring educational environment, neutral beige travertine podium foreground, NO people, NO cluttered mess'
      },
      {
        id: 'psychopedagogy_sensory_room',
        name: 'Sala de Neurodesarrollo & Estimulación Cognitiva',
        icon: '🧠',
        description: 'Espacio profesional de estimulación cognitiva infantil con biblioteca didáctica y tonos pasteles serenos',
        englishScene: 'Luxury pediatric cognitive stimulation studio, pastel mint and warm amber accents, contemporary sensory therapy room, clean organized educational bookshelves, serene Scandinavian aesthetic, elegant commercial depth of field, NO people'
      },
      {
        id: 'psychopedagogy_consultation_desk',
        name: 'Despacho de Orientación Familiar y Diagnóstico',
        icon: '📋',
        description: 'Escritorio profesional cálido de especialista con tablet diagnóstica, plantas y luz natural de mañana',
        englishScene: 'Commercial photography of an executive pediatric psychopedagogue consultation office, sleek warm oak desk, minimalist diagnostic tablet display, gentle indoor botanical plants, sunny architectural window light, premium clinical education setting, NO people'
      }
    ]
  },
  medicine: {
    category: 'medicine',
    nicheTitle: 'Medicina & Especialidades Médicas',
    icon: '🩺',
    badgeLabel: 'CONSULTORIO MÉDICO VIP',
    defaultStyle: 'white',
    scenes: [
      {
        id: 'med_executive_office',
        name: 'Consultorio Médico Ejecutivo',
        icon: '🩺',
        description: 'Despacho médico privado con luz natural y atmósfera tranquilizadora',
        englishScene: 'High-end private medical clinic consultation room, clean minimalist desk with stethoscope, soft warm natural daylight, comforting professional healthcare atmosphere'
      }
    ]
  },
  pharmacy: {
    category: 'pharmacy',
    nicheTitle: 'Farmacia & Droguería',
    icon: '💊',
    badgeLabel: 'FARMACIA INTEGRAL',
    defaultStyle: 'white',
    scenes: [
      {
        id: 'pharma_clean_counter',
        name: 'Mostrador Farmacéutico Moderno',
        icon: '💊',
        description: 'Mostrador clínico con iluminación blanca pura y orden impecable',
        englishScene: 'Pristine modern pharmacy background, illuminated clean white display shelving with organized health products, bright clinical daylight, immaculate sanitary atmosphere'
      }
    ]
  },

  // =========================================================================
  // 5. BELLEZA & GROOMING
  // =========================================================================
  barbershop: {
    category: 'barbershop',
    nicheTitle: 'Barbería & Cuidado Masculino',
    icon: '💈',
    badgeLabel: 'BARBER SHOP VIP',
    defaultStyle: 'gold',
    scenes: [
      {
        id: 'barber_vintage_chair',
        name: 'Estación de Barbería Clásica',
        icon: '💈',
        description: 'Sillón de cuero envejecido, espejo circular con iluminación ámbar',
        englishScene: 'Vintage luxury barbershop interior photography, dark tufted leather barber chair, warm exposed brick wall, brass framed mirror with soft amber lighting, classic grooming atmosphere'
      }
    ]
  },
  salon_beauty: {
    category: 'salon_beauty',
    nicheTitle: 'Salón de Belleza & Estética',
    icon: '💇',
    badgeLabel: 'SALÓN DE BELLEZA & SPA',
    defaultStyle: 'gold',
    scenes: [
      {
        id: 'beauty_luxury_salon',
        name: 'Salón de Estilismo de Lujo',
        icon: '✨',
        description: 'Estación de belleza con espejos retroiluminados y orquídeas',
        englishScene: 'High-end beauty hair salon interior, sleek quartz styling station, illuminated arched vanity mirror, soft golden pink ambient lighting, luxury aesthetic'
      }
    ]
  },

  // =========================================================================
  // 6. AUTOMOTRIZ & TRANSPORTE
  // =========================================================================
  automotive: {
    category: 'automotive',
    nicheTitle: 'Taller Mecánico & Automotriz',
    icon: '🔧',
    badgeLabel: 'TALLER MECÁNICO & AUTOS',
    defaultStyle: 'neon',
    scenes: [
      {
        id: 'auto_modern_garage',
        name: 'Taller Mecánico Especializado',
        icon: '🔧',
        description: 'Bahía de servicio automotriz con piso epóxico brillante y herramientas pulidas',
        englishScene: 'Pristine high-end automotive repair workshop, glossy grey epoxy floor, professional Snap-on red tool chest, bright overhead LED strip lighting, immaculate clean garage environment'
      },
      {
        id: 'auto_detailing_bay',
        name: 'Showroom de Detailing',
        icon: '✨',
        description: 'Bahía de detailing con iluminación LED hexagonal en el techo',
        englishScene: 'Luxury auto detailing studio, modern hexagonal ceiling LED lighting grid, glossy reflective black floor, premium automotive showroom atmosphere'
      }
    ]
  },
  maritime: {
    category: 'maritime',
    nicheTitle: 'Servicios Marítimos & Yates',
    icon: '⚓',
    badgeLabel: 'SERVICIOS MARÍTIMOS',
    defaultStyle: 'white',
    scenes: [
      {
        id: 'marine_yacht_marina',
        name: 'Marina Privada & Yates de Lujo',
        icon: '🛥️',
        description: 'Muelle de madera teca con yates modernos y reflejo del océano al atardecer',
        englishScene: 'Commercial photography of a luxury yacht marina, teak wooden dock in foreground, sleek white motor yacht moored on crystal blue ocean water, warm golden hour sun flare'
      },
      {
        id: 'marine_boatyard',
        name: 'Astillero Naval de Precisión',
        icon: '⚓',
        description: 'Instalación náutica con motores marinos y herramientas de acero inoxidable',
        englishScene: 'Clean naval marine workshop facility, stainless steel propellers and marine mechanical parts on workbench, bright nautical daylight, professional boat repair environment'
      }
    ]
  },

  // =========================================================================
  // 7. CORPORATIVO, LEGAL & BIENES RAÍCES
  // =========================================================================
  real_estate: {
    category: 'real_estate',
    nicheTitle: 'Bienes Raíces & Inmobiliaria',
    icon: '🏡',
    badgeLabel: 'BIENES RAÍCES & PROPIEDADES',
    defaultStyle: 'gold',
    scenes: [
      {
        id: 'real_luxury_villa',
        name: 'Residencia de Arquitectura Moderna',
        icon: '🏰',
        description: 'Interior de sala contemporánea con ventanales hacia piscina infinita',
        englishScene: 'Ultra-luxury architectural home interior, travertine floor, minimalist Italian designer sofa, double-height floor-to-ceiling glass looking out to an infinity pool and sunset'
      }
    ]
  },
  legal: {
    category: 'legal',
    nicheTitle: 'Asesoría Jurídica & Abogados',
    icon: '⚖️',
    badgeLabel: 'ASESORÍA JURÍDICA & LEY',
    defaultStyle: 'gold',
    scenes: [
      {
        id: 'legal_mahogany_office',
        name: 'Despacho Jurídico de Caoba',
        icon: '⚖️',
        description: 'Mesa de madera noble con libros de leyes y lámpara de banquero',
        englishScene: 'Prestigious corporate law firm office, polished dark mahogany executive desk, leather desk pad, leather-bound legal volumes on bookshelf, warm dignified ambient lighting'
      }
    ]
  },

  // =========================================================================
  // 8. DEPORTES & FITNESS
  // =========================================================================
  gym_fitness: {
    category: 'gym_fitness',
    nicheTitle: 'Fitness & Gimnasio',
    icon: '💪',
    badgeLabel: 'FITNESS & TRAINING',
    defaultStyle: 'neon',
    scenes: [
      {
        id: 'gym_modern_weights',
        name: 'Área de Pesas y Mancuernas Pulidas',
        icon: '🏋️',
        description: 'Estante de mancuernas negras de acero con iluminación deportiva cenital',
        englishScene: 'High-end commercial fitness gym interior, polished black polyurethane dumbbells on rack, textured rubber gym floor, dramatic moody overhead directional lighting, luxury fitness club'
      }
    ]
  },
  padel_tennis: {
    category: 'padel_tennis',
    nicheTitle: 'Club de Pádel & Tenis',
    icon: '🎾',
    badgeLabel: 'CLUB DE PÁDEL & TENIS',
    defaultStyle: 'neon',
    scenes: [
      {
        id: 'padel_panoramic_court',
        name: 'Cancha Panorámica de Pádel',
        icon: '🎾',
        description: 'Pista de cristal con césped azul brillante e iluminación LED de torneo',
        englishScene: 'Championship panoramic padel tennis court, bright blue textured artificial turf, crystal clear glass walls, professional LED stadium floodlights, outdoor sunset sky'
      }
    ]
  },

  // =========================================================================
  // 9. SERVICIOS DEL HOGAR & TÉCNICOS
  // =========================================================================
  plumbing: {
    category: 'plumbing',
    nicheTitle: 'Plomería & Fontanería',
    icon: '🔧',
    badgeLabel: 'PLOMERÍA PROFESIONAL',
    defaultStyle: 'white',
    scenes: [
      {
        id: 'plumb_clean_pipes',
        name: 'Instalación Hidráulica Moderna',
        icon: '💧',
        description: 'Tuberías de cobre pulido y accesorios cromados en superficie limpia',
        englishScene: 'Commercial service photo for professional plumbing, clean polished copper pipes and chrome fixtures on bright industrial workbench, clean crisp tool layout, bright lighting'
      }
    ]
  },
  air_conditioning: {
    category: 'air_conditioning',
    nicheTitle: 'Climatización & Aire Acondicionado',
    icon: '❄️',
    badgeLabel: 'CLIMATIZACIÓN & HVAC',
    defaultStyle: 'white',
    scenes: [
      {
        id: 'hvac_fresh_room',
        name: 'Ambiente Fresco & Confortable',
        icon: '❄️',
        description: 'Sala contemporánea y luminosa con aire puro y sensación de frescura',
        englishScene: 'Ultra-fresh contemporary living room interior, subtle modern wall-mounted AC unit, pristine white walls, gentle breeze through sheer linen curtains, refreshing daylight'
      }
    ]
  }
};

/**
 * Obtiene la biblioteca de fondos probados para cualquier marca o texto.
 */
export function getProvenNichePresets(
  brandName: string = '', 
  brandDesc: string = '', 
  promptText: string = '',
  forcedCategory?: string | null
): NicheBackgroundPreset {
  // 0. Prioridad de 1 Clic: Si el usuario seleccionó un rubro explícito
  if (forcedCategory && NICHE_BACKGROUND_CATALOG[forcedCategory]) {
    return NICHE_BACKGROUND_CATALOG[forcedCategory];
  }

  const allText = `${brandName} ${brandDesc} ${promptText}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  // 1. REGLA INMUTABLE: TECH, SOFTWARE & DESARROLLO / DISEÑO WEB
  // Si contiene 'web', 'software', 'app', 'codigo', 'tecnolog', 'programac', 'desarrollo', 'desarollo', 'diseno web', 'pagina web', 'sitio web', 'landing', 'ia', 'inteligencia artificial'
  // NUNCA jamás debe confundirse con medicina ni ningún otro rubro.
  if (/\b(web|software|app|apps|codigo|code|coding|tecnolog|programac|desarrollo|desarollo|diseno\s*web|diseño\s*web|pagina\s*web|sitio\s*web|landing|inteligencia\s*artificial|ia|tech|computacion|sistema|sistemas|digital)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['tech_software'];
  }

  // 2. REGLA INMUTABLE: MARKETING DIGITAL & PUBLICIDAD
  if (/\b(marketing|publicidad|ads|seo|redes\s*sociales|community\s*manager|agencia\s*digital|branding)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['marketing'];
  }

  // 3. REGLA INMUTABLE: CALZADO INFANTIL / NIÑOS
  if (/\b(calzado\s*infantil|zapato.*ni[ñn]|moda\s*infantil|zapatito|pasitos|bebe|juguet)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['kids_shoes'];
  }

  // 4. REGLA INMUTABLE: CALZADO GENERAL
  if (/\b(zapato|calzado|sneaker|tenis|zapatilla)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['footwear'];
  }

  // 5. REGLA INMUTABLE: SUPERMERCADO & ALIMENTACIÓN
  if (/\b(supermercado|viveres|abarrotes|despensa|canasta\s*familiar|alimento|comestible)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['supermarket'];
  }

  // 6. REGLA INMUTABLE: COMIDA & RESTAURANTES
  if (/\b(hamburgues|burger|grill|parrill|asador|carnes|al\s*carbon)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['burger_grill'];
  }
  if (/\b(pizza|pizzeri)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['pizza'];
  }
  if (/\b(cafe|cafeteri|barista|cappuccino)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['coffee'];
  }

  // 7. REGLA INMUTABLE: ODONTOLOGÍA & SALUD DENTAL
  if (/\b(dental|odonto|diente|sonrisa|ortodoncia|brackets|muela)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['dental'];
  }

  // 8. OTRAS INDUSTRIAS POPULARES
  if (/\b(barber|afeitado|corte\s*caballero)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['barbershop'];
  }
  if (/\b(salon\s*de\s*belleza|estetica|spa|u[ñn]as|estilist|maquillaje)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['salon_beauty'];
  }
  if (/\b(taller\s*mecanic|mecanic|frenos|repuestos\s*auto|cambio\s*de\s*aceite|automotriz)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['automotive'];
  }
  if (/\b(maritimo|yate|barco|embarcac|lancha|naval)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['maritime'];
  }
  if (/\b(inmobiliar|bienes\s*raices|apartamento|alquiler|venta\s*de\s*casa|terreno)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['real_estate'];
  }
  if (/\b(abogado|juridic|legal|bufete|litigio)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['legal'];
  }
  if (/\b(gimnasio|fitness|gym|crossfit|entrenam)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['gym_fitness'];
  }

  // 8.5 REGLA INMUTABLE: PSICOPEDAGOGÍA, NEUROAPRENDIZAJE & TERAPIA INFANTIL
  if (/\b(psicopedagog|neuroaprendizaje|terapia\s*de\s*aprendizaje|lectoescritura|tdah|dislexia|discalculia|estimulacion\s*cognitiva|dificultad(?:es)?\s*de\s*aprendizaje|apoyo\s*escolar\s*especializado|evaluacion\s*psicopedagogica)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['psychopedagogy'];
  }

  // 9. REGLA ESTRICTA DE MEDICINA (Solo si menciona expresamente temas médicos y no es nada tecnológico)
  if (/\b(medico|medica|medicina|clinica|hospital|doctor|doctora|pediatra|cardiolog|consulta\s*medica)\b/i.test(allText)) {
    return NICHE_BACKGROUND_CATALOG['medicine'];
  }

  // 10. Fallback semántico general
  const semantics = analyzeBrandSemantics(brandName, `${brandDesc} ${promptText}`);
  const cat = semantics.category;
  if (NICHE_BACKGROUND_CATALOG[cat]) {
    return NICHE_BACKGROUND_CATALOG[cat];
  }

  // 3. Fallback comercial de estudio neutro (SIN tiendas de ropa ni estantes de zapatos)
  return {
    category: 'general_commercial',
    nicheTitle: semantics.commercialPurpose || 'Comercio & Servicios',
    icon: '✨',
    badgeLabel: semantics.commercialPurpose || 'SERVICIO EXCLUSIVO',
    defaultStyle: 'gold',
    scenes: [
      {
        id: 'general_minimal_pedestal',
        name: 'Estudio Comercial Minimalista',
        icon: '✨',
        description: 'Superficie de travertino neutro con luz suave de estudio y desenfoque arquitectónico',
        englishScene: 'High-end commercial advertising studio backdrop, clean neutral beige travertine surface, soft cinematic side daylight, elegant architectural depth of field, NO people, NO retail store, NO shoe racks, NO cluttered products'
      },
      {
        id: 'general_modern_lounge',
        name: 'Espacio Corporativo Contemporáneo',
        icon: '🏢',
        description: 'Espacio contemporáneo con cristal, luz ambiental cálida y madera noble',
        englishScene: 'Commercial luxury architectural background, sleek frosted glass partition, warm honey oak textures, soft diffused lighting, prestigious clean corporate setting'
      }
    ]
  };
}

export const TOP_NICHE_SELECTOR_OPTIONS = [
  { id: 'psychopedagogy', label: 'Psicopedagogía & Neuroaprendizaje Infantil', icon: '🧩' },
  { id: 'tech_software', label: 'Software, Desarrollo Web & Tech', icon: '💻' },
  { id: 'marketing', label: 'Marketing Digital & Publicidad', icon: '🚀' },
  { id: 'kids_shoes', label: 'Calzado Infantil & Niños', icon: '👟' },
  { id: 'footwear', label: 'Calzado & Moda General', icon: '👞' },
  { id: 'supermarket', label: 'Supermercado & Alimentación', icon: '🛒' },
  { id: 'burger_grill', label: 'Hamburguesas & Grill', icon: '🍔' },
  { id: 'pizza', label: 'Pizzería & Cocina Italiana', icon: '🍕' },
  { id: 'coffee', label: 'Cafetería & Café de Especialidad', icon: '☕' },
  { id: 'dental', label: 'Odontología & Salud Dental', icon: '🦷' },
  { id: 'medicine', label: 'Medicina & Consultorios', icon: '🩺' },
  { id: 'barbershop', label: 'Barbería & Cuidado Masculino', icon: '💈' },
  { id: 'salon_beauty', label: 'Salón de Belleza & Spa', icon: '💇' },
  { id: 'automotive', label: 'Taller Mecánico & Automotriz', icon: '🔧' },
  { id: 'maritime', label: 'Servicios Marítimos & Yates', icon: '⚓' },
  { id: 'real_estate', label: 'Bienes Raíces & Inmobiliaria', icon: '🏡' },
  { id: 'legal', label: 'Asesoría Jurídica & Abogados', icon: '⚖️' },
  { id: 'gym_fitness', label: 'Fitness & Gimnasio', icon: '💪' },
  { id: 'general_commercial', label: 'Comercio & Servicios Generales', icon: '✨' },
];

