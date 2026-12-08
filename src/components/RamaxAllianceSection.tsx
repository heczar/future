import React from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Code2,
  Layers,
  MessageCircle,
  Package,
  Printer,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { RAMAX_ALLIANCE, buildPublicWhatsappUrl } from '../constants/futuraConfig';

interface RamaxAllianceSectionProps {
  compact?: boolean;
  embedded?: boolean;
  onOpenDedicatedPage?: () => void;
}

const PILLAR_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  software_c_a: Code2,
  produccion_pop: Layers,
  hp_epson_stock: Printer,
};

export default function RamaxAllianceSection({
  compact = false,
  embedded = false,
  onOpenDedicatedPage,
}: RamaxAllianceSectionProps) {
  const whatsappUrl = buildPublicWhatsappUrl(
    'Hola FUTURA × RMax Services 👋 Estoy interesado en un proyecto formalizado bajo Inversiones Ramax Service, C.A. (Asesoría en Programación / Diseño / Equipamiento HP & Epson).'
  );

  return (
    <section
      id="alianza-ramax"
      className={
        embedded
          ? 'relative z-10 max-w-7xl mx-auto text-left'
          : 'relative z-10 py-10 px-4 sm:px-8 max-w-7xl mx-auto text-left'
      }
    >
      <div className="rounded-3xl bg-gradient-to-br from-[#070C17] via-[#0B1222] to-[#080B13] border border-sky-500/30 p-5 sm:p-8 lg:p-10 shadow-[0_0_50px_rgba(14,165,233,0.12)] space-y-8">
        {/* Cabecera Institucional */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white p-2 border border-sky-400/40 shadow-xl shrink-0">
              <img
                src={RAMAX_ALLIANCE.logoUrl}
                alt={`Logotipo oficial ${RAMAX_ALLIANCE.tradeBrand} — ${RAMAX_ALLIANCE.companyName}`}
                className="w-full h-full object-contain block rounded-xl"
              />
            </div>

            <div className="space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/40 text-sky-300 text-[11px] font-mono font-bold uppercase tracking-wider">
                  <Building2 className="w-3.5 h-3.5" />
                  Sociedad Raíz C.A. Formalizada
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] font-mono font-bold uppercase">
                  <Package className="w-3.5 h-3.5" />
                  Stock Directo HP &amp; Epson
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-black text-white tracking-tight leading-tight">
                FUTURA ×{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-300">
                  {RAMAX_ALLIANCE.companyName}
                </span>
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
                Alianza societaria que integra nuestra ingeniería de software, IA y marketing (<strong>FUTURA</strong>) con el respaldo mercantil y operativo de <strong>{RAMAX_ALLIANCE.companyName} ({RAMAX_ALLIANCE.tradeBrand})</strong> para contratar formalmente como Compañía Anónima, ejecutar publicidad física/POP/seguridad industrial y despachar equipamiento tecnológico <strong>HP y Epson</strong> desde canal mayorista directo.
              </p>

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
                <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-200">
                  {RAMAX_ALLIANCE.registryOffice}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-sky-300">
                  {RAMAX_ALLIANCE.registryRef}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10">
                  {RAMAX_ALLIANCE.location}
                </span>
              </div>
            </div>
          </div>

          {onOpenDedicatedPage && (
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <a
                href="/ramaxservices"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenDedicatedPage();
                }}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-sky-500/25 transition-all cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Abrir Portal &amp; Inventario HP/Epson</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-xs uppercase tracking-wider transition-all"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Cotización Corporativa C.A.</span>
              </a>
            </div>
          )}
        </div>

        {/* Destacado Jurídico Cláusula Tercera: Asesorías en Programación */}
        <div className="p-4 sm:p-5 rounded-2xl bg-sky-950/30 border border-sky-400/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-sky-300 uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{RAMAX_ALLIANCE.legalHighlightTitle}</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {RAMAX_ALLIANCE.legalHighlightBody}
            </p>
          </div>
          <div className="shrink-0 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-mono font-bold">
            ✓ Contrato + Facturación C.A. + Stock Primicia
          </div>
        </div>

        {/* 3 Pilares del Servicio Integrado */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {RAMAX_ALLIANCE.pillars.map((pillar) => {
            const Icon = PILLAR_ICONS[pillar.id] || Building2;
            return (
              <article
                key={pillar.id}
                className="p-5 rounded-2xl bg-[#060911] border border-white/10 hover:border-sky-400/40 transition-all flex flex-col justify-between gap-4 min-w-0"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-sky-300">
                      {pillar.badge}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-display font-bold text-white leading-snug">
                    {pillar.title}
                  </h3>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>

                <ul className="space-y-1.5 pt-3 border-t border-white/10 text-xs text-slate-200">
                  {pillar.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        {/* Esquema Operativo 360 (se oculta en modo compacto si hace falta, o resumido) */}
        {!compact && (
          <div className="space-y-3">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
              Esquema de Trabajo Integrado · De la Estrategia Digital a la Dotación Física
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {RAMAX_ALLIANCE.workflowSteps.map((ws) => (
                <article
                  key={ws.step}
                  className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5 min-w-0"
                >
                  <div className="text-xs font-mono font-black text-sky-400">FASE {ws.step}</div>
                  <h4 className="text-sm font-bold text-white">{ws.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{ws.detail}</p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
