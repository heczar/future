import React, { useEffect, useRef, useState } from 'react';
import {
  Compass,
  ShieldCheck,
  FlaskConical,
  Download,
  Send,
  Sparkles,
  Play,
  Loader2,
  MessageCircle,
  MessageSquare,
  Award,
  Building2,
  BookOpen,
  Search,
  Bot,
  User,
  FileText,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import AdvisoryHub from './AdvisoryHub';
import HackathonShowcaseHub from './HackathonShowcaseHub';
import { AssetGuardLanding } from './AssetGuardLanding';
import ContestSandboxEnvironments from './ContestSandboxEnvironments';
import {
  FUTURA_CHANNELS,
  IMPLEMENTATION_14_DAYS_PHASES,
  DOWNLOADABLE_INFO_DOCS,
  DownloadableInfoDocument,
  buildPublicWhatsappUrl,
} from '../constants/futuraConfig';
import { chatWithAdvisor } from '../services/geminiService';
import { ProjectContext, UserProfile } from '../types';
import { cn } from '../lib/utils';

export type EcosystemSubTab = 'asesoria' | 'spe' | 'sandbox' | 'biblioteca' | 'hackathon' | 'assetguard';
type TopPillId = 'asesoria' | 'sandbox' | 'biblioteca' | 'suite';
type SuiteModuleId = 'spe' | 'hackathon' | 'assetguard';

interface FuturaUnifiedEcosystemHubProps {
  profile: UserProfile;
  projectsList: ProjectContext[];
  onUpdateProfile: (p: any) => void;
  setActiveTab: (tab: string) => void;
  setDashboardPrompt: (prompt: string) => void;
  setStudioInspirationPrompt?: (prompt: string) => void;
  onNavigateToStudio?: (
    mode: 'logos' | 'flyers' | 'products',
    brandId: string,
    logoUrl?: string,
    flyerData?: any,
    initialPrompt?: string
  ) => void;
  initialPrompt?: string;
  onPromptConsumed?: () => void;
  initialAdvisoryMode?: 'consultation' | 'copys';
  initialSubTab?: EcosystemSubTab;
}

interface SandboxPreset {
  id: 'spe_5f' | 'docuscan' | 'vigia_vial' | 'cenit' | 'assetguard';
  label: string;
  title: string;
  sampleInput: string;
  instantSimulation: (input: string) => string;
}

interface ConciergeMessage {
  role: 'user' | 'assistant';
  text: string;
}

const SANDBOX_PRESETS: SandboxPreset[] = [
  {
    id: 'spe_5f',
    label: 'SPE 5 Fases',
    title: 'Diagnóstico + Regla 6×6',
    sampleInput:
      'Tengo una distribuidora de repuestos automotrices en Anzoátegui. Quiero diferenciarme y cerrar ventas por WhatsApp en 48 horas.',
    instantSimulation: (input) =>
      [
        'DIAGNÓSTICO SANDBOX · SPE (5 FASES)',
        `Caso: "${input.slice(0, 130)}${input.length > 130 ? '...' : ''}"`,
        '',
        '• Fase 1 (Investigación): Cliente ideal = talleres y flotas; brecha = respuesta lenta y falta de stock validado.',
        '• Fase 2 (Estrategia): Paleta Azul Naval + Cian; promesa: "Repuesto verificado en 5 min".',
        '• Fase 3 (Ejecución 8K): Flyer 4:5 DIMENSIONAL_3D + mockup de entrega prioritaria.',
        '• Fase 4 (Regla 6×6): Stock real · Garantía escrita · Despacho el mismo día · Pago Móvil/Binance · Asesor directo · Cero vueltas.',
        '• Fase 5 (Escalamiento): Bot WhatsApp + catálogo integrado en 14 días.',
      ].join('\n'),
  },
  {
    id: 'docuscan',
    label: 'DOCUSCAN (4.°)',
    title: 'Centinela Documental Zero-Retention',
    sampleInput:
      'Factura #F-004812 | Proveedor: Servicios Oriente C.A. | RIF: J-40123456-7 | Titular: Carlos Pérez | C.I.: V-18.450.120 | Pago Móvil Ref: 0084921 | Bs. 48.500,00.',
    instantSimulation: (input) => {
      const redacted = input
        .replace(/V-\d{1,2}\.?\d{3}\.?\d{3}/gi, '[DATO_PROTEGIDO:CI]')
        .replace(/J-\d{8}-\d/gi, '[DATO_PROTEGIDO:RIF]')
        .replace(/(?:0412|0414|0424|0416|0426)[-\s]?\d{7}/g, '[DATO_PROTEGIDO:TEL]');
      return [
        'AUDITORÍA SANDBOX · DOCUSCAN (4.° LUGAR CENTINELA DOCUMENTAL)',
        `Texto anonimizado: "${redacted}"`,
        '',
        '• [OK] Consistencia aritmética de fecha y referencia.',
        '• [OK] RIF/C.I. enmascarados automáticamente antes de consulta.',
        '• [PREVENTIVO] Validar sello de tiempo BDV/BDT antes de liberar despacho.',
      ].join('\n');
    },
  },
  {
    id: 'vigia_vial',
    label: 'VIGÍA VIAL IA',
    title: 'Analítica de Video en CPU',
    sampleInput:
      'Patio logístico con 2 cámaras IP 1080p: contar camiones de entrada/salida y alertar ingreso sin casco en zona de carga.',
    instantSimulation: (input) =>
      [
        'TELEMETRÍA SANDBOX · VIGÍA VIAL IA (YOLO / ONNX / BoT-SORT)',
        `Escenario: "${input.slice(0, 130)}${input.length > 130 ? '...' : ''}"`,
        '',
        '• Ejecución en CPU local (ONNX sin GPU).',
        '• Conteo único por ID persistente (0 duplicados en cola).',
        '• Alerta de zona restringida + exportación CSV, JSON y video anotado.',
      ].join('\n'),
  },
  {
    id: 'cenit',
    label: 'CENIT 2.0',
    title: 'RAG Verificable Sin Alucinaciones',
    sampleInput:
      'Contrato #2026-09: ¿Cuál es la penalidad por 5 días de atraso sobre $18.400 al 0.5% diario y qué cláusula lo respalda?',
    instantSimulation: () =>
      [
        'RESPUESTA VERIFICABLE · CENIT 2.0 (BM25 + ONNX + DECIMAL)',
        '• Cita literal (>=40 chars): "Cláusula 14.2: El retraso injustificado causará una penalidad del cero coma cinco por ciento (0,5%) por cada día hábil..."',
        '• Cómputo exacto: $18,400.00 × 0.005 × 5 = $460.00 USD.',
        '• Bóveda cifrada AES-256-GCM y abstención automática si no consta en fuente.',
      ].join('\n'),
  },
  {
    id: 'assetguard',
    label: 'AssetGuard™',
    title: 'Inspección Industrial SHA',
    sampleInput:
      'Bomba BMP-CT-402 en patio O-24 presenta goteo en sello mecánico primario y temperatura superficial de 82°C.',
    instantSimulation: (input) =>
      [
        'EVALUACIÓN SANDBOX · ASSETGUARD™ SHA',
        `Hallazgo: "${input.slice(0, 130)}${input.length > 130 ? '...' : ''}"`,
        '',
        '• Riesgo RAM: CRÍTICO (Parada Programada).',
        '• Norma: COVENIN 2260 / OSHA 1910.',
        '• Acción: Aislar línea, bloqueo LOTO, cambio de sello y verificación de cojinetes.',
      ].join('\n'),
  },
];

const QUICK_QUESTIONS = [
  '¿Cómo implementan en 14 días?',
  '¿Qué logró DOCUSCAN (4.° Lugar)?',
  '¿Cómo funciona AssetGuard™ SHA?',
  '¿Pueden instalarlo en servidor físico?',
];

function cleanHubDisplayText(raw: string): string {
  return String(raw || '')
    .replace(/<!--\s*FUTURA_DNA[\s\S]*?(?:-->|→|$)/gi, '')
    .replace(/<!--[\s\S]*?(?:-->|→|$)/g, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function buildDeterministicAdvisoryFallback(question: string): string {
  const q = question.toLowerCase();
  if (q.includes('14') || q.includes('implementa') || q.includes('tiempo')) {
    return (
      'Implementación en 14 días (Future Marketing Consult F.P.):\n' +
      '• Días 1–4: Auditoría operativa y arquitectura (nube o servidor físico local).\n' +
      '• Días 5–7: Integración de Hub SPE 5 Fases, DOCUSCAN o AssetGuard™ SHA.\n' +
      '• Días 8–10: Calibración en Entorno de Pruebas (Sandbox) con casos reales.\n' +
      '• Días 11–14: Puesta en producción, capacitación y entrega documental.\n\n' +
      'Descarga la Enciclopedia de Implementación en 14 Días en "Biblioteca PDF".'
    );
  }
  if (q.includes('docuscan') || q.includes('centinela') || q.includes('4')) {
    return (
      'DOCUSCAN obtuvo el 4.° Lugar Nacional en Centinela Documental (Hackathon Venezuela Innova 2026).\n' +
      '• Audita facturas, comprobantes de Pago Móvil y recaudos con PyMuPDF + OCR + OpenCV.\n' +
      '• Anonimiza datos sensibles ([DATO_PROTEGIDO]) antes de cualquier consulta IA.\n\n' +
      'Pruébalo en "Entorno de Pruebas" o descarga el Compendio en "Biblioteca PDF".'
    );
  }
  if (q.includes('hackathon') || q.includes('11') || q.includes('vigia') || q.includes('vigía') || q.includes('cenit')) {
    return (
      'Logros oficiales en Hackathon Venezuela Innova 2026:\n' +
      '• 4.° Lugar Nacional — Centinela Documental: DOCUSCAN.\n' +
      '• 11.° Lugar Nacional — Desarrollo IA: ecosistema VIGÍA VIAL IA y CENIT 2.0.\n\n' +
      'Consulta los detalles en "SPE · Hackathon · AssetGuard" o descarga el Compendio Logros 2026.'
    );
  }
  if (q.includes('assetguard') || q.includes('sha') || q.includes('ram')) {
    return (
      'FUTURA AssetGuard™ SHA gestiona inspecciones industriales y petroleras por voz, foto o QR con clasificación automática de riesgo bajo matriz RAM (COVENIN / OSHA) y sellado criptográfico SHA en servidor físico o nube.\n\n' +
      'Descarga la Guía AssetGuard™ SHA en "Biblioteca PDF".'
    );
  }
  if (q.includes('servidor') || q.includes('fisico') || q.includes('físico') || q.includes('nube')) {
    return (
      'Sí: todo el ecosistema FUTURA (DOCUSCAN, AssetGuard™ SHA y Hub SPE) se implementa en 14 días tanto en servidor físico local (On-Premise con soberanía de datos) como en nube privada.\n\n' +
      `Coordina arquitectura directa por WhatsApp (${FUTURA_CHANNELS.publicWhatsappDisplay}).`
    );
  }
  return `Sobre "${question.trim()}": en FUTURA (Future Marketing Consult F.P., RIF V-24829302-7) integramos el Hub SPE 5 Fases, los sistemas del Hackathon 2026 (DOCUSCAN 4.° Lugar Centinela Documental · VIGÍA VIAL IA y CENIT 2.0 11.° Lugar Desarrollo IA) y AssetGuard™ SHA con despliegue en 14 días. Prueba cualquier motor en "Entorno de Pruebas", descarga los PDFs en "Biblioteca PDF (${DOWNLOADABLE_INFO_DOCS.length})" o escríbenos al WhatsApp ${FUTURA_CHANNELS.publicWhatsappDisplay}.`;
}

function mapInitialTab(initialSubTab?: EcosystemSubTab): { top: TopPillId; suite: SuiteModuleId } {
  if (initialSubTab === 'sandbox') return { top: 'sandbox', suite: 'spe' };
  if (initialSubTab === 'biblioteca') return { top: 'biblioteca', suite: 'spe' };
  if (initialSubTab === 'hackathon') return { top: 'suite', suite: 'hackathon' };
  if (initialSubTab === 'assetguard') return { top: 'suite', suite: 'assetguard' };
  if (initialSubTab === 'spe') return { top: 'suite', suite: 'spe' };
  return { top: 'asesoria', suite: 'spe' };
}

export default function FuturaUnifiedEcosystemHub({
  profile,
  projectsList,
  onUpdateProfile,
  setActiveTab,
  setDashboardPrompt,
  setStudioInspirationPrompt,
  onNavigateToStudio,
  initialPrompt,
  onPromptConsumed,
  initialAdvisoryMode,
  initialSubTab = 'asesoria',
}: FuturaUnifiedEcosystemHubProps) {
  const initialMapped = mapInitialTab(initialSubTab);
  const [topPill, setTopPill] = useState<TopPillId>(initialMapped.top);
  const [suiteModule, setSuiteModule] = useState<SuiteModuleId>(initialMapped.suite);

  useEffect(() => {
    const next = mapInitialTab(initialSubTab);
    setTopPill(next.top);
    if (initialSubTab === 'spe' || initialSubTab === 'hackathon' || initialSubTab === 'assetguard') {
      setSuiteModule(next.suite);
    }
  }, [initialSubTab]);

  const tabRefs = useRef<Record<TopPillId, HTMLButtonElement | null>>({
    asesoria: null,
    sandbox: null,
    biblioteca: null,
    suite: null,
  });

  const handleSelectTopPill = (next: TopPillId) => {
    setTopPill(next);
    tabRefs.current[next]?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  };

  // Asesoría Chat State
  const [advisoryChat, setAdvisoryChat] = useState<ConciergeMessage[]>([
    {
      role: 'assistant',
      text: 'Hola. Soy el asistente del Hub FUTURA. Pregúntame sobre la implementación en 14 días, el Hub SPE, DOCUSCAN (4.° Lugar), VIGÍA VIAL IA, CENIT 2.0 (11.° Lugar) o AssetGuard™ SHA.',
    },
  ]);
  const [advisoryInput, setAdvisoryInput] = useState('');
  const [advisoryLoading, setAdvisoryLoading] = useState(false);

  // Sandbox State
  const [selectedPresetId, setSelectedPresetId] = useState<SandboxPreset['id']>('spe_5f');
  const activePreset = SANDBOX_PRESETS.find((p) => p.id === selectedPresetId) || SANDBOX_PRESETS[0];
  const [sandboxInput, setSandboxInput] = useState(activePreset.sampleInput);
  const [sandboxOutput, setSandboxOutput] = useState<string>(() => activePreset.instantSimulation(activePreset.sampleInput));
  const [sandboxLoading, setSandboxLoading] = useState(false);

  // Biblioteca PDF State
  const [docCategory, setDocCategory] = useState<'Todos' | DownloadableInfoDocument['category']>('Todos');
  const [docSearch, setDocSearch] = useState('');
  const [showRoadmap, setShowRoadmap] = useState(false);

  // Flujo guiado sin alucinaciones para abrir cuenta + Ficha de Marca
  const [intakeOwner, setIntakeOwner] = useState('');
  const [intakeBrand, setIntakeBrand] = useState('');
  const [intakeNiche, setIntakeNiche] = useState('');
  const [intakeContact, setIntakeContact] = useState('');
  const [intakeSaved, setIntakeSaved] = useState(false);

  const handleSaveGuidedIntake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!intakeOwner.trim() && !intakeBrand.trim() && !intakeNiche.trim()) return;
    const payload = {
      ownerName: intakeOwner.trim(),
      brandName: intakeBrand.trim(),
      niche: intakeNiche.trim(),
      contact: intakeContact.trim(),
      updatedAt: Date.now(),
    };
    try {
      localStorage.setItem('futura_pending_brand_intake', JSON.stringify(payload));
      localStorage.setItem(
        'futura_manual_brand_ficha',
        JSON.stringify({
          brandName: payload.brandName,
          niche: payload.niche,
          targetAudience: '',
          valueProposition: '',
        })
      );
      if (payload.brandName || payload.niche) {
        localStorage.setItem(
          'futura_active_advisory_context',
          `Responsable: ${payload.ownerName || 'Cliente'} | Marca: ${payload.brandName || 'Por definir'} | Rubro: ${payload.niche || 'General'}`
        );
      }
    } catch {}
    setIntakeSaved(true);
  };

  const topPills: Array<{ id: TopPillId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'asesoria', label: 'Asesoría', icon: MessageSquare },
    { id: 'sandbox', label: 'Entorno de Pruebas', icon: FlaskConical },
    { id: 'biblioteca', label: `Biblioteca PDF (${DOWNLOADABLE_INFO_DOCS.length})`, icon: BookOpen },
    { id: 'suite', label: 'SPE · Hackathon · AssetGuard', icon: Compass },
  ];

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    let idx = index;
    if (e.key === 'ArrowRight') idx = (index + 1) % topPills.length;
    if (e.key === 'ArrowLeft') idx = (index - 1 + topPills.length) % topPills.length;
    if (e.key === 'Home') idx = 0;
    if (e.key === 'End') idx = topPills.length - 1;
    const next = topPills[idx].id;
    handleSelectTopPill(next);
    tabRefs.current[next]?.focus();
  };

  const handleSendAdvisory = async (e?: React.FormEvent, forced?: string) => {
    if (e) e.preventDefault();
    const q = (forced ?? advisoryInput).trim();
    if (!q || advisoryLoading) return;
    if (!forced) setAdvisoryInput('');

    const nextHistory: ConciergeMessage[] = [...advisoryChat, { role: 'user', text: q }];
    setAdvisoryChat(nextHistory);
    setAdvisoryLoading(true);

    try {
      const apiHistory = nextHistory.slice(-6).map((m) => ({
        role: m.role === 'assistant' ? ('model' as const) : ('user' as const),
        text: m.text,
      }));

      const rawReply = await chatWithAdvisor(
        q,
        apiHistory,
        'Hub Atención FUTURA (SPE, Hackathon 2026, AssetGuard SHA, 14 días, Biblioteca PDF)',
        undefined,
        'hub_concierge',
        'logos',
        '',
        profile?.credits ?? 0,
        Boolean(profile?.roles?.includes('Administrador Principal')),
        profile?.activePlan
      );

      const cleaned = cleanHubDisplayText(rawReply);
      const isOffTopicOrLeaked =
        !cleaned ||
        /FUTURA_DNA|ING CONSULT|logotipos en 4 variantes/i.test(rawReply);

      setAdvisoryChat((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: isOffTopicOrLeaked ? buildDeterministicAdvisoryFallback(q) : cleaned,
        },
      ]);
    } catch {
      setAdvisoryChat((prev) => [...prev, { role: 'assistant', text: buildDeterministicAdvisoryFallback(q) }]);
    } finally {
      setAdvisoryLoading(false);
    }
  };

  const handleDownloadChat = () => {
    const text = advisoryChat
      .map((m) => `${m.role === 'assistant' ? 'FUTURA' : 'CLIENTE'}: ${m.text}`)
      .join('\n\n---\n\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Consulta_FUTURA_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePickPreset = (preset: SandboxPreset) => {
    setSelectedPresetId(preset.id);
    setSandboxInput(preset.sampleInput);
    setSandboxOutput(preset.instantSimulation(preset.sampleInput));
  };

  const handleRunLiveSandbox = async () => {
    const query = sandboxInput.trim() || activePreset.sampleInput;
    if (sandboxLoading) return;
    setSandboxLoading(true);
    try {
      const rawReply = await chatWithAdvisor(
        `Simulación Sandbox (${activePreset.label}): Evalúa en formato breve y práctico este caso operativo real:\n"${query}"`,
        [],
        `Sandbox ${activePreset.title}`,
        undefined,
        'hub_concierge',
        'logos',
        '',
        profile?.credits ?? 0,
        Boolean(profile?.roles?.includes('Administrador Principal')),
        profile?.activePlan
      );
      const cleaned = cleanHubDisplayText(rawReply);
      const isOffTopicOrLeaked =
        !cleaned ||
        /FUTURA_DNA|ING CONSULT|logotipos en 4 variantes/i.test(rawReply);
      setSandboxOutput(isOffTopicOrLeaked ? activePreset.instantSimulation(query) : cleaned);
    } catch {
      setSandboxOutput(activePreset.instantSimulation(query));
    } finally {
      setSandboxLoading(false);
    }
  };

  const filteredDocs = DOWNLOADABLE_INFO_DOCS.filter((d) => {
    const matchesCat = docCategory === 'Todos' || d.category === docCategory;
    const q = docSearch.trim().toLowerCase();
    const matchesQ =
      !q ||
      d.title.toLowerCase().includes(q) ||
      d.subtitle.toLowerCase().includes(q) ||
      (d.keywords || '').toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  return (
    <div className="w-full min-w-0 max-w-6xl mx-auto space-y-5 text-left pb-10">
      {/* Minimalist FUTURA-style Hub Header */}
      <div className="flex flex-col gap-3 pb-3 border-b border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg sm:text-xl font-display font-bold text-white tracking-tight">
              Hub FUTURA
            </h1>
            <p className="text-xs text-slate-400">
              Implementación en 14 días · 4.° Centinela Documental · 11.° Desarrollo IA
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('quienes_somos')}
              className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Quiénes Somos</span>
            </button>
            <a
              href={buildPublicWhatsappUrl('Hola FUTURA 👋 Vengo del Hub y deseo conversar con un asesor.')}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-emerald-300 transition-colors flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Clean Single-Row Minimalist Pills */}
        <div
          role="tablist"
          aria-label="Navegación del Hub FUTURA"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin"
        >
          {topPills.map((pill, idx) => {
            const Icon = pill.icon;
            const selected = topPill === pill.id;
            return (
              <button
                key={pill.id}
                ref={(el) => {
                  tabRefs.current[pill.id] = el;
                }}
                id={`hub-pill-${pill.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => handleSelectTopPill(pill.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={cn(
                  'relative flex-none px-3.5 py-2 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap border',
                  selected
                    ? 'bg-white/10 border-white/25 text-white border-b-2 border-b-brand-primary'
                    : 'bg-transparent border-white/10 text-slate-400 hover:text-white hover:bg-white/[0.04]'
                )}
              >
                <Icon className={cn('w-3.5 h-3.5', selected ? 'text-brand-primary' : 'text-slate-500')} />
                <span>{pill.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* PILL 1: ASESORÍA ABIERTA (ESTILO CHAT MINIMALISTA) */}
      <div role="tabpanel" aria-labelledby="hub-pill-asesoria" hidden={topPill !== 'asesoria'} className="w-full min-w-0">
        {topPill === 'asesoria' && (
          <div className="w-full min-w-0 max-w-4xl mx-auto space-y-4">
            <div className="w-full min-w-0 overflow-hidden rounded-2xl bg-white/[0.02] border border-white/10 p-3.5 sm:p-6 space-y-4">
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                {advisoryChat.map((m, i) => (
                  <div
                    key={i}
                    className={cn(
                      'flex gap-3 text-xs sm:text-sm leading-relaxed min-w-0',
                      m.role === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div
                      className={cn(
                        'min-w-0 max-w-[88%] sm:max-w-[85%] rounded-2xl px-4 py-3 whitespace-pre-wrap break-words',
                        m.role === 'user'
                          ? 'bg-brand-primary/20 border border-brand-primary/35 text-white'
                          : 'bg-black/40 border border-white/10 text-slate-200'
                      )}
                    >
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 mb-1">
                        {m.role === 'assistant' ? <Bot className="w-3 h-3 text-brand-primary" /> : <User className="w-3 h-3 text-cyan-300" />}
                        <span>{m.role === 'assistant' ? 'FUTURA' : 'Tú'}</span>
                      </div>
                      {cleanHubDisplayText(m.text)}
                    </div>
                  </div>
                ))}
                {advisoryLoading && (
                  <div className="flex items-center gap-2 text-xs text-slate-400 px-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Pensando...</span>
                  </div>
                )}
              </div>

              {/* Subtle quick chips */}
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/5 w-full min-w-0">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSendAdvisory(undefined, q)}
                    disabled={advisoryLoading}
                    className="px-2.5 py-1 rounded-full bg-white/[0.03] hover:bg-white/10 border border-white/10 text-[11px] text-slate-300 cursor-pointer transition-colors text-left"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Clean Input Bar */}
              <form onSubmit={(e) => handleSendAdvisory(e)} className="flex items-center gap-2 w-full min-w-0">
                <input
                  type="text"
                  value={advisoryInput}
                  onChange={(e) => setAdvisoryInput(e.target.value)}
                  placeholder="Pregunta sobre implementación en 14 días, SPE, DOCUSCAN, AssetGuard™ o PDFs..."
                  className="min-w-0 flex-1 rounded-full bg-black/50 border border-white/15 px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-brand-primary"
                />
                <button
                  type="submit"
                  disabled={advisoryLoading || !advisoryInput.trim()}
                  className="w-10 h-10 rounded-full bg-brand-primary hover:brightness-110 text-white flex items-center justify-center cursor-pointer disabled:opacity-40 shrink-0"
                  aria-label="Enviar pregunta"
                >
                  {advisoryLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </form>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                <span>Respuestas sobre arquitectura real SDD · Sin costo</span>
                <button
                  type="button"
                  onClick={handleDownloadChat}
                  className="text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>Guardar chat (.txt)</span>
                </button>
              </div>
            </div>

            {/* Flujo Guiado de Apertura de Cuenta & Ficha de Marca (Cero Alucinaciones) */}
            <div className="w-full min-w-0 rounded-2xl bg-white/[0.02] border border-cyan-500/25 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span>Abrir Cuenta &amp; Llenar Ficha de Marca (Sin Fricción)</span>
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Registra tus datos exactos sin interpretaciones automáticas para pasar directo a tu cuenta, al Hub SPE o a atención personalizada.
                  </p>
                </div>
                {intakeSaved && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[11px] font-mono">
                    ✓ Ficha lista
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveGuidedIntake} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <input
                  type="text"
                  value={intakeOwner}
                  onChange={(e) => {
                    setIntakeOwner(e.target.value);
                    setIntakeSaved(false);
                  }}
                  placeholder="Tu nombre y apellido"
                  className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  value={intakeBrand}
                  onChange={(e) => {
                    setIntakeBrand(e.target.value);
                    setIntakeSaved(false);
                  }}
                  placeholder="Nombre de tu marca (si ya tienes)"
                  className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  value={intakeNiche}
                  onChange={(e) => {
                    setIntakeNiche(e.target.value);
                    setIntakeSaved(false);
                  }}
                  placeholder="Rubro o actividad (ej: Barbería)"
                  className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  value={intakeContact}
                  onChange={(e) => {
                    setIntakeContact(e.target.value);
                    setIntakeSaved(false);
                  }}
                  placeholder="WhatsApp o correo de contacto"
                  className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs cursor-pointer"
                  >
                    Guardar Ficha de Marca
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!intakeSaved && (intakeOwner || intakeBrand || intakeNiche)) {
                        handleSaveGuidedIntake({ preventDefault: () => {} } as React.FormEvent);
                      }
                      setActiveTab('account');
                    }}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs cursor-pointer"
                  >
                    {profile?.id || profile?.email ? 'Ir a Mi Cuenta' : 'Abrir Cuenta Gratis'}
                  </button>
                  {onNavigateToStudio && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!intakeSaved && (intakeOwner || intakeBrand || intakeNiche)) {
                          handleSaveGuidedIntake({ preventDefault: () => {} } as React.FormEvent);
                        }
                        const brandLabel = intakeBrand.trim() || 'Mi Marca';
                        const nicheLabel = intakeNiche.trim() || 'Comercio y Servicios';
                        onNavigateToStudio(
                          'logos',
                          '',
                          undefined,
                          undefined,
                          `Logotipo corporativo profesional para ${brandLabel}. Rubro: ${nicheLabel}.`
                        );
                      }}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:brightness-110 text-white font-bold text-xs cursor-pointer"
                    >
                      ⚡ Producir Directo en Estudio
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (!intakeSaved && (intakeOwner || intakeBrand || intakeNiche)) {
                        handleSaveGuidedIntake({ preventDefault: () => {} } as React.FormEvent);
                      }
                      handleSelectTopPill('suite');
                      setSuiteModule('spe');
                    }}
                    className="px-4 py-2 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/40 text-violet-200 font-semibold text-xs cursor-pointer"
                  >
                    Ir al Hub SPE con mi Ficha
                  </button>
                  <a
                    href={buildPublicWhatsappUrl(
                      `Hola FUTURA 👋 Quiero atención personalizada para abrir mi cuenta y trabajar mi marca.\n• Responsable: ${intakeOwner || 'Por indicar'}\n• Marca: ${intakeBrand || 'Por definir'}\n• Rubro: ${intakeNiche || 'Por indicar'}\n• Contacto: ${intakeContact || 'Este WhatsApp'}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 font-semibold text-xs inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Atención Personalizada WhatsApp</span>
                  </a>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* PILL 2: ENTORNO DE PRUEBAS (DISEÑOS ORIGINALES DEL CONCURSO + SANDBOX RÁPIDO) */}
      <div role="tabpanel" aria-labelledby="hub-pill-sandbox" hidden={topPill !== 'sandbox'} className="w-full min-w-0">
        {topPill === 'sandbox' && (
          <div className="w-full min-w-0 max-w-6xl mx-auto space-y-5">
            <ContestSandboxEnvironments profile={profile} />

            <details className="rounded-2xl bg-white/[0.02] border border-white/10 p-4 space-y-4">
              <summary className="text-xs font-semibold text-slate-300 hover:text-white cursor-pointer select-none">
                Simulador Rápido de Texto (SPE 5 Fases · DOCUSCAN · AssetGuard™ · Ruta 14 Días)
              </summary>
              <div className="space-y-4 pt-3 border-t border-white/10">
                <div className="flex flex-wrap items-center gap-1.5">
                  {SANDBOX_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePickPreset(preset)}
                      className={cn(
                        'px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors',
                        preset.id === activePreset.id
                          ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                          : 'bg-white/[0.02] border-white/10 text-slate-400 hover:text-white'
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">{activePreset.title}</span>
                      <button
                        type="button"
                        onClick={() => setSandboxInput(activePreset.sampleInput)}
                        className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                      >
                        Restaurar ejemplo
                      </button>
                    </div>
                    <textarea
                      rows={4}
                      value={sandboxInput}
                      onChange={(e) => setSandboxInput(e.target.value)}
                      className="w-full rounded-xl bg-black/50 border border-white/10 px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setSandboxOutput(activePreset.instantSimulation(sandboxInput))}
                        className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-white flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Simular</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleRunLiveSandbox}
                        disabled={sandboxLoading}
                        className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {sandboxLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        <span>Probar con IA</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/10">
                    <div className="text-[11px] font-mono text-slate-400 mb-2">Resultado</div>
                    <pre className="text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed max-h-[250px] overflow-y-auto">
                      {sandboxOutput}
                    </pre>
                  </div>
                </div>
              </div>
            </details>
          </div>
        )}
      </div>

      {/* PILL 3: BIBLIOTECA & ENCICLOPEDIA PDF + PLAN 14 DÍAS */}
      <div role="tabpanel" aria-labelledby="hub-pill-biblioteca" hidden={topPill !== 'biblioteca'}>
        {topPill === 'biblioteca' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {(['Todos', 'Enciclopedia 14 Días', 'AssetGuard™ SHA', 'Corporativo & Legal'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setDocCategory(cat)}
                    className={cn(
                      'px-2.5 py-1 rounded-full text-[11px] border cursor-pointer transition-colors',
                      docCategory === cat
                        ? 'bg-white/15 border-white/30 text-white'
                        : 'bg-transparent border-white/10 text-slate-400 hover:text-white'
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  placeholder="Buscar PDF..."
                  className="w-full rounded-full bg-black/50 border border-white/10 pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-white/30"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {filteredDocs.map((docItem) => (
                <a
                  key={docItem.id}
                  href={docItem.url}
                  download={docItem.fileName}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/10 transition-colors flex items-center justify-between gap-3 group"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[10px] font-mono text-slate-400">{docItem.category} · {docItem.badge}</div>
                    <div className="text-xs font-semibold text-white group-hover:text-cyan-300 truncate flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{docItem.title}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">{docItem.subtitle}</div>
                  </div>
                  <Download className="w-4 h-4 text-slate-400 group-hover:text-white shrink-0" />
                </a>
              ))}
            </div>

            {/* Desplegable minimalista del Plan 14 Días */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowRoadmap((v) => !v)}
                className="text-xs font-mono text-slate-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>{showRoadmap ? 'Ocultar cronograma de 14 días' : 'Ver cómo implementamos en 14 días (4 etapas)'}</span>
              </button>

              {showRoadmap && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
                  {IMPLEMENTATION_14_DAYS_PHASES.map((stage) => (
                    <div key={stage.days} className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-1.5">
                      <div className="text-[10px] font-mono text-cyan-300">{stage.days}</div>
                      <div className="text-xs font-bold text-white">{stage.title}</div>
                      <p className="text-[11px] text-slate-400">{stage.summary}</p>
                      <div className="pt-1 space-y-1">
                        {stage.deliverables.map((d) => (
                          <div key={d} className="text-[10.5px] text-slate-300 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span>{d}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* PILL 4: SUITE COMPLETA (SPE 5 FASES / HACKATHON 2026 / ASSETGUARD SHA) */}
      <div role="tabpanel" aria-labelledby="hub-pill-suite" hidden={topPill !== 'suite'}>
        {topPill === 'suite' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'spe', label: 'SPE · 5 Fases & Copys', icon: Compass },
                  { id: 'hackathon', label: 'Hackathon 2026 (4° & 11°)', icon: Award },
                  { id: 'assetguard', label: 'AssetGuard™ SHA', icon: ShieldCheck },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSuiteModule(m.id)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-xs font-medium border flex items-center gap-1.5 cursor-pointer transition-colors',
                      suiteModule === m.id
                        ? 'bg-white/15 border-white/30 text-white'
                        : 'bg-transparent border-white/10 text-slate-400 hover:text-white'
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {suiteModule === 'spe' && (
              <AdvisoryHub
                embeddedInHub
                profile={profile}
                projectsList={projectsList}
                onUpdateProfile={onUpdateProfile}
                setActiveTab={(next) => {
                  if (next === 'hackathon') {
                    setSuiteModule('hackathon');
                  } else {
                    setActiveTab(next);
                  }
                }}
                setDashboardPrompt={setDashboardPrompt}
                setStudioInspirationPrompt={setStudioInspirationPrompt}
                onNavigateToStudio={onNavigateToStudio}
                initialPrompt={initialPrompt}
                onPromptConsumed={onPromptConsumed}
                initialMode={initialAdvisoryMode}
              />
            )}

            {suiteModule === 'hackathon' && (
              <HackathonShowcaseHub
                profile={profile}
                onGoToAdvisory={(initialMsg) => {
                  if (initialMsg) setDashboardPrompt(initialMsg);
                  setSuiteModule('spe');
                }}
                onGoToMemberships={() => setActiveTab('pro')}
              />
            )}

            {suiteModule === 'assetguard' && (
              <div className="rounded-2xl overflow-hidden border border-white/10">
                <AssetGuardLanding onBackToApp={() => handleSelectTopPill('asesoria')} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
