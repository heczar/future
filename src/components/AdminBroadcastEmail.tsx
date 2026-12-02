import React, { useState } from 'react';
import { 
  Mail, 
  Send, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  FileText, 
  Phone, 
  ShieldCheck,
  Eye,
  RefreshCw
} from 'lucide-react';

interface AdminBroadcastEmailProps {
  users: any[];
  currentUserEmail?: string;
}

export default function AdminBroadcastEmail({ users, currentUserEmail }: AdminBroadcastEmailProps) {
  const [subject, setSubject] = useState('FUTURA · Comunicado Oficial de la Dirección General');
  const [message, setMessage] = useState(
    'Estimada comunidad de FUTURA:\n\nNos complace compartir con ustedes una actualización estratégica sobre el despliegue del Sistema Pentagonal de Ejecución (SPE) y las nuevas capacidades habilitadas en nuestra plataforma oficial.\n\nLe invitamos a ingresar a su cuenta en www.futura.com.ve para acceder a sus herramientas activas.\n\nReiteramos nuestro compromiso con la excelencia comercial y la soberanía tecnológica de su marca.'
  );
  const [filterAudience, setFilterAudience] = useState<'all' | 'with_credits' | 'no_credits'>('all');
  const [isSending, setIsSending] = useState(false);
  const [sendResult, setSendResult] = useState<{ total: number; sentCount: number } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filtrar destinatarios que tengan correo válido
  const validUsers = (users || []).filter(u => u.email && u.email.includes('@'));
  
  const filteredRecipients = validUsers.filter(u => {
    if (filterAudience === 'with_credits') return (u.credits || 0) > 0;
    if (filterAudience === 'no_credits') return (u.credits || 0) <= 0;
    return true;
  });

  const handleSendBroadcast = async () => {
    if (filteredRecipients.length === 0) {
      setErrorMsg('No hay destinatarios en la selección actual.');
      return;
    }

    if (!subject.trim() || !message.trim()) {
      setErrorMsg('El asunto y el mensaje son obligatorios.');
      return;
    }

    const confirmSend = window.confirm(
      `¿Está seguro de enviar este correo corporativo masivo a ${filteredRecipients.length} clientes registrados?`
    );
    if (!confirmSend) return;

    setIsSending(true);
    setErrorMsg(null);
    setSendResult(null);

    try {
      const response = await fetch('/api/admin/sendBroadcastEmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipients: filteredRecipients.map(u => ({
            email: u.email.trim().toLowerCase(),
            name: u.name || u.email.split('@')[0]
          })),
          subject: subject.trim(),
          message: message.trim()
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Error al despachar el correo masivo');
      }

      setSendResult({
        total: data.total || filteredRecipients.length,
        sentCount: data.sentCount || filteredRecipients.length
      });
    } catch (err: any) {
      console.error('Broadcast send error:', err);
      setErrorMsg(err.message || 'Error de conexión al enviar');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-surface-950/90 border border-brand-primary/30 shadow-[0_15px_40px_rgba(0,0,0,0.8)] relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-brand-primary to-purple-500"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/30 text-[10px] font-mono font-black text-brand-primary tracking-widest uppercase mb-2">
              <Mail className="w-3.5 h-3.5" />
              SISTEMA CORPORATIVO DE EMISIÓN MASIVA
            </div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight font-display">
              Difusión Institucional por Correo
            </h2>
            <p className="text-xs text-slate-400 font-sans max-w-2xl mt-1">
              Emisión oficial con membrete corporativo, líneas de atención y firma ejecutiva del CEO Héctor Salazar: 
              <span className="text-brand-primary font-bold"> "Cultiva la inteligencia para el beneficio de la humanidad."</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-black/40 border border-white/10 rounded-2xl text-right">
              <span className="text-[10px] text-slate-400 font-mono block uppercase">Audiencia Disponible</span>
              <span className="text-xl font-mono font-black text-white">{filteredRecipients.length} Clientes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Form + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Form (7 cols) */}
        <div className="lg:col-span-7 space-y-4 bg-surface-950/80 border border-white/10 p-6 rounded-3xl backdrop-blur-md">
          
          {/* Audience Filter */}
          <div>
            <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider block mb-2">
              1. Seleccionar Audiencia Objetivo
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'all', label: 'Todos los Registrados', count: validUsers.length },
                { id: 'with_credits', label: 'Con Saldo Activo', count: validUsers.filter(u => (u.credits || 0) > 0).length },
                { id: 'no_credits', label: 'Sin Créditos (0)', count: validUsers.filter(u => (u.credits || 0) <= 0).length },
              ].map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterAudience(f.id as any)}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    filterAudience === f.id
                      ? 'bg-brand-primary/20 border-brand-primary text-white shadow-lg shadow-brand-primary/10'
                      : 'bg-black/30 border-white/5 text-slate-400 hover:border-white/15'
                  }`}
                >
                  <span className="text-xs font-bold block">{f.label}</span>
                  <span className="text-[11px] font-mono text-brand-primary font-bold">{f.count} usuarios</span>
                </button>
              ))}
            </div>
          </div>

          {/* Subject Field */}
          <div>
            <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider block mb-2">
              2. Asunto Oficial del Correo
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Ej: FUTURA SPE · Notificación Oficial..."
              className="w-full px-4 py-3 bg-black/60 border border-white/15 rounded-2xl text-white font-sans text-sm focus:border-brand-primary focus:outline-none transition-all"
            />
          </div>

          {/* Message Field */}
          <div>
            <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider block mb-2">
              3. Mensaje Corporativo
            </label>
            <textarea
              rows={8}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Escriba aquí el cuerpo del comunicado institucional..."
              className="w-full px-4 py-3 bg-black/60 border border-white/15 rounded-2xl text-white font-sans text-sm leading-relaxed focus:border-brand-primary focus:outline-none transition-all"
            />
          </div>

          {/* Status and Action Button */}
          {errorMsg && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-3 text-red-400 text-xs font-mono">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {sendResult && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-400 text-xs font-mono">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <div>
                <span className="font-bold block">¡Emisión completada exitosamente!</span>
                <span>Se enviaron {sendResult.sentCount} de {sendResult.total} correos corporativos.</span>
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={isSending || filteredRecipients.length === 0}
            onClick={handleSendBroadcast}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-brand-primary via-purple-500 to-amber-500 text-surface-950 font-black text-sm uppercase tracking-wider shadow-lg shadow-brand-primary/20 hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Despachando Correos Masivos a {filteredRecipients.length} clientes...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Disparar Comunicado a {filteredRecipients.length} Clientes</span>
              </>
            )}
          </button>
        </div>

        {/* Right Column: Live Visual Preview of Email (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase tracking-widest px-2">
            <span className="flex items-center gap-2 font-bold text-white">
              <Eye className="w-3.5 h-3.5 text-brand-primary" />
              Vista Previa del Correo Oficial
            </span>
            <span>Plantilla Ejecutiva</span>
          </div>

          <div className="bg-[#05070E] border border-brand-primary/30 rounded-3xl p-5 shadow-2xl space-y-4 text-xs font-sans">
            <div className="h-1 bg-gradient-to-r from-amber-500 via-purple-500 to-brand-primary rounded-full"></div>
            
            <div className="text-center pb-2 border-b border-white/10">
              <span className="text-[9px] font-mono font-black text-amber-400 tracking-widest uppercase bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/30">
                COMUNICADO OFICIAL
              </span>
              <h4 className="text-xl font-black text-white font-display mt-1">FUTURA</h4>
              <p className="text-[10px] text-brand-primary tracking-widest uppercase font-bold">Future Marketing Consult</p>
            </div>

            <div className="space-y-2 text-slate-300">
              <p className="font-bold text-white text-sm">Estimado(a) [Nombre del Cliente]:</p>
              <p className="text-slate-400 whitespace-pre-line leading-relaxed text-[11px]">
                {message}
              </p>
            </div>

            <div className="p-3 bg-brand-primary/10 border border-brand-primary/30 rounded-xl text-center text-brand-primary font-bold text-xs">
              Acceder a Mi Cuenta en FUTURA →
            </div>

            {/* CEO Quote Signature */}
            <div className="p-3.5 bg-gradient-to-r from-purple-500/10 to-brand-primary/10 border-l-2 border-amber-500 rounded-lg">
              <p className="text-[10px] italic text-slate-200 leading-relaxed mb-2">
                "La tecnología no es un fin en sí misma, sino el catalizador del potencial humano. En FUTURA creemos firmemente en el poder de la innovación con propósito: <strong className="text-white">cultiva la inteligencia para el beneficio de la humanidad.</strong>"
              </p>
              <p className="text-[11px] font-black text-amber-400 uppercase tracking-wider">Héctor Salazar</p>
              <p className="text-[9px] text-slate-400 font-mono">CEO · Future Marketing Consult / FUTURA</p>
            </div>

            {/* Contact Footer */}
            <div className="pt-2 border-t border-white/10 text-[9px] text-slate-500 font-mono space-y-1">
              <div>📱 WhatsApp: +58 0412-9486239 / +58 0422-0596313</div>
              <div>📸 Instagram: @futuremarketingconsult | 🌐 www.futura.com.ve</div>
              <div>📍 Sede Oficial Masterclass: TS FOOD · Barcelona, Edo. Anzoátegui</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
