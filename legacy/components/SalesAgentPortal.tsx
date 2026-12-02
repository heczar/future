/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  Crown, 
  Coins, 
  Search, 
  CheckCircle2, 
  Clock, 
  MessageSquare, 
  Send, 
  ShieldCheck, 
  Zap, 
  RefreshCw, 
  DollarSign, 
  CreditCard, 
  Check, 
  X, 
  Headphones, 
  Sparkles,
  ArrowUpRight,
  TrendingUp,
  UserCheck,
  Building2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { collection, onSnapshot, doc, updateDoc, setDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { UserProfile } from '../types';
import { cn } from '../lib/utils';
import AdminSupportConsole from './AdminSupportConsole';
import { logOperatorAction } from '../services/auditLogger';

interface SalesAgentPortalProps {
  profile: UserProfile;
  onUpdateProfile?: (p: any) => void;
  setActiveTab?: (tab: string) => void;
}

export default function SalesAgentPortal({ profile, onUpdateProfile, setActiveTab }: SalesAgentPortalProps) {
  const [activeSubTab, setActiveSubTab] = useState<'support' | 'sales' | 'payments' | 'users'>('support');
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [searchUserQuery, setSearchUserQuery] = useState('');
  
  // Selected user for membership / credit action
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'pilot' | 'pro' | 'agency'>('pro');
  const [planMonths, setPlanMonths] = useState<number>(1);
  const [creditsToAdd, setCreditsToAdd] = useState<number>(50);
  const [paymentMethod, setPaymentMethod] = useState<'pago_movil' | 'binance' | 'btc' | 'transferencia' | 'efectivo'>('pago_movil');
  const [paymentRefCode, setPaymentRefCode] = useState('');
  const [paymentAmountBs, setPaymentAmountBs] = useState<string>('');
  const [paymentAmountUsd, setPaymentAmountUsd] = useState<string>('');
  const [isProcessingSale, setIsProcessingSale] = useState(false);
  const [saleSuccessMessage, setSaleSuccessMessage] = useState<string | null>(null);

  // Real-time Firestore sync of users
  useEffect(() => {
    try {
      const unsub = onSnapshot(collection(db, 'users'), (snapshot) => {
        const users: UserProfile[] = [];
        snapshot.forEach((docSnap) => {
          users.push({ id: docSnap.id, ...docSnap.data() } as UserProfile);
        });
        setUsersList(users);
        setLoadingUsers(false);
      }, (err) => {
        console.warn("[SALES PORTAL] Error syncing users:", err);
        setLoadingUsers(false);
      });
      return () => unsub();
    } catch (e) {
      setLoadingUsers(false);
    }
  }, []);

  // Filtered users for CRM search
  const filteredUsers = usersList.filter((u) => {
    const q = searchUserQuery.toLowerCase();
    const name = (u.name || '').toLowerCase();
    const email = (u.email || '').toLowerCase();
    const id = (u.id || '').toLowerCase();
    return name.includes(q) || email.includes(q) || id.includes(q);
  });

  // Pending payments list
  const pendingPayments = usersList.filter(
    (u) => u.pagoMovilRequest && u.pagoMovilRequest.status === 'pending'
  );

  // Handle Plan Activation & Credit Assignment
  const handleAssignPlanAndCredits = async (targetUser: UserProfile) => {
    if (!targetUser.id) return;
    setIsProcessingSale(true);
    setSaleSuccessMessage(null);

    try {
      let imageLimit = 10;
      let targetCredits = 10;
      let isPremium = true;

      if (selectedPlan === 'pilot') {
        imageLimit = 25;
        targetCredits = 25;
      } else if (selectedPlan === 'pro') {
        imageLimit = 70;
        targetCredits = 70;
      } else if (selectedPlan === 'agency') {
        imageLimit = 150;
        targetCredits = 150;
      } else {
        isPremium = false;
        imageLimit = 3;
        targetCredits = 3;
      }

      // Calculate expiration date
      const expireDate = new Date();
      expireDate.setMonth(expireDate.getMonth() + planMonths);

      const existingCredits = targetUser.credits ?? 0;
      const finalCredits = existingCredits + creditsToAdd;

      const userRef = doc(db, 'users', targetUser.id);
      await updateDoc(userRef, {
        isPremium,
        activePlan: selectedPlan,
        membershipMonths: planMonths,
        membershipExpiresAt: expireDate.toISOString(),
        credits: finalCredits,
        'apiConsumption.monthlyImagesLimit': imageLimit,
        'apiConsumption.monthlyImagesUsed': 0, // Reset usage on purchase
        lastSaleRecorded: {
          timestamp: new Date().toISOString(),
          agentEmail: profile.email || 'agente_ventas@futura.com',
          plan: selectedPlan,
          months: planMonths,
          creditsAdded: creditsToAdd,
          paymentMethod,
          reference: paymentRefCode || 'DIRECT_AGENT_ACTIVATION',
          amountUsd: paymentAmountUsd || (selectedPlan === 'pilot' ? 10.00 : selectedPlan === 'pro' ? 22.00 : 45.00),
          amountBs: paymentAmountBs || '0.00'
        }
      });

      // Audit Log for Owner Inspection
      await logOperatorAction({
        operatorEmail: profile.email || auth.currentUser?.email || '',
        operatorName: profile.name || auth.currentUser?.displayName || 'Agente de Ventas',
        operatorRole: profile.roles?.includes('Administrador Principal') ? 'Dueño Administrador' : 'Agente de Ventas',
        actionType: 'MEMBERSHIP_ACTIVATION',
        targetUserId: targetUser.id,
        targetUserEmail: targetUser.email,
        targetUserName: targetUser.name,
        description: `Activó Membresía ${selectedPlan.toUpperCase()} (${planMonths} mes/es) y acreditó +${creditsToAdd} créditos`,
        metadata: {
          plan: selectedPlan,
          months: planMonths,
          creditsAdded: creditsToAdd,
          paymentMethod,
          reference: paymentRefCode || 'DIRECT_AGENT_ACTIVATION',
          amountUsd: paymentAmountUsd || (selectedPlan === 'pilot' ? 10.00 : selectedPlan === 'pro' ? 22.00 : 45.00),
          amountBs: paymentAmountBs || '0.00'
        }
      });

      setSaleSuccessMessage(`¡Plan "${selectedPlan.toUpperCase()}" y +${creditsToAdd} créditos activados exitosamente para ${targetUser.name || targetUser.email}!`);
      setPaymentRefCode('');
      setPaymentAmountBs('');
      setPaymentAmountUsd('');
    } catch (err: any) {
      console.error("[SALES PORTAL] Error activating plan:", err);
      alert(`Error al procesar activación: ${err?.message || err}`);
    } finally {
      setIsProcessingSale(false);
    }
  };

  // Quick Credit Recharge
  const handleQuickAddCredits = async (targetUser: UserProfile, amount: number) => {
    if (!targetUser.id) return;
    try {
      const current = targetUser.credits ?? 0;
      const userRef = doc(db, 'users', targetUser.id);
      await updateDoc(userRef, {
        credits: current + amount
      });

      // Audit Log
      await logOperatorAction({
        operatorEmail: profile.email || auth.currentUser?.email || '',
        operatorName: profile.name || auth.currentUser?.displayName || 'Agente de Ventas',
        operatorRole: 'Agente de Ventas',
        actionType: 'CREDITS_RECHARGE',
        targetUserId: targetUser.id,
        targetUserEmail: targetUser.email,
        targetUserName: targetUser.name,
        description: `Recargó +${amount} créditos a la cuenta de ${targetUser.name || targetUser.email}`,
        metadata: {
          creditsAdded: amount,
          creditsBefore: current,
          creditsAfter: current + amount
        }
      });

      setSaleSuccessMessage(`¡Se añadieron +${amount} créditos a ${targetUser.name || targetUser.email}!`);
    } catch (err: any) {
      alert(`Error al recargar créditos: ${err?.message || err}`);
    }
  };

  // Approve Payment Voucher
  const handleApproveVoucher = async (targetUser: UserProfile) => {
    if (!targetUser.id || !targetUser.pagoMovilRequest) return;
    try {
      const userRef = doc(db, 'users', targetUser.id);
      const expireDate = new Date();
      expireDate.setMonth(expireDate.getMonth() + 1);

      await updateDoc(userRef, {
        isPremium: true,
        activePlan: 'pro',
        membershipMonths: 1,
        membershipExpiresAt: expireDate.toISOString(),
        credits: (targetUser.credits ?? 0) + 100,
        'apiConsumption.monthlyImagesLimit': 100,
        'apiConsumption.monthlyImagesUsed': 0,
        'pagoMovilRequest.status': 'approved',
        'pagoMovilRequest.approvedAt': new Date().toISOString()
      });

      // Audit Log
      await logOperatorAction({
        operatorEmail: profile.email || auth.currentUser?.email || '',
        operatorName: profile.name || auth.currentUser?.displayName || 'Agente de Ventas',
        operatorRole: 'Agente de Ventas',
        actionType: 'PAYMENT_APPROVAL',
        targetUserId: targetUser.id,
        targetUserEmail: targetUser.email,
        targetUserName: targetUser.name,
        description: `Aprobó comprobante de pago de $${targetUser.pagoMovilRequest?.amountUsd || '19.99'} (${targetUser.pagoMovilRequest?.reference}) y activó PRO`,
        metadata: {
          ...targetUser.pagoMovilRequest
        }
      });

      alert(`Pago de ${targetUser.name || targetUser.email} APROBADO. Membresía PRO activada.`);
    } catch (err: any) {
      alert(`Error al aprobar: ${err?.message || err}`);
    }
  };

  return (
    <div className="space-y-6 text-left max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-[2.5rem] border border-brand-primary/20 bg-gradient-to-br from-brand-primary/[0.08] via-surface-950/80 to-transparent relative overflow-hidden shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-primary/20 to-amber-500/10 border border-brand-primary/30 flex items-center justify-center text-brand-primary shadow-xl shadow-brand-primary/10 shrink-0">
              <Headphones className="w-7 h-7 text-brand-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-display">
                  Centro de Agentes de Ventas & Soporte
                </h2>
                <span className="px-2.5 py-0.5 bg-brand-primary/15 border border-brand-primary/30 text-brand-primary text-[9px] font-mono uppercase font-black tracking-widest rounded-full">
                  FUTURA CRM & SALES
                </span>
              </div>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                Atención a clientes en línea, administración y activación de membresías, y control de recargas de créditos.
              </p>
            </div>
          </div>

          {/* Quick stats badge */}
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-black/50 border border-white/10 rounded-xl">
              <span className="text-[9px] font-mono text-slate-400 block">Tickets Abiertos</span>
              <span className="text-sm font-mono font-black text-amber-400">En Vivo</span>
            </div>
            <div className="px-4 py-2 bg-black/50 border border-white/10 rounded-xl">
              <span className="text-[9px] font-mono text-slate-400 block">Pagos Pendientes</span>
              <span className="text-sm font-mono font-black text-emerald-400">{pendingPayments.length}</span>
            </div>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 border-t border-white/5 pt-4 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveSubTab('support')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-2",
              activeSubTab === 'support'
                ? "bg-brand-primary text-surface-950 shadow-md font-black"
                : "bg-white/5 text-slate-400 hover:text-white"
            )}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat de Soporte en Línea</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('sales')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-2",
              activeSubTab === 'sales'
                ? "bg-brand-primary text-surface-950 shadow-md font-black"
                : "bg-white/5 text-slate-400 hover:text-white"
            )}
          >
            <Crown className="w-4 h-4" />
            <span>Venta & Activación de Membresías</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('payments')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-2 relative",
              activeSubTab === 'payments'
                ? "bg-brand-primary text-surface-950 shadow-md font-black"
                : "bg-white/5 text-slate-400 hover:text-white"
            )}
          >
            <DollarSign className="w-4 h-4" />
            <span>Validación de Pagos</span>
            {pendingPayments.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[9px] font-bold">
                {pendingPayments.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('users')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-2",
              activeSubTab === 'users'
                ? "bg-brand-primary text-surface-950 shadow-md font-black"
                : "bg-white/5 text-slate-400 hover:text-white"
            )}
          >
            <Users className="w-4 h-4" />
            <span>Directorio de Clientes ({usersList.length})</span>
          </button>
        </div>
      </div>

      {/* Success Alert */}
      {saleSuccessMessage && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-emerald-950/70 border border-emerald-500/40 rounded-2xl flex items-center justify-between gap-3 text-emerald-200"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <p className="text-xs font-mono font-bold text-white">{saleSuccessMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => setSaleSuccessMessage(null)}
            className="p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      {/* TAB 1: Real-time Customer Support Console */}
      {activeSubTab === 'support' && (
        <div className="space-y-4">
          <AdminSupportConsole />
        </div>
      )}

      {/* TAB 2: Membership Sales & Credit Activation Desk */}
      {activeSubTab === 'sales' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Client Search & Selection */}
          <div className="lg:col-span-5 space-y-4">
            <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-3">
              <h3 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Search className="w-4 h-4 text-brand-primary" />
                <span>1. Seleccionar Cliente</span>
              </h3>

              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar por nombre, correo o ID..."
                  value={searchUserQuery}
                  onChange={(e) => setSearchUserQuery(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-brand-primary/50"
                />
              </div>

              {/* Users list */}
              <div className="max-h-72 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                {loadingUsers ? (
                  <div className="py-8 text-center text-xs text-slate-500 font-mono">
                    <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-2 text-brand-primary" />
                    Cargando usuarios...
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500 font-mono">
                    No se encontraron clientes.
                  </div>
                ) : (
                  filteredUsers.map((u) => {
                    const isSelected = selectedUser?.id === u.id;
                    return (
                      <div
                        key={u.id}
                        onClick={() => setSelectedUser(u)}
                        className={cn(
                          "p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 text-left",
                          isSelected
                            ? "bg-brand-primary/15 border-brand-primary shadow-sm"
                            : "bg-black/40 border-white/5 hover:border-white/20 hover:bg-black/60"
                        )}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{u.name || "Sin nombre"}</p>
                          <p className="text-[10px] font-mono text-slate-400 truncate">{u.email || u.id}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className={cn(
                            "inline-block px-2 py-0.5 rounded text-[8px] font-mono font-black uppercase",
                            u.isPremium ? "bg-amber-400/10 text-amber-400 border border-amber-400/20" : "bg-white/5 text-slate-400"
                          )}>
                            {u.activePlan?.toUpperCase() || (u.isPremium ? "PRO" : "DEMO")}
                          </span>
                          <p className="text-[9px] font-mono text-emerald-400 mt-0.5">
                            {u.credits ?? 0} pts
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Quick Credit Recharge Buttons for Selected User */}
            {selectedUser && (
              <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Coins className="w-4 h-4 text-amber-400" />
                    <span>Recarga Rápida de Créditos</span>
                  </h4>
                  <span className="text-[10px] font-mono text-slate-400">
                    Actual: <strong className="text-white">{selectedUser.credits ?? 0}</strong>
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[10, 25, 50, 100].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => handleQuickAddCredits(selectedUser, amt)}
                      className="py-2 bg-amber-400/10 hover:bg-amber-400 text-amber-400 hover:text-surface-950 border border-amber-400/20 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer text-center"
                    >
                      +{amt} pts
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Plan Configuration & Checkout Form */}
          <div className="lg:col-span-7 space-y-4">
            <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-5">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h3 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Crown className="w-4 h-4 text-brand-primary" />
                  <span>2. Configurar Plan & Asignación</span>
                </h3>
                {selectedUser && (
                  <span className="text-xs font-mono text-brand-primary bg-brand-primary/10 px-2.5 py-0.5 rounded-full border border-brand-primary/20 font-bold">
                    Cliente: {selectedUser.name || selectedUser.email}
                  </span>
                )}
              </div>

              {!selectedUser ? (
                <div className="py-16 text-center text-slate-500 font-mono text-xs space-y-2">
                  <UserCheck className="w-8 h-8 text-slate-600 mx-auto" />
                  <p>Por favor selecciona un cliente en el panel izquierdo para activar su membresía.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Select Plan */}
                  <div>
                    <label className="text-xs font-mono text-slate-400 block mb-2">Selecciona la Membresía a Activar:</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        { id: 'pilot', name: 'Plan Pilot', price: '$10.00', renders: '25 diseños', badge: 'INICIO' },
                        { id: 'pro', name: 'Plan PRO Elite', price: '$22.00', renders: '70 diseños', badge: 'RECOMENDADO' },
                        { id: 'agency', name: 'Plan Agency', price: '$45.00', renders: '150 diseños', badge: 'MÁXIMO' },
                      ].map((p) => (
                        <div
                          key={p.id}
                          onClick={() => {
                            setSelectedPlan(p.id as any);
                            setCreditsToAdd(p.id === 'pilot' ? 25 : p.id === 'pro' ? 70 : 150);
                          }}
                          className={cn(
                            "p-3 rounded-xl border transition-all cursor-pointer text-left space-y-1 relative",
                            selectedPlan === p.id
                              ? "bg-brand-primary/15 border-brand-primary shadow-sm"
                              : "bg-black/40 border-white/10 hover:border-white/20"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white">{p.name}</span>
                            <span className="text-[8px] font-mono text-brand-primary bg-brand-primary/10 px-1.5 py-0.5 rounded font-black">
                              {p.badge}
                            </span>
                          </div>
                          <p className="text-sm font-mono font-black text-emerald-400">{p.price}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{p.renders}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Months & Extra Credits */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-mono text-slate-400 block mb-1">Duración (Meses):</label>
                      <select
                        value={planMonths}
                        onChange={(e) => setPlanMonths(Number(e.target.value))}
                        className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-brand-primary"
                      >
                        <option value={1}>1 Mes</option>
                        <option value={3}>3 Meses (Trimestral)</option>
                        <option value={6}>6 Meses (Semestral)</option>
                        <option value={12}>12 Meses (Anual VIP)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-mono text-slate-400 block mb-1">Créditos de Render a Cargar:</label>
                      <input
                        type="number"
                        value={creditsToAdd}
                        onChange={(e) => setCreditsToAdd(Number(e.target.value))}
                        className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-brand-primary font-mono"
                      />
                    </div>
                  </div>

                  {/* Payment Method & Reference */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/5">
                    <div>
                      <label className="text-xs font-mono text-slate-400 block mb-1">Método de Pago:</label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as any)}
                        className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-brand-primary"
                      >
                        <option value="pago_movil">PagoMóvil (BDT / BDV)</option>
                        <option value="binance">Binance Pay (USDT)</option>
                        <option value="btc">Bitcoin (BTC)</option>
                        <option value="transferencia">Transferencia Bancaria</option>
                        <option value="efectivo">Efectivo / Directo</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-mono text-slate-400 block mb-1">Código / Referencia de Pago:</label>
                      <input
                        type="text"
                        placeholder="Ej: 12345678 o TXID"
                        value={paymentRefCode}
                        onChange={(e) => setPaymentRefCode(e.target.value)}
                        className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-brand-primary font-mono"
                      />
                    </div>
                  </div>

                  {/* Amounts */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-mono text-slate-400 block mb-1">Monto en USD ($):</label>
                      <input
                        type="number"
                        placeholder="Ej: 19.99"
                        value={paymentAmountUsd}
                        onChange={(e) => setPaymentAmountUsd(e.target.value)}
                        className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-brand-primary font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-slate-400 block mb-1">Monto en Bolívares (Bs):</label>
                      <input
                        type="text"
                        placeholder="Ej: 1,250.00"
                        value={paymentAmountBs}
                        onChange={(e) => setPaymentAmountBs(e.target.value)}
                        className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-brand-primary font-mono"
                      />
                    </div>
                  </div>

                  {/* Submit Action */}
                  <button
                    type="button"
                    onClick={() => handleAssignPlanAndCredits(selectedUser)}
                    disabled={isProcessingSale}
                    className="w-full py-3.5 bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-black rounded-xl text-xs sm:text-sm font-mono flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-brand-primary/20 mt-2 disabled:opacity-40"
                  >
                    {isProcessingSale ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Procesando Activación...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 stroke-[3]" />
                        <span>Activar Plan {selectedPlan.toUpperCase()} y Asignar Créditos 🚀</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Payment Verification & Vouchers */}
      {activeSubTab === 'payments' && (
        <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-brand-primary" />
              <span>Comprobantes de Pago Registrados ({pendingPayments.length} pendientes)</span>
            </h3>
          </div>

          {pendingPayments.length === 0 ? (
            <div className="py-12 text-center text-slate-500 font-mono text-xs space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <p>No hay reportes de pago pendientes por verificar en este momento.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingPayments.map((u) => {
                const req = u.pagoMovilRequest!;
                return (
                  <div
                    key={u.id}
                    className="bg-[#12141d] border border-amber-500/30 rounded-2xl p-4 space-y-3 shadow-lg flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white truncate">{u.name || u.email}</span>
                        <span className="px-2 py-0.5 bg-amber-400/10 text-amber-400 text-[9px] font-mono font-bold rounded-full border border-amber-400/20">
                          PENDIENTE
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-black/40 p-2.5 rounded-xl border border-white/5">
                        <div>
                          <span className="text-slate-400 block text-[9px]">Banco:</span>
                          <span className="text-slate-200 font-bold">{req.bank || 'BDT / BDV'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px]">Referencia:</span>
                          <span className="text-brand-primary font-bold">{req.reference}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px]">Monto:</span>
                          <span className="text-emerald-400 font-bold">${req.amountUsd} / {req.amountBs} Bs</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px]">Teléfono:</span>
                          <span className="text-slate-200">{req.phone}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-white/5">
                      <button
                        type="button"
                        onClick={() => handleApproveVoucher(u)}
                        className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Aprobar y Activar PRO</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Users Directory */}
      {activeSubTab === 'users' && (
        <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-primary" />
              <span>Directorio Completo de Clientes ({usersList.length})</span>
            </h3>
            <input
              type="text"
              placeholder="Filtrar por nombre o email..."
              value={searchUserQuery}
              onChange={(e) => setSearchUserQuery(e.target.value)}
              className="bg-black/50 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white outline-none w-60"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredUsers.map((u) => (
              <div
                key={u.id}
                className="bg-[#12141e] border border-white/5 hover:border-white/20 rounded-2xl p-4 space-y-2.5 transition-all text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{u.name || "Sin nombre"}</p>
                    <p className="text-[10px] font-mono text-slate-400 truncate">{u.email || u.id}</p>
                  </div>
                  <span className={cn(
                    "px-2 py-0.5 rounded text-[8px] font-mono font-black uppercase shrink-0",
                    u.isPremium ? "bg-amber-400/10 text-amber-400 border border-amber-400/20" : "bg-white/5 text-slate-400"
                  )}>
                    {u.activePlan?.toUpperCase() || (u.isPremium ? "PRO" : "DEMO")}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[10px] font-mono pt-2 border-t border-white/5 text-slate-400">
                  <span>Créditos: <strong className="text-emerald-400">{u.credits ?? 0} pts</strong></span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUser(u);
                      setActiveSubTab('sales');
                    }}
                    className="text-brand-primary hover:underline font-bold cursor-pointer"
                  >
                    Administrar →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
