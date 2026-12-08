import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Loader2, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';

const TURNSTILE_SITE_KEY = ((import.meta as any).env?.VITE_CLOUDFLARE_TURNSTILE_SITE_KEY || '').trim();

interface TurnstileChallengeProps {
  onTokenChange: (token: string) => void;
  resetSignal?: number;
  label?: string;
}

type WidgetState = 'verifying' | 'ready' | 'expired' | 'error';

export default function TurnstileChallenge({
  onTokenChange,
  resetSignal = 0,
  label = 'Seguridad Cloudflare',
}: TurnstileChallengeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  const [widgetState, setWidgetState] = useState<WidgetState>('verifying');
  const [errorCode, setErrorCode] = useState<string | null>(null);

  useEffect(() => {
    onTokenChangeRef.current = onTokenChange;
  }, [onTokenChange]);

  const forceRetry = () => {
    setErrorCode(null);
    setWidgetState('verifying');
    onTokenChangeRef.current('');
    const ts = (window as any).turnstile;
    if (ts && widgetIdRef.current) {
      try {
        ts.reset(widgetIdRef.current);
        return;
      } catch {
        // Fallback below
      }
    }
    window.location.reload();
  };

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !containerRef.current) return;

    let cancelled = false;

    const renderWidget = () => {
      if (cancelled || !containerRef.current) return;
      const ts = (window as any).turnstile;
      if (!ts) return;

      if (widgetIdRef.current) {
        try {
          ts.remove(widgetIdRef.current);
        } catch {
          // Ignore cleanup errors
        }
        widgetIdRef.current = null;
      }

      setWidgetState('verifying');
      setErrorCode(null);

      try {
        const containerWidth = containerRef.current.getBoundingClientRect().width;
        const turnstileSize = containerWidth > 0 && containerWidth < 312 ? 'compact' : 'normal';
        widgetIdRef.current = ts.render(containerRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: 'dark',
          size: turnstileSize,
          callback: (token: string) => {
            if (cancelled) return;
            setErrorCode(null);
            setWidgetState('ready');
            onTokenChangeRef.current(token);
          },
          'expired-callback': () => {
            if (cancelled) return;
            setWidgetState('expired');
            onTokenChangeRef.current('');
          },
          'error-callback': (code?: string) => {
            if (cancelled) return;
            setErrorCode(code ? String(code) : null);
            setWidgetState('error');
            onTokenChangeRef.current('');
          },
        });
      } catch {
        setWidgetState('error');
      }
    };

    if ((window as any).turnstile) {
      renderWidget();
    } else {
      const existingScript = document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]');
      if (existingScript) {
        existingScript.addEventListener('load', renderWidget);
        return () => {
          cancelled = true;
          existingScript.removeEventListener('load', renderWidget);
          const ts = (window as any).turnstile;
          if (ts && widgetIdRef.current) {
            try {
              ts.remove(widgetIdRef.current);
            } catch {
              // Ignore
            }
            widgetIdRef.current = null;
          }
        };
      }

      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.onload = renderWidget;
      script.onerror = () => {
        if (!cancelled) setWidgetState('error');
      };
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
      const ts = (window as any).turnstile;
      if (ts && widgetIdRef.current) {
        try {
          ts.remove(widgetIdRef.current);
        } catch {
          // Ignore
        }
        widgetIdRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (resetSignal === 0) return;
    const ts = (window as any).turnstile;
    onTokenChangeRef.current('');
    setErrorCode(null);
    setWidgetState('verifying');
    if (ts && widgetIdRef.current) {
      try {
        ts.reset(widgetIdRef.current);
      } catch {
        // Ignore reset failure
      }
    }
  }, [resetSignal]);

  if (!TURNSTILE_SITE_KEY) {
    return (
      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span>Entorno local activo (Turnstile activo en producción).</span>
      </div>
    );
  }

  return (
    <div
      className={`w-full max-w-full min-w-0 overflow-hidden p-3 sm:p-4 rounded-2xl border transition-colors space-y-2.5 ${
        widgetState === 'ready'
          ? 'bg-emerald-950/25 border-emerald-500/35'
          : widgetState === 'error' || widgetState === 'expired'
            ? 'bg-amber-950/25 border-amber-500/35'
            : 'bg-[#070B14] border-sky-500/25'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 text-xs font-semibold min-w-0">
          {widgetState === 'ready' ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-emerald-300 truncate">{label}: Verificado</span>
            </>
          ) : widgetState === 'error' || widgetState === 'expired' ? (
            <>
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-amber-300">
                {widgetState === 'expired'
                  ? 'Verificación expirada, pulsa Reintentar'
                  : `Error de Cloudflare${errorCode ? ` (${errorCode})` : ''}`}
              </span>
            </>
          ) : (
            <>
              <Loader2 className="w-4 h-4 text-sky-400 animate-spin shrink-0" />
              <span className="text-sky-300 truncate">{label}: Verificando conexión...</span>
            </>
          )}
        </div>

        {(widgetState === 'error' || widgetState === 'expired' || widgetState === 'verifying') && (
          <button
            type="button"
            onClick={forceRetry}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium text-slate-200 inline-flex items-center gap-1 cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reintentar</span>
          </button>
        )}
      </div>

      <div
        ref={containerRef}
        className="min-h-[65px] w-full max-w-full min-w-0 overflow-hidden flex items-center justify-center [&>div]:max-w-full [&_iframe]:max-w-full"
      />
    </div>
  );
}
