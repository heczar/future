import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight, 
  Layers, 
  TrendingUp, 
  Award, 
  Eye, 
  CheckCircle2,
  X,
  Maximize2,
  Box,
  Shirt,
  Coffee,
  HeartPulse,
  Car,
  Play,
  Pause
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface BrandShowcaseItem {
  id: string;
  name: string;
  niche: string;
  category: string;
  badge: string;
  tagline: string;
  iconName: string;
  colors: string[];
  metric: string;
  metricLabel: string;
  logoSymbol: string;
  logoType: string;
  bgHeroImage: string;
  flyer: {
    title: string;
    hook: string;
    offer: string;
    cta: string;
    imageUrl: string;
    bgGradient: string;
  };
  mockup: {
    title: string;
    type: string;
    description: string;
    details: string[];
    accentColor: string;
    imageUrl: string;
  };
}

export const SHOWCASE_BRANDS: BrandShowcaseItem[] = [
  {
    id: 'brand-futura',
    name: 'FUTURA',
    niche: 'Agencia Creativa & Estrategia Digital con IA',
    category: 'Estrategia, IA & Diseño Digital',
    badge: 'ESTÁNDAR CANÓNICO DE MARCA',
    tagline: 'Transformación visual, identidad 360° y campañas de alta conversión',
    iconName: 'Sparkles',
    colors: ['#00F5FF', '#0A0A1A', '#FF00FF', '#FFFFFF'],
    metric: '100% IA',
    metricLabel: 'Generación Canónica Editorial & Producto Personalizado',
    logoSymbol: '⚡',
    logoType: 'F U T U R A  •  A G E N C Y',
    bgHeroImage: '/showcase/futura_flyer_prestigio.png',
    flyer: {
      title: 'AGENCIA CREATIVA & IA',
      hook: 'Estrategia Digital 360°, Branding Canónico y Campañas Comerciales',
      offer: 'Pack Branding 360° · Manual de Identidad Visual en PDF Oficial Incluido',
      cta: 'TRANSFORMA TU MARCA HOY',
      imageUrl: '/showcase/futura_flyer_prestigio.png',
      bgGradient: 'from-[#0a0a1a]/95 via-[#0c1222]/90 to-[#00f5ff]/20'
    },
    mockup: {
      title: 'Sede Corporativa & Lobby 3D',
      type: 'Producto Personalizado de Arquitectura Comercial',
      description: 'Letrero retroiluminado LED neón en cian y fucsia sobre muro de concreto arquitectónico y madera.',
      details: ['Render 3D Fotorrealista 8K', 'Iluminación Dual Neón Neomorphic', 'Aplicación Real en Sede Principal'],
      accentColor: '#00F5FF',
      imageUrl: '/showcase/futura_mockup_lobby.png'
    }
  },
  {
    id: 'brand-aura-coffee',
    name: 'AURA COFFEE',
    niche: 'Tostaduría de Especialidad & Café de Autor',
    category: 'Cafetería de Especialidad & Gastronomía',
    badge: 'PRODUCCIÓN CANÓNICA COMPLETA',
    tagline: 'El arte de la extracción perfecta y tueste artesanal en pequeños lotes',
    iconName: 'Coffee',
    colors: ['#D97706', '#18181B', '#F59E0B', '#FFFFFF'],
    metric: '100% Arábica',
    metricLabel: 'Granos de Origen Único y Micro-Lotes',
    logoSymbol: '☕',
    logoType: 'A U R A  •  C O F F E E',
    bgHeroImage: '/showcase/aura_flyer_comercial.jpg',
    flyer: {
      title: 'ARTISANAL POUR-OVER: THE PERFECT BREW',
      hook: 'Extracción artesanal y granos tostados al punto exacto con métodos de origen',
      offer: 'Degustación Exclusiva de Cosecha Especial con Pastelería de Autor',
      cta: 'VISITA NUESTRA BARRA DE CAFÉ',
      imageUrl: '/showcase/aura_flyer_comercial.jpg',
      bgGradient: 'from-[#1c1206]/95 via-[#0e0903]/90 to-[#d97706]/20'
    },
    mockup: {
      title: 'Packaging Stand-Up Pouch & Taza Cerámica',
      type: 'Producto Personalizado de Packaging & Merchandising',
      description: 'Bolsa de café en negro mate con hot-stamping dorado y taza artesanal sobre piedra arquitectónica.',
      details: ['Render 3D Fotorrealista 8K', 'Estampado Hot-Stamping Dorado', 'Packaging Comercial para Venta en Tienda'],
      accentColor: '#D97706',
      imageUrl: '/showcase/aura_mockup_packaging.jpg'
    }
  },
  {
    id: 'brand-1',
    name: 'NOIR PARFUMS',
    niche: 'Haute Parfumerie & Luxury Fragrance',
    category: 'Luxury & Fragrance',
    badge: 'HAUTE PARFUMERIE',
    tagline: 'The Pure Essence of Midnight Distinction',
    iconName: 'Sparkles',
    colors: ['#D4AF37', '#0A0A0B', '#FDFBF7'],
    metric: '100%',
    metricLabel: 'Pure French Botanical Essence',
    logoSymbol: '✨',
    logoType: 'N O I R  •  P A R F U M S',
    bgHeroImage: '/showcase/noir_parfums_flyer.jpg',
    flyer: {
      title: 'THE ESSENCE OF MIDNIGHT',
      hook: 'Handcrafted Rare Botanical Fragrances with Pure Ambergris & Oud',
      offer: 'Exclusive 2026 Private Collection Preview · Complimentary Discovery Set',
      cta: 'REQUEST PRIVATE INVITATION',
      imageUrl: '/showcase/noir_parfums_flyer.jpg',
      bgGradient: 'from-[#0a0a0b]/90 via-[#050505]/90 to-[#000000]/95'
    },
    mockup: {
      title: 'Taza Cerámica de Porcelana de Autor',
      type: 'Producto Personalizado de Merchandising',
      description: 'Taza de cerámica blanca esmaltada con el emblema de NOIR PARFUMS impreso en alta definición.',
      details: ['Porcelana Blanca Esmaltada', 'Vista 100% Frontal Centrada', 'Acabado de Lujo de Autor'],
      accentColor: '#D4AF37',
      imageUrl: '/showcase/noir_parfums_mockup.jpg'
    }
  },
  {
    id: 'brand-2',
    name: 'TORQUE AUTO WORKS',
    niche: 'Precision Auto Repair & Performance Tuning',
    category: 'Automotive & Performance',
    badge: 'DYNO TUNED & CERTIFIED',
    tagline: 'Engineered for Extreme Track & Street Performance',
    iconName: 'Car',
    colors: ['#DC2626', '#1E293B', '#F8FAFC'],
    metric: '950 HP',
    metricLabel: 'Dyno Certified Benchmark Standard',
    logoSymbol: '⚙️',
    logoType: 'T O R Q U E  •  A U T O',
    bgHeroImage: '/showcase/torque_auto_flyer.jpg',
    flyer: {
      title: 'MAXIMUM PERFORMANCE',
      hook: 'Advanced ECU Mapping, Dyno Diagnostics & Track Day Prep',
      offer: 'Comprehensive 40-Point Performance Inspection with Every Tuning Package',
      cta: 'AGENDA TU SESIÓN DYNO',
      imageUrl: '/showcase/torque_auto_flyer.jpg',
      bgGradient: 'from-[#110505]/90 via-[#080202]/90 to-[#000000]/95'
    },
    mockup: {
      title: 'Camiseta Pit-Crew Oficial (Plano Frontal 0°)',
      type: 'Mockup de Indumentaria Plana',
      description: 'Camiseta de algodón negro pesado extendida plana sobre hormigón con el escudo de TORQUE en el pecho.',
      details: ['Vista Cenital Plana 100% Frontal', 'Cero Ángulo ni Fuga Lateral', 'Estampado Serigráfico Nítido'],
      accentColor: '#DC2626',
      imageUrl: '/showcase/torque_auto_mockup.jpg'
    }
  },
  {
    id: 'brand-3',
    name: 'FRUVE',
    niche: 'Frutas & Verduras Frescas · Mercado Orgánico',
    category: 'Alimentos Frescos & Huerto',
    badge: '100% FRESCO & NATURAL',
    tagline: 'Del Campo Directo a tu Mesa Cada Mañana',
    iconName: 'Coffee',
    colors: ['#16A34A', '#EA580C', '#FEF08A'],
    metric: '24h',
    metricLabel: 'Cosechado y Entregado en tu Puerta',
    logoSymbol: '🍏',
    logoType: 'F R U V E  •  M E R C A D O',
    bgHeroImage: '/showcase/fruve_flyer.jpg',
    flyer: {
      title: '100% FRESCO & NATURAL',
      hook: 'Selección de Frutas y Hortalizas Orgánicas de Cultivo Sustentable',
      offer: 'Envío Gratis y Canasta de Bienvenida en tu Primer Pedido Semanal',
      cta: 'PEDIDOS Y ENVÍOS HOY',
      imageUrl: '/showcase/fruve_flyer.jpg',
      bgGradient: 'from-[#142308]/90 via-[#0a1204]/90 to-[#000000]/95'
    },
    mockup: {
      title: 'Bolsa de Mercado Ecológica (Plano Cenital)',
      type: 'Mockup de Packaging Sostenible',
      description: 'Bolsa de tela de algodón orgánico para compras de mercado con el sello de FRUVE en el centro junto a frutas y verduras frescas.',
      details: ['Algodón Orgánico Biodegradable', 'Vista Cenital Plana 100% Frontal', 'Ambiente de Huerto Natural'],
      accentColor: '#16A34A',
      imageUrl: '/showcase/fruve_mockup.jpg'
    }
  },
  {
    id: 'brand-4',
    name: 'AUREA JOYERÍA',
    niche: 'Alta Joyería & Orfebrería de Autor',
    category: 'Joyería Fina & Diamantes',
    badge: 'ALTA ORFEBRERÍA',
    tagline: 'El Arte de la Belleza Eterna Forjada a Mano',
    iconName: 'Award',
    colors: ['#D4AF37', '#0F172A', '#F8FAFC'],
    metric: '18K',
    metricLabel: 'Oro Certificado de Máxima Pureza',
    logoSymbol: '💎',
    logoType: 'A U R E A  •  J O Y A S',
    bgHeroImage: '/showcase/aurea_joyeria_flyer.jpg',
    flyer: {
      title: 'EL BRILLO DE LO ETERNO',
      hook: 'Piezas Únicas de Alta Orfebrería en Oro 18K y Diamantes Certificados',
      offer: 'Certificado Gemológico y Mantenimiento de por Vida Incluido',
      cta: 'AGENDA TU CITA PRIVADA',
      imageUrl: '/showcase/aurea_joyeria_flyer.jpg',
      bgGradient: 'from-[#0f172a]/90 via-[#070b14]/90 to-[#000000]/95'
    },
    mockup: {
      title: 'Bolsa Boutique de Joyería (Plano Frontal 0°)',
      type: 'Mockup de Packaging de Lujo',
      description: 'Bolsa de papel fino azul marino mate para alta joyería con el emblema dorado de ÁUREA estampado en el centro.',
      details: ['Papel Texturizado de Autor', 'Toma Frontal Ortogonal 100%', 'Hot-Stamping Dorado Fino'],
      accentColor: '#D4AF37',
      imageUrl: '/showcase/aurea_joyeria_mockup.jpg'
    }
  },
  {
    id: 'brand-5',
    name: 'VÉRTICE CONSTRUCCIÓN',
    niche: 'Ingeniería Civil, Arquitectura & Obras',
    category: 'Construcción & Desarrollo',
    badge: 'INGENIERÍA & OBRAS',
    tagline: 'Construyendo el Horizonte del Futuro con Solidez',
    iconName: 'Box',
    colors: ['#F97316', '#0F172A', '#FFFFFF'],
    metric: '+150',
    metricLabel: 'Proyectos Estructurales Entregados a Tiempo',
    logoSymbol: '🏗️',
    logoType: 'V E R T I C E  •  O B R A S',
    bgHeroImage: '/showcase/vertice_construccion_flyer.jpg',
    flyer: {
      title: 'SOLIDEZ ESTRUCTURAL',
      hook: 'Construcción de Alta Gama, Ingeniería Civil y Supervisión de Obras',
      offer: 'Cotización Técnica y Levantamiento Topográfico Inicial sin Costo',
      cta: 'COTIZA TU PROYECTO',
      imageUrl: '/showcase/vertice_construccion_flyer.jpg',
      bgGradient: 'from-[#1c1206]/90 via-[#0e0903]/90 to-[#000000]/95'
    },
    mockup: {
      title: 'Camiseta de Obra Industrial (Plano Frontal 0°)',
      type: 'Mockup de Indumentaria Plana',
      description: 'Camiseta técnica de ingeniería extendida plana sobre hormigón con el emblema de VÉRTICE en el pecho.',
      details: ['Vista Cenital Plana 100% Frontal', 'Cero Ángulo ni Inclinación Lateral', 'Emblema de Alta Resistencia'],
      accentColor: '#F97316',
      imageUrl: '/showcase/vertice_construccion_mockup.jpg'
    }
  }
];

