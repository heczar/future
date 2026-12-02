/**
 * MASTER UNIVERSAL SEMANTIC ENGINE FOR BRANDING & LOGOTYPES
 * Futura Creative Suite - Master Comprehensive Compilation
 * 
 * Cobertura Enciclopédica de más de 80 Rubros, Industrias, Servicios,
 * Emprendimientos, Fundaciones, Campañas y Negocios Comerciales.
 */

import { matchExhaustiveTaxonomy } from './taxonomyDictionary.js';

export interface SemanticAnalysisResult {
  category: string;
  commercialPurpose: string;
  primaryIconConcept: string;
  secondaryIconConcept: string;
  archetype: string;
  defaultColors: { hex: string; name: string }[];
}

export function analyzeBrandSemantics(brandName: string, userWords: string = ''): SemanticAnalysisResult {
  const combined = `${brandName} ${userWords}`.toLowerCase();

  // =========================================================================
  // 00. AUTO-RECONOCIMIENTO DEL ECOSISTEMA PROPIO: FUTURA (CREATIVE SUITE & IA)
  // Solo se activa si la marca explícita es FUTURA y el nicho es IA/software
  // =========================================================================
  if (brandName.trim().toUpperCase() === 'FUTURA' && /\b(suite|creative|software|inteligencia artificial|ai)\b/i.test(userWords)) {
    return {
      category: 'futura_ecosystem',
      commercialPurpose: 'SUITE CREATIVA AUTÓNOMA & AGENCIA DE INTELIGENCIA ARTIFICIAL',
      primaryIconConcept: 'futuristic sleek geometric monogram letter F with quantum neural nodes, cybernetic precision and dynamic speed lines',
      secondaryIconConcept: 'interlocking cyber-luxury monogram F emblem with glowing cyan and electric violet facets',
      archetype: 'cyber_luxury_ai_powerhouse',
      defaultColors: [
        { hex: '#06B6D4', name: 'Cian Neón' },
        { hex: '#7C3AED', name: 'Violeta Eléctrico' },
        { hex: '#0A0E17', name: 'Negro Obsidiana' }
      ]
    };
  }

  // =========================================================================
  // 0. TAXONOMÍA EXHAUSTIVA DE 4 NIVELES (10 MACRO-SECTORES | 28 INDUSTRIAS | 250+ NICHOS)
  // =========================================================================
  const taxonomyMatch = matchExhaustiveTaxonomy(combined);
  if (taxonomyMatch) {
    return {
      category: taxonomyMatch.subIndustry,
      commercialPurpose: taxonomyMatch.subIndustry.toUpperCase(),
      primaryIconConcept: taxonomyMatch.primaryIconConcept,
      secondaryIconConcept: taxonomyMatch.secondaryIconConcept,
      archetype: taxonomyMatch.archetype,
      defaultColors: taxonomyMatch.defaultColors
    };
  }

  // =========================================================================
  // 1. MODA, CALZADO & CUIDADO INFANTIL
  // =========================================================================
  if (/\b(calzado\s+infantil|zapatos?\s+(?:para\s+)?ni[ñn]os?|zapatitos?|zapater[íi]a\s+infantil|kids?\s*shoes?|baby\s*shoes?)\b/i.test(combined) ||
      (/\b(calzado|zapater[íi]a|zapatos?|sneakers?)\b/i.test(combined) && /\b(ni[ñn]os?|infantil|bebes?|beb[ée]s?|kids?)\b/i.test(combined))) {
    return {
      category: 'kids_shoes',
      commercialPurpose: 'CALZADO INFANTIL',
      primaryIconConcept: 'cute modern kids sneaker shoe with star accent and playful laces',
      secondaryIconConcept: 'happy baby footprint step with joyful bouncing star',
      archetype: 'kids_footwear',
      defaultColors: [{ hex: '#3B82F6', name: 'Azul Infantil' }, { hex: '#F59E0B', name: 'Amarillo Alegre' }]
    };
  }

  if (/\b(moda\s+infantil|ropa\s+(?:para\s+)?ni[ñn]os?|ropa\s+(?:de\s+)?beb[ée]|baby\s*wear|kids?\s*fashion)\b/i.test(combined)) {
    return {
      category: 'kids_fashion',
      commercialPurpose: 'MODA INFANTIL & BEBÉS',
      primaryIconConcept: 'cute baby onesie bodysuit with smiling cloud and star',
      secondaryIconConcept: 'playful wooden clothes hanger with baby bear ears',
      archetype: 'kids_apparel',
      defaultColors: [{ hex: '#06B6D4', name: 'Celeste Pastel' }, { hex: '#F472B6', name: 'Rosa Tierno' }]
    };
  }

  if (/\b(calzado|zapateria|zapatería|zapatos?|sneakers?|calzados)\b/i.test(combined)) {
    return {
      category: 'footwear',
      commercialPurpose: 'CALZADO & ACCESORIOS',
      primaryIconConcept: 'modern dynamic sneaker shoe silhouette with speed sole',
      secondaryIconConcept: 'elegant artisan leather shoe contour with craftsman curve',
      archetype: 'footwear_general',
      defaultColors: [{ hex: '#0F172A', name: 'Negro Cuero' }, { hex: '#D97706', name: 'Marrón Suela' }]
    };
  }

  if (/\b(joyeria|joyería|joyas|diamante|diamantes|anillo|anillos|relojes|relojeria|relojería)\b/i.test(combined)) {
    return {
      category: 'jewelry',
      commercialPurpose: 'JOYERÍA & ALTA RELOJERÍA',
      primaryIconConcept: 'faceted luxury brilliant diamond cut with sparkling flare',
      secondaryIconConcept: 'prestigious luxury watch bezel with timeless roman numeral aura',
      archetype: 'luxury_jewelry',
      defaultColors: [{ hex: '#D97706', name: 'Oro Imperial' }, { hex: '#0F172A', name: 'Negro Diamante' }]
    };
  }

  if (/\b(moda|ropa|boutique|alta\s+costura|textil|vestidos|sastrer[íi]a)\b/i.test(combined)) {
    return {
      category: 'fashion',
      commercialPurpose: 'BOUTIQUE & ALTA MODA',
      primaryIconConcept: 'curved fashion tailor needle and thread forming monogram ribbon',
      secondaryIconConcept: 'minimalist luxury dressmaker mannequin with elegant silk drape',
      archetype: 'fashion_couture',
      defaultColors: [{ hex: '#0F172A', name: 'Negro Ónix' }, { hex: '#D97706', name: 'Oro Champagne' }]
    };
  }

  // =========================================================================
  // 2. ALIMENTACIÓN, GASTRONOMÍA & BEBIDAS
  // =========================================================================
  if (/\b(super\s*mercado|supermarket|abarrote|abarrotes|viveres|víveres|minimarket|bodega\s+de\s+viveres|carrito\s+de\s+super)\b/i.test(combined)) {
    return {
      category: 'supermarket',
      commercialPurpose: 'SUPERMERCADO & ALIMENTACIÓN',
      primaryIconConcept: 'modern geometric shopping cart with fresh groceries and speed lines',
      secondaryIconConcept: 'eco shopping basket with fresh leaves and grocery goods',
      archetype: 'retail_cart',
      defaultColors: [{ hex: '#FBBF24', name: 'Amarillo Sol' }, { hex: '#0284C7', name: 'Azul Comercial' }]
    };
  }

  if (/\b(fruteria|frutería|verduleria|verdulería|frutas|verduras|organico|orgánico)\b/i.test(combined)) {
    return {
      category: 'fruits_organic',
      commercialPurpose: 'FRUTAS & PRODUCTOS ORGÁNICOS',
      primaryIconConcept: 'fresh natural apple and orange with organic green leaf dew',
      secondaryIconConcept: 'rustic wooden harvest basket full of fresh agricultural fruits',
      archetype: 'organic_produce',
      defaultColors: [{ hex: '#16A34A', name: 'Verde Huerto' }, { hex: '#EA580C', name: 'Naranja Cítrico' }]
    };
  }

  if (/\b(carniceria|carnicería|carnes\s+selectas|charcuteria|charcutería|embutidos)\b/i.test(combined)) {
    return {
      category: 'butcher',
      commercialPurpose: 'CARNICERÍA SELECTA & CORTES FINOS',
      primaryIconConcept: 'heavy butcher meat cleaver crossed with premium bull silhouette',
      secondaryIconConcept: 'crossed steak knives with artisan butcher cutting board',
      archetype: 'butcher_cuts',
      defaultColors: [{ hex: '#DC2626', name: 'Rojo Carmesí' }, { hex: '#451A03', name: 'Marrón Roble' }]
    };
  }

  if (/\b(panader|pasteler|reposter|bakery|pan|panes|torta|tortas|dulce|dulces|croissant|reposteria|repostería)\b/i.test(combined)) {
    return {
      category: 'bakery',
      commercialPurpose: 'PANADERÍA & PASTELERÍA ARTESANAL',
      primaryIconConcept: 'golden wheat stalk ears framing freshly baked artisan bread loaf',
      secondaryIconConcept: 'chef rolling pin with delicate cupcake and pastry swirls',
      archetype: 'food_bakery',
      defaultColors: [{ hex: '#D97706', name: 'Trigo Dorado' }, { hex: '#F59E0B', name: 'Miel Suave' }]
    };
  }

  if (/\b(cafe|café|coffee|barista|cappuccino|espresso|tostadur)\b/i.test(combined)) {
    return {
      category: 'coffee',
      commercialPurpose: 'CAFÉ DE ESPECIALIDAD',
      primaryIconConcept: 'steaming artisan coffee cup with golden aroma swirls',
      secondaryIconConcept: 'organic coffee beans botanical emblem with branch',
      archetype: 'coffee_artisan',
      defaultColors: [{ hex: '#D97706', name: 'Ámbar Café' }, { hex: '#78350F', name: 'Marrón Tostado' }]
    };
  }

  if (/\b(burger|burgers|hamburguesa|hamburguesas|smash|grill|parrilla|asado|asados|bbq|bife|costill)\b/i.test(combined)) {
    return {
      category: 'burger_grill',
      commercialPurpose: 'BURGER & GRILL',
      primaryIconConcept: 'gourmet smash burger with melted cheese and grill flame',
      secondaryIconConcept: 'crossed steak knives and grilling skewers with fire burst',
      archetype: 'food_burger',
      defaultColors: [{ hex: '#EF4444', name: 'Rojo Brasas' }, { hex: '#F59E0B', name: 'Dorado Grill' }]
    };
  }

  if (/\b(pizza|pizzas|pizzeria|pizzería|pastas|italiana|calzone)\b/i.test(combined)) {
    return {
      category: 'pizza',
      commercialPurpose: 'PIZZERÍA ARTESANAL',
      primaryIconConcept: 'crispy artisan pizza slice with melted cheese pull and basil',
      secondaryIconConcept: 'traditional stone oven dome with golden pizza peel paddle',
      archetype: 'food_pizza',
      defaultColors: [{ hex: '#EF4444', name: 'Rojo Tomate' }, { hex: '#10B981', name: 'Verde Albahaca' }]
    };
  }

  if (/\b(sushi|ramen|wok|asiatic|comida\s+china|comida\s+japonesa|oriental|palillos)\b/i.test(combined)) {
    return {
      category: 'asian_food',
      commercialPurpose: 'SUSHI & COCINA ASIÁTICA',
      primaryIconConcept: 'fresh salmon sushi roll with bamboo chopsticks and sun ray',
      secondaryIconConcept: 'steaming ramen noodle bowl with rising chopsticks',
      archetype: 'food_asian',
      defaultColors: [{ hex: '#EF4444', name: 'Rojo Tokio' }, { hex: '#0F172A', name: 'Negro Nori' }]
    };
  }

  if (/\b(tacos|taqueria|taquería|mexican|burrito|enchilada|guacamole)\b/i.test(combined)) {
    return {
      category: 'mexican_food',
      commercialPurpose: 'TAQUERÍA & SABOR MEXICANO',
      primaryIconConcept: 'crispy traditional taco with fresh cilantro and lime wedge',
      secondaryIconConcept: 'festive mexican sombrero with twin chili peppers flame',
      archetype: 'food_mexican',
      defaultColors: [{ hex: '#16A34A', name: 'Verde Jalapeño' }, { hex: '#DC2626', name: 'Rojo Chile' }]
    };
  }

  if (/\b(marisqueria|marisquería|pescaderia|pescadería|pescado|pescados|marisco|mariscos|ceviche)\b/i.test(combined)) {
    return {
      category: 'seafood',
      commercialPurpose: 'MARISQUERÍA & PESCADOS FRESCOS',
      primaryIconConcept: 'sleek geometric fresh sea fish with coastal water splash',
      secondaryIconConcept: 'curved shrimp prawn with nautical wave contour',
      archetype: 'seafood_fresh',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Marino' }, { hex: '#F97316', name: 'Coral Océano' }]
    };
  }

  if (/\b(raspao|raspaos|raspado|raspados|granizado|granizados|cepillado|cepillados|shaved\s+ice|snow\s*cone|slush|frappe|smoothie)\b/i.test(combined)) {
    return {
      category: 'shaved_ice_granizados',
      commercialPurpose: 'GRANIZADOS, RASPAOS & BEBIDAS REFRESCANTES',
      primaryIconConcept: 'colorful refreshing shaved ice snow cone in a vibrant beverage cup with fruit syrup and straw',
      secondaryIconConcept: 'stylized refreshing granizado cup with crystal ice sparkles and vibrant citrus slice',
      archetype: 'ice_cream_treat',
      defaultColors: [{ hex: '#06B6D4', name: 'Cian Refrescante' }, { hex: '#F97316', name: 'Naranja Frutal' }, { hex: '#EAB308', name: 'Amarillo Tropical' }]
    };
  }

  if (/\b(helader|helado|helados|paleta|paletas|paleteria|paletería|gelato|sorbete)\b/i.test(combined)) {
    return {
      category: 'ice_cream',
      commercialPurpose: 'HELADERÍA & POSTRES ARTESANALES',
      primaryIconConcept: 'waffle ice cream cone with double cream scoops and drip',
      secondaryIconConcept: 'artisan fruit popsicle ice bar with cheerful stars',
      archetype: 'ice_cream_treat',
      defaultColors: [{ hex: '#EC4899', name: 'Fresa Dulce' }, { hex: '#06B6D4', name: 'Cielo Menta' }]
    };
  }

  if (/\b(cerveza|cervezas|cerveceria|cervecería|bar|bares|pub|licor|licoreria|licorería|coctel|cocktail)\b/i.test(combined)) {
    return {
      category: 'brewery_bar',
      commercialPurpose: 'CERVECERÍA & COCTELERÍA',
      primaryIconConcept: 'frothy beer mug with golden barley hops grain ear',
      secondaryIconConcept: 'sleek martini cocktail glass with olive spear and citrus twist',
      archetype: 'drinks_bar',
      defaultColors: [{ hex: '#D97706', name: 'Ámbar Malta' }, { hex: '#0F172A', name: 'Negro Taberna' }]
    };
  }

  if (/\b(restaurante|restaurant|gastronom|cocina|comedor|bistro|chef)\b/i.test(combined)) {
    return {
      category: 'restaurant_general',
      commercialPurpose: 'RESTAURANTE & GASTRONOMÍA',
      primaryIconConcept: 'elegant chef toque hat over crossed fork and spoon with star',
      secondaryIconConcept: 'polished dinner cloche food cover dome with aroma swirl',
      archetype: 'food_restaurant',
      defaultColors: [{ hex: '#B91C1C', name: 'Rojo Borgoña' }, { hex: '#D97706', name: 'Dorado Sabor' }]
    };
  }

  if (/\b(empanadas?|desayunos?|arepas?|pastelitos?|desayuno\s+t[íi]pico|caf[ée]\s+con\s+leche|antojitos?|comida\s+r[áa]pida\s+tradicional)\b/i.test(combined)) {
    return {
      category: 'empanadas_breakfast',
      commercialPurpose: 'EMPANADAS, DESAYUNOS & ANTOJITOS',
      primaryIconConcept: 'golden artisan crescent empanada with fork seal texture and morning rising sun',
      secondaryIconConcept: 'steaming hot breakfast coffee cup with golden crescent pastry',
      archetype: 'food_empanadas',
      defaultColors: [{ hex: '#D97706', name: 'Dorado Empanada' }, { hex: '#EA580C', name: 'Cálido Desayuno' }]
    };
  }

  // =========================================================================
  // 3. SALUD, MEDICINA & BIENESTAR
  // =========================================================================
  if (/\b(dental|odonto|diente|dientes|muela|muelas|sonrisa|sonrisas|ortodoncia|implante|brackets)\b/i.test(combined)) {
    return {
      category: 'dental',
      commercialPurpose: 'ODONTOLOGÍA INTEGRAL',
      primaryIconConcept: 'flawless polished tooth silhouette with sparkling star flare',
      secondaryIconConcept: 'gentle smile curve contour framing bright dental crown',
      archetype: 'health_dental',
      defaultColors: [{ hex: '#0F2B48', name: 'Azul Marino Zafiro' }, { hex: '#D4AF37', name: 'Oro Clínico' }, { hex: '#0284C7', name: 'Azul Clínico' }]
    };
  }

  if (/\b(farmacia|botica|drogueria|droguería|medicamento|medicamentos|remedios)\b/i.test(combined)) {
    return {
      category: 'pharmacy',
      commercialPurpose: 'FARMACIA & SALUD INTEGRAL',
      primaryIconConcept: 'apothecary mortar and pestle bowl with healing medicinal leaf',
      secondaryIconConcept: 'pharmacy green cross with protective capsule pill',
      archetype: 'health_pharmacy',
      defaultColors: [{ hex: '#059669', name: 'Verde Farmacia' }, { hex: '#0284C7', name: 'Azul Confianza' }]
    };
  }

  if (/\b(optica|óptica|lentes|gafas|vision|visión|oculista|oftalmo)\b/i.test(combined)) {
    return {
      category: 'optical',
      commercialPurpose: 'ÓPTICA & SALUD VISUAL',
      primaryIconConcept: 'modern designer eyeglasses frame with optical focal lens focus',
      secondaryIconConcept: 'stylized iris eye with precision crystal light refraction',
      archetype: 'optical_vision',
      defaultColors: [{ hex: '#2563EB', name: 'Azul Óptico' }, { hex: '#0284C7', name: 'Celeste Visión' }]
    };
  }

  if (/\b(psicopedagog|neuroaprendizaje|terapia\s+de\s+aprendizaje|dificultad(?:es)?\s+de\s+aprendizaje|trastornos?\s+del\s+aprendizaje|lectoescritura|tdah|dislexia|discalculia|estimulaci[óo]n\s+cognitiva|evaluaci[óo]n\s+psicopedag[óo]gica|apoyo\s+escolar\s+especializado)\b/i.test(combined)) {
    return {
      category: 'psychopedagogy',
      commercialPurpose: 'PSICOPEDAGOGÍA & NEUROAPRENDIZAJE INFANTIL',
      primaryIconConcept: 'modern stylized human brain blossoming with lively organic foliage and interlocking vibrant puzzle piece',
      secondaryIconConcept: 'caring hands embracing an open illustrated knowledge book with ascending growth origami bird',
      archetype: 'psychopedagogy_neurolearning',
      defaultColors: [
        { hex: '#0284C7', name: 'Azul Cognitivo' },
        { hex: '#10B981', name: 'Verde Neurodesarrollo' },
        { hex: '#F59E0B', name: 'Ámbar Aprendizaje' },
        { hex: '#6366F1', name: 'Índigo Serenidad' }
      ]
    };
  }

  if (/\b(psicolog|psiquiatr|terapia\s+emocional|salud\s+mental|mindfulness|coach\s+emocional)\b/i.test(combined)) {
    return {
      category: 'psychology',
      commercialPurpose: 'PSICOLOGÍA & BIENESTAR EMOCIONAL',
      primaryIconConcept: 'human head silhouette blooming with serene botanical leaves',
      secondaryIconConcept: 'protective caring hands embracing glowing emotional heart',
      archetype: 'health_mental',
      defaultColors: [{ hex: '#4F46E5', name: 'Índigo Serenidad' }, { hex: '#06B6D4', name: 'Turquesa Calma' }]
    };
  }

  if (/\b(traumatolog|traumat[oó]log|ortoped|ortop[ée]d|hueso|huesos|articulac|articulaci[óo]n|articulaciones|fractura|fracturas|biomec[áa]nic)\b/i.test(combined)) {
    return {
      category: 'traumatology',
      commercialPurpose: 'TRAUMATOLOGÍA & ORTOPEDIA',
      primaryIconConcept: 'modern minimalist medical orthopedic emblem combining human spinal column vertebrae or joint biomechanics with an elegant medical cross',
      secondaryIconConcept: 'dynamic anatomical bone joint with precision medical healing contour',
      archetype: 'health_orthopedic',
      defaultColors: [{ hex: '#1E3A8A', name: 'Azul Quirúrgico Profundo' }, { hex: '#0284C7', name: 'Azul Clínico' }, { hex: '#D4AF37', name: 'Oro Excelencia' }]
    };
  }

  if (/\b(cardiolog|cardi[oó]log|coraz[oó]n|cardio|electrocardiograma)\b/i.test(combined)) {
    return {
      category: 'cardiology',
      commercialPurpose: 'CARDIOLOGÍA & SALUD CARDIOVASCULAR',
      primaryIconConcept: 'stylized heart rhythm pulse line contour with modern medical cross',
      secondaryIconConcept: 'anatomic heart silhouette integrated with dynamic cardiovascular pulse wave',
      archetype: 'health_cardiology',
      defaultColors: [{ hex: '#DC2626', name: 'Rojo Vital' }, { hex: '#1E3A8A', name: 'Azul Clínico Profundo' }]
    };
  }

  if (/\b(pediatr|pediatra|ni[ñn]os?\s+salud|medicina\s+infantil)\b/i.test(combined)) {
    return {
      category: 'pediatrics',
      commercialPurpose: 'PEDIATRÍA & SALUD INFANTIL',
      primaryIconConcept: 'caring medical hands holding baby silhouette with protective star',
      secondaryIconConcept: 'friendly stethoscope smiling pediatric emblem with tender care leaf',
      archetype: 'health_pediatric',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Infancia' }, { hex: '#F59E0B', name: 'Amarillo Ternura' }, { hex: '#10B981', name: 'Verde Salud' }]
    };
  }

  if (/\b(fisioterap|quiropractic|quiropráctic|rehabilitac|kinesiolog|columna)\b/i.test(combined)) {
    return {
      category: 'physiotherapy',
      commercialPurpose: 'FISIOTERAPIA & REHABILITACIÓN',
      primaryIconConcept: 'human spine vertebral alignment with dynamic mobility wave',
      secondaryIconConcept: 'active human silhouette breaking through movement ring',
      archetype: 'health_physio',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Movimiento' }, { hex: '#10B981', name: 'Verde Alivio' }]
    };
  }

  if (/\b(nutricion|nutrición|dietetica|dietética|nutriolog|nutriólog|dieta)\b/i.test(combined)) {
    return {
      category: 'nutrition',
      commercialPurpose: 'NUTRICIÓN & VIDA SALUDABLE',
      primaryIconConcept: 'crisp organic apple with measuring tape wrap and vital leaf',
      secondaryIconConcept: 'healthy sprout salad leaf bowl with energy sun ray',
      archetype: 'health_nutrition',
      defaultColors: [{ hex: '#16A34A', name: 'Verde Nutrición' }, { hex: '#F59E0B', name: 'Naranja Vital' }]
    };
  }

  if (/\b(laboratorio|analisis\s+clinico|análisis\s+clínico|microscopio|diagnostico)\b/i.test(combined)) {
    return {
      category: 'laboratory',
      commercialPurpose: 'LABORATORIO CLÍNICO & DIAGNÓSTICO',
      primaryIconConcept: 'precision optical microscope with scientific analysis light',
      secondaryIconConcept: 'chemical laboratory test tube flask with pure DNA helix',
      archetype: 'health_lab',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Laboratorio' }, { hex: '#6366F1', name: 'Violeta Ciencia' }]
    };
  }

  if (/\b(salud|medic|médic|clinica|clínica|hospital|doctor|doctora|enfermer)\b/i.test(combined)) {
    return {
      category: 'medical',
      commercialPurpose: 'CLÍNICA MÉDICA & SALUD',
      primaryIconConcept: 'medical swiss cross blended with heartbeat cardiogram line',
      secondaryIconConcept: 'protective healing hands cradling health pulse leaf',
      archetype: 'health_medical',
      defaultColors: [{ hex: '#059669', name: 'Verde Salud' }, { hex: '#0284C7', name: 'Azul Medicina' }]
    };
  }

  if (/\b(mascot|veterin|perro|perros|gato|gatos|pet|pets|canin|felin|pet\s*shop)\b/i.test(combined)) {
    return {
      category: 'veterinary',
      commercialPurpose: 'VETERINARIA & CUIDADO ANIMAL',
      primaryIconConcept: 'friendly dog and cat silhouettes embracing inside paw print',
      secondaryIconConcept: 'protective animal paw print with healing veterinary cross',
      archetype: 'animals_pets',
      defaultColors: [{ hex: '#059669', name: 'Verde Vida' }, { hex: '#F59E0B', name: 'Ámbar Cálido' }]
    };
  }

  // =========================================================================
  // 4. BELLEZA, ESTÉTICA & CUIDADO PERSONAL
  // =========================================================================
  if (/\b(barber|barberia|barbería|peluquer[íi]a\s+masculina|afeitado|corte\s+de\s+cabello\s+hombre|fade)\b/i.test(combined)) {
    return {
      category: 'barbershop',
      commercialPurpose: 'BARBER SHOP & GROOMING',
      primaryIconConcept: 'vintage barber straight razor shears crossed with mustache contour',
      secondaryIconConcept: 'traditional barber pole spiral with gentleman silhouette',
      archetype: 'beauty_barber',
      defaultColors: [{ hex: '#0F172A', name: 'Negro Ébano' }, { hex: '#D97706', name: 'Dorado Cuero' }]
    };
  }

  if (/\b(uñas|nail|nails|manicur|pedicur|nail\s*bar|nail\s*spa)\b/i.test(combined)) {
    return {
      category: 'nails',
      commercialPurpose: 'NAIL SPA & MANICURA',
      primaryIconConcept: 'elegant polished fingernail silhouette with sparkling diamond glint',
      secondaryIconConcept: 'manicure nail polish brush and bottle with delicate swirl',
      archetype: 'beauty_nails',
      defaultColors: [{ hex: '#EC4899', name: 'Rosa Glaseado' }, { hex: '#8B5CF6', name: 'Púrpura Glamour' }]
    };
  }

  if (/\b(spa|masajes|relajac|sauna|hidromasaje|terapia\s+corporal)\b/i.test(combined)) {
    return {
      category: 'spa',
      commercialPurpose: 'SPA & RELAJACIÓN',
      primaryIconConcept: 'minimalist blooming lotus flower petal with glowing essence drop',
      secondaryIconConcept: 'zen stones stack balanced smoothly with water ripple',
      archetype: 'beauty_spa',
      defaultColors: [{ hex: '#0D9488', name: 'Verde Zen' }, { hex: '#F472B6', name: 'Rosa Loto' }]
    };
  }

  if (/\b(tatuaj|tattoo|tattoos|piercing|tinta|tatuador|arte\s+corporal)\b/i.test(combined)) {
    return {
      category: 'tattoo',
      commercialPurpose: 'TATTOO & BODY ART',
      primaryIconConcept: 'rotary coil tattoo machine gun with precision needle and ink drop',
      secondaryIconConcept: 'ornate neo-traditional dagger piercing blooming dark rose',
      archetype: 'art_tattoo',
      defaultColors: [{ hex: '#0F172A', name: 'Negro Tinta' }, { hex: '#DC2626', name: 'Rojo Sangre' }]
    };
  }

  if (/\b(peluquer|estetica|estética|salon|salón|skincare|cosmet|maquillaje|peinado)\b/i.test(combined)) {
    return {
      category: 'salon_beauty',
      commercialPurpose: 'SALÓN DE BELLEZA & ESTILISMO',
      primaryIconConcept: 'delicate female face profile contour with organic botanical leaves',
      secondaryIconConcept: 'elegant hairdresser shears intertwined with golden hair wave',
      archetype: 'beauty_salon',
      defaultColors: [{ hex: '#EC4899', name: 'Rosa Seda' }, { hex: '#F59E0B', name: 'Oro Cálido' }]
    };
  }

  // =========================================================================
  // 5. DEPORTES & FITNESS
  // =========================================================================
  if (/\b(box|boxeo|mma|artes\s+marciales|karate|judo|taekwondo|lucha)\b/i.test(combined)) {
    return {
      category: 'boxing_martial',
      commercialPurpose: 'BOXING & ARTES MARCIALES',
      primaryIconConcept: 'powerful boxing glove silhouette with impact lightning spark',
      secondaryIconConcept: 'crossed martial arts weapons inside aggressive champion shield',
      archetype: 'sports_combat',
      defaultColors: [{ hex: '#DC2626', name: 'Rojo Impacto' }, { hex: '#0F172A', name: 'Negro Ring' }]
    };
  }

  if (/\b(yoga|pilates|meditac|namaste|chakras)\b/i.test(combined)) {
    return {
      category: 'yoga_pilates',
      commercialPurpose: 'YOGA & PILATES STUDIO',
      primaryIconConcept: 'serene yogi figure sitting in lotus meditation pose with sacred geometry',
      secondaryIconConcept: 'graceful pilates arch curve silhouette with balancing energy circle',
      archetype: 'sports_yoga',
      defaultColors: [{ hex: '#7C3AED', name: 'Violeta Místico' }, { hex: '#10B981', name: 'Verde Serenidad' }]
    };
  }

  if (/\b(padel|pádel|tenis|raqueta|pala\s+de\s+padel)\b/i.test(combined)) {
    return {
      category: 'padel_tennis',
      commercialPurpose: 'CLUB DE PÁDEL & TENIS',
      primaryIconConcept: 'perforated padel racket paddle crossed with tennis ball with speed trails',
      secondaryIconConcept: 'classic crossed strings tennis rackets with tournament crown',
      archetype: 'sports_racket',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Cancha' }, { hex: '#84CC16', name: 'Lima Tenis' }]
    };
  }

  if (/\b(futbol|fútbol|soccer|balonpie|academia\s+de\s+futbol|canchas?\s+de\s+f[úu]tbol)\b/i.test(combined)) {
    return {
      category: 'soccer',
      commercialPurpose: 'CLUB DEPORTIVO & FÚTBOL',
      primaryIconConcept: 'classic hexagonal geometric football soccer ball hitting goal net',
      secondaryIconConcept: 'athletic player boot kicking speed soccer ball with dynamic impact fire',
      archetype: 'sports_soccer',
      defaultColors: [{ hex: '#16A34A', name: 'Verde Campo' }, { hex: '#0F172A', name: 'Negro Gol' }]
    };
  }

  if (/\b(ciclismo|bicicleta|bicicletas|bike|bici|ciclista|mountain\s*bike)\b/i.test(combined)) {
    return {
      category: 'cycling',
      commercialPurpose: 'CICLISMO & BIKE SHOP',
      primaryIconConcept: 'aerodynamic road bicycle frame and wheels with forward speed lines',
      secondaryIconConcept: 'toothed bicycle chain cog sprocket with winged cycling wheel',
      archetype: 'sports_cycling',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Ruta' }, { hex: '#EAB308', name: 'Amarillo Velocidad' }]
    };
  }

  if (/\b(gym|fitness|gimnasio|pesas|mancuerna|mancuernas|crossfit|musculac)\b/i.test(combined)) {
    return {
      category: 'gym_fitness',
      commercialPurpose: 'FITNESS & CENTRO DEPORTIVO',
      primaryIconConcept: 'solid cast iron barbell weight plate with athletic power wings',
      secondaryIconConcept: 'hexagon dumbbell icon with muscular energy lightning bolt',
      archetype: 'sports_gym',
      defaultColors: [{ hex: '#EF4444', name: 'Rojo Potencia' }, { hex: '#0F172A', name: 'Negro Carbón' }]
    };
  }

  // =========================================================================
  // 6. AUTOMOTRIZ, TRANSPORTE & LOGÍSTICA
  // =========================================================================
  if (/\b(autolavado|car\s*wash|carwash|lavado\s+de\s+autos|detailing|pulido)\b/i.test(combined)) {
    return {
      category: 'car_wash',
      commercialPurpose: 'CAR WASH & AUTO DETAILING',
      primaryIconConcept: 'gleaming shiny car silhouette with bubbly suds and crystal water splash',
      secondaryIconConcept: 'high pressure washer spray nozzle spraying sparkling diamond clean foam',
      archetype: 'auto_wash',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Espuma' }, { hex: '#06B6D4', name: 'Cian Brillo' }]
    };
  }

  if (/\b(grua|grúa|gruas|grúas|remolque|auxilio\s+vial|asistencia\s+vial)\b/i.test(combined)) {
    return {
      category: 'towing',
      commercialPurpose: 'GRÚAS & AUXILIO VIAL',
      primaryIconConcept: 'heavy recovery tow truck crane lifting automobile front hook',
      secondaryIconConcept: 'emergency highway triangle reflector with 24/7 service wrench',
      archetype: 'auto_tow',
      defaultColors: [{ hex: '#F59E0B', name: 'Amarillo Auxilio' }, { hex: '#0F172A', name: 'Negro Asfalto' }]
    };
  }

  if (/\b(concesionaria|venta\s+de\s+autos|rent\s*a\s*car|alquiler\s+de\s+autos|agencia\s+de\s+autos)\b/i.test(combined)) {
    return {
      category: 'car_dealership',
      commercialPurpose: 'CONCESIONARIA & AUTOMÓVILES',
      primaryIconConcept: 'luxury showroom automobile front grille with prestige star hood emblem',
      secondaryIconConcept: 'car silhouette integrated with golden key ring and dealership tag',
      archetype: 'auto_dealer',
      defaultColors: [{ hex: '#0F172A', name: 'Negro Noche' }, { hex: '#D97706', name: 'Oro Costura' }]
    };
  }

  if (/\b(perfum|perfumer[íi]a|fraganc|esenc|aroma|cristal|vidrio|cosm[ée]tic|belleza|alta\s+gama|botella\s+de\s+perfume|flac[óo]n)\b/i.test(combined)) {
    return {
      category: 'perfumery_luxury',
      commercialPurpose: 'ALTA PERFUMERÍA & ESENCIAS DE LUJO',
      primaryIconConcept: 'luxury crystal perfume flacon bottle with faceted diamond cuts and golden mist',
      secondaryIconConcept: 'brilliant multifaceted crystal gemstone sparkling with pure fragrance droplet',
      archetype: 'luxury_perfumery',
      defaultColors: [{ hex: '#EC4899', name: 'Rosa Suave' }, { hex: '#06B6D4', name: 'Turquesa Cristal' }]
    };
  }

  if (/\b(repuesto|repuestos|autopartes|bateria|baterias|batería|baterías|amortiguador)\b/i.test(combined)) {
    return {
      category: 'auto_parts',
      commercialPurpose: 'AUTOPARTES & REPUESTOS',
      primaryIconConcept: 'slotted ventilated brake disc rotor with performance caliper clamp',
      secondaryIconConcept: 'automotive car battery with positive negative terminal lightning sparks',
      archetype: 'auto_parts',
      defaultColors: [{ hex: '#DC2626', name: 'Rojo Freno' }, { hex: '#475569', name: 'Acero Piezas' }]
    };
  }

  if (/\b(pintura|chapa|latoner[íi]a|detailing|carrocer[íi]a|pulido|personalizad|bodywork|taller\s+de\s+pintura)\b/i.test(combined)) {
    return {
      category: 'auto_paint_detailing',
      commercialPurpose: 'TALLER DE PINTURA & BODYWORK AUTOMOTRIZ',
      primaryIconConcept: 'aerodynamic sports car silhouette with fluid liquid paint wave and spray gun',
      secondaryIconConcept: 'precision spray paint nozzle with dynamic automotive speed lines and mirror finish',
      archetype: 'automotive_paint',
      defaultColors: [{ hex: '#E11D48', name: 'Rojo Carmesí Carreras' }, { hex: '#0F172A', name: 'Negro Carbón Élite' }, { hex: '#D4AF37', name: 'Oro Detailing' }]
    };
  }

  if (/\b(motos?|motocicletas?|motorcycles?|motorbikes?|motopartes|repuestos\s+de\s+motos?|scooters?|bikers?|enduro|motocross|motosport)\b/i.test(combined)) {
    return {
      category: 'motorcycle_workshop',
      commercialPurpose: 'TALLER MECÁNICO DE MOTOS & MOTOPARTES',
      primaryIconConcept: 'dynamic sports motorcycle motorbike with handlebars and two wheels in rapid motion vector (STRICTLY TWO-WHEELED MOTORCYCLE, NO CARS)',
      secondaryIconConcept: 'two-wheeled motorcycle mechanics workshop emblem with chrome motorcycle chain, handlebars and crossed wrenches',
      archetype: 'moto_mechanic_workshop',
      defaultColors: [{ hex: '#DC2626', name: 'Rojo Racing' }, { hex: '#0F172A', name: 'Negro Carbón' }]
    };
  }

  if (/\b(auto|autos|mecanic|mecánica|taller|talleres|motor|motores|freno|frenos)\b/i.test(combined)) {
    return {
      category: 'automotive',
      commercialPurpose: 'TALLER MECÁNICO & AUTOMOTRIZ',
      primaryIconConcept: 'heavy duty industrial mechanical gear with precision cross wrench',
      secondaryIconConcept: 'aerodynamic sports car speed contour with glowing brake caliper',
      archetype: 'automotive_repair',
      defaultColors: [{ hex: '#DC2626', name: 'Rojo Motor' }, { hex: '#475569', name: 'Grafito Metal' }]
    };
  }

  if (/\b(maritim|marítim|yate|yates|barco|barcos|naval|navio|navío|lancha|lanchas|astillero|nautic|náutic|ancla|timon|timón)\b/i.test(combined)) {
    return {
      category: 'maritime',
      commercialPurpose: 'REPARACIONES & SERVICIOS MARÍTIMOS',
      primaryIconConcept: 'modern aerodynamic yacht boat slicing water waves with repair wrench',
      secondaryIconConcept: 'ship steering helm wheel integrated with naval mechanical gear',
      archetype: 'marine_naval',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Océano' }, { hex: '#64748B', name: 'Gris Acero Naval' }]
    };
  }

  if (/\b(mudanza|mudanzas|flete|fletes|carga\s+pesada|transporte\s+de\s+carga)\b/i.test(combined)) {
    return {
      category: 'moving_freight',
      commercialPurpose: 'MUDANZAS & FLETES',
      primaryIconConcept: 'heavy duty moving cargo truck with speed lines and safety box',
      secondaryIconConcept: 'strong delivery dolly hand truck wheeling stacked boxes',
      archetype: 'logistics_moving',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Mudanzas' }, { hex: '#F59E0B', name: 'Amarillo Carga' }]
    };
  }

  if (/\b(envio|envios|envío|envíos|paqueteria|paquetería|postal|correo|correos|logistica|logística|courier|delivery|encomienda)\b/i.test(combined)) {
    return {
      category: 'logistics',
      commercialPurpose: 'LOGÍSTICA & ENVÍOS',
      primaryIconConcept: 'isometric 3D delivery shipping box with dynamic speed arrow',
      secondaryIconConcept: 'airmail courier envelope with postal speed wings and checkmark',
      archetype: 'postal_logistics',
      defaultColors: [{ hex: '#F59E0B', name: 'Amarillo Tránsito' }, { hex: '#EF4444', name: 'Rojo Express' }]
    };
  }

  // =========================================================================
  // 7. CONSTRUCCIÓN, TÉCNICOS & SERVICIOS DEL HOGAR
  // =========================================================================
  if (/\b(plomer|plomería|fontaner|fontanería|tuberia|tuberías|grifo|destape|drenaje)\b/i.test(combined)) {
    return {
      category: 'plumbing',
      commercialPurpose: 'PLOMERÍA & FONTANERÍA PROFESIONAL',
      primaryIconConcept: 'plumber pipe wrench tightening water pipe with clean water drop',
      secondaryIconConcept: 'double open-ended service spanner with pressure pipe joint',
      archetype: 'tools_plumbing',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Agua' }, { hex: '#64748B', name: 'Acero Tubería' }]
    };
  }

  if (/\b(climatizac|aire\s+acondicionado|refrigerac|hvac|calefacc)\b/i.test(combined)) {
    return {
      category: 'hvac',
      commercialPurpose: 'CLIMATIZACIÓN & AIRE ACONDICIONADO',
      primaryIconConcept: 'interlocking dual snowflake crystal and heating sun flame',
      secondaryIconConcept: 'modern split air conditioning unit blowing clean aerodynamic airflow waves',
      archetype: 'hvac_climate',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Frío' }, { hex: '#EF4444', name: 'Rojo Calor' }]
    };
  }

  if (/\b(pintor|pintura|brocha|rodillo|acabados\s+de\s+pintura|drywall)\b/i.test(combined)) {
    return {
      category: 'painting',
      commercialPurpose: 'PINTURA PROFESIONAL & ACABADOS',
      primaryIconConcept: 'paint roller laying fresh clean stripe with color splash',
      secondaryIconConcept: 'classic artist painter brush loaded with vibrant paint droplet',
      archetype: 'tools_paint',
      defaultColors: [{ hex: '#8B5CF6', name: 'Violeta Pintor' }, { hex: '#06B6D4', name: 'Cian Acabados' }]
    };
  }

  if (/\b(carpinter|ebanist|mueble\s+a\s+medida|aserrader)\b/i.test(combined)) {
    return {
      category: 'carpentry',
      commercialPurpose: 'CARPINTERÍA & MUEBLES A MEDIDA',
      primaryIconConcept: 'classic wood hand plane shaving smooth timber wood curl',
      secondaryIconConcept: 'circular saw blade crossed with carpenter try square rule',
      archetype: 'tools_carpentry',
      defaultColors: [{ hex: '#78350F', name: 'Madera Roble' }, { hex: '#D97706', name: 'Tilo Artesanal' }]
    };
  }

  if (/\b(herreria|herrería|soldador|soldadura|forja|hierro\s+forjado|rejas)\b/i.test(combined)) {
    return {
      category: 'blacksmith',
      commercialPurpose: 'HERRERÍA & ESTRUCTURAS METÁLICAS',
      primaryIconConcept: 'blacksmith heavy iron anvil with glowing steel sparks and forge hammer',
      secondaryIconConcept: 'welder protective torch mask with electric arc plasma flash',
      archetype: 'tools_forge',
      defaultColors: [{ hex: '#F97316', name: 'Naranja Forja' }, { hex: '#1E293B', name: 'Hierro Negro' }]
    };
  }

  if (/\b(cerrajer|llave|llaves|candado|candados|cerradura|blindaje)\b/i.test(combined)) {
    return {
      category: 'locksmith',
      commercialPurpose: 'CERRAJERÍA & SEGURIDAD INTEGRAL',
      primaryIconConcept: 'high security fortress padlock crossed with precision master key',
      secondaryIconConcept: 'heraldic armor shield with keyhole and protection stars',
      archetype: 'security_keys',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Seguridad' }, { hex: '#D97706', name: 'Bronce Metálico' }]
    };
  }

  if (/\b(fumigac|plagas|desinfecc|control\s+de\s+plagas)\b/i.test(combined)) {
    return {
      category: 'pest_control',
      commercialPurpose: 'FUMIGACIÓN & CONTROL DE PLAGAS',
      primaryIconConcept: 'protective environmental shield with target pest shield spray',
      secondaryIconConcept: 'sanitary hygiene green checkmark with pure protection aura',
      archetype: 'pest_shield',
      defaultColors: [{ hex: '#16A34A', name: 'Verde Control' }, { hex: '#0284C7', name: 'Azul Higiene' }]
    };
  }

  if (/\b(limpieza|aseo|lavander|tintorer|burbujas)\b/i.test(combined)) {
    return {
      category: 'cleaning',
      commercialPurpose: 'SERVICIOS DE LIMPIEZA & LAVANDERÍA',
      primaryIconConcept: 'crystal sparkling water droplet with fresh clean bubbles',
      secondaryIconConcept: 'gleaming clean window squeegee with freshness stars',
      archetype: 'cleaning_hygiene',
      defaultColors: [{ hex: '#06B6D4', name: 'Cian Cristal' }, { hex: '#10B981', name: 'Verde Puro' }]
    };
  }

  if (/\b(jardin|jardín|jardiner|paisajismo|poda|vivero|plantas)\b/i.test(combined)) {
    return {
      category: 'landscaping',
      commercialPurpose: 'JARDINERÍA & PAISAJISMO',
      primaryIconConcept: 'blooming botanical green leaf tree with landscaping pruning shears',
      secondaryIconConcept: 'sprouting organic green leaves forming circular eco wreath',
      archetype: 'garden_nature',
      defaultColors: [{ hex: '#16A34A', name: 'Verde Jardín' }, { hex: '#84CC16', name: 'Verde Lima' }]
    };
  }

  if (/\b(seguridad\s+privada|vigilancia|guardias|alarmas|camaras\s+de\s+seguridad|cctv)\b/i.test(combined)) {
    return {
      category: 'private_security',
      commercialPurpose: 'SEGURIDAD PRIVADA & VIGILANCIA',
      primaryIconConcept: 'solid fortified security shield with vigilant eagle crest',
      secondaryIconConcept: 'smart surveillance security camera with protection radio waves',
      archetype: 'security_fortress',
      defaultColors: [{ hex: '#0F172A', name: 'Azul Táctico' }, { hex: '#EAB308', name: 'Dorado Vigilante' }]
    };
  }

  if (/\b(construc|edific|arquitect|ferreter|herramienta|herramientas|obra|obras|ingenieria|ingeniería|cemento|acero)\b/i.test(combined)) {
    return {
      category: 'construction',
      commercialPurpose: 'CONSTRUCCIÓN & OBRAS CIVILES',
      primaryIconConcept: 'modern architectural building skyline with builder triangle level',
      secondaryIconConcept: 'industrial craftsman hammer with structural steel beam',
      archetype: 'construction_tools',
      defaultColors: [{ hex: '#EA580C', name: 'Naranja Industrial' }, { hex: '#334155', name: 'Acero Estructural' }]
    };
  }

  // =========================================================================
  // 8. SERVICIOS PROFESIONALES, LEGAL, FINANCIERO & BIENES RAÍCES
  // =========================================================================
  if (/\b(inmobil|bienes\s*raices|bienes\s*raíces|propiedad|propiedades|real\s*estate|vivienda|casas|terrenos)\b/i.test(combined)) {
    return {
      category: 'real_estate',
      commercialPurpose: 'BIENES RAÍCES & PROPIEDADES',
      primaryIconConcept: 'interlocking geometric residential house roofs with golden chimney key',
      secondaryIconConcept: 'modern luxury villa blueprint outline with horizon rising sun',
      archetype: 'real_estate',
      defaultColors: [{ hex: '#0D9488', name: 'Verde Esmeralda' }, { hex: '#0F172A', name: 'Azul Medianoche' }]
    };
  }

  if (/\b(abogad|ley|leyes|jurid|notaria|notaría|tribunal|bufete|litigio)\b/i.test(combined)) {
    return {
      category: 'legal',
      commercialPurpose: 'ASESORÍA JURÍDICA & ABOGADOS',
      primaryIconConcept: 'classic balanced scales of justice with roman authority column',
      secondaryIconConcept: 'judge gavel wooden mallet with prestige legal laurel wreath',
      archetype: 'legal_justice',
      defaultColors: [{ hex: '#0F172A', name: 'Azul Presidencial' }, { hex: '#D97706', name: 'Oro Clásico' }]
    };
  }

  if (/\b(contab|contador|contadora|contabilidad|auditor|auditoria|impuestos|fiscal)\b/i.test(combined)) {
    return {
      category: 'accounting',
      commercialPurpose: 'CONTABILIDAD & ASESORÍA FISCAL',
      primaryIconConcept: 'financial growth bar chart with upward trend arrow and calculator',
      secondaryIconConcept: 'balanced ledger column book with golden profit coin checkmark',
      archetype: 'finance_accounting',
      defaultColors: [{ hex: '#059669', name: 'Verde Finanzas' }, { hex: '#0F172A', name: 'Azul Corporativo' }]
    };
  }

  if (/\b(seguros|poliza|póliza|aseguradora|corredor\s+de\s+seguros)\b/i.test(combined)) {
    return {
      category: 'insurance',
      commercialPurpose: 'SEGUROS & GESTIÓN DE RIESGOS',
      primaryIconConcept: 'protective umbrella canopy sheltering family and home silhouette',
      secondaryIconConcept: 'solid metallic guardian fortress shield with safety umbrella crest',
      archetype: 'finance_insurance',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Protección' }, { hex: '#10B981', name: 'Verde Cobertura' }]
    };
  }

  // =========================================================================
  // 9. TECNOLOGÍA, CREATIVO & DIGITAL
  // =========================================================================
  if (/\b(led|luz|luces|iluminac|foco|focos|bombilla|bombillas|electric|eléctric|energia|energía|solar)\b/i.test(combined)) {
    return {
      category: 'lighting_energy',
      commercialPurpose: 'ILUMINACIÓN & ENERGÍA RENOVABLE',
      primaryIconConcept: 'modern geometric led light bulb with lightning filament',
      secondaryIconConcept: 'precision optical led diode with radiant light rays',
      archetype: 'lighting_energy',
      defaultColors: [{ hex: '#FBBF24', name: 'Amarillo Lumínico' }, { hex: '#3B82F6', name: 'Azul Eléctrico' }]
    };
  }

  if (/\b(gamer|gaming|juegos?|video\s*juegos?|esports?|consola|consolas|playstation|xbox|nintendo|arcade|gamepad|control|joystick|game\s*point)\b/i.test(combined)) {
    return {
      category: 'gaming_esports',
      commercialPurpose: 'GAMING & VIDEOJUEGOS',
      primaryIconConcept: 'modern ergonomic video game console controller gamepad with dpad and buttons',
      secondaryIconConcept: 'arcade joystick with action push buttons in sharp esports crest',
      archetype: 'gaming_esports',
      defaultColors: [{ hex: '#8B5CF6', name: 'Morado Neón' }, { hex: '#06B6D4', name: 'Cian Gamer' }]
    };
  }

  if (/\b(accesorios?\s+(?:para\s+)?(?:tel[ée]fonos?|celulares?|m[óo]viles?)|fundas?|carcasas?|covers?|phone\s*cases?|vidrio\s+templado|cargadores?|cables?|reparaci[óo]n\s+de\s+celulares|servicio\s+t[ée]cnico\s+celular|accesorios?\s+celulares?)\b/i.test(combined)) {
    return {
      category: 'mobile_accessories',
      commercialPurpose: 'ACCESORIOS & TECNOLOGÍA MÓVIL',
      primaryIconConcept: 'modern sleek smartphone silhouette with protective armor case and lightning charging bolt',
      secondaryIconConcept: 'dual angled mobile phone cases with magnetic charging ring and lens shield',
      archetype: 'tech_mobile_acc',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Móvil' }, { hex: '#0F172A', name: 'Negro Armor' }]
    };
  }

  if (/\b(software|tech|tecnologia|tecnología|programacion|programación|coding|desarrollo|desarollo|web|diseño\s+web|diseno\s+web|pagina\s+web|sitio\s+web|app\s+móvil|app|ciberseguridad|servidor|inteligencia\s+artificial|ia\b)\b/i.test(combined)) {
    return {
      category: 'tech_software',
      commercialPurpose: 'SOFTWARE & DESARROLLO DIGITAL',
      primaryIconConcept: 'geometric circuit microchip processor with digital data pulse',
      secondaryIconConcept: 'modern code brackets enclosing geometric technology cube',
      archetype: 'tech_digital',
      defaultColors: [{ hex: '#2563EB', name: 'Azul Cobalto' }, { hex: '#6366F1', name: 'Índigo Digital' }]
    };
  }

  if (/\b(marketing|publicidad|ads|seo|redes\s+sociales|community\s+manager)\b/i.test(combined)) {
    return {
      category: 'marketing',
      commercialPurpose: 'MARKETING DIGITAL & ESTRATEGIA',
      primaryIconConcept: 'bullhorn megaphone speaker broadcasting digital growth chart lightning',
      secondaryIconConcept: 'ascending rocket ship launching with viral social engagement particles',
      archetype: 'creative_marketing',
      defaultColors: [{ hex: '#EC4899', name: 'Fucsia Viral' }, { hex: '#6366F1', name: 'Índigo Estrategia' }]
    };
  }

  if (/\b(diseño\s+grafico|diseño\s+gráfico|branding|imprenta|rotulac|serigrafia|serigrafía)\b/i.test(combined)) {
    return {
      category: 'graphic_design',
      commercialPurpose: 'DISEÑO GRÁFICO & PUBLICIDAD',
      primaryIconConcept: 'vector bezier pen tool nib anchor point curving vibrant color curve',
      secondaryIconConcept: 'cmyk printing process cyan magenta yellow key alignment targets',
      archetype: 'creative_design',
      defaultColors: [{ hex: '#06B6D4', name: 'Cian Puro' }, { hex: '#F43F5E', name: 'Magenta Vivo' }]
    };
  }

  if (/\b(fotograf|fotografo|fotógrafo|camara|cámara|video|audiovisual|filmaker|filmmaker)\b/i.test(combined)) {
    return {
      category: 'photography',
      commercialPurpose: 'FOTOGRAFÍA & PRODUCCIÓN VISUAL',
      primaryIconConcept: 'geometric professional camera body with concentric aperture shutter diaphragm',
      secondaryIconConcept: 'movie film clapperboard slate with sparkling studio spotlight flare',
      archetype: 'creative_photo',
      defaultColors: [{ hex: '#0F172A', name: 'Negro Cámara' }, { hex: '#F59E0B', name: 'Dorado Óptica' }]
    };
  }

  if (/\b(musica|música|audio|estudio\s+de\s+grabacion|estudio\s+de\s+grabación|podcast|sonido|dj)\b/i.test(combined)) {
    return {
      category: 'music_audio',
      commercialPurpose: 'ESTUDIO DE AUDIO & PRODUCCIÓN',
      primaryIconConcept: 'studio condenser microphone with concentric acoustic sound waves',
      secondaryIconConcept: 'professional audio mixing equalizer level bars with musical note',
      archetype: 'creative_audio',
      defaultColors: [{ hex: '#8B5CF6', name: 'Violeta Sonido' }, { hex: '#06B6D4', name: 'Cian Frecuencia' }]
    };
  }

  // =========================================================================
  // 10. EDUCACIÓN, FAMILIA & EVENTOS
  // =========================================================================
  if (/\b(escuela|colegio|instituto|educac|academia|universidad|aprendizaje|clases|cursos|idiomas)\b/i.test(combined)) {
    return {
      category: 'education',
      commercialPurpose: 'EDUCACIÓN & FORMACIÓN INTEGRAL',
      primaryIconConcept: 'open graduation wisdom book with academic torch of knowledge',
      secondaryIconConcept: 'classic mortarboard graduation cap with prestige star laurel',
      archetype: 'edu_academy',
      defaultColors: [{ hex: '#1E3A8A', name: 'Azul Universitario' }, { hex: '#D97706', name: 'Oro Académico' }]
    };
  }

  if (/\b(guarderia|guardería|kinder|preescolar|animacion\s+infantil|fiestas\s+infantiles|jugueteria|juguetería)\b/i.test(combined)) {
    return {
      category: 'childcare',
      commercialPurpose: 'CENTRO DE DESARROLLO INFANTIL',
      primaryIconConcept: 'playful toy building blocks with smiling star and rainbow curve',
      secondaryIconConcept: 'joyful rocking horse toy with festive floating balloons',
      archetype: 'childcare_play',
      defaultColors: [{ hex: '#F59E0B', name: 'Amarillo Sol' }, { hex: '#06B6D4', name: 'Azul Juguete' }]
    };
  }

  if (/\b(viajes|agencia\s+de\s+viajes|turismo|hotel|hoteles|posada|cabaña|resort|hospedaje)\b/i.test(combined)) {
    return {
      category: 'travel_hospitality',
      commercialPurpose: 'TURISMO & HOSPEDAJE',
      primaryIconConcept: 'aerodynamic passenger airplane soaring over tropical palm island and sun',
      secondaryIconConcept: 'luxury hotel five star heritage key with classic prestige crest',
      archetype: 'travel_hotels',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Paraíso' }, { hex: '#F59E0B', name: 'Dorado Sol' }]
    };
  }

  if (/\b(bodas|wedding|fiestas|quinceañera|banquetes|catering|eventos)\b/i.test(combined)) {
    return {
      category: 'events_weddings',
      commercialPurpose: 'EVENTOS & CELEBRACIONES',
      primaryIconConcept: 'sparkling champagne flutes clinking with celebratory confetti stars',
      secondaryIconConcept: 'elegant wedding floral arch with intertwined golden rings',
      archetype: 'events_social',
      defaultColors: [{ hex: '#D97706', name: 'Oro Celebración' }, { hex: '#EC4899', name: 'Rosa Fiesta' }]
    };
  }

  // =========================================================================
  // 11. FUNDACIONES, IMPACTO SOCIAL, COMUNIDAD & FE
  // =========================================================================
  if (/\b(rescate\s+animal|protectora\s+animal|refugio\s+de\s+animales|adopcion\s+animal)\b/i.test(combined)) {
    return {
      category: 'animal_rescue',
      commercialPurpose: 'PROTECCIÓN & RESCATE ANIMAL',
      primaryIconConcept: 'guardian shield protecting dog and cat with compassionate heart',
      secondaryIconConcept: 'healing heart contour with animal paw print of hope',
      archetype: 'charity_animals',
      defaultColors: [{ hex: '#059669', name: 'Verde Esperanza' }, { hex: '#F59E0B', name: 'Ámbar Rescate' }]
    };
  }

  if (/\b(reciclaj|medio\s+ambiente|ecolog|eco-|sostenib|ambiental|verde)\b/i.test(combined)) {
    return {
      category: 'ecology',
      commercialPurpose: 'ECOLOGÍA & SOSTENIBILIDAD',
      primaryIconConcept: 'three circular recycling arrows forming vibrant green leaf',
      secondaryIconConcept: 'globe earth cradled in sprouting plant leaf and clean water drop',
      archetype: 'eco_green',
      defaultColors: [{ hex: '#16A34A', name: 'Verde Planeta' }, { hex: '#0284C7', name: 'Azul Agua' }]
    };
  }

  if (/\b(iglesia|ministerio|pastoral|cristian|evangel|catolic|fe|parroquia|oracion|oración|espiritual)\b/i.test(combined)) {
    return {
      category: 'faith_church',
      commercialPurpose: 'COMUNIDAD DE FE & ESPERANZA',
      primaryIconConcept: 'radiant open bible with celestial cross of divine light',
      secondaryIconConcept: 'soaring holy dove with olive branch of peace',
      archetype: 'faith_spiritual',
      defaultColors: [{ hex: '#0284C7', name: 'Azul Celestial' }, { hex: '#D97706', name: 'Oro Gloria' }]
    };
  }

  if (/\b(fundacion|fundación|ong|asociacion|asociación|benefic|caridad|ayuda\s+social|voluntari|donac|esperanza|solidarid|campaña\s+social)\b/i.test(combined)) {
    return {
      category: 'foundation',
      commercialPurpose: 'FUNDACIÓN & IMPACTO SOCIAL',
      primaryIconConcept: 'warm caring hands holding glowing heart of hope',
      secondaryIconConcept: 'solidarity ribbon with ascending dove of peace',
      archetype: 'foundation_charity',
      defaultColors: [{ hex: '#059669', name: 'Verde Solidario' }, { hex: '#0284C7', name: 'Azul Humanitario' }]
    };
  }

  // =========================================================================
  // 12. COMERCIO GENERAL: FERRETERÍA, FLORISTERÍA, MUEBLES & LIBRERÍA
  // =========================================================================
  if (/\b(flor|flores|florister|rosas|tulipanes|botanica|botánica)\b/i.test(combined)) {
    return {
      category: 'florist',
      commercialPurpose: 'FLORISTERÍA & DISEÑO BOTÁNICO',
      primaryIconConcept: 'delicate blooming floral blossom bouquet with natural stem curve',
      secondaryIconConcept: 'blooming rose bud with elegant dew droplet',
      archetype: 'florist_nature',
      defaultColors: [{ hex: '#059669', name: 'Verde Botánico' }, { hex: '#F43F5E', name: 'Rosa Flor' }]
    };
  }

  if (/\b(muebler|muebles|decoracion|decoración|colchoner|sofa|sofá)\b/i.test(combined)) {
    return {
      category: 'furniture',
      commercialPurpose: 'MUEBLES & DECORACIÓN DEL HOGAR',
      primaryIconConcept: 'modern minimalist designer armchair lounge sofa with sleek silhouette',
      secondaryIconConcept: 'contemporary floor lamp with ambient geometric light shade',
      archetype: 'home_furniture',
      defaultColors: [{ hex: '#475569', name: 'Gris Grafito' }, { hex: '#D97706', name: 'Nogal Cálido' }]
    };
  }

  if (/\b(librer|libreria|librería|papeler|papeleria|papelería|cuadernos|utiles\s+escolares)\b/i.test(combined)) {
    return {
      category: 'bookstore',
      commercialPurpose: 'LIBRERÍA & PAPELERÍA',
      primaryIconConcept: 'stack of bound books with open pages spreading wings like bird of wisdom',
      secondaryIconConcept: 'classic fountain pen nib drawing smooth calligraphy loop with ink droplet',
      archetype: 'books_stationery',
      defaultColors: [{ hex: '#1E40AF', name: 'Azul Tinta' }, { hex: '#D97706', name: 'Oro Pergamino' }]
    };
  }

  if (/\b(quincaller[íi]a|quincalleria|bazar|novedades|mercer[íi]a|merceria|art[íi]culos\s+del\s+hogar|variedades|cacharrer[íi]a)\b/i.test(combined)) {
    return {
      category: 'quincalleria_bazaar',
      commercialPurpose: 'QUINCALLERÍA, BAZAR & NOVEDADES',
      primaryIconConcept: 'vibrant shopping boutique gift bag with sparkling star of variety and goods',
      secondaryIconConcept: 'modern bazaar store awning canopy with treasure star of household novelties',
      archetype: 'retail_bazaar',
      defaultColors: [{ hex: '#E11D48', name: 'Rosa Novedad' }, { hex: '#F59E0B', name: 'Oro Bazar' }]
    };
  }

  // =========================================================================
  // FALLBACK INTELIGENTE UNIVERSAL: CERO FRASES O ESLÓGANES INVENTADOS
  // =========================================================================
  let derivedPurpose = '';

  return {
    category: 'universal_corporate',
    commercialPurpose: derivedPurpose,
    primaryIconConcept: 'modern minimalist geometric vector brand icon',
    secondaryIconConcept: 'refined corporate emblem with clean balance',
    archetype: 'corporate_monogram',
    defaultColors: [{ hex: '#0284C7', name: 'Azul Corporativo' }, { hex: '#F59E0B', name: 'Dorado Calidad' }]
  };
}

