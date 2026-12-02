/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, query, where, onSnapshot, serverTimestamp, updateDoc, doc, deleteDoc, getDocs } from 'firebase/firestore';
import { 
  Plus, 
  Image as ImageIcon, 
  Briefcase, 
  FileText, 
  Loader2, 
  CheckCircle, 
  Upload, 
  X, 
  Camera, 
  Palette, 
  Edit3, 
  Trash2, 
  Bot, 
  Sparkles,
  ArrowRight,
  Download,
  Layers,
  Box,
  MessageSquare,
  Compass,
  Check,
  Eye,
  Copy,
  ExternalLink,
  BookOpen,
  Zap,
  Tag,
  Crown,
  RotateCcw,
  AlertTriangle
} from 'lucide-react';
import { ProjectContext, OperationType, UserProfile, BrandFlyer } from '../types';
import { CANONICAL_FUTURA_BRAND, CANONICAL_AURA_BRAND } from '../constants/canonicalBrand';
import { handleFirestoreError } from '../lib/firebaseUtils';
import { motion, AnimatePresence } from 'motion/react';
import { compressImage, safeDownloadImage } from '../lib/imageUtils';
import { cn } from '../lib/utils';
import FirstBrandRewardModal from './FirstBrandRewardModal';

export interface PresetFlyerIdea {
  id: string;
  category: string;
  badge: string;
  headline: string;
  subtext: string;
  prompt: string;
  format: '1:1' | '9:16' | '16:9';
  icon: string;
}

export const PRESET_FLAT_FLYER_IDEAS: PresetFlyerIdea[] = [
  {
    id: 'launch_50off',
    category: '🚀 Gran Apertura / Lanzamiento',
    badge: '🎉 GRAN APERTURA',
    headline: '¡50% DE DESCUENTO EN TU PRIMER PEDIDO!',
    subtext: 'Celebramos nuestra apertura con precios únicos por tiempo limitado. ¡Pide el tuyo hoy!',
    prompt: 'Flyer publicitario de gran apertura, celebración moderna, iluminación vibrante, composición limpia y comercial de alta conversión.',
    format: '1:1',
    icon: '🚀'
  },
  {
    id: 'promo_2x1',
    category: '⚡ Oferta Flash 2x1',
    badge: '⚡ SOLO POR HOY',
    headline: '¡2X1 EN TODOS NUESTROS PRODUCTOS SELECCIONADOS!',
    subtext: 'Lleva el doble y disfruta con quien quieras. Válido hasta agotar existencias.',
    prompt: 'Flyer de promoción 2x1 impactante con tipografía llamativa, fondo contrastante y estilo de publicidad de alto impacto.',
    format: '1:1',
    icon: '⚡'
  },
  {
    id: 'star_product',
    category: '💎 Producto Estrella / Menú',
    badge: '⭐ NUEVA EDICIÓN',
    headline: 'DESCUBRE LA MÁXIMA CALIDAD EN CADA DETALLE',
    subtext: 'Elaborado con los mejores estándares para darte una experiencia insuperable.',
    prompt: 'Fotografía comercial publicitaria de producto estrella, iluminación de estudio suave, lujo y sofisticación contemporánea.',
    format: '1:1',
    icon: '💎'
  },
  {
    id: 'weekend_special',
    category: '📅 Fin de Semana Especial',
    badge: '🌴 FIN DE SEMANA',
    headline: 'ESTE SÁBADO Y DOMINGO DISFRUTA AL MÁXIMO',
    subtext: 'El mejor ambiente, grandes promociones y atención de primera clase para ti y tu familia.',
    prompt: 'Flyer de fin de semana, ambiente alegre, cálido y acogedor con excelente iluminación publicitaria y mensaje claro.',
    format: '1:1',
    icon: '📅'
  },
  {
    id: 'save_combo',
    category: '🎁 Combo Ahorro Familiar',
    badge: '🎁 SUPER COMBO',
    headline: 'EL COMBO PERFECTO AL MEJOR PRECIO DEL MERCADO',
    subtext: 'Todo lo que necesitas en un solo paquete con envío directo y garantía total.',
    prompt: 'Flyer de combo promocional, estilo limpio y moderno con badges de ahorro y llamados a la acción claros.',
    format: '1:1',
    icon: '🎁'
  },
  {
    id: 'limited_stock',
    category: '⏳ Stock Limitado / Urgencia',
    badge: '⏳ ÚLTIMAS UNIDADES',
    headline: '¡QUEDAN POCAS UNIDADES DISPONIBLES!',
    subtext: 'No te quedes sin el tuyo. Haz tu pedido directo por WhatsApp antes de que se agote.',
    prompt: 'Flyer publicitario de urgencia comercial con acentos en colores llamativos, alta nitidez y estética elegante.',
    format: '9:16',
    icon: '⏳'
  },
  {
    id: 'artisan_natural',
    category: '🌿 100% Fresco y Artesanal',
    badge: '🌿 CALIDAD GARANTIZADA',
    headline: '100% NATURAL, FRESCO Y DIRECTO A TU PUERTA',
    subtext: 'Garantizamos frescura y excelencia en cada uno de nuestros pedidos.',
    prompt: 'Flyer publicitario estilo orgánico, natural, fondo limpio con luz de día y sensación de frescura insuperable.',
    format: '1:1',
    icon: '🌿'
  },
  {
    id: 'vip_exclusive',
    category: '👑 Experiencia VIP & Lujo',
    badge: '👑 EXCLUSIVO',
    headline: 'ELEVAMOS TU EXPERIENCIA AL SIGUIENTE NIVEL',
    subtext: 'Atención personalizada, acabados de primera y exclusividad garantizada.',
    prompt: 'Flyer de lujo minimalista, tonos oscuros elegantes con acentos dorados y estética de alta gama.',
    format: '1:1',
    icon: '👑'
  }
];

const starterBrand: ProjectContext = CANONICAL_FUTURA_BRAND;

interface ProjectManagerProps {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onNavigateToStudio?: (mode: 'logos' | 'flyers' | 'products', brandId: string, logoUrl?: string, flyerData?: Partial<BrandFlyer>, initialPrompt?: string) => void;
  onNavigateToCopys?: (brand: ProjectContext) => void;
  onNavigateToAdvisory?: (brand: ProjectContext) => void;
  onNavigateToEngine?: () => void;
  setActiveTab?: (tab: string) => void;
}

