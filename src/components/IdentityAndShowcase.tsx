import React, { useState } from 'react';
import { 
  Sparkles, 
  Layers, 
  Search, 
  Target, 
  Zap, 
  TrendingUp, 
  Maximize, 
  ShieldCheck, 
  Eye, 
  ArrowRight, 
  CheckCircle2, 
  X, 
  Maximize2, 
  Download, 
  Image as ImageIcon, 
  Box, 
  Palette, 
  Compass, 
  Briefcase,
  Flame,
  Award,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export interface IdentityAndShowcaseProps {
  setActiveTab: (tab: string) => void;
  onSelectInspirationPrompt?: (prompt: string, generationType?: 'logos' | 'flyers' | 'products' | 'copys') => void;
}

interface ShowcaseItem {
  id: string;
  brandName: string;
  niche: string;
  type: 'flyer' | 'mockup' | 'logo';
  typeLabel: string;
  title: string;
  description: string;
  imageUrl: string;
  badge: string;
  badgeColor: string;
  promptSnippet: string;
}

const ALL_SHOWCASE_ITEMS: ShowcaseItem[] = [
  // ─── FUTURA (Canónica) ───
  {
    id: 'futura-flyer',
    brandName: 'FUTURA',
    niche: 'Agencia Creativa & Estrategia Digital con IA',
    type: 'flyer',
    typeLabel: 'Flyer Publicitario',
    badge: 'ESTÁNDAR CANÓNICO',
    badgeColor: 'border-cyan-500/40 text-cyan-300 bg-cyan-500/10',
    title: 'Flyer de Prestigio & Transformación 360°',
    description: 'Composición publicitaria completa con cabecera de marca, titular comercial tipográfico nítido y balance cromático cian y magenta.',
    imageUrl: '/showcase/futura_flyer_prestigio.png',
    promptSnippet: 'Flyer publicitario de prestigio corporativo en formato vertical 4:5 con estética cyberpunk elegante, volumetría de estudio y logotipo oficial FUTURA.'
  },
  {
    id: 'futura-mockup',
    brandName: 'FUTURA',
    niche: 'Agencia Creativa & Estrategia Digital con IA',
    type: 'mockup',
    typeLabel: 'Producto Personalizado',
    badge: 'ARQUITECTURA COMERCIAL',
    badgeColor: 'border-brand-primary/40 text-brand-primary bg-brand-primary/10',
    title: 'Sede Corporativa & Lobby 3D Neón',
    description: 'Render volumétrico fotorrealista 8K de recepción corporativa con señalética LED retroiluminada en muro arquitectónico.',
    imageUrl: '/showcase/futura_mockup_lobby.png',
    promptSnippet: 'Producto Personalizado de letrero corporativo retroiluminado neón en pared de concreto arquitectónico y madera para sede principal.'
  },
  {
    id: 'futura-logo',
    brandName: 'FUTURA',
    niche: 'Agencia Creativa & Estrategia Digital con IA',
    type: 'logo',
    typeLabel: 'Logotipo Oficial',
    badge: 'IDENTIDAD 2D VECTORIAL',
    badgeColor: 'border-purple-500/40 text-purple-300 bg-purple-500/10',
    title: 'Emblema Oficial Dark Edition',
    description: 'Trazado vectorial plano con isotipo geométrico estilizado y tipografía sans-serif de alto impacto sobre fondo oscuro.',
    imageUrl: '/showcase/futura_logo_dark.png',
    promptSnippet: 'Logotipo minimalista vectorial 2D en fondo negro sólido con monograma tecnológico estilizado y wordmark de alta legibilidad.'
  },

  // ─── AURA COFFEE ───
  {
    id: 'aura-flyer',
    brandName: 'AURA COFFEE',
    niche: 'Tostaduría de Especialidad & Café de Autor',
    type: 'flyer',
    typeLabel: 'Flyer Publicitario',
    badge: 'GASTRONOMÍA & AUTOR',
    badgeColor: 'border-amber-500/40 text-amber-300 bg-amber-500/10',
    title: 'Extracción Artesanal Pour-Over',
    description: 'Afiche comercial editorial con fotografía culinaria de alta gama, iluminación dorada cálida y llamado a la acción directo.',
    imageUrl: '/showcase/aura_flyer_comercial.jpg',
    promptSnippet: 'Flyer publicitario vertical 4:5 para barra de café de especialidad, método pour-over con granos tostados e iluminación volumétrica cálida.'
  },
  {
    id: 'aura-mockup',
    brandName: 'AURA COFFEE',
    niche: 'Tostaduría de Especialidad & Café de Autor',
    type: 'mockup',
    typeLabel: 'Producto Personalizado',
    badge: 'PACKAGING PREMIUM',
    badgeColor: 'border-amber-600/40 text-amber-400 bg-amber-600/10',
    title: 'Packaging Stand-Up Pouch & Taza Cerámica',
    description: 'Empaque de café en negro mate con acabado hot-stamping dorado y taza artesanal sobre textura de piedra arquitectónica.',
    imageUrl: '/showcase/aura_mockup_packaging.jpg',
    promptSnippet: 'Producto Personalizado de bolsa stand-up pouch de café negro mate con logotipo dorado metalizado en relieve y taza cerámica sobre losa de piedra.'
  },
  {
    id: 'aura-logo',
    brandName: 'AURA COFFEE',
    niche: 'Tostaduría de Especialidad & Café de Autor',
    type: 'logo',
    typeLabel: 'Logotipo Oficial',
    badge: 'VECTOR 2D',
    badgeColor: 'border-amber-500/40 text-amber-300 bg-amber-500/10',
    title: 'Isotipo Gráfico & Monograma Tostaduría',
    description: 'Emblema minimalista que fusiona el grano de café con ondas de vapor y tipografía serif clásica de alta costura gastronómica.',
    imageUrl: '/showcase/aura_logo.jpg',
    promptSnippet: 'Logotipo vectorial 2D para tostaduría de café de autor, isotipo geométrico fino y tipografía serif elegante sobre blanco puro.'
  },

  // ─── LAZOS PAULI ───
  {
    id: 'lazos-flyer',
    brandName: 'LAZOS PAULI',
    niche: 'Accesorios Infantiles de Alta Costura',
    type: 'flyer',
    typeLabel: 'Flyer Publicitario',
    badge: 'MODA INFANTIL',
    badgeColor: 'border-fuchsia-500/40 text-fuchsia-300 bg-fuchsia-500/10',
    title: 'Colección Dulzura Real',
    description: 'Póster publicitario de boutique infantil con lazos artesanales en turquesa y fucsia sobre fondo pastel con iluminación de estudio.',
    imageUrl: '/showcase/lazos_pauli_flyer.png',
    promptSnippet: 'Flyer publicitario de boutique infantil con lazos artesanales de satén, atmósfera pastel delicada y titular tipográfico elegante.'
  },
  {
    id: 'lazos-mockup',
    brandName: 'LAZOS PAULI',
    niche: 'Accesorios Infantiles de Alta Costura',
    type: 'mockup',
    typeLabel: 'Producto Personalizado',
    badge: 'PACKAGING BOUTIQUE',
    badgeColor: 'border-fuchsia-600/40 text-fuchsia-300 bg-fuchsia-600/10',
    title: 'Caja Regalo Rígida de Lujo',
    description: 'Estuche de regalo con acabado mate, lazo de cinta decorativa y el sello oficial de la marca grabado en relieve.',
    imageUrl: '/showcase/lazos_pauli_mockup.png',
    promptSnippet: 'Producto Personalizado de caja de regalo rígida boutique con lazo de cinta de seda e isotipo oficial estampado al frente.'
  },
  {
    id: 'lazos-logo',
    brandName: 'LAZOS PAULI',
    niche: 'Accesorios Infantiles de Alta Costura',
    type: 'logo',
    typeLabel: 'Logotipo Oficial',
    badge: 'ISOTIPO VECTORIAL',
    badgeColor: 'border-fuchsia-500/40 text-fuchsia-300 bg-fuchsia-500/10',
    title: 'Isotipo de Lazo Vectorial',
    description: 'Trazado vectorial impecable de lazo con cintas en degradé turquesa y fucsia con tipografía moderna infantil.',
    imageUrl: '/showcase/lazos_pauli_logo.png',
    promptSnippet: 'Logotipo vectorial plano 2D de lazo infantil con cintas estilizadas en turquesa y magenta con tipografía caligráfica moderna.'
  },

  // ─── NOIR PARFUMS ───
  {
    id: 'noir-flyer',
    brandName: 'NOIR PARFUMS',
    niche: 'Haute Parfumerie & Fragancias de Lujo',
    type: 'flyer',
    typeLabel: 'Flyer Publicitario',
    badge: 'ALTA GAMA',
    badgeColor: 'border-yellow-500/40 text-yellow-300 bg-yellow-500/10',
    title: 'The Essence of Midnight',
    description: 'Fotografía comercial de frasco de cristal tallado sobre mármol negro con volutas de humo dorado y tipografía serif de lujo.',
    imageUrl: '/showcase/noir_parfums_flyer.jpg',
    promptSnippet: 'Flyer publicitario de alta perfumería con frasco de cristal negro y dorado sobre mármol oscuro con niebla y tipografía serif editorial.'
  },
  {
    id: 'noir-mockup',
    brandName: 'NOIR PARFUMS',
    niche: 'Haute Parfumerie & Fragancias de Lujo',
    type: 'mockup',
    typeLabel: 'Producto Personalizado',
    badge: 'ESTUCHE DE LUJO',
    badgeColor: 'border-yellow-600/40 text-yellow-400 bg-yellow-600/10',
    title: 'Estuche Rígido & Bolsa Boutique Noir',
    description: 'Packaging de lujo en negro mate con estampado en pan de oro metalizado y asas de cordón trenzado.',
    imageUrl: '/showcase/noir_parfums_mockup.jpg',
    promptSnippet: 'Producto Personalizado de packaging de fragancia de lujo en caja negra mate con stamping dorado y bolsa comercial con cordón trenzado.'
  },
  {
    id: 'noir-logo',
    brandName: 'NOIR PARFUMS',
    niche: 'Haute Parfumerie & Fragancias de Lujo',
    type: 'logo',
    typeLabel: 'Logotipo Oficial',
    badge: 'SELLO VECTORIAL',
    badgeColor: 'border-yellow-500/40 text-yellow-300 bg-yellow-500/10',
    title: 'Sello Circular Haute Parfumerie',
    description: 'Emblema circular en oro y negro con silueta geométrica de frasco de perfume y trazos vectoriales limpios.',
    imageUrl: '/showcase/noir_parfums_logo.png',
    promptSnippet: 'Logotipo circular vectorial 2D en oro y negro con emblema de frasco estilizado y tipografía serif francesa de alta costura.'
  },

  // ─── TORQUE AUTO WORKS ───
  {
    id: 'torque-flyer',
    brandName: 'TORQUE AUTO WORKS',
    niche: 'Servicio Automotriz & Taller Dyno Performance',
    type: 'flyer',
    typeLabel: 'Flyer Publicitario',
    badge: 'AUTOMOTRIZ',
    badgeColor: 'border-red-500/40 text-red-300 bg-red-500/10',
    title: 'Maximum Dyno Performance',
    description: 'Composición dinámica de alto octanaje con vehículo deportivo en banco de pruebas, chispas de dinamómetro y oferta de diagnóstico.',
    imageUrl: '/showcase/torque_auto_flyer.jpg',
    promptSnippet: 'Flyer publicitario comercial automotriz para taller de alto rendimiento con vehículo deportivo en banco dyno y badges de potencia.'
  },
  {
    id: 'torque-mockup',
    brandName: 'TORQUE AUTO WORKS',
    niche: 'Servicio Automotriz & Taller Dyno Performance',
    type: 'mockup',
    typeLabel: 'Producto Personalizado',
    badge: 'INDUMENTARIA TALLER',
    badgeColor: 'border-red-600/40 text-red-400 bg-red-600/10',
    title: 'Camiseta Pit-Crew Oficial (Plano Frontal 0°)',
    description: 'Camiseta de algodón negro pesado con el escudo de TORQUE en serigrafía de alta densidad sobre hormigón de garaje.',
    imageUrl: '/showcase/torque_auto_mockup.jpg',
    promptSnippet: 'Mockup textil plano cenital de camiseta negra de mecánico con serigrafía roja y blanca de TORQUE sobre suelo de taller.'
  },
  {
    id: 'torque-logo',
    brandName: 'TORQUE AUTO WORKS',
    niche: 'Servicio Automotriz & Taller Dyno Performance',
    type: 'logo',
    typeLabel: 'Logotipo Oficial',
    badge: 'ESCUDO VECTORIAL',
    badgeColor: 'border-red-500/40 text-red-300 bg-red-500/10',
    title: 'Escudo Dinámico Automotriz',
    description: 'Emblema heráldico moderno con engranaje, pistones y tipografía en cursiva itálica de alta velocidad.',
    imageUrl: '/showcase/torque_auto_logo.png',
    promptSnippet: 'Logotipo vectorial 2D de escudo automotriz con engranaje y pistones estilizados en rojo y gris oscuro con tipografía deportiva rápida.'
  },

  // ─── AUREA JOYERÍA ───
  {
    id: 'aurea-flyer',
    brandName: 'ÁUREA JOYERÍA',
    niche: 'Joyería Fina & Orfebrería de Autor',
    type: 'flyer',
    typeLabel: 'Flyer Publicitario',
    badge: 'ORFEBRERÍA & ESMERALDAS',
    badgeColor: 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10',
    title: 'Colección Esmeraldas de Alta Joyería',
    description: 'Iluminación macro de anillo de oro blanco con esmeralda colombiana sobre terciopelo esmeralda y destellos prismáticos.',
    imageUrl: '/showcase/aurea_joyeria_flyer.jpg',
    promptSnippet: 'Flyer publicitario macro de alta joyería con anillo solitario de esmeralda sobre terciopelo oscuro con destellos diamantinos y tipografía dorada.'
  },
  {
    id: 'aurea-mockup',
    brandName: 'ÁUREA JOYERÍA',
    niche: 'Joyería Fina & Orfebrería de Autor',
    type: 'mockup',
    typeLabel: 'Producto Personalizado',
    badge: 'ESTUCHE JOYERO',
    badgeColor: 'border-emerald-600/40 text-emerald-400 bg-emerald-600/10',
    title: 'Cofre de Joyería en Cuero Verde Esmeralda',
    description: 'Cofre joyero rígido forrado en piel italiana verde bosque con logo grabado en oro metalizado.',
    imageUrl: '/showcase/aurea_joyeria_mockup.jpg',
    promptSnippet: 'Producto Personalizado de estuche de joyería en piel esmeralda con interiores de gamuza y logotipo oficial estampado en oro.'
  },
  {
    id: 'aurea-logo',
    brandName: 'ÁUREA JOYERÍA',
    niche: 'Joyería Fina & Orfebrería de Autor',
    type: 'logo',
    typeLabel: 'Logotipo Oficial',
    badge: 'MONOGRAMA VECTORIAL',
    badgeColor: 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10',
    title: 'Monograma Gemológico Áurea',
    description: 'Isotipo de líneas finas de facetas de diamante engarzadas en la letra A con tipografía serif refinada.',
    imageUrl: '/showcase/aurea_joyeria_logo.png',
    promptSnippet: 'Logotipo vectorial 2D para joyería de autor, monograma geométrico de facetas de gema en oro fino sobre blanco puro.'
  },

  // ─── FRUVE MERCADO ───
  {
    id: 'fruve-flyer',
    brandName: 'FRUVE MERCADO',
    niche: 'Frutas, Verduras & Mercado Orgánico',
    type: 'flyer',
    typeLabel: 'Flyer Publicitario',
    badge: 'ORGÁNICO & FRESCO',
    badgeColor: 'border-lime-500/40 text-lime-300 bg-lime-500/10',
    title: '100% Fresco del Campo a tu Mesa',
    description: 'Fotografía cenital de vegetales y frutas frescas con gotas de agua, canastas de madera y lista de precios de temporada.',
    imageUrl: '/showcase/fruve_flyer.jpg',
    promptSnippet: 'Flyer publicitario de mercado orgánico con frutas y vegetales frescos recién cosechados con gotas de agua y precios claros.'
  },
  {
    id: 'fruve-mockup',
    brandName: 'FRUVE MERCADO',
    niche: 'Frutas, Verduras & Mercado Orgánico',
    type: 'mockup',
    typeLabel: 'Producto Personalizado',
    badge: 'PACKAGING ECOLÓGICO',
    badgeColor: 'border-lime-600/40 text-lime-400 bg-lime-600/10',
    title: 'Caja de Madera & Bolsa Kraft Ecológica',
    description: 'Canasta de madera rústica con logotipo quemado a fuego y bolsa de papel kraft reciclado.',
    imageUrl: '/showcase/fruve_mockup.jpg',
    promptSnippet: 'Producto Personalizado de empaque ecológico para mercado de alimentos frescos, bolsa de papel kraft con logotipo verde y caja de madera rústica.'
  },
  {
    id: 'fruve-logo',
    brandName: 'FRUVE MERCADO',
    niche: 'Frutas, Verduras & Mercado Orgánico',
    type: 'logo',
    typeLabel: 'Logotipo Oficial',
    badge: 'IDENTIDAD ECOLÓGICA',
    badgeColor: 'border-lime-500/40 text-lime-300 bg-lime-500/10',
    title: 'Isotipo Hoja & Manzana Vectorial',
    description: 'Diseño limpio y orgánico en dos tonos de verde con líneas curvas amigables y tipografía sans-serif redondeada.',
    imageUrl: '/showcase/fruve_logo.png',
    promptSnippet: 'Logotipo vectorial 2D orgánico con silueta de hoja y fruta en verde manzana vibrante sobre fondo blanco puro.'
  },


];

export default function IdentityAndShowcase({ setActiveTab, onSelectInspirationPrompt }: IdentityAndShowcaseProps) {
  // Tab state: 'methodology' | 'gallery' | 'manifesto'
  const [activeSubTab, setActiveSubTab] = useState<'methodology' | 'gallery' | 'manifesto'>('gallery');

  // Filter state for Gallery
  const [filterType, setFilterType] = useState<'all' | 'flyer' | 'mockup' | 'logo'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected SPE Phase
  const [selectedPhaseIndex, setSelectedPhaseIndex] = useState(0);

  // Zoom / Lightbox Modal
  const [activeZoomItem, setActiveZoomItem] = useState<ShowcaseItem | null>(null);

  const spePhases = [
    { 
      number: '01',
      name: 'Investigación', 
      icon: Search, 
      color: 'text-blue-400', 
      borderColor: 'border-blue-500/40',
      bgColor: 'bg-blue-500/10',
      desc: 'Análisis de mercado, benchmarking de competencia y detección de vacíos de demanda.',
      title: 'Auditoría de Mercado y Entorno Comercial',
      longDesc: 'Analizamos profundamente el ecosistema donde compite tu marca. No solo miramos qué hace la competencia, sino los vacíos desatendidos que puedes conquistar para posicionarte con ventaja competitiva antes de invertir en publicidad.',
      deliverables: [
        'Auditoría visual de competidores directos e indirectos',
        'Detección de vacíos de oferta y ángulos de diferenciación',
        'Perfil del cliente ideal y disparadores psicológicos de compra'
      ],
      prompt: 'FUTURA, iniciemos la Fase 1 de Investigación SPE para mi negocio. Necesito auditar los competidores de mi nicho y encontrar el ángulo de venta diferenciador más rentable.'
    },
    { 
      number: '02',
      name: 'Estrategia', 
      icon: Target, 
      color: 'text-purple-400', 
      borderColor: 'border-purple-500/40',
      bgColor: 'bg-purple-500/10',
      desc: 'Planificación de impacto, Propuesta de Valor Única (PVU) y arquitectura de mensaje.',
      title: 'Plan de Impacto SPE y Propuesta de Valor Única',
      longDesc: 'Estructuramos la hoja de ruta que transforma curiosos en compradores. La estrategia comercial es el 80% del éxito: si el mensaje y la oferta no son irresistibles, el mejor diseño del mundo no logrará ventas consistentes.',
      deliverables: [
        'Propuesta de Valor Única (PVU) clara y contundente',
        'Titular gancho y arquitectura de oferta irresistible',
        'Embudo de conversión comercial (del scroll a la compra)'
      ],
      prompt: 'FUTURA, desarrollemos la Fase 2 de Estrategia SPE. Ayúdame a definir la Propuesta de Valor Única (PVU) y la oferta gancho para mi producto o servicio.'
    },
    { 
      number: '03',
      name: 'Despliegue', 
      icon: Zap, 
      color: 'text-amber-400', 
      borderColor: 'border-amber-500/40',
      bgColor: 'bg-amber-500/10',
      desc: 'Materialización visual de alta gama: logos vectoriales, flyers comerciales y producto personalizado.',
      title: 'Materialización de Activos Gráficos de Alto Rendimiento',
      longDesc: 'Transformamos la estrategia en piezas comerciales listas para publicar y vender. Aplicamos el principio rector "Results over Aesthetics" para que cada flyer, logotipo o render en empaque cumpla una función de captación y cierre de ventas.',
      deliverables: [
        'Logotipo oficial vectorial en formatos .SVG y .PNG de alta resolución',
        'Flyers comerciales completos con logotipo, titular y sello RIF',
        'Producto Personalizado fotorrealistas en botellas, cajas, vasos y textiles corporativos',
        'Copys de venta estructurados con ganchos, beneficios y llamados a la acción'
      ],
      prompt: 'FUTURA, activemos la Fase 3 de Despliegue SPE. Quiero producir los activos comerciales de mi marca (flyer publicitario, logotipo y Productos Personalizados).'
    },
    { 
      number: '04',
      name: 'Optimización', 
      icon: TrendingUp, 
      color: 'text-emerald-400', 
      borderColor: 'border-emerald-500/40',
      bgColor: 'bg-emerald-500/10',
      desc: 'Pruebas A/B de diseño, lectura de rendimiento y refinamiento de conversión.',
      title: 'Análisis de Rendimiento Real y Pruebas A/B',
      longDesc: 'Los resultados mandan. Evaluamos qué elementos visuales y textos detienen el scroll del usuario y generan clics. Refinamos cada pieza creativa para maximizar el retorno de inversión publicitaria de tu negocio.',
      deliverables: [
        'Variaciones A/B de titulares y colores de contraste',
        'Ajustes de diagramación según lectura en teléfonos móviles',
        'Optimización continua de llamados a la acción (CTAs)'
      ],
      prompt: 'FUTURA, optimicemos mis piezas publicitarias bajo la Fase 4 de Optimización SPE. Quiero hacer pruebas A/B de titulares y llamados a la acción para aumentar ventas.'
    },
    { 
      number: '05',
      name: 'Escalamiento', 
      icon: Maximize, 
      color: 'text-rose-400', 
      borderColor: 'border-rose-500/40',
      bgColor: 'bg-rose-500/10',
      desc: 'Expansión de formatos, pauta publicitaria y consolidación de liderazgo de nicho.',
      title: 'Expansión y Dominio Comercial de Nicho',
      longDesc: 'Cuando una campaña valida ventas, la escalamos con fuerza. Diversificamos formatos para Feed de Instagram (4:5), Estados de WhatsApp y Reels (9:16), banners web (16:9) y catálogos de WhatsApp Business para dominar tu mercado local y regional.',
      deliverables: [
        'Adaptación multicanal a formatos 4:5, 9:16, 1:1 y 16:9',
        'Estrategia de contenido para pauta publicitaria (Meta Ads & WhatsApp)',
        'Consolidación de identidad corporativa de alto prestigio'
      ],
      prompt: 'FUTURA, entremos en la Fase 5 de Escalamiento SPE. Necesito adaptar mi campaña publicitaria a todos los formatos comerciales (Feed 4:5, Estados 9:16 y Catálogo 1:1).'
    }
  ];

  const filteredItems = ALL_SHOWCASE_ITEMS.filter(item => {
    const matchesType = filterType === 'all' || item.type === filterType;
    const matchesSearch = !searchQuery.trim() || 
      item.brandName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.niche.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const handleApplyPrompt = (prompt: string, type?: 'logos' | 'flyers' | 'products' | 'copys') => {
    if (onSelectInspirationPrompt) {
      onSelectInspirationPrompt(prompt, type);
    } else {
      setActiveTab('studio');
    }
  };

  return (
    <div className="w-full space-y-8 pb-16 text-left animate-fadeIn">
      {/* ───────────────────────────────────────────────────────────────────── */}
      {/* HERO HEADER: IDENTITY & METHODOLOGY BANNER                            */}
      {/* ───────────────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0c0d18] via-[#07080e] to-[#040508] p-6 sm:p-8 md:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-primary/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-brand-primary/15 border border-brand-primary/40 text-brand-primary font-mono text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                FUTURE MARKETING · ESTÁNDAR CANÓNICO
              </span>
              <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 font-mono text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                SISTEMA PENTAGONAL DE EJECUCIÓN (SPE)
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-black tracking-tight text-white leading-tight">
              Identidad de Marca & Portafolio de Muestras 360°
            </h1>

            <p className="text-slate-300 text-sm md:text-base leading-relaxed">
              Explora las credenciales de <strong className="text-white font-bold">Future Marketing</strong>, el método de producción comercial <strong className="text-cyan-400 font-bold">SPE</strong> y la galería de referencias reales generadas para negocios de distintos sectores con nuestro motor de inteligencia artificial.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('studio')}
              className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-primary via-fuchsia-600 to-cyan-500 hover:opacity-95 text-white font-mono text-xs font-bold uppercase tracking-wider transition-all shadow-xl shadow-brand-primary/20 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              <span>Abrir Chat con FUTURA</span>
            </button>
          </div>
        </div>

        {/* ─── TABS DE NAVEGACIÓN INTERNA ─── */}
        <div className="mt-8 pt-6 border-t border-white/10 flex items-center gap-2 sm:gap-3 flex-wrap">
          <button
            onClick={() => setActiveSubTab('gallery')}
            className={cn(
              "px-4 py-2 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer",
              activeSubTab === 'gallery'
                ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/25"
                : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10"
            )}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Galería de Muestras ({ALL_SHOWCASE_ITEMS.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('methodology')}
            className={cn(
              "px-4 py-2 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer",
              activeSubTab === 'methodology'
                ? "bg-cyan-500 text-black shadow-lg shadow-cyan-500/25"
                : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10"
            )}
          >
            <Target className="w-4 h-4" />
            <span>Metodología SPE (5 Fases)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('manifesto')}
            className={cn(
              "px-4 py-2 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer",
              activeSubTab === 'manifesto'
                ? "bg-purple-600 text-white shadow-lg shadow-purple-600/25"
                : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10"
            )}
          >
            <Award className="w-4 h-4" />
            <span>Manifiesto Future Marketing</span>
          </button>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────────────── */}
      {/* SUB-VIEW 1: GALERÍA DE MUESTRAS E IMÁGENES DE REFERENCIA              */}
      {/* ───────────────────────────────────────────────────────────────────── */}
      {activeSubTab === 'gallery' && (
        <div className="space-y-6">
          {/* Barra de Filtros & Búsqueda */}
          <div className="p-4 rounded-2xl bg-[#090b14] border border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Filter Pills */}
            <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
              {[
                { id: 'all', label: 'Todos los Activos', count: ALL_SHOWCASE_ITEMS.length },
                { id: 'flyer', label: 'Flyers Publicitarios', count: ALL_SHOWCASE_ITEMS.filter(i => i.type === 'flyer').length },
                { id: 'mockup', label: 'Producto Personalizado en Empaque', count: ALL_SHOWCASE_ITEMS.filter(i => i.type === 'mockup').length },
                { id: 'logo', label: 'Logotipos Oficiales', count: ALL_SHOWCASE_ITEMS.filter(i => i.type === 'logo').length }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setFilterType(f.id as any)}
                  className={cn(
                    "px-3 py-1.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer",
                    filterType === f.id
                      ? "bg-white text-black font-black shadow-md"
                      : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10"
                  )}
                >
                  <span>{f.label}</span>
                  <span className={cn(
                    "px-1.5 py-0.2 rounded-md text-[9px] font-mono",
                    filterType === f.id ? "bg-black/20 text-black" : "bg-white/10 text-slate-400"
                  )}>
                    {f.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por marca o nicho..."
                className="w-full pl-9 pr-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 outline-none focus:border-brand-primary"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Grid de Tarjetas de Muestra */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="group rounded-2xl bg-gradient-to-b from-[#0c0d18] to-[#06070c] border border-white/10 hover:border-brand-primary/50 overflow-hidden shadow-xl flex flex-col transition-all hover:scale-[1.01]"
              >
                {/* Visual Preview Container */}
                <div 
                  onClick={() => setActiveZoomItem(item)}
                  className="relative aspect-square w-full bg-black/60 flex items-center justify-center p-3 cursor-zoom-in overflow-hidden"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300 drop-shadow-2xl"
                    loading="lazy"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.onerror = null;
                      target.src = '/showcase/futura_flyer_prestigio.png';
                    }}
                  />

                  {/* Top Badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className={cn(
                      "px-2.5 py-1 rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider border shadow-md backdrop-blur-md",
                      item.badgeColor
                    )}>
                      {item.badge}
                    </span>
                  </div>

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white font-mono text-xs font-bold gap-1.5 backdrop-blur-[2px]">
                    <Maximize2 className="w-4 h-4 text-brand-primary" />
                    <span>Ampliar en HD</span>
                  </div>
                </div>

                {/* Card Information */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3 border-t border-white/5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest">
                        {item.brandName}
                      </span>
                      <span className="text-[9px] font-mono text-slate-500 uppercase">
                        {item.typeLabel}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white leading-snug line-clamp-1 group-hover:text-brand-primary transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                    <button
                      onClick={() => setActiveZoomItem(item)}
                      className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Ficha</span>
                    </button>

                    <button
                      onClick={() => {
                        const targetType = item.type === 'flyer' ? 'flyers' : (item.type === 'mockup' ? 'products' : 'logos');
                        handleApplyPrompt(`Quiero diseñar un ${item.typeLabel.toLowerCase()} con estilo y dirección de arte similar a ${item.brandName}: "${item.promptSnippet}"`, targetType);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-brand-primary/15 hover:bg-brand-primary border border-brand-primary/30 text-brand-primary hover:text-white font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-sm ml-auto"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Crear Similar con FUTURA</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {filteredItems.length === 0 && (
            <div className="text-center py-16 px-4 rounded-3xl bg-[#090b14] border border-white/10 space-y-3">
              <Search className="w-8 h-8 text-slate-500 mx-auto opacity-50" />
              <h3 className="text-white font-bold text-base">No se encontraron muestras coincidentes</h3>
              <p className="text-xs text-slate-400">Intenta con otro término de búsqueda o selecciona "Todos los Activos".</p>
              <button
                onClick={() => { setFilterType('all'); setSearchQuery(''); }}
                className="mt-2 px-4 py-2 bg-brand-primary/20 text-brand-primary rounded-xl text-xs font-mono font-bold"
              >
                Restablecer Filtros
              </button>
            </div>
          )}
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────── */}
      {/* SUB-VIEW 2: SISTEMA PENTAGONAL DE EJECUCIÓN (SPE)                     */}
      {/* ───────────────────────────────────────────────────────────────────── */}
      {activeSubTab === 'methodology' && (
        <div className="space-y-8">
          {/* Header del Método SPE */}
          <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-blue-950/20 via-purple-950/20 to-brand-primary/10 border border-blue-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest px-2.5 py-1 rounded bg-cyan-500/10 border border-cyan-500/30">
                FRAMEWORK PROPIETARIO FUTURE MARKETING
              </span>
              <h2 className="text-xl md:text-2xl font-display font-black text-white">
                Sistema Pentagonal de Ejecución (SPE)
              </h2>
              <p className="text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
                El método secuencial de 5 fases estructurado por Future Marketing para garantizar que ningún diseño sea un adorno vacío, sino un activo publicitario con estrategia, propuesta de valor y capacidad de conversión real.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setActiveTab('studio')}
                className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black font-mono text-xs font-bold uppercase rounded-xl transition-all shadow-lg shadow-cyan-500/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Iniciar con Fase 1 en FUTURA</span>
              </button>
            </div>
          </div>

          {/* Stepper / Pills de las 5 Fases */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {spePhases.map((phase, idx) => {
              const isSelected = selectedPhaseIndex === idx;
              const IconComp = phase.icon;
              return (
                <button
                  key={phase.number}
                  onClick={() => setSelectedPhaseIndex(idx)}
                  className={cn(
                    "p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 relative overflow-hidden",
                    isSelected
                      ? "bg-white/10 border-white text-white shadow-xl scale-[1.02]"
                      : "bg-[#090b14] hover:bg-white/5 border-white/10 text-slate-400 hover:text-slate-200"
                  )}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[10px] font-mono font-black text-slate-500">
                      FASE {phase.number}
                    </span>
                    <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center border", phase.borderColor, phase.bgColor, phase.color)}>
                      <IconComp className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white leading-tight">
                      {phase.name}
                    </h4>
                    <p className="text-[9.5px] text-slate-400 line-clamp-1 mt-0.5">
                      {phase.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detalle Profundo de la Fase Seleccionada */}
          {(() => {
            const currentPhase = spePhases[selectedPhaseIndex];
            const CurrentIcon = currentPhase.icon;
            return (
              <motion.div
                key={currentPhase.number}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 md:p-8 rounded-3xl bg-[#090b14] border border-white/15 space-y-6 shadow-2xl"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border shadow-lg", currentPhase.borderColor, currentPhase.bgColor, currentPhase.color)}>
                      <CurrentIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">
                        FASE {currentPhase.number} DEL PROTOCOLO SPE
                      </span>
                      <h3 className="text-lg md:text-xl font-display font-black text-white">
                        {currentPhase.title}
                      </h3>
                    </div>
                  </div>

                  <button
                    onClick={() => handleApplyPrompt(currentPhase.prompt, 'copys')}
                    className="px-4 py-2.5 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-brand-primary/25"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Ejecutar Fase con FUTURA</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Target className="w-4 h-4" />
                      Objetivo Táctico de la Fase
                    </h4>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      {currentPhase.longDesc}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-mono font-bold text-brand-primary uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Entregables Tácticos Clave
                    </h4>
                    <ul className="space-y-2">
                      {currentPhase.deliverables.map((d, dIdx) => (
                        <li key={dIdx} className="flex items-start gap-2.5 text-xs text-slate-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-brand-primary mt-1.5 shrink-0" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            );
          })()}
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────── */}
      {/* SUB-VIEW 3: MANIFIESTO & CREDENCIALES FUTURE MARKETING                */}
      {/* ───────────────────────────────────────────────────────────────────── */}
      {activeSubTab === 'manifesto' && (
        <div className="space-y-8">
          {/* Manifiesto Central */}
          <div className="p-6 md:p-10 rounded-3xl bg-gradient-to-b from-[#101222] via-[#090b14] to-[#040508] border border-white/10 space-y-6 shadow-2xl">
            <div className="max-w-3xl space-y-3">
              <span className="px-3 py-1 rounded-full bg-brand-primary/15 border border-brand-primary/40 text-brand-primary font-mono text-[10px] font-bold uppercase tracking-widest">
                EL MANIFIESTO OPERATIVO
              </span>
              <h2 className="text-2xl md:text-3xl font-display font-black text-white">
                "Results over Aesthetics"
              </h2>
              <p className="text-slate-300 text-sm md:text-base leading-relaxed">
                La estética sin conversión comercial es simple decoración. En <strong className="text-white font-bold">Future Marketing</strong> cada decisión gráfica —desde el encuadre de la fotografía hasta la escala tipográfica del precio— está calculada para captar la atención en menos de 1.8 segundos, transmitir autoridad y provocar el llamado a la acción.
              </p>
            </div>

            {/* 4 Pilares de Identidad */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold">
                  ⚡
                </div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Motor Dual 2.5</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Integración de Ideogram 3.0 para tipografía e imagotipo publicitario, combinado con FLUX.1 para composiciones hiperrealistas con fotos de producto del cliente.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
                  🏛️
                </div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Sello RIF Fiscal</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Diseño publicitario adaptado al marco fiscal formal. Trazabilidad comercial y registro de identidad corporativa en cada afiche y empaque.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <div className="w-8 h-8 rounded-xl bg-brand-primary/20 text-brand-primary flex items-center justify-center font-bold">
                  📐
                </div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Ratio 4:5 & 9:16</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Formato vertical 4:5 optimizado para ocupar el 100% de la pantalla del smartphone sin cortes al hacer scroll, multiplicando el impacto visual de venta.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                  📁
                </div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Bóveda de Marca</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Todos tus activos guardados en la nube: vectores .SVG limpios, paleta de colores corporativa y manual de identidad en PDF descargable.
                </p>
              </div>
            </div>

            {/* Paleta Canónica */}
            <div className="pt-6 border-t border-white/10 space-y-3">
              <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">
                Paleta Cromática Oficial de Future Marketing
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { name: 'Cyber Cyan', hex: '#00F5FF', role: 'Acento Primario & Energía Tecnológica' },
                  { name: 'Neon Fuchsia', hex: '#FF00FF', role: 'Impacto Comercial & Creatividad' },
                  { name: 'Void Black', hex: '#05060A', role: 'Fondo de Alto Contraste & Elegancia' },
                  { name: 'Deep Slate', hex: '#0C0D18', role: 'Paneles & Superficies de Trabajo' },
                  { name: 'Pure White', hex: '#FFFFFF', role: 'Tipografía de Alta Legibilidad' }
                ].map((c) => (
                  <div key={c.hex} className="p-3 rounded-xl bg-black/50 border border-white/10 space-y-2">
                    <div className="h-10 rounded-lg border border-white/20 shadow-inner" style={{ backgroundColor: c.hex }} />
                    <div>
                      <span className="text-[11px] font-bold text-white block">{c.name}</span>
                      <span className="text-[9.5px] font-mono text-cyan-400 font-bold block">{c.hex}</span>
                      <span className="text-[9px] text-slate-400 leading-tight block mt-0.5">{c.role}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────── */}
      {/* LIGHTBOX / ZOOM MODAL CON FICHA TÉCNICA DETALLADA                    */}
      {/* ───────────────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {activeZoomItem && (
          <div 
            onClick={() => setActiveZoomItem(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full max-h-[92vh] bg-[#090b14] border border-white/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col"
            >
              {/* Header */}
              <div className="p-4 px-6 border-b border-white/10 flex items-center justify-between bg-black/40">
                <div className="flex items-center gap-2.5">
                  <span className={cn("px-2.5 py-0.5 rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider border", activeZoomItem.badgeColor)}>
                    {activeZoomItem.badge}
                  </span>
                  <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                    {activeZoomItem.brandName} · {activeZoomItem.typeLabel}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = activeZoomItem.imageUrl;
                      link.download = `${activeZoomItem.brandName.toLowerCase()}-${activeZoomItem.type}.png`;
                      link.click();
                    }}
                    className="py-1.5 px-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-mono text-[10px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar Muestra</span>
                  </button>

                  <button
                    onClick={() => setActiveZoomItem(null)}
                    className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Main Content: Image & Technical Specs */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col lg:flex-row items-center gap-6 bg-black/60">
                <div className="w-full lg:w-1/2 flex items-center justify-center p-2 rounded-2xl bg-[#040508] border border-white/10">
                  <img
                    src={activeZoomItem.imageUrl}
                    alt={activeZoomItem.title}
                    className="max-h-[60vh] max-w-full object-contain rounded-xl shadow-2xl"
                  />
                </div>

                <div className="w-full lg:w-1/2 space-y-4 text-left">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest">
                      {activeZoomItem.niche}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1">
                      {activeZoomItem.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed mt-2">
                      {activeZoomItem.description}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-2">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-brand-primary" />
                      Estructura del Prompt de Render Comercial
                    </span>
                    <p className="text-[11px] font-mono text-slate-300 leading-relaxed italic bg-black/50 p-2.5 rounded-lg border border-white/5">
                      "{activeZoomItem.promptSnippet}"
                    </p>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                    <button
                      onClick={() => {
                        const targetType = activeZoomItem.type === 'flyer' ? 'flyers' : (activeZoomItem.type === 'mockup' ? 'products' : 'logos');
                        handleApplyPrompt(`Diseñar ${activeZoomItem.typeLabel.toLowerCase()} para mi marca con la dirección de arte y acabados de ${activeZoomItem.brandName}: ${activeZoomItem.promptSnippet}`, targetType);
                        setActiveZoomItem(null);
                      }}
                      className="flex-1 py-3 px-4 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-brand-primary/25"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Crear Este Estilo para mi Marca</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
