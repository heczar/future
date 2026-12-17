import React, { useState } from 'react';
import { Check, Sparkles, Wand2, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { DesignCommandId, DesignCommandSpec } from '../services/designCommandsEngine';

interface CommandVisualPreviewProps {
  command: DesignCommandSpec;
  activeCommands: DesignCommandId[];
  onToggleCommand: (id: DesignCommandId) => void;
  onTryExample: (cmd: DesignCommandSpec, examplePrompt: string) => void;
  onClose?: () => void;
  compact?: boolean;
}

const SAMPLE_PROMPTS: Record<DesignCommandId, string> = {
  infographic: 'Crea una infografía de mis audífonos SoundPro: 40h de batería, cancelación activa y carga rápida USB-C /infographic',
  stepbystep: 'Haz una guía paso a paso de cómo usar nuestro café artesanal frío: 1 servir, 2 enfriar, 3 disfrutar /stepbystep',
  comparison: 'Diseña una comparativa honesta de nuestro servicio Técnico Pro vs servicio común /comparison',
  pricecard: 'Tarjeta de precio limpia para lámpara inteligente SmartGlow a $39 con envío hoy mismo /pricecard',
  featuremap: 'Mapa de características señalando GPS, pantalla AMOLED y 7 días de batería de mi smartwatch /featuremap',
  sizechart: 'Tabla de medidas reales para camisa de lino: Talla S (48x68 cm), M (52x71 cm), L (56x74 cm) /sizechart',
  howitworks: 'Explica visualmente cómo funciona nuestro powerbank solar en 3 etapas: Sol, Carga, Energía /howitworks',
  faqcard: 'Responde 3 dudas rápidas: ¿Envío gratis? Sí en Caracas. ¿Garantía? 1 año. ¿Pago Móvil? Sí /faqcard',
  christmasset: 'Ambienta mi producto en set navideño elegante con luces cálidas doradas sin perder mi marca /christmasset',
  mothersday: 'Anuncio cálido por Día de la Madre para mi set de cuidado facial con luz dorada suave /mothersday',
  blackfriday: 'Campaña Black Friday de alto contraste con oferta visible de -40% OFF en tienda /blackfriday',
  valentine: 'Combo especial Amor y Amistad para dos personas listo para regalar /valentine',
  summerscene: 'Escena de verano soleada en piscina con sombras frescas para mi bebida fría /summerscene',
  rainyscene: 'Escena acogedora de día de lluvia junto a ventana ideal para pedir delivery caliente hoy /rainyscene',
  anniversary: 'Celebración elegante por nuestros 10 Años de trayectoria y confianza con el cliente /anniversary',
  newyear: 'Lanzamiento de nueva temporada 2027 con iluminación champagne y estética ejecutiva /newyear',
  keepproduct: 'Usa la foto real de mi producto manteniendo forma y etiqueta intactas, solo mejora el fondo /keepproduct',
  nofakelabel: 'Limpia el arte comercial sin inventar sellos ISO, medallas ni certificaciones falsas /nofakelabel',
  brandcolors: 'Diseña respetando estrictamente los colores oficiales de mi marca en luces y detalles /brandcolors',
  samefont: 'Mantén una sola familia tipográfica limpia y coherente en titular y beneficios /samefont',
  lesstext: 'Diseño minimalista con el texto mínimo indispensable y mucho aire visual respirable /lesstext',
  fixspelling: 'Revisa ortografía impecable en español y letras 100% nítidas sin deformaciones /fixspelling',
  realshadow: 'Cuida sombra física realista sobre la superficie coherente con la luz principal /realshadow',
  printready: 'Prepara el arte en alta definición 300 DPI con márgenes seguros listo para imprenta /printready',
};

export const CommandVisualPreview: React.FC<CommandVisualPreviewProps> = ({
  command,
  activeCommands,
  onToggleCommand,
  onTryExample,
  onClose,
  compact = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const isActive = activeCommands.includes(command.id);
  const exampleText = SAMPLE_PROMPTS[command.id] || `${command.descriptionEs} ${command.slash}`;
  const hasPrintReady = command.id === 'printready' || activeCommands.includes('printready');
  const hasKeepProduct = command.id === 'keepproduct' || activeCommands.includes('keepproduct');
  const hasNoFakeLabel = command.id === 'nofakelabel' || activeCommands.includes('nofakelabel');

  return (
    <div className="rounded-2xl bg-[#070912]/98 border border-cyan-500/35 shadow-[0_14px_40px_rgba(0,0,0,0.85)] p-3 sm:p-3.5 text-left">
      <div className={cn('flex gap-3 sm:gap-4', compact ? 'items-center' : 'flex-col sm:flex-row sm:items-stretch')}>
        {/* Mini Live Visual Mockup (Ideogram Studio Render) */}
        <div
          className={cn(
            'relative rounded-xl overflow-hidden border border-white/15 bg-[#0e1222] shrink-0 mx-auto sm:mx-0 group',
            compact ? 'w-24 aspect-[4/5]' : 'w-32 sm:w-36 aspect-[4/5]'
          )}
        >
          {!imgError ? (
            <img
              key={command.id}
              src={`/images/commands/${command.id}.jpg`}
              alt={`Demostración visual de ${command.slash}`}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-gradient-to-br from-cyan-950/60 to-purple-950/60">
              <span className="text-2xl mb-1">{command.icon}</span>
              <span className="text-[10px] font-mono font-bold text-cyan-300">{command.slash}</span>
            </div>
          )}

          {/* Print Crop Marks Overlay */}
          {hasPrintReady && (
            <div className="absolute inset-1.5 border border-dashed border-amber-300/60 rounded pointer-events-none" />
          )}

          {/* Floating Demo Tag */}
          <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/90 via-black/55 to-transparent flex items-center justify-between gap-1">
            <span className="text-[8.5px] font-mono font-bold text-cyan-300 truncate">
              {command.recommendedAspectRatio || '4:5'} · Demo
            </span>
            {(hasKeepProduct || hasNoFakeLabel) && (
              <span className="text-[8px] font-mono px-1 py-0.5 rounded bg-emerald-500/25 text-emerald-200 border border-emerald-400/30 shrink-0">
                {hasKeepProduct ? '🔒 Fiel' : '🛡️ Limpio'}
              </span>
            )}
          </div>
        </div>

        {/* Info + Instant Engage Actions */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
          <div className="space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-sm">{command.icon}</span>
                  <span className="text-xs sm:text-sm font-mono font-black text-cyan-300">{command.slash}</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-white/10 text-slate-300">
                    {command.categoryLabel}
                  </span>
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-white mt-0.5 leading-snug">
                  {command.titleEs}
                </h4>
              </div>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
                  aria-label="Cerrar vista previa"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
              {command.advisorGuidanceEs}
            </p>

            {!compact && (
              <div className="p-2 rounded-lg bg-black/45 border border-white/10 text-[10.5px] font-mono text-slate-300 leading-snug">
                <span className="text-cyan-400 font-bold">Ejemplo: </span>
                <span className="text-slate-200">{exampleText}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap pt-0.5">
            <button
              type="button"
              onClick={() => onToggleCommand(command.id)}
              className={cn(
                'px-3 py-1.5 rounded-xl text-[10.5px] font-mono font-bold border flex items-center gap-1.5 transition-all cursor-pointer active:scale-95',
                isActive
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                  : 'bg-white/10 hover:bg-white/15 border-white/15 text-white'
              )}
            >
              {isActive ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Sparkles className="w-3.5 h-3.5 text-cyan-300" />}
              <span>{isActive ? `Activo (${command.slash})` : `Activar ${command.slash}`}</span>
            </button>

            <button
              type="button"
              onClick={() => onTryExample(command, exampleText)}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-brand-primary hover:brightness-110 text-black font-mono text-[10.5px] font-black flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-md shadow-cyan-500/20"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Probar este ejemplo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
