/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { resolveDesignCommands } from './designCommandsEngine';

export interface BrandColorExtract {
  hex: string;
  name: string;
}

export interface FlyerBackgroundStyleOption {
  id: string;
  name: string;
  icon: string;
  description: string;
  promptSnippet: string;
}

export const FLYER_COLOR_PRESETS: { id: string; name: string; icon: string; colors: BrandColorExtract[] }[] = [
  {
    id: 'brand_synced',
    name: 'Colores de tu Logo (Auto)',
    icon: '🟢',
    colors: []
  },
  {
    id: 'cyber_cyan',
    name: 'Azul Neón & Menta',
    icon: '🔵',
    colors: [
      { hex: '#06B6D4', name: 'Cyber Cyan' },
      { hex: '#10B981', name: 'Neon Mint' }
    ]
  },
  {
    id: 'gold_luxury',
    name: 'Dorado & Élite Premium',
    icon: '🟡',
    colors: [
      { hex: '#F59E0B', name: 'Warm Amber Gold' },
      { hex: '#D97706', name: 'Luxury Gold' }
    ]
  },
  {
    id: 'electric_violet',
    name: 'Púrpura & Fucsia Digital',
    icon: '🟣',
    colors: [
      { hex: '#8B5CF6', name: 'Electric Violet' },
      { hex: '#EC4899', name: 'Vibrant Magenta' }
    ]
  },
  {
    id: 'crimson_flame',
    name: 'Rojo Fuego & Ámbar',
    icon: '🔴',
    colors: [
      { hex: '#DC2626', name: 'Crimson Red' },
      { hex: '#F97316', name: 'Flame Orange' }
    ]
  },
  {
    id: 'obsidian_dark',
    name: 'Dark Mode & Titanio',
    icon: '⚫',
    colors: [
      { hex: '#0F172A', name: 'Obsidian Black' },
      { hex: '#64748B', name: 'Slate Titanium' }
    ]
  }
];

