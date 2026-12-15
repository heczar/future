/**
 * Fuente Única de Verdad (SSOT) para canales de atención, pagos, cuotas,
 * fases SPE y catálogo de muestras del Hackathon Venezuela Innova 2026.
 */

export const FUTURA_CHANNELS = {
  brandName: 'FUTURA',
  legalEntity: 'Future Marketing Consult F.P.',
  rif: 'V-24829302-7',
  website: 'https://futura.com.ve',
  supportEmail: 'soporte@futura.com.ve',
  masterEmail: 'heczaroficial@gmail.com',
  instagram: '@futuremarketingconsult',

  // Línea pública unificada de atención y ventas (WhatsApp)
  publicWhatsappDigits: '584220596313',
  publicWhatsappDisplay: '+58 422-0596313',

  // Línea de Dirección / Bot Whatchimp & Titular de Pago Móvil
  adminWhatsappDigits: '584129486239',
  pagoMovilPhoneDisplay: '0412-9486239',
  pagoMovilPhoneRaw: '04129486239',
  pagoMovilBanks: 'Banco de Venezuela (BDV · 0102) / Banco Digital de los Trabajadores (BDT · 0175)',

  // Binance Pay & Cripto
  binancePayId: '39180442',
  binanceEmail: 'heczaroficial@gmail.com',
  btcAddress: 'bc1q7w5n57q366rvy228d4d4gywtajexahnydgmgyx',

  // Criterio único de conversión a Bolívares
  exchangeRatePolicy: 'Tasa Binance USDT P2P del día',
  fallbackRateBs: 940.0,
} as const;

export function buildPublicWhatsappUrl(message: string): string {
  return `https://wa.me/${FUTURA_CHANNELS.publicWhatsappDigits}?text=${encodeURIComponent(message)}`;
}

export function buildAdminWhatsappUrl(message: string): string {
  return `https://wa.me/${FUTURA_CHANNELS.adminWhatsappDigits}?text=${encodeURIComponent(message)}`;
}

export interface SpePhaseDefinition {
  id: 'investigation' | 'strategy' | 'execution' | 'optimization' | 'scaling';
  step: number;
  name: string;
  shortLabel: string;
  title: string;
  description: string;
  deliverable: string;
  costLabel: string;
  actionType: 'consult' | 'image';
  tokenCost: number;
  livePromptTemplate: (brandName: string, niche?: string) => string;
}

