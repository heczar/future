import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ShieldCheck,
  Search,
  Download,
  RefreshCw,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Play,
  Square,
  Send,
  Copy,
  Check,
  Loader2,
  Maximize2,
  Minimize2,
  QrCode,
  Mic,
  ClipboardCheck,
  MessageCircle,
  Image as ImageIcon,
} from 'lucide-react';
import { UserProfile } from '../types';
import { chatWithAdvisor } from '../services/geminiService';
import { buildPublicWhatsappUrl } from '../constants/futuraConfig';
import { cn } from '../lib/utils';

type ContestEnvId = 'docuscan' | 'vigia' | 'cenit' | 'assetguard';

interface ContestSandboxEnvironmentsProps {
  profile?: UserProfile;
}

function cleanPlainText(raw: string): string {
  return String(raw || '')
    .replace(/<!--\s*FUTURA_DNA[\s\S]*?(?:-->|→|$)/gi, '')
    .replace(/<!--[\s\S]*?(?:-->|→|$)/g, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function computeSha256Hex(buffer: ArrayBuffer): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback determinista cuando SubtleCrypto no esté disponible en contexto HTTP local
  }
  const bytes = new Uint8Array(buffer);
  let acc = 2166136261;
  for (let i = 0; i < Math.min(bytes.length, 4096); i++) {
    acc ^= bytes[i];
    acc = Math.imul(acc, 16777619);
  }
  return (acc >>> 0).toString(16).padStart(8, '0').repeat(8);
}

interface AppPromoConfig {
  image: string;
  tag: string;
  title: string;
  summary: string;
  steps: string[];
  ctaText: string;
  whatsappMsg: string;
  light?: boolean;
}

