/**
 * FuturaLiteWorkspace.tsx
 * Espacio 100% ORIENTADO AL CLIENTE para FUTURA LITE en WhatsApp
 * Ubicado en el menú lateral para que los usuarios conecten, chateen y activen sus servicios móviles.
 * (El manejo interno de cuentas y directorio se realiza desde AdminPanel.tsx).
 */

import React from 'react';
import { 
  Smartphone, 
  Sparkles, 
  MessageSquare, 
  CheckCircle2, 
  Zap, 
  ShieldCheck, 
  ExternalLink,
  Coins,
  Palette,
  FileText,
  Bot,
  HelpCircle,
  CreditCard
} from 'lucide-react';
import { UserProfile } from '../types';

interface FuturaLiteWorkspaceProps {
  profile?: UserProfile;
  onUpdateProfile?: (newProfile: UserProfile) => Promise<void>;
  setActiveTab: (tab: string) => void;
}

export default function FuturaLiteWorkspace({ setActiveTab }: FuturaLiteWorkspaceProps) {
  return (
    <div className="space-y-10 animate-fadeIn max-w-6xl mx-auto pb-16 text-left">
      {/* ========================================================================= */}
      {/* HERO BANNER DE PRESENTACIÓN DE FUTURA LITE PARA EL CLIENTE               */}
      {/* ========================================================================= */}
      <div className="relative p-6 sm:p-12 rounded-3xl bg-gradient-to-br from-[#051a12] via-[#06141d] to-[#04080e] border border-emerald-500/30 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-3xl space-y-6 relative z-10">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3.5 py-1 rounded-full text-[10px] font-mono font-black uppercase tracking-widest bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
              WHATSAPP CLOUD API OFICIAL
            </span>
            <span className="px-3.5 py-1 rounded-full text-[10px] font-mono font-black uppercase tracking-widest bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
              LÍNEA: +58 422-0596313
            </span>
            <span className="px-3.5 py-1 rounded-full text-[10px] font-mono font-black uppercase tracking-widest bg-amber-500/20 text-amber-300 border border-amber-500/40">
              15 RENDERS INCLUIDOS • ASESORÍA ILIMITADA (LANZAMIENTO)
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <div className="w-16 h-16 sm:w-22 sm:h-22 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-600 border border-emerald-300/30 shadow-[0_0_35px_rgba(16,185,129,0.45)] flex items-center justify-center shrink-0">
              <Smartphone className="w-9 h-9 sm:w-12 sm:h-12 text-white" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-5xl font-display font-black text-white tracking-tight leading-tight">
                FUTURA LITE
              </h1>
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 text-xl sm:text-3xl font-bold mt-1">
                Tu Estudio Creativo en WhatsApp
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-sans">
            Lleva el poder del generador de contenido publicitario de FUTURA directamente a tu celular. Con <strong>FUTURA LITE</strong> puedes solicitar flyers comerciales en alta resolución, redacción de copys persuasivos y consultoría de marca 24/7 con Inteligencia Artificial enviando un simple mensaje de WhatsApp.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 flex-wrap">
            <a
              href="https://wa.me/584220596313?text=Hola%20FUTURA"
              target="_blank"
              rel="noopener noreferrer"
              className="px-7 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-mono text-xs font-black uppercase tracking-wider shadow-xl shadow-emerald-500/30 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <MessageSquare className="w-5 h-5 text-black" />
              Chatear con FUTURA en WhatsApp (+58 422-0596313)
            </a>

            <button
              onClick={() => setActiveTab('pro')}
              className="px-6 py-4 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4 text-amber-400" />
              Ver Planes Web (Pilot, Pro, Agency)
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3 PILARES DEL SERVICIO PARA EL CLIENTE                                    */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-7 rounded-3xl bg-[#0d101a] border border-white/5 space-y-3.5 shadow-xl hover:border-emerald-500/30 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Palette className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white font-display">
            Flyers Comerciales en Alta Definición
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            Describe tu producto, promoción o menú (ej: <em>"Promo 2x1 en hamburguesas los viernes"</em>) y nuestra GPU generará un cartel publicitario profesional con calidad comercial y descarga en Ultra HD directamente en tu chat.
          </p>
        </div>

        <div className="p-7 rounded-3xl bg-[#0d101a] border border-white/5 space-y-3.5 shadow-xl hover:border-cyan-500/30 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white font-display">
            Copys y Textos de Venta Ilimitados
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            La redacción publicitaria para tus estados de WhatsApp, posts de Instagram o promociones es <strong>100% gratuita e ilimitada</strong>. Escribe <em>"Copy"</em> en cualquier momento y recibe textos de alto impacto listos para publicar.
          </p>
        </div>

        <div className="p-7 rounded-3xl bg-[#0d101a] border border-white/5 space-y-3.5 shadow-xl hover:border-amber-500/30 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Bot className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white font-display">
            Asesor de Negocio y Soporte 24/7
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            FUTURA Concierge te asesora sobre precios, estrategia de marca y responde cualquier duda técnica o comercial sobre la plataforma web. Siempre disponible en tiempo real con Inteligencia Artificial.
          </p>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* CÓMO FUNCIONA EL SERVICIO PASO A PASO                                     */}
      {/* ========================================================================= */}
      <div className="p-8 sm:p-10 rounded-3xl bg-[#0b0e18] border border-white/5 space-y-6 shadow-xl">
        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2.5">
            <Zap className="w-5 h-5 text-emerald-400" />
            ¿Cómo empezar a usar FUTURA LITE en 3 sencillos pasos?
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Sin instalaciones complejas: todo opera en tu aplicación de WhatsApp habitual.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-black/40 border border-white/5 space-y-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-300 font-mono font-bold text-xs flex items-center justify-center border border-emerald-500/30">
              1
            </div>
            <h4 className="text-sm font-bold text-white">Escribe a la Línea Oficial</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Agrega el número <strong>+58 422-0596313</strong> a tus contactos y envía un mensaje saludando (ej: <em>"Hola FUTURA"</em>). El asistente te recibirá de inmediato.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-black/40 border border-white/5 space-y-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-300 font-mono font-bold text-xs flex items-center justify-center border border-cyan-500/30">
              2
            </div>
            <h4 className="text-sm font-bold text-white">Regulariza tu Membresía</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Activa tu paquete de 15 renders con <strong>FUTURA LITE ($10 USD/mes)</strong> o una de las membresías web (Pilot, Pro, Agency) pagando por Pago Móvil (en Bs al cambio) o Binance Pay ($ USD).
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-black/40 border border-white/5 space-y-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 font-mono font-bold text-xs flex items-center justify-center border border-amber-500/30">
              3
            </div>
            <h4 className="text-sm font-bold text-white">Diseña y Sincroniza</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Escribe tu correo registrado en <strong>futura.com.ve</strong> para sincronizar tu saldo y comienza a generar flyers respondiendo con <strong>2</strong> en el chat.
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* REGLAS DE NEGOCIO Y MEMBRESÍAS                                            */}
      {/* ========================================================================= */}
      <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-[#0d131f] to-[#0a121d] border border-white/10 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-cyan-400" />
              Jerarquía de Membresías y Recargas
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Escalabilidad garantizada entre WhatsApp y la Suite Web. Precios en Dólares ($ USD), Pago Móvil al cambio.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('pro')}
            className="px-4 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-bold transition-all cursor-pointer"
          >
            Ver Detalle de Planes Web ↗
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-black/30 border border-emerald-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-emerald-400">FUTURA LITE</span>
              <span className="text-xs font-mono text-slate-400">$10 USD</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              15 renders comerciales en WhatsApp. Al agotarse, se escala a membresía web.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-black/30 border border-cyan-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-cyan-400">PLAN PILOT</span>
              <span className="text-xs font-mono text-slate-400">$10 USD</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              25 renders + acceso a la Suite Web oficial. Habilita paquetes de recarga extra.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-black/30 border border-amber-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-amber-400">PLAN PRO</span>
              <span className="text-xs font-mono text-slate-400">$22 USD</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              70 renders + Mockups 3D gastronómicos y de empaques + Kit de Marca.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-black/30 border border-rose-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-rose-400">PLAN AGENCY</span>
              <span className="text-xs font-mono text-slate-400">$45 USD</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              150 renders + Manual de Identidad Visual completo de 7 páginas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
