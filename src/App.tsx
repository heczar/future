/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Markdown from 'react-markdown';
import { chatWithAdvisor } from './services/geminiService';
import Sidebar from './components/Sidebar';
import Profile from './components/Profile';
import AuthWrapper, { useAuth } from './components/AuthWrapper';
import AccountAuthPortal from './components/AccountAuthPortal';
import { AccountProvider } from './components/AccountProvider';

// Lazy-loaded workspace modules for high-performance code-splitting
const CreativeStudio = React.lazy(() => import('./components/FuturaGeminiStudio'));
const ProjectManager = React.lazy(() => import('./components/ProjectManager'));
const AdvisoryHub = React.lazy(() => import('./components/AdvisoryHub'));
const MembershipPlans = React.lazy(() => import('./components/MembershipPlans'));
const SupportHub = React.lazy(() => import('./components/SupportHub'));
const OperationsHub = React.lazy(() => import('./components/OperationsHub'));
const DevStation = React.lazy(() => import('./components/DevStation'));
const AdminSupportConsole = React.lazy(() => import('./components/AdminSupportConsole'));
const AdminApiQuotaMonitor = React.lazy(() => import('./components/AdminApiQuotaMonitor'));
const AdminAuditLogs = React.lazy(() => import('./components/AdminAuditLogs'));
const FuturaUltraWorkspace = React.lazy(() => import('./components/FuturaUltraWorkspace'));
const FuturaLiteWorkspace = React.lazy(() => import('./components/FuturaLiteWorkspace'));
const IdentityAndShowcase = React.lazy(() => import('./components/IdentityAndShowcase'));
const AlliesLandingPage = React.lazy(() => import('./components/AlliesLandingPage'));
const BrandPackSuitePanel = React.lazy(() => import('./components/BrandPackSuitePanel'));
const AssetGuardLanding = React.lazy(() => import('./components/AssetGuardLanding'));
const FuturaSolutionsHub = React.lazy(() => import('./components/FuturaSolutionsHub'));
const HackathonShowcaseHub = React.lazy(() => import('./components/HackathonShowcaseHub'));
const FuturaUnifiedEcosystemHub = React.lazy(() => import('./components/FuturaUnifiedEcosystemHub'));
const AboutUsHub = React.lazy(() => import('./components/AboutUsHub'));
const RamaxServicesPage = React.lazy(() => import('./components/RamaxServicesPage'));

import { logOperatorAction } from './services/auditLogger';
import BibleVerseBubble from './components/BibleVerseBubble';
import HomeBrandShowcase, { SHOWCASE_BRANDS, BrandShowcaseItem } from './components/HomeBrandShowcase';
import RotatingPlatformGuide from './components/RotatingPlatformGuide';
import ShowcaseMarquee from './components/ShowcaseMarquee';
import { UserProfile, ProjectContext } from './types';
import { CANONICAL_FUTURA_BRAND, CANONICAL_AURA_BRAND } from './constants/canonicalBrand';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu,
  Zap, 
  Target, 
  TrendingUp, 
  Maximize, 
  Headphones,
  Search,
  Sparkles,
  Plus,
  ShieldCheck,
  Layout,
  X,
  Terminal,
  FileText,
  ChevronRight,
  Menu,
  CheckCircle,
  Bot,
  Send,
  Maximize2,
  BookOpen,
  Loader2,
  ChevronDown,
  Calendar,
  Smartphone,
  Instagram,
  Eye,
  Sliders,
  AlertTriangle,
  Crown,
  MessageSquare,
  Clock,
  ArrowUpRight,
  Lock,
  Layers,
  Check,
  Rocket,
  EyeOff,
  UserCheck,
  Coins,
  DollarSign,
  Users,
  HelpCircle,
  Briefcase,
  Save,
  ArrowLeft
} from 'lucide-react';
import { cn } from './lib/utils';
import FuturaPublicLanding from './components/FuturaPublicLanding';
import MaintenanceScreen from './components/MaintenanceScreen';
import PhoneRegistrationModal from './components/PhoneRegistrationModal';
import PwaInstallPromptModal from './components/PwaInstallPromptModal';

import { db } from './lib/firebase';
import { doc, setDoc, onSnapshot, collection, query, where, addDoc, deleteDoc, getDocs, updateDoc, serverTimestamp } from 'firebase/firestore';

interface DashboardInputProps {
  value: string;
  onSubmit: (text: string) => void;
  isLoading: boolean;
}

function DashboardInput({ value, onSubmit, isLoading }: DashboardInputProps) {
  const [localVal, setLocalVal] = React.useState(value);

  React.useEffect(() => {
    setLocalVal(value);
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && localVal.trim()) {
      onSubmit(localVal);
      setLocalVal('');
    }
  };

  return (
    <div className="relative group max-w-3xl mx-auto pt-2">
      <div className="absolute -inset-1 bg-gradient-to-r from-brand-primary to-purple-600 rounded-2xl blur-xl opacity-10 group-hover:opacity-20 transition duration-1000"></div>
      <div className="relative flex flex-col sm:flex-row items-center gap-3 bg-surface-950 border border-white/10 p-2 rounded-2xl shadow-3xl group-focus-within:border-brand-primary/40 transition-all">
        <input 
          type="text"
          value={localVal}
          onChange={(e) => setLocalVal(e.target.value)}
          placeholder="Consulta sobre tu estrategia corporativa..."
          className="flex-1 bg-transparent border-none text-white px-4 py-3 focus:ring-0 text-sm placeholder:text-slate-700 outline-none w-full"
          onKeyDown={handleKeyDown}
        />
        <div className="flex w-full sm:w-auto gap-3 p-1 sm:p-0">
          <button 
            onClick={() => {
              if (localVal.trim()) {
                onSubmit(localVal);
                setLocalVal('');
              }
            }}
            disabled={isLoading || !localVal.trim()}
            className="flex-1 sm:w-auto px-6 py-3 bg-brand-primary disabled:opacity-40 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 shadow-2xl shadow-brand-primary/30 w-full cursor-pointer"
          >
            CONSULTAR
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthWrapper>
      <AccountProvider>
        <AppRootGate />
      </AccountProvider>
    </AuthWrapper>
  );
}

export function isMembershipsPath(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase().replace(/\/$/, '');
  const hash = window.location.hash.toLowerCase();
  const search = window.location.search.toLowerCase();

  return (
    path === '/membresias' ||
    path === '/planes' ||
    path === '/precios' ||
    path === '/pro' ||
    hash === '#membresias' ||
    hash === '#planes' ||
    hash === '#precios' ||
    hash === '#pro' ||
    search.includes('tab=pro') ||
    search.includes('tab=membresias')
  );
}

export function isAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase().replace(/\/$/, '');
  const search = window.location.search.toLowerCase();
  return (
    path === '/admin' ||
    path === '/admin/directorio' ||
    path === '/directorio' ||
    search.includes('tab=admin') ||
    search.includes('tab=directorio')
  );
}

export function isHackathonPath(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase().replace(/\/$/, '');
  const hash = window.location.hash.toLowerCase();
  const search = window.location.search.toLowerCase();
  return (
    path === '/hackathon' ||
    path === '/muestras' ||
    path === '/innova2026' ||
    hash === '#hackathon' ||
    search.includes('hackathon') ||
    search.includes('tab=hackathon')
  );
}

export function isAboutUsPath(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase().replace(/\/$/, '');
  const hash = window.location.hash.toLowerCase();
  const search = window.location.search.toLowerCase();
  return (
    path === '/quienes-somos' ||
    path === '/nosotros' ||
    path === '/about' ||
    hash === '#quienes-somos' ||
    search.includes('quienes_somos') ||
    search.includes('tab=quienes_somos')
  );
}

export function isSandboxPath(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase().replace(/\/$/, '');
  const hash = window.location.hash.toLowerCase();
  const search = window.location.search.toLowerCase();
  return (
    path === '/sandbox' ||
    path === '/pruebas' ||
    path === '/ecosistema' ||
    path === '/14dias' ||
    hash === '#sandbox' ||
    hash === '#ecosistema' ||
    search.includes('tab=sandbox') ||
    search.includes('tab=ecosistema')
  );
}

export function isAliadosPath(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase().replace(/\/$/, '');
  const hash = window.location.hash.toLowerCase();
  const search = window.location.search.toLowerCase();
  return (
    path === '/aliados' ||
    path === '/aliado' ||
    path === '/patrocinio' ||
    path === '/patrocinios' ||
    path === '/empresas' ||
    hash === '#aliados' ||
    hash === '#patrocinio' ||
    search.includes('aliados') ||
    search.includes('patrocinio')
  );
}

export function isAssetGuardPath(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase().replace(/\/$/, '');
  const hash = window.location.hash.toLowerCase();
  const search = window.location.search.toLowerCase();
  return (
    path === '/assetguard' ||
    path === '/asset-guard' ||
    path === '/asset' ||
    path === '/petroguard' ||
    path === '/hse' ||
    path === '/sha' ||
    path === '/petrotech' ||
    hash === '#assetguard' ||
    hash === '#asset-guard' ||
    search.includes('assetguard') ||
    search.includes('petroguard')
  );
}

export function isSolutionsPath(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase().replace(/\/$/, '');
  const hash = window.location.hash.toLowerCase();
  const search = window.location.search.toLowerCase();
  return (
    path === '/soluciones' ||
    path === '/solucion' ||
    path === '/tecnologia' ||
    path === '/dossier' ||
    path === '/briefing' ||
    path === '/foundry' ||
    hash === '#soluciones' ||
    hash === '#tecnologia' ||
    hash === '#dossier' ||
    hash === '#briefing' ||
    search.includes('soluciones') ||
    search.includes('tab=soluciones') ||
    search.includes('tab=tecnologia')
  );
}

export function isRamaxServicesPath(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase().replace(/\/$/, '');
  const hash = window.location.hash.toLowerCase();
  const search = window.location.search.toLowerCase();
  return (
    path === '/ramaxservices' ||
    path === '/ramaxservices/inventario' ||
    path === '/ramax-services' ||
    path === '/ramax' ||
    path === '/inversiones-ramax' ||
    hash === '#ramaxservices' ||
    search.includes('ramaxservices') ||
    search.includes('tab=ramaxservices')
  );
}

