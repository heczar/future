import React, { useState, useEffect } from 'react';
import { Sparkles, Eye, X, ChevronRight, CheckCircle2, Award, Palette, Layers, Package, ArrowRight, ExternalLink } from 'lucide-react';
import { cn } from '../lib/utils';

export interface ShowcaseDeliverable {
  type: 'logo' | 'flyer' | 'mockup';
  badge: string;
  badgeColor: string;
  title: string;
  description: string;
  imageUrl: string;
}

export interface ShowcaseBrandFull {
  id: string;
  name: string;
  niche: string;
  tagline: string;
  colors: string[];
  metric: string;
  metricLabel: string;
  deliverables: {
    logo: ShowcaseDeliverable;
    flyer: ShowcaseDeliverable;
    mockup: ShowcaseDeliverable;
  };
}

export const SHOWCASE_BRANDS_DATA: ShowcaseBrandFull[] = [
  {
    id: 'lazos-pauli',
    name: 'LAZOS PAULI',
    niche: 'Lazos & Accesorios Infantiles de Alta Costura',
    tagline: 'Elegancia y Dulzura Hecha a Mano para Bebés y Niñas',
    colors: ['#06B6D4', '#D946EF', '#FFFFFF'],
    metric: '100% Artesanal',
    metricLabel: 'Lazos, Cintillos & Moños Exclusivos',
    deliverables: {
      flyer: {
        type: 'flyer',
        badge: '📢 FLYER PUBLICITARIO',
        badgeColor: 'border-fuchsia-500/40 text-fuchsia-300 bg-fuchsia-500/10',
        title: 'Colección Dulzura Real',
        description: 'Póster publicitario de boutique infantil con lazos artesanales en turquesa y fucsia sobre fondo pastel con iluminación de estudio.',
        imageUrl: '/showcase/lazos_pauli_flyer.png'
      },
      mockup: {
        type: 'mockup',
        badge: '🛍️ MOCKUP PACKAGING BOUTIQUE',
        badgeColor: 'border-cyan-500/40 text-cyan-300 bg-cyan-500/10',
        title: 'Caja Regalo & Packaging de Lujo',
        description: 'Estuche rígido para accesorios con lazo de satén y el emblema oficial de LAZOS PAULI estampado en el frontal.',
        imageUrl: '/showcase/lazos_pauli_mockup.png'
      },
      logo: {
        type: 'logo',
        badge: '🎨 LOGOTIPO 2D OFICIAL',
        badgeColor: 'border-fuchsia-500/40 text-fuchsia-300 bg-fuchsia-500/10',
        title: 'Emblema Vectorial Lazos Pauli',
        description: 'Isotipo de lazo con cintas en turquesa vibrante y fucsia con tipografía vectorial nítida sobre fondo blanco puro.',
        imageUrl: '/showcase/lazos_pauli_logo.png'
      }
    }
  },
  {
    id: 'noir-parfums',
    name: 'NOIR PARFUMS',
    niche: 'Haute Parfumerie & Luxury Fragrance',
    tagline: 'The Pure Essence of Midnight Distinction',
    colors: ['#D4AF37', '#0A0A0B', '#FFFFFF'],
    metric: '100% Pure',
    metricLabel: 'Esencias Botánicas Francesas',
    deliverables: {
      flyer: {
        type: 'flyer',
        badge: '📢 FLYER PUBLICITARIO',
        badgeColor: 'border-amber-500/40 text-amber-300 bg-amber-500/10',
        title: 'The Essence of Midnight',
        description: 'Póster publicitario de alta perfumería con frasco de cristal negro y oro sobre mármol con niebla dorada y tipografía de lujo.',
        imageUrl: '/showcase/noir_parfums_flyer.jpg'
      },
      mockup: {
        type: 'mockup',
        badge: '🛍️ MOCKUP PACKAGING DE LUJO',
        badgeColor: 'border-amber-600/40 text-amber-400 bg-amber-600/10',
        title: 'Estuche & Bolsa Boutique Noir',
        description: 'Set de packaging de lujo en negro mate con estampado en oro metalizado y asas de cordón trenzado.',
        imageUrl: '/showcase/noir_parfums_mockup.jpg'
      },
      logo: {
        type: 'logo',
        badge: '🎨 LOGOTIPO 2D OFICIAL',
        badgeColor: 'border-amber-500/40 text-amber-300 bg-amber-500/10',
        title: 'Sello Circular Haute Parfumerie',
        description: 'Emblema circular en oro y negro con silueta de frasco y contornos vectoriales limpios sobre blanco puro.',
        imageUrl: '/showcase/noir_parfums_logo.png'
      }
    }
  },
  {
    id: 'torque-auto',
    name: 'TORQUE MOTORS',
    niche: 'Precision Auto Repair & Performance Tuning',
    tagline: 'Engineered for Extreme Track & Street Performance',
    colors: ['#DC2626', '#1E293B', '#FFFFFF'],
    metric: '950 HP',
    metricLabel: 'Certificación Dyno de Competición',
    deliverables: {
      flyer: {
        type: 'flyer',
        badge: '📢 FLYER PUBLICITARIO',
        badgeColor: 'border-red-500/40 text-red-300 bg-red-500/10',
        title: 'Maximum Power & Precision',
        description: 'Póster publicitario de taller de competición con superdeportivo en banco dyno y luces neón carmesí.',
        imageUrl: '/showcase/torque_auto_flyer.jpg'
      },
      mockup: {
        type: 'mockup',
        badge: '🛍️ MOCKUP INDUMENTARIA RACING',
        badgeColor: 'border-red-600/40 text-red-400 bg-red-600/10',
        title: 'Gorra & Polo Técnico de Mecánico',
        description: 'Gorra snapback pesada y polo de competición con el escudo de TORQUE bordado con precisión.',
        imageUrl: '/showcase/torque_auto_mockup.jpg'
      },
      logo: {
        type: 'logo',
        badge: '🎨 LOGOTIPO 2D OFICIAL',
        badgeColor: 'border-red-500/40 text-red-300 bg-red-500/10',
        title: 'Insignia Dyno-Tuned con Turbinas',
        description: 'Insignia circular con llaves cruzadas, engranaje turbo y alas en carmesí, plata y grafito sobre fondo blanco.',
        imageUrl: '/showcase/torque_auto_logo.png'
      }
    }
  },
  {
    id: 'fruve-mercado',
    name: 'FRUVE',
    niche: 'Frutas & Verduras Frescas · Mercado Orgánico',
    tagline: 'Del Campo Directo a tu Mesa Cada Mañana',
    colors: ['#16A34A', '#EA580C', '#FEF08A'],
    metric: '24 Horas',
    metricLabel: 'Del Huerto Fresco a tu Hogar',
    deliverables: {
      flyer: {
        type: 'flyer',
        badge: '📢 FLYER PUBLICITARIO',
        badgeColor: 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10',
        title: '100% Fresco del Campo a tu Mesa',
        description: 'Fotografía comercial con cajones de madera rústicos repletos de manzanas, naranjas y hortalizas frescas bañadas por luz matinal.',
        imageUrl: '/showcase/fruve_flyer.jpg'
      },
      mockup: {
        type: 'mockup',
        badge: '🛍️ MOCKUP PACKAGING SOSTENIBLE',
        badgeColor: 'border-emerald-600/40 text-emerald-400 bg-emerald-600/10',
        title: 'Bolsa Kraft Ecológica de Mercado',
        description: 'Bolsa de papel kraft con asas torcidas y el sello verde y naranja de FRUVE centrado en la cara frontal.',
        imageUrl: '/showcase/fruve_mockup.jpg'
      },
      logo: {
        type: 'logo',
        badge: '🎨 LOGOTIPO 2D OFICIAL',
        badgeColor: 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10',
        title: 'Emblema Orgánico Frutas & Verduras',
        description: 'Emblema botánico con manzana, naranja y hojas con tipografía moderna verde bosque.',
        imageUrl: '/showcase/fruve_logo.png'
      }
    }
  },
  {
    id: 'aurea-joyeria',
    name: 'AUREA JOYERÍA',
    niche: 'Alta Joyería & Orfebrería Fina de Autor',
    tagline: 'El Arte de la Belleza Eterna Forjada a Mano',
    colors: ['#D4AF37', '#0F172A', '#FFFFFF'],
    metric: '18K Oro',
    metricLabel: 'Metales Nobles Certificados',
    deliverables: {
      flyer: {
        type: 'flyer',
        badge: '📢 FLYER PUBLICITARIO',
        badgeColor: 'border-blue-500/40 text-blue-300 bg-blue-500/10',
        title: 'El Brillo de lo Eterno',
        description: 'Póster de alta joyería con collar de esmeraldas y diamantes en oro sobre terciopelo azul noche con brillo cinematográfico.',
        imageUrl: '/showcase/aurea_joyeria_flyer.jpg'
      },
      mockup: {
        type: 'mockup',
        badge: '🛍️ MOCKUP PACKAGING DE LUJO',
        badgeColor: 'border-amber-500/40 text-amber-300 bg-amber-500/10',
        title: 'Estuche de Joyería Rígido (Frontal)',
        description: 'Caja rígida en azul marino mate forrada en terciopelo con el escudo de AUREA estampado en oro metalizado.',
        imageUrl: '/showcase/aurea_joyeria_mockup.jpg'
      },
      logo: {
        type: 'logo',
        badge: '🎨 LOGOTIPO 2D OFICIAL',
        badgeColor: 'border-blue-500/40 text-blue-300 bg-blue-500/10',
        title: 'Sello Circular Alta Joyería',
        description: 'Emblema azul medianoche y oro con diamante tallado, corona de laureles y fondo blanco puro.',
        imageUrl: '/showcase/aurea_joyeria_logo.png'
      }
    }
  }
];