export const SPE_FIVE_PHASES: SpePhaseDefinition[] = [
  {
    id: 'investigation',
    step: 1,
    name: 'Investigación',
    shortLabel: 'ADN & Nicho',
    title: 'Fase 1 · Investigación y Ventaja Invisible',
    description: 'Audita tu rubro, cliente ideal (pain points), brechas frente a la competencia y define tu posicionamiento.',
    deliverable: 'Diagnóstico de nicho + Propuesta de Valor Única',
    costLabel: '1 Asesoría SPE',
    actionType: 'consult',
    tokenCost: 0,
    livePromptTemplate: (brand, niche) =>
      `Ejecuta la FASE 1 SPE (Investigación) en vivo para la marca "${brand || 'mi negocio'}"${niche ? ` en el rubro "${niche}"` : ''}. Entrega: 1) Diagnóstico del mercado, 2) Perfil del cliente ideal y dolor principal, 3) Ventaja diferencial frente a la competencia y 4) Siguiente paso concreto.`,
  },
  {
    id: 'strategy',
    step: 2,
    name: 'Estrategia',
    shortLabel: 'Identidad & Logo',
    title: 'Fase 2 · Estrategia Visual e Identidad',
    description: 'Define paleta cromática psicológica, voz de marca, tipografía y genera la propuesta visual de identidad.',
    deliverable: 'Paleta HEX + Dirección de arte + Concepto de Logo',
    costLabel: '1 Asesoría SPE (Logo visual: 4 Tokens)',
    actionType: 'consult',
    tokenCost: 0,
    livePromptTemplate: (brand, niche) =>
      `Ejecuta la FASE 2 SPE (Estrategia de Identidad) en vivo para "${brand || 'mi negocio'}"${niche ? ` (${niche})` : ''}. Define: 1) Paleta exacta de 3 colores con códigos HEX y psicología, 2) Estilo tipográfico recomendado, 3) Concepto de logotipo de autoridad y 4) Tono de comunicación.`,
  },
  {
    id: 'execution',
    step: 3,
    name: 'Ejecución',
    shortLabel: 'Flyers & Mockups',
    title: 'Fase 3 · Ejecución Publicitaria 8K y POP',
    description: 'Materializa tu marca en flyers de alta conversión 4:5/9:16, empaques y mockups fotorrealistas listos para publicar.',
    deliverable: 'Flyer comercial / Mockup 3D / Prompt maestro de render',
    costLabel: '1 Token por render visual',
    actionType: 'image',
    tokenCost: 1,
    livePromptTemplate: (brand, niche) =>
      `Ejecuta la FASE 3 SPE (Ejecución Material) para "${brand || 'mi negocio'}"${niche ? ` (${niche})` : ''}. Estructura el concepto de Flyer Comercial 4:5 y Mockup de Producto estrella con titular de máximo 5 palabras, oferta gancho, llamada a la acción y elementos visuales exactos listos para generar en Estudio Creativo.`,
  },
  {
    id: 'optimization',
    step: 4,
    name: 'Optimización',
    shortLabel: 'Regla 6×6 & Copys',
    title: 'Fase 4 · Optimización (Regla 6×6 y Copys)',
    description: 'Sintetiza tu oferta bajo la Regla 6×6 y redacta guiones y copys persuasivos listos para WhatsApp e Instagram.',
    deliverable: 'Pitch 6×6 + 3 Copys de respuesta directa + CTA',
    costLabel: '1 Asesoría SPE',
    actionType: 'consult',
    tokenCost: 0,
    livePromptTemplate: (brand, niche) =>
      `Ejecuta la FASE 4 SPE (Optimización y Síntesis 6×6) para "${brand || 'mi negocio'}"${niche ? ` (${niche})` : ''}. Entrega: 1) Resumen de oferta bajo la Regla 6×6 (máximo 6 puntos de máximo 6 palabras), 2) 2 copys persuasivos listos para copiar y pegar en Instagram/WhatsApp con gancho y CTA claro, y 3) Respuesta a la objeción #1 de precio.`,
  },
  {
    id: 'scaling',
    step: 5,
    name: 'Escalamiento',
    shortLabel: 'Embudo & IA',
    title: 'Fase 5 · Escalamiento, Alianzas y Automatización',
    description: 'Diseña el flujo de captación recurrente, referidos, pauta y automatización con agentes IA a medida.',
    deliverable: 'Plan de tráfico + Guión de cierre + Ruta de automatización IA',
    costLabel: '1 Asesoría SPE',
    actionType: 'consult',
    tokenCost: 0,
    livePromptTemplate: (brand, niche) =>
      `Ejecuta la FASE 5 SPE (Escalamiento y Tracción Comercial) para "${brand || 'mi negocio'}"${niche ? ` (${niche})` : ''}. Diseña: 1) Embudo directo anuncio -> WhatsApp en 3 pasos, 2) Mensaje de reactivación de clientes y referidos, y 3) Qué sistema de automatización o IA a medida multiplicaría las ventas de este negocio.`,
  },
];

export interface HackathonProjectShowcase {
  id: 'vigia_vial' | 'docuscan' | 'cenit';
  retoLabel: string;
  name: string;
  tagline: string;
  category: string;
  accentColor: 'amber' | 'emerald' | 'cyan';
  dossierPdfUrl: string;
  repoName: string;
  metrics: Array<{ label: string; value: string }>;
  capabilities: string[];
  customBusinessApps: string[];
  demoPresetPrompt: string;
}

