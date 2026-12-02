import React, { useState } from 'react';
import { 
  Cpu, 
  ShieldCheck, 
  Zap, 
  TrendingUp, 
  FileText, 
  Download, 
  ArrowRight, 
  CheckCircle2, 
  Activity, 
  Layers, 
  Wrench, 
  Award, 
  Briefcase, 
  Sparkles, 
  Terminal, 
  ExternalLink,
  ChevronRight,
  Database,
  DollarSign,
  Clock,
  ArrowUpRight,
  Send,
  Building2,
  Check,
  Flame,
  Radio,
  UserCheck,
  AlertTriangle,
  Server,
  Network,
  Bot,
  Workflow,
  Globe,
  Headphones,
  Laptop
} from 'lucide-react';

interface FuturaSolutionsHubProps {
  onBackToApp?: () => void;
  onNavigateToAssetGuard?: () => void;
}

export default function FuturaSolutionsHub({ 
  onBackToApp,
  onNavigateToAssetGuard 
}: FuturaSolutionsHubProps) {
  const [activeBranch, setActiveBranch] = useState<'petrotech' | 'enterprise' | 'branding'>('petrotech');
  const [rigsCount, setRigsCount] = useState<number>(3);
  const [ordersCount, setOrdersCount] = useState<number>(60);

  // Estimaciones ROI en vivo
  const downtimeSavings = rigsCount * 50000 * 3; // 3 paradas críticas evitadas al año
  const adminHoursSaved = ordersCount * 4 * 12; // 4 horas ahorradas por orden al año

  const handleDownloadPdf = () => {
    window.open('/dossier.pdf?v=20261122', '_blank');
  };

  const handleOpenWhatsApp = (topic: string) => {
    const text = encodeURIComponent(`Hola Héctor, estoy viendo la sección de Soluciones Tecnológicas en futura.com.ve. Me interesa coordinar una sesión técnica sobre: ${topic}.`);
    window.open(`https://wa.me/584129486239?text=${text}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#070A13] text-slate-100 font-sans selection:bg-cyan-500 selection:text-black">
      {/* Top Floating Navigation */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-[#070A13]/90 border-b border-white/10 px-3 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          {onBackToApp && (
            <button
              onClick={onBackToApp}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all text-xs font-mono flex items-center gap-1.5"
            >
              <span>←</span>
              <span className="hidden sm:inline">Hub</span>
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-400 to-blue-600 flex items-center justify-center font-black text-black font-mono text-base shadow-lg shadow-cyan-500/20">
              F
            </div>
            <div>
              <div className="text-xs sm:text-sm font-black tracking-wider text-white">FUTURE MARKETING CONSULT</div>
              <div className="text-[10px] font-mono text-cyan-400 tracking-widest uppercase">Soluciones Tecnológicas</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <a
            href="/dossier.pdf?v=20261122"
            download="DOSSIER_EJECUTIVO_FUTURA_SOLUCIONES_TECNOLOGICAS.pdf"
            className="flex-1 sm:flex-initial px-3 sm:px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-300 text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-cyan-500/10 cursor-pointer min-h-[44px]"
          >
            <Download className="w-4 h-4" />
            <span>Descargar PDF Oficial</span>
          </a>
          <button
            onClick={() => handleOpenWhatsApp('Consulta General Soluciones Tecnológicas')}
            className="flex-1 sm:flex-initial px-3 sm:px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold text-xs tracking-wide flex items-center justify-center gap-1.5 transition-all shadow-xl shadow-cyan-500/25 cursor-pointer min-h-[44px]"
          >
            <Send className="w-4 h-4" />
            <span>Contacto Directo</span>
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative pt-12 pb-16 px-4 sm:px-8 max-w-7xl mx-auto overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-to-r from-cyan-500/15 via-blue-600/15 to-purple-600/15 blur-[120px] pointer-events-none -z-10" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[11px] font-mono font-bold tracking-wider uppercase mb-6">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          Fábrica de Desarrollo Agéntico Industrial · Venezuela 2026
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.1] mb-6">
          No somos solo marketing.<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-300">
            Industrializamos Soluciones Tecnológicas
          </span>{' '}
          y Agentes a Medida.
        </h1>

        <p className="text-base sm:text-xl text-slate-300 max-w-3xl leading-relaxed mb-8">
          Future Marketing Consult diseña, programa y despliega <strong>soluciones tecnológicas integrales</strong>: automatización de procesos operativos, instalación de sistemas en servidores físicos (on-premise) y en la nube (AWS, GCP, Vercel), programación especializada de software a medida y canales virtuales de atención personalizada con Inteligencia Artificial.
        </p>

        {/* 4 Pilares Tecnológicos Generales */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
          <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/30">
            <div className="flex items-center gap-2 text-cyan-400 font-mono font-bold text-xs uppercase mb-1.5">
              <Workflow className="w-4 h-4" />
              <span>Automatización</span>
            </div>
            <div className="text-sm font-bold text-white mb-1">Automatización de Procesos</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Diseño de flujos sin fricción para cualquier ventana, proceso, atención, administración o control operativo.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-blue-950/20 border border-blue-500/30">
            <div className="flex items-center gap-2 text-blue-400 font-mono font-bold text-xs uppercase mb-1.5">
              <Server className="w-4 h-4" />
              <span>Infraestructura</span>
            </div>
            <div className="text-sm font-bold text-white mb-1">Servidores Cloud & Físicos</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Instalación, configuración y alta disponibilidad en racks locales y nubes híbridas con balanceo de carga.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30">
            <div className="flex items-center gap-2 text-emerald-400 font-mono font-bold text-xs uppercase mb-1.5">
              <Terminal className="w-4 h-4" />
              <span>Ingeniería</span>
            </div>
            <div className="text-sm font-bold text-white mb-1">Programación a Medida</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Desarrollo de software dedicado, microservicios, bases de datos seguras y APIs de alta velocidad.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/30">
            <div className="flex items-center gap-2 text-purple-400 font-mono font-bold text-xs uppercase mb-1.5">
              <Bot className="w-4 h-4" />
              <span>Atención 24/7</span>
            </div>
            <div className="text-sm font-bold text-white mb-1">Canales Virtuales con IA</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Asistentes conversacionales inteligentes multicanal (WhatsApp, Web, CRM) con soporte continuo.
            </p>
          </div>
        </div>

        {/* Quick Highlights Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-4xl">
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md">
            <div className="text-2xl sm:text-3xl font-black text-cyan-400 font-mono">14 Días</div>
            <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold mt-1">Despliegue Operativo</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md">
            <div className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono">-85%</div>
            <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold mt-1">Tiempo de Inspección SHA</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md">
            <div className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">15 Min</div>
            <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold mt-1">Pliegos de Licitación</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md">
            <div className="text-2xl sm:text-3xl font-black text-purple-400 font-mono">8K UHD</div>
            <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold mt-1">Dossiers de Homologación</div>
          </div>
        </div>
      </header>

      {/* Main 3 Branches Interactive Switcher */}
      <section className="px-4 sm:px-8 max-w-7xl mx-auto py-10">
        <div className="text-center mb-8">
          <div className="text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold">Arquitectura Unificada</div>
          <h2 className="text-2xl sm:text-4xl font-black text-white mt-2">Las 3 Ramas Tecnológicas de FUTURA</h2>
          <p className="text-sm text-slate-400 max-w-2xl mx-auto mt-2">
            Selecciona cada rama para explorar su alcance técnico, impacto financiero y casos de uso operativo.
          </p>
        </div>

        {/* Branch Selector Tabs */}
        <div className="flex flex-wrap sm:flex-nowrap gap-2 sm:gap-3 p-1.5 rounded-2xl bg-white/5 border border-white/10 max-w-3xl mx-auto mb-10">
          <button
            onClick={() => setActiveBranch('petrotech')}
            className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeBranch === 'petrotech'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-black shadow-lg shadow-cyan-500/25'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>1. PetroTech & AssetGuard™</span>
          </button>
          <button
            onClick={() => setActiveBranch('enterprise')}
            className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeBranch === 'enterprise'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-black shadow-lg shadow-emerald-500/25'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>2. Enterprise Core & ERP</span>
          </button>
          <button
            onClick={() => setActiveBranch('branding')}
            className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeBranch === 'branding'
                ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg shadow-purple-500/25'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>3. Brand Intelligence 360°</span>
          </button>
        </div>

        {/* Branch 1 Content: PetroTech & AssetGuard */}
        {activeBranch === 'petrotech' && (
          <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-cyan-950/30 via-slate-900 to-[#0F172A] border border-cyan-500/30 shadow-2xl relative overflow-hidden animate-fadeIn">
            {/* 3D Visual Render Banner */}
            <div className="w-full h-48 sm:h-72 rounded-2xl overflow-hidden border border-cyan-500/30 mb-8 relative group shadow-xl">
              <img 
                src="/assets/solutions/petrotech_telemetry_hud.jpg" 
                alt="FUTURA PetroTech Telemetría 3D" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
              <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                <div>
                  <span className="px-2.5 py-1 rounded bg-black/80 text-cyan-400 font-mono text-[10px] font-bold border border-cyan-400/40 uppercase">
                    Modelo 3D Sistemas de Soporte & Control
                  </span>
                  <div className="text-white font-extrabold text-base sm:text-lg mt-1">
                    Sistemas Operativos de Soporte Adaptados a su Operación
                  </div>
                </div>
                <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-mono text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  SISTEMA A MEDIDA
                </div>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 items-start justify-between">
              <div className="flex-1">
                <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/40 text-cyan-300 text-[11px] font-mono font-bold uppercase">
                  Sistemas a Medida · Operaciones Industriales & Campo
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-white mt-3 mb-4">
                  FUTURA PetroTech · Sistemas de Soporte & Control
                </h3>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                  Desarrollamos el sistema operativo de soporte digital que su empresa necesita. Diseñamos la plataforma, los canales de notificación y los paneles de supervisión a medida, <strong>integrando los datos y especificaciones que su equipo operativo nos suministre</strong> para centralizar el control sin complicaciones ni fricción técnica.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                    <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm mb-2">
                      <Activity className="w-4 h-4" />
                      <span>División 1 · Soporte en Tiempo Real</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-normal">
                      Canales amigables para reportar novedades de guardia, estados de trabajo y solicitudes directamente a la gerencia sin demoras ni papeleo.
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                    <div className="flex items-center gap-2 text-amber-400 font-bold text-sm mb-2">
                      <ShieldCheck className="w-4 h-4" />
                      <span>División 2 · Control & Seguridad</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-normal">
                      Alertas automáticas de eventualidades, listas de chequeo digitales y registro ordenado adaptado 100% a las normas que su cliente exige.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                  <button
                    onClick={() => handleOpenWhatsApp('Sistemas de Soporte a Medida PetroTech')}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 cursor-pointer min-h-[44px]"
                  >
                    <span>Coordinar Sistema de Soporte a Medida</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="/dossier.pdf?v=20261122"
                    download="DOSSIER_EJECUTIVO_FUTURA_SOLUCIONES_TECNOLOGICAS.pdf"
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
                  >
                    <Download className="w-4 h-4 text-cyan-400" />
                    <span>Descargar Dossier Oficial</span>
                  </a>
                </div>
              </div>

              <div className="w-full lg:w-80 p-5 rounded-2xl bg-black/50 border border-cyan-500/20 font-mono text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3 text-cyan-400 font-bold">
                  <span className="flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
                    SISTEMA DE SOPORTE
                  </span>
                  <span className="text-[10px] text-slate-400">EN TIEMPO REAL</span>
                </div>
                <div className="space-y-2.5 text-slate-300 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Parámetros Técnicos:</span>
                    <span className="text-cyan-400 font-bold">Definidos por el Cliente</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Canales de Novedades:</span>
                    <span className="text-emerald-400 font-bold">WhatsApp / Web / Móvil</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Reportes de Guardia:</span>
                    <span className="text-emerald-400 font-bold">Consolidación Inmediata</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Protocolos de Control:</span>
                    <span className="text-white font-bold">Adaptables a su Empresa</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-white/10">
                    <span className="text-slate-400">Tiempo de Puesta a Punto:</span>
                    <span className="text-cyan-400 font-bold">14 Días Hábiles</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Branch 2 Content: Enterprise Core & Agentes de Gestión */}
        {activeBranch === 'enterprise' && (
          <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-emerald-950/30 via-slate-900 to-[#0F172A] border border-emerald-500/30 shadow-2xl relative overflow-hidden animate-fadeIn">
            {/* 3D Visual Render Banner */}
            <div className="w-full h-48 sm:h-72 rounded-2xl overflow-hidden border border-emerald-500/30 mb-8 relative group shadow-xl">
              <img 
                src="/assets/solutions/enterprise_core_boardroom.jpg" 
                alt="FUTURA Enterprise Core Command Center" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
              <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                <div>
                  <span className="px-2.5 py-1 rounded bg-black/80 text-emerald-400 font-mono text-[10px] font-bold border border-emerald-400/40 uppercase">
                    Modelo 3D Torre de Control & Cadena de Suministro
                  </span>
                  <div className="text-white font-extrabold text-base sm:text-lg mt-1">
                    Gestión Autónomo de Inventarios & Licitaciones
                  </div>
                </div>
                <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-mono text-xs font-bold">
                  <span>CONTROL ADMINISTRATIVO & LOGÍSTICO</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 items-start justify-between">
              <div className="flex-1">
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/40 text-emerald-300 text-[11px] font-mono font-bold uppercase">
                  Gestión Operativa · Cadena de Suministro & Propuestas
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-white mt-3 mb-4">
                  FUTURA Enterprise Core & Agentes de Gestión
                </h3>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                  Elimine la fricción operativa entre almacenes, compras y dirección general. Los sistemas agénticos de FUTURA rastrean piezas críticas en inventarios dispersos, formulan pliegos de licitación técnica en minutos y aceleran la confección de cotizaciones comerciales precisas.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm mb-2">
                      <Wrench className="w-4 h-4" />
                      <span>Trazabilidad de Repuestos Críticos</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-normal">
                      Cero compras duplicadas. El agente escanea almacenes remotos y patios de tubería antes de autorizar una nueva orden de compra.
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                    <div className="flex items-center gap-2 text-teal-400 font-bold text-sm mb-2">
                      <FileText className="w-4 h-4" />
                      <span>Licitaciones & Cotizaciones Rápidas</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-normal">
                      Redacción y verificación de pliegos y cotizaciones en minutos en vez de días de burocracia manual.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                  <button
                    onClick={() => handleOpenWhatsApp('FUTURA Enterprise Core y ERP Agéntico')}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 cursor-pointer min-h-[44px]"
                  >
                    <span>Agendar Auditoría Operativa</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="/dossier.pdf?v=20261122"
                    download="DOSSIER_EJECUTIVO_FUTURA_SOLUCIONES_TECNOLOGICAS.pdf"
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
                  >
                    <Download className="w-4 h-4 text-emerald-400" />
                    <span>Ver en Dossier PDF</span>
                  </a>
                </div>
              </div>

              <div className="w-full lg:w-80 p-5 rounded-2xl bg-black/50 border border-emerald-500/20 font-mono text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3 text-emerald-400 font-bold">
                  <span className="flex items-center gap-1.5">
                    <Workflow className="w-3.5 h-3.5 text-emerald-400" />
                    GESTIÓN & COTIZACIONES
                  </span>
                  <span className="text-[10px] text-slate-400">EN TIEMPO REAL</span>
                </div>
                <div className="space-y-2.5 text-slate-300 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Cotizaciones Rápidas:</span>
                    <span className="text-cyan-400 font-bold">Formulación en Minutos</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Fricción Administrativa:</span>
                    <span className="text-emerald-400 font-bold">-70% Reducción</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Control de Materiales:</span>
                    <span className="text-emerald-400 font-bold">Cero Compras Duplicadas</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Despliegue Servidores:</span>
                    <span className="text-white font-bold">Nube (AWS/GCP) y On-Premise</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Branch 3 Content: Brand Intelligence 360 */}
        {activeBranch === 'branding' && (
          <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-purple-950/30 via-slate-900 to-[#0F172A] border border-purple-500/30 shadow-2xl relative overflow-hidden animate-fadeIn">
            {/* 3D Visual Render Banner */}
            <div className="w-full h-48 sm:h-72 rounded-2xl overflow-hidden border border-purple-500/30 mb-8 relative group shadow-xl">
              <img 
                src="/assets/solutions/brand_intelligence_8k.jpg" 
                alt="FUTURA Brand Intelligence 8K Dossier Mockup" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
              <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                <div>
                  <span className="px-2.5 py-1 rounded bg-black/80 text-purple-400 font-mono text-[10px] font-bold border border-purple-400/40 uppercase">
                    Modelo 3D Dossier Técnico 8K UHD
                  </span>
                  <div className="text-white font-extrabold text-base sm:text-lg mt-1">
                    Homologación ante Chevron, Repsol, Eni y Mixtas
                  </div>
                </div>
                <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-300 font-mono text-xs font-bold">
                  <span>METODOLOGÍA SPE</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 items-start justify-between">
              <div className="flex-1">
                <span className="px-3 py-1 rounded-full bg-purple-500/10 border border-purple-400/40 text-purple-300 text-[11px] font-mono font-bold uppercase">
                  Ingeniería de Marca & Prospección B2B
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-white mt-3 mb-4">
                  FUTURA Brand Intelligence & Suite Comercial 360°
                </h3>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                  Los contratos de alta escala con operadoras transnacionales (Chevron, Repsol, Eni, Maurel & Prom) se ganan demostrando solvencia técnica y una arquitectura de marca impecable. Estructuramos dossiers técnicos en resolución 8K y embudos comerciales agénticos que multiplican su tasa de adjudicación.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                    <div className="flex items-center gap-2 text-purple-400 font-bold text-sm mb-2">
                      <Award className="w-4 h-4" />
                      <span>Dossiers de Homologación 8K</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-normal">
                      Fichas técnicas de flota, maquinaria, certificaciones de personal y solvencia operativa diagramadas con estándares multinacionales.
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                    <div className="flex items-center gap-2 text-pink-400 font-bold text-sm mb-2">
                      <Sparkles className="w-4 h-4" />
                      <span>Metodología SPE (Sistema Pentagonal)</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-normal">
                      Dirección de arte internacional combinada con neuro-copywriting corporativo para posicionar a su empresa como contratista Clase A.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                  <button
                    onClick={() => handleOpenWhatsApp('Dossiers 8K y Homologación B2B')}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-500/25 cursor-pointer min-h-[44px]"
                  >
                    <span>Solicitar Diseño de Dossier 8K</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="/dossier.pdf?v=20261122"
                    download="DOSSIER_EJECUTIVO_FUTURA_SOLUCIONES_TECNOLOGICAS.pdf"
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
                  >
                    <Download className="w-4 h-4 text-purple-400" />
                    <span>Descargar Muestra en PDF</span>
                  </a>
                </div>
              </div>

              <div className="w-full lg:w-80 p-5 rounded-2xl bg-black/50 border border-purple-500/20 font-mono text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3 text-purple-400 font-bold">
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-purple-400" />
                    HOMOLOGACIÓN B2B
                  </span>
                  <span className="text-[10px] text-slate-400">OPERADORAS</span>
                </div>
                <div className="space-y-2.5 text-slate-300 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Chevron / Repsol:</span>
                    <span className="text-purple-300 font-bold">Cumplimiento de Pliegos</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tasa Precalificación:</span>
                    <span className="text-emerald-400 font-bold">+300% Cierre</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tiempo de Entrega:</span>
                    <span className="text-cyan-400 font-bold">48 Horas Garantizadas</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Resolución Gráfica:</span>
                    <span className="text-white font-bold">Vectorial 8K UHD</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Interactive ROI Calculator */}
      <section className="px-4 sm:px-8 max-w-7xl mx-auto py-12">
        <div className="p-8 sm:p-12 rounded-3xl bg-white/[0.02] border border-white/10 backdrop-blur-xl">
          <div className="max-w-2xl mb-8">
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold">Calculadora de Retorno</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">Simula el Ahorro de la Automatización Agéntica</h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Ajusta los parámetros operativos de tu empresa para proyectar el ahorro directo al evitar paradas críticas y acelerar la burocracia de compras.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-slate-300 font-bold">Taladros de Perforación o Plantas Activas:</span>
                  <span className="text-cyan-400 font-bold text-sm">{rigsCount} Activos</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="15"
                  value={rigsCount}
                  onChange={(e) => setRigsCount(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-slate-300 font-bold">Órdenes de Compra y Cotizaciones Mensuales:</span>
                  <span className="text-emerald-400 font-bold text-sm">{ordersCount} Órdenes/mes</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="200"
                  step="5"
                  value={ordersCount}
                  onChange={(e) => setOrdersCount(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-6 rounded-2xl bg-cyan-950/20 border border-cyan-500/30">
                <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider font-bold">Ahorro en Paradas No Programadas</div>
                <div className="text-3xl sm:text-4xl font-black text-white font-mono mt-2">
                  ${downtimeSavings.toLocaleString()} <span className="text-xs text-slate-400 font-normal">USD/año</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-2">
                  Calculado previniendo eventos de cavitación, fatiga de sarta y fallas críticas con 72h de anticipación.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-emerald-950/20 border border-emerald-500/30">
                <div className="text-xs font-mono text-emerald-400 uppercase tracking-wider font-bold">Horas de Burocracia Ahorradas</div>
                <div className="text-3xl sm:text-4xl font-black text-white font-mono mt-2">
                  {adminHoursSaved.toLocaleString()} <span className="text-xs text-slate-400 font-normal">Horas/año</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-2">
                  Automatización de cotizaciones, búsqueda inter-almacén y conciliación multidivisa.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Author & Founder Profile Section */}
      <section className="px-4 sm:px-8 max-w-7xl mx-auto py-12">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-slate-900 via-[#0B0F1C] to-black border border-white/10 shadow-2xl">
          {/* Real Conference & Masterclass Visual Gallery */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            <div className="rounded-2xl overflow-hidden border border-cyan-500/30 h-40 relative group">
              <img 
                src="/taller/hector_exponiendo.jpg" 
                alt="Héctor Salazar Keynote" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <span className="absolute bottom-2 left-2 text-[10px] font-mono text-cyan-400 font-bold bg-black/60 px-2 py-0.5 rounded">
                KEYNOTE SPEAKER
              </span>
            </div>
            <div className="rounded-2xl overflow-hidden border border-emerald-500/30 h-40 relative group">
              <img 
                src="/taller/hector_future_marketing_clase.jpg" 
                alt="Héctor Salazar Masterclass" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <span className="absolute bottom-2 left-2 text-[10px] font-mono text-emerald-400 font-bold bg-black/60 px-2 py-0.5 rounded">
                CONSULTORÍA EMPRESARIAL
              </span>
            </div>
            <div className="rounded-2xl overflow-hidden border border-amber-500/30 h-40 relative group">
              <img 
                src="/taller/hector_consola_backstage.jpg" 
                alt="Héctor Salazar Producción Masiva" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <span className="absolute bottom-2 left-2 text-[10px] font-mono text-amber-400 font-bold bg-black/60 px-2 py-0.5 rounded">
                PRODUCCIÓN TÉCNICA MASIVA
              </span>
            </div>
            <div className="rounded-2xl overflow-hidden border border-purple-500/30 h-40 relative group">
              <img 
                src="/taller/hector_polar_marcas.jpg" 
                alt="Héctor Salazar Grandes Marcas" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <span className="absolute bottom-2 left-2 text-[10px] font-mono text-purple-400 font-bold bg-black/60 px-2 py-0.5 rounded">
                ACTIVACIÓN DE MARCAS
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Foto Oficial del Fundador */}
            <div className="lg:col-span-4 flex flex-col items-center text-center">
              <div className="relative group">
                <div className="absolute -inset-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-3xl blur-lg opacity-40 group-hover:opacity-75 transition duration-500" />
                <div className="relative w-64 h-72 sm:w-72 sm:h-80 rounded-2xl overflow-hidden border-2 border-cyan-400/50 shadow-2xl bg-slate-950">
                  <img
                    src="/taller/hector_exponiendo.jpg"
                    alt="Héctor J. Salazar - CEO & Fundador de Future Marketing Consult"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              <div className="mt-4 px-4 py-2 rounded-xl bg-white/5 border border-white/10">
                <div className="text-amber-400 font-mono font-bold text-xs uppercase flex items-center justify-center gap-1.5">
                  <Award className="w-4 h-4" />
                  Nominado Hackatón Venezuela 2026
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">MINCYT / Gobernación de Anzoátegui</div>
              </div>
            </div>

            {/* Información y Trayectoria */}
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold uppercase mb-3">
                <UserCheck className="w-3.5 h-3.5" />
                Perfil del Autor & Dirección General
              </div>

              <h3 className="text-3xl sm:text-4xl font-black text-white">Héctor J. Salazar</h3>
              <div className="text-sm font-mono text-cyan-400 font-semibold mb-4">
                CEO & Fundador de Future Marketing Consult · Creador de FUTURA · C.I. 24.829.302
              </div>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6">
                Estratega de negocios, director creativo y desarrollador de sistemas de inteligencia artificial avanzada con más de 8 años de trayectoria comprobada articulando proyectos comunicacionales, innovación institucional, eventos de categoría internacional y soluciones agénticas para el sector comercial e industrial.
              </p>

              {/* Trayectoria Laboral */}
              <div className="space-y-3 mb-6">
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-xs">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Gobernación del Estado Anzoátegui · Gabinete de Innovación (INNOVAR / IDEANZ)</span>
                  </div>
                  <div className="text-slate-400 mt-1">
                    2 años como Diseñador Gráfico, Fotógrafo y Camarógrafo institucional, impulsando el ecosistema tecnológico y de emprendimiento regional.
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-xs">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-blue-400" />
                    <span>Alcaldía del Municipio Simón Bolívar & Sector Corporativo de Élite</span>
                  </div>
                  <div className="text-slate-400 mt-1">
                    2 años como Auxiliar Comunicacional y Estratega de Medios. Asesor de ventas en <em>Representaciones La Casa Verde (Montblanc & Victorinox)</em> y Promotor ATC en <em>Telefónica Movistar Las Garzas</em>.
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-xs">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    <span>FC Producciones C.A. (Producción de Gran Escala)</span>
                  </div>
                  <div className="text-slate-400 mt-1">
                    2 años como Productor General en eventos masivos de categoría internacional (conciertos de Karina, Silvestre Dangond, Nacho).
                  </div>
                </div>
              </div>

              {/* Contacto Directo */}
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                <button
                  onClick={() => handleOpenWhatsApp('Consulta de Soluciones Tecnológicas')}
                  className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 cursor-pointer min-h-[44px]"
                >
                  <Send className="w-4 h-4" />
                  <span>Contacto Directo: 0412-9486239</span>
                </button>
                <a
                  href="mailto:HeczarOficial@gmail.com"
                  className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white font-mono text-xs font-bold transition-all text-center flex items-center justify-center min-h-[44px]"
                >
                  HeczarOficial@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Deployment & CTA Section */}
      <section className="px-4 sm:px-8 max-w-7xl mx-auto py-12">
        <div className="p-6 sm:p-12 rounded-3xl bg-gradient-to-r from-cyan-950/40 via-blue-950/30 to-purple-950/40 border border-cyan-500/30 text-center relative overflow-hidden shadow-2xl">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-black text-white mb-3">
              Despliegue su Sistema de Soporte en 14 Días
            </h2>
            <p className="text-slate-300 text-xs sm:text-base leading-relaxed mb-8">
              Sin licencias multimillonarias de software rígido ni burocracia interminable. En 14 días conectamos el sistema operativo a medida de FUTURA a sus operaciones y canales de control.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
              <a
                href="/dossier.pdf?v=20261122"
                download="DOSSIER_EJECUTIVO_FUTURA_SOLUCIONES_TECNOLOGICAS.pdf"
                className="w-full sm:w-auto px-6 py-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-xl shadow-cyan-400/25 cursor-pointer min-h-[48px]"
              >
                <Download className="w-4 h-4" />
                <span>Descargar en Celular (PDF Oficial 7 Págs)</span>
              </a>
              <button
                onClick={() => handleOpenWhatsApp('Consulta Directa Soluciones Tecnológicas')}
                className="w-full sm:w-auto px-6 py-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
              >
                <Send className="w-4 h-4 text-cyan-400" />
                <span>Agendar Consulta Técnica</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-10 px-4 sm:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
        <div>
          <strong className="text-slate-300">FUTURE MARKETING CONSULT</strong> · RIF & Registro Corporativo Vigente
        </div>
        <div className="font-mono text-cyan-400">
          futura.com.ve · Puerto La Cruz / Lechería, Venezuela
        </div>
      </footer>
    </div>
  );
}
