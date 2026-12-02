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
  category: 'Enciclopedia 14 Días' | 'Hackathon 2026' | 'AssetGuard™ SHA' | 'Masterclass SPE' | 'Corporativo & Legal';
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
    id: 'defensa-docuscan',
    title: 'Defensa Oficial DOCUSCAN — 4.° Lugar Centinela Documental',
    subtitle: 'Auditoría forense de facturas, comprobantes Pago Móvil y anonimización Zero-Retention.',
    category: 'Hackathon 2026',
    url: '/downloads/hackathon/Defensa_DOCUSCAN.pdf',
    fileName: 'Defensa_DOCUSCAN.pdf',
    badge: '4.° Lugar',
    keywords: 'docuscan centinela documental fraude ocr opencv pago movil facturas zero-retention',
  },
  {
    id: 'defensa-vigia',
    title: 'Defensa Oficial VIGÍA VIAL IA — Visión Artificial en Tiempo Real',
    subtitle: 'Conteo único sin duplicados, YOLO/ONNX/BoT-SORT en CPU y exportación CSV/JSON.',
    category: 'Hackathon 2026',
    url: '/downloads/hackathon/Defensa_VIGIA_VIAL_IA.pdf',
    fileName: 'Defensa_VIGIA_VIAL_IA.pdf',
    badge: 'Visión IA',
    keywords: 'vigia vial camaras video conteo trafico seguridad industrial onnx yolo',
  },
  {
    id: 'defensa-cenit',
    title: 'Defensa Oficial CENIT 2.0 — RAG Jurídico y Normativo Verificable',
    subtitle: 'Recuperación híbrida BM25 + ONNX, citas literales y bóveda cifrada AES-256-GCM.',
    category: 'Hackathon 2026',
    url: '/downloads/hackathon/Defensa_CENIT_2.pdf',
    fileName: 'Defensa_CENIT_2.pdf',
    badge: 'RAG Local',
    keywords: 'cenit rag juridico contratos leyes manuales citas verificables aes-256',
  },
  {
    id: 'dossier-masterclass-spe',
    title: 'Dossier Metodológico — Masterclass de Marketing SPE',
    subtitle: 'Programa completo del Sistema Pentagonal de Ejecución para empresas y equipos.',
    category: 'Masterclass SPE',
    url: '/downloads/Dossier_Comercial_Masterclass_SPE_26Nov.pdf',
    fileName: 'Dossier_Masterclass_Marketing_SPE_FUTURA.pdf',
    badge: 'Programa SPE',
    keywords: 'masterclass marketing spe taller formacion pilares estrategia ventas',
  },
  {
    id: 'guia-asistente-spe',
    title: 'Guía Práctica del Sistema Pentagonal de Ejecución (SPE)',
    subtitle: 'Cuaderno de trabajo con ejercicios de cliente ideal, oferta 6×6 y cierre por WhatsApp.',
    category: 'Masterclass SPE',
    url: '/taller/GUIA_ASISTENTE_TALLER_SPE.pdf',
    fileName: 'Guia_Practica_Marketing_SPE_FUTURA.pdf',
    badge: 'Guía Práctica',
    keywords: 'guia practica spe cliente ideal regla 6x6 cierre whatsapp',
  },
  {
    id: 'presentacion-spe',
    title: 'Presentación Ejecutiva del Ecosistema y Soluciones SPE',
    subtitle: 'Láminas de presentación comercial sobre arquitectura de marketing e IA.',
    category: 'Masterclass SPE',
    url: '/taller/PRESENTACION_VENTA_INTERESADOS.pdf',
    fileName: 'Presentacion_Ejecutiva_FUTURA_SPE.pdf',
    badge: 'Presentación',
    keywords: 'presentacion ejecutiva ventas interesados spe',
  },
  {
    id: 'dossier-alianzas',
    title: 'Dossier de Alianzas Corporativas y Patrocinios B2B',
    subtitle: 'Oportunidades de sinergia comercial y exhibición de marcas aliadas.',
    category: 'Masterclass SPE',
    url: '/taller/DOSSIER_PATROCINIO_Y_EMPRESAS.pdf',
    fileName: 'Dossier_Alianzas_Corporativas_FUTURA.pdf',
    badge: 'Alianzas B2B',
    keywords: 'alianzas patrocinio empresas b2b exhibidores',
  },
  {
    id: 'catalogo-paquetes',
    title: 'Catálogo Comercial de Paquetes, Membresías & Tokens FUTURA',
    subtitle: 'Planes Pilot, Pro y Agency, asesorías SPE y saldo de tokens visuales sin vencimiento.',
    category: 'Corporativo & Legal',
    url: '/downloads/Catalogo_Comercial_Paquetes_FUTURA.pdf',
    fileName: 'Catalogo_Comercial_Paquetes_FUTURA.pdf',
    badge: 'Catálogo PDF',
    keywords: 'catalogo paquetes precios membresias tokens pilot pro agency',
  },
  {
    id: 'manual-cierre-agentes',
    title: 'Manual Operativo y Guión de Cierre Comercial FUTURA',
    subtitle: 'Estándar de atención, manejo de objeciones y flujo de activación de clientes.',
    category: 'Corporativo & Legal',
    url: '/Manual_y_Guion_de_Cierre_FUTURA_Agentes.pdf',
    fileName: 'Manual_Operativo_Atencion_FUTURA.pdf',
    badge: 'Manual Cierre',
    keywords: 'manual cierre agentes guion atencion ventas whatsapp',
  },
  {
    id: 'arquitectura-sdd',
    title: 'Arquitectura Técnica SDD, Skills, MCPs & CLI de FUTURA',
    subtitle: 'Estándar de ingeniería Specification-Driven Development e integraciones cloud.',
    category: 'Corporativo & Legal',
    url: '/FUTURA_ARQUITECTURA_SPEC_SKILLS_MCPS_CLI.pdf',
    fileName: 'FUTURA_Arquitectura_SDD_Tecnica.pdf',
    badge: 'Técnico SDD',
    keywords: 'arquitectura sdd spec skills mcp cli ingenieria',
  },
  {
    id: 'terminos-legales',
    title: 'Términos, Condiciones y Garantías de Servicio FUTURA',
    subtitle: 'Marco legal, privacidad de datos y condiciones de uso de Future Marketing Consult F.P.',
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
    title: 'Pilar 1 · Identidad & Posicionamiento',
    desc: 'Diagnóstico del cliente con poder de compra y diseño de propuesta de valor diferencial.',
    slideUrl: '/downloads/diapositivas/SLIDE_04_PILAR_1_IDENTIDAD.png',
  },
  {
    step: 2,
    title: 'Pilar 2 · Neuro-Copys & Regla 6×6',
    desc: 'Estructuras de respuesta directa que convierten visitas en conversaciones calificadas.',
    slideUrl: '/downloads/diapositivas/SLIDE_05_PILAR_2_COPYS.png',
  },
  {
    step: 3,
    title: 'Pilar 3 · Tráfico & Algoritmos Reales',
    desc: 'Anuncios 8K creados con IA y lectura real de señales en Instagram, TikTok y Meta Ads.',
    slideUrl: '/downloads/diapositivas/SLIDE_06_PILAR_3_TRAFICO.png',
  },
  {
    step: 4,
    title: 'Pilar 4 · Alianzas Estratégicas',
    desc: 'Sinergias comerciales B2B para multiplicar alcance sin multiplicar presupuesto publicitario.',
    slideUrl: '/downloads/diapositivas/SLIDE_07_PILAR_4_ALIANZAS.png',
  },
  {
    step: 5,
    title: 'Pilar 5 · Cierre por WhatsApp & IA',
    desc: 'Guiones de conversión, automatización de seguimiento y escalamiento comercial continuo.',
    slideUrl: '/downloads/diapositivas/SLIDE_08_PILAR_5_CIERRE.png',
  },
] as const;