export interface BrandHierarchy {
  displayName: string;           // Nombre propio que PREVALECE (ej: "HUANG XI", "MATIC", "HS", "PASITOS")
  commercialDescriptor: string;  // Propósito comercial abajo (ej: "SUPERMERCADO", "CALZADO INFANTIL")
  initials: string;              // Iniciales para el monograma (ej: "HX", "MR", "HS", "PA")
}

export function separateBrandAndDescriptor(rawName: string, userWords: string = ''): BrandHierarchy {
  let clean = (rawName || '').trim().replace(/\s+/g, ' ');
  let descriptor = '';

  const descriptors = [
    // 1. Calzado & Moda
    { regex: /^(tienda\s+de\s+zapatos\s+para\s+ni[ñn]os?|calzado\s+infantil|zapatos?\s+(?:para\s+)?ni[ñn]os?|zapater[íi]a\s+infantil|kids?\s*shoes?)\s+/i, desc: 'CALZADO INFANTIL' },
    { regex: /\s+(tienda\s+de\s+zapatos\s+para\s+ni[ñn]os?|calzado\s+infantil|zapatos?\s+(?:para\s+)?ni[ñn]os?|zapater[íi]a\s+infantil|kids?\s*shoes?)$/i, desc: 'CALZADO INFANTIL' },
    { regex: /^(moda\s+infantil|ropa\s+(?:para\s+)?ni[ñn]os?|ropa\s+(?:de\s+)?beb[ée])\s+/i, desc: 'MODA INFANTIL' },
    { regex: /\s+(moda\s+infantil|ropa\s+(?:para\s+)?ni[ñn]os?|ropa\s+(?:de\s+)?beb[ée])$/i, desc: 'MODA INFANTIL' },
    { regex: /^(zapater[íi]a|calzado|tienda\s+de\s+zapatos|zapatos)\s+/i, desc: 'CALZADO' },
    { regex: /\s+(zapater[íi]a|calzado|tienda\s+de\s+zapatos|zapatos)$/i, desc: 'CALZADO' },
    { regex: /^(joyer[íi]a|joyas|relojer[íi]a)\s+/i, desc: 'JOYERÍA' },
    { regex: /\s+(joyer[íi]a|joyas|relojer[íi]a)$/i, desc: 'JOYERÍA' },
    { regex: /^(boutique|alta\s+costura|sastrer[íi]a)\s+/i, desc: 'BOUTIQUE' },
    { regex: /\s+(boutique|alta\s+costura|sastrer[íi]a)$/i, desc: 'BOUTIQUE' },
    { regex: /^(importaciones|importaci[óo]n|imports?)\s+/i, desc: 'IMPORTACIONES' },
    { regex: /\s+(importaciones|importaci[óo]n|imports?)$/i, desc: 'IMPORTACIONES' },

    // 2. Retail, Supermercados & Alimentos
    { regex: /^(super\s*mercados?|supermarket)\s+/i, desc: 'SUPERMERCADO' },
    { regex: /\s+(super\s*mercados?|supermarket)$/i, desc: 'SUPERMERCADO' },
    { regex: /^(fruter[íi]a|verduler[íi]a)\s+/i, desc: 'FRUTERÍA' },
    { regex: /\s+(fruter[íi]a|verduler[íi]a)$/i, desc: 'FRUTERÍA' },
    { regex: /^(carnicer[íi]a|charcuter[íi]a)\s+/i, desc: 'CARNICERÍA' },
    { regex: /\s+(carnicer[íi]a|charcuter[íi]a)$/i, desc: 'CARNICERÍA' },
    { regex: /^(panader[íi]a|pasteler[íi]a|reposter[íi]a)\s+/i, desc: 'PANADERÍA' },
    { regex: /\s+(panader[íi]a|pasteler[íi]a|reposter[íi]a)$/i, desc: 'PANADERÍA' },
    { regex: /^(cafeter[íi]a|caf[ée])\s+/i, desc: 'CAFÉ' },
    { regex: /\s+(cafeter[íi]a|caf[ée])$/i, desc: 'CAFÉ' },
    { regex: /^(hamburguesas?|burgers?)\s+/i, desc: 'BURGER & GRILL' },
    { regex: /\s+(hamburguesas?|burgers?)$/i, desc: 'BURGER & GRILL' },
    { regex: /^(pizzer[íi]a|pizza)\s+/i, desc: 'PIZZERÍA' },
    { regex: /\s+(pizzer[íi]a|pizza)$/i, desc: 'PIZZERÍA' },
    { regex: /^(sushi|restaurante\s+asi[áa]tico)\s+/i, desc: 'SUSHI' },
    { regex: /\s+(sushi|restaurante\s+asi[áa]tico)$/i, desc: 'SUSHI' },
    { regex: /^(taquer[íi]a|tacos)\s+/i, desc: 'TAQUERÍA' },
    { regex: /\s+(taquer[íi]a|tacos)$/i, desc: 'TAQUERÍA' },
    { regex: /^(marisquer[íi]a|pescader[íi]a)\s+/i, desc: 'MARISQUERÍA' },
    { regex: /\s+(marisquer[íi]a|pescader[íi]a)$/i, desc: 'MARISQUERÍA' },
    { regex: /^(helader[íi]a|paleter[íi]a)\s+/i, desc: 'HELADERÍA' },
    { regex: /\s+(helader[íi]a|paleter[íi]a)$/i, desc: 'HELADERÍA' },
    { regex: /^(cervecer[íi]a|bar)\s+/i, desc: 'CERVECERÍA' },
    { regex: /\s+(cervecer[íi]a|bar)$/i, desc: 'CERVECERÍA' },
    { regex: /^(restaurante|restaurant)\s+/i, desc: 'RESTAURANTE' },
    { regex: /\s+(restaurante|restaurant)$/i, desc: 'RESTAURANTE' },

    // 3. Salud & Cuidado
    { regex: /^(m[ée]dico\s+traumat[oó]log[oa]|traumatolog[íi]a\s+y\s+ortopedia|traumatolog[íi]a|traumat[oó]log[oa]|ortopedia)\s+/i, desc: 'TRAUMATOLOGÍA & ORTOPEDIA' },
    { regex: /\s+(m[ée]dico\s+traumat[oó]log[oa]|traumatolog[íi]a\s+y\s+ortopedia|traumatolog[íi]a|traumat[oó]log[oa]|ortopedia)$/i, desc: 'TRAUMATOLOGÍA & ORTOPEDIA' },
    { regex: /^(m[ée]dico\s+cirujan[oa]|cirug[íi]a\s+general|cirug[íi]a|cirujan[oa])\s+/i, desc: 'CIRUGÍA GENERAL' },
    { regex: /\s+(m[ée]dico\s+cirujan[oa]|cirug[íi]a\s+general|cirug[íi]a|cirujan[oa])$/i, desc: 'CIRUGÍA GENERAL' },
    { regex: /^(m[ée]dico\s+cardi[oó]log[oa]|cardiolog[íi]a|cardi[oó]log[oa])\s+/i, desc: 'CARDIOLOGÍA' },
    { regex: /\s+(m[ée]dico\s+cardi[oó]log[oa]|cardiolog[íi]a|cardi[oó]log[oa])$/i, desc: 'CARDIOLOGÍA' },
    { regex: /^(m[ée]dico\s+pediatra|pediatr[íi]a|pediatra)\s+/i, desc: 'PEDIATRÍA' },
    { regex: /\s+(m[ée]dico\s+pediatra|pediatr[íi]a|pediatra)$/i, desc: 'PEDIATRÍA' },
    { regex: /^(m[ée]dico\s+dermat[oó]log[oa]|dermatolog[íi]a|dermat[oó]log[oa])\s+/i, desc: 'DERMATOLOGÍA' },
    { regex: /\s+(m[ée]dico\s+dermat[oó]log[oa]|dermatolog[íi]a|dermat[oó]log[oa])$/i, desc: 'DERMATOLOGÍA' },
    { regex: /^(m[ée]dico\s+ginec[oó]log[oa]|ginecolog[íi]a|ginec[oó]log[oa])\s+/i, desc: 'GINECOLOGÍA & OBSTETRICIA' },
    { regex: /\s+(m[ée]dico\s+ginec[oó]log[oa]|ginecolog[íi]a|ginec[oó]log[oa])$/i, desc: 'GINECOLOGÍA & OBSTETRICIA' },
    { regex: /^(fisioterapia|kinesiolog[íi]a|rehabilitaci[óo]n\s+f[íi]sica)\s+/i, desc: 'FISIOTERAPIA' },
    { regex: /\s+(fisioterapia|kinesiolog[íi]a|rehabilitaci[óo]n\s+f[íi]sica)$/i, desc: 'FISIOTERAPIA' },
    { regex: /^(m[ée]dico\s+general|medicina\s+general|m[ée]dic[oa])\s+/i, desc: 'MEDICINA GENERAL' },
    { regex: /\s+(m[ée]dico\s+general|medicina\s+general|m[ée]dic[oa])$/i, desc: 'MEDICINA GENERAL' },
    { regex: /^(odont[oó]log[oa]|dentista)\s+/i, desc: 'ODONTOLOGÍA' },
    { regex: /\s+(odont[oó]log[oa]|dentista)$/i, desc: 'ODONTOLOGÍA' },
    { regex: /^(cl[íi]nica\s+dental|odontolog[íi]a)\s+/i, desc: 'CLÍNICA DENTAL' },
    { regex: /\s+(cl[íi]nica\s+dental|odontolog[íi]a)$/i, desc: 'CLÍNICA DENTAL' },
    { regex: /^(farmacia|botica)\s+/i, desc: 'FARMACIA' },
    { regex: /\s+(farmacia|botica)$/i, desc: 'FARMACIA' },
    { regex: /^([óo]ptica)\s+/i, desc: 'ÓPTICA' },
    { regex: /\s+([óo]ptica)$/i, desc: 'ÓPTICA' },
    { regex: /^(laboratorio\s+cl[íi]nico|laboratorio)\s+/i, desc: 'LABORATORIO CLÍNICO' },
    { regex: /\s+(laboratorio\s+cl[íi]nico|laboratorio)$/i, desc: 'LABORATORIO CLÍNICO' },
    { regex: /^(cl[íi]nica|hospital)\s+/i, desc: 'CLÍNICA MÉDICA' },
    { regex: /\s+(cl[íi]nica|hospital)$/i, desc: 'CLÍNICA MÉDICA' },
    { regex: /^(veterinaria)\s+/i, desc: 'VETERINARIA' },
    { regex: /\s+(veterinaria)$/i, desc: 'VETERINARIA' },

    // 4. Belleza & Estética
    { regex: /^(barber[íi]a|barber\s*shop|peluquer[íi]a)\s+/i, desc: 'BARBER SHOP' },
    { regex: /\s+(barber[íi]a|barber\s*shop|peluquer[íi]a)$/i, desc: 'BARBER SHOP' },
    { regex: /^(spa|centro\s+de\s+est[ée]tica)\s+/i, desc: 'SPA & ESTÉTICA' },
    { regex: /\s+(spa|centro\s+de\s+est[ée]tica)$/i, desc: 'SPA & ESTÉTICA' },
    { regex: /^(sal[óo]n\s+de\s+belleza)\s+/i, desc: 'SALÓN DE BELLEZA' },
    { regex: /\s+(sal[óo]n\s+de\s+belleza)$/i, desc: 'SALÓN DE BELLEZA' },
    { regex: /^(nail\s*spa|sal[óo]n\s+de\s+u[ñn]as)\s+/i, desc: 'NAIL SPA' },
    { regex: /\s+(nail\s*spa|sal[óo]n\s+de\s+u[ñn]as)$/i, desc: 'NAIL SPA' },
    { regex: /^(estudio\s+de\s+tatuajes|tattoo)\s+/i, desc: 'TATTOO STUDIO' },
    { regex: /\s+(estudio\s+de\s+tatuajes|tattoo)$/i, desc: 'TATTOO STUDIO' },

    // 5. Deportes & Fitness
    { regex: /^(gimnasio|gym|fitness\s+club)\s+/i, desc: 'FITNESS CLUB' },
    { regex: /\s+(gimnasio|gym|fitness\s+club)$/i, desc: 'FITNESS CLUB' },
    { regex: /^(academia\s+de\s+boxeo|boxeo|boxing)\s+/i, desc: 'BOXING CLUB' },
    { regex: /\s+(academia\s+de\s+boxeo|boxeo|boxing)$/i, desc: 'BOXING CLUB' },
    { regex: /^(estudio\s+de\s+yoga|yoga)\s+/i, desc: 'YOGA STUDIO' },
    { regex: /\s+(estudio\s+de\s+yoga|yoga)$/i, desc: 'YOGA STUDIO' },
    { regex: /^(club\s+de\s+f[úu]tbol|f[úu]tbol\s+club)\s+/i, desc: 'CLUB DE FÚTBOL' },
    { regex: /\s+(club\s+de\s+f[úu]tbol|f[úu]tbol\s+club)$/i, desc: 'CLUB DE FÚTBOL' },
    { regex: /^(club\s+de\s+p[áa]del|p[áa]del)\s+/i, desc: 'CLUB DE PÁDEL' },
    { regex: /\s+(club\s+de\s+p[áa]del|p[áa]del)$/i, desc: 'CLUB DE PÁDEL' },

    // 6. Automotriz & Logística
    { regex: /^(taller\s+de\s+pintura|latoner[íi]a\s+y\s+pintura|chapa\s+y\s+pintura|taller\s+de\s+chapa\s+y\s+pintura|detailing\s+automotriz|detailing)\s+/i, desc: 'TALLER DE PINTURA' },
    { regex: /\s+(taller\s+de\s+pintura|latoner[íi]a\s+y\s+pintura|chapa\s+y\s+pintura|taller\s+de\s+chapa\s+y\s+pintura|detailing\s+automotriz|detailing)$/i, desc: 'TALLER DE PINTURA' },
    { regex: /^(taller\s+mec[áa]nico|taller\s+automotriz|taller)\s+/i, desc: 'TALLER AUTOMOTRIZ' },
    { regex: /\s+(taller\s+mec[áa]nico|taller\s+automotriz|taller)$/i, desc: 'TALLER AUTOMOTRIZ' },
    { regex: /^(autolavado|car\s*wash)\s+/i, desc: 'CAR WASH' },
    { regex: /\s+(autolavado|car\s*wash)$/i, desc: 'CAR WASH' },
    { regex: /^(gr[úu]as?)\s+/i, desc: 'GRÚAS' },
    { regex: /\s+(gr[úu]as?)$/i, desc: 'GRÚAS' },
    { regex: /^(reparaciones\s+mar[íi]timas?|servicios\s+mar[íi]timos?)\s+/i, desc: 'REPARACIONES MARÍTIMAS' },
    { regex: /\s+(reparaciones\s+mar[íi]timas?|servicios\s+mar[íi]timos?)$/i, desc: 'REPARACIONES MARÍTIMAS' },
    { regex: /^(env[íi]os?|paqueter[íi]a|courier|log[íi]stica|delivery)\s+/i, desc: 'ENVÍOS' },
    { regex: /\s+(env[íi]os?|paqueter[íi]a|courier|log[íi]stica|delivery)$/i, desc: 'ENVÍOS' },
    { regex: /^(mudanzas?|fletes?)\s+/i, desc: 'MUDANZAS' },
    { regex: /\s+(mudanzas?|fletes?)$/i, desc: 'MUDANZAS' },

    // 7. Servicios del Hogar & Construcción
    { regex: /^(plomer[íi]a|fontaner[íi]a)\s+/i, desc: 'PLOMERÍA' },
    { regex: /\s+(plomer[íi]a|fontaner[íi]a)$/i, desc: 'PLOMERÍA' },
    { regex: /^(electricidad|instalaciones\s+el[ée]ctricas)\s+/i, desc: 'ELECTRICIDAD' },
    { regex: /\s+(electricidad|instalaciones\s+el[ée]ctricas)$/i, desc: 'ELECTRICIDAD' },
    { regex: /^(cerrajer[íi]a)\s+/i, desc: 'CERRAJERÍA' },
    { regex: /\s+(cerrajer[íi]a)$/i, desc: 'CERRAJERÍA' },
    { regex: /^(aire\s+acondicionado|climatizaci[óo]n|refrigeraci[óo]n)\s+/i, desc: 'CLIMATIZACIÓN' },
    { regex: /\s+(aire\s+acondicionado|climatizaci[óo]n|refrigeraci[óo]n)$/i, desc: 'CLIMATIZACIÓN' },
    { regex: /^(carpinter[íi]a|ebanister[íi]a)\s+/i, desc: 'CARPINTERÍA' },
    { regex: /\s+(carpinter[íi]a|ebanister[íi]a)$/i, desc: 'CARPINTERÍA' },
    { regex: /^(herrer[íi]a|soldadura)\s+/i, desc: 'HERRERÍA' },
    { regex: /\s+(herrer[íi]a|soldadura)$/i, desc: 'HERRERÍA' },
    { regex: /^(pintura|servicios\s+de\s+pintura)\s+/i, desc: 'PINTURA' },
    { regex: /\s+(pintura|servicios\s+de\s+pintura)$/i, desc: 'PINTURA' },
    { regex: /^(limpieza|lavander[íi]a)\s+/i, desc: 'LAVANDERÍA' },
    { regex: /\s+(limpieza|lavander[íi]a)$/i, desc: 'LAVANDERÍA' },
    { regex: /^(fumigaci[óo]n|control\s+de\s+plagas)\s+/i, desc: 'FUMIGACIÓN' },
    { regex: /\s+(fumigaci[óo]n|control\s+de\s+plagas)$/i, desc: 'FUMIGACIÓN' },
    { regex: /^(jardiner[íi]a|paisajismo)\s+/i, desc: 'JARDINERÍA' },
    { regex: /\s+(jardiner[íi]a|paisajismo)$/i, desc: 'JARDINERÍA' },
    { regex: /^(seguridad\s+privada|vigilancia)\s+/i, desc: 'SEGURIDAD PRIVADA' },
    { regex: /\s+(seguridad\s+privada|vigilancia)$/i, desc: 'SEGURIDAD PRIVADA' },
    { regex: /^(constructora|construcci[óo]n)\s+/i, desc: 'CONSTRUCCIÓN' },
    { regex: /\s+(constructora|construcci[óo]n)$/i, desc: 'CONSTRUCCIÓN' },
    { regex: /^(arquitectura|estudio\s+de\s+arquitectura)\s+/i, desc: 'ARQUITECTURA' },
    { regex: /\s+(arquitectura|estudio\s+de\s+arquitectura)$/i, desc: 'ARQUITECTURA' },

    // 8. Corporativo, Legal & Inmobiliario
    { regex: /^(inmobiliaria|bienes\s+ra[íi]ces)\s+/i, desc: 'BIENES RAÍCES' },
    { regex: /\s+(inmobiliaria|bienes\s+ra[íi]ces)$/i, desc: 'BIENES RAÍCES' },
    { regex: /^(bufete\s+de\s+abogados|abogados)\s+/i, desc: 'ASESORÍA JURÍDICA' },
    { regex: /\s+(bufete\s+de\s+abogados|abogados)$/i, desc: 'ASESORÍA JURÍDICA' },
    { regex: /^(contabilidad|asesor[íi]a\s+fiscal)\s+/i, desc: 'CONTABILIDAD' },
    { regex: /\s+(contabilidad|asesor[íi]a\s+fiscal)$/i, desc: 'CONTABILIDAD' },
    { regex: /^(seguros)\s+/i, desc: 'SEGUROS' },
    { regex: /\s+(seguros)$/i, desc: 'SEGUROS' },

    // 9. Tecnología & Digital
    { regex: /^(iluminaci[óo]n|lighting)\s+/i, desc: 'ILUMINACIÓN' },
    { regex: /\s+(iluminaci[óo]n|lighting)$/i, desc: 'ILUMINACIÓN' },
    { regex: /^(desarrollo\s+web|desarrollo\s+de\s+software)\s+/i, desc: 'DESARROLLO WEB' },
    { regex: /\s+(desarrollo\s+web|desarrollo\s+de\s+software)$/i, desc: 'DESARROLLO WEB' },
    { regex: /^(software)\s+/i, desc: 'SOFTWARE' },
    { regex: /\s+(software)$/i, desc: 'SOFTWARE' },
    { regex: /^(agencia\s+de\s+marketing|marketing\s+digital)\s+/i, desc: 'MARKETING DIGITAL' },
    { regex: /\s+(agencia\s+de\s+marketing|marketing\s+digital)$/i, desc: 'MARKETING DIGITAL' },
    { regex: /^(estudio\s+de\s+fotograf[íi]a|fotograf[íi]a)\s+/i, desc: 'FOTOGRAFÍA' },
    { regex: /\s+(estudio\s+de\s+fotograf[íi]a|fotograf[íi]a)$/i, desc: 'FOTOGRAFÍA' },

    // 10. Educación, Social & Fundaciones
    { regex: /^(colegio|escuela|instituto)\s+/i, desc: 'EDUCACIÓN' },
    { regex: /\s+(colegio|escuela|instituto)$/i, desc: 'EDUCACIÓN' },
    { regex: /^(guarder[íi]a|centro\s+infantil)\s+/i, desc: 'CENTRO INFANTIL' },
    { regex: /\s+(guarder[íi]a|centro\s+infantil)$/i, desc: 'CENTRO INFANTIL' },
    { regex: /^(agencia\s+de\s+viajes|turismo)\s+/i, desc: 'TURISMO' },
    { regex: /\s+(agencia\s+de\s+viajes|turismo)$/i, desc: 'TURISMO' },
    { regex: /^(hotel|posada)\s+/i, desc: 'HOTELERÍA' },
    { regex: /\s+(hotel|posada)$/i, desc: 'HOTELERÍA' },
    { regex: /^(fundaci[óo]n|ong)\s+/i, desc: 'FUNDACIÓN' },
    { regex: /\s+(fundaci[óo]n|ong)$/i, desc: 'FUNDACIÓN' },
    { regex: /^(iglesia|ministerio)\s+/i, desc: 'COMUNIDAD DE FE' },
    { regex: /\s+(iglesia|ministerio)$/i, desc: 'COMUNIDAD DE FE' },

    // 11. Comercio Físico
    { regex: /^(ferreter[íi]a)\s+/i, desc: 'FERRETERÍA' },
    { regex: /\s+(ferreter[íi]a)$/i, desc: 'FERRETERÍA' },
    { regex: /^(florister[íi]a)\s+/i, desc: 'FLORISTERÍA' },
    { regex: /\s+(florister[íi]a)$/i, desc: 'FLORISTERÍA' },
    { regex: /^(muebler[íi]a)\s+/i, desc: 'MUEBLERÍA' },
    { regex: /\s+(muebler[íi]a)$/i, desc: 'MUEBLERÍA' },
    { regex: /^(librer[íi]a|papeler[íi]a)\s+/i, desc: 'LIBRERÍA' },
    { regex: /\s+(librer[íi]a|papeler[íi]a)$/i, desc: 'LIBRERÍA' }
  ];

  // REGLA FUNDAMENTAL DE INTEGRIDAD DE MARCA:
  // Si el nombre contiene conectores de marca compuesta ('&', 'y', 'and', '+')
  // o si es una marca corta (<= 3 palabras, ej: "FRANK BURGER", "PRIME FOOD", "BURGER KING"):
  // NUNCA DESTRUIR EL NOMBRE COMERCIAL DEL USUARIO.
  const wordCount = clean.split(/\s+/).filter(Boolean).length;
  const hasCompoundConnector = /\s+(&|y|and|\+)\s+/i.test(clean);

  if (!hasCompoundConnector && wordCount >= 2) {
    for (const d of descriptors) {
      const match = clean.match(d.regex);
      if (match) {
        // Verificar que lo que queda NO empiece ni termine en conectores huérfanos
        const candidateClean = clean.replace(d.regex, '').trim();
        if (!/^(&|y|and|\+|\-|de|del)\s+/i.test(candidateClean) && candidateClean.length >= 2) {
          descriptor = (match[1] || d.desc).toUpperCase().trim();
          clean = candidateClean;
          break;
        }
      }
    }
  }

  const isPlaceholder = !clean || clean.length < 2 || /^(?:mi\s+negocio|mi\s+marca|mi\s+marca\s+principal|nueva\s+marca|tu\s+marca|tu\s+negocio|nuestra\s+marca|nuestro\s+negocio|su\s+marca|su\s+negocio|sin\s+nombre|brand|starter|proyecto|project|my\s+brand|my\s+business|new\s+brand|se\s+llama|se\s+llame|se\s+llamar[aá]|el\s+nombre|un\s+nombre|mi\s+nombre|mismo\s+nombre|el\s+mismo\s+nombre|nombre\s+de\s+marca|nombre\s+comercial|marca\s+comercial|nombre\s+oficial|mi\s+empresa|nuestra\s+empresa|mi\s+negocio\s+o\s+marca\s+se\s+llama|mi\s+marca\s+o\s+negocio\s+se\s+llama|se\s+d[eé]|da\s+la\s+idea|la\s+idea|un\s+logo|el\s+logo|un\s+flyer|el\s+flyer|un\s+mockup|el\s+mockup|un\s+copy|el\s+copy|propuesta|diseño|diseno|nombre|marca|empresa|negocio|local|tienda)(?:\s+\d+)?$/i.test(clean);

  const displayName = isPlaceholder ? 'TU MARCA' : (clean || rawName).toUpperCase().trim();
  const words = displayName.split(/\s+/).filter(w => w.length > 0);
  const firstWord = words[0] || '';
  const genericPrefixes = /^(SERVICIOS|SERVICIO|TALLER|TALLERES|GRUPO|EMPRESA|CONSULTORA|CORPORACION|CLINICA|RESTAURANTE|TIENDA|AGENCIA|ESTUDIO|REPUESTOS|INVERSIONES|COMERCIAL|DISTRIBUIDORA)$/i;
  const professionalTitles = /^(DR|DR\.|DRA|DRA\.|DOCTOR|DOCTORA|LIC|LIC\.|ING|ING\.|ABG|ABG\.|ABOGADO|ABOGADA|ARQ|ARQ\.|ODONT|ODONT\.|PSIC|PSIC\.)$/i;
  
  let initials = 'FX';
  if (words.length >= 3 && professionalTitles.test(words[0])) {
    // Caso profesional: "DR JOSE GUTIERREZ" -> "JG"
    initials = `${words[1][0]}${words[2][0]}`.toUpperCase();
  } else if (words.length >= 2 && professionalTitles.test(words[0])) {
    // Caso: "DR JOSE" -> "DJ"
    initials = `${words[0][0]}${words[1][0]}`.toUpperCase();
  } else if (words.length >= 2 && genericPrefixes.test(words[0]) && words[1].length >= 2 && words[1].length <= 5) {
    // Caso: "SERVICIOS LR" -> Acrónimo real es "LR", no "SL"
    initials = words[1].toUpperCase();
  } else if (firstWord.length >= 2 && firstWord.length <= 4 && !/^(EL|LA|LOS|LAS|DE|DEL)$/i.test(firstWord)) {
    initials = firstWord.toUpperCase();
  } else if (words.length >= 2) {
    initials = `${words[0][0]}${words[1][0]}`;
  } else {
    initials = displayName.slice(0, 2) || 'FX';
  }

  return {
    displayName,
    commercialDescriptor: descriptor.toUpperCase(),
    initials
  };
}