export function getFlyerCreativeStylesForNiche(nicheCategory: string = 'general_commercial'): FlyerBackgroundStyleOption[] {
  const cat = (nicheCategory || '').toLowerCase();

  // FERRETERÍA, HERRAMIENTAS & CONSTRUCCIÓN
  if (cat === 'hardware' || cat === 'ferreteria' || cat === 'tools' || cat.includes('ferret') || cat.includes('herramient')) {
    return [
      {
        id: 'industrial_workshop',
        name: 'Taller Industrial & Herramientas Pro',
        icon: '🔨',
        description: 'Taller técnico de alta precisión con tablero de herramientas ordenadas e iluminación industrial ámbar',
        promptSnippet: 'Commercial photography of a pristine high-end industrial craftsman workshop, dark steel perforated pegboard with precision hand tools and power equipment neatly arranged, warm amber architectural rim lighting, brushed titanium workbench surface, volumetric dust-free industrial light beams, 8K commercial photography, generous spacious negative space for promotional headlines'
      },
      {
        id: 'construction_podium',
        name: 'Podio de Construcción & Acero',
        icon: '🏗️',
        description: 'Pedestal de hormigón pulido y vigas de acero con iluminación de obra y chispas doradas sutiles',
        promptSnippet: 'Modern industrial commercial showcase stage, polished concrete cylinder podium, background with sleek black structural steel H-beams, subtle golden particle sparkles, dramatic directional spotlight in brand colors, high contrast advertising layout'
      },
      {
        id: 'hardware_store_aisle',
        name: 'Showroom de Ferretería Moderna',
        icon: '🏬',
        description: 'Pasillo de ferretería moderna de diseño con estanterías iluminadas y ambiente profesional',
        promptSnippet: 'Ultra-modern hardware and building materials design showroom, sleek architectural display racks with premium tools, clean polished resin floor, high-bay warm LED illumination in brand colors, masterclass commercial advertising depth'
      },
      {
        id: 'dark_metal_texture',
        name: 'Textura Acero Grafito & Neón Ámbar',
        icon: '⚡',
        description: 'Fondo de acero texturizado en carbón oscuro con líneas de luz neón industrial',
        promptSnippet: 'Luxury industrial advertising background, dark brushed carbon steel texture, glowing diagonal safety amber and cyan neon light strips in brand colors, volumetric studio atmosphere, dramatic clean negative space for typography'
      }
    ];
  }

  // MODA FEMENINA, BOUTIQUE & ROPA PARA DAMAS
  if (cat === 'women_fashion' || cat === 'boutique' || cat === 'fashion' || cat.includes('ropa') || cat.includes('moda') || cat.includes('dama') || cat.includes('mujer')) {
    return [
      {
        id: 'luxury_boutique_showroom',
        name: 'Showroom Boutique Minimalista',
        icon: '👗',
        description: 'Boutique de alta costura con percheros dorados minimalistas y suelo de mármol pulido',
        promptSnippet: 'Commercial photography of a high-end luxury fashion boutique showroom, minimalist brushed champagne gold clothing racks with exclusive designer silk dresses blurred softly in background, pristine white Carrara marble floor, warm architectural recessed ceiling illumination in brand colors, clean airy spacious negative space for promotional typography'
      },
      {
        id: 'fashion_silk_podium',
        name: 'Podio Editorial & Seda Flotante',
        icon: '✨',
        description: 'Podio de piedra marfil con ondas de seda etérea flotante y destellos de pasarela',
        promptSnippet: 'Haute couture advertising set, elegant cylindrical ivory stone display podium, flowing weightless translucent silk fabric waves gently floating in background, soft directional fashion studio strobe lighting, subtle golden dust bokeh, high-end editorial Vogue aesthetic layout'
      },
      {
        id: 'haute_couture_editorial',
        name: 'Escaparate Editorial Estilo Vogue',
        icon: '🏛️',
        description: 'Fondo editorial de revista de moda con sombras de palmeras sutiles y luz dorada de atardecer',
        promptSnippet: 'Editorial high-fashion campaign background, warm cream and beige plaster architectural archways, soft tropical palm leaf sunlight shadows on smooth textured wall, golden hour directional rim lighting, sophisticated minimalist atmosphere'
      },
      {
        id: 'dark_chic_velvet',
        name: 'Dark Chic & Oro Champagne',
        icon: '🖤',
        description: 'Atmósfera nocturna sofisticada en negro terciopelo con acentos en oro champagne y destellos sutiles',
        promptSnippet: 'Luxury night chic commercial advertising background, deep obsidian velvet drape texture, elegant glowing champagne gold and soft rose ambient light beams in brand colors, masterclass high-fashion contrast, spacious negative space'
      }
    ];
  }

  // 1. TECH & SOFTWARE
  if (cat === 'tech_software' || cat === 'software') {
    return [
      {
        id: '3d_brand_glow',
        name: '3D Glow & Geometría Flotante',
        icon: '✨',
        description: 'Composición 3D con esferas de cristal, podio y resplandor neón en los colores de tu marca',
        promptSnippet: 'Hyper-creative 3D abstract advertising background, floating frosted glass geometric spheres, glowing cybernetic neon rings and volumetric light orbs harmonized with brand colors, sleek matte pedestal podium for promotional graphics, luxury dark gradient studio, ray-traced reflections, 8K commercial octane render, clean negative space for typography'
      },
      {
        id: 'tech_station',
        name: 'Estación Tech & Pantallas Web',
        icon: '💻',
        description: 'Workstation moderno con monitores curvos mostrando código web UI y retroiluminación LED',
        promptSnippet: 'High-end commercial photography of a modern digital agency software workstation, curved ultra-wide monitors displaying sleek website UI and code layouts, minimalist matte black desk, subtle warm neon ambient rim lighting in brand colors, crisp professional depth of field, pure executive tech workspace'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente Editorial Dark Mode',
        icon: '🌌',
        description: 'Fondo negro obsidiana con ondas de seda digital y haz de luz enfocado en colores de marca',
        promptSnippet: 'Top-tier luxury commercial advertising background, deep obsidian dark mode background with smooth flowing digital silk waves, focused volumetric spotlight beam in brand accent colors, micro-textures, ultra-clean spacious negative space designed for bold marketing typography, 8K resolution'
      },
      {
        id: 'executive_penthouse',
        name: 'Ventanal Penthouse & Skyline',
        icon: '🏢',
        description: 'Penthouse de alta tecnología con ventanales de piso a techo y reflejos arquitectónicos',
        promptSnippet: 'Commercial interior photography of an ultra-modern glass penthouse overlooking a modern skyline at twilight, minimalist glass conference table, ambient architectural LED illumination matching brand colors, elegant indoor botanical plant, luxury agency atmosphere'
      },
      {
        id: 'commercial_podium',
        name: 'Podio & Escaparate de Lujo',
        icon: '📦',
        description: 'Pedestal de mármol o piedra oscura con luces de estudio y destellos dorados/neón',
        promptSnippet: 'Pristine commercial product and offer showcase pedestal, sleek dark stone cylinder podium, directional studio softbox lighting, soft ambient glow in brand colors, celebratory golden particles, high-contrast professional advertising presentation'
      }
    ];
  }

  // 2. MARKETING DIGITAL & PUBLICIDAD
  if (cat === 'marketing') {
    return [
      {
        id: 'mkt_3d_metrics',
        name: '3D Growth & Visuales Flotantes',
        icon: '✨',
        description: 'Composición 3D publicitaria con gráficos de crecimiento, formas de cristal y luces de marca',
        promptSnippet: 'Vibrant 3D abstract commercial background with floating glass isometric growth charts, holographic marketing arrows, sleek illuminated podium, brand-colored neon rim lighting, octane 3D render, luxury dark advertising studio'
      },
      {
        id: 'mkt_boardroom',
        name: 'Sala Estratégica de Marketing',
        icon: '📊',
        description: 'Sala de reuniones ejecutiva con pantallas de métricas y luz de estudio cálida',
        promptSnippet: 'Commercial photography of a high-end creative marketing agency boardroom, glass whiteboard with strategic funnels, sleek meeting table, ambient warm LED backlighting in brand colors, crisp professional negative space'
      },
      {
        id: 'mkt_creative_studio',
        name: 'Estudio de Creación de Contenido',
        icon: '📱',
        description: 'Set audiovisual moderno con iluminación de estudio, reflectores y atmósfera dinámica',
        promptSnippet: 'Ultra-modern media content studio desk, high-end camera lens, clean mobile device mockups, dynamic neon accent lighting in brand colors, clean agency atmosphere'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente Editorial Dark Mode',
        icon: '🌌',
        description: 'Fondo negro obsidiana con haz de luz enfocado en colores de marca',
        promptSnippet: 'Top-tier luxury commercial advertising background, deep obsidian dark mode background with smooth flowing digital silk waves, focused volumetric spotlight beam in brand accent colors, 8K resolution'
      },
      {
        id: 'commercial_podium',
        name: 'Podio de Campaña & Promociones',
        icon: '📦',
        description: 'Pedestal publicitario para anuncios con destellos de marca',
        promptSnippet: 'Sleek luxury promotional pedestal with soft studio spotlights, floating celebratory geometric particles in brand colors, high-contrast commercial layout'
      }
    ];
  }

  // 3. CALZADO INFANTIL & NIÑOS
  if (cat === 'kids_shoes' || cat === 'childcare') {
    return [
      {
        id: 'kids_3d_playful',
        name: 'Mundo 3D Lúdico & Colores de Marca',
        icon: '✨',
        description: 'Escenario 3D alegre con esferas suaves, bloques geométricos y luz cálida en colores de marca',
        promptSnippet: 'Playful high-end 3D advertising background for kids shoes, smooth rounded pastel blocks, floating soft spheres, clean playful podium, gentle studio daylight with vibrant brand color accents, pristine toy-like aesthetic, 8K render'
      },
      {
        id: 'kids_nordic_boutique',
        name: 'Boutique Nórdica Infantil',
        icon: '🧸',
        description: 'Espacio comercial escandinavo con repisas de madera clara, arcoíris decorativo y luz natural',
        promptSnippet: 'Editorial boutique photography of a Scandinavian children fashion space, light natural birch wood, subtle pastel geometric decor, clean white stone floor, soft sunlit atmosphere, pristine luxury kids store'
      },
      {
        id: 'kids_floating_podium',
        name: 'Podio Mágico de Calzado',
        icon: '👟',
        description: 'Pedestal circular flotante con destellos dorados y sombras suaves para lucir zapatos infantiles',
        promptSnippet: 'Magical commercial shoe display pedestal, floating circular white wood podium, playful soft star particles in brand colors, clean pastel gradient background, pristine commercial clarity'
      },
      {
        id: 'kids_vibrant_gradient',
        name: 'Gradiente Infantil Dinámico',
        icon: '🌈',
        description: 'Fondo de gradiente suave y alegre con ondas luminosas en la paleta de la marca',
        promptSnippet: 'Soft vibrant pastel advertising gradient background, smooth colorful waves harmonized with brand colors, generous clean space for big bold promotional text, 8K resolution'
      },
      {
        id: 'commercial_podium',
        name: 'Escaparate de Temporada',
        icon: '📦',
        description: 'Vitrina de temporada infantil con podio y luz de vitrina comercial',
        promptSnippet: 'Luxury minimalist children boutique display showcase, clean matte podium, directional warm spotlights, joyful brand color harmony'
      }
    ];
  }

  // 4. CALZADO & MODA GENERAL
  if (cat === 'footwear') {
    return [
      {
        id: 'shoes_3d_sneaker_podium',
        name: 'Podio 3D Flotante & Luces Neón',
        icon: '✨',
        description: 'Composición 3D para sneakers con podio angular de hormigón y halos de luz en colores de marca',
        promptSnippet: 'Futuristic 3D footwear showcase background, floating raw concrete and acrylic pedestal, glowing neon halo rings in brand colors, cinematic dark studio with dramatic rim lighting, 8K octane render'
      },
      {
        id: 'shoes_minimal_runway',
        name: 'Pasarela Minimalista & Luz Cenital',
        icon: '👞',
        description: 'Suelo de piedra pulida con haz de luz cenital de estudio para calzado de vestir',
        promptSnippet: 'Luxury commercial shoe advertising set, polished dark terrazzo floor, focused overhead spotlight with soft drop shadow, minimalist editorial fashion lighting'
      },
      {
        id: 'shoes_urban_street',
        name: 'Estudio Urbano Contemporáneo',
        icon: '👟',
        description: 'Escenario urbano moderno con texturas de asfalto fino y destellos de color de marca',
        promptSnippet: 'Modern streetwear sneaker commercial background, clean polished urban stone, subtle graffiti bokeh blur in the far distance, vibrant volumetric neon glow in brand colors'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente de Moda Dark Mode',
        icon: '🌌',
        description: 'Fondo negro mate con suaves ondas de satén y luz de pasarela',
        promptSnippet: 'High-fashion editorial dark gradient background, luxury textured silk reflections, dramatic directional spotlight in brand colors'
      },
      {
        id: 'commercial_podium',
        name: 'Podio de Colección Exclusiva',
        icon: '📦',
        description: 'Pedestal de mármol negro con detalles dorados para lanzamientos',
        promptSnippet: 'Luxury black marble cylinder display podium, gold rim accents, commercial advertising lighting, clean typography space'
      }
    ];
  }

  // 5. SUPERMERCADO & ALIMENTACIÓN
  if (cat === 'supermarket') {
    return [
      {
        id: 'market_fresh_counter',
        name: 'Bodegón de Frescura & Luz Natural',
        icon: '🍎',
        description: 'Mostrador de madera rústica limpia con iluminación diurna y ambiente de mercado premium',
        promptSnippet: 'Commercial advertising photography of a gourmet grocery showcase, pristine polished natural oak counter, soft morning sunbeams, vibrant natural food textures in soft background bokeh, 8K commercial clarity'
      },
      {
        id: 'market_3d_promo_island',
        name: 'Isla 3D de Ofertas Comerciales',
        icon: '✨',
        description: 'Podio 3D dinámico con destellos publicitarios y colores de marca para ofertas',
        promptSnippet: 'Supermarket promotional commercial 3D background, clean modern product display podium with celebratory golden sparkle particles, vibrant brand color banners, high-energy retail advertising'
      },
      {
        id: 'market_gourmet_aisle',
        name: 'Pasillo Gourmet & Iluminación Cálida',
        icon: '🛒',
        description: 'Espacio de tienda gourmet con estanterías elegantes desenfocadas y gran espacio para textos',
        promptSnippet: 'High-end supermarket commercial interior with blurred aesthetic wooden wine and pantry displays in soft bokeh, wide empty clean floor, warm premium architectural downlights'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente Publicitario de Ofertas',
        icon: '🌌',
        description: 'Fondo de alto impacto para precios y promociones semanales',
        promptSnippet: 'Clean energetic commercial gradient background in brand colors, dynamic diagonal light beam, spacious clear area for promotional badges and text'
      },
      {
        id: 'commercial_podium',
        name: 'Podio de Canasta Familiar',
        icon: '📦',
        description: 'Plataforma para combos y canastas de alimentos',
        promptSnippet: 'Clean modern commercial retail podium, warm directional studio lighting, vibrant fresh ambiance, commercial retail promotion'
      }
    ];
  }

  // 6. HAMBURGUESAS & GRILL
  if (cat === 'burger_grill') {
    return [
      {
        id: 'grill_fire_ember',
        name: 'Parrilla Gourmet & Brasas Ardientes',
        icon: '🔥',
        description: 'Mesa de hierro y madera oscura con brasas vivas y humo sutil iluminado con colores de marca',
        promptSnippet: 'Mouth-watering commercial culinary background for gourmet burgers, rustic charred oak table with glowing golden embers and subtle appetizing smoke wisps, dramatic warm rim lighting with brand color accents, 8K food advertising'
      },
      {
        id: 'grill_3d_splash',
        name: 'Composición 3D Culinaria Dinámica',
        icon: '✨',
        description: 'Podio de piedra negra con destellos de especias y sal marina flotando con iluminación de estudio',
        promptSnippet: 'Dynamic 3D culinary commercial background, black slate pedestal, floating crushed black peppercorns and golden sea salt crystals, dramatic top-down restaurant spotlight'
      },
      {
        id: 'grill_rustic_restaurant',
        name: 'Mesa de Restaurante & Ladrillo Visto',
        icon: '🍔',
        description: 'Ambiente de gastropub con pared de ladrillo rústico y luz cálida de filamento',
        promptSnippet: 'High-end gastropub burger joint interior, dark industrial brick wall with vintage Edison bulb bokeh, heavy wooden table, atmospheric moody dining ambiance'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente Dark Smoked',
        icon: '🌌',
        description: 'Fondo ahumado oscuro con resplandor cálido en los colores de tu logo',
        promptSnippet: 'Deep smoky dark charcoal gradient background, warm amber and brand color glow, generous spacious area for burger menu and pricing text'
      },
      {
        id: 'commercial_podium',
        name: 'Podio de Combo Especial',
        icon: '📦',
        description: 'Pedestal rústico para destacar hamburguesas y promociones 2x1',
        promptSnippet: 'Rustic dark wood cylinder food display podium, dramatic side food photography lighting, commercial restaurant presentation'
      }
    ];
  }

  // 7. PIZZERÍA & COCINA ITALIANA
  if (cat === 'pizza') {
    return [
      {
        id: 'pizza_stone_oven',
        name: 'Horno a la Leña & Tabla Rústica',
        icon: '🍕',
        description: 'Mesa de mármol enharinada frente al resplandor cálido de un horno de leña tradicional',
        promptSnippet: 'Artisan pizzeria commercial advertising background, traditional stone wood-fired oven glow in background, rustic marble prep counter dusted with fine flour, warm golden illumination, authentic Italian trattoria atmosphere'
      },
      {
        id: 'pizza_3d_gourmet',
        name: 'Composición 3D Artesanal',
        icon: '✨',
        description: 'Podio de terracota con hojas de albahaca fresca y granos de pimienta flotantes',
        promptSnippet: 'Creative culinary 3D background, rustic terracotta round podium, floating fresh green basil leaves and olive oil droplets, warm Mediterranean studio lighting'
      },
      {
        id: 'pizza_trattoria_table',
        name: 'Mesa Gourmet de Trattoria',
        icon: '🍷',
        description: 'Mesa de madera de olivo con ambiente íntimo y luz cálida',
        promptSnippet: 'Cozy Italian trattoria dining table, dark olive wood, soft romantic candlelight bokeh, clean negative space for pizza deals and combo flyers'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente Rústico Italiano',
        icon: '🌌',
        description: 'Fondo cálido en tonos terracota y ámbar con luces de marca',
        promptSnippet: 'Rich warm terracotta and deep wine gradient background with subtle linen texture, directional warm light beam, perfect for pizza flyers'
      },
      {
        id: 'commercial_podium',
        name: 'Podio de Especialidad',
        icon: '📦',
        description: 'Pedestal de mármol blanco italiano para anunciar promociones',
        promptSnippet: 'Italian Carrara white marble display podium, warm rim lighting, clean professional food marketing layout'
      }
    ];
  }

  // 8. CAFETERÍA & CAFÉ DE ESPECIALIDAD
  if (cat === 'coffee') {
    return [
      {
        id: 'coffee_artisan_bar',
        name: 'Barra Barista & Granos Tostados',
        icon: '☕',
        description: 'Barra de espresso en nogal oscuro con vapor suave y granos selectos en bokeh',
        promptSnippet: 'Specialty coffee shop commercial advertising background, dark walnut espresso bar with soft warm rising steam, glistening roasted coffee beans in elegant shallow depth of field, warm cozy morning sunlight'
      },
      {
        id: 'coffee_3d_aroma',
        name: 'Composición 3D Aroma & Café',
        icon: '✨',
        description: 'Podio de cerámica mate con ondas de aroma flotante y destellos cálidos',
        promptSnippet: 'Sensory 3D coffee advertising background, minimalist matte ceramic pedestal, smooth flowing golden aroma ribbons, warm amber lighting with brand color accents'
      },
      {
        id: 'coffee_cozy_corner',
        name: 'Rincón de Lectura & Café',
        icon: '🥐',
        description: 'Mesa de mármol pequeña junto a un ventanal soleado con plantas de interior',
        promptSnippet: 'Aesthetic Scandinavian cafe corner, small round bistro marble table, sunlit window with soft sheer curtain, lush green ficus leaf, peaceful luxury morning vibe'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente Tostado Dark Roast',
        icon: '🌌',
        description: 'Fondo color café profundo con degradado suave hacia la luz de la marca',
        promptSnippet: 'Rich deep espresso dark brown gradient background with velvet texture, focused warm spotlight beam, ideal for cafe promotions'
      },
      {
        id: 'commercial_podium',
        name: 'Podio de Degustación',
        icon: '📦',
        description: 'Pedestal de madera clara y piedra para combos de desayuno y merienda',
        promptSnippet: 'Minimalist oak and concrete coffee display podium, soft studio daylight, clean commercial layout'
      }
    ];
  }

  // 9. ODONTOLOGÍA & SALUD DENTAL
  if (cat === 'dental') {
    return [
      {
        id: 'dental_3d_crystal_smile',
        name: '3D Cristal & Sonrisa Impecable',
        icon: '✨',
        description: 'Composición 3D con cristales puros, formas geométricas y reflejos celestes y blancos',
        promptSnippet: 'Ultra-clean 3D dental advertising background, pristine floating crystal geometric facets, glowing pure white and cyan volumetric light orbs in brand colors, sleek modern clinic podium, 8K medical aesthetics render'
      },
      {
        id: 'dental_vip_suite',
        name: 'Suite Dental de Alta Gama',
        icon: '🦷',
        description: 'Consultorio odontológico moderno con luz natural, paredes blancas y acabados de lujo',
        promptSnippet: 'Luxury dental aesthetics clinic interior, floor-to-ceiling glass window, minimalist white marble counter, soft daylight, ultra-clean clinical depth of field, NO people'
      },
      {
        id: 'dental_pure_hygiene',
        name: 'Estudio de Higiene & Pureza',
        icon: '💎',
        description: 'Fondo minimalista en tonos menta, celeste y blanco con reflejos de agua pura',
        promptSnippet: 'Pure dental commercial background, gentle rippling clear water reflections, soft gradient of turquoise and pure white, clinical purity, spacious negative space for treatments'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente Dental Clínico',
        icon: '🌌',
        description: 'Gradiente suave de blanco perlado a azul médico con haz de luz nítido',
        promptSnippet: 'Pristine pearl white and medical blue gradient background, focused clean clinical light beam, spacious clear layout for dental promotions'
      },
      {
        id: 'commercial_podium',
        name: 'Podio de Blanqueamiento & Oferta',
        icon: '📦',
        description: 'Pedestal blanco inmaculado con halo de luz para ofertas odontológicas',
        promptSnippet: 'Immaculate white porcelain display podium, soft clinical glow in brand colors, high-end dental advertising aesthetic'
      }
    ];
  }

  // 10. MEDICINA & SALUD GENERAL
  if (cat === 'medicine') {
    return [
      {
        id: 'med_executive_office',
        name: 'Despacho Médico Ejecutivo',
        icon: '🩺',
        description: 'Consultorio médico privado con luz natural, ventanal amplio y escritorio minimalista',
        promptSnippet: 'Commercial interior photography of an executive private medical clinic office, large glass window with natural daylight, minimalist white desk, clean walls, serene reassuring atmosphere, NO people'
      },
      {
        id: 'med_3d_wellness',
        name: '3D Bienestar & Salud Integral',
        icon: '✨',
        description: 'Composición 3D serena con esferas de cristal esmerilado y luz terapéutica suave',
        promptSnippet: 'Serene 3D medical wellness background, floating frosted glass spheres, gentle ambient glowing rings in medical teal and brand colors, clean peaceful clinical 3D render'
      },
      {
        id: 'med_diagnostic_suite',
        name: 'Suite de Diagnóstico & Salud',
        icon: '🏢',
        description: 'Espacio médico vanguardista con iluminación cenital suave y gran amplitud',
        promptSnippet: 'Cutting-edge medical health center corridor, soft indirect ceiling lighting, spotless white and slate architectural surfaces, quiet professional healthcare atmosphere'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente de Confianza Médica',
        icon: '🌌',
        description: 'Gradiente relajante en azul médico y blanco con halo de luz de marca',
        promptSnippet: 'Reassuring clinical medical gradient background, deep navy to calming cyan, soft directional illumination, clean professional layout'
      },
      {
        id: 'commercial_podium',
        name: 'Podio de Chequeo & Especialidades',
        icon: '📦',
        description: 'Pedestal blanco pulido para promocionar planes y consultas médicas',
        promptSnippet: 'Clean clinical white stone podium, reassuring ambient lighting, commercial healthcare graphic standard'
      }
    ];
  }

  // 11. BARBERÍA & CUIDADO MASCULINO
  if (cat === 'barbershop') {
    return [
      {
        id: 'barber_vintage_leather',
        name: 'Barbería Vintage & Cuero Oscuro',
        icon: '💈',
        description: 'Ambiente clásico de barbería con sillón de cuero retro, madera oscura y luz de neón',
        promptSnippet: 'Atmospheric barbershop commercial background, vintage tufted brown leather texture, dark oak wood panels, glowing neon barber pole light reflection on subway tile wall, masculine aesthetic'
      },
      {
        id: 'barber_3d_steel',
        name: 'Composición 3D Acero & Navaja',
        icon: '✨',
        description: 'Podio de piedra oscura con filos metálicos pulidos y resplandor neón en colores de marca',
        promptSnippet: 'Edgy 3D barbershop advertising background, matte black concrete pedestal, gleaming polished metallic steel razor curves, dramatic amber and blue neon rim lighting'
      },
      {
        id: 'barber_grooming_station',
        name: 'Estación de Afeitado & Espejo',
        icon: '✂️',
        description: 'Mesa de barbero con frascos de tónico de vidrio ámbar en bokeh suave',
        promptSnippet: 'Luxury gentleman grooming station, antique amber glass pomade jars in soft background blur, dark marble counter, warm moody studio lighting'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente Dark Barber',
        icon: '🌌',
        description: 'Fondo negro carbón con haz de luz ámbar/dorado de la marca',
        promptSnippet: 'Masculine dark charcoal gradient background with brushed metal texture, focused warm spotlight in brand colors'
      },
      {
        id: 'commercial_podium',
        name: 'Podio de Servicios & Corte',
        icon: '📦',
        description: 'Pedestal de hormigón pulido para promociones de corte y barba',
        promptSnippet: 'Industrial dark concrete cylinder display podium, dramatic side studio lighting, sharp commercial branding'
      }
    ];
  }

  // 12. SALÓN DE BELLEZA & SPA
  if (cat === 'salon_beauty') {
    return [
      {
        id: 'beauty_3d_pearl_glow',
        name: '3D Perlas & Esferas de Seda',
        icon: '✨',
        description: 'Composición 3D lujosa con perlas flotantes, cintas de seda y resplandor en colores de marca',
        promptSnippet: 'Luxury 3D beauty advertising background, floating iridescent pearl spheres, smooth pink and gold silk ribbon curves, glowing halo podium, soft cosmetic studio lighting, 8K render'
      },
      {
        id: 'beauty_hollywood_vanity',
        name: 'Tocador VIP & Espejo Iluminado',
        icon: '💇',
        description: 'Mesa de belleza de mármol blanco con espejo con bombillas LED cálidas de estudio',
        promptSnippet: 'High-end beauty salon vanity station, white Carrara marble counter, soft glowing Hollywood mirror bulbs in warm background bokeh, pristine luxury salon environment'
      },
      {
        id: 'beauty_spa_zen',
        name: 'Spa Zen & Flores Botánicas',
        icon: '🌸',
        description: 'Mesa de spa con piedras de río, pétalos de orquídea y luz tenue relajante',
        promptSnippet: 'Luxury wellness spa background, smooth black basalt stones, delicate pink orchid petals, gentle diffused warm candlelight, serene relaxation atmosphere'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente Cosmético Pastel',
        icon: '🌌',
        description: 'Degradado suave en oro rosa, lila y fucsia con luz cenital',
        promptSnippet: 'Soft luxury cosmetic gradient background, flowing satin sheen in brand colors, generous clean space for beauty treatments and promos'
      },
      {
        id: 'commercial_podium',
        name: 'Podio de Tratamiento & Estética',
        icon: '📦',
        description: 'Pedestal de mármol rosa con destellos dorados para paquetes de belleza',
        promptSnippet: 'Rose quartz cylinder beauty display podium, soft directional glamor lighting, celebratory sparkles in brand colors'
      }
    ];
  }

  // 13. TALLER MECÁNICO & AUTOMOTRIZ
  if (cat === 'automotive') {
    return [
      {
        id: 'auto_neon_garage',
        name: 'Garage Studio & Neón Dinámico',
        icon: '🏎️',
        description: 'Taller de alta gama con suelo epoxi brillante, luces LED hexagonales y fibra de carbono',
        promptSnippet: 'Ultra-sleek automotive detailing studio, glossy reflective dark epoxy floor, modern hexagonal ceiling LED light fixtures, atmospheric dark garage with vibrant brand-colored neon rim lighting'
      },
      {
        id: 'auto_3d_chrome_engine',
        name: 'Composición 3D Cromo & Metal',
        icon: '✨',
        description: 'Podio 3D de fibra de carbono con engranajes metálicos y chispas de luz en colores de marca',
        promptSnippet: 'High-octane 3D mechanical advertising background, carbon fiber textured cylinder podium, gleaming chrome mechanical elements, dynamic energetic lighting with brand color accents'
      },
      {
        id: 'auto_precision_bay',
        name: 'Bahía de Servicio & Mantenimiento',
        icon: '🔧',
        description: 'Área de servicio técnico automotriz impecable con herramientas organizadas al fondo',
        promptSnippet: 'Pristine modern car dealership service bay, organized red tool chest in soft background blur, clean industrial concrete floor, bright professional lighting'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente Dark Carbon',
        icon: '🌌',
        description: 'Fondo negro grafito con textura de fibra de carbono y haz de luz láser',
        promptSnippet: 'Aggressive dark graphite carbon fiber gradient background, vibrant horizontal laser beam in brand colors, wide negative space for mechanical promos'
      },
      {
        id: 'commercial_podium',
        name: 'Podio de Repuestos & Servicios',
        icon: '📦',
        description: 'Pedestal de aluminio estriado para ofertas de frenos, aceites y mantenimiento',
        promptSnippet: 'Checker plate metallic industrial podium, dramatic low-angle studio lighting, high-contrast automotive promotional graphic'
      }
    ];
  }

  // 14. SERVICIOS MARÍTIMOS & YATES
  if (cat === 'maritime') {
    return [
      {
        id: 'marine_yacht_deck',
        name: 'Cubierta de Yate & Madera de Teca',
        icon: '🛥️',
        description: 'Cubierta náutica de teca con vista al mar abierto y brisa marina al atardecer',
        promptSnippet: 'Luxury yacht teak wood deck background, glistening ocean waters in background, golden sunset horizon, nautical marine luxury aesthetic, 8K commercial photography'
      },
      {
        id: 'marine_3d_ocean_waves',
        name: 'Composición 3D Océano & Neón Azul',
        icon: '✨',
        description: 'Podio náutico flotante sobre ondas de agua cristalina 3D con luces en colores de marca',
        promptSnippet: 'Creative 3D marine advertising background, floating glass yacht pedestal over stylized rippling azure water waves, glowing blue and cyan neon rings, luxury oceanic render'
      },
      {
        id: 'marine_harbor_dusk',
        name: 'Marina Náutica al Crepúsculo',
        icon: '⚓',
        description: 'Muelle privado con balizas de luz marina y reflejos en el agua',
        promptSnippet: 'Private luxury marina dock at twilight, calm dark blue reflective water, distant boat lights bokeh, sleek polished marine wood counter in foreground'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente Deep Ocean',
        icon: '🌌',
        description: 'Degradado azul marino profundo con haz de luz acuático',
        promptSnippet: 'Deep ocean navy blue gradient background, sunbeam rays piercing through clear water, spacious negative space for maritime services flyers'
      },
      {
        id: 'commercial_podium',
        name: 'Podio de Alquiler & Servicios',
        icon: '📦',
        description: 'Pedestal de teca y acero inoxidable para paquetes navales',
        promptSnippet: 'Marine teak wood and stainless steel display podium, crisp coastal lighting, luxury boat service layout'
      }
    ];
  }

  // 15. BIENES RAÍCES & INMOBILIARIA
  if (cat === 'real_estate') {
    return [
      {
        id: 're_luxury_penthouse_terrace',
        name: 'Terraza Penthouse & Atardecer',
        icon: '🏡',
        description: 'Terraza de residencia moderna con baranda de cristal y vistas panorámicas de la ciudad',
        promptSnippet: 'Luxury real estate penthouse terrace at golden hour, modern glass railing overlooking cityscape, sleek outdoor designer lounge, architectural perfection, spacious commercial layout'
      },
      {
        id: 're_3d_architectural_blueprint',
        name: 'Composición 3D Arquitectónica',
        icon: '✨',
        description: 'Podio de mármol blanco con prismas de cristal que emulan rascacielos y luces de marca',
        promptSnippet: 'Sophisticated 3D architectural advertising background, floating crystal skyscraper prisms, white marble podium, ambient golden hour glow with brand color reflections'
      },
      {
        id: 're_modern_living_room',
        name: 'Salón de Lujo Contemporáneo',
        icon: '🏢',
        description: 'Sala de estar de diseño con ventanal gigante, suelos de madera noble y luz natural',
        promptSnippet: 'High-end contemporary interior design living room, double-height ceiling, large sheer-curtained windows with soft daylight, ultra-luxury property atmosphere'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente Inmobiliario Oro & Pizarra',
        icon: '🌌',
        description: 'Fondo pizarra oscura con haz de luz solar dorado y espacio para características',
        promptSnippet: 'Executive slate gray and warm gold gradient background, architectural light beam, spacious clear area for real estate price, bedrooms and specs'
      },
      {
        id: 'commercial_podium',
        name: 'Podio de Venta & Preventa',
        icon: '📦',
        description: 'Pedestal arquitectónico de hormigón blanco y mármol para proyectos residenciales',
        promptSnippet: 'Pristine architectural white concrete display podium, warm sunset lighting, high-end property flyer presentation'
      }
    ];
  }

  // 16. ASESORÍA JURÍDICA & ABOGADOS
  if (cat === 'legal') {
    return [
      {
        id: 'legal_executive_library',
        name: 'Biblioteca Jurídica de Prestigio',
        icon: '⚖️',
        description: 'Despacho de abogados con estanterías de libros encuadernados en cuero y mesa de caoba',
        promptSnippet: 'Prestigous law firm library interior, floor-to-ceiling dark mahogany bookshelves filled with classic leather law volumes, polished green marble table, warm banker lamp glow'
      },
      {
        id: 'legal_3d_justice_pillars',
        name: 'Composición 3D Balanza & Mármol',
        icon: '✨',
        description: 'Podio de mármol negro con pilares clásicos estilizados en 3D y acentos dorados de marca',
        promptSnippet: 'Majestic 3D legal advertising background, black marble cylinder pedestal, subtle stylized golden scale of justice motif, dramatic executive studio lighting'
      },
      {
        id: 'legal_corporate_boardroom',
        name: 'Sala de Juntas de Alta Dirección',
        icon: '🏛️',
        description: 'Mesa de conferencias ejecutiva con ventanal a la ciudad y luz sobria',
        promptSnippet: 'Executive corporate law conference room, long glass table with leather folders, floor-to-ceiling skyline window, authoritative and confidential ambiance'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente Soberano Navy & Gold',
        icon: '🌌',
        description: 'Fondo azul marino profundo con haz de luz dorado de autoridad',
        promptSnippet: 'Deep navy blue and subtle gold gradient background, executive silk texture, spacious clean layout for legal advisory and contact details'
      },
      {
        id: 'commercial_podium',
        name: 'Podio de Asesoría & Confidencialidad',
        icon: '📦',
        description: 'Pedestal de mármol negro veteado para servicios jurídicos',
        promptSnippet: 'Luxury black veined marble display podium, soft directional executive lighting, prestige legal marketing design'
      }
    ];
  }

  // 17. FITNESS & GIMNASIO
  if (cat === 'gym_fitness') {
    return [
      {
        id: 'fit_neon_arena',
        name: 'Arena Fitness & Neón Energético',
        icon: '💪',
        description: 'Gimnasio de alto rendimiento con suelo de goma oscura y luces LED dinámicas en colores de marca',
        promptSnippet: 'High-energy commercial gym interior, dark rubber gym flooring, dynamic geometric LED lighting overhead in vibrant brand colors, clean modern athletic space'
      },
      {
        id: 'fit_3d_energy_burst',
        name: 'Composición 3D Potencia & Rendimiento',
        icon: '✨',
        description: 'Podio de metal estriado con ondas de energía neón y destellos deportivos',
        promptSnippet: 'Electrifying 3D fitness advertising background, floating metallic sports nutrition pedestal, glowing energy shockwaves in brand colors, dramatic dark studio rim lighting'
      },
      {
        id: 'fit_minimal_studio',
        name: 'Studio de Entrenamiento Personal',
        icon: '🏋️',
        description: 'Espacio fitness boutique con mancuernas hexagonales cromadas al fondo en bokeh',
        promptSnippet: 'Boutique personal training studio, sleek chrome dumbbells in soft background blur, polished wood floor, morning sunlight streaming through wide windows'
      },
      {
        id: 'luxury_gradient',
        name: 'Gradiente Deportivo de Alto Voltaje',
        icon: '🌌',
        description: 'Fondo negro con haces diagonales de luz neón en la paleta de tu logo',
        promptSnippet: 'Dynamic dark athletic gradient background, sharp diagonal laser light streaks in brand colors, high-impact space for gym memberships and offers'
      },
      {
        id: 'commercial_podium',
        name: 'Podio de Reto & Transformación',
        icon: '📦',
        description: 'Pedestal metálico deportivo para planes de entrenamiento y nutrición',
        promptSnippet: 'Athletic dark steel cylinder display podium, intense dramatic sport photography lighting, powerful advertising layout'
      }
    ];
  }

  // 18. COMERCIO & SERVICIOS GENERALES (Fallback Universal de Alta Gama)
  return [
    {
      id: 'general_3d_brand_sphere',
      name: '3D Glow & Geometría Flotante',
      icon: '✨',
      description: 'Composición 3D abstracta con esferas de cristal, podio pulido y resplandor en colores de tu marca',
      promptSnippet: 'Hyper-creative 3D abstract advertising background, floating frosted glass geometric spheres, glowing cybernetic neon rings and volumetric light orbs harmonized with brand colors, sleek matte pedestal podium for promotional graphics, luxury dark gradient studio, ray-traced reflections, 8K commercial octane render, clean negative space for typography'
    },
    {
      id: 'general_modern_workspace',
      name: 'Estudio de Innovación Comercial',
      icon: '🏢',
      description: 'Espacio corporativo de vanguardia con ventanales de piso a techo y luz natural',
      promptSnippet: 'Commercial interior photography of an ultra-modern business studio, minimalist glass partition, sleek ergonomic desk, floor-to-ceiling windows with soft daylight, luxury commercial workspace'
    },
    {
      id: 'general_luxury_gradient',
      name: 'Gradiente Editorial Dark Mode',
      icon: '🌌',
      description: 'Fondo negro obsidiana con ondas suaves y haz de luz enfocado en colores de tu logo',
      promptSnippet: 'Top-tier luxury commercial advertising background, deep obsidian dark mode background with smooth flowing digital silk waves, focused volumetric spotlight beam in brand accent colors, micro-textures, ultra-clean spacious negative space designed for bold marketing typography, 8K resolution'
    },
    {
      id: 'general_executive_room',
      name: 'Ventanal Ejecutivo & Skyline',
      icon: '🏙️',
      description: 'Penthouse contemporáneo con ventanal panorámico y acabados arquitectónicos',
      promptSnippet: 'Commercial photography of an ultra-modern glass penthouse overlooking a modern skyline at twilight, minimalist glass table, ambient architectural LED illumination matching brand colors, elegant indoor botanical plant'
    },
    {
      id: 'commercial_podium',
      name: 'Podio & Escaparate de Lujo',
      icon: '📦',
      description: 'Pedestal de mármol o piedra oscura con luces de estudio y destellos profesionales',
      promptSnippet: 'Pristine commercial product and offer showcase pedestal, sleek dark stone cylinder podium, directional studio softbox lighting, soft ambient glow in brand colors, celebratory golden particles, high-contrast professional advertising presentation'
    }
  ];
}

