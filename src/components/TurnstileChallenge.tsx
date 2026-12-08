import React, { useEffect, useRef } from 'react';
import { ShieldCheck } from 'lucide-react';

const TURNSTILE_SITE_KEY = ((import.meta as any).env?.VITE_CLOUDFLARE_TURNSTILE_SITE_KEY || '').trim();

interface TurnstileChallengeProps {
  onTokenChange: (token: string) => void;
  resetSignal?: number;
  label?: string;
}

export default function TurnstileChallenge({
  onTokenChange,
  resetSignal = 0,
  label = 'Verificación Humana Cloudflare Turnstile',
}: TurnstileChallengeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !containerRef.current) return;

    const renderWidget = () => {
      const ts = (window as any).turnstile;
      if (!ts || !containerRef.current) return;
      if (widgetIdRef.current) {
        try {
          ts.remove(widgetIdRef.current);
        } catch {
          // Ignore cleanup errors
        }
        widgetIdRef.current = null;
      }
      widgetIdRef.current = ts.render(containerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'dark',
        callback: (token: string) => onTokenChange(token),
        'expired-callback': () => onTokenChange(''),
        'error-callback': () => onTokenChange(''),
      });
    };

    if ((window as any).turnstile) {
      renderWidget();
      return () => {
        const ts = (window as any).turnstile;
        if (ts && widgetIdRef.current) {
          try {
            ts.remove(widgetIdRef.current);
          } catch {
            // Ignore cleanup errors
          }
          widgetIdRef.current = null;
        }
      };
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
  }, [onTokenChange, resetSignal]);

  if (!TURNSTILE_SITE_KEY) {
    return (
      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span>Verificación de entorno local lista (Turnstile se activa en producción con `VITE_CLOUDFLARE_TURNSTILE_SITE_KEY`).</span>
      </div>
    );
  }

  return (
    <div className="p-3.5 rounded-2xl bg-[#070B14] border border-sky-500/25 space-y-2.5">
      <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-sky-300">
        <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" />
        <span>{label}</span>
      </div>
      <div ref={containerRef} className="min-h-[65px] flex items-center" />
    </div>
  );
}
