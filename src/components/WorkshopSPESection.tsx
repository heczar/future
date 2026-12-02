import React from 'react';
import { Calendar, Clock, MapPin, Sparkles, MessageCircle, ArrowRight, CheckCircle2, ShieldCheck, Users } from 'lucide-react';

interface WorkshopSPESectionProps {
  onRegisterClick?: () => void;
}

export const WorkshopSPESection: React.FC<WorkshopSPESectionProps> = ({ onRegisterClick }) => {
  const WHATSAPP_REGISTER_URL = "https://wa.me/584220596313?text=Hola%20Héctor,%20vengo%20de%20futura.com.ve%20y%20quiero%20inscribirme%20en%20el%20Taller%20SPE%20en%20TS%20Food%20del%2026%20de%20Noviembre";

  return (
    <section id="taller-spe" className="relative z-10 py-16 px-4 sm:px-8 max-w-6xl mx-auto my-12">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-pink-500/10 via-purple-600/15 to-cyan-500/10 rounded-3xl blur-2xl -z-10" />

      <div className="bg-[#0A0D18]/90 border-2 border-pink-500/30 rounded-3xl p-6 sm:p-12 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] relative overflow-hidden">
        
        {/* Ribbon Top */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-500/15 border border-pink-500 text-pink-300 text-xs font-mono font-bold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
            <span>EVENTO PRESENCIAL OFICIAL · BARCELONA</span>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            <span>SEDE CONFIRMADA: TS FOOD</span>
          </div>
        </div>

        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-8">
          
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <span className="text-cyan-400 font-mono text-xs uppercase tracking-widest font-bold">
                Masterclass Práctica & Co-working en Vivo
              </span>
              <h2 className="text-3xl sm:text-5xl font-display font-black text-white uppercase tracking-tight leading-[1.1]">
                Taller de Marketing <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-400 to-amber-400">SPE</span>
              </h2>
              <p className="text-sm sm:text-base font-mono text-slate-300 font-bold">
                Sistema Pentagonal de Ejecución + Inteligencia Artificial FUTURA
              </p>
            </div>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              ¿Cansado de publicar todos los días en redes y no vender lo que mereces? En <strong>4 horas prácticas</strong> saldrás con tu cliente ideal definido, tus anuncios armados con IA y un sistema exacto de cierre de ventas por WhatsApp.
            </p>

            {/* Triada de Coordenadas */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
                <Calendar className="w-6 h-6 text-pink-400 shrink-0" />
                <div>
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Fecha</div>
                  <div className="text-sm font-bold text-white">Jue 26 Nov 2026</div>
                </div>
              </div>

              <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
                <Clock className="w-6 h-6 text-purple-400 shrink-0" />
                <div>
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Horario</div>
                  <div className="text-sm font-bold text-white">3:00 - 7:00 PM</div>
                </div>
              </div>

              <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center gap-3">
                <MapPin className="w-6 h-6 text-amber-400 shrink-0" />
                <div>
                  <div className="text-[10px] font-mono text-amber-300 uppercase">Sede</div>
                  <div className="text-sm font-bold text-white">TS FOOD BCN</div>
                </div>
              </div>
            </div>

            {/* Bullets del SPE */}
            <div className="space-y-2 pt-2">
              <div className="text-xs font-mono text-pink-400 uppercase tracking-wider font-bold">
                ¿Qué vas a dominar en la sala?
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Diagnóstico del cliente con dinero para comprarte</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Creación de anuncios en 30 segundos con FUTURA</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Algoritmos reales de Instagram & TikTok</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>+1 Hora de Co-working 1 a 1 para tu negocio</span>
                </div>
              </div>
            </div>

            {/* Showcase de Autoridad: Héctor Salazar */}
            <div className="p-4 bg-white/[0.03] border border-white/10 rounded-2xl flex items-center gap-4">
              <img 
                src="/taller/hector_exponiendo.jpg" 
                alt="Héctor Salazar en Conferencia" 
                className="w-16 h-16 rounded-xl object-cover border border-pink-500/50 shadow-md shrink-0"
              />
              <div className="space-y-0.5">
                <div className="text-[10px] font-mono font-bold text-pink-400 uppercase tracking-wider">
                  Moderador & Conferencista
                </div>
                <div className="text-sm font-bold text-white">
                  Héctor Salazar <span className="text-xs text-slate-400">/ HeczarProducer</span>
                </div>
                <div className="text-[11px] text-slate-300 leading-tight">
                  Fundador de FUTURA · 10+ años dirigiendo eventos masivos, marcas y marketing con IA.
                </div>
              </div>
            </div>
          </div>

          {/* Tarjeta de Entrada y Registro */}
          <div className="lg:col-span-5 bg-gradient-to-b from-white/5 to-white/[0.02] border-2 border-pink-500/40 rounded-3xl p-6 sm:p-8 space-y-6 text-center shadow-2xl relative">
            <div className="inline-block px-3 py-1 bg-amber-500 text-black font-mono text-[10px] font-black uppercase tracking-wider rounded-full">
              CUPOS LIMITADOS POR SALA
            </div>

            <div>
              <div className="text-xs font-mono text-cyan-400 uppercase font-bold tracking-widest">Inversión Oficial</div>
              <div className="text-3xl sm:text-4xl font-black font-display text-white mt-1 tracking-wide flex items-center justify-center gap-2">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-400 to-amber-400">$20 USD</span>
                <span className="text-xs font-mono text-slate-400 font-normal">/ Entrada General</span>
              </div>
              <div className="text-xs text-amber-400 mt-1 font-semibold">
                Espacios de Stands & Publicidad desde $25 USD
              </div>
            </div>

            <div className="p-4 bg-pink-500/10 border border-pink-500/20 rounded-xl text-left text-xs text-slate-300 space-y-2">
              <div className="font-bold text-pink-300 flex items-center gap-1.5">
                <span>⭐ Asesoría Privada VIP & Mesa Ejecutiva:</span>
              </div>
              <div>Incluye Diagnóstico Estratégico 1 a 1 de tu negocio con Héctor Salazar, auditoría de tu marca y acceso preferencial en sala.</div>
              <div className="pt-1 border-t border-white/10 text-[11px] text-slate-400">
                🤝 <strong>Aliados Confirmados:</strong> Electrinautic, Comercializadora OVG, Dr. Miguel Belisario, BitechMkt, Tapicería La Humildad, ReinasFit, Tefi Rojas Lady Barber, La Nueva Alarcón, MO Servicios y Servicios LR.
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <a
                href={WHATSAPP_REGISTER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 px-6 bg-gradient-to-r from-pink-500 to-purple-600 hover:brightness-110 text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-[0_10px_30px_rgba(255,0,85,0.4)] flex items-center justify-center gap-3 transition-all"
              >
                <MessageCircle className="w-5 h-5 text-white" />
                <span>Reservar Entrada ($20 USD)</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <div className="text-[11px] font-mono text-slate-400 flex flex-col sm:flex-row items-center justify-center gap-2">
                <div className="flex items-center gap-1.5 text-cyan-300 font-bold">
                  <span>📲 WhatsApp:</span>
                  <span>0412-9486239</span>
                  <span>•</span>
                  <span>0422-0596313</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
              <span>Ponente: <strong>Héctor Salazar</strong></span>
              <span className="text-amber-400 font-bold">TS FOOD · BCN</span>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
