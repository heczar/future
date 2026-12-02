/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  CheckCircle2, 
  Crown, 
  Sparkles, 
  Check, 
  Clock, 
  Copy, 
  Wallet, 
  CreditCard,
  Loader2,
  Building2,
  Phone,
  User,
  Hash,
  DollarSign,
  ExternalLink,
  Activity,
  ShieldAlert,
  Sliders,
  Zap,
  Layers,
  Box,
  Image as ImageIcon,
  Flame,
  ShieldCheck,
  Infinity as InfinityIcon,
  Camera,
  ArrowUpRight,
  MessageCircle,
  QrCode,
  ArrowRight,
  Maximize2,
  X
} from 'lucide-react';
import { useAuth } from './AuthWrapper';
import { motion, AnimatePresence } from 'motion/react';
import { useBinanceUsdtRate } from '../services/exchangeRateService';

interface MembershipPlansProps {
  profile?: any;
  onUpdateProfile?: (newProfile: any) => void;
}

export default function MembershipPlans({ profile, onUpdateProfile }: MembershipPlansProps) {
  const { user, signIn } = useAuth();
  const isMaster = user?.email?.toLowerCase() === 'heczaroficial@gmail.com' || profile?.roles?.includes('Administrador Principal');
  
  // Form submission state
  const [senderAccount, setSenderAccount] = useState(''); // Email/ID/Phone
  const [txReference, setTxReference] = useState(''); // Payment reference/TxID
  const [paymentPhone, setPaymentPhone] = useState(() => profile?.phone || '');
  const [paymentEmail, setPaymentEmail] = useState(() => user?.email || profile?.email || '');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [isQrExpanded, setIsQrExpanded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Sync phone and email when profile or user changes
  useEffect(() => {
    if (profile?.phone && !paymentPhone) setPaymentPhone(profile.phone);
    if ((user?.email || profile?.email) && !paymentEmail) setPaymentEmail(user?.email || profile?.email || '');
  }, [profile, user]);

  // Selected subscription plan for checkout
  const [selectedPlan, setSelectedPlan] = useState<{ id: string; name: string; price: number } | null>(null);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'whatsapp' | 'binance' | 'pagomovil'>('whatsapp');

  // Prevent background scrolling when checkout modal or QR modal is active
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isCheckoutModalOpen || isQrExpanded) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isCheckoutModalOpen, isQrExpanded]);

  // Live Binance USDT (P2P) rate for Pago Móvil conversion
  const { rate: binanceRate, calculateBs } = useBinanceUsdtRate(940.0);

  // Trigger toast indicator
  const triggerToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  // Select a plan and open instant checkout modal
  const handleSelectPlan = (planId: string, planName: string, price: number) => {
    setSelectedPlan({ id: planId, name: planName, price });
    setIsCheckoutModalOpen(true);
    triggerToast(`🛒 ${planName} seleccionado ($${price} USD).`);
  };

  // Clipboard Copier
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    triggerToast(`¡Copiado: ${label}!`);
  };

  // Send Payment Report Handler
  const handleSendPaymentReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      triggerToast("🔐 Inicia sesión con Google para registrar tu pago en FUTURA.");
      if (signIn) {
        try {
          await signIn();
        } catch (err) {
          console.warn("Sign in cancelled or failed:", err);
        }
      }
      return;
    }

    if (!selectedPlan) {
      triggerToast("⚠️ Por favor selecciona un plan antes de reportar el pago.");
      return;
    }

    const finalPhone = (paymentPhone || senderAccount || profile?.phone || '').trim();
    const finalEmail = (paymentEmail || user.email || profile?.email || '').trim().toLowerCase();

    if (!finalPhone || !txReference.trim()) {
      triggerToast("⚠️ Por favor completa tu número de teléfono móvil y el número de referencia.");
      return;
    }

    setIsSubmittingReport(true);
    try {
      const paymentData = {
        userId: user.uid,
        userEmail: finalEmail,
        phone: finalPhone,
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        amountUsd: selectedPlan.price,
        paymentMethod: selectedPaymentMethod === 'binance' ? 'Binance Pay (USDT)' : 'Pago Móvil (Bolívares)',
        senderAccount: finalPhone,
        reference: txReference.trim(),
        timestamp: new Date().toISOString(),
        status: 'pending'
      };

      const res = await fetch('/api/support/submit-payment-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData)
      });

      if (!res.ok) {
        throw new Error('Error al registrar el reporte en el servidor.');
      }

      if (onUpdateProfile && profile) {
        onUpdateProfile({
          ...profile,
          pagoMovilRequest: {
            bank: selectedPaymentMethod === 'binance' ? 'Binance Pay (USDT)' : 'Pago Móvil',
            id: senderAccount.trim(),
            reference: txReference.trim(),
            amountUsd: selectedPlan.price,
            planName: selectedPlan.name,
            planId: selectedPlan.id,
            status: 'pending',
            date: new Date().toISOString()
          }
        });
      }

      triggerToast("✅ ¡Reporte de pago enviado! Un asesor activará tu cuenta en pocos minutos.");
      setIsCheckoutModalOpen(false);
      setSenderAccount('');
      setTxReference('');
    } catch (err: any) {
      console.error("Payment report error:", err);
      triggerToast(`⚠️ ${err.message || 'No se pudo enviar el reporte.'}`);
    } finally {
      setIsSubmittingReport(false);
    }
  };

  const cancelPendingReport = async () => {
    if (!user) return;
    try {
      await fetch('/api/support/cancel-payment-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.uid })
      });
      if (onUpdateProfile && profile) {
        const updated = { ...profile };
        delete updated.pagoMovilRequest;
        onUpdateProfile(updated);
      }
      triggerToast("Reporte cancelado. Puedes generar uno nuevo.");
    } catch (err) {
      console.error("Error cancelling report:", err);
      triggerToast("No se pudo cancelar el reporte.");
    }
  };

  const handleResetPremiumDev = () => {
    if (onUpdateProfile && profile) {
      onUpdateProfile({
        ...profile,
        isPremium: false,
        activePlan: 'free',
        renderCredits: 1
      });
      triggerToast("Modo Debug: Perfil reseteado a gratuito.");
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto px-2 sm:px-4">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-5 right-5 z-[9999] bg-neutral-900/95 border border-brand-primary/40 text-white px-4 py-3 rounded-2xl shadow-2xl backdrop-blur-xl flex items-center gap-3 text-xs font-mono font-bold max-w-md"
          >
            <Sparkles className="w-4 h-4 text-brand-primary shrink-0 animate-spin" />
            <span className="flex-1">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unified Fast Checkout Modal (Portaled directly to document.body) */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {isCheckoutModalOpen && selectedPlan && (
            <div 
              className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn overflow-y-auto overscroll-contain"
              style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="bg-[#0e111a] border border-white/15 rounded-3xl p-5 sm:p-6 max-w-lg w-full space-y-4 shadow-2xl relative my-auto max-h-[92vh] overflow-y-auto custom-scrollbar"
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[9px] font-mono font-black uppercase text-brand-primary tracking-widest block">
                        PASARELA OFICIAL
                      </span>
                      <h3 className="text-base font-display font-black text-white uppercase tracking-tight">
                        Adquirir {selectedPlan.name}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCheckoutModalOpen(false)}
                    className="p-1.5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Plan Summary Card */}
                <div className="bg-gradient-to-r from-brand-primary/10 via-purple-950/20 to-black/40 border border-brand-primary/25 rounded-2xl p-3.5 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[8.5px] font-mono text-slate-400 uppercase tracking-widest block">
                      TOTAL A TRANSFERIR
                    </span>
                    <span className="text-2xl font-mono font-black text-brand-primary">
                      $ {selectedPlan.price.toFixed(2)} <span className="text-xs text-slate-300 font-sans font-medium">USD</span>
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 block">
                      ✓ Sin comisiones ocultas
                    </span>
                  </div>
                </div>

              {/* Payment Methods Tabs */}
              <div className="space-y-2.5">
                <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider block">
                  1. Selecciona tu Método de Pago:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPaymentMethod('whatsapp')}
                    className={`p-2.5 rounded-xl border text-left flex flex-col justify-between gap-1 transition-all cursor-pointer ${
                      selectedPaymentMethod === 'whatsapp'
                        ? 'bg-green-500/20 border-green-500 text-white shadow-lg shadow-green-500/10'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono font-black uppercase">WhatsApp</span>
                      <MessageCircle className="w-3.5 h-3.5 text-green-400" />
                    </div>
                    <span className="text-[10px] font-bold text-green-300 leading-tight">Recomendado ⭐</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedPaymentMethod('binance')}
                    className={`p-2.5 rounded-xl border text-left flex flex-col justify-between gap-1 transition-all cursor-pointer ${
                      selectedPaymentMethod === 'binance'
                        ? 'bg-amber-500/20 border-amber-500 text-white shadow-lg shadow-amber-500/10'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono font-black uppercase">Binance</span>
                      <Wallet className="w-3.5 h-3.5 text-amber-400" />
                    </div>
                    <span className="text-[10px] font-bold text-amber-300 leading-tight">Pay ID</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedPaymentMethod('pagomovil')}
                    className={`p-2.5 rounded-xl border text-left flex flex-col justify-between gap-1 transition-all cursor-pointer ${
                      selectedPaymentMethod === 'pagomovil'
                        ? 'bg-emerald-500/20 border-emerald-500 text-white shadow-lg shadow-emerald-500/10'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono font-black uppercase">Bs.</span>
                      <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                    <span className="text-[10px] font-bold text-emerald-300 leading-tight">Pago Móvil</span>
                  </button>
                </div>
              </div>

              {/* Payment Details Container */}
              <div className="bg-black/60 border border-white/10 rounded-2xl p-4 space-y-3">
                {selectedPaymentMethod === 'whatsapp' && (
                  <div className="space-y-3 animate-fadeIn text-center py-2">
                    <div className="bg-green-950/40 border border-green-500/30 rounded-xl p-3 space-y-2">
                      <span className="text-[10px] font-mono font-bold text-green-400 uppercase tracking-wider block">
                        ⭐ Consignar Captura de Pago por WhatsApp
                      </span>
                      <p className="text-xs text-slate-300 font-sans leading-relaxed text-left">
                        Realiza tu pago vía Pago Móvil o Binance Pay y pulsa el botón para consignar tu captura de pago directamente en el WhatsApp oficial de FUTURA. Nuestro equipo conciliará y activará tu membresía de inmediato.
                      </p>
                    </div>
                    <a
                      href={`https://wa.me/584220596313?text=${encodeURIComponent(`Hola FUTURA 👋 Vengo de la plataforma a consignar mi captura de pago para la membresía ${selectedPlan.name} ($${selectedPlan.price} USD). Mi cuenta es: ${user?.email || profile?.email || profile?.name || 'Cliente FUTURA'}. Adjunto mi comprobante para la activación inmediata.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-green-600 hover:bg-green-500 text-white rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-green-600/30 w-full hover:scale-[1.02] active:scale-[0.98]"
                    >
                      <MessageCircle className="w-4 h-4" /> Consignar Captura por WhatsApp
                    </a>
                    <p className="text-[10px] text-slate-400 font-sans">
                      📱 Respuesta inmediata • Activación en menos de 5 minutos
                    </p>
                  </div>
                )}

                {selectedPaymentMethod === 'binance' && (
                  <div className="space-y-3 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                        Datos de Binance Pay (Dólares / USDT)
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 font-sans">
                      Abre tu app de Binance, escanea el código QR oficial o transfiere <strong>${selectedPlan.price.toFixed(2)} USD (USDT)</strong> al ID de Binance:
                    </p>

                    <div className="flex flex-col sm:flex-row items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/10">
                      <div 
                        onClick={() => setIsQrExpanded(true)}
                        className="group relative w-36 h-36 bg-white rounded-xl p-2 flex items-center justify-center shrink-0 border-2 border-amber-500/40 shadow-lg shadow-amber-500/10 cursor-pointer hover:border-amber-400 transition-all hover:scale-105"
                        title="Haz clic para agrandar el código QR"
                      >
                        <img 
                          src="/binance_qr.png" 
                          alt="Binance Pay QR Oficial" 
                          className="w-full h-full object-contain"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex flex-col items-center justify-center gap-1 text-white">
                          <Maximize2 className="w-6 h-6 drop-shadow-md text-amber-300" />
                          <span className="text-[9px] font-mono font-black uppercase tracking-wider bg-black/80 px-1.5 py-0.5 rounded text-amber-300">
                            Agrandar
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2.5 flex-1 w-full text-left">
                        <div className="flex items-center justify-between gap-2 font-mono">
                          <div>
                            <span className="text-[8px] text-slate-400 block uppercase">ID Oficial de Binance Pay</span>
                            <strong className="text-sm sm:text-base text-amber-300 tracking-wider font-mono select-all">407858283</strong>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopy('407858283', 'ID de Binance')}
                            className="px-2.5 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" /> Copiar ID
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsQrExpanded(true)}
                          className="w-full py-1.5 px-3 bg-white/5 hover:bg-white/10 border border-amber-500/20 hover:border-amber-500/40 text-amber-300 rounded-lg text-[10px] font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Maximize2 className="w-3 h-3" /> Ver Código QR en Pantalla Completa
                        </button>
                        <p className="text-[10px] text-slate-400 leading-tight">
                          💡 Escanea desde tu app Binance en segundos o ingresa el ID manualmente.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPaymentMethod === 'pagomovil' && (
                  <div className="space-y-2.5 animate-fadeIn text-xs text-slate-300 font-sans">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
                        Pago Móvil (Bolívares al cambio en dólares)
                      </span>
                      <span className="text-[9px] font-mono text-emerald-400/90 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        Tasa: ~{binanceRate.toLocaleString('es-VE', { minimumFractionDigits: 2 })} Bs/$
                      </span>
                    </div>

                    {selectedPlan && (
                      <div className="bg-emerald-950/40 border border-emerald-500/30 p-2.5 rounded-xl flex items-center justify-between font-mono">
                        <div>
                          <span className="text-[9px] text-emerald-400/80 uppercase block">Total en Bs (al cambio en dólares):</span>
                          <span className="text-base font-black text-emerald-300">
                            {calculateBs(selectedPlan.price)} Bs.
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400">(${selectedPlan.price.toFixed(2)} USD)</span>
                      </div>
                    )}

                    <div className="bg-white/5 p-3 rounded-xl border border-white/10 space-y-2 font-mono text-xs">

                      <div className="flex justify-between items-center py-0.5 border-b border-white/5">
                        <span className="text-slate-400">C.I. / RIF:</span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-white font-bold">24829302 (V-24.829.302)</span>
                          <button
                            type="button"
                            onClick={() => handleCopy('24829302', 'Cédula')}
                            className="text-emerald-400 hover:text-white p-0.5 cursor-pointer"
                            title="Copiar Cédula"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="flex justify-between items-center py-0.5 border-b border-white/5">
                        <span className="text-slate-400">Teléfono:</span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-white font-bold">0412-9486239</span>
                          <button
                            type="button"
                            onClick={() => handleCopy('04129486239', 'Teléfono')}
                            className="text-emerald-400 hover:text-white p-0.5 cursor-pointer"
                            title="Copiar Teléfono"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="pt-1">
                        <span className="text-slate-400 block text-[10px] uppercase mb-1 font-sans">Bancos Disponibles (Cualquiera):</span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                          <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/25 flex items-center justify-between">
                            <span className="text-blue-300 font-bold text-[10px]">Banco de Venezuela (BDV)</span>
                            <span className="text-[9px] text-blue-400/70 font-mono">0102</span>
                          </div>
                          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between">
                            <span className="text-emerald-300 font-bold text-[10px]">Banco Digital de los Trabajadores (BDT)</span>
                            <span className="text-[9px] text-emerald-400/70 font-mono">0175</span>
                          </div>
                          <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/25 flex items-center justify-between">
                            <span className="text-purple-300 font-bold text-[10px]">Venezolano de Crédito (BVC)</span>
                            <span className="text-[9px] text-purple-400/70 font-mono">0104</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}





              </div>

              {/* Form to submit verification */}
              {selectedPaymentMethod !== 'whatsapp' && (
                <form onSubmit={handleSendPaymentReport} className="space-y-3 pt-1">
                  <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider block">
                    2. Registra tu Pago para Activación:
                  </label>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                        Correo Electrónico (Gmail):
                      </label>
                      <input
                        type="email"
                        value={paymentEmail}
                        onChange={(e) => setPaymentEmail(e.target.value)}
                        placeholder="tu-correo@gmail.com"
                        required
                        className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-brand-primary font-medium"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                        Teléfono / WhatsApp Móvil:
                      </label>
                      <input
                        type="tel"
                        value={paymentPhone}
                        onChange={(e) => setPaymentPhone(e.target.value)}
                        placeholder="Ej. +58 412 1234567"
                        required
                        className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-brand-primary font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                      Número de Referencia / TxID / Comprobante:
                    </label>
                    <input
                      type="text"
                      value={txReference}
                      onChange={(e) => setTxReference(e.target.value)}
                      placeholder="Ej. 2938472910 o Hash de transacción"
                      required
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white uppercase focus:outline-none focus:border-brand-primary font-mono font-bold"
                    />
                  </div>

                  <div className="pt-2">
                    {!user ? (
                      <button
                        type="button"
                        onClick={async () => {
                          if (signIn) {
                            try {
                              await signIn();
                            } catch (err) {
                              console.warn(err);
                            }
                          }
                        }}
                        className="w-full py-3.5 bg-white hover:bg-slate-100 text-black rounded-xl font-mono text-xs font-black uppercase tracking-wider cursor-pointer shadow-xl flex items-center justify-center gap-2.5 transition-all hover:scale-[1.01] active:scale-[0.99]"
                      >
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                          <path fill="#EA4335" d="M12 5.04c1.62 0 3.08.56 4.22 1.64l3.15-3.15C17.45 1.71 14.95 1 12 1 7.35 1 3.37 3.65 1.41 7.52l3.79 2.94C6.1 7.5 8.87 5.04 12 5.04z" />
                          <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.46c-.28 1.48-1.12 2.73-2.38 3.58l3.7 2.87c2.16-1.99 3.41-4.92 3.41-8.55z" />
                          <path fill="#FBBC05" d="M5.2 14.56c-.24-.72-.38-1.5-.38-2.31s.14-1.59.38-2.31L1.41 7c-.91 1.81-1.41 3.84-1.41 6s.5 4.19 1.41 6l3.79-2.44z" />
                          <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.7-2.87c-1.03.69-2.35 1.1-4.26 1.1-3.13 0-5.9-2.46-6.8-5.42L1.41 15.34C3.37 19.21 7.35 23 12 23z" />
                        </svg>
                        <span>Inicia Sesión con Google para Enviar</span>
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={isSubmittingReport}
                        className="w-full py-3.5 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl font-mono text-xs font-black uppercase tracking-wider cursor-pointer shadow-lg shadow-brand-primary/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
                      >
                        {isSubmittingReport ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" /> PROCESANDO REPORTE...
                          </>
                        ) : (
                          <>
                            CONFIRMAR Y ENVIAR REPORTE (${selectedPlan.price.toFixed(2)} USD) <Check className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
    )}

    {/* Fullscreen Binance QR Modal (Portaled directly to document.body) */}
    {typeof document !== 'undefined' && createPortal(
      <AnimatePresence>
        {isQrExpanded && (
          <div 
            className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn overscroll-contain"
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-neutral-900 border-2 border-amber-500/50 rounded-3xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl relative my-auto"
            >
              <button
                type="button"
                onClick={() => setIsQrExpanded(false)}
                className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all cursor-pointer"
                title="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-1">
                <span className="text-[10px] font-mono font-black uppercase text-amber-400 tracking-wider">
                  Binance Pay Oficial
                </span>
                <h3 className="text-lg font-bold text-white">Escanea desde tu Celular</h3>
              </div>

              <div className="bg-white p-6 rounded-2xl mx-auto shadow-2xl flex items-center justify-center border border-amber-500/30 w-72 h-72 sm:w-80 sm:h-80">
                <img
                  src="/binance_qr.png"
                  alt="Binance Pay QR Gigante"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="bg-black/60 p-3 rounded-xl border border-white/10 flex items-center justify-between font-mono">
                <div>
                  <span className="text-[8px] text-slate-400 uppercase block">ID de Binance</span>
                  <span className="text-sm font-black text-amber-300 select-all">407858283</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('407858283', 'ID de Binance')}
                  className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-lg text-xs font-mono font-bold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Copiar
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsQrExpanded(false)}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black rounded-xl font-mono text-xs font-black uppercase tracking-wider cursor-pointer transition-all"
              >
                Listo, volver al pago
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
    )}

      {/* Header Banner */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-brand-primary/10 border border-brand-primary/20 rounded-full text-brand-primary text-[9px] font-mono font-black uppercase tracking-widest text-center shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
          NUEVA MODALIDAD FUTURA: PAGO POR CONSUMO & SERVICIO VIP
        </div>
        <h2 className="text-4xl md:text-5xl font-display font-black tracking-tight text-white uppercase">
          DISEÑO IA <span className="text-brand-primary">SIN SUSCRIPCIONES</span>
        </h2>
        <p className="text-slate-400 max-w-2xl mx-auto text-xs sm:text-sm font-sans leading-relaxed">
          Olvídate de mensualidades forzadas. Genera con saldo permanente sin fecha de caducidad, o contrata nuestro servicio VIP Llave en Mano para que el equipo de FUTURA construya toda tu marca.
        </p>
      </div>

      {/* Render Domains Visual Highlight Banner */}
      <div className="space-y-3">
        <div className="p-4 rounded-2xl bg-gradient-to-r from-brand-primary/15 via-purple-950/25 to-black/60 border border-brand-primary/35 flex items-center gap-3.5 text-left shadow-xl">
          <div className="w-10 h-10 rounded-xl bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary shrink-0 shadow-md">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono font-black text-white uppercase tracking-wider">
                ¿Qué puedes crear con tus Tokens en FUTURA?
              </span>
              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[8px] font-mono font-bold rounded-full border border-emerald-500/30">
                3 MOTORES DE DISEÑO IA
              </span>
            </div>
            <p className="text-[11px] text-slate-300 font-sans mt-0.5 leading-relaxed">
              Cada ficha te permite generar con inteligencia artificial: <strong className="text-white">Logotipos Vectoriales 2D</strong>, <strong className="text-white">Flyers Publicitarios Comerciales</strong>, o <strong className="text-white">Diseño de Productos & Mockups</strong> con tu logo aplicado en alta resolución.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#0a0c12]/90 border border-cyan-500/20 text-left">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 shadow-inner">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[8px] font-mono font-black text-cyan-400 uppercase tracking-widest block">MOTOR 1</span>
              <span className="text-xs font-bold text-white block">Logotipos Vectoriales 2D</span>
              <span className="text-[10px] text-slate-400 block truncate">Identidad, isotipo y tipografía limpia</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#0a0c12]/90 border border-amber-500/20 text-left">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 shadow-inner">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[8px] font-mono font-black text-amber-400 uppercase tracking-widest block">MOTOR 2</span>
              <span className="text-xs font-bold text-white block">Flyers Publicitarios</span>
              <span className="text-[10px] text-slate-400 block truncate">Piezas comerciales para redes y ofertas</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#0a0c12]/90 border border-purple-500/20 text-left">
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0 shadow-inner">
              <Box className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[8px] font-mono font-black text-purple-400 uppercase tracking-widest block">MOTOR 3</span>
              <span className="text-xs font-bold text-white block">Productos & Mockups</span>
              <span className="text-[10px] text-slate-400 block truncate">Empaques, textiles, botellas y vallas</span>
            </div>
          </div>
        </div>
      </div>

      {/* PILAR 1: MUESTRA GRATIS / PRUEBA LIBRE */}
      <div className="bg-gradient-to-r from-emerald-950/30 via-slate-900/60 to-black/80 border border-emerald-500/30 rounded-3xl p-6 sm:p-7 text-left shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded-full text-emerald-300 text-[9px] font-mono font-black uppercase tracking-wider">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              1 MUESTRA DE PRUEBA • 100% GRATIS
            </div>
            <h3 className="text-2xl font-display font-black text-white uppercase tracking-tight">
              Muestra Gratis de Calidad
            </h3>
            <p className="text-xs text-slate-300 font-sans leading-relaxed">
              Comprueba la potencia del motor antes de invertir. Inicia sesión con tu cuenta de Google y genera <strong className="text-emerald-400">1 creación visual de prueba</strong> + <strong className="text-white">consultoría de IA y redacción de copys ilimitada</strong>. Para continuar creando y armar tu kit de marca, recarga fichas desde solo $5 USD.
            </p>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            {!user ? (
              <button
                type="button"
                onClick={async () => {
                  if (signIn) {
                    try {
                      await signIn();
                    } catch (e) {
                      console.warn(e);
                    }
                  }
                }}
                className="w-full md:w-auto px-6 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-xl shadow-emerald-500/20 cursor-pointer flex items-center justify-center gap-2 hover:scale-[1.02]"
              >
                <Sparkles className="w-4 h-4" /> Probar 1 Muestra Gratis
              </button>
            ) : (
              <div className="px-5 py-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center w-full md:w-auto">
                <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-widest block">CUENTA ACTIVA</span>
                <span className="text-xs font-mono font-black text-white">Saldo: {profile?.credits ?? 1} Creación</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PILAR 2: PACKS DE CONSUMO DIRECTO (PAGO POR FICHAS - CERO VENCIMIENTO) */}
      <div className="bg-white/[0.01] border border-white/5 rounded-3xl p-6 sm:p-8 space-y-6 text-left animate-fadeIn">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-[8px] font-mono font-black text-brand-primary uppercase tracking-widest block mb-1">
              MODELO DE PAGO POR CONSUMO REAL
            </span>
            <h3 className="text-2xl font-display font-black text-white uppercase tracking-tight">
              Packs de Fichas de Creación Visual
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Compra únicamente lo que vas a usar. <strong className="text-emerald-400">Tu saldo NUNCA vence</strong>. Válido para logos, flyers, mockups y corrección de imágenes con IA.
            </p>
          </div>
          <span className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-emerald-300 text-[10px] font-mono font-bold uppercase tracking-wider shrink-0">
            ⚡ Saldo Permanente 0km
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch pt-2">
          
          {/* Pack Micro (5 USD) */}
          <div className="bg-[#0c0d11]/90 border border-white/10 hover:border-cyan-500/40 rounded-3xl p-6 flex flex-col justify-between transition-all hover:scale-[1.01] shadow-xl h-full space-y-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-white/5 pb-3.5">
                <div>
                  <span className="text-[9px] font-mono font-black text-cyan-400 uppercase tracking-widest block">PACK MICRO</span>
                  <h4 className="text-lg font-black text-white uppercase tracking-wide">Inicio Rápido</h4>
                </div>
                <div className="text-right">
                  <div className="flex items-baseline justify-end gap-1">
                    <span className="text-2xl font-mono font-black text-white">5.00</span>
                    <span className="text-[10px] text-slate-400 font-mono">USD</span>
                  </div>
                  <span className="text-[8.5px] text-cyan-400 uppercase tracking-wider block font-mono">Pago Único • Sin Vencimiento</span>
                </div>
              </div>

              <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-cyan-950/40 via-slate-900/60 to-[#0c0d11] border border-cyan-500/30 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono font-black text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5" /> Fichas de Creación
                  </span>
                  <span className="px-2 py-0.5 bg-cyan-500/15 border border-cyan-500/30 rounded-md text-cyan-300 text-[8.5px] font-mono font-black uppercase tracking-wider">
                    HD
                  </span>
                </div>

                <div className="flex items-center gap-3.5 pt-1">
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 shadow-inner">
                    <Camera className="w-6 h-6" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-3xl font-mono font-black text-white">12</span>
                      <span className="text-xs font-bold text-cyan-300 uppercase tracking-wide">Fichas Visuales</span>
                    </div>
                    <p className="text-[10px] font-mono text-slate-400">
                      $0.41 USD por creación final
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-cyan-500/15 flex items-center gap-2 text-[11px] text-slate-300">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>12 Diseños (Flyers, Mockups o 3 marcas completas).</span>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-300 border-t border-white/5 pt-4 font-sans">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>Sin renovaciones automáticas sorpresa</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>Copys de venta y consultas de IA ilimitadas</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>Pago Móvil en Bs o Binance Pay directo</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleSelectPlan('pack_5', 'Pack Inicio (12 Fichas)', 5.00)}
              className="w-full py-3 bg-white/5 hover:bg-cyan-500/20 text-slate-200 hover:text-cyan-300 rounded-xl text-xs font-mono uppercase font-black tracking-wider border border-white/10 hover:border-cyan-500/40 cursor-pointer text-center transition-all shadow-md mt-2"
            >
              Comprar 12 Fichas ($5 USD)
            </button>
          </div>

          {/* Pack Pro Crecimiento (15 USD) - Most Popular */}
          <div className="bg-[#0c0d11]/90 border border-amber-500/40 rounded-3xl p-6 flex flex-col justify-between transition-all hover:scale-[1.01] shadow-2xl shadow-amber-500/10 ring-1 ring-amber-500/25 h-full space-y-6 relative">
            <div className="absolute top-0 right-6 -translate-y-1/2">
              <span className="px-3 py-1 bg-gradient-to-r from-amber-500 to-amber-600 text-black text-[8.5px] font-mono font-black uppercase tracking-widest rounded-full shadow-lg shadow-amber-500/30 flex items-center gap-1.5 border border-amber-300/40">
                <Flame className="w-3 h-3" /> MÁS ELEGIDO
              </span>
            </div>

            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-amber-500/15 pb-3.5">
                <div>
                  <span className="text-[9px] font-mono font-black text-amber-500 uppercase tracking-widest block">PACK CRECIMIENTO</span>
                  <h4 className="text-lg font-black text-white uppercase tracking-wide">FUTURA Pro Boost</h4>
                </div>
                <div className="text-right">
                  <div className="flex items-baseline justify-end gap-1">
                    <span className="text-2xl font-mono font-black text-amber-400">15.00</span>
                    <span className="text-[10px] text-slate-400 font-mono">USD</span>
                  </div>
                  <span className="text-[8.5px] text-amber-400 uppercase tracking-wider block font-mono">Pago Único • Sin Vencimiento</span>
                </div>
              </div>

              <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-amber-950/50 via-[#181308] to-[#0c0d11] border border-amber-500/40 shadow-xl shadow-amber-500/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" /> Fichas de Creación
                  </span>
                  <span className="px-2 py-0.5 bg-amber-500/20 border border-amber-500/50 rounded-md text-amber-300 text-[8.5px] font-mono font-black uppercase tracking-wider shadow-sm">
                    4K ULTRA
                  </span>
                </div>

                <div className="flex items-center gap-3.5 pt-1">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-md shrink-0">
                    <Flame className="w-6 h-6 animate-pulse" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-3xl font-mono font-black text-white">45</span>
                      <span className="text-xs font-bold text-amber-300 uppercase tracking-wide">Fichas Visuales</span>
                    </div>
                    <p className="text-[10px] font-mono text-amber-400/90 font-medium">
                      $0.33 USD por creación final (Ahorro 20%)
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-amber-500/20 flex items-center gap-2 text-[11px] text-amber-100">
                  <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>45 Diseños (Flyers, Mockups o 11 marcas con 4 logos).</span>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs text-white border-t border-amber-500/15 pt-4 font-sans">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Procesamiento prioritario en servidores de IA</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Resolución 4K para impresión y redes sociales</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Saldo acumulable de forma vitalicia</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleSelectPlan('pack_15', 'Pack Crecimiento Pro (45 Fichas)', 15.00)}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black rounded-xl text-xs font-mono uppercase font-black tracking-wider shadow-lg shadow-amber-500/20 cursor-pointer text-center transition-all hover:scale-[1.02] mt-2"
            >
              Comprar 45 Fichas ($15 USD)
            </button>
          </div>

          {/* Pack Estudio Master (30 USD) */}
          <div className="bg-gradient-to-b from-[#160b2d] via-[#0e071e] to-[#040508] border border-purple-500/50 rounded-3xl p-6 flex flex-col justify-between transition-all hover:scale-[1.01] shadow-2xl shadow-purple-500/20 ring-1 ring-purple-400/30 relative h-full space-y-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-purple-500/20 pb-3.5">
                <div>
                  <span className="text-[9px] font-mono font-black text-purple-400 uppercase tracking-widest block">PACK ESTUDIO</span>
                  <h4 className="text-lg font-black text-white uppercase tracking-wide">FUTURA Master</h4>
                </div>
                <div className="text-right">
                  <div className="flex items-baseline justify-end gap-1">
                    <span className="text-2xl font-mono font-black text-purple-300">30.00</span>
                    <span className="text-[10px] text-slate-400 font-mono">USD</span>
                  </div>
                  <span className="text-[8.5px] text-purple-400 uppercase tracking-wider block font-mono">Pago Único • Sin Vencimiento</span>
                </div>
              </div>

              <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-purple-950/70 via-[#1e0f3d] to-[#0a0515] border border-purple-400/50 shadow-2xl shadow-purple-500/20 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono font-black text-purple-300 uppercase tracking-widest flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5" /> Fichas de Creación
                  </span>
                  <span className="px-2 py-0.5 bg-purple-500/30 border border-purple-400/60 rounded-md text-purple-200 text-[8.5px] font-mono font-black uppercase tracking-wider shadow-sm">
                    8K MASTER
                  </span>
                </div>

                <div className="flex items-center gap-3.5 pt-1">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/25 border border-purple-400/50 flex items-center justify-center text-purple-300 shadow-md shrink-0">
                    <Crown className="w-6 h-6 animate-pulse text-purple-300" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-3xl font-mono font-black text-white">100</span>
                      <span className="text-xs font-bold text-purple-200 uppercase tracking-wide">Fichas Visuales</span>
                    </div>
                    <p className="text-[10px] font-mono text-purple-300 font-medium">
                      $0.30 USD por creación final (Ahorro Máximo 30%)
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-purple-500/20 flex items-center gap-2 text-[11px] text-purple-200">
                  <Crown className="w-3.5 h-3.5 text-purple-300 shrink-0" />
                  <span>100 Diseños (Flyers, Mockups o 25 marcas completas).</span>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-300 border-t border-purple-500/20 pt-4 font-sans">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>Máxima calidad 8K Ultra para imprentas y vallas</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>Gestión de múltiples marcas sin restricciones</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>Descargas en máxima resolución sin marcas de agua</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleSelectPlan('pack_30', 'Pack Estudio Master (100 Fichas)', 30.00)}
              className="w-full py-3 bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 hover:opacity-90 text-white rounded-xl text-xs font-mono uppercase font-black tracking-wider cursor-pointer text-center transition-all shadow-xl shadow-purple-500/30 hover:scale-[1.02] mt-2"
            >
              Comprar 100 Fichas ($30 USD)
            </button>
          </div>

        </div>
      </div>

      {/* PILAR 3: SERVICIO VIP LLAVE EN MANO "HECHO POR FUTURA" ($150 - $300 USD) */}
      <div className="bg-gradient-to-br from-[#1c1204] via-[#100a04] to-[#060402] border-2 border-amber-500/50 rounded-3xl p-6 sm:p-8 text-left shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-amber-500/20 border border-amber-500/40 rounded-full text-amber-300 text-[9px] font-mono font-black uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              ALTO IMPACTO • NO MUEVES UN SOLO DEDO
            </div>

            <h3 className="text-3xl sm:text-4xl font-display font-black text-white uppercase tracking-tight">
              Servicio VIP <span className="text-amber-400">Llave en Mano</span>
            </h3>

            <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
              ¿No tienes tiempo de diseñar o prefieres que los creadores de FUTURA construyan la presencia visual completa de tu negocio? Nosotros nos encargamos de todo con entrega en 48 a 72 horas.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-black/40 border border-amber-500/20">
                <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-xs text-slate-200"><strong>Identidad 3D Monumental</strong> (Logo fotorrealista en metal, acrílico o neón).</span>
              </div>
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-black/40 border border-amber-500/20">
                <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-xs text-slate-200"><strong>Fachada e Interior 3D</strong> de tu local, salón o showroom comercial.</span>
              </div>
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-black/40 border border-amber-500/20">
                <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-xs text-slate-200"><strong>10 Flyers Comerciales</strong> listos para pautar en Instagram y TikTok.</span>
              </div>
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-black/40 border border-amber-500/20">
                <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-xs text-slate-200"><strong>Asesoría Estratégica 1 a 1</strong> directa por WhatsApp con el fundador.</span>
              </div>
            </div>
          </div>

          <div className="bg-black/60 border border-amber-500/40 rounded-2xl p-6 text-center space-y-4 shrink-0 w-full lg:w-80 shadow-2xl">
            <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-widest block">
              INVERSIÓN ESTIMADA
            </span>
            <div className="text-3xl font-mono font-black text-white">
              $150 - $300 <span className="text-xs font-sans text-slate-400">USD</span>
            </div>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              Precio según el alcance de tu marca (local comercial, empaques o catálogo).
            </p>

            <a
              href="https://wa.me/584220596313?text=Hola%20FUTURA,%20quiero%20agendar%20el%20Servicio%20VIP%20Llave%20en%20Mano%20($150-$300)%20para%20transformar%20mi%20marca."
              target="_blank"
              rel="noreferrer"
              className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white rounded-xl text-xs font-mono font-black uppercase tracking-wider shadow-xl shadow-emerald-500/20 cursor-pointer flex items-center justify-center gap-2 transition-all hover:scale-[1.02] block"
            >
              <MessageCircle className="w-4 h-4" /> Hablar por WhatsApp
            </a>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: FAQ & Security (7 columns) */}
        <div className="lg:col-span-7 space-y-6 text-left animate-fadeIn">
          <div className="bg-[#090a0f] border border-white/10 rounded-3xl p-6 space-y-4 shadow-2xl">
            <h4 className="text-base font-display font-black text-white uppercase tracking-tight flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" /> Transparencia y Garantía FUTURA
            </h4>
            <div className="space-y-3 text-xs text-slate-300 font-sans">
              <div className="p-3.5 bg-white/[0.02] border border-white/5 rounded-xl space-y-1">
                <span className="font-bold text-white block">¿Mis fichas tienen fecha de caducidad?</span>
                <p className="text-slate-400">No. Las fichas de creación que adquieras permanecen en tu cuenta para siempre hasta que decidas utilizarlas.</p>
              </div>
              <div className="p-3.5 bg-white/[0.02] border border-white/5 rounded-xl space-y-1">
                <span className="font-bold text-white block">¿Qué métodos de pago aceptan?</span>
                <p className="text-slate-400">Aceptamos Pago Móvil en Bolívares (Banesco / BDV / BDT a tasa de mercado) y USDT mediante Binance Pay sin comisiones.</p>
              </div>
              <div className="p-3.5 bg-white/[0.02] border border-white/5 rounded-xl space-y-1">
                <span className="font-bold text-white block">¿Cómo recibo la entrega del Servicio VIP Llave en Mano?</span>
                <p className="text-slate-400">Todo el paquete de identidad se entrega en archivos de alta fidelidad organizados por carpetas (PNG transparente, renders 4K/8K, editables y copys de campaña) vía Google Drive o WhatsApp.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Checkout forms (5 columns) */}
        <div className="lg:col-span-5 text-left space-y-6">
          {profile?.isPremium ? (
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-3xl text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 mx-auto flex items-center justify-center text-emerald-400 shadow-inner">
                <CheckCircle2 className="w-7 h-7 animate-bounce" />
              </div>
              <div className="space-y-2">
                <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[8px] font-mono tracking-widest font-black uppercase rounded-md border border-emerald-500/20">
                  SINCRO PREMIUM ACTIVO
                </span>
                <h3 className="text-base font-display font-black text-white uppercase tracking-wider">
                  Membresía Elite Habilitada
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  Tu perfil cuenta con el rango superior desbloqueado. Las restricciones de consulta de la IA y el generador de activos visuales han sido desactivados para tu ID único.
                </p>
              </div>
              
              <div className="pt-2 border-t border-white/5">
                <button
                  onClick={handleResetPremiumDev}
                  className="w-full py-2 bg-white/5 hover:bg-red-500/10 hover:text-red-400 rounded-xl font-mono text-[9px] font-black uppercase tracking-widest transition-all cursor-pointer border border-white/5"
                >
                  Desactivar PRO (Debug Mode)
                </button>
              </div>
            </div>
          ) : profile?.pagoMovilRequest?.status === 'pending' ? (
            <div className="bg-amber-500/10 border border-amber-500/20 p-6 rounded-3xl text-center space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 mx-auto flex items-center justify-center text-amber-400">
                <Clock className="w-6 h-6 animate-pulse" />
              </div>
              <div className="space-y-2 text-left bg-black/40 p-4 rounded-2xl border border-white/5">
                <h4 className="text-[10px] font-black text-amber-400 uppercase tracking-widest font-mono">
                  Reporte de Pago Registrado
                </h4>
                <p className="text-xs text-slate-300 leading-normal font-sans pt-1">
                  Hemos recibido tu reporte de pago manual. Un miembro de la mesa de soporte verificará el número de transacción de tu membresía seleccionada.
                </p>
                <div className="mt-3 pt-2.5 border-t border-white/5 text-[10px] font-mono space-y-1">
                  <p className="text-slate-400 font-sans">Método: <strong className="text-white">{profile?.pagoMovilRequest?.bank}</strong></p>
                  <p className="text-slate-400 font-sans">Referencia: <strong className="text-brand-primary font-bold select-all">#{profile?.pagoMovilRequest?.reference}</strong></p>
                  <p className="text-slate-400 font-sans">ID / Celular / Mail: <span className="text-white select-all">{profile?.pagoMovilRequest?.id}</span></p>
                  <p className="text-slate-400 font-sans">Monto Reportado: <span className="text-white font-mono font-bold">${profile?.pagoMovilRequest?.amountUsd} USD</span></p>
                </div>
              </div>
              <div className="space-y-2.5">
                <p className="text-[10px] text-slate-500 text-center font-sans">
                  ¿Cometiste un error al ingresar los datos? Puedes retirar este reporte para ingresar uno nuevo.
                </p>
                {showCancelConfirm ? (
                  <div className="space-y-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-left">
                    <p className="text-[10px] text-red-400 font-bold font-mono text-center">¿Confirmas retirar tu reporte de pago?</p>
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <button
                        onClick={async () => {
                          await cancelPendingReport();
                          setShowCancelConfirm(false);
                        }}
                        className="py-2 bg-red-500 hover:bg-red-650 text-white rounded-xl text-[9px] font-bold uppercase transition-all cursor-pointer font-mono text-center"
                      >
                        Sí, retirar
                      </button>
                      <button
                        onClick={() => setShowCancelConfirm(false)}
                        className="py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-[9px] font-bold uppercase transition-all cursor-pointer font-mono text-center border border-white/5"
                      >
                        Volver
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowCancelConfirm(true)}
                    className="w-full py-3 bg-white/5 hover:bg-red-500/10 hover:text-red-400 border border-white/5 rounded-xl font-mono text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
                  >
                    Cancelar y Corregir Reporte
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div id="crypto-checkout-section" className="bg-surface-950 border border-white/10 rounded-3xl p-6 space-y-5">
              <div className="space-y-1">
                <h4 className="text-[11px] font-black text-amber-400 uppercase tracking-widest font-mono flex items-center gap-1.5 align-middle">
                  <CreditCard className="w-4 h-4 text-amber-400" /> Canal de Pago Binance Pay (Dólares / USDT)
                </h4>
                
                {selectedPlan ? (
                  <div className="bg-brand-primary/10 border border-brand-primary/20 p-4 rounded-2xl flex items-center justify-between text-left animate-fadeIn mt-2">
                    <div className="space-y-0.5">
                      <span className="text-[8px] font-mono font-bold text-brand-primary uppercase tracking-widest block">ORDEN DE PAGO ACTIVA</span>
                      <strong className="text-sm text-white uppercase block font-display">{selectedPlan.name}</strong>
                      <span className="text-[11px] text-slate-300 font-sans block">
                        Monto a pagar: <strong className="text-brand-primary font-mono text-sm">${selectedPlan.price.toFixed(2)} USD</strong>
                      </span>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => setSelectedPlan(null)} 
                      className="px-2.5 py-1 bg-white/5 hover:bg-red-500/10 hover:text-red-400 text-slate-400 rounded-lg text-[9px] font-mono uppercase font-black tracking-wider transition-all border border-white/5 cursor-pointer"
                    >
                      Remover
                    </button>
                  </div>
                ) : (
                  <div className="bg-white/[0.01] border border-white/5 p-3 rounded-2xl text-center mt-2">
                    <span className="text-[10px] text-slate-400 font-sans block">
                      ⚠️ Selecciona una membresía o paquete de recarga arriba para pre-cargar los montos.
                    </span>
                  </div>
                )}

                <p className="text-[11px] text-slate-400 font-sans leading-relaxed pt-1">
                  {selectedPlan ? (
                    <span>Envía el monto de tu paquete seleccionado (<strong className="text-white">{selectedPlan.name}</strong>) que corresponde a <strong className="text-brand-primary font-mono">${selectedPlan.price.toFixed(2)} USD</strong> a través de Binance Pay o en Bs por Pago Móvil:</span>
                  ) : (
                    <span>Envía el monto equivalente de tu paquete seleccionado (Pack Inicio: <strong>$5.00 USD</strong>, Pack Pro: <strong>$15.00 USD</strong>, Pack Master: <strong>$30.00 USD</strong>) a través de Binance Pay o en Bs por Pago Móvil al cambio:</span>
                  )}
                </p>
              </div>

              {/* Method Instructions */}
              <div className="bg-black/40 border border-white/5 p-4 rounded-2xl text-[11px] space-y-4">
                <div className="space-y-4 text-left animate-fadeIn">
                  
                  {/* Binance Pay */}
                  <div className="space-y-2">
                    <span className="px-1.5 py-0.5 bg-amber-500/15 text-amber-500 text-[7px] font-mono font-black rounded uppercase tracking-wider border border-amber-500/10">
                      BINANCE PAY (USDT)
                    </span>
                    <p className="text-slate-400 leading-normal font-sans text-[10px]">
                      Realiza la transferencia desde la app de Binance utilizando nuestro Pay ID oficial:
                    </p>

                    <div className="bg-white/5 p-2.5 rounded-xl border border-white/5 flex items-center justify-between gap-2 font-mono text-[10px] mt-1">
                      <span className="text-amber-300 font-bold leading-none text-xs">Pay ID: 407858283</span>
                      <button
                        type="button"
                        onClick={() => handleCopy('407858283', 'ID de Binance Pay')}
                        className="px-2 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-lg transition-all shrink-0 cursor-pointer text-[10px] font-mono font-bold flex items-center gap-1"
                        title="Copiar ID de Binance Pay"
                      >
                        <Copy className="w-3 h-3" /> Copiar
                      </button>
                    </div>
                  </div>

                </div>
              </div>

              {/* Payment submission form */}
              <form onSubmit={handleSendPaymentReport} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-wider block">
                    ID / Email de tu cuenta Binance
                  </label>
                  <input
                    type="text"
                    value={senderAccount}
                    onChange={(e) => setSenderAccount(e.target.value)}
                    placeholder="Ej. 29018442 o tu-correo@binance.com"
                    required
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-brand-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-wider block">
                    ID de Transacción / TxID Hash
                  </label>
                  <input
                    type="text"
                    value={txReference}
                    onChange={(e) => setTxReference(e.target.value)}
                    placeholder="Ej. T9A74B2981H"
                    required
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white uppercase focus:outline-none focus:border-brand-primary"
                  />
                </div>

                {!user ? (
                  <button
                    type="button"
                    onClick={async () => {
                      if (signIn) {
                        try {
                          await signIn();
                        } catch (err) {
                          console.warn(err);
                        }
                      }
                    }}
                    className="w-full py-3.5 bg-white hover:bg-slate-100 text-black rounded-xl font-mono text-[9px] font-black uppercase tracking-widest cursor-pointer shadow-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99]"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                      <path fill="#EA4335" d="M12 5.04c1.62 0 3.08.56 4.22 1.64l3.15-3.15C17.45 1.71 14.95 1 12 1 7.35 1 3.37 3.65 1.41 7.52l3.79 2.94C6.1 7.5 8.87 5.04 12 5.04z" />
                      <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.46c-.28 1.48-1.12 2.73-2.38 3.58l3.7 2.87c2.16-1.99 3.41-4.92 3.41-8.55z" />
                      <path fill="#FBBC05" d="M5.2 14.56c-.24-.72-.38-1.5-.38-2.31s.14-1.59.38-2.31L1.41 7c-.91 1.81-1.41 3.84-1.41 6s.5 4.19 1.41 6l3.79-2.44z" />
                      <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.7-2.87c-1.03.69-2.35 1.1-4.26 1.1-3.13 0-5.9-2.46-6.8-5.42L1.41 15.34C3.37 19.21 7.35 23 12 23z" />
                    </svg>
                    <span>Inicia Sesión con Google para Enviar</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmittingReport}
                    className="w-full py-3.5 bg-brand-primary hover:bg-brand-primary/90 hover:scale-[1.01] transition-all text-white rounded-xl font-mono text-[9px] font-black uppercase tracking-widest cursor-pointer shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-2"
                  >
                    {isSubmittingReport ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> ENVIANDO REPORTE...
                      </>
                    ) : (
                      <>
                        ENVIAR REPORTE DE PAGO (${selectedPlan ? selectedPlan.price.toFixed(2) : '10.00'} USD) <Check className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}