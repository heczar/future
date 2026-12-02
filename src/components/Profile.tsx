/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  User, Shield, CreditCard, Settings, LogOut, Bell, Key, Eye, EyeOff, Save, Trash, 
  ExternalLink, Check, Sparkles, Coins, Crown, ArrowUpRight, Zap, RefreshCw, RotateCcw, 
  AlertTriangle, Loader2, Lock, ShieldCheck, Database, FileCheck, CheckCircle2, ChevronRight, X,
  Radio, ToggleLeft, ToggleRight, Laptop, Smartphone, HelpCircle
} from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { collection, getDocs, query, where, deleteDoc, doc, addDoc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../types';
import CreditBalancePanel from './CreditBalancePanel';

interface ProfileProps {
  profile?: UserProfile;
  setActiveTab?: (tab: string) => void;
}

export default function Profile({ profile, setActiveTab }: ProfileProps) {
  const user = auth.currentUser;
  const isMaster = user?.email?.toLowerCase() === 'heczaroficial@gmail.com' || profile?.roles?.includes('Administrador Principal');
  
  let defaultPlanLimit = 1;
  let defaultCredits = 1;
  if (profile?.activePlan === 'agency') {
    defaultPlanLimit = 150;
    defaultCredits = 150;
  } else if (profile?.activePlan === 'pilot') {
    defaultPlanLimit = 25;
    defaultCredits = 25;
  } else if (profile?.isPremium || profile?.activePlan === 'pro') {
    defaultPlanLimit = 70;
    defaultCredits = 70;
  }

  const currentStoredLimit = profile?.apiConsumption?.monthlyImagesLimit || 0;
  const imagesLimit = isMaster ? 999999 : (currentStoredLimit > 0 ? currentStoredLimit : defaultPlanLimit);
  const credits = isMaster ? 999999 : (profile?.credits !== undefined ? profile.credits : defaultCredits);
  const imagesUsed = profile?.apiConsumption?.monthlyImagesUsed ?? 0;
  const imagesRemaining = isMaster ? 'Ilimitados' : Math.max(0, imagesLimit - imagesUsed);
  const percentRemaining = isMaster 
    ? 100 
    : (imagesLimit > 0 ? Math.min(100, Math.max(0, Math.round(((imagesLimit - imagesUsed) / imagesLimit) * 100))) : 0);

  const planName = isMaster 
    ? '👑 DUEÑO Y ADMINISTRADOR' 
    : (profile?.isPremium 
        ? (profile?.activePlan === 'agency' ? '🏢 PLAN AGENCY' : profile?.activePlan === 'pilot' ? '⭐ PLAN PILOT' : '👑 PLAN PRO') 
        : '⚡ DEMO STARTER');

  const [companyRif, setCompanyRif] = useState(() => {
    return profile?.companyRif || (isMaster ? 'V-24829302-7' : (localStorage.getItem('futura_company_rif') || ''));
  });
  const [rifSaveSuccess, setRifSaveSuccess] = useState(false);

  const [userPhone, setUserPhone] = useState(() => {
    return profile?.phone || (isMaster ? '584129486239' : '');
  });
  const [phoneSaveSuccess, setPhoneSaveSuccess] = useState(false);
  const [phoneSaving, setPhoneSaving] = useState(false);

  const handleSavePhone = async () => {
    let clean = userPhone.replace(/\D/g, '');
    if (clean.length < 7) return;
    if (clean.startsWith('0')) clean = '58' + clean.slice(1);
    else if (!clean.startsWith('58') && clean.length === 10) clean = '58' + clean;

    setUserPhone(clean);
    setPhoneSaving(true);
    try {
      if (user) {
        await setDoc(doc(db, 'users', user.uid), { phone: clean }, { merge: true });
      }
      await fetch('/api/user/link-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: clean,
          email: user?.email || profile?.email || '',
          name: profile?.name || 'Cliente FUTURA'
        })
      });
      setPhoneSaveSuccess(true);
      setTimeout(() => setPhoneSaveSuccess(false), 2500);
    } catch (err) {
      console.warn("Could not save phone:", err);
    } finally {
      setPhoneSaving(false);
    }
  };

  const handleSaveRif = async (newRif?: string) => {
    const val = (newRif !== undefined ? newRif : companyRif).trim().toUpperCase();
    setCompanyRif(val);
    try {
      localStorage.setItem('futura_company_rif', val);
      localStorage.setItem('futura_predictive_rif', val);
    } catch {}

    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid), { companyRif: val }, { merge: true });
        setRifSaveSuccess(true);
        setTimeout(() => setRifSaveSuccess(false), 2500);
      } catch (err) {
        console.warn("Could not save RIF to user doc:", err);
      }
    }
  };

  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [nvidiaKey, setNvidiaKey] = useState('');
  const [showNvidiaKey, setShowNvidiaKey] = useState(false);
  const [togetherKey, setTogetherKey] = useState('');
  const [showTogetherKey, setShowTogetherKey] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'cleared'>('idle');
  const [showKeyPanel, setShowKeyPanel] = useState(false);

  // Sincronización y Refresco en Vivo de Cuenta
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshSuccess, setRefreshSuccess] = useState(false);

  // Modales interactivos
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [notificationsConfig, setNotificationsConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('futura_notifications_config');
      return saved ? JSON.parse(saved) : {
        weeklyReports: true,
        creditAlerts: true,
        marketingTips: true,
        chatSounds: true
      };
    } catch {
      return {
        weeklyReports: true,
        creditAlerts: true,
        marketingTips: true,
        chatSounds: true
      };
    }
  });

  const handleToggleNotification = (key: string) => {
    setNotificationsConfig((prev: any) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('futura_notifications_config', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleRefreshAccount = async () => {
    if (!user) return;
    try {
      setIsRefreshing(true);
      await user.reload();
      await user.getIdToken(true);
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          console.log('[FUTURA ACCOUNT] Sincronización exitosa de cuenta:', userDoc.data());
        }
      } catch (fErr) {
        console.warn('Could not re-fetch user doc:', fErr);
      }
      setRefreshSuccess(true);
      setTimeout(() => setRefreshSuccess(false), 3000);
    } catch (err) {
      console.warn("Error refrescando cuenta:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Modo Propietario: Restablecer Bóveda de Marca
  const [showResetModal, setShowResetModal] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleResetVaultForFutura = async () => {
    if (!user) return;
    try {
      setIsResetting(true);

      // 1. Obtener y eliminar todas las marcas de prueba del usuario en Firestore
      const qProjects = query(collection(db, 'projects'), where('ownerId', '==', user.uid));
      const snapProjects = await getDocs(qProjects);
      const deleteProjPromises = snapProjects.docs.map(d => deleteDoc(doc(db, 'projects', d.id)));
      await Promise.all(deleteProjPromises);

      // 2. Eliminar cualquier activo previo en saved_assets
      try {
        const qAssets = query(collection(db, 'saved_assets'), where('userId', '==', user.uid));
        const snapAssets = await getDocs(qAssets);
        await Promise.all(snapAssets.docs.map(d => deleteDoc(doc(db, 'saved_assets', d.id))));
      } catch (assetErr) {
        console.warn('Assets cleanup notice:', assetErr);
      }

      // 3. Purgar memoria local de marcas antiguas
      localStorage.removeItem('selectedBrandVaultId');
      localStorage.removeItem('futura_active_advisory_context');
      localStorage.removeItem('futura_selected_brand_id');
      try {
        Object.keys(localStorage).forEach(key => {
          if (key.startsWith('futura_creative_dna_') || key.startsWith('selectedBrandVaultId')) {
            localStorage.removeItem(key);
          }
        });
      } catch (lsErr) {
        console.warn('LocalStorage cleanup notice:', lsErr);
      }

      // 4. Crear la marca oficial prístina de FUTURA
      const futuraBrand: any = {
        name: 'FUTURA',
        description: 'Misión: Transformar la creación y producción creativa de marcas con inteligencia artificial comercial de vanguardia.\n\nVisión: Ser el ecosistema creativo líder donde emprendedores y marcas diseñan su identidad visual, publicidad de alta conversión y dirección de marketing en minutos.\n\nValores: Vanguardia tecnológica, excelencia visual, agilidad y conversión comercial.\n\nTono: Innovador, premium, audaz, corporativo y futurista.',
        logos: [],
        discardedLogos: [],
        trainingMaterial: [],
        savedFlyers: [],
        discardedFlyers: [],
        methodology: 'SPE',
        brandGuidelines: {
          primaryColor: '#F59E0B',
          secondaryColor: '#0B0D14',
          tone: 'Innovador, Premium y Futurista',
          instagram: '@futura.ia'
        },
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await addDoc(collection(db, 'projects'), futuraBrand);
      setShowResetModal(false);
      setResetSuccess(true);
      setTimeout(() => setResetSuccess(false), 5000);
    } catch (err: any) {
      console.error('Error resetting vault:', err);
      alert('Error al restablecer la bóveda: ' + (err?.message || 'intente de nuevo'));
    } finally {
      setIsResetting(false);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem('user_gemini_api_key') || '';
    const savedNvidia = localStorage.getItem('user_nvidia_api_key') || '';
    const savedTogether = localStorage.getItem('user_together_api_key') || '';
    setApiKey(saved);
    setNvidiaKey(savedNvidia);
    setTogetherKey(savedTogether);
    if (saved || savedNvidia || savedTogether) {
      setShowKeyPanel(true);
    }
  }, []);

  const handleSaveKey = () => {
    const trimmedGemini = apiKey.trim();
    const trimmedNvidia = nvidiaKey.trim();
    const trimmedTogether = togetherKey.trim();
    
    if (!trimmedGemini) {
      localStorage.removeItem('user_gemini_api_key');
    } else {
      localStorage.setItem('user_gemini_api_key', trimmedGemini);
    }
    
    if (!trimmedNvidia) {
      localStorage.removeItem('user_nvidia_api_key');
    } else {
      localStorage.setItem('user_nvidia_api_key', trimmedNvidia);
    }

    if (!trimmedTogether) {
      localStorage.removeItem('user_together_api_key');
    } else {
      localStorage.setItem('user_together_api_key', trimmedTogether);
    }
    
    setSaveStatus('success');
    setTimeout(() => {
      setSaveStatus('idle');
    }, 3000);
  };

  const handleClearKey = () => {
    localStorage.removeItem('user_gemini_api_key');
    localStorage.removeItem('user_nvidia_api_key');
    localStorage.removeItem('user_together_api_key');
    setApiKey('');
    setNvidiaKey('');
    setTogetherKey('');
    setSaveStatus('cleared');
    setTimeout(() => {
      setSaveStatus('idle');
    }, 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 text-left">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-display font-bold text-white">Perfil Profesional</h2>
          <p className="text-slate-400 text-sm mt-1">Configuración de cuenta, saldo de créditos y cuota de diseño disponible.</p>
        </div>
      </div>

      {/* ⚡ BANNER PRINCIPAL DE CRÉDITOS Y CUOTA DE DISEÑO EN VIVO */}
      <div className="p-6 md:p-8 bg-gradient-to-br from-brand-primary/[0.08] via-surface-950 to-black border border-brand-primary/25 rounded-3xl backdrop-blur-xl relative overflow-hidden shadow-2xl space-y-6">
        <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
          <Sparkles className="w-36 h-36 text-brand-primary" />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5 relative z-10">
          <div>
            <span className="text-[9px] font-mono font-black text-brand-primary uppercase tracking-[0.25em] block mb-1">
              ESTADO DE SALDO Y CUOTAS DE CUENTA
            </span>
            <h3 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-400" />
              {planName}
            </h3>
          </div>
          {setActiveTab && (
            <button
              type="button"
              onClick={() => setActiveTab('pro')}
              className="px-5 py-2.5 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 self-start sm:self-auto shadow-lg shadow-brand-primary/20 cursor-pointer"
            >
              Mejorar Plan / Recargar <ArrowUpRight className="w-4 h-4" />
            </button>
          )}
        </div>



        {/* Panel Detallado de Créditos, Renders y Correcciones IA */}
        <CreditBalancePanel 
          credits={credits} 
          isMaster={isMaster} 
          activePlan={profile?.activePlan} 
          onOpenPlans={() => setActiveTab && setActiveTab('pro')} 
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <div className="glass-panel p-8 rounded-3xl text-center flex flex-col items-center">
            <div className="w-24 h-24 rounded-full bg-brand-primary/20 flex items-center justify-center text-brand-primary text-3xl font-bold mb-4 border-4 border-surface-900 shadow-xl overflow-hidden">
               {user?.photoURL ? <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" /> : (user?.email?.[0].toUpperCase() || 'U')}
            </div>
            <h3 className="font-bold text-white text-lg truncate w-full">{user?.displayName || profile?.name || 'Estratega Profesional'}</h3>
            <p className="text-xs text-brand-primary font-mono font-bold mt-1 uppercase tracking-widest">{planName}</p>
            
            <div className="w-full mt-8 pt-8 border-t border-white/5 space-y-4">
              <button 
                onClick={() => auth.signOut()}
                className="w-full py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" /> CERRAR SESIÓN
              </button>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-3xl space-y-4">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Nivel de Acceso</h4>
            <div className="flex items-center gap-3 p-3 bg-brand-primary/10 rounded-xl border border-brand-primary/20">
               <Shield className="w-5 h-5 text-brand-primary" />
               <div>
                 <p className="text-xs font-bold text-white">Identidad Corporativa</p>
                 <p className="text-[10px] text-brand-primary uppercase">Verificado</p>
               </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 space-y-8">
          <div className="glass-panel p-8 rounded-3xl space-y-6">
             <div className="flex items-center justify-between border-b border-white/5 pb-4">
               <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Identidad Unificada</h3>
               <button 
                 onClick={handleRefreshAccount}
                 disabled={isRefreshing}
                 className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                   refreshSuccess 
                     ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-lg shadow-emerald-500/10' 
                     : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 hover:border-brand-primary/30'
                 }`}
                 title="Sincronizar y actualizar credenciales de cuenta"
               >
                 <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-brand-primary' : refreshSuccess ? 'text-emerald-400' : 'text-slate-400'}`} />
                 <span>{isRefreshing ? 'Sincronizando...' : refreshSuccess ? '¡Actualizado!' : 'Refrescar'}</span>
               </button>
             </div>

             {/* ── TARJETA DE IDENTIDAD UNIFICADA ──────────────────────────────── */}
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               {/* Email */}
               <div className="p-3 bg-white/3 rounded-xl border border-white/8 space-y-1">
                 <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                   📧 Email Principal
                 </p>
                 <p className="text-xs text-white font-mono break-all">{user?.email || '—'}</p>
               </div>

               {/* WhatsApp vinculado */}
               <div className="p-3 bg-white/3 rounded-xl border border-white/8 space-y-1">
                 <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                   📱 WhatsApp Vinculado
                 </p>
                 {userPhone ? (
                   <p className="text-xs text-emerald-400 font-mono">+{userPhone.replace(/^(\d{2})(\d{3})(\d{7})$/, '$1 $2 $3')}</p>
                 ) : (
                   <p className="text-[10px] text-slate-500 italic">No vinculado — guarda tu número abajo</p>
                 )}
               </div>

               {/* Método de acceso / canales activos */}
               <div className="p-3 bg-white/3 rounded-xl border border-white/8 space-y-2">
                 <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Método de Acceso</p>
                 <div className="flex flex-wrap gap-1.5">
                   {user?.providerData?.map(p => (
                     <span key={p.providerId} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-primary/15 border border-brand-primary/25 text-[9px] font-mono font-bold text-brand-primary uppercase">
                       {p.providerId === 'google.com' ? '🔵 Google' : p.providerId === 'password' ? '🔒 Email' : p.providerId === 'phone' ? '📲 Teléfono' : p.providerId}
                     </span>
                   ))}
                   {userPhone && (
                     <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-[9px] font-mono font-bold text-emerald-400 uppercase">
                       💬 WhatsApp
                     </span>
                   )}
                 </div>
               </div>

               {/* Plan activo y créditos */}
               <div className="p-3 bg-white/3 rounded-xl border border-white/8 space-y-1">
                 <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Plan Activo</p>
                 <p className="text-xs text-white font-bold">{planName}</p>
                 <p className="text-[9px] text-slate-400 font-mono">{isMaster ? '∞ Renders ilimitados' : `${credits} créditos disponibles · ${imagesRemaining} renders restantes`}</p>
               </div>

               {/* ID interno */}
               <div className="sm:col-span-2 p-3 bg-white/3 rounded-xl border border-white/8 space-y-1">
                 <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">ID de Cuenta (interno)</p>
                 <p className="text-[10px] text-slate-400 font-mono truncate select-all">{user?.uid || '—'}</p>
               </div>

               {/* Estado de sincronización */}
               <div className="sm:col-span-2 flex items-center justify-between">
                 <div className="flex items-center gap-2">
                   <span className={`w-2 h-2 rounded-full ${isRefreshing ? 'animate-ping bg-brand-primary' : 'animate-pulse bg-emerald-400'}`} />
                   <span className="text-[10px] text-slate-400 font-mono">{isRefreshing ? 'Sincronizando con servidor...' : 'Cuenta sincronizada'}</span>
                 </div>
               </div>
             </div>
          </div>

          {/* Identificación Fiscal & RIF Legal de Marca (Integración Predictiva en Diseños) */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-4 border border-amber-500/20 bg-gradient-to-b from-amber-500/5 via-transparent to-transparent text-left relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 text-lg">
                  🏛️
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                    Identificación Fiscal & RIF de Marca
                    {companyRif && (
                      <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono rounded-full font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" /> ACTIVO EN DISEÑOS
                      </span>
                    )}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Se estampa de forma predictiva con tipografía vectorial en el pie de tus flyers comerciales y afiches para cumplir con la normativa legal de publicidad.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <div className="relative flex-1 w-full">
                <input
                  type="text"
                  value={companyRif}
                  onChange={(e) => setCompanyRif(e.target.value.toUpperCase())}
                  placeholder="Ej: J-12345678-9 o V-24829302-X"
                  className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400 uppercase transition-all"
                />
              </div>
              <button
                type="button"
                onClick={() => handleSaveRif()}
                className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  rifSaveSuccess
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                    : 'bg-amber-500 hover:bg-amber-400 text-black shadow-lg shadow-amber-500/20'
                }`}
              >
                {rifSaveSuccess ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> ¡Guardado!
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" /> Guardar RIF
                  </>
                )}
              </button>
            </div>

            <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between text-[11px] text-slate-400">
              <span>💡 Detectado automáticamente desde chat o fotos si no lo ingresas aquí.</span>
              <span className="font-mono text-amber-400 font-bold">{companyRif || 'Sin configurar'}</span>
            </div>
          </div>

          {/* Teléfono / WhatsApp de la Cuenta (Unificación Web & Móvil) */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-4 border border-brand-primary/30 bg-gradient-to-b from-brand-primary/5 via-transparent to-transparent text-left">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-brand-primary/10 border border-brand-primary/30 flex items-center justify-center text-brand-primary">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                    Teléfono & WhatsApp Vinculado
                    {profile?.phone && (
                      <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono rounded-full font-bold">
                        UNIFICADO ✅
                      </span>
                    )}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Sincroniza tus créditos, proyectos y asistencia entre la plataforma web y el bot oficial de WhatsApp (+58 422-0596313).
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <div className="relative flex-1 w-full">
                <input
                  type="tel"
                  value={userPhone}
                  onChange={(e) => setUserPhone(e.target.value)}
                  placeholder="Ej: 04121234567 o +584121234567"
                  className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-brand-primary transition-all font-bold"
                />
              </div>
              <button
                type="button"
                onClick={handleSavePhone}
                disabled={phoneSaving}
                className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  phoneSaveSuccess
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                    : 'bg-brand-primary hover:bg-brand-primary/90 text-white shadow-lg shadow-brand-primary/20'
                }`}
              >
                {phoneSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Guardando...
                  </>
                ) : phoneSaveSuccess ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> ¡Unificado!
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" /> Guardar WhatsApp
                  </>
                )}
              </button>
            </div>

            <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between text-[11px] text-slate-400">
              <span>📱 Teléfono activo para generación y soporte WhatsApp:</span>
              <span className="font-mono text-brand-primary font-bold">{profile?.phone ? `+${profile.phone}` : 'Pendiente por vincular'}</span>
            </div>
          </div>

          {/* Panel de Seguridad, Privacidad y Cifrado Militar de Datos */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-5 border border-emerald-500/20 bg-gradient-to-b from-emerald-500/5 via-transparent to-transparent relative overflow-hidden text-left">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                    Seguridad, Privacidad & Cifrado de Datos
                    <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono rounded-full font-bold">ACTIVO</span>
                  </h3>
                  <p className="text-[11px] text-slate-400">Protección perimetral de grado empresarial para marcas, vectores y proyectos comerciales.</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl flex items-start gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Cifrado Militar AES-256</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    Tus identidades, logotipos, paletas y archivos vectoriales se almacenan cifrados en reposo (AES-256) y en tránsito vía TLS 1.3.
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl flex items-start gap-3">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 shrink-0">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Aislamiento Multi-Inquilino</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    Aislamiento criptográfico estricto por UID. Ningún otro cliente o usuario puede acceder, consultar o indexar tus activos de marca.
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl flex items-start gap-3">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 shrink-0">
                  <FileCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Política Cero Entrenamiento IA</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    Tus datos, conversaciones y bocetos creativos <strong className="text-slate-200">nunca</strong> se utilizan para entrenar modelos públicos de Gemini o NVIDIA.
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl flex items-start gap-3">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Propiedad Intelectual 100% Tuya</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    Conservas todos los derechos patrimoniales y comerciales exclusivos de cada diseño generado y descargado en la plataforma.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* API Key Management Panel */}
          <div className="glass-panel p-8 rounded-3xl space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Claves de API</h3>
                <button 
                  onClick={() => setShowKeyPanel(!showKeyPanel)}
                  className="text-xs text-brand-primary hover:text-brand-primary/80 font-bold flex items-center gap-1.5"
                >
                  <Key className="w-3.5 h-3.5" />
                  {showKeyPanel ? 'Ocultar' : 'Configurar'}
                </button>
              </div>
              
              {showKeyPanel && (
                <div className="space-y-4">
                  {/* Gemini Key */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 block">Google Gemini API Key</label>
                    <div className="relative">
                      <input 
                        type={showKey ? 'text' : 'password'}
                        value={apiKey}
                        onChange={e => setApiKey(e.target.value)}
                        placeholder="AIzaSy..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-mono text-white placeholder-slate-600 focus:border-brand-primary/40 focus:outline-none pr-10"
                      />
                      <button onClick={() => setShowKey(!showKey)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                        {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* NVIDIA Key */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 block">NVIDIA NIM API Key</label>
                    <div className="relative">
                      <input 
                        type={showNvidiaKey ? 'text' : 'password'}
                        value={nvidiaKey}
                        onChange={e => setNvidiaKey(e.target.value)}
                        placeholder="nvapi-..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-mono text-white placeholder-slate-600 focus:border-brand-primary/40 focus:outline-none pr-10"
                      />
                      <button onClick={() => setShowNvidiaKey(!showNvidiaKey)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                        {showNvidiaKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-[9px] text-slate-600 mt-1">Múltiples claves separadas por coma para rotación automática.</p>
                  </div>

                  {/* Together AI Key */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 block">Together AI API Key</label>
                    <div className="relative">
                      <input 
                        type={showTogetherKey ? 'text' : 'password'}
                        value={togetherKey}
                        onChange={e => setTogetherKey(e.target.value)}
                        placeholder="tok-..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-mono text-white placeholder-slate-600 focus:border-brand-primary/40 focus:outline-none pr-10"
                      />
                      <button onClick={() => setShowTogetherKey(!showTogetherKey)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                        {showTogetherKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-2">
                    <button onClick={handleSaveKey} className="flex-1 py-2.5 bg-brand-primary/20 hover:bg-brand-primary/30 text-brand-primary rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2">
                      {saveStatus === 'success' ? <><Check className="w-4 h-4" /> Guardado</> : <><Save className="w-4 h-4" /> Guardar Claves</>}
                    </button>
                    <button onClick={handleClearKey} className="py-2.5 px-4 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl text-xs font-bold transition-all flex items-center gap-2">
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>

                  {saveStatus === 'cleared' && (
                    <p className="text-[10px] text-amber-400 text-center">Todas las claves han sido eliminadas.</p>
                  )}
                </div>
              )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
             <motion.div 
               whileHover={{ scale: 1.02 }}
               whileTap={{ scale: 0.98 }}
               onClick={() => setShowNotificationsModal(true)}
               className="glass-panel p-6 rounded-3xl cursor-pointer hover:border-brand-primary/30 border border-white/5 group text-left transition-all relative overflow-hidden"
             >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-brand-primary/30 group-hover:bg-brand-primary/10 transition-colors">
                    <Bell className="w-5 h-5 text-slate-400 group-hover:text-brand-primary transition-colors" />
                  </div>
                  <span className="text-[10px] font-bold text-brand-primary uppercase tracking-wider flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    Configurar <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <h4 className="font-bold text-white group-hover:text-brand-primary transition-colors">Notificaciones</h4>
                <p className="text-xs text-slate-400 mt-1">Personaliza reportes semanales, alertas de crédito y avisos de IA.</p>
             </motion.div>

             <motion.div 
               whileHover={{ scale: 1.02 }}
               whileTap={{ scale: 0.98 }}
               onClick={() => {
                 if (setActiveTab) {
                   setActiveTab('pro');
                 } else {
                   setShowSubscriptionModal(true);
                 }
               }}
               className="glass-panel p-6 rounded-3xl cursor-pointer hover:border-emerald-500/30 border border-white/5 group text-left transition-all relative overflow-hidden"
             >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-emerald-500/30 group-hover:bg-emerald-500/10 transition-colors">
                    <CreditCard className="w-5 h-5 text-slate-400 group-hover:text-emerald-400 transition-colors" />
                  </div>
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    Gestionar <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <h4 className="font-bold text-white group-hover:text-emerald-400 transition-colors">Suscripción y Pagos</h4>
                <p className="text-xs text-slate-400 mt-1">Administra tu membresía actual, cuota de generaciones y mejoras de plan.</p>
             </motion.div>
          </div>
        </div>
      </div>

      {/* Modal de Preferencias de Notificaciones */}
      <AnimatePresence>
        {showNotificationsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="glass-panel w-full max-w-lg p-6 sm:p-8 rounded-3xl border border-white/15 bg-slate-950/95 shadow-2xl space-y-6 text-left"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-brand-primary/10 border border-brand-primary/30 flex items-center justify-center text-brand-primary">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Preferencias de Notificaciones</h3>
                    <p className="text-xs text-slate-400">Controla cómo y cuándo FUTURA se comunica contigo</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowNotificationsModal(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div 
                  onClick={() => handleToggleNotification('weeklyReports')}
                  className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-brand-primary/30 cursor-pointer flex items-center justify-between transition-colors"
                >
                  <div className="space-y-0.5 pr-4">
                    <p className="text-sm font-semibold text-white">Reportes Semanales de Impacto</p>
                    <p className="text-xs text-slate-400">Resumen ejecutivo con el rendimiento de tus marcas, diseños y descargas.</p>
                  </div>
                  <div className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${notificationsConfig.weeklyReports ? 'bg-brand-primary' : 'bg-white/10'}`}>
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${notificationsConfig.weeklyReports ? 'translate-x-6' : 'translate-x-0'}`} />
                  </div>
                </div>

                <div 
                  onClick={() => handleToggleNotification('creditAlerts')}
                  className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-brand-primary/30 cursor-pointer flex items-center justify-between transition-colors"
                >
                  <div className="space-y-0.5 pr-4">
                    <p className="text-sm font-semibold text-white">Alertas de Créditos y Cuotas</p>
                    <p className="text-xs text-slate-400">Avisos automáticos cuando tu cuota de generación mensual esté próxima a agotarse.</p>
                  </div>
                  <div className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${notificationsConfig.creditAlerts ? 'bg-brand-primary' : 'bg-white/10'}`}>
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${notificationsConfig.creditAlerts ? 'translate-x-6' : 'translate-x-0'}`} />
                  </div>
                </div>

                <div 
                  onClick={() => handleToggleNotification('marketingTips')}
                  className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-brand-primary/30 cursor-pointer flex items-center justify-between transition-colors"
                >
                  <div className="space-y-0.5 pr-4">
                    <p className="text-sm font-semibold text-white">Tendencias y Recomendaciones de IA</p>
                    <p className="text-xs text-slate-400">Sugerencias estratégicas de contenido basadas en los nichos de tus marcas activas.</p>
                  </div>
                  <div className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${notificationsConfig.marketingTips ? 'bg-brand-primary' : 'bg-white/10'}`}>
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${notificationsConfig.marketingTips ? 'translate-x-6' : 'translate-x-0'}`} />
                  </div>
                </div>

                <div 
                  onClick={() => handleToggleNotification('chatSounds')}
                  className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-brand-primary/30 cursor-pointer flex items-center justify-between transition-colors"
                >
                  <div className="space-y-0.5 pr-4">
                    <p className="text-sm font-semibold text-white">Efectos de Sonido en FUTURA Studio</p>
                    <p className="text-xs text-slate-400">Retroalimentación acústica al generar logotipos, mockups y respuestas de asesoría.</p>
                  </div>
                  <div className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${notificationsConfig.chatSounds ? 'bg-brand-primary' : 'bg-white/10'}`}>
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${notificationsConfig.chatSounds ? 'translate-x-6' : 'translate-x-0'}`} />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button 
                  onClick={() => setShowNotificationsModal(false)}
                  className="px-6 py-2.5 bg-brand-primary hover:bg-brand-primary/80 text-white rounded-xl text-xs font-bold transition-all"
                >
                  Listo
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal de Suscripción y Pagos */}
      <AnimatePresence>
        {showSubscriptionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="glass-panel w-full max-w-lg p-6 sm:p-8 rounded-3xl border border-white/15 bg-slate-950/95 shadow-2xl space-y-6 text-left"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Suscripción & Facturación</h3>
                    <p className="text-xs text-slate-400">Detalles de tu plan comercial actual</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowSubscriptionModal(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/20 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest">Plan Vigente</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-black text-[10px]">ACTIVO</span>
                </div>
                <p className="text-xl font-black text-white">{planName}</p>
                <p className="text-xs text-slate-300">
                  {isMaster 
                    ? 'Acceso maestro ilimitado a todas las herramientas de generación, vectorización, mockups y asesoría.'
                    : `Dispones de ${imagesRemaining} generaciones este ciclo con soporte para exportación comercial.`
                  }
                </p>
              </div>

              <div className="space-y-2 text-xs text-slate-400">
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span>Facturación:</span>
                  <span className="text-white font-medium">Renovación Mensual Automática</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span>Licencia Comercial:</span>
                  <span className="text-emerald-400 font-medium">100% Exclusiva y Perpetua</span>
                </div>
                <div className="flex justify-between py-2">
                  <span>Soporte Prioritario:</span>
                  <span className="text-white font-medium">Canal Dedicado de Asesoría</span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => {
                    setShowSubscriptionModal(false);
                    if (setActiveTab) setActiveTab('pro');
                  }}
                  className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                >
                  <Crown className="w-4 h-4" />
                  Ver Todos los Planes / Mejorar
                </button>
                <button 
                  onClick={() => setShowSubscriptionModal(false)}
                  className="px-5 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold transition-all"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
