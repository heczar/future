import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  X, 
  RotateCw, 
  FlipHorizontal, 
  FlipVertical, 
  Sliders, 
  Download, 
  Check, 
  Sparkles, 
  Sun, 
  Contrast, 
  Droplet, 
  Undo,
  Crop
} from 'lucide-react';
import { cn } from '../lib/utils';

export interface QuickImageEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  assetTitle?: string;
  onSave?: (editedDataUrl: string) => void;
}

interface ImageAdjustments {
  brightness: number;
  contrast: number;
  saturation: number;
  warmth: number;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  filterPreset: 'normal' | 'vibrant' | 'bw' | 'cinema' | 'gold' | 'cyber';
  aspectRatio: 'original' | '1:1' | '4:5' | '16:9' | '9:16';
}

const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  warmth: 0,
  rotation: 0,
  flipH: false,
  flipV: false,
  filterPreset: 'normal',
  aspectRatio: 'original'
};

export default function QuickImageEditorModal({
  isOpen,
  onClose,
  imageUrl,
  assetTitle = 'Activo Creativo',
  onSave
}: QuickImageEditorModalProps) {
  const [adjustments, setAdjustments] = useState<ImageAdjustments>(DEFAULT_ADJUSTMENTS);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'adjust' | 'filters' | 'crop'>('adjust');
  const [imageLoaded, setImageLoaded] = useState(false);
  const sourceImageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!isOpen || !imageUrl) return;

    setAdjustments(DEFAULT_ADJUSTMENTS);
    setImageLoaded(false);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      sourceImageRef.current = img;
      setImageLoaded(true);
    };
    img.onerror = () => {
      console.error('Error loading image in editor');
      setImageLoaded(false);
    };
    img.src = imageUrl;
  }, [isOpen, imageUrl]);

  const renderCanvas = useCallback(() => {
    const img = sourceImageRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas || !imageLoaded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let srcW = img.naturalWidth || img.width;
    let srcH = img.naturalHeight || img.height;

    let targetW = srcW;
    let targetH = srcH;

    if (adjustments.aspectRatio === '1:1') {
      const minDim = Math.min(srcW, srcH);
      targetW = minDim;
      targetH = minDim;
    } else if (adjustments.aspectRatio === '4:5') {
      targetW = srcW;
      targetH = Math.round(srcW * 1.25);
      if (targetH > srcH) {
        targetH = srcH;
        targetW = Math.round(srcH * 0.8);
      }
    } else if (adjustments.aspectRatio === '16:9') {
      targetW = srcW;
      targetH = Math.round(srcW * (9 / 16));
      if (targetH > srcH) {
        targetH = srcH;
        targetW = Math.round(srcH * (16 / 9));
      }
    } else if (adjustments.aspectRatio === '9:16') {
      targetW = Math.round(srcH * (9 / 16));
      targetH = srcH;
      if (targetW > srcW) {
        targetW = srcW;
        targetH = Math.round(srcW * (16 / 9));
      }
    }

    const isRotatedQuarter = adjustments.rotation === 90 || adjustments.rotation === 270;
    canvas.width = isRotatedQuarter ? targetH : targetW;
    canvas.height = isRotatedQuarter ? targetW : targetH;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();

    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((adjustments.rotation * Math.PI) / 180);
    ctx.scale(adjustments.flipH ? -1 : 1, adjustments.flipV ? -1 : 1);

    const bVal = 100 + adjustments.brightness;
    const cVal = 100 + adjustments.contrast;
    let sVal = 100 + adjustments.saturation;
    let sepiaVal = 0;
    let hueVal = adjustments.warmth * 0.3;

    if (adjustments.filterPreset === 'bw') {
      sVal = 0;
    } else if (adjustments.filterPreset === 'vibrant') {
      sVal = Math.round(sVal * 1.35);
    } else if (adjustments.filterPreset === 'cinema') {
      sepiaVal = 25;
      hueVal -= 10;
    } else if (adjustments.filterPreset === 'gold') {
      sepiaVal = 40;
      hueVal += 15;
    } else if (adjustments.filterPreset === 'cyber') {
      hueVal += 180;
      sVal = Math.round(sVal * 1.2);
    }

    ctx.filter = `brightness(${bVal}%) contrast(${cVal}%) saturate(${sVal}%) sepia(${sepiaVal}%) hue-rotate(${hueVal}deg)`;

    const drawW = targetW;
    const drawH = targetH;
    ctx.drawImage(
      img,
      (srcW - targetW) / 2,
      (srcH - targetH) / 2,
      targetW,
      targetH,
      -drawW / 2,
      -drawH / 2,
      drawW,
      drawH
    );

    ctx.restore();
  }, [adjustments, imageLoaded]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  if (!isOpen) return null;

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setIsProcessing(true);

    try {
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      link.download = `FUTURA-Editado-${Date.now()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error exportando imagen:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveAndApply = () => {
    const canvas = canvasRef.current;
    if (!canvas || !onSave) return;
    setIsProcessing(true);

    try {
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      onSave(dataUrl);
      onClose();
    } catch (err) {
      console.error('Error guardando imagen editada:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="w-full max-w-5xl h-[92vh] max-h-[850px] bg-[#090a0f] border border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        
        {/* HEADER */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-black/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Editor Gráfico Integrado FUTURA
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  HD Canvas
                </span>
              </h3>
              <p className="text-[11px] text-slate-400 font-mono truncate max-w-md">
                {assetTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setAdjustments(DEFAULT_ADJUSTMENTS)}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[11px] font-mono text-slate-300 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
              title="Restablecer ajustes"
            >
              <Undo className="w-3.5 h-3.5" />
              Restablecer
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* WORKSPACE BODY */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          
          {/* PREVIEW CANVAS */}
          <div className="lg:col-span-8 bg-[#040406] flex items-center justify-center p-4 sm:p-6 overflow-hidden relative">
            <div className="relative max-w-full max-h-full flex items-center justify-center shadow-2xl rounded-2xl overflow-hidden border border-white/5 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]">
              <canvas
                ref={canvasRef}
                className="max-w-full max-h-[60vh] object-contain rounded-xl"
              />
              {!imageLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-slate-400 font-mono text-xs">
                  Cargando resolución nativa...
                </div>
              )}
            </div>

            {/* QUICK ROTATE BAR OVER CANVAS */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/80 backdrop-blur-lg border border-white/15 px-3 py-1.5 rounded-2xl shadow-xl">
              <button
                onClick={() => setAdjustments(prev => ({ ...prev, rotation: (prev.rotation + 90) % 360 }))}
                className="p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-amber-300 transition-all cursor-pointer"
                title="Girar 90°"
              >
                <RotateCw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setAdjustments(prev => ({ ...prev, flipH: !prev.flipH }))}
                className="p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-amber-300 transition-all cursor-pointer"
                title="Voltear horizontal"
              >
                <FlipHorizontal className="w-4 h-4" />
              </button>
              <button
                onClick={() => setAdjustments(prev => ({ ...prev, flipV: !prev.flipV }))}
                className="p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-amber-300 transition-all cursor-pointer"
                title="Voltear vertical"
              >
                <FlipVertical className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* CONTROLS SIDEBAR */}
          <div className="lg:col-span-4 bg-[#090a0f] border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col justify-between overflow-y-auto">
            
            <div className="p-5 space-y-6">
              
              {/* TABS */}
              <div className="grid grid-cols-3 gap-1 bg-black/50 p-1 rounded-2xl border border-white/10">
                {[
                  { id: 'adjust', label: 'Ajustes', icon: Sliders },
                  { id: 'filters', label: 'Estilos', icon: Sparkles },
                  { id: 'crop', label: 'Formato', icon: Crop },
                ].map(t => {
                  const Icon = t.icon;
                  const isActive = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveTab(t.id as any)}
                      className={cn(
                        "py-2 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer",
                        isActive 
                          ? "bg-amber-500/20 border border-amber-500/50 text-amber-300 shadow-sm"
                          : "text-slate-400 hover:text-white"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* TAB: AJUSTES */}
              {activeTab === 'adjust' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-slate-300 flex items-center gap-1.5">
                        <Sun className="w-3.5 h-3.5 text-amber-400" /> Brillo
                      </span>
                      <span className="text-slate-400">{adjustments.brightness > 0 ? `+${adjustments.brightness}` : adjustments.brightness}</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={adjustments.brightness}
                      onChange={(e) => setAdjustments(prev => ({ ...prev, brightness: parseInt(e.target.value) }))}
                      className="w-full accent-amber-400 bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-slate-300 flex items-center gap-1.5">
                        <Contrast className="w-3.5 h-3.5 text-cyan-400" /> Contraste
                      </span>
                      <span className="text-slate-400">{adjustments.contrast > 0 ? `+${adjustments.contrast}` : adjustments.contrast}</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={adjustments.contrast}
                      onChange={(e) => setAdjustments(prev => ({ ...prev, contrast: parseInt(e.target.value) }))}
                      className="w-full accent-cyan-400 bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-slate-300 flex items-center gap-1.5">
                        <Droplet className="w-3.5 h-3.5 text-pink-400" /> Saturación
                      </span>
                      <span className="text-slate-400">{adjustments.saturation > 0 ? `+${adjustments.saturation}` : adjustments.saturation}</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={adjustments.saturation}
                      onChange={(e) => setAdjustments(prev => ({ ...prev, saturation: parseInt(e.target.value) }))}
                      className="w-full accent-pink-400 bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-slate-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Temperatura
                      </span>
                      <span className="text-slate-400">{adjustments.warmth > 0 ? `+${adjustments.warmth}` : adjustments.warmth}</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={adjustments.warmth}
                      onChange={(e) => setAdjustments(prev => ({ ...prev, warmth: parseInt(e.target.value) }))}
                      className="w-full accent-emerald-400 bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {/* TAB: FILTROS */}
              {activeTab === 'filters' && (
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: 'normal', name: 'Original', desc: 'Sin alteraciones' },
                    { id: 'vibrant', name: 'Vibrante', desc: 'Colores vivos de alto impacto' },
                    { id: 'bw', name: 'B&W Elite', desc: 'Monocromo de alto contraste' },
                    { id: 'cinema', name: 'Cinemático', desc: 'Tono cálido editorial' },
                    { id: 'gold', name: 'Oro / Lujo', desc: 'Cálido para identidades premium' },
                    { id: 'cyber', name: 'Cyberpunk', desc: 'Tono futurista neón' },
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => setAdjustments(prev => ({ ...prev, filterPreset: f.id as any }))}
                      className={cn(
                        "p-3 rounded-2xl text-left border transition-all cursor-pointer",
                        adjustments.filterPreset === f.id
                          ? "bg-amber-500/15 border-amber-500/60 text-white"
                          : "bg-black/40 border-white/10 text-slate-400 hover:text-white hover:border-white/20"
                      )}
                    >
                      <span className="text-xs font-bold block">{f.name}</span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">{f.desc}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* TAB: CROP */}
              {activeTab === 'crop' && (
                <div className="space-y-2">
                  {[
                    { id: 'original', name: 'Formato Original', ratio: 'Sin recorte' },
                    { id: '1:1', name: 'Cuadrado 1:1', ratio: 'Logos, Avatares, Posts Instagram' },
                    { id: '4:5', name: 'Vertical Comercial 4:5', ratio: 'Flyers y promociones de feed' },
                    { id: '9:16', name: 'Vertical Completo 9:16', ratio: 'Historias, Reels, TikTok' },
                    { id: '16:9', name: 'Horizontal 16:9', ratio: 'Banners, Web headers, YouTube' },
                  ].map(c => (
                    <button
                      key={c.id}
                      onClick={() => setAdjustments(prev => ({ ...prev, aspectRatio: c.id as any }))}
                      className={cn(
                        "w-full p-3 rounded-2xl text-left border transition-all cursor-pointer flex items-center justify-between",
                        adjustments.aspectRatio === c.id
                          ? "bg-purple-500/20 border-purple-500/60 text-white"
                          : "bg-black/40 border-white/10 text-slate-400 hover:text-white hover:border-white/20"
                      )}
                    >
                      <div>
                        <span className="text-xs font-bold block">{c.name}</span>
                        <span className="text-[10px] text-slate-500 block">{c.ratio}</span>
                      </div>
                      {adjustments.aspectRatio === c.id && (
                        <Check className="w-4 h-4 text-purple-400" />
                      )}
                    </button>
                  ))}
                </div>
              )}

            </div>

            {/* ACTION FOOTER */}
            <div className="p-5 border-t border-white/10 bg-black/40 space-y-2.5">
              <button
                onClick={handleDownload}
                disabled={isProcessing}
                className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-400" />
                Descargar Imagen Editada (PNG)
              </button>

              {onSave && (
                <button
                  onClick={handleSaveAndApply}
                  disabled={isProcessing}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-mono text-xs font-black uppercase tracking-wider shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  Guardar en Mi Marca
                </button>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
