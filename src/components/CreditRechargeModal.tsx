import React, { useState, useEffect } from 'react';
import { 
  X, 
  Coins, 
  Sparkles, 
  Copy, 
  Check, 
  MessageCircle, 
  ShieldCheck, 
  Zap, 
  ExternalLink,
  Smartphone,
  CreditCard
} from 'lucide-react';
import { useBinanceUsdtRate } from '../services/exchangeRateService';
import { UserProfile } from '../types';

interface CreditRechargeModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile?: UserProfile;
  currentCredits?: number;
  onPaymentReported?: (data: any) => void;
}

const CREDIT_PACKS = [
  {
    id: 'pack_starter',
    name: 'Pack Básico',
    credits: 25,
    priceUsd: 10,
    popular: false,
    badge: 'ENTRADA',
    description: 'Aprox. 25 flyers comerciales o 6 paquetes de 4 logotipos vectoriales.'
  },
  {
    id: 'pack_growth',
    name: 'Pack Crecimiento',
    credits: 70,
    priceUsd: 22,
    popular: true,
    badge: 'MÁS POPULAR',
    description: 'Campañas completas, producto personalizado, afiches comerciales y manuales de marca.'
  },
  {
    id: 'pack_agency',
    name: 'Pack Agencia 360°',
    credits: 150,
    priceUsd: 45,
    popular: false,
    badge: 'MÁXIMO VALOR',
    description: 'Producción intensiva 8K para marcas, comercios y agencias publicitarias.'
  }
];