function AppRootGate() {
  const { user } = useAuth();
  const [gateProfile, setGateProfile] = useState<UserProfile | null>(null);
  const [isDirectMemberships, setIsDirectMemberships] = useState(() => isMembershipsPath());
  const [isDirectAdmin, setIsDirectAdmin] = useState(() => isAdminPath());
  const [isDirectAliados, setIsDirectAliados] = useState(() => isAliadosPath());
  const [isDirectAssetGuard, setIsDirectAssetGuard] = useState(() => isAssetGuardPath());
  const [isDirectSolutions, setIsDirectSolutions] = useState(() => isSolutionsPath());
  const [isDirectHackathon, setIsDirectHackathon] = useState(() => isHackathonPath());
  const [isDirectAboutUs, setIsDirectAboutUs] = useState(() => isAboutUsPath());
  const [isDirectSandbox, setIsDirectSandbox] = useState(() => isSandboxPath());
  const [isDirectRamax, setIsDirectRamax] = useState(() => isRamaxServicesPath());

  useEffect(() => {
    const handlePopState = () => {
      setIsDirectMemberships(isMembershipsPath());
      setIsDirectAdmin(isAdminPath());
      setIsDirectAliados(isAliadosPath());
      setIsDirectAssetGuard(isAssetGuardPath());
      setIsDirectSolutions(isSolutionsPath());
      setIsDirectHackathon(isHackathonPath());
      setIsDirectAboutUs(isAboutUsPath());
      setIsDirectSandbox(isSandboxPath());
      setIsDirectRamax(isRamaxServicesPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Synchronize user profile in Firestore
  useEffect(() => {
    if (!user) {
      setGateProfile(null);
      return;
    }

    const docRef = doc(db, 'users', user.uid);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const loaded = docSnap.data() as UserProfile;
        setGateProfile({ ...loaded, id: user.uid });
      } else {
        const isMaster = user.email?.toLowerCase() === 'heczaroficial@gmail.com';
        const isLuisClient = user.email?.toLowerCase() === 'luis2118@gmail.com';
        const isYamiletClient = user.email?.toLowerCase() === 'yamiletrodriguezfermin@gmail.com';
        const isYannarithClient = user.email?.toLowerCase() === 'yannarithavilez@gmail.com';
        
        let clientName = "Estratega";
        let clientBio = "Sin biografía definida.";
        let clientPhilosophy = "Resultados y Estética.";
        let clientProjects: any[] = [];
        let clientCredits = 0;
        let clientPlan: 'free' | 'pilot' | 'pro' | 'agency' = 'free';

        if (isMaster) {
          clientName = "Heczar (Director)";
          clientBio = "Propietario y titular absoluto del sistema FUTURA.";
          clientCredits = 999999;
          clientPlan = 'agency';
        } else if (isLuisClient) {
          clientName = "Dr. Luis Martínez";
          clientBio = "Odontología Especializada • @odontovital.uy";
          clientPhilosophy = "Estética Dental de Alta Gama y Precisión Clínica.";
          clientCredits = 3;
          clientPlan = 'pro';
          clientProjects = [{
            id: 'dr_luis_martinez_brand',
            name: 'Dr. Luis Martínez • Odontología',
            description: 'Clínica Odontológica Especializada. Estética dental, implantes y profilaxis.',
            niche: 'Odontología Especializada y Estética Dental',
            colors: [
              { hex: '#0A2540', name: 'Azul Marino Clínico' },
              { hex: '#64748B', name: 'Gris Pizarra' },
              { hex: '#FFFFFF', name: 'Blanco Puro' }
            ],
            logos: ['https://futura.com.ve/01_Logo_Dr_Luis_Martinez.png'],
            savedFlyers: [],
            savedMockups: [],
            methodology: 'SPE',
            ownerId: user.uid,
            createdAt: new Date().toISOString() as any,
            updatedAt: new Date().toISOString() as any
          }];
        } else if (isYamiletClient) {
          clientName = "Yamilet Rodríguez";
          clientBio = "Directora de Clarity English • Clases de Inglés y Traducciones Bilingües";
          clientPhilosophy = "Claridad lingüística que transforma vidas y abre puertas internacionales.";
          clientCredits = 5;
          clientPlan = 'pro';
          clientProjects = [{
            id: 'clarity_english_brand',
            name: 'Clarity English',
            description: 'Academia de Idiomas y Servicios Bilingües. Clases personalizadas para niños, jóvenes y adultos. Traducciones oficiales, asesoría lingüística y programas de conversación.',
            niche: 'Educación de Idiomas y Servicios de Traducción',
            tone: 'Profesional, cercano, motivador e internacional',
            instagram: '@clarityenglish.ve',
            contactEmail: 'info@clarityenglish.ve',
            colors: [
              { hex: '#1E3A5F', name: 'Azul Profundo Académico' },
              { hex: '#F0A500', name: 'Dorado Energía' },
              { hex: '#FFFFFF', name: 'Blanco Limpieza' },
              { hex: '#E8F4FD', name: 'Celeste Claridad' }
            ],
            logos: [],
            savedFlyers: [],
            savedMockups: [],
            brandGuidelines: `CLARITY ENGLISH — Directrices de Marca:
• Voz de Marca: Motivadora, profesional y accesible. Nunca fría ni corporativa.
• Propuesta de Valor: Claridad lingüística que transforma vidas y abre puertas.
• Servicios Principales: Clases de inglés personalizadas (niños, adultos), preparación para exámenes internacionales, traducciones certificadas.
• Audiencia Principal: Venezolanos y latinoamericanos que quieren dominar el inglés para trabajo, estudios o migración.
• Estética Visual: Paleta dorada + azul profundo. Limpia, académica pero humana. Nunca genérica.
• Diferenciador: Método conversacional acelerado con acompañamiento 1-a-1.`,
            trainingMaterial: [],
            methodology: 'SPE',
            ownerId: user.uid,
            createdAt: new Date().toISOString() as any,
            updatedAt: new Date().toISOString() as any
          }];
        } else if (isYannarithClient) {
          clientName = "Yannarith Avilez";
          clientBio = "Yannarith Avilez • Estilista Profesional & Especialista Capilar";
          clientPhilosophy = "Belleza • Estilo • Confianza. Cuidado capilar de alto nivel.";
          clientCredits = 0;
          clientPlan = 'free';
          clientProjects = [{
            id: 'sb_studio_beleza_brand',
            name: 'SB Studio de Belleza',
            description: 'Studio de Belleza Profesional. Especialistas en Balayage y Colorimetría VIP, Secado, Corte y Estilismo, Fototerapia Capilar Láser, Alisados Orgánicos y Nanoplastia sin formol.',
            niche: 'Salón de Belleza, Estilismo & Cuidado Capilar Profesional',
            tone: 'Elegante, cercano, sofisticado, cálido y transformador',
            instagram: '@sbstudiodebeleza',
            contactPhone: '04248743226',
            colors: [
              { hex: '#D4AF37', name: 'Dorado Líquido de Lujo' },
              { hex: '#FCE7F3', name: 'Rosa Rubor Acuarela' },
              { hex: '#0F172A', name: 'Negro Obsidian Profundo' },
              { hex: '#FFFFFF', name: 'Blanco Puro' }
            ],
            logos: ['/logo_sb_studio.jpg'],
            savedFlyers: ['/flyer_sb_servicios.jpg', '/flyer_sb_fototerapia.jpg'],
            savedMockups: [],
            brandGuidelines: `SB STUDIO DE BELLEZA — Directrices de Marca:
• Estilista Principal: Yannarith Avilez.
• Voz de Marca: Sofisticada, cercana, inspiradora y experta en salud capilar.
• Eslogan Oficial: Belleza • Estilo • Confianza.
• Servicios Estrella:
  1. Secado & Brushing Profesional.
  2. Corte & Estilismo Personalizado.
  3. Balayage & Colorimetría VIP.
  4. Alisados Orgánicos & Nanoplastia.
  5. Fototerapia Capilar Láser (Reconstrucción celular con luz azul).
• Contacto Oficial: Teléfono / WhatsApp: 04248743226.
• Estética Visual: Dorado líquido (#D4AF37), rosa rubor suave (#FCE7F3) y blanco puro.`,
            trainingMaterial: [],
            methodology: 'SPE',
            ownerId: user.uid,
            createdAt: new Date().toISOString() as any,
            updatedAt: new Date().toISOString() as any
          }];
        }

        const initialProfile: UserProfile = {
          id: user.uid,
          name: user.displayName || clientName,
          roles: isMaster ? ["Líder", "Administrador Principal", "Estratega Supremo"] : ["Líder"],
          bio: clientBio,
          philosophy: clientPhilosophy,
          projects: clientProjects,
          credits: clientCredits,
          isPremium: isMaster || isLuisClient || isYamiletClient,
          activePlan: clientPlan,
          membershipMonths: (isMaster || isLuisClient || isYamiletClient) ? 12 : 0,
          membershipExpiresAt: (isMaster || isLuisClient || isYamiletClient) ? "2027-12-31T00:00:00.000Z" : null,
          email: user.email || ""
        };
        setDoc(docRef, initialProfile, { merge: true }).catch(console.error);
        setGateProfile(initialProfile);
      }
    }, (err) => {
      console.error("Gate profile fetch error:", err);
    });

    return () => unsubscribe();
  }, [user]);

  if (isDirectSolutions) {
    return (
      <React.Suspense fallback={<TabLoadingFallback />}>
        <FuturaSolutionsHub 
          onBackToApp={() => {
            if (typeof window !== 'undefined') {
              window.history.pushState(null, '', '/');
            }
            setIsDirectSolutions(false);
          }}
          onNavigateToAssetGuard={() => {
            if (typeof window !== 'undefined') {
              window.history.pushState(null, '', '/assetguard');
            }
            setIsDirectSolutions(false);
            setIsDirectAssetGuard(true);
          }}
        />
      </React.Suspense>
    );
  }

  if (isDirectAliados) {
    return (
      <React.Suspense fallback={<TabLoadingFallback />}>
        <AlliesLandingPage 
          onBackToApp={() => {
            if (typeof window !== 'undefined') {
              window.history.pushState(null, '', '/');
            }
            setIsDirectAliados(false);
          }}
        />
      </React.Suspense>
    );
  }

  if (isDirectHackathon) {
    return (
      <React.Suspense fallback={<TabLoadingFallback />}>
        <div className="min-h-screen bg-[#050505] p-4 sm:p-8">
          <HackathonShowcaseHub
            profile={gateProfile || undefined}
            onBackToApp={() => {
              if (typeof window !== 'undefined') {
                window.history.pushState(null, '', '/');
              }
              setIsDirectHackathon(false);
            }}
          />
        </div>
      </React.Suspense>
    );
  }

  if (isDirectRamax) {
    return (
      <React.Suspense fallback={<TabLoadingFallback />}>
        <RamaxServicesPage
          onBackToApp={() => {
            if (typeof window !== 'undefined') {
              window.history.pushState(null, '', '/');
            }
            setIsDirectRamax(false);
          }}
        />
      </React.Suspense>
    );
  }

  if (isDirectAssetGuard) {
    return (
      <React.Suspense fallback={<TabLoadingFallback />}>
        <AssetGuardLanding 
          onBackToApp={() => {
            if (typeof window !== 'undefined') {
              window.history.pushState(null, '', '/');
            }
            setIsDirectAssetGuard(false);
          }}
        />
      </React.Suspense>
    );
  }

  const targetTab = isDirectAdmin
    ? 'admin'
    : isDirectMemberships
      ? 'pro'
      : isDirectAboutUs
        ? 'quienes_somos'
        : isDirectSandbox
          ? 'sandbox'
          : undefined;

  return (
    <AppContent 
      initialTab={targetTab} 
      isPublicMembershipsView={isDirectMemberships} 
      onExitPublicMemberships={() => {
        if (typeof window !== 'undefined') {
          window.history.pushState(null, '', '/');
        }
        setIsDirectMemberships(false);
      }}
    />
  );
}

const starterBrand: ProjectContext = CANONICAL_FUTURA_BRAND;

const TabLoadingFallback = () => (
  <div className="w-full py-28 flex flex-col items-center justify-center gap-3 animate-fadeIn text-slate-400">
    <div className="w-8 h-8 rounded-full border-2 border-brand-primary border-t-transparent animate-spin" />
    <span className="text-[11px] font-mono font-bold tracking-wider text-slate-400 uppercase">
      Cargando espacio de trabajo...
    </span>
  </div>
);

interface AppContentProps {
  initialTab?: string;
  isPublicMembershipsView?: boolean;
  onExitPublicMemberships?: () => void;
}

function AppContent({ initialTab, isPublicMembershipsView = false, onExitPublicMemberships }: AppContentProps = {}) {
  const { user, signIn } = useAuth();
  const [activeTab, setRawActiveTab] = useState<string>(() => {
    if (initialTab) return initialTab;
    if (isAdminPath()) return 'admin';
    if (isMembershipsPath()) return 'pro';
    return 'studio';
  });

  const setActiveTab = React.useCallback((tabOrFn: React.SetStateAction<string>) => {
    setRawActiveTab((prev) => {
      const nextTab = typeof tabOrFn === 'function' ? tabOrFn(prev) : tabOrFn;
      if (isPublicMembershipsView && nextTab !== 'pro') {
        if (onExitPublicMemberships) {
          onExitPublicMemberships();
          return prev;
        }
      }
      if (typeof window !== 'undefined') {
        if (nextTab === 'pro') {
          if (window.location.pathname.toLowerCase().replace(/\/$/, '') !== '/membresias') {
            window.history.pushState({ tab: 'pro' }, '', '/membresias');
          }
        } else if (nextTab === 'admin') {
          if (window.location.pathname.toLowerCase().replace(/\/$/, '') !== '/admin') {
            window.history.pushState({ tab: 'admin' }, '', '/admin');
          }
        } else {
          if (['/membresias', '/planes', '/precios', '/pro', '/admin', '/admin/directorio', '/directorio'].includes(window.location.pathname.toLowerCase().replace(/\/$/, ''))) {
            window.history.pushState({ tab: nextTab }, '', '/');
          }
        }
      }
      return nextTab;
    });
  }, [isPublicMembershipsView, onExitPublicMemberships]);

  useEffect(() => {
    const handlePopState = () => {
      if (isAdminPath()) {
        setRawActiveTab('admin');
      } else if (isMembershipsPath()) {
        setRawActiveTab('pro');
      } else {
        if (isPublicMembershipsView && onExitPublicMemberships) {
          onExitPublicMemberships();
        } else {
          setRawActiveTab('studio');
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isPublicMembershipsView, onExitPublicMemberships]);

  useEffect(() => {
    if (typeof window !== 'undefined' && activeTab === 'pro') {
      if (!['/membresias', '/planes', '/precios'].includes(window.location.pathname.toLowerCase().replace(/\/$/, ''))) {
        window.history.replaceState({ tab: 'pro' }, '', '/membresias');
      }
    }
  }, []);

  const [isSimplifiedMode, setIsSimplifiedMode] = useState(() => {
    return localStorage.getItem('futura_simplified_mode') === 'true';
  });
  const [selectedPhase, setSelectedPhase] = useState<any>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showLanding, setShowLanding] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authIsRegister, setAuthIsRegister] = useState(false);
  const [showVaultInfo, setShowVaultInfo] = useState(false);
  const [showSecurityInfo, setShowSecurityInfo] = useState(false);
  const [dashboardPrompt, setDashboardPrompt] = useState('');
  const [studioInspirationPrompt, setStudioInspirationPrompt] = useState('');
  const [hubMessages, setHubMessages] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [isHubLoading, setIsHubLoading] = useState(false);
  const [learnedProtocols, setLearnedProtocols] = useState<string[]>([]);
  const [neuralEvolution, setNeuralEvolution] = useState(72.4);
  const [vaultStep, setVaultStep] = useState(0);
  const [securityStep, setSecurityStep] = useState(0);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [dashboardShowcaseBrand, setDashboardShowcaseBrand] = useState<BrandShowcaseItem>(SHOWCASE_BRANDS[0]);
  const mainRef = React.useRef<HTMLDivElement>(null);
  const hubRef = React.useRef<HTMLDivElement>(null);
  const chatEndRef = React.useRef<HTMLDivElement>(null);
  const messagesContainerRef = React.useRef<HTMLDivElement>(null);
  const lastMessageRef = React.useRef<HTMLDivElement>(null);
  const prevMessagesLengthRef = React.useRef(0);
  
  const [profile, setProfile] = useState<UserProfile>({
    id: "guest",
    name: "Invitado",
    roles: ["Emprendedor", "Creador", "Estratega"],
    bio: "Motor creativo para el desarrollo de marcas y optimización de contenido digital.",
    philosophy: "Results over Aesthetics — Funcionalidad e impacto por encima de la estética pura.",
    projects: [],
    credits: 0,
    isPremium: false
  });

  const isMaster = user?.email?.toLowerCase() === 'heczaroficial@gmail.com';
  const hasSalesAccess = isMaster || profile?.hasSalesAgentAccess === true || profile?.hasCrmAccess === true || profile?.roles?.includes('Agente de Ventas') || profile?.roles?.includes('CRM & Ventas');

  // Auto-dismiss auth modal when successfully signed in as a non-anonymous user
  React.useEffect(() => {
    if (user && !user.isAnonymous && showAuthModal) {
      const timer = setTimeout(() => {
        setShowAuthModal(false);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [user, showAuthModal]);

  // Cycle Steps
  React.useEffect(() => {
    const interval = setInterval(() => {
      setVaultStep(prev => (prev + 1) % 3);
      setSecurityStep(prev => (prev + 1) % 3);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Scroll to top when tab changes or when landing closes
  React.useEffect(() => {
    const scrollToTop = () => {
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo(0, 0);
      }
      if (typeof document !== 'undefined') {
        if (typeof document.documentElement?.scrollTo === 'function') {
          document.documentElement.scrollTo({ top: 0 });
        }
        if (typeof document.body?.scrollTo === 'function') {
          document.body.scrollTo({ top: 0 });
        }
      }
      if (mainRef.current && typeof mainRef.current.scrollTo === 'function') {
        mainRef.current.scrollTo({ top: 0 });
      }
    };
    scrollToTop();
    const t = setTimeout(scrollToTop, 150);
    return () => clearTimeout(t);
  }, [activeTab, showLanding]);

  // Auto-scroll Consultoría
  const scrollChatToBottom = (behavior: ScrollBehavior = 'smooth') => {
    const trigger = () => {
      const container = messagesContainerRef.current;
      if (container) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior
        });
      }
    };
    trigger();
    setTimeout(trigger, 50);
    setTimeout(trigger, 150);
    setTimeout(trigger, 300);
    setTimeout(trigger, 500);
  };

  const [projectsList, setProjectsList] = React.useState<ProjectContext[]>([]);
  const [onboardingPath, setOnboardingPath] = React.useState<'no-brand' | 'has-brand'>('no-brand');
  const [activeConsultBrandId, setActiveConsultBrandId] = React.useState<string>(() => {
    return localStorage.getItem('activeConsultBrandId') || '';
  });

  // Cross-studio routing states between Brand Vault & Creative Studio
  const [studioTargetMode, setStudioTargetMode] = React.useState<'logos' | 'flyers' | 'products' | undefined>(undefined);
  const [studioTargetBrandId, setStudioTargetBrandId] = React.useState<string | undefined>(undefined);
  const [studioTargetLogoUrl, setStudioTargetLogoUrl] = React.useState<string | undefined>(undefined);
  const [studioTargetFlyerData, setStudioTargetFlyerData] = React.useState<any>(undefined);

  const handleNavigateFromVaultToStudio = (
    mode: 'logos' | 'flyers' | 'products', 
    brandId: string, 
    referenceImageUrl?: string, 
    flyerData?: any,
    initialPrompt?: string
  ) => {
    setStudioTargetMode(mode);
    setStudioTargetBrandId(brandId);
    const effectiveImage = flyerData?.imageUrl || referenceImageUrl;
    setStudioTargetLogoUrl(effectiveImage);
    setStudioTargetFlyerData(flyerData);
    if (initialPrompt) {
      setStudioInspirationPrompt(initialPrompt);
    }
    setActiveTab('images');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateFromVaultToCopys = (brand: ProjectContext) => {
    setStudioTargetBrandId(brand.id);
    setActiveConsultBrandId(brand.id);
    try {
      localStorage.setItem('activeConsultBrandId', brand.id);
      localStorage.setItem('futura_advisory_initial_mode', 'copys');
    } catch {}
    setDashboardPrompt(`Redactar un copy publicitario persuasivo de alta conversión para la marca "${brand.name}". Propuesta de valor: ${brand.description}. Instagram: ${brand.instagram || ''}`);
    setActiveTab('advisory');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateFromVaultToAdvisory = (brand: ProjectContext) => {
    setStudioTargetBrandId(brand.id);
    setActiveConsultBrandId(brand.id);
    try {
      localStorage.setItem('activeConsultBrandId', brand.id);
      localStorage.setItem('futura_advisory_initial_mode', 'consultation');
    } catch {}
    setDashboardPrompt(`Consultoría estratégica y posicionamiento para la marca "${brand.name}". Propuesta de valor: ${brand.description}.`);
    setActiveTab('advisory');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  React.useEffect(() => {
    if (activeConsultBrandId) {
      localStorage.setItem('activeConsultBrandId', activeConsultBrandId);
    }
  }, [activeConsultBrandId]);

  React.useEffect(() => {
    if (projectsList.length > 0 && !activeConsultBrandId) {
      setActiveConsultBrandId(projectsList[0].id);
    }
  }, [projectsList, activeConsultBrandId]);

  // Subscribe to projects to have access to active brand details and style guidelines in the Hub & Advisor
  React.useEffect(() => {
    if (!user) {
      setProjectsList([starterBrand]);
      return;
    }

    const q = query(
      collection(db, 'projects'),
      where('ownerId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let projs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      const isMasterAdmin = user.email?.toLowerCase() === 'heczaroficial@gmail.com';
      const isYamiletAdmin = user.email?.toLowerCase() === 'yamiletrodriguezfermin@gmail.com';
      const seedKey = `futura_initial_seed_done_${user.uid}`;
      const hasSeeded = localStorage.getItem(seedKey);

      // Seed sample brands only once on first setup if the database has never been seeded and is empty
      if (isMasterAdmin && snapshot.empty && !hasSeeded) {
        localStorage.setItem(seedKey, 'true');
        addDoc(collection(db, 'projects'), {
          ...CANONICAL_FUTURA_BRAND,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }).catch(console.error);
        addDoc(collection(db, 'projects'), {
          ...CANONICAL_AURA_BRAND,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }).catch(console.error);
        projs = [CANONICAL_FUTURA_BRAND, CANONICAL_AURA_BRAND];
      }

      // ── CLARITY ENGLISH: Seed para Yamilet ──────────────────────────────────
      // Si Yamilet no tiene aún el proyecto Clarity English en su colección 'projects'
      // lo creamos automáticamente al iniciar sesión (solo una vez por dispositivo).
      const claritySeedKey = `futura_clarity_seeded_${user.uid}`;
      const hasSeededClarity = localStorage.getItem(claritySeedKey);
      if (isYamiletAdmin && !hasSeededClarity) {
        const alreadyHasClarity = projs.some((p: any) =>
          p.name?.toLowerCase().includes('clarity english') || p.id === 'clarity_english_brand'
        );
        if (!alreadyHasClarity) {
          localStorage.setItem(claritySeedKey, 'true');
          const clarityBrand = {
            name: 'Clarity English',
            description: 'Academia de Idiomas y Servicios Bilingües. Clases personalizadas para niños, jóvenes y adultos. Traducciones oficiales, asesoría lingüística y programas de conversación.',
            niche: 'Educación de Idiomas y Servicios de Traducción',
            tone: 'Profesional, cercano, motivador e internacional',
            instagram: '@clarityenglish.ve',
            contactEmail: 'info@clarityenglish.ve',
            colors: [
              { hex: '#1E3A5F', name: 'Azul Profundo Académico' },
              { hex: '#F0A500', name: 'Dorado Energía' },
              { hex: '#FFFFFF', name: 'Blanco Limpieza' },
              { hex: '#E8F4FD', name: 'Celeste Claridad' }
            ],
            logos: [],
            savedFlyers: [],
            savedMockups: [],
            brandGuidelines: `CLARITY ENGLISH — Directrices de Marca:
• Voz de Marca: Motivadora, profesional y accesible. Nunca fría ni corporativa.
• Propuesta de Valor: Claridad lingüística que transforma vidas y abre puertas.
• Servicios Principales: Clases de inglés personalizadas (niños, adultos), preparación para exámenes internacionales, traducciones certificadas.
• Audiencia Principal: Venezolanos y latinoamericanos que quieren dominar el inglés para trabajo, estudios o migración.
• Estética Visual: Paleta dorada + azul profundo. Limpia, académica pero humana. Nunca genérica.
• Diferenciador: Método conversacional acelerado con acompañamiento 1-a-1.`,
            trainingMaterial: [],
            methodology: 'SPE',
            ownerId: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          };
          addDoc(collection(db, 'projects'), clarityBrand)
            .then(() => console.log('[FUTURA] ✅ Clarity English creado en Bóveda de Yamilet'))
            .catch((err) => {
              // Si falla (ej. ya existe), limpiar flag para reintentar luego
              localStorage.removeItem(claritySeedKey);
              console.error('[FUTURA] Error creando Clarity English:', err);
            });
        } else {
          // El proyecto ya existe, marcar como procesado para no chequear más
          localStorage.setItem(claritySeedKey, 'true');
        }
      }

      // ── MIGRACIÓN DE DISPOSITIVO / CUENTA DEMO A CUENTA REAL ─────────────
      // Si el usuario trabajó en modo demo/invitado en este dispositivo,
      // asociamos automáticamente sus proyectos y marcas creadas a su cuenta real.
      try {
        const localAnonUid = localStorage.getItem('futura_anon_uid');
        const syncDoneKey = `futura_guest_synced_${user.uid}`;
        if (localAnonUid && localAnonUid !== user.uid && !localStorage.getItem(syncDoneKey)) {
          localStorage.setItem(syncDoneKey, 'true');
          const guestQuery = query(
            collection(db, 'projects'),
            where('ownerId', '==', localAnonUid)
          );
          getDocs(guestQuery).then((guestSnap) => {
            if (!guestSnap.empty) {
              console.log(`[FUTURA MIGRATION] Migrando ${guestSnap.size} marcas creadas como invitado (${localAnonUid}) a la cuenta (${user.uid})...`);
              guestSnap.forEach((docItem) => {
                updateDoc(doc(db, 'projects', docItem.id), {
                  ownerId: user.uid,
                  migratedFromGuest: true,
                  updatedAt: serverTimestamp()
                }).catch(console.error);
              });
            }
          }).catch(console.warn);
        }
      } catch (migrationErr) {
        console.warn('[FUTURA MIGRATION] Error en verificación de proyectos invitado:', migrationErr);
      }

      setProjectsList(projs);
    }, (err) => {
      console.error("Failed to fetch projects in Hub context:", err);
      setProjectsList([]);
    });

    return () => unsubscribe();
  }, [user]);

  const isHubNearBottom = React.useRef(true);

  React.useEffect(() => {
    if (hubMessages.length === 0) {
      prevMessagesLengthRef.current = 0;
      return;
    }

    const prevLength = prevMessagesLengthRef.current;
    prevMessagesLengthRef.current = hubMessages.length;

    const lastMsg = hubMessages[hubMessages.length - 1];

    // Check if a new message was added
    if (hubMessages.length > prevLength) {
      if (lastMsg?.role === 'user') {
        isHubNearBottom.current = true;
        scrollChatToBottom('smooth');
      } else if (isHubNearBottom.current) {
        scrollChatToBottom('smooth');
      }
    } else if (isHubLoading && isHubNearBottom.current) {
      // Loader became active, show it at the bottom if already at the bottom
      scrollChatToBottom('smooth');
    }
  }, [hubMessages, isHubLoading]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    setShowScrollDown(scrollHeight - scrollTop - clientHeight > 100);
    
    const threshold = 150;
    isHubNearBottom.current = scrollHeight - scrollTop - clientHeight <= threshold;
  };

  const scrollToBottom = () => {
    scrollChatToBottom('smooth');
  };

  const handleHubConsult = async (initialText?: string) => {
    const userMsg = (initialText || dashboardPrompt).trim();
    if (!userMsg || isHubLoading) return;
    
    const newMessages: {role: 'user' | 'model', text: string}[] = [...hubMessages, { role: 'user', text: userMsg }];
    setHubMessages(newMessages);
    setDashboardPrompt('');
    setIsHubLoading(true);

    // Extract active project brand context to inform the Advisor based on selected brand
    const activeProject = projectsList && projectsList.length > 0 
      ? (projectsList.find(p => p.id === activeConsultBrandId) || projectsList[0])
      : null;
    const brandContextStr = activeProject 
      ? `MARCA ACTIVA CONECTADA: ${activeProject.name}. DESCRIPCIÓN DETALLADA DE MARCA: ${activeProject.description}. LOGOTIPOS CARGADOS EN SU BAÚL: ${activeProject.logos?.length || 0} archivos. MATERIAL DE ENTRENAMIENTO/ESTILO: ${activeProject.trainingMaterial?.length || 0} archivos.`
      : "No hay marca seleccionada aún o no se han cargado activos en la Bóveda.";

    try {
      const responseText = await chatWithAdvisor(userMsg, hubMessages, brandContextStr);
      
      setHubMessages(prev => [...prev, { 
        role: 'model', 
        text: responseText 
      }]);
      setIsHubLoading(false);
    } catch (error) {
      console.error("Hub Consult Error:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      setHubMessages(prev => [...prev, { 
        role: 'model', 
        text: `⚠️ He experimentado una interrupción en mi flujo estratégico. Detalle del error: **${errorMessage}**. Por favor, reintenta tu consulta.` 
      }]);
      setIsHubLoading(false);
    }
  };

  // Perfil persistente en Firestore
  React.useEffect(() => {
    if (!user) {
      // ── Bug fix: limpiar perfil al cerrar sesión ─────────────────────────────
      // Sin esto, el nombre/plan del usuario anterior se queda en pantalla como
      // "fantasma" después del logout, mostrando datos de otra cuenta.
      setProfile({
        id: "guest",
        name: "Invitado",
        roles: ["Emprendedor", "Creador", "Estratega"],
        bio: "Motor creativo para el desarrollo de marcas.",
        philosophy: "Resultados y Estética.",
        projects: [],
        credits: 0,
        isPremium: false
      });
      return;
    }

    const docRef = doc(db, 'users', user.uid);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        let loaded = docSnap.data() as UserProfile;
        if (user.email?.toLowerCase() === 'heczaroficial@gmail.com') {
          // Permisos y membresía absoluta de Propietario / Administrador
          loaded = {
            ...loaded,
            roles: ["Líder", "Administrador Principal", "Estratega Supremo"],
            isPremium: true,
            activePlan: 'agency',
            membershipMonths: 9999,
            membershipExpiresAt: "2050-12-31T00:00:00.000Z",
            credits: 999999
          };
          if (!docSnap.data().isPremium || !docSnap.data().membershipExpiresAt || (docSnap.data().credits || 0) < 1000 || docSnap.data().activePlan !== 'agency') {
            setDoc(docRef, loaded, { merge: true }).catch(err => console.error("Admin auto sync back err:", err));
          }
        }
        setProfile({ ...loaded, id: user.uid });
      } else {
        const isMaster = user.email?.toLowerCase() === 'heczaroficial@gmail.com';
        const initialProfile: UserProfile = {
          id: user.uid,
          name: user.displayName || (isMaster ? "Heczar (Director)" : "Estratega"),
          roles: isMaster ? ["Líder", "Administrador Principal", "Estratega Supremo"] : ["Líder"],
          bio: isMaster ? "Propietario y titular absoluto del sistema FUTURA." : "Sin biografía definida.",
          philosophy: "Resultados y Estética.",
          projects: [],
          credits: isMaster ? 999999 : 0,
          isPremium: isMaster,
          activePlan: isMaster ? 'agency' : 'free',
          membershipMonths: isMaster ? 9999 : 0,
          membershipExpiresAt: isMaster ? "2050-12-31T00:00:00.000Z" : null,
          email: user.email || ""
        };
        setDoc(docRef, initialProfile);
        setProfile(initialProfile);
      }
    }, (err) => {
      console.error("Failed to fetch user profile in App context, using initial state:", err);
      const isMaster = user.email?.toLowerCase() === 'heczaroficial@gmail.com';
      setProfile({
        id: user.uid,
        name: user.displayName || (isMaster ? "Heczar (Director)" : "Estratega"),
        roles: isMaster ? ["Líder", "Administrador Principal", "Estratega Supremo"] : ["Líder"],
        bio: isMaster ? "Propietario y titular absoluto del sistema FUTURA." : "Sin biografía definida.",
        philosophy: "Resultados y Estética.",
        projects: [],
        credits: isMaster ? 999999 : 0,
        isPremium: isMaster,
        activePlan: isMaster ? 'agency' : 'free',
        membershipMonths: isMaster ? 9999 : 0,
        membershipExpiresAt: isMaster ? "2050-12-31T00:00:00.000Z" : null,
        email: user.email || ""
      });
    });

    return () => unsubscribe();
  }, [user]);

  const sanitizeForFirestore = (obj: any): any => {
    if (obj === null || obj === undefined) return null;
    if (Array.isArray(obj)) return obj.map(item => sanitizeForFirestore(item));
    if (typeof obj === 'object') {
      const copy: Record<string, any> = {};
      for (const key of Object.keys(obj)) {
        copy[key] = obj[key] === undefined ? null : sanitizeForFirestore(obj[key]);
      }
      return copy;
    }
    return obj;
  };

  const handleUpdateProfile = async (newProfile: UserProfile) => {
    const sanitized = sanitizeForFirestore(newProfile);
    setProfile(sanitized);
    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid), sanitized, { merge: true });
      } catch (error) {
        console.error("Profile Update Error:", error);
      }
    }
  };

  const spePhases = [
    { 
      name: 'Investigación', 
      icon: Search, 
      color: 'text-blue-400', 
      desc: 'Análisis de mercado y entorno.',
      title: 'Auditoría de Mercado y Entorno',
      longDesc: 'Analizamos profundamente el ecosistema donde vive tu marca. No solo miramos a la competencia, sino los vacíos de mercado que puedes llenar para posicionarte como líder.',
      points: [
        'Auditoría de Competencia: Identificando sus fortalezas para superarlas.',
        'Análisis de Tendencias: Proyectando qué será relevante mañana.',
        'Perfil del Consumidor: Definiendo el "Pain Point" exacto que resolvemos.'
      ],
      prompt: 'Necesito asistencia táctica integral y consultoría de nivel élite sobre la fase de Investigación (Análisis de Mercado y Auditoría de Competidores) para identificar vacíos y superar a mis competidores bajo la metodología SPE.'
    },
    { 
      name: 'Estrategia', 
      icon: Target, 
      color: 'text-purple-400', 
      desc: 'Planificación de impacto y metas.',
      title: 'Plan de Impacto SPE',
      longDesc: 'Creamos la hoja de ruta clara. Aquí decidimos cómo vamos a ganar, no solo cómo vamos a participar. La estrategia es el 80% del éxito en cualquier despliegue corporativo.',
      points: [
        'Propuesta de Valor Única (PVU): Tu diferenciador innegable.',
        'Arquitectura de Mensaje: Qué decimos y cuándo lo decimos.',
        'Embudo de Conversión: El camino del usuario desde el espectador hasta el cliente.'
      ],
      prompt: 'Necesito asistencia táctica integral y consultoría de nivel élite sobre la fase de Estrategia (Plan de Impacto SPE) para definir de manera contundente la Propuesta de Valor Única (PVU) de mi marca con el sistema SPE.'
    },
    { 
      name: 'Despliegue', 
      icon: Zap, 
      color: 'text-yellow-400', 
      desc: 'Materialización real de activos.',
      title: 'Materialización de Activos de Alto Impacto',
      longDesc: 'Transformamos la estrategia en píxeles y palabras. Aplicamos el criterio "Resultados y Estética" para que cada diseño cumpla una función comercial específica con la máxima calidad visual.',
      points: [
        'Despliegue Visual: Logos, flyers y carruseles optimizados.',
        'Copywriting Estratégico: Palabras que venden y conectan.',
        'Brand Consistency: Garantizando que tu marca se vea igual en todo canal.'
      ],
      prompt: 'Necesito asistencia táctica integral y consultoría de nivel élite sobre la fase de Despliegue (Materialización de Activos de Alto Impacto) para producir copies persuasivos y consistencia de marca bajo las pautas del sistema SPE.'
    },
    { 
      name: 'Optimización', 
      icon: TrendingUp, 
      color: 'text-green-400', 
      desc: 'Ajuste basado en resultados.',
      title: 'Análisis de Rendimiento Reales',
      longDesc: 'Los datos no mienten. Analizamos qué está funcionando y qué debe morir. Refinamos cada activo para exprimir el máximo ROI de tu inversión creativa.',
      points: [
        'Lectura de Métricas: CTR, ROAS y Engagement real.',
        'A/B Testing: Probamos variables para encontrar la configuración ganadora.',
        'Refinamiento IA: Reinyectamos datos al motor para mejorar cada iteración.'
      ],
      prompt: 'Necesito asistencia táctica integral y consultoría de nivel élite sobre la fase de Optimización (Análisis de Rendimiento Reales) para la lectura adecuada de métricas, pruebas A/B y refinamiento técnico bajo la metodología SPE.'
    },
    { 
      name: 'Escalamiento', 
      icon: Maximize, 
      color: 'text-orange-400', 
      desc: 'Crecimiento de impacto y alcance.',
      title: 'Expansión y Crecimiento Vertical',
      longDesc: 'Cuando algo funciona, lo hacemos grande. Llevamos tu marca a nuevos niveles de alcance sin perder la esencia que la hizo exitosa en primer lugar.',
      points: [
        'Presupuesto Progresivo: Inversión inteligente donde hay Retorno.',
        'Nuevos Formatos: Del carrusel al video, del video a la campaña masiva.',
        'Dominio del Nicho: Consolidación como autoridad máxima en tu sector.'
      ],
      prompt: 'Necesito asistencia táctica integral y consultoría de nivel élite sobre la fase de Escalamiento (Expansión y Crecimiento Vertical) para realizar una inversión publicitaria inteligente y consolidar mi dominio de nicho con el sistema SPE.'
    }
  ];

  const renderDashboardView = () => {
    const brandsCount = projectsList.length > 1 ? projectsList.length - 1 : 0; // Exclude virtual brand
    return (
      <div className="space-y-5 text-left max-w-7xl mx-auto pt-0">
        {/* Welcome Section & Brand Showcase Carousel */}
        <section className="p-4 sm:p-5 md:p-6 bg-[#06070e] border border-white/10 rounded-3xl backdrop-blur-xl relative overflow-hidden shadow-2xl transition-all duration-700">
          {/* Unified Cinematic Ambient Background Image across entire Hero Container */}
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-30 filter saturate-150 transition-all duration-1000 scale-105 pointer-events-none"
            style={{ backgroundImage: `url(${dashboardShowcaseBrand.bgHeroImage})` }}
          />
          {/* Subtle suspense scrim overlay for razor-sharp typography and luxurious contrast */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#06070e] via-[#06070e]/85 to-[#06070e]/60 pointer-events-none" />
          <div 
            className="absolute -top-20 -left-20 w-72 h-72 rounded-full blur-3xl opacity-25 pointer-events-none transition-colors duration-700"
            style={{ backgroundColor: dashboardShowcaseBrand.colors[0] }}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center relative z-10">
            {/* Left: Welcome info & Quick Actions */}
            <div className="lg:col-span-5 space-y-3 relative z-10 text-left">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-widest">Tu Centro de Control</span>
              </div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
                Bienvenido, <span className="text-brand-primary">{profile?.name || 'Líder'}</span>
              </h2>
              {/* Notificación Destacada de Novedad / Separación de Canales */}
              <div className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-500/20 via-brand-primary/10 to-transparent border border-emerald-500/35 flex items-center gap-2.5 shadow-sm">
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/25 border border-emerald-500/40 text-[9px] font-mono font-black text-emerald-300 uppercase tracking-wider shrink-0 animate-pulse">
                  ✨ NOVEDAD
                </span>
                <span className="text-[10.5px] text-slate-200 leading-tight">
                  <strong>Nuevo Canal Dedicado:</strong> La Asesoría Estratégica y Redacción de Copys ahora son <strong>100% gratuitas e ilimitadas</strong> en su propio canal.
                </span>
              </div>

              <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed drop-shadow-sm">
                Tu plataforma ahora cuenta con <strong>dos canales especializados</strong>: utiliza el <strong>Estudio Creativo 8K</strong> para renderizar tus artes gráficos y el nuevo canal de <strong>Asesoría & Copys (100% Gratis)</strong> para consultar estrategias comerciales, analizar fotos con IA y redactar textos de venta sin gastar créditos.
              </p>

              {/* 3 Canales Claros y Estructurados */}
              <div className="space-y-1.5 bg-black/40 border border-white/10 rounded-2xl p-2.5 font-mono text-[10.5px]">
                <div className="flex items-center gap-2 text-slate-200">
                  <span className="w-4 h-4 rounded-full bg-brand-primary/20 text-brand-primary flex items-center justify-center text-[9.5px] font-black shrink-0 border border-brand-primary/40">1</span>
                  <span><strong>1. Estudio Creativo (★ 360°):</strong> Diseña y renderiza logotipos vectoriales, flyers comerciales 8K y mockups 3D</span>
                </div>
                <div className="flex items-center gap-2 text-slate-200">
                  <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[9.5px] font-black shrink-0 border border-emerald-500/30">2</span>
                  <span><strong>2. Asesoría & Copys (100% Gratis):</strong> Estrategia de ventas, fotos examinadas por IA y copys sin gastar créditos</span>
                </div>
                <div className="flex items-center gap-2 text-slate-200">
                  <span className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[9.5px] font-black shrink-0 border border-amber-500/30">3</span>
                  <span><strong>3. Bóveda de Marcas:</strong> Almacena tus entregables aprobados para descargarlos (.SVG, PNG, PDF) y distribuirlos</span>
                </div>
              </div>

              <div className="pt-1 flex items-center gap-2.5 flex-wrap">
                <button
                  onClick={() => setActiveTab('images')}
                  className="py-2.5 px-4 bg-gradient-to-r from-brand-primary via-purple-600 to-brand-primary hover:from-brand-primary/90 hover:to-purple-600/90 text-white font-mono text-[10px] font-black uppercase tracking-wider rounded-xl flex items-center gap-2 shadow-lg shadow-brand-primary/30 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Sparkles className="w-3.5 h-3.5 fill-current" />
                  <span>ESTUDIO CREATIVO (★ 360°)</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setActiveTab('advisory')}
                  className="py-2.5 px-3.5 bg-violet-500/15 hover:bg-violet-500/25 text-violet-300 border border-violet-500/30 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all backdrop-blur-md shadow-sm"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-violet-400" />
                  <span>ASESORÍA & REDACCIÓN (100% GRATIS)</span>
                </button>
                <button
                  onClick={() => setActiveTab('brands')}
                  className="py-2.5 px-3.5 bg-black/50 hover:bg-white/15 text-slate-300 hover:text-white border border-white/15 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all backdrop-blur-md"
                >
                  <span>BÓVEDA DE MARCAS</span>
                </button>
              </div>
            </div>

            {/* Right: Interactive 5-Step Rotating Platform Guide */}
            <div className="lg:col-span-7 relative z-10">
              <RotatingPlatformGuide onNavigateTab={(tab) => setActiveTab(tab)} />
            </div>
          </div>
        </section>

        {/* CINTA PUBLICITARIA RODANTE DE ENTREGABLES REALES (LOGOS, MOCKUPS & FLYERS CON MARCAS DE EJEMPLO) */}
        <ShowcaseMarquee onStartCreating={(brandContext) => {
          if (brandContext?.brandName) {
            setStudioInspirationPrompt(`Marca inspirada en el estilo de ${brandContext.brandName}. Sector: ${brandContext.niche}`);
          }
          setActiveTab('images');
        }} />

        {/* LÍNEA DE PRODUCCIÓN INTEGRAL (3 PASOS ESTRATÉGICOS SINCRONIZADOS CON EL SIDEBAR) */}
        <section className="space-y-4 font-sans">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-primary animate-pulse" />
              <h3 className="text-base md:text-lg font-display font-bold text-white uppercase tracking-wider">
                Línea de Producción Automatizada
              </h3>
            </div>
            <span className="text-[10px] font-mono text-brand-primary bg-brand-primary/10 px-2.5 py-1 rounded-full border border-brand-primary/20 font-bold">
              Protocolo SPE Activo
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Paso 1: Estudio Creativo 8K */}
            <div 
              onClick={() => setActiveTab('images')}
              className="group cursor-pointer p-5 sm:p-6 bg-gradient-to-b from-[#140a1c] via-[#0b0c14] to-[#08080f] border-2 border-brand-primary/40 hover:border-brand-primary rounded-2xl relative overflow-hidden flex flex-col justify-between transition-all hover:scale-[1.02] shadow-[0_0_25px_rgba(244,63,94,0.2)] hover:shadow-[0_0_35px_rgba(244,63,94,0.35)] text-left"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary group-hover:scale-110 transition-transform shadow-md">
                    <Sparkles className="w-5 h-5 fill-current animate-pulse" />
                  </div>
                  <span className="text-[10px] font-mono font-black text-brand-primary bg-brand-primary/15 border border-brand-primary/30 px-2 py-0.5 rounded-full uppercase tracking-wider">PASO 01 · 8K RENDER ★</span>
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
                    1. Estudio Creativo (★ 360°)
                  </h4>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Producción visual de alto impacto: renderiza logotipos canónicos en vector .SVG, flyers publicitarios 8K con tu RIF legal y mockups 3D fotorrealistas.
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] font-mono font-bold text-brand-primary">
                <span>ABRIR ESTUDIO CREATIVO</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Paso 2: Asesoría Estratégica & Redacción (100% GRATIS) */}
            <div 
              onClick={() => setActiveTab('advisory')}
              className="group cursor-pointer p-5 sm:p-6 bg-gradient-to-b from-[#180d2e] via-[#120a22] to-[#08080f] border-2 border-violet-500/40 hover:border-violet-400 rounded-2xl relative overflow-hidden flex flex-col justify-between transition-all hover:scale-[1.02] shadow-[0_0_25px_rgba(139,92,246,0.2)] hover:shadow-[0_0_35px_rgba(139,92,246,0.35)] text-left"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/40 flex items-center justify-center text-violet-400 group-hover:scale-110 transition-transform shadow-md">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-black text-violet-300 bg-violet-500/20 border border-violet-500/35 px-2 py-0.5 rounded-full uppercase tracking-wider">PASO 02 · 100% GRATIS ✨</span>
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
                    2. Asesoría & Redacción
                  </h4>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Estrategia comercial y copywriting ilimitado: diagnósticos de marketing, fotos de producto analizadas por IA y copys con fórmulas AIDA sin gastar créditos.
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-violet-500/20 flex items-center justify-between text-[10px] font-mono font-bold text-violet-400 group-hover:text-violet-300">
                <span>CONSULTAR ASESORÍA & COPYS GRATIS</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Paso 3: Bóveda de Marcas */}
            <div 
              onClick={() => setActiveTab('brands')}
              className="group cursor-pointer p-5 sm:p-6 bg-[#0b0c10]/80 border border-white/10 hover:border-amber-500/50 rounded-2xl relative overflow-hidden flex flex-col justify-between transition-all hover:bg-[#0f1118] hover:scale-[1.02] shadow-xl text-left"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono font-black text-white/30 group-hover:text-amber-400 transition-colors">PASO 03</span>
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">3. Bóveda de Marcas</h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    Activos aprobados y listos para descargar: manual de identidad, logotipos en vector .SVG limpio, copys aprobados y entregables comerciales.
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] font-mono font-bold text-amber-400">
                <span>GESTIONAR BÓVEDA</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </section>

        {/* PROTOCOLO SPE EN EL INICIO */}
        <section className="spe-section pt-1">
          <div className="flex items-center gap-2 mb-4 text-left">
            <Sparkles className="w-4 h-4 text-brand-primary animate-pulse" />
            <h2 className="text-lg md:text-xl font-bold font-display text-white">Sistema Pentagonal de Ejecución (SPE)</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4 font-sans">
            {spePhases.map((phase, i) => (
              <div 
                key={phase.name}
                onClick={() => {
                  setSelectedPhase(phase);
                }}
                className="glass-panel p-4 rounded-2xl hover:bg-white/5 cursor-pointer border border-white/5 hover:border-brand-primary/30 transition-all group text-left relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-1.5 font-mono text-2xl font-black text-white/5 group-hover:text-brand-primary/5 transition-colors pointer-events-none">0{i+1}</div>
                <div className={cn("w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-4 transition-transform group-hover:scale-105", phase.color)}>
                  <phase.icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm mb-0.5 text-white">{phase.name}</h3>
                <p className="text-[10px] text-slate-400 leading-normal">{phase.desc}</p>
                <div className="mt-3 pt-3 border-t border-white/5 flex items-center gap-1 text-[8.5px] font-bold text-brand-primary opacity-90 transition-opacity">
                  VER MÁS <ChevronRight className="w-2.5" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Rotating Promotional Marquee Ribbon */}
        <div className="w-full overflow-hidden bg-brand-primary/5 border-y border-white/5 py-5 relative mt-8 rounded-2xl">
          <div className="flex whitespace-nowrap animate-dashboardMarquee gap-12">
            <div className="flex items-center shrink-0 gap-12 text-xs md:text-sm font-mono font-black text-brand-primary uppercase tracking-widest">
              <span>✨ PUBLICIDAD DE CONVERSIÓN</span>
              <span>•</span>
              <span>🚀 MARKETING ESTRATÉGICO</span>
              <span>•</span>
              <span>✍️ COPYS PERSUASIVOS</span>
              <span>•</span>
              <span>🎨 DISEÑOS DE ALTO IMPACTO</span>
              <span>•</span>
              <span>💼 LOGOTIPOS DE ELITE</span>
              <span>•</span>
              <span>📐 MOCKUPS PROFESIONALES</span>
              <span>•</span>
              <span>💬 ASESORÍA DE NEGOCIOS</span>
              <span>•</span>
              <span>🔍 EXPLORA FUTURA</span>
            </div>
            <div className="flex items-center shrink-0 gap-12 text-xs md:text-sm font-mono font-black text-brand-primary uppercase tracking-widest" aria-hidden="true">
              <span>✨ PUBLICIDAD DE CONVERSIÓN</span>
              <span>•</span>
              <span>🚀 MARKETING ESTRATÉGICO</span>
              <span>•</span>
              <span>✍️ COPYS PERSUASIVOS</span>
              <span>•</span>
              <span>🎨 DISEÑOS DE ALTO IMPACTO</span>
              <span>•</span>
              <span>💼 LOGOTIPOS DE ELITE</span>
              <span>•</span>
              <span>📐 MOCKUPS PROFESIONALES</span>
              <span>•</span>
              <span>💬 ASESORÍA DE NEGOCIOS</span>
              <span>•</span>
              <span>🔍 EXPLORA FUTURA</span>
            </div>
          </div>
          
          <style dangerouslySetInnerHTML={{__html: `
            @keyframes dashboardMarqueeLoop {
              0% { transform: translateX(0); }
              100% { transform: translateX(-50%); }
            }
            .animate-dashboardMarquee {
              display: flex;
              width: max-content;
              animation: dashboardMarqueeLoop 22s linear infinite;
            }
          `}} />
        </div>
      </div>
    );
  };

  return (
    <div className={cn(
      "flex bg-[#050505] border-t border-white/5 relative w-full max-w-full overflow-x-hidden",
      (activeTab === 'studio' || activeTab === '' || activeTab === 'images')
        ? "h-[100dvh] max-h-[100dvh] overflow-hidden"
        : "min-h-screen"
    )}>
      {/* Dynamic Absolute Background-Glows to eliminate black vacuums and scroll blackouts */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 h-full w-full bg-[#050505]">
        {/* Ambient grids / dot matrix background for ultra-modern digital depth */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem]" />
        
        {/* Soft glowing ambient orbs (Hardware accelerated, contained for smooth 60fps scroll) */}
        <div className="absolute top-[-5%] left-[-10%] w-[60%] h-[30%] rounded-full bg-brand-primary/8 blur-[80px] opacity-70 transform-gpu will-change-transform pointer-events-none" />
        <div className="absolute bottom-[5%] right-[-10%] w-[60%] h-[30%] rounded-full bg-brand-secondary/4 blur-[90px] opacity-60 transform-gpu will-change-transform pointer-events-none" />
        <div className="absolute top-[35%] right-[15%] w-[40%] h-[30%] rounded-full bg-[#8B5CF6]/5 blur-[80px] opacity-50 transform-gpu will-change-transform pointer-events-none" />
        <div className="absolute bottom-[25%] left-[10%] w-[50%] h-[25%] rounded-full bg-brand-primary/4 blur-[90px] opacity-40 transform-gpu will-change-transform pointer-events-none" />
      </div>

      <AnimatePresence>
        {showAuthModal && (
          <div 
            className="fixed inset-0 z-[999999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowAuthModal(false);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative max-w-md w-full my-auto"
            >
              <AccountAuthPortal 
                onBackToLanding={() => setShowAuthModal(false)}
                initialIsRegister={authIsRegister}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
        profile={profile}
        onOpenAuth={(isRegister) => {
          setAuthIsRegister(Boolean(isRegister));
          setShowAuthModal(true);
        }}
      />
      
      <main ref={mainRef} className={cn(
        "flex-1 min-w-0 max-w-full relative bg-transparent selection:bg-brand-primary/20 z-10",
        (activeTab === 'studio' || activeTab === '' || activeTab === 'images')
          ? "p-0 h-[100dvh] max-h-[100dvh] overflow-hidden flex flex-col"
          : "overflow-x-hidden p-3 sm:p-5 md:p-6 lg:p-8 pb-16"
      )}>
        {isPublicMembershipsView && (
          <div className="mb-6 p-4 md:p-5 rounded-2xl bg-gradient-to-r from-brand-primary/25 via-purple-900/30 to-brand-primary/15 border border-brand-primary/40 flex items-center justify-between flex-wrap gap-4 shadow-2xl backdrop-blur-xl animate-fadeIn">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary shrink-0 shadow-lg shadow-brand-primary/20">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-mono font-black uppercase tracking-widest text-brand-primary bg-brand-primary/15 px-2 py-0.5 rounded-md border border-brand-primary/30">
                    MEMBRESÍAS & TOKENS FUTURA
                  </span>
                </div>
                <h3 className="text-white font-display font-black text-sm md:text-base tracking-tight">
                  Planes, Asesorías SPE y Tokens sin Vencimiento
                </h3>
                <p className="text-xs text-slate-300 font-sans">
                  Selecciona tu membresía o recarga tus tokens y reporta tu pago para activación inmediata.
                </p>
              </div>
            </div>
            {onExitPublicMemberships && (
              <button
                type="button"
                onClick={onExitPublicMemberships}
                className="px-4 py-2 bg-white/10 hover:bg-white/15 text-slate-200 hover:text-white rounded-xl text-xs font-mono font-bold transition-all border border-white/10 flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <span>Volver al Inicio</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
        {!(activeTab === 'studio' || activeTab === '' || activeTab === 'images') && (
        <header className="app-sec-header mb-4 md:mb-5">
          <div className="app-sec-header-row">
            <div className="flex items-center gap-3 shrink-0">
              {/* Mobile Menu Toggle (Ergonomic 42px tap target) */}
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="md:hidden flex items-center gap-1.5 px-2.5 py-2 bg-brand-primary/15 hover:bg-brand-primary/25 border border-brand-primary/30 rounded-xl text-white transition-all active:scale-95 text-xs font-mono font-bold tracking-wider relative overflow-hidden group shadow-lg min-h-[40px] cursor-pointer"
                aria-label="Abrir Menú Lateral"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-brand-primary/10 via-purple-600/10 to-brand-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Menu className="w-4 h-4 text-brand-primary shrink-0" />
                <span className="text-[10px] font-black uppercase text-brand-primary tracking-wider">MENÚ</span>
              </button>
              
              <div className="flex flex-col gap-0.5 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => setActiveTab('studio')}>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-primary" />
                  <span className="text-[9.5px] font-mono font-bold text-brand-primary uppercase tracking-[0.18em]">Motor Seguro Activo</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex flex-col text-left">
                    <h1 className="text-xl md:text-2xl font-display font-bold text-white tracking-[0.1em] leading-none mb-1">FUTURA</h1>
                    <div className="h-0.5 w-full bg-gradient-to-r from-brand-primary to-transparent mb-0.5" />
                    <h2 className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-[0.35em] leading-none">CREATIVE SUITE 360°</h2>
                  </div>
                  {profile?.isPremium && (
                    <div className="hidden sm:flex items-center gap-1 bg-brand-primary/20 border border-brand-primary/30 px-2.5 py-0.5 rounded-full shrink-0">
                      <Sparkles className="w-3 h-3 text-brand-primary" />
                      <span className="text-[9.5px] font-black text-brand-primary uppercase tracking-widest">PREMIUM</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Versículos Bíblicos (Reina Valera 1960) — baja a fila 2 cuando el espacio se estrecha */}
            <div className="app-sec-verse-slot flex-1 min-w-0 mx-1 md:mx-2">
              <BibleVerseBubble />
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
              {(!user || user.isAnonymous) ? (
                <>
                  <button
                    onClick={() => setActiveTab('pro')}
                    className="px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 font-mono text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                  >
                    <Crown className="w-3.5 h-3.5" />
                    <span>Membresías</span>
                  </button>
                  <button
                    onClick={() => {
                      setAuthIsRegister(false);
                      setShowAuthModal(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-mono text-[11px] font-bold tracking-wider transition-all cursor-pointer"
                  >
                    Iniciar Sesión
                  </button>
                  <button
                    onClick={() => {
                      setAuthIsRegister(true);
                      setShowAuthModal(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-white font-mono text-[11px] font-bold tracking-wider transition-all shadow-lg shadow-brand-primary/25 cursor-pointer"
                  >
                    Crear Cuenta
                  </button>
                </>
              ) : (
                <div className="hidden lg:flex px-4 py-2 glass-panel rounded-2xl items-center gap-2.5 border-brand-primary/10">
                  <div className="w-2 h-2 rounded-full bg-brand-primary animate-pulse" />
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                    Protocolo SPE: {activeTab === 'admin' ? 'AUDITORÍA' : 'ACTIVO'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </header>
        )}

        <div className={cn(
          "w-full flex flex-col justify-start relative",
          (activeTab === 'studio' || activeTab === '' || activeTab === 'images') ? "h-full" : "min-h-[calc(100vh-16rem)]"
        )}>

          {/* ── Botón Universal "Volver" — visible en todas las páginas secundarias ── */}
          {!(activeTab === 'studio' || activeTab === '' || activeTab === 'images') && (
            <div className="flex items-center gap-2 mb-4">
              <button
                type="button"
                onClick={() => setActiveTab('studio')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-brand-primary/15 border border-white/10 hover:border-brand-primary/30 text-slate-400 hover:text-brand-primary text-xs font-mono font-bold uppercase tracking-wider transition-all active:scale-95 cursor-pointer shadow-sm"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>← Volver al Estudio</span>
              </button>
              <span className="text-[9px] text-slate-600 font-mono uppercase tracking-widest hidden sm:inline">
                {activeTab === 'advisory' || activeTab === 'copys' || activeTab === 'ecosistema' ? 'Hub de Atención Unificado'
                  : activeTab === 'sandbox' ? 'Entorno de Pruebas (Sandbox)'
                  : activeTab === 'biblioteca' || activeTab === 'soluciones' ? 'Biblioteca & Enciclopedia PDF'
                  : activeTab === 'quienes_somos' ? 'Quiénes Somos'
                  : activeTab === 'ramaxservices' ? 'Ramax Services C.A. · Inventario'
                  : activeTab === 'hackathon' ? 'Hackathon 2026 (4° & 11°)'
                  : activeTab === 'assetguard' ? 'AssetGuard™ SHA'
                  : activeTab === 'brands' ? 'Bóveda de Marcas'
                  : activeTab === 'brand_pack' ? 'Entregables 360°'
                  : activeTab === 'profile' ? 'Mi Perfil'
                  : activeTab === 'pro' ? 'Membresías'
                  : activeTab === 'support' ? 'Soporte'
                  : activeTab === 'ultra' ? 'FUTURA Ultra'
                  : activeTab === 'dashboard' ? 'Métricas'
                  : activeTab === 'showcase' ? 'Galería de Identidad'
                  : activeTab === 'admin' ? 'Administración'
                  : activeTab}
              </span>
            </div>
          )}

          {/* Celebratory Approval Notification Banner */}
          {profile?.pagoMovilRequest?.status === 'approved' && !localStorage.getItem(`dismissed_approval_${profile?.pagoMovilRequest?.reference || 'req'}`) && (
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-500/20 via-brand-primary/20 to-purple-500/20 border border-emerald-500/40 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 shadow-inner">
                  <CheckCircle className="w-5 h-5 animate-bounce" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded text-[8px] font-mono font-bold uppercase tracking-wider">
                      PAGO APROBADO EXITOSAMENTE
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white">
                    ¡Tus créditos y cuota de diseños han sido activados!
                  </h4>
                  <p className="text-xs text-slate-300">
                    Referencia #{profile?.pagoMovilRequest?.reference} validada. Tu límite de generación y créditos ya están disponibles en tu cuenta.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                <button
                  onClick={() => {
                    if (profile?.pagoMovilRequest?.reference) {
                      localStorage.setItem(`dismissed_approval_${profile.pagoMovilRequest.reference}`, 'true');
                    }
                    setActiveTab('studio');
                  }}
                  className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-emerald-500/20 w-full sm:w-auto text-center flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Ir a Creative Suite
                </button>
                <button
                  onClick={() => {
                    if (profile?.pagoMovilRequest?.reference) {
                      localStorage.setItem(`dismissed_approval_${profile.pagoMovilRequest.reference}`, 'true');
                    }
                    setProfile(prev => ({ ...prev }));
                  }}
                  className="p-2.5 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
                  title="Cerrar notificación"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* WORKSPACE & FEATURE MODULES (LAZY LOADED ON DEMAND) */}
          <React.Suspense fallback={<TabLoadingFallback />}>
            {/* ESTUDIO CREATIVO (★ 360°) — INTERFAZ CONVERSACIONAL GEMINI / CHATGPT */}
            {(activeTab === '' || activeTab === 'images' || activeTab === 'studio') && (
              <div className="w-full h-full transition-all duration-150 block opacity-100">
                <CreativeStudio 
                  profile={profile} 
                  projectsList={projectsList} 
                  onUpdateProfile={handleUpdateProfile} 
                  setActiveTab={setActiveTab}
                  initialPrompt={studioInspirationPrompt || dashboardPrompt}
                  onPromptConsumed={() => {
                    setStudioInspirationPrompt('');
                    setDashboardPrompt('');
                  }}
                  initialGenerationType={studioTargetMode || 'logos'}
                  initialBrandId={studioTargetBrandId}
                  initialLogoUrl={studioTargetFlyerData?.imageUrl || studioTargetLogoUrl}
                  initialFlyerData={studioTargetFlyerData}
                  onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
                  onOpenAuth={(isReg) => {
                    setAuthIsRegister(Boolean(isReg));
                    setShowAuthModal(true);
                  }}
                />
              </div>
            )}

            {/* IDENTIDAD & MUESTRA (116 IMÁGENES DE REFERENCIA, METODOLOGÍA SPE Y MANIFIESTO) */}
            {(activeTab === 'showcase' || activeTab === 'identidad' || activeTab === 'muestra') && (
              <div className="w-full transition-all duration-150 block opacity-100">
                <IdentityAndShowcase 
                  setActiveTab={setActiveTab}
                  onSelectInspirationPrompt={(prompt, genType) => {
                    setStudioInspirationPrompt(prompt);
                    if (genType && genType !== 'copys') setStudioTargetMode(genType);
                    setActiveTab('studio');
                  }}
                />
              </div>
            )}

            {/* DASHBOARD DE MÉTRICAS */}
            {activeTab === 'dashboard' && (
              <div className="w-full transition-all duration-150 block opacity-100">
                {renderDashboardView()}
              </div>
            )}

            {/* SISTEMA UNIFICADO: CANAL ASESORÍA + HUB SPE + SANDBOX + BIBLIOTECA PDF + HACKATHON + ASSETGUARD */}
            {(activeTab === 'advisory' || activeTab === 'copys' || activeTab === 'ecosistema' || activeTab === 'sandbox' || activeTab === 'biblioteca' || activeTab === 'hackathon' || activeTab === 'soluciones' || activeTab === 'assetguard') && (
              <div className="w-full transition-all duration-150 block opacity-100">
                <FuturaUnifiedEcosystemHub
                  profile={profile}
                  projectsList={projectsList}
                  onUpdateProfile={handleUpdateProfile}
                  setActiveTab={setActiveTab}
                  setDashboardPrompt={setDashboardPrompt}
                  setStudioInspirationPrompt={setStudioInspirationPrompt}
                  onNavigateToStudio={handleNavigateFromVaultToStudio}
                  initialPrompt={dashboardPrompt}
                  onPromptConsumed={() => setDashboardPrompt('')}
                  initialAdvisoryMode={activeTab === 'copys' ? 'copys' : 'consultation'}
                  initialSubTab={
                    activeTab === 'sandbox'
                      ? 'sandbox'
                      : activeTab === 'biblioteca' || activeTab === 'soluciones'
                        ? 'biblioteca'
                        : activeTab === 'hackathon'
                          ? 'hackathon'
                          : activeTab === 'assetguard'
                            ? 'assetguard'
                            : activeTab === 'copys'
                              ? 'spe'
                              : 'asesoria'
                  }
                />
              </div>
            )}

            {/* QUIÉNES SOMOS — TRAYECTORIA, LOGROS HACKATHON Y MASTERCLASS MARKETING SPE */}
            {activeTab === 'quienes_somos' && (
              <div className="w-full transition-all duration-150 block opacity-100">
                <AboutUsHub
                  onOpenUnifiedHub={(targetSub) => {
                    if (targetSub === 'sandbox') setActiveTab('sandbox');
                    else if (targetSub === 'hackathon') setActiveTab('hackathon');
                    else if (targetSub === 'assetguard') setActiveTab('assetguard');
                    else if (targetSub === 'biblioteca') setActiveTab('biblioteca');
                    else setActiveTab('advisory');
                  }}
                  onBackToStudio={() => setActiveTab('studio')}
                />
              </div>
            )}

            {/* DIVISIÓN INDEPENDIENTE RAMAX SERVICES C.A. */}
            {activeTab === 'ramaxservices' && (
              <div className="w-full transition-all duration-150 block opacity-100">
                <React.Suspense fallback={<TabLoadingFallback />}>
                  <RamaxServicesPage
                    embeddedInApp
                    onBackToApp={() => setActiveTab('studio')}
                  />
                </React.Suspense>
              </div>
            )}

            {/* MARCAS & BÓVEDA INTEGRADA */}
            {activeTab === 'brands' && (
              <div className="w-full transition-all duration-150 block opacity-100">
                <ProjectManager 
                  profile={profile} 
                  onUpdateProfile={handleUpdateProfile}
                  onNavigateToStudio={handleNavigateFromVaultToStudio}
                  onNavigateToCopys={handleNavigateFromVaultToCopys}
                  onNavigateToAdvisory={handleNavigateFromVaultToAdvisory}
                  onNavigateToEngine={() => setActiveTab('advisory')}
                  setActiveTab={setActiveTab}
                />
              </div>
            )}

            {/* ENTREGABLES & PRESENTACIONES 360° (BRAND PACK SUITE) */}
            {activeTab === 'brand_pack' && (
              <div className="w-full transition-all duration-150 block opacity-100">
                <BrandPackSuitePanel 
                  projectsList={projectsList}
                  activeBrand={projectsList[0] || null}
                  ownerName={profile?.name || 'Usuario FUTURA'}
                  onNotify={(msg) => alert(msg)}
                />
              </div>
            )}

            {/* FUTURA ULTRA (APP DE ESCRITORIO PARA WINDOWS & MAC) */}
            {activeTab === 'ultra' && (
              <div className="w-full transition-all duration-150 block opacity-100">
                <FuturaUltraWorkspace 
                  profile={profile} 
                  projectsList={projectsList} 
                  onUpdateProfile={handleUpdateProfile} 
                  setActiveTab={setActiveTab} 
                />
              </div>
            )}

            {/* FUTURA LITE (WHATSAPP SMARTPHONE SUITE & CONTROL DE ACCESOS) */}
            {activeTab === 'lite' && (
              <div className="w-full transition-all duration-150 block opacity-100">
                <FuturaLiteWorkspace 
                  profile={profile} 
                  onUpdateProfile={handleUpdateProfile} 
                  setActiveTab={setActiveTab} 
                />
              </div>
            )}

            {/* MEMBERSHIP PLANS */}
            {activeTab === 'pro' && (
              <div className="w-full transition-all duration-150 block opacity-100">
                <MembershipPlans profile={profile} onUpdateProfile={handleUpdateProfile} />
              </div>
            )}

            {/* PROFILE */}
            {activeTab === 'profile' && (
              <div className="w-full transition-all duration-150 block opacity-100">
                <Profile profile={profile} setActiveTab={setActiveTab} />
              </div>
            )}

            {/* SUPPORT & HELP */}
            {activeTab === 'support' && (
              <div className="w-full transition-all duration-150 block opacity-100">
                <SupportHub profile={profile} />
              </div>
            )}

            {/* Operaciones y Ventas */}


            {/* OPERATIONS HUB — Unified Sales & Admin Console */}
            {(activeTab === 'sales_agent' || activeTab === 'admin') && (
              <div className="w-full transition-all duration-150 block opacity-100">
                {(isMaster || hasSalesAccess) ? (
                  <OperationsHub
                    profile={profile}
                    onUpdateProfile={handleUpdateProfile}
                    learnedProtocols={learnedProtocols}
                    evolution={neuralEvolution}
                  />
                ) : (
                  <div className="max-w-2xl mx-auto py-16 px-6 text-center space-y-6 glass-panel rounded-3xl border border-red-500/20 bg-red-500/5 my-8">
                    <Lock className="w-10 h-10 text-red-400 mx-auto" />
                    <h3 className="text-xl font-bold text-white font-display">Acceso Restringido</h3>
                    <p className="text-xs text-slate-400">Solo administradores y agentes autorizados.</p>
                    <button onClick={() => setActiveTab('dashboard')} className="px-6 py-2.5 bg-white/10 text-white text-xs font-mono font-bold rounded-xl border border-white/10 cursor-pointer">Volver al Inicio</button>
                  </div>
                )}
              </div>
            )}

          </React.Suspense>
        </div>
      </main>





      {/* SPE PHASE DETAIL MODAL (Viewport root) */}
      <AnimatePresence>
        {selectedPhase && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-black/85 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setSelectedPhase(null)} 
              className="absolute inset-0 bg-black/40" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 15 }} 
              className="relative w-full max-w-lg bg-surface-800 border border-white/10 shadow-2xl rounded-2xl md:rounded-[2rem] p-6 md:p-8 space-y-6 text-left overflow-y-auto max-h-[90vh] z-10"
            >
               <button 
                 onClick={() => setSelectedPhase(null)}
                 className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors cursor-pointer w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/5"
               >
                 <X className="w-4 h-4" />
               </button>

               <div className="flex items-center gap-4 pr-6">
                 <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center border border-white/10 shadow-md shrink-0", selectedPhase.color)}>
                   <selectedPhase.icon className="w-6 h-6" />
                 </div>
                 <div>
                    <h2 className="text-lg md:text-xl font-display font-bold text-white tracking-tight leading-tight">{selectedPhase.title}</h2>
                    <p className="text-[9px] font-black text-brand-primary uppercase tracking-[0.3em] mt-0.5">Fase SPE: {selectedPhase.name}</p>
                 </div>
               </div>
               
               <div className="space-y-4">
                 <p className="text-slate-300 leading-relaxed text-xs md:text-sm">
                   {selectedPhase.longDesc}
                 </p>
                 
                 <div className="space-y-2 pt-1">
                   <h4 className="text-[10px] font-black text-white/50 uppercase tracking-widest font-mono">Protocolos de Ejecución</h4>
                   <ul className="space-y-2">
                      {selectedPhase.points.map((point: string, i: number) => (
                        <li key={i} className="flex gap-2.5 items-start">
                          <div className="w-4 h-4 rounded-full bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center mt-0.5 shrink-0">
                            <CheckCircle className="w-2.5 h-2.5 text-brand-primary" />
                          </div>
                          <p className="text-xs text-slate-400 font-sans leading-relaxed">{point}</p>
                        </li>
                      ))}
                   </ul>
                 </div>
               </div>

               <div className="pt-2">
                 <button 
                   onClick={() => setSelectedPhase(null)}
                   className="w-full py-3 bg-white/5 border border-white/10 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-white/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
                 >
                   Entendido
                 </button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <PwaInstallPromptModal />
    </div>
  );
}
