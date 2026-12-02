/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles, Zap, Coins, ArrowUpRight, CheckCircle2, Sliders, HelpCircle, Layers, ShieldCheck } from 'lucide-react';
import { RENDER_PRICING } from '../services/consumptionTracker';
import { cn } from '../lib/utils';

interface CreditBalancePanelProps {
  credits: number;
  isMaster?: boolean;
  activePlan?: string;
  onOpenPlans?: () => void;
  compact?: boolean;
  className?: string;
}

export default function CreditBalancePanel({
  credits,
  isMaster = false,
  activePlan,
  onOpenPlans,
  compact = false,
  className
}: CreditBalancePanelProps) {
  const safeCredits = isMaster ? 999999 : Math.max(0, typeof credits === 'number' ? credits : 0);
  const capacity = RENDER_PRICING.calculateCapacity(safeCredits);

  const planKey = (activePlan as keyof typeof RENDER_PRICING.plans) || 'free';
  const planInfo = RENDER_PRICING.plans[planKey] || RENDER_PRICING.plans.free;

  if (compact) {
    return (
      <div 
        onClick={onOpenPlans}
        className={cn(
          "px-3 py-1.5 rounded-xl border flex items-center gap-2.5 transition-all text-xs cursor-pointer select-none",
          isMaster 
            ? "bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20" 
            : "bg-black/60 border-white/10 hover:border-brand-primary/40 text-slate-300 hover:text-white",
          className
        )}
        title="Clic para ver planes de membresía"
      >
        <div className="flex items-center gap-1.5 font-mono">
          <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <strong className="text-white font-black">{isMaster ? '∞' : Math.floor(safeCredits)}</strong>
          <span className="text-[10px] text-slate-400">tokens de diseño</span>
        </div>
        <div className="h-3 w-px bg-white/10" />
        <span className="text-[10.5px] font-mono text-cyan-400 font-bold">
          🎨 1 token = 1 diseño final
        </span>
        {onOpenPlans && <ArrowUpRight className="w-3 h-3 text-slate-500 ml-auto shrink-0" />}
      </div>
    );
  }

  return (
    <div className={cn("bg-[#0c0d14]/90 border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl text-left relative overflow-hidden", className)}>
      {/* Background Subtle Gradient */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-brand-primary/10 via-purple-500/5 to-transparent pointer-events-none rounded-full blur-3xl -mr-20 -mt-20" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Coins className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block">
              SISTEMA DE TOKENS DE DISEÑO
            </span>
            <h4 className="text-sm font-black text-white uppercase tracking-tight flex items-center gap-2">
              Saldo & Tokens Oficiales
              {isMaster && (
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[9px] font-mono font-black uppercase border border-amber-500/40">
                  DUEÑO / ADMIN
                </span>
              )}
            </h4>
          </div>
        </div>

        {onOpenPlans && (
          <button
            type="button"
            onClick={onOpenPlans}
            className="px-2.5 py-1 bg-white/5 hover:bg-brand-primary/20 text-slate-300 hover:text-brand-primary rounded-lg text-[10px] font-mono font-bold border border-white/10 transition-all flex items-center gap-1 cursor-pointer"
          >
            Planes <ArrowUpRight className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Main Unified Balance Hero Card */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-500/10 via-[#0d101d] to-cyan-500/10 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 shadow-lg shadow-amber-500/10">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[9.5px] font-mono font-black text-amber-400 uppercase tracking-widest block">
              SALDO DISPONIBLE EN CUENTA
            </span>
            <div className="text-3xl font-mono font-black text-white flex items-baseline gap-2 mt-0.5">
              <span className="text-amber-300">{isMaster ? '∞ Ilimitado' : Math.floor(safeCredits)}</span>
              <span className="text-xs font-sans font-bold text-slate-300 uppercase tracking-wider">Tokens de Creación Visual</span>
            </div>
            <p className="text-[11px] text-slate-400 font-sans mt-0.5">
              1 Token = 1 Diseño de Alta Definición (Flyer Comercial, Producto Personalizado o Ajuste IA)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
          <div className="px-3.5 py-2 bg-black/60 border border-white/10 rounded-xl text-center">
            <span className="text-[8.5px] font-mono uppercase text-slate-400 block">Copys & Asesoría</span>
            <span className="text-xs font-mono font-black text-emerald-400">100% GRATIS</span>
          </div>
        </div>
      </div>

      {/* Regla de Consumo Explicativa Transparente */}
      <div className="bg-black/50 border border-white/5 rounded-xl p-3.5 space-y-2 text-xs font-sans text-slate-300">
        <div className="flex items-center justify-between text-[11px] font-mono text-white font-bold border-b border-white/5 pb-1.5">
          <span>Tabulador Oficial de Tokens (1 Token = 1 Diseño Final)</span>
          <span className="text-emerald-400 text-[10px] font-mono">✓ Sin costos ocultos</span>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]">
          <div className="flex items-start gap-2 bg-white/[0.02] p-2.5 rounded-lg border border-white/5">
            <span className="w-6 h-6 rounded-md bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-mono font-bold text-xs shrink-0">
              1.0
            </span>
            <div>
              <strong className="text-white block">Flyer Comercial</strong>
              <span className="text-slate-400 text-[10px]">Pieza publicitaria en alta definición.</span>
            </div>
          </div>

          <div className="flex items-start gap-2 bg-white/[0.02] p-2.5 rounded-lg border border-white/5">
            <span className="w-6 h-6 rounded-md bg-amber-500/20 text-amber-300 flex items-center justify-center font-mono font-bold text-xs shrink-0">
              1.0
            </span>
            <div>
              <strong className="text-white block">Producto Personalizado Producto</strong>
              <span className="text-slate-400 text-[10px]">Empaque físico fotorrealista.</span>
            </div>
          </div>

          <div className="flex items-start gap-2 bg-white/[0.02] p-2.5 rounded-lg border border-white/5">
            <span className="w-6 h-6 rounded-md bg-purple-500/20 text-purple-300 flex items-center justify-center font-mono font-bold text-xs shrink-0">
              1.0
            </span>
            <div>
              <strong className="text-white block">Corrección con IA</strong>
              <span className="text-slate-400 text-[10px]">Ajustes precisos preservando marca.</span>
            </div>
          </div>

          <div className="flex items-start gap-2 bg-white/[0.02] p-2.5 rounded-lg border border-white/5">
            <span className="w-6 h-6 rounded-md bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-mono font-bold text-xs shrink-0">
              10.0
            </span>
            <div>
              <strong className="text-white block">Manual de Marca PDF</strong>
              <span className="text-slate-400 text-[10px]">Dossier corporativo editorial (7 págs).</span>
            </div>
          </div>
        </div>

        {/* Costo Unitario según Plan */}
        <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
          <span>Plan activo: <strong className="text-white">{planInfo.name}</strong></span>
          <span>
            {planInfo.costPerTokenUsd > 0 ? (
              <>Costo efectivo: <strong className="text-brand-primary">{planInfo.costPerTokenUsd.toFixed(2)} USDT</strong> / token de diseño</>
            ) : (
              <span className="text-emerald-400 font-bold">✓ 1 Token Demo de Prueba Gratuita</span>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
