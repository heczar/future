import React, { useState, useEffect, useRef } from 'react';
import { Smartphone, Download, X, Share, PlusSquare, Monitor, Loader2, Sparkles, CheckCircle2, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function PwaInstallPromptModal() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() => {
    if (typeof window !== 'undefined' && (window as any).__deferredPwaPrompt) {
      return (window as any).__deferredPwaPrompt;
    }
    return null;
  });
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(deferredPrompt);

  const [showModal, setShowModal] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isInAppBrowser, setIsInAppBrowser] = useState(false);
  const [isMobileDevice, setIsMobileDevice] = useState(true);
  const [isTriggeringPrompt, setIsTriggeringPrompt] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);
  const [isAlreadyInstalled, setIsAlreadyInstalled] = useState(false);

  // Sync ref with state
  useEffect(() => {
    deferredPromptRef.current = deferredPrompt;
  }, [deferredPrompt]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 0. Detect device & environment
    const ua = (window.navigator.userAgent || '').toLowerCase();
    const isMob = /android|iphone|ipad|ipod|mobile|blackberry|iemobile|opera mini/i.test(ua);
    const isApple = /iphone|ipad|ipod/i.test(ua);
    const isAnd = /android/i.test(ua);
    const inApp = /tiktok|musical_ly|bytedance|instagram|fbav|fban|threads|twitter|wv|line|micromessenger/i.test(ua);

    setIsMobileDevice(isMob);
    setIsIOS(isApple);
    setIsAndroid(isAnd);
    setIsInAppBrowser(inApp);

    // 1. Detect if ACTUALLY running currently in standalone PWA window
    const checkIsCurrentlyStandalone = (): boolean => {
      return (
        window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches ||
        (window.navigator as any).standalone === true ||
        document.referrer.includes('android-app://')
      );
    };

    const isRunningStandalone = checkIsCurrentlyStandalone();
    setIsStandalone(isRunningStandalone);

    if (isRunningStandalone) {
      setIsAlreadyInstalled(true);
      localStorage.setItem('futura_pwa_installed', 'true');
    }

    // Check if browser detects related installed apps (WebAPK)
    if ('getInstalledRelatedApps' in window.navigator) {
      try {
        (window.navigator as any).getInstalledRelatedApps().then((apps: any[]) => {
          if (Array.isArray(apps) && apps.length > 0) {
            console.log('[PWA Modal] App detectada instalada en el sistema:', apps);
            setIsAlreadyInstalled(true);
          }
        }).catch(() => {});
      } catch (e) {}
    }

    // 2. Check temporary dismissal (6 hours)
    const dismissedAt = localStorage.getItem('futura_pwa_banner_dismissed');
    if (dismissedAt) {
      const elapsed = Date.now() - parseInt(dismissedAt, 10);
      if (elapsed < 6 * 60 * 60 * 1000) {
        setIsDismissed(true);
      } else {
        localStorage.removeItem('futura_pwa_banner_dismissed');
      }
    }

    // 3. Capture native beforeinstallprompt event
    const globalPrompt = (window as any).__deferredPwaPrompt;
    if (globalPrompt) {
      setDeferredPrompt(globalPrompt);
      deferredPromptRef.current = globalPrompt;
      setIsStandalone(false);
      localStorage.removeItem('futura_pwa_installed');
    }

    const handleCustomReady = () => {
      const prompt = (window as any).__deferredPwaPrompt;
      if (prompt) {
        setDeferredPrompt(prompt);
        deferredPromptRef.current = prompt;
        setIsStandalone(false);
        localStorage.removeItem('futura_pwa_installed');
      }
    };
    window.addEventListener('futura-pwa-ready', handleCustomReady);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      const p = e as BeforeInstallPromptEvent;
      (window as any).__deferredPwaPrompt = p;
      setDeferredPrompt(p);
      deferredPromptRef.current = p;
      setIsStandalone(false);
      localStorage.removeItem('futura_pwa_installed');
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // 4. Capture native appinstalled event
    const handleAppInstalled = () => {
      console.log('[PWA] Futura IA fue instalada exitosamente en el sistema');
      setIsStandalone(true);
      setInstallSuccess(true);
      localStorage.setItem('futura_pwa_installed', 'true');
      setDeferredPrompt(null);
      deferredPromptRef.current = null;
      (window as any).__deferredPwaPrompt = null;
      setShowModal(false);
    };
    window.addEventListener('appinstalled', handleAppInstalled);

    // 5. External trigger (e.g. from Sidebar or buttons in app)
    const handleOpenInstall = () => {
      setIsDismissed(false);
      triggerInstall();
    };
    window.addEventListener('futura-open-install', handleOpenInstall);

    // Dynamic display-mode changes
    const mediaQueryList = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (evt: MediaQueryListEvent) => {
      setIsStandalone(evt.matches);
      if (!evt.matches) {
        localStorage.removeItem('futura_pwa_installed');
      }
    };
    if (mediaQueryList.addEventListener) {
      mediaQueryList.addEventListener('change', handleDisplayModeChange);
    }

    return () => {
      window.removeEventListener('futura-pwa-ready', handleCustomReady);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('futura-open-install', handleOpenInstall);
      if (mediaQueryList.removeEventListener) {
        mediaQueryList.removeEventListener('change', handleDisplayModeChange);
      }
    };
  }, []);

  const handleDismiss = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setIsDismissed(true);
    localStorage.setItem('futura_pwa_banner_dismissed', Date.now().toString());
  };

  // Open in native Google Chrome if user is inside TikTok / Instagram WebView
  const openInNativeChrome = () => {
    const currentUrl = window.location.href;
    const cleanUrl = currentUrl.replace(/https?:\/\//, '');
    const chromeIntent = `intent://${cleanUrl}#Intent;scheme=https;package=com.android.chrome;end`;
    window.location.href = chromeIntent;
  };

  const triggerInstall = async () => {
    if (isTriggeringPrompt) return;
    setIsTriggeringPrompt(true);

    try {
      // Caso 1: Usuario viene de TikTok / Instagram WebView en Android
      if (isInAppBrowser && isAndroid) {
        console.log('[PWA Modal] Detectado WebView In-App en Android. Redirigiendo a Chrome nativo...');
        openInNativeChrome();
        setIsTriggeringPrompt(false);
        return;
      }

      // Caso 2: Verificar prompt nativo
      let promptEvent = deferredPromptRef.current || deferredPrompt || (window as any).__deferredPwaPrompt;

      // Si aún no está listo en Android/PC, esperar hasta 1.5s porque el Service Worker puede estar inicializando
      if (!promptEvent && !isIOS && !isInAppBrowser) {
        for (let i = 0; i < 7; i++) {
          await new Promise((r) => setTimeout(r, 200));
          promptEvent = deferredPromptRef.current || (window as any).__deferredPwaPrompt;
          if (promptEvent) break;
        }
      }

      // Caso 3: Si tenemos el evento oficial de instalación nativa, DISPARAR DE UNA VEZ
      if (promptEvent) {
        console.log('[PWA Modal] Disparando diálogo nativo de instalación oficial...');
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        console.log('[PWA Modal] Elección del usuario:', choice);
        if (choice && choice.outcome === 'accepted') {
          localStorage.setItem('futura_pwa_installed', 'true');
          setDeferredPrompt(null);
          deferredPromptRef.current = null;
          (window as any).__deferredPwaPrompt = null;
          setShowModal(false);
          setIsStandalone(true);
          setInstallSuccess(true);
        }
        return;
      }

      // Caso 4: Si es iOS Safari o el navegador requiere guía visual
      setShowModal(true);
    } catch (err) {
      console.warn('[PWA Modal] Excepción en prompt nativo:', err);
      setShowModal(true);
    } finally {
      setIsTriggeringPrompt(false);
    }
  };

  // Si ya está ejecutándose como aplicación instalada o el usuario cerró el banner
  if (isStandalone || isDismissed) return null;

  return (
    <>
      {/* Banner flotante discreto en móvil y desktop */}
      <div className="fixed bottom-20 left-3 right-3 sm:bottom-6 sm:right-6 sm:left-auto sm:w-auto z-40">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative p-2.5 sm:p-3 pr-8 rounded-2xl bg-[#0e101a]/95 border border-purple-500/40 shadow-2xl backdrop-blur-xl flex items-center justify-between gap-3 text-left"
        >
          {/* Botón cerrar banner */}
          <button
            onClick={handleDismiss}
            aria-label="Cerrar aviso de instalación"
            className="absolute -top-2 -right-2 p-1.5 text-slate-400 hover:text-white rounded-full bg-[#1b1e2e] border border-white/10 hover:bg-white/20 transition-all cursor-pointer shadow-md"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-2.5">
            <img
              src="/favicon-192x192.png"
              alt="Futura App"
              className="w-9 h-9 rounded-xl shadow-md border border-white/10 shrink-0"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-white text-xs font-bold font-display">Instalar Futura IA</span>
                <span className="px-1.5 py-0.2 rounded bg-brand-primary/20 text-brand-primary text-[8px] font-mono font-bold">
                  {isMobileDevice ? 'App Móvil' : 'App Web / PC'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                {isMobileDevice ? 'Acceso rápido directo en tu teléfono' : 'Acceso directo en tu escritorio de PC'}
              </p>
            </div>
          </div>

          <button
            onClick={triggerInstall}
            disabled={isTriggeringPrompt}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-brand-primary to-cyan-500 hover:opacity-90 text-white font-mono text-[11px] font-bold tracking-wider flex items-center gap-1.5 shadow-lg shadow-brand-primary/25 cursor-pointer shrink-0 active:scale-95 transition-transform disabled:opacity-75"
          >
            {isTriggeringPrompt ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>{isTriggeringPrompt ? 'Abriendo...' : 'Instalar'}</span>
          </button>
        </motion.div>
      </div>

      {/* Modal Guiado (para iOS Safari o en navegadores que no permiten diálogo directo) */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md rounded-3xl bg-[#090b14] border border-white/15 p-6 shadow-2xl text-left space-y-5"
            >
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3">
                <img
                  src="/favicon-192x192.png"
                  alt="Futura IA"
                  className="w-12 h-12 rounded-2xl border border-purple-500/40 shadow-lg"
                />
                <div>
                  <h3 className="text-base font-bold text-white font-display">
                    {isInAppBrowser ? 'Abrir e Instalar Futura IA' : isMobileDevice ? 'Instalar Futura IA en tu Teléfono' : 'Instalar Futura IA en tu PC'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {isMobileDevice ? 'Agrega el ícono a tu pantalla como una app nativa' : 'Crea un acceso directo independiente en tu escritorio'}
                  </p>
                </div>
              </div>

              {/* Si la aplicación ya está instalada en el dispositivo */}
              {isAlreadyInstalled ? (
                <div className="space-y-4 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <p className="font-bold text-white text-sm">
                      ¡Futura IA ya está instalada en tu teléfono!
                    </p>
                  </div>
                  <p className="text-slate-300 text-xs">
                    El ícono de la aplicación ya se encuentra en tu pantalla de inicio o en el menú de aplicaciones de tu teléfono. Puedes abrirla directamente desde allí para usarla en pantalla completa.
                  </p>
                  <button
                    onClick={() => setShowModal(false)}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
                  >
                    Entendido
                  </button>
                </div>
              ) : isInAppBrowser ? (
                <div className="space-y-4 p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-xs text-purple-200">
                  <p className="font-semibold text-white">
                    Para instalar directamente con 1 clic:
                  </p>
                  <p className="text-slate-300">
                    Estás navegando desde una red social. Para agregar el ícono a tu teléfono, ábrelo en el navegador oficial:
                  </p>
                  {isAndroid ? (
                    <button
                      onClick={openInNativeChrome}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-brand-primary via-purple-600 to-cyan-500 text-white font-bold font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer hover:opacity-95 active:scale-98 transition-all"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Abrir en Google Chrome e Instalar</span>
                    </button>
                  ) : (
                    <div className="space-y-2 text-slate-300">
                      <div className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-[10px] shrink-0">1</span>
                        <p>Abre el menú de opciones del navegador.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-[10px] shrink-0">2</span>
                        <p>Selecciona <strong className="text-white">"Abrir en el navegador Safari"</strong>.</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : isIOS ? (
                /* Instrucciones para iPhone / iPad Safari */
                <div className="space-y-3 p-4 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-300">
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-brand-primary/20 text-brand-primary flex items-center justify-center font-bold text-[11px] shrink-0">1</span>
                    <p>Toca el botón <strong className="text-white">Compartir</strong> (el ícono <Share className="w-3.5 h-3.5 inline mx-1 text-cyan-400" /> en la barra inferior de Safari).</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-brand-primary/20 text-brand-primary flex items-center justify-center font-bold text-[11px] shrink-0">2</span>
                    <p>Baja en el menú y toca <strong className="text-white">"Agregar a pantalla de inicio"</strong> (<PlusSquare className="w-3.5 h-3.5 inline mx-1 text-cyan-400" />).</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-brand-primary/20 text-brand-primary flex items-center justify-center font-bold text-[11px] shrink-0">3</span>
                    <p>Toca <strong className="text-white">"Agregar"</strong> arriba a la derecha. ¡Listo!</p>
                  </div>
                </div>
              ) : (
                /* Android / PC Direct Retry Button */
                <div className="space-y-4">
                  <button
                    onClick={async () => {
                      const p = deferredPromptRef.current || (window as any).__deferredPwaPrompt;
                      if (p) {
                        try {
                          await p.prompt();
                          const c = await p.userChoice;
                          if (c && c.outcome === 'accepted') {
                            localStorage.setItem('futura_pwa_installed', 'true');
                            setDeferredPrompt(null);
                            deferredPromptRef.current = null;
                            (window as any).__deferredPwaPrompt = null;
                            setShowModal(false);
                            setIsStandalone(true);
                          }
                        } catch (err) {
                          console.warn(err);
                        }
                      } else {
                        setShowModal(false);
                      }
                    }}
                    className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-brand-primary via-purple-600 to-cyan-500 text-white font-bold font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/20 cursor-pointer hover:opacity-95 active:scale-98 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>⚡ Reintentar Instalación Directa</span>
                  </button>

                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-300 space-y-2">
                    <p className="text-[11px] text-slate-400">
                      💡 Si ya instalaste la app anteriormente, búscala en la pantalla principal de tu teléfono o en el menú de aplicaciones.
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  onClick={() => setShowModal(false)}
                  className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 hover:text-white text-xs font-bold font-mono uppercase tracking-wider cursor-pointer transition-colors"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