export const HACKATHON_2026_PROJECTS: HackathonProjectShowcase[] = [
  {
    id: 'vigia_vial',
    retoLabel: 'RETO 1 · VISIÓN ARTIFICIAL & EDGE AI',
    name: 'VIGÍA VIAL IA',
    tagline: 'Analítica de video en tiempo real: conteo único sin duplicados y detección automática de eventos.',
    category: 'Visión Computacional · YOLO / ONNX / BoT-SORT',
    accentColor: 'amber',
    dossierPdfUrl: '/downloads/hackathon/Defensa_VIGIA_VIAL_IA.pdf',
    repoName: 'reconocimiento_video',
    metrics: [
      { label: 'Fotogramas auditados', value: '8.993' },
      { label: 'Resolución', value: '1920×1088' },
      { label: 'Coherencia CSV/JSON', value: '100%' },
      { label: 'Modo CPU', value: 'ONNX sin GPU' },
    ],
    capabilities: [
      'Seguimiento multi-objeto por ID único con votación estable y filtro de jinetes sobre moto.',
      'Reglas geométricas configurables (polígonos, líneas de cruce y detección HSV de señales).',
      'Transmisión MJPEG en vivo + exportación auditable en CSV, JSON y video anotado.',
    ],
    customBusinessApps: [
      'Conteo de afluencia en comercios, estacionamientos y eventos',
      'Seguridad industrial SHA / control de zonas restringidas en patios y plantas',
      'Auditoría de flotas y control de accesos por cámara',
    ],
    demoPresetPrompt:
      'Simula o analiza una escena de cámara para mi empresa (indica rubro, qué necesitas contar o vigilar y cuántas cámaras tienes) y dime cómo se adaptaría la arquitectura VIGÍA VIAL IA.',
  },
  {
    id: 'docuscan',
    retoLabel: 'RETO 2 · FORENSE DOCUMENTAL & PRIVACIDAD',
    name: 'DOCUSCAN',
    tagline: 'Auditoría automática de autenticidad documental, detección de fraude visual y anonimización PII.',
    category: 'OCR + Visión Forense + Zero-Retention',
    accentColor: 'emerald',
    dossierPdfUrl: '/downloads/hackathon/Defensa_DOCUSCAN.pdf',
    repoName: 'centinela_documental',
    metrics: [
      { label: 'Taxonomía cerrada', value: '15 códigos' },
      { label: 'Privacidad API', value: 'Zero-Retention' },
      { label: 'Límite archivo', value: '15 MB' },
      { label: 'Extracción dual', value: 'PyMuPDF + OCR' },
    ],
    capabilities: [
      'Cruza registros oficiales, aritmética de fechas, códigos y coherencia normativa.',
      'Visión artificial con OpenCV para detectar parches tipográficos, sellos incongruentes, QR alterados y firmas clonadas.',
      'Anonimización automática a [DATO_PROTEGIDO] y bloqueo de archivos maliciosos.',
    ],
    customBusinessApps: [
      'Verificación automática de comprobantes Pago Móvil / transferencias / facturas',
      'Validación de recaudos de contratistas y homologación ante operadoras',
      'Auditoría de reposos médicos, RRHH y expedientes con protección de datos',
    ],
    demoPresetPrompt:
      'Describe qué documentos recibe tu empresa (facturas, comprobantes de pago, recaudos de proveedores o expedientes) y qué fraudes o errores manuales quieres detectar automáticamente.',
  },
  {
    id: 'cenit',
    retoLabel: 'RETO 3 · RAG JURÍDICO & CONOCIMIENTO VERIFICABLE',
    name: 'CENIT 2.0',
    tagline: 'Asistente RAG 100 % local en CPU con citas literales verificables, cálculo exacto y cero alucinaciones.',
    category: 'RAG Híbrido (BM25 + ONNX) + Cómputo Determinista',
    accentColor: 'cyan',
    dossierPdfUrl: '/downloads/hackathon/Defensa_CENIT_2.pdf',
    repoName: 'rag_juridico',
    metrics: [
      { label: 'PDFs indexados', value: '17 normas' },
      { label: 'Artículos', value: '1.545' },
      { label: 'Cifrado bóveda', value: 'AES-256-GCM' },
      { label: 'Acceso', value: '3 Perfiles + F2A' },
    ],
    capabilities: [
      'Recuperación híbrida BM25 + embeddings multilingües ONNX fusionados con RRF y control de vigencia.',
      'Gatekeeper de abstención responsable + anclaje literal obligatorio (≥40 caracteres exactos en fuente).',
      'Cálculos exactos en Python Decimal fuera del LLM + aislamiento anti-prompt-injection.',
    ],
    customBusinessApps: [
      'Asistente interno para políticas, manuales operativos, contratos y normas SHA',
      'Atención al cliente que solo responde con precios y catálogo verificado',
      'Consultor legal, laboral o tributario privado sobre tu propio acervo documental',
    ],
    demoPresetPrompt:
      'Cuéntame qué manuales, contratos, listas de precios o leyes maneja tu equipo y diseñamos tu asistente RAG privado con citas verificables.',
  },
];

