/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Download, 
  Trash2, 
  Bot, 
  Calendar, 
  MessageSquare, 
  Briefcase, 
  Tag, 
  FileText, 
  CheckCircle, 
  Clock, 
  Copy, 
  Filter, 
  LayoutGrid, 
  Check, 
  ExternalLink,
  ChevronRight,
  Sparkles,
  Layers,
  Image as ImageIcon,
  Box,
  Palette,
  ArrowRight,
  Edit3,
  Plus,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  deleteDoc, 
  doc, 
  updateDoc,
  serverTimestamp 
} from 'firebase/firestore';
import { ProjectContext, BrandFlyer } from '../types';
import { CANONICAL_FUTURA_BRAND, CANONICAL_AURA_BRAND, FUTURA_GALLERY_ASSETS } from '../constants/canonicalBrand';
import { cn } from '../lib/utils';

interface SavedAsset {
  id: string;
  imageUrl: string;
  brandName: string;
  brandId?: string;
  format: string;
  style: string;
  strategy: string;
  createdAt: any;
  headline?: string;
  subtext?: string;
  badge?: string;
}

interface Publication {
  id: string;
  title: string;
  copy: string;
  scheduledTime: string;
  channels: string[];
  imageUrl: string | null;
  status: 'pending' | 'published';
  brandName?: string;
  brandId?: string;
  createdAt?: string;
}

interface GalleryProps {
  projectsList?: ProjectContext[];
  onNavigateToStudio?: (mode: 'logos' | 'flyers' | 'products', brandId: string, logoUrl?: string, flyerData?: Partial<BrandFlyer>) => void;
  onNavigateToCopys?: (brand: ProjectContext) => void;
}

