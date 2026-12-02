/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ProjectContext } from '../types';

export const CANONICAL_FUTURA_BRAND: ProjectContext = {
  id: 'canonical_futura_brand',
  name: 'FUTURA',
  description: 'Misión: Transformar la identidad, estrategia y producción creativa de marcas con inteligencia artificial comercial de élite.\n\nVisión: Ser el ecosistema creativo líder donde emprendedores y marcas diseñan su identidad visual, publicidad de alta conversión y dirección de marketing en minutos.\n\nValores: Vanguardia tecnológica, excelencia visual, agilidad, consistencia visual y rentabilidad comercial.\n\nTono: Innovador, premium, audaz, corporativo, futurista y persuasivo.',
  logos: [
    '/showcase/futura_logo_dark.png',
    '/showcase/futura_logo_light.png',
    '/showcase/futura_logo_horizontal.png'
  ],
  logoVariations: [
    {
      id: 'logo_futura_dark',
      name: 'Logo Canónico Dark (Principal)',
      imageUrl: '/showcase/futura_logo_dark.png',
      description: 'Versión principal para medios digitales, interfaces oscuras, redes sociales y apps.'
    },
    {
      id: 'logo_futura_light',
      name: 'Logo Canónico Light (Corporativo)',
      imageUrl: '/showcase/futura_logo_light.png',
      description: 'Versión para papelería comercial, facturación, fondos claros y documentos impresos.'
    },
    {
      id: 'logo_futura_horizontal',
      name: 'Logo Canónico Horizontal (Web & Header)',
      imageUrl: '/showcase/futura_logo_horizontal.png',
      description: 'Lockup horizontal para barras de navegación web, firmas de correo y banners.'
    }
  ],
  discardedLogos: [],
  trainingMaterial: [
    '/showcase/futura_mockup_lobby.png',
    '/showcase/futura_mockup_camiseta.png'
  ],
  savedMockups: [
    {
      id: 'mockup_futura_lobby',
      imageUrl: '/showcase/futura_mockup_lobby.png',
      prompt: 'Sede Corporativa & Lobby 3D con letrero retroiluminado LED neón sobre concreto pulido y madera.',
      createdAt: '2026-09-10T01:30:00.000Z'
    },
    {
      id: 'mockup_futura_tshirt',
      imageUrl: '/showcase/futura_mockup_camiseta.png',
      prompt: 'Merchandising & Camiseta Streetwear Negra con serigrafía de alta definición de la marca FUTURA.',
      createdAt: '2026-09-10T01:30:00.000Z'
    }
  ],
  savedFlyers: [
    {
      id: 'flyer_futura_prestigio',
      imageUrl: '/showcase/futura_flyer_prestigio.png',
      headline: 'FUTURA — AGENCIA CREATIVA & IA',
      subtext: 'Estrategia Digital 360°, Branding Canónico y Campañas Comerciales',
      badge: 'ESTRATEGIA 360°',
      format: '9:16 Story / Reel',
      style: 'Editorial Luxury Magazine',
      createdAt: '2026-09-10T01:33:00.000Z'
    },
    {
      id: 'flyer_futura_conversion',
      imageUrl: '/showcase/futura_flyer_conversion.png',
      headline: 'IMPULSA TU NEGOCIO',
      subtext: 'Pack Branding 360° con Identidad Visual Completa y Manual de Marca',
      badge: 'PACK BRANDING 360°',
      format: '9:16 Story / Reel',
      style: 'High Conversion Marketing',
      createdAt: '2026-09-10T01:33:30.000Z'
    },
    {
      id: 'flyer_futura_soluciones',
      imageUrl: '/showcase/futura_flyer_soluciones.png',
      headline: 'SOLUCIONES CREATIVAS',
      subtext: 'Branding · Contenido Publicitario · Inteligencia Artificial',
      badge: 'FUTURA.AGENCY',
      format: '9:16 Story / Reel',
      style: 'Cyber Minimalist Tech',
      createdAt: '2026-09-10T01:34:00.000Z'
    }
  ],
  discardedFlyers: [],
  methodology: 'SPE',
  brandGuidelines: {
    primaryColor: '#00F5FF',
    secondaryColor: '#0A0A1A',
    tone: 'Innovador, Futurista, Estratégico y Persuasivo',
    instagram: '@futura.agency'
  },
  instagram: '@futura.agency',
  legalRif: 'V-24829302-7'
};

