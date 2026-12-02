/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Guía Interactiva: 3 Pasos Maestros y Concretos para Crear tu Marca en FUTURA
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  MessageSquare, 
  Palette, 
  Briefcase, 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight,
  Lightbulb,
  Play,
  Pause,
  CheckCircle2,
  Zap
} from 'lucide-react';
import { cn } from '../lib/utils';

export interface GuideStep {
  id: number;
  stepNumber: string;
  category: string;
  badgeColor: string;
  icon: React.ElementType;
  iconColor: string;
  title: string;
  subtitle: string;
  whatToDo: string;
  whatYouGet: string;
  tip: string;
  actionText: string;
  targetTab: string;
  shortcutPill: string;
}

export const GUIDE_STEPS: GuideStep[] = [
  {
    id: 1,
    stepNumber: "PASO 01",
    category: "1. ESTUDIO CREATIVO (★ 360°)",
    badgeColor: "border-brand-primary/40 text-brand-primary bg-brand-primary/10",
    icon: Sparkles,
    iconColor: "text-brand-primary bg-brand-primary/15 border-brand-primary/30",
    title: "Paso 1: Estudio Creativo 8K — Producción Visual Especializada",
    subtitle: "Diseña logotipos canónicos vectoriales, flyers comerciales 8K y producto personalizado de empaques",
    whatToDo: "Describe la pieza visual que necesitas o adjunta fotos de tus productos. FUTURA aplica iluminación de estudio, composición y tipografía publicitaria en calidad ultra realista.",
    whatYouGet: "Renders de calidad internacional en Ideogram 3.0 con descarga en curvas vectoriales .SVG y sellado legal de RIF opcional.",
    tip: "Consume créditos según la pieza visual elegida (logos, flyers o producto personalizado).",
    actionText: "Entrar al Estudio Creativo",
    targetTab: "images",
    shortcutPill: "🎨 Producción Gráfica 8K"
  },
  {
    id: 2,
    stepNumber: "PASO 02",
    category: "2. ASESORÍA & REDACCIÓN (100% GRATIS)",
    badgeColor: "border-violet-500/40 text-violet-300 bg-violet-500/10",
    icon: MessageSquare,
    iconColor: "text-violet-400 bg-violet-500/15 border-violet-500/30",
    title: "Paso 2: Asesoría Estratégica & Redacción Comercial Gratuita",
    subtitle: "Consultoría de marketing, ganchos de venta y fotos de productos analizadas por IA",
    whatToDo: "Consulta sobre cómo armar combos, promociones, estrategias para días flojos o sube fotos de tus productos para que la IA los examine. Redacta copys persuasivos (fórmulas AIDA y PAS) listos para redes.",
    whatYouGet: "Estrategias prácticas de ventas y textos persuasivos optimizados para tu negocio con botón directo para renderizar la idea en el Estudio.",
    tip: "Esta sección es 100% gratuita e ilimitada: nunca consume créditos de diseño.",
    actionText: "Ir a Asesoría & Redacción",
    targetTab: "advisory",
    shortcutPill: "💡 100% Gratis e Ilimitado"
  },
  {
    id: 3,
    stepNumber: "PASO 03",
    category: "3. BÓVEDA DE MARCAS & DISTRIBUCIÓN",
    badgeColor: "border-amber-500/40 text-amber-300 bg-amber-500/10",
    icon: Briefcase,
    iconColor: "text-amber-400 bg-amber-500/15 border-amber-500/30",
    title: "Paso 3: Guarda en tu Bóveda, Descarga y Distribuye",
    subtitle: "Activos aprobados organizados para descargar en .SVG, PNG y compartir en redes",
    whatToDo: "Con 1 clic en 'Guardar en Bóveda', tus logos, flyers, mockups y copys aprobados quedan archivados en tu perfil de marca para descargarlos y distribuirlos cuando quieras.",
    whatYouGet: "Repositorio comercial permanente con tu Manual de Identidad en PDF, logotipos en vector .SVG, imágenes HD y copys publicitarios listos para publicar.",
    tip: "Desde la Bóveda puedes descargar tu Manual de Marca oficial en PDF y exportar en cualquier momento.",
    actionText: "Ir a Bóveda de Marcas",
    targetTab: "brands",
    shortcutPill: "📁 Bóveda & Descargas"
  }
];

interface RotatingPlatformGuideProps {
  onNavigateTab?: (tab: string) => void;
  className?: string;
}

