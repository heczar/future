import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Cpu, 
  Bot, 
  Zap, 
  Activity, 
  Radio, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight, 
  Camera, 
  Mic, 
  QrCode, 
  Layers, 
  Server, 
  Database, 
  TrendingUp, 
  ChevronRight, 
  ExternalLink, 
  Sparkles, 
  Flame, 
  Wrench, 
  BarChart3, 
  Lock, 
  Check, 
  Terminal,
  Send,
  Building2,
  RefreshCw
} from 'lucide-react';

interface AssetGuardLandingProps {
  onBackToApp?: () => void;
}

interface SimulatedAsset {
  id: string;
  code: string;
  name: string;
  category: 'Bombas y Válvulas' | 'Taladros y Fuerza' | 'Generadores y Motores' | 'Tanques y Manifolds';
  location: string;
  hours: number;
  lastInspection: string;
  status: 'optimal' | 'warning' | 'critical';
  defectSample: string;
  defectAudioNote: string;
}

const SAMPLE_ASSETS: SimulatedAsset[] = [
  {
    id: 'ast-101',
    code: 'BMP-CT-402',
    name: 'Bomba Centrífuga Multietapa de Inyección',
    category: 'Bombas y Válvulas',
    location: 'Patio de Almacenamiento • Pozo O-24',
    hours: 4280,
    lastInspection: 'Hace 3 semanas',
    status: 'critical',
    defectSample: 'Fuga visible por sello mecánico primario con goteo de hidrocarburo y aumento de vibración en cojinetes.',
    defectAudioNote: '"Detectamos goteo constante en el sello y temperatura superficial a 82°C. Riesgo de recalentamiento inminente."'
  },
  {
    id: 'ast-102',
    code: 'VLV-ESD-600',
    name: 'Válvula de Corte Rápido de Emergencia (ESD 6" ANSI 600)',
    category: 'Bombas y Válvulas',
    location: 'Manifold de Producción • Estación San Tomé',
    hours: 8910,
    lastInspection: 'Ayer',
    status: 'optimal',
    defectSample: 'Inspección periódica completada. Vástago libre de corrosión, torque calibrado a 140 Nm, cero fugas.',
    defectAudioNote: '"Prueba de ciclado exitosa. Tiempo de cierre en 2.4 segundos, conforme a norma COVENIN / OSHA."'
  },
  {
    id: 'ast-103',
    code: 'GEN-CAT-550',
    name: 'Generador Diésel Caterpillar 550 kVA (Auxiliar Taladro)',
    category: 'Generadores y Motores',
    location: 'Taladro PDV-14 • Área de Fuerza',
    hours: 12450,
    lastInspection: 'Hace 5 días',
    status: 'warning',
    defectSample: 'Microfuga en manguera de retorno de combustible sobre el bloque caliente. Extintor adyacente vencido.',
    defectAudioNote: '"Condición insegura detectada: retorno de diésel goteando cerca del escape y extintor PQS con carga despresurizada."'
  }
];