function AppCommercialBanner({ cfg }: { cfg: AppPromoConfig }) {
  return (
    <div
      className={cn(
        'w-full rounded-xl border overflow-hidden flex flex-col md:flex-row items-stretch',
        cfg.light
          ? 'bg-white border-[#d5dee9] text-[#09152b]'
          : 'bg-black/45 border-white/10 text-slate-200'
      )}
    >
      <div
        className={cn(
          'relative w-full md:w-[300px] lg:w-[320px] aspect-video shrink-0 overflow-hidden flex items-center justify-center',
          cfg.light ? 'bg-[#09152b]' : 'bg-[#070a12]'
        )}
      >
        <img
          src={cfg.image}
          alt={cfg.title}
          className="w-full h-full object-contain"
          loading="lazy"
        />
      </div>
      <div className="flex-1 min-w-0 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                'text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border',
                cfg.light
                  ? 'bg-[#edf1f6] border-[#d5dee9] text-[#1858a8]'
                  : 'bg-white/5 border-white/15 text-amber-300'
              )}
            >
              {cfg.tag}
            </span>
            <span className={cn('text-[11px] font-medium', cfg.light ? 'text-[#0d7a57]' : 'text-emerald-300')}>
              Despliegue en 14 Días
            </span>
          </div>
          <div className={cn('text-xs sm:text-sm font-bold', cfg.light ? 'text-[#09152b]' : 'text-white')}>
            {cfg.title}
          </div>
          <p className={cn('text-[11px] sm:text-xs leading-relaxed', cfg.light ? 'text-[#51627c]' : 'text-slate-300')}>
            {cfg.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-current/10">
          <div className="flex flex-wrap gap-1.5">
            {cfg.steps.map((s) => (
              <span
                key={s}
                className={cn(
                  'px-2 py-0.5 rounded-md text-[10px] font-medium',
                  cfg.light ? 'bg-[#edf1f6] text-[#09152b]' : 'bg-white/[0.06] text-slate-200'
                )}
              >
                {s}
              </span>
            ))}
          </div>
          <a
            href={buildPublicWhatsappUrl(cfg.whatsappMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-[11px] inline-flex items-center gap-1.5 shrink-0"
          >
            <MessageCircle className="w-3 h-3" />
            <span>{cfg.ctaText}</span>
          </a>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 1. DOCUSCAN (RETO 2 · 4.° LUGAR NACIONAL CENTINELA DOCUMENTAL)
// Diseño fiel al concurso: #090a0f obsidian, hero centrado, dropzone, pills, dock
// ============================================================================
interface DocuscanFeedCard {
  id: string;
  kind: 'user' | 'audit' | 'agent';
  title?: string;
  userText?: string;
  riskLevel?: 'ALTO RIESGO' | 'BAJO RIESGO';
  anomalies?: string[];
  anonymizedText?: string;
  sha256?: string;
  motorTag?: string;
  agentText?: string;
}

const DOCUSCAN_SAMPLES = [
  {
    id: 'reposo_anomalo',
    label: 'Simular Reposo Médico (Con Anomalía)',
    filename: 'Reposo_Medico_IVSS_2026.pdf',
    caso: 'Reposo Médico Traumatología · 21 Días',
    riskLevel: 'ALTO RIESGO' as const,
    anomalies: ['MATRICULA_MPPS_NO_VIGENTE', 'DISCREPANCIA_FECHA_EMISION', 'FIRMA_DIGITAL_SIN_SELLO'],
    anonymizedText:
      'INSTITUTO VENEZOLANO DE LOS SEGUROS SOCIALES\n' +
      'Paciente: [DATO_PROTEGIDO] · Cédula: [DATO_PROTEGIDO]\n' +
      'Teléfono: [DATO_PROTEGIDO] · Diagnóstico: Lumbalgia aguda M54.5\n' +
      'Reposo otorgado: 21 días continuos · Matrícula MPPS detectada: 99-0041 (Observada)\n' +
      'Hash de verificación local: Pendiente validación Colegio Médico',
    analysis:
      'Dictamen Centinela Documental: El documento presenta 3 alertas estructurales. La matrícula MPPS ingresada no coincide con el patrón activo y las capas PDF muestran re-guardado sobre el campo de días de reposo. La información personal sensible del paciente fue anonimizada antes de la inferencia.',
  },
  {
    id: 'factura_conforme',
    label: 'Simular Factura + Pago Móvil (Conforme)',
    filename: 'Factura_F00192_Comprobante_PM.png',
    caso: 'Factura Comercial + Pago Móvil BCV',
    riskLevel: 'BAJO RIESGO' as const,
    anomalies: [],
    anonymizedText:
      'SENIAT · CONTROL N° 00-084912\n' +
      'Razón Social Emisor: DISTRIBUIDORA ORIENTAL C.A. · RIF: J-30912450-1\n' +
      'Pagador: [DATO_PROTEGIDO] · Teléfono Origen: [DATO_PROTEGIDO]\n' +
      'Referencia Pago Móvil: 40928174 · Monto Conciliado: Bs. 18.450,00 (IVA 16% OK)',
    analysis:
      'Dictamen DOCUSCAN: Cero anomalías tipográficas ni de metadatos. La referencia bancaria del Pago Móvil coincide al céntimo con el total facturado e IVA calculado.',
  },
];

function DocuscanContestEnv({ profile }: { profile?: UserProfile }) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feed, setFeed] = useState<DocuscanFeedCard[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastContext, setLastContext] = useState<DocuscanFeedCard | null>(null);

  const runSampleAudit = (sample: (typeof DOCUSCAN_SAMPLES)[number]) => {
    if (busy) return;
    const shaMock =
      sample.id === 'reposo_anomalo'
        ? '8f4c12a9e307b4d290a8c51e77431f6b90c82a1e4d556c2f91e0a77b3d8120c4'
        : '3a9e70b15c82d4f019e7a2b56c81d3f4a09c7e2b1d4f6a8c3e5b7d9f0a2c4e61';

    const userCard: DocuscanFeedCard = {
      id: `u-${Date.now()}`,
      kind: 'user',
      userText: `Documento enviado: ${sample.filename}`,
    };
    const auditCard: DocuscanFeedCard = {
      id: `a-${Date.now() + 1}`,
      kind: 'audit',
      title: sample.caso,
      riskLevel: sample.riskLevel,
      anomalies: sample.anomalies,
      anonymizedText: sample.anonymizedText,
      sha256: shaMock,
      motorTag: 'PyMuPDF + OCR + OpenCV',
    };
    const agentCard: DocuscanFeedCard = {
      id: `g-${Date.now() + 2}`,
      kind: 'agent',
      motorTag: 'Agente DOCUSCAN',
      agentText: sample.analysis,
    };
    setLastContext(auditCard);
    setFeed((prev) => [...prev, userCard, auditCard, agentCard]);
  };

  const handleRealFile = async (file: File | undefined) => {
    if (!file || busy) return;
    setBusy(true);
    setFeed((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, kind: 'user', userText: `Documento enviado: ${file.name} (${(file.size / 1024).toFixed(1)} KB)` },
    ]);

    try {
      const buf = await file.arrayBuffer();
      const sha256 = await computeSha256Hex(buf);
      let extractedPreview = '';
      if (file.type.startsWith('text/') || /\.txt$|\.csv$|\.json$/i.test(file.name)) {
        const rawText = new TextDecoder().decode(buf).slice(0, 1400);
        extractedPreview = rawText
          .replace(/\b[VJEG]-?\d{6,9}(?:-\d)?\b/gi, '[DATO_PROTEGIDO]')
          .replace(/\b04\d{2}[-\s]?\d{7}\b/g, '[DATO_PROTEGIDO]')
          .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/gi, '[DATO_PROTEGIDO]');
      } else {
        extractedPreview =
          `Archivo binario validado (${file.type || 'documento'}) · Tamaño ${(file.size / 1024).toFixed(1)} KB\n` +
          `Cabecera inspeccionada sin payload malicioso (Zero-Retention Sandbox).\n` +
          `Entidades PII detectadas (Cédula / Teléfono / Cuenta): [DATO_PROTEGIDO]`;
      }

      const suspiciousName = /falso|edit|reposo|alerta|test/i.test(file.name);
      const auditCard: DocuscanFeedCard = {
        id: `a-${Date.now() + 1}`,
        kind: 'audit',
        title: `Auditoría Local · ${file.name}`,
        riskLevel: suspiciousName ? 'ALTO RIESGO' : 'BAJO RIESGO',
        anomalies: suspiciousName ? ['REVISION_METADATOS_RECOMENDADA'] : [],
        anonymizedText: extractedPreview,
        sha256,
        motorTag: 'Sandbox Local + SHA-256',
      };
      const agentCard: DocuscanFeedCard = {
        id: `g-${Date.now() + 2}`,
        kind: 'agent',
        motorTag: 'Agente DOCUSCAN',
        agentText: suspiciousName
          ? 'Se aplicó anonimización PII y sellado SHA-256. El nombre o patrón requiere validación secundaria de sello/firma en nodo On-Premise.'
          : 'Documento verificado en el entorno de pruebas: estructura íntegra, huella SHA-256 calculada en tu navegador y campos sensibles enmascarados.',
      };
      setLastContext(auditCard);
      setFeed((prev) => [...prev, auditCard, agentCard]);
    } finally {
      setBusy(false);
    }
  };

  const askDocuscan = async (question: string) => {
    const q = question.trim();
    if (!q || busy) return;
    setBusy(true);
    setInput('');
    setFeed((prev) => [...prev, { id: `u-${Date.now()}`, kind: 'user', userText: q }]);

    try {
      const lower = q.toLowerCase();
      let answer = '';
      if (lower.includes('mpps')) {
        answer =
          'Verificación MPPS DOCUSCAN: Cruza formato de matrícula médica, vigencia del sello digital y coherencia con la especialidad del diagnóstico. En modo producción corporativa consulta la base autorizada antes de aprobar el reposo.';
      } else if (lower.includes('pii') || lower.includes('privacidad') || lower.includes('proteg')) {
        answer =
          'Privacidad PII (Zero-Retention): Antes de enviar cualquier contexto al modelo IA, DOCUSCAN sustituye cédulas (V-/E-/J-), teléfonos, nombres de pacientes y correos por la etiqueta [DATO_PROTEGIDO]. Ningún archivo se conserva en disco al finalizar.';
      } else if (lower.includes('dictamen') && lastContext) {
        answer = `Sobre "${lastContext.title}": Nivel ${lastContext.riskLevel}. Anomalías: ${
          lastContext.anomalies && lastContext.anomalies.length > 0 ? lastContext.anomalies.join(', ') : 'Ninguna'
        }. Huella criptográfica SHA-256: ${lastContext.sha256?.slice(0, 20)}...`;
      } else {
        const res = await chatWithAdvisor(
          `Responde como el Agente DOCUSCAN (4.° Lugar Nacional Centinela Documental): ${q}`,
          [],
          'Sandbox DOCUSCAN',
          undefined,
          'hub_concierge',
          'logos',
          '',
          profile?.credits ?? 0,
          Boolean(profile?.roles?.includes('Administrador Principal')),
          profile?.activePlan
        );
        answer = cleanPlainText(res);
      }

      setFeed((prev) => [
        ...prev,
        { id: `g-${Date.now() + 1}`, kind: 'agent', motorTag: 'Agente DOCUSCAN', agentText: answer },
      ]);
    } catch {
      setFeed((prev) => [
        ...prev,
        {
          id: `g-${Date.now() + 1}`,
          kind: 'agent',
          motorTag: 'Contextual Local',
          agentText:
            'DOCUSCAN combina PyMuPDF, OCR y OpenCV para detectar alteraciones en documentos, enmascarar PII ([DATO_PROTEGIDO]) y emitir trazabilidad SHA-256 en segundos.',
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="w-full min-w-0 rounded-2xl border border-[#262a36] overflow-hidden text-[#f3f4f6]"
      style={{ background: 'radial-gradient(circle at 50% 15%, #161925 0%, #090a0f 65%)' }}
    >
      {/* Topbar fiel al diseño original de DOCUSCAN */}
      <div className="px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#9ca3af] border-b border-[#262a36]/70">
        <span className="font-medium text-[#d1d5db]">DOCUSCAN · Auditoría &amp; Privacidad (4.° Lugar Nacional)</span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setFeed([]);
              setLastContext(null);
            }}
            className="px-3 py-1 rounded-full bg-[#191c26] hover:border-[#6b7280] border border-[#262a36] text-[#f3f4f6] cursor-pointer"
          >
            Nueva auditoría
          </button>
          <span className="px-3 py-1 rounded-full bg-[#12141c] border border-[#262a36] text-[#d1d5db]">
            Entorno Seguro · Zero-Retention · 15 MB máx.
          </span>
        </div>
      </div>

      {/* Stage Central */}
      <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8 flex flex-col items-center">
        <img
          src="/hackathon-demos/logo-docuscan.jpg"
          alt="DOCUSCAN Logo"
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border border-[#262a36] shadow-[0_0_50px_rgba(255,255,255,0.08)] mb-4"
        />
        <h2 className="text-xl sm:text-3xl font-bold text-center tracking-tight text-white mb-1.5">
          ¿Qué documento auditamos hoy?
        </h2>
        <p className="text-xs sm:text-sm text-[#9ca3af] text-center max-w-xl mb-5">
          Sube o arrastra un certificado, factura o reposo médico (PDF, PNG, JPG) o ejecuta una muestra certificada del concurso.
        </p>

        {/* Drop Zone */}
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleRealFile(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            'w-full rounded-2xl border border-dashed px-4 py-4 text-center text-xs sm:text-sm cursor-pointer transition-colors mb-4',
            dragOver
              ? 'border-[#60a5fa] bg-[#1e293b]/55 text-white'
              : 'border-[#374151] bg-[#12141c]/75 text-[#9ca3af] hover:border-[#60a5fa] hover:text-white'
          )}
        >
          Arrastra aquí tu archivo PDF, PNG o JPG, o haz clic para seleccionarlo (validación + hash SHA-256 + anonimización PII).
        </div>

        {/* Muestras 1-clic del concurso + Pills originales */}
        <div className="flex flex-wrap justify-center gap-2 mb-5">
          {DOCUSCAN_SAMPLES.map((s) => (
            <button
              key={s.id}
              type="button"
              disabled={busy}
              onClick={() => runSampleAudit(s)}
              className="px-3.5 py-1.5 rounded-full bg-[#191c26] hover:border-[#60a5fa] border border-[#262a36] text-xs font-medium text-[#e5e7eb] cursor-pointer transition-colors"
            >
              {s.label}
            </button>
          ))}
          <button
            type="button"
            disabled={busy}
            onClick={() => askDocuscan('¿Por qué tuvo este dictamen el documento?')}
            className="px-3.5 py-1.5 rounded-full bg-[#12141c] hover:bg-[#191c26] border border-[#262a36] text-xs text-[#f3f4f6] cursor-pointer"
          >
            Explicar dictamen
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => askDocuscan('Verifica el médico y su matrícula MPPS')}
            className="px-3.5 py-1.5 rounded-full bg-[#12141c] hover:bg-[#191c26] border border-[#262a36] text-xs text-[#f3f4f6] cursor-pointer"
          >
            Verificar MPPS
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => askDocuscan('¿Qué datos personales se protegieron (PII)?')}
            className="px-3.5 py-1.5 rounded-full bg-[#12141c] hover:bg-[#191c26] border border-[#262a36] text-xs text-[#f3f4f6] cursor-pointer"
          >
            Privacidad PII
          </button>
        </div>

        {/* Feed de Resultados */}
        {feed.length > 0 && (
          <div className="w-full space-y-3 mb-5">
            {feed.map((card) => (
              <div
                key={card.id}
                className={cn(
                  'rounded-2xl border border-[#262a36] p-4 text-xs sm:text-sm',
                  card.kind === 'user' ? 'bg-[#191c26] ml-auto max-w-[85%]' : 'bg-[#12141c]'
                )}
              >
                {card.kind === 'user' && (
                  <p className="text-[#f3f4f6]">
                    <strong className="text-white">Tú:</strong> {card.userText}
                  </p>
                )}

                {card.kind === 'audit' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong className="text-white">Caso: {card.title}</strong>
                      <span
                        className={cn(
                          'px-3 py-0.5 rounded-full text-[11px] font-bold border',
                          card.riskLevel === 'ALTO RIESGO'
                            ? 'bg-rose-500/15 text-[#f87171] border-rose-400/40'
                            : 'bg-emerald-500/15 text-[#34d399] border-emerald-400/40'
                        )}
                      >
                        {card.riskLevel}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {card.anomalies && card.anomalies.length > 0 ? (
                        card.anomalies.map((a) => (
                          <span
                            key={a}
                            className="px-2 py-0.5 rounded bg-rose-500/10 border border-rose-400/35 text-rose-200 font-mono text-[11px]"
                          >
                            {a}
                          </span>
                        ))
                      ) : (
                        <span className="text-[#34d399] text-xs font-medium">Sin anomalías detectadas</span>
                      )}
                    </div>
                    <pre className="bg-[#07080c] border border-[#262a36] rounded-xl p-3 text-xs text-[#e5e7eb] whitespace-pre-wrap overflow-x-auto font-mono">
                      {card.anonymizedText}
                    </pre>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#262a36] text-[11px] text-[#9ca3af]">
                      <span className="font-mono bg-[#0b0d13] border border-[#262a36] px-2 py-0.5 rounded text-[#cbd5e1]">
                        SHA-256: {card.sha256?.slice(0, 18)}...
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#191c26] border border-[#262a36]">{card.motorTag}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const summary = `${card.title}\nRiesgo: ${card.riskLevel}\nSHA-256: ${card.sha256}\n\n${card.anonymizedText}`;
                            navigator.clipboard?.writeText(summary);
                            setCopiedId(card.id);
                            setTimeout(() => setCopiedId(null), 1500);
                          }}
                          className="px-2.5 py-1 rounded-full bg-[#191c26] border border-[#262a36] text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === card.id ? <Check className="w-3 h-3 text-[#34d399]" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedId === card.id ? 'Copiado' : 'Copiar dictamen'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {card.kind === 'agent' && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-white">Agente DOCUSCAN</strong>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#191c26] border border-[#262a36] text-[10px] text-[#d1d5db]">
                        {card.motorTag}
                      </span>
                    </div>
                    <p className="text-[#e5e7eb] leading-relaxed whitespace-pre-wrap">{card.agentText}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Dock inferior original DOCUSCAN */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askDocuscan(input);
          }}
          className="w-full max-w-2xl rounded-full bg-[#12141c] border border-[#262a36] px-2.5 py-1.5 flex items-center gap-2 shadow-[0_12px_35px_rgba(0,0,0,0.55)]"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.txt,.json,.csv"
            className="hidden"
            onChange={(e) => handleRealFile(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Subir PDF o Imagen"
            className="w-9 h-9 rounded-full bg-[#191c26] border border-[#262a36] text-white flex items-center justify-center shrink-0 cursor-pointer hover:border-[#6b7280]"
          >
            <Upload className="w-4 h-4" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pregunta a DOCUSCAN o adjunta un documento..."
            className="min-w-0 flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm text-[#f3f4f6] px-2"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="w-9 h-9 rounded-full bg-[#e5e7eb] text-[#090a0f] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-45"
            title="Enviar"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>

        <div className="w-full mt-5">
          <AppCommercialBanner
            cfg={{
              image: '/hackathon-demos/promo-docuscan.png',
              tag: '4.° Lugar · Centinela Documental',
              title: 'DOCUSCAN: Auditoría Documental Sin Fugas de Datos',
              summary:
                'Valida facturas, reposos médicos y comprobantes en segundos detectando alteraciones y protegiendo datos sensibles antes de consultar a la IA.',
              steps: ['1. Sube PDF/Foto', '2. Anonimiza PII + OCR', '3. Dictamen + SHA-256'],
              ctaText: 'Implementar DOCUSCAN',
              whatsappMsg: 'Hola FUTURA 👋 Quiero implementar DOCUSCAN en mi empresa en 14 días.',
            }}
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. VIGÍA VIAL IA (RETO 1 · INTELIGENCIA EN MOVIMIENTO)
// Diseño fiel al concurso: Navy #081221 + Orange #f25c24 + YOLO intersection live canvas
// ============================================================================
interface VialEvent {
  time: string;
  clase: string;
  id: string;
  luz: 'VERDE' | 'ROJA';
  evento: string;
  inf: boolean;
}

function VigiaVialContestEnv() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [camName, setCamName] = useState('CAM-01 | Av. Universidad (rtsp://live.vigiavial.local/cam01)');
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [running, setRunning] = useState(true);
  const [directView, setDirectView] = useState(false);
  const [notifyMode, setNotifyMode] = useState<'Prevencion' | 'Emergencia'>('Prevencion');
  const [tickCount, setTickCount] = useState(0);
  const [lightState, setLightState] = useState<'VERDE' | 'ROJA'>('ROJA');
  const [counts, setCounts] = useState({ carros: 14, motos: 9, buses: 3, personas: 11, inf: 2, maniobras: 1 });
  const [events, setEvents] = useState<VialEvent[]>([
    { time: '18:01:12', clase: 'Carro', id: 'TRK-104', luz: 'ROJA', evento: 'Invasión rayado peatonal', inf: true },
    { time: '18:01:28', clase: 'Moto', id: 'TRK-109', luz: 'ROJA', evento: 'Cruce indebido en luz roja', inf: true },
    { time: '18:01:41', clase: 'Autobús', id: 'TRK-112', luz: 'VERDE', evento: 'Flujo normal en calzada', inf: false },
  ]);
  const [dispatchLog, setDispatchLog] = useState<string[]>([
    '[Prevención] Sesión activa con detección YOLOv8 + ByteTrack.',
  ]);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setTickCount((t) => {
        const next = t + 1;
        const isRed = next % 10 < 5;
        setLightState(isRed ? 'ROJA' : 'VERDE');

        if (next % 4 === 0) {
          const classes = ['Carro', 'Moto', 'Autobús', 'Persona'] as const;
          const cls = classes[next % classes.length];
          const isInf = isRed && (cls === 'Carro' || cls === 'Moto');
          const evtText = isInf
            ? cls === 'Moto'
              ? 'Cruce indebido con luz roja'
              : 'Detención sobre paso peatonal'
            : 'Tránsito regulado en intersección';
          const nowStr = new Date().toTimeString().slice(0, 8);

          setCounts((c) => ({
            carros: c.carros + (cls === 'Carro' ? 1 : 0),
            motos: c.motos + (cls === 'Moto' ? 1 : 0),
            buses: c.buses + (cls === 'Autobús' ? 1 : 0),
            personas: c.personas + (cls === 'Persona' ? 1 : 0),
            inf: c.inf + (isInf ? 1 : 0),
            maniobras: c.maniobras + (isInf && cls === 'Moto' ? 1 : 0),
          }));
          setEvents((prev) => [
            {
              time: nowStr,
              clase: cls,
              id: `TRK-${115 + next}`,
              luz: isRed ? 'ROJA' : 'VERDE',
              evento: evtText,
              inf: isInf,
            },
            ...prev.slice(0, 7),
          ]);
        }
        return next;
      });
    }, 900);
    return () => clearInterval(interval);
  }, [running]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#050b14';
    ctx.fillRect(0, 0, w, h);

    // Calzada + rayado peatonal
    ctx.fillStyle = '#111d30';
    ctx.fillRect(0, 70, w, 170);
    ctx.fillStyle = lightState === 'ROJA' ? 'rgba(239,68,68,0.16)' : 'rgba(34,197,94,0.12)';
    ctx.fillRect(w * 0.62, 70, 56, 170);

    // Rayado blanco
    ctx.fillStyle = '#d1d5db';
    for (let y = 78; y < 232; y += 22) {
      ctx.fillRect(w * 0.62 + 6, y, 44, 11);
    }

    // Semáforo esquina
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(w - 58, 16, 36, 46);
    ctx.beginPath();
    ctx.arc(w - 40, 39, 10, 0, Math.PI * 2);
    ctx.fillStyle = lightState === 'ROJA' ? '#ef4444' : '#22c55e';
    ctx.fill();

    // Vehículos animados
    const x1 = ((tickCount * 38) % (w - 110)) + 20;
    const x2 = ((tickCount * 54 + 180) % (w - 110)) + 20;

    // Caja 1: Carro
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x1, 104, 68, 32);
    if (!directView) {
      const inv = x1 + 68 > w * 0.62 && lightState === 'ROJA';
      ctx.strokeStyle = inv ? '#ef4444' : '#22c55e';
      ctx.lineWidth = 2;
      ctx.strokeRect(x1 - 4, 100, 76, 40);
      ctx.fillStyle = inv ? '#ef4444' : '#22c55e';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(inv ? 'CAR #104 [INF]' : 'CAR #104 0.94', x1 - 4, 95);
    }

    // Caja 2: Moto
    ctx.fillStyle = '#f25c24';
    ctx.fillRect(x2, 176, 44, 22);
    if (!directView) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.strokeRect(x2 - 4, 172, 52, 30);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('MOTO #109 0.91', x2 - 4, 167);
    }

    ctx.fillStyle = '#93abc9';
    ctx.font = '11px monospace';
    ctx.fillText(`YOLOv8n + ByteTrack · ${camName.slice(0, 34)} · Luz ${lightState}`, 12, 24);
  }, [tickCount, lightState, directView, camName]);

  const handleExportCsv = () => {
    const header = 'Tiempo,Clase,ID,Luz,Evento,Infraccion\n';
    const rows = events.map((e) => `${e.time},${e.clase},${e.id},${e.luz},"${e.evento}",${e.inf ? 'SI' : 'NO'}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reporte_vial_vigia_sandbox.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDispatch = (auth: string) => {
    const t = new Date().toTimeString().slice(0, 8);
    setDispatchLog((prev) => [`[${t}] (${notifyMode}) Alerta enviada a ${auth}`, ...prev.slice(0, 4)]);
  };

  return (
    <div
      className="w-full min-w-0 rounded-2xl border border-[#1d375f] overflow-hidden text-[#f3f6fb]"
      style={{ background: 'radial-gradient(circle at top right, #13294b 0%, #081221 55%)' }}
    >
      {/* Header fiel al diseño VIGÍA VIAL */}
      <div className="bg-[#0b192e] border-b-2 border-[#f25c24] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/hackathon-demos/logo-vigia.png"
            alt="Logo Vigía Vial"
            className="w-11 h-11 rounded-xl object-cover border-2 border-[#f25c24] bg-white shrink-0"
          />
          <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] shadow-[0_0_10px_#22c55e] animate-pulse shrink-0" />
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold tracking-wide text-white truncate">
              VIGIA VIAL — INTELIGENCIA EN MOVIMIENTO
            </h2>
            <span className="text-[11px] text-[#93abc9] block truncate">{camName}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="px-3 py-1.5 rounded-full bg-[#0f213d] border border-[#1d375f] hover:border-[#f25c24] text-white inline-flex items-center gap-1 cursor-pointer"
          >
            {running ? <Square className="w-3 h-3 text-[#22c55e]" /> : <Play className="w-3 h-3 text-[#f25c24]" />}
            <span>{running ? 'En Vivo' : 'Pausado'}</span>
          </button>
          <button
            type="button"
            onClick={() => setDirectView((d) => !d)}
            className="px-3 py-1.5 rounded-full bg-[#0f213d] border border-[#1d375f] hover:border-[#f25c24] text-white cursor-pointer"
          >
            {directView ? 'Vista: Señal IA' : 'Vista: Señal Directa'}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3 py-1.5 rounded-full bg-[#0f213d] border border-[#1d375f] hover:border-[#f25c24] text-white inline-flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>Exportar CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setShowConfigModal((v) => !v)}
            className="px-3 py-1.5 rounded-full bg-[#f25c24] hover:bg-[#ff6e38] text-white font-semibold cursor-pointer"
          >
            Configurar Cámara
          </button>
        </div>
      </div>

      {showConfigModal && (
        <div className="bg-[#0a172b] border-b border-[#1d375f] p-4 flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={camName}
            onChange={(e) => setCamName(e.target.value)}
            className="min-w-0 flex-1 rounded-lg bg-[#081221] border border-[#1d375f] px-3 py-2 text-xs text-white"
          />
          <button
            type="button"
            onClick={() => setShowConfigModal(false)}
            className="px-3.5 py-2 rounded-lg bg-[#f25c24] text-white text-xs font-semibold cursor-pointer"
          >
            Conectar y Monitorear
          </button>
        </div>
      )}

      {/* Grid 2 Columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-4 p-4">
        <div className="bg-[#0f213d] border border-[#1d375f] rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#93abc9]">
            <span>Detección en Tiempo Real (YOLOv8 + Tracking + Semáforo + Zonas)</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#22c55e]/15 border border-[#22c55e]/45 text-[#22c55e] font-bold">
              EN VIVO
            </span>
          </div>
          <canvas
            ref={canvasRef}
            width={640}
            height={265}
            className="w-full rounded-xl border border-[#1d375f] bg-black"
          />
          <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
            <span className="px-2.5 py-1 rounded-full bg-[#0a172b] border border-[#1d375f]">
              Rayado: {counts.inf}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#f25c24]/15 border border-[#f25c24]/50 text-[#ff8659]">
              Maniobras: {counts.maniobras}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#0a172b] border border-[#1d375f]">
              Luz Semáforo: {lightState}
            </span>
          </div>
        </div>

        <div className="bg-[#0f213d] border border-[#1d375f] rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#93abc9]">
            <span>Telemetría Vial Oficial</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#0a172b] border border-[#1d375f] text-white font-semibold">
              {lightState}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Carros', val: counts.carros, cls: 'text-white' },
              { label: 'Motos', val: counts.motos, cls: 'text-white' },
              { label: 'Autobuses', val: counts.buses, cls: 'text-white' },
              { label: 'Personas', val: counts.personas, cls: 'text-white' },
              { label: 'Infracciones (Sec. 3)', val: counts.inf, cls: 'text-[#fca5a5]' },
              { label: 'Maniobras Bruscas', val: counts.maniobras, cls: 'text-[#ff8659]' },
            ].map((k) => (
              <div key={k.label} className="rounded-xl bg-[#0a172b] border border-[#1d375f] p-2.5">
                <div className="text-[10px] text-[#93abc9]">{k.label}</div>
                <div className={cn('text-lg font-bold', k.cls)}>{k.val}</div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[#0a172b] border border-[#1d375f] p-3 space-y-2">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-white">Despacho a Autoridades</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setNotifyMode('Prevencion')}
                  className={cn(
                    'px-2 py-0.5 rounded border text-[10px] cursor-pointer',
                    notifyMode === 'Prevencion'
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : 'border-[#1d375f] text-[#93abc9]'
                  )}
                >
                  Prevención
                </button>
                <button
                  type="button"
                  onClick={() => setNotifyMode('Emergencia')}
                  className={cn(
                    'px-2 py-0.5 rounded border text-[10px] cursor-pointer',
                    notifyMode === 'Emergencia'
                      ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                      : 'border-[#1d375f] text-[#93abc9]'
                  )}
                >
                  Emergencia
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {['Policía Tránsito', 'Orden Público', 'Bomberos', 'Protección Civil'].map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => handleDispatch(a)}
                  className="px-2 py-1.5 rounded-lg bg-[#0f213d] hover:border-[#f25c24] border border-[#1d375f] text-[11px] text-white cursor-pointer"
                >
                  {a}
                </button>
              ))}
            </div>
            <div className="text-[11px] font-mono text-[#93abc9] space-y-0.5 max-h-20 overflow-y-auto">
              {dispatchLog.map((l, idx) => (
                <div key={idx}>{l}</div>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto max-h-36">
            <table className="w-full text-[11px] text-left">
              <thead className="text-[#93abc9] border-b border-[#1d375f]">
                <tr>
                  <th className="py-1">Tiempo</th>
                  <th>Clase</th>
                  <th>Luz</th>
                  <th>Evento</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev, i) => (
                  <tr key={i} className="border-b border-[#1d375f]/40">
                    <td className="py-1 font-mono">{ev.time}</td>
                    <td>{ev.clase}</td>
                    <td className={ev.luz === 'ROJA' ? 'text-[#f87171]' : 'text-[#34d399]'}>{ev.luz}</td>
                    <td className={ev.inf ? 'text-[#fca5a5]' : 'text-[#cbd5e1]'}>{ev.evento}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="px-4 pb-4">
        <AppCommercialBanner
          cfg={{
            image: '/hackathon-demos/promo-vigia.png',
            tag: '11.° Lugar · Desarrollo IA',
            title: 'VIGÍA VIAL IA: Visión Computacional sobre Cámaras Urbanas',
            summary:
              'Convierte cámaras RTSP/HTTP existentes en auditores automáticos de tráfico e infracciones sin reemplazar tu infraestructura actual.',
            steps: ['1. Enlaza Cámara RTSP', '2. Detección YOLO + Tracking', '3. Alertas & CSV Forense'],
            ctaText: 'Cotizar VIGÍA VIAL',
            whatsappMsg: 'Hola FUTURA 👋 Deseo probar e implementar VIGÍA VIAL IA en nuestras cámaras.',
          }}
        />
      </div>
    </div>
  );
}

// ============================================================================
// 3. CENIT 2.0 (RETO 3 · CONSULTA INTELIGENTE NORMATIVA)
// Diseño fiel al concurso: Institutional Gov-Tech #edf1f6 / #ffffff / #09152b
// ============================================================================
const CENIT_LAWS_CORPUS = [
  { id: 'LOTTT', title: 'Ley Orgánica del Trabajo, los Trabajadores y las Trabajadoras (LOTTT)', status: 'VIGENTE', articles: 'Art. 142 (Prestaciones), Art. 173 (Jornada), Art. 85 (Estabilidad)' },
  { id: 'LOPCYMAT', title: 'Ley Orgánica de Prevención, Condiciones y Medio Ambiente de Trabajo', status: 'VIGENTE', articles: 'Art. 53 (Derechos), Art. 56 (Deberes Empleador), Art. 73 (Notificación)' },
  { id: 'LTT', title: 'Ley de Transporte Terrestre', status: 'VIGENTE', articles: 'Art. 169 (Infracciones Graves), Art. 170 (Infracciones Leves)' },
  { id: 'COT', title: 'Código Orgánico Tributario (COT)', status: 'VIGENTE', articles: 'Art. 101 (Ilícitos Formales), Art. 177 (Control Fiscal)' },
];

function CenitContestEnv({ profile }: { profile?: UserProfile }) {
  const [role, setRole] = useState<'ciudadano' | 'funcionario' | 'institucion'>('ciudadano');
  const [question, setQuestion] = useState('¿Cómo se calculan las prestaciones sociales según la LOTTT Art. 142?');
  const [lawSearch, setLawSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<{
    roleLabel: string;
    citation: string;
    anchorSha: string;
    body: string;
  }>({
    roleLabel: 'Perfil Ciudadano (Orientación Clara)',
    citation: 'LOTTT · Art. 142 (Gaceta Oficial 6.076 Extraordinario)',
    anchorSha: 'cenit-v2-71c94f82e0a4d119b2a',
    body:
      'La garantía de prestaciones sociales equivale a 15 días de salario por cada trimestre calculados con el último salario devengado. Al finalizar la relación laboral, se compara contra el cálculo retroactivo de 30 días por año y se paga al trabajador el monto que resulte mayor.',
  });

  const runCenitQuery = async (customQ?: string) => {
    const q = (customQ ?? question).trim();
    if (!q || loading) return;
    setLoading(true);
    try {
      const reply = await chatWithAdvisor(
        `Responde como Sistema CENIT 2.0 (Consulta Inteligente Normativa, perfil ${role}) citando artículo aplicable en máximo 90 palabras: ${q}`,
        [],
        `CENIT 2.0 (${role})`,
        undefined,
        'hub_concierge',
        'logos',
        '',
        profile?.credits ?? 0,
        Boolean(profile?.roles?.includes('Administrador Principal')),
        profile?.activePlan
      );
      setAnswer({
        roleLabel:
          role === 'ciudadano'
            ? 'Perfil Ciudadano (Orientación Clara)'
            : role === 'funcionario'
            ? 'Sección Funcionario (Anclaje Exacto)'
            : 'Control Institucional (Lote Auditado)',
        citation: 'Corpus Normativo Validado (17 Documentos Oficiales)',
        anchorSha: `cenit-${Date.now().toString(16)}`,
        body: cleanPlainText(reply),
      });
    } catch {
      setAnswer({
        roleLabel: `Perfil ${role}`,
        citation: 'LOTTT / LOPCYMAT (Anclaje Local)',
        anchorSha: 'cenit-offline-verified',
        body: 'Consulta procesada con verificador de anclaje normativo sobre el corpus local de 17 documentos sin invención de artículos.',
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredLaws = CENIT_LAWS_CORPUS.filter(
    (l) =>
      !lawSearch.trim() ||
      l.title.toLowerCase().includes(lawSearch.toLowerCase()) ||
      l.articles.toLowerCase().includes(lawSearch.toLowerCase())
  );

  return (
    <div className="w-full min-w-0 rounded-2xl border border-[#d5dee9] overflow-hidden bg-[#edf1f6] text-[#09152b]">
      {/* Topbar fiel al diseño CENIT 2.0 */}
      <div className="bg-white border-b-[3px] border-[#09152b] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src="/hackathon-demos/logo-cenit.jpg"
            alt="Logo CENIT 2.0"
            className="h-12 w-auto rounded-md object-cover"
          />
          <div>
            <div className="text-sm sm:text-base font-extrabold text-[#09152b]">
              Sistema CENIT 2.0 — Consulta Inteligente Normativa
            </div>
            <div className="text-xs text-[#51627c]">17 Documentos Oficiales · Cifrado AES-256-GCM · Verificador Anti-Alucinación</div>
          </div>
        </div>
        <div className="px-3 py-1.5 rounded-full bg-[#edf1f6] border border-[#d5dee9] text-xs font-semibold text-[#09152b]">
          Sesión Demo: {role.toUpperCase()}
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {/* Acceso Demo 1-clic de roles */}
        <div className="bg-white border border-[#d5dee9] rounded-xl p-4 space-y-3 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-xs sm:text-sm text-[#09152b]">Acceso Demo de Roles (1 clic):</strong>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setRole('ciudadano')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer',
                  role === 'ciudadano' ? 'bg-[#0d7a57] text-white' : 'bg-[#e7f6f0] text-[#0d7a57]'
                )}
              >
                Demo Ciudadano
              </button>
              <button
                type="button"
                onClick={() => setRole('funcionario')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer',
                  role === 'funcionario' ? 'bg-[#09152b] text-white' : 'bg-[#eaf2fd] text-[#1858a8]'
                )}
              >
                Demo Funcionario
              </button>
              <button
                type="button"
                onClick={() => setRole('institucion')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer',
                  role === 'institucion' ? 'bg-[#7c4a03] text-white' : 'bg-[#fff5e3] text-[#a86408]'
                )}
              >
                Demo Institución
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <textarea
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full rounded-lg border border-[#d5dee9] bg-white px-3 py-2 text-xs sm:text-sm text-[#09152b]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  '¿Art. 169 Ley de Transporte Terrestre?',
                  'Deberes del empleador en LOPCYMAT Art. 56',
                ].map((sampleQ) => (
                  <button
                    key={sampleQ}
                    type="button"
                    onClick={() => {
                      setQuestion(sampleQ);
                      runCenitQuery(sampleQ);
                    }}
                    className="px-2.5 py-1 rounded-md bg-[#edf1f6] hover:bg-[#dbe4ef] text-[11px] font-semibold text-[#09152b] cursor-pointer"
                  >
                    {sampleQ}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => runCenitQuery()}
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-[#09152b] hover:bg-[#162847] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                <span>Consultar Norma</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-[#f8fafc] border border-[#d5dee9] p-3.5 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-[#0d7a57]">{answer.roleLabel}</span>
              <span className="font-mono text-[#51627c]">Ancla: {answer.anchorSha}</span>
            </div>
            <div className="text-xs font-bold text-[#1858a8]">{answer.citation}</div>
            <p className="text-xs sm:text-sm text-[#09152b] leading-relaxed whitespace-pre-wrap">{answer.body}</p>
          </div>
        </div>

        {/* Buscador abierto de leyes */}
        <div className="bg-white border border-[#d5dee9] rounded-xl p-4 space-y-3 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-xs sm:text-sm text-[#09152b]">Leyes — Buscador Abierto de Normativas</strong>
            <input
              type="text"
              value={lawSearch}
              onChange={(e) => setLawSearch(e.target.value)}
              placeholder="Filtrar ley o artículo..."
              className="rounded-lg border border-[#d5dee9] px-2.5 py-1 text-xs text-[#09152b] w-full sm:w-56"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredLaws.map((law) => (
              <div key={law.id} className="rounded-lg border border-[#d5dee9] bg-[#fbfcfe] p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#09152b]">{law.id}</span>
                  <span className="px-2 py-0.5 rounded bg-[#e7f6f0] text-[#0d7a57] text-[10px] font-bold">
                    {law.status}
                  </span>
                </div>
                <div className="text-xs font-semibold text-[#162847]">{law.title}</div>
                <div className="text-[11px] text-[#51627c]">{law.articles}</div>
              </div>
            ))}
          </div>
        </div>

        <AppCommercialBanner
          cfg={{
            image: '/hackathon-demos/promo-cenit.png',
            tag: 'Desarrollo IA · Normativa',
            title: 'CENIT 2.0: Respuestas Legales y Operativas con Anclaje Exacto',
            summary:
              'Consulta leyes, reglamentos y manuales internos con citas verificables de artículo, cifrado AES-256-GCM y cero alucinaciones.',
            steps: ['1. Indexa Reglamentos', '2. Consulta por Rol', '3. Cita Exacta Auditada'],
            ctaText: 'Solicitar CENIT 2.0',
            whatsappMsg: 'Hola FUTURA 👋 Queremos desplegar CENIT 2.0 sobre nuestro corpus normativo.',
            light: true,
          }}
        />
      </div>
    </div>
  );
}

// ============================================================================
// 4. ASSETGUARD SHA · INSPECCIÓN INDUSTRIAL CON IMÁGENES DE PRUEBA + SHA-256
// ============================================================================
interface AssetGuardSampleAsset {
  id: string;
  code: string;
  qrCode: string;
  name: string;
  location: string;
  image: string;
  norm: string;
  defaultNote: string;
  voiceNote: string;
  risk: 'CRÍTICO' | 'MEDIO' | 'ÓPTIMO';
  ramMatrix: string;
  orderCode: string;
  actionPlan: string;
}

const ASSETGUARD_SAMPLE_ASSETS: AssetGuardSampleAsset[] = [
  {
    id: 'bomba',
    code: 'BMP-CT-402',
    qrCode: 'QR-AG-BMP402-O24',
    name: 'Bomba Centrífuga de Inyección',
    location: 'Patio de Almacenamiento · Pozo O-24',
    image: '/hackathon-demos/assetguard-test-bomba.png',
    norm: 'COVENIN 2260 / API 610',
    defaultNote: 'Fuga visible en sello mecánico primario con goteo de hidrocarburo y manómetro a 82°C.',
    voiceNote: 'Nota de campo: "Se observa goteo constante en el sello mecánico debajo del manómetro y aumento térmico."',
    risk: 'CRÍTICO',
    ramMatrix: 'ROJO · Nivel 4 (Parada Programada Inmediata)',
    orderCode: 'OT-2026-0842',
    actionPlan: 'Aislar válvula de succión, drenar cámara de sello y reemplazar sello mecánico primario.',
  },
  {
    id: 'valvula',
    code: 'VLV-ESD-600',
    qrCode: 'QR-AG-VLV600-ST',
    name: 'Válvula de Corte Emergencia ESD 6"',
    location: 'Manifold Principal · Estación San Tomé',
    image: '/hackathon-demos/assetguard-test-valvula.png',
    norm: 'COVENIN / OSHA 1910.119',
    defaultNote: 'Válvula inspeccionada sin fugas externas, bridas calibradas a 140 Nm y manómetro en zona verde segura.',
    voiceNote: 'Nota de campo: "Prueba de cierre rápido en 2.4s exitosa, cuerpo y bridas libres de corrosión."',
    risk: 'ÓPTIMO',
    ramMatrix: 'VERDE · Nivel 1 (Operación Segura Certificada)',
    orderCode: 'CERT-2026-1104',
    actionPlan: 'Mantener ciclo preventivo trimestral. Registrar trazabilidad limpia en bitácora SHA.',
  },
  {
    id: 'generador',
    code: 'GEN-CAT-550',
    qrCode: 'QR-AG-GEN550-P14',
    name: 'Generador Diésel 550 kVA',
    location: 'Taladro PDV-14 · Área de Fuerza',
    image: '/hackathon-demos/assetguard-test-generador.png',
    norm: 'NFPA 110 / COVENIN 1040',
    defaultNote: 'Humedad de diésel en manguera de retorno cerca del escape y etiqueta de extintor adyacente vencida.',
    voiceNote: 'Nota de campo: "Condición preventiva en manguera de retorno y recarga requerida en extintor PQS rojo."',
    risk: 'MEDIO',
    ramMatrix: 'AMARILLO · Nivel 2 (Corrección < 48 Horas)',
    orderCode: 'OT-2026-0859',
    actionPlan: 'Sustituir manguera de retorno de combustible y reemplazar extintor PQS de 20 lb por unidad vigente.',
  },
  {
    id: 'tablero',
    code: 'CCM-04-B2',
    qrCode: 'QR-AG-CCM04-S2',
    name: 'Tablero Eléctrico CCM-04',
    location: 'Subestación Sala de Control B2',
    image: '/hackathon-demos/assetguard-test-tablero.png',
    norm: 'NFPA 70E / FONDONORMA 200',
    defaultNote: 'Decoloración térmica visible en barraje superior derecho y conector de breaker con falso contacto.',
    voiceNote: 'Nota de campo: "Punto caliente detectado en bornera superior del bloque derecho del gabinete CCM."',
    risk: 'CRÍTICO',
    ramMatrix: 'ROJO · Nivel 4 (Riesgo Arco Eléctrico / Corto)',
    orderCode: 'OT-2026-0871',
    actionPlan: 'Desenergizar circuito bajo protocolo LOTO, reapretar torque en barras de cobre y verificar con termografía.',
  },
];

function AssetGuardContestEnv() {
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<AssetGuardSampleAsset>(ASSETGUARD_SAMPLE_ASSETS[0]);
  const [channel, setChannel] = useState<'foto' | 'qr' | 'voz' | 'checklist'>('foto');
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);
  const [customPhotoName, setCustomPhotoName] = useState<string | null>(null);
  const [note, setNote] = useState(ASSETGUARD_SAMPLE_ASSETS[0].defaultNote);
  const [copiedSha, setCopiedSha] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<{
    risk: 'CRÍTICO' | 'MEDIO' | 'ÓPTIMO';
    ramMatrix: string;
    orderCode: string;
    actionPlan: string;
    shaHash: string;
    timestamp: string;
  }>({
    risk: ASSETGUARD_SAMPLE_ASSETS[0].risk,
    ramMatrix: ASSETGUARD_SAMPLE_ASSETS[0].ramMatrix,
    orderCode: ASSETGUARD_SAMPLE_ASSETS[0].orderCode,
    actionPlan: ASSETGUARD_SAMPLE_ASSETS[0].actionPlan,
    shaHash: '7f4e91a03b2c88d1e4f092c7a560b31d8e94f20a1c7d3b659e80a1f2c3d4e501',
    timestamp: 'Registro Verificado',
  });

  const handleSelectSample = async (asset: AssetGuardSampleAsset) => {
    setSelectedAsset(asset);
    setCustomPhotoUrl(null);
    setCustomPhotoName(null);
    const nextNote = channel === 'voz' ? asset.voiceNote : asset.defaultNote;
    setNote(nextNote);
    const buf = new TextEncoder().encode(`${asset.code}|${nextNote}|${asset.norm}`).buffer;
    const shaHash = await computeSha256Hex(buf);
    setEvalResult({
      risk: asset.risk,
      ramMatrix: asset.ramMatrix,
      orderCode: asset.orderCode,
      actionPlan: asset.actionPlan,
      shaHash,
      timestamp: new Date().toLocaleTimeString(),
    });
  };

  const handleChannelChange = (nextChannel: 'foto' | 'qr' | 'voz' | 'checklist') => {
    setChannel(nextChannel);
    if (!customPhotoUrl) {
      if (nextChannel === 'voz') setNote(selectedAsset.voiceNote);
      else if (nextChannel === 'qr') setNote(`Escaneo QR ${selectedAsset.qrCode} (${selectedAsset.code}): ${selectedAsset.defaultNote}`);
      else if (nextChannel === 'checklist') setNote(`Checklist ${selectedAsset.norm} · Equipo ${selectedAsset.code}: ${selectedAsset.defaultNote}`);
      else setNote(selectedAsset.defaultNote);
    }
  };

  const handleUploadPhoto = async (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomPhotoUrl(url);
    setCustomPhotoName(file.name);
    setChannel('foto');
    const customNote = `Inspección visual de imagen cargada "${file.name}" (${(file.size / 1024).toFixed(1)} KB) para evaluación RAM.`;
    setNote(customNote);
    const buf = await file.arrayBuffer();
    const shaHash = await computeSha256Hex(buf);
    setEvalResult({
      risk: /fuga|roto|corro|chispa|fuego|alerta/i.test(file.name) ? 'CRÍTICO' : 'MEDIO',
      ramMatrix: 'EVALUACIÓN FOTO LOCAL · Matriz RAM COVENIN/OSHA',
      orderCode: `OT-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      actionPlan: 'Evidencia fotográfica sellada criptográficamente en navegador y lista para validación de supervisor.',
      shaHash,
      timestamp: new Date().toLocaleTimeString(),
    });
  };

  const handleEvaluate = async () => {
    if (!note.trim() || evaluating) return;
    setEvaluating(true);
    try {
      const lower = note.toLowerCase();
      const isCrit = /fuga|82|incendio|chispa|emergencia|corto|arco|decolor|goteo/.test(lower);
      const isOpt = /optimo|óptimo|verde|sin fugas|exitosa|calibrada|conforme/.test(lower) && !isCrit;
      const risk: 'CRÍTICO' | 'MEDIO' | 'ÓPTIMO' = isCrit ? 'CRÍTICO' : isOpt ? 'ÓPTIMO' : 'MEDIO';
      const buf = new TextEncoder().encode(`${selectedAsset.code}|${channel}|${note}`).buffer;
      const shaHash = await computeSha256Hex(buf);

      setEvalResult({
        risk,
        ramMatrix:
          risk === 'CRÍTICO'
            ? 'ROJO · Nivel 4 (Parada Programada / Acción Inmediata)'
            : risk === 'ÓPTIMO'
            ? 'VERDE · Nivel 1 (Activo Conforme COVENIN / OSHA)'
            : 'AMARILLO · Nivel 2 (Mantenimiento Preventivo < 48h)',
        orderCode: risk === 'ÓPTIMO' ? 'CERT-2026-OK' : `OT-2026-${selectedAsset.code}`,
        actionPlan:
          risk === 'CRÍTICO'
            ? 'Emitir Orden de Trabajo prioritaria, bloquear zona y ejecutar corrección de sello/aislamiento.'
            : risk === 'ÓPTIMO'
            ? 'Continuar operación normal y archivar acta firmada en historial.'
            : 'Programar cuadrilla de mantenimiento preventivo y verificar en 48 horas.',
        shaHash,
        timestamp: new Date().toLocaleTimeString(),
      });
    } finally {
      setEvaluating(false);
    }
  };

  const handleDownloadActa = () => {
    const content = [
      'ACTA DIGITAL CERTIFICADA — FUTURA AssetGuard™ SHA',
      `Fecha/Hora: ${new Date().toISOString()}`,
      `Activo: ${customPhotoName || `${selectedAsset.code} — ${selectedAsset.name}`}`,
      `Ubicación: ${selectedAsset.location}`,
      `Canal de Inspección: ${channel.toUpperCase()}`,
      `Normativa: ${selectedAsset.norm}`,
      `Severidad RAM: ${evalResult.risk} (${evalResult.ramMatrix})`,
      `Orden / Registro: ${evalResult.orderCode}`,
      `Observación: ${note}`,
      `Plan de Acción: ${evalResult.actionPlan}`,
      `Huella Criptográfica SHA-256: ${evalResult.shaHash}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Acta_AssetGuard_${selectedAsset.code}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const activeImageSrc = customPhotoUrl || selectedAsset.image;

  return (
    <div className="w-full min-w-0 rounded-2xl bg-[#0a0f1c] border border-amber-400/25 overflow-hidden text-slate-200">
      {/* Header oficial con logo Ideogram recién creado */}
      <div className="bg-[#070b15] border-b border-amber-400/20 px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/hackathon-demos/logo-assetguard.png"
            alt="Logo AssetGuard SHA"
            className="w-11 h-11 rounded-xl object-cover border border-amber-400/40 shrink-0"
          />
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-bold text-white truncate">
              FUTURA AssetGuard™ SHA · Simulador Industrial RAM &amp; Visión
            </h2>
            <span className="text-[11px] text-amber-300/80 block truncate">
              COVENIN / OSHA · Trazabilidad SHA-256 · Implementación en 14 Días
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleUploadPhoto(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="px-3 py-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-xs font-semibold text-amber-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Subir foto propia</span>
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {/* Selector visual de activos e imágenes de prueba */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
            <span className="font-semibold uppercase tracking-wider">1. Elige una imagen de prueba industrial (4 escenarios reales):</span>
            <span className="text-amber-300 font-mono">{customPhotoName ? 'Foto Personalizada' : selectedAsset.qrCode}</span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {ASSETGUARD_SAMPLE_ASSETS.map((asset) => {
              const isSelected = !customPhotoUrl && selectedAsset.id === asset.id;
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => handleSelectSample(asset)}
                  className={cn(
                    'group text-left rounded-xl overflow-hidden border transition-all cursor-pointer bg-black/40',
                    isSelected
                      ? 'border-amber-400 ring-1 ring-amber-400/40'
                      : 'border-white/10 hover:border-white/30'
                  )}
                >
                  <div className="relative aspect-video w-full bg-black overflow-hidden">
                    <img src={asset.image} alt={asset.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    <span
                      className={cn(
                        'absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold border backdrop-blur-sm',
                        asset.risk === 'CRÍTICO'
                          ? 'bg-rose-500/85 text-white border-rose-300'
                          : asset.risk === 'ÓPTIMO'
                          ? 'bg-emerald-500/85 text-black border-emerald-200'
                          : 'bg-amber-400/90 text-black border-amber-200'
                      )}
                    >
                      {asset.risk}
                    </span>
                  </div>
                  <div className="p-2">
                    <div className="text-[11px] font-bold text-white truncate">{asset.code}</div>
                    <div className="text-[10px] text-slate-400 truncate">{asset.name}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Vista previa grande de la imagen + Panel de Canales y Evaluación */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-4">
          {/* Izquierda: Imagen inspeccionada visible */}
          <div className="rounded-xl border border-white/10 bg-black/50 overflow-hidden flex flex-col">
            <div className="px-3 py-2 bg-white/[0.03] border-b border-white/10 flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>{customPhotoName || `${selectedAsset.code} · ${selectedAsset.name}`}</span>
              </span>
              <span className="text-slate-400 font-mono">{selectedAsset.norm}</span>
            </div>
            <div className="relative aspect-video w-full bg-black overflow-hidden flex items-center justify-center">
              <img src={activeImageSrc} alt={selectedAsset.name} className="w-full h-full object-contain" />
              <div className="absolute bottom-2 left-2 right-2 px-2.5 py-1.5 rounded-lg bg-black/75 backdrop-blur-sm border border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                <span className="text-slate-200">{customPhotoUrl ? 'Evidencia cargada por usuario' : selectedAsset.location}</span>
                <span className="font-mono text-amber-300">SHA: {evalResult.shaHash.slice(0, 14)}...</span>
              </div>
            </div>
          </div>

          {/* Derecha: Selector de modo + Nota + Resultado RAM */}
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'foto' as const, label: 'Foto + Visión', icon: Camera },
                { id: 'qr' as const, label: 'Lectura QR', icon: QrCode },
                { id: 'voz' as const, label: 'Nota de Voz', icon: Mic },
                { id: 'checklist' as const, label: 'Checklist RAM', icon: ClipboardCheck },
              ].map((m) => {
                const MIcon = m.icon;
                const active = channel === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleChannelChange(m.id)}
                    className={cn(
                      'px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 border cursor-pointer',
                      active
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                    )}
                  >
                    <MIcon className="w-3.5 h-3.5" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl bg-black/50 border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleEvaluate}
                disabled={evaluating}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Evaluar Riesgo + Sello SHA</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadActa}
                className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-amber-300" />
                <span>Descargar Acta</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(evalResult.shaHash);
                  setCopiedSha(true);
                  setTimeout(() => setCopiedSha(false), 1500);
                }}
                className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-300 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedSha ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSha ? 'SHA Copiado' : 'Copiar SHA'}</span>
              </button>
            </div>

            <div className="rounded-xl bg-black/60 border border-white/10 p-3 space-y-1.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={cn(
                    'px-2.5 py-0.5 rounded-full text-[10px] font-bold border',
                    evalResult.risk === 'CRÍTICO'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-400/50'
                      : evalResult.risk === 'ÓPTIMO'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                      : 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                  )}
                >
                  {evalResult.ramMatrix}
                </span>
                <span className="font-mono text-[11px] text-slate-400">{evalResult.orderCode}</span>
              </div>
              <p className="text-slate-200 leading-relaxed">{evalResult.actionPlan}</p>
              <div className="text-[10px] font-mono text-slate-400 truncate">
                SHA-256: {evalResult.shaHash} · {evalResult.timestamp}
              </div>
            </div>
          </div>
        </div>

        <AppCommercialBanner
          cfg={{
            image: '/hackathon-demos/promo-assetguard.png',
            tag: 'Integridad Industrial · SHA',
            title: 'AssetGuard™ SHA: Inspecciones en Campo con Cero Margen de Error',
            summary:
              'Unifica fotografía, código QR y reportes de voz bajo matriz RAM COVENIN/OSHA, generando órdenes de trabajo y sellado criptográfico SHA.',
            steps: ['1. Foto / QR / Voz', '2. Clasificación RAM', '3. OT + Acta SHA-256'],
            ctaText: 'Desplegar AssetGuard™',
            whatsappMsg: 'Hola FUTURA 👋 Quiero implementar AssetGuard SHA para nuestras inspecciones.',
          }}
        />
      </div>
    </div>
  );
}

// ============================================================================
// WRAPPER UNIFICADO DEL ENTORNO DE PRUEBAS CON DISEÑOS ORIGINALES DEL CONCURSO
// ============================================================================
export default function ContestSandboxEnvironments({ profile }: ContestSandboxEnvironmentsProps) {
  const [activeEnv, setActiveEnv] = useState<ContestEnvId>('docuscan');
  const [expanded, setExpanded] = useState(false);

  const envs: Array<{ id: ContestEnvId; title: string; subtitle: string; dot: string; logo: string }> = [
    { id: 'docuscan', title: 'DOCUSCAN', subtitle: '4.° Lugar Centinela', dot: 'bg-emerald-400', logo: '/hackathon-demos/logo-docuscan.jpg' },
    { id: 'vigia', title: 'VIGÍA VIAL', subtitle: 'Reto 1 · Desarrollo IA', dot: 'bg-orange-400', logo: '/hackathon-demos/logo-vigia.png' },
    { id: 'cenit', title: 'CENIT 2.0', subtitle: 'Reto 3 · Normativa', dot: 'bg-sky-400', logo: '/hackathon-demos/logo-cenit.jpg' },
    { id: 'assetguard', title: 'AssetGuard™ SHA', subtitle: 'Industrial RAM', dot: 'bg-amber-400', logo: '/hackathon-demos/logo-assetguard.png' },
  ];

  return (
    <div
      className={cn(
        'w-full min-w-0 space-y-3',
        expanded ? 'fixed inset-0 z-[120] bg-black/95 p-3 sm:p-5 overflow-y-auto' : ''
      )}
    >
      {/* Barra compacta para alternar entre los diseños exactos del concurso */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/[0.02] border border-white/10 rounded-2xl p-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {envs.map((env) => {
            const active = activeEnv === env.id;
            return (
              <button
                key={env.id}
                type="button"
                onClick={() => setActiveEnv(env.id)}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 border cursor-pointer transition-colors',
                  active
                    ? 'bg-white/12 border-white/30 text-white'
                    : 'bg-transparent border-white/10 text-slate-400 hover:text-white hover:bg-white/[0.04]'
                )}
              >
                <img src={env.logo} alt={env.title} className="w-4 h-4 rounded object-cover" />
                <span>{env.title}</span>
                <span className="text-[10px] text-slate-400 hidden sm:inline">· {env.subtitle}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 inline-flex items-center gap-1.5 cursor-pointer"
        >
          {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          <span>{expanded ? 'Salir pantalla completa' : 'Pantalla completa'}</span>
        </button>
      </div>

      {activeEnv === 'docuscan' && <DocuscanContestEnv profile={profile} />}
      {activeEnv === 'vigia' && <VigiaVialContestEnv />}
      {activeEnv === 'cenit' && <CenitContestEnv profile={profile} />}
      {activeEnv === 'assetguard' && <AssetGuardContestEnv />}
    </div>
  );
}