export const FUTURA_GALLERY_ASSETS = [
  {
    id: 'asset_futura_logo_dark',
    imageUrl: '/showcase/futura_logo_dark.png',
    brandName: 'FUTURA',
    format: 'Logotipo',
    style: 'Vector Minimalista 2D Neón',
    strategy: 'Logotipo principal dark mode de alta definición'
  },
  {
    id: 'asset_futura_logo_light',
    imageUrl: '/showcase/futura_logo_light.png',
    brandName: 'FUTURA',
    format: 'Logotipo',
    style: 'Corporativo Fondo Claro',
    strategy: 'Logotipo corporativo para papelería y fondos claros'
  },
  {
    id: 'asset_futura_logo_horiz',
    imageUrl: '/showcase/futura_logo_horizontal.png',
    brandName: 'FUTURA',
    format: 'Logotipo',
    style: 'Lockup Horizontal Web',
    strategy: 'Logotipo horizontal para barra de navegación web y banners'
  },
  {
    id: 'asset_futura_flyer_1',
    imageUrl: '/showcase/futura_flyer_prestigio.png',
    brandName: 'FUTURA',
    format: 'Flyer 9:16',
    style: 'Editorial Luxury Magazine',
    strategy: 'Campaña de Lanzamiento y Reconocimiento de Marca'
  },
  {
    id: 'asset_futura_flyer_2',
    imageUrl: '/showcase/futura_flyer_conversion.png',
    brandName: 'FUTURA',
    format: 'Flyer 9:16',
    style: 'High Conversion Marketing',
    strategy: 'Campaña de Oferta y Conversión Directa 360°'
  },
  {
    id: 'asset_futura_flyer_3',
    imageUrl: '/showcase/futura_flyer_soluciones.png',
    brandName: 'FUTURA',
    format: 'Flyer 9:16',
    style: 'Cyber Minimalist Tech',
    strategy: 'Showcase de Soluciones Digitales y Servicios'
  },
  {
    id: 'asset_futura_mockup_lobby',
    imageUrl: '/showcase/futura_mockup_lobby.png',
    brandName: 'FUTURA',
    format: 'Mockup 3D',
    style: 'Arquitectura & Interiorismo',
    strategy: 'Sede Corporativa con letrero neón 3D retroiluminado'
  },
  {
    id: 'asset_futura_mockup_tshirt',
    imageUrl: '/showcase/futura_mockup_camiseta.png',
    brandName: 'FUTURA',
    format: 'Mockup 3D',
    style: 'Indumentaria Streetwear',
    strategy: 'Merchandising oficial en camiseta negra premium'
  },
  {
    id: 'asset_aura_logo_lockup',
    imageUrl: '/showcase/aura_logo_lockup.jpg',
    brandName: 'AURA COFFEE',
    format: 'Logotipo',
    style: 'Lockup Corporativo Comercial',
    strategy: 'Identidad oficial de tostaduría artesanal con emblema y tipografía'
  },
  {
    id: 'asset_aura_logo_isotipo',
    imageUrl: '/showcase/aura_logo_isotipo.jpg',
    brandName: 'AURA COFFEE',
    format: 'Logotipo',
    style: 'Isotipo Figurativo Puro 2D',
    strategy: 'Símbolo botánico y grano de café para sellos y empaques reducidos'
  },
  {
    id: 'asset_aura_logo_monograma',
    imageUrl: '/showcase/aura_logo_monograma.jpg',
    brandName: 'AURA COFFEE',
    format: 'Logotipo',
    style: 'Monograma Heráldico con Inicial',
    strategy: 'Emblema con corona de laurel para cosechas limitadas'
  },
  {
    id: 'asset_aura_logo_dark',
    imageUrl: '/showcase/aura_logo_prestige_dark.jpg',
    brandName: 'AURA COFFEE',
    format: 'Logotipo',
    style: 'Prestige Dark OLED',
    strategy: 'Estampado en hot-stamping dorado sobre negro obsidiana'
  },
  {
    id: 'asset_aura_flyer',
    imageUrl: '/showcase/aura_flyer_comercial.jpg',
    brandName: 'AURA COFFEE',
    format: 'Flyer Publicitario',
    style: 'Editorial Gastronomy',
    strategy: 'Campaña publicitaria de extracción artesanal pour-over'
  },
  {
    id: 'asset_aura_mockup',
    imageUrl: '/showcase/aura_mockup_packaging.jpg',
    brandName: 'AURA COFFEE',
    format: 'Mockup 3D',
    style: 'Packaging & Merchandising',
    strategy: 'Bolsa stand-up pouch y taza de cerámica sobre piedra arquitectónica'
  }
];

