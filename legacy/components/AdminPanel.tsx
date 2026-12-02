import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from './AuthWrapper';
import { db } from '../lib/firebase';
import { doc, setDoc, onSnapshot, collection, query, deleteDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { cn } from '../lib/utils';
import { logOperatorAction } from '../services/auditLogger';
import AdminApiQuotaMonitor from './AdminApiQuotaMonitor';
import AdminAuditLogs from './AdminAuditLogs';
import AdminSupportConsole from './AdminSupportConsole';
import DevStation from './DevStation';
import FeedbackQualityDashboard from './FeedbackQualityDashboard';
import AdminFinancialLedger from './AdminFinancialLedger';
import AdminUnifiedDirectory from './AdminUnifiedDirectory';
import SalesAgentPortal from './SalesAgentPortal';
import LiveTeleprompter from './LiveTeleprompter';
import AdminBroadcastEmail from './AdminBroadcastEmail';
import {
  AlertTriangle,
  AlertOctagon,
  Bot,
  Check,
  Clock,
  Crown,
  Eye,
  EyeOff,
  HelpCircle,
  Lock,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  UserCheck,
  ShieldCheck,
  Headphones,
  DollarSign,
  Users,
  Cpu,
  Terminal,
  Trash2,
  Flame,
  TrendingUp,
  BarChart3,
  Smartphone,
  Radio,
  Mail,
  Send
} from 'lucide-react';

export interface AdminPanelProps {
  learnedProtocols: string[];
  evolution: number;
  profile: any;
  onUpdateProfile: (p: any) => void;
}

export default function AdminPanel({ learnedProtocols, evolution, profile, onUpdateProfile }: AdminPanelProps) {
  const { user, signIn, logOut } = useAuth();
  const isMasterAdmin = user?.email?.toLowerCase() === 'heczaroficial@gmail.com';
  const isUnlocked = isMasterAdmin;
  
  // Admin Data states
  const [users, setUsers] = React.useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [adminActiveTab, setAdminActiveTab] = React.useState<'unified_directory' | 'sales_portal' | 'live_teleprompter' | 'system_control' | 'broadcast_email'>('unified_directory');
  const [systemSubTab, setSystemSubTab] = React.useState<'financial' | 'quota' | 'advisory' | 'metrics' | 'dev_station' | 'support' | 'audit_logs'>('financial');
  const [toastMsg, setToastMsg] = React.useState('');
  const [deleteConfirmUserId, setDeleteConfirmUserId] = React.useState<string | null>(null);

  // Master Factory Reset states (0km para Producción Comercial)
  const [isPurgingDatabase, setIsPurgingDatabase] = React.useState(false);
  const [showPurgeModal, setShowPurgeModal] = React.useState(false);
  const [purgeConfirmInput, setPurgeConfirmInput] = React.useState('');
  const [purgeStepLog, setPurgeStepLog] = React.useState<string[]>([]);

  const handleMasterFactoryPurge = async () => {
    if (!isMasterAdmin) {
      alert("Acceso denegado: Solo el Administrador Principal (heczaroficial@gmail.com) puede ejecutar esta acción.");
      return;
    }

    if (purgeConfirmInput.trim().toUpperCase() !== 'RESET-0KM') {
      alert("Debes escribir exactamente 'RESET-0KM' para confirmar.");
      return;
    }

    setIsPurgingDatabase(true);
    setPurgeStepLog(["Iniciando depuración maestra de base de datos..."]);

    try {
      // 1. Purgar usuarios de prueba (excepto heczaroficial@gmail.com)
      setPurgeStepLog(prev => [...prev, "Analizando y eliminando cuentas de prueba..."]);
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
      setPurgeStepLog(prev => [...prev, `✓ ${deletedUsers} cuentas de prueba eliminadas.`]);

      // 2. Blindar y restaurar la cuenta de Administrador Principal a estado prístino con 999,999 créditos
      if (user?.uid) {
        setPurgeStepLog(prev => [...prev, "Restableciendo perfil de Administrador Principal (Agency / 999,999 créditos)..."]);
        const masterRef = doc(db, 'users', user.uid);
        const masterProfile = {
          id: user.uid,
          name: user.displayName || "Heczar (Director)",
          email: "heczaroficial@gmail.com",
          roles: ["Líder", "Administrador Principal", "Estratega Supremo"],
          isPremium: true,
          activePlan: 'agency',
          membershipMonths: 9999,
          membershipExpiresAt: "2050-12-31T00:00:00.000Z",
          credits: 999999,
          hasSalesAgentAccess: true,
          hasCrmAccess: true,
          bio: "Propietario y titular absoluto del sistema FUTURA.",
          philosophy: "Resultados y Estética.",
          projects: [],
          apiConsumption: {
            monthlyImagesLimit: 999999,
            monthlyImagesUsed: 0
          },
          updatedAt: serverTimestamp()
        };
        await setDoc(masterRef, masterProfile, { merge: false });
        setPurgeStepLog(prev => [...prev, "✓ Cuenta de Administrador Principal blindada y activa."]);
      }

      // 3. Purgar marcas de prueba en projects
      setPurgeStepLog(prev => [...prev, "Vaciando Bóveda de marcas de prueba..."]);
      const qProj = query(collection(db, 'projects'));
      const snapProj = await getDocs(qProj);
      let deletedProjects = 0;
      for (const d of snapProj.docs) {
        await deleteDoc(doc(db, 'projects', d.id));
        deletedProjects++;
      }
      setPurgeStepLog(prev => [...prev, `✓ ${deletedProjects} proyectos y marcas de prueba purgados.`]);

      // 4. Purgar saved_assets
      setPurgeStepLog(prev => [...prev, "Limpiando activos y renders huérfanos..."]);
      try {
        const qAssets = query(collection(db, 'saved_assets'));
        const snapAssets = await getDocs(qAssets);
        for (const d of snapAssets.docs) {
          await deleteDoc(doc(db, 'saved_assets', d.id));
        }
      } catch (e) {}

      // 5. Purgar publications
      try {
        const qPubs = query(collection(db, 'publications'));
        const snapPubs = await getDocs(qPubs);
        for (const d of snapPubs.docs) {
          await deleteDoc(doc(db, 'publications', d.id));
        }
      } catch (e) {}

      // 6. Purgar support_tickets de prueba
      try {
        const qTickets = query(collection(db, 'support_tickets'));
        const snapTickets = await getDocs(qTickets);
        for (const d of snapTickets.docs) {
          await deleteDoc(doc(db, 'support_tickets', d.id));
        }
      } catch (e) {}

      // 7. Purgar feedback previo
      try {
        const qFeed = query(collection(db, 'creative_quality_feedback'));
        const snapFeed = await getDocs(qFeed);
        for (const d of snapFeed.docs) {
          await deleteDoc(doc(db, 'creative_quality_feedback', d.id));
        }
      } catch (e) {}

      // 8. Limpiar memoria local de conversaciones y marcas
      setPurgeStepLog(prev => [...prev, "Limpiando almacenamiento local y cachés de chat..."]);
      try {
        localStorage.removeItem('futura_gemini_saved_sessions');
        localStorage.removeItem('futura_admin_chat_history');
        localStorage.removeItem('futura_active_advisory_context');
        localStorage.removeItem('selectedBrandVaultId');
        localStorage.removeItem('futura_selected_brand_id');
        Object.keys(localStorage).forEach(key => {
          if (key.startsWith('futura_initial_seed_done_') || key.startsWith('futura_creative_dna_')) {
            localStorage.removeItem(key);
          }
        });
      } catch (e) {}

      // 9. Registrar en auditoría
      await logOperatorAction({
        operatorEmail: 'heczaroficial@gmail.com',
        operatorName: user?.displayName || 'Dueño Administrador',
        operatorRole: 'Dueño Administrador',
        actionType: 'SYSTEM_FACTORY_PURGE',
        description: `DEPURACIÓN MAESTRA DE FÁBRICA EJECUTADA: Se eliminaron ${deletedUsers} cuentas de prueba, ${deletedProjects} marcas de prueba y activos huérfanos. La plataforma queda 100% nueva y lista para venta oficial.`,
        metadata: { deletedUsers, deletedProjects }
      });

      setPurgeStepLog(prev => [...prev, "✅ ¡DEPURACIÓN COMPLETADA! La aplicación está a 0km."]);
      triggerToast("✅ SISTEMA DEPURADO CON ÉXITO: 0KM Y LISTO PARA VENDER");

      setTimeout(() => {
        window.location.reload();
      }, 2000);

    } catch (err: any) {
      console.error("Purge error:", err);
      setPurgeStepLog(prev => [...prev, `❌ Error: ${err.message || 'Error desconocido'}`]);
      alert(`Error durante la depuración: ${err.message || 'Error desconocido'}`);
      setIsPurgingDatabase(false);
    }
  };

  // User inline editing state
  const [editingUserId, setEditingUserId] = React.useState<string | null>(null);
  const [editFormName, setEditFormName] = React.useState('');
  const [editFormEmail, setEditFormEmail] = React.useState('');
  const [editFormPlan, setEditFormPlan] = React.useState('free');
  const [editFormCredits, setEditFormCredits] = React.useState(10);
  const [editFormImagesLimit, setEditFormImagesLimit] = React.useState(3);
  const [editFormImagesUsed, setEditFormImagesUsed] = React.useState(0);
  const [editFormIsPremium, setEditFormIsPremium] = React.useState(false);
  const [editFormHasSalesAccess, setEditFormHasSalesAccess] = React.useState(false);
  const [editFormMonths, setEditFormMonths] = React.useState(1);
  const [editFormExpiresAt, setEditFormExpiresAt] = React.useState('');

  const startEditingUser = (u: any) => {
    setEditingUserId(u.id);
    setEditFormName(u.name || '');
    setEditFormEmail(u.email || '');
    const activeP = u.activePlan || (u.isPremium ? 'pro' : 'free');
    setEditFormPlan(activeP);
    const curLimit = u.apiConsumption?.monthlyImagesLimit !== undefined
      ? u.apiConsumption.monthlyImagesLimit
      : (activeP === 'agency' ? 150 : activeP === 'pilot' ? 25 : u.isPremium ? 70 : 3);
    setEditFormImagesLimit(curLimit);
    setEditFormImagesUsed(u.apiConsumption?.monthlyImagesUsed || 0);
    setEditFormCredits(u.credits !== undefined ? u.credits : curLimit);
    setEditFormIsPremium(!!u.isPremium || activeP !== 'free');
    setEditFormHasSalesAccess(!!u.hasSalesAgentAccess || !!u.hasCrmAccess || u.roles?.includes('Agente de Ventas'));
    setEditFormMonths(u.membershipMonths !== undefined ? u.membershipMonths : 1);
    
    if (u.membershipExpiresAt) {
      setEditFormExpiresAt(u.membershipExpiresAt.substring(0, 10));
    } else {
      const defaultExp = new Date();
      defaultExp.setMonth(defaultExp.getMonth() + 1);
      setEditFormExpiresAt(defaultExp.toISOString().substring(0, 10));
    }
  };

  const handleQuickAssignPlan = async (userId: string, targetUser: any, planId: 'free' | 'pilot' | 'pro' | 'agency') => {
    try {
      const userRef = doc(db, 'users', userId);
      const isPremium = planId !== 'free';
      let imagesLimit = 3;
      let credits = 10;
      let planLabel = 'DEMO STARTER (3 Renders)';

      if (planId === 'pilot') {
        imagesLimit = 25;
        credits = 25;
        planLabel = 'PLAN PILOT (25 Renders)';
      } else if (planId === 'pro') {
        imagesLimit = 70;
        credits = 70;
        planLabel = 'PLAN PRO (70 Renders)';
      } else if (planId === 'agency') {
        imagesLimit = 150;
        credits = 150;
        planLabel = 'PLAN AGENCY (150 Renders)';
      }

      const expireDate = new Date();
      expireDate.setMonth(expireDate.getMonth() + 1);

      await setDoc(userRef, {
        ...targetUser,
        isPremium,
        activePlan: planId,
        credits,
        membershipMonths: 1,
        membershipExpiresAt: isPremium ? expireDate.toISOString() : null,
        apiConsumption: {
          ...(targetUser.apiConsumption || {}),
          monthlyImagesLimit: imagesLimit,
          monthlyImagesUsed: 0 // Fresh clean quota
        }
      }, { merge: true });

      // Disparo de Correo Oficial Corporativo de Asignación
      if (targetUser.email && credits > 0) {
        fetch('/api/admin/sendAssignmentEmail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: targetUser.email.trim().toLowerCase(),
            recipientName: targetUser.name || targetUser.email.split('@')[0],
            creditsAssigned: credits,
            totalCredits: credits,
            planName: planId
          })
        }).catch(err => console.warn('[FUTURA MAIL PLAN ERR]:', err));
      }

      await logOperatorAction({
        operatorEmail: user?.email || 'admin@futura.com',
        operatorName: user?.displayName || 'Dueño Administrador',
        operatorRole: 'Dueño Administrador',
        actionType: 'PLAN_QUICK_ASSIGN',
        targetUserId: userId,
        targetUserEmail: targetUser.email,
        targetUserName: targetUser.name,
        description: `Asignó ${planLabel} a ${targetUser.name || targetUser.email} (${imagesLimit} renders, cuota limpia).`,
        metadata: { plan: planId, imagesLimit, credits }
      });

      triggerToast(`✅ ${planLabel} asignado con éxito a ${targetUser.name || targetUser.email}!`);
    } catch (e: any) {
      console.error("Quick assign plan failed:", e);
      triggerToast(`Error al asignar plan: ${e.message}`);
    }
  };

  const handleSaveUserEdit = async (userId: string, originalUser: any) => {
    try {
      const userRef = doc(db, 'users', userId);
      const isPrem = editFormPlan !== 'free' || editFormIsPremium;
      let finalExpiresAt = originalUser.membershipExpiresAt || null;
      if (isPrem) {
        finalExpiresAt = editFormExpiresAt ? new Date(editFormExpiresAt + "T23:59:59").toISOString() : new Date(Date.now() + 30 * 86400000).toISOString();
      }

      const updatedRoles = [...(originalUser.roles || [])];
      if (editFormHasSalesAccess && !updatedRoles.includes('Agente de Ventas')) {
        updatedRoles.push('Agente de Ventas');
      } else if (!editFormHasSalesAccess) {
        const rIdx = updatedRoles.indexOf('Agente de Ventas');
        if (rIdx !== -1) updatedRoles.splice(rIdx, 1);
      }

      await setDoc(userRef, {
        ...originalUser,
        name: editFormName.trim(),
        email: editFormEmail.trim().toLowerCase(),
        activePlan: editFormPlan,
        credits: Number(editFormCredits),
        isPremium: isPrem,
        hasSalesAgentAccess: editFormHasSalesAccess,
        hasCrmAccess: editFormHasSalesAccess,
        roles: updatedRoles,
        membershipMonths: Number(editFormMonths),
        membershipExpiresAt: isPrem ? finalExpiresAt : null,
        apiConsumption: {
          ...(originalUser.apiConsumption || {}),
          monthlyImagesLimit: Number(editFormImagesLimit),
          monthlyImagesUsed: Number(editFormImagesUsed)
        }
      }, { merge: true });

      // Disparo de Correo Oficial Corporativo si se aumentaron los créditos
      const newCreditsNum = Number(editFormCredits);
      const oldCreditsNum = originalUser.credits !== undefined ? originalUser.credits : 0;
      if (newCreditsNum > oldCreditsNum && editFormEmail) {
        const addedCredits = newCreditsNum - oldCreditsNum;
        fetch('/api/admin/sendAssignmentEmail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: editFormEmail.trim().toLowerCase(),
            recipientName: editFormName.trim(),
            creditsAssigned: addedCredits,
            totalCredits: newCreditsNum,
            planName: editFormPlan
          })
        }).catch(err => console.warn('[FUTURA MAIL ASIGNACION ERR]:', err));
      }

      // Audit Log
      await logOperatorAction({
        operatorEmail: user?.email || 'admin@futura.com',
        operatorName: user?.displayName || 'Dueño Administrador',
        operatorRole: 'Dueño Administrador',
        actionType: 'USER_PROFILE_EDIT',
        targetUserId: userId,
        targetUserEmail: editFormEmail,
        targetUserName: editFormName,
        description: `Editó perfil de ${editFormName} (${editFormEmail}) - Plan: ${editFormPlan.toUpperCase()}, Límite: ${editFormImagesLimit} renders, Usados: ${editFormImagesUsed}`,
        metadata: {
          plan: editFormPlan,
          credits: Number(editFormCredits),
          imagesLimit: Number(editFormImagesLimit),
          imagesUsed: Number(editFormImagesUsed),
          isPremium: isPrem,
          hasSalesAgentAccess: editFormHasSalesAccess,
          months: Number(editFormMonths),
          expiresAt: finalExpiresAt
        }
      });

      triggerToast(`FUTURA: Perfil de ${editFormName} actualizado con éxito.`);
      setEditingUserId(null);
    } catch (e: any) {
      console.error("Save user update failed:", e);
      triggerToast(`Error al guardar: ${e.message}`);
    }
  };

  const handleToggleSalesAgentAccess = async (userId: string, targetUser: any) => {
    try {
      const userRef = doc(db, 'users', userId);
      const currentAccess = !!targetUser.hasSalesAgentAccess || !!targetUser.hasCrmAccess || targetUser.roles?.includes('Agente de Ventas');
      const nextState = !currentAccess;
      const updatedRoles = [...(targetUser.roles || [])];
      if (nextState && !updatedRoles.includes('Agente de Ventas')) {
        updatedRoles.push('Agente de Ventas');
      } else if (!nextState) {
        const rIdx = updatedRoles.indexOf('Agente de Ventas');
        if (rIdx !== -1) updatedRoles.splice(rIdx, 1);
      }

      await setDoc(userRef, {
        ...targetUser,
        hasSalesAgentAccess: nextState,
        hasCrmAccess: nextState,
        roles: updatedRoles
      }, { merge: true });

      // Disparo de Correo Oficial Corporativo de Asignación
      if (targetUser.email && credits > 0) {
        fetch('/api/admin/sendAssignmentEmail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: targetUser.email.trim().toLowerCase(),
            recipientName: targetUser.name || targetUser.email.split('@')[0],
            creditsAssigned: credits,
            totalCredits: credits,
            planName: planId
          })
        }).catch(err => console.warn('[FUTURA MAIL PLAN ERR]:', err));
      }

      await logOperatorAction({
        operatorEmail: user?.email || 'admin@futura.com',
        operatorName: user?.displayName || 'Dueño Administrador',
        operatorRole: 'Dueño Administrador',
        actionType: 'SALES_ACCESS_TOGGLE',
        targetUserId: userId,
        targetUserEmail: targetUser.email,
        targetUserName: targetUser.name,
        description: `${nextState ? 'Habilitó' : 'Revocó'} acceso a Agente de Ventas & CRM para ${targetUser.name || targetUser.email}`,
        metadata: { hasSalesAgentAccess: nextState }
      });

      triggerToast(`Agente de Ventas & CRM para ${targetUser.name || targetUser.email}: ${nextState ? 'ACTIVADO ✓' : 'DESACTIVADO ✕'}`);
    } catch (e: any) {
      console.error("Sales agent access toggle failed:", e);
      triggerToast(`Error al actualizar acceso: ${e.message}`);
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!window.confirm(`⚠️ ¿Deseas eliminar definitivamente la cuenta de ${userName || 'este usuario'}? Esta acción es irreversible.`)) {
      return;
    }
    try {
      await deleteDoc(doc(db, 'users', userId));

      // Audit Log
      await logOperatorAction({
        operatorEmail: user?.email || 'admin@futura.com',
        operatorName: user?.displayName || 'Dueño Administrador',
        operatorRole: 'Dueño Administrador',
        actionType: 'USER_ACCOUNT_DELETE',
        targetUserId: userId,
        targetUserName: userName,
        description: `Eliminó la cuenta de usuario de ${userName} (${userId})`,
        metadata: { userId, userName }
      });

      triggerToast(`FUTURA: Cuenta de ${userName} permanentemente eliminada.`);
    } catch (e: any) {
      console.error("Failed to delete user account:", e);
      triggerToast(`Error al eliminar cuenta: ${e.message}`);
    }
  };

  // FUTURA Admin Consultation Chat (Hub Interno FUTURA)
  const [adminChatHistory, setAdminChatHistory] = React.useState<{role: 'user' | 'model', text: string}[]>(() => {
    try {
      const saved = localStorage.getItem('futura_admin_chat_history');
      return saved ? JSON.parse(saved) : [
        {
          role: 'model',
          text: '¡Hola Operador! Bienvenido a la consola de control estratégico interno de FUTURA. Desde aquí puedes hablar directamente conmigo para planificar nuevas directrices, idear campañas tácticas de mercadeo o resolver dudas sobre la operación del sistema.'
        }
      ];
    } catch {
      return [
        {
          role: 'model',
          text: '¡Hola Operador! Bienvenido a la consola de control estratégico interno de FUTURA. Desde aquí puedes hablar directamente conmigo para planificar nuevas directrices, idear campañas tácticas de mercadeo o resolver dudas sobre la operación del sistema.'
        }
      ];
    }
  });
  const [adminChatPrompt, setAdminChatPrompt] = React.useState('');
  const [isAdminChatLoading, setIsAdminChatLoading] = React.useState(false);

  React.useEffect(() => {
    localStorage.setItem('futura_admin_chat_history', JSON.stringify(adminChatHistory));
  }, [adminChatHistory]);

  const handleAdminChatSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const promptText = adminChatPrompt.trim();
    if (!promptText || isAdminChatLoading) return;

    const newHist = [...adminChatHistory, { role: 'user' as const, text: promptText }];
    setAdminChatHistory(newHist);
    setAdminChatPrompt('');
    setIsAdminChatLoading(true);

    try {
      const response = await chatWithAdvisor(
        promptText, 
        adminChatHistory,
        "Consola de administración de FUTURA. El usuario actual es el operador o administrador principal de la plataforma. Ayúdalo a idear estrategias de crecimiento, redactar copy para redes, planificar respuestas, idear campañas de mercadeo internas u resolver dudas operativas del software de manera audaz."
      );
      setAdminChatHistory([...newHist, { role: 'model' as const, text: response }]);
    } catch (error: any) {
      console.error("Error talking to Futura inside Admin Panel:", error);
      setAdminChatHistory([...newHist, { role: 'model' as const, text: "Hubo un error de sincronización de datos con mi núcleo cognitivo. Por favor, reintenta en breve." }]);
    } finally {
      setIsAdminChatLoading(false);
    }
  };

  const handleClearAdminChat = () => {
    setAdminChatHistory([
      {
        role: 'model',
        text: '¡Consola de conversación reiniciada! ¿Cuál es el siguiente paso para escalar nuestra plataforma, operador?'
      }
    ]);
  };

  // Manual membership direct action states
  const [manualUserId, setManualUserId] = React.useState('');
  const [manualUserEmail, setManualUserEmail] = React.useState('');
  const [manualProposedPremium, setManualProposedPremium] = React.useState<'premium' | 'demo'>('premium');

  const [adminCustomPlan, setAdminCustomPlan] = React.useState<string>('pro');
  const [adminCustomCredits, setAdminCustomCredits] = React.useState<number>(100);
  const [adminCustomImagesLimit, setAdminCustomImagesLimit] = React.useState<number>(100);
  const [adminCustomResetUsed, setAdminCustomResetUsed] = React.useState<boolean>(true);
  const [adminCustomIsPremium, setAdminCustomIsPremium] = React.useState<boolean>(true);
  const [adminCustomHasSalesAccess, setAdminCustomHasSalesAccess] = React.useState<boolean>(false);

  React.useEffect(() => {
    if (manualUserId || manualUserEmail) {
      const matched = users.find(u => 
        u.id === manualUserId || 
        (u.email && u.email.toLowerCase() === manualUserEmail.toLowerCase().trim())
      );
      if (matched) {
        setAdminCustomPlan(matched.activePlan || (matched.isPremium ? 'pro' : 'free'));
        setAdminCustomCredits(matched.credits !== undefined ? matched.credits : (matched.isPremium ? 100 : 10));
        setAdminCustomImagesLimit(matched.apiConsumption?.monthlyImagesLimit || (matched.isPremium ? 100 : 3));
        setAdminCustomIsPremium(matched.isPremium !== undefined ? matched.isPremium : true);
        setAdminCustomHasSalesAccess(!!matched.hasSalesAgentAccess || !!matched.hasCrmAccess || matched.roles?.includes('Agente de Ventas'));
      }
    }
  }, [manualUserId, manualUserEmail, users]);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  // Cerrar sesión segura de administrador
  const handleLock = async () => {
    try {
      if (logOut) await logOut();
      triggerToast('SESIÓN DE ADMINISTRADOR CERRADA');
    } catch (e) {
      console.error("Error signing out admin:", e);
    }
  };

  // Query users from Firestore
  React.useEffect(() => {
    if (!isUnlocked || !user) {
      setUsers([]);
      setLoadingUsers(false);
      return;
    }
    setLoadingUsers(true);
    
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(list);
      setLoadingUsers(false);
    }, (err) => {
      console.warn("Admin user sync query skipped/denied (Requires Google SignIn or permissions):", err.message);
      setLoadingUsers(false);
    });

    return () => unsubscribe();
  }, [isUnlocked, user]);

  // DB update handlers
  const handleApprovePayment = async (userId: string, userProfile: any, months: number = 1) => {
    try {
      const userRef = doc(db, 'users', userId);
      const req = userProfile.pagoMovilRequest;
      const requestedPlan = req?.requestedPlan || 'pro';
      
      const updatedPM = req ? {
        ...req,
        status: 'approved',
        approvedAt: new Date().toISOString()
      } : null;

      const expiration = new Date();
      expiration.setMonth(expiration.getMonth() + months);

      let activePlan = userProfile.activePlan || 'pro';
      let additionalCredits = 45;
      let newImagesLimit = 45;
      let isSubscription = false;

      if (requestedPlan === 'pack_5') {
        activePlan = 'pack_5';
        additionalCredits = 12;
        newImagesLimit = (userProfile.apiConsumption?.monthlyImagesLimit || 3) + 12;
        isSubscription = false;
      } else if (requestedPlan === 'pack_15') {
        activePlan = 'pack_15';
        additionalCredits = 45;
        newImagesLimit = (userProfile.apiConsumption?.monthlyImagesLimit || 3) + 45;
        isSubscription = false;
      } else if (requestedPlan === 'pack_30') {
        activePlan = 'pack_30';
        additionalCredits = 100;
        newImagesLimit = (userProfile.apiConsumption?.monthlyImagesLimit || 3) + 100;
        isSubscription = false;
      } else if (requestedPlan === 'vip_service' || requestedPlan === 'addon_vip') {
        activePlan = 'vip';
        additionalCredits = 300;
        newImagesLimit = (userProfile.apiConsumption?.monthlyImagesLimit || 3) + 300;
        isSubscription = false;
      } else if (requestedPlan === 'addon_10' || requestedPlan === 'addon_15' || requestedPlan === 'addon_50') {
        additionalCredits = 10;
        newImagesLimit = (userProfile.apiConsumption?.monthlyImagesLimit || 3) + 10;
        isSubscription = false;
      } else if (requestedPlan === 'addon_25' || requestedPlan === 'addon_35' || requestedPlan === 'addon_150') {
        additionalCredits = 25;
        newImagesLimit = (userProfile.apiConsumption?.monthlyImagesLimit || 3) + 25;
        isSubscription = false;
      } else if (requestedPlan === 'addon_60' || requestedPlan === 'addon_80' || requestedPlan === 'addon_500') {
        additionalCredits = 60;
        newImagesLimit = (userProfile.apiConsumption?.monthlyImagesLimit || 3) + 60;
        isSubscription = false;
      } else if (requestedPlan === 'pilot') {
        activePlan = 'pilot';
        additionalCredits = 25;
        newImagesLimit = Math.max(25, (userProfile.apiConsumption?.monthlyImagesLimit || 0) + 25);
      } else if (requestedPlan === 'agency') {
        activePlan = 'agency';
        additionalCredits = 150;
        newImagesLimit = Math.max(150, (userProfile.apiConsumption?.monthlyImagesLimit || 0) + 150);
      } else { // 'pro' or default
        activePlan = 'pro';
        additionalCredits = 70;
        newImagesLimit = Math.max(70, (userProfile.apiConsumption?.monthlyImagesLimit || 0) + 70);
      }

      const currentCredits = userProfile.credits !== undefined ? userProfile.credits : 10;
      const finalCredits = currentCredits + additionalCredits;

      const existingConsumption = userProfile.apiConsumption || {};
      const updatedConsumption = {
        ...existingConsumption,
        monthlyImagesLimit: newImagesLimit,
        monthlyImagesUsed: isSubscription ? 0 : (existingConsumption.monthlyImagesUsed || 0)
      };

      // Fichas sin vencimiento (vigencia permanente hasta 2050)
      const permanentExpiration = "2050-12-31T00:00:00.000Z";

      await setDoc(userRef, {
        ...userProfile,
        isPremium: true,
        activePlan,
        credits: finalCredits,
        apiConsumption: updatedConsumption,
        membershipMonths: 999,
        membershipExpiresAt: permanentExpiration,
        pagoMovilRequest: updatedPM
      }, { merge: true });

      // Disparo de Correo Oficial Corporativo de Acreditación de Pago
      if (userProfile.email && additionalCredits > 0) {
        fetch('/api/admin/sendAssignmentEmail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: userProfile.email.trim().toLowerCase(),
            recipientName: userProfile.name || userProfile.email.split('@')[0],
            creditsAssigned: additionalCredits,
            totalCredits: finalCredits,
            planName: activePlan
          })
        }).catch(err => console.warn('[FUTURA MAIL PAGO ERR]:', err));
      }
      
      // Audit Log
      await logOperatorAction({
        operatorEmail: user?.email || 'admin@futura.com',
        operatorName: user?.displayName || 'Dueño Administrador',
        operatorRole: 'Dueño Administrador',
        actionType: 'PAYMENT_APPROVAL',
        targetUserId: userId,
        targetUserEmail: userProfile.email,
        targetUserName: userProfile.name,
        description: `Aprobó comprobante de pago de ${userProfile.name || userProfile.email} (Ref: ${req?.reference || 'N/A'}) y activó ${activePlan.toUpperCase()}`,
        metadata: {
          plan: activePlan,
          months,
          creditsAdded: additionalCredits,
          amountUsd: req?.amountUsd,
          amountBs: req?.amountBs,
          reference: req?.reference
        }
      });

      // Notificación automática vía WhatsApp si el cliente tiene teléfono registrado
      const userPhone = (userProfile.phone || userProfile.pagoMovilRequest?.phone || '').replace(/\D/g, '');
      if (userPhone) {
        fetch('/api/admin/whatsapp/monitor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'SEND_WHATSAPP_NOTICE',
            phone: userPhone,
            message: `🎉 *¡FUTURA: Pago Aprobado y Activado!*\n\nHola ${userProfile.name || 'Cliente'}, tu suscripción *${activePlan.toUpperCase()}* ha sido activada con éxito.\n• Tokens/Créditos agregados: *+${additionalCredits}*\n• Válido hasta: *${expiration.toLocaleDateString('es-ES')}*\n• Accede ahora a tu suite creativa: https://futura.com.ve`
          })
        }).catch(() => {});
      }
      
      triggerToast(`¡Pago de ${userProfile.name || 'Usuario'} Aprobado (+${additionalCredits} tokens / ${newImagesLimit} diseños asignados)!`);
    } catch (e: any) {
      console.error("Payment approval failed:", e);
      triggerToast(`Error de base de datos: ${e.message || String(e)}`);
    }
  };

  const handleRejectPayment = async (userId: string, userProfile: any) => {
    try {
      const userRef = doc(db, 'users', userId);
      const updatedPM = userProfile.pagoMovilRequest ? {
        ...userProfile.pagoMovilRequest,
        status: 'rejected',
        rejectedAt: new Date().toISOString()
      } : null;

      await setDoc(userRef, {
        ...userProfile,
        isPremium: false,
        pagoMovilRequest: updatedPM
      }, { merge: true });

      // Disparo de Correo Oficial Corporativo si se aumentaron los créditos
      const newCreditsNum = Number(editFormCredits);
      const oldCreditsNum = originalUser.credits !== undefined ? originalUser.credits : 0;
      if (newCreditsNum > oldCreditsNum && editFormEmail) {
        const addedCredits = newCreditsNum - oldCreditsNum;
        fetch('/api/admin/sendAssignmentEmail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: editFormEmail.trim().toLowerCase(),
            recipientName: editFormName.trim(),
            creditsAssigned: addedCredits,
            totalCredits: newCreditsNum,
            planName: editFormPlan
          })
        }).catch(err => console.warn('[FUTURA MAIL ASIGNACION ERR]:', err));
      }

      // Audit Log
      await logOperatorAction({
        operatorEmail: user?.email || 'admin@futura.com',
        operatorName: user?.displayName || 'Dueño Administrador',
        operatorRole: 'Dueño Administrador',
        actionType: 'PAYMENT_REJECTION',
        targetUserId: userId,
        targetUserEmail: userProfile.email,
        targetUserName: userProfile.name,
        description: `Rechazó comprobante de pago de ${userProfile.name || userProfile.email} (Ref: ${userProfile.pagoMovilRequest?.reference || 'N/A'})`,
        metadata: {
          reference: userProfile.pagoMovilRequest?.reference
        }
      });

      triggerToast(`Pago de ${userProfile.name || 'Usuario'} Marcado como Rechazado.`);
    } catch (e: any) {
      console.error("Payment rejection failed:", e);
      triggerToast(`Error de base de datos: ${e.message || String(e)}`);
    }
  };

  const handleArchivePayment = async (userId: string, userProfile: any) => {
    try {
      const userRef = doc(db, 'users', userId);
      await setDoc(userRef, {
        ...userProfile,
        pagoMovilRequest: null
      }, { merge: true });

      triggerToast("Reporte de pago archivado de la cola de verificación.");
    } catch (e: any) {
      console.error("Archiving payment failed:", e);
      triggerToast(`Error de base de datos: ${e.message || String(e)}`);
    }
  };

  const handleTogglePremiumDirect = async (userId: string, userProfile: any) => {
    try {
      const userRef = doc(db, 'users', userId);
      const nextPremium = !userProfile.isPremium;
      
      await setDoc(userRef, {
        ...userProfile,
        isPremium: nextPremium
      }, { merge: true });

      triggerToast(`Nivel de membresía de ${userProfile.name || 'Usuario'} cambiado a: ${nextPremium ? 'PRO' : 'DEMO'}`);
    } catch (e: any) {
      console.error("Direct membership toggle failed:", e);
    }
  };

  const handleAdjustCredits = async (userId: string, userProfile: any, MathDelta: number) => {
    try {
      const userRef = doc(db, 'users', userId);
      const currentCredits = userProfile.credits !== undefined ? userProfile.credits : 10;
      const nextCredits = Math.max(0, currentCredits + MathDelta);

      await setDoc(userRef, {
        ...userProfile,
        credits: nextCredits
      }, { merge: true });

      triggerToast(`Tokens ajustados para ${userProfile.name || 'Usuario'}: ${nextCredits} tokens.`);
    } catch (e: any) {
      console.error("Credit adjustments failed:", e);
    }
  };

  const getRemainingMembershipTime = (expiresAtStr?: string) => {
    if (!expiresAtStr) return "Sin límite / No configurado";
    const now = new Date();
    const exp = new Date(expiresAtStr);
    const diffTime = exp.getTime() - now.getTime();
    if (diffTime <= 0) return "Expirada ✕";
    
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays > 30) {
      const months = Math.floor(diffDays / 30);
      const days = diffDays % 30;
      return `${months} ${months === 1 ? 'mes' : 'meses'} y ${days} ${days === 1 ? 'día' : 'días'} restantes`;
    }
    return `${diffDays} ${diffDays === 1 ? 'día' : 'días'} restantes`;
  };

  // Filter queues
  const pendingRequests = users.filter(u => u.pagoMovilRequest && u.pagoMovilRequest.status === 'pending');
  const filteredCRM = users.filter(u => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) return true;
    return (
      (u.name || '').toLowerCase().includes(term) ||
      (u.email || '').toLowerCase().includes(term) ||
      (u.id || '').toLowerCase().includes(term)
    );
  });

  if (!isUnlocked) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-8 sm:p-12 rounded-[3.5rem] border-red-500/30 bg-gradient-to-br from-red-500/10 via-surface-950 to-surface-950 shadow-2xl space-y-8 text-center"
        >
          <div className="mx-auto w-20 h-20 rounded-[2.5rem] bg-red-500/10 border border-red-500/25 flex items-center justify-center text-red-500">
            <ShieldCheck className="w-10 h-10 animate-pulse" />
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-display font-black text-white uppercase tracking-tight">Acceso Exclusivo de Administrador</h2>
            <p className="text-[10px] font-mono font-black text-red-400 uppercase tracking-[0.4em]">FUTURA CORE ADMINISTRATIVE HUB</p>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed pt-2 font-sans">
              Esta consola contiene el control de membresías, finanzas y configuración de FUTURA. Por protocolo de seguridad, el acceso está reservado exclusivamente para la cuenta maestra de Google: <strong className="text-white">heczaroficial@gmail.com</strong>.
            </p>
          </div>

          {!user ? (
            <div className="space-y-4 max-w-sm mx-auto">
              <button
                type="button"
                onClick={signIn}
                className="w-full py-4 bg-brand-primary hover:bg-brand-primary/95 font-mono font-black text-xs uppercase tracking-widest text-white rounded-2xl shadow-xl hover:shadow-brand-primary/20 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" /> Iniciar Sesión como Administrador
              </button>
              <p className="text-[10px] text-slate-500 font-mono">Autenticación vía Google OAuth2 segura</p>
            </div>
          ) : (
            <div className="space-y-4 max-w-sm mx-auto bg-red-500/10 border border-red-500/20 p-5 rounded-2xl">
              <p className="text-xs text-red-300 font-sans">
                La cuenta conectada (<strong>{user.email}</strong>) no tiene autorización administrativa maestra.
              </p>
              <button
                type="button"
                onClick={handleLock}
                className="w-full py-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 font-mono font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
              >
                Cerrar Sesión / Cambiar Cuenta
              </button>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10 py-8 px-4 sm:px-6 relative text-left">
      {/* Toast Notifier inside AdminPanel */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="fixed bottom-5 right-5 z-50 bg-slate-900 border border-brand-primary/40 py-3.5 px-6 rounded-2xl shadow-2xl flex items-center gap-3 border-l-4 border-l-brand-primary"
          >
            <div className="w-2 h-2 rounded-full bg-brand-primary animate-ping" />
            <span className="text-[10px] font-mono font-bold text-white uppercase tracking-wider">{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL DEPURACIÓN MAESTRA (FACTORY RESET 0KM) */}
      <AnimatePresence>
        {showPurgeModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-surface-950 border border-red-500/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 text-left"
            >
              <div className="flex items-center gap-3 text-red-500">
                <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0">
                  <AlertOctagon className="w-7 h-7 text-red-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight">Depuración Maestra (0km)</h3>
                  <p className="text-xs font-mono text-red-400 uppercase tracking-wider">Puesta a punto para venta comercial</p>
                </div>
              </div>

              <div className="bg-red-500/5 border border-red-500/20 p-4 rounded-2xl space-y-2 text-xs text-slate-300">
                <p className="font-bold text-white flex items-center gap-1.5">
                  ⚠️ Esta acción ejecutará la limpieza definitiva:
                </p>
                <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-400">
                  <li>Eliminará todas las cuentas de prueba (excepto tu cuenta <strong className="text-white">heczaroficial@gmail.com</strong>).</li>
                  <li>Blindará tu cuenta con <strong>Plan Agency, 999,999 créditos</strong> y vigencia hasta <strong>2050</strong>.</li>
                  <li>Eliminará todas las marcas de prueba de la Bóveda (proyectos vaciados).</li>
                  <li>Eliminará activos huérfanos, publicaciones y tickets de prueba.</li>
                  <li>Limpiará historiales y cachés locales del estudio creativo.</li>
                </ul>
              </div>

              {purgeStepLog.length > 0 && (
                <div className="bg-black/60 border border-white/10 p-3 rounded-xl max-h-40 overflow-y-auto space-y-1 font-mono text-[10px]">
                  {purgeStepLog.map((log, idx) => (
                    <p key={idx} className={log.includes('✓') || log.includes('✅') ? 'text-emerald-400' : log.includes('❌') ? 'text-red-400' : 'text-slate-400'}>
                      {log}
                    </p>
                  ))}
                </div>
              )}

              {!isPurgingDatabase ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                      Para confirmar, escribe exactamente: <span className="text-red-400 font-bold">RESET-0KM</span>
                    </label>
                    <input
                      type="text"
                      value={purgeConfirmInput}
                      onChange={(e) => setPurgeConfirmInput(e.target.value)}
                      placeholder="RESET-0KM"
                      className="w-full bg-black/40 border border-red-500/30 rounded-xl px-4 py-3 text-sm font-mono font-bold text-white placeholder:text-slate-600 focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowPurgeModal(false)}
                      className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-slate-300 font-mono text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={purgeConfirmInput.trim().toUpperCase() !== 'RESET-0KM'}
                      onClick={handleMasterFactoryPurge}
                      className="flex-1 py-3 bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-mono text-xs font-black uppercase tracking-wider rounded-xl shadow-lg shadow-red-600/30 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Ejecutar Purga
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-4 text-center space-y-3">
                  <RefreshCw className="w-8 h-8 text-brand-primary animate-spin mx-auto" />
                  <p className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                    Purgando base de datos y preparando plataforma...
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* HEADER: OPERATOR HUB */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 bg-surface-950 p-6 sm:p-8 rounded-[2.5rem] border border-white/5 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-brand-primary/10 border border-brand-primary/20 rounded-2xl flex items-center justify-center text-brand-primary">
            <UserCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-white tracking-tight">Consola de Operaciones</h2>
              <span className="px-3 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-mono uppercase font-black tracking-widest rounded-full animate-pulse">
                Maestro Sincro
              </span>
            </div>
            <p className="text-[9px] text-slate-500 uppercase tracking-widest font-mono mt-0.5">Control de cuentas y auditoría de membresías Binance</p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {isMasterAdmin && (
            <button
              onClick={() => {
                setPurgeConfirmInput('');
                setPurgeStepLog([]);
                setShowPurgeModal(true);
              }}
              className="p-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl transition-all cursor-pointer flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider shadow-lg shadow-red-500/5"
              title="Depuración maestra de la base de datos (0km para venta)"
            >
              <Flame className="w-4 h-4 text-red-500 animate-pulse" />
              Depuración Maestra (0km)
            </button>
          )}

          <button
            onClick={() => {
              if (!user) {
                triggerToast('⚠️ Error: Debes iniciar sesión de Google primero.');
                return;
              }
              setLoadingUsers(true);
              const q = query(collection(db, 'users'));
              const unsubscribe = onSnapshot(q, (snapshot) => {
                const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setUsers(list);
                setLoadingUsers(false);
                triggerToast('BASE DE DATOS SINCRONIZADA');
              }, (err) => {
                console.error("Manual user sync failed:", err);
                setLoadingUsers(false);
                triggerToast('⚠️ Error: Permisos de base de datos denegados.');
              });
            }}
            className="p-3 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl transition-all cursor-pointer flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider"
          >
            <RefreshCw className={`w-4 h-4 ${loadingUsers ? 'animate-spin' : ''}`} />
            Sincronizar
          </button>

          <button
            onClick={handleLock}
            className="px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition-all font-mono font-black text-[9px] uppercase tracking-widest flex items-center gap-1.5 cursor-pointer border border-red-500/20"
          >
            Cerrar Consola
          </button>
        </div>
      </div>

      {/* 5 MASTER CONSOLES FOR SOLO OPERATOR (100% VISIBLE - ZERO COGNITIVE OVERLOAD) */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 bg-[#090a0f]/95 backdrop-blur-xl border border-white/10 p-3 rounded-2xl shadow-2xl my-4">
        {[
          { id: 'unified_directory', label: '📱 Directorio & Saldo', icon: Smartphone, badge: pendingRequests.length, desc: 'Aprobación de pagos y saldo vitalicio' },
          { id: 'sales_portal', label: '💎 Cierres VIP ($150-$300)', icon: Crown, desc: 'Pipeline de clientes y cierres WhatsApp' },
          { id: 'live_teleprompter', label: '🎙️ Teleprompter Live', icon: Radio, desc: '100 frases SPE & guion TikTok' },
          { id: 'broadcast_email', label: '✉️ Correo Masivo CEO', icon: Mail, desc: 'Difusión a todos los inscritos' },
          { id: 'system_control', label: '⚙️ Control Maestro & 0km', icon: Cpu, desc: 'Balance, costos IA, cuotas y reset' },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = adminActiveTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setAdminActiveTab(tab.id as any)}
              className={`p-3 rounded-xl text-left transition-all cursor-pointer flex items-center justify-between gap-3 select-none ${
                isActive
                  ? 'bg-brand-primary text-surface-950 shadow-lg shadow-brand-primary/25 border border-brand-primary scale-[1.01]'
                  : 'bg-white/[0.03] hover:bg-white/[0.08] text-slate-300 hover:text-white border border-white/5 hover:border-white/15'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`p-2.5 rounded-lg shrink-0 ${
                  isActive
                    ? 'bg-surface-950/15 text-surface-950'
                    : 'bg-white/5 text-brand-primary border border-white/10'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className={`text-xs font-mono font-bold truncate ${isActive ? 'text-surface-950 font-black' : 'text-white'}`}>
                    {tab.label}
                  </p>
                  <p className={`text-[10px] font-sans truncate ${isActive ? 'text-surface-950/70 font-medium' : 'text-slate-500'}`}>
                    {tab.desc}
                  </p>
                </div>
              </div>

              {tab.badge !== undefined && tab.badge > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-black shrink-0 ${
                  isActive
                    ? 'bg-surface-950 text-brand-primary'
                    : 'bg-amber-500 text-black animate-pulse shadow-sm shadow-amber-500/50'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* SWITCH VIEWS */}
      <AnimatePresence mode="wait">
        {adminActiveTab === 'unified_directory' && (
          <motion.div
            key="unified_directory_tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <AdminUnifiedDirectory 
              webUsers={users}
              onApproveWebPayment={handleApprovePayment}
              onRejectWebPayment={handleRejectPayment}
              onAdjustCredits={handleAdjustCredits}
              onTogglePremium={handleTogglePremiumDirect}
            />
          </motion.div>
        )}

        {adminActiveTab === 'live_teleprompter' && (
          <motion.div
            key="live_teleprompter_tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-6 text-left"
          >
            <LiveTeleprompter />
          </motion.div>
        )}

        {adminActiveTab === 'sales_portal' && (
          <motion.div
            key="sales_portal_tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-6 text-left"
          >
            <SalesAgentPortal 
              profile={profile}
              onUpdateProfile={onUpdateProfile}
            />
          </motion.div>
        )}

        {adminActiveTab === 'broadcast_email' && (
          <motion.div
            key="broadcast_email_tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-6 text-left"
          >
            <AdminBroadcastEmail 
              users={users} 
              currentUserEmail={user?.email || ''} 
            />
          </motion.div>
        )}

        {adminActiveTab === 'system_control' && (
          <motion.div
            key="system_control_tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-6 text-left"
          >
            {/* Solo Operator Sub-Dock Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-black/40 border border-white/10 p-4 rounded-2xl">
              <div>
                <span className="text-[9px] font-mono font-black text-brand-primary uppercase tracking-widest block">
                  CENTRO DE CONTROL & GESTIÓN INTERNA
                </span>
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Mando Central del Sistema
                </h3>
              </div>

              {/* Sub-tabs buttons */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
                {[
                  { id: 'financial', label: '📊 Finanzas & Margen', icon: TrendingUp },
                  { id: 'quota', label: '⚡ Cuotas IA', icon: Cpu },
                  { id: 'dev_station', label: '🛠️ Estación Dev', icon: Terminal },
                  { id: 'support', label: '💬 Soporte', icon: Headphones },
                  { id: 'audit_logs', label: '🛡️ Auditoría', icon: ShieldCheck },
                ].map((sub) => {
                  const isSubActive = systemSubTab === sub.id;
                  const SubIcon = sub.icon;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSystemSubTab(sub.id as any)}
                      className={`px-3 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                        isSubActive
                          ? 'bg-brand-primary text-surface-950 shadow-md shadow-brand-primary/20 scale-[1.02]'
                          : 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/5'
                      }`}
                    >
                      <SubIcon className="w-3.5 h-3.5" />
                      <span>{sub.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sub-View Content */}
            {systemSubTab === 'financial' && <AdminFinancialLedger />}
            {systemSubTab === 'quota' && <AdminApiQuotaMonitor />}
            {systemSubTab === 'dev_station' && <DevStation profile={profile} onUpdateProfile={onUpdateProfile} />}
            {systemSubTab === 'support' && <AdminSupportConsole />}
            {systemSubTab === 'audit_logs' && <AdminAuditLogs />}
          </motion.div>
        )}

        {adminActiveTab === 'advisory' && (
          <motion.div
            key="advisory_tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6 text-left"
          >
            {/* HUB INTERNO FUTURA CONSOLE */}
            <div className="glass-panel p-6 sm:p-8 rounded-[2.5rem] border border-brand-primary/20 bg-gradient-to-br from-brand-primary/5 via-surface-950/70 to-transparent flex flex-col md:flex-row gap-6 min-h-[620px]">
              
              {/* Left Column: Metadata & Administration Instructions */}
              <div className="md:w-72 shrink-0 flex flex-col justify-between border-b md:border-b-0 md:border-r border-white/5 pb-6 md:pb-0 md:pr-6">
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary">
                      <Sparkles className="w-5 h-5 animate-pulse text-brand-primary" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white tracking-tight">Hub Interno FUTURA</h3>
                      <p className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">Consultoría Cognitiva del Software</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    Esta es tu consola de consultoría de IA privada como administrador de FUTURA. Hazle consultas para potenciar el marketing interno del sistema, redactar guías y copies para campañas de tu marca, o resolver dudas de arquitectura digital.
                  </p>

                  <div className="space-y-3 pt-2">
                    <span className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-widest pl-1">Sujerencias de Consultas</span>
                    
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => setAdminChatPrompt("Genérame una campaña de marketing directo de 3 pasos por correo para invitar a los usuarios demo a activar el plan FUTURA PRO.")}
                        className="text-left p-2.5 rounded-xl bg-white/[0.02] border border-white/5 hover:border-brand-primary/20 text-[10px] text-slate-400 font-sans hover:text-white transition-all cursor-pointer"
                      >
                        📬 Campaña de Email para PRO
                      </button>

                      <button
                        type="button"
                        onClick={() => setAdminChatPrompt("Redacta un anuncio en tono 'Brutalist Persuasion' para redes sociales invitando a emprendedores a sumarse a FUTURA.")}
                        className="text-left p-2.5 rounded-xl bg-white/[0.02] border border-white/5 hover:border-brand-primary/20 text-[10px] text-slate-400 font-sans hover:text-white transition-all cursor-pointer"
                      >
                        🔥 Anuncio Brutalista de Tráfico
                      </button>

                      <button
                        type="button"
                        onClick={() => setAdminChatPrompt("¿Cuáles son los 5 ganchos o hooks de mayor conversión comercial para videos de Reels en TikTok e Instagram actualmente?")}
                        className="text-left p-2.5 rounded-xl bg-white/[0.02] border border-white/5 hover:border-brand-primary/20 text-[10px] text-slate-400 font-sans hover:text-white transition-all cursor-pointer"
                      >
                        📈 Hooks de Alta Conversión
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-white/5 mt-6">
                  <button
                    type="button"
                    onClick={handleClearAdminChat}
                    className="w-full py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition-all font-mono font-black text-[9px] uppercase tracking-widest flex items-center justify-center gap-1 cursor-pointer border border-red-500/10"
                  >
                    Reiniciar Conversación
                  </button>
                </div>
              </div>

              {/* Right Column: Chat Stream Engine */}
              <div className="flex-1 flex flex-col justify-between min-h-[500px] md:h-[580px]">
                
                {/* Messages Panel */}
                <div className="flex-1 overflow-y-auto pr-1 mb-4 space-y-4 max-h-[460px] custom-scrollbar">
                  {adminChatHistory.map((item, idx) => {
                    const isModel = item.role === 'model';
                    return (
                      <motion.div
                        key={idx}
                        className={`flex gap-3 max-w-xl ${isModel ? 'mr-auto text-left' : 'ml-auto text-right flex-row-reverse'}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          isModel 
                            ? 'bg-brand-primary/10 border border-brand-primary/25 text-brand-primary' 
                            : 'bg-white/10 border border-white/15 text-white'
                        }`}>
                          {isModel ? <Sparkles className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                        </div>

                        <div className={`p-4 rounded-2xl text-xs leading-relaxed font-sans ${
                          isModel
                            ? 'bg-surface-900/40 border border-white/5 text-slate-300'
                            : 'bg-brand-primary/10 border border-brand-primary/30 text-white'
                        }`}>
                          <p className="whitespace-pre-line">{item.text}</p>
                        </div>
                      </motion.div>
                    );
                  })}

                  {isAdminChatLoading && (
                    <motion.div
                      className="flex gap-3 max-w-xl mr-auto text-left"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <div className="w-7 h-7 rounded-lg bg-brand-primary/10 border border-brand-primary/25 text-brand-primary flex items-center justify-center shrink-0">
                        <Sparkles className="w-3.5 h-3.5 animate-spin" />
                      </div>
                      <div className="p-4 rounded-2xl bg-surface-900/40 border border-white/5 text-slate-500 text-xs italic">
                        FUTURA está procesando tu estrategia administrativa...
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Input form */}
                <form onSubmit={handleAdminChatSend} className="relative mt-auto border-t border-white/5 pt-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Pregúntale a Futura sobre marketing, administración, copias y estrategias..."
                      value={adminChatPrompt}
                      onChange={(e) => setAdminChatPrompt(e.target.value)}
                      className="flex-1 bg-black/45 border border-white/10 rounded-xl px-4 py-3.5 text-xs text-white focus:border-brand-primary/60 outline-none font-sans"
                      disabled={isAdminChatLoading}
                      required
                    />
                    <button
                      type="submit"
                      disabled={isAdminChatLoading || !adminChatPrompt.trim()}
                      className="px-5 bg-brand-primary hover:bg-brand-primary/95 text-white disabled:bg-slate-850 disabled:text-slate-500 rounded-xl flex items-center justify-center cursor-pointer transition-all border border-brand-primary/20 shadow-lg shadow-brand-primary/10"
                    >
                      <Sparkles className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        )}

        {adminActiveTab === 'member_console' && (
          <motion.div
            key="member_console_tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-8 animate-enter"
          >
            {/* PANEL DE CONTROL DE MEMBRESÍAS COMPLETO (OTORGAMIENTO Y CANCELACIÓN MANUAL) */}
            <div className="glass-panel p-6 sm:p-8 rounded-[2.5rem] text-left border border-amber-500/20 bg-gradient-to-br from-amber-500/[0.03] via-surface-950 to-transparent">
              <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-6">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
                  <Crown className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white tracking-tight">Consola de Control Directo de Membresías</h3>
                  <p className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">Permite otorgar o remover privilegios de FUTURA PRO en 1 clic</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                {/* Selector */}
                <div className="space-y-4">
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest pl-1">Seleccionar Usuario de la Base de Datos</label>
                    <select
                      value={manualUserId}
                      onChange={(e) => {
                        const uid = e.target.value;
                        setManualUserId(uid);
                        const matched = users.find(u => u.id === uid);
                        if (matched) {
                          setManualUserEmail(matched.email || '');
                        } else {
                          setManualUserEmail('');
                        }
                      }}
                      className="w-full bg-black/45 border border-white/10 rounded-xl px-4 py-3.5 text-xs text-white focus:border-brand-primary/60 outline-none font-sans"
                    >
                      <option value="">-- Buscar un usuario --</option>
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name || 'Sin Nombre'} ({u.email || u.id})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-white/5"></div>
                    <span className="flex-shrink mx-4 text-[8px] font-mono text-slate-500 uppercase tracking-widest">O Escribir Correo Manualmente</span>
                    <div className="flex-grow border-t border-white/5"></div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest pl-1">Correo Electrónico Directo</label>
                    <input
                      type="email"
                      placeholder="ejemplo@correo.com"
                      value={manualUserEmail}
                      onChange={(e) => {
                        const email = e.target.value;
                        setManualUserEmail(email);
                        // Try matching uid automatically
                        const matched = users.find(u => (u.email || '').toLowerCase() === email.toLowerCase().trim());
                        if (matched) {
                          setManualUserId(matched.id);
                        }
                      }}
                      className="w-full bg-black/45 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:border-brand-primary/60 outline-none font-sans"
                    />
                  </div>
                </div>

                {/* Status card & Operations */}
                <div className="glass-panel p-5 bg-black/40 rounded-2xl border border-white/5 flex flex-col justify-between h-full min-h-[220px]">
                  {manualUserId || manualUserEmail ? (
                    (() => {
                      const matched = users.find(u => 
                        u.id === manualUserId || 
                        (u.email && u.email.toLowerCase() === manualUserEmail.toLowerCase().trim())
                      );

                      if (!matched) {
                        return (
                          <div className="text-center py-6 space-y-2 text-slate-500 flex-1 flex flex-col justify-center animate-enter">
                            <span className="text-xs font-bold font-mono">⚠️ CORREO NO REGISTRADO</span>
                            <p className="text-[10px] leading-relaxed max-w-xs mx-auto mb-4">Este correo no existe todavía en la base de datos de usuarios, pero puedes forzar su registro y otorgar membresía directamente.</p>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!manualUserEmail.trim()) {
                                  triggerToast("Ingresa un correo primero.");
                                  return;
                                }
                                try {
                                  const placeholderId = "manual_user_" + Math.random().toString(36).substring(2, 9);
                                  await setDoc(doc(db, 'users', placeholderId), {
                                    id: placeholderId,
                                    email: manualUserEmail.trim().toLowerCase(),
                                    name: manualUserEmail.split('@')[0],
                                    isPremium: true,
                                    credits: 99,
                                    createdAt: new Date().toISOString()
                                  });
                                  triggerToast("¡Membresía Creada y Otorgada con Éxito!");
                                  setManualUserEmail('');
                                  setManualUserId('');
                                } catch (err: any) {
                                  triggerToast(`Error: ${err.message}`);
                                }
                              }}
                              className="mx-auto px-4 py-2.5 bg-brand-primary text-white rounded-lg text-[9px] font-mono font-bold uppercase tracking-widest cursor-pointer hover:bg-brand-primary/80 transition-all font-sans"
                            >
                              Generar Invitado Premium PRO
                            </button>
                          </div>
                        );
                      }

                      return (
                        <div className="space-y-5 text-left flex-1 flex flex-col justify-between animate-enter">
                          {/* User Header & Current Realtime Stats */}
                          <div className="space-y-3 border-b border-white/5 pb-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary font-bold font-mono text-xs">
                                  {(matched.name || matched.email || 'U').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <h4 className="text-white font-bold text-sm tracking-tight">{matched.name || 'Sin Nombre'}</h4>
                                  <p className="text-[10px] text-slate-400 font-mono select-all truncate">{matched.email || matched.id}</p>
                                </div>
                              </div>
                              <span className={`px-2.5 py-1 rounded-full text-[8.5px] font-mono font-black uppercase tracking-wider ${
                                matched.isPremium 
                                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 animate-pulse' 
                                  : 'bg-white/5 text-slate-400 border border-white/10'
                              }`}>
                                {matched.activePlan === 'agency' ? '🏢 AGENCY (150 Tokens)' : matched.activePlan === 'pilot' ? '⭐ PILOT (25 Tokens)' : matched.isPremium ? '👑 PRO (70 Tokens)' : '⚡ DEMO (3 Tokens)'}
                              </span>
                            </div>

                            {/* Current metrics in database */}
                            <div className="grid grid-cols-2 gap-2 bg-black/40 p-3 rounded-xl border border-white/5 text-xs font-mono">
                              <div>
                                <span className="text-[9px] text-slate-500 uppercase tracking-widest block">Saldo Tokens:</span>
                                <span className="text-brand-primary font-black text-sm">
                                  {matched.credits !== undefined ? matched.credits : (matched.isPremium ? 70 : 10)} tokens
                                </span>
                              </div>
                              <div>
                                <span className="text-[9px] text-slate-500 uppercase tracking-widest block">Tokens Disponibles:</span>
                                <span className="text-white font-black text-sm">
                                  {Math.max(0, (matched.apiConsumption?.monthlyImagesLimit || (matched.activePlan === 'agency' ? 150 : matched.activePlan === 'pilot' ? 25 : matched.isPremium ? 70 : 3)) - (matched.apiConsumption?.monthlyImagesUsed || 0))} disp. ({matched.apiConsumption?.monthlyImagesUsed || 0} / {matched.apiConsumption?.monthlyImagesLimit || (matched.activePlan === 'agency' ? 150 : matched.activePlan === 'pilot' ? 25 : matched.isPremium ? 70 : 3)})
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Quick Plan Presets */}
                          <div className="space-y-2">
                            <label className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block">
                              1. Seleccionar Plan Base (1 Clic)
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                              {[
                                { id: 'free', label: 'DEMO', credits: 1, limit: 1, isPrem: false, color: 'hover:border-slate-500' },
                                { id: 'pilot', label: 'PILOT', credits: 25, limit: 25, isPrem: true, color: 'hover:border-blue-500' },
                                { id: 'pro', label: 'PRO', credits: 70, limit: 70, isPrem: true, color: 'hover:border-emerald-500' },
                                { id: 'agency', label: 'AGENCY', credits: 150, limit: 150, isPrem: true, color: 'hover:border-purple-500' },
                              ].map((tier) => (
                                <button
                                  key={tier.id}
                                  type="button"
                                  onClick={() => {
                                    setAdminCustomPlan(tier.id);
                                    setAdminCustomCredits(tier.credits);
                                    setAdminCustomImagesLimit(tier.limit);
                                    setAdminCustomIsPremium(tier.isPrem);
                                  }}
                                  className={`p-2 rounded-xl text-center border font-mono text-[9px] font-bold uppercase transition-all cursor-pointer ${
                                    adminCustomPlan === tier.id
                                      ? 'bg-brand-primary text-black border-brand-primary shadow-md'
                                      : `bg-white/[0.03] text-slate-300 border-white/10 ${tier.color}`
                                  }`}
                                >
                                  {tier.label}
                                  <span className="block text-[7.5px] opacity-75 font-normal">{tier.limit} renders</span>
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Quick Booster Packs (Add-ons) */}
                          <div className="space-y-2">
                            <label className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block">
                              2. Recargas & Renders Extra (+)
                            </label>
                            <div className="grid grid-cols-4 gap-1.5 font-mono text-[8.5px]">
                              <button
                                type="button"
                                onClick={() => {
                                  setAdminCustomCredits(prev => prev + 25);
                                  setAdminCustomImagesLimit(prev => prev + 25);
                                }}
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-bold transition-all"
                              >
                                +25 Renders
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setAdminCustomCredits(prev => prev + 50);
                                  setAdminCustomImagesLimit(prev => prev + 50);
                                }}
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-emerald-400 font-bold transition-all"
                              >
                                +50 Renders
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setAdminCustomCredits(prev => prev + 150);
                                  setAdminCustomImagesLimit(prev => prev + 150);
                                }}
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-blue-400 font-bold transition-all"
                              >
                                +150 Renders
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setAdminCustomCredits(prev => prev + 500);
                                  setAdminCustomImagesLimit(prev => prev + 500);
                                }}
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-purple-400 font-bold transition-all"
                              >
                                +500 Renders
                              </button>
                            </div>
                          </div>

                          {/* Editable Manual Inputs */}
                          <div className="grid grid-cols-2 gap-3 pt-2">
                            <div className="space-y-1">
                              <label className="text-[8.5px] font-mono font-black text-slate-400 uppercase tracking-wider block">
                                Total Créditos
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={adminCustomCredits}
                                onChange={(e) => setAdminCustomCredits(parseInt(e.target.value) || 0)}
                                className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono font-bold text-brand-primary outline-none focus:border-brand-primary"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[8.5px] font-mono font-black text-slate-400 uppercase tracking-wider block">
                                Límite de Diseños
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={adminCustomImagesLimit}
                                onChange={(e) => setAdminCustomImagesLimit(parseInt(e.target.value) || 0)}
                                className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono font-bold text-white outline-none focus:border-brand-primary"
                              />
                            </div>
                          </div>

                          {/* Options Checkbox */}
                          <div className="space-y-2 pt-1 border-t border-white/5">
                            <label className="flex items-center gap-2 cursor-pointer text-[10px] text-slate-300 font-sans">
                              <input
                                type="checkbox"
                                checked={adminCustomResetUsed}
                                onChange={(e) => setAdminCustomResetUsed(e.target.checked)}
                                className="rounded border-white/20 bg-black/40 text-brand-primary focus:ring-0 w-3.5 h-3.5"
                              />
                              <span>Reiniciar contador de diseños usados a 0 (100% de cuota limpia)</span>
                            </label>

                            <label className="flex items-center gap-2 cursor-pointer text-[10px] text-slate-300 font-sans">
                              <input
                                type="checkbox"
                                checked={adminCustomIsPremium}
                                onChange={(e) => setAdminCustomIsPremium(e.target.checked)}
                                className="rounded border-white/20 bg-black/40 text-brand-primary focus:ring-0 w-3.5 h-3.5"
                              />
                              <span>Habilitar rango Premium PRO (acceso completo sin restricciones)</span>
                            </label>

                            <label className="flex items-center gap-2 cursor-pointer text-[10px] text-brand-primary font-bold font-sans p-1.5 rounded-lg bg-brand-primary/5 border border-brand-primary/15">
                              <input
                                type="checkbox"
                                checked={adminCustomHasSalesAccess}
                                onChange={(e) => setAdminCustomHasSalesAccess(e.target.checked)}
                                className="rounded border-white/20 bg-black/40 text-brand-primary focus:ring-0 w-3.5 h-3.5 accent-brand-primary"
                              />
                              <span>👥 Activar acceso al módulo de Agente de Ventas & CRM</span>
                            </label>
                          </div>

                          {/* Save & Apply Action Buttons */}
                          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/5">
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const existingCons = matched.apiConsumption || {};
                                  const updatedRoles = [...(matched.roles || [])];
                                  if (adminCustomHasSalesAccess && !updatedRoles.includes('Agente de Ventas')) {
                                    updatedRoles.push('Agente de Ventas');
                                  } else if (!adminCustomHasSalesAccess) {
                                    const rIdx = updatedRoles.indexOf('Agente de Ventas');
                                    if (rIdx !== -1) updatedRoles.splice(rIdx, 1);
                                  }

                                  await setDoc(doc(db, 'users', matched.id), {
                                    ...matched,
                                    isPremium: adminCustomIsPremium,
                                    hasSalesAgentAccess: adminCustomHasSalesAccess,
                                    hasCrmAccess: adminCustomHasSalesAccess,
                                    roles: updatedRoles,
                                    activePlan: adminCustomPlan,
                                    credits: adminCustomCredits,
                                    apiConsumption: {
                                      ...existingCons,
                                      monthlyImagesLimit: adminCustomImagesLimit,
                                      monthlyImagesUsed: adminCustomResetUsed ? 0 : (existingCons.monthlyImagesUsed || 0)
                                    }
                                  }, { merge: true });
                                  triggerToast(`✅ Asignados con éxito a ${matched.name || matched.email}! (Ventas: ${adminCustomHasSalesAccess ? 'ACTIVO' : 'INACTIVO'})`);
                                } catch (e: any) {
                                  triggerToast(`Error: ${e.message}`);
                                }
                              }}
                              className="col-span-2 py-3 bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-mono font-black text-[10px] tracking-widest uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-brand-primary/20"
                            >
                              <Save className="w-3.5 h-3.5" />
                              Guardar y Asignar
                            </button>

                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await setDoc(doc(db, 'users', matched.id), {
                                    ...matched,
                                    isPremium: false,
                                    activePlan: 'free',
                                    credits: 1,
                                    apiConsumption: {
                                      ...(matched.apiConsumption || {}),
                                      monthlyImagesLimit: 1,
                                      monthlyImagesUsed: 0
                                    }
                                  }, { merge: true });
                                  triggerToast(`¡Usuario ${matched.name || matched.email} restablecido a DEMO FREE!`);
                                } catch (e: any) {
                                  triggerToast(`Error: ${e.message}`);
                                }
                              }}
                              className="py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-mono font-black text-[9px] tracking-widest uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center border border-red-500/20"
                            >
                              Degradar
                            </button>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="text-center py-10 space-y-2 text-slate-600 flex-1 flex flex-col justify-center animate-enter">
                      <HelpCircle className="w-8 h-8 text-slate-600 mx-auto" />
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest">Esperando Selección...</span>
                      <p className="text-[9px] leading-normal max-w-[200px] mx-auto font-sans">Busca un usuario arriba o escribe su correo para otorgarle o eliminarle privilegios de FUTURA.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {adminActiveTab === 'payment_reports' && (
          <motion.div
            key="payment_reports_tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-8 animate-enter"
          >
            {/* SOLICITUDES DE VERIFICACIÓN BINANCE PAY */}
            <div className="space-y-4">
              <h4 className="text-xs font-mono font-black text-slate-400 uppercase tracking-[0.3em] text-left pl-1">Solicitudes del Canal de Venta (Binance Pay)</h4>

              {users.filter(u => u.pagoMovilRequest).length === 0 ? (
              <div className="glass-panel p-12 text-center rounded-[2.5rem] border-white/5 bg-white/[0.01] space-y-3">
                <div className="mx-auto w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-slate-500">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-300 uppercase tracking-widest">Sin Reportes de Pago</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed font-sans">
                  No se han registrado reportes de pago por parte de los usuarios actualmente.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 text-left">
                {users
                  .filter(u => u.pagoMovilRequest)
                  .sort((a, b) => {
                    if (a.pagoMovilRequest.status === 'pending' && b.pagoMovilRequest.status !== 'pending') return -1;
                    if (a.pagoMovilRequest.status !== 'pending' && b.pagoMovilRequest.status === 'pending') return 1;
                    return 0;
                  })
                  .map((u) => {
                    const req = u.pagoMovilRequest;
                    return (
                      <motion.div
                        key={u.id}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`glass-panel p-6 sm:p-8 rounded-[2.5rem] border ${
                          req.status === 'pending' 
                            ? 'border-amber-500/30 from-amber-500/5 via-surface-950 to-transparent' 
                            : req.status === 'approved' 
                              ? 'border-emerald-500/20 from-emerald-500/5 via-surface-950 to-transparent' 
                              : 'border-red-500/20 from-red-500/5 via-surface-950 to-transparent'
                        } flex flex-col md:flex-row md:items-center justify-between gap-6`}
                      >
                        {/* Left Info */}
                        <div className="space-y-4 text-left flex-1 min-w-0">
                          <div className="border-b border-white/5 pb-2 flex justify-between items-start gap-4">
                            <div>
                              <span className="text-[8px] font-mono font-black text-brand-primary uppercase tracking-widest block">Usuario Remitente</span>
                              <h4 className="text-base font-bold text-white truncate">{u.name || "Estratega Consola"}</h4>
                              <p className="text-[10px] text-slate-500 font-mono truncate">{u.email || `ID: ${u.id}`}</p>
                            </div>
                            
                            <div className="shrink-0 text-right">
                              <span className={`px-2.5 py-1 text-[8px] font-mono font-black uppercase tracking-wider rounded-md ${
                                req.status === 'pending' 
                                  ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' 
                                  : req.status === 'approved'
                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                    : 'bg-red-500/10 text-red-500 border border-red-500/20'
                              }`}>
                                {req.status === 'pending' ? 'PENDIENTE VERIFICAR' : req.status === 'approved' ? 'APROBADO' : 'RECHAZADO'}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                              <span className="text-[8px] text-slate-500 uppercase tracking-wider block font-mono">Pasarela Reportada</span>
                              <span className="text-xs text-white font-sans font-black tracking-wide">{req.bank}</span>
                            </div>

                            <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                              <span className="text-[8px] text-slate-500 uppercase tracking-wider block font-mono">Remitente ID / Mail</span>
                              <span className="text-xs text-white font-mono font-bold truncate block select-all">{req.id}</span>
                            </div>

                            <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                              <span className="text-[8px] text-slate-500 uppercase tracking-wider block font-mono">Código Transacción</span>
                              <span className="text-xs text-brand-primary font-mono font-black uppercase select-all">{req.reference}</span>
                            </div>

                            <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                              <span className="text-[8px] text-slate-500 uppercase tracking-wider block font-mono">Fecha Reporte</span>
                              <span className="text-xs text-slate-300 font-mono text-[11px] truncate block">
                                {req.timestamp ? new Date(req.timestamp).toLocaleString() : 'N/D'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right Buttons Actions */}
                        {req.status === 'pending' && (
                          <div className="flex flex-row md:flex-col gap-2.5 shrink-0 justify-end md:w-56 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6">
                            <button
                              onClick={() => handleApprovePayment(u.id, u)}
                              className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-mono font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-emerald-500/15"
                            >
                              Aprobar y Premium ✓
                            </button>
                            <button
                              onClick={() => handleRejectPayment(u.id, u)}
                              className="flex-1 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl text-[10px] font-mono font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-red-500/20"
                            >
                              Rechazar Pago ✕
                            </button>
                          </div>
                        )}
                        {req.status === 'approved' && (
                          <div className="text-[10px] text-slate-500 font-mono text-center md:w-56 pt-4 md:pt-0 md:pl-6 border-t md:border-t-0 md:border-l border-white/5 flex flex-col items-center justify-center">
                            <span className="text-emerald-500 font-bold block">✓ PROCESO COMPLETO</span>
                            <span className="text-[9px] block">Aprobado en {req.approvedAt ? new Date(req.approvedAt).toLocaleDateString() : 'N/D'}</span>
                          </div>
                        )}
                        {req.status === 'rejected' && (
                          <div className="text-[10px] text-slate-500 font-mono text-center md:w-56 pt-4 md:pt-0 md:pl-6 border-t md:border-t-0 md:border-l border-white/5 flex flex-col items-center justify-center">
                            <span className="text-red-500 font-bold block">✕ REPORTE RECHAZADO</span>
                            <span className="text-[9px] block">Rechazado en {req.rejectedAt ? new Date(req.rejectedAt).toLocaleDateString() : 'N/D'}</span>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
              </div>
            )}
            </div>
          </motion.div>
        )}

        {adminActiveTab === 'crm' && (
          <motion.div
            key="crm_view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Search Box */}
            <div className="glass-panel p-4 rounded-2xl border border-white/5 flex items-center gap-3">
              <Search className="w-5 h-5 text-slate-500 shrink-0" />
              <input
                type="text"
                placeholder="Buscar usuarios por nombre, email o clave UID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm text-white border-none outline-none placeholder:text-slate-500 font-sans"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {loadingUsers ? (
              <div className="p-16 flex items-center justify-center gap-3 text-slate-400 font-mono text-xs uppercase">
                <RefreshCw className="w-5 h-5 animate-spin text-brand-primary" /> Sincronizando Registros...
              </div>
            ) : filteredCRM.length === 0 ? (
              <div className="p-12 text-center text-slate-500 font-mono text-xs uppercase italic">
                Ningún registro coincide con los criterios de búsqueda.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredCRM.map((u) => {
                  const isEditing = editingUserId === u.id;
                  const activeP = u.activePlan || (u.isPremium ? 'pro' : 'free');
                  const curLimit = u.apiConsumption?.monthlyImagesLimit !== undefined
                    ? u.apiConsumption.monthlyImagesLimit
                    : (activeP === 'agency' ? 150 : activeP === 'pilot' ? 25 : u.isPremium ? 70 : 3);
                  const curUsed = u.apiConsumption?.monthlyImagesUsed || 0;
                  const curRemaining = Math.max(0, curLimit - curUsed);
                  const percentRem = curLimit > 0 ? Math.min(100, Math.max(0, Math.round((curRemaining / curLimit) * 100))) : 0;
                  const curCredits = u.credits !== undefined ? u.credits : curLimit;

                  return (
                    <motion.div
                      key={u.id}
                      className={`glass-panel p-6 rounded-3xl border transition-all flex flex-col justify-between ${
                        isEditing 
                          ? 'border-brand-primary bg-brand-primary/[0.02]' 
                          : 'border-white/5 bg-white/[0.01] hover:border-brand-primary/25'
                      }`}
                    >
                      {isEditing ? (
                        <div className="space-y-4 text-left">
                          <div className="flex items-center justify-between border-b border-white/5 pb-2">
                            <span className="text-[10px] font-mono font-black text-brand-primary uppercase tracking-[0.2em]">Modo Editor de Operador</span>
                            <span className="text-[9px] font-mono text-slate-500 uppercase">{u.id}</span>
                          </div>

                          <div className="space-y-3">
                            <div className="space-y-1">
                              <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1">Nombre Completo</label>
                              <input
                                type="text"
                                value={editFormName}
                                onChange={(e) => setEditFormName(e.target.value)}
                                className="w-full bg-black/45 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-brand-primary/60 outline-none"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1">Correo Electrónico</label>
                              <input
                                type="email"
                                value={editFormEmail}
                                onChange={(e) => setEditFormEmail(e.target.value)}
                                className="w-full bg-black/45 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-brand-primary/60 outline-none font-mono"
                              />
                            </div>

                            {/* Plan Selector */}
                            <div className="space-y-1">
                              <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1">Plan de Membresía</label>
                              <select
                                value={editFormPlan}
                                onChange={(e) => {
                                  const p = e.target.value;
                                  setEditFormPlan(p);
                                  if (p === 'free') {
                                    setEditFormImagesLimit(3);
                                    setEditFormCredits(10);
                                    setEditFormIsPremium(false);
                                  } else if (p === 'pilot') {
                                    setEditFormImagesLimit(25);
                                    setEditFormCredits(25);
                                    setEditFormIsPremium(true);
                                  } else if (p === 'pro') {
                                    setEditFormImagesLimit(70);
                                    setEditFormCredits(70);
                                    setEditFormIsPremium(true);
                                  } else if (p === 'agency') {
                                    setEditFormImagesLimit(150);
                                    setEditFormCredits(150);
                                    setEditFormIsPremium(true);
                                  }
                                }}
                                className="w-full bg-black/45 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-brand-primary/60 outline-none font-mono font-bold"
                              >
                                <option value="free">⚡ DEMO STARTER (3 Renders)</option>
                                <option value="pilot">⭐ PLAN PILOT (25 Renders)</option>
                                <option value="pro">👑 PLAN PRO (70 Renders)</option>
                                <option value="agency">🏢 PLAN AGENCY (150 Renders)</option>
                                <option value="custom">✨ PERSONALIZADO / A MEDIDA</option>
                              </select>
                            </div>

                            {/* Limits & Usage Grid */}
                            <div className="grid grid-cols-2 gap-2">
                              <div className="space-y-1">
                                <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1">Límite de Renders</label>
                                <input
                                  type="number"
                                  min="0"
                                  value={editFormImagesLimit}
                                  onChange={(e) => setEditFormImagesLimit(Number(e.target.value) || 0)}
                                  className="w-full bg-black/45 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-brand-primary/60 outline-none font-mono font-bold"
                                />
                              </div>

                              <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1">Renders Usados</label>
                                  <button
                                    type="button"
                                    onClick={() => setEditFormImagesUsed(0)}
                                    className="text-[7.5px] font-mono text-emerald-400 hover:underline uppercase cursor-pointer"
                                  >
                                    Limpiar a 0
                                  </button>
                                </div>
                                <input
                                  type="number"
                                  min="0"
                                  value={editFormImagesUsed}
                                  onChange={(e) => setEditFormImagesUsed(Number(e.target.value) || 0)}
                                  className="w-full bg-black/45 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-brand-primary/60 outline-none font-mono"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div className="space-y-1">
                                <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1">Créditos Puntos</label>
                                <input
                                  type="number"
                                  min="0"
                                  value={editFormCredits}
                                  onChange={(e) => setEditFormCredits(Number(e.target.value) || 0)}
                                  className="w-full bg-black/45 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-brand-primary/60 outline-none font-mono"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1">Meses Prepago</label>
                                <input
                                  type="number"
                                  min="1"
                                  value={editFormMonths}
                                  onChange={(e) => setEditFormMonths(Number(e.target.value) || 1)}
                                  className="w-full bg-black/45 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-brand-primary/60 outline-none font-mono"
                                />
                              </div>
                            </div>

                            <div className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between">
                              <div className="space-y-0.5 text-left">
                                <span className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-wider block">
                                  Acceso a Agente de Ventas & CRM
                                </span>
                                <span className="text-[8.5px] text-slate-400 font-sans block">
                                  Permite operar los módulos de clientes y ventas
                                </span>
                              </div>
                              <input
                                type="checkbox"
                                checked={editFormHasSalesAccess}
                                onChange={(e) => setEditFormHasSalesAccess(e.target.checked)}
                                className="w-4 h-4 text-brand-primary focus:ring-0 rounded bg-black/50 border-white/10 cursor-pointer accent-brand-primary"
                              />
                            </div>

                            {editFormPlan !== 'free' && (
                              <div className="space-y-2">
                                <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1 block">Fecha Expiración Membresía</label>
                                <input
                                  type="date"
                                  value={editFormExpiresAt}
                                  onChange={(e) => setEditFormExpiresAt(e.target.value)}
                                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-brand-primary/60 outline-none font-mono"
                                />
                                <div className="grid grid-cols-2 gap-2 mt-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const cur = editFormExpiresAt ? new Date(editFormExpiresAt + "T12:00:00") : new Date();
                                      cur.setDate(cur.getDate() + 7);
                                      setEditFormExpiresAt(cur.toISOString().substring(0, 10));
                                    }}
                                    className="py-1.5 bg-brand-primary/10 hover:bg-brand-primary/25 border border-brand-primary/10 text-brand-primary rounded-xl text-[9px] font-mono font-bold uppercase transition-all cursor-pointer text-center"
                                  >
                                    +7 Días más
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const cur = editFormExpiresAt ? new Date(editFormExpiresAt + "T12:00:00") : new Date();
                                      cur.setDate(cur.getDate() + 30);
                                      setEditFormExpiresAt(cur.toISOString().substring(0, 10));
                                    }}
                                    className="py-1.5 bg-brand-primary/10 hover:bg-brand-primary/25 border border-brand-primary/10 text-brand-primary rounded-xl text-[9px] font-mono font-bold uppercase transition-all cursor-pointer text-center"
                                  >
                                    +30 Días más
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-2.5 pt-2">
                            <button
                              type="button"
                              onClick={() => handleSaveUserEdit(u.id, u)}
                              className="py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-[9px] uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                            >
                              Guardar Cambios ✓
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingUserId(null)}
                              className="py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 font-mono font-bold text-[9px] uppercase tracking-wider rounded-xl transition-all cursor-pointer border border-white/5"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2 border-b border-white/5 pb-2.5">
                            <div className="text-left">
                              <h4 className="text-sm font-bold text-white truncate max-w-[200px]">{u.name || "Sin nombre"}</h4>
                              <p className="text-[9px] text-slate-500 font-mono truncate max-w-[200px]">{u.email || u.id}</p>
                            </div>

                            {activeP === 'agency' && (
                              <span className="px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest bg-purple-500/15 border border-purple-500/30 text-purple-300">
                                🏢 AGENCY (150)
                              </span>
                            )}
                            {activeP === 'pro' && (
                              <span className="px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                                👑 PRO (70)
                              </span>
                            )}
                            {activeP === 'pilot' && (
                              <span className="px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest bg-blue-500/15 border border-blue-500/30 text-blue-300">
                                ⭐ PILOT (25)
                              </span>
                            )}
                            {activeP === 'free' && !u.isPremium && (
                              <span className="px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest bg-white/5 border border-white/10 text-slate-400">
                                ⚡ DEMO (3)
                              </span>
                            )}
                            {activeP !== 'agency' && activeP !== 'pro' && activeP !== 'pilot' && (u.isPremium || activeP !== 'free') && (
                              <span className="px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest bg-amber-500/15 border border-amber-500/30 text-amber-300">
                                ✨ {activeP.toUpperCase()} ({curLimit})
                              </span>
                            )}
                          </div>

                          {/* Quota & Renders Meter */}
                          <div className="p-3 bg-black/40 border border-white/5 rounded-2xl text-left space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[8.5px] font-mono font-black text-slate-400 uppercase tracking-widest">
                                🎨 Renders Disponibles
                              </span>
                              <span className="text-xs font-mono font-black text-brand-primary">
                                {curRemaining} disp. ({curUsed} / {curLimit})
                              </span>
                            </div>
                            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                              <div 
                                className={cn(
                                  "h-full rounded-full transition-all duration-300",
                                  percentRem > 50 ? "bg-gradient-to-r from-brand-primary to-emerald-400" :
                                  percentRem > 20 ? "bg-amber-400" : "bg-red-500"
                                )}
                                style={{ width: `${Math.max(5, percentRem)}%` }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-[8px] font-mono text-slate-500">
                              <span>Créditos: {curCredits} pts</span>
                              <span className={percentRem < 20 ? 'text-red-400 font-bold' : 'text-emerald-400'}>{percentRem}% disponible</span>
                            </div>
                          </div>

                          {/* 1-Click Quick Plan Assignment Bar */}
                          <div className="p-2.5 bg-white/[0.02] border border-white/5 rounded-2xl text-left space-y-1.5">
                            <span className="text-[8px] font-mono font-black text-slate-400 uppercase tracking-wider block">
                              ⚡ Asignar Plan Rápido (1 Clic):
                            </span>
                            <div className="grid grid-cols-4 gap-1 font-mono text-[8px]">
                              <button
                                type="button"
                                onClick={() => handleQuickAssignPlan(u.id, u, 'free')}
                                className={cn(
                                  "py-1.5 px-1 rounded-lg border text-center font-bold uppercase transition-all cursor-pointer",
                                  activeP === 'free' && !u.isPremium
                                    ? "bg-slate-700 text-white border-slate-500 shadow-sm"
                                    : "bg-white/5 hover:bg-white/10 text-slate-400 border-white/5"
                                )}
                                title="Asignar Plan Demo (3 renders)"
                              >
                                ⚡ Demo (3)
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickAssignPlan(u.id, u, 'pilot')}
                                className={cn(
                                  "py-1.5 px-1 rounded-lg border text-center font-bold uppercase transition-all cursor-pointer",
                                  activeP === 'pilot'
                                    ? "bg-blue-600 text-white border-blue-400 shadow-sm"
                                    : "bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border-blue-500/20"
                                )}
                                title="Asignar Plan Pilot (25 renders)"
                              >
                                ⭐ Pilot (25)
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickAssignPlan(u.id, u, 'pro')}
                                className={cn(
                                  "py-1.5 px-1 rounded-lg border text-center font-bold uppercase transition-all cursor-pointer",
                                  activeP === 'pro'
                                    ? "bg-emerald-600 text-white border-emerald-400 shadow-sm"
                                    : "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border-emerald-500/20"
                                )}
                                title="Asignar Plan Pro (70 renders)"
                              >
                                👑 Pro (70)
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickAssignPlan(u.id, u, 'agency')}
                                className={cn(
                                  "py-1.5 px-1 rounded-lg border text-center font-bold uppercase transition-all cursor-pointer",
                                  activeP === 'agency'
                                    ? "bg-purple-600 text-white border-purple-400 shadow-sm"
                                    : "bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border-purple-500/20"
                                )}
                                title="Asignar Plan Agency (150 renders)"
                              >
                                🏢 Agency (150)
                              </button>
                            </div>
                          </div>

                          {/* Permiso de Agente de Ventas & CRM */}
                          <div className="p-3 bg-black/40 border border-white/5 rounded-2xl flex items-center justify-between gap-3 text-left">
                            <div>
                              <span className="text-[8.5px] font-mono font-black text-slate-400 uppercase tracking-widest block">
                                Agente de Ventas & CRM
                              </span>
                              <span className={cn(
                                "text-xs font-mono font-bold flex items-center gap-1.5 mt-0.5",
                                (u.hasSalesAgentAccess || u.hasCrmAccess || u.roles?.includes('Agente de Ventas')) ? "text-emerald-400" : "text-slate-400"
                              )}>
                                <span className={cn("w-2 h-2 rounded-full", (u.hasSalesAgentAccess || u.hasCrmAccess || u.roles?.includes('Agente de Ventas')) ? "bg-emerald-400 animate-pulse" : "bg-slate-600")} />
                                {(u.hasSalesAgentAccess || u.hasCrmAccess || u.roles?.includes('Agente de Ventas')) ? "ACCESO HABILITADO" : "ACCESO BLOQUEADO"}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleToggleSalesAgentAccess(u.id, u)}
                              className={cn(
                                "px-3 py-1.5 rounded-xl text-[9px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer border shadow-sm flex items-center gap-1",
                                (u.hasSalesAgentAccess || u.hasCrmAccess || u.roles?.includes('Agente de Ventas'))
                                  ? "bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border-rose-500/20"
                                  : "bg-emerald-500/15 hover:bg-emerald-500 text-emerald-300 hover:text-surface-950 border-emerald-500/30"
                              )}
                              title="Activar o revocar acceso a Agente de Ventas y CRM"
                            >
                              {(u.hasSalesAgentAccess || u.hasCrmAccess || u.roles?.includes('Agente de Ventas')) ? "✕ Revocar" : "⚡ Activar"}
                            </button>
                          </div>

                          {/* Dynamic Subscription remaining time and status */}
                          <div className="p-3 bg-brand-primary/[0.03] border border-brand-primary/10 rounded-xl text-left space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[8px] font-bold text-brand-primary uppercase tracking-widest font-mono">Detalles de Suscripción</span>
                              {u.isPremium && (
                                <span className="px-1.5 py-0.5 bg-brand-primary/10 text-brand-primary text-[7px] font-bold uppercase rounded font-mono">
                                  {u.membershipMonths || 1} {u.membershipMonths === 1 ? 'Mes' : 'Meses'}
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-sans space-y-0.5">
                              <p className="text-slate-300 text-[11px]">
                                <b>Membresía:</b> {activeP === 'agency' ? '🏢 Plan Agency (150 Renders)' : activeP === 'pilot' ? '⭐ Plan Pilot (25 Renders)' : u.isPremium ? '👑 Plan Pro (70 Renders)' : '⚡ Demo Starter (3 Renders)'}
                              </p>
                              {u.isPremium && (
                                <p className="text-emerald-400 font-bold text-[10px] font-mono flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-emerald-400" />
                                  Vence: {getRemainingMembershipTime(u.membershipExpiresAt)}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Actions panel */}
                          <div className="pt-3 border-t border-white/5 space-y-2">
                            {deleteConfirmUserId === u.id ? (
                              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-2xl text-left space-y-2 mt-2 animate-enter">
                                <span className="text-[9px] font-mono font-bold text-red-400 uppercase tracking-widest block">⚠️ ¿CONFIRMAS ELIMINAR ESTA CUENTA DEFINITIVAMENTE?</span>
                                <p className="text-[10px] text-slate-300 leading-relaxed font-sans">
                                  Esta acción removerá a {u.name || u.email || 'este usuario'} y toda su base de datos de FUTURA de forma irreversible.
                                </p>
                                <div className="grid grid-cols-2 gap-2 mt-1">
                                  <button
                                    onClick={async () => {
                                      try {
                                        await deleteDoc(doc(db, 'users', u.id));
                                        triggerToast(`FUTURA: Cuenta de ${u.name || u.email || 'usuario'} eliminada.`);
                                        setDeleteConfirmUserId(null);
                                      } catch (err: any) {
                                        console.error("Delete user account error:", err);
                                        triggerToast(`Error al eliminar: ${err.message}`);
                                      }
                                    }}
                                    className="py-2 bg-red-500 hover:bg-red-650 text-white rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer font-mono"
                                  >
                                    Sí, Eliminar
                                  </button>
                                  <button
                                    onClick={() => setDeleteConfirmUserId(null)}
                                    className="py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-[9px] font-bold uppercase transition-all cursor-pointer border border-white/5"
                                  >
                                    Volver
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() => startEditingUser(u)}
                                  className="py-2.5 bg-white/5 hover:bg-white/10 text-slate-200 border border-white/5 rounded-xl text-[9px] font-bold uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1"
                                >
                                  ✏️ Editar Perfil
                                </button>
                                
                                <button
                                  onClick={() => setDeleteConfirmUserId(u.id)}
                                  className="py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl text-[9px] font-bold uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1 font-mono"
                                >
                                  ✕ Eliminar Cuenta
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {adminActiveTab === 'metrics' && (
          <motion.div
            key="metrics_view"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-12"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 glass-panel p-10 rounded-[3rem] border-brand-primary/20 bg-gradient-to-br from-brand-primary/10 via-surface-950/40 to-transparent relative overflow-hidden text-left">
                <div className="absolute top-0 right-0 p-12 opacity-15">
                  <Bot className="w-40 h-40 text-brand-primary" />
                </div>
                
                <div className="relative z-10 space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-brand-primary/20 rounded-[2rem] flex items-center justify-center text-brand-primary border border-brand-primary/20">
                      <Sparkles className="w-8 h-8" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-display font-bold text-white tracking-tight">Evolución de Red Estratégica</h2>
                      <p className="text-[10px] font-black text-brand-primary uppercase tracking-[0.4em]">Capacidad Analítica Expandida</p>
                    </div>
                  </div>

                  <p className="text-slate-400 max-w-2xl leading-relaxed italic font-sans text-sm">
                    "Mi arquitectura está evolucionando. Gracias a tus instrucciones directas y comandos asimilados, he refinado mi capacidad de respuesta. Cada protocolo que me 'enseñas' se convierte en una nueva capa de mi red para servirte mejor."
                  </p>

                  <div className="space-y-4 pt-4">
                     <div className="flex justify-between items-end mb-2">
                       <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Nivel de Comprensión IA</span>
                       <span className="text-2xl font-display font-bold text-brand-primary">{evolution.toFixed(1)}%</span>
                     </div>
                     <div className="h-4 bg-white/5 rounded-full overflow-hidden border border-white/5">
                       <motion.div 
                         initial={{ width: 0 }}
                         animate={{ width: `${evolution}%` }}
                         className="h-full bg-gradient-to-r from-brand-primary to-purple-500 shadow-[0_0_20px_rgba(255,51,102,0.3)]"
                       />
                     </div>
                  </div>
                </div>
              </div>

              <div className="glass-panel p-8 rounded-[3rem] border-white/5 bg-white/5 space-y-6 text-left">
                <div className="flex items-center gap-3">
                   <Bot className="w-5 h-5 text-brand-primary" />
                   <h3 className="font-bold text-white uppercase tracking-widest text-xs font-mono">Protocolos Aprendidos</h3>
                </div>
                <div className="space-y-3">
                  {learnedProtocols.length === 0 ? (
                    <p className="text-[10px] text-slate-600 italic uppercase">Esperando instrucciones directas para evolucionar...</p>
                  ) : (
                    learnedProtocols.slice(-5).reverse().map((p, i) => (
                      <div key={i} className="p-4 bg-brand-primary/5 rounded-2xl border border-brand-primary/10 flex items-start gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-primary mt-1.5" />
                        <p className="text-[10px] text-slate-400 leading-tight">"{p}"</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="glass-panel p-8 rounded-3xl border-white/5 text-left">
              <h3 className="text-xs font-black uppercase tracking-[0.4em] text-slate-500 mb-6 font-mono">Métricas de Red - Sistema Activo</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                  { label: "Cuentas Registradas", value: users.length, trend: "REAL" },
                  { label: "Pendientes Pago", value: pendingRequests.length, trend: pendingRequests.length > 0 ? "+ACTIVO" : "0" },
                  { label: "Usuarios Premium Active", value: users.filter(u => u.isPremium).length, trend: "PROS" },
                  { label: "Sincronización ADN", value: "98.2%", trend: "MAX" }
                ].map((m, i) => (
                  <div key={i} className="space-y-1">
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter font-mono">{m.label}</p>
                    <div className="flex items-end gap-2">
                      <p className="text-2xl font-display font-bold text-white">{m.value}</p>
                      <span className="text-[8px] font-black text-green-500 mb-1">{m.trend}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* DASHBOARD DE CALIDAD & MICRO-FEEDBACK */}
            <FeedbackQualityDashboard />
          </motion.div>
        )}

        {adminActiveTab === 'dev_station' && (
          <motion.div
            key="dev_station_view"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6 text-left"
          >
            <DevStation profile={profile} onUpdateProfile={onUpdateProfile} />
          </motion.div>
        )}

        {adminActiveTab === 'quota' && (
          <motion.div
            key="quota_admin_tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6 text-left"
          >
            <AdminApiQuotaMonitor />
          </motion.div>
        )}

        {adminActiveTab === 'support' && (
          <motion.div
            key="support_admin_tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6 text-left"
          >
            <AdminSupportConsole />
          </motion.div>
        )}

        {adminActiveTab === 'audit_logs' && (
          <motion.div
            key="audit_logs_admin_tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6 text-left"
          >
            <AdminAuditLogs />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}