import { getAdaptiveSectorBoost } from './adaptiveLearningService';
/**
 * masterPromptEngine.ts
 * MOTOR MAESTRO DE PROMPTS - FUTURA CREATIVE SUITE
 * 
 * Orquestador central de prompts dinámicos multi-modelo que unifica:
 * 1. Google Gemini (Estrategia de marca, dirección creativa, storytelling, copys persuasivos y razonamiento)
 * 2. Ideogram 4.0 (Identidades visuales con tipografía exacta, carteles y composiciones gráficas de alto impacto)
 * 3. Pollinations FLUX (Fotografía editorial comercial, texturas hiperrealistas y mockups 3D de alta fidelidad)
 * 
 * Ajustes dinámicos basados en:
 * - Few-Shot Learning con banco de benchmarks de élite por macro-sector
 * - Taxonomía enciclopédica (10 macro-sectores, 100+ industrias, arquetipos visuales)
 * - Modo Automático (1 clic) vs Modo Pro (control de semilla, aspecto y motor)
 * - ADN de marca (nombre, eslogan, paleta cromática hexadecimal, tono de voz, audiencia)
 */

import { matchExhaustiveTaxonomy, TaxonomyMatch } from './taxonomyDictionary';

export type SupportedAiEngine = 'gemini' | 'ideogram' | 'flux' | 'auto';
export type CreativeAssetType = 'logo' | 'flyer' | 'mockup' | 'social_copy' | 'brand_strategy' | 'advisory';

export type ToneOfVoice = 
  | 'premium_luxury' 
  | 'modern_minimalist' 
  | 'bold_disruptive' 
  | 'warm_approachable' 
  | 'corporate_authoritative' 
  | 'creative_artistic'
  | 'tech_futuristic';

export type TypographyAesthetic = 
  | 'geometric_sans' 
  | 'high_contrast_serif' 
  | 'bold_grotesk' 
  | 'humanist_sans' 
  | 'tech_monospace' 
  | 'luxury_didone';

export interface BrandColorDefinition {
  hex: string;
  name?: string;
  role?: 'primary' | 'secondary' | 'accent' | 'background';
}

export interface DynamicBrandContext {
  brandName: string;
  slogan?: string;
  industry?: string;
  niche?: string;
  description?: string;
  colors?: (string | BrandColorDefinition)[];
  tone?: ToneOfVoice | string;
  typographyStyle?: TypographyAesthetic | string;
  targetAudience?: string;
  archetype?: string;
  visualKeywords?: string[];
  userPlan?: 'free' | 'pilot' | 'pro' | 'agency' | 'ultra';
  locale?: string;
  // Parámetros de Modo Pro
  generationMode?: 'auto' | 'pro';
  preferredEngine?: SupportedAiEngine;
  aspectRatio?: '1:1' | '4:5' | '16:9' | '9:16';
  seed?: number;
}

export interface FewShotBenchmark {
  macroSectorId: string;
  sectorName: string;
  sampleBrand: string;
  sampleSlogan: string;
  sampleEmblemConcept: string;
  curatedIdeogramPrompt: string;
  curatedFluxPrompt: string;
  keyAestheticRule: string;
}

/**
 * BANCO DE EJEMPLOS MAESTROS (FEW-SHOT LEARNING)
 * Referencias de clase mundial para los 10 macro-sectores oficiales.
 */