export default function Gallery({
  projectsList = [],
  onNavigateToStudio,
  onNavigateToCopys
}: GalleryProps) {
  // Brand Filter: 'all' or specific brand ID
  const [selectedBrandId, setSelectedBrandId] = useState<string>(() => {
    return localStorage.getItem('selectedBrandVaultId') || 'all';
  });

  const [activeTab, setActiveTab] = useState<'all' | 'flyers' | 'mockups' | 'logos' | 'copys'>('all');
  
  // Database States
  const [assets, setAssets] = useState<SavedAsset[]>([]);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [firestoreProjects, setFirestoreProjects] = useState<ProjectContext[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Synchronize with Firebase in Real-Time
  useEffect(() => {
    if (!auth.currentUser) {
      setAssets([]);
      setPublications([]);
      setFirestoreProjects([]);
      setLoading(false);
      return;
    }

    const uid = auth.currentUser.uid;

    // 1. Saved Assets Query
    const assetsQuery = query(
      collection(db, 'saved_assets'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc')
    );

    const unsubAssets = onSnapshot(assetsQuery, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as SavedAsset));
      setAssets(data);
      setLoading(false);
    }, (err) => {
      console.error("Error Loading Saved Assets:", err);
      setAssets([]);
      setLoading(false);
    });

    // 2. Publications Query
    const pubsQuery = query(
      collection(db, 'publications'),
      where('ownerId', '==', uid)
    );

    const unsubPubs = onSnapshot(pubsQuery, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Publication));
      data.sort((a, b) => new Date(b.scheduledTime).getTime() - new Date(a.scheduledTime).getTime());
      setPublications(data);
    }, (err) => {
      console.warn("Could not bind publications in gallery:", err);
      setPublications([]);
    });

    // 3. Projects Query
    const projectsQuery = query(
      collection(db, 'projects'),
      where('ownerId', '==', uid)
    );

    const unsubProjects = onSnapshot(projectsQuery, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as ProjectContext));
      setFirestoreProjects(data);
    }, (err) => {
      console.warn("Could not bind projects in gallery:", err);
      setFirestoreProjects([]);
    });

    return () => {
      unsubAssets();
      unsubPubs();
      unsubProjects();
    };
  }, [auth.currentUser]);

  // Combined Projects List (props or firestore)
  const allBrands = useMemo(() => {
    let list = firestoreProjects.length > 0 ? firestoreProjects : (projectsList || []);
    const hasFutura = list.some(b => b.name?.trim().toUpperCase() === 'FUTURA');
    const hasAura = list.some(b => b.name?.trim().toUpperCase() === 'AURA COFFEE');
    let res = hasFutura ? list : [CANONICAL_FUTURA_BRAND, ...list];
    if (!hasAura) {
      res = [...res, CANONICAL_AURA_BRAND];
    }
    return res;
  }, [firestoreProjects, projectsList]);

  // Selected Brand Object
  const selectedBrand = useMemo(() => {
    if (selectedBrandId === 'all') return null;
    return allBrands.find(b => b.id === selectedBrandId) || null;
  }, [allBrands, selectedBrandId]);

  // Select brand handler
  const handleSelectBrand = (brandId: string) => {
    setSelectedBrandId(brandId);
    if (brandId !== 'all') {
      localStorage.setItem('selectedBrandVaultId', brandId);
    }
  };

  // Delete Handlers
  const handleDeleteSavedAsset = async (id: string) => {
    if (!confirm('¿Deseas eliminar este diseño de la galería permanentemente?')) return;
    try {
      await deleteDoc(doc(db, 'saved_assets', id));
    } catch (err) {
      console.error(err);
      alert('Ocurrió un error al eliminar el activo.');
    }
  };

  const handleDeleteBrandFlyer = async (brandId: string, flyerId: string) => {
    if (!confirm('¿Eliminar este flyer guardado de la marca?')) return;
    const targetBrand = allBrands.find(b => b.id === brandId);
    if (!targetBrand) return;

    const updatedFlyers = (targetBrand.savedFlyers || []).filter(f => f.id !== flyerId);
    try {
      await updateDoc(doc(db, 'projects', brandId), {
        savedFlyers: updatedFlyers,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error('Error removing flyer:', err);
    }
  };

  const handleDeletePublication = async (id: string) => {
    if (!confirm('¿Deseas remover esta publicación de la base de datos?')) return;
    try {
      await deleteDoc(doc(db, 'publications', id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadImage = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Compile Unified Assets for Selected Brand or All Brands
  // 1. Flyers
  const brandSavedFlyers: (BrandFlyer & { brandName?: string; brandId?: string })[] = useMemo(() => {
    if (selectedBrand) {
      return (selectedBrand.savedFlyers || []).map(f => ({
        ...f,
        brandName: selectedBrand.name,
        brandId: selectedBrand.id
      }));
    }
    // All brands
    const list: (BrandFlyer & { brandName?: string; brandId?: string })[] = [];
    allBrands.forEach(b => {
      (b.savedFlyers || []).forEach(f => {
        list.push({ ...f, brandName: b.name, brandId: b.id });
      });
    });
    return list;
  }, [selectedBrand, allBrands]);

  // 2. Mockups & Training Materials
  const brandMockups = useMemo(() => {
    if (selectedBrand) {
      const fromBrand = (selectedBrand.trainingMaterial || []).map((url, idx) => ({
        id: 'mockup_' + selectedBrand.id + '_' + idx,
        imageUrl: url,
        brandName: selectedBrand.name,
        brandId: selectedBrand.id,
        title: 'Producto Personalizado #' + (idx + 1)
      }));
      const fromMockups = (selectedBrand.savedMockups || []).map((m, idx) => ({
        id: m.id || ('saved_mockup_' + selectedBrand.id + '_' + idx),
        imageUrl: m.imageUrl,
        brandName: selectedBrand.name,
        brandId: selectedBrand.id,
        title: m.prompt ? (m.prompt.length > 50 ? m.prompt.substring(0, 50) + '...' : m.prompt) : ('Producto Personalizado #' + (idx + 1))
      }));
      const fromAssets = assets
        .filter(a => a.brandName?.toLowerCase() === selectedBrand.name.toLowerCase() && (a.style?.includes('mockup') || a.format?.includes('mockup')))
        .map(a => ({
          id: a.id,
          imageUrl: a.imageUrl,
          brandName: a.brandName,
          brandId: selectedBrand.id,
          title: a.strategy || 'Mockup Comercial'
        }));
      const combined = [...fromBrand, ...fromMockups, ...fromAssets];
      // Deduplicate by imageUrl
      return combined.filter((v, i, a) => a.findIndex(t => t.imageUrl === v.imageUrl) === i);
    }
    // All brands
    const list: { id: string; imageUrl: string; brandName: string; brandId?: string; title: string }[] = [];
    allBrands.forEach(b => {
      (b.trainingMaterial || []).forEach((url, idx) => {
        list.push({
          id: 'mockup_' + b.id + '_' + idx,
          imageUrl: url,
          brandName: b.name,
          brandId: b.id,
          title: 'Producto Personalizado #' + (idx + 1)
        });
      });
      (b.savedMockups || []).forEach((m, idx) => {
        if (!list.some(item => item.imageUrl === m.imageUrl)) {
          list.push({
            id: m.id || ('mockup_saved_' + b.id + '_' + idx),
            imageUrl: m.imageUrl,
            brandName: b.name,
            brandId: b.id,
            title: m.prompt ? (m.prompt.length > 50 ? m.prompt.substring(0, 50) + '...' : m.prompt) : ('Producto Personalizado #' + (idx + 1))
          });
        }
      });
    });
    return list;
  }, [selectedBrand, allBrands, assets]);

  // 3. Logos
  const brandLogos = useMemo(() => {
    if (selectedBrand) {
      return (selectedBrand.logos || []).map((url, idx) => ({
        id: 'logo_' + selectedBrand.id + '_' + idx,
        url,
        brandName: selectedBrand.name,
        brandId: selectedBrand.id,
        isPrimary: idx === 0
      }));
    }
    // All brands
    const list: { id: string; url: string; brandName: string; brandId: string; isPrimary: boolean }[] = [];
    allBrands.forEach(b => {
      (b.logos || []).forEach((url, idx) => {
        list.push({
          id: 'logo_' + b.id + '_' + idx,
          url,
          brandName: b.name,
          brandId: b.id,
          isPrimary: idx === 0
        });
      });
    });
    return list;
  }, [selectedBrand, allBrands]);

  // 4. Copys & Publications
  const brandCopys = useMemo(() => {
    if (selectedBrand) {
      return publications.filter(p => 
        p.brandName?.toLowerCase() === selectedBrand.name.toLowerCase() ||
        p.title.toLowerCase().includes(selectedBrand.name.toLowerCase()) ||
        p.copy.toLowerCase().includes(selectedBrand.name.toLowerCase())
      );
    }
    return publications;
  }, [selectedBrand, publications]);

  // Search Filter
  const filteredFlyers = useMemo(() => {
    if (!searchTerm.trim()) return brandSavedFlyers;
    const term = searchTerm.toLowerCase();
    return brandSavedFlyers.filter(f => 
      f.headline?.toLowerCase().includes(term) ||
      f.subtext?.toLowerCase().includes(term) ||
      f.badge?.toLowerCase().includes(term) ||
      f.brandName?.toLowerCase().includes(term)
    );
  }, [brandSavedFlyers, searchTerm]);

  const filteredMockups = useMemo(() => {
    if (!searchTerm.trim()) return brandMockups;
    const term = searchTerm.toLowerCase();
    return brandMockups.filter(m => 
      m.brandName?.toLowerCase().includes(term) ||
      m.title?.toLowerCase().includes(term)
    );
  }, [brandMockups, searchTerm]);

  const filteredLogos = useMemo(() => {
    if (!searchTerm.trim()) return brandLogos;
    const term = searchTerm.toLowerCase();
    return brandLogos.filter(l => l.brandName?.toLowerCase().includes(term));
  }, [brandLogos, searchTerm]);

  const filteredCopys = useMemo(() => {
    if (!searchTerm.trim()) return brandCopys;
    const term = searchTerm.toLowerCase();
    return brandCopys.filter(p => 
      p.title?.toLowerCase().includes(term) ||
      p.copy?.toLowerCase().includes(term) ||
      p.channels?.join(' ').toLowerCase().includes(term)
    );
  }, [brandCopys, searchTerm]);

  const totalAssetsCount = brandSavedFlyers.length + brandMockups.length + brandLogos.length + brandCopys.length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-2 sm:px-4 text-left">
      {/* HEADER & SEARCH */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <span className="text-[10px] font-mono font-black tracking-widest text-brand-primary uppercase block mb-1">
            BIBLIOTECA CORPORATIVA
          </span>
          <h2 className="text-2xl md:text-3xl font-display font-black text-white tracking-tight flex items-center gap-2.5">
            <span>Galería de Activos</span>
            <span className="text-[10px] font-mono text-brand-primary bg-brand-primary/10 px-2.5 py-0.5 rounded-full border border-brand-primary/25 font-bold uppercase">
              {totalAssetsCount} Activos
            </span>
          </h2>
          <p className="text-slate-400 text-xs mt-0.5">
            Filtra por marca para ver sus flyers, producto personalizado, logotipos y copys generados.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative shrink-0 max-w-md w-full md:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Buscar por titular, marca o copy..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:border-brand-primary outline-none w-full transition-all font-mono"
          />
        </div>
      </div>

      {/* SELECTOR DE MARCAS EN FILA (Marca Específica vs Todas) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span className="font-bold flex items-center gap-1.5 text-slate-300">
            <Layers className="w-3.5 h-3.5 text-brand-primary" />
            <span>Filtrar Material por Marca:</span>
          </span>
          <span className="text-[10px] text-slate-500">
            {selectedBrand ? 'Viendo activos de "' + selectedBrand.name + '"' : 'Viendo todas las marcas'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {/* Todas las Marcas Pill */}
          <button
            type="button"
            onClick={() => handleSelectBrand('all')}
            className={cn(
              "p-2 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer min-h-[50px]",
              selectedBrandId === 'all'
                ? "bg-brand-primary text-surface-950 font-black border-brand-primary shadow-md"
                : "bg-[#0c0d14] border-white/10 hover:border-white/20 text-slate-300 hover:bg-[#121420]"
            )}
          >
            <div className={cn(
              "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-mono font-bold",
              selectedBrandId === 'all' ? "bg-surface-950/20 text-surface-950" : "bg-white/5 text-slate-400"
            )}>
              <LayoutGrid className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs truncate block leading-tight">Todas</span>
              <span className="text-[9px] opacity-75 font-mono block">Feed global</span>
            </div>
          </button>

          {/* Lista de Marcas */}
          {allBrands.map((b) => {
            const isSelected = selectedBrandId === b.id;
            const logo = b.logos && b.logos.length > 0 ? b.logos[0] : null;
            const count = (b.savedFlyers?.length || 0) + (b.logos?.length || 0) + (b.trainingMaterial?.length || 0);

            return (
              <button
                key={b.id}
                type="button"
                onClick={() => handleSelectBrand(b.id)}
                className={cn(
                  "p-2 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer min-h-[50px]",
                  isSelected
                    ? "bg-brand-primary/15 border-brand-primary text-white shadow-md ring-1 ring-brand-primary/50"
                    : "bg-[#0c0d14] border-white/10 hover:border-white/20 text-slate-300 hover:bg-[#121420]"
                )}
              >
                <div className="w-7 h-7 rounded-lg bg-black/60 border border-white/10 flex items-center justify-center p-0.5 shrink-0 overflow-hidden">
                  {logo ? (
                    <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                  ) : (
                    <span className="font-mono font-black text-brand-primary text-xs uppercase">{b.name ? b.name[0] : 'M'}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <span className={cn(
                    "text-xs truncate block font-bold leading-tight",
                    isSelected ? "text-brand-primary" : "text-white"
                  )}>
                    {b.name || 'Sin nombre'}
                  </span>
                  <span className="text-[9px] font-mono text-slate-400 block truncate">
                    {count} {count === 1 ? 'activo' : 'activos'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* BRAND SHOWCASE & QUICK LAUNCHERS */}
      {selectedBrand && (
        <div className="bg-[#0b0c14] border border-brand-primary/30 rounded-2xl p-4 space-y-3 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-primary/10 border border-brand-primary/30 flex items-center justify-center p-1 shrink-0">
                {selectedBrand.logos && selectedBrand.logos.length > 0 ? (
                  <img src={selectedBrand.logos[0]} alt="Brand" className="w-full h-full object-contain" />
                ) : (
                  <span className="font-mono font-black text-brand-primary text-sm uppercase">{selectedBrand.name[0]}</span>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-mono font-black text-white uppercase">{selectedBrand.name}</h3>
                  {selectedBrand.instagram && (
                    <span className="text-[10px] font-mono text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded-full border border-brand-primary/20">
                      {selectedBrand.instagram}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 font-mono">
                  {brandSavedFlyers.length} flyers · {brandMockups.length} mockups · {brandLogos.length} logos
                </p>
              </div>
            </div>

            {/* Direct Studio Launchers for this Brand */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => onNavigateToStudio?.('flyers', selectedBrand.id, selectedBrand.logos?.[0])}
                className="py-1.5 px-3 bg-brand-primary/15 hover:bg-brand-primary text-brand-primary hover:text-surface-950 border border-brand-primary/30 text-xs font-mono font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>+ Nuevo Flyer</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateToStudio?.('products', selectedBrand.id, selectedBrand.logos?.[0])}
                className="py-1.5 px-3 bg-cyan-500/15 hover:bg-cyan-500 text-cyan-300 hover:text-surface-950 border border-cyan-500/30 text-xs font-mono font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Box className="w-3.5 h-3.5" />
                <span>+ Nuevo Producto Personalizado</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateToCopys?.(selectedBrand)}
                className="py-1.5 px-3 bg-purple-500/15 hover:bg-purple-500 text-purple-300 hover:text-white border border-purple-500/30 text-xs font-mono font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>+ Copys</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TABS DE CATEGORÍA DE ACTIVOS */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/5 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={cn(
            "px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
            activeTab === 'all'
              ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20"
              : "bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
          )}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>Todo ({totalAssetsCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('flyers')}
          className={cn(
            "px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
            activeTab === 'flyers'
              ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20"
              : "bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
          )}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Flyers ({filteredFlyers.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('mockups')}
          className={cn(
            "px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
            activeTab === 'mockups'
              ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20"
              : "bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
          )}
        >
          <Box className="w-3.5 h-3.5" />
          <span>Mockups & Merch ({filteredMockups.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('logos')}
          className={cn(
            "px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
            activeTab === 'logos'
              ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20"
              : "bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
          )}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Logotipos ({filteredLogos.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('copys')}
          className={cn(
            "px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
            activeTab === 'copys'
              ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20"
              : "bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
          )}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Copys & Textos ({filteredCopys.length})</span>
        </button>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
          <Bot className="w-8 h-8 text-brand-primary animate-pulse" />
          <p className="text-xs font-mono text-slate-400 uppercase tracking-widest">Cargando biblioteca de activos...</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* SECTION 1: FLYERS */}
          {(activeTab === 'all' || activeTab === 'flyers') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-brand-primary" />
                  <span>Flyers Publicitarios Guardados ({filteredFlyers.length})</span>
                </h3>
              </div>

              {filteredFlyers.length === 0 ? (
                activeTab === 'flyers' ? (
                  <div className="p-12 rounded-2xl border border-dashed border-white/10 text-center space-y-3">
                    <Sparkles className="w-8 h-8 text-slate-600 mx-auto" />
                    <p className="text-xs font-bold text-slate-400">No hay flyers registrados para este filtro</p>
                    {selectedBrand && (
                      <button
                        type="button"
                        onClick={() => onNavigateToStudio?.('flyers', selectedBrand.id, selectedBrand.logos?.[0])}
                        className="py-2 px-4 bg-brand-primary text-surface-950 rounded-xl text-xs font-mono font-black transition-all inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Crear Primer Flyer para {selectedBrand.name}</span>
                      </button>
                    )}
                  </div>
                ) : null
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {filteredFlyers.map((flyer, idx) => (
                    <div
                      key={flyer.id || idx}
                      className="bg-[#0e0f18] border border-white/10 hover:border-brand-primary/50 rounded-2xl p-3 flex flex-col justify-between shadow-lg transition-all group space-y-3"
                    >
                      <div className="space-y-2">
                        {/* Flyer Preview Image */}
                        <div className="w-full aspect-square rounded-xl bg-black/60 border border-white/5 relative overflow-hidden group/img">
                          <img 
                            src={flyer.imageUrl} 
                            alt={flyer.headline || "Flyer"} 
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          {flyer.badge && (
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-brand-primary text-surface-950 font-black text-[9px] font-mono uppercase shadow-md">
                              {flyer.badge}
                            </span>
                          )}
                          <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[8.5px] font-mono text-slate-300 border border-white/10">
                            {flyer.format || '1:1'}
                          </span>
                        </div>

                        {/* Details */}
                        <div>
                          <span className="text-[9px] font-mono text-brand-primary uppercase block font-bold">
                            {flyer.brandName}
                          </span>
                          <h4 className="font-bold text-xs text-white line-clamp-1 mt-0.5">
                            {flyer.headline || 'Flyer Publicitario'}
                          </h4>
                          {flyer.subtext && (
                            <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                              {flyer.subtext}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-1.5 pt-2 border-t border-white/5">
                        <button
                          type="button"
                          onClick={() => {
                            const bId = flyer.brandId || selectedBrand?.id || '';
                            onNavigateToStudio?.('flyers', bId, undefined, flyer);
                          }}
                          className="w-full py-1.5 px-2.5 bg-brand-primary/15 hover:bg-brand-primary text-brand-primary hover:text-surface-950 rounded-lg text-[10px] font-mono font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Editar en Estudio</span>
                        </button>

                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDownloadImage(flyer.imageUrl, (flyer.brandName || 'Flyer') + '_' + (idx + 1) + '.jpg')}
                            className="flex-1 py-1.5 px-2 bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white rounded-lg text-[10px] font-mono transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            <span>Descargar</span>
                          </button>

                          {flyer.brandId && (
                            <button
                              type="button"
                              onClick={() => handleDeleteBrandFlyer(flyer.brandId!, flyer.id)}
                              className="p-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-300 hover:text-white rounded-lg text-xs transition-colors cursor-pointer"
                              title="Eliminar Flyer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION 2: MOCKUPS & MERCHANDISING */}
          {(activeTab === 'all' || activeTab === 'mockups') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Box className="w-4 h-4 text-cyan-400" />
                  <span>Producto Personalizado & Merchandising Corporativo ({filteredMockups.length})</span>
                </h3>
              </div>

              {filteredMockups.length === 0 ? (
                activeTab === 'mockups' ? (
                  <div className="p-12 rounded-2xl border border-dashed border-white/10 text-center space-y-3">
                    <Box className="w-8 h-8 text-slate-600 mx-auto" />
                    <p className="text-xs font-bold text-slate-400">No hay producto personalizado registrados para este filtro</p>
                    {selectedBrand && (
                      <button
                        type="button"
                        onClick={() => onNavigateToStudio?.('products', selectedBrand.id, selectedBrand.logos?.[0])}
                        className="py-2 px-4 bg-cyan-500 text-surface-950 rounded-xl text-xs font-mono font-black transition-all inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Box className="w-3.5 h-3.5" />
                        <span>Generar Producto Personalizado para {selectedBrand.name}</span>
                      </button>
                    )}
                  </div>
                ) : null
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {filteredMockups.map((mockup, idx) => (
                    <div
                      key={mockup.id || idx}
                      className="bg-[#0e0f18] border border-white/10 hover:border-cyan-500/50 rounded-2xl p-3 flex flex-col justify-between shadow-lg transition-all group space-y-3"
                    >
                      <div className="space-y-2">
                        <div className="w-full aspect-square rounded-xl bg-black/60 border border-white/5 relative overflow-hidden">
                          <img 
                            src={mockup.imageUrl} 
                            alt={mockup.title || "Mockup"} 
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-cyan-500 text-surface-950 font-black text-[9px] font-mono uppercase shadow-md">
                            3D MERCH
                          </span>
                        </div>

                        <div>
                          <span className="text-[9px] font-mono text-cyan-400 uppercase block font-bold">
                            {mockup.brandName}
                          </span>
                          <h4 className="font-bold text-xs text-white line-clamp-1 mt-0.5">
                            {mockup.title || 'Artículo Promocional'}
                          </h4>
                        </div>
                      </div>

                      {/* Direct action: Convert mockup into a flyer */}
                      <div className="space-y-1.5 pt-2 border-t border-white/5">
                        <button
                          type="button"
                          onClick={() => {
                            const bId = mockup.brandId || selectedBrand?.id || '';
                            onNavigateToStudio?.('flyers', bId, undefined, {
                              imageUrl: mockup.imageUrl,
                              headline: 'CALIDAD & DISTINCIÓN',
                              subtext: 'Vive la experiencia oficial de nuestra marca · ' + mockup.brandName,
                              badge: 'MERCHANDISING OFICIAL'
                            });
                          }}
                          className="w-full py-1.5 px-2.5 bg-cyan-500/15 hover:bg-cyan-500 text-cyan-300 hover:text-surface-950 rounded-lg text-[10px] font-mono font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>🚀 Convertir en Flyer</span>
                        </button>

                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDownloadImage(mockup.imageUrl, mockup.brandName + '_mockup_' + (idx + 1) + '.jpg')}
                            className="flex-1 py-1.5 px-2 bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white rounded-lg text-[10px] font-mono transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            <span>Descargar</span>
                          </button>

                          {mockup.id && !mockup.id.startsWith('mockup_') && (
                            <button
                              type="button"
                              onClick={() => handleDeleteSavedAsset(mockup.id)}
                              className="p-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-300 hover:text-white rounded-lg text-xs transition-colors cursor-pointer"
                              title="Eliminar de galería"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION 3: LOGOS */}
          {(activeTab === 'all' || activeTab === 'logos') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Palette className="w-4 h-4 text-amber-400" />
                  <span>Logotipos Oficiales ({filteredLogos.length})</span>
                </h3>
              </div>

              {filteredLogos.length === 0 ? (
                activeTab === 'logos' ? (
                  <div className="p-12 rounded-2xl border border-dashed border-white/10 text-center space-y-3">
                    <Palette className="w-8 h-8 text-slate-600 mx-auto" />
                    <p className="text-xs font-bold text-slate-400">No hay logotipos guardados para esta marca</p>
                  </div>
                ) : null
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {filteredLogos.map((logo, idx) => (
                    <div
                      key={logo.id || idx}
                      className="bg-[#0e0f18] border border-white/10 hover:border-amber-400/50 rounded-2xl p-2.5 flex flex-col justify-between shadow-lg transition-all group space-y-2"
                    >
                      <div className="w-full aspect-square rounded-xl bg-black/60 border border-white/5 p-2 flex items-center justify-center relative overflow-hidden">
                        <img src={logo.url} alt="Logo" className="w-full h-full object-contain" />
                        {logo.isPrimary && (
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-amber-400 text-surface-950 font-black text-[8px] font-mono uppercase">
                            Principal
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <span className="text-[9px] font-mono text-slate-400 uppercase block truncate">
                          {logo.brandName}
                        </span>
                      </div>

                      {/* Direct actions */}
                      <div className="space-y-1 pt-1 border-t border-white/5">
                        <button
                          type="button"
                          onClick={() => onNavigateToStudio?.('flyers', logo.brandId, logo.url)}
                          className="w-full py-1 px-1.5 bg-brand-primary/15 hover:bg-brand-primary text-brand-primary hover:text-surface-950 rounded text-[9px] font-mono font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>Usar en Flyer</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onNavigateToStudio?.('products', logo.brandId, logo.url)}
                          className="w-full py-1 px-1.5 bg-cyan-500/15 hover:bg-cyan-500 text-cyan-300 hover:text-surface-950 rounded text-[9px] font-mono font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Box className="w-2.5 h-2.5" />
                          <span>Producto Personalizado</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION 4: COPYS & TEXTS */}
          {(activeTab === 'all' || activeTab === 'copys') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-purple-400" />
                  <span>Copys y Textos Publicitarios ({filteredCopys.length})</span>
                </h3>
              </div>

              {filteredCopys.length === 0 ? (
                activeTab === 'copys' ? (
                  <div className="p-12 rounded-2xl border border-dashed border-white/10 text-center space-y-3">
                    <MessageSquare className="w-8 h-8 text-slate-600 mx-auto" />
                    <p className="text-xs font-bold text-slate-400">No hay copys registrados para esta marca</p>
                  </div>
                ) : null
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredCopys.map((pub) => (
                    <div
                      key={pub.id}
                      className="bg-[#0e0f18] border border-white/10 hover:border-purple-400/40 rounded-2xl p-4 flex flex-col justify-between shadow-lg transition-all space-y-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[9px] font-mono font-bold text-purple-400 uppercase bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                            {pub.brandName || 'Campaña'}
                          </span>
                          <span className="text-[9px] font-mono text-slate-500">
                            {new Date(pub.scheduledTime).toLocaleDateString()}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-white uppercase tracking-wide">
                          {pub.title}
                        </h4>

                        <p className="text-[11px] text-slate-300 font-sans leading-relaxed bg-black/40 p-3 rounded-xl border border-white/5 whitespace-pre-line">
                          {pub.copy}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-white/5">
                        <button
                          type="button"
                          onClick={() => handleCopyText(pub.copy, pub.id)}
                          className="py-1.5 px-3 rounded-lg text-[10px] font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white"
                        >
                          {copiedId === pub.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedId === pub.id ? 'Copiado' : 'Copiar Texto'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeletePublication(pub.id)}
                          className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                          title="Eliminar Copy"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
