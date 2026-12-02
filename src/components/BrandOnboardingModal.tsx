import React, { useState } from 'react';
import { Sparkles, ArrowRight, Check, X, Building2, ShoppingBag, Utensils, Wrench, HeartPulse, Palette, Laptop } from 'lucide-react';
import { cn } from '../lib/utils';

export interface BrandOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartProject: (brandName: string, niche: string, colors: { hex: string; name: string }[]) => void;
}

const NICHES = [
  { id: 'retail', label: 'Boutique & Moda', icon: ShoppingBag, desc: 'Ropa, calzado, joyas y accesorios' },
  { id: 'food', label: 'Comida & Café', icon: Utensils, desc: 'Restaurantes, repostería, cafeterías' },
  { id: 'health', label: 'Salud & Belleza', icon: HeartPulse, desc: 'Clínicas, estética, odontología, barberías' },
  { id: 'hardware', label: 'Ferretería & Hogar', icon: Wrench, desc: 'Construcción, herramientas, repuestos' },
  { id: 'tech', label: 'Tecnología & Servicios', icon: Laptop, desc: 'Software, soporte técnico, agencias' },
  { id: 'business', label: 'Empresa & Comercio', icon: Building2, desc: 'Servicios generales y distribución' },
];

const PRESET_PALETTES = [
  {
    id: 'fuchsia_cyan',
    name: 'Fucsia & Turquesa',
    colors: [
      { hex: '#EC4899', name: 'Fucsia' },
      { hex: '#06B6D4', name: 'Turquesa' }
    ]
  },
  {
    id: 'orange_slate',
    name: 'Naranja & Gris Plomo',
    colors: [
      { hex: '#F97316', name: 'Naranja' },
      { hex: '#475569', name: 'Gris Plomo' }
    ]
  },
  {
    id: 'yellow_black',
    name: 'Amarillo & Negro',
    colors: [
      { hex: '#FACC15', name: 'Amarillo' },
      { hex: '#0A0A0C', name: 'Negro' }
    ]
  },
  {
    id: 'navy_gold',
    name: 'Azul Marino & Dorado',
    colors: [
      { hex: '#1E3A8A', name: 'Azul Marino' },
      { hex: '#EAB308', name: 'Dorado' }
    ]
  },
  {
    id: 'emerald_black',
    name: 'Esmeralda & Negro',
    colors: [
      { hex: '#10B981', name: 'Verde Esmeralda' },
      { hex: '#0A0A0C', name: 'Negro' }
    ]
  }
];

