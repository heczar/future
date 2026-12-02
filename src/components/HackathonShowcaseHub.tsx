import React, { useState } from 'react';
import {
  Cpu,
  ShieldCheck,
  Scale,
  Eye,
  Download,
  Send,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Layers,
  Terminal,
  Loader2,
  Building2,
  MessageCircle,
  Play,
  FileText,
  ArrowLeft,
} from 'lucide-react';
import {
  HACKATHON_2026_PROJECTS,
  HACKATHON_AWARDS,
  HackathonProjectShowcase,
  FUTURA_CHANNELS,
  buildPublicWhatsappUrl,
} from '../constants/futuraConfig';
import { chatWithAdvisor } from '../services/geminiService';
import { UserProfile } from '../types';
import { cn } from '../lib/utils';

interface HackathonShowcaseHubProps {
  profile?: UserProfile;
  onBackToApp?: () => void;
  onGoToAdvisory?: (initialPrompt?: string) => void;
  onGoToMemberships?: () => void;
}

export default function HackathonShowcaseHub({
  profile,
  onBackToApp,
  onGoToAdvisory,
  onGoToMemberships,
}: HackathonShowcaseHubProps) {
  const [selectedId, setSelectedId] = useState<HackathonProjectShowcase['id']>('vigia_vial');
  const activeProject = HACKATHON_2026_PROJECTS.find((p) => p.id === selectedId) || HACKATHON_2026_PROJECTS[0];

  // Probador en vivo
  const [demoInput, setDemoInput] = useState(activeProject.demoPresetPrompt);
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoResult, setDemoResult] = useState<string | null>(null);

  // Configurador de Sistema a Medida
  const [companyName, setCompanyName] = useState('');
  const [sector, setSector] = useState('');
  const [contactPhone, setContactPhone] = useState(profile?.phone || '');
  const [requirements, setRequirements] = useState('');
  const [submittingLead, setSubmittingLead] = useState(false);
  const [leadSentMsg, setLeadSentMsg] = useState<string | null>(null);

  const handleSelectProject = (proj: HackathonProjectShowcase) => {
    setSelectedId(proj.id);
    setDemoInput(proj.demoPresetPrompt);
    setDemoResult(null);
  };

  const handleRunLiveDemo = async () => {
    if (!demoInput.trim() || demoLoading) return;
    setDemoLoading(true);
    setDemoResult(null);
    try {
      const prompt = `Eres el Arquitecto de Soluciones IA de FUTURA (Hackatón Venezuela Innova 2026). El prospecto está probando la muestra "${activeProject.name}" (${activeProject.category}).
Analiza su caso en máximo 4 puntos concretos:
1) Qué módulo exacto del sistema "${activeProject.name}" resuelve su necesidad,
2) Qué entregables auditables recibe (JSON/CSV/Dashboard/WhatsApp),
3) Cómo se despliega (Cloud Vercel / Servidor On-Premise / FastAPI Docker en 14 días),
4) Invitación clara a solicitar su propuesta a medida.

Caso del prospecto: ${demoInput.trim()}`;

      const reply = await chatWithAdvisor(
        prompt,
        [],
        `DEMO_HACKATHON_${activeProject.id.toUpperCase()}`,
        undefined,
        'advisor',
        'logos',
        companyName || 'Proyecto B2B',
        profile?.credits ?? 0,
        Boolean(profile?.roles?.includes('Administrador Principal')),
        profile?.activePlan || 'free'
      );
      setDemoResult(reply);
    } catch (err: any) {
      setDemoResult(`No se pudo completar la simulación en vivo (${err?.message || 'error de red'}). Puedes descargar el dossier técnico oficial o solicitar tu evaluación directa por WhatsApp.`);
    } finally {
      setDemoLoading(false);
    }
  };

  const handleRequestCustomSystem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !requirements.trim()) return;
    setSubmittingLead(true);
    setLeadSentMsg(null);

    const summaryText =
      `[SOLICITUD SISTEMA A MEDIDA · HACKATHON 2026]\n` +
      `Base elegida: ${activeProject.name} (${activeProject.retoLabel})\n` +
      `Empresa/Proyecto: ${companyName.trim()}\n` +
      `Rubro: ${sector.trim() || 'Por definir'}\n` +
      `Teléfono: ${contactPhone.trim() || 'No indicado'}\n` +
      `Requerimiento: ${requirements.trim()}`;

    try {
      await fetch('/api/support/tickets?action=send_message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: profile?.id || `lead_${Date.now()}`,
          userEmail: profile?.email || 'lead_hackathon@futura.com.ve',
          userName: `${companyName.trim()} (${profile?.name || 'Prospecto B2B'})`,
          text: summaryText,
          category: 'tecnico',
        }),
      }).catch(() => null);

      setLeadSentMsg('Solicitud registrada en la Consola de Operaciones de FUTURA. Abriendo canal directo por WhatsApp...');
      const waUrl = buildPublicWhatsappUrl(
        `Hola FUTURA 👋 Vengo de la sección *Muestras Hackathon Venezuela Innova 2026*.\n\n` +
          `Quiero desarrollar un sistema a medida basado en *${activeProject.name}*:\n` +
          `🏢 *Empresa:* ${companyName.trim()}\n` +
          `🏭 *Rubro:* ${sector.trim() || 'Por definir'}\n` +
          `📱 *Teléfono:* ${contactPhone.trim() || 'Web'}\n` +
          `📋 *Necesidad:* ${requirements.trim()}`
      );
      window.open(waUrl, '_blank');
    } finally {
      setSubmittingLead(false);
    }
  };

  const accentBadge = (color: HackathonProjectShowcase['accentColor']) => {
    if (color === 'amber') return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
    if (color === 'emerald') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
    return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35';
  };

  const renderIcon = (id: HackathonProjectShowcase['id']) => {
    if (id === 'vigia_vial') return <Eye className="w-5 h-5 text-amber-400" />;
    if (id === 'docuscan') return <ShieldCheck className="w-5 h-5 text-emerald-400" />;
    return <Scale className="w-5 h-5 text-cyan-400" />;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 text-left pb-10">
      {/* Header */}
      <div className="p-4 sm:p-6 rounded-3xl bg-gradient-to-br from-[#0b1020] via-[#0d111b] to-[#080a10] border border-cyan-500/25 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div className="space-y-2 max-w-3xl min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {onBackToApp && (
                <button
                  type="button"
                  onClick={onBackToApp}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono text-slate-300 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Volver al Hub</span>
                </button>
              )}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-[10.5px] font-mono font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                Muestras Hackathon Venezuela Innova 2026
              </span>
              {HACKATHON_AWARDS.map((award) => (
                <span
                  key={award.category}
                  className={cn(
                    'inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10.5px] font-mono font-bold',
                    award.accent === 'emerald'
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                      : 'bg-violet-500/15 border-violet-400/40 text-violet-300'
                  )}
                >
                  🏆 {award.rank} · {award.category}
                </span>
              ))}
            </div>
            <h1 className="text-xl sm:text-3xl font-display font-black text-white tracking-tight">
              Sistemas Reales de IA · Listos para Adaptarse a tu Empresa
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Explora los 3 sistemas desarrollados bajo estándar SDD (<em>Specification-Driven Development</em>): visión artificial, auditoría documental y asistentes RAG verificables. Descarga sus dossiers técnicos, prueba una evaluación en vivo o solicita tu desarrollo a medida en 14 días.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 min-w-0">
            {onGoToAdvisory && (
              <button
                type="button"
                onClick={() =>
                  onGoToAdvisory(
                    'Quiero asesoría estratégica para integrar el Sistema SPE junto a un sistema IA a medida para mi empresa.'
                  )
                }
                className="px-3.5 py-2 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/40 text-violet-200 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Abrir Hub SPE</span>
              </button>
            )}
            {onGoToMemberships && (
              <button
                type="button"
                onClick={onGoToMemberships}
                className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>Ver Membresías</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Selector de los 3 Sistemas del Hackathon */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {HACKATHON_2026_PROJECTS.map((proj) => {
          const active = proj.id === selectedId;
          return (
            <button
              key={proj.id}
              type="button"
              onClick={() => handleSelectProject(proj)}
              className={cn(
                'text-left p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3',
                active
                  ? 'bg-[#111728] border-cyan-400/60 shadow-[0_0_28px_rgba(6,182,212,0.18)]'
                  : 'bg-[#0b0e17] border-white/10 hover:border-white/25 hover:bg-[#0f1320]'
              )}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className={cn('px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border', accentBadge(proj.accentColor))}>
                    {proj.retoLabel}
                  </span>
                  {renderIcon(proj.id)}
                </div>
                <h2 className="text-lg font-display font-black text-white">{proj.name}</h2>
                <p className="text-xs text-slate-300 leading-relaxed">{proj.tagline}</p>
              </div>
              <div className="text-[11px] font-mono text-cyan-300 flex items-center gap-1.5 pt-2 border-t border-white/5">
                <span>{active ? '● Seleccionado · Ver detalles y probar' : 'Explorar arquitectura y demo →'}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Panel Detallado + Demo en Vivo + Solicitud a Medida */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Columna Izquierda: Arquitectura, Métricas y Probador en Vivo */}
        <div className="lg:col-span-7 space-y-5">
          <div className="p-6 rounded-3xl bg-[#0b0e17] border border-white/10 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider">{activeProject.category}</div>
                <h3 className="text-2xl font-display font-black text-white mt-0.5">{activeProject.name}</h3>
              </div>
              <a
                href={activeProject.dossierPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-xs font-mono font-bold inline-flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Dossier Técnico PDF</span>
              </a>
            </div>

            {/* Métricas verificadas */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {activeProject.metrics.map((m) => (
                <div key={m.label} className="p-3 rounded-xl bg-black/40 border border-white/10">
                  <div className="text-base font-mono font-black text-white">{m.value}</div>
                  <div className="text-[11px] text-slate-400">{m.label}</div>
                </div>
              ))}
            </div>

            {/* Capacidades & Aplicaciones */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2">
                <div className="text-xs font-mono font-bold text-slate-200 uppercase flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Capacidades del Motor</span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {activeProject.capabilities.map((cap, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2">
                <div className="text-xs font-mono font-bold text-slate-200 uppercase flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>Aplicaciones en Empresas</span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {activeProject.customBusinessApps.map((appItem, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <ArrowRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{appItem}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Probador interactivo en vivo */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-950/30 to-indigo-950/20 border border-cyan-500/30 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-mono font-bold text-cyan-300 uppercase flex items-center gap-2">
                  <Terminal className="w-4 h-4" />
                  <span>Simulador Interactivo · ¿Cómo se aplicaría en tu negocio?</span>
                </div>
              </div>
              <textarea
                rows={3}
                value={demoInput}
                onChange={(e) => setDemoInput(e.target.value)}
                className="w-full rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 outline-none"
                placeholder="Describe brevemente tu empresa y qué proceso quieres automatizar..."
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400 font-mono">
                  Arquitectura base: <code>{activeProject.repoName}</code> + SDD
                </span>
                <button
                  type="button"
                  onClick={handleRunLiveDemo}
                  disabled={demoLoading || !demoInput.trim()}
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
                >
                  {demoLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{demoLoading ? 'Analizando caso...' : 'Evaluar Caso en Vivo'}</span>
                </button>
              </div>
              {demoResult && (
                <div className="p-4 rounded-xl bg-black/70 border border-cyan-400/30 text-xs sm:text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {demoResult}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Columna Derecha: Solicitud de Desarrollo a Medida */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleRequestCustomSystem}
            className="p-6 rounded-3xl bg-[#0b0e17] border border-emerald-500/30 space-y-4 shadow-xl"
          >
            <div className="space-y-1">
              <div className="text-[11px] font-mono font-bold text-emerald-400 uppercase">
                Ingeniería a Medida · Despliegue en 14 días
              </div>
              <h3 className="text-xl font-display font-black text-white">
                Solicitar Sistema Basado en {activeProject.name}
              </h3>
              <p className="text-xs text-slate-400">
                Envía tu requerimiento técnico directo a la Consola de Operaciones de FUTURA y coordina con {FUTURA_CHANNELS.publicWhatsappDisplay}.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-mono text-slate-300 block mb-1">Empresa o Proyecto *</label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Ej: Clínica Santa María / Distribuidora Oriente"
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-300 block mb-1">Rubro / Sector</label>
                  <input
                    type="text"
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    placeholder="Salud, Logística, Legal, Retail..."
                    className="w-full rounded-xl bg-black/50 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-300 block mb-1">WhatsApp de contacto</label>
                  <input
                    type="text"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+58 412..."
                    className="w-full rounded-xl bg-black/50 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-300 block mb-1">¿Qué problema operativo deseas resolver? *</label>
                <textarea
                  rows={4}
                  required
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Ej: Necesito validar comprobantes y facturas en PDF automáticamente y consultar nuestras políticas por WhatsApp..."
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            {leadSentMsg && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-200">
                {leadSentMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submittingLead}
              className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              {submittingLead ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Registrar Solicitud y Abrir WhatsApp</span>
            </button>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400 font-mono">
              <span>WhatsApp: {FUTURA_CHANNELS.publicWhatsappDisplay}</span>
              <a
                href="/downloads/DOSSIER_EJECUTIVO_FUTURA_SOLUCIONES_TECNOLOGICAS.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 hover:underline inline-flex items-center gap-1"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Dossier B2B</span>
              </a>
            </div>
          </form>

          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
            <div className="text-xs font-mono font-bold text-white uppercase flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              <span>Integración con el Sistema SPE (5 Fases)</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              ¿Primero quieres construir la identidad, copys y embudo comercial de tu empresa antes de automatizarla? Ejecuta las <strong>5 Fases del SPE en vivo</strong> desde el Hub de Atención.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