export function extractColorsFromLogoOrBrand(
  logoDataUrlOrSvg?: string | null,
  activeBrand?: any
): BrandColorExtract[] {
  const extracted: BrandColorExtract[] = [];
  const seenHex = new Set<string>();

  if (activeBrand?.brandGuidelines?.primaryColor) {
    const hex1 = activeBrand.brandGuidelines.primaryColor;
    extracted.push({ hex: hex1, name: 'Color Primario de Marca' });
    seenHex.add(hex1.toLowerCase());
  }
  if (activeBrand?.brandGuidelines?.secondaryColor) {
    const hex2 = activeBrand.brandGuidelines.secondaryColor;
    if (!seenHex.has(hex2.toLowerCase())) {
      extracted.push({ hex: hex2, name: 'Color Secundario de Marca' });
      seenHex.add(hex2.toLowerCase());
    }
  }

  if (logoDataUrlOrSvg && typeof logoDataUrlOrSvg === 'string') {
    let svgContent = logoDataUrlOrSvg;
    if (logoDataUrlOrSvg.includes('base64,')) {
      try {
        const b64 = logoDataUrlOrSvg.split('base64,')[1];
        if (typeof window !== 'undefined') {
          svgContent = decodeURIComponent(escape(atob(b64)));
        }
      } catch {}
    }

    const hexRegex = /#(?:[0-9a-fA-F]{3}){1,2}\b/g;
    const matches = svgContent.match(hexRegex) || [];
    for (const match of matches) {
      const normalized = match.toLowerCase();
      if (normalized !== '#ffffff' && normalized !== '#000000' && normalized !== '#fff' && normalized !== '#000' && !seenHex.has(normalized)) {
        seenHex.add(normalized);
        extracted.push({ hex: match, name: 'Tono de Logo (' + match + ')' });
        if (extracted.length >= 4) break;
      }
    }
  }

  if (extracted.length === 0) {
    extracted.push(
      { hex: '#06B6D4', name: 'Turquesa Neón' },
      { hex: '#3B82F6', name: 'Azul Eléctrico' }
    );
  }

  return extracted;
}

