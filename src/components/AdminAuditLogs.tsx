/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Search, 
  Filter, 
  Clock, 
  User, 
  Crown, 
  Coins, 
  DollarSign, 
  Headphones, 
  Trash2, 
  Download, 
  RefreshCw, 
  Eye, 
  X, 
  FileText, 
  CheckCircle2, 
  AlertCircle,
  Activity,
  Calendar,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { AuditLogEntry, AuditActionType, getLocalAuditLogs } from '../services/auditLogger';
import { cn } from '../lib/utils';

export default function AdminAuditLogs() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAction, setFilterAction] = useState<string>('all');
  const [filterOperator, setFilterOperator] = useState<string>('all');
  const [selectedDetailLog, setSelectedDetailLog] = useState<AuditLogEntry | null>(null);

  // Real-time Firestore sync with LocalStorage buffer merge
  useEffect(() => {
    let isMounted = true;
    const local = getLocalAuditLogs();
    if (local.length > 0) {
      setLogs(local);
      setLoading(false);
    }

    try {
      const q = query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(200));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const firestoreList: AuditLogEntry[] = [];
        snapshot.forEach((docSnap) => {
          firestoreList.push({ id: docSnap.id, ...docSnap.data() } as AuditLogEntry);
        });

        if (isMounted) {
          // Merge Firestore with local buffer to guarantee 0 loss
          const map = new Map<string, AuditLogEntry>();
          for (const item of local) {
            const key = item.id || `${item.timestamp}_${item.operatorEmail}_${item.actionType}`;
            map.set(key, item);
          }
          for (const item of firestoreList) {
            const key = item.id || `${item.timestamp}_${item.operatorEmail}_${item.actionType}`;
            map.set(key, item);
          }

          const merged = Array.from(map.values());
          merged.sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
          setLogs(merged);
          setLoading(false);
        }
      }, (err) => {
        console.warn("[AUDIT LOGS] Firestore listener warning (using local audit storage):", err);
        if (isMounted) setLoading(false);
      });

      return () => {
        isMounted = false;
        unsubscribe();
      };
    } catch (e) {
      setLoading(false);
    }
  }, []);

  // Unique operators list for filtering
  const uniqueOperators = Array.from(
    new Set(logs.map((l) => l.operatorEmail).filter(Boolean))
  );

  // Filtered logs
  const filteredLogs = logs.filter((log) => {
    // Action filter
    if (filterAction !== 'all' && log.actionType !== filterAction) {
      return false;
    }
    // Operator filter
    if (filterOperator !== 'all' && log.operatorEmail !== filterOperator) {
      return false;
    }
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const op = (log.operatorEmail || '').toLowerCase();
      const opName = (log.operatorName || '').toLowerCase();
      const desc = (log.description || '').toLowerCase();
      const targetUser = (log.targetUserName || '').toLowerCase();
      const targetEmail = (log.targetUserEmail || '').toLowerCase();
      const ref = (log.metadata?.reference || '').toLowerCase();
      return (
        op.includes(q) ||
        opName.includes(q) ||
        desc.includes(q) ||
        targetUser.includes(q) ||
        targetEmail.includes(q) ||
        ref.includes(q)
      );
    }
    return true;
  });

  // KPI Calculations
  const totalOperations = logs.length;
  const membershipActivations = logs.filter((l) => l.actionType === 'MEMBERSHIP_ACTIVATION').length;
  const paymentApprovals = logs.filter((l) => l.actionType === 'PAYMENT_APPROVAL').length;
  const totalCreditsGranted = logs.reduce((acc, l) => acc + (Number(l.metadata?.creditsAdded) || 0), 0);

  // Action badge helpers
  const getActionBadge = (type: AuditActionType) => {
    switch (type) {
      case 'MEMBERSHIP_ACTIVATION':
        return {
          label: 'ACTIVACIÓN MEMBRESÍA',
          icon: Crown,
          className: 'bg-amber-400/10 text-amber-400 border-amber-400/20'
        };
      case 'CREDITS_RECHARGE':
        return {
          label: 'RECARGA CRÉDITOS',
          icon: Coins,
          className: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20'
        };
      case 'PAYMENT_APPROVAL':
        return {
          label: 'PAGO APROBADO',
          icon: DollarSign,
          className: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20'
        };
      case 'PAYMENT_REJECTION':
        return {
          label: 'PAGO RECHAZADO',
          icon: AlertCircle,
          className: 'bg-rose-400/10 text-rose-400 border-rose-400/20'
        };
      case 'USER_PROFILE_EDIT':
        return {
          label: 'EDICIÓN DE PERFIL',
          icon: User,
          className: 'bg-cyan-400/10 text-cyan-400 border-cyan-400/20'
        };
      case 'USER_ACCOUNT_DELETE':
        return {
          label: 'CUENTA ELIMINADA',
          icon: Trash2,
          className: 'bg-red-500/15 text-red-400 border-red-500/30'
        };
      case 'SUPPORT_TICKET_REPLY':
        return {
          label: 'RESPUESTA SOPORTE',
          icon: Headphones,
          className: 'bg-purple-400/10 text-purple-400 border-purple-400/20'
        };
      case 'SUPPORT_TICKET_STATUS_CHANGE':
        return {
          label: 'ESTADO SOPORTE',
          icon: Activity,
          className: 'bg-blue-400/10 text-blue-400 border-blue-400/20'
        };
      default:
        return {
          label: 'AJUSTE OPERATIVO',
          icon: Activity,
          className: 'bg-white/5 text-slate-400 border-white/10'
        };
    }
  };

  // Export audit logs as JSON file
  const handleExportJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `futura_auditoria_operadores_${new Date().toISOString().substring(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 text-left max-w-7xl mx-auto animate-enter">
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-[2.5rem] border border-brand-primary/20 bg-gradient-to-br from-brand-primary/[0.06] via-surface-950/80 to-transparent relative overflow-hidden shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-primary/20 to-purple-500/10 border border-brand-primary/30 flex items-center justify-center text-brand-primary shadow-xl shadow-brand-primary/10 shrink-0">
              <ShieldCheck className="w-7 h-7 text-brand-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-display">
                  Auditoría y Control de Operaciones de Autorizados
                </h2>
                <span className="px-2.5 py-0.5 bg-brand-primary/15 border border-brand-primary/30 text-brand-primary text-[9px] font-mono uppercase font-black tracking-widest rounded-full">
                  PANEL EXCLUSIVO DE DUEÑO
                </span>
              </div>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                Supervisión en tiempo real de todas las ventas, activaciones de membresías, recargas de créditos y respuestas de soporte realizadas por agentes y operadores.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportJson}
            disabled={logs.length === 0}
            className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 disabled:opacity-40"
          >
            <Download className="w-4 h-4 text-brand-primary" />
            <span>Descargar Informe JSON</span>
          </button>
        </div>

        {/* Real-time KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-4 border-t border-white/5">
          <div className="p-3.5 bg-black/40 border border-white/5 rounded-2xl">
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">Total Acciones Registradas</span>
            <span className="text-xl font-mono font-black text-white">{totalOperations}</span>
          </div>

          <div className="p-3.5 bg-black/40 border border-white/5 rounded-2xl">
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">Membresías Activadas</span>
            <span className="text-xl font-mono font-black text-amber-400">{membershipActivations}</span>
          </div>

          <div className="p-3.5 bg-black/40 border border-white/5 rounded-2xl">
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">Pagos Validados</span>
            <span className="text-xl font-mono font-black text-emerald-400">{paymentApprovals}</span>
          </div>

          <div className="p-3.5 bg-black/40 border border-white/5 rounded-2xl">
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">Créditos Otorgados</span>
            <span className="text-xl font-mono font-black text-purple-400">+{totalCreditsGranted} pts</span>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-white/10 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por operador, cliente, referencia o detalle..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-black/60 border border-white/10 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white outline-none focus:border-brand-primary"
          />
        </div>

        {/* Action filter */}
        <select
          value={filterAction}
          onChange={(e) => setFilterAction(e.target.value)}
          className="w-full md:w-56 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-primary cursor-pointer font-mono"
        >
          <option value="all">Todas las Acciones</option>
          <option value="MEMBERSHIP_ACTIVATION">Membresías Activadas</option>
          <option value="CREDITS_RECHARGE">Recargas de Créditos</option>
          <option value="PAYMENT_APPROVAL">Pagos Aprobados</option>
          <option value="PAYMENT_REJECTION">Pagos Rechazados</option>
          <option value="USER_PROFILE_EDIT">Edición de Perfiles</option>
          <option value="USER_ACCOUNT_DELETE">Cuentas Eliminadas</option>
          <option value="SUPPORT_TICKET_REPLY">Soporte al Cliente</option>
        </select>

        {/* Operator filter */}
        <select
          value={filterOperator}
          onChange={(e) => setFilterOperator(e.target.value)}
          className="w-full md:w-56 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-primary cursor-pointer font-mono"
        >
          <option value="all">Todos los Operadores</option>
          {uniqueOperators.map((op) => (
            <option key={op} value={op}>{op}</option>
          ))}
        </select>
      </div>

      {/* Audit Log Table / Feed */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <h3 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-4 h-4 text-brand-primary" />
            <span>Historial Cronológico de Operaciones ({filteredLogs.length} eventos)</span>
          </h3>
        </div>

        {loading ? (
          <div className="py-16 text-center text-xs text-slate-500 font-mono">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-brand-primary" />
            Sincronizando registros de auditoría...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="py-16 text-center text-slate-500 font-mono text-xs space-y-2">
            <FileText className="w-8 h-8 text-slate-600 mx-auto" />
            <p>No se encontraron registros de auditoría con los filtros aplicados.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredLogs.map((log, idx) => {
              const badge = getActionBadge(log.actionType);
              const BadgeIcon = badge.icon;
              const isOwner = log.operatorEmail === 'heczaroficial@gmail.com';

              return (
                <div
                  key={log.id || `audit_${idx}`}
                  className="p-4 bg-[#0d1017] hover:bg-[#121620] border border-white/5 hover:border-brand-primary/30 rounded-2xl transition-all text-left flex flex-col md:flex-row md:items-center justify-between gap-3 group"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase border flex items-center gap-1",
                        badge.className
                      )}>
                        <BadgeIcon className="w-3 h-3" />
                        <span>{badge.label}</span>
                      </span>

                      <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        {new Date(log.timestamp).toLocaleString()}
                      </span>

                      {/* Operator badge */}
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase",
                        isOwner ? "bg-amber-500/15 text-amber-300 border border-amber-500/30" : "bg-cyan-500/10 text-cyan-300 border border-cyan-500/20"
                      )}>
                        Operador: {log.operatorName || log.operatorEmail}
                      </span>
                    </div>

                    <p className="text-xs text-white font-sans leading-relaxed">
                      {log.description}
                    </p>

                    {/* Target user info */}
                    {(log.targetUserName || log.targetUserEmail) && (
                      <p className="text-[10px] font-mono text-slate-400">
                        Cliente afectado: <strong className="text-slate-200">{log.targetUserName || log.targetUserEmail}</strong>
                        {log.metadata?.reference && (
                          <span> • Ref: <strong className="text-brand-primary">{log.metadata.reference}</strong></span>
                        )}
                        {log.metadata?.amountUsd && (
                          <span> • Monto: <strong className="text-emerald-400">${log.metadata.amountUsd}</strong></span>
                        )}
                      </p>
                    )}
                  </div>

                  {/* Details Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedDetailLog(log)}
                    className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl text-[10px] font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1 shrink-0 self-end md:self-center"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Ver Metadatos</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal de Metadatos Detallados */}
      {selectedDetailLog && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0e111a] border border-brand-primary/30 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-left animate-enter">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-brand-primary" />
                <h3 className="text-sm font-bold text-white font-mono uppercase">Detalles del Evento de Auditoría</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetailLog(null)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="p-3 bg-black/50 border border-white/5 rounded-xl space-y-1">
                <p className="text-slate-400"><strong>Fecha y Hora:</strong> {new Date(selectedDetailLog.timestamp).toLocaleString()}</p>
                <p className="text-slate-400"><strong>Operador:</strong> {selectedDetailLog.operatorName} ({selectedDetailLog.operatorEmail})</p>
                <p className="text-slate-400"><strong>Rol:</strong> {selectedDetailLog.operatorRole}</p>
                <p className="text-slate-400"><strong>Acción:</strong> {selectedDetailLog.actionType}</p>
                {selectedDetailLog.targetUserEmail && (
                  <p className="text-slate-400"><strong>Cliente:</strong> {selectedDetailLog.targetUserName || ''} ({selectedDetailLog.targetUserEmail})</p>
                )}
              </div>

              <div>
                <label className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">Metadatos del Payload (JSON):</label>
                <pre className="bg-black/70 border border-white/10 p-3 rounded-xl text-[10px] text-emerald-400 overflow-x-auto max-h-48 scrollbar-thin">
                  {JSON.stringify(selectedDetailLog.metadata || {}, null, 2)}
                </pre>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedDetailLog(null)}
              className="w-full py-2.5 bg-brand-primary text-surface-950 font-bold rounded-xl text-xs font-mono cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