export default function RotatingPlatformGuide({ onNavigateTab, className }: RotatingPlatformGuideProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false); // Rotación automática activa con tiempo generoso
  const timerRef = useRef<any>(null);

  const totalSteps = GUIDE_STEPS.length;
  const current = GUIDE_STEPS[currentIndex];
  const IconComponent = current.icon;

  useEffect(() => {
    if (isPaused) return;

    // 16 segundos para lectura cómoda y sosegada
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSteps);
    }, 16000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, totalSteps, currentIndex]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + totalSteps) % totalSteps);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % totalSteps);
  };

  return (
    <div 
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={cn(
        "relative w-full rounded-3xl bg-gradient-to-br from-[#0c0e17] via-[#090b12] to-[#121422] border border-white/10 p-5 sm:p-6 shadow-2xl overflow-hidden flex flex-col justify-between select-none group/guide text-left",
        className
      )}
    >
      {/* Barra de progreso de lectura (16s) */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/5 overflow-hidden">
        {!isPaused && (
          <div 
            key={currentIndex}
            className="h-full bg-gradient-to-r from-emerald-500 via-brand-primary to-amber-500 transition-all"
            style={{
              animation: 'guideProgress 16000ms linear'
            }}
          />
        )}
      </div>

      {/* Luces ambientales tenues de fondo */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* 1. Header con pestañas directas de los 3 Pasos */}
      <div className="relative z-10 space-y-3 border-b border-white/10 pb-3.5 mb-3.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300">
              Guía de Inicio Rápido
            </span>
            <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              3 Pasos Concretos
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">Paso {currentIndex + 1} de 3</span>
            <button
              type="button"
              onClick={() => setIsPaused(!isPaused)}
              title={isPaused ? "Activar rotación automática" : "Pausar rotación"}
              className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer ml-1"
            >
              {isPaused ? <Play className="w-3 h-3 text-slate-400" /> : <Pause className="w-3 h-3 text-emerald-400" />}
            </button>
          </div>
        </div>

        {/* Pestañas Selectoras de los 3 Pasos */}
        <div className="grid grid-cols-3 gap-1.5 bg-black/60 p-1 rounded-xl border border-white/10">
          {GUIDE_STEPS.map((step, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={cn(
                  "py-2 px-2.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 border text-center truncate",
                  isActive
                    ? "bg-brand-primary text-surface-950 border-brand-primary shadow-md shadow-brand-primary/30 font-black scale-[1.01]"
                    : "bg-white/[0.02] hover:bg-white/10 text-slate-400 hover:text-white border-transparent"
                )}
              >
                <span className="w-4 h-4 rounded-full bg-black/20 flex items-center justify-center text-[10px] shrink-0 font-bold">
                  {idx + 1}
                </span>
                <span className="truncate hidden sm:inline">
                  {idx === 0 ? '1. Futura Hub (★)' : (idx === 1 ? '2. Creative Studio' : '3. Bóveda de Marcas')}
                </span>
                <span className="truncate sm:hidden">
                  {idx === 0 ? 'Futura Hub' : (idx === 1 ? 'Studio' : 'Bóveda')}
                </span>
              </button>
            );
          })}
        </div>

        {/* Línea de Ruta Secuencial Visual */}
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 px-1 pt-0.5">
          <div className={cn("flex items-center gap-1 transition-colors", currentIndex === 0 ? "text-brand-primary font-bold" : "text-slate-500")}>
            <span className={cn("w-1.5 h-1.5 rounded-full", currentIndex === 0 ? "bg-brand-primary" : "bg-slate-600")} />
            <span>1. Futura Hub (Estrella)</span>
          </div>
          <span className="text-slate-700">→</span>
          <div className={cn("flex items-center gap-1 transition-colors", currentIndex === 1 ? "text-purple-400 font-bold" : "text-slate-500")}>
            <span className={cn("w-1.5 h-1.5 rounded-full", currentIndex === 1 ? "bg-purple-400" : "bg-slate-600")} />
            <span>2. Creative Studio</span>
          </div>
          <span className="text-slate-700">→</span>
          <div className={cn("flex items-center gap-1 transition-colors", currentIndex === 2 ? "text-amber-400 font-bold" : "text-slate-500")}>
            <span className={cn("w-1.5 h-1.5 rounded-full", currentIndex === 2 ? "bg-amber-400" : "bg-slate-600")} />
            <span>3. Bóveda de marcas</span>
          </div>
        </div>
      </div>

      {/* 2. Contenido Concreto del Paso Actual */}
      <div className="relative z-10 flex-1 flex flex-col justify-between gap-3.5">
        <div className="space-y-3">
          {/* Header del paso */}
          <div className="flex items-start gap-3">
            <div className={cn("w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 shadow-lg", current.iconColor)}>
              <IconComponent className="w-5 h-5" />
            </div>

            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={cn("px-2 py-0.5 rounded-md border text-[9px] font-mono font-black uppercase tracking-wider", current.badgeColor)}>
                  {current.stepNumber}
                </span>
                <span className="text-[10px] font-mono text-slate-400 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                  {current.shortcutPill}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-display font-bold text-white tracking-tight pt-0.5">
                {current.title}
              </h3>
              <p className="text-xs text-brand-primary font-mono font-semibold">
                {current.subtitle}
              </p>
            </div>
          </div>

          {/* Bloques de Acción Concreta: Qué Haces y Qué Obtienes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 font-sans">
            <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1">
              <span className="text-[10px] font-mono font-bold text-emerald-400 flex items-center gap-1 uppercase tracking-wider">
                <Zap className="w-3 h-3" />
                ¿Qué debes hacer?
              </span>
              <p className="text-xs text-slate-200 leading-relaxed">
                {current.whatToDo}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1">
              <span className="text-[10px] font-mono font-bold text-cyan-400 flex items-center gap-1 uppercase tracking-wider">
                <CheckCircle2 className="w-3 h-3" />
                ¿Qué obtienes de inmediato?
              </span>
              <p className="text-xs text-slate-200 leading-relaxed">
                {current.whatYouGet}
              </p>
            </div>
          </div>

          {/* Consejo Pro o Regla Clave */}
          <div className="p-2.5 rounded-xl bg-black/50 border border-amber-500/25 flex items-start gap-2 text-xs">
            <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-[11px] text-amber-200/90 leading-relaxed">
              <strong className="text-amber-300 font-mono font-bold uppercase tracking-wider text-[10px] mr-1">Regla Clave:</strong>
              {current.tip}
            </p>
          </div>
        </div>

        {/* 3. Barra inferior de Acción y Navegación */}
        <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors cursor-pointer flex items-center gap-1 text-xs font-mono"
              title="Paso anterior"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Anterior</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors cursor-pointer flex items-center gap-1 text-xs font-mono"
              title="Siguiente paso"
            >
              <span className="hidden sm:inline">Siguiente</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab(current.targetTab)}
              className="py-2.5 px-4 rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-mono font-black text-xs flex items-center gap-2 shadow-lg shadow-brand-primary/25 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>{current.actionText}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
