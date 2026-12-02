import React, { useState } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  MapPin, 
  Sparkles, 
  MessageCircle, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Award, 
  Briefcase, 
  Bot, 
  TrendingUp, 
  Layers, 
  Target, 
  Users,
  Share2,
  Copy,
  Check
} from 'lucide-react';

interface WorkshopSPEModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WorkshopSPEModal: React.FC<WorkshopSPEModalProps> = ({ isOpen, onClose }) => {
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const SHARE_URL = "https://futura.com.ve/taller-spe";
  const WHATSAPP_URL = "https://wa.me/584220596313?text=Hola%20H%C3%A9ctor,%20estoy%20en%20futura.com.ve%20y%20quiero%20apartar%20mi%20cupo%20para%20el%20Taller%20SPE%20en%20TS%20Food%20del%2026%20Nov";

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(SHARE_URL);
      } else {
        // Fallback for older webviews
        const input = document.createElement('input');
        input.value = SHARE_URL;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    } catch (err) {
      console.error('Error al copiar enlace:', err);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && (navigator as any).share) {
      try {
        await (navigator as any).share({
          title: 'Taller de Marketing SPE & FUTURA A.I.',
          text: 'Masterclass presencial en TS FOOD (Barcelona) con Héctor Salazar. ¡Aparta tu cupo!',
          url: SHARE_URL
        });
      } catch (err) {
        handleCopyLink();
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/85 backdrop-blur-xl animate-fadeIn">
      {/* Container */}
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#070913] border-2 border-pink-500/40 rounded-3xl shadow-[0_0_80px_rgba(255,0,85,0.35)] text-white custom-scrollbar">
        
        {/* Floating Actions: Share & Close */}
        <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
          {/* Botón Ir a FUTURA / Cerrar directo */}
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-black/70 hover:bg-white/10 border border-white/20 text-slate-200 hover:text-white text-xs font-mono font-bold transition-all shadow-xl cursor-pointer"
            title="Cerrar y usar FUTURA A.I."
          >
            <span>Ir a FUTURA</span>
            <X className="w-3.5 h-3.5" />
          </button>

          {/* Botón Compartir Rápido */}
          <button
            onClick={handleNativeShare}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-black/70 hover:bg-pink-600/80 border border-white/20 hover:border-pink-500 text-slate-200 hover:text-white text-xs font-mono font-bold transition-all shadow-xl cursor-pointer"
            title="Compartir enlace de esta presentación"
          >
            {copiedLink ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-300">¡Copiado!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-pink-400" />
                <span className="hidden sm:inline">Compartir</span>
              </>
            )}
          </button>
        </div>

        {/* HERO HEADER CON BACKGROUND DE TARIMA IA */}
        <div className="relative min-h-[260px] sm:min-h-[300px] p-6 sm:p-10 flex flex-col justify-end overflow-hidden border-b border-pink-500/30">
          <div 
            className="absolute inset-0 bg-cover bg-center filter brightness-[0.45] contrast-125 scale-105"
            style={{ backgroundImage: `url('/taller/ai_stage_background.jpg')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070913] via-[#070913]/60 to-transparent" />
          
          <div className="relative z-10 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-500/20 border border-pink-500/60 text-pink-300 text-[10px] sm:text-xs font-mono font-black uppercase tracking-widest backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
              <span>MASTERCLASS PRESENCIAL OFICIAL · BARCELONA 2026</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-display font-black text-white uppercase tracking-tight leading-none drop-shadow-2xl">
              TALLER DE MARKETING <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-rose-400 to-amber-400">SPE</span>
            </h1>

            <p className="text-sm sm:text-base font-mono font-bold text-cyan-300 max-w-2xl leading-snug">
              Sistema Pentagonal de Ejecución + Automatización con Inteligencia Artificial FUTURA
            </p>
          </div>
        </div>

        {/* BARRA DE ENLACE COMPARTIBLE PERMANENTE */}
        <div className="px-6 sm:px-10 py-3 bg-white/[0.02] border-b border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-300 font-mono">
            <span className="text-pink-400 font-bold">🔗 Enlace directo:</span>
            <span className="text-cyan-300 font-bold bg-black/50 px-2 py-1 rounded border border-white/10">
              futura.com.ve/taller-spe
            </span>
          </div>
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-pink-500/20 hover:bg-pink-500/30 border border-pink-500/40 text-pink-300 hover:text-white font-mono font-bold transition-all cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? "¡Enlace copiado al portapapeles!" : "Copiar Enlace"}</span>
          </button>
        </div>

        {/* CONTENIDO INTERNO */}
        <div className="p-6 sm:p-10 space-y-10">

          {/* COORDENADAS RÁPIDAS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 bg-white/[0.03] border border-white/10 rounded-2xl flex items-center gap-3">
              <Calendar className="w-6 h-6 text-pink-400 shrink-0" />
              <div>
                <div className="text-[10px] font-mono text-slate-400 uppercase">Fecha Oficial</div>
                <div className="text-sm font-bold text-white">Jueves 26 Nov 2026</div>
              </div>
            </div>

            <div className="p-4 bg-white/[0.03] border border-white/10 rounded-2xl flex items-center gap-3">
              <Clock className="w-6 h-6 text-purple-400 shrink-0" />
              <div>
                <div className="text-[10px] font-mono text-slate-400 uppercase">Duración</div>
                <div className="text-sm font-bold text-white">3:00 PM a 7:00 PM (4 Horas)</div>
              </div>
            </div>

            <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center gap-3">
              <MapPin className="w-6 h-6 text-amber-400 shrink-0" />
              <div>
                <div className="text-[10px] font-mono text-amber-300 uppercase">Sede Confirmada</div>
                <div className="text-sm font-bold text-white">TS FOOD · Barcelona</div>
              </div>
            </div>
          </div>

          {/* SECCIÓN DE CONFIANZA: QUIÉN ES EL MODERADOR Y SU EXPERIENCIA */}
          <div className="bg-gradient-to-r from-white/[0.04] to-pink-500/[0.05] border-2 border-pink-500/30 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-2 text-xs font-mono font-black text-pink-400 uppercase tracking-widest">
              <Award className="w-4 h-4 text-pink-400" />
              <span>CONFERENCISTA & ESTRATEGA PRINCIPAL</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Foto Real en Tarima */}
              <div className="md:col-span-5 relative group">
                <div className="relative rounded-2xl overflow-hidden border-2 border-pink-500/50 shadow-[0_10px_35px_rgba(255,0,85,0.3)]">
                  <img 
                    src="/taller/hector_exponiendo.jpg" 
                    alt="Héctor Salazar en Tarima" 
                    className="w-full h-72 object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-red-600 text-white font-mono text-[9px] font-black uppercase tracking-wider shadow-lg flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                    <span>EN TARIMA</span>
                  </div>
                </div>
              </div>

              {/* Bio y Credenciales de Autoridad */}
              <div className="md:col-span-7 space-y-3.5">
                <div>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="text-2xl sm:text-3xl font-display font-black text-white">
                      HÉCTOR SALAZAR <span className="text-pink-400 text-lg sm:text-xl font-mono">/ @heczarproducer</span>
                    </h3>
                    <a
                      href="https://www.instagram.com/heczarproducer/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/20 hover:bg-pink-500/30 border border-pink-400/40 text-pink-300 hover:text-white text-[11px] font-mono font-bold transition-all shadow-sm"
                      title="Ver perfil oficial en Instagram"
                    >
                      <span>Instagram Oficial</span>
                      <ArrowRight className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="text-xs font-mono font-bold text-pink-300 mt-1">
                    CEO FutureMarketing Consult · Fundador de FUTURA A.I. · Productor General
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  <strong>Héctor Salazar</strong> (conocido en la industria como <strong>Heczar / HeczarProducer</strong>) es el <strong>CEO & Director de FutureMarketing Consult</strong> y creador del ecosistema <strong>FUTURA A.I.</strong> Cuenta con más de 10 años de trayectoria activa en la producción general y ejecutiva de eventos masivos, festivales, conciertos en vivo y espectáculos, dirección visual y de marca para artistas y talentos, diseño publicitario de alta definición y consultoría de ventas digitales en Venezuela.
                </p>

                {/* Pilares de Especialidad */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs text-slate-200">
                  <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block text-[11.5px]">Producción de Eventos & Espectáculos</strong>
                      <span className="text-slate-400 text-[10.5px] leading-tight block">Dirección general de tarimas masivas, conciertos, logística y producción técnica.</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block text-[11.5px]">Diseño Gráfico & Branding de Artistas</strong>
                      <span className="text-slate-400 text-[10.5px] leading-tight block">Identidades visuales, logotipos HD y piezas publicitarias para marcas y talentos.</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block text-[11.5px]">Contenido Audiovisual & Técnico</strong>
                      <span className="text-slate-400 text-[10.5px] leading-tight block">Guiones técnicos de producción, dirección y piezas multimedia de alto impacto.</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block text-[11.5px]">Estrategia Comercial & Metodología SPE</strong>
                      <span className="text-slate-400 text-[10.5px] leading-tight block">Creador del método SPE y arquitecto del software de inteligencia artificial FUTURA.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* GALERÍA DE TRAYECTORIA REAL: FOTOGRAFÍAS DE AUTORIDAD */}
            <div className="space-y-4 pt-3 border-t border-white/10">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-mono font-bold text-pink-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                  <span>Trayectoria Comprobada en Campo: Conciertos, Marcas, Tarimas & Capacitación</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400">Evidencia Real de Trabajo</span>
              </div>

              {/* Grid Responsivo de 8 Fotos de Alto Impacto */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                {/* 1. Backstage con Mora (All Access) */}
                <div className="relative group rounded-2xl overflow-hidden border border-white/15 bg-black shadow-lg aspect-[3/4]">
                  <img 
                    src="/taller/hector_mora_all_access.jpg" 
                    alt="Héctor Salazar backstage Mora All Access" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2">
                    <span className="px-2 py-0.5 rounded-md bg-pink-600/90 text-white font-mono text-[8.5px] font-black uppercase tracking-wider block text-center truncate shadow">
                      ⭐ Backstage Mora · All Access
                    </span>
                  </div>
                </div>

                {/* 2. Capacitación Anzoátegui Emprende */}
                <div className="relative group rounded-2xl overflow-hidden border border-white/15 bg-black shadow-lg aspect-[3/4]">
                  <img 
                    src="/taller/hector_anzoategui_emprende.jpg" 
                    alt="Héctor Salazar capacitando en Anzoátegui Emprende" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2">
                    <span className="px-2 py-0.5 rounded-md bg-purple-600/90 text-white font-mono text-[8.5px] font-black uppercase tracking-wider block text-center truncate shadow">
                      🎓 Capacitación · Formatos
                    </span>
                  </div>
                </div>

                {/* 3. Activación Marcas Polar */}
                <div className="relative group rounded-2xl overflow-hidden border border-white/15 bg-black shadow-lg aspect-[3/4]">
                  <img 
                    src="/taller/hector_polar_marcas.jpg" 
                    alt="Activación con Polar Light" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2">
                    <span className="px-2 py-0.5 rounded-md bg-cyan-600/90 text-white font-mono text-[8.5px] font-black uppercase tracking-wider block text-center truncate shadow">
                      🏢 Activación de Marcas · Polar
                    </span>
                  </div>
                </div>

                {/* 4. Tarima Masiva Alcaldía */}
                <div className="relative group rounded-2xl overflow-hidden border border-white/15 bg-black shadow-lg aspect-[3/4]">
                  <img 
                    src="/taller/hector_tarima_masiva.jpg" 
                    alt="Montaje de Tarima Monumental" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2">
                    <span className="px-2 py-0.5 rounded-md bg-amber-600/90 text-white font-mono text-[8.5px] font-black uppercase tracking-wider block text-center truncate shadow">
                      🎪 Tarimas Masivas & Festivales
                    </span>
                  </div>
                </div>

                {/* 5. FutureMarketing Clases */}
                <div className="relative group rounded-2xl overflow-hidden border border-white/15 bg-black shadow-lg aspect-[3/4]">
                  <img 
                    src="/taller/hector_future_marketing_clase.jpg" 
                    alt="Clase FutureMarketing Consult" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-600/90 text-white font-mono text-[8.5px] font-black uppercase tracking-wider block text-center truncate shadow">
                      📊 Masterclasses FutureMarketing
                    </span>
                  </div>
                </div>

                {/* 6. Consola de Audio & Iluminación Backstage */}
                <div className="relative group rounded-2xl overflow-hidden border border-white/15 bg-black shadow-lg aspect-[3/4]">
                  <img 
                    src="/taller/hector_consola_backstage.jpg" 
                    alt="Héctor en Consola Técnica" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2">
                    <span className="px-2 py-0.5 rounded-md bg-blue-600/90 text-white font-mono text-[8.5px] font-black uppercase tracking-wider block text-center truncate shadow">
                      🎛️ Control Técnico en Vivo
                    </span>
                  </div>
                </div>

                {/* 7. Cantando en Tarima Show */}
                <div className="relative group rounded-2xl overflow-hidden border border-white/15 bg-black shadow-lg aspect-[3/4]">
                  <img 
                    src="/taller/hector_cantando_show.jpg" 
                    alt="Héctor Cantando en Tarima" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2">
                    <span className="px-2 py-0.5 rounded-md bg-rose-600/90 text-white font-mono text-[8.5px] font-black uppercase tracking-wider block text-center truncate shadow">
                      🎤 Artista & Show en Tarima
                    </span>
                  </div>
                </div>

                {/* 8. Staff y Equipo en Auditorio */}
                <div className="relative group rounded-2xl overflow-hidden border border-white/15 bg-black shadow-lg aspect-[3/4]">
                  <img 
                    src="/taller/hector_equipo_produccion_eventos.jpg" 
                    alt="Equipo de Producción Masiva" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2">
                    <span className="px-2 py-0.5 rounded-md bg-indigo-600/90 text-white font-mono text-[8.5px] font-black uppercase tracking-wider block text-center truncate shadow">
                      👥 Staff & Producción General
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* TEMARIO: QUÉ VAS A APRENDER EN LAS 4 HORAS */}
          <div className="space-y-4">
            <h3 className="text-xl sm:text-2xl font-display font-black text-white uppercase tracking-tight flex items-center gap-2">
              <Layers className="w-5 h-5 text-cyan-400" />
              <span>LO QUE APRENDERÁS PASO A PASO (4 HORAS)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-white/[0.02] border border-white/10 rounded-2xl space-y-1.5">
                <div className="flex items-center gap-2 text-pink-400 font-mono font-bold text-xs uppercase">
                  <Target className="w-4 h-4" />
                  <span>1. Diagnóstico del Cliente Ideal</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Aprende a identificar con precisión al cliente que tiene el poder adquisitivo para pagarte y deja de atraer curiosos que solo piden precio y desaparecen.
                </p>
              </div>

              <div className="p-4 bg-white/[0.02] border border-white/10 rounded-2xl space-y-1.5">
                <div className="flex items-center gap-2 text-purple-400 font-mono font-bold text-xs uppercase">
                  <Bot className="w-4 h-4" />
                  <span>2. Anuncios con IA en 30 Segundos</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Demostración práctica de cómo generar piezas publicitarias y copys comerciales de alta gama usando el motor de Inteligencia Artificial de FUTURA.
                </p>
              </div>

              <div className="p-4 bg-white/[0.02] border border-white/10 rounded-2xl space-y-1.5">
                <div className="flex items-center gap-2 text-cyan-400 font-mono font-bold text-xs uppercase">
                  <TrendingUp className="w-4 h-4" />
                  <span>3. Algoritmos 2026 de Redes</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Lo que premian actualmente Instagram y TikTok: formatos, hooks y retención para ganar visibilidad real sin quemar presupuesto en publicidad ciega.
                </p>
              </div>

              <div className="p-4 bg-white/[0.02] border border-white/10 rounded-2xl space-y-1.5">
                <div className="flex items-center gap-2 text-amber-400 font-mono font-bold text-xs uppercase">
                  <Users className="w-4 h-4" />
                  <span>4. 1 Hora de Co-Working en Vivo</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Espacio práctico para auditar tu caso puntual, estructurar tu embudo por WhatsApp y salir con tu estrategia comercial lista para implementar.
                </p>
              </div>
            </div>
          </div>

          {/* MODALIDADES DE ENTRADA Y CUPOS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-5 bg-white/[0.03] border border-white/15 rounded-2xl space-y-2">
              <div className="inline-block px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-mono font-bold uppercase">
                Modalidad General
              </div>
              <h4 className="text-lg font-black text-white">ENTRADA GENERAL</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Acceso completo a las 4 horas de Masterclass, co-working en vivo, guía de trabajo oficial SPE y plantillas digitales de ejecución.
              </p>
              <div className="text-[11px] font-mono text-pink-400 font-bold">Información y reserva al privado</div>
            </div>

            <div className="p-5 bg-pink-500/10 border-2 border-pink-500/40 rounded-2xl space-y-2 relative overflow-hidden">
              <div className="inline-block px-2.5 py-0.5 rounded-full bg-pink-500 text-white text-[10px] font-mono font-black uppercase">
                Exclusivo · Solo 8 Cupos
              </div>
              <h4 className="text-lg font-black text-white">ASESORÍA PRIVADA VIP</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Todo lo de la Entrada General + Diagnóstico Estratégico 1 a 1 de tu marca directamente con Héctor Salazar durante el co-working.
              </p>
              <div className="text-[11px] font-mono text-cyan-300 font-bold">Cupos estrictamente limitados</div>
            </div>
          </div>

          {/* BOTÓN FINAL DE CONTACTO WHATSAPP (LLAMADO A LA ACCIÓN PRINCIPAL) */}
          <div className="p-6 bg-gradient-to-r from-pink-500/20 via-purple-600/20 to-cyan-500/20 border-2 border-pink-500/50 rounded-3xl text-center space-y-4 shadow-2xl">
            <div className="space-y-1">
              <h3 className="text-2xl sm:text-3xl font-display font-black text-white uppercase">
                ¿LISTO PARA MULTIPLICAR LAS VENTAS DE TU NEGOCIO?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
                Los cupos de sala son estrictamente limitados para garantizar atención personalizada en el co-working. Escribe al privado para apartar tu lugar.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-600 hover:brightness-110 text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-[0_10px_40px_rgba(255,0,85,0.5)] transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <MessageCircle className="w-5 h-5 text-white" />
                <span>Contactar por WhatsApp y Reservar Cupo</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 bg-white/10 hover:bg-white/15 border border-white/20 text-white font-black text-sm uppercase tracking-wider rounded-2xl transition-all cursor-pointer"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4 text-pink-400" />}
                <span>{copiedLink ? "¡Enlace Copiado!" : "Compartir Enlace"}</span>
              </button>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-mono text-slate-400 hover:text-cyan-300 transition-colors underline underline-offset-4 cursor-pointer"
              >
                Cerrar ventana y comenzar a diseñar en FUTURA A.I. →
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] font-mono text-slate-400 pt-2 border-t border-white/10">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Binance Pay: <strong>407858283</strong></span>
              </div>
              <div>•</div>
              <div>Pago Móvil BCV</div>
              <div>•</div>
              <div>Efectivo USD (Barcelona / Lechería)</div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
