import React, { useState } from 'react';
import { 
  Building2, 
  Calendar, 
  MapPin, 
  Sparkles, 
  MessageCircle, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Users, 
  TrendingUp, 
  Download, 
  FileText, 
  Award, 
  ExternalLink,
  ChevronRight,
  Briefcase,
  Layers,
  ArrowUpRight
} from 'lucide-react';

interface AlliesLandingPageProps {
  onBackToApp?: () => void;
}

export const AlliesLandingPage: React.FC<AlliesLandingPageProps> = ({ onBackToApp }) => {
  const WHATSAPP_BASE = "https://wa.me/584220596313";
  
  // Quick contact form state for interactive pre-qualification
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [industry, setIndustry] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('Mesa Directiva VIP');

  const buildWhatsAppUrl = (planTitle: string, customMessage?: string) => {
    let msg = `Hola Héctor, te escribo desde futura.com.ve/aliados. `;
    if (customMessage) {
      msg += customMessage;
    } else {
      msg += `Me interesa postular a mi empresa para el plan: *${planTitle}* en el Programa de Alianzas Corporativas FUTURA (Sistema SPE). `;
      if (companyName) msg += `Empresa: *${companyName}*. `;
      if (contactName) msg += `Contacto: *${contactName}*. `;
      if (industry) msg += `Rubro: *${industry}*. `;
      msg += `¿Podrías enviarme la propuesta formal de alianza?`;
    }
    return `${WHATSAPP_BASE}?text=${encodeURIComponent(msg)}`;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = buildWhatsAppUrl(selectedPlan);
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#05070D] text-slate-100 font-sans selection:bg-amber-500/30 selection:text-amber-200">
      
      {/* GLOWS & BACKGROUND ATMOSPHERE */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-amber-500/15 via-purple-600/10 to-transparent blur-[120px] rounded-full" />
        <div className="absolute top-[800px] -left-40 w-[600px] h-[600px] bg-cyan-500/10 blur-[140px] rounded-full" />
        <div className="absolute top-[1600px] -right-40 w-[700px] h-[700px] bg-pink-500/10 blur-[150px] rounded-full" />
      </div>

      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#05070D]/85 border-b border-white/10 px-4 sm:px-8 py-3.5 transition-all">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {onBackToApp && (
              <button 
                onClick={onBackToApp}
                className="text-xs font-mono font-bold text-slate-400 hover:text-white px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 transition-colors"
              >
                ← Volver a FUTURA
              </button>
            )}
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="font-display font-black text-white tracking-wider text-sm sm:text-base">
                FUTUREMARKETING <span className="text-amber-400">· ALIADOS</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a 
              href="/dossier.pdf" 
              download="DOSSIER_EJECUTIVO_FUTURA_SOLUCIONES_TECNOLOGICAS.pdf"
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-mono font-bold text-slate-300 hover:text-white px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-amber-500/50 transition-all"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              Dossier PDF
            </a>
            <a 
              href={buildWhatsAppUrl("Contacto Rápido Dirección")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-extrabold text-xs tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] active:scale-95"
            >
              <MessageCircle className="w-4 h-4 fill-black" />
              <span>Hablar con Dirección</span>
            </a>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative z-10 pt-16 pb-12 px-4 sm:px-8 max-w-5xl mx-auto text-center space-y-6">
        
        {/* Pill Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/40 text-amber-400 text-xs font-mono font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(245,158,11,0.2)]">
          <Building2 className="w-4 h-4 text-amber-400" />
          <span>CONVOCATORIA CORPORATIVA · ANZOÁTEGUI 2026</span>
        </div>

        {/* Hero Headline */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-display font-black text-white tracking-tight uppercase leading-[1.1]">
          Posiciona tu Empresa ante los <br className="hidden sm:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500">
            Líderes Comerciales de Anzoátegui
          </span>
        </h1>

        {/* Hero Subhead */}
        <p className="text-slate-300 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed font-normal">
          Buscamos a <strong>empresas y marcas aliadas</strong> para formar parte de nuestra red ejecutiva y ecosistema comercial bajo el <strong>Sistema SPE (Sistema Pentagonal de Ejecución)</strong>. Accede a auditoría 1 a 1, visibilidad de marca y tecnología de Inteligencia Artificial para tu departamento de ventas.
        </p>

        {/* Event Key Data Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 max-w-3xl mx-auto pt-4 text-left">
          <div className="p-4 rounded-2xl bg-[#0C101D] border border-white/10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400 uppercase font-semibold">Fecha Oficial</div>
              <div className="text-sm font-bold text-white">Mié 26 Nov 2026 · 3:00 PM</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0C101D] border border-white/10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400 uppercase font-semibold">Sede Exclusiva</div>
              <div className="text-sm font-bold text-white">TS FOOD · Barcelona</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0C101D] border border-white/10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400 uppercase font-semibold">Mesa Ejecutiva</div>
              <div className="text-sm font-bold text-white">Solo 8 Compañías VIP</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-4">
          <a 
            href="#paquetes-b2b"
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-black font-extrabold text-sm uppercase tracking-wider transition-all shadow-[0_0_30px_rgba(245,158,11,0.3)] active:scale-95 inline-flex items-center gap-2"
          >
            <span>Ver Paquetes de Aliados</span>
            <ChevronRight className="w-4 h-4" />
          </a>
          <a 
            href="/dossier.pdf"
            download="DOSSIER_EJECUTIVO_FUTURA_SOLUCIONES_TECNOLOGICAS.pdf"
            className="px-6 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-sm uppercase tracking-wider transition-all inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>Descargar Dossier Completo (PDF)</span>
          </a>
        </div>
      </section>

      {/* WHY PARTNER SECTION */}
      <section className="relative z-10 py-12 px-4 sm:px-8 max-w-5xl mx-auto">
        <div className="text-center space-y-2 mb-10">
          <span className="text-xs font-mono text-amber-400 uppercase tracking-widest font-bold">Retorno Real & Autoridad</span>
          <h2 className="text-2xl sm:text-4xl font-display font-black text-white uppercase">¿Por qué ser Aliado Oficial de este Evento?</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-6 rounded-2xl bg-[#090D18] border border-white/10 space-y-3 relative overflow-hidden group hover:border-amber-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Posicionamiento de Élite</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Tu marca se proyectará ante directores de empresas, dueños de negocios e inversionistas de la zona metropolitana de Anzoátegui (Barcelona, Lechería y Puerto La Cruz).
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#090D18] border border-white/10 space-y-3 relative overflow-hidden group hover:border-cyan-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Tecnología FUTURA A.I.</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Dotamos a tu equipo comercial de Inteligencia Artificial para crear anuncios, copys y campañas publicitarias en 30 segundos sin depender de agencias lentas.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#090D18] border border-white/10 space-y-3 relative overflow-hidden group hover:border-pink-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Auditoría Privada 1 a 1</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Héctor Salazar audita en vivo los formatos de tu marca, tu embudo de ventas y la estrategia con la que tu empresa cerrará el año facturando.
            </p>
          </div>
        </div>
      </section>

      {/* 3 B2B PACKAGES SECTION (THE CORE FUNNEL) */}
      <section id="paquetes-b2b" className="relative z-10 py-16 px-4 sm:px-8 max-w-6xl mx-auto">
        <div className="text-center space-y-2 mb-12">
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold">Modalidades de Participación</span>
          <h2 className="text-3xl sm:text-5xl font-display font-black text-white uppercase">Elige el Nivel de tu Empresa</h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            Cupos estrictamente limitados para garantizar exclusividad y privacidad durante las sesiones de trabajo.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          
          {/* PLAN 1: MARCA ALIADA */}
          <div className="p-7 rounded-3xl bg-[#0B0F1D] border border-white/10 flex flex-col justify-between space-y-6 hover:border-cyan-500/50 transition-all">
            <div className="space-y-4">
              <div className="inline-block px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[11px] font-mono font-bold uppercase">
                CO-BRANDING & PRESENCIA
              </div>
              <h3 className="text-2xl font-display font-black text-white uppercase">Marca Aliada SPE</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Ideal para empresas que desean visibilidad de marca y presencia activa en los materiales del evento.
              </p>

              <div className="pt-2 border-t border-white/10 space-y-2.5">
                {[
                  "Logo oficial en flyers impresos y digitales",
                  "Mención de agradecimiento en tarima",
                  "Inclusión del logo en la plataforma FUTURA",
                  "2 Pases a la sesión general del taller",
                  "Entrega de memorias y temario oficial"
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <a 
              href={buildWhatsAppUrl("Marca Aliada SPE")}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 rounded-xl bg-white/5 hover:bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 hover:text-white font-bold text-xs uppercase tracking-wider text-center transition-all flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Postular como Marca Aliada</span>
            </a>
          </div>

          {/* PLAN 2: MESA DIRECTIVA VIP (RECOMENDADO) */}
          <div className="p-8 rounded-3xl bg-gradient-to-b from-[#13192D] to-[#0B0F1D] border-2 border-amber-500/80 flex flex-col justify-between space-y-6 shadow-[0_0_40px_rgba(245,158,11,0.25)] relative">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-extrabold text-[10px] uppercase tracking-widest">
              ★ RECOMENDADO EMPRESAS · SOLO 8 MARCAS
            </div>

            <div className="space-y-4 pt-2">
              <div className="inline-block px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-mono font-bold uppercase">
                AUDITORÍA PRIVADA & IA
              </div>
              <h3 className="text-3xl font-display font-black text-white uppercase">Mesa Directiva VIP</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Asiento exclusivo para el Director y Gerente con auditoría en vivo y campaña lista para facturar.
              </p>

              <div className="pt-2 border-t border-white/10 space-y-2.5">
                {[
                  "1 Asiento Ejecutivo para Director + 1 Acompañante",
                  "Auditoría 1 a 1 de tu empresa por Héctor Salazar",
                  "Armado en vivo de tu campaña con FUTURA A.I.",
                  "Licencia de uso FUTURA A.I. con créditos para tu equipo",
                  "Refrigerio ejecutivo gourmet en TS FOOD Barcelona",
                  "Plan estratégico para ventas de temporada alta"
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-slate-200 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <a 
              href={buildWhatsAppUrl("Mesa Directiva VIP (8 Compañías)")}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-black text-xs uppercase tracking-wider text-center transition-all shadow-[0_0_25px_rgba(245,158,11,0.4)] flex items-center justify-center gap-2 active:scale-95"
            >
              <MessageCircle className="w-4 h-4 fill-black" />
              <span>Asegurar Asiento en Mesa VIP</span>
            </a>
          </div>

          {/* PLAN 3: PATROCINANTE TITANIUM */}
          <div className="p-7 rounded-3xl bg-[#0B0F1D] border border-white/10 flex flex-col justify-between space-y-6 hover:border-pink-500/50 transition-all">
            <div className="space-y-4">
              <div className="inline-block px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-300 text-[11px] font-mono font-bold uppercase">
                EXCLUSIVIDAD TOTAL DE RUBRO
              </div>
              <h3 className="text-2xl font-display font-black text-white uppercase">Patrocinio Titanium</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Máximo protagonismo: tu empresa será la única de su sector con espacio físico y presencia en tarima.
              </p>

              <div className="pt-2 border-t border-white/10 space-y-2.5">
                {[
                  "Exclusividad de categoría (cero competencia)",
                  "Stand y espacio de activación en TS FOOD",
                  "5 minutos de intervención en tarima oficial",
                  "Inclusión en todos los videos y pautas en redes",
                  "4 Pases VIP completos con auditoría ejecutiva",
                  "Licencia Corporativa Anual de FUTURA A.I."
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <a 
              href={buildWhatsAppUrl("Patrocinio Titanium Exclusivo")}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 rounded-xl bg-white/5 hover:bg-pink-500/20 border border-pink-500/40 text-pink-300 hover:text-white font-bold text-xs uppercase tracking-wider text-center transition-all flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Solicitar Exclusividad Titanium</span>
            </a>
          </div>

        </div>
      </section>

      {/* INTERACTIVE FORM / FUNNEL ACCELERATOR */}
      <section className="relative z-10 py-12 px-4 sm:px-8 max-w-4xl mx-auto">
        <div className="p-8 sm:p-12 rounded-3xl bg-[#090D18] border border-amber-500/30 relative overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          <div className="max-w-2xl mx-auto space-y-6 text-center">
            
            <div className="space-y-2">
              <span className="text-xs font-mono text-amber-400 uppercase tracking-widest font-bold">
                Pre-Calificación Inmediata en 1 Clic
              </span>
              <h2 className="text-2xl sm:text-4xl font-display font-black text-white uppercase">
                Postula a tu Empresa por WhatsApp
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Llena estos 3 datos y serás redirigido directamente con Héctor Salazar y el equipo de dirección para coordinar tu asiento o patrocinio.
              </p>
            </div>

            <form onSubmit={handleFormSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left pt-2">
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono font-bold text-slate-300 uppercase">Nombre de la Empresa</label>
                <input 
                  type="text"
                  required
                  placeholder="Ej: Distribuidora Oriente, C.A."
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-mono font-bold text-slate-300 uppercase">Nombre del Contacto / Cargo</label>
                <input 
                  type="text"
                  required
                  placeholder="Ej: Carlos Silva (Director General)"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-mono font-bold text-slate-300 uppercase">Sector o Rubro Comercial</label>
                <input 
                  type="text"
                  required
                  placeholder="Ej: Gastronomía, Salud, Retail, Automotriz"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-mono font-bold text-slate-300 uppercase">Plan de Interés</label>
                <select 
                  value={selectedPlan}
                  onChange={(e) => setSelectedPlan(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#0F1424] border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400 transition-colors"
                >
                  <option value="Mesa Directiva VIP">Mesa Directiva VIP (Solo 8 Marcas)</option>
                  <option value="Marca Aliada SPE">Marca Aliada SPE (Co-Branding)</option>
                  <option value="Patrocinio Titanium">Patrocinio Titanium (Exclusividad)</option>
                </select>
              </div>

              <div className="sm:col-span-2 pt-3">
                <button 
                  type="submit"
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(16,185,129,0.35)] transition-all active:scale-95"
                >
                  <MessageCircle className="w-5 h-5 fill-black" />
                  <span>Enviar Postulación por WhatsApp a Dirección</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      </section>

      {/* AUTHORITY BACKING FOOTER */}
      <footer className="relative z-10 border-t border-white/10 py-12 px-4 sm:px-8 text-center text-xs text-slate-400 space-y-4">
        <div className="max-w-2xl mx-auto space-y-2">
          <p className="font-bold text-slate-300 text-sm">
            FutureMarketing Consult · Ecosistema FUTURA A.I.
          </p>
          <p>
            Dirección General: Héctor Salazar (@heczarproducer). Experiencia comprobada en producción técnica internacional, festivales masivos y activaciones de marcas comerciales (Polar Light, Harina PAN).
          </p>
          <p className="font-mono text-slate-500">
            Sede del Evento: TS FOOD · Barcelona, Estado Anzoátegui, Venezuela · 26 de Noviembre de 2026.
          </p>
        </div>
      </footer>

      {/* STICKY BOTTOM FUNNEL BAR (MOBILE & DESKTOP) */}
      <div className="fixed bottom-0 inset-x-0 z-50 p-3 sm:p-4 bg-[#05070D]/95 backdrop-blur-xl border-t border-amber-500/30 flex items-center justify-between gap-4 max-w-5xl mx-auto sm:rounded-t-2xl shadow-[0_-10px_30px_rgba(0,0,0,0.8)]">
        <div className="hidden sm:block">
          <div className="text-xs font-bold text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            <span>Mesa Ejecutiva de Alianzas Corporativas FUTURA</span>
          </div>
          <div className="text-[11px] font-mono text-slate-400">
            Convocatoria abierta para marcas patrocinantes y directores
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <a 
            href="/dossier.pdf"
            download="DOSSIER_EJECUTIVO_FUTURA_SOLUCIONES_TECNOLOGICAS.pdf"
            className="hidden xs:inline-flex px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-200 text-xs font-bold items-center gap-1.5 hover:text-white"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span>Dossier PDF</span>
          </a>
          <a 
            href={buildWhatsAppUrl("Asiento Mesa Directiva", "Hola Héctor, quiero apartar el cupo corporativo para mi empresa en la Mesa Directiva SPE.")}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)] active:scale-95"
          >
            <MessageCircle className="w-4 h-4 fill-black" />
            <span>Postular Empresa por WhatsApp</span>
          </a>
        </div>
      </div>

    </div>
  );
};

export default AlliesLandingPage;
