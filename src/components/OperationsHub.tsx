/**
 * OperationsHub — Unified Operations Console for FUTURA
 * Replaces AdminPanel.tsx and SalesAgentPortal.tsx with a single role-based hub.
 * Master sees all 5 tabs; Vendors see dashboard (filtered), clients (their portfolio), finances (commissions).
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from './AuthWrapper';
import { db } from '../lib/firebase';
import {
  collection, onSnapshot, doc, updateDoc, setDoc, deleteDoc,
  serverTimestamp, query, orderBy, getDocs
} from 'firebase/firestore';
import { cn } from '../lib/utils';
import { logOperatorAction } from '../services/auditLogger';
import { getLimits } from '../services/consumptionTracker';
import AdminSupportConsole from './AdminSupportConsole';
import AdminAuditLogs from './AdminAuditLogs';
import AdminFinancialLedger from './AdminFinancialLedger';
import { UserProfile } from '../types';
import {
  LayoutDashboard, Users, HandshakeIcon, DollarSign, Settings,
  Search, Crown, Zap, TrendingUp, Clock, CheckCircle2, X, Plus,
  ShieldCheck, Trash2, RefreshCw, ChevronDown, ChevronUp,
  CreditCard, Smartphone, Building2, Banknote, Send, AlertTriangle,
  Target, Award, BarChart3, UserPlus, ArrowUpRight, Sparkles,
  Eye, Lock, Headphones, FileText, AlertOctagon, Check, Coins,
  MessageSquare, UserCheck
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface OperationsHubProps {
  profile: UserProfile;
  onUpdateProfile?: (p: any) => void;
  learnedProtocols?: string[];
  evolution?: number;
}

type ActiveTab = 'dashboard' | 'clients' | 'vendors' | 'finances' | 'system';
type SystemSubSection = 'reset' | 'support' | 'audit';

const planColors: Record<string, string> = {
  free:   'bg-slate-500/20 text-slate-300 border-slate-500/30',
  pilot:  'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  pro:    'bg-amber-500/20 text-amber-300 border-amber-500/30',
  agency: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
};

const planCredits: Record<string, number> = {
  free: 3, pilot: 25, pro: 70, agency: 150
};

const planPrices: Record<string, number> = {
  pilot: 10, pro: 22, agency: 45
};

// ─── Helper ──────────────────────────────────────────────────────────────────

function fmtDate(isoStr?: string | null): string {
  if (!isoStr) return '—';
  try {
    return new Date(isoStr).toLocaleDateString('es-VE', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return '—';
  }
}

function getRemainingDays(expiresAt?: string | null): string {
  if (!expiresAt) return '—';
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return '⚠ Expirado';
  const days = Math.ceil(diff / 86400000);
  return `${days}d restantes`;
}

function autoVendorCode(existingCodes: string[]): string {
  let num = existingCodes.length + 1;
  let code = `AGT-${String(num).padStart(3, '0')}`;
  while (existingCodes.includes(code)) {
    num++;
    code = `AGT-${String(num).padStart(3, '0')}`;
  }
  return code;
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function OperationsHub({ profile, onUpdateProfile, learnedProtocols, evolution }: OperationsHubProps) {
  const { user } = useAuth();
  const isMaster = user?.email?.toLowerCase() === 'heczaroficial@gmail.com';
  const isVendor = !isMaster && (
    profile?.hasSalesAgentAccess === true ||
    profile?.hasCrmAccess === true ||
    profile?.roles?.includes('Agente de Ventas')
  );

  // ── Global state ──────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const triggerToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToastMsg(msg);
    setToastType(type);
    setTimeout(() => setToastMsg(''), 4500);
  }, []);

  // ── Firestore real-time sync ──────────────────────────────────────────────
  useEffect(() => {
    setLoadingUsers(true);
    const q = query(collection(db, 'users'));
    const unsub = onSnapshot(q, (snap) => {
      setAllUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoadingUsers(false);
    }, (err) => {
      console.warn('[OperationsHub] Firestore sync error:', err.message);
      setLoadingUsers(false);
    });
    return () => unsub();
  }, []);

  // ── Filtered views ────────────────────────────────────────────────────────
  const visibleUsers = isMaster
    ? allUsers
    : allUsers.filter(u => u.assignedVendorCode === (profile as any).vendorCode);

  const allVendors = allUsers.filter(u => u.isVendor === true);

  const pendingPayments = allUsers.filter(
    u => u.pagoMovilRequest && u.pagoMovilRequest.status === 'pending'
  );

  // ── KPIs ─────────────────────────────────────────────────────────────────
  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  const kpiTotalUsers = allUsers.length;
  const kpiActiveUsers = allUsers.filter(u => u.isPremium === true).length;
  const kpiPendingPayments = pendingPayments.length;

  const kpiMonthlyRevenue = allUsers.reduce((sum, u) => {
    const sale = u.lastSaleRecorded;
    if (!sale || !sale.timestamp) return sum;
    const saleTime = new Date(sale.timestamp).getTime();
    if (saleTime < thisMonthStart) return sum;
    if (!isMaster && sale.agentEmail !== profile.email) return sum;
    return sum + (parseFloat(sale.amountUsd) || 0);
  }, 0);

  const kpiMySales = !isMaster ? allUsers.filter(u => {
    const sale = u.lastSaleRecorded;
    return sale && sale.agentEmail === profile.email && new Date(sale.timestamp).getTime() >= thisMonthStart;
  }).length : 0;

  // ── Tab guard ─────────────────────────────────────────────────────────────
  const allowedTabs: ActiveTab[] = isMaster
    ? ['dashboard', 'clients', 'vendors', 'finances', 'system']
    : ['dashboard', 'clients', 'finances'];

  const safeSetTab = (t: ActiveTab) => {
    if (allowedTabs.includes(t)) setActiveTab(t);
  };

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="glass-panel p-5 sm:p-6 rounded-[2rem] border border-white/10 bg-gradient-to-br from-brand-primary/[0.06] via-surface-950/70 to-transparent relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-primary/20 to-purple-500/10 border border-brand-primary/30 flex items-center justify-center shadow-xl shadow-brand-primary/10 shrink-0">
              {isMaster ? <ShieldCheck className="w-6 h-6 text-brand-primary" /> : <UserCheck className="w-6 h-6 text-cyan-400" />}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold text-white font-display tracking-tight">
                  Consola de Operaciones
                </h2>
                <span className={cn(
                  "px-2 py-0.5 rounded-full text-[9px] font-mono font-black uppercase tracking-widest border",
                  isMaster
                    ? "bg-rose-500/20 border-rose-500/30 text-rose-300"
                    : "bg-cyan-500/20 border-cyan-500/30 text-cyan-300"
                )}>
                  {isMaster ? 'MASTER ADMIN' : 'AGENTE DE VENTAS'}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                {isMaster
                  ? 'Control total del sistema — usuarios, vendedores, finanzas y configuración.'
                  : `Portal de ventas — ${profile.name || profile.email || 'Agente'} · Código: ${(profile as any).vendorCode || '—'}`}
              </p>
            </div>
          </div>

          {/* KPI Quick badges */}
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            {kpiPendingPayments > 0 && (
              <button
                type="button"
                onClick={() => safeSetTab('clients')}
                className="px-3 py-1.5 bg-rose-500/20 border border-rose-500/40 rounded-xl flex items-center gap-1.5 cursor-pointer hover:bg-rose-500/30 transition-all"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                <span className="text-xs font-mono font-bold text-rose-300">{kpiPendingPayments} pagos pendientes</span>
              </button>
            )}
            <div className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <span className="text-[9px] font-mono text-slate-400 block">Ingresos este mes</span>
              <span className="text-sm font-mono font-black text-emerald-400">${kpiMonthlyRevenue.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Tab navigation */}
        <div className="flex items-center gap-2 mt-5 pt-4 border-t border-white/5 flex-wrap">
          {([
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'clients',   label: 'Clientes',  icon: Users },
            ...(isMaster ? [
              { id: 'vendors',  label: 'Vendedores', icon: HandshakeIcon },
            ] : []),
            { id: 'finances',  label: 'Finanzas',  icon: DollarSign },
            ...(isMaster ? [
              { id: 'system',   label: 'Sistema',   icon: Settings },
            ] : []),
          ] as { id: ActiveTab; label: string; icon: React.ElementType }[]).map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => safeSetTab(tab.id)}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer relative",
                activeTab === tab.id
                  ? "bg-brand-primary text-surface-950 shadow-md shadow-brand-primary/20"
                  : "bg-white/5 text-slate-400 hover:text-white hover:bg-white/10"
              )}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
              {tab.id === 'clients' && kpiPendingPayments > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {kpiPendingPayments}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ── Toast ──────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={cn(
              "p-4 rounded-2xl flex items-center justify-between gap-3 border",
              toastType === 'error'
                ? "bg-red-950/70 border-red-500/40 text-red-200"
                : "bg-emerald-950/70 border-emerald-500/40 text-emerald-200"
            )}
          >
            <div className="flex items-center gap-2.5">
              {toastType === 'error'
                ? <AlertOctagon className="w-4 h-4 text-red-400 shrink-0" />
                : <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
              <p className="text-xs font-mono font-bold text-white">{toastMsg}</p>
            </div>
            <button type="button" onClick={() => setToastMsg('')} className="p-1 text-slate-400 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Tab content ────────────────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
        >
          {activeTab === 'dashboard' && (
            <DashboardTab
              isMaster={isMaster}
              isVendor={isVendor}
              profile={profile}
              allUsers={allUsers}
              loadingUsers={loadingUsers}
              kpiTotalUsers={kpiTotalUsers}
              kpiActiveUsers={kpiActiveUsers}
              kpiPendingPayments={kpiPendingPayments}
              kpiMonthlyRevenue={kpiMonthlyRevenue}
              kpiMySales={kpiMySales}
              onQuickAction={safeSetTab}
            />
          )}

          {activeTab === 'clients' && (
            <ClientsTab
              isMaster={isMaster}
              isVendor={isVendor}
              profile={profile}
              visibleUsers={visibleUsers}
              allUsers={allUsers}
              loadingUsers={loadingUsers}
              user={user}
              triggerToast={triggerToast}
            />
          )}

          {activeTab === 'vendors' && isMaster && (
            <VendorsTab
              allUsers={allUsers}
              allVendors={allVendors}
              user={user}
              triggerToast={triggerToast}
            />
          )}

          {activeTab === 'finances' && (
            <FinancesTab
              isMaster={isMaster}
              profile={profile}
              allUsers={allUsers}
              allVendors={allVendors}
              thisMonthStart={thisMonthStart}
              triggerToast={triggerToast}
            />
          )}

          {activeTab === 'system' && isMaster && (
            <SystemTab
              user={user}
              triggerToast={triggerToast}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TAB 1 — DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════

interface DashboardTabProps {
  isMaster: boolean;
  isVendor: boolean;
  profile: UserProfile;
  allUsers: any[];
  loadingUsers: boolean;
  kpiTotalUsers: number;
  kpiActiveUsers: number;
  kpiPendingPayments: number;
  kpiMonthlyRevenue: number;
  kpiMySales: number;
  onQuickAction: (tab: ActiveTab) => void;
}

function DashboardTab({
  isMaster, isVendor, profile, allUsers, loadingUsers,
  kpiTotalUsers, kpiActiveUsers, kpiPendingPayments,
  kpiMonthlyRevenue, kpiMySales, onQuickAction
}: DashboardTabProps) {

  const vendorStats = (profile as any).vendorStats;

  const kpis = isMaster ? [
    {
      label: 'Total Usuarios',
      value: kpiTotalUsers,
      icon: Users,
      color: 'text-sky-400',
      bg: 'from-sky-500/10',
      border: 'border-sky-500/20',
    },
    {
      label: 'Usuarios Activos',
      value: kpiActiveUsers,
      icon: Crown,
      color: 'text-amber-400',
      bg: 'from-amber-500/10',
      border: 'border-amber-500/20',
    },
    {
      label: 'Pagos Pendientes',
      value: kpiPendingPayments,
      icon: Clock,
      color: kpiPendingPayments > 0 ? 'text-rose-400' : 'text-slate-400',
      bg: kpiPendingPayments > 0 ? 'from-rose-500/10' : 'from-white/5',
      border: kpiPendingPayments > 0 ? 'border-rose-500/30' : 'border-white/10',
      badge: kpiPendingPayments > 0,
    },
    {
      label: 'Ingresos del Mes',
      value: `$${kpiMonthlyRevenue.toFixed(2)}`,
      icon: TrendingUp,
      color: 'text-emerald-400',
      bg: 'from-emerald-500/10',
      border: 'border-emerald-500/20',
    },
  ] : [
    {
      label: 'Mis Ventas este Mes',
      value: kpiMySales,
      icon: BarChart3,
      color: 'text-sky-400',
      bg: 'from-sky-500/10',
      border: 'border-sky-500/20',
    },
    {
      label: 'Ingresos Generados',
      value: `$${kpiMonthlyRevenue.toFixed(2)}`,
      icon: TrendingUp,
      color: 'text-emerald-400',
      bg: 'from-emerald-500/10',
      border: 'border-emerald-500/20',
    },
    {
      label: 'Comisión Pendiente',
      value: `$${(vendorStats?.commissionPending || 0).toFixed(2)}`,
      icon: Coins,
      color: 'text-amber-400',
      bg: 'from-amber-500/10',
      border: 'border-amber-500/20',
    },
    {
      label: 'Clientes en Cartera',
      value: allUsers.filter(u => u.assignedVendorCode === (profile as any).vendorCode).length,
      icon: Users,
      color: 'text-purple-400',
      bg: 'from-purple-500/10',
      border: 'border-purple-500/20',
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className={cn(
              "glass-panel p-5 rounded-2xl border bg-gradient-to-br to-transparent relative overflow-hidden",
              k.bg, k.border
            )}
          >
            {(k as any).badge && (
              <span className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
            )}
            <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center mb-3 bg-white/5 border border-white/10", k.color)}>
              <k.icon className="w-4 h-4" />
            </div>
            <p className="text-2xl font-mono font-black text-white">
              {loadingUsers ? '...' : k.value}
            </p>
            <p className="text-[10px] font-mono text-slate-400 mt-0.5 uppercase tracking-wide">{k.label}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="glass-panel p-5 rounded-2xl border border-white/10">
        <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Zap className="w-4 h-4 text-brand-primary" />
          Acciones Rápidas
        </h3>
        <div className="flex flex-wrap gap-2">
          {[
            { label: '+ Activar Plan Cliente', tab: 'clients' as ActiveTab, color: 'bg-brand-primary/15 text-brand-primary border-brand-primary/30 hover:bg-brand-primary/25' },
            { label: '✓ Validar Pagos', tab: 'clients' as ActiveTab, color: kpiPendingPayments > 0 ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30' : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10' },
            { label: '📊 Ver Finanzas', tab: 'finances' as ActiveTab, color: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20 hover:bg-emerald-500/20' },
            ...(isMaster ? [
              { label: '👥 Gestionar Vendedores', tab: 'vendors' as ActiveTab, color: 'bg-purple-500/10 text-purple-300 border-purple-500/20 hover:bg-purple-500/20' },
              { label: '⚙ Sistema', tab: 'system' as ActiveTab, color: 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10' },
            ] : []),
          ].map(a => (
            <button
              key={a.label}
              type="button"
              onClick={() => onQuickAction(a.tab)}
              className={cn("px-4 py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer", a.color)}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recent Activity - last 5 sales */}
      <div className="glass-panel p-5 rounded-2xl border border-white/10">
        <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-brand-primary" />
          Ventas Recientes
        </h3>
        {loadingUsers ? (
          <div className="py-8 text-center text-xs text-slate-500 font-mono flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-brand-primary" /> Cargando...
          </div>
        ) : (
          <div className="space-y-2">
            {allUsers
              .filter(u => u.lastSaleRecorded && u.lastSaleRecorded.timestamp)
              .filter(u => isMaster || u.lastSaleRecorded?.agentEmail === profile.email)
              .sort((a, b) => new Date(b.lastSaleRecorded.timestamp).getTime() - new Date(a.lastSaleRecorded.timestamp).getTime())
              .slice(0, 6)
              .map(u => {
                const s = u.lastSaleRecorded;
                return (
                  <div key={u.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-transparent hover:border-white/10 transition-all">
                    <div className="w-8 h-8 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary font-bold text-xs shrink-0">
                      {(u.name || u.email || '?')[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-white truncate">{u.name || u.email}</p>
                      <p className="text-[10px] font-mono text-slate-400">
                        {fmtDate(s.timestamp)} · Plan <span className="text-brand-primary font-bold">{(s.plan || '').toUpperCase()}</span>
                        {isMaster && s.agentEmail && <> · Agente: <span className="text-slate-300">{s.agentEmail}</span></>}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-mono font-black text-emerald-400">${parseFloat(s.amountUsd || '0').toFixed(2)}</p>
                      <p className="text-[9px] font-mono text-slate-500">{s.paymentMethod || '—'}</p>
                    </div>
                  </div>
                );
              })}
            {allUsers.filter(u => u.lastSaleRecorded).length === 0 && (
              <p className="py-8 text-center text-xs text-slate-500 font-mono">No hay ventas registradas aún.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TAB 2 — CLIENTS CRM
// ═══════════════════════════════════════════════════════════════════════════

interface ClientsTabProps {
  isMaster: boolean;
  isVendor: boolean;
  profile: UserProfile;
  visibleUsers: any[];
  allUsers: any[];
  loadingUsers: boolean;
  user: any;
  triggerToast: (msg: string, type?: 'success' | 'error') => void;
}

function ClientsTab({ isMaster, isVendor, profile, visibleUsers, allUsers, loadingUsers, user, triggerToast }: ClientsTabProps) {
  const [search, setSearch] = useState('');
  const [expandedPlanUserId, setExpandedPlanUserId] = useState<string | null>(null);
  const [paymentModalUser, setPaymentModalUser] = useState<any | null>(null);
  const [editModalUser, setEditModalUser] = useState<any | null>(null);

  // Plan activation form state
  const [selectedPlan, setSelectedPlan] = useState<'pilot' | 'pro' | 'agency'>('pro');
  const [planMonths, setPlanMonths] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<string>('pago_movil');
  const [paymentRefCode, setPaymentRefCode] = useState('');
  const [paymentAmountUsd, setPaymentAmountUsd] = useState('');
  const [paymentAmountBs, setPaymentAmountBs] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Edit form state
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPlan, setEditPlan] = useState('free');
  const [editCredits, setEditCredits] = useState(10);
  const [editImagesLimit, setEditImagesLimit] = useState(3);
  const [editIsPremium, setEditIsPremium] = useState(false);
  const [editSalesAccess, setEditSalesAccess] = useState(false);
  const [editMonths, setEditMonths] = useState(1);
  const [editExpiresAt, setEditExpiresAt] = useState('');

  const filtered = visibleUsers.filter(u => {
    const q = search.toLowerCase();
    if (!q) return true;
    return (u.name || '').toLowerCase().includes(q) ||
           (u.email || '').toLowerCase().includes(q) ||
           (u.id || '').toLowerCase().includes(q);
  });

  const openEditModal = (u: any) => {
    setEditModalUser(u);
    setEditName(u.name || '');
    setEditEmail(u.email || '');
    const plan = u.activePlan || (u.isPremium ? 'pro' : 'free');
    setEditPlan(plan);
    setEditCredits(u.credits ?? planCredits[plan] ?? 10);
    setEditImagesLimit(u.apiConsumption?.monthlyImagesLimit ?? planCredits[plan] ?? 3);
    setEditIsPremium(!!u.isPremium || plan !== 'free');
    setEditSalesAccess(!!(u.hasSalesAgentAccess || u.hasCrmAccess || u.roles?.includes('Agente de Ventas')));
    setEditMonths(u.membershipMonths ?? 1);
    const defExp = new Date(); defExp.setMonth(defExp.getMonth() + 1);
    setEditExpiresAt((u.membershipExpiresAt || defExp.toISOString()).substring(0, 10));
  };

  const handleAssignPlanAndCredits = async (targetUser: any) => {
    if (!targetUser.id) return;
    setIsProcessing(true);
    try {
      const imageLimit = planCredits[selectedPlan] || 70;
      const planTierLimits = getLimits(selectedPlan);
      const isPremium = (selectedPlan as string) !== 'free';
      const expireDate = new Date();
      expireDate.setMonth(expireDate.getMonth() + planMonths);

      const saleAmount = parseFloat(paymentAmountUsd) || planPrices[selectedPlan] || 22;
      const creditsToAdd = imageLimit;

      const clientRef = doc(db, 'users', targetUser.id);
      await updateDoc(clientRef, {
        isPremium,
        activePlan: selectedPlan,
        membershipMonths: planMonths,
        membershipExpiresAt: expireDate.toISOString(),
        credits: (targetUser.credits ?? 0) + creditsToAdd,
        'apiConsumption.monthlyImagesLimit': imageLimit,
        'apiConsumption.monthlyImagesUsed': 0,
        'apiConsumption.dailyConsultsLimit': planTierLimits.dailyConsultsLimit,
        'apiConsumption.monthlyConsultsLimit': planTierLimits.monthlyConsultsLimit,
        'apiConsumption.dailyConsultsUsed': 0,
        'apiConsumption.monthlyConsultsUsed': 0,
        assignedVendorCode: (profile as any).vendorCode || 'MASTER',
        lastSaleRecorded: {
          timestamp: new Date().toISOString(),
          agentEmail: profile.email || user?.email || 'operador@futura.com',
          plan: selectedPlan,
          months: planMonths,
          creditsAdded: creditsToAdd,
          paymentMethod,
          reference: paymentRefCode || 'DIRECT_ACTIVATION',
          amountUsd: saleAmount,
          amountBs: paymentAmountBs || '0.00'
        }
      });

      // Update vendor commission stats if applicable
      if (isVendor && (profile as any).vendorCode && profile.id) {
        const vendorRef = doc(db, 'users', profile.id);
        const vStats = (profile as any).vendorStats || {};
        const commission = saleAmount * (vStats.commissionRate || 0.20);
        await updateDoc(vendorRef, {
          'vendorStats.monthSales': (vStats.monthSales || 0) + 1,
          'vendorStats.totalSales': (vStats.totalSales || 0) + 1,
          'vendorStats.monthRevenue': (vStats.monthRevenue || 0) + saleAmount,
          'vendorStats.totalRevenue': (vStats.totalRevenue || 0) + saleAmount,
          'vendorStats.commissionPending': (vStats.commissionPending || 0) + commission,
        });
      }

      await logOperatorAction({
        operatorEmail: profile.email || user?.email || '',
        operatorName: profile.name || user?.displayName || 'Operador',
        operatorRole: isMaster ? 'Dueño Administrador' : 'Agente de Ventas',
        actionType: 'MEMBERSHIP_ACTIVATION',
        targetUserId: targetUser.id,
        targetUserEmail: targetUser.email,
        targetUserName: targetUser.name,
        description: `Activó Plan ${selectedPlan.toUpperCase()} (${planMonths} mes/es) — +${creditsToAdd} créditos a ${targetUser.name || targetUser.email}`,
        metadata: { plan: selectedPlan, months: planMonths, creditsAdded: creditsToAdd, paymentMethod, reference: paymentRefCode || 'DIRECT_ACTIVATION', amountUsd: saleAmount, amountBs: paymentAmountBs || '0.00' }
      });

      triggerToast(`✅ Plan ${selectedPlan.toUpperCase()} activado para ${targetUser.name || targetUser.email}`);
      setExpandedPlanUserId(null);
      setPaymentRefCode(''); setPaymentAmountUsd(''); setPaymentAmountBs('');
    } catch (e: any) {
      console.error('[OperationsHub] Plan activation error:', e);
      triggerToast(`Error al activar plan: ${e.message}`, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApprovePayment = async (targetUser: any) => {
    if (!targetUser.id || !targetUser.pagoMovilRequest) return;
    try {
      const req = targetUser.pagoMovilRequest;
      // CRITICAL: read requestedPlan from the request, not hardcoded
      const requestedPlan = req.requestedPlan || 'pro';
      const expireDate = new Date();
      expireDate.setMonth(expireDate.getMonth() + 1);

      let activePlan = 'pro';
      let additionalCredits = 70;
      let newImagesLimit = 70;
      let isSubscription = true;

      if (['addon_10', 'addon_15', 'addon_50'].includes(requestedPlan)) {
        additionalCredits = 10;
        newImagesLimit = (targetUser.apiConsumption?.monthlyImagesLimit || 3) + 10;
        isSubscription = false;
        activePlan = targetUser.activePlan || 'free';
      } else if (['addon_25', 'addon_35', 'addon_150'].includes(requestedPlan)) {
        additionalCredits = 25;
        newImagesLimit = (targetUser.apiConsumption?.monthlyImagesLimit || 3) + 25;
        isSubscription = false;
        activePlan = targetUser.activePlan || 'free';
      } else if (['addon_60', 'addon_80', 'addon_500'].includes(requestedPlan)) {
        additionalCredits = 60;
        newImagesLimit = (targetUser.apiConsumption?.monthlyImagesLimit || 3) + 60;
        isSubscription = false;
        activePlan = targetUser.activePlan || 'free';
      } else if (requestedPlan === 'pilot') {
        activePlan = 'pilot';
        additionalCredits = 25;
        newImagesLimit = Math.max(25, (targetUser.apiConsumption?.monthlyImagesLimit || 0) + 25);
      } else if (requestedPlan === 'agency') {
        activePlan = 'agency';
        additionalCredits = 150;
        newImagesLimit = Math.max(150, (targetUser.apiConsumption?.monthlyImagesLimit || 0) + 150);
      } else {
        activePlan = 'pro';
        additionalCredits = 70;
        newImagesLimit = Math.max(70, (targetUser.apiConsumption?.monthlyImagesLimit || 0) + 70);
      }

      const finalCredits = (targetUser.credits ?? 10) + additionalCredits;
      const clientRef = doc(db, 'users', targetUser.id);
      await setDoc(clientRef, {
        ...targetUser,
        isPremium: true,
        activePlan,
        credits: finalCredits,
        membershipMonths: 1,
        membershipExpiresAt: isSubscription ? expireDate.toISOString() : (targetUser.membershipExpiresAt || null),
        apiConsumption: {
          ...(targetUser.apiConsumption || {}),
          monthlyImagesLimit: newImagesLimit,
          monthlyImagesUsed: isSubscription ? 0 : (targetUser.apiConsumption?.monthlyImagesUsed || 0)
        },
        pagoMovilRequest: {
          ...req,
          status: 'approved',
          approvedAt: new Date().toISOString()
        }
      }, { merge: true });

      await logOperatorAction({
        operatorEmail: profile.email || user?.email || '',
        operatorName: profile.name || user?.displayName || 'Operador',
        operatorRole: isMaster ? 'Dueño Administrador' : 'Agente de Ventas',
        actionType: 'PAYMENT_APPROVAL',
        targetUserId: targetUser.id,
        targetUserEmail: targetUser.email,
        targetUserName: targetUser.name,
        description: `Aprobó pago de ${targetUser.name || targetUser.email} (Ref: ${req.reference || 'N/A'}) → Plan ${activePlan.toUpperCase()}`,
        metadata: { plan: activePlan, creditsAdded: additionalCredits, amountUsd: req.amountUsd, reference: req.reference }
      });

      triggerToast(`✅ Pago aprobado — Plan ${activePlan.toUpperCase()} activado para ${targetUser.name || targetUser.email}`);
      setPaymentModalUser(null);
    } catch (e: any) {
      triggerToast(`Error al aprobar: ${e.message}`, 'error');
    }
  };

  const handleRejectPayment = async (targetUser: any) => {
    if (!targetUser.id) return;
    try {
      const clientRef = doc(db, 'users', targetUser.id);
      await setDoc(clientRef, {
        ...targetUser,
        pagoMovilRequest: {
          ...targetUser.pagoMovilRequest,
          status: 'rejected',
          rejectedAt: new Date().toISOString()
        }
      }, { merge: true });

      await logOperatorAction({
        operatorEmail: profile.email || user?.email || '',
        operatorName: profile.name || user?.displayName || 'Operador',
        operatorRole: isMaster ? 'Dueño Administrador' : 'Agente de Ventas',
        actionType: 'PAYMENT_REJECTION',
        targetUserId: targetUser.id,
        targetUserEmail: targetUser.email,
        targetUserName: targetUser.name,
        description: `Rechazó pago de ${targetUser.name || targetUser.email} (Ref: ${targetUser.pagoMovilRequest?.reference || 'N/A'})`,
        metadata: { reference: targetUser.pagoMovilRequest?.reference }
      });

      triggerToast(`Pago de ${targetUser.name || targetUser.email} rechazado.`);
      setPaymentModalUser(null);
    } catch (e: any) {
      triggerToast(`Error al rechazar: ${e.message}`, 'error');
    }
  };

  const handleQuickAddCredits = async (targetUser: any, amount: number) => {
    if (!targetUser.id) return;
    try {
      const clientRef = doc(db, 'users', targetUser.id);
      const current = targetUser.credits ?? 0;
      await updateDoc(clientRef, { credits: current + amount });

      await logOperatorAction({
        operatorEmail: profile.email || user?.email || '',
        operatorName: profile.name || user?.displayName || 'Operador',
        operatorRole: isMaster ? 'Dueño Administrador' : 'Agente de Ventas',
        actionType: 'CREDITS_RECHARGE',
        targetUserId: targetUser.id,
        targetUserEmail: targetUser.email,
        targetUserName: targetUser.name,
        description: `Recargó +${amount} créditos a ${targetUser.name || targetUser.email}`,
        metadata: { creditsAdded: amount, creditsBefore: current, creditsAfter: current + amount }
      });

      triggerToast(`+${amount} créditos añadidos a ${targetUser.name || targetUser.email}`);
    } catch (e: any) {
      triggerToast(`Error al recargar: ${e.message}`, 'error');
    }
  };

  const handleSaveEdit = async () => {
    if (!editModalUser?.id) return;
    try {
      const isPrem = editPlan !== 'free' || editIsPremium;
      const finalExpiresAt = isPrem
        ? new Date(editExpiresAt + 'T23:59:59').toISOString()
        : null;

      const updatedRoles = [...(editModalUser.roles || [])];
      if (editSalesAccess && !updatedRoles.includes('Agente de Ventas')) updatedRoles.push('Agente de Ventas');
      else if (!editSalesAccess) {
        const idx = updatedRoles.indexOf('Agente de Ventas');
        if (idx !== -1) updatedRoles.splice(idx, 1);
      }

      const clientRef = doc(db, 'users', editModalUser.id);
      await setDoc(clientRef, {
        ...editModalUser,
        name: editName.trim(),
        email: editEmail.trim().toLowerCase(),
        activePlan: editPlan,
        credits: Number(editCredits),
        isPremium: isPrem,
        hasSalesAgentAccess: editSalesAccess,
        hasCrmAccess: editSalesAccess,
        roles: updatedRoles,
        membershipMonths: Number(editMonths),
        membershipExpiresAt: finalExpiresAt,
        apiConsumption: {
          ...(editModalUser.apiConsumption || {}),
          monthlyImagesLimit: Number(editImagesLimit),
          monthlyImagesUsed: editModalUser.apiConsumption?.monthlyImagesUsed ?? 0
        }
      }, { merge: true });

      await logOperatorAction({
        operatorEmail: profile.email || user?.email || '',
        operatorName: profile.name || user?.displayName || 'Operador',
        operatorRole: 'Dueño Administrador',
        actionType: 'USER_PROFILE_EDIT',
        targetUserId: editModalUser.id,
        targetUserEmail: editEmail,
        targetUserName: editName,
        description: `Editó perfil de ${editName} — Plan: ${editPlan.toUpperCase()}, Créditos: ${editCredits}`,
        metadata: { plan: editPlan, credits: Number(editCredits), imagesLimit: Number(editImagesLimit), isPremium: isPrem }
      });

      triggerToast(`Perfil de ${editName} actualizado ✓`);
      setEditModalUser(null);
    } catch (e: any) {
      triggerToast(`Error al guardar: ${e.message}`, 'error');
    }
  };

  const handleDeleteUser = async (u: any) => {
    if (!window.confirm(`¿Eliminar definitivamente la cuenta de ${u.name || u.email}? Esta acción es irreversible.`)) return;
    try {
      await deleteDoc(doc(db, 'users', u.id));
      await logOperatorAction({
        operatorEmail: profile.email || user?.email || '',
        operatorName: profile.name || user?.displayName || 'Operador',
        operatorRole: 'Dueño Administrador',
        actionType: 'USER_ACCOUNT_DELETE',
        targetUserId: u.id,
        targetUserName: u.name,
        description: `Eliminó cuenta de ${u.name || u.email} (${u.id})`,
        metadata: { userId: u.id }
      });
      triggerToast(`Cuenta de ${u.name || u.email} eliminada.`);
    } catch (e: any) {
      triggerToast(`Error al eliminar: ${e.message}`, 'error');
    }
  };

  return (
    <div className="space-y-4">
      {/* Search bar */}
      <div className="glass-panel p-4 rounded-2xl border border-white/10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, correo o ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-black/60 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white outline-none focus:border-brand-primary/50 font-mono"
          />
        </div>
        <p className="text-[10px] font-mono text-slate-500 mt-2">
          {filtered.length} cliente{filtered.length !== 1 ? 's' : ''} {!isMaster ? 'en tu cartera' : 'en total'}
        </p>
      </div>

      {/* Users list */}
      {loadingUsers ? (
        <div className="py-16 text-center text-xs font-mono text-slate-500 flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-brand-primary" /> Cargando usuarios...
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-xs font-mono text-slate-500">
          No se encontraron clientes con ese criterio.
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(u => {
            const plan = u.activePlan || (u.isPremium ? 'pro' : 'free');
            const hasPending = u.pagoMovilRequest?.status === 'pending';
            const isExpanded = expandedPlanUserId === u.id;

            return (
              <div key={u.id} className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
                {/* Row */}
                <div className="flex items-center gap-3 p-3 hover:bg-white/[0.02] transition-all flex-wrap md:flex-nowrap">
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary font-bold text-xs shrink-0">
                    {(u.name || u.email || '?')[0].toUpperCase()}
                  </div>

                  {/* Name + email */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate">{u.name || '(Sin nombre)'}</p>
                    <p className="text-[10px] font-mono text-slate-400 truncate">{u.email || u.id}</p>
                  </div>

                  {/* Plan badge */}
                  <span className={cn("px-2 py-0.5 rounded-lg text-[9px] font-mono font-black uppercase border shrink-0", planColors[plan] || planColors.free)}>
                    {plan}
                  </span>

                  {/* Credits */}
                  <div className="text-right shrink-0 hidden sm:block">
                    <p className="text-[10px] font-mono text-slate-400">Créditos</p>
                    <p className="text-xs font-mono font-black text-amber-400">{u.credits ?? 0}</p>
                  </div>

                  {/* Expiration */}
                  <div className="text-right shrink-0 hidden md:block">
                    <p className="text-[10px] font-mono text-slate-400">Vence</p>
                    <p className="text-[10px] font-mono text-slate-300">{getRemainingDays(u.membershipExpiresAt)}</p>
                  </div>

                  {/* Assigned vendor (master only) */}
                  {isMaster && (
                    <div className="text-right shrink-0 hidden lg:block">
                      <p className="text-[10px] font-mono text-slate-400">Agente</p>
                      <p className="text-[10px] font-mono text-cyan-400">{u.assignedVendorCode || '—'}</p>
                    </div>
                  )}

                  {/* Pending payment badge */}
                  {hasPending && (
                    <button
                      type="button"
                      onClick={() => setPaymentModalUser(u)}
                      className="px-2.5 py-1 bg-amber-500/20 border border-amber-500/40 rounded-lg text-[9px] font-mono font-bold text-amber-300 hover:bg-amber-500/30 transition-all cursor-pointer shrink-0 flex items-center gap-1"
                    >
                      <Clock className="w-3 h-3" /> PAGO PENDIENTE
                    </button>
                  )}

                  {/* Quick credit recharge */}
                  <div className="flex items-center gap-1 shrink-0">
                    {[10, 25, 50, 100].map(amt => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => handleQuickAddCredits(u, amt)}
                        className="w-8 h-7 bg-amber-400/10 hover:bg-amber-400/25 text-amber-400 rounded-lg text-[9px] font-mono font-bold transition-all cursor-pointer hidden sm:flex items-center justify-center"
                        title={`+${amt} créditos`}
                      >
                        +{amt}
                      </button>
                    ))}
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedPlanUserId(isExpanded ? null : u.id)}
                      className="px-2.5 py-1.5 bg-brand-primary/15 hover:bg-brand-primary/30 text-brand-primary rounded-lg text-[9px] font-mono font-bold transition-all cursor-pointer flex items-center gap-1"
                    >
                      <Crown className="w-3 h-3" />
                      <span className="hidden sm:block">Activar Plan</span>
                      {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>

                    {isMaster && (
                      <button
                        type="button"
                        onClick={() => openEditModal(u)}
                        className="p-1.5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-lg transition-all cursor-pointer"
                        title="Editar usuario"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {isMaster && (
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u)}
                        className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-all cursor-pointer"
                        title="Eliminar usuario"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline plan activation panel */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 border-t border-white/10 bg-white/[0.02] space-y-4">
                        <h4 className="text-xs font-mono font-bold text-white flex items-center gap-2">
                          <Crown className="w-3.5 h-3.5 text-brand-primary" />
                          Activar membresía para <span className="text-brand-primary">{u.name || u.email}</span>
                        </h4>

                        {/* Plan selector */}
                        <div className="grid grid-cols-3 gap-2">
                          {(['pilot', 'pro', 'agency'] as const).map(p => (
                            <button
                              key={p}
                              type="button"
                              onClick={() => setSelectedPlan(p)}
                              className={cn(
                                "p-2.5 rounded-xl border transition-all cursor-pointer text-left space-y-0.5",
                                selectedPlan === p
                                  ? "bg-brand-primary/15 border-brand-primary"
                                  : "bg-black/40 border-white/10 hover:border-white/20"
                              )}
                            >
                              <div className="text-[9px] font-mono font-black text-slate-400 uppercase">{p}</div>
                              <div className="text-sm font-mono font-black text-emerald-400">${planPrices[p]}</div>
                              <div className="text-[9px] font-mono text-slate-400">{planCredits[p]} créditos</div>
                            </button>
                          ))}
                        </div>

                        {/* Months + method */}
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-1">Duración:</label>
                            <select
                              value={planMonths}
                              onChange={e => setPlanMonths(Number(e.target.value))}
                              className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-primary"
                            >
                              <option value={1}>1 Mes</option>
                              <option value={3}>3 Meses</option>
                              <option value={6}>6 Meses</option>
                              <option value={12}>12 Meses</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-1">Método de Pago:</label>
                            <select
                              value={paymentMethod}
                              onChange={e => setPaymentMethod(e.target.value)}
                              className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-primary"
                            >
                              <option value="pago_movil">PagoMóvil</option>
                              <option value="binance">Binance Pay</option>
                              <option value="transferencia">Transferencia</option>
                              <option value="efectivo">Efectivo</option>
                            </select>
                          </div>
                        </div>

                        {/* Reference + amounts */}
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-1">Referencia:</label>
                            <input
                              type="text"
                              placeholder="Código ref."
                              value={paymentRefCode}
                              onChange={e => setPaymentRefCode(e.target.value)}
                              className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-primary font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-1">USD:</label>
                            <input
                              type="number"
                              placeholder={`${planPrices[selectedPlan]}`}
                              value={paymentAmountUsd}
                              onChange={e => setPaymentAmountUsd(e.target.value)}
                              className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-primary font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-1">Bs:</label>
                            <input
                              type="text"
                              placeholder="0.00"
                              value={paymentAmountBs}
                              onChange={e => setPaymentAmountBs(e.target.value)}
                              className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-primary font-mono"
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAssignPlanAndCredits(u)}
                          disabled={isProcessing}
                          className="w-full py-2.5 bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-black rounded-xl text-xs font-mono flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-brand-primary/20 disabled:opacity-40"
                        >
                          {isProcessing
                            ? <><RefreshCw className="w-4 h-4 animate-spin" /> Procesando...</>
                            : <><Check className="w-4 h-4 stroke-[3]" /> Confirmar Activación {selectedPlan.toUpperCase()}</>}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Payment confirmation modal ──────────────────────────────────── */}
      <AnimatePresence>
        {paymentModalUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setPaymentModalUser(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="glass-panel w-full max-w-md rounded-[2rem] border border-amber-500/30 p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  Validar Pago Pendiente
                </h3>
                <button type="button" onClick={() => setPaymentModalUser(null)} className="p-1.5 text-slate-400 hover:text-white cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-2">
                <p className="text-xs font-bold text-white">{paymentModalUser.name || paymentModalUser.email}</p>
                {(() => {
                  const req = paymentModalUser.pagoMovilRequest!;
                  return (
                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                      {[
                        ['Plan Solicitado', (req.requestedPlan || 'pro').toUpperCase()],
                        ['Monto', `$${req.amountUsd} / ${req.amountBs} Bs`],
                        ['Referencia', req.reference],
                        ['Banco', req.bank || 'N/A'],
                        ['Teléfono', req.phone || 'N/A'],
                        ['Método', req.paymentType || 'pago_movil'],
                      ].map(([l, v]) => (
                        <div key={l}>
                          <span className="text-slate-400 text-[9px] block">{l}:</span>
                          <span className="text-white font-bold">{v}</span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => handleApprovePayment(paymentModalUser)}
                  className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-mono font-black transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4 stroke-[3]" /> Aprobar Pago
                </button>
                <button
                  type="button"
                  onClick={() => handleRejectPayment(paymentModalUser)}
                  className="flex-1 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 rounded-xl text-xs font-mono font-black transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" /> Rechazar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Edit user modal (master only) ──────────────────────────────── */}
      <AnimatePresence>
        {editModalUser && isMaster && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setEditModalUser(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="glass-panel w-full max-w-lg rounded-[2rem] border border-white/10 p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
                  <Eye className="w-4 h-4 text-brand-primary" />
                  Editar Usuario
                </h3>
                <button type="button" onClick={() => setEditModalUser(null)} className="p-1.5 text-slate-400 hover:text-white cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Nombre', value: editName, setter: setEditName, type: 'text' },
                  { label: 'Email', value: editEmail, setter: setEditEmail, type: 'email' },
                  { label: 'Créditos', value: editCredits, setter: (v: string) => setEditCredits(Number(v)), type: 'number' },
                  { label: 'Límite de Imágenes', value: editImagesLimit, setter: (v: string) => setEditImagesLimit(Number(v)), type: 'number' },
                  { label: 'Meses Membresía', value: editMonths, setter: (v: string) => setEditMonths(Number(v)), type: 'number' },
                  { label: 'Vence el', value: editExpiresAt, setter: setEditExpiresAt, type: 'date' },
                ].map(f => (
                  <div key={f.label} className={f.label === 'Nombre' || f.label === 'Email' ? 'col-span-2' : ''}>
                    <label className="text-[10px] font-mono text-slate-400 block mb-1">{f.label}:</label>
                    <input
                      type={f.type as any}
                      value={f.value}
                      onChange={e => (f.setter as any)(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-primary font-mono"
                    />
                  </div>
                ))}

                <div className="col-span-2">
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">Plan:</label>
                  <select
                    value={editPlan}
                    onChange={e => setEditPlan(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-primary"
                  >
                    {['free', 'pilot', 'pro', 'agency'].map(p => (
                      <option key={p} value={p}>{p.toUpperCase()}</option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2 flex items-center gap-4">
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input type="checkbox" checked={editIsPremium} onChange={e => setEditIsPremium(e.target.checked)} className="rounded" />
                    isPremium
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input type="checkbox" checked={editSalesAccess} onChange={e => setEditSalesAccess(e.target.checked)} className="rounded" />
                    Acceso Agente de Ventas
                  </label>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="flex-1 py-2.5 bg-brand-primary hover:bg-brand-primary/90 text-surface-950 rounded-xl text-xs font-mono font-black cursor-pointer transition-all flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4 stroke-[3]" /> Guardar Cambios
                </button>
                <button
                  type="button"
                  onClick={() => setEditModalUser(null)}
                  className="px-4 py-2.5 bg-white/5 text-slate-400 rounded-xl text-xs font-mono cursor-pointer transition-all hover:bg-white/10"
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TAB 3 — VENDORS (Master Only)
// ═══════════════════════════════════════════════════════════════════════════

interface VendorsTabProps {
  allUsers: any[];
  allVendors: any[];
  user: any;
  triggerToast: (msg: string, type?: 'success' | 'error') => void;
}

function VendorsTab({ allUsers, allVendors, user, triggerToast }: VendorsTabProps) {
  const [search, setSearch] = useState('');
  const [selectedUserForVendor, setSelectedUserForVendor] = useState<any | null>(null);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [commissionRate, setCommissionRate] = useState(20);
  const [monthlyTarget, setMonthlyTarget] = useState(10);
  const [isRegistering, setIsRegistering] = useState(false);
  const [expandedVendorId, setExpandedVendorId] = useState<string | null>(null);

  const existingCodes = allVendors.map(v => v.vendorCode).filter(Boolean);
  const autoCode = autoVendorCode(existingCodes);

  const nonVendorUsers = allUsers.filter(u => !u.isVendor);

  const filteredUserSearch = nonVendorUsers.filter(u => {
    const q = userSearchQuery.toLowerCase();
    if (!q) return true;
    return (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q);
  });

  const filteredVendors = allVendors.filter(v => {
    const q = search.toLowerCase();
    if (!q) return true;
    return (v.name || '').toLowerCase().includes(q) || (v.email || '').toLowerCase().includes(q) || (v.vendorCode || '').toLowerCase().includes(q);
  });

  const handleRegisterVendor = async () => {
    if (!selectedUserForVendor?.id) {
      triggerToast('Selecciona un usuario primero.', 'error');
      return;
    }
    setIsRegistering(true);
    try {
      const vendorRef = doc(db, 'users', selectedUserForVendor.id);
      const updatedRoles = [...(selectedUserForVendor.roles || [])];
      if (!updatedRoles.includes('Agente de Ventas')) updatedRoles.push('Agente de Ventas');

      await setDoc(vendorRef, {
        ...selectedUserForVendor,
        isVendor: true,
        hasSalesAgentAccess: true,
        hasCrmAccess: true,
        vendorCode: autoCode,
        roles: updatedRoles,
        vendorStats: {
          totalSales: 0,
          totalRevenue: 0,
          monthSales: 0,
          monthRevenue: 0,
          monthTarget: monthlyTarget,
          commissionRate: commissionRate / 100,
          commissionPending: 0,
          commissionPaid: 0,
        },
        assignedClients: []
      }, { merge: true });

      await logOperatorAction({
        operatorEmail: user?.email || 'admin@futura.com',
        operatorName: user?.displayName || 'Dueño Administrador',
        operatorRole: 'Dueño Administrador',
        actionType: 'CUSTOM_ADJUSTMENT' as any,
        targetUserId: selectedUserForVendor.id,
        targetUserEmail: selectedUserForVendor.email,
        targetUserName: selectedUserForVendor.name,
        description: `Registró a ${selectedUserForVendor.name || selectedUserForVendor.email} como Agente de Ventas (Código: ${autoCode}, Comisión: ${commissionRate}%)`,
        metadata: { vendorCode: autoCode, commissionRate: commissionRate / 100, monthlyTarget }
      });

      triggerToast(`✅ ${selectedUserForVendor.name || selectedUserForVendor.email} registrado como vendedor (${autoCode})`);
      setSelectedUserForVendor(null);
      setUserSearchQuery('');
    } catch (e: any) {
      triggerToast(`Error al registrar vendedor: ${e.message}`, 'error');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleMarkCommissionPaid = async (vendor: any) => {
    if (!vendor.id) return;
    try {
      const vStats = vendor.vendorStats || {};
      const pending = vStats.commissionPending || 0;
      const vendorRef = doc(db, 'users', vendor.id);
      await updateDoc(vendorRef, {
        'vendorStats.commissionPaid': (vStats.commissionPaid || 0) + pending,
        'vendorStats.commissionPending': 0,
      });

      await logOperatorAction({
        operatorEmail: user?.email || 'admin@futura.com',
        operatorName: user?.displayName || 'Dueño Administrador',
        operatorRole: 'Dueño Administrador',
        actionType: 'CUSTOM_ADJUSTMENT' as any,
        targetUserId: vendor.id,
        targetUserEmail: vendor.email,
        targetUserName: vendor.name,
        description: `Marcó comisión como pagada para ${vendor.name || vendor.email}: $${pending.toFixed(2)}`,
        metadata: { commissionAmount: pending, vendorCode: vendor.vendorCode }
      });

      triggerToast(`Comisión de $${pending.toFixed(2)} marcada como pagada para ${vendor.name || vendor.email}`);
    } catch (e: any) {
      triggerToast(`Error: ${e.message}`, 'error');
    }
  };

  const handleRevokeVendor = async (vendor: any) => {
    if (!vendor.id) return;
    if (!window.confirm(`¿Revocar acceso de vendedor a ${vendor.name || vendor.email}? Su código ${vendor.vendorCode} quedará inactivo.`)) return;
    try {
      const updatedRoles = (vendor.roles || []).filter((r: string) => r !== 'Agente de Ventas');
      const vendorRef = doc(db, 'users', vendor.id);
      await setDoc(vendorRef, {
        ...vendor,
        isVendor: false,
        hasSalesAgentAccess: false,
        hasCrmAccess: false,
        roles: updatedRoles
      }, { merge: true });

      await logOperatorAction({
        operatorEmail: user?.email || 'admin@futura.com',
        operatorName: user?.displayName || 'Dueño Administrador',
        operatorRole: 'Dueño Administrador',
        actionType: 'CUSTOM_ADJUSTMENT' as any,
        targetUserId: vendor.id,
        targetUserEmail: vendor.email,
        targetUserName: vendor.name,
        description: `Revocó acceso de vendedor a ${vendor.name || vendor.email} (Código: ${vendor.vendorCode})`,
        metadata: { vendorCode: vendor.vendorCode }
      });

      triggerToast(`Acceso de vendedor revocado para ${vendor.name || vendor.email}`);
    } catch (e: any) {
      triggerToast(`Error: ${e.message}`, 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Register New Vendor */}
      <div className="glass-panel p-5 rounded-2xl border border-white/10">
        <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-brand-primary" />
          Registrar Nuevo Agente de Ventas
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* User search */}
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-slate-400 block">Buscar usuario a convertir en vendedor:</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Nombre o email..."
                value={userSearchQuery}
                onChange={e => setUserSearchQuery(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white outline-none focus:border-brand-primary/50 font-mono"
              />
            </div>
            {selectedUserForVendor && (
              <div className="flex items-center gap-2 p-2.5 bg-brand-primary/10 border border-brand-primary/30 rounded-xl">
                <Check className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{selectedUserForVendor.name || selectedUserForVendor.email}</p>
                  <p className="text-[9px] font-mono text-slate-400 truncate">{selectedUserForVendor.email}</p>
                </div>
                <button type="button" onClick={() => setSelectedUserForVendor(null)} className="ml-auto p-1 text-slate-400 hover:text-red-400 cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
            {userSearchQuery && !selectedUserForVendor && (
              <div className="max-h-40 overflow-y-auto space-y-1 bg-black/60 rounded-xl border border-white/10 p-1">
                {filteredUserSearch.slice(0, 8).map(u => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => { setSelectedUserForVendor(u); setUserSearchQuery(''); }}
                    className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 transition-all cursor-pointer text-left"
                  >
                    <div className="w-6 h-6 rounded-lg bg-brand-primary/10 flex items-center justify-center text-brand-primary text-[9px] font-bold shrink-0">
                      {(u.name || u.email || '?')[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-white truncate">{u.name || '(Sin nombre)'}</p>
                      <p className="text-[9px] font-mono text-slate-400 truncate">{u.email}</p>
                    </div>
                  </button>
                ))}
                {filteredUserSearch.length === 0 && (
                  <p className="text-center text-[10px] font-mono text-slate-500 py-3">No se encontraron usuarios.</p>
                )}
              </div>
            )}
          </div>

          {/* Config */}
          <div className="space-y-3">
            <div>
              <label className="text-[10px] font-mono text-slate-400 block mb-1">Código de Agente (auto):</label>
              <input
                type="text"
                value={autoCode}
                readOnly
                className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-brand-primary outline-none font-mono font-bold cursor-not-allowed"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">Comisión %:</label>
                <input
                  type="number"
                  min={0} max={100}
                  value={commissionRate}
                  onChange={e => setCommissionRate(Number(e.target.value))}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-primary font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">Meta Mensual (ventas):</label>
                <input
                  type="number"
                  min={1}
                  value={monthlyTarget}
                  onChange={e => setMonthlyTarget(Number(e.target.value))}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-primary font-mono"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={handleRegisterVendor}
              disabled={isRegistering || !selectedUserForVendor}
              className="w-full py-2.5 bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-black rounded-xl text-xs font-mono flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-brand-primary/20 disabled:opacity-40"
            >
              {isRegistering
                ? <><RefreshCw className="w-4 h-4 animate-spin" /> Registrando...</>
                : <><UserPlus className="w-4 h-4" /> Registrar como Vendedor</>}
            </button>
          </div>
        </div>
      </div>

      {/* Vendor list */}
      <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <HandshakeIcon className="w-4 h-4 text-brand-primary" />
            Agentes Registrados ({allVendors.length})
          </h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Filtrar vendedores..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-black/60 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white outline-none w-52"
            />
          </div>
        </div>

        {filteredVendors.length === 0 ? (
          <div className="py-12 text-center text-xs font-mono text-slate-500">
            No hay agentes de ventas registrados aún.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredVendors.map(vendor => {
              const vStats = vendor.vendorStats || {};
              const targetPct = Math.min(100, Math.round(((vStats.monthSales || 0) / (vStats.monthTarget || 1)) * 100));
              const isExpanded = expandedVendorId === vendor.id;
              const vendorClients = allUsers.filter(u => u.assignedVendorCode === vendor.vendorCode);

              return (
                <div key={vendor.id} className="bg-white/[0.03] rounded-2xl border border-white/10 overflow-hidden">
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 font-bold text-xs shrink-0">
                          {(vendor.name || vendor.email || '?')[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-xs font-bold text-white truncate">{vendor.name || '(Sin nombre)'}</p>
                            <span className="px-2 py-0.5 bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[9px] font-mono font-black rounded-lg shrink-0">
                              {vendor.vendorCode}
                            </span>
                          </div>
                          <p className="text-[10px] font-mono text-slate-400 truncate">{vendor.email}</p>
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right">
                          <p className="text-[9px] font-mono text-slate-400">Ventas mes</p>
                          <p className="text-xs font-mono font-black text-white">{vStats.monthSales || 0}/{vStats.monthTarget || 10}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[9px] font-mono text-slate-400">Ingresos mes</p>
                          <p className="text-xs font-mono font-black text-emerald-400">${(vStats.monthRevenue || 0).toFixed(2)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[9px] font-mono text-slate-400">Comisión pend.</p>
                          <p className="text-xs font-mono font-black text-amber-400">${(vStats.commissionPending || 0).toFixed(2)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[9px] font-mono text-slate-400">Comisión pagada</p>
                          <p className="text-xs font-mono font-black text-slate-300">${(vStats.commissionPaid || 0).toFixed(2)}</p>
                        </div>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
                        <span>Meta mensual: {vStats.monthSales || 0} / {vStats.monthTarget || 10} ventas</span>
                        <span className={targetPct >= 100 ? 'text-emerald-400 font-bold' : targetPct >= 60 ? 'text-amber-400' : 'text-slate-400'}>
                          {targetPct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                        <div
                          className={cn("h-full rounded-full transition-all", targetPct >= 100 ? 'bg-emerald-400' : targetPct >= 60 ? 'bg-amber-400' : 'bg-brand-primary')}
                          style={{ width: `${Math.max(3, targetPct)}%` }}
                        />
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setExpandedVendorId(isExpanded ? null : vendor.id)}
                        className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-[10px] font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <Eye className="w-3 h-3" />
                        Ver Cartera ({vendorClients.length})
                        {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>

                      {(vStats.commissionPending || 0) > 0 && (
                        <button
                          type="button"
                          onClick={() => handleMarkCommissionPaid(vendor)}
                          className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded-xl text-[10px] font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Award className="w-3 h-3" />
                          Marcar Comisión Pagada (${(vStats.commissionPending || 0).toFixed(2)})
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRevokeVendor(vendor)}
                        className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl text-[10px] font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <Lock className="w-3 h-3" /> Revocar Acceso
                      </button>
                    </div>
                  </div>

                  {/* Expanded client portfolio */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="p-4 border-t border-white/10 bg-black/20 space-y-2">
                          <h4 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-3">
                            Cartera de clientes de {vendor.name || vendor.vendorCode}
                          </h4>
                          {vendorClients.length === 0 ? (
                            <p className="text-[10px] font-mono text-slate-500 py-4 text-center">Sin clientes asignados aún.</p>
                          ) : (
                            vendorClients.map(cl => {
                              const clPlan = cl.activePlan || (cl.isPremium ? 'pro' : 'free');
                              return (
                                <div key={cl.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
                                  <div className="w-7 h-7 rounded-lg bg-brand-primary/10 flex items-center justify-center text-brand-primary text-[9px] font-bold shrink-0">
                                    {(cl.name || cl.email || '?')[0].toUpperCase()}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-[10px] font-bold text-white truncate">{cl.name || cl.email}</p>
                                    <p className="text-[9px] font-mono text-slate-500 truncate">{cl.email}</p>
                                  </div>
                                  <span className={cn("px-2 py-0.5 rounded text-[8px] font-mono font-black uppercase border shrink-0", planColors[clPlan] || planColors.free)}>
                                    {clPlan}
                                  </span>
                                  <span className="text-[9px] font-mono text-amber-400 shrink-0">{cl.credits ?? 0} cr</span>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TAB 4 — FINANCES
// ═══════════════════════════════════════════════════════════════════════════

interface FinancesTabProps {
  isMaster: boolean;
  profile: UserProfile;
  allUsers: any[];
  allVendors: any[];
  thisMonthStart: number;
  triggerToast: (msg: string, type?: 'success' | 'error') => void;
}

function FinancesTab({ isMaster, profile, allUsers, allVendors, thisMonthStart, triggerToast }: FinancesTabProps) {
  const [filterVendor, setFilterVendor] = useState('');
  const [filterPlan, setFilterPlan] = useState('');
  const [filterMethod, setFilterMethod] = useState('');

  const salesRecords = allUsers
    .filter(u => {
      const s = u.lastSaleRecorded;
      if (!s || !s.timestamp) return false;
      if (!isMaster && s.agentEmail !== profile.email) return false;
      if (filterVendor && s.agentEmail !== filterVendor) return false;
      if (filterPlan && s.plan !== filterPlan) return false;
      if (filterMethod && s.paymentMethod !== filterMethod) return false;
      return true;
    })
    .sort((a, b) => new Date(b.lastSaleRecorded.timestamp).getTime() - new Date(a.lastSaleRecorded.timestamp).getTime());

  const thisMonthSales = salesRecords.filter(u => new Date(u.lastSaleRecorded.timestamp).getTime() >= thisMonthStart);

  const totalMonthRevenue = thisMonthSales.reduce((s, u) => s + (parseFloat(u.lastSaleRecorded.amountUsd) || 0), 0);
  const totalMonthSalesCount = thisMonthSales.length;

  // Revenue by plan
  const revenueByPlan: Record<string, { count: number; revenue: number }> = {};
  thisMonthSales.forEach(u => {
    const p = u.lastSaleRecorded.plan || 'unknown';
    if (!revenueByPlan[p]) revenueByPlan[p] = { count: 0, revenue: 0 };
    revenueByPlan[p].count++;
    revenueByPlan[p].revenue += parseFloat(u.lastSaleRecorded.amountUsd) || 0;
  });

  // Revenue by vendor
  const revenueByVendor: Record<string, { name: string; count: number; revenue: number; commission: number }> = {};
  if (isMaster) {
    thisMonthSales.forEach(u => {
      const agentEmail = u.lastSaleRecorded.agentEmail || 'MASTER';
      if (!revenueByVendor[agentEmail]) {
        const vendorUser = allVendors.find(v => v.email === agentEmail);
        revenueByVendor[agentEmail] = {
          name: vendorUser?.name || agentEmail,
          count: 0,
          revenue: 0,
          commission: vendorUser?.vendorStats?.commissionRate || 0.20
        };
      }
      revenueByVendor[agentEmail].count++;
      revenueByVendor[agentEmail].revenue += parseFloat(u.lastSaleRecorded.amountUsd) || 0;
    });
  }

  // Vendor-only commission view
  const myCommissionPending = (profile as any).vendorStats?.commissionPending || 0;
  const myCommissionPaid = (profile as any).vendorStats?.commissionPaid || 0;

  return (
    <div className="space-y-6">
      {isMaster ? (
        <>
          {/* Master: Full financial view */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Ingresos del Mes', value: `$${totalMonthRevenue.toFixed(2)}`, icon: TrendingUp, color: 'text-emerald-400', border: 'border-emerald-500/20', bg: 'from-emerald-500/10' },
              { label: 'Ventas del Mes', value: totalMonthSalesCount, icon: BarChart3, color: 'text-sky-400', border: 'border-sky-500/20', bg: 'from-sky-500/10' },
              { label: 'Agentes Activos', value: allVendors.filter(v => v.isVendor).length, icon: Users, color: 'text-purple-400', border: 'border-purple-500/20', bg: 'from-purple-500/10' },
            ].map(k => (
              <div key={k.label} className={cn("glass-panel p-5 rounded-2xl border bg-gradient-to-br to-transparent", k.border, k.bg)}>
                <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center mb-3 bg-white/5 border border-white/10", k.color)}>
                  <k.icon className="w-4 h-4" />
                </div>
                <p className="text-2xl font-mono font-black text-white">{k.value}</p>
                <p className="text-[10px] font-mono text-slate-400 mt-0.5 uppercase tracking-wide">{k.label}</p>
              </div>
            ))}
          </div>

          {/* Revenue by plan */}
          <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-3">
            <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-brand-primary" />
              Ingresos por Plan (este mes)
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {(['pilot', 'pro', 'agency'] as const).map(p => {
                const data = revenueByPlan[p] || { count: 0, revenue: 0 };
                return (
                  <div key={p} className={cn("p-3 rounded-xl border", planColors[p])}>
                    <p className="text-[9px] font-mono font-black uppercase mb-1">{p}</p>
                    <p className="text-lg font-mono font-black">${data.revenue.toFixed(2)}</p>
                    <p className="text-[10px] font-mono text-slate-400">{data.count} venta{data.count !== 1 ? 's' : ''}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Revenue by vendor */}
          {Object.keys(revenueByVendor).length > 0 && (
            <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-3">
              <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <HandshakeIcon className="w-4 h-4 text-brand-primary" />
                Ingresos por Agente (este mes)
              </h3>
              <div className="space-y-2">
                {Object.entries(revenueByVendor).map(([email, data]) => (
                  <div key={email} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-white truncate">{data.name}</p>
                      <p className="text-[10px] font-mono text-slate-400 truncate">{email}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-mono font-black text-emerald-400">${data.revenue.toFixed(2)}</p>
                      <p className="text-[9px] font-mono text-slate-400">{data.count} ventas</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[9px] font-mono text-slate-400">Comisión adeudada</p>
                      <p className="text-xs font-mono font-black text-amber-400">${(data.revenue * data.commission).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Transaction history */}
          <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-primary" />
                Historial de Transacciones ({salesRecords.length})
              </h3>
              {/* Filters */}
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={filterVendor}
                  onChange={e => setFilterVendor(e.target.value)}
                  className="bg-black/60 border border-white/10 rounded-xl px-2 py-1.5 text-[10px] text-white outline-none"
                >
                  <option value="">Todos los agentes</option>
                  {allVendors.map(v => <option key={v.id} value={v.email}>{v.name || v.email}</option>)}
                </select>
                <select
                  value={filterPlan}
                  onChange={e => setFilterPlan(e.target.value)}
                  className="bg-black/60 border border-white/10 rounded-xl px-2 py-1.5 text-[10px] text-white outline-none"
                >
                  <option value="">Todos los planes</option>
                  {['pilot', 'pro', 'agency'].map(p => <option key={p} value={p}>{p.toUpperCase()}</option>)}
                </select>
                <select
                  value={filterMethod}
                  onChange={e => setFilterMethod(e.target.value)}
                  className="bg-black/60 border border-white/10 rounded-xl px-2 py-1.5 text-[10px] text-white outline-none"
                >
                  <option value="">Todos los métodos</option>
                  {['pago_movil', 'binance', 'transferencia', 'efectivo'].map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1.5 max-h-96 overflow-y-auto pr-1">
              {/* Header */}
              <div className="grid grid-cols-7 gap-2 px-3 text-[9px] font-mono text-slate-500 uppercase tracking-wider">
                <span className="col-span-1">Fecha</span>
                <span className="col-span-2">Cliente</span>
                <span>Plan</span>
                <span>Monto</span>
                <span>Método</span>
                <span>Agente</span>
              </div>
              {salesRecords.length === 0 ? (
                <p className="text-center text-xs font-mono text-slate-500 py-8">No hay transacciones registradas.</p>
              ) : (
                salesRecords.map(u => {
                  const s = u.lastSaleRecorded;
                  return (
                    <div key={u.id} className="grid grid-cols-7 gap-2 px-3 py-2 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-transparent hover:border-white/5 transition-all items-center">
                      <span className="text-[10px] font-mono text-slate-400 col-span-1">{fmtDate(s.timestamp)}</span>
                      <div className="col-span-2 min-w-0">
                        <p className="text-[10px] font-bold text-white truncate">{u.name || u.email}</p>
                        <p className="text-[9px] font-mono text-slate-500 truncate">{s.reference || '—'}</p>
                      </div>
                      <span className={cn("px-1.5 py-0.5 rounded text-[8px] font-mono font-black uppercase border w-fit", planColors[s.plan] || planColors.free)}>{s.plan || '—'}</span>
                      <span className="text-[10px] font-mono font-black text-emerald-400">${parseFloat(s.amountUsd || '0').toFixed(2)}</span>
                      <span className="text-[10px] font-mono text-slate-400 truncate">{s.paymentMethod || '—'}</span>
                      <span className="text-[10px] font-mono text-slate-400 truncate">{s.agentEmail ? s.agentEmail.split('@')[0] : '—'}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Financial Ledger */}
          <div className="glass-panel p-5 rounded-2xl border border-white/10">
            <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Coins className="w-4 h-4 text-brand-primary" />
              Ledger Financiero de API & Costos
            </h3>
            <AdminFinancialLedger />
          </div>
        </>
      ) : (
        /* Vendor: commission-only view */
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              { label: 'Ventas este mes', value: thisMonthSales.length, icon: BarChart3, color: 'text-sky-400', border: 'border-sky-500/20', bg: 'from-sky-500/10' },
              { label: 'Ingresos generados', value: `$${totalMonthRevenue.toFixed(2)}`, icon: TrendingUp, color: 'text-emerald-400', border: 'border-emerald-500/20', bg: 'from-emerald-500/10' },
              { label: 'Comisión pendiente', value: `$${myCommissionPending.toFixed(2)}`, icon: Coins, color: 'text-amber-400', border: 'border-amber-500/20', bg: 'from-amber-500/10' },
              { label: 'Comisión pagada', value: `$${myCommissionPaid.toFixed(2)}`, icon: Award, color: 'text-purple-400', border: 'border-purple-500/20', bg: 'from-purple-500/10' },
              { label: 'Tasa de comisión', value: `${Math.round(((profile as any).vendorStats?.commissionRate || 0.20) * 100)}%`, icon: Target, color: 'text-rose-400', border: 'border-rose-500/20', bg: 'from-rose-500/10' },
              { label: 'Estado comisión', value: myCommissionPending > 0 ? 'Pendiente' : 'Al día', icon: Clock, color: myCommissionPending > 0 ? 'text-amber-400' : 'text-emerald-400', border: myCommissionPending > 0 ? 'border-amber-500/20' : 'border-emerald-500/20', bg: myCommissionPending > 0 ? 'from-amber-500/10' : 'from-emerald-500/10' },
            ].map(k => (
              <div key={k.label} className={cn("glass-panel p-4 rounded-2xl border bg-gradient-to-br to-transparent", k.border, k.bg)}>
                <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-2 bg-white/5 border border-white/10", k.color)}>
                  <k.icon className="w-3.5 h-3.5" />
                </div>
                <p className="text-xl font-mono font-black text-white">{k.value}</p>
                <p className="text-[9px] font-mono text-slate-400 mt-0.5 uppercase tracking-wide">{k.label}</p>
              </div>
            ))}
          </div>

          {/* My transaction history */}
          <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-3">
            <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-primary" />
              Mis Transacciones ({salesRecords.length})
            </h3>
            <div className="space-y-2">
              {salesRecords.length === 0 ? (
                <p className="text-center text-xs font-mono text-slate-500 py-8">No hay ventas registradas aún.</p>
              ) : (
                salesRecords.map(u => {
                  const s = u.lastSaleRecorded;
                  return (
                    <div key={u.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-white truncate">{u.name || u.email}</p>
                        <p className="text-[10px] font-mono text-slate-400">{fmtDate(s.timestamp)} · {s.paymentMethod || '—'}</p>
                      </div>
                      <span className={cn("px-2 py-0.5 rounded text-[8px] font-mono font-black uppercase border shrink-0", planColors[s.plan] || planColors.free)}>
                        {s.plan || '—'}
                      </span>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-mono font-black text-emerald-400">${parseFloat(s.amountUsd || '0').toFixed(2)}</p>
                        <p className="text-[9px] font-mono text-amber-400">+${(parseFloat(s.amountUsd || '0') * ((profile as any).vendorStats?.commissionRate || 0.20)).toFixed(2)} comis.</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TAB 5 — SYSTEM (Master Only)
// ═══════════════════════════════════════════════════════════════════════════

interface SystemTabProps {
  user: any;
  triggerToast: (msg: string, type?: 'success' | 'error') => void;
}

function SystemTab({ user, triggerToast }: SystemTabProps) {
  const [subSection, setSubSection] = useState<SystemSubSection>('reset');

  return (
    <div className="space-y-4">
      {/* Sub-nav */}
      <div className="glass-panel p-4 rounded-2xl border border-white/10">
        <div className="flex items-center gap-2 flex-wrap">
          {([
            { id: 'reset', label: 'Factory Reset', icon: AlertOctagon },
            { id: 'support', label: 'Soporte', icon: Headphones },
            { id: 'audit', label: 'Auditoría', icon: FileText },
          ] as { id: SystemSubSection; label: string; icon: React.ElementType }[]).map(s => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSubSection(s.id)}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer",
                subSection === s.id
                  ? s.id === 'reset' ? "bg-rose-500/20 text-rose-300 border border-rose-500/30" : "bg-brand-primary text-surface-950"
                  : "bg-white/5 text-slate-400 hover:text-white hover:bg-white/10"
              )}
            >
              <s.icon className="w-3.5 h-3.5" />
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {subSection === 'reset' && <FactoryResetSection user={user} triggerToast={triggerToast} />}
      {subSection === 'support' && <AdminSupportConsole />}
      {subSection === 'audit' && <AdminAuditLogs />}
    </div>
  );
}

// ─── Factory Reset sub-section ─────────────────────────────────────────────

function FactoryResetSection({ user, triggerToast }: { user: any; triggerToast: (msg: string, type?: 'success' | 'error') => void }) {
  const [confirmInput, setConfirmInput] = useState('');
  const [isPurging, setIsPurging] = useState(false);
  const [stepLog, setStepLog] = useState<string[]>([]);

  const handlePurge = async () => {
    if (confirmInput.trim().toUpperCase() !== 'RESET-0KM') {
      alert("Debes escribir exactamente 'RESET-0KM' para confirmar.");
      return;
    }
    setIsPurging(true);
    setStepLog(['Iniciando depuración maestra de base de datos...']);

    try {
      // 1. Purge test users (except master)
      setStepLog(prev => [...prev, 'Analizando y eliminando cuentas de prueba...']);
      const qUsers = query(collection(db, 'users'));
      const snapUsers = await getDocs(qUsers);
      let deletedUsers = 0;
      for (const d of snapUsers.docs) {
        const uEmail = (d.data().email || '').toLowerCase().trim();
        if (d.id !== user?.uid && uEmail !== 'heczaroficial@gmail.com') {
          await deleteDoc(doc(db, 'users', d.id));
          deletedUsers++;
        }
      }
      setStepLog(prev => [...prev, `✓ ${deletedUsers} cuentas de prueba eliminadas.`]);

      // 2. Restore master account
      if (user?.uid) {
        setStepLog(prev => [...prev, 'Restableciendo perfil de Administrador Principal (Agency / 999,999 créditos)...']);
        const masterRef = doc(db, 'users', user.uid);
        await setDoc(masterRef, {
          id: user.uid,
          name: user.displayName || 'Heczar (Director)',
          email: 'heczaroficial@gmail.com',
          roles: ['Líder', 'Administrador Principal', 'Estratega Supremo'],
          isPremium: true,
          activePlan: 'agency',
          membershipMonths: 9999,
          membershipExpiresAt: '2050-12-31T00:00:00.000Z',
          credits: 999999,
          hasSalesAgentAccess: true,
          hasCrmAccess: true,
          bio: 'Propietario y titular absoluto del sistema FUTURA.',
          philosophy: 'Resultados y Estética.',
          projects: [],
          apiConsumption: { monthlyImagesLimit: 999999, monthlyImagesUsed: 0 },
          updatedAt: serverTimestamp()
        }, { merge: false });
        setStepLog(prev => [...prev, '✓ Cuenta de Administrador Principal blindada y activa.']);
      }

      // 3. Purge projects
      setStepLog(prev => [...prev, 'Vaciando Bóveda de marcas de prueba...']);
      const qProj = query(collection(db, 'projects'));
      const snapProj = await getDocs(qProj);
      let deletedProjects = 0;
      for (const d of snapProj.docs) { await deleteDoc(doc(db, 'projects', d.id)); deletedProjects++; }
      setStepLog(prev => [...prev, `✓ ${deletedProjects} proyectos y marcas de prueba purgados.`]);

      // 4. Purge saved_assets
      setStepLog(prev => [...prev, 'Limpiando activos y renders huérfanos...']);
      try {
        const snapAssets = await getDocs(query(collection(db, 'saved_assets')));
        for (const d of snapAssets.docs) await deleteDoc(doc(db, 'saved_assets', d.id));
      } catch {}

      // 5. Purge publications
      try {
        const snapPubs = await getDocs(query(collection(db, 'publications')));
        for (const d of snapPubs.docs) await deleteDoc(doc(db, 'publications', d.id));
      } catch {}

      // 6. Purge support_tickets
      try {
        const snapTickets = await getDocs(query(collection(db, 'support_tickets')));
        for (const d of snapTickets.docs) await deleteDoc(doc(db, 'support_tickets', d.id));
      } catch {}

      // 7. Purge creative_quality_feedback
      try {
        const snapFeed = await getDocs(query(collection(db, 'creative_quality_feedback')));
        for (const d of snapFeed.docs) await deleteDoc(doc(db, 'creative_quality_feedback', d.id));
      } catch {}

      // 8. Clear local storage
      setStepLog(prev => [...prev, 'Limpiando almacenamiento local y cachés...']);
      try {
        ['futura_gemini_saved_sessions', 'futura_admin_chat_history', 'futura_active_advisory_context', 'selectedBrandVaultId', 'futura_selected_brand_id'].forEach(k => localStorage.removeItem(k));
        Object.keys(localStorage).forEach(k => {
          if (k.startsWith('futura_initial_seed_done_') || k.startsWith('futura_creative_dna_')) localStorage.removeItem(k);
        });
      } catch {}

      // 9. Audit log
      await logOperatorAction({
        operatorEmail: 'heczaroficial@gmail.com',
        operatorName: user?.displayName || 'Dueño Administrador',
        operatorRole: 'Dueño Administrador',
        actionType: 'CUSTOM_ADJUSTMENT' as any,
        description: `DEPURACIÓN MAESTRA EJECUTADA: ${deletedUsers} cuentas, ${deletedProjects} marcas purgadas. Plataforma a 0km.`,
        metadata: { deletedUsers, deletedProjects }
      });

      setStepLog(prev => [...prev, '✅ ¡DEPURACIÓN COMPLETADA! La aplicación está a 0km.']);
      triggerToast('✅ SISTEMA DEPURADO CON ÉXITO: 0KM Y LISTO PARA VENDER');
      setTimeout(() => window.location.reload(), 2500);
    } catch (err: any) {
      console.error('[OperationsHub] Factory purge error:', err);
      setStepLog(prev => [...prev, `❌ Error: ${err.message || 'Error desconocido'}`]);
      triggerToast(`Error durante la depuración: ${err.message}`, 'error');
      setIsPurging(false);
    }
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-rose-500/20 bg-rose-500/[0.03] space-y-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
          <AlertOctagon className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white font-display">Factory Reset — RESET-0KM</h3>
          <p className="text-xs text-slate-400 mt-1 font-sans leading-relaxed">
            Purga todas las cuentas de prueba, marcas, renders, tickets y feedback.
            Restaura la cuenta master a Agency/999,999 créditos.
            <strong className="text-rose-400"> Esta operación es irreversible.</strong>
          </p>
        </div>
      </div>

      {/* Step log */}
      {stepLog.length > 0 && (
        <div className="bg-black/60 rounded-xl border border-white/10 p-4 space-y-1 max-h-48 overflow-y-auto font-mono text-[11px]">
          {stepLog.map((line, i) => (
            <p key={i} className={cn(
              line.startsWith('✅') ? 'text-emerald-400' :
              line.startsWith('✓') ? 'text-sky-400' :
              line.startsWith('❌') ? 'text-red-400' : 'text-slate-400'
            )}>
              {line}
            </p>
          ))}
          {isPurging && !stepLog[stepLog.length - 1]?.startsWith('✅') && (
            <p className="text-brand-primary flex items-center gap-1">
              <RefreshCw className="w-3 h-3 animate-spin inline" /> Procesando...
            </p>
          )}
        </div>
      )}

      <div className="space-y-3">
        <div>
          <label className="text-[10px] font-mono text-slate-400 block mb-1.5">
            Escribe <span className="text-rose-400 font-black">RESET-0KM</span> para confirmar:
          </label>
          <input
            type="text"
            value={confirmInput}
            onChange={e => setConfirmInput(e.target.value)}
            placeholder="RESET-0KM"
            disabled={isPurging}
            className="w-full max-w-sm bg-black/60 border border-rose-500/30 rounded-xl px-4 py-2.5 text-xs text-white font-mono outline-none focus:border-rose-500 disabled:opacity-50"
          />
        </div>

        <button
          type="button"
          onClick={handlePurge}
          disabled={isPurging || confirmInput.trim().toUpperCase() !== 'RESET-0KM'}
          className="px-6 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-black rounded-xl text-xs font-mono flex items-center gap-2 cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isPurging
            ? <><RefreshCw className="w-4 h-4 animate-spin" /> Depurando...</>
            : <><AlertOctagon className="w-4 h-4" /> Ejecutar RESET-0KM</>}
        </button>
      </div>
    </div>
  );
}
