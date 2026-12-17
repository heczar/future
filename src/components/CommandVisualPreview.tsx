import React, { useState } from 'react';
import { Check, Maximize2, Sparkles, Wand2, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { DesignCommandId, DesignCommandSpec } from '../services/designCommandsEngine';

interface CommandVisualPreviewProps {
  command: DesignCommandSpec;
  activeCommands: DesignCommandId[];
  onToggleCommand: (id: DesignCommandId) => void;
  onTryExample: (cmd: DesignCommandSpec, examplePrompt: string) => void;
  onZoomImage?: (url: string, title: string) => void;
  onClose?: () => void;
  compact?: boolean;
}

const REFERENCE_HINTS: Record<DesignCommandId, string> = {
  infographic: 'Ideal para explicar beneficios clave de tu producto o servicio con tu logo y paleta.',
  stepbystep: 'Ideal para mostrar en pasos simples cómo usar, comprar o contratar con tu marca.',
  comparison: 'Ideal para contrastar tu solución frente a opciones comunes sin inventar cifras.',
  pricecard: 'Ideal para publicar un producto con su precio real, envío y tu logotipo visible.',
  featuremap: 'Ideal para señalar visualmente atributos reales sobre la foto de tu producto.',
  sizechart: 'Ideal para tallas, capacidades o medidas exactas de tu catálogo.',
  howitworks: 'Ideal para explicar en 3 etapas claras cómo funciona tu servicio o equipo.',
  faqcard: 'Ideal para responder las 3 dudas clave de tus clientes con tu contacto.',
  christmasset: 'Ambienta tu producto o marca en escenario navideño cálido manteniendo tu identidad.',
  mothersday: 'Ambienta tu promoción del Día de la Madre cuidando tu logotipo y tipografía.',
  blackfriday: 'Resalta tu oferta comercial y descuento real para tu marca sin ruido visual.',
  valentine: 'Presenta tu combo o regalo especial personalizado con el sello de tu marca.',
  summerscene: 'Escena luminosa de verano adaptada a tu producto y colores corporativos.',
  rainyscene: 'Escena cálida de lluvia pensada para resaltar tu delivery o servicio a domicilio.',
  anniversary: 'Destaca los años reales de trayectoria de tu empresa con estilo institucional.',
  newyear: 'Composición de nueva temporada o lanzamiento personalizada para tu marca.',
  keepproduct: 'Conserva intacta la foto real de tu producto y mejora solo iluminación y fondo.',
  nofakelabel: 'Evita sellos, medallas o certificaciones inventadas alrededor de tu marca.',
  brandcolors: 'Fuerza toda la composición a respetar los colores oficiales de tu marca.',
  samefont: 'Mantiene coherencia tipográfica única en titular y detalles de tu negocio.',
  lesstext: 'Reduce el texto al mínimo esencial para que el anuncio respire y venda rápido.',
  fixspelling: 'Refuerza nitidez de lectura y ortografía exacta para los textos de tu marca.',
  realshadow: 'Cuida sombras físicas realistas coherentes con la escena de tu producto.',
  printready: 'Prepara el arte en alta resolución con márgenes seguros listos para imprimir.',
};

export const CommandVisualPreview: React.FC<CommandVisualPreviewProps> = ({
  command,
  activeCommands,
  onToggleCommand,
  onTryExample,
  onZoomImage,
  onClose,
  compact = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const isActive = activeCommands.includes(command.id);
  const hintText = REFERENCE_HINTS[command.id] || command.descriptionEs;
  const imageUrl = `/images/commands/${command.id}.jpg`;
  const hasPrintReady = command.id === 'printready' || activeCommands.includes('printready');
  const hasKeepProduct = command.id === 'keepproduct' || activeCommands.includes('keepproduct');
  const hasNoFakeLabel = command.id === 'nofakelabel' || activeCommands.includes('nofakelabel');

  return (
    <div className="rounded-2xl bg-[#070912]/98 border border-cyan-500/35 shadow-[0_14px_40px_rgba(0,0,0,0.85)] p-3 sm:p-3.5 text-left">
      <div className={cn('flex gap-3 sm:gap-4', compact ? 'flex-col sm:flex-row items-center sm:items-start' : 'flex-col sm:flex-row sm:items-start')}>
        {/* Clean Proportional 4:5 Showcase Frame (zero crop, zero overlay distortion) */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => !imgError && onZoomImage?.(imageUrl, `Referencia ${command.slash} · ${command.titleEs}`)}
            className={cn(
              'relative rounded-xl overflow-hidden border border-white/15 bg-[#04060d] p-1 group cursor-pointer hover:border-cyan-400/50 transition-colors',
              compact ? 'w-[104px] sm:w-[96px] aspect-[4/5]' : 'w-[152px] sm:w-[172px] aspect-[4/5]'
            )}
            title="Clic para ampliar referencia"
          >
            {!imgError ? (
              <img
                key={command.id}
                src={imageUrl}
                alt={`Demostración visual de ${command.slash}`}
                onError={() => setImgError(true)}
                className="w-full h-full object-contain rounded-lg transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-gradient-to-br from-cyan-950/60 to-purple-950/60 rounded-lg">
                <span className="text-2xl mb-1">{command.icon}</span>
                <span className="text-[10px] font-mono font-bold text-cyan-300">{command.slash}</span>
              </div>
            )}

            {hasPrintReady && (
              <div className="absolute inset-1.5 border border-dashed border-amber-300/60 rounded pointer-events-none" />
            )}
          </button>

          <div className="flex items-center justify-center gap-1.5 flex-wrap max-w-[172px]">
            <span className="text-[9px] font-mono text-slate-400">
              {command.recommendedAspectRatio || '4:5'} · Referencia
            </span>
            {onZoomImage && !imgError && (
              <button
                type="button"
                onClick={() => onZoomImage(imageUrl, `Referencia ${command.slash} · ${command.titleEs}`)}
                className="text-[9px] font-mono text-cyan-300 hover:text-cyan-200 flex items-center gap-0.5 cursor-pointer"
              >
                <Maximize2 className="w-2.5 h-2.5" />
                <span>Ampliar</span>
              </button>
            )}
            {(hasKeepProduct || hasNoFakeLabel) && (
              <span className="text-[8.5px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                {hasKeepProduct ? '🔒 Producto fiel' : '🛡️ Sin sellos falsos'}
              </span>
            )}
          </div>
        </div>

        {/* Info + Guided Customization Actions */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5 w-full">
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
              <div className="p-2 rounded-lg bg-black/45 border border-white/10 text-[10.5px] text-slate-300 leading-snug">
                <span className="text-cyan-400 font-mono font-bold">Personalizable: </span>
                <span className="text-slate-200">{hintText}</span>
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
              onClick={() => onTryExample(command, hintText)}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-brand-primary hover:brightness-110 text-black font-mono text-[10.5px] font-black flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-md shadow-cyan-500/20"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Usar esta referencia</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