interface HomeBrandShowcaseProps {
  onStartCreating: () => void;
  onActiveBrandChange?: (brand: BrandShowcaseItem) => void;
}

export default function HomeBrandShowcase({ onStartCreating, onActiveBrandChange }: HomeBrandShowcaseProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [modalBrand, setModalBrand] = useState<BrandShowcaseItem | null>(null);

  const onActiveBrandChangeRef = useRef(onActiveBrandChange);
  useEffect(() => {
    onActiveBrandChangeRef.current = onActiveBrandChange;
  }, [onActiveBrandChange]);

  // Reliable auto-rotation every 4.8 seconds
  useEffect(() => {
    if (isPaused || modalBrand !== null) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => {
        const next = (prev + 1) % SHOWCASE_BRANDS.length;
        if (onActiveBrandChangeRef.current) {
          onActiveBrandChangeRef.current(SHOWCASE_BRANDS[next]);
        }
        return next;
      });
    }, 4800);
    return () => clearInterval(interval);
  }, [isPaused, modalBrand]);

  const currentBrand = SHOWCASE_BRANDS[currentIndex];

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = (currentIndex + 1) % SHOWCASE_BRANDS.length;
    setCurrentIndex(next);
    if (onActiveBrandChangeRef.current) onActiveBrandChangeRef.current(SHOWCASE_BRANDS[next]);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = (currentIndex - 1 + SHOWCASE_BRANDS.length) % SHOWCASE_BRANDS.length;
    setCurrentIndex(next);
    if (onActiveBrandChangeRef.current) onActiveBrandChangeRef.current(SHOWCASE_BRANDS[next]);
  };

  return (
    <div className="w-full relative">
      {/* Main Slideshow Container with Atmospheric Cinematic Suspense Backdrop */}
      <div 
        className="relative bg-[#06070d]/90 border border-purple-500/35 hover:border-purple-400/60 rounded-3xl p-3.5 sm:p-4 md:p-5 shadow-2xl overflow-hidden transition-all duration-300 group select-none backdrop-blur-xl"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Dynamic Background Image with tuned visibility & crispness (generating suspense) */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30 filter saturate-150 transition-all duration-1000 scale-105 pointer-events-none"
          style={{ backgroundImage: `url(${currentBrand.bgHeroImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06070d] via-[#06070d]/75 to-[#06070d]/50 pointer-events-none" />

        {/* Ambient background glow */}
        <div 
          className="absolute -top-12 -right-12 w-48 h-48 rounded-full blur-3xl opacity-40 pointer-events-none transition-colors duration-700"
          style={{ backgroundColor: currentBrand.colors[0] }}
        />

        {/* Top Bar with Badge, Brand Counter and Navigation Arrows */}
        <div className="flex items-center justify-between mb-2.5 gap-2 flex-wrap relative z-10">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-purple-500/20 border border-purple-500/40 rounded-full text-purple-200 text-[8px] font-mono font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm backdrop-blur-md">
              <Sparkles className="w-2.5 h-2.5 text-purple-300 animate-pulse" />
              MARCA DE EJEMPLO ({currentIndex + 1}/5)
            </span>
            <span className="text-[9.5px] font-mono text-slate-300 hidden sm:inline drop-shadow">
              • {currentBrand.category}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              className="p-1 rounded-lg bg-black/50 hover:bg-white/15 text-slate-300 hover:text-white border border-white/15 transition-all cursor-pointer backdrop-blur-md"
              title="Anterior"
            >
              <ChevronLeft className="w-3 h-3" />
            </button>

            {/* Slide indicators dots with active progress animation */}
            <div className="flex items-center gap-1 px-1">
              {SHOWCASE_BRANDS.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCurrentIndex(idx);
                    if (onActiveBrandChangeRef.current) onActiveBrandChangeRef.current(SHOWCASE_BRANDS[idx]);
                  }}
                  className={`h-1.5 rounded-full transition-all cursor-pointer relative overflow-hidden ${
                    idx === currentIndex 
                      ? 'w-6 bg-brand-primary/40 shadow-sm' 
                      : 'w-1.5 bg-white/20 hover:bg-white/40'
                  }`}
                >
                  {idx === currentIndex && (
                    <motion.div
                      key={`progress_${currentIndex}`}
                      initial={{ width: '0%' }}
                      animate={{ width: isPaused ? '100%' : '100%' }}
                      transition={{ duration: 4.8, ease: 'linear' }}
                      className="absolute inset-0 bg-brand-primary h-full rounded-full"
                    />
                  )}
                </button>
              ))}
            </div>

            <button
              onClick={handleNext}
              className="p-1 rounded-lg bg-black/50 hover:bg-white/15 text-slate-300 hover:text-white border border-white/15 transition-all cursor-pointer backdrop-blur-md"
              title="Siguiente"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Animated Slide Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentBrand.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="space-y-2.5 relative z-10"
          >
            {/* Brand Header with Logo & Metric */}
            <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 shadow-lg border border-white/20"
                  style={{ 
                    background: `linear-gradient(135deg, ${currentBrand.colors[0]}44, #000000)`,
                    borderColor: `${currentBrand.colors[0]}88`
                  }}
                >
                  <span>{currentBrand.logoSymbol}</span>
                </div>
                <div className="min-w-0 text-left">
                  <span className="text-[8px] font-mono font-bold uppercase tracking-widest text-slate-400 block truncate">
                    {currentBrand.niche}
                  </span>
                  <h4 className="text-sm sm:text-base font-black text-white uppercase tracking-tight truncate font-display drop-shadow-md">
                    {currentBrand.name}
                  </h4>
                </div>
              </div>

              {/* Impact Metric Pill */}
              <div className="text-right shrink-0 bg-black/60 border border-white/15 px-2.5 py-1 rounded-lg backdrop-blur-md">
                <span className="text-xs font-mono font-black text-emerald-400 block leading-tight">
                  {currentBrand.metric}
                </span>
                <span className="text-[7px] font-mono text-slate-300 uppercase tracking-tight block">
                  {currentBrand.metricLabel}
                </span>
              </div>
            </div>

            {/* Showcase Visual Assets Grid: 1 Flyer + 1 3D Mockup with Crisp Image Backdrops */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              
              {/* Asset 1: Flyer Publicitario SPE con Imagen de Fondo Nítida */}
              <div 
                className="relative rounded-xl border border-white/20 hover:border-brand-primary/60 flex flex-col justify-between transition-all group/flyer overflow-hidden text-left shadow-lg min-h-[145px] p-3"
              >
                {/* Visual Image Background */}
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover/flyer:scale-105 opacity-55"
                  style={{ backgroundImage: `url(${currentBrand.flyer.imageUrl})` }}
                />
                {/* Scrim overlay to keep text 100% readable with rich suspense */}
                <div className={`absolute inset-0 bg-gradient-to-b ${currentBrand.flyer.bgGradient}`} />

                <div className="space-y-1.5 relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="text-[7px] font-mono font-black text-brand-primary uppercase tracking-widest px-1.5 py-0.5 rounded bg-brand-primary/25 border border-brand-primary/40 backdrop-blur-md">
                      📄 FLYER PUBLICITARIO
                    </span>
                    <span className="text-[7.5px] font-mono text-slate-200 bg-black/60 px-1 py-0.5 rounded backdrop-blur-sm border border-white/10">Meta Ads</span>
                  </div>

                  <div className="space-y-0.5 pt-0.5">
                    <span className="text-[8px] font-mono font-bold text-amber-300 uppercase tracking-wide block drop-shadow-md truncate">
                      {currentBrand.flyer.hook}
                    </span>
                    <h5 className="text-xs font-black text-white uppercase leading-tight font-display tracking-tight drop-shadow-lg truncate">
                      "{currentBrand.flyer.title}"
                    </h5>
                    <p className="text-[9.5px] text-slate-200 leading-snug font-sans drop-shadow-sm line-clamp-2">
                      {currentBrand.flyer.offer}
                    </p>
                  </div>
                </div>

                <div className="mt-2 pt-1.5 border-t border-white/15 relative z-10">
                  <span className="text-[8px] font-mono font-black text-emerald-300 uppercase block tracking-wider drop-shadow-md truncate">
                    👉 {currentBrand.flyer.cta}
                  </span>
                </div>
              </div>

              {/* Asset 2: Producto Personalizado de Producción con Imagen de Fondo Nítida */}
              <div 
                className="relative rounded-xl border border-white/20 hover:border-cyan-500/60 flex flex-col justify-between transition-all group/mockup overflow-hidden text-left shadow-lg min-h-[145px] p-3"
              >
                {/* Visual Image Background */}
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover/mockup:scale-105 opacity-55"
                  style={{ backgroundImage: `url(${currentBrand.mockup.imageUrl})` }}
                />
                {/* Scrim overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#030611]/85 via-[#050917]/90 to-[#010309]/95" />

                <div className="space-y-1.5 relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="text-[7px] font-mono font-black text-cyan-400 uppercase tracking-widest px-1.5 py-0.5 rounded bg-cyan-500/25 border border-cyan-500/40 backdrop-blur-md">
                      📐 RENDER 3D MOCKUP
                    </span>
                    <span className="text-[7.5px] font-mono text-cyan-200 bg-black/60 px-1 py-0.5 rounded backdrop-blur-sm border border-cyan-500/20">4K Hiperrealista</span>
                  </div>

                  <div className="space-y-0.5 pt-0.5">
                    <h5 className="text-[11px] font-black text-white uppercase leading-tight drop-shadow-lg truncate">
                      {currentBrand.mockup.title}
                    </h5>
                    <p className="text-[9.5px] text-slate-200 leading-snug font-sans drop-shadow-sm line-clamp-2">
                      {currentBrand.mockup.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 flex-wrap pt-0.5">
                    {currentBrand.mockup.details.slice(0, 2).map((det, dIdx) => (
                      <span key={dIdx} className="text-[7.5px] font-mono bg-black/70 text-slate-200 px-1.5 py-0.5 rounded border border-white/15 backdrop-blur-sm truncate">
                        ✓ {det}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-2 pt-1.5 border-t border-white/15 flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-1">
                    <span className="text-[7.5px] font-mono text-slate-300">Paleta SPE:</span>
                    <div className="flex items-center gap-1">
                      {currentBrand.colors.map((c, cIdx) => (
                        <div 
                          key={cIdx} 
                          className="w-2 h-2 rounded-full border border-white/50 shadow-sm"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-[7.5px] font-mono text-cyan-400 font-bold">Auto-Adaptado</span>
                </div>
              </div>

            </div>

            {/* Bottom Actions: View Full Details Modal + Direct Button to Create in FUTURA */}
            <div className="flex items-center justify-between gap-2 pt-0.5 flex-wrap">
              <button
                type="button"
                onClick={() => setModalBrand(currentBrand)}
                className="text-[9px] font-mono font-bold text-slate-300 hover:text-white flex items-center gap-1 transition-colors cursor-pointer py-1.5 px-2.5 rounded-lg bg-black/50 hover:bg-white/15 border border-white/15 backdrop-blur-md"
              >
                <Maximize2 className="w-2.5 h-2.5 text-purple-400" />
                <span>Examinar Caso Completo</span>
              </button>

              <button
                type="button"
                onClick={onStartCreating}
                className="py-1.5 px-3.5 bg-gradient-to-r from-brand-primary via-purple-600 to-indigo-600 hover:opacity-95 text-white rounded-lg font-mono text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-brand-primary/30 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>CREAR MI MARCA CON FUTURA</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

          </motion.div>
        </AnimatePresence>
      </div>

      {/* Fullscreen Detailed Lightbox Modal with Full-Bleed Images (Rendered in Portal outside backdrop-filter container) */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {modalBrand && (
            <motion.div
              key="showcase-brand-lightbox"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[999999] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
              onClick={() => setModalBrand(null)}
            >
              <motion.div
                key={`showcase-card-${modalBrand.id}`}
                initial={{ scale: 0.95, opacity: 0, y: 15 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 15 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-[#0a0b12] border border-purple-500/40 rounded-3xl max-w-3xl w-full p-5 sm:p-7 space-y-5 shadow-2xl text-left relative overflow-hidden my-auto max-h-[92vh] flex flex-col justify-between overflow-y-auto custom-scrollbar"
              >
                {/* Modal Ambient Background Image */}
                <div 
                  className="absolute inset-0 bg-cover bg-center opacity-25 filter saturate-150 pointer-events-none"
                  style={{ backgroundImage: `url(${modalBrand.bgHeroImage})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0b12] via-[#0a0b12]/80 to-transparent pointer-events-none" />

                {/* Close button */}
                <button
                  type="button"
                  onClick={() => setModalBrand(null)}
                  className="absolute top-4 right-4 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer z-20 backdrop-blur-md"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Modal Header */}
                <div className="flex items-center gap-4 relative z-10">
                  <div 
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-xl border border-white/20 shrink-0"
                    style={{ 
                      background: `linear-gradient(135deg, ${modalBrand.colors[0]}44, #000000)`,
                      borderColor: `${modalBrand.colors[0]}88`
                    }}
                  >
                    <span>{modalBrand.logoSymbol}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-mono font-black text-brand-primary uppercase tracking-widest block">
                      CASO DE ESTUDIO COMERCIAL SPE
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-white font-display uppercase tracking-tight">
                      {modalBrand.name}
                    </h3>
                    <p className="text-xs text-slate-300">{modalBrand.niche} • {modalBrand.category}</p>
                  </div>
                </div>

                {/* Modal Content Tabs with High-Res Image Previews */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 relative z-10">
                  
                  {/* Flyer Breakdown Card */}
                  <div className="relative rounded-2xl border border-white/15 overflow-hidden p-5 flex flex-col justify-between min-h-[220px]">
                    <div 
                      className="absolute inset-0 bg-cover bg-center"
                      style={{ backgroundImage: `url(${modalBrand.flyer.imageUrl})` }}
                    />
                    <div className={`absolute inset-0 bg-gradient-to-b ${modalBrand.flyer.bgGradient}`} />

                    <div className="space-y-3 relative z-10">
                      <div className="flex items-center justify-between">
                        <span className="text-[8px] font-mono font-black text-brand-primary uppercase tracking-wider px-2 py-0.5 rounded bg-brand-primary/20 border border-brand-primary/40 backdrop-blur-md">
                          ESTRUCTURA DEL FLYER
                        </span>
                        <span className="text-xs font-mono font-bold text-emerald-400 bg-black/40 px-2 py-0.5 rounded backdrop-blur-sm">{modalBrand.metric}</span>
                      </div>
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono text-amber-300 font-bold block drop-shadow">{modalBrand.flyer.hook}</span>
                        <h4 className="text-lg font-black text-white uppercase font-display leading-tight drop-shadow-md">{modalBrand.flyer.title}</h4>
                        <p className="text-xs text-slate-200 leading-relaxed font-sans drop-shadow-sm">{modalBrand.flyer.offer}</p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/15 text-xs font-mono font-bold text-emerald-300 relative z-10 drop-shadow">
                      {modalBrand.flyer.cta}
                    </div>
                  </div>

                  {/* Mockup Breakdown Card */}
                  <div className="relative rounded-2xl border border-white/15 overflow-hidden p-5 flex flex-col justify-between min-h-[220px]">
                    <div 
                      className="absolute inset-0 bg-cover bg-center"
                      style={{ backgroundImage: `url(${modalBrand.mockup.imageUrl})` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#030611]/85 via-[#050917]/90 to-[#010309]/95" />

                    <div className="space-y-3 relative z-10">
                      <div className="flex items-center justify-between">
                        <span className="text-[8px] font-mono font-black text-cyan-400 uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-500/40 backdrop-blur-md">
                          DESPLIEGUE EN PRODUCTO PERSONALIZADO
                        </span>
                        <span className="text-[9px] font-mono text-cyan-300 bg-black/40 px-2 py-0.5 rounded backdrop-blur-sm">Render 4K</span>
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="text-sm font-black text-white uppercase font-display drop-shadow-md">{modalBrand.mockup.title}</h4>
                        <p className="text-xs text-slate-200 leading-relaxed font-sans drop-shadow-sm">{modalBrand.mockup.description}</p>
                      </div>
                      <div className="space-y-1.5 pt-2 border-t border-white/15">
                        <span className="text-[9px] font-mono font-bold text-slate-300 block uppercase">Especificaciones del Render:</span>
                        {modalBrand.mockup.details.map((d, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-slate-200">
                            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                            <span>{d}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>

                {/* Call to action inside modal */}
                <div className="pt-3 flex items-center justify-between gap-4 border-t border-white/10 flex-wrap relative z-10">
                  <p className="text-xs text-slate-300 max-w-sm">
                    Crea una marca como esta con tu propio logotipo, nicho y copys persuasivos en 5 segundos con el motor de FUTURA.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setModalBrand(null);
                      onStartCreating();
                    }}
                    className="py-3 px-6 bg-gradient-to-r from-brand-primary to-purple-600 hover:opacity-95 text-white rounded-xl font-mono text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-xl shadow-brand-primary/30 cursor-pointer"
                  >
                    <span>CREAR MI MARCA AHORA</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
