/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * MODAL DE CATÁLOGO DE PLANTILLAS COMERCIALES (ESTILO CANVA + MAGNIFIC ENGINE)
 * Permite explorar decenas de arquetipos de flyers comerciales reales organizados
 * por nicho (Gastronomía, Retail, 2x1, Gran Apertura, Lujo, Tecnología, etc.),
 * con texturas hiperrealistas estilo Magnific AI y tipografía publicitaria Cannes Lions.
 */

import React, { useState, useMemo } from 'react';
import { 
  X, 
  Search, 
  Sparkles, 
  Sparkle, 
  Tag, 
  ArrowRight, 
  Check, 
  Filter, 
  Sliders, 
  Layers, 
  Eye, 
  DollarSign, 
  Flame, 
  MapPin, 
  Phone, 
  ChevronRight,
  Maximize2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { 
  FLYER_CATEGORIES, 
  FLYER_CATALOG_TEMPLATES, 
  FlyerTemplateItem 
} from '../constants/flyerCatalog';

interface FlyerTemplateCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeBrandName?: string;
  onSelectTemplate: (template: FlyerTemplateItem, customizedData?: {
    headline: string;
    productLines: string[];
    ctaText: string;
    location?: string;
    contactLine?: string;
  }) => void;
}

export default function FlyerTemplateCatalogModal({
  isOpen,
  onClose,
  activeBrandName,
  onSelectTemplate
}: FlyerTemplateCatalogModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [customizingTemplateId, setCustomizingTemplateId] = useState<string | null>(null);

  // Formulario de edición rápida para personalizar antes de generar
  const [customHeadline, setCustomHeadline] = useState<string>('');
  const [customOffers, setCustomOffers] = useState<string>('');
  const [customCta, setCustomCta] = useState<string>('');
  const [customLocation, setCustomLocation] = useState<string>('');
  const [customContact, setCustomContact] = useState<string>('');

  // Filtrado reactivo en tiempo real
  const filteredTemplates = useMemo(() => {
    return FLYER_CATALOG_TEMPLATES.filter((tpl) => {
      const matchesCategory = selectedCategory === 'all' || tpl.category === selectedCategory;
      if (!matchesCategory) return false;

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase().trim();
      return (
        tpl.title.toLowerCase().includes(q) ||
        tpl.headline.toLowerCase().includes(q) ||
        tpl.categoryName.toLowerCase().includes(q) ||
        tpl.cannesArtStyle.toLowerCase().includes(q) ||
        tpl.magnificTexture.toLowerCase().includes(q) ||
        tpl.tags.some(t => t.toLowerCase().includes(q)) ||
        tpl.productLines.some(p => p.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleStartCustomizing = (tpl: FlyerTemplateItem) => {
    setCustomizingTemplateId(tpl.id);
    setCustomHeadline(tpl.headline);
    setCustomOffers(tpl.productLines.join('\n'));
    setCustomCta(tpl.ctaText);
    setCustomLocation(tpl.location || '');
    setCustomContact(tpl.contactLine || '');
  };

  const handleApplyCustomized = (tpl: FlyerTemplateItem) => {
    const lines = customOffers
      .split('\n')
      .map(l => l.trim())
      .filter(l => l.length > 0);

    onSelectTemplate(tpl, {
      headline: customHeadline.trim() || tpl.headline,
      productLines: lines.length > 0 ? lines : tpl.productLines,
      ctaText: customCta.trim() || tpl.ctaText,
      location: customLocation.trim() || tpl.location,
      contactLine: customContact.trim() || tpl.contactLine
    });
    setCustomizingTemplateId(null);
    onClose();
  };

  if (!isOpen) return null;

  const currentBrand = activeBrandName?.trim() || 'Tu Marca';

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 15 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-6xl max-h-[92vh] bg-[#090b14] border border-white/15 rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden text-white"
      >
        {/* ── CABECERA PRINCIPAL ── */}
        <div className="p-4 sm:p-5 border-b border-white/10 bg-gradient-to-r from-[#0d1021] via-[#090b14] to-[#120f24] shrink-0">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-primary/30 to-purple-500/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary shadow-lg shadow-brand-primary/20">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-black tracking-wide uppercase">
                    Catálogo de Plantillas Comerciales
                  </h3>
                  <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Colección de Alto Impacto 8K
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Explora arquetipos de diseño publicitario con tipografía Ideogram 3.0 para <span className="text-brand-primary font-bold">{currentBrand}</span>
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Cerrar catálogo"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* BARRA DE BÚSQUEDA Y TOTAL */}
          <div className="mt-3.5 flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por comida, 2x1, rebajas, ropa, apertura, tecnología, sushi..."
                className="w-full bg-black/40 border border-white/15 focus:border-brand-primary/60 rounded-xl pl-9 pr-4 py-2 text-xs sm:text-sm text-white placeholder-slate-500 outline-none transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
                >
                  Limpiar
                </button>
              )}
            </div>

            <span className="shrink-0 text-[11px] font-mono text-slate-400 hidden sm:inline">
              {filteredTemplates.length} {filteredTemplates.length === 1 ? 'plantilla' : 'plantillas'}
            </span>
          </div>

          {/* PÍLDORAS DE CATEGORÍAS (SCROLL HORIZONTAL) */}
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1">
            {FLYER_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-xl font-mono text-[11px] font-bold transition-all shrink-0 flex items-center gap-1.5 border cursor-pointer",
                    isActive
                      ? "bg-brand-primary text-white border-brand-primary shadow-md shadow-brand-primary/30"
                      : "bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border-white/10"
                  )}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── CUERPO CON GRID DE PLANTILLAS ── */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar space-y-4">
          {filteredTemplates.length === 0 ? (
            <div className="text-center py-16 space-y-3 text-slate-400">
              <Search className="w-10 h-10 mx-auto opacity-30 text-slate-500" />
              <p className="text-sm font-medium">No se encontraron plantillas para tu búsqueda.</p>
              <button
                onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                className="text-xs font-mono text-brand-primary hover:underline"
              >
                Ver todas las plantillas
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {filteredTemplates.map((tpl) => {
                const isCustomizing = customizingTemplateId === tpl.id;

                return (
                  <div
                    key={tpl.id}
                    className="group rounded-2xl bg-gradient-to-b from-[#111424] to-[#0b0c16] border border-white/10 hover:border-brand-primary/50 transition-all overflow-hidden flex flex-col shadow-xl hover:shadow-2xl hover:shadow-brand-primary/10"
                  >
                    {/* CABECERA DE LA TARJETA */}
                    <div className="p-3.5 border-b border-white/5 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-brand-primary flex items-center gap-1.5">
                        <span>{tpl.icon}</span>
                        <span>{tpl.categoryName}</span>
                      </span>

                      <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                        Formato {tpl.recommendedAspect}
                      </span>
                    </div>

                    {/* POSTER VISUAL SIMULADO (ESTÉTICA CANNES LIONS & MAGNIFIC) */}
                    <div className="relative p-5 bg-gradient-to-br from-[#161a33] via-[#0f1122] to-[#07080e] overflow-hidden min-h-[170px] flex flex-col justify-between border-y border-black/40">
                      {/* Fondo con brillo suave */}
                      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/10 rounded-full blur-2xl pointer-events-none" />

                      {/* Header de Marca del Poster */}
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 relative z-10">
                        <span className="font-bold tracking-widest uppercase text-white/90">
                          {currentBrand}
                        </span>
                        <span className="text-[9px] text-amber-400 font-bold flex items-center gap-1">
                          <Sparkle className="w-2.5 h-2.5" /> Cannes Lions Art
                        </span>
                      </div>

                      {/* Titular Principal de Alto Impacto */}
                      <div className="my-3 space-y-1 relative z-10">
                        <h4 className="text-base sm:text-lg font-black text-white uppercase tracking-tight leading-tight drop-shadow-md">
                          {tpl.headline}
                        </h4>
                        {tpl.subheadline && (
                          <p className="text-[11px] text-slate-300 line-clamp-1">
                            {tpl.subheadline}
                          </p>
                        )}
                      </div>

                      {/* Píldoras de Productos & Precios Reales */}
                      <div className="flex flex-wrap gap-1.5 relative z-10 my-1">
                        {tpl.productLines.map((prod, pIdx) => (
                          <span
                            key={pIdx}
                            className="text-[9.5px] font-mono font-bold px-2 py-0.5 rounded-lg bg-black/60 text-amber-300 border border-amber-500/30 shadow-sm"
                          >
                            {prod}
                          </span>
                        ))}
                      </div>

                      {/* Footer Comercial: Ubicación o CTA */}
                      <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[9px] font-mono text-slate-400 relative z-10">
                        <span className="truncate max-w-[65%] text-slate-300">
                          {tpl.location || tpl.ctaText}
                        </span>
                        <span className="text-emerald-400 font-bold">
                          {tpl.contactLine?.split('|')[0]?.trim() || 'WhatsApp'}
                        </span>
                      </div>
                    </div>

                    {/* DETALLES DE DIRECCIÓN DE ARTE & MAGNIFIC */}
                    <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between text-left">
                      <div className="space-y-1.5">
                        <p className="text-xs font-bold text-white group-hover:text-brand-primary transition-colors">
                          {tpl.title}
                        </p>

                        {/* Textura Magnific */}
                        <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-[10px] text-purple-200 leading-snug space-y-0.5">
                          <span className="font-bold flex items-center gap-1 text-purple-300 font-mono text-[9.5px] uppercase">
                            <Sparkles className="w-3 h-3 text-purple-400" /> Textura Magnific 8K:
                          </span>
                          <p className="line-clamp-2 text-slate-300">
                            {tpl.magnificTexture}
                          </p>
                        </div>
                      </div>

                      {/* ACCIONES: USAR DIRECTO O PERSONALIZAR */}
                      <div className="pt-2 border-t border-white/5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectTemplate(tpl);
                            onClose();
                          }}
                          className="flex-1 py-2 px-3 bg-brand-primary hover:bg-brand-primary/90 text-white font-mono text-[11px] font-bold uppercase rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md shadow-brand-primary/20 cursor-pointer active:scale-98"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Usar para {currentBrand}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => isCustomizing ? setCustomizingTemplateId(null) : handleStartCustomizing(tpl)}
                          className={cn(
                            "p-2 rounded-xl border text-slate-300 hover:text-white transition-colors cursor-pointer",
                            isCustomizing
                              ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                              : "bg-white/5 hover:bg-white/10 border-white/10"
                          )}
                          title="Personalizar titular o precios antes de generar"
                        >
                          <Sliders className="w-4 h-4" />
                        </button>
                      </div>

                      {/* PANEL DESPLEGABLE DE PERSONALIZACIÓN */}
                      <AnimatePresence>
                        {isCustomizing && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-2.5 p-3 rounded-xl bg-black/70 border border-amber-500/30 space-y-2 overflow-hidden"
                          >
                            <span className="text-[10px] font-mono font-bold uppercase text-amber-400 block">
                              Personalizar para tu Flyer:
                            </span>

                            <div className="space-y-1">
                              <label className="text-[9.5px] font-mono text-slate-400">Titular Principal:</label>
                              <input
                                type="text"
                                value={customHeadline}
                                onChange={(e) => setCustomHeadline(e.target.value)}
                                className="w-full bg-white/5 border border-white/15 focus:border-amber-400 rounded-lg px-2 py-1 text-xs text-white outline-none"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9.5px] font-mono text-slate-400">Precios y Ofertas (una por línea):</label>
                              <textarea
                                rows={2}
                                value={customOffers}
                                onChange={(e) => setCustomOffers(e.target.value)}
                                className="w-full bg-white/5 border border-white/15 focus:border-amber-400 rounded-lg px-2 py-1 text-xs text-white outline-none resize-none"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9.5px] font-mono text-slate-400">Ubicación / Contacto:</label>
                              <input
                                type="text"
                                value={customLocation}
                                onChange={(e) => setCustomLocation(e.target.value)}
                                placeholder="Ej: Las Mercedes, Caracas"
                                className="w-full bg-white/5 border border-white/15 focus:border-amber-400 rounded-lg px-2 py-1 text-xs text-white outline-none"
                              />
                            </div>

                            <button
                              type="button"
                              onClick={() => handleApplyCustomized(tpl)}
                              className="w-full py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-mono text-[10.5px] font-bold uppercase rounded-lg flex items-center justify-center gap-1 shadow-md cursor-pointer transition-all"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Generar con estos Datos</span>
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── FOOTER DE INFORMACIÓN ── */}
        <div className="p-3 sm:p-4 border-t border-white/10 bg-[#07080f] flex items-center justify-between text-[10px] font-mono text-slate-400 flex-wrap gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Motor Publicitario de Alta Fidelidad 8K activo</span>
          </div>

          <div className="flex items-center gap-3">
            <span>Logo oficial estampado en cabecera</span>
            <span className="hidden sm:inline">· RIF en esquina si aplica</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