export const FEW_SHOT_BENCHMARKS: Record<string, FewShotBenchmark> = {
  'N1-TEC': {
    macroSectorId: 'N1-TEC',
    sectorName: 'Tecnología, Software & Telecomunicaciones',
    sampleBrand: 'NEXORA',
    sampleSlogan: 'Intelligence Everywhere',
    sampleEmblemConcept: 'interlocking precision geometric nexus with subtle luminous data gradient',
    curatedIdeogramPrompt: 'Vector brand logo for "NEXORA". Minimalist geometric icon of interlocking data nodes, ultra-sharp vector edges. Clean modern typography with text "NEXORA" in bold tracking-wide grotesque sans. Palette: #0284C7, #0F172A, #38BDF8. Isolated on pure background, award-winning tech identity, no watermark.',
    curatedFluxPrompt: 'Futuristic commercial editorial background for tech enterprise launch, sleek obsidian glass surfaces, soft cyan and violet rim lighting, 8k raytracing, Hasselblad H6D-100c detail, spacious negative copy space for typography.',
    keyAestheticRule: 'Precisión matemática, kerning amplio, vectores limpios sin ornamentos innecesarios.'
  },
  'N2-GAS': {
    macroSectorId: 'N2-GAS',
    sectorName: 'Gastronomía, Alimentos & Cafés',
    sampleBrand: 'AURA COFFEE',
    sampleSlogan: 'Artisanal Roastery & Bread',
    sampleEmblemConcept: 'delicate golden ratio botanical coffee blossom merging into rising aromatic warm steam',
    curatedIdeogramPrompt: 'Artisanal roastery logo for "AURA COFFEE". Clean refined emblem of a stylized botanical coffee blossom. Typography with text "AURA COFFEE" in elegant humanist serif with balanced tracking. Palette: #78350F, #D97706, #FEF3C7. Vector badge design, organic luxury packaging aesthetic.',
    curatedFluxPrompt: 'Warm editorial commercial photograph of artisanal espresso on textured natural travertine marble, steam catching soft morning window light, high-end cafe styling, shallow depth of field, 8k resolution, no watermark.',
    keyAestheticRule: 'Calidez orgánica, tipografía humanista, paletas apetitosas con toques dorados y terracota.'
  },
  'N3-SAL': {
    macroSectorId: 'N3-SAL',
    sectorName: 'Salud, Medicina & Bienestar',
    sampleBrand: 'SANATOR',
    sampleSlogan: 'Clinical Aesthetics & Care',
    sampleEmblemConcept: 'harmonious continuous-line medical lotus forming protective shield',
    curatedIdeogramPrompt: 'Medical clinic identity for "SANATOR". Minimalist continuous line icon representing wellness shield and vitality. Clean typography text "SANATOR" in high-legibility clinical sans. Palette: #0EA5E9, #10B981, #F0FDF4. Pure white sterile background, high authority healthcare branding.',
    curatedFluxPrompt: 'High-end aesthetic clinic interior architectural photography, soft diffused natural daylight, frosted glass and polished white marble, premium wellness atmosphere, 8k resolution.',
    keyAestheticRule: 'Claridad visual, sensación de higiene, confianza clínica y tonos azul/esmeralda reconstituyentes.'
  },
  'N4-MOD': {
    macroSectorId: 'N4-MOD',
    sectorName: 'Moda, Calzado & Accesorios',
    sampleBrand: 'VÉLICA',
    sampleSlogan: 'Haute Maroquinerie',
    sampleEmblemConcept: 'monogram ligature with sharp high-fashion serifs and sculptural drape',
    curatedIdeogramPrompt: 'Luxury fashion house logo for "VÉLICA". Monogram emblem with high-contrast Didone serifs. Text "VÉLICA" set in refined uppercase typography. Palette: #18181B, #E4E4E7, #D4AF37. Minimalist haute couture fashion identity, Paris editorial aesthetic.',
    curatedFluxPrompt: 'Vogue fashion editorial photography, sleek model holding luxury handcrafted leather bag, high-contrast chiaroscuro studio lighting, neutral brutalist concrete background, 8k Hasselblad detail.',
    keyAestheticRule: 'Tipografía de alto contraste (Didone), minimalismo radical y paletas monocromáticas con acentos metálicos.'
  },
  'N5-INM': {
    macroSectorId: 'N5-INM',
    sectorName: 'Inmobiliaria & Arquitectura',
    sampleBrand: 'LUMEN',
    sampleSlogan: 'Boutique Residencias',
    sampleEmblemConcept: 'isometric architectural portal catching golden hour sunlight',
    curatedIdeogramPrompt: 'Real estate developer logo for "LUMEN". Pure geometric architectural structure symbol with golden ratio proportions. Text "LUMEN" in architectural modern sans. Palette: #1E293B, #B45309, #F8FAFC. Vector real estate emblem, luxury living aesthetic.',
    curatedFluxPrompt: 'Architectural Digest editorial photograph of modern minimalist penthouse overlooking ocean at dusk, warm interior glow, infinity pool reflection, 8k architectural photography.',
    keyAestheticRule: 'Estructuras isométricas, líneas arquitectónicas depuradas y sensación de solidez patrimonial.'
  },
  'N6-SER': {
    macroSectorId: 'N6-SER',
    sectorName: 'Consultoría & Servicios Profesionales',
    sampleBrand: 'VANGUARD',
    sampleSlogan: 'Strategic Advisory Group',
    sampleEmblemConcept: 'sharp forward-pointing chevron forming multifaceted diamond crest',
    curatedIdeogramPrompt: 'Executive advisory firm logo for "VANGUARD". Multifaceted corporate crest emblem. Text "VANGUARD" in authoritative corporate serif. Palette: #0F172A, #2563EB, #94A3B8. Blue-chip corporate identity, Fortune 500 branding.',
    curatedFluxPrompt: 'High-floor executive boardroom with panoramic skyline view, polished dark oak conference table, soft rim lighting, cinematic depth of field, 8k corporate photography.',
    keyAestheticRule: 'Autoridad, sobriedad corporativa, simetría impecable y tipografías con alta credibilidad.'
  },
  'N7-RET': {
    macroSectorId: 'N7-RET',
    sectorName: 'Comercio, Retail & E-commerce',
    sampleBrand: 'TERRA MARKET',
    sampleSlogan: 'Fresh & Organic Essentials',
    sampleEmblemConcept: 'sprouting leaf forming circular organic marketplace stamp',
    curatedIdeogramPrompt: 'Premium retail market logo for "TERRA MARKET". Modern circular badge emblem with organic leaf motif. Text "TERRA MARKET" in bold friendly grotesque typography. Palette: #15803D, #F59E0B, #FDFBF7. Vector retail stamp, high readability packaging design.',
    curatedFluxPrompt: 'Artisanal grocery store interior with warm pendant lights, fresh organic produce displayed in wooden crates, soft commercial lighting, 8k resolution.',
    keyAestheticRule: 'Alta legibilidad en empaques pequeños, formas amigables y sellos concéntricos de calidad.'
  },
  'N8-AUT': {
    macroSectorId: 'N8-AUT',
    sectorName: 'Automotriz & Logística',
    sampleBrand: 'VOLT MOTORS',
    sampleSlogan: 'Electric Precision Detailing',
    sampleEmblemConcept: 'aerodynamic speed-line shield with dynamic metallic vertex',
    curatedIdeogramPrompt: 'Automotive brand logo for "VOLT MOTORS". Aerodynamic speed-line emblem with sharp metallic contour. Text "VOLT MOTORS" in heavy italicized tech sans. Palette: #09090B, #EF4444, #71717A. High-performance automotive emblem, brushed metal vector finish.',
    curatedFluxPrompt: 'Commercial studio photograph of dark exotic sports car under curved overhead strip light, reflections flowing over metallic paint, 8k Octane Render, razor sharp.',
    keyAestheticRule: 'Líneas aerodinámicas, sensación de velocidad o potencia, acabados metálicos y cortes angulares.'
  },
  'N9-FIN': {
    macroSectorId: 'N9-FIN',
    sectorName: 'Finanzas, Inversión & Fintech',
    sampleBrand: 'CAPITALIA',
    sampleSlogan: 'Wealth & Asset Partners',
    sampleEmblemConcept: 'interlocked geometric pillars forming upward wealth trajectory',
    curatedIdeogramPrompt: 'Fintech and wealth management logo for "CAPITALIA". Geometric upward pillar crest. Text "CAPITALIA" in noble modern serif. Palette: #022C22, #059669, #D4AF37. Premium private banking emblem, crisp vector precision.',
    curatedFluxPrompt: 'Sleek luxury platinum credit card placed on dark textured granite, subtle emerald edge lighting, macro lens detail, 8k product photography.',
    keyAestheticRule: 'Seguridad institucional, simetría vertical, colores verde bosque, azul marino y oro noble.'
  },
  'N10-EDU': {
    macroSectorId: 'N10-EDU',
    sectorName: 'Educación, Creatividad & Entretenimiento',
    sampleBrand: 'PRODIGY',
    sampleSlogan: 'Executive Leadership Academy',
    sampleEmblemConcept: 'stylized torch of wisdom forming open book wings',
    curatedIdeogramPrompt: 'Academy brand logo for "PRODIGY". Stylized torch and wing emblem in modern geometric lines. Text "PRODIGY" in crisp progressive sans. Palette: #4338CA, #6366F1, #FBBF24. Modern higher education identity, intellectual prestige vector badge.',
    curatedFluxPrompt: 'Ultra-modern glass lecture auditorium with curved LED screens and ergonomic wood seating, soft ambient lighting, cinematic perspective, 8k architecture.',
    keyAestheticRule: 'Progresismo pedagógico, símbolos de luz/apertura y tipografías contemporáneas dinámicas.'
  }
};