export interface HackathonAwardRecord {
  rank: string;
  category: string;
  systemName: string;
  event: string;
  highlight: string;
  accent: 'emerald' | 'cyan';
}

export const HACKATHON_AWARDS: HackathonAwardRecord[] = [
  {
    rank: '4.° Lugar',
    category: 'Centinela Documental',
    systemName: 'DOCUSCAN',
    event: 'Hackathon Venezuela Innova 2026',
    highlight: 'Auditoría forense documental dual (PyMuPDF + OCR + OpenCV) con taxonomía de 15 códigos y anonimización Zero-Retention.',
    accent: 'emerald',
  },
  {
    rank: '11.° Lugar',
    category: 'Desarrollo IA',
    systemName: 'Suite IA FUTURA (VIGÍA VIAL · DOCUSCAN · CENIT 2.0)',
    event: 'Hackathon Venezuela Innova 2026',
    highlight: 'Arquitectura agéntica bajo estándar SDD: visión artificial en CPU, auditoría documental y RAG jurídico verificable.',
    accent: 'cyan',
  },
];

export interface ImplementationStage {
  days: string;
  title: string;
  summary: string;
  deliverables: string[];
}

export const IMPLEMENTATION_14_DAYS_PHASES: ImplementationStage[] = [
  {
    days: 'Días 1 – 3',
    title: 'Diagnóstico SDD & Arquitectura',
    summary: 'Levantamiento operativo con tu equipo, definición de métricas clave, fuentes de datos y reglas de privacidad.',
    deliverables: ['Especificación técnica SDD', 'Mapa de flujos y roles', 'Checklist de seguridad y accesos'],
  },
  {
    days: 'Días 4 – 7',
    title: 'Ingeniería Core & Agentes IA',
    summary: 'Construcción de los módulos (SPE, Centinela Documental, RAG Verificable, Visión o AssetGuard™ SHA) sobre tus reglas reales.',
    deliverables: ['Motor IA conectado a tus datos', 'Flujos WhatsApp / Web / Panel', 'Exportables CSV / JSON / PDF'],
  },
  {
    days: 'Días 8 – 11',
    title: 'Entorno de Pruebas & Validación',
    summary: 'Despliegue del Sandbox privado para que tu equipo pruebe casos reales, mida tiempos y ajuste respuestas antes de salir en vivo.',
    deliverables: ['Pruebas en vivo con usuarios', 'Ajuste de cuotas y alertas', 'Pruebas de carga y contrato'],
  },
  {
    days: 'Días 12 – 14',
    title: 'Despliegue Productivo & Transferencia',
    summary: 'Puesta en marcha en nube (GCP / Vercel / Firebase) o servidor físico on-premise, capacitación y soporte operativo.',
    deliverables: ['Sistema activo en producción', 'Manual operativo PDF + capacitación', 'Monitoreo y soporte continuo'],
  },
];

export interface DownloadableInfoDocument {
  id: string;
  title: string;
  subtitle: string;
  category: 'Enciclopedia 14 Días' | 'AssetGuard™ SHA' | 'Corporativo & Legal';
  url: string;
  fileName: string;
  badge: string;
  keywords?: string;
}

