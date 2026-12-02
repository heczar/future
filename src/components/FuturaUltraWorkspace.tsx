/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Sparkles, 
  Layers, 
  Laptop, 
  HardDrive, 
  Download, 
  CheckCircle2, 
  Bot, 
  Coins
} from 'lucide-react';
import { UserProfile, BrandProject } from '../types';

interface FuturaUltraWorkspaceProps {
  profile?: UserProfile;
  projectsList: BrandProject[];
  onUpdateProfile: (newProfile: UserProfile) => Promise<void>;
  setActiveTab: (tab: string) => void;
}

export default function FuturaUltraWorkspace({
  setActiveTab
}: FuturaUltraWorkspaceProps) {
  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-12">
      {/* ========================================================================= */}
      {/* CABECERA PRINCIPAL: PRESENTACIÓN DE FUTURA ULTRA                          */}
      {/* ========================================================================= */}
      <div className="relative p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-[#0c0d18] via-[#090a14] to-[#06070e] border border-cyan-500/30 shadow-2xl overflow-hidden text-left">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-3xl space-y-5 relative z-10">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full text-[9.5px] font-mono font-black uppercase tracking-widest bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              100% GRATUITO • DESCARGA DIRECTA
            </span>
            <span className="px-3 py-1 rounded-full text-[9.5px] font-mono font-black uppercase tracking-widest bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
              WINDOWS (64-BIT) & macOS (APPLE SILICON + INTEL)
            </span>
            <span className="px-3 py-1 rounded-full text-[9.5px] font-mono font-black uppercase tracking-widest bg-amber-500/20 text-amber-300 border border-amber-500/40">
              ACCESO DIRECTO EN ESCRITORIO
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-5">
            <img
              src="/logo.png"
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/favicon-512x512.png'; }}
              alt="FUTURA ULTRA"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border border-white/20 shadow-[0_0_30px_rgba(6,182,212,0.4)] shrink-0 object-cover bg-black"
            />
            <div>
              <h1 className="text-3xl sm:text-5xl font-display font-black text-white tracking-tight leading-tight">
                FUTURA ULTRA
              </h1>
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-300 text-xl sm:text-3xl font-bold mt-0.5">
                Tu Copiloto Creativo en tu PC o Mac
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-sans">
            La aplicación de escritorio te permite ejecutar FUTURA <strong>directamente en tu computadora Windows o Mac</strong> de forma <strong>completamente gratuita</strong>. Al ejecutar el instalador, creará el <strong>acceso directo "FUTURA ULTRA" en tu Escritorio</strong> y preparará tu Bóveda Local en tu disco duro (<code className="text-amber-300">~/Documents/FUTURA/Marcas</code> en Mac o <code className="text-amber-300">Documentos\FUTURA\Marcas</code> en Windows). Utiliza el mismo saldo de créditos sincronizado con tu cuenta.
          </p>

          {/* Botones de Acción Directa para Windows y Mac */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-wrap">
            <a
              href="/downloads/Futura-Ultra-Setup.exe"
              download="Futura-Ultra-Setup.exe"
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono text-xs font-black uppercase tracking-wider shadow-xl shadow-cyan-500/20 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Descargar para Windows (.exe)
            </a>

            <a
              href="/downloads/Futura-Ultra-Mac.zip"
              download="Futura-Ultra-Mac.zip"
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-mono text-xs font-black uppercase tracking-wider shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Descargar para Mac (.zip)
            </a>

            <button
              onClick={() => setActiveTab('images')}
              className="px-5 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-mono text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer hover:border-brand-primary/50"
            >
              <Sparkles className="w-4 h-4 text-brand-primary" />
              Abrir Hub Creativo Web (★ 360°)
            </button>
          </div>

          {/* Requisitos del sistema */}
          <div className="pt-2 flex items-center gap-4 text-[11px] font-mono text-slate-400 flex-wrap">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" /> Windows 10 / 11 (64-bit)
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> macOS 10.13+ (Apple Silicon M1/M2/M3/M4 & Intel)
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" /> 4 GB RAM Mínimo • Conexión a Internet
            </span>
          </div>
        </div>
      </div>

      {/* 4 SUPERPODERES EXPLICATIVOS */}
      <div className="space-y-4">
        <div className="text-left">
          <span className="text-[9px] font-mono font-black text-amber-400 uppercase tracking-widest block">
            ARQUITECTURA DE ESCRITORIO
          </span>
          <h2 className="text-2xl font-display font-black text-white uppercase tracking-tight">
            ¿Por qué tener FUTURA ULTRA en tu PC?
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-[#090b12] border border-white/10 hover:border-amber-500/40 transition-all space-y-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <HardDrive className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white">Bóveda Local en tu Disco</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Guarda tus entregables aprobados en PNG de alta resolución y vectores SVG en <code className="text-amber-300">Documentos\FUTURA\Marcas\</code> sin caídas de conexión en el navegador.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#090b12] border border-white/10 hover:border-purple-500/40 transition-all space-y-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white">Ventana Independiente</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Ejecución autónoma y rápida como aplicación nativa de escritorio, sin distracciones de pestañas del navegador web.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#090b12] border border-white/10 hover:border-cyan-500/40 transition-all space-y-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white">Sincronización Total</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Todas las marcas que crees en la versión de escritorio se sincronizan automáticamente con tu Bóveda en la nube.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#090b12] border border-white/10 hover:border-emerald-500/40 transition-all space-y-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Coins className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white">Mismo Saldo de Créditos</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              No pagas extras por el software. La app de escritorio usa exactamente el mismo saldo de tu cuenta en la web.
            </p>
          </div>
        </div>
      </div>

      {/* GUÍA DE INSTALACIÓN */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#090b14] border border-emerald-500/30 shadow-2xl space-y-6 text-left">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <span className="text-[9px] font-mono font-black text-emerald-400 uppercase tracking-widest block">
              INSTALADOR OFICIAL PARA WINDOWS Y MAC • 100% GRATUITO
            </span>
            <h3 className="text-2xl font-display font-black text-white uppercase tracking-tight mt-1">
              Cómo Instalar y Crear tu Acceso Directo
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 font-sans">
              Sigue estos pasos para tener FUTURA ULTRA en tu Escritorio (Windows o Mac) en 1 minuto.
            </p>
          </div>

          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-right shrink-0">
            <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-wider block">Costo de Software</span>
            <span className="text-2xl font-mono font-black text-white">GRATIS</span>
            <span className="text-[10px] font-mono text-slate-400 block mt-0.5">Sincronizado con tu cuenta</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-mono font-black text-sm">
                1
              </div>
              <h4 className="text-sm font-bold text-white">Descarga para tu Sistema</h4>
              <p className="text-xs text-slate-400 font-sans leading-relaxed">
                Obtén el ejecutable <code className="text-cyan-300 font-mono">.exe</code> para Windows 10/11 o el paquete <code className="text-emerald-300 font-mono">.zip</code> para Mac (Apple Silicon & Intel).
              </p>
            </div>

            <div className="space-y-1.5 pt-2">
              <a
                href="/downloads/Futura-Ultra-Setup.exe"
                download="Futura-Ultra-Setup.exe"
                className="w-full py-2 px-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Windows (.exe)
              </a>
              <a
                href="/downloads/Futura-Ultra-Mac.zip"
                download="Futura-Ultra-Mac.zip"
                className="w-full py-2 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Mac (.zip)
              </a>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 font-mono font-black text-sm">
                2
              </div>
              <h4 className="text-sm font-bold text-white">Instalación y Acceso Directo</h4>
              <p className="text-xs text-slate-400 font-sans leading-relaxed">
                <strong>Windows:</strong> Ejecuta el instalador para crear el acceso directo en el Escritorio. <br />
                <strong>Mac:</strong> Descomprime el archivo y abre <code className="text-emerald-300 font-mono text-[10.5px]">Instalar-Futura-Ultra.command</code> o arrastra la app a <code className="text-white">/Aplicaciones</code>.
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[10.5px] font-mono text-amber-300 text-center">
              ✔ Acceso directo en Escritorio y Bóveda
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-xl bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary font-mono font-black text-sm">
                3
              </div>
              <h4 className="text-sm font-bold text-white">Comienza a Crear</h4>
              <p className="text-xs text-slate-400 font-sans leading-relaxed">
                Inicia el programa desde tu Escritorio o continúa en la versión web. Ambos entornos sincronizan tus marcas y consumen tus mismos créditos.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('images')}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-brand-primary/20 to-purple-500/20 hover:from-brand-primary/30 hover:to-purple-500/30 border border-brand-primary/40 text-white font-mono text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-brand-primary" /> Ir al Hub Creativo Web
            </button>
          </div>
        </div>

        {/* Aviso sobre Créditos y Membresía */}
        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans text-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-bold text-white">¿Cómo funcionan los créditos en FUTURA ULTRA?</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              El software y la aplicación son gratuitos. Las generaciones de imágenes, logos y copys usan el saldo de créditos de tu cuenta. Si requieres más créditos, puedes recargar paquetes o adquirir un plan desde la sección de membresía.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('pro')}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-mono text-xs font-bold transition-all shrink-0 cursor-pointer border border-white/10"
          >
            Ver Planes de Créditos →
          </button>
        </div>
      </div>
    </div>
  );
}