export default function ProjectManager({ 
  profile, 
  onUpdateProfile, 
  onNavigateToStudio,
  onNavigateToCopys,
  onNavigateToAdvisory,
  onNavigateToEngine,
  setActiveTab
}: ProjectManagerProps) {
  const [projects, setProjects] = useState<ProjectContext[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(() => {
    return localStorage.getItem('selectedBrandVaultId') || null;
  });
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [project, setProject] = useState<ProjectContext | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [rewardBrandName, setRewardBrandName] = useState('Mi Marca');
  const [activeSubTab, setActiveSubTab] = useState<'brand' | 'user'>('brand');
  const [brandVaultSection, setBrandVaultSection] = useState<'overview' | 'flyers' | 'mockups' | 'ideas' | 'whatsapp'>('overview');
  
  // Filtros de Vista para Bóveda: Aprobados vs Papelera (Descartados)
  const [logoVaultView, setLogoVaultView] = useState<'approved' | 'trash'>('approved');
  const [flyerVaultView, setFlyerVaultView] = useState<'approved' | 'trash'>('approved');

  // WhatsApp Cloud Sync Omnicanal
  const [whatsappQuery, setWhatsappQuery] = useState(profile?.phone || auth.currentUser?.email || '');
  const [whatsappCreations, setWhatsappCreations] = useState<Array<{ id: string; url: string; concept: string; createdAt: string }>>([]);
  const [isSyncingWhatsapp, setIsSyncingWhatsapp] = useState(false);
  const [whatsappUserData, setWhatsappUserData] = useState<any>(null);

  const handleSyncWhatsApp = async (q?: string) => {
    const target = (q || whatsappQuery || auth.currentUser?.email || profile?.phone || '').trim();
    if (!target) return;
    setIsSyncingWhatsapp(true);
    try {
      const res = await fetch(`/api/whatsapp/user-profile?query=${encodeURIComponent(target)}`);
      if (res.ok) {
        const data = await res.json();
        if (data?.user) {
          setWhatsappUserData(data.user);
          setWhatsappCreations(data.user.creations || []);
        }
      }
    } catch (err) {
      console.warn("Error syncing WhatsApp profile:", err);
    } finally {
      setIsSyncingWhatsapp(false);
    }
  };

  const handleImportWhatsAppCreationToBrand = async (item: { url: string; concept: string }) => {
    const targetBrandId = project?.id || selectedProjectId;
    if (!targetBrandId) {
      alert("Por favor selecciona una marca activa en la parte superior para importar este diseño.");
      return;
    }
    const newFlyer: BrandFlyer = {
      id: `wa_${Date.now()}`,
      imageUrl: item.url,
      headline: item.concept || 'Diseño importado de WhatsApp',
      subtext: 'Generado vía WhatsApp Oficial FUTURA (+58 422-0596313)',
      prompt: item.concept || '',
      createdAt: new Date().toISOString()
    };
    const updatedFlyers = [newFlyer, ...(savedFlyers || [])];
    setSavedFlyers(updatedFlyers);

    try {
      await updateDoc(doc(db, 'projects', targetBrandId), {
        savedFlyers: updatedFlyers,
        updatedAt: serverTimestamp()
      });
      alert(`¡Diseño importado con éxito a los flyers de "${name || 'tu marca'}"!`);
    } catch (err: any) {
      console.error("Error importando flyer de WhatsApp:", err);
      alert("No se pudo guardar en Firestore: " + err.message);
    }
  };

  // Form state for Brand
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [instagram, setInstagram] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#8b5cf6');
  const [secondaryColor, setSecondaryColor] = useState('#06b6d4');
  const [tone, setTone] = useState('Profesional y Persuasivo');
  const [logos, setLogos] = useState<string[]>([]);
  const [discardedLogos, setDiscardedLogos] = useState<string[]>([]);
  const [trainingMaterial, setTrainingMaterial] = useState<string[]>([]);
  const [savedFlyers, setSavedFlyers] = useState<BrandFlyer[]>([]);
  const [discardedFlyers, setDiscardedFlyers] = useState<BrandFlyer[]>([]);
  const [legalRif, setLegalRif] = useState('');
  
  // Form state for User Profile
  const [profileName, setProfileName] = useState(profile?.name || '');
  const [profileBio, setProfileBio] = useState(profile?.bio || '');
  const [profilePhilosophy, setProfilePhilosophy] = useState(profile?.philosophy || '');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modo Propietario: Restablecimiento y limpieza de bóveda
  const [showResetModal, setShowResetModal] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const isMasterOwner = auth.currentUser?.email?.toLowerCase() === 'heczaroficial@gmail.com';

  useEffect(() => {
    setProfileName(profile?.name || '');
    setProfileBio(profile?.bio || '');
    setProfilePhilosophy(profile?.philosophy || '');
  }, [profile]);

  useEffect(() => {
    if (selectedProjectId) {
      localStorage.setItem('selectedBrandVaultId', selectedProjectId);
    }
  }, [selectedProjectId]);

  // Prevent loading locks / short-circuit loading status
  useEffect(() => {
    const timer = setTimeout(() => {
      if (loading) {
        console.warn('[Brand Vault] Firestore synchronization timed out - loading fallback to prevent UI freeze');
        setLoading(false);
        if (!project || projects.length === 0) {
          setProjects([starterBrand]);
          setProject(starterBrand);
          setName(starterBrand.name);
          setDescription(starterBrand.description);
          setLegalRif(starterBrand.legalRif || '');
        }
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [loading, project, projects]);

  useEffect(() => {
    let safetyTimer = setTimeout(() => {
      setLoading(false);
    }, 600);

    if (!auth.currentUser) {
      setProjects([starterBrand]);
      const currentId = 'default_vault_brand';
      setSelectedProjectId(currentId);
      setProject(starterBrand);
      setName(starterBrand.name);
      setDescription(starterBrand.description);
      setLegalRif(starterBrand.legalRif || '');
      setLogos(starterBrand.logos || []);
      setDiscardedLogos(starterBrand.discardedLogos || []);
      setTrainingMaterial(starterBrand.trainingMaterial || []);
      setSavedFlyers(starterBrand.savedFlyers || []);
      setDiscardedFlyers(starterBrand.discardedFlyers || []);
      
      const timer = setTimeout(() => {
        setLoading(false);
      }, 300);
      return () => {
        clearTimeout(timer);
        clearTimeout(safetyTimer);
      };
    }

    const q = query(
      collection(db, 'projects'),
      where('ownerId', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      clearTimeout(safetyTimer);
      const isOwner = auth.currentUser?.email?.toLowerCase() === 'heczaroficial@gmail.com';

      if (snapshot.empty) {
        setLoading(false);
        setProjects([]);
        setSelectedProjectId('');
        setProject(null);
        setName('');
        setDescription('');
        setInstagram('');
        setLegalRif('');
        setLogos([]);
        setDiscardedLogos([]);
        setSavedFlyers([]);
        setDiscardedFlyers([]);
        setTrainingMaterial([]);
        return;
      }

      let projs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ProjectContext));
      const seedKey = `futura_initial_seed_done_${auth.currentUser?.uid}`;
      const hasSeeded = localStorage.getItem(seedKey);

      // Seed only once on very first launch if DB is completely empty and never initialized
      if (isOwner && snapshot.empty && !hasSeeded) {
        localStorage.setItem(seedKey, 'true');
        addDoc(collection(db, 'projects'), {
          ...CANONICAL_FUTURA_BRAND,
          ownerId: auth.currentUser!.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }).catch(console.error);
        addDoc(collection(db, 'projects'), {
          ...CANONICAL_AURA_BRAND,
          ownerId: auth.currentUser!.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }).catch(console.error);
        projs = [CANONICAL_FUTURA_BRAND, CANONICAL_AURA_BRAND];
      }

      setProjects(projs);

      let currentId = selectedProjectId;
      if (!currentId || !projs.some(p => p.id === currentId)) {
        currentId = projs[0].id!;
        setSelectedProjectId(currentId);
      }

      const p = projs.find(pr => pr.id === currentId) || projs[0];
      setProject(p);
      setName(p.name);
      setDescription(p.description);
      setInstagram(p.instagram || p.brandGuidelines?.instagram || '');
      setLegalRif(p.legalRif || '');
      setPrimaryColor(p.brandGuidelines?.primaryColor || '#8b5cf6');
      setSecondaryColor(p.brandGuidelines?.secondaryColor || '#06b6d4');
      setTone(p.brandGuidelines?.tone || 'Profesional y Persuasivo');
      setLogos(p.logos || []);
      setDiscardedLogos(p.discardedLogos || []);
      setTrainingMaterial(p.trainingMaterial || []);
      setSavedFlyers(p.savedFlyers || []);
      setDiscardedFlyers(p.discardedFlyers || []);
      setLoading(false);
      setErrorMsg(null);
    }, (error) => {
      console.error('[Brand Vault] Snapshot subscription error:', error);
      setErrorMsg('Error de sincronización con Firestore.');
      setLoading(false);
      clearTimeout(safetyTimer);
    });

    return () => {
      unsubscribe();
      clearTimeout(safetyTimer);
    };
  }, [auth.currentUser, selectedProjectId]);

  const handleAddNewBrand = async () => {
    if (!auth.currentUser) return;
    setIsSubmitting(true);
    setSaveStatus('saving');
    try {
      const defaultProject = {
        name: 'Nueva Marca ' + (projects.length + 1),
        description: 'Misión: Conectar con audiencias con alto valor.\nVisión: Ser líderes indiscutibles del nicho.\nValores: Autenticidad, Calidad, Innovación.\nTono: Cercano e Instructivo',
        legalRif: '',
        logos: [],
        trainingMaterial: [],
        savedFlyers: [],
        methodology: 'SPE',
        brandGuidelines: {
          primaryColor: '#8b5cf6',
          secondaryColor: '#06b6d4',
          tone: 'Profesional y Persuasivo',
          instagram: ''
        },
        ownerId: auth.currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, 'projects'), defaultProject);
      setSelectedProjectId(docRef.id);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
      setRewardBrandName(defaultProject.name);
      setShowRewardModal(true);
    } catch (err) {
      console.error('Error adding new brand:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBrand = async (projId: string) => {
    try {
      setDeletingId(null);
      const remaining = projects.filter(p => p.id !== projId);
      setProjects(remaining);
      if (selectedProjectId === projId) {
        if (remaining.length > 0) {
          const nextP = remaining[0];
          setSelectedProjectId(nextP.id!);
          setProject(nextP);
          setName(nextP.name || '');
          setDescription(nextP.description || '');
          setInstagram(nextP.instagram || nextP.brandGuidelines?.instagram || '');
          setLegalRif(nextP.legalRif || '');
          setLogos(nextP.logos || []);
          setDiscardedLogos(nextP.discardedLogos || []);
          setSavedFlyers(nextP.savedFlyers || []);
          setDiscardedFlyers(nextP.discardedFlyers || []);
          setTrainingMaterial(nextP.trainingMaterial || []);
        } else {
          setSelectedProjectId('');
          setProject(null);
          setName('');
          setDescription('');
          setInstagram('');
          setLegalRif('');
          setLogos([]);
          setDiscardedLogos([]);
          setSavedFlyers([]);
          setDiscardedFlyers([]);
          setTrainingMaterial([]);
        }
      }

      if (localStorage.getItem('selectedBrandVaultId') === projId) {
        localStorage.removeItem('selectedBrandVaultId');
      }
      if (localStorage.getItem('futura_selected_brand_id') === projId) {
        localStorage.removeItem('futura_selected_brand_id');
      }

      if (auth.currentUser && !projId.startsWith('default_') && !projId.startsWith('starter_') && !projId.startsWith('local_')) {
        await deleteDoc(doc(db, 'projects', projId));
      }
    } catch (err) {
      console.error('Error deleting brand project:', err);
    }
  };

  const handleClearAllBrands = async () => {
    if (!auth.currentUser) return;
    try {
      setIsResetting(true);
      setErrorMsg(null);

      const qProjects = query(collection(db, 'projects'), where('ownerId', '==', auth.currentUser.uid));
      const snapProjects = await getDocs(qProjects);
      const deleteProjPromises = snapProjects.docs.map(d => deleteDoc(doc(db, 'projects', d.id)));
      await Promise.all(deleteProjPromises);

      try {
        const qAssets = query(collection(db, 'saved_assets'), where('userId', '==', auth.currentUser.uid));
        const snapAssets = await getDocs(qAssets);
        await Promise.all(snapAssets.docs.map(d => deleteDoc(doc(db, 'saved_assets', d.id))));
      } catch (assetErr) {
        console.warn('[Brand Vault] Limpieza de activos opcional:', assetErr);
      }

      localStorage.removeItem('selectedBrandVaultId');
      localStorage.removeItem('futura_active_advisory_context');
      localStorage.removeItem('futura_selected_brand_id');
      try {
        Object.keys(localStorage).forEach(key => {
          if (key.startsWith('futura_creative_dna_') || key.startsWith('selectedBrandVaultId') || key.startsWith('futura_initial_seed_done_')) {
            localStorage.removeItem(key);
          }
        });
      } catch {}

      setProjects([]);
      setSelectedProjectId('');
      setProject(null);
      setName('');
      setDescription('');
      setInstagram('');
      setLegalRif('');
      setLogos([]);
      setDiscardedLogos([]);
      setSavedFlyers([]);
      setDiscardedFlyers([]);
      setTrainingMaterial([]);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err: any) {
      console.error('[Brand Vault] Error al vaciar bóveda:', err);
      setErrorMsg('Error al vaciar la bóveda: ' + (err?.message || 'intente de nuevo'));
    } finally {
      setIsResetting(false);
    }
  };

  const handleResetVaultForFutura = async () => {
    if (!auth.currentUser) return;
    try {
      setIsResetting(true);
      setErrorMsg(null);

      // 1. Obtener y eliminar todas las marcas de prueba del usuario en Firestore
      const qProjects = query(collection(db, 'projects'), where('ownerId', '==', auth.currentUser.uid));
      const snapProjects = await getDocs(qProjects);
      const deleteProjPromises = snapProjects.docs.map(d => deleteDoc(doc(db, 'projects', d.id)));
      await Promise.all(deleteProjPromises);

      // 2. Eliminar cualquier activo previo en saved_assets
      try {
        const qAssets = query(collection(db, 'saved_assets'), where('userId', '==', auth.currentUser.uid));
        const snapAssets = await getDocs(qAssets);
        await Promise.all(snapAssets.docs.map(d => deleteDoc(doc(db, 'saved_assets', d.id))));
      } catch (assetErr) {
        console.warn('[Brand Vault] Limpieza de activos opcional:', assetErr);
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
        legalRif: 'V-24829302-7',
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
        ownerId: auth.currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'projects'), futuraBrand);
      setSelectedProjectId(docRef.id);
      setShowResetModal(false);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 4000);
    } catch (err: any) {
      console.error('[Brand Vault] Error resetting for Futura:', err);
      setErrorMsg('Error al restablecer la bóveda: ' + (err?.message || 'intente de nuevo'));
    } finally {
      setIsResetting(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, target: 'logos' | 'training') => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setSaveStatus('saving');
    setErrorMsg(null);
    
    const filePromises = Array.from(files).map(file => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64String = reader.result as string;
          try {
            const compressed = await compressImage(base64String, target === 'logos' ? 400 : 700, 0.85);
            resolve(compressed);
          } catch (err) {
            console.error('Error compressing image:', err);
            resolve('');
          }
        };
        reader.readAsDataURL(file);
      });
    });

    const results = (await Promise.all(filePromises)).filter(r => r !== '');
    if (results.length === 0) {
      setSaveStatus('idle');
      return;
    }
    
    let updatedLogos = [...logos];
    let updatedTraining = [...trainingMaterial];

    if (target === 'logos') {
      updatedLogos = [...logos, ...results].slice(0, 8);
      setLogos(updatedLogos);
    } else {
      updatedTraining = [...trainingMaterial, ...results].slice(0, 12);
      setTrainingMaterial(updatedTraining);
    }

    if (project?.id === 'futura_brand_vault' || project?.id === 'default_vault_brand') {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
      return;
    }

    if (auth.currentUser && project?.id) {
      try {
        const docRef = doc(db, 'projects', project.id);
        await updateDoc(docRef, {
          logos: updatedLogos,
          trainingMaterial: updatedTraining,
          updatedAt: serverTimestamp()
        });
        setSaveStatus('saved');
      } catch (err: any) {
        console.error('Autosaving uploaded files failed:', err);
        setErrorMsg('Error al guardar imágenes en Firestore: ' + (err?.message || err));
        setSaveStatus('idle');
        return;
      }
    } else {
      setSaveStatus('saved');
    }

    setTimeout(() => setSaveStatus('idle'), 2000);
  };

  const removeFile = async (index: number, target: 'logos' | 'training') => {
    let updatedLogos = [...logos];
    let updatedTraining = [...trainingMaterial];

    if (target === 'logos') {
      updatedLogos = logos.filter((_, i) => i !== index);
      setLogos(updatedLogos);
    } else {
      updatedTraining = trainingMaterial.filter((_, i) => i !== index);
      setTrainingMaterial(updatedTraining);
    }

    if (project?.id === 'futura_brand_vault' || project?.id === 'default_vault_brand') {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
      return;
    }

    if (auth.currentUser && project?.id) {
      try {
        setSaveStatus('saving');
        const docRef = doc(db, 'projects', project.id);
        await updateDoc(docRef, {
          logos: updatedLogos,
          trainingMaterial: updatedTraining,
          updatedAt: serverTimestamp()
        });
        setSaveStatus('saved');
      } catch (err) {
        console.error('Autosaving removed file failed:', err);
        setSaveStatus('idle');
      }
      setTimeout(() => setSaveStatus('idle'), 2000);
    }
  };

  // Acciones de Papelera para Logotipos
  const handleMoveLogoToTrash = async (index: number) => {
    const itemToTrash = logos[index];
    if (!itemToTrash) return;

    const updatedLogos = logos.filter((_, i) => i !== index);
    const updatedTrash = [itemToTrash, ...discardedLogos];

    setLogos(updatedLogos);
    setDiscardedLogos(updatedTrash);

    if (auth.currentUser && project?.id && project.id !== 'default_vault_brand') {
      try {
        await updateDoc(doc(db, 'projects', project.id), {
          logos: updatedLogos,
          discardedLogos: updatedTrash,
          updatedAt: serverTimestamp()
        });
      } catch (err) {
        console.error('Error moving logo to trash:', err);
      }
    }
  };

  const handleRestoreLogo = async (index: number) => {
    const itemToRestore = discardedLogos[index];
    if (!itemToRestore) return;

    const updatedTrash = discardedLogos.filter((_, i) => i !== index);
    const updatedLogos = [...logos, itemToRestore];

    setDiscardedLogos(updatedTrash);
    setLogos(updatedLogos);

    if (auth.currentUser && project?.id && project.id !== 'default_vault_brand') {
      try {
        await updateDoc(doc(db, 'projects', project.id), {
          logos: updatedLogos,
          discardedLogos: updatedTrash,
          updatedAt: serverTimestamp()
        });
      } catch (err) {
        console.error('Error restoring logo:', err);
      }
    }
  };

  const handlePermanentDeleteLogo = async (index: number) => {
    const updatedTrash = discardedLogos.filter((_, i) => i !== index);
    setDiscardedLogos(updatedTrash);

    if (auth.currentUser && project?.id && project.id !== 'default_vault_brand') {
      try {
        await updateDoc(doc(db, 'projects', project.id), {
          discardedLogos: updatedTrash,
          updatedAt: serverTimestamp()
        });
      } catch (err) {
        console.error('Error permanently deleting logo:', err);
      }
    }
  };

  const handleEmptyLogoTrash = async () => {
    setDiscardedLogos([]);
    if (auth.currentUser && project?.id && project.id !== 'default_vault_brand') {
      try {
        await updateDoc(doc(db, 'projects', project.id), {
          discardedLogos: [],
          updatedAt: serverTimestamp()
        });
      } catch (err) {
        console.error('Error emptying logo trash:', err);
      }
    }
  };

  // Acciones de Papelera para Flyers
  const handleMoveFlyerToTrash = async (flyerId: string) => {
    const flyerToTrash = savedFlyers.find(f => f.id === flyerId);
    if (!flyerToTrash) return;

    const updatedSaved = savedFlyers.filter(f => f.id !== flyerId);
    const updatedTrash = [flyerToTrash, ...discardedFlyers];

    setSavedFlyers(updatedSaved);
    setDiscardedFlyers(updatedTrash);

    if (auth.currentUser && project?.id && project.id !== 'default_vault_brand') {
      try {
        await updateDoc(doc(db, 'projects', project.id), {
          savedFlyers: updatedSaved,
          discardedFlyers: updatedTrash,
          updatedAt: serverTimestamp()
        });
      } catch (err) {
        console.error('Error moving flyer to trash:', err);
      }
    }
  };

  const handleRestoreFlyer = async (flyerId: string) => {
    const flyerToRestore = discardedFlyers.find(f => f.id === flyerId);
    if (!flyerToRestore) return;

    const updatedTrash = discardedFlyers.filter(f => f.id !== flyerId);
    const updatedSaved = [...savedFlyers, flyerToRestore];

    setDiscardedFlyers(updatedTrash);
    setSavedFlyers(updatedSaved);

    if (auth.currentUser && project?.id && project.id !== 'default_vault_brand') {
      try {
        await updateDoc(doc(db, 'projects', project.id), {
          savedFlyers: updatedSaved,
          discardedFlyers: updatedTrash,
          updatedAt: serverTimestamp()
        });
      } catch (err) {
        console.error('Error restoring flyer:', err);
      }
    }
  };

  const handlePermanentDeleteFlyer = async (flyerId: string) => {
    const updatedTrash = discardedFlyers.filter(f => f.id !== flyerId);
    setDiscardedFlyers(updatedTrash);

    if (auth.currentUser && project?.id && project.id !== 'default_vault_brand') {
      try {
        await updateDoc(doc(db, 'projects', project.id), {
          discardedFlyers: updatedTrash,
          updatedAt: serverTimestamp()
        });
      } catch (err) {
        console.error('Error permanently deleting flyer:', err);
      }
    }
  };

  const handleEmptyFlyerTrash = async () => {
    setDiscardedFlyers([]);
    if (auth.currentUser && project?.id && project.id !== 'default_vault_brand') {
      try {
        await updateDoc(doc(db, 'projects', project.id), {
          discardedFlyers: [],
          updatedAt: serverTimestamp()
        });
      } catch (err) {
        console.error('Error emptying flyer trash:', err);
      }
    }
  };

  const handleDeleteSavedFlyer = async (flyerId: string) => {
    handleMoveFlyerToTrash(flyerId);
  };

  const handleDownloadFlyer = (flyer: BrandFlyer, index: number) => {
    const filename = (name || 'flyer').toLowerCase().replace(/\s+/g, '_') + '_flyer_' + (index + 1) + '.jpg';
    safeDownloadImage(flyer.imageUrl, filename);
  };

  const handleDownloadLogo = (logoSrc: string, index: number) => {
    const filename = String(name || 'marca').toLowerCase().replace(/\s+/g, '_') + '_logo_' + (index + 1) + '.png';
    safeDownloadImage(logoSrc, filename);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (project?.id === 'futura_brand_vault' || project?.id === 'default_vault_brand') {
      try {
        await new Promise(resolve => setTimeout(resolve, 600));
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 3000);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (!auth.currentUser) {
      setIsSubmitting(false);
      return;
    }

    try {
      const cleanInstagram = instagram.trim() ? (instagram.trim().startsWith('@') ? instagram.trim() : '@' + instagram.trim()) : '';
      const cleanLegalRif = legalRif.trim().toUpperCase();
      const projectData = {
        name,
        description,
        instagram: cleanInstagram,
        legalRif: cleanLegalRif,
        brandGuidelines: {
          primaryColor,
          secondaryColor,
          tone,
          instagram: cleanInstagram
        },
        logos,
        discardedLogos,
        trainingMaterial,
        savedFlyers,
        discardedFlyers,
        methodology: 'SPE',
        ownerId: auth.currentUser.uid,
        updatedAt: serverTimestamp(),
      } as any;

      if (project?.id) {
        await updateDoc(doc(db, 'projects', project.id), projectData);
      } else {
        projectData.createdAt = serverTimestamp();
        await addDoc(collection(db, 'projects'), projectData);
      }
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      handleFirestoreError(error, project?.id ? OperationType.UPDATE : OperationType.CREATE, 'projects');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      name: profileName,
      bio: profileBio,
      philosophy: profilePhilosophy
    });
  };

  if (loading && !project) {
    return (
      <div className="space-y-8 max-w-5xl mx-auto animate-pulse">
        <div className="flex items-center gap-4 p-1.5 bg-white/5 rounded-2xl border border-white/10 w-fit">
          <div className="w-32 h-10 bg-white/5 rounded-xl" />
          <div className="w-32 h-10 bg-white/5 rounded-xl" />
        </div>
        <div className="glass-panel p-12 rounded-[3.5rem] bg-white/5 border-white/5 h-[400px]" />
      </div>
    );
  }

  const activeLogoForActions = logos && logos.length > 0 ? logos[0] : undefined;

  return (
    <div className="space-y-8 max-w-5xl mx-auto text-left">
      {/* Sub-Tab Navigation */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2 p-1.5 bg-white/5 rounded-2xl border border-white/10">
          <button 
            type="button"
            onClick={() => setActiveSubTab('brand')}
            className={cn(
              "px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2",
              activeSubTab === 'brand' ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/20" : "text-slate-400 hover:text-white"
            )}
          >
            <Briefcase className="w-4 h-4" />
            <span>Bóveda de Marcas</span>
          </button>
          <button 
            type="button"
            onClick={() => setActiveSubTab('user')}
            className={cn(
              "px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2",
              activeSubTab === 'user' ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/20" : "text-slate-400 hover:text-white"
            )}
          >
            <Palette className="w-4 h-4" />
            <span>Configuración Personal</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setRewardBrandName(project?.name || 'Tu Marca');
              setShowRewardModal(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold flex items-center gap-2 cursor-pointer transition-all shadow-sm shadow-amber-500/10"
          >
            <Crown className="w-4 h-4 text-amber-400" />
            <span>🎁 Recompensas & Afiliados SPE</span>
          </button>

          {saveStatus === 'saved' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-xs font-mono font-bold text-emerald-400"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Marca Sincronizada</span>
            </motion.div>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeSubTab === 'brand' ? (
          <motion.div 
            key="brand-vault"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            {/* Compact Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-white/5">
              <div>
                <h2 className="text-xl md:text-2xl font-display font-black text-white flex items-center gap-2.5">
                  <span>Bóveda de Marcas</span>
                  <span className="text-[10px] font-mono text-brand-primary bg-brand-primary/10 px-2.5 py-0.5 rounded-full border border-brand-primary/25 font-bold uppercase tracking-wider">
                    {projects.length} {projects.length === 1 ? 'Marca' : 'Marcas'}
                  </span>
                </h2>
                <p className="text-slate-400 text-xs mt-0.5">
                  Administra tus identidades corporativas, logotipos y lanza producciones con 1 clic.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {projects.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm("¿Seguro que deseas vaciar todas las marcas de tu bóveda? Esta acción eliminará los registros de prueba y dejará tu espacio 100% limpio.")) {
                        handleClearAllBrands();
                      }
                    }}
                    className="py-2 px-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                    title="Vaciar todas las marcas y dejar la bóveda completamente limpia"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Vaciar Bóveda</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleAddNewBrand}
                  className="py-2 px-3.5 bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-black rounded-xl text-xs font-mono flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-md shadow-brand-primary/20 shrink-0 self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Nueva Marca</span>
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 font-bold tracking-wide flex items-center justify-between">
                <span>{errorMsg}</span>
                <button onClick={() => setErrorMsg(null)} className="px-2 text-[10px] uppercase underline cursor-pointer">Descartar</button>
              </div>
            )}

            {projects.length === 0 ? (
              <div className="p-8 sm:p-12 text-center bg-[#0b0c14] border border-white/10 rounded-2xl space-y-4 my-4">
                <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 border border-brand-primary/30 flex items-center justify-center text-brand-primary mx-auto shadow-lg shadow-brand-primary/10">
                  <Briefcase className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-white font-display font-black text-lg">Bóveda Limpia</h3>
                  <p className="text-slate-400 text-xs max-w-md mx-auto leading-relaxed">
                    No tienes marcas registradas actualmente. Tu cuenta está limpia y lista para usar.
                    Puedes iniciar tu identidad comercial directamente con FUTURA o registrar una marca aquí.
                  </p>
                </div>
                <div className="pt-2 flex items-center justify-center gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={handleAddNewBrand}
                    className="py-2.5 px-5 bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-mono font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-brand-primary/25 cursor-pointer active:scale-95 flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[3]" />
                    <span>Registrar Marca</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateToStudio?.('logos', '', undefined, undefined, 'Hola Futura, quiero crear una marca nueva')}
                    className="py-2.5 px-5 bg-white/10 hover:bg-white/20 text-white font-mono font-bold text-xs uppercase tracking-wider rounded-xl transition-all border border-white/10 cursor-pointer active:scale-95 flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Iniciar en Futura Hub</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Selector de Marcas Compacto (Barra Horizontal / Grid Compacto) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span className="font-bold flex items-center gap-1.5 text-slate-300">
                  <Layers className="w-3.5 h-3.5 text-brand-primary" />
                  <span>Seleccionar Marca Activa:</span>
                </span>
                <span className="text-[10px] text-slate-500">Haz clic para activar</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {projects.map((proj) => {
                  const isSelected = selectedProjectId === proj.id;
                  const isDeleting = deletingId === proj.id;
                  const brandLogo = proj.logos && proj.logos.length > 0 ? proj.logos[0] : null;
                  return (
                    <div
                      key={proj.id}
                      onClick={() => !isDeleting && setSelectedProjectId(proj.id)}
                      className={cn(
                        "p-2.5 rounded-xl border text-left transition-all relative group flex items-center gap-2.5 cursor-pointer overflow-hidden min-h-[58px]",
                        isSelected 
                          ? "bg-brand-primary/15 border-brand-primary shadow-md ring-1 ring-brand-primary/40 text-white" 
                          : "bg-[#0c0d14] border-white/10 hover:border-white/20 hover:bg-[#121420] text-slate-300"
                      )}
                    >
                      <div className="w-8 h-8 rounded-lg bg-black/60 border border-white/10 flex items-center justify-center p-1 shrink-0 overflow-hidden">
                        {brandLogo ? (
                          <img src={brandLogo} className="w-full h-full object-contain" alt="Logo" />
                        ) : (
                          <span className="font-mono font-black text-brand-primary text-xs uppercase">
                            {proj.name ? proj.name[0] : 'M'}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className={cn(
                            "font-bold text-xs truncate leading-snug",
                            isSelected ? "text-brand-primary" : "text-white"
                          )}>
                            {proj.name || 'Sin nombre'}
                          </h4>
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-brand-primary shrink-0" />
                          )}
                        </div>
                        <p className="text-[10px] font-mono text-slate-400 truncate">
                          {proj.logos?.length || 0}L · {proj.savedFlyers?.length || 0}F
                        </p>
                      </div>

                      {/* Delete Trigger (Accesible) */}
                      <div 
                        className="absolute right-1.5 top-1.5 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity z-10"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isDeleting ? (
                          <div className="flex items-center gap-1 bg-black/90 p-1 rounded-md border border-white/10">
                            <button
                              type="button"
                              onClick={() => handleDeleteBrand(proj.id)}
                              className="px-1.5 py-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-[8px] font-mono font-bold"
                            >
                              Sí
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingId(null)}
                              className="px-1.5 py-0.5 bg-white/10 text-slate-300 rounded text-[8px] font-mono"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDeletingId(proj.id)}
                            className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-white/5 transition-colors"
                            title="Eliminar Marca"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Compact Add Brand Button */}
                <button
                  type="button"
                  onClick={handleAddNewBrand}
                  className="p-2.5 rounded-xl border border-dashed border-white/15 hover:border-brand-primary/50 bg-white/[0.02] hover:bg-brand-primary/5 transition-all flex items-center justify-center gap-2 text-center cursor-pointer min-h-[58px] group text-slate-400 hover:text-brand-primary"
                >
                  <Plus className="w-4 h-4 transition-transform group-hover:scale-110" />
                  <span className="font-bold text-xs font-mono uppercase tracking-wider">Nueva</span>
                </button>
              </div>
            </div>

            {/* MAIN BRAND WORKSPACE (Elegante y Compacto) */}
            <div className="bg-[#0b0c14] border border-white/10 rounded-2xl p-4 sm:p-6 space-y-6 shadow-xl relative overflow-hidden">
              <div className="absolute -top-32 -right-32 w-80 h-80 bg-brand-primary/5 rounded-full blur-[100px] pointer-events-none" />

              {/* Slim Brand Header & Action Chips */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-brand-primary/10 border border-brand-primary/30 flex items-center justify-center p-1.5 shrink-0 shadow-md">
                    {logos && logos.length > 0 ? (
                      <img src={logos[0]} alt="Brand Logo" className="w-full h-full object-contain" />
                    ) : (
                      <span className="font-mono font-black text-brand-primary text-base uppercase">{name ? name[0] : 'M'}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base sm:text-lg font-mono font-black text-white uppercase truncate">
                        {name || 'Nueva Marca'}
                      </h3>
                      {instagram && (
                        <span className="text-[11px] font-mono text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded-full border border-brand-primary/20">
                          {instagram}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 font-mono truncate">
                      {logos.length} {logos.length === 1 ? 'logo activo' : 'logos activos'} · {savedFlyers.length} {savedFlyers.length === 1 ? 'flyer guardado' : 'flyers guardados'}
                    </p>
                  </div>
                </div>

                {/* 4 Sleek Production Launcher Buttons */}
                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const brandNameClean = project?.name || name || 'Mi Marca';
                      const descClean = project?.description || description || 'Nuestros productos y servicios';
                      const msg = `Hola Futura, quiero diseñar un flyer publicitario de alto impacto para "${brandNameClean}". Propósito comercial: ${descClean}.`;
                      onNavigateToStudio?.('flyers', project?.id || selectedProjectId || '', activeLogoForActions, undefined, msg);
                    }}
                    className="py-2 px-3 rounded-xl bg-brand-primary/15 hover:bg-brand-primary text-brand-primary hover:text-surface-950 border border-brand-primary/30 text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Crear Flyer</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const brandNameClean = project?.name || name || 'Mi Marca';
                      const msg = `Hola Futura, quiero crear mockups comerciales realistas (empaques, bolsas kraft, camisetas y rótulos) para "${brandNameClean}".`;
                      onNavigateToStudio?.('products', project?.id || selectedProjectId || '', activeLogoForActions, undefined, msg);
                    }}
                    className="py-2 px-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500 text-cyan-300 hover:text-surface-950 border border-cyan-500/30 text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>Producto Personalizado</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigateToCopys?.(project || starterBrand)}
                    className="py-2 px-3 rounded-xl bg-purple-500/15 hover:bg-purple-500 text-purple-300 hover:text-white border border-purple-500/30 text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Copys</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const brandNameClean = project?.name || name || 'Mi Marca';
                      const descClean = project?.description || description || 'Identidad de marca';
                      const msg = `Hola Futura, quiero diseñar una nueva propuesta de logotipo e identidad para "${brandNameClean}". Rubro: ${descClean}.`;
                      onNavigateToStudio?.('logos', project?.id || selectedProjectId || '', undefined, undefined, msg);
                    }}
                    className="py-2 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-surface-950 border border-amber-500/30 text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                  >
                    <Palette className="w-3.5 h-3.5" />
                    <span>Nuevo Logo</span>
                  </button>
                </div>
              </div>

              {/* 📑 SECCIÓN SWITCHER (Identidad / Flyers / Producto Personalizado / Plantillas SPE) */}
              <div className="flex items-center gap-2 border-b border-white/10 pb-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => setBrandVaultSection('overview')}
                  className={cn(
                    "px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
                    brandVaultSection === 'overview'
                      ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20"
                      : "bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                  )}
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Identidad & Logos ({logos.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBrandVaultSection('flyers')}
                  className={cn(
                    "px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
                    brandVaultSection === 'flyers'
                      ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20"
                      : "bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                  )}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Flyers Guardados ({savedFlyers.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBrandVaultSection('mockups')}
                  className={cn(
                    "px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
                    brandVaultSection === 'mockups'
                      ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20"
                      : "bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                  )}
                >
                  <Box className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Producto Personalizado & Merch ({trainingMaterial.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBrandVaultSection('ideas')}
                  className={cn(
                    "px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
                    brandVaultSection === 'ideas'
                      ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20"
                      : "bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                  )}
                >
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Plantillas SPE ({PRESET_FLAT_FLYER_IDEAS.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setBrandVaultSection('whatsapp');
                    handleSyncWhatsApp();
                  }}
                  className={cn(
                    "px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
                    brandVaultSection === 'whatsapp'
                      ? "bg-emerald-500 text-black shadow-md shadow-emerald-500/20"
                      : "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 hover:text-white border border-emerald-500/30"
                  )}
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Nube WhatsApp ({whatsappCreations.length})</span>
                </button>
              </div>

              {/* 🌟 VISTA 1: IDENTIDAD, LOGOS Y CONFIGURACIÓN */}
              {brandVaultSection === 'overview' && (
                <div className="space-y-8 animate-fadeIn">
                  {/* LOGOS SECTION */}
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                          <ImageIcon className="w-4 h-4 text-brand-primary" />
                          <span>Identidad & Logotipos de la Marca</span>
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          {logoVaultView === 'approved'
                            ? `Logotipos oficiales aprobados (${logos.length}/8). Listos para usar en flyers y productos.`
                            : `Diseños descartados en papelera (${discardedLogos.length}). Puedes restaurarlos o eliminarlos definitivamente.`}
                        </p>
                      </div>

                      {/* Selector de Aprobados vs Papelera */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex bg-black/60 p-1 rounded-xl border border-white/10 gap-1 select-none">
                          <button
                            type="button"
                            onClick={() => setLogoVaultView('approved')}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
                              logoVaultView === 'approved'
                                ? "bg-brand-primary text-surface-950 font-black shadow-sm"
                                : "text-slate-400 hover:text-white"
                            )}
                          >
                            <span>⭐ Aprobados ({logos.length})</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setLogoVaultView('trash')}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
                              logoVaultView === 'trash'
                                ? "bg-rose-500/25 text-rose-300 border border-rose-500/40 font-black"
                                : "text-slate-400 hover:text-rose-300"
                            )}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Papelera ({discardedLogos.length})</span>
                          </button>
                        </div>

                        {logoVaultView === 'approved' ? (
                          <label className="py-2 px-3 bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-black rounded-xl text-xs font-mono flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md shadow-brand-primary/20 shrink-0">
                            <Upload className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>Subir Logo (PNG/SVG)</span>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'logos')} multiple />
                          </label>
                        ) : (
                          discardedLogos.length > 0 && (
                            <button
                              type="button"
                              onClick={handleEmptyLogoTrash}
                              className="py-1.5 px-3 bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/40 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Vaciar Papelera</span>
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    {/* VISTA DE LOGOTIPOS APROBADOS */}
                    {logoVaultView === 'approved' ? (
                      logos.length === 0 ? (
                        <div className="p-8 rounded-2xl border-2 border-dashed border-white/10 bg-black/30 text-center space-y-3">
                          <Upload className="w-10 h-10 text-slate-600 mx-auto" />
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-slate-300">Aún no has aprobado logotipos para esta marca</p>
                            <p className="text-xs text-slate-500 max-w-md mx-auto">
                              Sube el archivo de tu logo en PNG transparente, o ve al Estudio Creativo para generar 4 propuestas vectoriales.
                            </p>
                          </div>
                          <div className="flex justify-center gap-3 pt-2">
                            <label className="py-2.5 px-4 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-mono font-bold cursor-pointer transition-colors inline-flex items-center gap-2">
                              <Upload className="w-3.5 h-3.5" />
                              <span>Subir Archivo de Logo</span>
                              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'logos')} />
                            </label>
                            <button
                              type="button"
                              onClick={() => onNavigateToStudio?.('logos', project?.id || selectedProjectId || '')}
                              className="py-2.5 px-4 bg-brand-primary text-surface-950 rounded-xl text-xs font-mono font-black transition-all inline-flex items-center gap-2 cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Generar con IA</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                          {logos.map((src, i) => (
                            <div 
                              key={i} 
                              className="bg-[#121420] border border-white/10 hover:border-brand-primary/50 rounded-2xl p-3 flex flex-col justify-between shadow-lg transition-all space-y-3 group"
                            >
                              <div 
                                onClick={() => {
                                  const brandNameClean = project?.name || name || 'Mi Marca';
                                  const msg = `Generar flyer publicitario para ${brandNameClean} usando este logotipo oficial`;
                                  onNavigateToStudio?.('flyers', project?.id || selectedProjectId || '', src, undefined, msg);
                                }}
                                className="w-full aspect-square rounded-xl bg-black/60 border border-white/5 hover:border-brand-primary/40 flex items-center justify-center p-3 relative overflow-hidden cursor-pointer transition-all group/img"
                                title="Click para crear un flyer comercial con este logo oficial"
                              >
                                <img src={src} alt={'Logo ' + (i + 1)} className="w-full h-full object-contain filter drop-shadow-md group-hover/img:scale-105 transition-transform" />
                                <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-black/70 border border-white/10 text-[9px] font-mono text-slate-300">
                                  #{i + 1} {i === 0 ? '★ Principal' : ''}
                                </span>
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                                  <span className="text-[10.5px] font-mono font-bold text-white bg-brand-primary/90 px-2 py-1 rounded-lg shadow-lg flex items-center gap-1">
                                    <Sparkles className="w-3 h-3 text-surface-950" />
                                    Crear Flyer
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMoveLogoToTrash(i);
                                  }}
                                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white transition-all cursor-pointer opacity-0 group-hover:opacity-100 z-10"
                                  title="Descartar (Mover a la Papelera)"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="space-y-1.5 pt-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const brandNameClean = project?.name || name || 'Mi Marca';
                                    const msg = `Generar flyer publicitario para ${brandNameClean} usando este logotipo oficial`;
                                    onNavigateToStudio?.('flyers', project?.id || selectedProjectId || '', src, undefined, msg);
                                  }}
                                  className="w-full py-1.5 px-2 bg-brand-primary/20 hover:bg-brand-primary text-brand-primary hover:text-surface-950 rounded-lg text-[10.5px] font-mono font-bold transition-all flex items-center justify-center gap-1 cursor-pointer shadow-sm"
                                >
                                  <Sparkles className="w-3 h-3 shrink-0" />
                                  <span>Usar en Flyers 📢</span>
                                </button>

                                <div className="flex gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const brandNameClean = project?.name || name || 'Mi Marca';
                                      const msg = `Generar producto personalizado de producto para ${brandNameClean} con este logotipo`;
                                      onNavigateToStudio?.('products', project?.id || selectedProjectId || '', src, undefined, msg);
                                    }}
                                    className="flex-1 py-1.5 px-2 bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white rounded-lg text-[10px] font-mono transition-all flex items-center justify-center gap-1 cursor-pointer"
                                    title="Crear Mockup con este logo"
                                  >
                                    <Box className="w-3 h-3 text-cyan-400" />
                                    <span>Producto Personalizado</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleDownloadLogo(src, i)}
                                    className="p-1.5 bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white rounded-lg text-xs transition-colors cursor-pointer"
                                    title="Descargar Logo PNG"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}

                          {logos.length < 8 && (
                            <label className="aspect-square bg-white/[0.02] border-2 border-dashed border-white/10 hover:border-brand-primary/40 hover:bg-brand-primary/5 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-all text-slate-400 hover:text-brand-primary">
                              <Plus className="w-6 h-6" />
                              <span className="text-[10px] font-mono font-bold uppercase">Añadir Logo</span>
                              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'logos')} multiple />
                            </label>
                          )}
                        </div>
                      )
                    ) : (
                      /* VISTA DE PAPELERA / DESCARTADOS */
                      discardedLogos.length === 0 ? (
                        <div className="p-8 rounded-2xl border-2 border-dashed border-white/10 bg-black/30 text-center space-y-2">
                          <Trash2 className="w-10 h-10 text-slate-600 mx-auto" />
                          <p className="text-sm font-bold text-slate-300">La papelera de logotipos está vacía</p>
                          <p className="text-xs text-slate-500">Los diseños que descartes en el estudio o en la bóveda se conservarán aquí.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-fadeIn">
                          {discardedLogos.map((src, i) => (
                            <div 
                              key={i} 
                              className="bg-[#10121a] border border-rose-500/20 rounded-2xl p-3 flex flex-col justify-between shadow-lg space-y-3"
                            >
                              <div className="w-full aspect-square rounded-xl bg-black/60 border border-white/5 flex items-center justify-center p-3 relative overflow-hidden opacity-75 hover:opacity-100 transition-opacity">
                                <img src={src} alt={'Logo Descartado ' + (i + 1)} className="w-full h-full object-contain filter grayscale hover:grayscale-0 transition-all" />
                                <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-rose-950/80 border border-rose-500/30 text-[9px] font-mono text-rose-300">
                                  Descartado #{i + 1}
                                </span>
                              </div>

                              <div className="flex gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => handleRestoreLogo(i)}
                                  className="flex-1 py-2 px-2 bg-emerald-500/15 hover:bg-emerald-500 text-emerald-300 hover:text-surface-950 border border-emerald-500/30 rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                                  title="Restaurar a Diseños Aprobados"
                                >
                                  <span>↩️ Restaurar</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handlePermanentDeleteLogo(i)}
                                  className="p-2 bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/30 rounded-xl text-xs transition-all cursor-pointer"
                                  title="Eliminar Definitivamente"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    )}
                  </div>

                  {/* FORM FIELDS */}
                  <form onSubmit={handleSubmit} className="space-y-8 pt-4 border-t border-white/10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                            <Briefcase className="w-3.5 h-3.5 text-brand-primary" />
                            <span>Nombre de la Marca</span>
                          </label>
                          <input 
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-black/50 border border-white/10 rounded-xl p-3.5 text-white font-bold focus:border-brand-primary/50 outline-none transition-colors text-sm"
                            placeholder="Ej: Terra Nostra, Lumina Spa..."
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center justify-between">
                            <span>Instagram del Negocio</span>
                            <span className="text-[10px] text-slate-500 font-mono font-normal">(se inserta en los flyers)</span>
                          </label>
                          <div className="relative flex items-center">
                            <span className="absolute left-4 font-mono font-bold text-brand-primary">@</span>
                            <input 
                              value={instagram.replace(/^@/, '')}
                              onChange={(e) => setInstagram(e.target.value.replace(/^@/, ''))}
                              className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-9 pr-4 text-white text-xs font-mono focus:border-brand-primary/50 outline-none transition-colors"
                              placeholder="tu_negocio"
                            />
                          </div>
                        </div>

                        {/* RIF Legal y Fiscal de Marca */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                              <span className="text-amber-400">🏛️</span>
                              <span>RIF Legal de la Marca</span>
                            </label>
                            {legalRif ? (
                              <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1 font-bold">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                                ESTAMPADO ACTIVO
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-500 font-mono font-normal">(opcional)</span>
                            )}
                          </div>
                          <div className="relative flex items-center">
                            <input 
                              value={legalRif}
                              onChange={(e) => setLegalRif(e.target.value.toUpperCase())}
                              className={cn(
                                "w-full bg-black/50 border rounded-xl py-3 px-3.5 text-white text-xs font-mono uppercase tracking-wider focus:outline-none transition-all placeholder:text-slate-600 placeholder:normal-case",
                                legalRif ? "border-amber-500/40 focus:border-amber-400" : "border-white/10 focus:border-brand-primary/50"
                              )}
                              placeholder="Ej: J-12345678-9 o V-24829302-X"
                            />
                            {legalRif && (
                              <span className="absolute right-3 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/25 text-[9px] font-mono font-bold text-amber-300 pointer-events-none">
                                RIF LEGAL
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400 font-mono leading-tight">
                            Estampado legal estandarizado y discreto (norma SENIAT) en la esquina inferior de todos los flyers de esta marca.
                          </p>
                        </div>

                        <div className="space-y-2.5">
                          <label className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                            <Palette className="w-3.5 h-3.5 text-brand-primary" />
                            <span>Paleta Cromática de la Marca</span>
                          </label>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center gap-3">
                              <input 
                                type="color" 
                                value={primaryColor} 
                                onChange={(e) => setPrimaryColor(e.target.value)}
                                className="w-8 h-8 rounded-lg border-0 cursor-pointer bg-transparent"
                              />
                              <div>
                                <span className="text-[10px] font-mono text-slate-400 block">Primario</span>
                                <span className="text-xs font-mono font-bold text-white uppercase">{primaryColor}</span>
                              </div>
                            </div>

                            <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center gap-3">
                              <input 
                                type="color" 
                                value={secondaryColor} 
                                onChange={(e) => setSecondaryColor(e.target.value)}
                                className="w-8 h-8 rounded-lg border-0 cursor-pointer bg-transparent"
                              />
                              <div>
                                <span className="text-[10px] font-mono text-slate-400 block">Secundario</span>
                                <span className="text-xs font-mono font-bold text-white uppercase">{secondaryColor}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                              <Bot className="w-3.5 h-3.5 text-brand-primary" />
                              <span>ADN Estratégico & Propuesta de Valor</span>
                            </label>
                            <button 
                              type="button" 
                              onClick={() => {
                                setDescription("Misión: Proveer soluciones de alta calidad para nuestro nicho.\nVisión: Ser líderes reconocidos por innovación y servicio.\nValores: Excelencia, Integridad y Resultados.\nTono: Profesional, Cercano y Persuasivo.");
                              }}
                              className="text-[10px] font-mono text-brand-primary hover:underline cursor-pointer flex items-center gap-1"
                            >
                              <span>Plantilla SPE</span>
                            </button>
                          </div>
                          <textarea 
                            required
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={4}
                            className="w-full bg-black/50 border border-white/10 rounded-xl p-3.5 text-xs text-white focus:border-brand-primary/50 outline-none transition-colors resize-none leading-relaxed font-sans"
                            placeholder="Misión, visión, propuesta de valor y tono de la marca..."
                          />
                        </div>

                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                              <Camera className="w-3.5 h-3.5 text-brand-primary" />
                              <span>Material de Referencia & Productos ({trainingMaterial.length}/12)</span>
                            </label>
                            <label className="text-[10px] font-mono text-brand-primary hover:underline cursor-pointer">
                              <span>+ Añadir Fotos</span>
                              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'training')} multiple />
                            </label>
                          </div>

                          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                            {trainingMaterial.map((src, i) => (
                              <div key={i} className="aspect-square bg-surface-900 rounded-xl border border-white/10 relative group overflow-hidden shadow-md">
                                <img src={src} className="w-full h-full object-cover" alt={'Mood ' + (i + 1)} />
                                <button 
                                  type="button"
                                  onClick={() => removeFile(i, 'training')}
                                  className="absolute top-1 right-1 bg-rose-500 text-white rounded p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                >
                                  <X className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            ))}
                            {trainingMaterial.length < 12 && (
                              <label className="aspect-square bg-white/[0.02] border border-dashed border-white/15 hover:border-brand-primary/50 rounded-xl flex items-center justify-center cursor-pointer text-slate-500 hover:text-brand-primary transition-colors">
                                <Plus className="w-4 h-4" />
                                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'training')} multiple />
                              </label>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <p className="text-xs text-slate-400">
                        Los cambios se guardan y sincronizan automáticamente en el CRM y el Estudio Creativo.
                      </p>
                      <button 
                        type="submit"
                        disabled={isSubmitting || !name}
                        className="w-full sm:w-auto py-3.5 px-8 bg-brand-primary hover:bg-brand-primary/95 text-surface-950 font-black rounded-xl text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-brand-primary/20 transition-all cursor-pointer disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Guardando...</span>
                          </>
                        ) : (
                          <>
                            <Briefcase className="w-4 h-4" />
                            <span>Guardar Cambios de la Marca</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* 🌟 VISTA 2: FLYERS GUARDADOS Y RE-EDITABLES */}
              {brandVaultSection === 'flyers' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-base font-bold text-white font-mono flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-brand-primary" />
                        <span>Flyers Publicitarios de "{name}"</span>
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {flyerVaultView === 'approved'
                          ? `Tus piezas publicitarias aprobadas (${savedFlyers.length}). Puedes re-editarlas o descargarlas.`
                          : `Flyers descartados en papelera (${discardedFlyers.length}). Puedes restaurarlos a tus campañas o eliminarlos.`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex bg-black/60 p-1 rounded-xl border border-white/10 gap-1 select-none">
                        <button
                          type="button"
                          onClick={() => setFlyerVaultView('approved')}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
                            flyerVaultView === 'approved'
                              ? "bg-brand-primary text-surface-950 font-black shadow-sm"
                              : "text-slate-400 hover:text-white"
                          )}
                        >
                          <span>⭐ Aprobados ({savedFlyers.length})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFlyerVaultView('trash')}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
                            flyerVaultView === 'trash'
                              ? "bg-rose-500/25 text-rose-300 border border-rose-500/40 font-black"
                              : "text-slate-400 hover:text-rose-300"
                          )}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Papelera ({discardedFlyers.length})</span>
                        </button>
                      </div>

                      {flyerVaultView === 'approved' ? (
                        <button
                          type="button"
                          onClick={() => {
                            const brandNameClean = project?.name || name || 'Mi Marca';
                            const msg = `Hola Futura, quiero diseñar un flyer publicitario de alto impacto para "${brandNameClean}".`;
                            onNavigateToStudio?.('flyers', project?.id || selectedProjectId || '', activeLogoForActions, undefined, msg);
                          }}
                          className="py-2 px-3 bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-black rounded-xl text-xs font-mono flex items-center gap-2 cursor-pointer shadow-md shadow-brand-primary/20 shrink-0"
                        >
                          <Plus className="w-4 h-4 stroke-[3]" />
                          <span>Crear Nuevo Flyer</span>
                        </button>
                      ) : (
                        discardedFlyers.length > 0 && (
                          <button
                            type="button"
                            onClick={handleEmptyFlyerTrash}
                            className="py-1.5 px-3 bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/40 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Vaciar Papelera</span>
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {flyerVaultView === 'approved' ? (
                    savedFlyers.length === 0 ? (
                      <div className="p-12 rounded-3xl border-2 border-dashed border-white/10 bg-black/40 text-center space-y-4">
                        <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-2xl">
                          📢
                        </div>
                        <div className="space-y-1">
                          <h5 className="text-sm font-bold text-white">Aún no hay flyers aprobados en esta marca</h5>
                          <p className="text-xs text-slate-400 max-w-md mx-auto">
                            Genera tus piezas en el Estudio Creativo o escoge una plantilla del Banco de Ideas para empezar.
                          </p>
                        </div>
                        <div className="flex justify-center gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setBrandVaultSection('ideas')}
                            className="py-2.5 px-4 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer inline-flex items-center gap-2"
                          >
                            <Zap className="w-3.5 h-3.5 text-amber-400" />
                            <span>Ver Plantillas Preestablecidas</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const brandNameClean = project?.name || name || 'Mi Marca';
                              const msg = `Hola Futura, quiero diseñar un nuevo flyer publicitario para "${brandNameClean}" enfocado en captar clientes.`;
                              onNavigateToStudio?.('flyers', project?.id || selectedProjectId || '', activeLogoForActions, undefined, msg);
                            }}
                            className="py-2.5 px-4 bg-brand-primary text-surface-950 font-black rounded-xl text-xs font-mono transition-all cursor-pointer inline-flex items-center gap-2"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Diseñar Flyer con IA</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {savedFlyers.map((flyer, idx) => (
                          <div
                            key={flyer.id || idx}
                            className="bg-[#121420] border border-white/10 hover:border-brand-primary/50 rounded-2xl p-3.5 space-y-3 shadow-xl transition-all group flex flex-col justify-between"
                          >
                            <div className="space-y-2.5">
                              {/* Preview */}
                              <div className="w-full aspect-[4/5] rounded-xl bg-black/60 border border-white/5 relative overflow-hidden flex items-center justify-center group-hover:border-brand-primary/30 transition-colors">
                                <img src={flyer.imageUrl} alt={flyer.headline || 'Flyer'} className="w-full h-full object-cover" />
                                {flyer.format && (
                                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/75 border border-white/10 text-[9px] font-mono text-cyan-300 font-bold">
                                    {flyer.format}
                                  </span>
                                )}
                                {flyer.badge && (
                                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-brand-primary/90 text-surface-950 text-[9px] font-mono font-black max-w-[65%] truncate">
                                    {flyer.badge}
                                  </span>
                                )}
                              </div>

                              {/* Headline & Subtext info */}
                              <div>
                                <h5 className="text-xs font-bold text-white line-clamp-1 font-mono">
                                  {flyer.headline || 'Flyer Publicitario'}
                                </h5>
                                {flyer.subtext && (
                                  <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                                    {flyer.subtext}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="space-y-2 pt-2 border-t border-white/5">
                              <button
                                type="button"
                                onClick={() => {
                                  const brandNameClean = project?.name || name || 'Mi Marca';
                                  const msg = `Hola Futura, quiero generar un nuevo flyer publicitario para "${brandNameClean}" tomando como referencia visual, estética y composición este flyer guardado de mi Bóveda: "${flyer.headline || 'Campaña comercial'}".`;
                                  onNavigateToStudio?.('flyers', project?.id || selectedProjectId || '', flyer.imageUrl, flyer, msg);
                                }}
                                className="w-full py-2 px-3 bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-black rounded-xl text-xs font-mono transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-brand-primary/20"
                              >
                                <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
                                <span>⚡ Generar Flyer Similar en Hub</span>
                              </button>

                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleDownloadFlyer(flyer, idx)}
                                  className="flex-1 py-1.5 px-2 bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white rounded-lg text-[10px] font-mono transition-colors flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  <Download className="w-3 h-3" />
                                  <span>Descargar</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleMoveFlyerToTrash(flyer.id)}
                                  className="p-1.5 bg-rose-500/15 hover:bg-rose-500 text-rose-300 hover:text-white rounded-lg text-xs transition-colors cursor-pointer"
                                  title="Descartar (Mover a la Papelera)"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  ) : (
                    /* PAPELERA DE FLYERS */
                    discardedFlyers.length === 0 ? (
                      <div className="p-12 rounded-3xl border-2 border-dashed border-white/10 bg-black/40 text-center space-y-3">
                        <Trash2 className="w-10 h-10 text-slate-600 mx-auto" />
                        <h5 className="text-sm font-bold text-slate-300">La papelera de flyers está vacía</h5>
                        <p className="text-xs text-slate-500 max-w-md mx-auto">
                          Los flyers que descartes de tus campañas activas se guardarán aquí para que nunca los pierdas por accidente.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fadeIn">
                        {discardedFlyers.map((flyer, idx) => (
                          <div
                            key={flyer.id || idx}
                            className="bg-[#10121a] border border-rose-500/20 rounded-2xl p-3.5 space-y-3 shadow-xl flex flex-col justify-between"
                          >
                            <div className="space-y-2.5">
                              <div className="w-full aspect-[4/5] rounded-xl bg-black/60 border border-white/5 relative overflow-hidden flex items-center justify-center opacity-75 hover:opacity-100 transition-opacity">
                                <img src={flyer.imageUrl} alt={flyer.headline || 'Flyer Descartado'} className="w-full h-full object-cover filter grayscale hover:grayscale-0 transition-all" />
                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-rose-950/80 border border-rose-500/30 text-[9px] font-mono text-rose-300">
                                  Descartado
                                </span>
                              </div>
                              <div>
                                <h5 className="text-xs font-bold text-white line-clamp-1 font-mono">
                                  {flyer.headline || 'Flyer Descartado'}
                                </h5>
                              </div>
                            </div>

                            <div className="flex gap-2 pt-2 border-t border-white/5">
                              <button
                                type="button"
                                onClick={() => handleRestoreFlyer(flyer.id)}
                                className="flex-1 py-2 px-2 bg-emerald-500/15 hover:bg-emerald-500 text-emerald-300 hover:text-surface-950 border border-emerald-500/30 rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                                title="Restaurar a Flyers Aprobados"
                              >
                                <span>↩️ Restaurar</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePermanentDeleteFlyer(flyer.id)}
                                className="p-2 bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/30 rounded-xl text-xs transition-all cursor-pointer"
                                title="Eliminar Definitivamente"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  )}
                </div>
              )}

              {/* 🌟 VISTA 3: PRODUCTO PERSONALIZADO & MERCHANDISING CORPORATIVO */}
              {brandVaultSection === 'mockups' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-base font-bold text-white font-mono flex items-center gap-2">
                        <Box className="w-4 h-4 text-cyan-400" />
                        <span>Producto Personalizado & Merchandising de "{name}" ({trainingMaterial.length})</span>
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Renders 3D de tus artículos promocionales y productos corporativos. Conviértelos en flyers con 1 clic.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <label className="py-2.5 px-3.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-mono font-bold cursor-pointer transition-colors inline-flex items-center gap-1.5 shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Subir Foto</span>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'training')} multiple />
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          const brandNameClean = project?.name || name || 'Mi Marca';
                          const msg = `Hola Futura, quiero generar mockups comerciales de producto para "${brandNameClean}" con acabado fotorrealista.`;
                          onNavigateToStudio?.('products', project?.id || selectedProjectId || '', activeLogoForActions, undefined, msg);
                        }}
                        className="py-2.5 px-4 bg-cyan-500 hover:bg-cyan-400 text-surface-950 font-black rounded-xl text-xs font-mono flex items-center gap-1.5 cursor-pointer shadow-md shadow-cyan-500/20 shrink-0"
                      >
                        <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Generar Producto Personalizado</span>
                      </button>
                    </div>
                  </div>

                  {trainingMaterial.length === 0 ? (
                    <div className="p-12 rounded-3xl border-2 border-dashed border-white/10 bg-black/40 text-center space-y-4">
                      <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mx-auto text-2xl">
                        💎
                      </div>
                      <div className="space-y-1">
                        <h5 className="text-sm font-bold text-white">Aún no hay producto personalizado en esta marca</h5>
                        <p className="text-xs text-slate-400 max-w-md mx-auto">
                          Genera artículos promocionales de lujo (tazas, gorras, uniformes, cajas, botellas) con tu logo integrado.
                        </p>
                      </div>
                      <div className="flex justify-center gap-3 pt-2">
                        <label className="py-2.5 px-4 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-mono font-bold cursor-pointer transition-colors inline-flex items-center gap-2">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Subir Archivo de Producto</span>
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'training')} multiple />
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const brandNameClean = project?.name || name || 'Mi Marca';
                            const msg = `Hola Futura, quiero crear el primer mockup comercial de producto para mi marca "${brandNameClean}".`;
                            onNavigateToStudio?.('products', project?.id || selectedProjectId || '', activeLogoForActions, undefined, msg);
                          }}
                          className="py-2.5 px-4 bg-cyan-500 text-surface-950 font-black rounded-xl text-xs font-mono transition-all cursor-pointer inline-flex items-center gap-2"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Generar con IA</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {trainingMaterial.map((url, idx) => (
                        <div
                          key={idx}
                          className="bg-[#121420] border border-white/10 hover:border-cyan-500/50 rounded-2xl p-3.5 space-y-3 shadow-xl transition-all group flex flex-col justify-between"
                        >
                          <div className="space-y-2.5">
                            <div className="w-full aspect-[4/5] rounded-xl bg-black/60 border border-white/5 relative overflow-hidden flex items-center justify-center group-hover:border-cyan-500/30 transition-colors">
                              <img src={url} alt={`Mockup ${idx + 1}`} className="w-full h-full object-cover" />
                              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-cyan-500 text-surface-950 font-black text-[9px] font-mono uppercase shadow-md">
                                3D MERCH #{idx + 1}
                              </span>
                            </div>

                            <div>
                              <h5 className="text-xs font-bold text-white line-clamp-1 font-mono">
                                Artículo Promocional #{idx + 1}
                              </h5>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                Listo para crear publicidad comercial
                              </p>
                            </div>
                          </div>

                          <div className="space-y-2 pt-2 border-t border-white/5">
                            <button
                              type="button"
                              onClick={() => {
                                const brandNameClean = project?.name || name || 'Mi Marca';
                                const msg = `Hola Futura, quiero crear un flyer publicitario comercial para "${brandNameClean}" promocionando este producto personalizado de producto que tengo guardado en mi Bóveda.`;
                                onNavigateToStudio?.('flyers', project?.id || selectedProjectId || '', url, {
                                  imageUrl: url,
                                  headline: 'PRODUCTO DESTACADO',
                                  subtext: `Vive la experiencia oficial de nuestra marca · ${brandNameClean}`,
                                  badge: 'LANZAMIENTO'
                                }, msg);
                              }}
                              className="w-full py-2 px-3 bg-cyan-500 hover:bg-cyan-400 text-surface-950 font-black rounded-xl text-xs font-mono transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-cyan-500/20"
                            >
                              <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
                              <span>🚀 Convertir en Flyer en Hub</span>
                            </button>

                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleDownloadLogo(url, idx)}
                                className="flex-1 py-1.5 px-2 bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white rounded-lg text-[10px] font-mono transition-colors flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Download className="w-3 h-3" />
                                <span>Descargar</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFile(idx, 'training')}
                                className="p-1.5 bg-rose-500/15 hover:bg-rose-500 text-rose-300 hover:text-white rounded-lg text-xs transition-colors cursor-pointer"
                                title="Eliminar Mockup"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 🌟 VISTA 4: BANCO DE IDEAS Y PLANTILLAS PREESTABLECIDAS */}
              {brandVaultSection === 'ideas' && (
                <div className="space-y-6 animate-fadeIn">
                  <div>
                    <h4 className="text-base font-bold text-white font-mono flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-400" />
                      <span>Biblioteca de Ideas & Plantillas Preestablecidas</span>
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Selecciona una plantilla de alta conversión para crear el flyer de tu marca con 1 clic en el Estudio Creativo.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {PRESET_FLAT_FLYER_IDEAS.map((idea) => (
                      <div
                        key={idea.id}
                        className="bg-[#121420] border border-white/10 hover:border-amber-400/50 rounded-2xl p-4 flex flex-col justify-between space-y-4 shadow-xl transition-all group"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                              <span>{idea.icon}</span>
                              <span>{idea.category}</span>
                            </span>
                            <span className="text-[9px] font-mono bg-white/5 border border-white/10 px-2 py-0.5 rounded text-slate-400">
                              {idea.format}
                            </span>
                          </div>

                          <div className="p-3 rounded-xl bg-black/50 border border-white/5 space-y-1.5">
                            <span className="text-[9px] font-mono px-2 py-0.5 bg-brand-primary/20 text-brand-primary border border-brand-primary/30 rounded font-bold inline-block">
                              {idea.badge}
                            </span>
                            <h5 className="text-xs font-bold font-mono text-white leading-snug">
                              {idea.headline}
                            </h5>
                            <p className="text-[11px] text-slate-300 font-sans leading-relaxed">
                              {idea.subtext}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            onNavigateToStudio?.('flyers', project?.id || selectedProjectId || '', activeLogoForActions, {
                              headline: idea.headline,
                              subtext: idea.subtext,
                              badge: idea.badge,
                              prompt: idea.prompt,
                              format: idea.format
                            });
                          }}
                          className="w-full py-2.5 px-3 bg-amber-400 hover:bg-amber-300 text-surface-950 font-black rounded-xl text-xs font-mono transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-amber-400/20"
                        >
                          <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>🎨 Usar Plantilla en Estudio Creativo</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 🌟 VISTA 5: NUBE COMPARTIDA WHATSAPP ⇄ WEB */}
              {brandVaultSection === 'whatsapp' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-[#0d141e] to-black border border-emerald-500/30 shadow-xl">
                    <div className="space-y-1">
                      <h4 className="text-base font-bold text-white font-mono flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-emerald-400" />
                        <span>Nube Compartida Omnicanal WhatsApp ⇄ Web</span>
                      </h4>
                      <p className="text-xs text-slate-300">
                        Infraestructura simultánea: Cualquier flyer o diseño generado por tu cliente en WhatsApp oficial (+58 422-0596313) se almacena aquí en tiempo real.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href="https://wa.me/584220596313"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-black rounded-xl text-xs font-mono flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/20"
                      >
                        <span>Abrir WhatsApp Futura</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Barra de Búsqueda y Sincronización */}
                  <div className="p-4 rounded-xl bg-black/40 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex-1 flex items-center gap-2 w-full">
                      <span className="text-xs font-mono text-slate-400 shrink-0">Teléfono o Correo del Cliente:</span>
                      <input
                        value={whatsappQuery}
                        onChange={(e) => setWhatsappQuery(e.target.value)}
                        placeholder="Ej: 04121234567 o correo@gmail.com"
                        className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono outline-none focus:border-emerald-500/50"
                        onKeyDown={(e) => e.key === 'Enter' && handleSyncWhatsApp()}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSyncWhatsApp()}
                      disabled={isSyncingWhatsapp}
                      className="w-full sm:w-auto px-5 py-2 bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-black border border-emerald-500/40 rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isSyncingWhatsapp ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Sincronizando...</span>
                        </>
                      ) : (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Sincronizar Producción</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Galería de Diseños de WhatsApp */}
                  {whatsappCreations.length === 0 ? (
                    <div className="p-12 rounded-3xl border-2 border-dashed border-white/10 bg-black/40 text-center space-y-3">
                      <MessageSquare className="w-12 h-12 text-slate-600 mx-auto" />
                      <h5 className="text-sm font-bold text-slate-300">No hay diseños de WhatsApp sincronizados todavía</h5>
                      <p className="text-xs text-slate-400 max-w-md mx-auto">
                        Ingresa el número de teléfono o correo de tu cliente arriba y presiona "Sincronizar Producción", o crea un diseño chateando con el WhatsApp oficial (+58 422-0596313).
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {whatsappCreations.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          className="bg-[#121420] border border-emerald-500/20 rounded-2xl p-4 flex flex-col justify-between space-y-3 shadow-xl hover:border-emerald-500/50 transition-all group"
                        >
                          <div className="space-y-2.5">
                            <div className="w-full aspect-[4/5] rounded-xl bg-black/60 border border-white/5 relative overflow-hidden flex items-center justify-center">
                              <img
                                src={item.url}
                                alt={item.concept || 'Diseño WhatsApp'}
                                className="w-full h-full object-cover group-hover:scale-102 transition-transform"
                              />
                              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-emerald-950/90 border border-emerald-500/40 text-[9px] font-mono font-bold text-emerald-300 flex items-center gap-1">
                                <span>💬 WhatsApp</span>
                              </span>
                            </div>
                            <div>
                              <h5 className="text-xs font-bold text-white font-mono line-clamp-2">
                                {item.concept || 'Campaña WhatsApp'}
                              </h5>
                              <span className="text-[10px] font-mono text-slate-400">
                                {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Reciente'}
                              </span>
                            </div>
                          </div>

                          <div className="space-y-2 pt-2 border-t border-white/5">
                            <button
                              type="button"
                              onClick={async () => {
                                await handleImportWhatsAppCreationToBrand(item);
                              }}
                              className="w-full py-2 px-3 bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-black font-bold rounded-xl text-xs font-mono transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>📥 Importar a esta Marca</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => safeDownloadImage(item.url, `${(name || 'whatsapp').toLowerCase()}-flyer-${idx + 1}.png`)}
                              className="w-full py-1.5 px-3 bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white rounded-lg text-[10.5px] font-mono transition-colors flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Descargar HD</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
              </>
            )}
          </motion.div>
        ) : (
          <motion.div 
            key="user-profile"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-white border border-white/10">
                <Camera className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-display font-bold text-white">Personalidad del Liderazgo</h2>
                <p className="text-slate-400 text-xs md:text-sm">Configura tu perfil de usuario para que el Asesor de FUTURA entienda tu voz.</p>
              </div>
            </div>

            <div className="bg-[#0b0c14] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-mono font-bold text-white uppercase tracking-wider">Tu Nombre o Alias</label>
                  <input 
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-xl p-3.5 text-white font-bold focus:border-brand-primary/50 outline-none transition-colors text-sm"
                    placeholder="Tu nombre..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono font-bold text-white uppercase tracking-wider">Bio / Rol Profesional</label>
                  <input 
                    value={profileBio}
                    onChange={(e) => setProfileBio(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-xl p-3.5 text-white text-xs focus:border-brand-primary/50 outline-none transition-colors"
                    placeholder="Ej: Director Creativo / Emprendedor..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono font-bold text-white uppercase tracking-wider">Filosofía de Trabajo</label>
                  <textarea 
                    value={profilePhilosophy}
                    onChange={(e) => setProfilePhilosophy(e.target.value)}
                    rows={3}
                    className="w-full bg-black/50 border border-white/10 rounded-xl p-3.5 text-xs text-white focus:border-brand-primary/50 outline-none transition-colors resize-none leading-relaxed"
                    placeholder="Principios que guían tu negocio..."
                  />
                </div>

                <button 
                  type="submit"
                  className="py-3 px-6 bg-brand-primary hover:bg-brand-primary/95 text-surface-950 font-black rounded-xl text-xs font-mono uppercase tracking-wider transition-all cursor-pointer"
                >
                  Actualizar Perfil
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>



      {/* Modal de Recompensas de Diseño & Afiliados SPE */}
      <FirstBrandRewardModal
        isOpen={showRewardModal}
        onClose={() => setShowRewardModal(false)}
        brandName={rewardBrandName}
        onNavigateToAffiliates={() => setActiveTab && setActiveTab('sales_agent')}
        onNavigateToCreateBrand={() => handleAddNewBrand()}
        referralCode={profile?.id?.slice(0, 8)}
      />
    </div>
  );
}