/**
 * Obtiene el benchmark de Few-Shot adecuado según el macroSector
 */
export function getFewShotBenchmark(macroSectorId?: string): FewShotBenchmark {
  if (macroSectorId && FEW_SHOT_BENCHMARKS[macroSectorId]) {
    return FEW_SHOT_BENCHMARKS[macroSectorId];
  }
  return FEW_SHOT_BENCHMARKS['N1-TEC'];
}

export interface OrchestratedModelPrompts {
  gemini: {
    systemPrompt: string;
    userPrompt: string;
    temperature: number;
    fewShotContext: string;
  };
  ideogram: {
    prompt: string;
    style: string;
    negativePrompt: string;
    aspectRatio: '1:1' | '9:16' | '16:9' | '4:5';
  };
  flux: {
    prompt: string;
    enhancedSeedPrompt: string;
    aspectRatio: '1:1' | '9:16' | '16:9' | '4:5';
    guidance: string;
    seed: number;
  };
  taxonomy: TaxonomyMatch | null;
  benchmarkApplied: FewShotBenchmark;
  generationMode: 'auto' | 'pro';
  preferredEngine: SupportedAiEngine;
  timestamp: string;
}

/**
 * Normaliza la paleta cromática a objetos homogéneos
 */
export function normalizeColors(colors?: (string | BrandColorDefinition)[]): BrandColorDefinition[] {
  if (!colors || colors.length === 0) {
    return [
      { hex: '#0284C7', name: 'Azul Futura', role: 'primary' },
      { hex: '#0F172A', name: 'Obsidiana Profundo', role: 'secondary' },
      { hex: '#38BDF8', name: 'Cian Neón', role: 'accent' }
    ];
  }

  return colors.map((c, idx) => {
    if (typeof c === 'string') {
      const hex = c.startsWith('#') ? c : `#${c}`;
      return {
        hex,
        name: `Color ${idx + 1}`,
        role: idx === 0 ? 'primary' : idx === 1 ? 'secondary' : 'accent'
      };
    }
    return {
      ...c,
      hex: c.hex.startsWith('#') ? c.hex : `#${c.hex}`,
      role: c.role || (idx === 0 ? 'primary' : idx === 1 ? 'secondary' : 'accent')
    };
  });
}

/**
 * Infunde y resuelve el contexto enciclopédico de la marca a partir de cualquier texto o descripción.
 */
