import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthWrapper';
import { Mail, Lock, Sparkles, ArrowRight, ArrowLeft, Loader2, Info, ShieldCheck, AlertCircle, CheckCircle2, X, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, signInAnonymously } from '../lib/firebase';
import { cn } from '../lib/utils';
import LegalDocumentsModal from './LegalDocumentsModal';

const TURNSTILE_SITE_KEY = ((import.meta as any).env?.VITE_CLOUDFLARE_TURNSTILE_SITE_KEY || '').trim();

interface AccountAuthPortalProps {
  onBackToLanding?: () => void;
  initialIsRegister?: boolean;
}

export default function AccountAuthPortal({ onBackToLanding, initialIsRegister = false }: AccountAuthPortalProps) {
  const { signIn, signInWithEmail, signUpWithEmail, resendVerificationEmail, refreshEmailVerification } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(initialIsRegister);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<'terms' | 'privacy'>('terms');

  useEffect(() => {
    if (!isRegister || !TURNSTILE_SITE_KEY || !turnstileContainerRef.current) return;

    const renderWidget = () => {
      const ts = (window as any).turnstile;
      if (!ts || !turnstileContainerRef.current) return;
      if (turnstileWidgetIdRef.current) {
        try {
          ts.remove(turnstileWidgetIdRef.current);
        } catch {}
        turnstileWidgetIdRef.current = null;
      }
      turnstileWidgetIdRef.current = ts.render(turnstileContainerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'dark',
        callback: (token: string) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    if ((window as any).turnstile) {
      renderWidget();
      return;
    }

    const existingScript = document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]');
    if (existingScript) {
      existingScript.addEventListener('load', renderWidget);
      return () => existingScript.removeEventListener('load', renderWidget);
    }

    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = renderWidget;
    document.head.appendChild(script);
  }, [isRegister]);

  const verifyHumanOnServer = async (): Promise<boolean> => {
    if (honeypot.trim()) {
      setErrorMsg('Solicitud bloqueada por validación anti-bots.');
      return false;
    }
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setErrorMsg('Completa la verificación humana de Cloudflare antes de continuar.');
      return false;
    }
    try {
      const resp = await fetch('/api/auth/verify-turnstile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: turnstileToken }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.ok) {
        setErrorMsg(data?.error || 'No se pudo validar la verificación humana. Intenta nuevamente.');
        return false;
      }
      return true;
    } catch {
      return !TURNSTILE_SITE_KEY;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Por favor ingresa un correo y contraseña.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres por seguridad.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      if (isRegister) {
        const humanOk = await verifyHumanOnServer();
        if (!humanOk) {
          setLoading(false);
          return;
        }
        const res = await signUpWithEmail(email, password);
        if (res.verificationSent) {
          setPendingVerificationEmail(email);
          setSuccessMsg(`¡Cuenta creada! Enviamos un enlace de confirmación a ${email}.`);
        } else {
          setPendingVerificationEmail(email);
          setSuccessMsg('¡Cuenta creada! Usa el botón de abajo para reenviar el correo de verificación.');
        }
      } else {
        await signInWithEmail(email, password);
        if (auth.currentUser && auth.currentUser.email && !auth.currentUser.emailVerified) {
          setPendingVerificationEmail(auth.currentUser.email);
          setSuccessMsg('Sesión iniciada. Tu correo aún está pendiente por confirmar.');
        } else {
          setSuccessMsg('¡Sesión iniciada con éxito! Conectando...');
          setTimeout(() => {
            onBackToLanding?.();
          }, 500);
        }
      }
    } catch (err: any) {
      console.error('Account Auth Error:', err);
      if (err.code === 'auth/operation-not-allowed') {
        setErrorMsg(
          'El inicio de sesión por correo no está disponible en este momento. Intenta con Google o como invitado.'
        );
      } else if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('Este correo ya está registrado. Cambia a "Iniciar Sesión" para ingresar con tu contraseña.');
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setErrorMsg('Credenciales inválidas. Si eres nuevo, haz clic en "Crear Cuenta" para registrarte.');
      } else if (err.code === 'auth/invalid-email') {
        setErrorMsg('El formato del correo electrónico no es válido.');
      } else {
        setErrorMsg(err.message || 'Ocurrió un error inesperado al gestionar tu sesión.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await signIn();
      setSuccessMsg('¡Sesión iniciada con éxito con Google!');
      setTimeout(() => {
        onBackToLanding?.();
      }, 500);
    } catch (err: any) {
      if (err && (err.code === 'auth/cancelled-popup-request' || err.code === 'auth/popup-closed-by-user' || err.message?.includes('popup-closed-by-user'))) {
        console.warn("Google Sign-In caught cancellation warning:", err);
        setErrorMsg('La conexión con Google fue interrumpida. Intenta de nuevo o abre la aplicación en una pestaña nueva del navegador.');
      } else if (err.code === 'auth/popup-blocked') {
        console.warn("Google Sign-In caught blocked popup warning:", err);
        setErrorMsg('Tu navegador bloqueó la ventana de Google. Permite las ventanas emergentes e intenta de nuevo.');
      } else {
        console.error("Google Sign-In caught error:", err);
        setErrorMsg(err.message || 'Error al iniciar sesión con tu cuenta de Google.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto relative z-10">
      <div className="absolute -inset-1.5 bg-gradient-to-r from-brand-primary via-indigo-500 to-cyan-400 rounded-3xl blur-xl opacity-20 animate-pulse"></div>

      <div className="relative bg-surface-950/95 backdrop-blur-3xl border border-white/10 p-7 sm:p-9 rounded-3xl shadow-3xl text-left space-y-6">
        
        {/* Top actions bar */}
        <div className="flex items-center justify-between">
          {onBackToLanding ? (
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-brand-primary font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver</span>
            </button>
          ) : <div />}

          {onBackToLanding && (
            <button
              type="button"
              onClick={onBackToLanding}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Cerrar modal"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-brand-primary/10 border border-brand-primary/20 text-brand-primary mb-1 shadow-inner">
            <Lock className="w-6 h-6 animate-pulse" />
          </div>
          <h3 className="text-2xl font-display font-black text-white tracking-tight uppercase">
            {isRegister ? 'Crear Cuenta' : 'Iniciar Sesión'}
          </h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
            {isRegister 
              ? 'Regístrate para guardar tus marcas, diseños, logotipos y campañas publicitarias.'
              : 'Accede a tu cuenta de FUTURA Creative Suite.'}
          </p>
        </div>

        {/* Selector de Modo: Iniciar Sesión vs Crear Cuenta */}
        <div className="grid grid-cols-2 p-1 bg-white/5 border border-white/10 rounded-2xl gap-1">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={cn(
              "py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer text-center",
              !isRegister
                ? "bg-brand-primary text-white shadow-md shadow-brand-primary/30"
                : "text-slate-400 hover:text-white"
            )}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={cn(
              "py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer text-center",
              isRegister
                ? "bg-brand-primary text-white shadow-md shadow-brand-primary/30"
                : "text-slate-400 hover:text-white"
            )}
          >
            Crear Cuenta
          </button>
        </div>

        {/* BOTÓN 1: GOOGLE SIGN-IN DIRECTO */}
        <div>
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-3.5 bg-white hover:bg-slate-100 text-black rounded-xl font-mono text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-3 transition-all cursor-pointer shadow-lg hover:scale-[1.01] active:scale-[0.99]"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12 5.04c1.62 0 3.08.56 4.22 1.64l3.15-3.15C17.45 1.71 14.95 1 12 1 7.35 1 3.37 3.65 1.41 7.52l3.79 2.94C6.1 7.5 8.87 5.04 12 5.04z"
              />
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.46c-.28 1.48-1.12 2.73-2.38 3.58l3.7 2.87c2.16-1.99 3.41-4.92 3.41-8.55z"
              />
              <path
                fill="#FBBC05"
                d="M5.2 14.56c-.24-.72-.38-1.5-.38-2.31s.14-1.59.38-2.31L1.41 7c-.91 1.81-1.41 3.84-1.41 6s.5 4.19 1.41 6l3.79-2.44z"
              />
              <path
                fill="#34A853"
                d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.7-2.87c-1.03.69-2.35 1.1-4.26 1.1-3.13 0-5.9-2.46-6.8-5.42L1.41 15.34C3.37 19.21 7.35 23 12 23z"
              />
            </svg>
            <span>Continuar con Google</span>
          </button>
        </div>

        {/* Separador */}
        <div className="flex items-center my-3">
          <div className="flex-1 h-px bg-white/10" />
          <span className="px-3 text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">
            O con tu correo electrónico
          </span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* BOTÓN 2: FORMULARIO CORREO Y CONTRASEÑA */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">
              Correo Electrónico
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu-correo@ejemplo.com"
                required
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all font-mono"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">
              Contraseña
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all font-mono"
              />
            </div>
          </div>

          {/* Campo honeypot invisible anti-bots */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            aria-hidden="true"
            className="hidden"
          />

          {isRegister && (
            <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-cyan-300 uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verificación Humana (Cloudflare)</span>
              </div>
              {TURNSTILE_SITE_KEY ? (
                <div ref={turnstileContainerRef} className="min-h-[65px] flex items-center justify-center" />
              ) : (
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Protección anti-bots activa. Al crear tu cuenta enviaremos un correo de confirmación para validar tu dirección real.
                </p>
              )}
            </div>
          )}

          {/* Feedback Messages */}
          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex gap-2.5 items-start text-red-400 text-xs leading-relaxed"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="font-medium text-[11px]">{errorMsg}</span>
              </motion.div>
            )}

            {successMsg && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex gap-2.5 items-start text-emerald-400 text-xs leading-relaxed"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="font-bold text-[11px]">{successMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-brand-primary hover:bg-brand-primary/80 text-white rounded-xl font-mono text-[10px] font-black uppercase tracking-widest hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/20 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                PROCESANDO...
              </>
            ) : isRegister ? (
              <>
                CREAR CUENTA NUEVA <ArrowRight className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                INICIAR SESIÓN <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {pendingVerificationEmail && (
          <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 space-y-3">
            <div className="text-xs text-cyan-100 leading-relaxed">
              <strong>Confirmación pendiente:</strong> Revisa tu bandeja de entrada o carpeta de spam en{' '}
              <span className="font-mono text-cyan-300">{pendingVerificationEmail}</span> y haz clic en el enlace de verificación.
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  setLoading(true);
                  setErrorMsg(null);
                  try {
                    const verified = await refreshEmailVerification();
                    if (verified) {
                      setSuccessMsg('¡Correo confirmado correctamente! Entrando...');
                      setPendingVerificationEmail(null);
                      setTimeout(() => onBackToLanding?.(), 400);
                    } else {
                      setErrorMsg('Tu correo aún aparece sin confirmar. Abre el enlace enviado a tu bandeja y vuelve a pulsar.');
                    }
                  } finally {
                    setLoading(false);
                  }
                }}
                className="px-3 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-[11px] cursor-pointer"
              >
                Ya confirmé mi correo
              </button>
              <button
                type="button"
                disabled={resendingVerification}
                onClick={async () => {
                  setResendingVerification(true);
                  setErrorMsg(null);
                  try {
                    await resendVerificationEmail();
                    setSuccessMsg(`Reenviamos el enlace de verificación a ${pendingVerificationEmail}.`);
                  } catch (e: any) {
                    setErrorMsg(e?.message || 'Espera unos segundos antes de reenviar el correo.');
                  } finally {
                    setResendingVerification(false);
                  }
                }}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={cn('w-3 h-3', resendingVerification && 'animate-spin')} />
                <span>Reenviar correo</span>
              </button>
              {onBackToLanding && (
                <button
                  type="button"
                  onClick={onBackToLanding}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-[11px] cursor-pointer"
                >
                  Continuar mientras confirmo
                </button>
              )}
            </div>
          </div>
        )}

        {/* Acceso Invitado (Modo Demo) */}
        <div className="space-y-3 pt-2">
          <button
            type="button"
            onClick={async () => {
              setLoading(true);
              setErrorMsg(null);
              setSuccessMsg(null);
              try {
                const cred = await signInAnonymously(auth);
                if (cred.user) {
                  localStorage.setItem('futura_anon_uid', cred.user.uid);
                }
                setSuccessMsg('¡Ingreso como Invitado exitoso! Iniciando entorno...');
                setTimeout(() => {
                  onBackToLanding?.();
                }, 500);
              } catch (err: any) {
                console.error("Anonymous Sign-In caught error:", err);
                setErrorMsg('El acceso de invitado no está disponible en este momento. Regístrate con tu correo o usa Google.');
              } finally {
                setLoading(false);
              }
            }}
            disabled={loading}
            className="w-full py-2.5 bg-indigo-950/40 border border-indigo-800/40 text-indigo-300 hover:text-white hover:bg-indigo-900/60 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0 text-indigo-400 animate-pulse" />
            Acceder como Invitado (Demo Rápida)
          </button>

          <div className="text-center pt-1">
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="text-[10px] font-mono font-black text-brand-primary uppercase tracking-widest hover:underline cursor-pointer"
            >
              {isRegister ? '¿Ya tienes una cuenta? Inicia Sesión' : '¿No tienes cuenta? Regístrate aquí'}
            </button>
          </div>
        </div>

        {/* Términos y Privacidad notice */}
        <div className="pt-2 border-t border-white/5 space-y-2">
          <p className="text-[10px] text-slate-500 text-center leading-relaxed">
            Al continuar, aceptas nuestros{' '}
            <button
              type="button"
              onClick={() => {
                setLegalTab('terms');
                setLegalModalOpen(true);
              }}
              className="text-slate-400 hover:text-brand-primary underline cursor-pointer"
            >
              Términos de Uso
            </button>{' '}
            y la{' '}
            <button
              type="button"
              onClick={() => {
                setLegalTab('privacy');
                setLegalModalOpen(true);
              }}
              className="text-slate-400 hover:text-brand-primary underline cursor-pointer"
            >
              Política de Privacidad
            </button>
            .
          </p>
          <div className="flex gap-2 text-[10px] text-slate-500 leading-relaxed">
            <Info className="w-3.5 h-3.5 shrink-0 text-brand-primary mt-0.5 animate-pulse" />
            <p>
              Tus consultas de IA, imágenes generadas, marcas en el baúl y calendarios permanecerán seguras en tu cuenta privada.
            </p>
          </div>
        </div>

      </div>

      {/* Modal de Documentos Legales */}
      <LegalDocumentsModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        initialTab={legalTab}
      />
    </div>
  );
}
