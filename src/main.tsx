import React, { Component, ErrorInfo, ReactNode, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Safe DOM patch to prevent crash from browser translation tools (like Google Translate)
if (typeof window !== 'undefined') {
  // Limpiar URL si venía con ?v= tras una recarga forzada
  if (window.location.search.includes('v=')) {
    try {
      const cleanUrl = window.location.origin + window.location.pathname;
      window.history.replaceState(null, '', cleanUrl);
    } catch (e) {
      // Ignorar
    }
  }

  // Auto-recover from dynamic import chunk 404s after a new deployment
  window.addEventListener('vite:preloadError', (event) => {
    console.warn('Vite preload error detected, reloading for latest deployment...', event);
    const lastReload = sessionStorage.getItem('futura_chunk_reload');
    const now = Date.now();
    if (!lastReload || now - parseInt(lastReload, 10) > 10000) {
      sessionStorage.setItem('futura_chunk_reload', now.toString());
      window.location.replace(window.location.origin + window.location.pathname + '?v=' + now);
    }
  });

  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(child: T): T {
    if (child.parentNode !== this) {
      if (console) console.warn('Protected from removeChild parent mismatch:', child, this);
      return child;
    }
    return originalRemoveChild.apply(this, [child]) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(newNode: T, referenceNode: Node | null): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      if (console) console.warn('Protected from insertBefore parent mismatch:', newNode, referenceNode, this);
      return newNode;
    }
    return originalInsertBefore.apply(this, [newNode, referenceNode]) as T;
  };

  // Register PWA Service Worker for universal mobile installation & caching
  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    const registerSW = () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).then((registration) => {
        console.log('[FUTURA PWA] Service Worker registrado exitosamente:', registration.scope);
      }).catch((err) => {
        console.warn('[FUTURA PWA] Error registrando Service Worker:', err);
      });
    };
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      registerSW();
    } else {
      window.addEventListener('DOMContentLoaded', registerSW);
    }
  }
}

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  isPurging: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    isPurging: false
  };

  public static getDerivedStateFromError(error: Error): State {
    // If it's a DOM translation error, ignore it and do not crash the app
    if (error?.message?.includes('removeChild') || error?.name === 'NotFoundError') {
      return { hasError: false, error: null, isPurging: false };
    }

    // If it's a stale chunk / dynamic import error after a new deployment, auto-reload once
    const isChunkError = 
      error?.message?.includes('Failed to fetch dynamically imported module') ||
      error?.message?.includes('Importing a module script failed') ||
      error?.message?.includes('error loading dynamically imported module');

    if (isChunkError && typeof window !== 'undefined') {
      const lastReload = sessionStorage.getItem('futura_chunk_reload');
      const now = Date.now();
      if (!lastReload || now - parseInt(lastReload, 10) > 10000) {
        sessionStorage.setItem('futura_chunk_reload', now.toString());
        window.location.replace(window.location.origin + window.location.pathname + '?v=' + now);
        return { hasError: false, error: null, isPurging: true };
      }
    }

    return { hasError: true, error, isPurging: false };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (error?.message?.includes('removeChild') || error?.name === 'NotFoundError') {
      console.warn("Recovered from benign DOM translation error:", error);
      return;
    }
    console.error("Uncaught error:", error, errorInfo);
  }

  private handleForcePurgeAndReload = async () => {
    this.setState({ isPurging: true });
    try {
      sessionStorage.clear();
      // 1. Limpiar todos los caches del navegador (CacheStorage)
      if (typeof window !== 'undefined' && 'caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map((name) => caches.delete(name)));
      }
      // 2. Desregistrar Service Workers activos
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((reg) => reg.unregister()));
      }
    } catch (e) {
      console.warn("Error during cache purge:", e);
    }
    // 3. Forzar redirección con timestamp para invalidar caché HTTP del CDN/navegador
    const cleanUrl = window.location.origin + window.location.pathname + '?v=' + Date.now();
    window.location.replace(cleanUrl);
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          padding: '40px', 
          color: '#ef4444', 
          backgroundColor: '#09090b', 
          fontFamily: 'monospace', 
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center'
        }}>
          <div style={{ maxWidth: '600px', border: '1px solid #27272a', padding: '30px', borderRadius: '16px', backgroundColor: '#18181b' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '16px', color: '#fff' }}>Actualización del Sistema Detectada</h2>
            <p style={{ color: '#a1a1aa', fontSize: '14px', marginBottom: '20px' }}>
              Se ha desplegado una nueva versión de FUTURA. Haz clic en el botón para actualizar, limpiar la caché y cargar la versión más reciente:
            </p>
            <div style={{ marginBottom: '20px' }}>
              <button
                disabled={this.state.isPurging}
                onClick={this.handleForcePurgeAndReload}
                style={{
                  backgroundColor: this.state.isPurging ? '#4b5563' : '#f43f5e',
                  color: '#fff',
                  padding: '12px 24px',
                  borderRadius: '12px',
                  border: 'none',
                  fontWeight: 'bold',
                  cursor: this.state.isPurging ? 'wait' : 'pointer',
                  fontSize: '14px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span>{this.state.isPurging ? '⏳ Limpiando caché y actualizando...' : '🔄 Actualizar y Cargar Versión Más Reciente'}</span>
              </button>
            </div>
            <div style={{ textAlign: 'left', backgroundColor: '#09090b', padding: '15px', borderRadius: '8px', overflowX: 'auto', border: '1px solid #27272a' }}>
              <strong style={{ color: '#f87171' }}>{this.state.error?.toString()}</strong>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
