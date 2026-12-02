import React, { useMemo, useState } from 'react';
import {
  Presentation,
  FileText,
  BookOpen,
  Sticker,
  QrCode,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Download,
  Upload,
  Palette,
  Users,
  Target,
  Briefcase,
  Wand2,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import type { ProjectContext } from '../types';
import {
  BrandPackInput,
  buildDefaultBrandPackFromProject,
  downloadBrandPresentationPptx,
  downloadDossierAndScriptMd,
  openBrandPresentationPdf,
  openDiptychBrochurePdf,
  openIdentityManualPdf,
  openPromotionalFlyerPdf,
  openStickerSheetPdf,
  trimToMaxWords,
  validate6x6Compliance,
} from '../services/brandPackSuiteExporter';

interface BrandPackSuitePanelProps {
  projectsList: ProjectContext[];
  activeBrand?: ProjectContext | null;
  ownerName?: string;
  onNotify?: (msg: string) => void;
}

type DeliverableMode = 'manual' | 'pptx' | 'slides_pdf' | 'diptych' | 'flyer' | 'stickers' | 'dossier';

const FONT_DISPLAY_OPTIONS = [
  'Playfair Display',
  'Cormorant Garamond',
  'Cinzel',
  'Lora',
  'Merriweather',
];

const FONT_BODY_OPTIONS = [
  'Montserrat',
  'Inter',
  'Poppins',
  'Lato',
  'DM Sans',
];

const DELIVERABLE_CARDS: Array<{
  id: DeliverableMode;
  step: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}> = [
  {
    id: 'manual',
    step: 'Paso 1 · Identidad',
    title: 'Manual de Identidad (1 Pág)',
    subtitle: 'Logo oficial único, paleta HEX/RGB/CMYK y tipografías',
    icon: BookOpen,
    accent: 'text-purple-400 border-purple-400/35 hover:border-purple-400',
  },
  {
    id: 'pptx',
    step: 'Paso 2 · Exposición',
    title: 'Presentación PowerPoint (.pptx)',
    subtitle: '7 Diapositivas 16:9 editables · Regla 6×6 verificada',
    icon: Presentation,
    accent: 'text-amber-400 border-amber-400/40 hover:border-amber-300',
  },
  {
    id: 'slides_pdf',
    step: 'Paso 2B · Proyección',
    title: 'Presentación PDF (16:9)',
    subtitle: '7 Diapositivas listas para proyectar o enviar',
    icon: Presentation,
    accent: 'text-cyan-400 border-cyan-400/35 hover:border-cyan-400',
  },
  {
    id: 'diptych',
    step: 'Paso 3 · Material POP',
    title: 'Folleto Díptico + QR',
    subtitle: 'Doble cara imprimible con enlace QR escaneable',
    icon: QrCode,
    accent: 'text-emerald-400 border-emerald-400/35 hover:border-emerald-400',
  },
  {
    id: 'flyer',
    step: 'Paso 4 · Promoción',
    title: 'Volante Promocional + QR',
    subtitle: 'Carta vertical con foto de muestra y QR directo',
    icon: FileText,
    accent: 'text-rose-400 border-rose-400/35 hover:border-rose-400',
  },
  {
    id: 'stickers',
    step: 'Paso 5 · Empaque',
    title: 'Planilla 12 Stickers',
    subtitle: 'Sellos circulares troquelados con tu Logo Oficial Único',
    icon: Sticker,
    accent: 'text-amber-300 border-amber-300/35 hover:border-amber-300',
  },
  {
    id: 'dossier',
    step: 'Paso 6 · Guión',
    title: 'Dossier & Guión de Exposición',
    subtitle: 'Texto completo y guión por diapositiva (.md)',
    icon: FileText,
    accent: 'text-indigo-400 border-indigo-400/35 hover:border-indigo-400',
  },
];

export default function BrandPackSuitePanel({
  projectsList,
  activeBrand,
  ownerName,
  onNotify,
}: BrandPackSuitePanelProps) {
  const initialBrand = activeBrand || projectsList[0] || null;
  const [selectedBrandId, setSelectedBrandId] = useState<string>(initialBrand?.id || '');
  const [selectedPiece, setSelectedPiece] = useState<DeliverableMode>('manual');
  const [pack, setPack] = useState<BrandPackInput>(() =>
    buildDefaultBrandPackFromProject(initialBrand, ownerName),
  );
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const validation = useMemo(() => validate6x6Compliance(pack), [pack]);

  const notify = (msg: string) => {
    if (onNotify) onNotify(msg);
  };

  const handleSelectProject = (projectId: string) => {
    setSelectedBrandId(projectId);
    const found = projectsList.find((p) => p.id === projectId) || null;
    setPack(buildDefaultBrandPackFromProject(found, ownerName));
    setErrorMsg(null);
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'logoUrl' | 'productPhotoUrl',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      setPack((prev) => ({ ...prev, [field]: result }));
    };
    reader.readAsDataURL(file);
  };

  const handleAutoTrim6x6 = () => {
    setPack((prev) => ({
      ...prev,
      missionPoints: prev.missionPoints.slice(0, 3).map((b) => trimToMaxWords(b, 6)),
      visionPoints: prev.visionPoints.slice(0, 3).map((b) => trimToMaxWords(b, 6)),
      generalObjective: trimToMaxWords(prev.generalObjective, 6),
      specificObjectives: prev.specificObjectives.slice(0, 5).map((b) => trimToMaxWords(b, 6)),
      orgChart: prev.orgChart.slice(0, 6).map((n) => ({ ...n, role: trimToMaxWords(n.role, 6) })),
      marketingMixPoints: prev.marketingMixPoints.slice(0, 6).map((b) => trimToMaxWords(b, 6)),
      sampleClosingPoints: prev.sampleClosingPoints.slice(0, 6).map((b) => trimToMaxWords(b, 6)),
    }));
    notify('✓ Todas las viñetas ajustadas automáticamente a máximo 6 palabras.');
  };

  const handleGenerateSelected = async () => {
    setBusyAction(selectedPiece);
    setErrorMsg(null);
    try {
      if (selectedPiece === 'manual') {
        await openIdentityManualPdf(pack);
        notify('✓ Manual de Identidad Visual de 1 página listo.');
      } else if (selectedPiece === 'pptx') {
        await downloadBrandPresentationPptx(pack);
        notify('✓ PowerPoint (.pptx) de 7 diapositivas 6×6 descargado.');
      } else if (selectedPiece === 'slides_pdf') {
        await openBrandPresentationPdf(pack);
        notify('✓ Presentación PDF 16:9 abierta para guardar/imprimir.');
      } else if (selectedPiece === 'diptych') {
        await openDiptychBrochurePdf(pack);
        notify('✓ Folleto Díptico con QR listo.');
      } else if (selectedPiece === 'flyer') {
        await openPromotionalFlyerPdf(pack);
        notify('✓ Volante Promocional con QR listo.');
      } else if (selectedPiece === 'stickers') {
        await openStickerSheetPdf(pack);
        notify('✓ Planilla de 12 Stickers circulares lista.');
      } else if (selectedPiece === 'dossier') {
        downloadDossierAndScriptMd(pack);
        notify('✓ Dossier Estratégico & Guión descargado (.md).');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Ocurrió un error al generar el entregable.');
    } finally {
      setBusyAction(null);
    }
  };

  const updateListField = (
    field:
      | 'missionPoints'
      | 'visionPoints'
      | 'specificObjectives'
      | 'marketingMixPoints'
      | 'sampleClosingPoints'
      | 'brochureHighlights',
    index: number,
    value: string,
  ) => {
    setPack((prev) => {
      const copy = [...prev[field]];
      copy[index] = value;
      return { ...prev, [field]: copy };
    });
  };

  const needsStrategyFields =
    selectedPiece === 'pptx' || selectedPiece === 'slides_pdf' || selectedPiece === 'dossier';
  const needsQrAndHighlights = selectedPiece === 'diptych' || selectedPiece === 'flyer';
  const currentCard = DELIVERABLE_CARDS.find((c) => c.id === selectedPiece)!;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 text-left">
      {/* HEADER */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/25 bg-gradient-to-br from-[#12101a] via-[#0b0a12] to-[#08080e] p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              Entregables Bajo Demanda · Paso a Paso
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-black text-white tracking-tight">
              Solicita cada pieza a medida que desarrollas tu marca
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              No necesitas llenar todo de una vez: elige únicamente el entregable que necesitas
              en esta etapa de tu identidad gráfica, ajusta sus datos y descárgalo al instante.
            </p>
          </div>

          {projectsList.length > 0 && (
            <div className="flex flex-col gap-1.5 min-w-[260px]">
              <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-amber-400" />
                Marca activa desde Bóveda:
              </label>
              <select
                value={selectedBrandId}
                onChange={(e) => handleSelectProject(e.target.value)}
                className="bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-amber-400 outline-none"
              >
                {projectsList.map((proj) => (
                  <option key={proj.id} value={proj.id}>
                    {proj.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* SELECTOR DE PIEZA BAJO DEMANDA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {DELIVERABLE_CARDS.map((card) => {
          const Icon = card.icon;
          const isSelected = selectedPiece === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setSelectedPiece(card.id)}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-amber-500/15 border-amber-400 shadow-lg shadow-amber-500/10 scale-[1.01]'
                  : `bg-white/[0.03] border-white/10 hover:bg-white/[0.06] ${card.accent}`
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  {card.step}
                </span>
                <Icon className={`w-4 h-4 ${isSelected ? 'text-amber-300' : 'text-slate-300'}`} />
              </div>
              <div className="text-sm font-bold text-white">{card.title}</div>
              <div className="text-[11px] text-slate-400 mt-1 leading-snug">{card.subtitle}</div>
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* BARRA DE ACCIÓN DE LA PIEZA SELECCIONADA */}
      <div className="rounded-2xl border border-amber-400/30 bg-gradient-to-r from-[#171322] to-[#0f111b] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-amber-300">
            Pieza seleccionada ({currentCard.step})
          </div>
          <div className="text-lg font-bold text-white">{currentCard.title}</div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {needsStrategyFields && (
            <div
              className={`px-3.5 py-2 rounded-xl border flex items-center gap-2 text-xs font-semibold ${
                validation.allValid
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
              }`}
            >
              {validation.allValid ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-400" />
              )}
              <span>6×6: {validation.slides.filter((s) => s.isValid).length}/7</span>
              {!validation.allValid && (
                <button
                  type="button"
                  onClick={handleAutoTrim6x6}
                  className="ml-1 underline text-amber-300 hover:text-white cursor-pointer flex items-center gap-1"
                >
                  <Wand2 className="w-3 h-3" /> Ajustar
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={handleGenerateSelected}
            className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-xl"
          >
            {busyAction === selectedPiece ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            Generar {currentCard.title}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* CAMPOS CONTEXTUALES SOLO PARA LA PIEZA ELEGIDA */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* BASE VISUAL (SIEMPRE VISIBLE) */}
        <div className="rounded-2xl border border-white/10 bg-[#0d0f18] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-300 uppercase tracking-wider">
            <Palette className="w-4 h-4" />
            Datos Base de Identidad
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-slate-400 font-semibold">Nombre de la Marca</label>
              <input
                value={pack.brandName}
                onChange={(e) => setPack({ ...pack, brandName: e.target.value })}
                className="mt-1 w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 font-semibold">Eslogan Oficial</label>
              <input
                value={pack.tagline}
                onChange={(e) => setPack({ ...pack, tagline: e.target.value })}
                className="mt-1 w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 font-semibold">Nicho / Categoría</label>
              <input
                value={pack.niche}
                onChange={(e) => setPack({ ...pack, niche: e.target.value })}
                className="mt-1 w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 font-semibold">Fecha de Exposición</label>
              <input
                value={pack.presentationDate}
                onChange={(e) => setPack({ ...pack, presentationDate: e.target.value })}
                className="mt-1 w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
              />
            </div>
          </div>

          {needsQrAndHighlights && (
            <div>
              <label className="text-[11px] text-slate-400 font-semibold">
                Enlace del Código QR (WhatsApp, Catálogo o Web)
              </label>
              <input
                value={pack.qrTargetUrl}
                onChange={(e) => setPack({ ...pack, qrTargetUrl: e.target.value })}
                placeholder="https://wa.me/584220596313"
                className="mt-1 w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
              />
            </div>
          )}

          {/* LOGO & MUESTRA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2">
              <div className="text-[11px] font-semibold text-slate-300">Logotipo Oficial Único</div>
              {pack.logoUrl && (
                <img
                  src={pack.logoUrl}
                  alt="Logo"
                  className="w-20 h-20 rounded-lg object-cover border border-amber-400/40"
                />
              )}
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] text-white cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Subir Logo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, 'logoUrl')}
                />
              </label>
            </div>

            {selectedPiece !== 'stickers' && selectedPiece !== 'manual' && (
              <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2">
                <div className="text-[11px] font-semibold text-slate-300">Foto Muestra / Producto</div>
                {pack.productPhotoUrl && (
                  <img
                    src={pack.productPhotoUrl}
                    alt="Muestra"
                    className="w-20 h-20 rounded-lg object-cover border border-amber-400/40"
                  />
                )}
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] text-white cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Subir Muestra
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'productPhotoUrl')}
                  />
                </label>
              </div>
            )}
          </div>

          {/* TIPOGRAFÍAS Y PALETA */}
          {selectedPiece !== 'stickers' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-slate-400 font-semibold">Tipografía Títulos</label>
                  <select
                    value={pack.primaryFont}
                    onChange={(e) => setPack({ ...pack, primaryFont: e.target.value })}
                    className="mt-1 w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {FONT_DISPLAY_OPTIONS.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 font-semibold">Tipografía Cuerpo</label>
                  <select
                    value={pack.secondaryFont}
                    onChange={(e) => setPack({ ...pack, secondaryFont: e.target.value })}
                    className="mt-1 w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {FONT_BODY_OPTIONS.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-slate-400">Paleta Cromática (5 Colores)</div>
                <div className="grid grid-cols-5 gap-2">
                  {pack.palette.slice(0, 5).map((col, idx) => (
                    <div key={idx} className="p-2 rounded-xl bg-black/40 border border-white/10 text-center space-y-1">
                      <input
                        type="color"
                        value={col.hex}
                        onChange={(e) => {
                          const next = [...pack.palette];
                          next[idx] = { ...col, hex: e.target.value.toUpperCase() };
                          setPack({ ...pack, palette: next });
                        }}
                        className="w-full h-8 rounded cursor-pointer bg-transparent border-0"
                      />
                      <input
                        value={col.name}
                        onChange={(e) => {
                          const next = [...pack.palette];
                          next[idx] = { ...col, name: e.target.value };
                          setPack({ ...pack, palette: next });
                        }}
                        className="w-full bg-transparent text-[10px] text-white text-center outline-none border-b border-white/10"
                      />
                      <div className="text-[9px] font-mono text-slate-400">{col.hex.toUpperCase()}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* PANEL DERECHO CONTEXTUAL SEGÚN LA PIEZA SOLICITADA */}
        {needsStrategyFields && (
          <div className="rounded-2xl border border-white/10 bg-[#0d0f18] p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-cyan-300 uppercase tracking-wider">
              <Target className="w-4 h-4" />
              Contenido Estratégico (Regla 6×6)
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-300">Misión (3 viñetas, máx. 6 palabras)</div>
                {pack.missionPoints.slice(0, 3).map((m, idx) => (
                  <input
                    key={idx}
                    value={m}
                    onChange={(e) => updateListField('missionPoints', idx, e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                ))}
              </div>
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-300">Visión (3 viñetas, máx. 6 palabras)</div>
                {pack.visionPoints.slice(0, 3).map((v, idx) => (
                  <input
                    key={idx}
                    value={v}
                    onChange={(e) => updateListField('visionPoints', idx, e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-300">Objetivo General (máx. 6 palabras)</div>
              <input
                value={pack.generalObjective}
                onChange={(e) => setPack({ ...pack, generalObjective: e.target.value })}
                className="w-full bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-300">Objetivos Específicos (4 viñetas)</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {pack.specificObjectives.slice(0, 4).map((o, idx) => (
                  <input
                    key={idx}
                    value={o}
                    onChange={(e) => updateListField('specificObjectives', idx, e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs font-bold text-purple-300 uppercase tracking-wider">
                <Users className="w-3.5 h-3.5" />
                Organigrama del Equipo (6 Áreas)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {pack.orgChart.slice(0, 6).map((node, idx) => (
                  <div key={idx} className="flex gap-1.5">
                    <input
                      value={node.role}
                      placeholder="Cargo"
                      onChange={(e) => {
                        const next = [...pack.orgChart];
                        next[idx] = { ...node, role: e.target.value };
                        setPack({ ...pack, orgChart: next });
                      }}
                      className="flex-1 bg-black/50 border border-white/10 rounded-lg px-2 py-1.5 text-[11px] text-white"
                    />
                    <input
                      value={node.member || ''}
                      placeholder="Nombre"
                      onChange={(e) => {
                        const next = [...pack.orgChart];
                        next[idx] = { ...node, member: e.target.value };
                        setPack({ ...pack, orgChart: next });
                      }}
                      className="w-28 bg-black/50 border border-white/10 rounded-lg px-2 py-1.5 text-[11px] text-amber-200"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {needsQrAndHighlights && (
          <div className="rounded-2xl border border-white/10 bg-[#0d0f18] p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-300 uppercase tracking-wider">
              <QrCode className="w-4 h-4" />
              Puntos Destacados para Material POP
            </div>
            <p className="text-xs text-slate-400">
              Estos 4 puntos aparecerán en tu {selectedPiece === 'diptych' ? 'Folleto Díptico' : 'Volante Promocional'} junto al código QR generado automáticamente.
            </p>
            <div className="space-y-2.5">
              {pack.brochureHighlights.slice(0, 4).map((h, idx) => (
                <div key={idx}>
                  <label className="text-[10px] text-slate-400 font-mono">Punto 0{idx + 1}</label>
                  <input
                    value={h}
                    onChange={(e) => updateListField('brochureHighlights', idx, e.target.value)}
                    className="mt-1 w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {(selectedPiece === 'manual' || selectedPiece === 'stickers') && (
          <div className="rounded-2xl border border-white/10 bg-[#0d0f18] p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-purple-300 uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                {selectedPiece === 'manual'
                  ? 'Especificaciones del Manual de 1 Página'
                  : 'Especificaciones de la Planilla de Stickers'}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {selectedPiece === 'manual'
                  ? 'Genera una lámina editorial limpia de 1 página con tu Logotipo Oficial Único (sin duplicados), normas de uso, códigos HEX / RGB / CMYK y muestra tipográfica.'
                  : 'Genera una planilla Carta lista para imprimir con 12 stickers circulares troquelados usando exclusivamente tu Logotipo Oficial Único.'}
              </p>
              <div>
                <label className="text-[11px] text-slate-400 font-semibold">Audiencia Objetivo (Manual)</label>
                <input
                  value={pack.audience}
                  onChange={(e) => setPack({ ...pack, audience: e.target.value })}
                  className="mt-1 w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/25 text-xs text-amber-200">
              Tip: Cuando estés listo para la siguiente etapa, selecciona cualquier otra pieza arriba (Presentación, Folleto, Volante o Guión) sin perder tus datos.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
