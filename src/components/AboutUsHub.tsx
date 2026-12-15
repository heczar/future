import React from 'react';
import {
  Award,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  FlaskConical,
  Layers,
  Mail,
  MessageCircle,
  Presentation,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  FUTURA_CHANNELS,
  HACKATHON_AWARDS,
  MASTERCLASS_SPE_MODULES,
  DOWNLOADABLE_INFO_DOCS,
  buildPublicWhatsappUrl,
} from '../constants/futuraConfig';
import { EcosystemSubTab } from './FuturaUnifiedEcosystemHub';
import { cn } from '../lib/utils';

interface AboutUsHubProps {
  onOpenUnifiedHub?: (targetSubTab?: EcosystemSubTab) => void;
  onBackToStudio?: () => void;
}

const ALLIES_LIST = [
  'Electrinautic',
  'Comercializadora OVG',
  'Dr. Miguel Belisario',
  'BitechMkt',
  'Tapicería La Humildad',
  'ReinasFit',
  'Tefi Rojas Lady Barber',
  'La Nueva Alarcón',
  'MO Servicios',
  'Servicios LR',
];

export default function AboutUsHub({ onOpenUnifiedHub }: AboutUsHubProps) {
  return (
    <div className="max-w-7xl mx-auto space-y-6 text-left pb-12">
      {/* HERO INSTITUCIONAL */}
      <section className="p-5 sm:p-8 rounded-3xl bg-gradient-to-br from-[#0b1022] via-[#0e0c1d] to-[#080a10] border border-violet-500/25 shadow-2xl relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/40 text-violet-300 text-[10.5px] font-mono font-bold uppercase tracking-wider">
                <Building2 className="w-3.5 h-3.5" />
                Quiénes Somos · {FUTURA_CHANNELS.legalEntity}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10.5px] font-mono font-bold">
                🏆 4.° Lugar Centinela Documental
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-[10.5px] font-mono font-bold">
                🏅 11.° Lugar Desarrollo IA
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-display font-black text-white tracking-tight leading-tight">
              Estrategia Comercial + Ingeniería de Inteligencia Artificial{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-cyan-300 to-emerald-300">
                con Resultados Auditables
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
              <strong>{FUTURA_CHANNELS.legalEntity}</strong> (RIF: <strong>{FUTURA_CHANNELS.rif}</strong>) es la firma detrás de <strong>FUTURA OS ({FUTURA_CHANNELS.website.replace('https://', '')})</strong>. Combinamos el <strong>Sistema Pentagonal de Ejecución (SPE)</strong> con sistemas industriales de Inteligencia Artificial desarrollados bajo estándar SDD y reconocidos en el <strong>Hackathon Venezuela Innova 2026</strong>, con despliegue operativo en <strong>14 días</strong>.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              {onOpenUnifiedHub && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenUnifiedHub('sandbox')}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
                  >
                    <FlaskConical className="w-4 h-4" />
                    <span>Probar Entorno Sandbox</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenUnifiedHub('biblioteca')}
                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-mono font-bold text-xs flex items-center gap-2 cursor-pointer"
                  >
                    <Clock className="w-4 h-4 text-cyan-400" />
                    <span>Biblioteca PDF &amp; 14 Días</span>
                  </button>
                </>
              )}
              <a
                href={buildPublicWhatsappUrl('Hola FUTURA 👋 Vengo de la sección Quiénes Somos y deseo información sobre sus sistemas e implementación en 14 días.')}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/40 text-violet-200 font-mono font-bold text-xs flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp {FUTURA_CHANNELS.publicWhatsappDisplay}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center text-center">
            <div className="relative w-56 h-64 sm:w-64 sm:h-72 rounded-2xl overflow-hidden border-2 border-violet-400/50 shadow-2xl bg-black">
              <img
                src="/taller/hector_exponiendo.jpg"
                alt="Héctor J. Salazar — Fundador de Future Marketing Consult y FUTURA"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="mt-3">
              <div className="text-sm font-black text-white">Héctor J. Salazar</div>
              <div className="text-[11px] font-mono text-cyan-300">CEO & Fundador · HeczarProducer</div>
            </div>
          </div>
        </div>
      </section>

      {/* RECONOCIMIENTOS HACKATHON VENEZUELA INNOVA 2026 */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[#090e1a] border border-cyan-500/25 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-300">
              Validación Tecnológica Nacional
            </span>
            <h2 className="text-xl font-display font-black text-white flex items-center gap-2 mt-0.5">
              <Award className="w-5 h-5 text-amber-400" />
              <span>Logros en Hackathon Venezuela Innova 2026</span>
            </h2>
          </div>
          {onOpenUnifiedHub && (
            <button
              type="button"
              onClick={() => onOpenUnifiedHub('hackathon')}
              className="px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 font-mono font-bold text-xs cursor-pointer self-start sm:self-auto"
            >
              Ver los 3 Sistemas IA →
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HACKATHON_AWARDS.map((award) => (
            <div
              key={award.category}
              className={cn(
                'p-5 rounded-2xl border space-y-2',
                award.accent === 'emerald'
                  ? 'bg-emerald-950/20 border-emerald-500/35'
                  : 'bg-cyan-950/20 border-cyan-500/35'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    'text-sm font-display font-black px-3 py-1 rounded-full',
                    award.accent === 'emerald'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      : 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                  )}
                >
                  {award.rank} · {award.category}
                </span>
                <span className="text-[10px] font-mono text-slate-400">{award.event}</span>
              </div>
              <div className="text-base font-bold text-white">{award.systemName}</div>
              <p className="text-xs text-slate-300 leading-relaxed">{award.highlight}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SISTEMA PENTAGONAL DE EJECUCIÓN (SPE) */}
      <section className="p-5 sm:p-7 rounded-3xl bg-gradient-to-br from-[#120b1f] via-[#0c0d18] to-[#080a10] border border-pink-500/30 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/15 border border-pink-400/40 text-pink-300 text-[10px] font-mono font-bold uppercase tracking-wider">
              <Presentation className="w-3.5 h-3.5" />
              Metodología Comercial Propia
            </div>
            <h2 className="text-xl sm:text-3xl font-display font-black text-white">
              Sistema Pentagonal de Ejecución <span className="text-pink-400">SPE</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Nuestra metodología operativa probada en campo para empresas y emprendedores: estructura tu cliente ideal, anuncios 8K con IA, lectura real de algoritmos y cierre directo por WhatsApp dentro de nuestro <strong>Hub SPE</strong>.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href="/dossier.pdf"
              download="DOSSIER_EJECUTIVO_FUTURA_SOLUCIONES_TECNOLOGICAS.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-pink-500/20 hover:bg-pink-500/30 border border-pink-400/40 text-pink-200 font-mono font-bold text-xs flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Dossier Ejecutivo FUTURA</span>
            </a>
            <a
              href={buildPublicWhatsappUrl('Hola Héctor 👋 Vi la sección Quiénes Somos / Sistema SPE y quiero solicitar una asesoría SPE para mi empresa.')}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:brightness-110 text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Solicitar Asesoría SPE</span>
            </a>
          </div>
        </div>

        {/* 5 Pilares del Sistema SPE */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {MASTERCLASS_SPE_MODULES.map((mod) => (
            <div
              key={mod.step}
              className="group rounded-2xl bg-[#070912] border border-white/10 hover:border-pink-400/45 overflow-hidden flex flex-col shadow-xl transition-all duration-300"
            >
              <div className="relative aspect-video bg-[#070912] overflow-hidden border-b border-white/10">
                <img
                  src={mod.slideUrl}
                  alt={mod.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070912]/80 via-transparent to-black/25 pointer-events-none" />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/75 border border-pink-400/40 text-pink-300 text-[9px] font-mono font-bold uppercase tracking-wider backdrop-blur-sm">
                  {mod.tag}
                </span>
              </div>
              <div className="p-4 space-y-1.5 flex-1">
                <div className="text-[10px] font-mono font-bold text-pink-400 uppercase tracking-wider">Pilar 0{mod.step}</div>
                <div className="text-xs sm:text-sm font-bold text-white leading-snug">{mod.title.replace(/^Pilar\s+\d+\s+·\s+/, '')}</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{mod.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Aliados Empresariales */}
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
          <div className="text-[11px] font-mono font-bold text-amber-300 uppercase flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            <span>Marcas y Aliados que han Impulsado el Ecosistema SPE</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ALLIES_LIST.map((ally) => (
              <span
                key={ally}
                className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-slate-200 font-medium"
              >
                {ally}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* TRAYECTORIA & GALERÍA REAL */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 p-5 sm:p-6 rounded-2xl bg-[#0a0d16] border border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-cyan-300 font-mono text-xs font-bold uppercase">
            <UserCheck className="w-4 h-4" />
            <span>Trayectoria Comprobada (8+ Años)</span>
          </div>
          <div className="space-y-2.5 text-xs">
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
              <div className="font-bold text-white">Gobernación del Estado Anzoátegui · INNOVAR / IDEANZ</div>
              <div className="text-slate-400 mt-1">
                Diseño gráfico, producción audiovisual e impulso al ecosistema regional de innovación y emprendimiento tecnológico.
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
              <div className="font-bold text-white">Alcaldía del Municipio Simón Bolívar & Sector Corporativo</div>
              <div className="text-slate-400 mt-1">
                Estrategia comunicacional institucional, asesoría comercial en <em>Representaciones La Casa Verde (Montblanc & Victorinox)</em> y promoción ATC en <em>Telefónica Movistar</em>.
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
              <div className="font-bold text-white">FC Producciones C.A. · Producción de Gran Escala</div>
              <div className="text-slate-400 mt-1">
                Producción general y logística operativa en eventos masivos y espectáculos internacionales.
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 p-5 sm:p-6 rounded-2xl bg-[#0a0d16] border border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-violet-300 font-mono text-xs font-bold uppercase">
            <Sparkles className="w-4 h-4" />
            <span>Conferencias, Formación y Producción en Campo</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { src: '/taller/hector_conferencia_marketing.jpg', label: 'Conferencia Marketing SPE' },
              { src: '/taller/hector_future_marketing_clase.jpg', label: 'Formación Aplicada con IA' },
              { src: '/taller/hector_equipo_produccion_eventos.jpg', label: 'Producción & Dirección' },
              { src: '/taller/hector_anzoategui_emprende.jpg', label: 'Ecosistema Emprendedor' },
            ].map((img) => (
              <div key={img.src} className="rounded-xl overflow-hidden border border-white/10 bg-black relative aspect-video">
                <img src={img.src} alt={img.label} loading="lazy" className="w-full h-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 bg-black/75 px-2 py-1 text-[10px] font-mono text-slate-200 truncate">
                  {img.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CENTRO DE DOCUMENTOS & CONTACTO OFICIAL */}
      <section className="p-5 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-display font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Documentación Oficial & Canales de Contacto</span>
            </h3>
            <p className="text-xs text-slate-400">
              {FUTURA_CHANNELS.legalEntity} · RIF {FUTURA_CHANNELS.rif} · Instagram {FUTURA_CHANNELS.instagram}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-mono">
            <a
              href={`mailto:${FUTURA_CHANNELS.supportEmail}`}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 inline-flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5 text-cyan-400" />
              <span>{FUTURA_CHANNELS.supportEmail}</span>
            </a>
            {onOpenUnifiedHub && (
              <button
                type="button"
                onClick={() => onOpenUnifiedHub('spe')}
                className="px-3 py-1.5 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/40 text-violet-200 font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Abrir Hub SPE Completo</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {DOWNLOADABLE_INFO_DOCS.slice(0, 4).map((d) => (
            <a
              key={d.id}
              href={d.url}
              download={d.fileName}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl bg-black/45 hover:bg-black/65 border border-white/10 hover:border-cyan-400/40 transition-all flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-white truncate">{d.title}</div>
                <div className="text-[10px] font-mono text-cyan-300">{d.badge}</div>
              </div>
              <Download className="w-4 h-4 text-cyan-400 shrink-0" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
