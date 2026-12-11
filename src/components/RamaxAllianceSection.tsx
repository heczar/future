import React from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Code2,
  Cpu,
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
  onOpenInventoryPage?: () => void;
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
  onOpenInventoryPage,
}: RamaxAllianceSectionProps) {
  const whatsappUrl = buildPublicWhatsappUrl(
    'Hola Inversiones Ramax Service, C.A. × RMax Services 👋 Estoy interesado en un proyecto formalizado C.A. (Asesoría en Programación / Diseño / Tecnología Multi-Marca).'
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
                  20 Marcas Tecnológicas · 181 SKUs
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-black text-white tracking-tight leading-tight">
                {RAMAX_ALLIANCE.tradeBrand} ·{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-300">
                  {RAMAX_ALLIANCE.companyName}
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
                División corporativa y tecnológica respaldada legalmente por <strong>{RAMAX_ALLIANCE.companyName}</strong> para contratar y facturar como Compañía Anónima proyectos de <strong>programación, nube e inteligencia artificial</strong>, ejecutar <strong>publicidad impresa, POP, textiles y seguridad industrial</strong>, y suministrar inventario mayorista en primicia en <strong>20 fabricantes líderes</strong>.
              </p>

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-bold">
                  RIF: {RAMAX_ALLIANCE.rif}
                </span>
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
                <span>Abrir Portal &amp; Inventario</span>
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
            ✓ Contrato C.A. + Software/IA + Stock 20 Marcas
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

        {/* Muro de 20 Marcas de Hardware e Infraestructura del Inventario */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#060911] border border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase text-sky-300">
                <Package className="w-4 h-4" />
                <span>Marcas Oficiales Disponibles en Inventario Mayorista (20 Fabricantes)</span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {RAMAX_ALLIANCE.wholesaleStatusDetail}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-[10px] font-mono font-bold text-sky-300 shrink-0">
              Stock Actualizado Semanalmente
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
            {RAMAX_ALLIANCE.hardwareBrands.map((brand) => (
              <div
                key={brand.name}
                className="p-3 rounded-xl bg-white border border-slate-200 shadow-sm flex flex-col items-center justify-between gap-2 text-center min-h-[92px]"
              >
                <div className="h-9 flex items-center justify-center w-full">
                  {'logoUrl' in brand && brand.logoUrl ? (
                    <img
                      src={brand.logoUrl}
                      alt={`Logo oficial ${brand.name}`}
                      className="max-h-8 max-w-[110px] object-contain block"
                    />
                  ) : (
                    <span
                      className="font-display font-black text-base tracking-tight uppercase"
                      style={{ color: brand.color }}
                    >
                      {brand.name}
                    </span>
                  )}
                </div>
                <div className="w-full">
                  <div className="text-[11px] font-bold text-slate-900 leading-tight">{brand.name}</div>
                  <div className="text-[9.5px] text-slate-500 leading-tight mt-0.5 line-clamp-1">{brand.category}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Muro de Stack Tecnológico & Asesorías en Programación */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#060911] border border-emerald-500/25 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase text-emerald-300">
                <Cpu className="w-4 h-4" />
                <span>Implementaciones en Programación, Cloud &amp; Seguridad (Cláusula Tercera)</span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Tecnologías que implementamos formalmente para empresas e instituciones bajo Inversiones Ramax Service, C.A.: Cloudflare WAF/Turnstile, Firebase en tiempo real, Vercel, Gemini AI y WhatsApp Cloud API.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-mono font-bold text-emerald-300 shrink-0">
              Asesorías en Programación C.A.
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-2.5">
            {RAMAX_ALLIANCE.programmingStack.map((tech) => (
              <div
                key={tech.name}
                className="p-3 rounded-xl bg-white border border-slate-200 shadow-sm flex flex-col items-center justify-between gap-2 text-center"
              >
                <div className="h-8 flex items-center justify-center w-full">
                  <img
                    src={tech.logoUrl}
                    alt={`Logo oficial ${tech.name}`}
                    className="max-h-7 max-w-[70px] object-contain block"
                  />
                </div>
                <div className="w-full">
                  <div className="text-[11px] font-black text-slate-900 leading-tight">{tech.name}</div>
                  <div className="text-[9px] text-slate-600 leading-tight mt-0.5">{tech.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Esquema Operativo 360 */}
        {!compact && (
          <div className="space-y-3">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
              Esquema de Trabajo Integrado · De la Ingeniería de Software a la Dotación Física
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

        {onOpenInventoryPage && (
          <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-sky-500/15 via-cyan-500/10 to-emerald-500/15 border border-sky-400/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="text-xs font-mono font-bold uppercase text-sky-300">
                Portal Paralelo de Stock &amp; Precios
              </div>
              <div className="text-sm sm:text-base font-bold text-white">
                ¿Listo para consultar las 20 marcas y 181 productos en tiempo real?
              </div>
              <p className="text-xs text-slate-300">
                Entra con tu código de cliente o con tu sesión administrativa autorizada.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenInventoryPage}
              className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-sky-500/25 cursor-pointer transition-all"
            >
              <Package className="w-4 h-4 shrink-0" />
              <span>Acceder Inventario</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
