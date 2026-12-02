/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Smartphone, CheckCircle2, ShieldCheck, ArrowRight, Loader2, Zap } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile } from '../types';

interface PhoneRegistrationModalProps {
  user: any;
  profile: UserProfile | null;
  onUpdateProfile: (newProfile: UserProfile) => void;
  onClose?: () => void;
}

export default function PhoneRegistrationModal({
  user,
  profile,
  onUpdateProfile,
  onClose
}: PhoneRegistrationModalProps) {
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('58'); // Por defecto Venezuela
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanInput = phone.replace(/\D/g, '');
    if (cleanInput.length < 7) {
      setError('Por favor ingresa un número de teléfono válido (al menos 7 dígitos).');
      return;
    }

    // Normalizar número completo con código de país
    let fullPhone = cleanInput;
    if (fullPhone.startsWith('0')) {
      fullPhone = countryCode + fullPhone.slice(1);
    } else if (!fullPhone.startsWith(countryCode)) {
      fullPhone = countryCode + fullPhone;
    }

    setIsLoading(true);
    try {
      // 1. Guardar en Firestore en el perfil del usuario
      if (user?.uid) {
        const docRef = doc(db, 'users', user.uid);
        await setDoc(docRef, { phone: fullPhone }, { merge: true });
      }

      // 2. Sincronizar en el backend de WhatChimp / WhatsApp Store
      try {
        await fetch('/api/user/link-phone', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: fullPhone,
            email: user?.email || profile?.email || '',
            name: profile?.name || user?.displayName || 'Cliente FUTURA'
          })
        });
      } catch (backendErr) {
        console.warn('Backend sync warning (procediendo con Firestore):', backendErr);
      }

      // 3. Actualizar estado local del perfil
      if (profile) {
        onUpdateProfile({
          ...profile,
          phone: fullPhone
        });
      }

      if (onClose) onClose();
    } catch (err: any) {
      console.error('Error al registrar teléfono:', err);
      setError(err.message || 'No se pudo guardar el número. Intenta de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-xl animate-fadeIn overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-md bg-gradient-to-b from-[#111625] via-[#0B0E17] to-[#07090F] border-2 border-brand-primary/50 rounded-3xl shadow-2xl p-6 sm:p-8 text-white my-auto shadow-[0_0_60px_rgba(139,92,246,0.3)]">
        
        {/* Glow ambient decoration */}
        <div className="absolute -top-12 -left-12 w-40 h-40 bg-brand-primary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-40 h-40 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Icon & Badge */}
        <div className="flex flex-col items-center text-center space-y-3 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-primary to-emerald-500 p-[2px] shadow-xl shadow-brand-primary/25">
            <div className="w-full h-full bg-[#0B0E17] rounded-[14px] flex items-center justify-center">
              <Smartphone className="w-8 h-8 text-brand-primary animate-pulse" />
            </div>
          </div>
          
          <span className="text-[10px] font-mono font-bold bg-brand-primary/20 text-brand-primary border border-brand-primary/40 px-3 py-1 rounded-full uppercase tracking-widest">
            Paso 1: Unificación de Cuenta
          </span>

          <h2 className="text-xl sm:text-2xl font-display font-black text-white tracking-tight">
            Vincula tu Teléfono / WhatsApp
          </h2>

          <p className="text-xs text-slate-300 font-sans leading-relaxed">
            Para sincronizar tus créditos entre la web y WhatsApp, y recibir los diseños publicitarios de tu negocio directo en tu celular, ingresa tu número móvil.
          </p>
        </div>

        {/* Correo Autenticado Info */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="text-left">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Cuenta de Google:</span>
              <span className="text-xs font-mono font-bold text-white truncate max-w-[200px] block">
                {user?.email || profile?.email || 'Autenticado'}
              </span>
            </div>
          </div>
          <span className="text-[10px] font-mono font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            Conectado
          </span>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-wider block">
              Número de Teléfono / WhatsApp:
            </label>
            <div className="flex gap-2">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-24 px-2 py-3 bg-white/5 border border-white/15 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-brand-primary"
              >
                <option value="58" className="bg-[#0B0E17] text-white">🇻🇪 +58</option>
                <option value="1" className="bg-[#0B0E17] text-white">🇺🇸 +1</option>
                <option value="57" className="bg-[#0B0E17] text-white">🇨🇴 +57</option>
                <option value="34" className="bg-[#0B0E17] text-white">🇪🇸 +34</option>
                <option value="52" className="bg-[#0B0E17] text-white">🇲🇽 +52</option>
                <option value="56" className="bg-[#0B0E17] text-white">🇨🇱 +56</option>
                <option value="54" className="bg-[#0B0E17] text-white">🇦🇷 +54</option>
                <option value="51" className="bg-[#0B0E17] text-white">🇵🇪 +51</option>
                <option value="593" className="bg-[#0B0E17] text-white">🇪🇨 +593</option>
                <option value="507" className="bg-[#0B0E17] text-white">🇵🇦 +507</option>
              </select>
              <input
                type="tel"
                required
                autoFocus
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ej: 0412 1234567"
                className="flex-1 px-4 py-3 bg-white/5 border border-white/15 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-brand-primary font-bold tracking-wide"
              />
            </div>
            <p className="text-[10px] text-slate-400 font-sans">
              🔒 Tu número se usa exclusivamente para sincronizar tu asistente publicitario en WhatsApp.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300 font-sans text-left">
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 bg-gradient-to-r from-brand-primary to-purple-600 hover:from-brand-primary/90 hover:to-purple-500 text-white rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all shadow-xl shadow-brand-primary/25 flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Unificando Cuenta...
              </>
            ) : (
              <>
                Unificar y Continuar a FUTURA <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-center gap-2 text-[10px] font-mono text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Cifrado de cuenta activo • futura.com.ve</span>
        </div>
      </div>
    </div>
  );
}
