import React, { useState, useEffect, useRef } from 'react';
import { 
  Building2, 
  Sparkles, 
  ChevronDown, 
  Plus, 
  Trash2, 
  Check, 
  Search, 
  X,
  Briefcase,
  UploadCloud
} from 'lucide-react';
import { ProjectContext } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { cn } from '../lib/utils';
import { isPlaceholderBrand } from '../services/brandBriefingHubService';

interface StudioBrandSelectorProps {
  projectsList: ProjectContext[];
  selectedBrandId: string | null;
  onSelectBrand: (brandId: string, logoUrl: string | null) => void;
  onNavigateToBrands?: () => void;
  onOpenMigrationModal?: () => void;
  brandNameFallback?: string;
}

export default function StudioBrandSelector({
  projectsList,
  selectedBrandId,
  onSelectBrand,
  onNavigateToBrands,
  onOpenMigrationModal,
  brandNameFallback
}: StudioBrandSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [localProjectsList, setLocalProjectsList] = useState<ProjectContext[]>(projectsList);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalProjectsList(projectsList);
  }, [projectsList]);

  // Click outside listener to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const isNewBrand = !selectedBrandId || selectedBrandId === 'new_brand';
  const cleanFallback = (brandNameFallback && !isPlaceholderBrand(brandNameFallback)) ? brandNameFallback : '';
  const activeBrand = !isNewBrand
    ? (localProjectsList.find(b => b.id === selectedBrandId && !isPlaceholderBrand(b.name)) || null)
    : null;

  const activeLogo = activeBrand?.logos && activeBrand.logos.length > 0 ? activeBrand.logos[0] : null;

  const validProjects = localProjectsList.filter(b => b.name && !isPlaceholderBrand(b.name));

  const filteredBrands = validProjects.filter(b => 
    b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (b.description && b.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSelect = (brand: ProjectContext) => {
    const logo = brand.logos && brand.logos.length > 0 ? brand.logos[0] : null;
    onSelectBrand(brand.id, logo);
    setIsOpen(false);
  };

  const handleStartNewBrand = () => {
    onSelectBrand('new_brand', null);
    setIsOpen(false);
  };

  const handleDeleteBrand = async (e: React.MouseEvent, brandId: string) => {
    e.stopPropagation();
    try {
      setDeletingId(brandId);
      setLocalProjectsList(prev => prev.filter(b => b.id !== brandId));

      if (selectedBrandId === brandId) {
        const remaining = localProjectsList.filter(b => b.id !== brandId);
        if (remaining.length > 0) {
          const nextLogo = remaining[0].logos && remaining[0].logos.length > 0 ? remaining[0].logos[0] : null;
          onSelectBrand(remaining[0].id, nextLogo);
        } else {
          onSelectBrand('new_brand', null);
        }
      }

      if (localStorage.getItem('selectedBrandVaultId') === brandId) {
        localStorage.removeItem('selectedBrandVaultId');
      }
      if (localStorage.getItem('futura_selected_brand_id') === brandId) {
        localStorage.removeItem('futura_selected_brand_id');
      }

      if (auth.currentUser && !brandId.startsWith('default_') && !brandId.startsWith('starter_') && !brandId.startsWith('local_')) {
        await deleteDoc(doc(db, 'projects', brandId));
      }
    } catch (err) {
      console.error('Error deleting brand:', err);
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="relative block min-w-0 flex-1 text-left z-40" ref={dropdownRef}>
      {/* Compact Interactive Pill */}
      <button 
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        className={cn(
          "h-7 sm:h-8 px-2 sm:px-2.5 py-1 rounded-lg border flex items-center justify-between gap-1.5 sm:gap-2 transition-all cursor-pointer shadow-md select-none group min-w-0 w-full max-w-[230px]",
          isNewBrand 
            ? "bg-brand-primary/15 border-brand-primary/50 hover:border-brand-primary text-white shadow-[0_0_15px_rgba(244,63,94,0.2)]" 
            : "bg-black/60 hover:bg-black/80 border-white/15 hover:border-brand-primary/40 text-white"
        )}
      >
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          {isNewBrand ? (
            <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-md bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center shrink-0 text-brand-primary">
              <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 animate-pulse" />
            </div>
          ) : activeLogo ? (
            <img
              src={activeLogo}
              alt={activeBrand?.name || 'Marca'}
              className="w-4 h-4 sm:w-5 sm:h-5 rounded-md object-contain bg-black/80 border border-white/15 p-0.5 shrink-0 shadow"
            />
          ) : (
            <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-md bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-amber-400">
              <Briefcase className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            </div>
          )}

          <div className="min-w-0 flex-1 text-left">
            <h4 className="text-[10px] sm:text-[11px] font-mono font-bold text-white truncate group-hover:text-brand-primary transition-colors leading-tight">
              {isNewBrand ? (
                <>
                  <span className="inline sm:hidden">{cleanFallback || 'Marca'}</span>
                  <span className="hidden sm:inline">{cleanFallback || 'Seleccionar Marca'}</span>
                </>
              ) : (
                activeBrand?.name || cleanFallback || 'Seleccionar Marca'
              )}
            </h4>
          </div>
        </div>

        <ChevronDown className={cn(
          "w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 transition-transform duration-200 shrink-0",
          isOpen && "rotate-180 text-brand-primary"
        )} />
      </button>

      {/* Floating Absolute Dropdown Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-1/2 -translate-x-1/2 sm:left-auto sm:right-0 sm:translate-x-0 mt-2 w-[calc(100vw-2rem)] max-w-sm sm:w-96 bg-[#080912]/98 border border-brand-primary/40 rounded-2xl p-3 shadow-[0_10px_35px_rgba(0,0,0,0.8)] space-y-3 z-[100] overflow-hidden backdrop-blur-xl"
          >
            {/* Top Actions: Start New Brand OR Migrate Existing Brand */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleStartNewBrand}
                className="py-2 px-2.5 rounded-xl bg-gradient-to-r from-brand-primary/20 to-purple-600/20 hover:from-brand-primary/30 hover:to-purple-600/30 border border-brand-primary/40 text-white font-mono text-[10.5px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer text-center"
                title="Crear marca desde cero con el diseñador de logos de FUTURA"
              >
                <Sparkles className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                <span>+ Crear Marca</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  if (onOpenMigrationModal) onOpenMigrationModal();
                }}
                className="py-2 px-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-400 font-mono text-[10.5px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer text-center"
                title="Subir tu logotipo existente, colores corporativos y RIF"
              >
                <UploadCloud className="w-3.5 h-3.5 shrink-0" />
                <span>📤 Migrar Marca</span>
              </button>
            </div>

            {/* Existing Brands Header & Search */}
            <div className="space-y-2 pt-1 border-t border-white/10">
              <div className="flex items-center justify-between text-[10px] font-mono font-bold text-slate-400 px-1">
                <span>TUS MARCAS EN BÓVEDA ({validProjects.length})</span>
                {onNavigateToBrands && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      onNavigateToBrands();
                    }}
                    className="text-brand-primary hover:underline"
                  >
                    Ver Bóveda →
                  </button>
                )}
              </div>

              {validProjects.length > 3 && (
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar marca..."
                    className="w-full bg-black/60 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-600 font-mono outline-none focus:border-brand-primary/50"
                  />
                </div>
              )}
            </div>

            {/* Brands List */}
            <div className="max-h-60 overflow-y-auto space-y-1.5 custom-scrollbar pr-1">
              {filteredBrands.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-xs font-mono">
                  No hay marcas registradas.
                </div>
              ) : (
                filteredBrands.map((brand) => {
                  const isSelected = brand.id === selectedBrandId;
                  const logo = brand.logos && brand.logos.length > 0 ? brand.logos[0] : null;

                  return (
                    <div
                      key={brand.id}
                      onClick={() => handleSelect(brand)}
                      className={cn(
                        "p-2 rounded-xl border flex items-center justify-between gap-2 transition-all cursor-pointer group select-none",
                        isSelected 
                          ? "bg-brand-primary/15 border-brand-primary/50 text-white" 
                          : "bg-white/[0.02] hover:bg-white/[0.07] border-white/5 hover:border-white/15 text-slate-300 hover:text-white"
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        {logo ? (
                          <img
                            src={logo}
                            alt={brand.name}
                            className="w-7 h-7 rounded-lg object-contain bg-black/80 border border-white/15 p-0.5 shrink-0"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-slate-400">
                            <Building2 className="w-3.5 h-3.5" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-mono font-bold truncate">
                              {brand.name}
                            </span>
                            {isSelected && (
                              <span className="text-[8px] font-mono font-black text-emerald-400 bg-emerald-500/10 px-1 py-0.2 rounded border border-emerald-500/20">
                                ACTIVA
                              </span>
                            )}
                          </div>
                          {brand.description && (
                            <p className="text-[10px] text-slate-400 truncate">
                              {brand.description}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Delete Brand with Confirm state */}
                      <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                        {confirmDeleteId === brand.id ? (
                          <div className="flex items-center gap-1 bg-rose-950/80 border border-rose-500/40 p-1 rounded-lg">
                            <span className="text-[9px] font-mono font-bold text-rose-300 pl-1">¿Borrar?</span>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteBrand(e, brand.id)}
                              className="px-1.5 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-[9px] font-mono font-bold cursor-pointer"
                            >
                              Sí
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-300 text-[9px] font-mono cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(brand.id)}
                            className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Eliminar marca de la Bóveda"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