export function buildCreativeFlyerBackgroundPrompt(options: {
  brandName: string;
  nicheTitle: string;
  nicheCategory?: string;
  flyerTopic: string;
  selectedStyleId?: string;
  selectedColors?: BrandColorExtract[];
}): string {
  const { brandName, nicheTitle, nicheCategory, flyerTopic, selectedStyleId, selectedColors } = options;

  const styles = getFlyerCreativeStylesForNiche(nicheCategory || 'general_commercial');
  const style = styles.find(s => s.id === selectedStyleId) || styles[0];
  const colors = selectedColors && selectedColors.length > 0
    ? selectedColors
    : [
        { hex: '#06B6D4', name: 'Cyber Cyan' },
        { hex: '#3B82F6', name: 'Electric Blue' }
      ];

  const colorInstructions = colors.map(c => c.name + ' (' + c.hex + ')').join(', ');

  return `Award-winning commercial advertising background artwork for ${nicheTitle} brand "${brandName}". ${style.promptSnippet}. Commercial campaign focus: "${flyerTopic}". Volumetric atmospheric rim lighting reflecting the official brand color palette: ${colorInstructions}. Masterclass Hasselblad medium format commercial photography clarity, 8K resolution, rich contrast, vertical 9:16 composition. MANDATORY UPPER THIRD SACRED NEGATIVE SPACE: The top 35% of the frame MUST be completely pristine, clean, and uncluttered (solid or smooth gradient texture of wood, marble, architectural studio wall, or subtle atmospheric glow) specifically reserved for high-contrast official brand logo stamping with zero object collisions. STRICT MANDATORY NEGATIVE RULES: Completely empty professional setting, NO sponsor logos, NO partner icons, NO corporate badges, NO human beings, NO people, NO faces, NO distorted text, NO letters, NO gibberish, NO watermarks, NO instruments or props crossing the top header zone, NO cluttered background objects touching the upper third.`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// PROMPT PARA TRANSFORMACIÓN IMG2IMG DE FOTOS DEL CLIENTE
// Cuando el cliente sube su propia foto, FLUX.1-kontext-pro la transforma
// en calidad publicitaria profesional manteniendo el sujeto original.
// No incluye directivas de "tercio superior vacío" — el compositor de logos
// (flyerLogoCompositor.ts) se encarga de eso automáticamente.
// ═══════════════════════════════════════════════════════════════════════════════
export function buildClientPhotoFlyerPrompt(options: {
  brandName: string;
  niche: string;
  colors?: BrandColorExtract[];
  photoDescription?: string;
  userInstruction?: string;
  headline?: string;
  bullets?: string;
  cta?: string;
  legalRif?: string;
  designCommands?: string[];
}): string {
  const { brandName, niche, colors, photoDescription, userInstruction, headline, bullets, cta, legalRif, designCommands } = options;

  const cmdPlan = resolveDesignCommands({
    prompt: userInstruction || '',
    explicitCommandIds: designCommands,
    generationType: 'flyers',
    hasClientPhoto: true,
    hasBrandColors: Boolean(colors && colors.length > 0),
    hasBrandIdentity: true,
    isLogo: false
  });
  const cleanUserInst = cmdPlan.cleanedPrompt || userInstruction || '';

  const colorInstructions = colors && colors.length > 0
    ? colors.map(c => c.name + ' ' + c.hex).join(', ')
    : 'corporate branding color palette';

  const photoSubject = photoDescription || (cleanUserInst.length > 10 ? cleanUserInst : 'commercial service scene');
  const adHeadline = headline || (cleanUserInst && cleanUserInst.length < 50 && !cleanUserInst.includes(',') ? cleanUserInst.toUpperCase() : 'CALIDAD Y EXCELENCIA PROFESIONAL');
  const smartDirectives = cmdPlan.sceneDirectivesEn ? ` ${cmdPlan.sceneDirectivesEn}` : '';
  const antiAiNegatives = cmdPlan.negativeConstraintsEn ? ` ZERO ${cmdPlan.negativeConstraintsEn}.` : '';
  return `A world-class commercial advertising marketing poster flyer for "${brandName}". Vertical 4:5 social media advertising layout. At the very top header, bold elegant corporate typography reading "${brandName}" in pure white and metallic finish. Below the header, a clean, subtle subtitle: "${adHeadline}" in crisp modern sans-serif typography. In the main central focal area, ultra-detailed Hasselblad medium-format commercial photography of ${photoSubject}, cinematic volumetric lighting harmonized with ${colorInstructions}, rich contrast, polished studio aesthetic. Absolutely clean product surfaces with ZERO fake stickers or invented labels. At the bottom, a sleek, modern rounded call-to-action button: "${cta || '¡CONTÁCTANOS HOY!'}".${smartDirectives} The bottom-right corner remains clean and empty for the official legal stamp. Masterpiece graphic design poster, subtle corporate lighting gradients, award-winning Cannes Lions advertising art direction standard, perfectly spelled typography. STRICT MASTER TYPOGRAPHY DIRECTIVE: Absolute typographic purity. Render ONLY the explicit words in quotes. ZERO distorted characters, ZERO fake micro-text paragraphs, ZERO pseudo-Latin or alien gibberish, ZERO rectangular overlay boxes or banner badges, ZERO bullet points.${antiAiNegatives} Every visible word must be large, crisp, and intentional.`;
}
