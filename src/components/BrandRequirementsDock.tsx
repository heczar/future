/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * BRAND REQUIREMENTS DOCK (FICHA DE MARCA EN VIVO 360°)
 * Panel interactivo donde el cliente ve cómo se van llenando automáticamente 
 * los requerimientos y datos de la cuenta a medida que conversa con FUTURA (su Asesora de Marketing).
 * También permite ingresar y modificar los datos manualmente con sincronización en tiempo real.
 */

import React from 'react';
import {
  Sparkles,
  Image as ImageIcon,
  Box,
  Copy,
  CheckCircle2,
  FolderArchive,
  Palette,
  Briefcase,
  Target,
  FileText,
  Lightbulb,
  X,
  Layers,
  Loader2,
  Plus,
  Trash2,
  Upload,
  ShieldCheck,
  Check,
  FileUp,
  Ban
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { isPlaceholderBrand } from '../services/brandBriefingHubService';

export interface BrandRequirementsData {
  brandName: string;
  niche: string;
  targetAudience: string;
  visualStyle: string;
  palette: Array<{ hex: string; name: string }>;
  valueProposition: string;
  marketingInsight?: string;
  legalRif?: string;
  prefersNoLogo?: boolean;
  visualSymbolConcept?: string;
  industry?: string;
  instagram?: string;
  contactEmail?: string;
  contactPhone?: string;
  campaignDate?: string;
  designNotes?: string;
}

interface BrandRequirementsDockProps {
  isOpen: boolean;
  onClose: () => void;
  requirements: BrandRequirementsData;
  onChangeRequirements: (updated: Partial<BrandRequirementsData>) => void;
  onGenerateLogos: () => void;
  onGenerateFlyer: () => void;
  onGenerateMockup: () => void;
  onGenerateCopy: () => void;
  onSaveToVault: () => void;
  onExportPdf?: () => void;
  onUploadLogo?: (file: File) => void;
  onTogglePrefersNoLogo?: (prefersNoLogo: boolean) => void;
  isSavingToVault?: boolean;
  isGenerating?: boolean;
  hasApprovedLogo?: boolean;
  activeBrandName?: string;
  logoUrl?: string;
}

const STYLE_PRESETS = [
  'Minimalista',
  'Elegante / Lujo',
  'Moderno',
  'Artesanal',
  'Audaz & Dinámico',
  'Tecnológico'
];

const PALETTE_PRESETS = [
  { name: 'Navy & Dorado', colors: [{ hex: '#1E3A8A', name: 'Azul Marino' }, { hex: '#EAB308', name: 'Dorado' }] },
  { name: 'Naranja & Plomo', colors: [{ hex: '#F97316', name: 'Naranja' }, { hex: '#475569', name: 'Gris Plomo' }] },
  { name: 'Negro & Dorado', colors: [{ hex: '#0A0A0C', name: 'Negro' }, { hex: '#D4AF37', name: 'Oro Clásico' }] },
  { name: 'Esmeralda & Menta', colors: [{ hex: '#065F46', name: 'Verde Esmeralda' }, { hex: '#34D399', name: 'Menta' }] },
  { name: 'Púrpura & Cyan', colors: [{ hex: '#7C3AED', name: 'Púrpura Vibrante' }, { hex: '#06B6D4', name: 'Cyan' }] },
  { name: 'Rojo Carmesí & Grafito', colors: [{ hex: '#DC2626', name: 'Carmesí' }, { hex: '#1E293B', name: 'Grafito' }] }
];

export default function BrandRequirementsDock({
  isOpen,
  onClose,
  requirements,
  onChangeRequirements,
  onGenerateLogos,
  onGenerateFlyer,
  onGenerateMockup,
  onGenerateCopy,
  onSaveToVault,
  onExportPdf,
  onUploadLogo,
  onTogglePrefersNoLogo,
  isSavingToVault = false,
  isGenerating = false,
  hasApprovedLogo = false,
  activeBrandName = '',
  logoUrl
}: BrandRequirementsDockProps) {
  const logoFileInputRef = React.useRef<HTMLInputElement>(null);
  // Compute completion score
  const hasName = Boolean(
    requirements.brandName && 
    requirements.brandName.trim().length >= 2 && 
    !isPlaceholderBrand(requirements.brandName.trim())
  );
  const hasNiche = Boolean(requirements.niche && requirements.niche.trim().length >= 3);
  const hasColors = Boolean(requirements.palette && requirements.palette.length > 0 && requirements.palette[0].hex);
  const hasAudience = Boolean(requirements.targetAudience && requirements.targetAudience.trim().length >= 3);
  const hasValueProp = Boolean(requirements.valueProposition && requirements.valueProposition.trim().length >= 3);

  let score = 0;
  if (hasName) score += 30;
  if (hasNiche) score += 25;
  if (hasColors) score += 20;
  if (hasAudience || hasValueProp) score += 25;

  const completionPercentage = Math.min(100, score);
  const isReadyToProduce = score >= 50 && hasName;

  if (!isOpen) return null;

  return (
    <aside
      className="absolute md:relative inset-y-0 right-0 w-80 sm:w-88 md:w-96 bg-[#070812]/95 backdrop-blur-xl border-l border-white/10 z-40 flex flex-col justify-between shadow-2xl transition-all duration-300 overflow-hidden"
    >
      {/* ───────────────────────────────────────────────────────────────── */}
      {/* HEADER: TÍTULO, ESTADO DE ATENCIÓN Y PROGRESO                      */}
      {/* ───────────────────────────────────────────────────────────────── */}
      <div className="shrink-0 p-3.5 sm:p-4 border-b border-white/10 bg-gradient-to-b from-[#0c0e1e] to-[#070812] space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary shadow-sm shadow-brand-primary/20">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                Ficha de Marca
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30">
                  EN VIVO
                </span>
              </h3>
              <span className="text-[9.5px] font-mono text-slate-400 block">
                Asesoría de Marketing 360°
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/15 transition-all cursor-pointer"
            title="Cerrar Ficha de Marca"
            aria-label="Cerrar Ficha de Marca"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Bar & Status Pill */}
        <div className="space-y-1.5 bg-black/40 p-2.5 rounded-xl border border-white/10">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-slate-400">Requerimientos:</span>
            <span className={cn(
              "font-bold font-mono",
              completionPercentage >= 75 ? "text-emerald-400" : "text-brand-primary"
            )}>
              {completionPercentage}% {completionPercentage >= 75 ? '· ¡Lista para Crear!' : '· En recopilación'}
            </span>
          </div>

          <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
            <div
              className={cn(
                "h-full transition-all duration-500 rounded-full",
                completionPercentage >= 75
                  ? "bg-gradient-to-r from-brand-primary via-purple-500 to-emerald-400"
                  : "bg-gradient-to-r from-brand-primary to-purple-500"
              )}
              style={{ width: `${completionPercentage}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[8.5px] font-mono text-slate-500">
            <span className={hasName ? "text-emerald-400 font-semibold" : ""}>1. Nombre {hasName ? '✓' : ''}</span>
            <span className={hasNiche ? "text-emerald-400 font-semibold" : ""}>2. Rubro {hasNiche ? '✓' : ''}</span>
            <span className={hasColors ? "text-emerald-400 font-semibold" : ""}>3. Estilo {hasColors ? '✓' : ''}</span>
            <span className={(hasAudience || hasValueProp) ? "text-emerald-400 font-semibold" : ""}>4. Estrategia {hasAudience || hasValueProp ? '✓' : ''}</span>
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* BODY: CAMPOS EDITABLES Y AUTO-DETECTADOS                         */}
      {/* ───────────────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-4 custom-scrollbar">
        {/* Banner de Sincronización Automática */}
        <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-start gap-2 text-left">
          <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
          <p className="text-[10.5px] font-sans text-purple-200 leading-tight">
            <strong className="text-white font-semibold">Sincronización en Vivo:</strong> Háblale a Futura o edita aquí directamente. Los requerimientos se actualizan en tiempo real.
          </p>
        </div>

        {/* 1. Nombre de la Marca */}
        <div className="space-y-1.5 text-left">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Briefcase className="w-3 h-3 text-brand-primary" />
              Nombre de Marca
            </label>
            {hasName && (
              <span className="text-[9px] font-mono text-emerald-400 flex items-center gap-0.5">
                <CheckCircle2 className="w-2.5 h-2.5" /> Confirmado
              </span>
            )}
          </div>
          <div className="relative">
            <input
              type="text"
              value={requirements.brandName}
              onChange={(e) => onChangeRequirements({ brandName: e.target.value })}
              placeholder="Ej: Café Alma Mía, Nova Tech..."
              className={cn(
                "w-full px-3 py-2 rounded-xl bg-black/50 border text-xs font-mono text-white placeholder:text-slate-600 focus:outline-none transition-all",
                hasName 
                  ? "border-emerald-500/40 focus:border-emerald-400 shadow-sm shadow-emerald-500/10" 
                  : "border-white/10 focus:border-brand-primary"
              )}
            />
          </div>
        </div>

        {/* ── PASO 1: IDENTIDAD VISUAL & LOGOTIPO (LAS DOS MANERAS) ── */}
        <div className="p-3 rounded-2xl bg-black/60 border border-white/10 space-y-2.5 text-left">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-brand-primary" />
              Paso 1: Identidad & Logo
            </span>
            {hasApprovedLogo || logoUrl ? (
              <span className="text-[9px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Logo Activo
              </span>
            ) : requirements.prefersNoLogo ? (
              <span className="text-[9px] font-mono text-cyan-400 font-bold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Modo Sin Logo
              </span>
            ) : (
              <span className="text-[9px] font-mono text-amber-400 font-bold">
                2 Opciones
              </span>
            )}
          </div>

          {/* Sub-caso A: Ya tiene logo activo */}
          {hasApprovedLogo || logoUrl ? (
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                {logoUrl ? (
                  <img src={logoUrl} alt="Logo" className="w-8 h-8 rounded-lg object-contain bg-black/40 border border-white/10 p-0.5 shrink-0" />
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 text-emerald-400" />
                  </div>
                )}
                <div className="min-w-0">
                  <span className="text-[10px] font-mono font-bold text-white block truncate">
                    Logo en Bóveda ✅
                  </span>
                  <span className="text-[8.5px] font-sans text-slate-400 block leading-tight">
                    Tus flyers y mockups integrarán este logo en cabecera.
                  </span>
                </div>
              </div>
              {onUploadLogo && (
                <button
                  type="button"
                  onClick={() => logoFileInputRef.current?.click()}
                  className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[8.5px] font-mono text-slate-200 shrink-0 cursor-pointer transition-all"
                  title="Cambiar archivo de logotipo"
                >
                  Cambiar
                </button>
              )}
            </div>
          ) : requirements.prefersNoLogo ? (
            /* Sub-caso B: Ha notificado que avanza sin logo */
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-cyan-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                  Modalidad Sin Logotipo Activa 🚀
                </span>
                {onTogglePrefersNoLogo && (
                  <button
                    type="button"
                    onClick={() => onTogglePrefersNoLogo(false)}
                    className="text-[8.5px] font-mono text-slate-400 hover:text-white underline cursor-pointer"
                  >
                    Usar Logo
                  </button>
                )}
              </div>
              <p className="text-[9px] font-sans text-slate-300 leading-tight">
                Tus piezas comerciales se diseñarán destacando el nombre de tu marca con tipografía publicitaria de alto impacto en cabecera.
              </p>
            </div>
          ) : (
            /* Sub-caso C: Aún no tiene logo ni ha seleccionado sin logo -> Ofrecer las 2 Maneras */
            <div className="space-y-2">
              <p className="text-[9px] font-sans text-slate-400 leading-tight">
                Elige cómo deseas iniciar tu marca para desbloquear la producción publicitaria:
              </p>

              {/* Manera 1: Subir Logo */}
              <div className="p-2 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/20 transition-all flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[9.5px] font-mono font-bold text-white block">
                    Manera 1: Ya tengo mi logo
                  </span>
                  <span className="text-[8px] font-sans text-slate-400 block">
                    Sube tu archivo (.png, .jpg, .svg)
                  </span>
                </div>
                {onUploadLogo && (
                  <button
                    type="button"
                    onClick={() => logoFileInputRef.current?.click()}
                    className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-mono text-[9px] font-bold flex items-center gap-1 cursor-pointer shrink-0 transition-all"
                  >
                    <Upload className="w-2.5 h-2.5" />
                    <span>Subir Logo</span>
                  </button>
                )}
              </div>

              {/* Manera 2: No tengo logo */}
              <div className="p-2 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <span className="text-[9.5px] font-mono font-bold text-white block">
                  Manera 2: No tengo logo
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={onGenerateLogos}
                    disabled={isGenerating || !requirements.brandName.trim()}
                    className="p-1.5 rounded-lg bg-brand-primary/20 hover:bg-brand-primary/30 border border-brand-primary/40 text-brand-primary font-mono text-[8.5px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-all disabled:opacity-40"
                    title="Diseñar logotipo canónico 1:1 y derivar 4 variantes oficiales"
                  >
                    <Sparkles className="w-2.5 h-2.5 shrink-0" />
                    <span>Diseñar Logotipo Oficial</span>
                  </button>
                  {onTogglePrefersNoLogo && (
                    <button
                      type="button"
                      onClick={() => onTogglePrefersNoLogo(true)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 hover:text-white font-mono text-[8.5px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-all"
                      title="Avanzar directo a crear flyers sin logotipo, destacando tipografía"
                    >
                      <Ban className="w-2.5 h-2.5 shrink-0 text-cyan-400" />
                      <span>Avanzar sin logo</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Input oculto para carga de logo */}
          <input
            ref={logoFileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/svg+xml,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && onUploadLogo) {
                onUploadLogo(file);
              }
              e.target.value = '';
            }}
          />
        </div>

        {/* 2. Rubro o Nicho Comercial */}
        <div className="space-y-1.5 text-left">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Target className="w-3 h-3 text-cyan-400" />
              Rubro o Nicho Comercial
            </label>
            {hasNiche && (
              <span className="text-[9px] font-mono text-emerald-400 flex items-center gap-0.5">
                <CheckCircle2 className="w-2.5 h-2.5" /> Listo
              </span>
            )}
          </div>
          <input
            type="text"
            value={requirements.niche}
            onChange={(e) => onChangeRequirements({ niche: e.target.value })}
            placeholder="Ej: Cafetería de especialidad y tostado artesanal"
            className={cn(
              "w-full px-3 py-2 rounded-xl bg-black/50 border text-xs font-sans text-white placeholder:text-slate-600 focus:outline-none transition-all",
              hasNiche ? "border-cyan-500/40 focus:border-cyan-400" : "border-white/10 focus:border-brand-primary"
            )}
          />
        </div>

        {/* 2.1 RIF Legal y Fiscal (Normativa Publicitaria Venezolana) */}
        <div className="space-y-1.5 text-left">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <span className="text-amber-400 font-bold">🏛️</span>
              RIF Legal / Identificación Fiscal
            </label>
            {requirements.legalRif && (
              <span className="text-[9px] font-mono text-emerald-400 flex items-center gap-0.5">
                <CheckCircle2 className="w-2.5 h-2.5" /> Sello Activo
              </span>
            )}
          </div>
          <input
            type="text"
            value={requirements.legalRif || ''}
            onChange={(e) => onChangeRequirements({ legalRif: e.target.value.toUpperCase() })}
            placeholder="Ej: J-12345678-9 o V-24829302-X"
            className={cn(
              "w-full px-3 py-2 rounded-xl bg-black/50 border text-xs font-mono text-white placeholder:text-slate-600 focus:outline-none transition-all",
              requirements.legalRif ? "border-amber-500/40 focus:border-amber-400" : "border-white/10 focus:border-brand-primary"
            )}
          />
        </div>

        {/* 3. Público Objetivo / Cliente Ideal */}
        <div className="space-y-1.5 text-left">
          <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Target className="w-3 h-3 text-amber-400" />
            Público Objetivo
          </label>
          <input
            type="text"
            value={requirements.targetAudience}
            onChange={(e) => onChangeRequirements({ targetAudience: e.target.value })}
            placeholder="Ej: Jóvenes profesionales de 20 a 40 años"
            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs font-sans text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-primary transition-all"
          />
        </div>

        {/* 4. Estilo Visual & Personalidad */}
        <div className="space-y-2 text-left">
          <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Layers className="w-3 h-3 text-purple-400" />
            Estilo Visual
          </label>
          <div className="flex flex-wrap gap-1.5">
            {STYLE_PRESETS.map((style) => {
              const isSelected = requirements.visualStyle.toLowerCase().includes(style.toLowerCase().split(' ')[0]);
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => onChangeRequirements({ visualStyle: style })}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-[10px] font-mono transition-all cursor-pointer border",
                    isSelected
                      ? "bg-brand-primary/20 border-brand-primary text-brand-primary font-bold shadow-sm"
                      : "bg-white/5 border-white/10 text-slate-400 hover:text-white hover:border-white/20"
                  )}
                >
                  {style}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. Paleta de Colores */}
        <div className="space-y-2.5 text-left">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Palette className="w-3 h-3 text-pink-400" />
              Paleta Cromática
            </label>
            <span className="text-[9px] font-mono text-slate-500">
              {requirements.palette.length} colores
            </span>
          </div>

          {/* Color swatches with live color picker */}
          <div className="grid grid-cols-2 gap-2">
            {requirements.palette && requirements.palette.length > 0 ? (
              requirements.palette.map((c, idx) => (
                <div
                  key={`${c.hex}_${idx}`}
                  className="group relative p-2 rounded-xl bg-black/50 border border-white/15 hover:border-brand-primary/50 transition-all flex items-center gap-2 shadow-sm"
                >
                  <div className="relative shrink-0">
                    <input
                      type="color"
                      value={c.hex.startsWith('#') ? c.hex : '#1E3A8A'}
                      onChange={(e) => {
                        const newPalette = [...requirements.palette];
                        if (!newPalette[idx]) newPalette[idx] = { hex: e.target.value, name: `Color ${idx + 1}` };
                        else newPalette[idx] = { ...newPalette[idx], hex: e.target.value };
                        onChangeRequirements({ palette: newPalette });
                      }}
                      className="w-7 h-7 rounded-lg cursor-pointer opacity-0 absolute inset-0 z-10"
                      title="Cambiar color"
                    />
                    <div
                      className="w-7 h-7 rounded-lg border border-white/30 shadow-md transition-transform group-hover:scale-105"
                      style={{ backgroundColor: c.hex }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[9px] font-mono text-slate-400 block truncate font-medium">
                      {idx === 0 ? 'Primario: ' : idx === 1 ? 'Secundario: ' : `Acento ${idx - 1}: `}
                      {c.name || `Color ${idx + 1}`}
                    </span>
                    <span className="text-[10.5px] font-mono font-bold text-white block">
                      {c.hex.toUpperCase()}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const newPalette = requirements.palette.filter((_, i) => i !== idx);
                      onChangeRequirements({ palette: newPalette });
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-red-400 hover:bg-white/5 rounded transition-all"
                    title="Eliminar este color"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            ) : (
              <div className="col-span-2 p-3 rounded-xl bg-white/[0.02] border border-dashed border-white/15 text-center space-y-1">
                <Palette className="w-4 h-4 text-slate-500 mx-auto opacity-70" />
                <p className="text-[10px] font-mono text-slate-400">
                  Sin colores aún. Menciona tus tonos en el chat (ej: <span className="text-brand-primary">"rojo, negro y azul"</span>).
                </p>
              </div>
            )}

            {requirements.palette && requirements.palette.length < 6 && (
              <button
                type="button"
                onClick={() => {
                  const currentCount = (requirements.palette || []).length;
                  const defaultHex = currentCount === 0 ? '#DC2626' : currentCount === 1 ? '#111827' : currentCount === 2 ? '#2563EB' : '#D4AF37';
                  const defaultName = currentCount === 0 ? 'Rojo' : currentCount === 1 ? 'Negro' : currentCount === 2 ? 'Azul' : 'Dorado';
                  const newPalette = [...(requirements.palette || []), { hex: defaultHex, name: defaultName }];
                  onChangeRequirements({ palette: newPalette });
                }}
                className={cn(
                  "p-2 rounded-xl border border-dashed border-white/20 hover:border-brand-primary/60 text-slate-400 hover:text-white flex items-center justify-center gap-1.5 text-[10px] font-mono transition-all cursor-pointer bg-white/[0.02] hover:bg-white/[0.05]",
                  (!requirements.palette || requirements.palette.length === 0) && "col-span-2"
                )}
              >
                <Plus className="w-3.5 h-3.5 text-brand-primary" />
                <span>+ Añadir Color</span>
              </button>
            )}
          </div>

          {/* Quick preset chips */}
          <div className="space-y-1">
            <span className="text-[9px] font-mono text-slate-500 block">Sugerencias por Industria:</span>
            <div className="grid grid-cols-2 gap-1.5">
              {PALETTE_PRESETS.slice(0, 4).map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => onChangeRequirements({ palette: preset.colors })}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-left flex items-center justify-between text-[9.5px] font-mono text-slate-300 hover:text-white transition-all cursor-pointer"
                >
                  <span className="truncate pr-1">{preset.name}</span>
                  <div className="flex -space-x-1 shrink-0">
                    {preset.colors.map((col, i) => (
                      <div
                        key={i}
                        className="w-3 h-3 rounded-full border border-black"
                        style={{ backgroundColor: col.hex }}
                      />
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 6. Propuesta de Valor / Eslogan */}
        <div className="space-y-1.5 text-left">
          <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <FileText className="w-3 h-3 text-emerald-400" />
            Propuesta de Valor / Eslogan
          </label>
          <input
            type="text"
            value={requirements.valueProposition}
            onChange={(e) => onChangeRequirements({ valueProposition: e.target.value })}
            placeholder="Ej: Calidad artesanal que transforma momentos"
            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs font-sans text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-primary transition-all"
          />
        </div>

        {/* 6.B Canales Comerciales & Datos de Publicación (Instagram, Correo, Fecha) */}
        <div className="space-y-2 text-left p-3 rounded-2xl bg-black/40 border border-white/10">
          <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            Canales Comerciales & Campaña Oficial
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <span className="text-[9px] font-mono text-slate-400 block mb-1">📸 Usuario de Instagram</span>
              <input
                type="text"
                value={requirements.instagram || ''}
                onChange={(e) => onChangeRequirements({ instagram: e.target.value })}
                placeholder="Ej: @mitiendave"
                className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/10 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <span className="text-[9px] font-mono text-slate-400 block mb-1">📧 Correo de Contacto</span>
              <input
                type="email"
                value={requirements.contactEmail || ''}
                onChange={(e) => onChangeRequirements({ contactEmail: e.target.value })}
                placeholder="Ej: ventas@marca.com"
                className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/10 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>
          <div>
            <span className="text-[9px] font-mono text-slate-400 block mb-1">📅 Fecha o Vigencia de la Oferta</span>
            <input
              type="text"
              value={requirements.campaignDate || ''}
              onChange={(e) => onChangeRequirements({ campaignDate: e.target.value })}
              placeholder="Ej: Válido hasta el 31 de Octubre · Cupos Limitados"
              className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/10 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* 7. Consejo del Asesor de Marketing (Live Insight Box) */}
        {requirements.marketingInsight && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-3 rounded-2xl bg-gradient-to-b from-amber-500/15 via-[#13111f] to-[#0a0a14] border border-amber-500/30 space-y-1.5 text-left shadow-lg"
          >
            <div className="flex items-center gap-1.5 text-amber-400">
              <Lightbulb className="w-3.5 h-3.5" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider">
                Consejo de Marketing (FUTURA)
              </span>
            </div>
            <p className="text-[11px] text-amber-100/90 font-sans leading-relaxed italic">
              "{requirements.marketingInsight}"
            </p>
          </motion.div>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* FOOTER: DISPARADORES DE PRODUCCIÓN VISUAL ULTRA HD & BÓVEDA        */}
      {/* ───────────────────────────────────────────────────────────────── */}
      <div className="shrink-0 p-3 sm:p-3.5 border-t border-white/10 bg-[#080a14] space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[9.5px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-brand-primary" />
            Producción Creativa 360°:
          </span>
          <span className="text-[8.5px] font-mono text-emerald-400 font-bold">
            Ultra HD
          </span>
        </div>

        {/* Grid de 3 Disparadores de Producción de Imagen */}
        <div className="grid grid-cols-1 gap-1.5">
          {/* 1. DISPARADOR LOGOS OFICIALES */}
          <button
            type="button"
            onClick={onGenerateLogos}
            disabled={isGenerating || !hasName}
            className={cn(
              "w-full py-2 px-3 rounded-xl font-mono text-[11px] font-bold uppercase tracking-wider flex items-center justify-between transition-all shadow-md active:scale-98 cursor-pointer disabled:opacity-35",
              hasApprovedLogo || logoUrl
                ? "bg-gradient-to-r from-emerald-900/60 via-emerald-800/40 to-emerald-900/60 border border-emerald-500/30 text-white hover:opacity-95 shadow-emerald-900/20"
                : requirements.prefersNoLogo
                  ? "bg-gradient-to-r from-cyan-950/60 via-cyan-900/40 to-cyan-950/60 border border-cyan-500/30 text-white hover:opacity-95 shadow-cyan-900/20"
                  : "bg-gradient-to-r from-brand-primary via-purple-600 to-brand-primary text-white hover:opacity-95 shadow-brand-primary/20"
            )}
            title={!hasName ? "Confirma el nombre de tu marca para activar la producción" : "Generar o rediseñar 4 propuestas oficiales de logotipo en Ultra HD"}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-white animate-pulse" />
              <span>{hasApprovedLogo || logoUrl ? "1. Logotipo Oficial" : requirements.prefersNoLogo ? "1. Modo Sin Logo" : "1. Logotipo Oficial"}</span>
            </div>
            <span className={cn(
              "text-[8.5px] px-1.5 py-0.5 rounded font-mono",
              hasApprovedLogo || logoUrl ? "bg-emerald-500/20 text-emerald-300" : requirements.prefersNoLogo ? "bg-cyan-500/20 text-cyan-300" : "bg-white/20 text-white"
            )}>
              {hasApprovedLogo || logoUrl ? "En Bóveda ✅" : requirements.prefersNoLogo ? "Activo 🚀" : "Vectorial"}
            </span>
          </button>

          {/* 2. DISPARADOR FLYER COMERCIAL */}
          <button
            type="button"
            onClick={onGenerateFlyer}
            disabled={isGenerating || !hasName}
            className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-mono text-[11px] font-bold uppercase tracking-wider flex items-center justify-between transition-all hover:border-cyan-500/40 active:scale-98 cursor-pointer disabled:opacity-35"
            title={!hasName ? "Confirma el nombre de tu marca para activar la producción" : "Renderizar flyer publicitario comercial en formato 4:5 en Ultra HD"}
          >
            <div className="flex items-center gap-2">
              <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
              <span>2. Crear Flyer Comercial</span>
            </div>
            <span className="text-[8.5px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">
              4:5 Redes
            </span>
          </button>

          {/* 3. DISPARADOR PRODUCTO PERSONALIZADO */}
          <button
            type="button"
            onClick={onGenerateMockup}
            disabled={isGenerating || !hasName}
            className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-mono text-[11px] font-bold uppercase tracking-wider flex items-center justify-between transition-all hover:border-amber-500/40 active:scale-98 cursor-pointer disabled:opacity-35"
            title="Generar visualización 3D fotorrealista de producto o empaque con FUTURA 2.5"
          >
            <div className="flex items-center gap-2">
              <Box className="w-3.5 h-3.5 text-amber-400" />
              <span>3. Producto Personalizado Producto</span>
            </div>
            <span className="text-[8.5px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono">
              Fotorrealista
            </span>
          </button>
        </div>

        {/* Botón Descargar Manual de Marca PDF (10 Créditos) */}
        {onExportPdf && (
          <button
            type="button"
            onClick={onExportPdf}
            disabled={!requirements.brandName.trim()}
            className="w-full py-2 px-3 rounded-xl bg-purple-950/40 hover:bg-purple-900/60 border border-purple-500/40 text-purple-200 hover:text-white font-mono text-[10px] font-bold uppercase tracking-wider flex items-center justify-between gap-2 transition-all cursor-pointer disabled:opacity-30 shadow-sm"
            title="Generar y descargar el Manual Oficial de Identidad Visual en PDF de 7 páginas (Costo: 10 Créditos de Diseño)"
          >
            <div className="flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              <span>Manual de Marca PDF</span>
            </div>
            <span className="px-1.5 py-0.5 rounded bg-purple-500/25 text-purple-300 text-[8.5px] font-mono font-black border border-purple-500/30">
              10 Créditos
            </span>
          </button>
        )}

        {/* Botón Guardar en Bóveda */}
        <button
          type="button"
          onClick={onSaveToVault}
          disabled={isSavingToVault || !requirements.brandName.trim()}
          className="w-full py-1.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white font-mono text-[10px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-30"
          title="Guardar todos los requerimientos y pautas de esta marca en la Bóveda de Firestore"
        >
          {isSavingToVault ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>Guardando en Bóveda...</span>
            </>
          ) : (
            <>
              <FolderArchive className="w-3 h-3 text-amber-400" />
              <span>Guardar Ficha en Bóveda</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
