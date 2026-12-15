import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Image as ImageIcon, 
  Settings, 
  User, 
  Crown,
  ShieldCheck, 
  MessageSquare, 
  Briefcase, 
  Sparkles, 
  FileText, 
  Headphones,
  Zap,
  Coins,
  Layers,
  ArrowUpRight,
  Users,
  Scale,
  Laptop,
  Smartphone,
  X,
  Plus,
  LogIn,
  LogOut,
  LayoutDashboard,
  Download,
  Presentation,
  Cpu,
  FlaskConical,
  Building2,
  BookOpen,
  Package
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { auth } from '../lib/firebase';
import { UserProfile } from '../types';
import LegalDocumentsModal from './LegalDocumentsModal';
import { RENDER_PRICING } from '../services/consumptionTracker';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  profile?: UserProfile;
  onOpenAuth?: (isRegister?: boolean) => void;
}

export default function Sidebar({ activeTab, setActiveTab, isOpen, setIsOpen, profile, onOpenAuth }: SidebarProps) {
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<'terms' | 'privacy'>('terms');
  const [showEcosystemMenu, setShowEcosystemMenu] = useState(() =>
    ['advisory', 'copys', 'ecosistema', 'hackathon', 'assetguard', 'soluciones', 'sandbox', 'biblioteca', 'quienes_somos', 'showcase', 'brand_pack', 'support', 'profile'].includes(activeTab)
  );
  const isMaster = auth.currentUser?.email?.toLowerCase() === 'heczaroficial@gmail.com' || profile?.roles?.includes('Administrador Principal');

  // Lock background scroll on mobile devices when sidebar drawer is expanded
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isOpen) {
      const scrollY = window.scrollY;
      document.body.style.overflow = 'hidden';
      document.body.style.touchAction = 'none';
      return () => {
        document.body.style.overflow = '';
        document.body.style.touchAction = '';
        window.scrollTo(0, scrollY);
      };
    } else {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    }
  }, [isOpen]);

  // Quota & Credits calculation
  let defaultPlanLimit = 3;
  let defaultCredits = 4;
  if (profile?.activePlan === 'agency') {
    defaultPlanLimit = 150;
    defaultCredits = 150;
  } else if (profile?.activePlan === 'pilot') {
    defaultPlanLimit = 25;
    defaultCredits = 25;
  } else if (profile?.isPremium || profile?.activePlan === 'pro') {
    defaultPlanLimit = 70;
    defaultCredits = 70;
  }

  const currentStoredLimit = profile?.apiConsumption?.monthlyImagesLimit || 0;
  const imagesLimit = isMaster ? 999999 : Math.max(defaultPlanLimit, currentStoredLimit);
  const credits = isMaster ? 999999 : (profile?.credits !== undefined ? profile.credits : defaultCredits);
  const capacity = RENDER_PRICING.calculateCapacity(credits);
  const imagesUsed = profile?.apiConsumption?.monthlyImagesUsed ?? 0;
  const imagesRemaining = isMaster ? 'Ilimitados' : Math.max(0, imagesLimit - imagesUsed);
  const percentRemaining = isMaster 
    ? 100 
    : (imagesLimit > 0 ? Math.min(100, Math.max(0, Math.round(((imagesLimit - imagesUsed) / imagesLimit) * 100))) : 0);

  const planName = isMaster 
    ? '👑 DUEÑO ADMINISTRADOR' 
    : (profile?.isPremium 
        ? (profile?.activePlan === 'agency' ? '🏢 PLAN AGENCY' : profile?.activePlan === 'pilot' ? '⭐ PLAN PILOT' : '👑 PLAN PRO') 
        : '⚡ DEMO STARTER');

  const hasSalesAccess = isMaster || profile?.hasSalesAgentAccess === true || profile?.hasCrmAccess === true || profile?.roles?.includes('Agente de Ventas') || profile?.roles?.includes('CRM & Ventas');

  const salesAndAdminItems = [];
  if (hasSalesAccess || isMaster) {
    salesAndAdminItems.push({
      id: 'sales_agent',
      label: 'Consola de Operaciones',
      icon: LayoutDashboard,
      badge: isMaster ? 'ADMIN' : 'VENTAS',
      badgeClass: isMaster
        ? 'bg-rose-500/20 border-rose-500/30 text-rose-300'
        : 'bg-cyan-500/20 border-cyan-500/30 text-cyan-300'
    });
  }

  const menuGroups = [
    {
      title: "Menú Principal",
      collapsible: false,
      items: [
        { 
          id: 'studio', 
          label: 'Crear con IA', 
          icon: Sparkles,
          color: 'text-brand-primary',
          isStarEngine: true,
          badge: '★ IA',
          accentBg: 'bg-brand-primary/20 border-brand-primary/60 text-white font-bold shadow-[0_0_20px_rgba(244,63,94,0.3)] scale-[1.01]',
          indicatorColor: 'bg-white shadow-[0_0_12px_#ffffff]'
        },
        { 
          id: 'brands', 
          label: 'Mis Diseños (Bóveda)', 
          icon: Briefcase,
          color: 'text-amber-400',
          accentBg: 'bg-amber-500/20 border-amber-400/60 text-white font-bold shadow-[0_0_20px_rgba(245,158,11,0.3)] scale-[1.01]',
          indicatorColor: 'bg-amber-400 shadow-[0_0_12px_#fbbf24]'
        },
        {
          id: 'ramaxservices',
          label: 'Stock & Catálogo B2B',
          icon: Package,
          color: 'text-sky-400',
          badge: 'B2B',
          badgeClass: 'bg-sky-500/20 border-sky-400/40 text-sky-300 font-bold',
          accentBg: 'bg-sky-500/20 border-sky-400/60 text-white font-bold shadow-[0_0_20px_rgba(14,165,233,0.3)] scale-[1.01]',
          indicatorColor: 'bg-sky-400 shadow-[0_0_12px_#38bdf8]'
        },
        { 
          id: 'pro', 
          label: 'Membresías', 
          icon: Crown,
          color: 'text-amber-400',
          badge: 'PLANES',
          badgeClass: 'bg-amber-500/15 border-amber-500/30 text-amber-300 font-bold',
          accentBg: 'bg-amber-500/20 border-amber-400/60 text-white font-bold shadow-[0_0_20px_rgba(245,158,11,0.3)] scale-[1.01]',
          indicatorColor: 'bg-amber-400 shadow-[0_0_12px_#fbbf24]'
        },
      ]
    },
    {
      title: "Ecosistema & Soporte",
      collapsible: true,
      items: [
        {
          id: 'advisory',
          label: 'Asesoría SPE',
          icon: Layers,
          color: 'text-violet-400',
          badge: 'SPE',
          badgeClass: 'bg-violet-500/20 border-violet-400/40 text-violet-300 font-bold',
          accentBg: 'bg-violet-600/25 border-violet-400/60 text-white font-bold shadow-[0_0_20px_rgba(139,92,246,0.35)] scale-[1.01]',
          indicatorColor: 'bg-violet-400 shadow-[0_0_12px_#a78bfa]'
        },
        { 
          id: 'brand_pack', 
          label: 'Entregables 360°', 
          icon: Presentation,
          color: 'text-emerald-400',
          accentBg: 'bg-emerald-500/20 border-emerald-400/60 text-white font-bold shadow-[0_0_20px_rgba(16,185,129,0.3)] scale-[1.01]',
          indicatorColor: 'bg-emerald-400 shadow-[0_0_12px_#34d399]'
        },
        { 
          id: 'showcase', 
          label: 'Galería 8K', 
          icon: ImageIcon,
          color: 'text-cyan-400',
          accentBg: 'bg-cyan-500/20 border-cyan-400/60 text-white font-bold shadow-[0_0_20px_rgba(6,182,212,0.3)] scale-[1.01]',
          indicatorColor: 'bg-cyan-400 shadow-[0_0_12px_#22d3ee]'
        },
        {
          id: 'sandbox',
          label: 'Entorno de Pruebas',
          icon: FlaskConical,
          color: 'text-emerald-400',
          accentBg: 'bg-emerald-600/25 border-emerald-400/60 text-white font-bold shadow-[0_0_20px_rgba(16,185,129,0.35)] scale-[1.01]',
          indicatorColor: 'bg-emerald-400 shadow-[0_0_12px_#34d399]'
        },
        {
          id: 'biblioteca',
          label: 'Biblioteca PDF',
          icon: BookOpen,
          color: 'text-cyan-400',
          accentBg: 'bg-cyan-600/25 border-cyan-400/60 text-white font-bold shadow-[0_0_20px_rgba(6,182,212,0.35)] scale-[1.01]',
          indicatorColor: 'bg-cyan-400 shadow-[0_0_12px_#22d3ee]'
        },
        {
          id: 'quienes_somos',
          label: 'Quiénes Somos · Logros',
          icon: Building2,
          color: 'text-cyan-400',
          accentBg: 'bg-cyan-600/25 border-cyan-400/60 text-white font-bold shadow-[0_0_20px_rgba(6,182,212,0.35)] scale-[1.01]',
          indicatorColor: 'bg-cyan-400 shadow-[0_0_12px_#22d3ee]'
        },
        { 
          id: 'support', 
          label: 'Soporte Directo', 
          icon: Headphones,
          color: 'text-rose-400',
          accentBg: 'bg-rose-500/20 border-rose-400/60 text-white font-bold shadow-[0_0_20px_rgba(244,63,94,0.3)] scale-[1.01]',
          indicatorColor: 'bg-rose-400 shadow-[0_0_12px_#fb7185]'
        },
        { 
          id: 'profile', 
          label: 'Mi Perfil', 
          icon: User,
          color: 'text-sky-400',
          accentBg: 'bg-sky-500/20 border-sky-400/60 text-white font-bold shadow-[0_0_20px_rgba(56,189,248,0.3)] scale-[1.01]',
          indicatorColor: 'bg-sky-400 shadow-[0_0_12px_#38bdf8]'
        }
      ]
    },
    ...(salesAndAdminItems.length > 0 ? [
      {
        title: "Ventas & Administración",
        collapsible: false,
        items: salesAndAdminItems.map(it => ({
          ...it,
          color: 'text-indigo-400',
          accentBg: 'bg-indigo-500/20 border-indigo-400/60 text-white font-bold shadow-[0_0_20px_rgba(99,102,241,0.3)] scale-[1.01]',
          indicatorColor: 'bg-indigo-400 shadow-[0_0_12px_#818cf8]'
        }))
      }
    ] : [])
  ];

  return (
    <>
      {/* Mobile Backdrop - Lock scroll and prevent touch-move jitter */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsOpen(false)}
            onTouchMove={(e) => e.preventDefault()}
            className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-[2px] md:hidden overscroll-contain"
          />
        )}
      </AnimatePresence>

      <aside className={cn(
        "fixed inset-y-0 left-0 h-[100dvh] max-h-[100dvh] md:relative md:inset-auto md:top-auto md:h-screen md:max-h-screen z-[110] bg-[#090a10] md:bg-gradient-to-b md:from-[#0c0d15] md:via-[#08090f] md:to-[#050508] flex flex-col border-r border-white/10 transition-all duration-300 shadow-2xl shrink-0 overflow-hidden select-none",
        isOpen 
          ? "translate-x-0 w-[84vw] max-w-[340px] md:w-72 md:opacity-100 pointer-events-auto" 
          : "-translate-x-full w-[84vw] max-w-[340px] md:w-0 md:-translate-x-full md:overflow-hidden md:border-r-0 md:opacity-0 pointer-events-none"
      )}>
        {/* LOGO HEADER CON EFECTO CYBER */}
        <div className="p-4 sm:p-5 pb-3 shrink-0 border-b border-white/5 bg-[#090a10] flex items-center justify-between z-20">
          <div
            className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity active:scale-95"
            onClick={() => { setActiveTab('studio'); setIsOpen(false); }}
            role="button"
            aria-label="Ir al inicio"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-primary via-purple-500 to-amber-400 p-[1.5px] shadow-lg shadow-brand-primary/20 shrink-0">
              <div className="w-full h-full bg-[#090a10] rounded-[14px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-brand-primary animate-pulse" />
              </div>
            </div>
            <div className="flex flex-col text-left">
              <h2 className="text-xl sm:text-2xl font-display font-black tracking-[0.14em] text-white leading-none mb-1 flex items-center gap-2">
                FUTURA
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
              </h2>
              <div className="h-0.5 w-full bg-gradient-to-r from-brand-primary via-purple-500 to-transparent" />
              <p className="text-[7.5px] font-black text-brand-primary/90 uppercase tracking-[0.35em] mt-1 font-mono">
                CREATIVE SUITE 360°
              </p>
            </div>
          </div>

          {/* Close button for mobile */}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="md:hidden p-2 text-slate-400 hover:text-white rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* + NUEVA CONVERSACIÓN (ESTILO GEMINI) */}
        <div className="px-3 pt-3 pb-2 shrink-0 bg-[#090a10] z-20">
          <button
            type="button"
            onClick={() => {
              setActiveTab('studio');
              setIsOpen(false);
              window.dispatchEvent(new CustomEvent('futura_new_conversation'));
            }}
            className="w-full py-2.5 px-4 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 hover:border-brand-primary/50 text-white font-sans text-xs font-semibold tracking-wide transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-95 group"
          >
            <Plus className="w-4 h-4 text-brand-primary group-hover:rotate-90 transition-transform duration-200" />
            <span>+ Nueva conversación</span>
          </button>
        </div>

        {/* Scrollable Nav on mobile & desktop with continuous flow */}
        <nav className="flex-1 px-3 py-2 space-y-4 overflow-y-auto overscroll-contain min-h-0 text-left scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
          {menuGroups.map((group: any, gIdx) => {
            const isCollapsed = group.collapsible && !showEcosystemMenu;
            return (
            <div key={gIdx} className="space-y-1.5">
              {group.collapsible ? (
                <button
                  type="button"
                  onClick={() => setShowEcosystemMenu((v) => !v)}
                  className="w-full px-3 py-1.5 rounded-lg hover:bg-white/5 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-slate-500" />
                    <span className="text-[9.5px] font-mono font-black text-slate-400 uppercase tracking-widest">
                      {group.title}
                    </span>
                  </span>
                  <span className="text-[9px] font-mono text-slate-500">
                    {showEcosystemMenu ? 'Ocultar ▲' : 'Ver todo ▼'}
                  </span>
                </button>
              ) : (
                <div className="px-3 flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-brand-primary/50" />
                  <span className="text-[9.5px] font-mono font-black text-slate-400 uppercase tracking-widest block">
                    {group.title}
                  </span>
                </div>
              )}

              {!isCollapsed && (
              <div className="space-y-1">
                {group.items.map((item: any) => {
                  const effectiveActiveTab = (!activeTab || activeTab === '') ? 'studio' : activeTab;
                  const isActive = effectiveActiveTab === item.id || 
                    ((item.id === 'images' || item.id === 'studio') && (effectiveActiveTab === 'studio' || effectiveActiveTab === 'images')) || 
                    (item.id === 'advisory' && (effectiveActiveTab === 'copys' || effectiveActiveTab === 'ecosistema' || effectiveActiveTab === 'hackathon' || effectiveActiveTab === 'assetguard' || effectiveActiveTab === 'soluciones'));
                  const isStar = item.isStarEngine;

                  if (isStar) {
                    /* ⭐ MOTOR ESTRELLA: 1. FUTURA HUB CON RESPLANDOR Y BADGE ESPECIAL */
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          setIsOpen(false);
                        }}
                        className={cn(
                          "w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl transition-all duration-300 group relative overflow-hidden border cursor-pointer my-1",
                          isActive
                            ? "bg-gradient-to-r from-brand-primary/30 via-purple-900/35 to-[#0b0c16] text-white border-brand-primary shadow-[0_0_28px_rgba(244,63,94,0.45)] ring-1 ring-brand-primary/50 scale-[1.02]"
                            : "bg-gradient-to-r from-brand-primary/10 via-[#0d0a17] to-[#080911] border-brand-primary/40 text-slate-200 hover:text-white hover:border-brand-primary hover:shadow-[0_0_20px_rgba(244,63,94,0.3)] hover:scale-[1.01]"
                        )}
                      >
                        {/* Radiant Left Neon Bar */}
                        <div className={cn(
                          "absolute left-0 top-1.5 bottom-1.5 w-1.5 rounded-r-full transition-all duration-300",
                          isActive
                            ? "bg-gradient-to-b from-brand-primary via-pink-400 to-purple-500 shadow-[0_0_14px_#f43f5e]"
                            : "bg-brand-primary/40 group-hover:bg-brand-primary group-hover:shadow-[0_0_10px_#f43f5e]"
                        )} />

                        {/* ICON CONTAINER: RESALTADO, RADIANTE CON GLOW */}
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border-2 transition-all duration-300 relative overflow-hidden shadow-lg",
                          isActive
                            ? "bg-gradient-to-br from-brand-primary/35 via-pink-600/30 to-purple-600/30 border-brand-primary text-white shadow-[0_0_18px_rgba(244,63,94,0.5)] scale-105"
                            : "bg-brand-primary/20 border-brand-primary/50 text-brand-primary group-hover:scale-110 group-hover:border-brand-primary group-hover:shadow-[0_0_14px_rgba(244,63,94,0.4)]"
                        )}>
                          <Sparkles className="w-5 h-5 fill-brand-primary text-brand-primary drop-shadow-[0_0_10px_rgba(244,63,94,0.9)] animate-pulse" />
                        </div>

                        {/* TEXT & SUBTITLE */}
                        <div className="flex flex-col text-left min-w-0 flex-1">
                          <span className={cn(
                            "font-display font-black text-sm tracking-wider uppercase truncate",
                            isActive ? "text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]" : "text-slate-100 group-hover:text-white"
                          )}>
                            FUTURA
                          </span>
                          <span className="text-[9px] font-mono font-black text-brand-primary tracking-widest uppercase">
                            HUB 360° CREATIVO
                          </span>
                        </div>

                        {/* BADGE DESTACADO */}
                        <span className={cn(
                          "px-2 py-0.5 rounded-full text-[9px] font-mono font-black uppercase tracking-wider shrink-0 transition-all border",
                          isActive
                            ? "bg-brand-primary text-white border-white/30 shadow-[0_0_12px_rgba(244,63,94,0.6)]"
                            : "bg-brand-primary/15 border-brand-primary/30 text-brand-primary group-hover:bg-brand-primary/25"
                        )}>
                          ★ 360°
                        </span>
                      </button>
                    );
                  }

                  /* ITEMS ESTÁNDAR CON INDICADOR ACTIVO CLARO Y VISIBLE */
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        if (item.id === 'install_app') {
                          window.dispatchEvent(new CustomEvent('futura-open-install'));
                          setIsOpen(false);
                          return;
                        }
                        if (item.id === 'soluciones') {
                          if (typeof window !== 'undefined') {
                            window.history.pushState(null, '', '/soluciones');
                          }
                          window.dispatchEvent(new PopStateEvent('popstate'));
                          setIsOpen(false);
                          return;
                        }
                        if (item.id === 'assetguard') {
                          if (typeof window !== 'undefined') {
                            window.history.pushState(null, '', '/assetguard');
                          }
                          window.dispatchEvent(new PopStateEvent('popstate'));
                          setIsOpen(false);
                          return;
                        }
                        if (item.id === 'ramaxservices') {
                          if (typeof window !== 'undefined') {
                            window.history.pushState(null, '', '/ramaxservices');
                          }
                          window.dispatchEvent(new PopStateEvent('popstate'));
                          setIsOpen(false);
                          return;
                        }
                        setActiveTab(item.id);
                        setIsOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 group text-xs sm:text-sm font-medium border cursor-pointer relative overflow-hidden",
                        isActive
                          ? (item.accentBg || "bg-white/15 border-white/30 text-white font-bold shadow-md")
                          : "border-transparent text-slate-300 hover:text-white hover:bg-white/[0.06]"
                      )}
                    >
                      {/* Left glowing indicator bar when active */}
                      {isActive && (
                        <div className={cn(
                          "absolute left-0 top-1.5 bottom-1.5 w-1.5 rounded-r-full",
                          item.indicatorColor || "bg-cyan-400 shadow-[0_0_10px_#22d3ee]"
                        )} />
                      )}

                      <div className={cn(
                        "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border transition-all",
                        isActive
                          ? "bg-white/15 border-white/30 text-white shadow-sm"
                          : "bg-white/[0.03] border-white/5 text-slate-400 group-hover:text-white group-hover:border-white/15"
                      )}>
                        <item.icon className={cn(
                          "w-4 h-4 transition-transform group-hover:scale-110",
                          isActive ? (item.color || "text-white") : "text-slate-400 group-hover:text-white"
                        )} />
                      </div>

                      <div className="flex-1 min-w-0 flex items-center justify-between gap-1.5 overflow-hidden">
                        <span className={cn(
                          "text-xs sm:text-[13px] font-medium leading-tight whitespace-nowrap overflow-hidden text-ellipsis",
                          isActive ? "text-white font-bold" : "text-slate-200 group-hover:text-white"
                        )}>
                          {item.label}
                        </span>

                        {item.badge && !isActive && (
                          <span className={cn(
                            "text-[8.5px] font-mono font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md border shrink-0",
                            item.badgeClass || "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                          )}>
                            {item.badge}
                          </span>
                        )}

                        {isActive && (
                          <span className="text-[8.5px] font-mono font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-white/20 border border-white/30 text-white shadow-sm shrink-0">
                            ACTIVO
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
              )}
            </div>
            );
          })}

          {/* ⚡ CONTADOR DE CRÉDITOS Y CUOTA DE DISEÑO DISPONIBLE (DENTRO DEL SCROLL) */}
          <div className="pt-2 pb-2">
            <div className="p-3.5 bg-gradient-to-br from-white/[0.05] via-brand-primary/[0.04] to-black/80 border border-brand-primary/25 rounded-2xl text-left space-y-2.5 shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none">
                <Sparkles className="w-16 h-16 text-brand-primary" />
              </div>

              {/* Plan Header */}
              <div className="flex items-center justify-between relative z-10">
                <span className="text-[8px] font-mono font-black text-brand-primary uppercase tracking-widest flex items-center gap-1">
                  <Crown className="w-3 h-3 text-brand-primary" />
                  {planName}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('pro');
                    setIsOpen(false);
                  }}
                  className="text-[8px] font-mono font-bold text-slate-400 hover:text-brand-primary flex items-center gap-0.5 cursor-pointer transition-colors"
                  title="Ver o ampliar planes de membresía"
                >
                  Plan <ArrowUpRight className="w-2.5 h-2.5" />
                </button>
              </div>

              {/* Balance Unificado: Solo Tokens de Diseño */}
              <div className="p-3 bg-gradient-to-b from-black/80 to-[#0e101f] border border-amber-500/30 rounded-xl relative z-10 shadow-lg space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-amber-400">
                    <Coins className="w-3.5 h-3.5 shrink-0" />
                    <span className="text-[8px] font-mono font-black uppercase tracking-wider text-slate-300">
                      Tokens de Diseño
                    </span>
                  </div>
                  <span className="text-[7.5px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 font-bold">
                    {isMaster ? 'ILIMITADO' : `${credits} disponibles`}
                  </span>
                </div>

                <div className="flex items-baseline justify-between pt-0.5">
                  <p className="text-2xl font-mono font-black text-white tracking-tight">
                    {isMaster ? '∞' : credits}
                  </p>
                  <span className="text-[7.5px] font-mono text-slate-400 text-right">
                    1 token = 1 diseño final
                  </span>
                </div>
              </div>

              {/* Progress Bar of Designs */}
              {!isMaster && (
                <div className="space-y-1 relative z-10">
                  <div className="flex items-center justify-between text-[8px] font-mono text-slate-400">
                    <span>Cuota Usada: {imagesUsed} / {imagesLimit}</span>
                    <span className={percentRemaining < 25 ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                      {percentRemaining}% disp.
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        percentRemaining > 50 ? "bg-gradient-to-r from-brand-primary to-emerald-400" :
                        percentRemaining > 20 ? "bg-amber-400" : "bg-red-500"
                      )}
                      style={{ width: `${Math.max(5, percentRemaining)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </nav>

        {/* User Footer (Pinned, Solid Background so nothing bleeds through) */}
        <div className="p-3 border-t border-white/10 space-y-2 shrink-0 bg-[#090a10] shadow-[0_-8px_20px_rgba(0,0,0,0.8)] z-20">
          {(() => {
            const isGuest = !auth.currentUser || auth.currentUser.isAnonymous;
            return (
              <>
                <div 
                  onClick={() => {
                    if (isMaster) {
                      setActiveTab('sales_agent');
                      setIsOpen(false);
                    } else if (isGuest && onOpenAuth) {
                      setIsOpen(false);
                      onOpenAuth(false);
                    }
                  }}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 bg-white/5 rounded-xl transition-all",
                    isMaster && "cursor-pointer hover:bg-amber-500/10 hover:border hover:border-amber-500/30",
                    isGuest && "cursor-pointer hover:bg-white/10 hover:border hover:border-brand-primary/30"
                  )}
                  title={isMaster ? "Clic para abrir Panel de Administrador" : (isGuest ? "Clic para Iniciar Sesión o Crear Cuenta" : undefined)}
                >
                  <div className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center text-white font-bold text-xs uppercase shadow-sm shrink-0",
                    isGuest ? "bg-slate-700 border border-white/10" : "bg-brand-primary"
                  )}>
                    {auth.currentUser?.email?.[0] || (isGuest ? 'U' : 'U')}
                  </div>
                  <div className="flex-1 overflow-hidden text-left min-w-0">
                    <p className="text-[10px] font-bold text-white truncate">
                      {isGuest ? 'Usuario Invitado' : (auth.currentUser?.email || 'Mi Cuenta')}
                    </p>
                    <p className="text-[8px] font-mono truncate">
                      {isMaster ? (
                        <span className="text-amber-400 font-bold flex items-center gap-1">👑 DUEÑO / ADMIN · ABRIR ➜</span>
                      ) : isGuest ? (
                        <span className="text-amber-400/90 font-bold">MODO DEMO · INICIAR SESIÓN ➜</span>
                      ) : (
                        <span className="text-emerald-400 font-bold">ESTADO: CONECTADO</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setLegalTab('terms');
                      setLegalModalOpen(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl bg-white/5 text-slate-400 hover:text-brand-primary hover:bg-brand-primary/10 transition-all text-[9.5px] font-mono font-medium cursor-pointer"
                  >
                    <Scale className="w-3 h-3 shrink-0" />
                    <span className="truncate">Términos & Legal</span>
                  </button>

                  {isGuest ? (
                    <button 
                      onClick={() => {
                        setIsOpen(false);
                        if (onOpenAuth) onOpenAuth(false);
                        else auth.signOut();
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl bg-gradient-to-r from-brand-primary to-indigo-600 hover:from-brand-primary/90 hover:to-indigo-500 text-white font-bold border border-brand-primary/50 shadow-md shadow-brand-primary/20 transition-all text-[9.5px] font-mono cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                      title="Iniciar sesión o registrar cuenta"
                    >
                      <LogIn className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate font-black uppercase">Iniciar Sesión</span>
                    </button>
                  ) : (
                    <button 
                      onClick={() => auth.signOut()}
                      className="flex-1 flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl bg-white/5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all text-[9.5px] font-mono font-medium cursor-pointer"
                      title="Cerrar sesión actual"
                    >
                      <LogOut className="w-3 h-3 shrink-0" />
                      <span className="truncate">Cerrar Sesión</span>
                    </button>
                  )}
                </div>
              </>
            );
          })()}
        </div>
      </aside>

      {/* Modal de Documentos Legales */}
      <LegalDocumentsModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        initialTab={legalTab}
      />
    </>
  );
}