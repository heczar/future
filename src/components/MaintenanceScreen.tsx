import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Wrench, 
  Lock, 
  RefreshCw, 
  CheckCircle2, 
  Cpu, 
  Sparkles, 
  Loader2, 
  LogOut, 
  MessageCircle, 
  Check, 
  ShieldCheck, 
  ArrowRight,
  User as UserIcon,
  Rocket,
  Flame
} from 'lucide-react';
import { User } from 'firebase/auth';
import { UserProfile } from '../types';

interface MaintenanceScreenProps {
  onAdminBypass?: () => void;
  onOpenMemberships?: () => void;
  user?: User | null;
  userProfile?: UserProfile | null;
  onGoogleSignIn?: () => Promise<void>;
  onLogout?: () => void;
}

export default function MaintenanceScreen({ 
  onAdminBypass, 
  onOpenMemberships,
  user, 
  userProfile, 
  onGoogleSignIn, 
  onLogout 
}: MaintenanceScreenProps) {
  const [passError, setPassError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState('');

  const handleAdminUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (user?.email?.toLowerCase() === 'heczaroficial@gmail.com') {
      localStorage.setItem('futura_maintenance_bypass', 'true');
      if (onAdminBypass) onAdminBypass();
    } else {
      setPassError('Acceso denegado. Solo heczaroficial@gmail.com tiene privilegios de operador.');
    }
  };

  const handleGoogleSignIn = async () => {
    if (!onGoogleSignIn) return;
    setIsLoggingIn(true);
    setAuthError('');
    try {
      await onGoogleSignIn();
    } catch (err: any) {
      if (err && (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request' || err.message?.includes('popup-closed-by-user'))) {
        console.warn('Google Sign-In fue cerrado por el usuario.');
      } else {
        setAuthError(err?.message || 'Error al conectar con tu cuenta de Google.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07090E] text-white flex flex-col justify-between items-center px-4 py-8 relative overflow-hidden font-sans">
      {/* Background ambient lighting */}
      <div className="absolute top-[-15%] left-[20%] w-[550px] h-[550px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[15%] w-[600px] h-[600px] bg-brand-primary/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40" />

      {/* Top Brand Bar */}
      <header className="w-full max-w-5xl flex items-center justify-between z-10 py-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-primary to-amber-500 p-[1.5px] shadow-lg shadow-brand-primary/20">
            <div className="w-full h-full bg-[#090D16] rounded-2xl flex items-center justify-center">
              <span className="font-display font-black text-xl tracking-tighter bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">F</span>
            </div>
          </div>
          <span className="font-display font-black text-lg tracking-[0.25em] uppercase text-white">
            FUTURA<span className="text-brand-primary text-xs font-mono font-bold ml-1">IA</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (onOpenMemberships) {
                onOpenMemberships();
              } else if (typeof window !== 'undefined') {
                window.history.pushState({ tab: 'pro' }, '', '/membresias');
                window.dispatchEvent(new PopStateEvent('popstate'));
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-primary/15 hover:bg-brand-primary/25 border border-brand-primary/30 text-brand-primary hover:text-white text-[11px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-brand-primary/10"
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
            <span>Ver Planes</span>
            <ArrowRight className="w-3 h-3" />
          </button>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-primary/15 border border-brand-primary/30 text-brand-primary text-[11px] font-mono font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-brand-primary animate-ping" />
            <span>Inauguración Próximamente</span>
          </div>
        </div>
      </header>

      {/* Main Center Cards Container */}
      <main className="w-full max-w-2xl my-auto z-10 py-6 space-y-6">
        
        {/* Card 1: Inauguración Próximamente & Preventa */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="p-8 sm:p-12 rounded-[2.5rem] border border-white/10 bg-[#0B101D]/80 backdrop-blur-2xl shadow-2xl text-center space-y-8 relative overflow-hidden"
        >
          {/* Top Glow Line */}
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-brand-primary to-transparent" />

          {/* Central Icon */}
          <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
            <div className="absolute inset-0 rounded-3xl bg-brand-primary/20 blur-xl animate-pulse" />
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-b from-brand-primary/25 to-purple-600/10 border border-brand-primary/40 flex items-center justify-center text-brand-primary shadow-inner">
              <Rocket className="w-11 h-11 animate-pulse" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#07090E] border border-white/10 flex items-center justify-center text-amber-400">
              <Flame className="w-4 h-4" />
            </div>
          </div>

          {/* Heading */}
          <div className="space-y-3">
            <span className="text-[11px] font-mono font-black uppercase tracking-[0.4em] text-brand-primary inline-block">
              FUTURA.COM.VE • SUITE DE INTELIGENCIA ARTIFICIAL
            </span>
            <h1 className="text-3xl sm:text-5xl font-display font-black text-white tracking-tight leading-tight">
              Inauguración Próximamente
            </h1>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono text-xs sm:text-sm font-black uppercase tracking-wider">
              <Flame className="w-4 h-4 text-amber-400 animate-bounce" />
              <span>Últimos días de preventa • Reserva tu membresía</span>
            </div>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-lg mx-auto font-sans pt-1">
              Estamos ultimando los detalles para la gran apertura oficial de <strong className="text-white font-mono">FUTURA</strong>. Asegura tu precio especial con descuento exclusivo de preventa y obtén tu membresía antes del lanzamiento público.
            </p>
          </div>

          {/* Direct CTA Button in Card 1 */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                if (onOpenMemberships) {
                  onOpenMemberships();
                } else if (typeof window !== 'undefined') {
                  window.history.pushState({ tab: 'pro' }, '', '/membresias');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }
              }}
              className="w-full py-4 px-8 bg-gradient-to-r from-brand-primary to-purple-600 hover:from-brand-primary/90 hover:to-purple-500 text-white rounded-2xl font-mono text-xs sm:text-sm font-black uppercase tracking-widest transition-all cursor-pointer shadow-xl shadow-brand-primary/30 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-3"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Ver Planes y Reservar Membresía</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* System Task Status */}
          <div className="p-5 rounded-2xl bg-black/40 border border-white/5 text-left space-y-3.5">
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-slate-400 block">
              Estado de la Plataforma:
            </span>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 flex items-center gap-2 font-sans">
                  <Rocket className="w-3.5 h-3.5 text-brand-primary animate-bounce" />
                  Gran Inauguración Oficial
                </span>
                <span className="text-brand-primary font-mono text-[11px] font-bold">Cuenta Regresiva</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 flex items-center gap-2 font-sans">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  Planes de Preventa con Descuento (50% OFF)
                </span>
                <span className="text-amber-400 font-mono text-[11px] font-bold">Últimos Días</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 flex items-center gap-2 font-sans">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Motores IA de Logos, Flyers y Mockups
                </span>
                <span className="text-emerald-400 font-mono text-[11px] font-bold">Calibrados</span>
              </div>
            </div>
          </div>

          {/* Information Note */}
          <div className="p-4 rounded-xl bg-brand-primary/10 border border-brand-primary/20 text-xs text-slate-300 font-sans leading-relaxed">
            💎 Si reservas tu membresía durante esta fase final de preventa, congelas tu tarifa promocional de por vida y tu cuenta queda garantizada para el acceso.
          </div>
        </motion.div>

        {/* Card 2: VENTANA DE ACTIVACIÓN DE MEMBRESÍA PREVIA A LA INAUGURACIÓN */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="p-6 sm:p-8 rounded-[2.5rem] border border-brand-primary/40 bg-gradient-to-b from-[#0e1424] via-[#090d18] to-[#06080f] shadow-2xl shadow-brand-primary/10 relative overflow-hidden text-left space-y-5"
        >
          {/* Top Glow Accent */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brand-primary to-transparent" />

          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full bg-brand-primary/15 border border-brand-primary/30 text-brand-primary text-[10px] font-mono font-black uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
              Últimos Días de Preventa
            </span>
            <span className="text-[9.5px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
              ● Acceso Sin Restricciones al Activar
            </span>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xl sm:text-2xl font-display font-black text-white tracking-tight leading-snug">
              Reserva tu membresía previa a la inauguración
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
              Inicia sesión aquí con tu cuenta de Google. Tu cuenta quedará registrada en el sistema de preventa y el administrador activará tu membresía correspondiente. Una vez activada, <strong className="text-brand-primary font-semibold">entrarás a usar la plataforma inmediatamente sin restricciones</strong>.
            </p>
          </div>

          {/* Quick Access to Plans */}
          <div>
            <button
              type="button"
              onClick={() => {
                if (onOpenMemberships) {
                  onOpenMemberships();
                } else if (typeof window !== 'undefined') {
                  window.history.pushState({ tab: 'pro' }, '', '/membresias');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }
              }}
              className="w-full py-3.5 px-6 bg-gradient-to-r from-brand-primary/20 via-purple-600/25 to-brand-primary/20 hover:from-brand-primary/30 hover:to-purple-600/35 border border-brand-primary/40 hover:border-brand-primary/60 text-brand-primary hover:text-white rounded-2xl font-mono text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-lg shadow-brand-primary/10 group active:scale-[0.99]"
            >
              <span>💎 Ver Planes y Precios de Membresía</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Auth State & Actions */}
          {!user ? (
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isLoggingIn}
                className="w-full py-4 px-6 bg-white hover:bg-slate-100 text-black rounded-2xl font-mono text-xs font-black uppercase tracking-wider flex items-center justify-center gap-3 transition-all cursor-pointer shadow-xl hover:scale-[1.01] active:scale-[0.99]"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-slate-900" />
                    <span>Conectando con Google...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                      <path fill="#EA4335" d="M12 5.04c1.62 0 3.08.56 4.22 1.64l3.15-3.15C17.45 1.71 14.95 1 12 1 7.35 1 3.37 3.65 1.41 7.52l3.79 2.94C6.1 7.5 8.87 5.04 12 5.04z" />
                      <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.46c-.28 1.48-1.12 2.73-2.38 3.58l3.7 2.87c2.16-1.99 3.41-4.92 3.41-8.55z" />
                      <path fill="#FBBC05" d="M5.2 14.56c-.24-.72-.38-1.5-.38-2.31s.14-1.59.38-2.31L1.41 7c-.91 1.81-1.41 3.84-1.41 6s.5 4.19 1.41 6l3.79-2.44z" />
                      <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.7-2.87c-1.03.69-2.35 1.1-4.26 1.1-3.13 0-5.9-2.46-6.8-5.42L1.41 15.34C3.37 19.21 7.35 23 12 23z" />
                    </svg>
                    <span>Iniciar Sesión con Google</span>
                  </>
                )}
              </button>

              {authError && (
                <p className="text-red-400 text-xs font-mono font-bold text-center bg-red-500/10 p-2.5 rounded-xl border border-red-500/20">
                  {authError}
                </p>
              )}

              <p className="text-[11px] text-slate-500 text-center font-sans">
                🔒 Tu cuenta de Google quedará enlazada de forma segura para la activación de tu licencia.
              </p>
            </div>
          ) : (
            <div className="space-y-4 pt-2">
              {/* User Profile Card */}
              <div className="bg-black/50 border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName || 'Usuario'} className="w-11 h-11 rounded-full border border-brand-primary/40 object-cover" />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary font-bold text-base font-mono">
                      {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-white font-bold text-sm leading-tight">{user.displayName || 'Usuario Google'}</h4>
                      <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 text-[8.5px] font-mono font-bold uppercase border border-amber-500/25">
                        Esperando Activación
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-mono select-all truncate max-w-[220px] sm:max-w-none">{user.email}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onLogout}
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl text-[10px] font-mono uppercase tracking-wider transition-all border border-white/10 flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Cerrar Sesión</span>
                </button>
              </div>

              {/* Realtime Status Notice */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-left space-y-2">
                <div className="flex items-center gap-2 text-amber-300 font-mono text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  <span>Cuenta registrada para preventa</span>
                </div>
                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  Tu cuenta está registrada. El administrador activará tu membresía correspondiente. Tan pronto como sea activada en el panel, <strong className="text-white">esta pantalla se desbloqueará de forma automática</strong> para que comiences a usar FUTURA sin restricciones.
                </p>
              </div>

              {/* WhatsApp Notifier Button */}
              <a
                href={`https://wa.me/584129486239?text=${encodeURIComponent(`Hola, acabo de iniciar sesión con Google con mi cuenta (${user.email || ''}) para activar mi membresía previa a la inauguración de FUTURA.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-emerald-600/20"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Notificar al Administrador por WhatsApp (0412-9486239)</span>
              </a>
            </div>
          )}

          {/* Admin Bypass Access */}
          <div className="pt-2 border-t border-white/5 flex items-center justify-between">
            {user?.email?.toLowerCase() === 'heczaroficial@gmail.com' ? (
              <button
                type="button"
                onClick={handleAdminUnlock}
                className="w-full py-2.5 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-brand-primary/20"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Desbloquear Consola como Administrador Principal</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="text-[10px] font-mono text-slate-600 hover:text-slate-400 transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <Lock className="w-3 h-3" />
                <span>Acceso Administrador (OAuth Seguro)</span>
              </button>
            )}
          </div>

        </motion.div>

      </main>

      {/* Footer */}
      <footer className="w-full max-w-5xl text-center z-10 py-4 border-t border-white/5 text-xs text-slate-600 font-mono">
        © {new Date().getFullYear()} FUTURA IA • Suite Creativa Autónoma • Todos los derechos reservados.
      </footer>
    </div>
  );
}