export function enrichBrandContext(raw: DynamicBrandContext): DynamicBrandContext & { taxonomy: TaxonomyMatch | null; benchmark: FewShotBenchmark } {
  const queryText = [raw.brandName, raw.industry, raw.niche, raw.description].filter(Boolean).join(' ');
  const taxonomy = matchExhaustiveTaxonomy(queryText);
  const benchmark = getFewShotBenchmark(taxonomy?.macroSectorId);

  const resolvedColors = (raw.colors && raw.colors.length > 0) 
    ? raw.colors 
    : (taxonomy?.defaultColors || [{ hex: '#0284C7', name: 'Azul Élite' }, { hex: '#10B981', name: 'Esmeralda' }]);

  const resolvedTone = raw.tone || 'modern_minimalist';
  const resolvedArchetype = raw.archetype || taxonomy?.archetype || 'corporate_innovator';

  return {
    ...raw,
    industry: raw.industry || taxonomy?.industry || benchmark.sectorName,
    niche: raw.niche || taxonomy?.subIndustry || 'Soluciones de Vanguardia',
    colors: resolvedColors,
    tone: resolvedTone,
    archetype: resolvedArchetype,
    generationMode: raw.generationMode || 'auto',
    preferredEngine: raw.preferredEngine || 'auto',
    aspectRatio: raw.aspectRatio || '1:1',
    seed: raw.seed || Math.floor(Math.random() * 999999),
    taxonomy,
    benchmark
  };
}

/**
 * Construye el prompt maestro para Google Gemini con Few-Shot Learning
 */
export function buildGeminiPrompt(
  context: DynamicBrandContext, 
  assetType: CreativeAssetType = 'brand_strategy'
): { systemPrompt: string; userPrompt: string; temperature: number; fewShotContext: string } {
  const enriched = enrichBrandContext(context);
  const colorsFormatted = normalizeColors(enriched.colors).map(c => `${c.name || 'Color'} (${c.hex})`).join(', ');
  const benchmark = enriched.benchmark;

  const systemPrompt = `Eres el Director Creativo Ejecutivo y Estratega de Marca Principal de FUTURA, la plataforma de inteligencia artificial más avanzada de Latinoamérica.
Tu misión es diseñar arquitecturas de marca de nivel Fortune 500, copys de conversión de alto impacto y directrices estéticas rigurosas.
Principios inquebrantables:
- Cero clichés o lugares comunes (nunca uses "en un mundo donde", "llegó para quedarse", "somos la solución").
- Precisión quirúrgica, elegancia corporativa y tono adaptado a la taxonomía del negocio.
- Comprensión nativa de los mercados hispanohablantes (Venezuela, Colombia, México, EE. UU. hispano y el Caribe).
- Formateo limpio, estructurado y listo para producción sin rodeos innecesarios.

[FEW-SHOT SECTOR BENCHMARK DE REFERENCIA]:
Sector: ${benchmark.sectorName}
Regla Estética Clave: "${benchmark.keyAestheticRule}"
Ejemplo de Éxito: "${benchmark.sampleBrand}" (${benchmark.sampleSlogan}) -> Concepto: ${benchmark.sampleEmblemConcept}`;

  let userPrompt = '';

  switch (assetType) {
    case 'logo':
      userPrompt = `Diseña el concepto estratégico y vector-brief para el logotipo de "${enriched.brandName}".
- Eslogan: "${enriched.slogan || 'Sin eslogan definido'}"
- Sector: ${enriched.industry} (${enriched.niche})
- Arquetipo: ${enriched.archetype}
- Paleta Cromática Obligatoria: ${colorsFormatted}
- Tono Visual: ${enriched.tone}
${enriched.taxonomy?.primaryIconConcept ? `- Iconografía Recomendada: ${enriched.taxonomy.primaryIconConcept}` : ''}

Referencia de calidad esperada: Igual o superior al benchmark "${benchmark.sampleBrand}".

Entrega:
1. Racional Creativo (máximo 3 líneas)
2. Isotipo / Símbolo Vectorial sugerido con líneas exactas
3. Construcción tipográfica (peso, espaciado kerning, caja alta/baja)
4. Prompt de difusión optimizado en inglés para renderizado fotorrealista.`;
      break;

    case 'flyer':
      userPrompt = `Genera la arquitectura de contenido para una campaña publicitaria / flyer de alto impacto para "${enriched.brandName}".
- Sector: ${enriched.industry}
- Audiencia: ${enriched.targetAudience || 'Clientes potenciales exigentes'}
- Paleta de Marca: ${colorsFormatted}
- Tono: ${enriched.tone}

Estructura requerida:
1. Gancho Principal (Titular de 4 a 7 palabras con psicología de compra)
2. Propuesta de Valor Subtítulo (2 líneas claras)
3. 3 Beneficios Diferenciadores con viñetas elegantes
4. Llamado a la Acción (CTA) directo con sentido de oportunidad
5. Dirección de Arte para la imagen de fondo (composición, iluminación y espacio negativo para textos).`;
      break;

    case 'social_copy':
      userPrompt = `Crea un paquete de 3 copys estratégicos para redes sociales (Instagram, LinkedIn y WhatsApp Business) para "${enriched.brandName}".
- Industria: ${enriched.industry}
- Enfoque: Captación y autoridad
- Paleta y Tono: ${enriched.tone}

Para cada post entrega:
- Gancho en primera línea (Hook irresistible)
- Cuerpo del texto con saltos de línea legibles
- CTA claro
- 5 Hashtags de nicho hiper-relevantes.`;
      break;

    case 'brand_strategy':
    default:
      userPrompt = `Genera el ADN Estratégico Maestro de la marca "${enriched.brandName}".
- Industria: ${enriched.industry}
- Nicho: ${enriched.niche}
- Descripción del proyecto: ${enriched.description || 'Nuevo lanzamiento corporativo'}
- Colores sugeridos: ${colorsFormatted}

Entrega un informe estructurado en formato JSON o Markdown con:
1. Propuesta Única de Valor (UVP)
2. Elevator Pitch de 30 segundos
3. Arquetipo de Marca y Personalidad
4. Palabras Clave de Posicionamiento
5. Promesa de Marca inquebrantable.`;
      break;
  }

  return {
    systemPrompt,
    userPrompt,
    temperature: assetType === 'brand_strategy' ? 0.4 : 0.7,
    fewShotContext: `Benchmark sectorial: ${benchmark.sampleBrand} (${benchmark.keyAestheticRule})`
  };
}