// Generar lista plana para la cinta rodante continua
export const SHOWCASE_FLAT_ITEMS = SHOWCASE_BRANDS_DATA.flatMap(brand => [
  { ...brand.deliverables.flyer, brandId: brand.id, brandName: brand.name, niche: brand.niche },
  { ...brand.deliverables.mockup, brandId: brand.id, brandName: brand.name, niche: brand.niche },
  { ...brand.deliverables.logo, brandId: brand.id, brandName: brand.name, niche: brand.niche }
]);

interface ShowcaseMarqueeProps {
  onStartCreating?: (brandContext?: { brandName: string; niche: string }) => void;
}

export default function ShowcaseMarquee({ onStartCreating }: ShowcaseMarqueeProps) {
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
  const [activeDeliverableType, setActiveDeliverableType] = useState<'logo' | 'flyer' | 'mockup'>('flyer');

  // Escuchar tecla Escape para cerrar el visor
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedBrandId(null);
    };
    if (selectedBrandId) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [selectedBrandId]);

  const marqueeList = [...SHOWCASE_FLAT_ITEMS, ...SHOWCASE_FLAT_ITEMS];
  const activeBrand = SHOWCASE_BRANDS_DATA.find(b => b.id === selectedBrandId) || null;
  const currentDeliverable = activeBrand ? activeBrand.deliverables[activeDeliverableType] : null;

  const handleCardClick = (brandId: string, type: 'logo' | 'flyer' | 'mockup') => {
    setSelectedBrandId(brandId);
    setActiveDeliverableType(type);
  };

  return (
    <div className="w-full relative overflow-hidden py-8 border-y border-white/10 bg-gradient-to-b from-black/40 via-zinc-950/80 to-black/40 backdrop-blur-md select-none">
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
          <span className="text-xs font-mono font-bold tracking-widest text-amber-400 uppercase">
            Vitrina de Producción en Vivo
          </span>
          <span className="hidden sm:inline-block text-xs text-slate-400 font-mono">
            • Toca cualquier diseño para explorar la marca completa
          </span>
        </div>
      </div>

      {/* Cinta Rodante */}
      <div className="relative w-full overflow-hidden flex [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="flex gap-4 shrink-0 animate-marquee hover:[animation-play-state:paused] py-2">
          {marqueeList.map((item, idx) => (
            <div
              key={`${item.brandId}-${item.type}-${idx}`}
              onClick={() => handleCardClick(item.brandId, item.type)}
              className="w-72 md:w-80 shrink-0 bg-[#0e1017] hover:bg-[#131622] border border-white/10 hover:border-amber-400/50 rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer shadow-xl hover:shadow-2xl hover:shadow-amber-500/10 flex flex-col group/card"
            >
              <div className={cn(
                "aspect-[4/5] relative overflow-hidden flex items-center justify-center transition-colors",
                item.type === 'logo' ? "bg-white p-3 sm:p-4" : "bg-[#06070a]"
              )}>
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  className={cn(
                    "transition-transform duration-500",
                    item.type === 'logo'
                      ? "w-full h-full object-contain group-hover/card:scale-105"
                      : item.type === 'flyer'
                        ? "w-full h-full object-contain p-1 group-hover/card:scale-105"
                        : "w-full h-full object-cover group-hover/card:scale-105"
                  )}
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/card:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                  <span className="px-3 py-1.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/30 text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-lg transform translate-y-2 group-hover/card:translate-y-0 transition-transform">
                    <Eye className="w-3.5 h-3.5 text-amber-300" />
                    <span>Ver Marca Completa</span>
                  </span>
                </div>
              </div>

              <div className="p-3.5 flex flex-col justify-between flex-1 bg-gradient-to-b from-transparent to-black/30">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold text-amber-400 tracking-wider uppercase">
                      {item.brandName}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono truncate">
                      {item.niche}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white mt-0.5 font-mono">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* VISOR DE MARCA COMPLETA DE EJEMPLO AL TOCAR CUALQUIER PRODUCTO */}
      {activeBrand && currentDeliverable && (
        <div 
          onClick={() => setSelectedBrandId(null)}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/95 backdrop-blur-xl animate-fadeIn cursor-zoom-out"
        >
          {/* Botón flotante cerrar */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedBrandId(null);
            }}
            aria-label="Cerrar visor"
            className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[10000] px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-mono font-bold flex items-center gap-2 shadow-2xl backdrop-blur-md transition-all cursor-pointer hover:scale-105 active:scale-95"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Cerrar (ESC)</span>
          </button>

          {/* Modal Container */}
          <div 
            onClick={(e) => e.stopPropagation()}
            className="cursor-default relative max-w-6xl w-full h-full max-h-[92vh] flex flex-col bg-[#0b0d14] border border-white/15 rounded-3xl overflow-hidden shadow-2xl"
          >
            {/* Barra superior con selector de las 5 Marcas de Ejemplo */}
            <div className="p-3 sm:p-4 bg-black/60 border-b border-white/10 flex items-center justify-between gap-2 overflow-x-auto shrink-0">
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] font-mono uppercase text-amber-400 font-bold hidden md:inline">
                  Marcas de Ejemplo:
                </span>
                {SHOWCASE_BRANDS_DATA.map((brand) => {
                  const isSelected = brand.id === activeBrand.id;
                  return (
                    <button
                      key={brand.id}
                      type="button"
                      onClick={() => setSelectedBrandId(brand.id)}
                      className={cn(
                        "px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer shrink-0 border",
                        isSelected
                          ? "bg-amber-500 text-black border-amber-400 shadow-md shadow-amber-500/20 scale-105"
                          : "bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border-white/10"
                      )}
                    >
                      {brand.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contenido principal: Vista del Entregable seleccionado + Panel de Detalles */}
            <div className="flex-1 flex flex-col md:flex-row items-stretch min-h-0 overflow-y-auto md:overflow-hidden">
              {/* Imagen en HD con lienzo adaptativo (sin recortes, 100% visible de arriba a abajo) */}
              <div className="flex-1 flex items-center justify-center p-3 sm:p-5 min-h-0 min-w-0 bg-radial from-white/5 via-transparent to-black/80">
                <div className={cn(
                  "relative flex items-center justify-center rounded-2xl border border-white/10 shadow-2xl overflow-hidden transition-all duration-300",
                  currentDeliverable.type === 'logo'
                    ? "bg-white p-5 sm:p-8"
                    : "bg-black/60 p-1"
                )}>
                  <img
                    src={currentDeliverable.imageUrl}
                    alt={currentDeliverable.title}
                    style={{
                      maxHeight: currentDeliverable.type === 'logo' ? 'min(46vh, 360px)' : 'min(64vh, calc(88vh - 140px))',
                      maxWidth: currentDeliverable.type === 'logo' ? 'min(46vh, 360px)' : '100%',
                      objectFit: 'contain'
                    }}
                    className="w-auto h-auto select-none rounded-xl block transition-all duration-300"
                  />
                  {/* Botón flotante para abrir imagen en alta resolución */}
                  <a
                    href={currentDeliverable.imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    title="Ver imagen completa en máxima resolución"
                    className="absolute bottom-2.5 right-2.5 z-10 px-2.5 py-1 rounded-lg bg-black/70 hover:bg-black/90 border border-white/20 text-white/80 hover:text-white text-[10px] font-mono flex items-center gap-1.5 shadow-lg backdrop-blur-md transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3 text-amber-400" />
                    <span>Ver HD</span>
                  </a>
                </div>
              </div>

              {/* Panel lateral derecho con Pestañas de Entregables de esta Marca */}
              <div className="w-full md:w-96 shrink-0 bg-[#0e111a] border-t md:border-t-0 md:border-l border-white/10 p-5 sm:p-6 flex flex-col justify-between overflow-y-auto space-y-4">
                <div className="space-y-4">
                  {/* Selector de Entregables (Flyer / Mockup / Logo) */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">
                      Entregables de {activeBrand.name}:
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { type: 'flyer', label: 'Flyer', icon: Layers },
                        { type: 'mockup', label: 'Producto Personalizado', icon: Package },
                        { type: 'logo', label: 'Logo 2D', icon: Palette }
                      ].map(tab => {
                        const isTabActive = activeDeliverableType === tab.type;
                        const TabIcon = tab.icon;
                        return (
                          <button
                            key={tab.type}
                            type="button"
                            onClick={() => setActiveDeliverableType(tab.type as any)}
                            className={cn(
                              "py-2 px-2 rounded-xl text-xs font-mono font-bold flex flex-col items-center gap-1 border transition-all cursor-pointer",
                              isTabActive
                                ? "bg-white/15 text-white border-amber-400/60 shadow-md ring-1 ring-amber-400/30"
                                : "bg-black/40 text-slate-400 hover:text-white border-white/10 hover:bg-white/5"
                            )}
                          >
                            <TabIcon className={cn("w-4 h-4", isTabActive ? "text-amber-400" : "text-slate-500")} />
                            <span className="text-[10px]">{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Metadatos del Entregable Actual */}
                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <span className={cn("px-2.5 py-1 rounded-md border text-[10.5px] font-mono font-bold inline-block", currentDeliverable.badgeColor)}>
                      {currentDeliverable.badge}
                    </span>
                    <h3 className="text-base font-bold text-white font-mono">
                      {currentDeliverable.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed font-sans">
                      {currentDeliverable.description}
                    </p>
                  </div>

                  {/* Ficha de Marca */}
                  <div className="p-3.5 rounded-2xl bg-black/50 border border-white/10 space-y-2 text-left">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider">
                        {activeBrand.name}
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400 font-bold">
                        {activeBrand.metric}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-mono">
                      {activeBrand.niche}
                    </p>
                    <div className="flex items-center gap-1.5 pt-1">
                      <span className="text-[10px] font-mono text-slate-500 mr-1">Paleta:</span>
                      {activeBrand.colors.map((c, i) => (
                        <div 
                          key={i} 
                          title={c} 
                          className="w-4 h-4 rounded-full border border-white/20 shadow-sm"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Botón de Acción Principal */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  {onStartCreating && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBrandId(null);
                        onStartCreating({
                          brandName: activeBrand.name,
                          niche: activeBrand.niche
                        });
                      }}
                      className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-mono font-black text-xs shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99]"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Crear con este Estilo en el Estudio</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedBrandId(null)}
                    className="w-full py-2 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white font-mono text-xs transition-colors cursor-pointer text-center"
                  >
                    Volver a la vitrina
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