export const CANONICAL_AURA_BRAND: ProjectContext = {
  id: 'canonical_aura_brand',
  name: 'AURA COFFEE',
  description: 'Misión: Transformar el ritual del café en una experiencia multisensorial con granos de origen único, tueste artesanal en pequeños lotes y pastelería de autor.\n\nVisión: Ser la tostaduría de especialidad de referencia que fusiona el arte botánico del café con hospitalidad de vanguardia.\n\nValores: Excelencia artesanal, sostenibilidad ética, maestría en extracción y diseño premium.\n\nTono: Sofisticado, cálido, artesanal, evocador y de alta autoridad gastronómica.',
  logos: [
    '/showcase/aura_logo_lockup.jpg',
    '/showcase/aura_logo_isotipo.jpg',
    '/showcase/aura_logo_monograma.jpg',
    '/showcase/aura_logo_prestige_dark.jpg'
  ],
  logoVariations: [
    {
      id: 'logo_aura_lockup',
      name: 'Slot 2: Lockup Corporativo Comercial (Principal)',
      imageUrl: '/showcase/aura_logo_lockup.jpg',
      description: 'Identificador institucional balanceado con emblema circular botánico y tipografía serif comercial.'
    },
    {
      id: 'logo_aura_isotipo',
      name: 'Slot 1: Isotipo Figurativo Puro 2D',
      imageUrl: '/showcase/aura_logo_isotipo.jpg',
      description: 'Símbolo minimalista de brote botánico y grano de café para favicons, sellos y aplicaciones reducidas.'
    },
    {
      id: 'logo_aura_monograma',
      name: 'Slot 3: Monograma Heráldico con Inicial',
      imageUrl: '/showcase/aura_logo_monograma.jpg',
      description: 'Emblema heráldico con inicial A coronada, filigrana y laurel para packaging de edición limitada.'
    },
    {
      id: 'logo_aura_prestige_dark',
      name: 'Slot 4: Edición Prestige Dark (Medios Oscuros)',
      imageUrl: '/showcase/aura_logo_prestige_dark.jpg',
      description: 'Versión dorada en hot-stamping sobre fondo negro obsidiana para medios digitales oscuros y OLED.'
    }
  ],
  discardedLogos: [],
  trainingMaterial: [
    '/showcase/aura_mockup_packaging.jpg'
  ],
  savedMockups: [
    {
      id: 'mockup_aura_packaging',
      imageUrl: '/showcase/aura_mockup_packaging.jpg',
      prompt: 'Packaging Stand-Up Pouch en negro mate con estampado dorado en hot-stamping y taza de café artesanal sobre piedra arquitectónica.',
      createdAt: '2026-09-10T22:35:00.000Z'
    }
  ],
  savedFlyers: [
    {
      id: 'flyer_aura_artisanal',
      imageUrl: '/showcase/aura_flyer_comercial.jpg',
      headline: 'ARTISANAL POUR-OVER: THE PERFECT BREW',
      subtext: 'Extracción artesanal y granos tostados al punto exacto con métodos de origen',
      badge: 'COSECHA ESPECIAL',
      format: '3:4 Cartel Editorial',
      style: 'Editorial Gastronomic Photography',
      createdAt: '2026-09-10T22:35:00.000Z'
    }
  ],
  discardedFlyers: [],
  methodology: 'SPE',
  brandGuidelines: {
    primaryColor: '#D97706',
    secondaryColor: '#18181B',
    tone: 'Cálido, Artesanal, Sofisticado y Gourmet',
    instagram: '@auracoffee.roasters'
  },
  instagram: '@auracoffee.roasters',
  legalRif: 'J-50123894-0'
};
