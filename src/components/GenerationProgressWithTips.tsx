import React, { useState, useEffect } from 'react';
import { Sparkles, Lightbulb, Clock, TrendingUp, Target, MessageSquare, Palette, Flame } from 'lucide-react';
import { cn } from '../lib/utils';

export interface GenerationProgressWithTipsProps {
  generationType?: 'logos' | 'flyers' | 'products' | 'copys';
  isOverlay?: boolean;
  brandName?: string;
}

const MARKETING_TIPS = [
  {
    icon: TrendingUp,
    category: "Frecuencia de Publicación",
    tip: "Publicar entre 3 y 5 veces por semana en Instagram y TikTok mantiene tu marca en la mente de tus clientes sin saturar su feed.",
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/20"
  },
  {
    icon: Clock,
    category: "Horarios con Mayor Alcance",
    tip: "Las mejores horas para publicar en Latinoamérica son entre las 12:00 m y 2:00 pm (almuerzo) y entre las 7:00 pm y 9:30 pm (noche).",
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/20"
  },
  {
    icon: Target,
    category: "Impacto en Flyers",
    tip: "Los flyers con alto contraste y ofertas claras generan hasta un 40% más de consultas por WhatsApp que los diseños saturados de texto.",
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/10",
    borderColor: "border-cyan-500/20"
  },
  {
    icon: MessageSquare,
    category: "Velocidad de Cierre",
    tip: "Responder las consultas de WhatsApp en menos de 15 minutos multiplica por 3 las probabilidades de cerrar una venta con clientes nuevos.",
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/20"
  },
  {
    icon: Palette,
    category: "Identidad Visual Única",
    tip: "Mantener los mismos 2 colores en todas tus publicaciones hace que tus clientes reconozcan tu negocio antes de leer el nombre.",
    color: "text-pink-400",
    bgColor: "bg-pink-500/10",
    borderColor: "border-pink-500/20"
  },
  {
    icon: Flame,
    category: "Historias vs Feed",
    tip: "Usa las historias diarias para mostrar precios y ofertas del día; reserva el feed para mostrar la calidad y resultados de tu trabajo.",
    color: "text-rose-400",
    bgColor: "bg-rose-500/10",
    borderColor: "border-rose-500/20"
  },
  {
    icon: Lightbulb,
    category: "La Regla de los 3 Segundos",
    tip: "El titular de tu flyer debe entenderse en menos de 3 segundos mientras el cliente hace scroll rápido en su teléfono celular.",
    color: "text-yellow-300",
    bgColor: "bg-yellow-500/10",
    borderColor: "border-yellow-500/20"
  }
];

const AI_PIPELINE_STEPS: Record<string, string[]> = {
  logos: [
    "Bocetando proporciones geométricas y vectoriales...",
    "Calibrando armonía cromática y contraste visual...",
    "Renderizando logotipo oficial en alta definición con Ideogram V2...",
    "Optimizando transparencia y resolución de descarga...",
    "Finalizando logotipo oficial listo para producción..."
  ],
  flyers: [
    "Componiendo estructura y jerarquía visual del flyer...",
    "Renderizando fondo de alto impacto fotográfico con IA...",
    "Integrando logotipo oficial y armonía de color...",
    "Aplicando iluminación volumétrica y tipografía comercial...",
    "Optimizando formato de alta fidelidad para redes..."
  ],
  products: [
    "Configurando escena hiperrealista y materiales 3D...",
    "Calculando oclusión ambiental, sombras y reflejos...",
    "Aplicando relieve y textura personalizada a tu marca...",
    "Renderizando producto comercial de alta definición...",
    "Finalizando mockup con calidad editorial de empaque..."
  ],
  copys: [
    "Investigando ángulos de conversión y puntos de dolor...",
    "Redactando gancho de alto impacto para frenar el scroll...",
    "Formulando propuesta de valor irresistible...",
    "Integrando llamada a la acción (CTA) directo a WhatsApp...",
    "Optimizando copy persuasivo listo para publicar..."
  ]
};

