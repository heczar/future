import React, { useState } from 'react';
import { 
  Crown, 
  Sparkles, 
  Coins, 
  Users, 
  TrendingUp, 
  Zap, 
  CheckCircle2, 
  ArrowRight, 
  Share2, 
  Copy, 
  Check, 
  X, 
  Award,
  Layers
} from 'lucide-react';
import { cn } from '../lib/utils';

interface FirstBrandRewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  brandName?: string;
  onNavigateToAffiliates?: () => void;
  onNavigateToCreateBrand?: () => void;
  referralCode?: string;
}

export default function FirstBrandRewardModal({
  isOpen,
  onClose,
  brandName = 'Tu Marca',
  onNavigateToAffiliates,
  onNavigateToCreateBrand,
  referralCode
}: FirstBrandRewardModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const affiliateLink = `https://futureia.vercel.app?ref=${referralCode || 'spe_vip'}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(affiliateLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0b0d14] border-2 border-amber-500/40 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden text-white">
        
        {/* Glow de fondo Cyber-Gold & Emerald */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Boton cerrar */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer z-10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header con Insignia */}
        <div className="space-y-3 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-mono font-bold uppercase tracking-wider shadow-inner">
            <Crown className="w-4 h-4 text-amber-400 animate-bounce" />
            <span>¡Primera Marca Oficial Completada!</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black font-sans tracking-tight text-white">
            Has Desbloqueado el Motor de{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-200 to-emerald-400">
              Recompensas y Afiliados SPE
            </span>
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
            ¡Felicidades por dar vida a <strong className="text-white">"{brandName}"</strong>! Tu creatividad ahora genera recompensas directas y créditos continuos.
          </p>
        </div>

        {/* Dos Pilares de Crecimiento */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          
          {/* Pilar 1: Recompensas por Diseñar */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-950/40 to-black/60 border border-purple-500/30 space-y-2.5 relative group hover:border-purple-500/60 transition-all">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400 shadow-sm">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <span>Recompensas por Diseño</span>
                <span className="text-[10px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded font-mono">+Créditos</span>
              </h4>
              <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                Seguir creando nuevas marcas, flyers y mockups desbloquea puntos de experiencia y paquetes de créditos automáticos para tu cuenta.
              </p>
            </div>
          </div>

          {/* Pilar 2: Suscripciones Afiliadas SPE */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 to-black/60 border border-emerald-500/30 space-y-2.5 relative group hover:border-emerald-500/60 transition-all">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-sm">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <span>Suscripciones Afiliadas SPE</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-mono">Autofinanciado</span>
              </h4>
              <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                Refiere a otros emprendedores y negocios con tu enlace SPE. Cada suscripción afiliada te genera comisiones y recargas de créditos para seguir usando la app sin límites.
              </p>
            </div>
          </div>
        </div>

        {/* Caja de Enlace de Afiliado Rápido */}
        <div className="p-3.5 rounded-2xl bg-black/60 border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-mono flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-amber-400" />
              Tu Enlace de Afiliado SPE:
            </span>
            <span className="text-emerald-400 font-bold text-[11px]">Gana créditos y comisiones</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={affiliateLink}
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono outline-none select-all"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-black font-mono font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-amber-500/20 shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? '¡Copiado!' : 'Copiar'}</span>
            </button>
          </div>
        </div>

        {/* Botones de Acción */}
        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {onNavigateToAffiliates && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateToAffiliates();
                }}
                className="py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-mono font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20 transition-all"
              >
                <Users className="w-4 h-4" />
                <span>Panel de Afiliados SPE</span>
              </button>
            )}

            {onNavigateToCreateBrand ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateToCreateBrand();
                }}
                className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-mono font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Crear Siguiente Marca</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-mono font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <span>Entendido, Seguir Diseñando</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 text-center text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            Continuar con el diseño actual
          </button>
        </div>

      </div>
    </div>
  );
}