export const DOWNLOADABLE_INFO_DOCS: DownloadableInfoDocument[] = [
  {
    id: 'enciclopedia-14-dias',
    title: 'Enciclopedia de Implementación Operativa en 14 Días',
    subtitle: 'Cronograma día a día (Días 1–14), despliegue Cloud vs Servidor Físico On-Premise y arranque rápido.',
    category: 'Enciclopedia 14 Días',
    url: '/downloads/enciclopedia/Enciclopedia_Implementacion_14_Dias_FUTURA.pdf',
    fileName: 'Enciclopedia_Implementacion_14_Dias_FUTURA.pdf',
    badge: 'Enciclopedia PDF',
    keywords: '14 dias implementacion cronograma nube on-premise servidor fisico despliegue',
  },
  {
    id: 'compendio-logros-2026',
    title: 'Compendio Oficial: Logros Hackathon 2026, Masterclass SPE y Suite IA',
    subtitle: '4.° Lugar Centinela Documental (DOCUSCAN), 11.° Lugar Desarrollo IA y los 5 Pilares SPE.',
    category: 'Enciclopedia 14 Días',
    url: '/downloads/enciclopedia/Compendio_Ecosistema_FUTURA_y_Logros_2026.pdf',
    fileName: 'Compendio_Ecosistema_FUTURA_y_Logros_2026.pdf',
    badge: '4° & 11° Logros',
    keywords: 'hackathon logros 4to 11vo centinela documental desarrollo ia masterclass spe quienes somos',
  },
  {
    id: 'guia-assetguard-sha',
    title: 'Guía Técnica FUTURA AssetGuard™ SHA (Industrial & Petrolero)',
    subtitle: 'Inspección agéntica por voz/foto, matriz RAM, cumplimiento COVENIN/OSHA y homologación.',
    category: 'AssetGuard™ SHA',
    url: '/downloads/enciclopedia/Guia_AssetGuard_SHA_Industrial_FUTURA.pdf',
    fileName: 'Guia_AssetGuard_SHA_Industrial_FUTURA.pdf',
    badge: 'Guía SHA',
    keywords: 'assetguard sha industrial petrolero taladro bomba valvula covenin osha ram',
  },
  {
    id: 'dossier-tecnologico',
    title: 'Dossier Ejecutivo · Soluciones Tecnológicas e Ingeniería Agéntica (7 Págs)',
    subtitle: 'Visión ejecutiva completa de PetroTech, IA Empresarial, Homologación 8K y ROI.',
    category: 'Enciclopedia 14 Días',
    url: '/dossier.pdf',
    fileName: 'DOSSIER_EJECUTIVO_FUTURA_SOLUCIONES_TECNOLOGICAS.pdf',
    badge: 'PDF · 7 Págs',
    keywords: 'dossier ejecutivo soluciones tecnologicas roi petrotech homologacion 8k',
  },
  {
    id: 'catalogo-paquetes',
    title: 'Catálogo Comercial de Paquetes & Fichas FUTURA',
    subtitle: 'Packs de pago único sin vencimiento (Inicio $5, Pro Boost $15 y Master $30) y asesoría SPE.',
    category: 'Corporativo & Legal',
    url: '/downloads/Catalogo_Comercial_Paquetes_FUTURA.pdf',
    fileName: 'Catalogo_Comercial_Paquetes_FUTURA.pdf',
    badge: 'Catálogo PDF',
    keywords: 'catalogo paquetes precios fichas packs sin vencimiento',
  },
  {
    id: 'terminos-legales',
    title: 'Términos, Condiciones y Garantías de Servicio FUTURA',
    subtitle: 'Marco legal vigente (Dic 2026), privacidad Zero-Retention y condiciones de Future Marketing Consult F.P.',
    category: 'Corporativo & Legal',
    url: '/terminos_y_condiciones_futura.pdf',
    fileName: 'Terminos_y_Condiciones_FUTURA.pdf',
    badge: 'Legal RIF',
    keywords: 'terminos condiciones legal privacidad garantia rif',
  },
];

export const MASTERCLASS_SPE_MODULES = [
  {
    step: 1,
    tag: '01 · IDENTIDAD',
    title: 'Pilar 1 · Identidad & Posicionamiento',
    desc: 'Diagnóstico del cliente con poder de compra y diseño de propuesta de valor diferencial.',
    slideUrl: '/images/spe/pilar_01_identidad.jpg',
  },
  {
    step: 2,
    tag: '02 · NEURO-COPYS',
    title: 'Pilar 2 · Neuro-Copys & Regla 6×6',
    desc: 'Estructuras de respuesta directa que convierten visitas en conversaciones calificadas.',
    slideUrl: '/images/spe/pilar_02_copys.jpg',
  },
  {
    step: 3,
    tag: '03 · TRÁFICO 8K',
    title: 'Pilar 3 · Tráfico & Algoritmos Reales',
    desc: 'Anuncios 8K creados con IA y lectura real de señales en Instagram, TikTok y Meta Ads.',
    slideUrl: '/images/spe/pilar_03_trafico.jpg',
  },
  {
    step: 4,
    tag: '04 · ALIANZAS B2B',
    title: 'Pilar 4 · Alianzas Estratégicas',
    desc: 'Sinergias comerciales B2B para multiplicar alcance sin multiplicar presupuesto publicitario.',
    slideUrl: '/images/spe/pilar_04_alianzas.jpg',
  },
  {
    step: 5,
    tag: '05 · CIERRE IA',
    title: 'Pilar 5 · Cierre por WhatsApp & IA',
    desc: 'Guiones de conversión, automatización de seguimiento y escalamiento comercial continuo.',
    slideUrl: '/images/spe/pilar_05_cierre.jpg',
  },
] as const;