export const AssetGuardLanding: React.FC<AssetGuardLandingProps> = ({ onBackToApp }) => {
  const WHATSAPP_BASE = "https://wa.me/584220596313";

  // Simulator state
  const [selectedAsset, setSelectedAsset] = useState<SimulatedAsset>(SAMPLE_ASSETS[0]);
  const [isAgentRunning, setIsAgentRunning] = useState(false);
  const [agentStep, setAgentStep] = useState<number>(0);
  const [agentOutput, setAgentOutput] = useState<{
    riskLevel: 'BAJO' | 'MEDIO' | 'CRÍTICO';
    action: string;
    ramMatrix: string;
    coveninNotice: string;
    dispatchWorkOrder: boolean;
  } | null>(null);

  // Form contact state
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [serviceType, setServiceType] = useState('Servicios a Taladros y Pozos');

  const runAgenticInspection = () => {
    setIsAgentRunning(true);
    setAgentStep(1);
    setAgentOutput(null);

    setTimeout(() => setAgentStep(2), 800);
    setTimeout(() => setAgentStep(3), 1600);
    setTimeout(() => {
      setAgentStep(4);
      setIsAgentRunning(false);

      if (selectedAsset.status === 'critical') {
        setAgentOutput({
          riskLevel: 'CRÍTICO',
          action: 'BLOQUEO PREVENTIVO INMEDIATO (LOTO)',
          ramMatrix: 'Riesgo 4D (Parada no programada / Peligro Ambiental)',
          coveninNotice: 'No-Conformidad Grave s/ Norma COVENIN 2260 y OSHA 1910. Alerta enviada a Superintendente de Campo.',
          dispatchWorkOrder: true
        });
      } else if (selectedAsset.status === 'warning') {
        setAgentOutput({
          riskLevel: 'MEDIO',
          action: 'ORDEN DE CORRECCIÓN EN 24 HORAS',
          ramMatrix: 'Riesgo 3C (Riesgo de Incendio Controlable)',
          coveninNotice: 'Condición Insegura detectada. Requiere cambio de manguera presurizada y sustitución inmediata de extintor.',
          dispatchWorkOrder: true
        });
      } else {
        setAgentOutput({
          riskLevel: 'BAJO',
          action: 'CERTIFICACIÓN DE OPERATIVIDAD APROBADA',
          ramMatrix: 'Riesgo 1A (Condición Segura)',
          coveninNotice: 'Activo certificado para continuar en línea por 720 horas operativas adicionales sin observaciones.',
          dispatchWorkOrder: false
        });
      }
    }, 2400);
  };

  const buildWhatsAppConsultation = (customNote?: string) => {
    let msg = `Hola Héctor, estoy viendo la solución *FUTURA AssetGuard* (futura.com.ve/assetguard). `;
    if (companyName) msg += `Empresa: *${companyName}*. `;
    if (contactName) msg += `Contacto: *${contactName}*. `;
    msg += `Sector: *${serviceType}*. `;
    if (customNote) {
      msg += `Interés específico: ${customNote}. `;
    } else {
      msg += `Nos interesa agendar una demostración técnica de la arquitectura de agentes de inspección y seguridad SHA para nuestras operaciones.`;
    }
    return `${WHATSAPP_BASE}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="min-h-screen bg-[#070A11] text-slate-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      
      {/* BACKGROUND SCI-FI & INDUSTRIAL GRIDS */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] bg-gradient-to-b from-emerald-500/10 via-cyan-500/10 to-transparent blur-[140px] rounded-full" />
        <div className="absolute top-[800px] -left-40 w-[600px] h-[600px] bg-amber-500/5 blur-[150px] rounded-full" />
        <div className="absolute top-[1800px] -right-40 w-[700px] h-[700px] bg-emerald-500/10 blur-[160px] rounded-full" />
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      {/* TOP INDUSTRIAL HEADER */}
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-[#070A11]/85 border-b border-white/10 px-4 sm:px-8 py-3.5 transition-all">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {onBackToApp && (
              <button 
                onClick={onBackToApp}
                className="text-xs font-mono font-bold text-slate-400 hover:text-white px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 transition-colors flex items-center gap-1.5"
              >
                <span>←</span>
                <span>Ecosistema FUTURA</span>
              </button>
            )}
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_12px_#10B981]" />
              <span className="font-mono font-black text-white tracking-widest text-sm uppercase">
                FUTURA <span className="text-emerald-400">ASSETGUARD</span>
              </span>
              <span className="hidden sm:inline-block text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                INDUSTRIAL AGENTIC OS
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="#demo-simulador"
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-emerald-300 transition-colors"
            >
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              <span>Simulador de Agente</span>
            </a>
            <a 
              href={buildWhatsAppConsultation()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 px-3.5 py-1.5 rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all"
            >
              <span>Solicitar Diagnóstico</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative z-10 pt-16 pb-12 sm:pt-24 sm:pb-20 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto text-center space-y-8">
          
          {/* BADGE */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-semibold">
            <Bot className="w-4 h-4 text-emerald-400 animate-spin-slow" />
            <span>ARQUITECTURA DE AGENTES AUTÓNOMOS • PETRÓLEO & ENERGÍA</span>
          </div>

          {/* MAIN HEADLINE */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.1]">
            Inspección de Equipos y Seguridad Industrial (SHA){' '}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              en un Solo Escaneo Agéntico
            </span>
          </h1>

          {/* SUBTITLE */}
          <p className="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
            FUTURA no es solo publicidad: <strong>industrializamos el desarrollo de agentes de software personalizados</strong>. 
            <strong> AssetGuard™</strong> unifica la integridad mecánica de activos críticos y la auditoría de riesgos SHA 
            mediante visión computacional y dictado de voz en campo, erradicando el papeleo y alertando antes de que una falla paralice tu operación.
          </p>

          {/* CTAS */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <a 
              href="#demo-simulador"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-sm sm:text-base shadow-[0_0_25px_rgba(16,185,129,0.35)] hover:shadow-[0_0_35px_rgba(16,185,129,0.5)] transition-all transform hover:-translate-y-0.5"
            >
              <Cpu className="w-5 h-5 text-slate-950" />
              <span>Probar Simulador de Agente en Vivo</span>
            </a>
            <a 
              href={buildWhatsAppConsultation("Implementación piloto en campo")}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold text-sm sm:text-base transition-all"
            >
              <span>Hablar con Dirección de Ingeniería</span>
              <ExternalLink className="w-4 h-4 text-slate-400" />
            </a>
          </div>

          {/* HARD INDUSTRIAL METRICS */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-12 border-t border-white/10 text-left">
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="text-3xl font-extrabold text-emerald-400 font-mono">-85%</div>
              <div className="text-xs text-slate-400 mt-1">Tiempo de transcripción de informes técnicos y libros SHA</div>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="text-3xl font-extrabold text-white font-mono">100%</div>
              <div className="text-xs text-slate-400 mt-1">Trazabilidad con GPS, sellos de tiempo y firma digital</div>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="text-3xl font-extrabold text-cyan-400 font-mono">0 Papel</div>
              <div className="text-xs text-slate-400 mt-1">Digitalización total desde el teléfono del inspector</div>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="text-3xl font-extrabold text-amber-400 font-mono">24/7</div>
              <div className="text-xs text-slate-400 mt-1">Vigilancia predictiva de riesgo operacional y paradas</div>
            </div>
          </div>

        </div>
      </section>

      {/* WHY INDUSTRIAL AGENTIC AI (THE REAL TECH PHILOSOPHY) */}
      <section className="relative z-10 py-16 px-4 sm:px-8 bg-black/30 border-y border-white/5">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="text-center space-y-3">
            <span className="text-xs font-mono font-bold tracking-widest text-emerald-400 uppercase">
              DESARROLLO TECNOLÓGICO REAL
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              ¿Por qué un Sistema Agéntico y no un simple software de inventario?
            </h2>
            <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
              Un software tradicional espera a que una persona transcriba datos en una computadora. 
              <strong> Los agentes de FUTURA razonan en campo</strong>: entienden normas técnicas, interpretan audios y fotos de averías mecánicas y toman decisiones de mitigación en tiempo real.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-emerald-500/20 hover:border-emerald-500/40 transition-all space-y-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Camera className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">1. Agente de Percepción Técnica</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                El inspector toma una foto de una brida con fuga, una correa desalineada o un manómetro roto. El agente procesa la imagen, reconoce el componente y extrae la severidad del daño sin que el técnico deba redactar párrafos complejos.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.02] border border-cyan-500/20 hover:border-cyan-500/40 transition-all space-y-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">2. Agente de Cumplimiento SHA (RAM / COVENIN)</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                La IA evalúa la condición contra la matriz de riesgos de la empresa (RAM) y normativas de seguridad de la industria. Si hay riesgo de incendio o daño a personas, categoriza la no-conformidad y activa el protocolo de contingencia.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.02] border border-amber-500/20 hover:border-amber-500/40 transition-all space-y-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">3. Agente de Acción y Despacho Inmediato</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                No se queda en un reporte archivado. El agente genera automáticamente la orden de trabajo en el taller, reserva el repuesto en almacén y envía una alerta directa a la gerencia de operaciones antes de la falla catastrófica.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE INTERACTIVE SIMULATOR (SHOWCASE FOR TOMORROW'S FAIR) */}
      <section id="demo-simulador" className="relative z-10 py-16 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-8">
          
          <div className="text-center space-y-2">
            <span className="text-xs font-mono font-bold tracking-widest text-emerald-400 uppercase">
              EXPERIENCIA EN VIVO
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              Simulador de Inspección Agéntica en Campo
            </h2>
            <p className="text-sm text-slate-400 max-w-xl mx-auto">
              Selecciona un activo crítico de la flota, activa el agente y observa cómo procesa la auditoría técnica y de seguridad en segundos.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* ASSET SELECTOR & INPUT CARD (LEFT) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-5 rounded-2xl bg-[#0B0F19] border border-white/10 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-300">
                    <QrCode className="w-4 h-4 text-emerald-400" />
                    <span>PLACA QR DE ACTIVO ESCANEADA</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-400">
                    GPS: Pozo O-24 Oriente
                  </span>
                </div>

                {/* SELECTOR */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400">Seleccionar Equipo de Prueba:</label>
                  <div className="space-y-2">
                    {SAMPLE_ASSETS.map((ast) => (
                      <button
                        key={ast.id}
                        onClick={() => {
                          setSelectedAsset(ast);
                          setAgentOutput(null);
                          setAgentStep(0);
                        }}
                        className={`w-full text-left p-3 rounded-xl border transition-all text-xs ${
                          selectedAsset.id === ast.id 
                            ? 'bg-emerald-500/10 border-emerald-500/50 text-white shadow-[0_0_15px_rgba(16,185,129,0.15)]' 
                            : 'bg-white/[0.02] border-white/5 text-slate-400 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-emerald-300">{ast.code}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            ast.status === 'critical' ? 'bg-rose-500/20 text-rose-300' :
                            ast.status === 'warning' ? 'bg-amber-500/20 text-amber-300' :
                            'bg-emerald-500/20 text-emerald-300'
                          }`}>
                            {ast.status === 'critical' ? 'Falla Crítica' : ast.status === 'warning' ? 'Riesgo Medio' : 'Operativo'}
                          </span>
                        </div>
                        <div className="font-semibold text-slate-200 mt-1 truncate">{ast.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{ast.location} • {ast.hours} hrs</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* FIELD DATA SIMULATED */}
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
                    <Mic className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Nota de Voz del Supervisor en Sitio:</span>
                  </div>
                  <p className="text-[11px] text-slate-400 italic bg-white/[0.02] p-2 rounded border border-white/5">
                    {selectedAsset.defectAudioNote}
                  </p>

                  <div className="flex items-center gap-1.5 text-slate-300 font-semibold pt-1">
                    <Camera className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Observación Visual Capturada:</span>
                  </div>
                  <p className="text-[11px] text-slate-400 bg-white/[0.02] p-2 rounded border border-white/5">
                    {selectedAsset.defectSample}
                  </p>
                </div>

                {/* TRIGGER BUTTON */}
                <button
                  disabled={isAgentRunning}
                  onClick={runAgenticInspection}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all disabled:opacity-50"
                >
                  {isAgentRunning ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                      <span>Agente Razonando Matriz...</span>
                    </>
                  ) : (
                    <>
                      <Bot className="w-4 h-4 text-slate-950" />
                      <span>Ejecutar Diagnóstico con IA</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* AGENT TERMINAL & RESULTS (RIGHT) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="p-5 rounded-2xl bg-[#090D17] border border-white/10 shadow-2xl min-h-[460px] flex flex-col justify-between">
                
                {/* TERMINAL HEADER */}
                <div className="border-b border-white/10 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="font-mono text-xs text-slate-300 font-bold">FUTURA_AGENT_INSPECTION_TERMINAL_v4</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">ENGINE: GEMINI-INDUSTRIAL-AGENT</span>
                </div>

                {/* AGENT EXECUTION LOGS */}
                <div className="py-4 space-y-3 font-mono text-xs flex-grow">
                  {agentStep >= 1 && (
                    <div className="flex items-start gap-2 text-slate-400">
                      <span className="text-emerald-400 font-bold">➔ [0.2s]</span>
                      <span>Extrayendo parámetros de activo <strong className="text-white">{selectedAsset.code}</strong>... Horas acumuladas: {selectedAsset.hours}h.</span>
                    </div>
                  )}
                  {agentStep >= 2 && (
                    <div className="flex items-start gap-2 text-slate-400">
                      <span className="text-cyan-400 font-bold">➔ [0.8s]</span>
                      <span>Procesando audio y telemetría de campo mediante PLN industrial... Clasificando criticidad mecánica.</span>
                    </div>
                  )}
                  {agentStep >= 3 && (
                    <div className="flex items-start gap-2 text-slate-400">
                      <span className="text-amber-400 font-bold">➔ [1.6s]</span>
                      <span>Cruzando contra Matriz RAM PDVSA y normas COVENIN 2260 de Seguridad Industrial...</span>
                    </div>
                  )}

                  {/* FINAL AGENT OUTPUT */}
                  {agentOutput && (
                    <div className="mt-4 p-4 rounded-xl bg-black/60 border border-emerald-500/30 space-y-3">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <span className="text-xs font-bold text-slate-300">DICTAMEN TÉCNICO AUTÓNOMO:</span>
                        <span className={`px-2.5 py-0.5 rounded text-xs font-black ${
                          agentOutput.riskLevel === 'CRÍTICO' ? 'bg-rose-500 text-white' :
                          agentOutput.riskLevel === 'MEDIO' ? 'bg-amber-500 text-slate-950' :
                          'bg-emerald-500 text-slate-950'
                        }`}>
                          NIVEL DE RIESGO: {agentOutput.riskLevel}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-[11px]">
                        <div><strong className="text-slate-400">ACCIÓN OPERATIVA:</strong> <span className="text-white font-bold">{agentOutput.action}</span></div>
                        <div><strong className="text-slate-400">MATRIZ RAM:</strong> <span className="text-cyan-300">{agentOutput.ramMatrix}</span></div>
                        <div><strong className="text-slate-400">NORMA SHA:</strong> <span className="text-slate-300">{agentOutput.coveninNotice}</span></div>
                      </div>

                      <div className="p-2.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-[10px] text-emerald-300 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        <span>Informe técnico oficial PDF generado y transmitido vía API a la Gerencia de Mantenimiento y SHA.</span>
                      </div>
                    </div>
                  )}

                  {agentStep === 0 && (
                    <div className="h-64 flex flex-col items-center justify-center text-center text-slate-500 space-y-2">
                      <Terminal className="w-8 h-8 text-slate-600 animate-pulse" />
                      <p className="text-xs">Selecciona un equipo a la izquierda y presiona <strong className="text-slate-400">"Ejecutar Diagnóstico con IA"</strong> para simular el ciclo completo del agente.</p>
                    </div>
                  )}
                </div>

                {/* TERMINAL FOOTER */}
                <div className="border-t border-white/10 pt-3 flex items-center justify-between text-[11px] text-slate-400">
                  <span>API Status: <strong>Activo</strong></span>
                  <a 
                    href={buildWhatsAppConsultation(`Pregunta sobre la prueba del activo ${selectedAsset.code}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-400 hover:text-emerald-300 font-bold inline-flex items-center gap-1"
                  >
                    <span>Configurar este agente para tu empresa</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>

              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ENTERPRISE USE CASES FOR OIL & GAS CONTRACTORS */}
      <section className="relative z-10 py-16 px-4 sm:px-8 bg-black/40 border-t border-white/10">
        <div className="max-w-5xl mx-auto space-y-10">
          
          <div className="text-center space-y-2">
            <span className="text-xs font-mono font-bold tracking-widest text-emerald-400 uppercase">
              SECTORES Y OPERACIONES
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              Diseñado para la Realidad Operativa de Oriente
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-[#090D17] border border-white/10 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Flame className="w-5 h-5 text-amber-400" />
                <span>Empresas de Taladros y Servicios a Pozo</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Control de inspección pre-arranque de taladros, válvulas BOP, líneas de alta presión, bombas de lodo y auditorías de seguridad en torre. Alertas automáticas para evitar paradas que cuestan más de $15,000 por día.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#090D17] border border-white/10 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Wrench className="w-5 h-5 text-cyan-400" />
                <span>Talleres Metalmecánicos y Tornerías Industriales</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Trazabilidad completa de mecanizado, pruebas hidrostáticas, calibración de válvulas y ensayos no destructivos (tintas penetrantes, ultrasonido). Cada pieza entregada lleva su código QR con el dossier de calidad listo para auditoría.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#090D17] border border-white/10 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Activity className="w-5 h-5 text-emerald-400" />
                <span>Flotas de Transporte Pesado y Camiones de Vacío</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Inspección visual diaria (walk-around) de chutos, cisternas y bombas de succión. Control estricto de extintores, neumáticos, permisos de sustancias peligrosas y vencimiento de pruebas de presión del tanque.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#090D17] border border-white/10 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <ShieldCheck className="w-5 h-5 text-indigo-400" />
                <span>Departamentos de SHA / HSE y Cumplimiento Normativo</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Consolidación automática del libro mensual de incidentes, estadísticas de horas-hombre sin accidentes, actas de Comité de Seguridad y permisos de trabajo en caliente sin duplicidad ni manipulación manual de datos.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* LEAD CONVERSION & DIRECT CONTACT */}
      <section className="relative z-10 py-16 px-4 sm:px-8 bg-gradient-to-b from-transparent via-emerald-950/20 to-transparent">
        <div className="max-w-3xl mx-auto p-8 rounded-3xl bg-[#0B101D] border border-emerald-500/30 shadow-[0_0_50px_rgba(16,185,129,0.15)] space-y-6">
          
          <div className="text-center space-y-2">
            <span className="text-xs font-mono font-bold tracking-widest text-emerald-400 uppercase">
              DESPLIEGUE PILOTO EN 14 DÍAS
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Lleva FUTURA AssetGuard a tus Operaciones
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Coordinemos una reunión técnica con la Dirección de FUTURA para evaluar tus equipos críticos y estructurar una prueba de concepto en campo.
            </p>
          </div>

          <form 
            onSubmit={(e) => {
              e.preventDefault();
              window.open(buildWhatsAppConsultation(), '_blank');
            }} 
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Nombre de la Empresa / Contratista:</label>
                <input 
                  type="text" 
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Ej: Consorcio Petrolero Oriental"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Nombre del Contacto / Cargo:</label>
                <input 
                  type="text" 
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Ej: Ing. Carlos Méndez (Gerente de Operaciones)"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <label className="font-semibold text-slate-300">Tipo de Operación Principal:</label>
              <select 
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="w-full bg-[#0E1424] border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-emerald-400"
              >
                <option value="Servicios a Taladros y Pozos">Servicios a Taladros y Pozos</option>
                <option value="Mantenimiento de Válvulas y Bombas">Mantenimiento de Válvulas y Bombas</option>
                <option value="Flota de Transporte y Maquinaria Pesada">Flota de Transporte y Maquinaria Pesada</option>
                <option value="Taller Metalmecánico / Ensayos">Taller Metalmecánico / Ensayos No Destructivos</option>
                <option value="Consultoría e Inspección SHA / HSE">Consultoría e Inspección SHA / HSE</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4 text-slate-950" />
              <span>Conectar Directo por WhatsApp con Héctor Salazar (CEO)</span>
            </button>
          </form>

          <div className="text-center text-[11px] text-slate-500">
            FUTURA • Empresa de Desarrollo Tecnológico & Sistemas de Inteligencia Agéntica • Anzoátegui, Venezuela.
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 py-8 px-4 border-t border-white/10 text-center text-xs text-slate-500">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            © {new Date().getFullYear()} <strong>FUTURA</strong>. Todos los derechos reservados.
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>futura.com.ve/assetguard</span>
            <span>•</span>
            <span className="text-emerald-400 font-mono">Aliado Tecnológico SPE 2026</span>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default AssetGuardLanding;
