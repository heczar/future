/**
 * AdminUnifiedDirectory.tsx
 * Consola Maestra Unificada de Cuentas, Directorio, Aprobaciones y Ecosistema
 * Centraliza en UNA SOLA CONSOLA:
 * 1. Aprobación y Rechazo de Membresías Web (Pilot, Pro, Agency)
 * 2. Aprobación y Rechazo de FUTURA LITE (WhatsApp bot)
 * 3. Aprobación y Recarga de Créditos Adicionales
 * 4. Directorio Maestro con fusión Web + WhatsApp
 * 5. Ecosistema de Edición Integral de Cuentas (Plan, Créditos, Roles, Accesos)
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Smartphone, 
  DollarSign, 
  RefreshCw, 
  CheckCircle2, 
  ExternalLink,
  Coins,
  Search,
  Zap,
  Mail,
  User,
  ShieldCheck,
  MessageSquare,
  AlertTriangle,
  X,
  Crown,
  Check,
  Edit3,
  Trash2,
  Send,
  Calendar,
  Lock,
  Sparkles,
  ArrowUpRight,
  Filter,
  Eye,
  Shield,
  Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { 
  collection, 
  doc, 
  onSnapshot, 
  query, 
  setDoc, 
  deleteDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { logOperatorAction } from '../services/auditLogger';

export interface WhatsAppUser {
  phone: string;
  name: string;
  email?: string;
  plan: string;
  credits: number;
  hasWebMembership: boolean;
  isVerified: boolean;
  linkedAt: string;
  updatedAt: string;
}

export interface PaymentOrder {
  id: string;
  phone: string;
  name: string;
  email?: string;
  item: string;
  amountUsd: number;
  reference: string;
  paymentMethod: string;
  status: string;
  createdAt: string;
}

export interface WebUser {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  activePlan?: string;
  credits?: number;
  isPremium?: boolean;
  membershipExpiresAt?: string;
  membershipMonths?: number;
  roles?: string[];
  hasSalesAgentAccess?: boolean;
  hasCrmAccess?: boolean;
  pagoMovilRequest?: {
    reference?: string;
    amountUsd?: number;
    amountBs?: number;
    paymentMethod?: string;
    requestedPlan?: string;
    status?: string;
    proofUrl?: string;
    createdAt?: string;
    approvedAt?: string;
    rejectedAt?: string;
  } | null;
  apiConsumption?: {
    monthlyImagesLimit?: number;
    monthlyImagesUsed?: number;
  };
}

export interface UnifiedAccount {
  id: string; // phone or web uid
  webUid?: string;
  phone?: string;
  email?: string;
  name: string;
  plan: string;
  credits: number;
  isPremium: boolean;
  isWhatsAppActive: boolean;
  isWebActive: boolean;
  roles: string[];
  hasSalesAccess: boolean;
  isAdmin: boolean;
  membershipExpiresAt?: string;
  pagoMovilRequest?: WebUser['pagoMovilRequest'];
  waUser?: WhatsAppUser;
  webUser?: WebUser;
}

interface AdminUnifiedDirectoryProps {
  webUsers?: WebUser[];
  onApproveWebPayment?: (userId: string, userProfile: any, months?: number) => Promise<void>;
  onRejectWebPayment?: (userId: string, userProfile: any) => Promise<void>;
  onAdjustCredits?: (userId: string, userProfile: any, delta: number) => Promise<void>;
  onTogglePremium?: (userId: string, userProfile: any) => Promise<void>;
}

export default function AdminUnifiedDirectory({
  webUsers: propWebUsers,
  onApproveWebPayment,
  onRejectWebPayment,
  onAdjustCredits,
  onTogglePremium
}: AdminUnifiedDirectoryProps) {
  // Remote states
  const [waUsers, setWaUsers] = useState<WhatsAppUser[]>([]);
  const [waPaymentOrders, setWaPaymentOrders] = useState<PaymentOrder[]>([]);
  const [firestoreUsers, setFirestoreUsers] = useState<WebUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'pending' | 'memberships' | 'lite' | 'free' | 'admins'>('all');

  // Direct enable form state
  const [phoneInput, setPhoneInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [planInput, setPlanInput] = useState('FUTURA LITE');
  const [creditsInput, setCreditsInput] = useState('15');

  // Account Editor Modal State
  const [editingAccount, setEditingAccount] = useState<UnifiedAccount | null>(null);
  const [editForm, setEditForm] = useState<{
    name: string;
    email: string;
    phone: string;
    plan: string;
    credits: number;
    isPremium: boolean;
    isWhatsAppActive: boolean;
    hasSalesAccess: boolean;
    isAdmin: boolean;
    expiresInMonths: number;
  }>({
    name: '',
    email: '',
    phone: '',
    plan: 'free',
    credits: 1,
    isPremium: false,
    isWhatsAppActive: false,
    hasSalesAccess: false,
    isAdmin: false,
    expiresInMonths: 1
  });

  // Proof Image Preview Modal
  const [previewProofUrl, setPreviewProofUrl] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // 1. Fetch WhatsApp Data
  const fetchWhatsAppData = async () => {
    try {
      const res = await fetch('/api/admin/whatsapp/data');
      if (res.ok) {
        const data = await res.json();
        setWaUsers(Object.values(data.users || {}));
        setWaPaymentOrders(data.paymentOrders || []);
      }
    } catch (e) {
      console.warn('Error fetching whatsapp admin data:', e);
    }
  };

  // 2. Fetch Firestore Users if not passed via props
  useEffect(() => {
    fetchWhatsAppData();
    const interval = setInterval(fetchWhatsAppData, 7000);

    let unsubscribe: (() => void) | undefined;
    if (!propWebUsers || propWebUsers.length === 0) {
      setLoading(true);
      const q = query(collection(db, 'users'));
      unsubscribe = onSnapshot(q, (snap) => {
        const list: WebUser[] = snap.docs.map(d => ({
          id: d.id,
          ...d.data()
        }));
        setFirestoreUsers(list);
        setLoading(false);
      }, (err) => {
        console.warn('Firestore users sync skipped/denied:', err);
        setLoading(false);
      });
    }

    return () => {
      clearInterval(interval);
      if (unsubscribe) unsubscribe();
    };
  }, [propWebUsers]);

  const activeWebUsers = useMemo(() => {
    return (propWebUsers && propWebUsers.length > 0) ? propWebUsers : firestoreUsers;
  }, [propWebUsers, firestoreUsers]);

  // 3. MERGE ALL USERS INTO UNIFIED ACCOUNTS
  const unifiedAccounts: UnifiedAccount[] = useMemo(() => {
    const map = new Map<string, UnifiedAccount>();

    // A) Process Web Users first
    activeWebUsers.forEach(wu => {
      const cleanPhone = (wu.phone || '').replace(/\D/g, '');
      const normEmail = (wu.email || '').toLowerCase().trim();
      const key = normEmail || cleanPhone || wu.id;

      const isAdmin = wu.roles?.includes('Administrador Principal') || normEmail === 'heczaroficial@gmail.com';
      const hasSales = Boolean(wu.hasSalesAgentAccess || wu.hasCrmAccess || wu.roles?.includes('Agente de Ventas'));
      const plan = (wu.activePlan || (wu.isPremium ? 'pro' : 'free')).toUpperCase();

      map.set(key, {
        id: wu.id,
        webUid: wu.id,
        phone: cleanPhone,
        email: normEmail,
        name: wu.name || (normEmail ? normEmail.split('@')[0] : 'Usuario Web'),
        plan,
        credits: wu.credits !== undefined ? wu.credits : (wu.isPremium ? 45 : 1),
        isPremium: Boolean(wu.isPremium),
        isWhatsAppActive: false,
        isWebActive: true,
        roles: wu.roles || (isAdmin ? ['Administrador Principal'] : ['Líder']),
        hasSalesAccess: hasSales,
        isAdmin,
        membershipExpiresAt: wu.membershipExpiresAt,
        pagoMovilRequest: wu.pagoMovilRequest,
        webUser: wu
      });
    });

    // B) Merge or add WhatsApp Users
    waUsers.forEach(wau => {
      const cleanPhone = (wau.phone || '').replace(/\D/g, '');
      const normEmail = (wau.email || '').toLowerCase().trim();

      // Find match by email or phone
      let matchKey = '';
      if (normEmail && map.has(normEmail)) {
        matchKey = normEmail;
      } else {
        for (const [k, v] of map.entries()) {
          if (v.phone && v.phone === cleanPhone) {
            matchKey = k;
            break;
          }
        }
      }

      if (matchKey && map.has(matchKey)) {
        const existing = map.get(matchKey)!;
        existing.phone = existing.phone || cleanPhone;
        existing.isWhatsAppActive = Boolean(wau.isVerified);
        existing.waUser = wau;
        if (!existing.email && normEmail) existing.email = normEmail;
        // Keep highest plan
        if (wau.plan && wau.plan !== 'PROSPECTO' && existing.plan === 'FREE') {
          existing.plan = wau.plan;
        }
        map.set(matchKey, existing);
      } else {
        // WhatsApp-only account
        const key = cleanPhone || normEmail || `wa_${Date.now()}`;
        map.set(key, {
          id: cleanPhone,
          phone: cleanPhone,
          email: normEmail,
          name: wau.name || `Cliente +${cleanPhone}`,
          plan: wau.plan || 'FUTURA LITE',
          credits: wau.credits !== undefined ? wau.credits : 15,
          isPremium: wau.hasWebMembership || wau.plan !== 'PROSPECTO',
          isWhatsAppActive: Boolean(wau.isVerified),
          isWebActive: Boolean(wau.hasWebMembership),
          roles: ['Cliente'],
          hasSalesAccess: false,
          isAdmin: false,
          waUser: wau
        });
      }
    });

    return Array.from(map.values());
  }, [activeWebUsers, waUsers]);

  // 4. UNIFIED PENDING APPROVALS QUEUE
  const pendingApprovals = useMemo(() => {
    const list: Array<{
      type: 'WEB_MEMBERSHIP' | 'WA_ORDER';
      id: string;
      sourceId: string;
      title: string;
      category: string;
      clientName: string;
      phone: string;
      email: string;
      amountUsd: number;
      amountBs?: number;
      method: string;
      reference: string;
      proofUrl?: string;
      createdAt: string;
      rawWeb?: WebUser;
      rawWa?: PaymentOrder;
    }> = [];

    // A) Web Membership & Credit Top-ups
    activeWebUsers.forEach(u => {
      const pm = u.pagoMovilRequest;
      if (pm && pm.status === 'pending') {
        const planCode = pm.requestedPlan || 'pro';
        const isAddon = planCode.startsWith('addon_') || planCode.startsWith('pack_');
        let category = 'Fichas / Membresía Web';
        let title = `Plan ${planCode.toUpperCase()}`;
        if (planCode === 'pack_5') {
          category = 'Pack Micro (12 Fichas)';
          title = 'Pack Inicio (12 Fichas)';
        } else if (planCode === 'pack_15') {
          category = 'Pack Crecimiento Pro (45 Fichas)';
          title = 'Pack Pro Boost (45 Fichas)';
        } else if (planCode === 'pack_30') {
          category = 'Pack Estudio Master (100 Fichas)';
          title = 'Pack Master (100 Fichas)';
        } else if (planCode === 'vip_service' || planCode === 'vip') {
          category = 'Servicio VIP Llave en Mano';
          title = 'Servicio VIP Llave en Mano';
        } else if (planCode.startsWith('addon_')) {
          category = 'Recarga de Fichas Web';
          title = `Recarga +${planCode.replace('addon_', '')} Fichas`;
        } else if (planCode === 'lite') {
          category = 'FUTURA LITE (Web)';
        }

        list.push({
          type: 'WEB_MEMBERSHIP',
          id: `web_${u.id}_${pm.reference || Date.now()}`,
          sourceId: u.id,
          title,
          category,
          clientName: u.name || u.email || 'Cliente Web',
          phone: u.phone || '',
          email: u.email || '',
          amountUsd: pm.amountUsd || 0,
          amountBs: pm.amountBs,
          method: pm.paymentMethod || 'Pago Móvil Banesco',
          reference: pm.reference || 'N/A',
          proofUrl: pm.proofUrl,
          createdAt: pm.createdAt || new Date().toISOString(),
          rawWeb: u
        });
      }
    });

    // B) WhatsApp Orders (FUTURA LITE & WhatsApp Top-ups)
    waPaymentOrders.forEach(o => {
      if (o.status === 'PENDING_VERIFICATION') {
        const isLite = o.item.toLowerCase().includes('lite');
        list.push({
          type: 'WA_ORDER',
          id: `wa_${o.id}`,
          sourceId: o.id,
          title: o.item || 'Suscripción WhatsApp',
          category: isLite ? 'FUTURA LITE (WhatsApp Bot)' : 'Recarga de Diseños WhatsApp',
          clientName: o.name || `+${o.phone}`,
          phone: o.phone,
          email: o.email || '',
          amountUsd: o.amountUsd || 15,
          method: o.paymentMethod || 'Pago Móvil',
          reference: o.reference || 'N/A',
          createdAt: o.createdAt || new Date().toISOString(),
          rawWa: o
        });
      }
    });

    return list;
  }, [activeWebUsers, waPaymentOrders]);

  // 5. APPROVAL & REJECTION HANDLERS
  const handleApprovePending = async (item: typeof pendingApprovals[0]) => {
    setActionLoading(true);
    try {
      if (item.type === 'WEB_MEMBERSHIP' && item.rawWeb) {
        if (onApproveWebPayment) {
          await onApproveWebPayment(item.sourceId, item.rawWeb, 1);
        } else {
          // Direct fallback to Firestore update
          const userRef = doc(db, 'users', item.sourceId);
          const req = item.rawWeb.pagoMovilRequest;
          const requestedPlan = req?.requestedPlan || 'pro';
          
          let activePlan = requestedPlan;
          let addedCredits = 45;
          if (requestedPlan === 'pack_5') {
            addedCredits = 12;
            activePlan = 'pack_5';
          } else if (requestedPlan === 'pack_15') {
            addedCredits = 45;
            activePlan = 'pack_15';
          } else if (requestedPlan === 'pack_30') {
            addedCredits = 100;
            activePlan = 'pack_30';
          } else if (requestedPlan === 'vip_service' || requestedPlan === 'vip') {
            addedCredits = 300;
            activePlan = 'vip';
          } else if (requestedPlan.startsWith('addon_')) {
            addedCredits = Number(requestedPlan.replace('addon_', '')) || 25;
            activePlan = item.rawWeb.activePlan || 'pro';
          } else if (requestedPlan === 'pilot') {
            addedCredits = 25;
          } else if (requestedPlan === 'agency') {
            addedCredits = 150;
          }

          // Fichas vitalicias sin vencimiento
          const exp = "2050-12-31T00:00:00.000Z";

          await setDoc(userRef, {
            ...item.rawWeb,
            isPremium: true,
            activePlan,
            credits: (item.rawWeb.credits || 0) + addedCredits,
            membershipExpiresAt: exp,
            pagoMovilRequest: {
              ...req,
              status: 'approved',
              approvedAt: new Date().toISOString()
            }
          }, { merge: true });
        }

        // Notify WhatsApp if phone exists
        const cleanPhone = (item.phone || '').replace(/\D/g, '');
        if (cleanPhone) {
          await fetch('/api/admin/whatsapp/monitor', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'SEND_WHATSAPP_NOTICE',
              phone: cleanPhone,
              message: `🎉 *¡Tu Pago ha sido APROBADO!*\n\n• Concepto: *${item.title}*\n• Estado: *Activo & Acreditado*\n• Accede en: https://futura.com.ve`
            })
          }).catch(() => {});
        }

        showToast(`✓ Aprobado: ${item.title} de ${item.clientName}`);
      } else if (item.type === 'WA_ORDER') {
        const res = await fetch('/api/admin/whatsapp/monitor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'APPROVE_ORDER', orderId: item.sourceId })
        });
        if (res.ok) {
          showToast(`✓ Orden WhatsApp #${item.sourceId} aprobada y activada con éxito`);
          await fetchWhatsAppData();
        }
      }
    } catch (e: any) {
      alert(`Error al aprobar: ${e.message || String(e)}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectPending = async (item: typeof pendingApprovals[0]) => {
    if (!confirm(`¿Estás seguro de rechazar la solicitud de ${item.clientName}?`)) return;
    setActionLoading(true);
    try {
      if (item.type === 'WEB_MEMBERSHIP' && item.rawWeb) {
        if (onRejectWebPayment) {
          await onRejectWebPayment(item.sourceId, item.rawWeb);
        } else {
          const userRef = doc(db, 'users', item.sourceId);
          await setDoc(userRef, {
            ...item.rawWeb,
            pagoMovilRequest: {
              ...item.rawWeb.pagoMovilRequest,
              status: 'rejected',
              rejectedAt: new Date().toISOString()
            }
          }, { merge: true });
        }
        showToast(`Solicitud de ${item.clientName} rechazada`);
      } else if (item.type === 'WA_ORDER') {
        await fetch('/api/admin/whatsapp/monitor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'REJECT_ORDER', orderId: item.sourceId })
        });
        showToast(`Orden WhatsApp #${item.sourceId} rechazada`);
        await fetchWhatsAppData();
      }
    } catch (e: any) {
      alert(`Error al rechazar: ${e.message || String(e)}`);
    } finally {
      setActionLoading(false);
    }
  };

  // 6. DIRECT CLIENT ENABLE
  const handleDirectEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phoneInput.replace(/\D/g, '');
    if (!cleanPhone && !emailInput.trim()) {
      alert('Debes ingresar al menos un Teléfono o un Correo Electrónico');
      return;
    }

    setActionLoading(true);
    try {
      // If phone provided, enable on WhatsApp
      if (cleanPhone) {
        await fetch('/api/admin/whatsapp/monitor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'UNIFIED_ENABLE',
            phone: cleanPhone,
            email: emailInput.trim(),
            name: nameInput.trim() || 'Cliente FUTURA',
            plan: planInput,
            credits: Number(creditsInput || 15),
            notifyWhatsApp: true
          })
        });
      }

      // If email provided, also sync or create Firestore record if exists
      if (emailInput.trim()) {
        const normEmail = emailInput.trim().toLowerCase();
        const foundUser = activeWebUsers.find(candidate => Boolean(candidate?.email && candidate.email.toLowerCase() === normEmail));
        if (foundUser) {
          const targetUserDoc = doc(db, 'users', foundUser.id);
          const expDate = new Date();
          expDate.setMonth(expDate.getMonth() + 1);
          await setDoc(targetUserDoc, {
            ...foundUser,
            phone: cleanPhone || foundUser.phone,
            name: nameInput.trim() || foundUser.name,
            activePlan: planInput.toLowerCase(),
            credits: Number(creditsInput || 15),
            isPremium: true,
            membershipExpiresAt: expDate.toISOString()
          }, { merge: true });
        }
      }

      showToast(`✅ Acceso habilitado con éxito para ${nameInput || cleanPhone || emailInput}`);
      setPhoneInput('');
      setEmailInput('');
      setNameInput('');
      await fetchWhatsAppData();
    } catch (e: any) {
      alert(`Error en habilitación: ${e.message || String(e)}`);
    } finally {
      setActionLoading(false);
    }
  };

  // 7. OPEN MASTER ACCOUNT EDITOR
  const handleOpenEditAccount = (acc: UnifiedAccount) => {
    setEditingAccount(acc);
    setEditForm({
      name: acc.name || '',
      email: acc.email || '',
      phone: acc.phone || '',
      plan: acc.plan.toLowerCase(),
      credits: acc.credits || 0,
      isPremium: acc.isPremium,
      isWhatsAppActive: acc.isWhatsAppActive,
      hasSalesAccess: acc.hasSalesAccess,
      isAdmin: acc.isAdmin,
      expiresInMonths: 1
    });
  };

  // 8. SAVE MASTER ACCOUNT EDITS
  const handleSaveAccountEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAccount) return;
    setActionLoading(true);

    try {
      const cleanPhone = editForm.phone.replace(/\D/g, '');
      const normEmail = editForm.email.trim().toLowerCase();

      // A) Update Firestore Web User if linked
      if (editingAccount.webUid) {
        const userRef = doc(db, 'users', editingAccount.webUid);
        const roles = [...(editingAccount.webUser?.roles || ['Líder'])];
        if (editForm.isAdmin && !roles.includes('Administrador Principal')) {
          roles.push('Administrador Principal');
        } else if (!editForm.isAdmin) {
          const idx = roles.indexOf('Administrador Principal');
          if (idx !== -1) roles.splice(idx, 1);
        }

        if (editForm.hasSalesAccess && !roles.includes('Agente de Ventas')) {
          roles.push('Agente de Ventas');
        } else if (!editForm.hasSalesAccess) {
          const idx = roles.indexOf('Agente de Ventas');
          if (idx !== -1) roles.splice(idx, 1);
        }

        const exp = new Date();
        exp.setMonth(exp.getMonth() + editForm.expiresInMonths);

        await setDoc(userRef, {
          ...editingAccount.webUser,
          name: editForm.name,
          email: normEmail,
          phone: cleanPhone,
          activePlan: editForm.plan,
          credits: editForm.credits,
          isPremium: editForm.isPremium || editForm.plan !== 'free',
          roles,
          hasSalesAgentAccess: editForm.hasSalesAccess,
          hasCrmAccess: editForm.hasSalesAccess,
          membershipExpiresAt: exp.toISOString(),
          updatedAt: serverTimestamp()
        }, { merge: true });
      }

      // B) Update WhatsApp Store if phone exists
      if (cleanPhone) {
        await fetch('/api/admin/whatsapp/monitor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'UPDATE_USER',
            phone: cleanPhone,
            email: normEmail,
            name: editForm.name,
            plan: editForm.plan.toUpperCase(),
            credits: editForm.credits,
            isVerified: editForm.isWhatsAppActive,
            hasWebMembership: editForm.plan !== 'free' && editForm.plan !== 'futura lite'
          })
        });
      }

      showToast(`💾 Cuenta de ${editForm.name} guardada y sincronizada.`);
      setEditingAccount(null);
      await fetchWhatsAppData();
    } catch (e: any) {
      alert(`Error guardando cambios: ${e.message || String(e)}`);
    } finally {
      setActionLoading(false);
    }
  };

  // 9. QUICK RECHARGE MODAL / PROMPT
  const handleQuickRecharge = async (acc: UnifiedAccount) => {
    const amountStr = prompt(`¿Cuántos renders deseas añadir a ${acc.name}?`, '25');
    if (!amountStr || isNaN(Number(amountStr))) return;
    const amount = Number(amountStr);

    setActionLoading(true);
    try {
      if (acc.webUid) {
        const userRef = doc(db, 'users', acc.webUid);
        await setDoc(userRef, {
          credits: Math.max(0, (acc.credits || 0) + amount)
        }, { merge: true });
      }

      if (acc.phone) {
        await fetch('/api/admin/whatsapp/monitor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'ADD_CREDITS', phone: acc.phone, amount })
        });
      }

      showToast(`✓ +${amount} renders asignados a ${acc.name}`);
      await fetchWhatsAppData();
    } catch (e: any) {
      alert(`Error recargando: ${e.message || String(e)}`);
    } finally {
      setActionLoading(false);
    }
  };

  // 10. QUICK TOGGLE LITE
  const handleToggleLite = async (acc: UnifiedAccount) => {
    if (!acc.phone) {
      alert('Esta cuenta no tiene número de WhatsApp vinculado. Usa "Gestionar Cuenta" para asignarle uno.');
      return;
    }

    setActionLoading(true);
    try {
      const nextState = !acc.isWhatsAppActive;
      await fetch('/api/admin/whatsapp/monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'UPDATE_USER',
          phone: acc.phone,
          isVerified: nextState
        })
      });

      showToast(`FUTURA LITE para ${acc.name}: ${nextState ? 'ACTIVADO' : 'DESACTIVADO'}`);
      await fetchWhatsAppData();
    } catch (e: any) {
      alert(`Error alternando LITE: ${e.message || String(e)}`);
    } finally {
      setActionLoading(false);
    }
  };

  // 11. FILTER AND SEARCH LOGIC
  const filteredAccounts = useMemo(() => {
    return unifiedAccounts.filter(acc => {
      const term = searchQuery.toLowerCase().trim();
      const matchesSearch = !term || 
        acc.name.toLowerCase().includes(term) ||
        (acc.email || '').toLowerCase().includes(term) ||
        (acc.phone || '').includes(term) ||
        acc.plan.toLowerCase().includes(term);

      if (!matchesSearch) return false;

      if (filterType === 'pending') {
        return Boolean(acc.pagoMovilRequest?.status === 'pending');
      }
      if (filterType === 'memberships') {
        return ['PACK_5', 'PACK_15', 'PACK_30', 'VIP', 'PILOT', 'PRO', 'AGENCY', 'ULTRA'].includes(acc.plan.toUpperCase());
      }
      if (filterType === 'lite') {
        return acc.isWhatsAppActive || acc.plan.toUpperCase() === 'FUTURA LITE';
      }
      if (filterType === 'free') {
        return acc.plan.toUpperCase() === 'FREE' || acc.plan.toUpperCase() === 'PROSPECTO';
      }
      if (filterType === 'admins') {
        return acc.isAdmin || acc.hasSalesAccess;
      }
      return true;
    });
  }, [unifiedAccounts, searchQuery, filterType]);

  // Aggregate Metrics
  const totalRenders = unifiedAccounts.reduce((acc, u) => acc + (u.credits || 0), 0);
  const activeMembershipsCount = unifiedAccounts.filter(u => u.isPremium || u.plan !== 'FREE' && u.plan !== 'PROSPECTO').length;

  return (
    <div className="space-y-8 animate-fadeIn text-left max-w-7xl mx-auto font-sans">
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 right-6 z-50 bg-[#090d16] border border-emerald-500/50 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 font-mono text-xs"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_#34d399]" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CABECERA MAESTRA */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#080a11] border border-white/10 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-primary/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 flex-wrap mb-1.5">
            <span className="px-3 py-1 rounded-full text-[9px] font-mono font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              DIRECTORIO MAESTRO DE CUENTAS
            </span>
            <span className="px-3 py-1 rounded-full text-[9px] font-mono font-black uppercase tracking-wider bg-brand-primary/20 text-brand-primary border border-brand-primary/40">
              CONSOLA UNIFICADA DE APROBACIONES
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-black text-white tracking-tight">
            Ecosistema de Cuentas & Aprobaciones
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Consola centralizada para autorizar membresías, activar FUTURA LITE, validar recargas de renders y editar perfiles completos de la suite.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap relative z-10">
          <button
            onClick={() => {
              setLoading(true);
              fetchWhatsAppData().finally(() => setLoading(false));
              showToast('Sincronizando con base de datos...');
            }}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Sincronizar
          </button>
          <a
            href="https://app.whatchimp.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-bold flex items-center gap-1.5 transition-all"
          >
            <ExternalLink className="w-4 h-4" />
            WhatChimp Live
          </a>
        </div>
      </div>

      {/* COLA UNIFICADA DE APROBACIONES (LA CONSOLA DE APROBACIÓN Y RECHAZO) */}
      <div className={`p-6 sm:p-8 rounded-3xl border shadow-2xl transition-all ${
        pendingApprovals.length > 0 
          ? 'bg-gradient-to-br from-[#120e06] via-[#100c14] to-[#08090f] border-amber-500/40' 
          : 'bg-[#080a11] border-white/5'
      }`}>
        <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
              pendingApprovals.length > 0 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 animate-pulse' : 'bg-white/5 text-slate-400'
            }`}>
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                Cola Unificada de Aprobaciones
                {pendingApprovals.length > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-black bg-amber-500 text-black animate-pulse">
                    {pendingApprovals.length} PENDIENTES
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-400">
                Aprobación o rechazo directo de Membresías Web, órdenes FUTURA LITE y Recargas adicionales de créditos.
              </p>
            </div>
          </div>
        </div>

        {pendingApprovals.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/5 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-400/60 mx-auto" />
            <p className="text-sm font-bold text-white">No hay pagos ni membresías pendientes de conciliar</p>
            <p className="text-xs text-slate-500">
              Todas las órdenes de Pago Móvil, Binance, FUTURA LITE y recargas están al día.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingApprovals.map((req) => (
              <div 
                key={req.id}
                className="p-5 rounded-2xl bg-black/60 border border-amber-500/30 hover:border-amber-400/60 transition-all space-y-4 shadow-xl flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-black uppercase tracking-wider ${
                      req.type === 'WEB_MEMBERSHIP' 
                        ? 'bg-brand-primary/20 text-brand-primary border border-brand-primary/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {req.category}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base font-bold text-white tracking-tight">
                      {req.title}
                    </h4>
                    <p className="text-xs text-slate-300 font-medium">
                      Titular: <strong className="text-white">{req.clientName}</strong>
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1 font-mono text-[11px]">
                    <div className="flex justify-between text-slate-400">
                      <span>Monto:</span>
                      <strong className="text-emerald-400 text-xs">
                        ${req.amountUsd} USD {req.amountBs ? `(~${req.amountBs} Bs)` : ''}
                      </strong>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Método:</span>
                      <span className="text-slate-200">{req.method}</span>
                    </div>
                    <div className="flex justify-between text-slate-400 items-center">
                      <span>Referencia:</span>
                      <code className="text-amber-300 bg-amber-500/10 px-1 rounded font-bold">
                        {req.reference}
                      </code>
                    </div>
                    {req.email && (
                      <div className="flex justify-between text-slate-400">
                        <span>Correo:</span>
                        <span className="text-cyan-300 truncate max-w-[150px]">{req.email}</span>
                      </div>
                    )}
                    {req.phone && (
                      <div className="flex justify-between text-slate-400">
                        <span>WhatsApp:</span>
                        <span className="text-emerald-300">+{req.phone}</span>
                      </div>
                    )}
                  </div>

                  {req.proofUrl && (
                    <button
                      type="button"
                      onClick={() => setPreviewProofUrl(req.proofUrl!)}
                      className="w-full py-1.5 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-[10px] font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Ver Comprobante de Pago
                    </button>
                  )}
                </div>

                {/* BOTONES DE DECISIÓN: APROBAR / RECHAZAR */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => handleApprovePending(req)}
                    disabled={actionLoading}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    Aprobar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRejectPending(req)}
                    disabled={actionLoading}
                    className="w-full py-2.5 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    Rechazar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FORMULARIO DE ALTA RÁPIDA / HABILITACIÓN DIRECTA */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#081510] via-[#091018] to-[#070b10] border border-emerald-500/30 shadow-2xl">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-emerald-400" />
            Habilitación Directa de Cliente (WhatsApp + Web)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Ingresa los datos para autorizar a un cliente. El sistema sincroniza su número, su correo web, le otorga los renders y le envía una notificación inmediata por WhatsApp.
          </p>
        </div>

        <form onSubmit={handleDirectEnable} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div className="space-y-1.5">
            <label className="text-[11px] font-mono uppercase font-bold text-slate-300">
              Teléfono WhatsApp *
            </label>
            <input
              type="text"
              placeholder="584129486239"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white font-mono text-xs focus:border-emerald-500 outline-none"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-mono uppercase font-bold text-slate-300">
              Correo Web Oficial
            </label>
            <input
              type="email"
              placeholder="cliente@gmail.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white font-mono text-xs focus:border-emerald-500 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-mono uppercase font-bold text-slate-300">
              Nombre / Marca
            </label>
            <input
              type="text"
              placeholder="Pizzería Napoli"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs focus:border-emerald-500 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-mono uppercase font-bold text-slate-300">
              Membresía
            </label>
            <select
              value={planInput}
              onChange={(e) => {
                const p = e.target.value;
                setPlanInput(p);
                if (p === 'FUTURA LITE') setCreditsInput('15');
                if (p === 'PILOT') setCreditsInput('25');
                if (p === 'PRO') setCreditsInput('70');
                if (p === 'AGENCY') setCreditsInput('150');
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-emerald-500 outline-none cursor-pointer"
            >
              <option value="FUTURA LITE">FUTURA LITE (WhatsApp - $15)</option>
              <option value="PILOT">PILOT ($10 / 25 renders + Web)</option>
              <option value="PRO">PRO ($22 / 70 renders + Mockups 3D)</option>
              <option value="AGENCY">AGENCY ($45 / 150 renders + Manual)</option>
            </select>
          </div>

          <div>
            <button
              type="submit"
              disabled={actionLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-mono font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4" />
              ⚡ Habilitar Acceso
            </button>
          </div>
        </form>
      </div>

      {/* MÉTRICAS DE RESUMEN DEL ECOSISTEMA */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#090b14] border border-white/5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono uppercase tracking-wider mb-2">
            <span>Directorio Total</span>
            <User className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-white">
            {unifiedAccounts.length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Cuentas unificadas</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#090b14] border border-white/5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono uppercase tracking-wider mb-2">
            <span>Membresías Activas</span>
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-cyan-400">
            {activeMembershipsCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Web y WhatsApp</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#090b14] border border-white/5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono uppercase tracking-wider mb-2">
            <span>Renders Totales</span>
            <Coins className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-amber-400">
            {totalRenders}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Créditos en red</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#090b14] border border-white/5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono uppercase tracking-wider mb-2">
            <span>Pagos Pendientes</span>
            <DollarSign className="w-4 h-4 text-rose-400" />
          </div>
          <div className={`text-2xl sm:text-3xl font-mono font-bold ${pendingApprovals.length > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
            {pendingApprovals.length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Por confirmar</p>
        </div>
      </div>

      {/* DIRECTORIO MAESTRO DE CUENTAS */}
      <div className="rounded-3xl bg-[#090b14] border border-white/10 overflow-hidden shadow-2xl space-y-0">
        {/* BARRA DE BÚSQUEDA Y FILTROS */}
        <div className="p-5 border-b border-white/5 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-emerald-400" />
                Directorio Maestro de Cuentas (Web & WhatsApp)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Selecciona cualquier cuenta para editar sus planes, balance de créditos, accesos y permisos.
              </p>
            </div>

            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar por nombre, correo o teléfono..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono focus:border-cyan-500 outline-none"
              />
            </div>
          </div>

          {/* CHIPS DE FILTRO */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-mono">
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                filterType === 'all' 
                  ? 'bg-white text-black border-white font-bold' 
                  : 'bg-white/5 text-slate-400 border-white/5 hover:bg-white/10'
              }`}
            >
              Todos ({unifiedAccounts.length})
            </button>

            <button
              type="button"
              onClick={() => setFilterType('pending')}
              className={`px-3 py-1.5 rounded-xl border transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                filterType === 'pending' 
                  ? 'bg-amber-500 text-black border-amber-500 font-bold' 
                  : 'bg-amber-500/10 text-amber-300 border-amber-500/20 hover:bg-amber-500/20'
              }`}
            >
              <span>⚠️ Pendientes de Pago</span>
              <span className="px-1.5 py-0.2 rounded-full bg-black/30 text-[10px]">
                {pendingApprovals.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilterType('memberships')}
              className={`px-3 py-1.5 rounded-xl border transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                filterType === 'memberships' 
                  ? 'bg-cyan-500 text-black border-cyan-500 font-bold' 
                  : 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20 hover:bg-cyan-500/20'
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              Membresías Web ({unifiedAccounts.filter(u => ['PILOT', 'PRO', 'AGENCY', 'ULTRA'].includes(u.plan.toUpperCase())).length})
            </button>

            <button
              type="button"
              onClick={() => setFilterType('lite')}
              className={`px-3 py-1.5 rounded-xl border transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                filterType === 'lite' 
                  ? 'bg-emerald-500 text-black border-emerald-500 font-bold' 
                  : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20 hover:bg-emerald-500/20'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              FUTURA LITE ({unifiedAccounts.filter(u => u.isWhatsAppActive).length})
            </button>

            <button
              type="button"
              onClick={() => setFilterType('free')}
              className={`px-3 py-1.5 rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                filterType === 'free' 
                  ? 'bg-slate-400 text-black border-slate-400 font-bold' 
                  : 'bg-white/5 text-slate-400 border-white/5 hover:bg-white/10'
              }`}
            >
              Free / Demo ({unifiedAccounts.filter(u => u.plan.toUpperCase() === 'FREE' || u.plan.toUpperCase() === 'PROSPECTO').length})
            </button>

            <button
              type="button"
              onClick={() => setFilterType('admins')}
              className={`px-3 py-1.5 rounded-xl border transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                filterType === 'admins' 
                  ? 'bg-purple-500 text-white border-purple-500 font-bold' 
                  : 'bg-purple-500/10 text-purple-300 border-purple-500/20 hover:bg-purple-500/20'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Equipo & Admins ({unifiedAccounts.filter(u => u.isAdmin || u.hasSalesAccess).length})
            </button>
          </div>
        </div>

        {/* TABLA DE CUENTAS */}
        {filteredAccounts.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <User className="w-10 h-10 mx-auto text-slate-600 animate-pulse" />
            <p className="font-semibold text-white">No se encontraron cuentas con el filtro actual.</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Ajusta el término de búsqueda o cambia la categoría de filtro seleccionada.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-white/[0.02] text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-white/5">
                <tr>
                  <th className="p-4">Titular / Marca</th>
                  <th className="p-4">Contacto (Web / WA)</th>
                  <th className="p-4">Membresía</th>
                  <th className="p-4">Renders</th>
                  <th className="p-4">Ecosistema</th>
                  <th className="p-4">Estado</th>
                  <th className="p-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredAccounts.map((acc) => (
                  <tr key={acc.id} className="hover:bg-white/[0.02] transition-colors">
                    {/* Titular */}
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                          acc.isAdmin ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                          acc.isPremium ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                          'bg-white/5 text-slate-400 border border-white/10'
                        }`}>
                          {acc.name ? acc.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-white truncate max-w-[160px] flex items-center gap-1.5">
                            {acc.name}
                            {acc.isAdmin && (
                              <span title="Administrador Principal" className="inline-flex shrink-0">
                                <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                              </span>
                            )}
                          </p>
                          <p className="text-[10px] font-mono text-slate-500 truncate max-w-[140px]">
                            ID: {acc.id.length > 12 ? `${acc.id.slice(0, 10)}...` : acc.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Contacto */}
                    <td className="p-4">
                      <div className="space-y-0.5 font-mono text-[11px]">
                        {acc.email ? (
                          <p className="text-cyan-300 truncate max-w-[170px]" title={acc.email}>
                            {acc.email}
                          </p>
                        ) : (
                          <p className="text-slate-600 italic text-[10px]">Sin correo web</p>
                        )}
                        {acc.phone ? (
                          <p className="text-emerald-300 flex items-center gap-1">
                            <Smartphone className="w-3 h-3 text-emerald-400 shrink-0" />
                            +{acc.phone}
                          </p>
                        ) : (
                          <p className="text-slate-600 italic text-[10px]">Sin WhatsApp</p>
                        )}
                      </div>
                    </td>

                    {/* Membresía */}
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-black uppercase ${
                        acc.plan === 'AGENCY' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                        acc.plan === 'PRO' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                        acc.plan === 'PILOT' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' :
                        acc.plan === 'FUTURA LITE' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                        'bg-slate-500/20 text-slate-400 border border-slate-500/30'
                      }`}>
                        {acc.plan}
                      </span>
                    </td>

                    {/* Renders / Saldo */}
                    <td className="p-4">
                      <div className="font-mono">
                        <strong className={`text-sm ${acc.credits > 0 ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
                          {acc.credits}
                        </strong>
                        <span className="text-[10px] text-slate-500 ml-1">renders</span>
                      </div>
                    </td>

                    {/* Ecosistema (Web + WA status) */}
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {acc.isWebActive && (
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                            WEB
                          </span>
                        )}
                        {acc.isWhatsAppActive ? (
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            LITE ON
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-mono text-slate-500 border border-white/5">
                            LITE OFF
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Estado */}
                    <td className="p-4">
                      {acc.pagoMovilRequest?.status === 'pending' ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-black bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                          PAGO PENDIENTE
                        </span>
                      ) : acc.isPremium || acc.isWhatsAppActive ? (
                        <span className="text-emerald-400 font-mono text-[11px] flex items-center gap-1 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Habilitado
                        </span>
                      ) : (
                        <span className="text-slate-500 font-mono text-[11px]">
                          Free / Demo
                        </span>
                      )}
                    </td>

                    {/* Acciones */}
                    <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleQuickRecharge(acc)}
                        disabled={actionLoading}
                        className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-[11px] font-mono font-bold transition-all cursor-pointer"
                        title="Recargar renders directamente"
                      >
                        + Renders
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleLite(acc)}
                        disabled={actionLoading || !acc.phone}
                        className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-mono font-bold transition-all cursor-pointer ${
                          acc.isWhatsAppActive 
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                            : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
                        }`}
                        title="Alternar bot de WhatsApp"
                      >
                        ⚡ LITE
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenEditAccount(acc)}
                        className="px-3 py-1.5 rounded-xl bg-brand-primary/20 hover:bg-brand-primary/30 text-brand-primary border border-brand-primary/40 text-[11px] font-mono font-bold transition-all cursor-pointer"
                      >
                        Gestionar
                      </button>

                      {acc.phone && (
                        <a
                          href={`https://web.whatsapp.com/send?phone=${acc.phone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-emerald-400 border border-white/10 text-[11px] font-mono font-bold transition-all inline-block align-middle"
                          title="Abrir chat de WhatsApp"
                        >
                          Chat
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL DEL EDITOR MAESTRO DE CUENTAS (ECOSISTEMA DE EDICIÓN) */}
      <AnimatePresence>
        {editingAccount && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-[#090d16] border border-brand-primary/40 rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-3xl text-left space-y-6 my-8 relative"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-brand-primary/20 text-brand-primary border border-brand-primary/30 flex items-center justify-center">
                    <Edit3 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white tracking-tight">
                      Editor Maestro de Cuenta
                    </h3>
                    <p className="text-xs text-slate-400">
                      ID: {editingAccount.id} • Modificando accesos del ecosistema
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingAccount(null)}
                  className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSaveAccountEdits} className="space-y-6">
                {/* Datos Básicos */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono uppercase font-bold text-slate-300">
                      Titular / Marca
                    </label>
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs focus:border-brand-primary outline-none"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono uppercase font-bold text-slate-300">
                      Correo Web
                    </label>
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white font-mono text-xs focus:border-brand-primary outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono uppercase font-bold text-slate-300">
                      Teléfono WhatsApp
                    </label>
                    <input
                      type="text"
                      placeholder="584129486239"
                      value={editForm.phone}
                      onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white font-mono text-xs focus:border-brand-primary outline-none"
                    />
                  </div>
                </div>

                {/* Plan y Créditos */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono uppercase font-bold text-slate-300">
                      Plan de Membresía
                    </label>
                    <select
                      value={editForm.plan}
                      onChange={(e) => setEditForm(prev => ({ ...prev, plan: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs font-mono focus:border-brand-primary outline-none cursor-pointer"
                    >
                      <option value="free">FREE (Demo Inicial)</option>
                      <option value="futura lite">FUTURA LITE ($15 WhatsApp)</option>
                      <option value="pilot">PILOT ($10 / 25 Renders)</option>
                      <option value="pro">PRO ($22 / 70 Renders)</option>
                      <option value="agency">AGENCY ($45 / 150 Renders)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono uppercase font-bold text-slate-300">
                      Renders Disponibles
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={editForm.credits}
                        onChange={(e) => setEditForm(prev => ({ ...prev, credits: Number(e.target.value) }))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white font-mono text-xs focus:border-brand-primary outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono uppercase font-bold text-slate-300">
                      Vigencia (Meses)
                    </label>
                    <select
                      value={editForm.expiresInMonths}
                      onChange={(e) => setEditForm(prev => ({ ...prev, expiresInMonths: Number(e.target.value) }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs font-mono focus:border-brand-primary outline-none cursor-pointer"
                    >
                      <option value={1}>1 Mes</option>
                      <option value={3}>3 Meses</option>
                      <option value={6}>6 Meses</option>
                      <option value={12}>1 Año (12 meses)</option>
                      <option value={999}>Perpetua / Sin Límite</option>
                    </select>
                  </div>
                </div>

                {/* Accesos y Permisos del Ecosistema */}
                <div className="space-y-3">
                  <p className="text-[10px] font-mono uppercase font-black tracking-wider text-slate-400">
                    Permisos y Accesos Especiales
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* FUTURA LITE */}
                    <label className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      editForm.isWhatsAppActive ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-white/[0.02] border-white/5'
                    }`}>
                      <div>
                        <p className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                          FUTURA LITE
                        </p>
                        <p className="text-[10px] text-slate-400">Bot WhatsApp activo</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={editForm.isWhatsAppActive}
                        onChange={(e) => setEditForm(prev => ({ ...prev, isWhatsAppActive: e.target.checked }))}
                        className="w-4 h-4 rounded text-emerald-500 cursor-pointer"
                      />
                    </label>

                    {/* Ventas & CRM */}
                    <label className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      editForm.hasSalesAccess ? 'bg-cyan-500/10 border-cyan-500/40' : 'bg-white/[0.02] border-white/5'
                    }`}>
                      <div>
                        <p className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                          Ventas & CRM
                        </p>
                        <p className="text-[10px] text-slate-400">Portal de Agente</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={editForm.hasSalesAccess}
                        onChange={(e) => setEditForm(prev => ({ ...prev, hasSalesAccess: e.target.checked }))}
                        className="w-4 h-4 rounded text-cyan-500 cursor-pointer"
                      />
                    </label>

                    {/* Administrador */}
                    <label className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      editForm.isAdmin ? 'bg-purple-500/10 border-purple-500/40' : 'bg-white/[0.02] border-white/5'
                    }`}>
                      <div>
                        <p className="text-xs font-bold text-white flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                          Admin Global
                        </p>
                        <p className="text-[10px] text-slate-400">Acceso a paneles</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={editForm.isAdmin}
                        onChange={(e) => setEditForm(prev => ({ ...prev, isAdmin: e.target.checked }))}
                        className="w-4 h-4 rounded text-purple-500 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>

                {/* Botones de Acción */}
                <div className="flex items-center justify-between flex-wrap gap-3 pt-4 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    {editForm.phone && (
                      <button
                        type="button"
                        onClick={async () => {
                          const clean = editForm.phone.replace(/\D/g, '');
                          if (!clean) return;
                          try {
                            await fetch('/api/admin/whatsapp/monitor', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                action: 'SEND_WHATSAPP_NOTICE',
                                phone: clean,
                                message: `👋 Hola *${editForm.name}*,\n\nTu cuenta en FUTURA ha sido actualizada por la Administración:\n• Plan: *${editForm.plan.toUpperCase()}*\n• Saldo: *${editForm.credits} Renders*\n• Portal: https://futura.com.ve`
                              })
                            });
                            showToast(`Mensaje de actualización enviado a +${clean}`);
                          } catch (e) {
                            alert('No se pudo enviar el WhatsApp');
                          }
                        }}
                        className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-emerald-300 border border-white/10 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Notificar por WhatsApp
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingAccount(null)}
                      className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 text-xs font-mono font-bold transition-all cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="px-6 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-white font-mono font-black text-xs uppercase tracking-wider shadow-lg shadow-brand-primary/25 transition-all cursor-pointer"
                    >
                      Guardar Cambios
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL DE COMPROBANTE DE PAGO */}
      <AnimatePresence>
        {previewProofUrl && (
          <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0b0e17] border border-white/10 rounded-3xl p-6 max-w-xl w-full space-y-4 text-left shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-white text-sm">Comprobante de Pago Adjunto</h4>
                <button
                  type="button"
                  onClick={() => setPreviewProofUrl(null)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="rounded-2xl overflow-hidden border border-white/10 bg-black max-h-[70vh] flex items-center justify-center">
                <img 
                  src={previewProofUrl} 
                  alt="Comprobante" 
                  className="w-full h-auto object-contain max-h-[65vh]"
                />
              </div>
              <div className="text-right">
                <a
                  href={previewProofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-mono font-bold inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Abrir en tamaño completo
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
