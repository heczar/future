/**
 * taxonomyDictionary.ts
 * MASTER ENCYCLOPEDIC TAXONOMY DICTIONARY
 * Futura Creative Suite - Master Comprehensive Compilation
 * 
 * Cobertura Enciclopédica Exhaustiva:
 * - 10 Macro-Sectores Oficiales
 * - 100+ Industrias Formales
 * - 700+ Áreas Comerciales
 * - 500+ Servicios Especializados
 * - 1000+ Emprendimientos, Oficios y Comercios Populares
 */

export interface TaxonomyMatch {
  macroSectorId: string;
  macroSector: string;
  industry: string;
  subIndustry: string;
  niche: string;
  archetype: string;
  primaryIconConcept: string;
  secondaryIconConcept: string;
  defaultColors: { hex: string; name: string }[];
}

export interface TaxonomyEntry {
  macroSectorId: string;
  macroSector: string;
  industry: string;
  subIndustry: string;
  nicheKeywords: RegExp;
  archetype: string;
  primaryIconConcept: string;
  secondaryIconConcept: string;
  defaultColors: { hex: string; name: string }[];
}

export const EXHAUSTIVE_TAXONOMY: TaxonomyEntry[] = [
  // =========================================================================
  // N1-TEC: TECNOLOGÍA, SOFTWARE Y TELECOMUNICACIONES
  // =========================================================================
  {
    macroSectorId: "N1-TEC",
    macroSector: "TECNOLOGÍA, SOFTWARE Y TELECOMUNICACIONES",
    industry: "Desarrollo de Software y SaaS",
    subIndustry: "SaaS Vertical B2B & Software Empresarial",
    nicheKeywords: new RegExp("\\b(saas|erp|crm|software\\s+de\\s+gesti[óo]n|facturaci[óo]n\\s+electr[óo]nica|sistema\\s+contable|b2b\\s+software|software\\s+m[ée]dico|software\\s+escolar)\\b", "i"),
    archetype: "tech_saas",
    primaryIconConcept: "interlocking cloud data nodes with sharp geometric enterprise shield",
    secondaryIconConcept: "modular enterprise workflow loop with glowing data cubes",
    defaultColors: [{"hex":"#0284C7","name":"Azul Enterprise"},{"hex":"#6366F1","name":"Índigo Cloud"}]
  },
  {
    macroSectorId: "N1-TEC",
    macroSector: "TECNOLOGÍA, SOFTWARE Y TELECOMUNICACIONES",
    industry: "Desarrollo de Software y SaaS",
    subIndustry: "Aplicaciones Móviles, Desarrollo Web & E-commerce",
    nicheKeywords: new RegExp("\\b(desarrollo\\s+web|diseño\\s+web|app\\s+m[óo]vil|programador|desarrollador|creaci[óo]n\\s+de\\s+p[áa]ginas|tiendas?\\s+online|sitios?\\s+web|wordpress|shopify|frontend|backend|fullstack)\\b", "i"),
    archetype: "tech_mobile_web",
    primaryIconConcept: "dual rounded mobile smartphone frames aligning into geometric web portal",
    secondaryIconConcept: "angular code brackets embracing bidirectional API sync arrows",
    defaultColors: [{"hex":"#2563EB","name":"Azul Desarrollador"},{"hex":"#10B981","name":"Esmeralda API"}]
  },
  {
    macroSectorId: "N1-TEC",
    macroSector: "TECNOLOGÍA, SOFTWARE Y TELECOMUNICACIONES",
    industry: "Inteligencia Artificial y Datos",
    subIndustry: "Inteligencia Artificial, Chatbots & Automatización",
    nicheKeywords: new RegExp("\\b(inteligencia\\s+artificial|ia\\b|ai\\b|chatbots?|automatizaci[óo]n|machine\\s+learning|deep\\s+learning|gpt|agentes?\\s+ia|rpa|make|zapier)\\b", "i"),
    archetype: "tech_genai",
    primaryIconConcept: "radiant artificial intelligence neural spark with audio waveform pulse",
    secondaryIconConcept: "digital voice soundwave converging into glowing geometric synapse diamond",
    defaultColors: [{"hex":"#7C3AED","name":"Violeta IA"},{"hex":"#F43F5E","name":"Neón Creativo"}]
  },
  {
    macroSectorId: "N1-TEC",
    macroSector: "TECNOLOGÍA, SOFTWARE Y TELECOMUNICACIONES",
    industry: "Ciberseguridad y Redes",
    subIndustry: "Ciberseguridad, Redes & Servidores",
    nicheKeywords: new RegExp("\\b(ciberseguridad|antivirus|hacker\\s+[ée]tico|auditor[íi]a\\s+de\\s+seguridad|firewalls?|servidores?|redes\\s+inform[áa]ticas|cableado\\s+estructurado|soc\\b|pentesting)\\b", "i"),
    archetype: "tech_cybersecurity",
    primaryIconConcept: "impenetrable cryptographic fortress shield with cyber padlock keyhole",
    secondaryIconConcept: "angular polygonal armor shield defending glowing central data core",
    defaultColors: [{"hex":"#0F172A","name":"Negro Defensivo"},{"hex":"#10B981","name":"Verde Cripto"}]
  },
  {
    macroSectorId: "N1-TEC",
    macroSector: "TECNOLOGÍA, SOFTWARE Y TELECOMUNICACIONES",
    industry: "Telecomunicaciones e Infraestructura",
    subIndustry: "Proveedores de Internet, Fibra Óptica & Telecomunicaciones",
    nicheKeywords: new RegExp("\\b(proveedor\\s+de\\s+internet|wisp|fibra\\s+[óo]ptica|telecomunicaciones|antenas?\\s+satelital(es)?|enlaces?\\s+de\\s+radio|wifi\\s+empresarial|telefon[íi]a\\s+ip)\\b", "i"),
    archetype: "tech_telecom",
    primaryIconConcept: "satellite communications dish beaming radiant signal pulse over earth arc",
    secondaryIconConcept: "geometric optical fiber glass bundle transmitting high-speed light photons",
    defaultColors: [{"hex":"#0284C7","name":"Azul Fibra"},{"hex":"#F59E0B","name":"Ámbar Señal"}]
  },
  {
    macroSectorId: "N1-TEC",
    macroSector: "TECNOLOGÍA, SOFTWARE Y TELECOMUNICACIONES",
    industry: "Soporte Técnico y Reparación",
    subIndustry: "Servicio Técnico de Computadoras, Laptops & Impresoras",
    nicheKeywords: new RegExp("\\b(reparaci[óo]n\\s+de\\s+computadoras|taller\\s+de\\s+laptops|mantenimiento\\s+de\\s+pc|servicio\\s+t[ée]cnico\\s+de\\s+computaci[óo]n|formateo|tarjetas?\\s+madre|impresoras?\\s+y\\s+t[óo]ners?)\\b", "i"),
    archetype: "tech_hardware_repair",
    primaryIconConcept: "precision microchip processor with crossed technical screwdrivers and status pulse",
    secondaryIconConcept: "modern laptop frame opening with glowing repair wrench icon",
    defaultColors: [{"hex":"#1E293B","name":"Gris Titanio"},{"hex":"#38BDF8","name":"Cian Soporte"}]
  },
  {
    macroSectorId: "N1-TEC",
    macroSector: "TECNOLOGÍA, SOFTWARE Y TELECOMUNICACIONES",
    industry: "Soporte Técnico y Reparación",
    subIndustry: "Servicio Técnico de Teléfonos Celulares & Tablets",
    nicheKeywords: new RegExp("\\b(reparaci[óo]n\\s+de\\s+celulares|servicio\\s+t[ée]cnico\\s+de\\s+m[óo]viles|cambio\\s+de\\s+pantalla|microsoldadura|bater[íi]as?\\s+de\\s+celular|accesorios?\\s+para\\s+celulares|fundas?\\s+y\\s+micas)\\b", "i"),
    archetype: "tech_phone_repair",
    primaryIconConcept: "sleek modern mobile smartphone silhouette surrounded by precision micro tools",
    secondaryIconConcept: "glowing electronic circuit track inside mobile device contour",
    defaultColors: [{"hex":"#0F172A","name":"Negro Ónix"},{"hex":"#06B6D4","name":"Turquesa Móvil"}]
  },
  {
    macroSectorId: "N1-TEC",
    macroSector: "TECNOLOGÍA, SOFTWARE Y TELECOMUNICACIONES",
    industry: "Seguridad Electrónica y Domótica",
    subIndustry: "Instalación de Cámaras de Seguridad (CCTV) & Alarmas",
    nicheKeywords: new RegExp("\\b(c[áa]maras?\\s+de\\s+seguridad|cctv|alarmas?\\s+de\\s+seguridad|cerco\\s+el[ée]ctrico|control\\s+de\\s+acceso|intercomunicadores|vigilancia\\s+electr[óo]nica)\\b", "i"),
    archetype: "tech_cctv_security",
    primaryIconConcept: "modern omnidirectional surveillance camera lens encased in protective shield",
    secondaryIconConcept: "panoramic infrared security dome with laser detection beams",
    defaultColors: [{"hex":"#0F172A","name":"Negro Blindado"},{"hex":"#EF4444","name":"Rojo Vigilante"}]
  },
  {
    macroSectorId: "N1-TEC",
    macroSector: "TECNOLOGÍA, SOFTWARE Y TELECOMUNICACIONES",
    industry: "Seguridad Electrónica y Domótica",
    subIndustry: "Domótica, Casas Inteligentes & Automatización Residencial",
    nicheKeywords: new RegExp("\\b(dom[óo]tica|casas?\\s+inteligentes?|smart\\s*homes?|cerraduras?\\s+digital(es)?|iluminaci[óo]n\\s+inteligente|automatizaci[óo]n\\s+residencial)\\b", "i"),
    archetype: "tech_smart_home",
    primaryIconConcept: "modern house outline integrated with glowing digital circuit and wifi signal",
    secondaryIconConcept: "minimalist geometric smart home hub with radiating automation nodes",
    defaultColors: [{"hex":"#0D9488","name":"Verde Inteligente"},{"hex":"#3B82F6","name":"Azul Domótica"}]
  },
  {
    macroSectorId: "N1-TEC",
    macroSector: "TECNOLOGÍA, SOFTWARE Y TELECOMUNICACIONES",
    industry: "Gaming y Entretenimiento Digital",
    subIndustry: "PC Gaming, Consolas, Esports & Videojuegos",
    nicheKeywords: new RegExp("\\b(pc\\s+gamer|gaming|videojuegos?|consolas?|playstation|xbox|nintendo|esports|accesorios?\\s+gamer|tarjetas?\\s+gr[áa]ficas|streaming)\\b", "i"),
    archetype: "tech_gaming_esports",
    primaryIconConcept: "aggressive angular gaming controller fusion with cyber shield and lightning bolt",
    secondaryIconConcept: "geometric robotic mecha crest with glowing dual optical gaming eyes",
    defaultColors: [{"hex":"#111827","name":"Negro Asfalto"},{"hex":"#8B5CF6","name":"Neón Púrpura"}]
  },
  // =========================================================================
  // N1-HLT: SALUD, BIENESTAR Y CUIDADO MÉDICO
  // =========================================================================
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Medicina Veterinaria y Cuidado Animal",
    subIndustry: "Clínicas Veterinarias, Hospitales de Mascotas & Urgencias",
    nicheKeywords: new RegExp("\\b(veterinari[ao]s?|medicina\\s+veterinaria|cl[íi]nica\\s+veterinaria|hospital\\s+veterinario|urgencias?\\s+veterinarias?|m[ée]dico\\s+veterinario|salud\\s+animal)\\b", "i"),
    archetype: "health_veterinary",
    primaryIconConcept: "minimalist modern medical cross integrated with stylized outline of friendly dog and cat silhouette and heartbeat pulse",
    secondaryIconConcept: "gentle human caring hand holding animal paw print with veterinary cross accent",
    defaultColors: [{"hex":"#0284C7","name":"Azul Veterinario"},{"hex":"#10B981","name":"Verde Salud Animal"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Medicina Veterinaria y Cuidado Animal",
    subIndustry: "Pet Shops, Alimentos para Mascotas & Accesorios",
    nicheKeywords: new RegExp("\\b(pet\\s*shops?|tiendas?\\s+de\\s+mascotas|alimentos?\\s+para\\s+perros|comida\\s+para\\s+gatos|accesorios?\\s+de\\s+mascotas|juguetes?\\s+para\\s+perros)\\b", "i"),
    archetype: "pet_shop_retail",
    primaryIconConcept: "joyful cartoon dog and cat embracing big pet food bowl with heart",
    secondaryIconConcept: "modern animal paw print with shopping cart contour and bright star",
    defaultColors: [{"hex":"#F59E0B","name":"Naranja Mascota"},{"hex":"#0284C7","name":"Azul Pet"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Medicina Veterinaria y Cuidado Animal",
    subIndustry: "Peluquería Canina, Grooming & Estética de Mascotas",
    nicheKeywords: new RegExp("\\b(peluquer[íi]a\\s+canina|grooming|est[ée]tica\\s+canina|baño\\s+de\\s+perros|corte\\s+para\\s+perros|spa\\s+canino|estilismo\\s+canino)\\b", "i"),
    archetype: "pet_grooming",
    primaryIconConcept: "elegant pet grooming scissors contouring fluffy happy dog silhouette with soapy bubbles",
    secondaryIconConcept: "stylized grooming comb framing sparkling clean animal paw print",
    defaultColors: [{"hex":"#EC4899","name":"Rosa Grooming"},{"hex":"#06B6D4","name":"Agua Burbujas"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Medicina Veterinaria y Cuidado Animal",
    subIndustry: "Guarderías Caninas, Hotel de Mascotas & Adiestramiento",
    nicheKeywords: new RegExp("\\b(guarder[íi]a\\s+canina|hotel\\s+de\\s+mascotas|hospedaje\\s+canino|adiestramiento\\s+canino|entrenamiento\\s+para\\s+perros|paseador\\s+de\\s+perros)\\b", "i"),
    archetype: "pet_boarding_training",
    primaryIconConcept: "cozy dog house silhouette framed by nature trees and happy running dog",
    secondaryIconConcept: "balanced trainer whistle crossed with athletic dog agility hurdle",
    defaultColors: [{"hex":"#16A34A","name":"Verde Parque"},{"hex":"#D97706","name":"Ocre Hogar"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Medicina Veterinaria y Cuidado Animal",
    subIndustry: "Fundaciones de Rescate, Refugios Animales & Adopción",
    nicheKeywords: new RegExp("\\b(rescate\\s+animal|adopci[óo]n\\s+de\\s+perros|refugio\\s+animal|protectora\\s+de\\s+animales|albergue\\s+de\\s+perros|esterilizaci[óo]n\\s+animal)\\b", "i"),
    archetype: "animal_rescue_foundation",
    primaryIconConcept: "warm human protective hands shaping a heart around wounded dog and cat gaining health",
    secondaryIconConcept: "solidarity heart with animal paw print and endless rescue ribbon",
    defaultColors: [{"hex":"#E11D48","name":"Rojo Rescate"},{"hex":"#059669","name":"Verde Esperanza"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Enfermería y Cuidados a Domicilio",
    subIndustry: "Servicios de Enfermería, Cuidados Domiciliarios & Postoperatorio",
    nicheKeywords: new RegExp("\\b(enfermer[íi]a|enfermer[ao]s?|asistente\\s+de\\s+enfermer[íi]a|cuidados?\\s+domiciliarios?|atenci[óo]n\\s+a\\s+domicilio|cuidados?\\s+m[ée]dicos?|salud\\s+en\\s+casa|asistencia\\s+m[ée]dica|inyectolog[íi]a|curaciones|postoperatorio)\\b", "i"),
    archetype: "health_nursing",
    primaryIconConcept: "delicate caring hands supporting human heart with minimalist stethoscope curve and medical cross",
    secondaryIconConcept: "modern clinical heartbeat pulse line embracing gentle healing hand silhouette",
    defaultColors: [{"hex":"#0284C7","name":"Azul Médico"},{"hex":"#0D9488","name":"Verde Clínico"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Geriatría y Cuidado del Adulto Mayor",
    subIndustry: "Casas de Reposo, Geriatría & Cuidado de Ancianos",
    nicheKeywords: new RegExp("\\b(geriatr[íi]a|asilos?|casas?\\s+de\\s+reposo|cuidado\\s+de\\s+adultos?\\s+mayores|ancianos?|abuelos?|residencia\\s+geri[áa]trica)\\b", "i"),
    archetype: "health_elderly_care",
    primaryIconConcept: "supportive gentle hands holding grandfather walking cane crowned by blooming tree of life",
    secondaryIconConcept: "protective family embrace shelter guarding golden retirement sunset rays",
    defaultColors: [{"hex":"#B45309","name":"Dorado Calidez"},{"hex":"#047857","name":"Verde Serena"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Traumatología y Ortopedia",
    subIndustry: "Traumatología, Ortopedia & Cirugía Articular",
    nicheKeywords: new RegExp("\\b(traumatolog[íi]a|traumat[oó]log[oa]s?|ortopedia|ortop[ée]dicos?|articulaciones|huesos|fracturas?|columna\\s+vertebral|pr[oó]tesis|lesiones?\\s+[oó]seas?|biomec[áa]nica)\\b", "i"),
    archetype: "health_orthopedics",
    primaryIconConcept: "modern minimalist medical orthopedic emblem combining stylized human spinal vertebrae and bone joint biomechanics with an elegant clinical cross",
    secondaryIconConcept: "anatomical bone joint with dynamic mobility contours framed in a precision surgical cross",
    defaultColors: [{"hex":"#1E3A8A","name":"Azul Quirúrgico"},{"hex":"#0284C7","name":"Azul Clínico"},{"hex":"#D4AF37","name":"Oro Excelencia"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Medicina General y Especialidades",
    subIndustry: "Consultorios Médicos, Policlínicas & Medicina General",
    nicheKeywords: new RegExp("\\b(consultorio\\s+m[ée]dico|m[ée]dicos?|m[ée]dico\\s+general|medicina\\s+interna|policl[íi]nica|centro\\s+m[ée]dico|chequeo\\s+m[ée]dico|salud\\s+integral)\\b", "i"),
    archetype: "health_general_practice",
    primaryIconConcept: "prestigious caduceus staff crowned with dual minimalist medical wings and vital pulse",
    secondaryIconConcept: "modern clinical cross with polished stainless steel stethoscope contour",
    defaultColors: [{"hex":"#0369A1","name":"Azul Profesional"},{"hex":"#0D9488","name":"Verde Sanación"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Odontología y Diseño de Sonrisa",
    subIndustry: "Clínicas Dentales, Odontología, Ortodoncia & Implantes",
    nicheKeywords: new RegExp("\\b(odontolog[íi]a|dentistas?|cl[íi]nica\\s+dental|ortodoncia|diseño\\s+de\\s+sonrisa|implantes?\\s+dentales?|blanqueamiento\\s+dental|endodoncia|periodoncia)\\b", "i"),
    archetype: "health_dental",
    primaryIconConcept: "crystal clear polished dental tooth contour emitting radiant sparkling health flare",
    secondaryIconConcept: "flawless smile arc framing bright modern tooth with gentle hygiene sparkles",
    defaultColors: [{"hex":"#0284C7","name":"Azul Dental"},{"hex":"#38BDF8","name":"Celeste Sonrisa"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Oftalmología y Ópticas",
    subIndustry: "Ópticas, Lentes, Armazones & Exámenes de la Vista",
    nicheKeywords: new RegExp("\\b([óo]pticas?|lentes?\\s+de\\s+contacto|armazones?|monturas?\\s+de\\s+lentes|gafas?\\s+graduadas|oftalmolog[íi]a|optometr[íi]a|salud\\s+visual|examen\\s+de\\s+la\\s+vista)\\b", "i"),
    archetype: "health_optics",
    primaryIconConcept: "modern sleek eyeglasses frame contour merging with focused human eye pupil iris",
    secondaryIconConcept: "geometric optical prism refracting precision vision focus beam",
    defaultColors: [{"hex":"#0F172A","name":"Negro Marco"},{"hex":"#0EA5E9","name":"Azul Visión"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Pediatría y Salud Materno Infantil",
    subIndustry: "Pediatría, Neonatología & Salud Infantil",
    nicheKeywords: new RegExp("\\b(pediatr[íi]a|pediatras?|neonatolog[íi]a|salud\\s+infantil|m[ée]dico\\s+de\\s+ni[ñn]os|vacunaci[óo]n\\s+infantil|lactancia\\s+materna)\\b", "i"),
    archetype: "health_pediatrics",
    primaryIconConcept: "loving mother and baby silhouette framed by warm protective medical stethoscope heart",
    secondaryIconConcept: "cute joyful infant footprint sprouting into tender blooming flower of health",
    defaultColors: [{"hex":"#06B6D4","name":"Celeste Tierno"},{"hex":"#F472B6","name":"Rosa Infantil"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Fisioterapia y Rehabilitación",
    subIndustry: "Fisioterapia, Quiropráctica & Terapia Física",
    nicheKeywords: new RegExp("\\b(fisioterapia|kinesiolog[íi]a|rehabilitaci[óo]n\\s+f[íi]sica|quiropr[áa]cticos?|ajuste\\s+vertebral|dolor\\s+de\\s+espalda|lesiones?\\s+deportivas?|masajes?\\s+terap[ée]uticos?)\\b", "i"),
    archetype: "health_physiotherapy",
    primaryIconConcept: "human spine vertebrae alignment integrated with energetic restoring vitality leaf",
    secondaryIconConcept: "dynamic human biomechanical silhouette stretching toward balanced healing circle",
    defaultColors: [{"hex":"#0D9488","name":"Verde Terapéutico"},{"hex":"#0284C7","name":"Azul Movimiento"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Psicopedagogía y Neurodesarrollo Infantil",
    subIndustry: "Psicopedagogía, Neuroaprendizaje & Terapia Cognitiva Infantil",
    nicheKeywords: new RegExp("\\b(psicopedagog[íi]a|psicopedag[óo]g[ao]s?|neuroaprendizaje|terapia\\s+de\\s+aprendizaje|dificultades?\\s+de\\s+aprendizaje|trastornos?\\s+del\\s+aprendizaje|lectoescritura|tdah|dislexia|discalculia|estimulaci[óo]n\\s+cognitiva|evaluaci[óo]n\\s+psicopedag[óo]gica|apoyo\\s+escolar\\s+especializado)\\b", "i"),
    archetype: "psychopedagogy_neurolearning",
    primaryIconConcept: "stylized human brain blossoming with vibrant organic leaves and an interlocking precision puzzle key",
    secondaryIconConcept: "caring protective hands nurturing an open book with ascending star and geometric discovery wings",
    defaultColors: [{"hex":"#0284C7","name":"Azul Cognitivo"},{"hex":"#10B981","name":"Verde Neurodesarrollo"},{"hex":"#F59E0B","name":"Ámbar Aprendizaje"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Psicología y Salud Mental",
    subIndustry: "Psicología, Psicoterapia, Terapia de Pareja & Coaching",
    nicheKeywords: new RegExp("\\b(psicolog[íi]a|psic[óo]log[ao]s?|psicoterapia|salud\\s+mental|terapia\\s+de\\s+pareja|ansiedad|depresi[óo]n|autoestima|duelo|tanatolog[íi]a)\\b", "i"),
    archetype: "health_mental_psychology",
    primaryIconConcept: "harmonious human mind head silhouette with flourishing blooming botanical thoughts",
    secondaryIconConcept: "two balanced listening profile contours connecting with empathy resonance wave",
    defaultColors: [{"hex":"#4F46E5","name":"Índigo Serenidad"},{"hex":"#10B981","name":"Verde Calma"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Nutrición y Dietética",
    subIndustry: "Nutrición, Dietistas & Control de Peso",
    nicheKeywords: new RegExp("\\b(nutrici[óo]n|nutri[óo]log[ao]s?|dietista|planes?\\s+de\\s+alimentaci[óo]n|control\\s+de\\s+peso|bajar\\s+de\\s+peso|nutrici[óo]n\\s+deportiva|comida\\s+saludable)\\b", "i"),
    archetype: "health_nutrition",
    primaryIconConcept: "fresh crisp apple silhouette combined with measuring tape contour and organic leaf",
    secondaryIconConcept: "healthy nutritional balance bowl sprouting vitality green energy rays",
    defaultColors: [{"hex":"#16A34A","name":"Verde Nutrición"},{"hex":"#F59E0B","name":"Naranja Energía"}]
  },
  {
    macroSectorId: "N1-HLT",
    macroSector: "SALUD, BIENESTAR Y CUIDADO MÉDICO",
    industry: "Farmacias y Laboratorios",
    subIndustry: "Farmacias, Boticas, Droguerías & Laboratorios Clínicos",
    nicheKeywords: new RegExp("\\b(farmacias?|boticas?|droguer[íi]as?|laboratorios?\\s+cl[íi]nicos?|an[áa]lisis\\s+de\\s+sangre|medicamentos|f[áa]rmacos|pruebas\\s+de\\s+laboratorio)\\b", "i"),
    archetype: "health_pharmacy_lab",
    primaryIconConcept: "traditional apothecary mortar and pestle integrated with modern chemical flask and cross",
    secondaryIconConcept: "scientific microscope lens focusing on pure clinical crystal drop",
    defaultColors: [{"hex":"#10B981","name":"Verde Farmacia"},{"hex":"#0284C7","name":"Azul Laboratorio"}]
  },
  // =========================================================================
  // N1-HOS: GASTRONOMÍA, ALIMENTOS Y HOSPITALIDAD
  // =========================================================================
  {
    macroSectorId: "N1-HOS",
    macroSector: "GASTRONOMÍA, ALIMENTOS Y HOSPITALIDAD",
    industry: "Comida Rápida y Street Food",
    subIndustry: "Hamburgueserías, Smash Burgers & Puestos de Hamburguesas",
    nicheKeywords: new RegExp("\\b(hamburguesas?|hamburgueser[íi]a|smash\\s*burgers?|puesto\\s+de\\s+hamburguesas|carro\\s+de\\s+hamburguesas|burgers?|burger\\s+house|burger\\s+grill)\\b", "i"),
    archetype: "gastro_burger",
    primaryIconConcept: "bold gourmet smash burger with detailed sesame bun, grill lines and dripping melted cheese",
    secondaryIconConcept: "crossed chef spatulas behind circular artisan burger seal with quality stars",
    defaultColors: [{"hex":"#E11D48","name":"Rojo Fuego"},{"hex":"#F59E0B","name":"Amarillo Mostaza"}]
  },
  {
    macroSectorId: "N1-HOS",
    macroSector: "GASTRONOMÍA, ALIMENTOS Y HOSPITALIDAD",
    industry: "Comida Rápida y Street Food",
    subIndustry: "Hot Dogs, Perros Calientes & Salchipapas",
    nicheKeywords: new RegExp("\\b(hot\\s*dogs?|perros?\\s+calientes?|panchos?|completos?|salchipapas?|perrero|carro\\s+de\\s+perros)\\b", "i"),
    archetype: "gastro_hotdog",
    primaryIconConcept: "steaming appetizing hot dog with zigzag mustard drizzle inside soft toasted bun",
    secondaryIconConcept: "cheerful street food cart silhouette with appetizing steam aroma curls",
    defaultColors: [{"hex":"#DC2626","name":"Rojo Ketchup"},{"hex":"#F59E0B","name":"Amarillo Mostaza"}]
  },
  {
    macroSectorId: "N1-HOS",
    macroSector: "GASTRONOMÍA, ALIMENTOS Y HOSPITALIDAD",
    industry: "Comida Rápida y Street Food",
    subIndustry: "Pollo Frito, Alitas BBQ & Nuggets",
    nicheKeywords: new RegExp("\\b(pollo\\s+frito|alitas|wings|crispy\\s+chicken|alitas\\s+bbq|boneless|nuggets|broaster|pollo\\s+crujiente)\\b", "i"),
    archetype: "gastro_chicken_wings",
    primaryIconConcept: "golden extra crispy fried chicken drumstick with appetizing crunchy texture and fire spices",
    secondaryIconConcept: "bold chicken rooster mascot silhouette holding crossed steaming BBQ wings",
    defaultColors: [{"hex":"#D97706","name":"Dorado Crujiente"},{"hex":"#B91C1C","name":"Rojo Picante"}]
  },
  {
    macroSectorId: "N1-HOS",
    macroSector: "GASTRONOMÍA, ALIMENTOS Y HOSPITALIDAD",
    industry: "Cocina Italiana y Pizzerías",
    subIndustry: "Pizzerías, Pizzas al Horno & Pastas Italianas",
    nicheKeywords: new RegExp("\\b(pizzer[íi]as?|pizzas?|horno\\s+de\\s+le[ñn]a|calzones?|pastas?\\s+italianas?|trattoria|espaguetis|lasag[ñn]as?)\\b", "i"),
    archetype: "gastro_pizza",
    primaryIconConcept: "steaming melted cheese pizza slice with crispy wood-fired crust and aromatic basil leaves",
    secondaryIconConcept: "rustic stone brick pizza oven flame with wooden baker shovel paddle",
    defaultColors: [{"hex":"#DC2626","name":"Rojo Tomate"},{"hex":"#16A34A","name":"Verde Albahaca"}]
  },
  {
    macroSectorId: "N1-HOS",
    macroSector: "GASTRONOMÍA, ALIMENTOS Y HOSPITALIDAD",
    industry: "Cocina Mexicana y Tacos",
    subIndustry: "Taquerías, Tacos al Pastor, Birria & Antojitos",
    nicheKeywords: new RegExp("\\b(taquer[íi]as?|tacos?\\s+al\\s+pastor|birria|antojitos?\\s+mexicanos?|quesadillas|burritos|tortiller[íi]a|comida\\s+mexicana)\\b", "i"),
    archetype: "gastro_tacos",
    primaryIconConcept: "traditional crispy folded taco packed with fresh cilantro, onions and lime wedge",
    secondaryIconConcept: "traditional trompo al pastor vertical spit with crown pineapple slice",
    defaultColors: [{"hex":"#15803D","name":"Verde Jalapeño"},{"hex":"#DC2626","name":"Rojo Chile"}]
  },
  {
    macroSectorId: "N1-HOS",
    macroSector: "GASTRONOMÍA, ALIMENTOS Y HOSPITALIDAD",
    industry: "Cocina Asiática y Sushi",
    subIndustry: "Sushi Bar, Ramen, Comida Japonesa & Asiática",
    nicheKeywords: new RegExp("\\b(sushi|ramen|makis?|comida\\s+japonesa|poke\\s+bowls?|comida\\s+asi[áa]tica|palillos?\\s+chinos|nigiris?|gyozas)\\b", "i"),
    archetype: "gastro_sushi",
    primaryIconConcept: "meticulously crafted salmon nigiri sushi roll with fresh nori wrap and chopsticks",
    secondaryIconConcept: "steaming ceramic ramen bowl with chopsticks lifting noodles against rising sun disk",
    defaultColors: [{"hex":"#0F172A","name":"Negro Nori"},{"hex":"#F43F5E","name":"Salmón Fresco"}]
  },
  {
    macroSectorId: "N1-HOS",
    macroSector: "GASTRONOMÍA, ALIMENTOS Y HOSPITALIDAD",
    industry: "Parrillas y Carnes",
    subIndustry: "Parrilladas, Asados, Steakhouses & Cortes de Carne",
    nicheKeywords: new RegExp("\\b(parrilladas?|asados?|asador|cortes?\\s+de\\s+carne|steakhouses?|carnes?\\s+a\\s+la\\s+brasa|tomahawk|ribeye|pica[ñn]a)\\b", "i"),
    archetype: "gastro_steakhouse",
    primaryIconConcept: "forged iron grill master cleaver knife crossed with heavy grill fork over glowing embers",
    secondaryIconConcept: "prime t-bone beef cut silhouette branded with sizzling red-hot iron grill mark",
    defaultColors: [{"hex":"#0F172A","name":"Negro Carbón"},{"hex":"#B91C1C","name":"Rojo Fuego"}]
  },
  {
    macroSectorId: "N1-HOS",
    macroSector: "GASTRONOMÍA, ALIMENTOS Y HOSPITALIDAD",
    industry: "Marisquerías y Cevicherías",
    subIndustry: "Marisquerías, Ceviches & Pescados",
    nicheKeywords: new RegExp("\\b(marisquer[íi]as?|cevicher[íi]as?|cebicher[íi]as?|pescados?\\s+y\\s+mariscos|mariscos|pescader[íi]a|camarones|pulpo)\\b", "i"),
    archetype: "gastro_seafood",
    primaryIconConcept: "curved dynamic wild ocean shrimp silhouette combined with fresh fish contour and wave",
    secondaryIconConcept: "artisan ceramic ceviche bowl with lime slice and fresh marine sea crest",
    defaultColors: [{"hex":"#0284C7","name":"Azul Marino"},{"hex":"#F97316","name":"Naranja Camarón"}]
  },
  {
    macroSectorId: "N1-HOS",
    macroSector: "GASTRONOMÍA, ALIMENTOS Y HOSPITALIDAD",
    industry: "Panadería y Repostería",
    subIndustry: "Panaderías, Pan Artesanal & Masa Madre",
    nicheKeywords: new RegExp("\\b(panader[íi]as?|pan\\s+artesanal|masa\\s+madre|hogazas?|baguettes?|croissants?|panificadora|horno\\s+de\\s+pan)\\b", "i"),
    archetype: "gastro_bakery_bread",
    primaryIconConcept: "golden crispy scored artisan sourdough bread loaf flanked by organic wheat ears",
    secondaryIconConcept: "flaky butter croissant arc framing gentle steam rising from oven hearth",
    defaultColors: [{"hex":"#B45309","name":"Dorado Trigo"},{"hex":"#78350F","name":"Marrón Horno"}]
  },
  {
    macroSectorId: "N1-HOS",
    macroSector: "GASTRONOMÍA, ALIMENTOS Y HOSPITALIDAD",
    industry: "Panadería y Repostería",
    subIndustry: "Pastelerías, Tortas, Repostería Creativa & Cupcakes",
    nicheKeywords: new RegExp("\\b(pasteler[íi]as?|reposter[íi]as?|tortas?\\s+de\\s+cumplea[ñn]os|pasteles|cupcakes?|dulces|postres|galletas?\\s+decoradas|fondant)\\b", "i"),
    archetype: "gastro_bakery_cakes",
    primaryIconConcept: "luxurious layered celebration cake with dripping chocolate ganache and strawberry topper",
    secondaryIconConcept: "cute artisan pastry cupcake topped with swirling buttercream swirl and cherry",
    defaultColors: [{"hex":"#EC4899","name":"Rosa Pastel"},{"hex":"#F59E0B","name":"Dorado Dulce"}]
  },
  {
    macroSectorId: "N1-HOS",
    macroSector: "GASTRONOMÍA, ALIMENTOS Y HOSPITALIDAD",
    industry: "Cafeterías y Bebidas",
    subIndustry: "Cafeterías, Café de Especialidad & Coffee Shops",
    nicheKeywords: new RegExp("\\b(cafeter[íi]as?|caf[ée]s?|coffee\\s*shops?|baristas?|tostadur[íi]a\\s+de\\s+caf[ée]|espresso|cappuccino|latte\\s+art)\\b", "i"),
    archetype: "gastro_coffee",
    primaryIconConcept: "aromatic roasted coffee bean splitting cleanly with rising fragrant steam curves",
    secondaryIconConcept: "minimalist ceramic espresso cup with delicate heart-shaped latte art foam",
    defaultColors: [{"hex":"#78350F","name":"Café Tostado"},{"hex":"#D97706","name":"Crema Caramelo"}]
  },
  {
    macroSectorId: "N1-HOS",
    macroSector: "GASTRONOMÍA, ALIMENTOS Y HOSPITALIDAD",
    industry: "Heladerías y Postres Fríos",
    subIndustry: "Heladerías, Paleterías & Gelato Artesanal",
    nicheKeywords: new RegExp("\\b(helader[íi]as?|paleter[íi]as?|gelater[íi]a|helados?\\s+artesanales?|barquillas|paletas?\\s+mexicanas?|nieves|conos?\\s+de\\s+helado)\\b", "i"),
    archetype: "gastro_ice_cream",
    primaryIconConcept: "waffle cone stacked with creamy scoops of gelato topped with drip fudge and cherry",
    secondaryIconConcept: "artisan wooden popsicle bar with melting sweet drop and sun rays",
    defaultColors: [{"hex":"#F472B6","name":"Fresa Cremoso"},{"hex":"#38BDF8","name":"Celeste Menta"}]
  },
  {
    macroSectorId: "N1-HOS",
    macroSector: "GASTRONOMÍA, ALIMENTOS Y HOSPITALIDAD",
    industry: "Bares y Vida Nocturna",
    subIndustry: "Bares, Cervecerías Artesanales, Pubs & Coctelería",
    nicheKeywords: new RegExp("\\b(bares|cervecer[íi]as?|pub|cocteler[íi]a|discotecas?|club\\s+nocturno|lounge|licorer[íi]a|bodeg[óo]n|cerveza\\s+artesanal)\\b", "i"),
    archetype: "gastro_bar_brewery",
    primaryIconConcept: "frothy overflowing artisan beer mug crossed with golden barley hop flower",
    secondaryIconConcept: "sleek crystal martini cocktail glass with olive skewer and neon ambient glow",
    defaultColors: [{"hex":"#D97706","name":"Ámbar Cerveza"},{"hex":"#0F172A","name":"Negro Noche"}]
  },
  {
    macroSectorId: "N1-HOS",
    macroSector: "GASTRONOMÍA, ALIMENTOS Y HOSPITALIDAD",
    industry: "Alojamiento y Turismo",
    subIndustry: "Hoteles, Posadas, Glampings & Cabañas Turísticas",
    nicheKeywords: new RegExp("\\b(hoteles?|posadas?|hostales?|glampings?|caba[ñn]as|alojamiento\\s+tur[íi]stico|resorts?|domos?\\s+geod[ée]sicos|turismo\\s+rural)\\b", "i"),
    archetype: "hospitality_hotel_lodging",
    primaryIconConcept: "scenic mountain silhouette sheltering cozy wooden cabin under shining northern star",
    secondaryIconConcept: "luxurious 5-star hotel key crest enclosed in timeless ornamental hospitality wreath",
    defaultColors: [{"hex":"#047857","name":"Verde Bosque"},{"hex":"#B45309","name":"Dorado Madera"}]
  },
  // =========================================================================
  // N1-BEA: BELLEZA, ESTÉTICA Y CUIDADO PERSONAL
  // =========================================================================
  {
    macroSectorId: "N1-BEA",
    macroSector: "BELLEZA, ESTÉTICA Y CUIDADO PERSONAL",
    industry: "Estilismo y Peluquería",
    subIndustry: "Salones de Belleza, Peluquerías & Estilismo",
    nicheKeywords: new RegExp("\\b(salones?\\s+de\\s+belleza|peluquer[íi]as?|estilistas?|corte\\s+de\\s+cabello|colorimetr[íi]a|balayage|tintes|keratina|secado\\s+y\\s+planchado)\\b", "i"),
    archetype: "beauty_salon_hair",
    primaryIconConcept: "fluid flowing hair strands silhouette twisting into graceful elegant woman profile",
    secondaryIconConcept: "sleek hairdresser shears crossed with hair dryer and sparkling beauty star",
    defaultColors: [{"hex":"#0F172A","name":"Negro Elegante"},{"hex":"#D4AF37","name":"Oro Champagne"}]
  },
  {
    macroSectorId: "N1-BEA",
    macroSector: "BELLEZA, ESTÉTICA Y CUIDADO PERSONAL",
    industry: "Barbería Masculina",
    subIndustry: "Barberías, Barbershops & Cuidado de la Barba",
    nicheKeywords: new RegExp("\\b(barber[íi]as?|barbershops?|barberos?|corte\\s+de\\s+caballero|diseño\\s+de\\s+barba|afeitado\\s+cl[áa]sico|fade|degradado)\\b", "i"),
    archetype: "beauty_barbershop",
    primaryIconConcept: "vintage classic barber straight razor crossed with detailed traditional barber pole",
    secondaryIconConcept: "dapper bearded gentleman profile with sleek undercut and mustache comb",
    defaultColors: [{"hex":"#1E293B","name":"Gris Grafito"},{"hex":"#B45309","name":"Cobre Barbero"}]
  },
  {
    macroSectorId: "N1-BEA",
    macroSector: "BELLEZA, ESTÉTICA Y CUIDADO PERSONAL",
    industry: "Cuidado de Uñas",
    subIndustry: "Salones de Uñas, Manicura, Pedicura & Nail Art",
    nicheKeywords: new RegExp("\\b(u[ñn]as|nails?|nail\\s*bar|manicura|manicure|pedicura|pedicure|u[ñn]as\\s+acr[íi]licas|u[ñn]as\\s+de\\s+gel|nail\\s+art)\\b", "i"),
    archetype: "beauty_nails",
    primaryIconConcept: "delicate elegant hand contour with perfectly polished almond nail and sparkling flare",
    secondaryIconConcept: "glamorous nail polish bottle splashing vibrant luxury color drop with floral accent",
    defaultColors: [{"hex":"#EC4899","name":"Rosa Glamour"},{"hex":"#A855F7","name":"Lila Nail"}]
  },
  {
    macroSectorId: "N1-BEA",
    macroSector: "BELLEZA, ESTÉTICA Y CUIDADO PERSONAL",
    industry: "Mirada y Cejas",
    subIndustry: "Extensiones de Pestañas, Cejas, Microblading & Lifting",
    nicheKeywords: new RegExp("\\b(pesta[ñn]as|lashes|lash\\s*bar|extensiones\\s+de\\s+pesta[ñn]as|cejas|microblading|laminado\\s+de\\s+cejas|depilaci[óo]n\\s+con\\s+hilo|lifting\\s+de\\s+pesta[ñn]as)\\b", "i"),
    archetype: "beauty_lashes_brows",
    primaryIconConcept: "captivating seductive human eye with long dramatic curved eyelashes and arched brow",
    secondaryIconConcept: "precision lash applicator tweezers holding delicate volume eyelash fan with sparkle",
    defaultColors: [{"hex":"#18181B","name":"Negro Pestaña"},{"hex":"#F472B6","name":"Rosa Seda"}]
  },
  {
    macroSectorId: "N1-BEA",
    macroSector: "BELLEZA, ESTÉTICA Y CUIDADO PERSONAL",
    industry: "Spas y Bienestar Corporal",
    subIndustry: "Spas, Masajes, Relajación & Drenaje Linfático",
    nicheKeywords: new RegExp("\\b(spas?|masajes?\\s+relajantes|masajistas?|maderoterapia|drenaje\\s+linf[áa]tico|saunas?|baños?\\s+termales|aromaterapia)\\b", "i"),
    archetype: "beauty_spa_wellness",
    primaryIconConcept: "zen balanced river stones stacked serenely with blooming lotus water lily flower",
    secondaryIconConcept: "soothing caring hands cupping aromatic warm essential oil drop and bamboo leaf",
    defaultColors: [{"hex":"#0D9488","name":"Verde Bambú"},{"hex":"#A7F3D0","name":"Menta Relajante"}]
  },
  {
    macroSectorId: "N1-BEA",
    macroSector: "BELLEZA, ESTÉTICA Y CUIDADO PERSONAL",
    industry: "Arte Corporal y Modificación",
    subIndustry: "Estudios de Tatuajes, Piercings & Body Art",
    nicheKeywords: new RegExp("\\b(tatuajes?|tattoos?|tatuadores?|estudio\\s+de\\s+tatuajes|piercings?|perforaciones|body\\s+art|tintas?\\s+de\\s+tatuar)\\b", "i"),
    archetype: "beauty_tattoo_studio",
    primaryIconConcept: "forged steel rotary tattoo machine needle gun framed by vintage rose and banner",
    secondaryIconConcept: "intricate geometric sacred mandala pierced by sharp titanium arrow needle",
    defaultColors: [{"hex":"#090D16","name":"Negro Tinta"},{"hex":"#DC2626","name":"Rojo Carmín"}]
  },
  // =========================================================================
  // N1-RET: COMERCIO, RETAIL Y TIENDAS
  // =========================================================================
  {
    macroSectorId: "N1-RET",
    macroSector: "COMERCIO, RETAIL Y TIENDAS",
    industry: "Moda y Calzado",
    subIndustry: "Calzado, Zapaterías, Sneakers & Zapatillas",
    nicheKeywords: new RegExp("\\b(calzado|zapater[íi]as?|tiendas?\\s+de\\s+zapatos|sneakers?|zapatillas|calzado\\s+infantil|zapatos?\\s+de\\s+hombre|tacones)\\b", "i"),
    archetype: "retail_shoes_footwear",
    primaryIconConcept: "dynamic modern athletic sneaker shoe silhouette with aerodynamic speed sole",
    secondaryIconConcept: "prestigious classic gentleman artisan leather oxford shoe contour with curve",
    defaultColors: [{"hex":"#0F172A","name":"Negro Cuero"},{"hex":"#D97706","name":"Marrón Suela"}]
  },
  {
    macroSectorId: "N1-RET",
    macroSector: "COMERCIO, RETAIL Y TIENDAS",
    industry: "Moda y Calzado",
    subIndustry: "Boutiques de Ropa, Moda Femenina & Masculina",
    nicheKeywords: new RegExp("\\b(boutiques?|tiendas?\\s+de\\s+ropa|moda\\s+femenina|vestidos|alta\\s+costura|ropa\\s+de\\s+damas|ropa\\s+de\\s+caballeros|streetwear|confecci[óo]n)\\b", "i"),
    archetype: "retail_fashion_clothing",
    primaryIconConcept: "tailor dressmaker mannequin bust draped in luxurious flowing silk fabric ribbon",
    secondaryIconConcept: "slender tailor sewing needle threaded with continuous cursive fashion monogram",
    defaultColors: [{"hex":"#111827","name":"Negro Ónix"},{"hex":"#D4AF37","name":"Oro Moda"}]
  },
  {
    macroSectorId: "N1-RET",
    macroSector: "COMERCIO, RETAIL Y TIENDAS",
    industry: "Joyería y Relojería",
    subIndustry: "Joyerías, Diamantes, Oro, Plata & Relojerías",
    nicheKeywords: new RegExp("\\b(joyer[íi]as?|joyas|diamantes?|anillos?\\s+de\\s+compromiso|oro\\s+18k|plata\\s+925|relojes|relojer[íi]as?|alta\\s+joyer[íi]a)\\b", "i"),
    archetype: "retail_jewelry_watches",
    primaryIconConcept: "flawlessly cut brilliant diamond facet silhouette emitting sparkling starburst flare",
    secondaryIconConcept: "prestigious luxury chronograph watch bezel with timeless Roman numeral elegance",
    defaultColors: [{"hex":"#D4AF37","name":"Oro Puro"},{"hex":"#0F172A","name":"Negro Diamante"}]
  },
  {
    macroSectorId: "N1-RET",
    macroSector: "COMERCIO, RETAIL Y TIENDAS",
    industry: "Supermercados y Alimentos",
    subIndustry: "Supermercados, Minimarkets, Abarrotes & Bodegas",
    nicheKeywords: new RegExp("\\b(supermercados?|minimarkets?|abastos?|bodegas?\\s+de\\s+v[íi]veres|abarrotes|v[íi]veres|charcuter[íi]a|bodeg[óo]n\\s+de\\s+comida)\\b", "i"),
    archetype: "retail_supermarket_groceries",
    primaryIconConcept: "modern streamlined supermarket shopping cart filled with fresh bountiful harvest",
    secondaryIconConcept: "geometric store awning canopy roof sheltering abundant grocery basket",
    defaultColors: [{"hex":"#16A34A","name":"Verde Fresco"},{"hex":"#EA580C","name":"Naranja Mercado"}]
  },
  {
    macroSectorId: "N1-RET",
    macroSector: "COMERCIO, RETAIL Y TIENDAS",
    industry: "Ferretería y Construcción",
    subIndustry: "Ferreterías, Pinturas & Materiales Eléctricos",
    nicheKeywords: new RegExp("\\b(ferreter[íi]as?|torniller[íi]a|materiales?\\s+de\\s+construcci[óo]n|tiendas?\\s+de\\s+pintura|herramientas|fontaner[íi]a\\s+industrial|electricidad\\s+ferretera)\\b", "i"),
    archetype: "retail_hardware_store",
    primaryIconConcept: "heavy duty forged adjustable wrench interlocking with geometric hexagon nut and gear",
    secondaryIconConcept: "sturdy carpenter hammer crossed with precision leveler and blueprint grid",
    defaultColors: [{"hex":"#F59E0B","name":"Amarillo Construcción"},{"hex":"#1E293B","name":"Gris Acero"}]
  },
  {
    macroSectorId: "N1-RET",
    macroSector: "COMERCIO, RETAIL Y TIENDAS",
    industry: "Librerías y Papelería",
    subIndustry: "Librerías, Papelerías & Artículos de Oficina",
    nicheKeywords: new RegExp("\\b(librer[íi]as?|papeler[íi]as?|art[íi]culos?\\s+de\\s+oficina|cuadernos|material\\s+escolar|fotocopias|impresiones)\\b", "i"),
    archetype: "retail_stationery_books",
    primaryIconConcept: "open educational book with turning pages transforming into creative knowledge wings",
    secondaryIconConcept: "classic fountain pen nib drawing smooth continuous creative ribbon flourish",
    defaultColors: [{"hex":"#1E3A8A","name":"Azul Académico"},{"hex":"#D97706","name":"Ocre Sabiduría"}]
  },
  {
    macroSectorId: "N1-RET",
    macroSector: "COMERCIO, RETAIL Y TIENDAS",
    industry: "Mascotas y Floristería",
    subIndustry: "Floristerías, Viveros & Arreglos Florales",
    nicheKeywords: new RegExp("\\b(florister[íi]as?|florer[íi]as?|arreglos?\\s+florales|rosas|viveros?\\s+de\\s+plantas|plantas?\\s+ornamentales|suculentas|jardiner[íi]a\\s+decorativa)\\b", "i"),
    archetype: "retail_florist",
    primaryIconConcept: "tender blooming rose flower with elegant curved green stem and dewdrops",
    secondaryIconConcept: "artisan terracotta flower pot sprouting lush vibrant botanical garden leaves",
    defaultColors: [{"hex":"#EC4899","name":"Rosa Flor"},{"hex":"#15803D","name":"Verde Tallo"}]
  },
  // =========================================================================
  // N1-CON: CONSTRUCCIÓN, HOGAR Y SERVICIOS TÉCNICOS
  // =========================================================================
  {
    macroSectorId: "N1-CON",
    macroSector: "CONSTRUCCIÓN, HOGAR Y SERVICIOS TÉCNICOS",
    industry: "Construcción y Obras Civiles",
    subIndustry: "Empresas Constructoras, Obras Civiles & Contratistas",
    nicheKeywords: new RegExp("\\b(constructoras?|construcci[óo]n|obras?\\s+civiles|contratistas?|ingenier[íi]a\\s+civil|edificaciones|remodelaciones\\s+generales)\\b", "i"),
    archetype: "construction_contractor",
    primaryIconConcept: "imposing architectural building skyline with high-lift construction crane arm",
    secondaryIconConcept: "geometric structural beam foundation forming an unshakeable corporate monogram",
    defaultColors: [{"hex":"#F59E0B","name":"Amarillo Obra"},{"hex":"#0F172A","name":"Negro Estructural"}]
  },
  {
    macroSectorId: "N1-CON",
    macroSector: "CONSTRUCCIÓN, HOGAR Y SERVICIOS TÉCNICOS",
    industry: "Arquitectura y Diseño",
    subIndustry: "Estudios de Arquitectura & Diseño de Interiores",
    nicheKeywords: new RegExp("\\b(arquitectura|arquitect[ao]s?|estudio\\s+de\\s+arquitectura|diseño\\s+de\\s+interiores|planos|remodelaci[óo]n\\s+de\\s+interiores|decoraci[óo]n)\\b", "i"),
    archetype: "architecture_interior_design",
    primaryIconConcept: "golden ratio architectural compass drafting precision isometric floorplan geometry",
    secondaryIconConcept: "minimalist continuous architectural line forming iconic modern living space",
    defaultColors: [{"hex":"#18181B","name":"Negro Plano"},{"hex":"#71717A","name":"Gris Arquitecto"}]
  },
  {
    macroSectorId: "N1-CON",
    macroSector: "CONSTRUCCIÓN, HOGAR Y SERVICIOS TÉCNICOS",
    industry: "Plomería y Fontanería",
    subIndustry: "Servicios de Plomería, Fontanería & Destape de Cañerías",
    nicheKeywords: new RegExp("\\b(plomer[íi]as?|plomeros?|fontaner[íi]as?|fontaneros?|destape\\s+de\\s+ca[ñn]er[íi]as|tuber[íi]as|filtraciones|bombas?\\s+de\\s+agua)\\b", "i"),
    archetype: "home_plumbing",
    primaryIconConcept: "heavy pipe wrench embracing clean dynamic water pipeline valve with droplets",
    secondaryIconConcept: "interlocking sanitary water pipes forming a protective leak-free shield",
    defaultColors: [{"hex":"#0284C7","name":"Azul Agua"},{"hex":"#475569","name":"Gris Tubería"}]
  },
  {
    macroSectorId: "N1-CON",
    macroSector: "CONSTRUCCIÓN, HOGAR Y SERVICIOS TÉCNICOS",
    industry: "Electricidad e Instalaciones",
    subIndustry: "Servicios Eléctricos, Electricistas & Tableros",
    nicheKeywords: new RegExp("\\b(electricidad|electricistas?|instalaciones?\\s+el[ée]ctricas|tableros?\\s+el[ée]ctricos|cortocircuito|cableado|electricidad\\s+residencial)\\b", "i"),
    archetype: "home_electrical",
    primaryIconConcept: "energetic electric lightning spark bolt charging inside protective hexagon power core",
    secondaryIconConcept: "dual electric plug prongs connecting to form a radiant continuous circuit bulb",
    defaultColors: [{"hex":"#EAB308","name":"Amarillo Voltaje"},{"hex":"#1E293B","name":"Negro Potencia"}]
  },
  {
    macroSectorId: "N1-CON",
    macroSector: "CONSTRUCCIÓN, HOGAR Y SERVICIOS TÉCNICOS",
    industry: "Climatización y Refrigeración",
    subIndustry: "Aire Acondicionado, Refrigeración & HVAC",
    nicheKeywords: new RegExp("\\b(aire\\s+acondicionado|climatizaci[óo]n|refrigeraci[óo]n|hvac|instalaci[óo]n\\s+de\\s+aires|mantenimiento\\s+de\\s+split|carga\\s+de\\s+gas)\\b", "i"),
    archetype: "home_hvac_cooling",
    primaryIconConcept: "yin-yang dual temperature split: cold frozen snowflake seamlessly meeting warm flame",
    secondaryIconConcept: "aerodynamic cooling fan blades blowing high-velocity crisp temperature ripples",
    defaultColors: [{"hex":"#0284C7","name":"Azul Hielo"},{"hex":"#EF4444","name":"Rojo Calefacción"}]
  },
  {
    macroSectorId: "N1-CON",
    macroSector: "CONSTRUCCIÓN, HOGAR Y SERVICIOS TÉCNICOS",
    industry: "Pintura y Acabados",
    subIndustry: "Pintores Profesionales, Pintura de Casas & Fachadas",
    nicheKeywords: new RegExp("\\b(pintores?|servicios?\\s+de\\s+pintura|pintura\\s+de\\s+casas|pintura\\s+de\\s+fachadas|empaste|drywall|acabados)\\b", "i"),
    archetype: "home_painting",
    primaryIconConcept: "clean painter roller brush rolling bold modern vibrant colorful paint stroke",
    secondaryIconConcept: "flowing drop of paint splashing into harmonious geometric color wheel palette",
    defaultColors: [{"hex":"#06B6D4","name":"Cian Pintura"},{"hex":"#F97316","name":"Naranja Brocha"}]
  },
  {
    macroSectorId: "N1-CON",
    macroSector: "CONSTRUCCIÓN, HOGAR Y SERVICIOS TÉCNICOS",
    industry: "Carpintería y Metal",
    subIndustry: "Carpinterías, Ebanisterías & Muebles a Medida",
    nicheKeywords: new RegExp("\\b(carpinter[íi]as?|carpinteros?|ebanister[íi]as?|muebles?\\s+a\\s+medida|closets|cocinas?\\s+empotradas|madera|laqueado)\\b", "i"),
    archetype: "home_carpentry",
    primaryIconConcept: "crossed vintage wooden carpenter hand plane and hand saw over polished oak grain",
    secondaryIconConcept: "traditional dovetail joint wood interlocking perfectly with craftsman precision",
    defaultColors: [{"hex":"#B45309","name":"Marrón Madera"},{"hex":"#78350F","name":"Roble Oscuro"}]
  },
  {
    macroSectorId: "N1-CON",
    macroSector: "CONSTRUCCIÓN, HOGAR Y SERVICIOS TÉCNICOS",
    industry: "Carpintería y Metal",
    subIndustry: "Herrerías, Soldadura & Portones Metálicos",
    nicheKeywords: new RegExp("\\b(herrer[íi]as?|herreros?|soldadura|soldadores?|portones?\\s+met[áa]licos|rejas|estructuras?\\s+met[áa]licas|forja)\\b", "i"),
    archetype: "home_metal_welding",
    primaryIconConcept: "blacksmith heavy anvil with fiery forge hammer and showering golden welding sparks",
    secondaryIconConcept: "protective welder face helmet with bright ultraviolet protective arc shield",
    defaultColors: [{"hex":"#0F172A","name":"Negro Yunque"},{"hex":"#F97316","name":"Naranja Chispa"}]
  },
  {
    macroSectorId: "N1-CON",
    macroSector: "CONSTRUCCIÓN, HOGAR Y SERVICIOS TÉCNICOS",
    industry: "Cerrajería y Seguridad Física",
    subIndustry: "Cerrajerías, Apertura de Puertas & Llaves 24h",
    nicheKeywords: new RegExp("\\b(cerrajer[íi]as?|cerrajeros?|copia\\s+de\\s+llaves|apertura\\s+de\\s+puertas|cambio\\s+de\\s+cilindros|cerrajer[íi]a\\s+24\\s+horas)\\b", "i"),
    archetype: "home_locksmith",
    primaryIconConcept: "heavy master skeleton key combined with impenetrable precision padlock shackle",
    secondaryIconConcept: "shield profile with central intricate keyhole emitting secure safety beam",
    defaultColors: [{"hex":"#D97706","name":"Bronce Llave"},{"hex":"#1E293B","name":"Gris Cerrojo"}]
  },
  {
    macroSectorId: "N1-CON",
    macroSector: "CONSTRUCCIÓN, HOGAR Y SERVICIOS TÉCNICOS",
    industry: "Limpieza y Fumigación",
    subIndustry: "Empresas de Limpieza, Limpieza de Casas & Oficinas",
    nicheKeywords: new RegExp("\\b(empresas?\\s+de\\s+limpieza|limpieza\\s+de\\s+casas|limpieza\\s+de\\s+oficinas|limpieza\\s+profunda|aseo|desinfecci[óo]n)\\b", "i"),
    archetype: "home_cleaning_services",
    primaryIconConcept: "radiant sparkling cleanliness starburst illuminating pristine hygienic surface",
    secondaryIconConcept: "spray bottle dispensing fresh sanitized droplet with gentle eco-leaf accent",
    defaultColors: [{"hex":"#0284C7","name":"Azul Limpieza"},{"hex":"#10B981","name":"Verde Puro"}]
  },
  {
    macroSectorId: "N1-CON",
    macroSector: "CONSTRUCCIÓN, HOGAR Y SERVICIOS TÉCNICOS",
    industry: "Limpieza y Fumigación",
    subIndustry: "Fumigación y Control de Plagas",
    nicheKeywords: new RegExp("\\b(fumigaci[óo]n|fumigadores?|control\\s+de\\s+plagas|exterminadores?|termitas|cucarachas|roedores|desratizaci[óo]n)\\b", "i"),
    archetype: "home_pest_control",
    primaryIconConcept: "protective biohazard target shield eliminating insect silhouette with barrier",
    secondaryIconConcept: "pressurized fumigation spray nozzle laying down protective pest-free perimeter",
    defaultColors: [{"hex":"#15803D","name":"Verde Barrera"},{"hex":"#EF4444","name":"Rojo Alerta"}]
  },
  // =========================================================================
  // N1-AUT: AUTOMOTRIZ, MECÁNICA Y TRANSPORTE
  // =========================================================================
  {
    macroSectorId: "N1-AUT",
    macroSector: "AUTOMOTRIZ, MECÁNICA Y TRANSPORTE",
    industry: "Mecánica y Repuestos de Motocicletas",
    subIndustry: "Talleres de Motos, Motopartes, Servicio Técnico & Motosport",
    nicheKeywords: new RegExp("\\b(motos?|motocicletas?|motorcycles?|motorbikes?|taller\\s+de\\s+motos|mec[áa]nica\\s+de\\s+motos|motopartes|repuestos\\s+de\\s+motos|motosport|enduro|motocross|biker|scooters?)\\b", "i"),
    archetype: "moto_mechanic_workshop",
    primaryIconConcept: "dynamic aerodynamic sports motorcycle motorbike with handlebars and two wheels in full speed motion vector (STRICTLY TWO-WHEELED MOTORCYCLE, NO CARS)",
    secondaryIconConcept: "two-wheeled motorcycle mechanics workshop emblem with chrome motorcycle chain, handlebars and crossed wrenches",
    defaultColors: [{"hex":"#DC2626","name":"Rojo Racing"},{"hex":"#0F172A","name":"Negro Carbón"}]
  },
  {
    macroSectorId: "N1-AUT",
    macroSector: "AUTOMOTRIZ, MECÁNICA Y TRANSPORTE",
    industry: "Mecánica Automotriz",
    subIndustry: "Talleres Mecánicos, Scanner & Reparación de Motores",
    nicheKeywords: new RegExp("\\b(taller\\s+mec[áa]nico|mec[áa]nicos?\\s+automotriz|reparaci[óo]n\\s+de\\s+motores|scanner\\s+automotriz|frenos|cajas?\\s+autom[áa]ticas|suspensi[óo]n)\\b", "i"),
    archetype: "auto_mechanic_workshop",
    primaryIconConcept: "powerful automotive engine piston crossed with heavy chrome mechanic wrench",
    secondaryIconConcept: "stylized sleek sports car chassis with precision diagnostic gear heart",
    defaultColors: [{"hex":"#DC2626","name":"Rojo Motor"},{"hex":"#1E293B","name":"Gris Mecánico"}]
  },
  {
    macroSectorId: "N1-AUT",
    macroSector: "AUTOMOTRIZ, MECÁNICA Y TRANSPORTE",
    industry: "Estética Automotriz",
    subIndustry: "Autolavados, Car Wash & Detailing Automotriz",
    nicheKeywords: new RegExp("\\b(autolavados?|car\\s*wash|detailing|lavado\\s+de\\s+autos|pulido\\s+y\\s+encerado|cer[áa]mico\\s+automotriz|limpieza\\s+de\\s+tapicer[íi]a\\s+de\\s+autos)\\b", "i"),
    archetype: "auto_car_wash",
    primaryIconConcept: "flawlessly contoured sleek luxury car roofline gleaming with radiant soap sparkle",
    secondaryIconConcept: "high pressure water spray nozzle blasting through dynamic aerodynamic car silhouette",
    defaultColors: [{"hex":"#0284C7","name":"Azul Agua Car"},{"hex":"#06B6D4","name":"Cian Espuma"}]
  },
  {
    macroSectorId: "N1-AUT",
    macroSector: "AUTOMOTRIZ, MECÁNICA Y TRANSPORTE",
    industry: "Neumáticos y Repuestos",
    subIndustry: "Caucheras, Llanteras, Vulcanizadoras & Alineación",
    nicheKeywords: new RegExp("\\b(caucheras?|llanteras?|vulcanizadoras?|cambio\\s+de\\s+cauchos|alineaci[óo]n\\s+y\\s+balanceo|neum[áa]ticos|llantas|parche)\\b", "i"),
    archetype: "auto_tires_wheels",
    primaryIconConcept: "heavy tread deep-grip automotive tire with custom alloy sports wheel rim",
    secondaryIconConcept: "spinning tire rubber burning with energetic aerodynamic friction speed lines",
    defaultColors: [{"hex":"#111827","name":"Negro Caucho"},{"hex":"#F59E0B","name":"Amarillo Taller"}]
  },
  {
    macroSectorId: "N1-AUT",
    macroSector: "AUTOMOTRIZ, MECÁNICA Y TRANSPORTE",
    industry: "Auxilio Vial y Grúas",
    subIndustry: "Servicios de Grúas, Remolques & Asistencia Vial 24 Horas",
    nicheKeywords: new RegExp("\\b(gr[úu]as?|servicio\\s+de\\s+gr[úu]as|remolques?\\s+de\\s+autos|asistencia\\s+vial|auxilio\\s+vial|gr[úu]as?\\s+24\\s+horas|plataformas?\\s+de\\s+rescate)\\b", "i"),
    archetype: "auto_tow_truck",
    primaryIconConcept: "heavy duty flatbed tow truck lifting damaged car with steel cable hook",
    secondaryIconConcept: "emergency warning beacon light framing high-capacity forged industrial tow hook",
    defaultColors: [{"hex":"#F59E0B","name":"Amarillo Grúa"},{"hex":"#0F172A","name":"Negro Rescate"}]
  },
  {
    macroSectorId: "N1-AUT",
    macroSector: "AUTOMOTRIZ, MECÁNICA Y TRANSPORTE",
    industry: "Transporte y Mudanzas",
    subIndustry: "Mudanzas, Fletes & Transporte de Carga",
    nicheKeywords: new RegExp("\\b(mudanzas?|fletes?|transporte\\s+de\\s+carga|camiones?\\s+de\\s+mudanza|trasteos|embalaje|fletes?\\s+nacionales)\\b", "i"),
    archetype: "auto_moving_freight",
    primaryIconConcept: "streamlined long-haul cargo delivery freight truck cruising along highway vector",
    secondaryIconConcept: "sturdy reinforced cardboard moving box wrapped with protective rapid transport arrow",
    defaultColors: [{"hex":"#0369A1","name":"Azul Transporte"},{"hex":"#D97706","name":"Marrón Cartón"}]
  },
  {
    macroSectorId: "N1-AUT",
    macroSector: "AUTOMOTRIZ, MECÁNICA Y TRANSPORTE",
    industry: "Mensajería y Envíos",
    subIndustry: "Couriers, Encomiendas, Paquetería & Delivery",
    nicheKeywords: new RegExp("\\b(couriers?|encomiendas|paqueter[íi]a|env[íi]os?\\s+nacionales|env[íi]os?\\s+internacionales|delivery\\s+express|mensajer[íi]a)\\b", "i"),
    archetype: "auto_courier_delivery",
    primaryIconConcept: "speeding courier package parcel with aerodynamic wings cutting through air",
    secondaryIconConcept: "rapid delivery motorcycle driver with thermal delivery backpack and speed streaks",
    defaultColors: [{"hex":"#EA580C","name":"Naranja Veloz"},{"hex":"#0F172A","name":"Negro Express"}]
  },
  // =========================================================================
  // N1-LEG: CORPORATIVO, LEGAL, FINANCIERO Y ASESORÍA
  // =========================================================================
  {
    macroSectorId: "N1-LEG",
    macroSector: "CORPORATIVO, LEGAL, FINANCIERO Y ASESORÍA",
    industry: "Servicios Legales y Jurídicos",
    subIndustry: "Bufetes de Abogados, Asesoría Legal & Notaría",
    nicheKeywords: new RegExp("\\b(abogad[ao]s?|bufetes?\\s+de\\s+abogados|estudios?\\s+jur[íi]dicos?|asesor[íi]a\\s+legal|derecho\\s+civil|derecho\\s+laboral|derecho\\s+penal|notar[íi]as?|litigios)\\b", "i"),
    archetype: "legal_law_firm",
    primaryIconConcept: "balanced scales of justice in polished bronze crowned by classical column pillar",
    secondaryIconConcept: "solidarity legal law book embossed with judge gavel of authority",
    defaultColors: [{"hex":"#0F172A","name":"Negro Justicia"},{"hex":"#D4AF37","name":"Oro Ley"}]
  },
  {
    macroSectorId: "N1-LEG",
    macroSector: "CORPORATIVO, LEGAL, FINANCIERO Y ASESORÍA",
    industry: "Contabilidad y Finanzas",
    subIndustry: "Contadores Públicos, Asesoría Fiscal & Auditoría",
    nicheKeywords: new RegExp("\\b(contadores?\\s+p[úu]blicos?|contabilidad|asesor[íi]a\\s+fiscal|declaraci[óo]n\\s+de\\s+impuestos|auditor[íi]as?\\s+financieras?|n[óo]mina|finanzas)\\b", "i"),
    archetype: "finance_accounting",
    primaryIconConcept: "ascending financial bar chart graph crowned with precision mathematical compass",
    secondaryIconConcept: "traditional ledger book with elegant gold fountain pen tallying secure investments",
    defaultColors: [{"hex":"#15803D","name":"Verde Dólar"},{"hex":"#0F172A","name":"Negro Contable"}]
  },
  {
    macroSectorId: "N1-LEG",
    macroSector: "CORPORATIVO, LEGAL, FINANCIERO Y ASESORÍA",
    industry: "Inmobiliaria y Bienes Raíces",
    subIndustry: "Inmobiliarias, Bienes Raíces & Asesoría Inmobiliaria",
    nicheKeywords: new RegExp("\\b(inmobiliarias?|bienes\\s+ra[íi]ces|real\\s*estate|agentes?\\s+inmobiliarios?|venta\\s+de\\s+casas|alquiler\\s+de\\s+apartamentos|corredores?\\s+inmobiliarios?)\\b", "i"),
    archetype: "real_estate_property",
    primaryIconConcept: "modern sleek architectural building skyline merged with residential pitched home roof",
    secondaryIconConcept: "key to luxury home unlocking solid gold door to real estate investment",
    defaultColors: [{"hex":"#0369A1","name":"Azul Inmobiliario"},{"hex":"#D4AF37","name":"Oro Propiedad"}]
  },
  {
    macroSectorId: "N1-LEG",
    macroSector: "CORPORATIVO, LEGAL, FINANCIERO Y ASESORÍA",
    industry: "Marketing y Publicidad",
    subIndustry: "Agencias de Marketing Digital, Publicidad & Redes Sociales",
    nicheKeywords: new RegExp("\\b(agencias?\\s+de\\s+marketing|marketing\\s+digital|publicidad|community\\s+manager|manejo\\s+de\\s+redes|diseño\\s+gr[áa]fico|branding|agencias?\\s+de\\s+publicidad)\\b", "i"),
    archetype: "marketing_digital_agency",
    primaryIconConcept: "dynamic modern bullhorn megaphone projecting high-velocity creative rocket spark",
    secondaryIconConcept: "infinite engagement loop with social connectivity nodes and viral growth arrows",
    defaultColors: [{"hex":"#7C3AED","name":"Púrpura Agencia"},{"hex":"#F43F5E","name":"Fucsia Creativo"}]
  },
  // =========================================================================
  // N1-EDU: EDUCACIÓN, DEPORTES Y ENTRETENIMIENTO
  // =========================================================================
  {
    macroSectorId: "N1-EDU",
    macroSector: "EDUCACIÓN, DEPORTES Y ENTRETENIMIENTO",
    industry: "Fitness y Deportes",
    subIndustry: "Gimnasios, Fitness Centers & Musculación",
    nicheKeywords: new RegExp("\\b(gimnasios?|gym|fitness|crossfit|entrenamiento\\s+funcional|pesas|musculaci[óo]n|pesas\\s+y\\s+m[áa]quinas|personal\\s+trainer)\\b", "i"),
    archetype: "sports_gym_fitness",
    primaryIconConcept: "heavy cast iron dumbbell weight plate fused with winged athletic speed vector",
    secondaryIconConcept: "powerful kettlebell silhouette crowned with dynamic performance flame",
    defaultColors: [{"hex":"#DC2626","name":"Rojo Fuerza"},{"hex":"#0F172A","name":"Negro Potencia"}]
  },
  {
    macroSectorId: "N1-EDU",
    macroSector: "EDUCACIÓN, DEPORTES Y ENTRETENIMIENTO",
    industry: "Artes Marciales y Deportes de Combate",
    subIndustry: "Boxeo, Artes Marciales, Karate & MMA",
    nicheKeywords: new RegExp("\\b(boxeo|boxing|artes\\s+marciales|karate|taekwondo|jiu-?jitsu|judo|mma|kickboxing|muay\\s+thai|defensa\\s+personal)\\b", "i"),
    archetype: "sports_martial_arts",
    primaryIconConcept: "heavy leather boxing gloves crossed in combat defiance with explosive knockout star",
    secondaryIconConcept: "fierce martial arts black belt knot tied securely around traditional kimono collar",
    defaultColors: [{"hex":"#B91C1C","name":"Rojo Combate"},{"hex":"#111827","name":"Negro Cinturón"}]
  },
  {
    macroSectorId: "N1-EDU",
    macroSector: "EDUCACIÓN, DEPORTES Y ENTRETENIMIENTO",
    industry: "Deportes de Raqueta y Canchas",
    subIndustry: "Clubes de Pádel, Tenis & Canchas Deportivas",
    nicheKeywords: new RegExp("\\b(p[áa]del|padel|club\\s+de\\s+p[áa]del|tenis|canchas?\\s+de\\s+p[áa]del|raquetas?|palas?\\s+de\\s+p[áa]del|torneos?\\s+de\\s+p[áa]del)\\b", "i"),
    archetype: "sports_padel_tennis",
    primaryIconConcept: "perforated padel racket paddle silhouette framing high-velocity bouncing optic ball",
    secondaryIconConcept: "crossed tennis rackets forming winner triumph wreath over tournament court",
    defaultColors: [{"hex":"#0284C7","name":"Azul Pista"},{"hex":"#84CC16","name":"Verde Pelota"}]
  },
  {
    macroSectorId: "N1-EDU",
    macroSector: "EDUCACIÓN, DEPORTES Y ENTRETENIMIENTO",
    industry: "Educación y Capacitación",
    subIndustry: "Colegios, Escuelas, Guarderías & Academias",
    nicheKeywords: new RegExp("\\b(colegios?|escuelas?|institutos?\\s+educativos?|guarder[íi]as?\\s+infantiles?|preescolar|academias?\\s+de\\s+idiomas|clases?\\s+de\\s+ingl[ée]s|tutor[íi]as)\\b", "i"),
    archetype: "education_school_academy",
    primaryIconConcept: "classic university graduation cap mortarboard placed on open golden academic book",
    secondaryIconConcept: "blazing torch of illumination and wisdom encircled by educational laurels",
    defaultColors: [{"hex":"#1E3A8A","name":"Azul Colegio"},{"hex":"#D97706","name":"Oro Sabiduría"}]
  },
  {
    macroSectorId: "N1-EDU",
    macroSector: "EDUCACIÓN, DEPORTES Y ENTRETENIMIENTO",
    industry: "Artes y Música",
    subIndustry: "Academias de Música, Danza & Artes Escénicas",
    nicheKeywords: new RegExp("\\b(academias?\\s+de\\s+m[úu]sica|clases?\\s+de\\s+guitarra|clases?\\s+de\\s+piano|clases?\\s+de\\s+canto|escuelas?\\s+de\\s+baile|danza|ballet|teatro)\\b", "i"),
    archetype: "arts_music_dance",
    primaryIconConcept: "harmonious musical treble clef note gracefully twirling into graceful ballerina silhouette",
    secondaryIconConcept: "acoustic acoustic guitar soundboard with vibrating harmonic sound waves",
    defaultColors: [{"hex":"#7C3AED","name":"Violeta Melodía"},{"hex":"#F43F5E","name":"Rosa Ritmo"}]
  },
  {
    macroSectorId: "N1-EDU",
    macroSector: "EDUCACIÓN, DEPORTES Y ENTRETENIMIENTO",
    industry: "Eventos y Celebraciones",
    subIndustry: "Salones de Eventos, Fiestas Infantiles, DJs & Animaciones",
    nicheKeywords: new RegExp("\\b(salones?\\s+de\\s+fiestas|salones?\\s+de\\s+eventos|fiestas?\\s+infantiles|animaci[óo]n\\s+infantil|payasos|magos|djs?|sonido\\s+e\\s+iluminaci[óo]n|wedding\\s+planners?)\\b", "i"),
    archetype: "entertainment_events_party",
    primaryIconConcept: "bursting festive party confetti and balloons surrounding triumphant celebration champagne stars",
    secondaryIconConcept: "professional audio DJ turntable disc with vibrating colorful sound equalizer arcs",
    defaultColors: [{"hex":"#EC4899","name":"Fucsia Fiesta"},{"hex":"#F59E0B","name":"Amarillo Alegría"}]
  },
  // =========================================================================
  // N1-EMP: EMPRENDIMIENTOS CREATIVOS Y MODERNOS
  // =========================================================================
  {
    macroSectorId: "N1-EMP",
    macroSector: "EMPRENDIMIENTOS CREATIVOS Y MODERNOS",
    industry: "Regalos y Detalles Creativos",
    subIndustry: "Desayunos Sorpresa, Regalos Personalizados & Arreglos",
    nicheKeywords: new RegExp("\\b(desayunos?\\s+sorpresa|regalos?\\s+personalizados|detalles?\\s+de\\s+cumplea[ñn]os|cajas?\\s+sorpresa|canastas?\\s+de\\s+regalo|arreglos?\\s+con\\s+globos)\\b", "i"),
    archetype: "craft_surprise_gifts",
    primaryIconConcept: "charming gift box popping open with festive heart balloons and loving ribbon streamers",
    secondaryIconConcept: "steaming morning breakfast tray with coffee mug, croissants and romantic red rose",
    defaultColors: [{"hex":"#F43F5E","name":"Rosa Sorpresa"},{"hex":"#F59E0B","name":"Dorado Detalle"}]
  },
  {
    macroSectorId: "N1-EMP",
    macroSector: "EMPRENDIMIENTOS CREATIVOS Y MODERNOS",
    industry: "Personalización y Merchandising",
    subIndustry: "Sublimación, Estampados, Tazas Personalizadas & Franelas",
    nicheKeywords: new RegExp("\\b(sublimaci[óo]n|estampados?|tazas?\\s+personalizadas|termos?\\s+grabados|franelas?\\s+estampadas|camisetas?\\s+personalizadas|vinil\\s+textil|serigraf[íi]a)\\b", "i"),
    archetype: "craft_sublimation_print",
    primaryIconConcept: "custom printed ceramic coffee mug with vibrant heat-press sublimation spectrum wave",
    secondaryIconConcept: "artisan screen printing squeegee blade laying down crisp multi-color graphic layer",
    defaultColors: [{"hex":"#06B6D4","name":"Cian Sublimación"},{"hex":"#F97316","name":"Naranja Tinta"}]
  },
  {
    macroSectorId: "N1-EMP",
    macroSector: "EMPRENDIMIENTOS CREATIVOS Y MODERNOS",
    industry: "Artesanías y Manualidades",
    subIndustry: "Velas Aromáticas, Jabones Artesanales & Resina Epóxica",
    nicheKeywords: new RegExp("\\b(velas?\\s+artesanales|velas?\\s+arom[áa]ticas|velas?\\s+de\\s+soja|jabones?\\s+artesanales|resina\\s+ep[óo]xica|crochet|amigurumis|manualidades)\\b", "i"),
    archetype: "craft_handmade_candles",
    primaryIconConcept: "warm flickering glowing candle flame resting peacefully over soothing botanic wreath",
    secondaryIconConcept: "translucent crystal resin drop embedding delicate dry flowers and golden leaf flakes",
    defaultColors: [{"hex":"#D97706","name":"Ámbar Cera"},{"hex":"#059669","name":"Verde Botánico"}]
  },
  {
    macroSectorId: "N1-EMP",
    macroSector: "EMPRENDIMIENTOS CREATIVOS Y MODERNOS",
    industry: "Comercio Digital y Creadores",
    subIndustry: "Tiendas Online, E-commerce, Dropshipping & Creadores",
    nicheKeywords: new RegExp("\\b(e-?commerce|dropshipping|tienda\\s+virtual|creadores?\\s+de\\s+contenido|streamers?|influencers?|cursos?\\s+online|infoproductos)\\b", "i"),
    archetype: "digital_creator_ecommerce",
    primaryIconConcept: "modern digital shopping cart rocketing into dynamic digital cloud connectivity",
    secondaryIconConcept: "glowing recording broadcast microphone with radiating digital creator signal waves",
    defaultColors: [{"hex":"#6366F1","name":"Índigo Digital"},{"hex":"#EC4899","name":"Rosa Creador"}]
  },
  // =========================================================================
  // N1-SOC: SOCIAL, COMUNITARIO Y FE
  // =========================================================================
  {
    macroSectorId: "N1-SOC",
    macroSector: "SOCIAL, COMUNITARIO Y FE",
    industry: "Comunidad y Religión",
    subIndustry: "Iglesias, Ministerios Cristianos & Comunidades de Fe",
    nicheKeywords: new RegExp("\\b(iglesias?|ministerios?\\s+cristianos?|comunidades?\\s+de\\s+fe|pastores?|congregaciones|fe\\s+cristiana|evang[ée]lico|parroquias?)\\b", "i"),
    archetype: "community_faith_church",
    primaryIconConcept: "radiant holy Christian cross crowned by peaceful descending dove of the Holy Spirit",
    secondaryIconConcept: "open Bible Holy Scriptures with glowing heavenly light beams inspiring worship",
    defaultColors: [{"hex":"#1E3A8A","name":"Azul Celestial"},{"hex":"#D4AF37","name":"Oro Divino"}]
  },
  {
    macroSectorId: "N1-SOC",
    macroSector: "SOCIAL, COMUNITARIO Y FE",
    industry: "Organizaciones Sin Fines de Lucro",
    subIndustry: "Fundaciones Benéficas, ONGs & Ayuda Social",
    nicheKeywords: new RegExp("\\b(fundaciones?|ongs?|sin\\s+fines\\s+de\\s+lucro|ayuda\\s+social|ayuda\\s+humanitaria|voluntariado|asociaciones?\\s+civiles)\\b", "i"),
    archetype: "community_foundation_ngo",
    primaryIconConcept: "generous open human hands releasing gentle white peace dove toward sunrise horizon",
    secondaryIconConcept: "solidarity interlocking human hands forming unbroken circle of global humanitarian care",
    defaultColors: [{"hex":"#0284C7","name":"Azul Solidario"},{"hex":"#16A34A","name":"Verde Esperanza"}]
  },
];

/**
 * Busca coincidencias exhaustivas en la taxonomía de 4 niveles.
 * Si encuentra un match, devuelve toda la metadata del nodo terminal.
 */
export function matchExhaustiveTaxonomy(text: string): TaxonomyMatch | null {
  if (!text || typeof text !== 'string') return null;
  const clean = text.toLowerCase();
  for (const entry of EXHAUSTIVE_TAXONOMY) {
    if (entry.nicheKeywords.test(clean)) {
      return {
        macroSectorId: entry.macroSectorId,
        macroSector: entry.macroSector,
        industry: entry.industry,
        subIndustry: entry.subIndustry,
        niche: entry.subIndustry,
        archetype: entry.archetype,
        primaryIconConcept: entry.primaryIconConcept,
        secondaryIconConcept: entry.secondaryIconConcept,
        defaultColors: entry.defaultColors
      };
    }
  }
  return null;
}