export const RAMAX_ALLIANCE = {
  companyName: 'INVERSIONES RAMAX SERVICE, C.A.',
  rif: 'J-5043971-6',
  tradeBrand: 'RMax Services',
  logoUrl: '/aliados/ramax_services_logo.jpg',
  registryOffice: 'Registro Mercantil Tercero del Estado Anzoátegui',
  registryRef: 'Tomo 207-A · N.° 4 · Exp. 264-1333',
  location: 'Puerto La Cruz, Estado Anzoátegui · Cobertura Nacional',
  legalHighlightTitle: 'Asesorías en Programación, Mercadeo & Suministros (Cláusula Tercera)',
  legalHighlightBody:
    'Objeto social mercantil que respalda legalmente nuestros proyectos de software, agentes de IA, desarrollo web y estrategias de mercadeo en diferentes medios, integrándolos en una sola operación C.A. con ejecución física, dotación industrial y tecnología corporativa.',
  wholesaleStatusLabel: 'Canal Mayorista Directo · 20 Marcas Líderes en Tecnología',
  wholesaleStatusDetail:
    'Cuenta corporativa habilitada con acceso prioritario en primicia a stock recién llegado al país: impresión y plotters (HP, Epson, Canon), cómputo y memoria (Dell, Lenovo, ViewSonic, ADATA, Crucial, Microsoft), gaming y potencia (Cooler Master, EVGA, MSI), videoconferencia, redes y energía (Poly, Hikvision, Linksys, CDP, APC, Targus, Maxell, Cherry).',
  pillars: [
    {
      id: 'software_c_a',
      badge: 'Base Legal · Cláusula 3.ª',
      title: 'Asesorías en Programación, IA, Cloud & Mercadeo Digital',
      description:
        'Respaldo societario C.A. para contratar, facturar y desplegar sistemas web a medida, seguridad perimetral en Cloudflare, bases de datos en Firebase, automatizaciones WhatsApp, agentes con Gemini AI y estrategias de mercadeo.',
      highlights: [
        'Asesorías en Programación (Cláusula 3.ª)',
        'Arquitectura Cloudflare, Firebase, Vercel & IA',
        'Contratación & Facturación Formal C.A.',
      ],
    },
    {
      id: 'produccion_pop',
      badge: 'Ejecución Física 360°',
      title: 'Publicidad Impresa, Material POP, Textil & Seguridad Industrial',
      description:
        'Del diseño a la entrega física bajo el mismo techo: vallas, gigantografía, pendones, dípticos, afiches, calcomanías, papelería/talonarios, bordados y estampados textiles, y suministros de limpieza y seguridad industrial.',
      highlights: [
        'Gigantografía, Pendones & Material POP',
        'Bordado, Estampado & Papelería Corporativa',
        'Suministros de Seguridad e Higiene Industrial',
      ],
    },
    {
      id: 'hp_epson_stock',
      badge: '20 Fabricantes · Stock Primicia',
      title: 'Tecnología, Cómputo, Redes, Energía & Impresión Multicategoría',
      description:
        'Dotación empresarial directa con stock verificado en tiempo real: impresoras y plotters (HP, Epson, Canon), redes PoE y monitores (Hikvision, Linksys, ViewSonic), respaldo eléctrico (CDP, APC), cómputo y almacenamiento (Dell, Lenovo, ADATA, Crucial, EVGA, Cooler Master, MSI, Poly, Microsoft, Targus, Maxell, Cherry).',
      highlights: [
        '181 SKUs Activos · 20 Marcas Originales',
        'Canal Directo Mayorista Recién Ingresado',
        'Dotación Corporativa Llave en Mano',
      ],
    },
  ],
  workflowSteps: [
    {
      step: '01',
      title: 'Arquitectura IA, Web & Cloud',
      detail: 'Diseñamos la solución tecnológica (Cloudflare, Firebase, IA, apps a medida) o identidad y estrategia comercial.',
    },
    {
      step: '02',
      title: 'Formalización C.A. Raíz',
      detail: 'Se contrata y factura bajo Inversiones Ramax Service, C.A. (Exp. 264-1333) como asesoría en programación, mercadeo y suministros.',
    },
    {
      step: '03',
      title: 'Dotación Multi-Marca & Entrega Física',
      detail: 'Despachamos hardware/consumibles de las 20 marcas del inventario junto a impresión, POP, textiles o seguridad industrial.',
    },
  ],
  hardwareBrands: [
    { name: 'HP', category: 'Impresión · Plotters · Periféricos', logoUrl: '/brands/hp.svg', color: '#0096D6' },
    { name: 'Epson', category: 'EcoTank · POS · Proyectores · Plotter', logoUrl: '/brands/epson.svg', color: '#003399' },
    { name: 'Poly', category: 'Videoconferencia · Headsets UC', logoUrl: '/brands/poly.svg', color: '#111827' },
    { name: 'Hikvision', category: 'Redes Wi-Fi 6 · PoE · Monitores', color: '#D71920' },
    { name: 'Lenovo', category: 'Portátiles Corporativos', logoUrl: '/brands/lenovo.svg', color: '#E2231A' },
    { name: 'Dell', category: 'Desktops Corporativos Pro Slim', logoUrl: '/brands/dell.svg', color: '#007DB8' },
    { name: 'ViewSonic', category: 'Monitores FHD & Portátiles', logoUrl: '/brands/viewsonic.svg', color: '#990000' },
    { name: 'ADATA', category: 'SSD NVMe · RAM DDR4/DDR5 · USB', color: '#005BAC' },
    { name: 'Crucial', category: 'SSD SATA 2.5" Alto Desempeño', color: '#008B9B' },
    { name: 'Canon', category: 'Impresión Láser & Tintas', logoUrl: '/brands/canon.svg', color: '#BC0024' },
    { name: 'Linksys', category: 'Routers Mesh & Wi-Fi', logoUrl: '/brands/linksys.svg', color: '#0F172A' },
    { name: 'APC', category: 'Back-UPS & Regulación AVR', logoUrl: '/brands/apc.svg', color: '#3DCD58' },
    { name: 'CDP', category: 'UPS Online 6–10KVA · Inversores', color: '#00529B' },
    { name: 'Cooler Master', category: 'Fuentes Gold/Platinum · Gaming', logoUrl: '/brands/coolermaster.svg', color: '#6D28D9' },
    { name: 'EVGA', category: 'Fuentes de Poder · Gaming 8K', color: '#1E293B' },
    { name: 'MSI', category: 'Tarjetas Gráficas GeForce', logoUrl: '/brands/msi.svg', color: '#FF0000' },
    { name: 'Microsoft', category: 'Licenciamiento Windows & Office FPP', logoUrl: '/brands/microsoft.svg', color: '#00A4EF' },
    { name: 'Targus', category: 'Maletines & Bases Refrigerantes', color: '#B91C1C' },
    { name: 'Maxell', category: 'Presentadores · Audio · Cables · Pilas', color: '#E60012' },
    { name: 'Cherry', category: 'Webcams 2K & Conferencia', color: '#CC0000' },
  ],
  programmingStack: [
    { name: 'Cloudflare', role: 'WAF · Turnstile · Edge CDN · DNS', logoUrl: '/brands/cloudflare.svg' },
    { name: 'Firebase', role: 'Auth · Firestore Tiempo Real', logoUrl: '/brands/firebase.svg' },
    { name: 'Vercel', role: 'Deploy Serverless & Edge API', logoUrl: '/brands/vercel.svg' },
    { name: 'Google Gemini', role: 'Agentes IA · Visión · RAG', logoUrl: '/brands/gemini.svg' },
    { name: 'React', role: 'Interfaces Web de Alto Desempeño', logoUrl: '/brands/react.svg' },
    { name: 'TypeScript', role: 'Arquitectura Tipada & Segura', logoUrl: '/brands/typescript.svg' },
    { name: 'Node.js', role: 'APIs, Integraciones & Backends', logoUrl: '/brands/nodejs.svg' },
    { name: 'WhatsApp API', role: 'Bots Comerciales & Notificaciones', logoUrl: '/brands/whatsapp.svg' },
    { name: 'GitHub', role: 'Control de Versiones & CI/CD', logoUrl: '/brands/github.svg' },
  ],
} as const;