export default function CreditRechargeModal({
  isOpen,
  onClose,
  profile,
  currentCredits = 0,
  onPaymentReported
}: CreditRechargeModalProps) {
  const [selectedPack, setSelectedPack] = useState(CREDIT_PACKS[1]); // Default Growth
  const [paymentMethod, setPaymentMethod] = useState<'pagomovil' | 'binance'>('pagomovil');
  const [reference, setReference] = useState('');
  const [paymentPhone, setPaymentPhone] = useState(() => profile?.phone || '');
  const [paymentEmail, setPaymentEmail] = useState(() => profile?.email || '');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync phone and email when profile changes
  useEffect(() => {
    if (profile?.phone && !paymentPhone) setPaymentPhone(profile.phone);
    if (profile?.email && !paymentEmail) setPaymentEmail(profile.email);
  }, [profile]);

  // Live exchange rate
  const { rate: binanceRate, calculateBs } = useBinanceUsdtRate(940.0);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const copyToClipboard = (text: string, key: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast(`✓ Copiado: ${label}`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const amountBs = calculateBs(selectedPack.priceUsd);
  const userIdentifier = profile?.email || profile?.name || 'Cliente FUTURA';
  const adminPhoneWhatsApp = '584220596313'; // FUTURA Official WhatsApp

  const handleSendToWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalPhone = (paymentPhone || profile?.phone || '').trim();
    const finalEmail = (paymentEmail || profile?.email || '').trim().toLowerCase();

    if (!reference.trim() || !finalPhone) {
      showToast('⚠️ Ingresa tu teléfono y el número de referencia');
      return;
    }

    setIsSubmitting(true);
    const methodLabel = paymentMethod === 'pagomovil' ? 'Pago Móvil (Bolívares)' : 'Binance Pay (USDT)';

    // Pre-structured WhatsApp text for FUTURA WhatsApp (+58 422-0596313)
    const waText = 
      `Hola FUTURA 👋 Vengo de la plataforma a consignar mi captura de pago para recargar créditos:\n\n` +
      `📦 *Paquete:* ${selectedPack.name} (+${selectedPack.credits} Créditos)\n` +
      `💰 *Monto:* $${selectedPack.priceUsd} USD${paymentMethod === 'pagomovil' ? ` (~Bs. ${amountBs})` : ''}\n` +
      `🏦 *Método de Pago:* ${methodLabel}\n` +
      `🔢 *Número de Referencia:* ${reference.trim()}\n` +
      `👤 *Correo:* ${finalEmail || userIdentifier}\n` +
      `📱 *Teléfono Móvil:* ${finalPhone}\n` +
      `\nAdjunto por aquí la captura de mi comprobante para la acreditación inmediata. 🚀`;

    const whatsappDirectUrl = `https://wa.me/${adminPhoneWhatsApp}?text=${encodeURIComponent(waText)}`;

    try {
      // 1. Enviar reporte al backend para registro en auditoría y soporte
      await fetch('/api/support/submit-payment-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: profile?.id || 'guest',
          userEmail: finalEmail,
          userName: profile?.name || 'Cliente',
          planId: selectedPack.id,
          planName: `${selectedPack.name} (+${selectedPack.credits} Créditos)`,
          amountUsd: selectedPack.priceUsd,
          paymentMethod: methodLabel,
          senderAccount: finalPhone,
          reference: reference.trim(),
          phone: finalPhone
        })
      }).catch(err => console.warn("Payment report log err:", err));

      if (onPaymentReported) {
        onPaymentReported({
          pack: selectedPack,
          reference: reference.trim(),
          method: paymentMethod
        });
      }

      showToast('🚀 Abriendo WhatsApp para enviar la comprobación...');
      // 2. Abrir WhatsApp directamente
      window.open(whatsappDirectUrl, '_blank');
      onClose();
    } catch (err: any) {
      console.error("Error submitting report:", err);
      // Even if API fails, open WhatsApp directly
      window.open(whatsappDirectUrl, '_blank');
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn overflow-y-auto overscroll-contain"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-xl bg-gradient-to-b from-[#0f111a] via-[#0a0b12] to-[#07080d] border border-brand-primary/40 rounded-3xl shadow-2xl p-4 sm:p-6 text-white my-auto max-h-[92vh] overflow-y-auto custom-scrollbar">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 via-brand-primary to-purple-600 p-[1.5px] shadow-lg shadow-brand-primary/20 shrink-0">
              <div className="w-full h-full bg-[#090a10] rounded-[14px] flex items-center justify-center">
                <Coins className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-display font-black text-white tracking-wide flex items-center gap-2">
                Recargar Créditos
                <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full">
                  DIRECTO
                </span>
              </h2>
              <p className="text-xs text-slate-400 font-sans">
                Activa tokens para renderizar logotipos 8K, flyers comerciales y producto personalizado.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Saldo Actual */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-3 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-brand-primary" />
            <span className="text-xs text-slate-300 font-sans">Tu saldo disponible:</span>
          </div>
          <span className="text-sm font-mono font-black text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-xl">
            🪙 {currentCredits} {currentCredits === 1 ? 'Token' : 'Tokens'}
          </span>
        </div>

        {/* Selector de Paquetes */}
        <div className="space-y-2 mb-4">
          <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider block">
            1. Selecciona tu Paquete:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {CREDIT_PACKS.map((pack) => {
              const isSelected = selectedPack.id === pack.id;
              const packBs = calculateBs(pack.priceUsd);
              return (
                <div
                  key={pack.id}
                  onClick={() => setSelectedPack(pack)}
                  className={`relative p-3 rounded-2xl border transition-all cursor-pointer text-left flex flex-col justify-between ${
                    isSelected 
                      ? 'bg-brand-primary/15 border-brand-primary shadow-lg shadow-brand-primary/20 scale-[1.02]' 
                      : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/[0.08]'
                  }`}
                >
                  {pack.badge && (
                    <span className={`text-[8px] font-mono font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-full inline-block mb-1 w-max ${
                      pack.popular ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30' : 'bg-white/10 text-slate-300'
                    }`}>
                      {pack.badge}
                    </span>
                  )}
                  <div>
                    <h3 className="text-xs font-bold text-white">{pack.name}</h3>
                    <div className="text-base font-black text-amber-400 font-mono mt-0.5">
                      +{pack.credits} <span className="text-[10px] text-slate-400 font-normal">Tokens</span>
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-white/10">
                    <div className="text-sm font-bold text-white font-mono">${pack.priceUsd} USD</div>
                    <div className="text-[10px] text-emerald-400 font-mono">~Bs. {packBs}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Métodos de Pago */}
        <div className="space-y-2 mb-4">
          <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider block">
            2. Método de Pago Oficial:
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPaymentMethod('pagomovil')}
              className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                paymentMethod === 'pagomovil'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-md shadow-emerald-500/20'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <Smartphone className="w-4 h-4 text-emerald-400" />
              <span>Pago Móvil (Bs)</span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('binance')}
              className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                paymentMethod === 'binance'
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-md shadow-amber-500/20'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <CreditCard className="w-4 h-4 text-amber-400" />
              <span>Binance Pay (USDT)</span>
            </button>
          </div>
        </div>

        {/* Coordenadas Oficiales (Copia en 1 clic) */}
        <div className="bg-[#0e101a] border border-white/10 rounded-2xl p-3.5 mb-4 space-y-2 text-xs font-sans">
          {paymentMethod === 'pagomovil' ? (
            <>
              <div className="flex items-center justify-between text-slate-300 pb-1.5 border-b border-white/5">
                <span className="text-[11px] text-slate-400">Monto exacto a transferir:</span>
                <span className="font-mono font-black text-emerald-400 text-sm">
                  Bs. {amountBs} <span className="text-[9px] text-slate-400 font-normal">(${selectedPack.priceUsd} USD)</span>
                </span>
              </div>
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Bancos Autorizados:</span>
                  <span className="font-semibold text-white">0102 BDV · 0175 BDT · 0104 BVC</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Teléfono:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-white">0412-9486239</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard('04129486239', 'tel', 'Teléfono')}
                      className="p-1 hover:text-emerald-400 transition-colors cursor-pointer"
                      title="Copiar teléfono"
                    >
                      {copiedKey === 'tel' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Cédula:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-white">V-24.829.302</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard('24829302', 'ci', 'Cédula')}
                      className="p-1 hover:text-emerald-400 transition-colors cursor-pointer"
                      title="Copiar cédula"
                    >
                      {copiedKey === 'ci' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between text-slate-300 pb-1.5 border-b border-white/5">
                <span className="text-[11px] text-slate-400">Monto exacto a transferir:</span>
                <span className="font-mono font-black text-amber-400 text-sm">
                  ${selectedPack.priceUsd}.00 USDT
                </span>
              </div>
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Binance Pay ID (Cualquier monto):</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-amber-300 text-[11px]">407858283</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard('407858283', 'binanceId', 'ID Binance Pay')}
                      className="p-1 hover:text-amber-400 transition-colors cursor-pointer"
                      title="Copiar ID de Binance Pay"
                    >
                      {copiedKey === 'binanceId' ? <Check className="w-3.5 h-3.5 text-amber-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Email Binance:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-amber-300 text-[11px]">heczaroficial@gmail.com</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard('heczaroficial@gmail.com', 'binance', 'Email Binance')}
                      className="p-1 hover:text-amber-400 transition-colors cursor-pointer"
                      title="Copiar email de Binance"
                    >
                      {copiedKey === 'binance' ? <Check className="w-3.5 h-3.5 text-amber-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 pt-1">
                  💡 Envía el monto que prefieras o el del paquete elegido directo en tu app de Binance (sin monto fijo).
                </p>
              </div>
            </>
          )}
        </div>

        {/* Formulario de Comprobante / Envío a WhatsApp */}
        <form onSubmit={handleSendToWhatsApp} className="space-y-3">
          <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider block">
            3. Reportar Pago y Enviar Comprobante al WhatsApp:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Correo (Gmail):
              </label>
              <input
                type="email"
                required
                value={paymentEmail}
                onChange={(e) => setPaymentEmail(e.target.value)}
                placeholder="tu-correo@gmail.com"
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 font-medium text-xs focus:outline-none focus:border-brand-primary"
              />
            </div>
            <div>
              <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Teléfono / WhatsApp Móvil:
              </label>
              <input
                type="tel"
                required
                value={paymentPhone}
                onChange={(e) => setPaymentPhone(e.target.value)}
                placeholder="Ej. +58 412 1234567"
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 font-mono text-xs focus:outline-none focus:border-brand-primary"
              />
            </div>
            <div>
              <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
                N° de Referencia:
              </label>
              <input
                type="text"
                required
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Referencia (4 a 8 dígitos)"
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 font-mono text-xs focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-mono font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <MessageCircle className="w-4 h-4 fill-slate-950" />
            <span>Consignar Comprobante al WhatsApp (+58 422-0596313)</span>
          </button>
        </form>

        {/* Footer Informativo */}
        <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-500 font-mono">
          <span className="flex items-center gap-1 text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Conciliación rápida vía WhatsApp
          </span>
          <span>FUTURA Creative Suite</span>
        </div>

        {/* Toast Flotante */}
        {toastMessage && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-neutral-900 border border-brand-primary/50 text-white px-3 py-1.5 rounded-full text-xs font-mono shadow-2xl flex items-center gap-2 z-50">
            <Sparkles className="w-3.5 h-3.5 text-brand-primary animate-pulse" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}