/**
/**
 * Motor Adaptativo de Retroalimentación de Usuario:
 * Consulta el historial local de feedbacks (likes, favorites) y calcula modificadores
 * semánticos para potenciar los prompts hacia la estética preferida del usuario.
 */
export function getAdaptiveFeedbackModifiers(assetType: string = 'logo'): string {
  try {
    const rawFeedbacks = localStorage.getItem('futura_user_feedbacks');
    if (!rawFeedbacks) return '';
    const feedbacks: Record<string, 'like' | 'dislike' | 'favorite'> = JSON.parse(rawFeedbacks);
    
    let likes = 0;
    let favorites = 0;
    Object.entries(feedbacks).forEach(([key, val]) => {
      if (key.includes(assetType)) {
        if (val === 'like') likes++;
        if (val === 'favorite') favorites += 2;
      }
    });

    const score = likes + favorites;
    if (score >= 3) {
      return ', ultra-refined aesthetic, elite brand identity design, validated high-conversion composition, optimal visual hierarchy, award-winning art direction';
    } else if (score >= 1) {
      return ', refined vector precision, balanced negative space, modern commercial standard';
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * BANCO DE ARQUETIPOS DE CAMPAÑA DE ALTO IMPACTO (BASADO EN 280 COMANDOS DE ÉLITE)
 * La IA selecciona autónomamente el mejor entorno publicitario según la industria y esencia de la marca.
 */
export interface AdvancedCampaignArchetype {
  id: string;
  name: string;
  triggerKeywords: RegExp;
  ideogramModifier: string;
  fluxModifier: string;
}

export const ADVANCED_CAMPAIGN_ARCHETYPES: AdvancedCampaignArchetype[] = [
  {
    id: '3d_billboard_urban',
    name: 'Valla 3D Anamórfica & LED Urbano (/3dbillboard)',
    triggerKeywords: /tech|software|crypto|app|digital|futur|innov|electr|gamer|ia|ai|telecom/i,
    ideogramModifier: 'Set within a colossal 3D anamorphic curved LED digital billboard in an ultra-modern cyber metropolitan intersection, glowing holographic depth, volumetric perspective, massive commercial authority',
    fluxModifier: 'Giant 3D digital billboard at night in a futuristic metropolis, volumetric light rays, cinematic ambient neon reflections on polished wet surfaces, shot on ARRI Alexa 65, 8k raytracing'
  },
  {
    id: 'luxury_editorial_vogue',
    name: 'Editorial Vogue & Pasarela de Lujo (/luxuryeditorial)',
    triggerKeywords: /moda|fashion|joya|jewelry|perfum|cosmetic|belleza|luxury|lujo|reloj|skin|est[eé]tica/i,
    ideogramModifier: 'Haute-couture commercial editorial layout, high-contrast studio softbox lighting on draped black silk and polished Italian marble pedestal, delicate metallic gold foil accents, Vogue advertising aesthetics',
    fluxModifier: 'Luxury commercial editorial photography, draped obsidian silk folds catching directional rim light, pristine glass pedestal with delicate refraction, shallow depth of field, Hasselblad H6D-100c 8k resolution'
  },
  {
    id: 'nature_epic_elements',
    name: 'Naturaleza Épica & Elementos Orgánicos (/mountainpeak /beachshore)',
    triggerKeywords: /cafe|coffee|organic|salud|verde|eco|turis|hotel|spa|natural|botan|viaje/i,
    ideogramModifier: 'Commercial advertising set in breathtaking cinematic nature, bathed in warm golden hour sunlight with soft mist, pristine travertine stone and organic botanical leaves, masterclass commercial balance',
    fluxModifier: 'Serene commercial nature photography, golden morning sunbeams cutting through lush tropical foliage and misty mountain stone, rich organic textures, 8k photorealistic magazine spread'
  },
  {
    id: 'times_square_retail',
    name: 'Times Square & Escaparate de Alto Consumo (/timessquare /retail)',
    triggerKeywords: /comida|food|burger|pizza|restauran|snack|drink|bebida|retail|tienda|ropa/i,
    ideogramModifier: 'Vibrant flagship storefront display in a bustling premier commercial district, bright energetic lighting, bold typographic signage, premier consumer brand presence',
    fluxModifier: 'High-end commercial flagship store window at blue hour, energetic city street reflections, vibrant warm indoor lighting highlighting the product, medium format architectural photography'
  },
  {
    id: 'craftsman_titanium',
    name: 'Ingeniería, Detailing & Titanio Industrial (/workshop)',
    triggerKeywords: /auto|car|mecanic|ferret|herramient|construc|motor|taller|industrial/i,
    ideogramModifier: 'Precision craftsman workshop showcase, brushed dark titanium and carbon fiber pedestal, dramatic directional rim lighting, industrial elegance and engineering excellence',
    fluxModifier: 'Commercial automotive styling photography, dark hexagonal ceiling LED array reflecting on mirror gloss surfaces, subtle metallic dust sparkles, high contrast industrial luxury'
  }
];

export function selectAutonomousCampaignArchetype(context: DynamicBrandContext): AdvancedCampaignArchetype {
  const query = `${context.brandName} ${context.industry || ''} ${context.niche || ''} ${context.description || ''} ${context.archetype || ''}`;
  for (const arc of ADVANCED_CAMPAIGN_ARCHETYPES) {
    if (arc.triggerKeywords.test(query)) {
      return arc;
    }
  }
  return ADVANCED_CAMPAIGN_ARCHETYPES[0];
}

/**
 * Construye el prompt maestro optimizado para Ideogram 4.0 con Few-Shot Learning
 */
export function buildIdeogramPrompt(
  context: DynamicBrandContext, 
  assetType: 'logo' | 'flyer' | 'mockup' = 'logo'
): { prompt: string; style: string; negativePrompt: string; aspectRatio: '1:1' | '9:16' | '16:9' | '4:5' } {
  const enriched = enrichBrandContext(context);
  const colorHexes = normalizeColors(enriched.colors).map(c => c.hex).join(', ');
  const cleanName = enriched.brandName.trim().toUpperCase();
  const benchmark = enriched.benchmark;
  const adaptiveBoost = getAdaptiveFeedbackModifiers(assetType);
  const autonomousArchetype = selectAutonomousCampaignArchetype(enriched);

  let prompt = '';
  let style = 'graphic design, brand identity, vector, minimalist';
  let aspectRatio: '1:1' | '9:16' | '16:9' | '4:5' = enriched.aspectRatio as any || '1:1';

  if (assetType === 'logo') {
    const iconConcept = enriched.taxonomy?.primaryIconConcept || benchmark.sampleEmblemConcept;
    prompt = `Professional vector brand logo emblem for "${cleanName}". Featuring a bold minimalist icon of ${iconConcept}. Crisp clean typography with text "${cleanName}" rendered underneath in modern sans-serif typeface. Solid premium color palette using hex colors: ${colorHexes}. Flat vector graphic design, isolated on clean pure background, symmetrical balance, ultra-sharp edges, master graphic design showcase, benchmark caliber like ${benchmark.sampleBrand}, no blur, vector precision${adaptiveBoost}.`;
    style = 'vector, typography, branding, clean minimalist';
    aspectRatio = '1:1';
  } else if (assetType === 'flyer') {
    prompt = `Editorial commercial poster and promotional flyer for "${cleanName}". Bold header typography text "${cleanName}". ${autonomousArchetype.ideogramModifier}. Commercial layout for ${enriched.industry}, modern luxury aesthetic, color palette: ${colorHexes}. Large negative space for overlay text, cinematic studio lighting, elegant geometric grid layout, professional marketing graphic design, 8k resolution, photorealistic print presentation.`;
    style = 'advertising poster, commercial typography, graphic design';
    aspectRatio = enriched.aspectRatio === '9:16' ? '9:16' : '4:5';
  } else {
    // Mockup
    prompt = `Luxury brand stationery and corporate identity mockup presentation of "${cleanName}". ${autonomousArchetype.ideogramModifier}. Showing premium packaging, embossed surfaces, and high-end materials. The logo "${cleanName}" is subtly rendered in metallic accent. Studio softbox lighting, shallow depth of field, 8k render, photorealistic product photography.`;
    style = 'product mockup, commercial photography, studio lighting';
    aspectRatio = '16:9';
  }

  const negativePrompt = 'watermark, blurry, deformed text, misspelled words, noisy, low resolution, messy handwriting, chaotic background, amateurish, pixelated, ugly distortion';

  return {
    prompt,
    style,
    negativePrompt,
    aspectRatio
  };
}

/**
 * Construye el prompt maestro optimizado para Pollinations FLUX con Few-Shot Learning
 */
export function buildFluxPrompt(
  context: DynamicBrandContext, 
  assetType: 'logo' | 'flyer' | 'mockup' = 'flyer'
): { prompt: string; enhancedSeedPrompt: string; aspectRatio: '1:1' | '9:16' | '16:9' | '4:5'; guidance: string; seed: number } {
  const enriched = enrichBrandContext(context);
  const colorList = normalizeColors(enriched.colors).map(c => c.name || c.hex).join(' and ');
  const cleanName = enriched.brandName.trim();
  const benchmark = enriched.benchmark;
  const seed = enriched.seed || Math.floor(Math.random() * 999999);
  const adaptiveBoost = getAdaptiveFeedbackModifiers(assetType);
  const autonomousArchetype = selectAutonomousCampaignArchetype(enriched);

  let prompt = '';
  let aspectRatio: '1:1' | '9:16' | '16:9' | '4:5' = enriched.aspectRatio as any || '1:1';

  if (assetType === 'logo') {
    const iconConcept = enriched.taxonomy?.primaryIconConcept || benchmark.sampleEmblemConcept;
    prompt = `Award-winning iconic logo design for "${cleanName}", ${enriched.industry}. Clean modern ${iconConcept}, vector aesthetic, sleek minimalism, premium color tones in ${colorList}. Centered on clean neutral backdrop, crisp vector lines, studio lighting, iconic corporate identity, 8k resolution, Behance featured, no watermark, no text artifacts${adaptiveBoost}.`;
    aspectRatio = '1:1';
  } else if (assetType === 'flyer') {
    prompt = `High-end commercial editorial background photograph for ${enriched.industry} advertising campaign. ${autonomousArchetype.fluxModifier}. Modern aesthetic, subtle tones of ${colorList}, atmospheric cinematic depth, generous negative copy space in upper half for headline typography, soft diffused rim light, shot on Hasselblad H6D-100c, 8k commercial photography, hyper-detailed, no text overlay, no watermarks.`;
    aspectRatio = enriched.aspectRatio === '9:16' ? '9:16' : '4:5';
  } else {
    // Mockup
    prompt = `Hyper-realistic 3D product mockup scene for brand "${cleanName}". ${autonomousArchetype.fluxModifier}. Sleek luxury packaging on textured pedestals, atmospheric ray-traced lighting, sharp reflections, subtle color accents in ${colorList}, Octane Render, 8k resolution, ultra-clean commercial advertising showcase.`;
    aspectRatio = '16:9';
  }

  const enhancedSeedPrompt = `${prompt}, masterpiece, award-winning photography, tack sharp, 8k uhd`;

  return {
    prompt,
    enhancedSeedPrompt,
    aspectRatio,
    guidance: 'commercial_photorealistic',
    seed
  };
}

/**
 * Orquestador Integral: Genera el mapa completo de prompts sincronizados para todos los modelos
 */

/**
 * BANCO DE SUB-NICHOS HIPER-GRANULARES (FEW-SHOT LEARNING AVANZADO)
 * Micro-calibración por especialidad comercial para cero ambigüedad
 */
export interface GranularSubnicheBenchmark {
  id: string;
  name: string;
  category: string;
  benchmarkBrand: string;
  iconConcept: string;
  lightingAesthetic: string;
  typographyStyle: string;
  suggestedColors: string[];
}

export const GRANULAR_SUBNICHES: Record<string, GranularSubnicheBenchmark> = {
  cafe_especialidad: {
    id: 'cafe_especialidad',
    name: 'Tostaduría de Especialidad & Café de Autor',
    category: 'Gastronomía',
    benchmarkBrand: 'Blue Bottle / Stumptown',
    iconConcept: 'stylized botanical coffee blossom with golden-ratio pour drop',
    lightingAesthetic: 'warm morning sunlight streaming through cafe window, dark oak textures',
    typographyStyle: 'humanist high-end serif with balanced letterspacing',
    suggestedColors: ['#D97706', '#18181B', '#FEF3C7']
  },
  smash_burger: {
    id: 'smash_burger',
    name: 'Hamburguesería Smash & Street Food Gourmet',
    category: 'Gastronomía',
    benchmarkBrand: 'Shake Shack / Honest Burgers',
    iconConcept: 'bold fire grilled contour emblem with stamp typography',
    lightingAesthetic: 'punchy neon accents, dark industrial brick background, appetizing steam',
    typographyStyle: 'bold heavy condensed grotesque',
    suggestedColors: ['#EA580C', '#18181B', '#FACC15']
  },
  sushi_omakase: {
    id: 'sushi_omakase',
    name: 'Sushi Lounge & Alta Cocina Japonesa',
    category: 'Gastronomía',
    benchmarkBrand: 'Nobu / Sukiyabashi',
    iconConcept: 'enso brush circle with razor sharp minimalist knife contour',
    lightingAesthetic: 'zen warm moody spotlight on dark slate stone',
    typographyStyle: 'ultra-refined monoline sans with generous tracking',
    suggestedColors: ['#DC2626', '#09090B', '#E4E4E7']
  },
  pasteleria_francesa: {
    id: 'pasteleria_francesa',
    name: 'Haute Pâtisserie & Boulangerie Fina',
    category: 'Gastronomía',
    benchmarkBrand: 'Ladurée / Pierre Hermé',
    iconConcept: 'delicate golden wheat stalk with fine royal filigree crown',
    lightingAesthetic: 'soft morning bakery studio lighting with powdered sugar dust',
    typographyStyle: 'Didone luxury serif with delicate flourishes',
    suggestedColors: ['#D4AF37', '#FDFBF7', '#93C5FD']
  },
  clinica_dental: {
    id: 'clinica_dental',
    name: 'Odontología Estética & Diseño de Sonrisa',
    category: 'Salud',
    benchmarkBrand: 'Tend Dental / Dentsply',
    iconConcept: 'geometric crystalline tooth facet emitting subtle clinical glow',
    lightingAesthetic: 'pristine high-key sterile daylight studio, frosted glass',
    typographyStyle: 'authoritative medical sans-serif',
    suggestedColors: ['#0284C7', '#0D9488', '#F8FAFC']
  },
  spa_botanico: {
    id: 'spa_botanico',
    name: 'Spa Botánico & Terapias Holísticas',
    category: 'Salud & Bienestar',
    benchmarkBrand: 'Aesop / Aman Spa',
    iconConcept: 'single continuous-line lotus petal with tranquil water droplet',
    lightingAesthetic: 'diffused soft warm candlelight and eucalyptus shadows',
    typographyStyle: 'modern organic humanist sans',
    suggestedColors: ['#16A34A', '#F59E0B', '#F0FDF4']
  },
  alta_joyeria: {
    id: 'alta_joyeria',
    name: 'Alta Joyería en Oro 18K & Diamantes',
    category: 'Lujo & Moda',
    benchmarkBrand: 'Cartier / Tiffany & Co.',
    iconConcept: 'brilliant cut diamond silhouette with interlocking royal initials',
    lightingAesthetic: 'dramatic black velvet pedestal with razor-sharp specular light sparkles',
    typographyStyle: 'regal Roman serif with high contrast',
    suggestedColors: ['#D4AF37', '#0F172A', '#FFFFFF']
  },
  detailing_automotriz: {
    id: 'detailing_automotriz',
    name: 'Detailing Automotriz & Paint Protection (PPF)',
    category: 'Automotriz',
    benchmarkBrand: 'Rupes / Chemical Guys Pro',
    iconConcept: 'aerodynamic speed turbine shield with chrome beveling',
    lightingAesthetic: 'hexagonal ceiling LED grid reflections on glossy mirror finish',
    typographyStyle: 'heavy italicized engineering sans',
    suggestedColors: ['#DC2626', '#1E293B', '#F8FAFC']
  },
  bufete_corporativo: {
    id: 'bufete_corporativo',
    name: 'Firma Jurídica & Asesoría Corporativa',
    category: 'Servicios Profesionales',
    benchmarkBrand: 'Baker McKenzie / Skadden',
    iconConcept: 'sovereign balanced architectural column with discreet scales',
    lightingAesthetic: 'executive mahogany boardroom with soft library lamp glow',
    typographyStyle: 'authoritative editorial corporate serif',
    suggestedColors: ['#1E3A8A', '#78350F', '#F8FAFC']
  },
  saas_inteligencia_artificial: {
    id: 'saas_inteligencia_artificial',
    name: 'SaaS de IA, Cloud & Data Analytics',
    category: 'Tecnología',
    benchmarkBrand: 'OpenAI / Databricks',
    iconConcept: 'quantum isometric hyper-cube with vibrant cyan neural nexus',
    lightingAesthetic: 'deep obsidian dark mode with subtle electric rim light',
    typographyStyle: 'technical geometric monospace-hybrid',
    suggestedColors: ['#00F5FF', '#0A0A1A', '#FF00FF']
  }
};

/**
 * Busca el sub-nicho más afín al contexto de la marca
 */
export function matchGranularSubniche(query: string): GranularSubnicheBenchmark {
  const q = (query || '').toLowerCase();
  for (const [key, item] of Object.entries(GRANULAR_SUBNICHES)) {
    if (q.includes(key) || q.includes(item.name.toLowerCase()) || q.includes(item.category.toLowerCase())) {
      return item;
    }
  }
  if (/cafe|café|tostad|barista/i.test(q)) return GRANULAR_SUBNICHES.cafe_especialidad;
  if (/burger|hamburgue|papas/i.test(q)) return GRANULAR_SUBNICHES.smash_burger;
  if (/sushi|japon|ramen/i.test(q)) return GRANULAR_SUBNICHES.sushi_omakase;
  if (/pan|dulce|pastel|bakery/i.test(q)) return GRANULAR_SUBNICHES.pasteleria_francesa;
  if (/dent|diente|odontol/i.test(q)) return GRANULAR_SUBNICHES.clinica_dental;
  if (/spa|masaje|facial|yoga/i.test(q)) return GRANULAR_SUBNICHES.spa_botanico;
  if (/joya|oro|diamante|anillo/i.test(q)) return GRANULAR_SUBNICHES.alta_joyeria;
  if (/auto|taller|carro|mecanic|detailing/i.test(q)) return GRANULAR_SUBNICHES.detailing_automotriz;
  if (/abogad|legal|ley|fiscal/i.test(q)) return GRANULAR_SUBNICHES.bufete_corporativo;
  return GRANULAR_SUBNICHES.saas_inteligencia_artificial;
}

/**
 * Re-pondera dinámicamente un prompt en caliente según el feedback del usuario
 */
export function applyPromptModifier(
  basePrompt: string, 
  modifier: 'more_minimalist' | 'more_luxury' | 'more_vibrant' | 'darker_contrast' | 'editorial_magazine'
): string {
  let cleaned = basePrompt.trim();
  switch (modifier) {
    case 'more_minimalist':
      return cleaned + ', extreme minimalism, pure negative space, razor-sharp clean contours, uncluttered, zero extraneous decoration, Swiss graphic design caliber';
    case 'more_luxury':
      return cleaned + ', luxury gold foil embossing accents, velvet matte textures, rich deep prestige tones, haute couture advertising standard';
    case 'more_vibrant':
      return cleaned + ', vibrant vivid energetic color saturation, punchy dramatic lighting, eye-catching commercial billboard contrast';
    case 'darker_contrast':
      return cleaned + ', deep obsidian black background, dramatic chiaroscuro rim lighting, high-contrast dark mode aesthetic';
    case 'editorial_magazine':
      return cleaned + ', Vogue and GQ commercial editorial layout, cohesive magazine advertising typography, impeccable art direction';
    default:
      return cleaned;
  }
}

export function generateOrchestratedPrompts(
  context: DynamicBrandContext,
  assetType: CreativeAssetType = 'logo'
): OrchestratedModelPrompts {
  const enriched = enrichBrandContext(context);
  const gemini = buildGeminiPrompt(enriched, assetType);
  const visualType = (assetType === 'flyer' || assetType === 'mockup') ? assetType : 'logo';
  const ideogram = buildIdeogramPrompt(enriched, visualType);
  const flux = buildFluxPrompt(enriched, visualType);

  return {
    gemini,
    ideogram,
    flux,
    taxonomy: enriched.taxonomy,
    benchmarkApplied: enriched.benchmark,
    generationMode: enriched.generationMode || 'auto',
    preferredEngine: enriched.preferredEngine || 'auto',
    timestamp: new Date().toISOString()
  };
}
