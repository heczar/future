import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Copy, Check, ExternalLink, X, Send, Sparkles, MessageSquare } from 'lucide-react';

interface EmailComposerModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSubject?: string;
  defaultCategory?: string;
}

export default function EmailComposerModal({ 
  isOpen, 
  onClose, 
  defaultSubject = 'Consulta de Soporte - Plataforma FUTURA',
  defaultCategory = 'Soporte General'
}: EmailComposerModalProps) {
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const targetEmail = 'futuremarketingconsult@gmail.com';

  if (!isOpen) return null;

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(targetEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getGmailUrl = () => {
    const encodedSubject = encodeURIComponent(subject || 'Consulta FUTURA');
    const encodedBody = encodeURIComponent(message ? `${message}\n\n---\nEnviado desde la plataforma FUTURA` : 'Hola equipo de Future Marketing Consult,\n\n');
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${targetEmail}&su=${encodedSubject}&body=${encodedBody}`;
  };

  const getMailtoUrl = () => {
    const encodedSubject = encodeURIComponent(subject || 'Consulta FUTURA');
    const encodedBody = encodeURIComponent(message || '');
    return `mailto:${targetEmail}?subject=${encodedSubject}&body=${encodedBody}`;
  };

  const handleOpenGmail = () => {
    window.open(getGmailUrl(), '_blank', 'noopener,noreferrer');
  };

  const handleOpenMailto = () => {
    window.location.href = getMailtoUrl();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg bg-surface-950/95 border border-white/15 rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col z-10 text-left"
        >
          {/* Header */}
          <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-brand-primary/20 border border-brand-primary/30 flex items-center justify-center text-brand-primary">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-tight font-display">
                  Escribir a Soporte Oficial
                </h3>
                <p className="text-[11px] text-slate-400 font-mono">
                  Future Marketing Consult • FUTURA
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5">
            {/* Email Address Bar with Copy Action */}
            <div className="p-3.5 bg-black/50 border border-white/10 rounded-2xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <span className="text-slate-400 text-xs font-mono">Para:</span>
                <span className="text-white text-xs font-mono font-bold truncate select-all">
                  {targetEmail}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white text-xs font-mono flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-bold">¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Composer Fields */}
            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Asunto del Mensaje
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Ej: Consulta sobre logotipos / Facturación..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-brand-primary/50 transition-all font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Mensaje o Consulta (Opcional)
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  placeholder="Describe brevemente en qué podemos ayudarte..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-primary/50 transition-all resize-none custom-scrollbar"
                />
              </div>
            </div>

            {/* Launch Buttons */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleOpenGmail}
                className="w-full py-3 px-4 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-mono text-xs font-black uppercase tracking-wider rounded-xl shadow-lg flex items-center justify-center gap-2.5 transition-all cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                Abrir y Enviar Directo en Gmail
              </button>

              <button
                type="button"
                onClick={handleOpenMailto}
                className="w-full py-2.5 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white font-mono text-xs font-medium rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                Abrir en App de Correo del Dispositivo (Outlook / Mail)
              </button>
            </div>
          </div>

          {/* Footer Note */}
          <div className="px-6 py-4 bg-black/40 border-t border-white/5 text-[10px] text-slate-500 text-center font-mono">
            Tiempo promedio de respuesta oficial: Menos de 24 horas hábiles.
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