export const GenerationProgressWithTips: React.FC<GenerationProgressWithTipsProps> = ({
  generationType = 'logos',
  isOverlay = false,
  brandName = ''
}) => {
  const [tipIndex, setTipIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [fadeKey, setFadeKey] = useState(0);

  const steps = AI_PIPELINE_STEPS[generationType] || AI_PIPELINE_STEPS.logos;

  // Rotar pasos técnicos de IA cada 2.8s
  useEffect(() => {
    const stepInterval = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % steps.length);
    }, 2800);
    return () => clearInterval(stepInterval);
  }, [steps.length]);

  // Rotar tips de marketing cada 4.2s
  useEffect(() => {
    const tipInterval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % MARKETING_TIPS.length);
      setFadeKey((k) => k + 1);
    }, 4200);
    return () => clearInterval(tipInterval);
  }, []);

  const currentTip = MARKETING_TIPS[tipIndex];
  const TipIcon = currentTip.icon;

  if (isOverlay) {
    return (
      <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-50 flex flex-col items-center justify-center text-center p-5 space-y-4 animate-fadeIn">
        <div className="relative">
          <div className="w-14 h-14 rounded-full border-3 border-cyan-400/20 border-t-cyan-400 border-r-fuchsia-500 animate-spin" />
          <Sparkles className="w-6 h-6 text-amber-300 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
        </div>

        <div className="space-y-1 max-w-xs">
          <p className="text-xs text-cyan-300 font-mono font-bold uppercase tracking-wider">
            {steps[stepIndex]}
          </p>
          {brandName && (
            <p className="text-[11px] text-slate-400 font-mono">
              Diseñando para <strong className="text-white">{brandName}</strong>
            </p>
          )}
        </div>

        {/* Mini Tip de Marketing en Overlay */}
        <div 
          key={fadeKey}
          className="max-w-xs p-3 rounded-xl bg-white/[0.04] border border-white/10 backdrop-blur-sm text-left transition-all duration-500 animate-fadeIn"
        >
          <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-amber-300 mb-1">
            <Lightbulb className="w-3 h-3 text-amber-400" />
            <span>TIP DE MARKETING</span>
          </div>
          <p className="text-[11px] text-slate-200 leading-snug">
            {currentTip.tip}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 py-8 px-4 max-w-lg mx-auto animate-fadeIn relative z-10 w-full">
      {/* Spinner Animado Futurista */}
      <div className="relative">
        <div className="w-20 h-20 rounded-full border-4 border-cyan-400/30 border-t-cyan-400 border-r-fuchsia-500 animate-spin shadow-[0_0_30px_rgba(6,182,212,0.25)]" />
        <Sparkles className="w-8 h-8 text-amber-300 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
      </div>

      {/* Estado Técnico Dinámico de la IA */}
      <div className="space-y-2 w-full">
        <span className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-cyan-300 text-[11px] font-mono font-black uppercase tracking-widest inline-flex items-center gap-2 shadow-lg">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          INTELIGENCIA ARTIFICIAL EN PROCESO
        </span>

        <p className="text-base md:text-lg text-white font-mono font-black uppercase tracking-wider">
          {generationType === 'logos'
            ? 'Renderizando Logotipo Oficial...'
            : generationType === 'flyers'
              ? 'Renderizando Flyer Comercial...'
              : generationType === 'products'
                ? 'Generando Mockup de Producto...'
                : 'Redactando Copy Persuasivo de Alta Conversión...'}
        </p>

        {/* Paso Técnico Animado */}
        <p className="text-xs text-cyan-200 font-mono h-5 flex items-center justify-center gap-1.5 transition-all duration-300">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
          <span>{steps[stepIndex]}</span>
        </p>
      </div>

      {/* TARJETA DINÁMICA DE CONSEJOS DE MARKETING (REQUERIMIENTO 6) */}
      <div 
        key={fadeKey}
        className={cn(
          "w-full p-4.5 rounded-2xl text-left shadow-2xl transition-all duration-500 animate-fadeIn border backdrop-blur-md relative overflow-hidden",
          currentTip.bgColor,
          currentTip.borderColor
        )}
      >
        {/* Luz ambiental sutil */}
        <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-white/5 blur-2xl pointer-events-none" />

        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className={cn("w-6 h-6 rounded-lg flex items-center justify-center", currentTip.color, "bg-white/10")}>
              <TipIcon className="w-3.5 h-3.5" />
            </div>
            <span className={cn("text-[11px] font-mono font-bold uppercase tracking-wider", currentTip.color)}>
              💡 Tip de Marketing: {currentTip.category}
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-400 bg-black/40 px-2 py-0.5 rounded-full border border-white/5">
            {tipIndex + 1}/{MARKETING_TIPS.length}
          </span>
        </div>

        <p className="text-xs text-slate-200 font-sans leading-relaxed">
          {currentTip.tip}
        </p>
      </div>
    </div>
  );
};

export default GenerationProgressWithTips;
