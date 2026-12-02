/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface NicheEnvironment {
  nicheName: string;
  englishScene: string;
  badgeLabel: string;
  badgeIcon: string;
  defaultStyle: 'gold' | 'neon' | 'white';
}

import { getProvenNichePresets } from '../services/nicheBackgroundLibrary';

export function getNicheVisualEnvironment(
  brandName: string = '',
  brandDesc: string = '',
  promptText: string = ''
): NicheEnvironment {
  // PRIORIDAD 1: Biblioteca Maestra de Fondos y Ambientes Probados por Nicho
  try {
    const preset = getProvenNichePresets(brandName, brandDesc, promptText);
    if (preset && preset.scenes && preset.scenes.length > 0) {
      const primaryScene = preset.scenes[0];
      return {
        nicheName: preset.nicheTitle,
        badgeLabel: (brandName ? brandName.toUpperCase() : preset.badgeLabel),
        badgeIcon: preset.icon,
        defaultStyle: preset.defaultStyle,
        englishScene: primaryScene.englishScene
      };
    }
  } catch (err) {
    console.warn('[NICHE DETECTOR] Fallback a análisis secundario:', err);
  }

  const combined = `${brandName} ${brandDesc} ${promptText}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  // 1. SALUD & CIENCIAS MÉDICAS
  // 1.1 Laboratorio Clínico / Bioanálisis / Microbiología / Genética
  if (
    combined.includes('laborator') ||
    combined.includes('bioanalis') ||
    combined.includes('quimic') ||
    combined.includes('microscop') ||
    combined.includes('probeta') ||
    combined.includes('matraz') ||
    combined.includes('analisis clinic') ||
    combined.includes('asistente de lab') ||
    combined.includes('sangre') ||
    combined.includes('toma de muestra') ||
    combined.includes('patolog')
  ) {
    return {
      nicheName: 'Laboratorio Clínico & Bioanálisis',
      badgeLabel: (brandName || 'LABORATORIO CLÍNICO').toUpperCase(),
      badgeIcon: '🔬',
      defaultStyle: 'white',
      englishScene: 'A high-tech clinical diagnostic laboratory workstation, precision optical microscope, medical test tubes and glass beakers on pristine stainless steel counter, sterile blue-white medical lighting, immaculate scientific diagnostic environment'
    };
  }

  // 1.2 Psicología / Terapia / Salud Mental / Psiquiatría
  if (
    combined.includes('psicolog') ||
    combined.includes('terapia') ||
    combined.includes('psiquiatr') ||
    combined.includes('salud mental') ||
    combined.includes('psicoterap') ||
    combined.includes('emocion') ||
    combined.includes('tanatolog') ||
    combined.includes('coaching') ||
    combined.includes('mindful') ||
    combined.includes('psi')
  ) {
    return {
      nicheName: 'Psicología & Salud Mental',
      badgeLabel: (brandName || 'CONSULTORIO PSICOLÓGICO').toUpperCase(),
      badgeIcon: '🧠',
      defaultStyle: 'gold',
      englishScene: 'A warm, tranquil and welcoming psychological therapy office, comfortable executive armchair, soft warm ambient lighting, elegant indoor botanical plant, calm and peaceful professional counseling environment'
    };
  }

  // 1.3 Odontología / Ortodoncia / Estética Dental
  if (
    combined.includes('dental') ||
    combined.includes('dentis') ||
    combined.includes('odonto') ||
    combined.includes('diente') ||
    combined.includes('ortodon') ||
    combined.includes('blanqueam') ||
    combined.includes('implante') ||
    combined.includes('sonrisa')
  ) {
    return {
      nicheName: 'Odontología & Estética Dental',
      badgeLabel: (brandName || 'CLÍNICA DENTAL VIP').toUpperCase(),
      badgeIcon: '🦷',
      defaultStyle: 'white',
      englishScene: 'A modern aesthetic dental clinic studio, high-tech dental instruments, crystal clear aligners, pristine clinical marble desk, bright white and turquoise lighting, luxury healthcare atmosphere'
    };
  }

  // 1.4 Medicina General / Especialidades / Clínicas / Hospitales
  if (
    combined.includes('medic') ||
    combined.includes('clinic') ||
    combined.includes('doctor') ||
    combined.includes('pediatr') ||
    combined.includes('cardio') ||
    combined.includes('ginec') ||
    combined.includes('traumat') ||
    combined.includes('cirug') ||
    combined.includes('salud') ||
    combined.includes('hospital') ||
    combined.includes('urgencia')
  ) {
    return {
      nicheName: 'Medicina & Especialidades Clínicas',
      badgeLabel: (brandName || 'CENTRO MÉDICO').toUpperCase(),
      badgeIcon: '🩺',
      defaultStyle: 'white',
      englishScene: 'A pristine doctor consultation suite, modern medical stethoscope resting on a white marble desk, digital tablet with health charts, soft daylight from large window, high-end healthcare aesthetics'
    };
  }

  // 1.5 Farmacia / Droguería / Botica / Suplementos
  if (
    combined.includes('farmaci') ||
    combined.includes('droguer') ||
    combined.includes('botica') ||
    combined.includes('medicament') ||
    combined.includes('botic') ||
    combined.includes('suplement')
  ) {
    return {
      nicheName: 'Farmacia & Bienestar',
      badgeLabel: (brandName || 'FARMACIA ESPECIALIZADA').toUpperCase(),
      badgeIcon: '💊',
      defaultStyle: 'white',
      englishScene: 'A clean modern apothecary and pharmacy store interior, illuminated glass medicine shelves, mortar and pestle, bright inviting retail healthcare lighting'
    };
  }

  // 1.6 Fisioterapia / Quiropráctica / Kinesiología / Rehabilitación
  if (
    combined.includes('fisioterap') ||
    combined.includes('quiropract') ||
    combined.includes('kinesiolog') ||
    combined.includes('rehabilitac') ||
    combined.includes('postura') ||
    combined.includes('masaje terapeut')
  ) {
    return {
      nicheName: 'Fisioterapia & Rehabilitación',
      badgeLabel: (brandName || 'CENTRO DE REHABILITACIÓN').toUpperCase(),
      badgeIcon: '🏃',
      defaultStyle: 'white',
      englishScene: 'A modern physical therapy and rehabilitation studio, anatomical spine model on minimalist desk, therapeutic exercise equipment, bright invigorating natural light'
    };
  }

  // 1.7 Óptica / Optometría / Lentes / Gafas
  if (
    combined.includes('optic') ||
    combined.includes('optometr') ||
    combined.includes('lente') ||
    combined.includes('gafa') ||
    combined.includes('vision') ||
    combined.includes('anteoj')
  ) {
    return {
      nicheName: 'Óptica & Visión',
      badgeLabel: (brandName || 'ÓPTICA BOUTIQUE').toUpperCase(),
      badgeIcon: '👓',
      defaultStyle: 'gold',
      englishScene: 'A boutique luxury eyewear optical gallery, illuminated display cases with designer glasses and polarized lenses, sleek minimalist aesthetic lighting'
    };
  }

  // 1.8 Nutrición / Dietética / Bariátrica
  if (
    combined.includes('nutric') ||
    combined.includes('diet') ||
    combined.includes('bariatr') ||
    combined.includes('peso') ||
    combined.includes('alimentac')
  ) {
    return {
      nicheName: 'Nutrición & Dietética',
      badgeLabel: (brandName || 'CONSULTORÍA NUTRICIONAL').toUpperCase(),
      badgeIcon: '🥗',
      defaultStyle: 'gold',
      englishScene: 'A modern nutrition consultation office, fresh crisp organic fruits and measuring tape on a clean wooden desk, bright sunny wellness atmosphere'
    };
  }

  // 2. GASTRONOMÍA, ALIMENTOS & BEBIDAS
  // 2.1 Seafood / Mariscos / Pescadería / Cevichería
  if (
    combined.includes('pescad') ||
    combined.includes('marisc') ||
    combined.includes('cevich') ||
    combined.includes('pulpo') ||
    combined.includes('langosta') ||
    combined.includes('camaron') ||
    combined.includes('atun') ||
    combined.includes('salmon') ||
    (combined.includes('puerto') && (combined.includes('mar') || combined.includes('pez') || combined.includes('pesca'))) ||
    combined.includes('marina') ||
    combined.includes('marino')
  ) {
    return {
      nicheName: 'Pescadería & Mariscos',
      badgeLabel: (brandName || 'MARISQUERÍA GOURMET').toUpperCase(),
      badgeIcon: '🦐',
      defaultStyle: 'gold',
      englishScene: 'A high-end gourmet seafood restaurant background with fresh ocean fish, oysters, juicy lemons and crushed ice on a rustic marble counter, coastal culinary dining atmosphere'
    };
  }

  // 2.2 Burgers / Parrillas / Steakhouse / Asados / Carnicería
  if (
    combined.includes('burger') ||
    combined.includes('hamburg') ||
    combined.includes('bbq') ||
    combined.includes('parrill') ||
    combined.includes('asado') ||
    combined.includes('carnicer') ||
    combined.includes('steak') ||
    combined.includes('churrasc') ||
    combined.includes('alitas') ||
    combined.includes('pollo frito')
  ) {
    return {
      nicheName: 'Burgers & Grill',
      badgeLabel: (brandName || 'BURGER & GRILL').toUpperCase(),
      badgeIcon: '🥩',
      defaultStyle: 'gold',
      englishScene: 'A sizzling gourmet grill restaurant setting with artisanal smoked ingredients, flame grill ambiance, rustic dark wood table, warm dramatic restaurant lighting'
    };
  }

  // 2.3 Pizzería & Comida Italiana / Pastas
  if (
    combined.includes('pizza') ||
    combined.includes('pizzer') ||
    combined.includes('pasta') ||
    combined.includes('trattoria') ||
    combined.includes('lasagna') ||
    combined.includes('calzone')
  ) {
    return {
      nicheName: 'Pizzería & Cocina Italiana',
      badgeLabel: (brandName || 'PIZZERÍA ARTESANAL').toUpperCase(),
      badgeIcon: '🍕',
      defaultStyle: 'gold',
      englishScene: 'A rustic artisanal Italian pizzeria setting with wood-fired brick oven glowing in background, fresh basil, olive oil, flour dusted table, cozy warm restaurant lighting'
    };
  }

  // 2.4 Café & Panadería / Pastelería / Repostería
  if (
    combined.includes('cafe') ||
    combined.includes('coffee') ||
    combined.includes('barista') ||
    combined.includes('espresso') ||
    combined.includes('panader') ||
    combined.includes('bakery') ||
    combined.includes('croissant') ||
    combined.includes('dulce') ||
    combined.includes('torta') ||
    combined.includes('pastel') ||
    combined.includes('reposter') ||
    combined.includes('postre')
  ) {
    return {
      nicheName: 'Café & Panadería Artesanal',
      badgeLabel: (brandName || 'CAFÉ & PASTELERÍA').toUpperCase(),
      badgeIcon: '☕',
      defaultStyle: 'gold',
      englishScene: 'An artisanal specialty coffee bar interior, roasted coffee beans, espresso portafilter, warm cozy morning sunlight, rustic wooden counter with freshly baked golden pastries'
    };
  }

  // 2.5 Heladerías / Gelato / Paletas
  if (
    combined.includes('helad') ||
    combined.includes('gelato') ||
    combined.includes('palet') ||
    combined.includes('cremeria') ||
    combined.includes('yogurt')
  ) {
    return {
      nicheName: 'Heladería & Gelato',
      badgeLabel: (brandName || 'HELADERÍA ARTESANAL').toUpperCase(),
      badgeIcon: '🍦',
      defaultStyle: 'gold',
      englishScene: 'A vibrant modern Italian gelateria, colorful artisanal gelato scoops with fresh waffle cones, fruit toppings, pastel studio lighting'
    };
  }

  // 2.6 Bares / Coctelería / Vinos / Licores / Cervecería
  if (
    combined.includes('bar') ||
    combined.includes('coctel') ||
    combined.includes('licor') ||
    combined.includes('cervez') ||
    combined.includes('pub') ||
    combined.includes('vino') ||
    combined.includes('bodega') ||
    combined.includes('discotec') ||
    combined.includes('lounge')
  ) {
    return {
      nicheName: 'Bares, Vinos & Coctelería',
      badgeLabel: (brandName || 'BAR & COCKTAILS').toUpperCase(),
      badgeIcon: '🍸',
      defaultStyle: 'gold',
      englishScene: 'A luxury upscale cocktail lounge bar counter, crystal cut glasses with craft mixology, backlit bottles, mood ambient bar lighting'
    };
  }

  // 2.7 Comida Mexicana / Taquería
  if (
    combined.includes('taco') ||
    combined.includes('mexican') ||
    combined.includes('taquer') ||
    combined.includes('burrito') ||
    combined.includes('nacho') ||
    combined.includes('fajita')
  ) {
    return {
      nicheName: 'Comida Mexicana & Tacos',
      badgeLabel: (brandName || 'TAQUERÍA GOURMET').toUpperCase(),
      badgeIcon: '🌮',
      defaultStyle: 'gold',
      englishScene: 'A lively gourmet Mexican cantina table, sizzling handmade corn tortillas, fresh limes, salsa bowls, rustic colorful festive lighting'
    };
  }

  // 2.8 Sushi & Comida Asiática / Ramen
  if (
    combined.includes('sushi') ||
    combined.includes('ramen') ||
    combined.includes('asiatic') ||
    combined.includes('oriental') ||
    combined.includes('chino') ||
    combined.includes('japones') ||
    combined.includes('wok') ||
    combined.includes('thai')
  ) {
    return {
      nicheName: 'Sushi & Cocina Asiática',
      badgeLabel: (brandName || 'SUSHI & ASIAN FUSION').toUpperCase(),
      badgeIcon: '🍣',
      defaultStyle: 'gold',
      englishScene: 'A sleek modern Japanese omakase sushi counter, fresh sashimi rolls on black slate tray, bamboo chopsticks, moody cinematic warm lighting'
    };
  }

  // 2.9 Comida Saludable / Vegana / Smoothies / Poke Bowls
  if (
    combined.includes('vegan') ||
    combined.includes('vegetar') ||
    combined.includes('saludable') ||
    combined.includes('poke') ||
    combined.includes('smoothie') ||
    combined.includes('jugo') ||
    combined.includes('fit food') ||
    combined.includes('organico')
  ) {
    return {
      nicheName: 'Comida Saludable & Bowls',
      badgeLabel: (brandName || 'HEALTHY FOOD').toUpperCase(),
      badgeIcon: '🥑',
      defaultStyle: 'gold',
      englishScene: 'A bright fresh healthy organic kitchen counter, vibrant poke bowl with avocado and edamame, fresh green leaves, crisp sunlit studio lighting'
    };
  }

  // 3. BELLEZA, MODA & CUIDADO PERSONAL
  // 3.1 Barbería & Grooming Masculino
  if (
    combined.includes('barber') ||
    combined.includes('peluquer') ||
    combined.includes('corte de cabello') ||
    combined.includes('barba') ||
    combined.includes('afeitad')
  ) {
    return {
      nicheName: 'Barbería & Grooming',
      badgeLabel: (brandName || 'BARBER SHOP VIP').toUpperCase(),
      badgeIcon: '💈',
      defaultStyle: 'gold',
      englishScene: 'A luxury vintage barbershop interior, leather barber chair, professional gold shears, pomade tins, warm atmospheric lighting, wooden salon textures'
    };
  }

  // 3.2 Salón de Belleza / Peluquería Femenina / Colorimetría
  if (
    combined.includes('salon de belleza') ||
    combined.includes('estilista') ||
    combined.includes('colorimetr') ||
    combined.includes('balayage') ||
    combined.includes('alisad') ||
    combined.includes('extensiones') ||
    combined.includes('cabello')
  ) {
    return {
      nicheName: 'Salón de Belleza & Estilismo',
      badgeLabel: (brandName || 'SALÓN DE BELLEZA').toUpperCase(),
      badgeIcon: '✂️',
      defaultStyle: 'gold',
      englishScene: 'A chic modern hair salon station, luxury illuminated Hollywood vanity mirror, professional styling tools, sleek cosmetic bottles, elegant bright salon lighting'
    };
  }

  // 3.3 Uñas / Nail Art / Manicura / Pedicura
  if (
    combined.includes('unas') ||
    combined.includes('nail') ||
    combined.includes('manicur') ||
    combined.includes('pedicur') ||
    combined.includes('acrilic') ||
    combined.includes('esmalte')
  ) {
    return {
      nicheName: 'Nails & Manicura',
      badgeLabel: (brandName || 'STUDIO DE UÑAS').toUpperCase(),
      badgeIcon: '💅',
      defaultStyle: 'gold',
      englishScene: 'A luxury modern nail studio table, pastel designer gel polish bottles, manicurist gold lamps, soft pink and gold aesthetic wellness lighting'
    };
  }

  // 3.4 Cejas, Pestañas, Skincare & Cosmetología
  if (
    combined.includes('pestanas') ||
    combined.includes('cejas') ||
    combined.includes('microblading') ||
    combined.includes('lifting') ||
    combined.includes('skincare') ||
    combined.includes('cosmet') ||
    combined.includes('facial') ||
    combined.includes('maquillaje')
  ) {
    return {
      nicheName: 'Cejas, Pestañas & Skincare',
      badgeLabel: (brandName || 'STUDIO DE BELLEZA').toUpperCase(),
      badgeIcon: '✨',
      defaultStyle: 'gold',
      englishScene: 'A pristine luxury beauty aesthetics studio, minimalist marble counters, golden botanical accents, soft ring light reflections, clean aesthetic staging'
    };
  }

  // 3.5 Spa, Masajes & Relajación
  if (
    combined.includes('spa') ||
    combined.includes('masaje') ||
    combined.includes('relaj') ||
    combined.includes('zen') ||
    combined.includes('hidroterap') ||
    combined.includes('aromaterap') ||
    combined.includes('sauna')
  ) {
    return {
      nicheName: 'Spa & Relajación',
      badgeLabel: (brandName || 'SPA & WELLNESS').toUpperCase(),
      badgeIcon: '🧖‍♀️',
      defaultStyle: 'gold',
      englishScene: 'A tranquil luxury zen spa retreat, smooth dark river stones, aromatic bamboo diffuser with soothing steam, warm candle glow, relaxing natural wellness setting'
    };
  }

  // 3.6 Joyería, Relojería & Accesorios de Lujo
  if (
    combined.includes('joya') ||
    combined.includes('joyeri') ||
    combined.includes('diamant') ||
    combined.includes('anillo') ||
    combined.includes('reloj') ||
    combined.includes('oro') ||
    combined.includes('plata') ||
    combined.includes('plater') ||
    combined.includes('orfebrer')
  ) {
    return {
      nicheName: 'Joyería & Relojería',
      badgeLabel: (brandName || 'ALTA JOYERÍA').toUpperCase(),
      badgeIcon: '💎',
      defaultStyle: 'gold',
      englishScene: 'An opulent high-end jewelry atelier showcase, dark velvet pedestals, sparkling diamond facets, warm precision spotlight reflections, luxury boutique atmosphere'
    };
  }

  // 3.7 Moda, Boutiques, Ropa & Confección
  if (
    combined.includes('moda') ||
    combined.includes('boutique') ||
    combined.includes('ropa') ||
    combined.includes('vestid') ||
    combined.includes('prendas') ||
    combined.includes('fashion') ||
    combined.includes('confecc') ||
    combined.includes('costur') ||
    combined.includes('sastr')
  ) {
    return {
      nicheName: 'Boutique & Moda',
      badgeLabel: (brandName || 'BOUTIQUE EXCLUSIVA').toUpperCase(),
      badgeIcon: '👗',
      defaultStyle: 'gold',
      englishScene: 'A sophisticated fashion boutique showroom, minimalist gold garment racks, warm spotlight illumination on architectural designer interior'
    };
  }

  // 3.8 Zapaterías & Calzado / Sneakers
  if (
    combined.includes('zapato') ||
    combined.includes('calzado') ||
    combined.includes('sneaker') ||
    combined.includes('tenis') ||
    combined.includes('bota') ||
    combined.includes('cuero')
  ) {
    return {
      nicheName: 'Calzado & Sneakers',
      badgeLabel: (brandName || 'CALZADO EXCLUSIVO').toUpperCase(),
      badgeIcon: '👟',
      defaultStyle: 'gold',
      englishScene: 'A high-end sneaker boutique and leather shoe store, illuminated floating glass shoe displays, urban studio lighting, modern minimalist retail setting'
    };
  }

  // 3.9 Tatuajes & Body Piercing
  if (
    combined.includes('tatuaj') ||
    combined.includes('tattoo') ||
    combined.includes('piercing') ||
    combined.includes('tinta')
  ) {
    return {
      nicheName: 'Tattoo Studio & Piercing',
      badgeLabel: (brandName || 'TATTOO STUDIO').toUpperCase(),
      badgeIcon: '🖋️',
      defaultStyle: 'neon',
      englishScene: 'An artistic high-end tattoo studio, sterile stainless steel workstation, precision tattoo machines, framed flash art on brick wall, moody cinematic neon accents'
    };
  }

  // 4. HOGAR, BIENES RAÍCES, ARQUITECTURA & CONSTRUCCIÓN
  // 4.1 Inmobiliaria & Bienes Raíces / Alquileres
  if (
    combined.includes('inmobili') ||
    combined.includes('bienes raices') ||
    combined.includes('propiedad') ||
    combined.includes('alquiler') ||
    combined.includes('real estate') ||
    combined.includes('apartament') ||
    combined.includes('casa')
  ) {
    return {
      nicheName: 'Bienes Raíces & Inmobiliaria',
      badgeLabel: (brandName || 'BIENES RAÍCES').toUpperCase(),
      badgeIcon: '🏠',
      defaultStyle: 'gold',
      englishScene: 'A luxury contemporary architectural villa living room, panoramic floor-to-ceiling glass windows, warm designer furniture, sunset golden hour glow'
    };
  }

  // 4.2 Arquitectura & Diseño de Interiores
  if (
    combined.includes('arquitect') ||
    combined.includes('diseno de interior') ||
    combined.includes('decoracion de interior') ||
    combined.includes('render') ||
    combined.includes('planos')
  ) {
    return {
      nicheName: 'Arquitectura & Interiorismo',
      badgeLabel: (brandName || 'ESTUDIO DE ARQUITECTURA').toUpperCase(),
      badgeIcon: '📐',
      defaultStyle: 'gold',
      englishScene: 'An architectural design studio desk, rolled blueprints, precision scale rulers, 3D building miniature models, sleek designer workspace with natural light'
    };
  }

  // 4.3 Construcción, Reformas & Contratistas
  if (
    combined.includes('construc') ||
    combined.includes('reforma') ||
    combined.includes('remodela') ||
    combined.includes('albanil') ||
    combined.includes('obra') ||
    combined.includes('contratist')
  ) {
    return {
      nicheName: 'Construcción & Reformas',
      badgeLabel: (brandName || 'CONSTRUCCIÓN & REFORMAS').toUpperCase(),
      badgeIcon: '🏗️',
      defaultStyle: 'gold',
      englishScene: 'A modern upscale construction architectural project setting, polished concrete floors, steel framing, yellow hard hat on wooden table, bright industrial studio lighting'
    };
  }

  // 4.4 Pintura, Acabados & Drywall
  if (
    combined.includes('pintur') ||
    combined.includes('acabad') ||
    combined.includes('drywall') ||
    combined.includes('yeso') ||
    combined.includes('brocha') ||
    combined.includes('empapelad')
  ) {
    return {
      nicheName: 'Pintura & Acabados',
      badgeLabel: (brandName || 'PINTURA PROFESIONAL').toUpperCase(),
      badgeIcon: '🖌️',
      defaultStyle: 'gold',
      englishScene: 'A modern interior renovation setting with freshly painted smooth architectural walls, professional paint rollers and color swatch fans on clean drop cloth'
    };
  }

  // 4.5 Carpintería, Ebanistería & Mueblería
  if (
    combined.includes('carpinter') ||
    combined.includes('ebanist') ||
    combined.includes('muebl') ||
    combined.includes('cocina integr') ||
    combined.includes('closet') ||
    combined.includes('madera')
  ) {
    return {
      nicheName: 'Carpintería & Mueblería',
      badgeLabel: (brandName || 'CARPINTERÍA & MUEBLES').toUpperCase(),
      badgeIcon: '🪚',
      defaultStyle: 'gold',
      englishScene: 'An artisanal bespoke woodworking workshop, solid oak planks with rich wood grain, precision hand planes, wood shavings, warm ambient craftsmanship sunlight'
    };
  }

  // 4.6 Cerrajería & Seguridad Física
  if (
    combined.includes('cerraj') ||
    combined.includes('candado') ||
    combined.includes('cerradur') ||
    combined.includes('llave') ||
    combined.includes('apertura')
  ) {
    return {
      nicheName: 'Cerrajería & Seguridad',
      badgeLabel: (brandName || 'CERRAJERÍA 24/7').toUpperCase(),
      badgeIcon: '🔑',
      defaultStyle: 'gold',
      englishScene: 'A modern locksmith service studio, precision brass keys and electronic smart locks displayed on dark industrial workbench, crisp security studio lighting'
    };
  }

  // 4.7 Electricidad, Instalaciones & Paneles Solares
  if (
    combined.includes('electr') ||
    combined.includes('panel solar') ||
    combined.includes('solar') ||
    combined.includes('cablead') ||
    combined.includes('instalacion elect') ||
    combined.includes('iluminac')
  ) {
    return {
      nicheName: 'Electricidad & Energía Solar',
      badgeLabel: (brandName || 'SERVICIOS ELÉCTRICOS').toUpperCase(),
      badgeIcon: '⚡',
      defaultStyle: 'gold',
      englishScene: 'A high-tech electrical engineering workstation, precision multimeters, insulated electrical tools, copper wiring, sleek solar panel elements, bright professional lighting'
    };
  }

  // 4.8 Plomería, Fontanería & Destapes
  if (
    combined.includes('plomer') ||
    combined.includes('fontaner') ||
    combined.includes('destape') ||
    combined.includes('tuberi') ||
    combined.includes('bomba de agua') ||
    combined.includes('grifer')
  ) {
    return {
      nicheName: 'Plomería & Fontanería',
      badgeLabel: (brandName || 'PLOMERÍA PROFESIONAL').toUpperCase(),
      badgeIcon: '🔧',
      defaultStyle: 'white',
      englishScene: 'A modern luxury bathroom installation setting, gleaming chrome fixtures, copper pipe fittings, precision pipe wrenches on clean marble tile floor'
    };
  }

  // 4.9 Climatización, Aire Acondicionado & HVAC
  if (
    combined.includes('climatiz') ||
    combined.includes('aire acondicionad') ||
    combined.includes('hvac') ||
    combined.includes('refrigerac') ||
    combined.includes('calefacc')
  ) {
    return {
      nicheName: 'Climatización & HVAC',
      badgeLabel: (brandName || 'AIRE ACONDICIONADO').toUpperCase(),
      badgeIcon: '❄️',
      defaultStyle: 'white',
      englishScene: 'A modern climate control installation setting, sleek minimalist white AC unit on wall, manifold gauges, cool crisp refreshing blue-white lighting'
    };
  }

  // 5. AUTOMOTRIZ, TRANSPORTE & NÁUTICA
  // 5.1 Talleres Mecánicos / Motores / Frenos
  if (
    combined.includes('mecanic') ||
    combined.includes('taller mecanico') ||
    combined.includes('motor') ||
    combined.includes('freno') ||
    combined.includes('suspension') ||
    combined.includes('afinacion')
  ) {
    return {
      nicheName: 'Taller Mecánico & Motores',
      badgeLabel: (brandName || 'TALLER MECÁNICO').toUpperCase(),
      badgeIcon: '⚙️',
      defaultStyle: 'gold',
      englishScene: 'A pristine high-performance automotive workshop, hydraulic lift bay, polished chrome tools on tool chest, gleaming sports car engine bay in background'
    };
  }

  // 5.2 Detailing Automotriz & Car Wash
  if (
    combined.includes('detailing') ||
    combined.includes('car wash') ||
    combined.includes('lavado de auto') ||
    combined.includes('pulido') ||
    combined.includes('ceramico') ||
    combined.includes('autolavado')
  ) {
    return {
      nicheName: 'Detailing & Car Wash',
      badgeLabel: (brandName || 'AUTO DETAILING VIP').toUpperCase(),
      badgeIcon: '🚗',
      defaultStyle: 'neon',
      englishScene: 'A luxury auto detailing studio, gleaming dark sports car with mirror reflection finish, water droplet beading, LED hexagon ceiling lights'
    };
  }

  // 5.3 Repuestos, Autoperiquitos & Llantas / Cauchos
  if (
    combined.includes('repuesto') ||
    combined.includes('llanta') ||
    combined.includes('caucho') ||
    combined.includes('bateria') ||
    combined.includes('autoperiquit') ||
    combined.includes('alineacion')
  ) {
    return {
      nicheName: 'Repuestos & Llantas',
      badgeLabel: (brandName || 'REPUESTOS & LLANTAS').toUpperCase(),
      badgeIcon: '🛞',
      defaultStyle: 'gold',
      englishScene: 'A modern automotive parts showroom, high-performance alloy wheels, brake rotors and performance accessories on clean showroom shelves'
    };
  }

  // 5.4 Motos, Ciclismo & Talleres de Motos
  if (
    combined.includes('moto') ||
    combined.includes('motocicl') ||
    combined.includes('bici') ||
    combined.includes('ciclism') ||
    combined.includes('scooter')
  ) {
    return {
      nicheName: 'Motos & Ciclismo',
      badgeLabel: (brandName || 'MOTOS & TALLER').toUpperCase(),
      badgeIcon: '🏍️',
      defaultStyle: 'gold',
      englishScene: 'A custom motorcycle workshop, polished exhaust pipes, leather motorcycle jacket, vintage tools on wooden bench, warm industrial garage lighting'
    };
  }

  // 5.5 Náutica, Yates, Lanchas & Marinas
  if (
    combined.includes('lancha') ||
    combined.includes('yate') ||
    combined.includes('barco') ||
    combined.includes('nautic') ||
    combined.includes('marina') ||
    combined.includes('embarcac')
  ) {
    return {
      nicheName: 'Náutica & Embarcaciones',
      badgeLabel: (brandName || 'NÁUTICA & YACHTS').toUpperCase(),
      badgeIcon: '⚓',
      defaultStyle: 'gold',
      englishScene: 'A sunny luxury coastal marina dock, pristine white luxury yachts moored in crystal turquoise waters, nautical ropes, bright blue sky'
    };
  }

  // 6. TECNOLOGÍA, DIGITAL & TELECOMUNICACIONES
  // 6.1 Servicio Técnico de Computación / Laptops / PC Gamer
  if (
    combined.includes('laptop') ||
    combined.includes('computad') ||
    combined.includes('pc') ||
    combined.includes('hardware') ||
    combined.includes('formateo') ||
    combined.includes('gamer') ||
    combined.includes('tecnico pc')
  ) {
    return {
      nicheName: 'Soporte Técnico & PC Gamer',
      badgeLabel: (brandName || 'SERVICIO TÉCNICO PC').toUpperCase(),
      badgeIcon: '💻',
      defaultStyle: 'neon',
      englishScene: 'A modern high-tech computer repair workstation, illuminated PC gamer hardware with RGB glow, open laptop motherboard, precision magnetic screwdriver set'
    };
  }

  // 6.2 Reparación de Celulares & Smartphones
  if (
    combined.includes('celular') ||
    combined.includes('smartphone') ||
    combined.includes('iphone') ||
    combined.includes('pantalla') ||
    combined.includes('reparacion de cel')
  ) {
    return {
      nicheName: 'Reparación de Celulares',
      badgeLabel: (brandName || 'REPARACIÓN CELULARES').toUpperCase(),
      badgeIcon: '📱',
      defaultStyle: 'neon',
      englishScene: 'A precision electronics mobile technician desk, opened smartphones, microscope inspection light, micro soldering station, bright clean tech lighting'
    };
  }

  // 6.3 Software, Desarrollo Web & Startups
  if (
    combined.includes('software') ||
    combined.includes('programac') ||
    combined.includes('desarrollo web') ||
    combined.includes('app') ||
    combined.includes('startup') ||
    combined.includes('codigo') ||
    combined.includes('saas')
  ) {
    return {
      nicheName: 'Software & Desarrollo Web',
      badgeLabel: (brandName || 'SOFTWARE & TECH').toUpperCase(),
      badgeIcon: '🚀',
      defaultStyle: 'neon',
      englishScene: 'A sleek modern tech startup office, multiple ultrawide monitors displaying clean programming code, neon cyber lighting, minimalist ergonomic desk'
    };
  }

  // 6.4 Marketing Digital, Agencias & Redes Sociales
  if (
    combined.includes('marketing') ||
    combined.includes('publicidad') ||
    combined.includes('agencia') ||
    combined.includes('redes sociales') ||
    combined.includes('community') ||
    combined.includes('branding') ||
    combined.includes('growth') ||
    combined.includes('consulting') ||
    combined.includes('consultor') ||
    combined.includes('asesoria')
  ) {
    return {
      nicheName: 'Marketing Digital & Publicidad',
      badgeLabel: (brandName || 'AGENCIA DE MARKETING').toUpperCase(),
      badgeIcon: '📈',
      defaultStyle: 'gold',
      englishScene: 'A high-end luxury executive boardroom, architectural dark granite and warm ambient lighting, modern analytics charts, sophisticated corporate branding aesthetics'
    };
  }

  // 6.5 Fotografía, Video & Producción Audiovisual
  if (
    combined.includes('fotograf') ||
    combined.includes('video') ||
    combined.includes('audiovisual') ||
    combined.includes('estudio foto') ||
    combined.includes('camara') ||
    combined.includes('dron')
  ) {
    return {
      nicheName: 'Fotografía & Producción Audiovisual',
      badgeLabel: (brandName || 'ESTUDIO FOTOGRÁFICO').toUpperCase(),
      badgeIcon: '📷',
      defaultStyle: 'gold',
      englishScene: 'A professional photography studio, high-end cinema camera on tripod with softbox studio lighting, seamless grey backdrop, creative cinematic staging'
    };
  }

  // 6.6 Seguridad Electrónica, Alarmas & CCTV
  if (
    combined.includes('camara de seg') ||
    combined.includes('cctv') ||
    combined.includes('alarma') ||
    combined.includes('seguridad electronica') ||
    combined.includes('monitoreo')
  ) {
    return {
      nicheName: 'CCTV & Seguridad Electrónica',
      badgeLabel: (brandName || 'SEGURIDAD & CCTV').toUpperCase(),
      badgeIcon: '📹',
      defaultStyle: 'neon',
      englishScene: 'A high-tech executive security command center, multiple surveillance monitors, sleek dome camera on metal bracket, glowing cyan grid lighting'
    };
  }

  // 7. SERVICIOS PROFESIONALES, LEGALES & FINANCIEROS
  // 7.1 Abogados, Bufetes & Notarías
  if (
    combined.includes('abogad') ||
    combined.includes('legal') ||
    combined.includes('notari') ||
    combined.includes('juridic') ||
    combined.includes('bufete') ||
    combined.includes('derecho') ||
    combined.includes('fiscal')
  ) {
    return {
      nicheName: 'Bufete Legal & Abogados',
      badgeLabel: (brandName || 'BUFETE DE ABOGADOS').toUpperCase(),
      badgeIcon: '⚖️',
      defaultStyle: 'gold',
      englishScene: 'A prestigious law firm library office, dark mahogany desk, brass scales of justice, leather-bound legal volumes, warm ambient executive lighting'
    };
  }

  // 7.2 Contabilidad, Auditoría & Finanzas
  if (
    combined.includes('contab') ||
    combined.includes('finanz') ||
    combined.includes('contad') ||
    combined.includes('audit') ||
    combined.includes('tribut') ||
    combined.includes('impuest')
  ) {
    return {
      nicheName: 'Contabilidad & Asesoría Fiscal',
      badgeLabel: (brandName || 'SERVICIOS CONTABLES').toUpperCase(),
      badgeIcon: '📊',
      defaultStyle: 'gold',
      englishScene: 'An executive corporate accounting office, clean glass desk with digital financial graphs, sleek laptop, executive fountain pen, bright professional office light'
    };
  }

  // 7.3 Seguros & Pólizas
  if (
    combined.includes('seguro') &&
    !combined.includes('seguridad')
  ) {
    return {
      nicheName: 'Seguros & Pólizas',
      badgeLabel: (brandName || 'AGENCIA DE SEGUROS').toUpperCase(),
      badgeIcon: '🛡️',
      defaultStyle: 'gold',
      englishScene: 'A modern insurance agency consultation office, architectural wooden interior, friendly executive desk, warm reassuring commercial lighting'
    };
  }

  // 7.4 Agencias de Viajes & Turismo
  if (
    combined.includes('viaje') ||
    combined.includes('turismo') ||
    combined.includes('tour') ||
    combined.includes('hotel') ||
    combined.includes('vuelo') ||
    combined.includes('vacac') ||
    combined.includes('agencia de viaje')
  ) {
    return {
      nicheName: 'Viajes & Turismo',
      badgeLabel: (brandName || 'AGENCIA DE VIAJES').toUpperCase(),
      badgeIcon: '✈️',
      defaultStyle: 'gold',
      englishScene: 'A luxury travel agency lounge, vintage brass globe on wooden table, travel brochures of exotic tropical destinations, golden sunbeams through window'
    };
  }

  // 8. EDUCACIÓN, ARTE, MÚSICA & EVENTOS
  // 8.1 Colegios, Escuelas & Academias
  if (
    combined.includes('educa') ||
    combined.includes('academ') ||
    combined.includes('universi') ||
    combined.includes('colegio') ||
    combined.includes('escuela') ||
    combined.includes('profesor') ||
    combined.includes('maestr') ||
    combined.includes('curso') ||
    combined.includes('idioma')
  ) {
    return {
      nicheName: 'Educación & Academias',
      badgeLabel: (brandName || 'CENTRO EDUCATIVO').toUpperCase(),
      badgeIcon: '🎓',
      defaultStyle: 'gold',
      englishScene: 'An inspiring modern educational academy interior, organized wooden study desks, open books, architectural natural lighting, bright campus atmosphere'
    };
  }

  // 8.2 Música, DJs, Audio & Bandas
  if (
    combined.includes('musica') ||
    combined.includes('dj') ||
    combined.includes('disco') ||
    combined.includes('instrumento') ||
    combined.includes('cantante') ||
    combined.includes('banda') ||
    combined.includes('sonido') ||
    combined.includes('estudio de grab')
  ) {
    return {
      nicheName: 'Música & Producción de Audio',
      badgeLabel: (brandName || 'PRODUCCIÓN MUSICAL').toUpperCase(),
      badgeIcon: '🎵',
      defaultStyle: 'neon',
      englishScene: 'A world-class music recording studio, professional sound mixing console, acoustic foam walls, glowing LED studio monitor lights, sleek headphones'
    };
  }

  // 8.3 Eventos, Bodas, Wedding Planners & Fiestas
  if (
    combined.includes('evento') ||
    combined.includes('boda') ||
    combined.includes('fiesta') ||
    combined.includes('quinceaner') ||
    combined.includes('celebracion') ||
    combined.includes('decoracion') ||
    combined.includes('cumplean') ||
    combined.includes('animacion')
  ) {
    return {
      nicheName: 'Eventos & Celebraciones',
      badgeLabel: (brandName || 'ORGANIZACIÓN DE EVENTOS').toUpperCase(),
      badgeIcon: '🎉',
      defaultStyle: 'gold',
      englishScene: 'An enchanting luxury wedding event banquet hall, fairy string lights, golden table settings with floral centerpieces, warm sparkling festive atmosphere'
    };
  }

  // 8.4 Imprentas, Serigrafía & Papelería
  if (
    combined.includes('imprent') ||
    combined.includes('serigraf') ||
    combined.includes('sublimac') ||
    combined.includes('rotulac') ||
    combined.includes('papeler') ||
    combined.includes('librer') ||
    combined.includes('artesan')
  ) {
    return {
      nicheName: 'Imprenta, Publicidad & Papelería',
      badgeLabel: (brandName || 'IMPRENTA & PUBLICIDAD').toUpperCase(),
      badgeIcon: '🖨️',
      defaultStyle: 'gold',
      englishScene: 'A modern graphic printing and creative design studio, vibrant CMYK color swatch guides, precision paper cutter, architectural craft daylight'
    };
  }

  // 9. DEPORTES & FITNESS
  // 9.1 Gimnasios, Crossfit & Entrenamiento
  if (
    combined.includes('gym') ||
    combined.includes('fitness') ||
    combined.includes('crossfit') ||
    combined.includes('entrenam') ||
    combined.includes('pesas') ||
    combined.includes('muscul') ||
    combined.includes('deport')
  ) {
    return {
      nicheName: 'Fitness & Gimnasios',
      badgeLabel: (brandName || 'FITNESS & GYM').toUpperCase(),
      badgeIcon: '🏋️‍♂️',
      defaultStyle: 'neon',
      englishScene: 'A high-end luxury fitness gym, matte black dumbbells on sleek rack, rubber gym flooring, energetic neon overhead rim lighting'
    };
  }

  // 9.2 Yoga, Pilates & Meditación
  if (
    combined.includes('yoga') ||
    combined.includes('pilates') ||
    combined.includes('meditac') ||
    combined.includes('postural')
  ) {
    return {
      nicheName: 'Yoga & Pilates',
      badgeLabel: (brandName || 'YOGA & PILATES').toUpperCase(),
      badgeIcon: '🧘',
      defaultStyle: 'gold',
      englishScene: 'A tranquil sunny yoga and pilates studio, polished light wood floors, rolled organic mats, gentle indoor plants, serene peaceful morning daylight'
    };
  }

  // 9.3 Artes Marciales & Boxeo
  if (
    combined.includes('boxeo') ||
    combined.includes('karate') ||
    combined.includes('taekwondo') ||
    combined.includes('mma') ||
    combined.includes('jiu jitsu') ||
    combined.includes('artes marcial')
  ) {
    return {
      nicheName: 'Artes Marciales & Boxeo',
      badgeLabel: (brandName || 'DOJO & BOXING').toUpperCase(),
      badgeIcon: '🥊',
      defaultStyle: 'neon',
      englishScene: 'A high-energy combat sports gym, leather boxing heavy bag, clean training mats, dramatic spotlighting on arena ring'
    };
  }

  // 10. MASCOTAS & SECTOR AGROPECUARIO
  // 10.1 Veterinarias & Clínicas de Mascotas
  if (
    combined.includes('veterinar') ||
    combined.includes('mascot') ||
    combined.includes('perro') ||
    combined.includes('gato') ||
    combined.includes('pet') ||
    combined.includes('animal')
  ) {
    return {
      nicheName: 'Veterinaria & Mascotas',
      badgeLabel: (brandName || 'CLÍNICA VETERINARIA').toUpperCase(),
      badgeIcon: '🐾',
      defaultStyle: 'white',
      englishScene: 'A clean welcoming veterinary clinic consultation desk, gentle pet care accessories, bright sterile and compassionate clinical lighting'
    };
  }

  // 10.2 Florerías, Viveros & Jardinería
  if (
    combined.includes('floreri') ||
    combined.includes('flor') ||
    combined.includes('jardin') ||
    combined.includes('vivero') ||
    combined.includes('plantas') ||
    combined.includes('paisajism')
  ) {
    return {
      nicheName: 'Florería & Jardinería',
      badgeLabel: (brandName || 'FLORERÍA BOUTIQUE').toUpperCase(),
      badgeIcon: '🌸',
      defaultStyle: 'gold',
      englishScene: 'A lush European botanical flower shop interior, overflowing bouquets of fresh blooming roses and hydrangeas, rustic ceramic pots, warm gentle morning sun'
    };
  }

  // 10.3 Agro, Ganadería & Campo
  if (
    combined.includes('agro') ||
    combined.includes('agricult') ||
    combined.includes('ganader') ||
    combined.includes('granja') ||
    combined.includes('campo') ||
    combined.includes('cultiv') ||
    combined.includes('cosecha')
  ) {
    return {
      nicheName: 'Agropecuaria & Campo',
      badgeLabel: (brandName || 'AGROPECUARIA').toUpperCase(),
      badgeIcon: '🌾',
      defaultStyle: 'gold',
      englishScene: 'A fertile agricultural landscape with golden wheat fields, modern farm machinery, rustic wooden fence, sunset golden hour horizon'
    };
  }

  // 11. LIMPIEZA, LOGÍSTICA & SERVICIOS
  // 11.1 Limpieza & Lavanderías
  if (
    combined.includes('lavander') ||
    combined.includes('limpieza') ||
    combined.includes('tintorer') ||
    combined.includes('desinfecc') ||
    combined.includes('aseo')
  ) {
    return {
      nicheName: 'Limpieza & Lavandería',
      badgeLabel: (brandName || 'LIMPIEZA PROFESIONAL').toUpperCase(),
      badgeIcon: '🧼',
      defaultStyle: 'white',
      englishScene: 'An immaculate high-end eco laundry and professional garment care studio, pristine white folded organic cotton towels, fresh botanical scents, bright daylight'
    };
  }

  // 11.2 Fumigación & Control de Plagas
  if (
    combined.includes('fumigac') ||
    combined.includes('plaga') ||
    combined.includes('sanitiz')
  ) {
    return {
      nicheName: 'Fumigación & Sanitización',
      badgeLabel: (brandName || 'CONTROL DE PLAGAS').toUpperCase(),
      badgeIcon: '🛡️',
      defaultStyle: 'white',
      englishScene: 'A professional sanitization and pest control service setting, modern precision equipment, certified protective equipment on clean stainless steel desk'
    };
  }

  // 11.3 Mudanzas, Encomiendas & Logística
  if (
    combined.includes('mudanza') ||
    combined.includes('flete') ||
    combined.includes('envio') ||
    combined.includes('courier') ||
    combined.includes('paquet') ||
    combined.includes('carga') ||
    combined.includes('logistic') ||
    combined.includes('transport')
  ) {
    return {
      nicheName: 'Logística, Mudanzas & Envíos',
      badgeLabel: (brandName || 'LOGÍSTICA & ENVÍOS').toUpperCase(),
      badgeIcon: '📦',
      defaultStyle: 'gold',
      englishScene: 'A high-efficiency modern logistics warehouse distribution hub, neatly stacked cargo packages, barcode scanners, warm volumetric warehouse daylight'
    };
  }

  // 12. COMUNIDAD & FUNDACIONES
  // 12.1 Fundaciones & ONGs
  if (
    combined.includes('fundacion') ||
    combined.includes('ong') ||
    combined.includes('sin fines') ||
    combined.includes('beneficen') ||
    combined.includes('caridad')
  ) {
    return {
      nicheName: 'Fundaciones & Acción Social',
      badgeLabel: (brandName || 'FUNDACIÓN SOCIAL').toUpperCase(),
      badgeIcon: '🤝',
      defaultStyle: 'gold',
      englishScene: 'A warm community foundation office, inspiring portraits of social impact on wooden wall, natural daylight, hopeful and professional atmosphere'
    };
  }

  // 12.2 Iglesias & Comunidades de Fe
  if (
    combined.includes('iglesia') ||
    combined.includes('pastor') ||
    combined.includes('cristian') ||
    combined.includes('religion') ||
    combined.includes('templo') ||
    combined.includes('ministerio')
  ) {
    return {
      nicheName: 'Ministerios & Comunidades de Fe',
      badgeLabel: (brandName || 'MINISTERIO CRISTIANO').toUpperCase(),
      badgeIcon: '🕊️',
      defaultStyle: 'gold',
      englishScene: 'A serene architectural sanctuary auditorium, warm wooden podium, soft ambient stage lighting, peaceful inspiring rays of light'
    };
  }

  // Default fallback: Elegant commercial setting
  return {
    nicheName: 'Comercio & Servicios Generales',
    badgeLabel: (brandName || 'OFERTA EXCLUSIVA').toUpperCase(),
    badgeIcon: '✨',
    defaultStyle: 'gold',
    englishScene: 'A clean premium commercial studio setting with elegant pedestal display, soft directional lighting, modern architectural backdrop'
  };
}

export function detectNicheBadge(text: string = ''): { title: string; icon: string } {
  const env = getNicheVisualEnvironment(text, '', text);
  return {
    title: env.nicheName,
    icon: env.badgeIcon
  };
}