export const BrandOnboardingModal: React.FC<BrandOnboardingModalProps> = ({
  isOpen,
  onClose,
  onStartProject
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [brandName, setBrandName] = useState('');
  const [selectedNiche, setSelectedNiche] = useState(NICHES[0].label);
  const [selectedPalette, setSelectedPalette] = useState(PRESET_PALETTES[0]);

  if (!isOpen) return null;

  const handleFinish = () => {
    const finalBrand = brandName.trim() || 'Mi Marca';
    try {
      localStorage.setItem('futura_onboarding_completed', 'true');
    } catch {}
    onStartProject(finalBrand, selectedNiche, selectedPalette.colors);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-[#0E1017] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/80 text-left overflow-hidden">
        
        {/* Luz de fondo sutil */}
        <div className="absolute -top-24 -right-24 w-60 h-60 rounded-full bg-brand-primary/15 blur-3xl pointer-events-none" />

        {/* Header con pasos y botón cerrar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-primary to-cyan-400 flex items-center justify-center text-surface-950 font-black text-sm shadow-md">
              {step}
            </span>
            <div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold">Paso {step} de 3</p>
              <h3 className="text-base sm:text-lg font-mono font-black text-white">
                {step === 1 && '¿Cómo se llama tu marca?'}
                {step === 2 && 'Rubro y Colores de tu Marca'}
                {step === 3 && '¡Todo listo para crear!'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-white/5 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* PASO 1: NOMBRE */}
        {step === 1 && (
          <div className="space-y-4 animate-fadeIn">
            <p className="text-xs text-slate-300 leading-relaxed">
              Escribe el nombre oficial de tu empresa, tienda o negocio para colocarlo con máxima precisión en las 4 propuestas de logotipo.
            </p>

            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-slate-400 font-bold block">
                Nombre de la Empresa o Marca:
              </label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="Ej: Lazos Pauli / Ferremax / Betty Vet"
                autoFocus
                className="w-full px-4 py-3 bg-black/60 border border-white/15 rounded-xl text-sm text-white font-mono placeholder:text-slate-500 focus:border-brand-primary focus:outline-none transition-all shadow-inner"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && brandName.trim().length >= 2) {
                    setStep(2);
                  }
                }}
              />
            </div>

            <div className="pt-3 flex justify-end">
              <button
                type="button"
                disabled={brandName.trim().length < 2}
                onClick={() => setStep(2)}
                className="px-5 py-2.5 rounded-xl bg-brand-primary disabled:opacity-40 disabled:cursor-not-allowed hover:bg-brand-primary/90 text-surface-950 font-mono font-black text-xs flex items-center gap-2 cursor-pointer transition-all shadow-lg shadow-brand-primary/20"
              >
                <span>Continuar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* PASO 2: RUBRO & COLORES */}
        {step === 2 && (
          <div className="space-y-5 animate-fadeIn">
            {/* Selector de Rubro */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-slate-400 font-bold block">
                1. ¿A qué se dedica tu negocio?
              </label>
              <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1 scrollbar-thin">
                {NICHES.map((n) => {
                  const Icon = n.icon;
                  const isSelected = selectedNiche === n.label;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => setSelectedNiche(n.label)}
                      className={cn(
                        "p-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer",
                        isSelected
                          ? "bg-brand-primary/20 border-brand-primary text-white shadow-md"
                          : "bg-black/40 border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/20"
                      )}
                    >
                      <Icon className={cn("w-4 h-4 shrink-0", isSelected ? "text-brand-primary" : "text-slate-400")} />
                      <span className="text-[11px] font-mono font-bold truncate">{n.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selector de Paleta */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-slate-400 font-bold block">
                2. Elige tus colores preferidos:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PRESET_PALETTES.map((p) => {
                  const isSelected = selectedPalette.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPalette(p)}
                      className={cn(
                        "p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer",
                        isSelected
                          ? "bg-white/10 border-brand-primary ring-1 ring-brand-primary text-white"
                          : "bg-black/40 border-white/10 text-slate-300 hover:border-white/20"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-1">
                          {p.colors.map(c => (
                            <div
                              key={c.hex}
                              className="w-4 h-4 rounded-full border border-black/40"
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-mono font-bold">{p.name}</span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-brand-primary" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-mono text-slate-400 hover:text-white cursor-pointer"
              >
                ← Volver
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-mono font-black text-xs flex items-center gap-2 cursor-pointer transition-all shadow-lg shadow-brand-primary/20"
              >
                <span>Ver Resumen</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* PASO 3: CONFIRMACIÓN & INICIO */}
        {step === 3 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="p-4 rounded-2xl bg-black/60 border border-white/15 space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <span className="text-xs font-mono text-slate-400">Marca:</span>
                <strong className="text-sm font-mono font-black text-white">{brandName.toUpperCase()}</strong>
              </div>
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <span className="text-xs font-mono text-slate-400">Sector / Rubro:</span>
                <span className="text-xs font-mono text-cyan-300 font-bold">{selectedNiche}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">Colores Oficiales:</span>
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-1">
                    {selectedPalette.colors.map(c => (
                      <div
                        key={c.hex}
                        className="w-4 h-4 rounded-full border border-black/40"
                        style={{ backgroundColor: c.hex }}
                        title={`${c.name} (${c.hex})`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-mono text-white font-bold">{selectedPalette.name}</span>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-400 text-center font-sans">
              Al hacer clic en el botón, el motor de Inteligencia Artificial creará tus <strong>4 propuestas oficiales</strong> en alta resolución con fondo transparente.
            </p>

            <div className="pt-2 flex justify-between items-center">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-xs font-mono text-slate-400 hover:text-white cursor-pointer"
              >
                ← Cambiar datos
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-primary via-purple-500 to-cyan-400 hover:scale-[1.02] text-surface-950 font-mono font-black text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition-all shadow-xl shadow-brand-primary/25"
              >
                <Sparkles className="w-4 h-4" />
                <span>¡Crear mis 4 Logotipos!</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
