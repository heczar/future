import { vectorizeImageToSvg, downloadSvgFile } from '../lib/svgVectorizer';
import { recordUserFeedback } from '../services/adaptiveLearningService';
import { applyPromptModifier } from '../services/masterPromptEngine';
import FuturaGeminiStudio from './FuturaGeminiStudio';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Image as ImageIcon, 
  Sparkles, 
  Loader2, 
  Save, 
  Edit3, 
  Square, 
  Type, 
  Trash2, 
  Copy, 
  ArrowUp, 
  ArrowDown, 
  Upload, 
  Check, 
  X, 
  Briefcase,
  Layers,
  ChevronRight,
  Maximize2,
  Info,
  Download,
  Palette,
  Building2,
  Plus,
  FileText,
  Coins,
  Crown,
  Search,
  RefreshCw,
  FolderArchive,
  RotateCcw,
  Box,
  Package,
  Zap,
  Bot,
  Share2,
  ArrowRight
} from 'lucide-react';
import BrandBriefingChatModal from './BrandBriefingChatModal';
import FuturaChatPanel from './FuturaChatPanel';
import { isPlaceholderBrand, isDesignFeedbackOrInstruction } from '../services/brandBriefingHubService';
import FirstBrandRewardModal from './FirstBrandRewardModal';
import { GenerationProgressWithTips } from './GenerationProgressWithTips';
import { shareLogosComparisonOnWhatsApp } from '../utils/shareLogosOnWhatsApp';
import { exportBrandKitPdf } from '../services/brandKitPdfExporter';
import { isDemoAccount, stampDemoWatermarkOnCanvas, applyDemoWatermarkToUrl, DEMO_WATERMARK_TEXT } from '../utils/watermarkEngine';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { fabric } from 'fabric';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { compressImage } from '../lib/imageUtils';
import { generateCreativeImage, generateAdvancedDynamicSVG, generateSocialCopy } from '../services/geminiService';
import { generateBrandKitFromSelectedLogo } from '../lib/brandKitGenerator';
import { assertHasQuota, trackActionConsumption, getUserConsumption, RENDER_PRICING } from '../services/consumptionTracker';
import { MOCKUP_CATEGORIES } from '../constants/mockupCatalog';
import { correctBrandNameSpelling, correctSentenceSpelling, sanitizeBrandName } from '../utils/brandSpellCorrector';
import { getNicheVisualEnvironment } from '../utils/nicheDetector';
import { getProvenNichePresets, TOP_NICHE_SELECTOR_OPTIONS } from '../services/nicheBackgroundLibrary';
import { splitFlyerCopyNaturally, generateCompellingCopyOptions, CompellingFlyerCopy } from '../services/creativeCopyOptimizer';
import StudioBrandSelector from './StudioBrandSelector';
import CreditBalancePanel from './CreditBalancePanel';
import { distillBrandIntent, DistilledBrandDNA, getNicheMarketingKit } from '../services/brandBriefingHubService';
import { 
  getFlyerCreativeStylesForNiche, 
  FLYER_COLOR_PRESETS, 
  extractColorsFromLogoOrBrand, 
  buildCreativeFlyerBackgroundPrompt 
} from '../services/flyerBackgroundEngine';
import { 
  CALIBRATED_MOCKUP_TEMPLATES, 
  renderPreCalibratedMockup, 
  MockupTemplate, 
  MockupFinish,
  isTemplateAccessibleByPlan
} from '../services/mockupTemplateEngine';
import EmailComposerModal from './EmailComposerModal';
import { interpretBrandIntent, loadActiveBrandCreativeDna, saveBrandCreativeDna, evaluateAdvisoryRelevance, BrandCreativeDna } from '../services/brandIntelligenceService';
import { ProjectContext, UserProfile } from '../types';

interface CreativeStudioProps {
  profile: UserProfile;
  projectsList: ProjectContext[];
  onUpdateProfile: (p: any) => void;
  setActiveTab: (tab: string) => void;
  initialPrompt?: string;
  onPromptConsumed?: () => void;
  initialGenerationType?: 'logos' | 'flyers' | 'products';
  initialBrandId?: string;
  initialLogoUrl?: string;
  initialFlyerData?: Partial<BrandFlyer>;
  onToggleSidebar?: () => void;
  onOpenAuth?: (isRegister?: boolean) => void;
}

export default function CreativeStudio({
  profile,
  projectsList,
  onUpdateProfile,
  setActiveTab,
  initialPrompt,
  onPromptConsumed,
  initialGenerationType,
  initialBrandId,
  initialLogoUrl,
  initialFlyerData,
  onToggleSidebar,
  onOpenAuth
}: CreativeStudioProps) {
  return (
    <FuturaGeminiStudio
      profile={profile}
      projectsList={projectsList}
      onUpdateProfile={onUpdateProfile}
      setActiveTab={setActiveTab}
      initialPrompt={initialPrompt}
      onPromptConsumed={onPromptConsumed}
      initialGenerationType={initialGenerationType}
      initialBrandId={initialBrandId}
      initialLogoUrl={initialLogoUrl}
      initialFlyerData={initialFlyerData}
      onToggleSidebar={onToggleSidebar}
      onOpenAuth={onOpenAuth}
    />
  );

  const userEmail = (auth.currentUser?.email || profile?.email || '').toLowerCase().trim();
  const isMaster = userEmail === 'heczaroficial@gmail.com' || Boolean(profile?.roles?.includes('Administrador Principal'));
  const isDemo = !isMaster && isDemoAccount(profile, userEmail);
  const credits = isMaster ? 999999 : (profile?.credits !== undefined ? profile.credits : 4);
  const capacity = RENDER_PRICING.calculateCapacity(credits);
  const imagesUsed = profile?.apiConsumption?.monthlyImagesUsed ?? 0;
  const imagesLimit = isMaster 
    ? 999999 
    : (profile?.apiConsumption?.monthlyImagesLimit ?? (profile?.isPremium ? 100 : 3));
  const imagesRemaining = isMaster ? 'Ilimitados' : Math.max(0, imagesLimit - imagesUsed);

  // Tab & Generation Type Selection
  const [generationType, setGenerationType] = useState<'logos' | 'flyers' | 'products' | 'copys'>('logos');
  const [selectedBrandId, setSelectedBrandId] = useState<string>(initialBrandId || '');

  // Database Sync Settings (Solo sincroniza si hay una marca real seleccionada, nunca fuerza projectsList[0] en modo Nueva Marca)
  const activeBrand = (selectedBrandId && selectedBrandId !== 'new_brand')
    ? (projectsList.find(p => p.id === selectedBrandId) || null)
    : null;

  // Tab-specific Reference Image Upload State (isolated so they never bleed into each other)
  const [logoReferenceImage, setLogoReferenceImage] = useState<string | null>(null);
  const [flyerReferenceImage, setFlyerReferenceImage] = useState<string | null>(null);
  const [productReferenceImage, setProductReferenceImage] = useState<string | null>(null);

  // Active brand logo (either generated in-session, uploaded, or loaded from Firestore)
  const [customUploadedLogo, setCustomUploadedLogo] = useState<string | null>(null);

  // Auto watermark state
  const [applyLogo, setApplyLogo] = useState(true);
  const [logoPosition, setLogoPosition] = useState<'auto' | 'center-product' | 'profile-left' | 'profile-right' | 'chest-left' | 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right' | 'center-watermark'>('auto');
  const [logoOpacity, setLogoOpacity] = useState(1.0);
  const [logoSizePercent, setLogoSizePercent] = useState(18);
  const [logoOffsetX, setLogoOffsetX] = useState(0);
  const [logoOffsetY, setLogoOffsetY] = useState(0);
  const [logoPerspectiveMode, setLogoPerspectiveMode] = useState<'auto' | 'flat' | 'fuga-left' | 'fuga-right' | 'cylinder' | 'tilted-up' | 'tilted-down'>('auto');
  const [logoPerspectiveTilt, setLogoPerspectiveTilt] = useState<number>(0);
  const [logoRotation, setLogoRotation] = useState<number>(0);
  const [logoShearY, setLogoShearY] = useState<number>(0);
  const [logoWidthCompression, setLogoWidthCompression] = useState<number>(100);

  // Standardized Calibrated Mockup Templates state
  const [selectedMockupTemplate, setSelectedMockupTemplate] = useState<MockupTemplate>(CALIBRATED_MOCKUP_TEMPLATES[0]);
  const [selectedMockupFinish, setSelectedMockupFinish] = useState<MockupFinish>(CALIBRATED_MOCKUP_TEMPLATES[0].defaultFinish);
  const [mockupCategoryFilter, setMockupCategoryFilter] = useState<'all' | 'packaging' | 'apparel' | 'merch'>('all');

  // Flyer Typography & Commercial Headline Overlay states
  const [applyFlyerText, setApplyFlyerText] = useState(true);
  const [flyerHeadline, setFlyerHeadline] = useState('');
  const [flyerSubtext, setFlyerSubtext] = useState('');
  const [flyerBadge, setFlyerBadge] = useState('');
  const [showFlyerBadge, setShowFlyerBadge] = useState(true);
  const [flyerInstagram, setFlyerInstagram] = useState('');
  const [flyerTextStyle, setFlyerTextStyle] = useState<'gold' | 'white' | 'neon' | 'badge' | 'luxury_serif' | 'modern_glass' | 'bold_impact' | 'event_neon' | 'minimal_clean'>('modern_glass');
  const [flyerTextPosition, setFlyerTextPosition] = useState<'split' | 'top' | 'bottom' | 'card_bottom' | 'card_top' | 'center'>('card_bottom');
  const [flyerLogoColorMode, setFlyerLogoColorMode] = useState<'auto' | 'original' | 'white' | 'gold' | 'glass-pill'>('auto');
  const [flyerBadgeBgColor, setFlyerBadgeBgColor] = useState<string>('#06B6D4');
  const [flyerBadgeTextColor, setFlyerBadgeTextColor] = useState<string>('#090D16');
  const [flyerHeadlineColor, setFlyerHeadlineColor] = useState<string>('#FFFFFF');
  const [flyerSubtextColor, setFlyerSubtextColor] = useState<string>('#CBD5E1');

  // Output State
  const [rawImageResult, setRawImageResult] = useState<string | null>(null);
  const [generatedResult, setGeneratedResult] = useState<string | null>(null);
  const [resultsByMode, setResultsByMode] = useState<Record<'logos' | 'flyers' | 'products' | 'copys', string | null>>({
    logos: null,
    flyers: null,
    products: null,
    copys: null
  });
  const [rawResultsByMode, setRawResultsByMode] = useState<Record<'logos' | 'flyers' | 'products' | 'copys', string | null>>({
    logos: null,
    flyers: null,
    products: null,
    copys: null
  });
  const [logoVariations, setLogoVariations] = useState<Array<{ id: string; name: string; imageUrl: string }>>([]);
  const [initialProposals, setInitialProposals] = useState<Array<{ id: string; name: string; imageUrl: string }>>([]);
  const [isBrandKitActive, setIsBrandKitActive] = useState<boolean>(false);
  const [isGeneratingLockups, setIsGeneratingLockups] = useState<boolean>(false);
  const [selectedVariationId, setSelectedVariationId] = useState<string>('vertical_white');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSendingToBrand, setIsSendingToBrand] = useState(false);
  const [showBrandSelector, setShowBrandSelector] = useState(false);
  const [showFirstBrandReward, setShowFirstBrandReward] = useState(false);
  const [rewardBrandName, setRewardBrandName] = useState('Mi Marca');
  const [correctionPrompt, setCorrectionPrompt] = useState('');
  const [isApplyingCorrection, setIsApplyingCorrection] = useState(false);
  const [studioInstructionIndex, setStudioInstructionIndex] = useState(0);
  const [isInstructionPaused, setIsInstructionPaused] = useState(false);

  // Auto-rotación de instrucciones de uso de la página en el lienzo vacío (Requerimiento de Usuario)
  useEffect(() => {
    if (isInstructionPaused || generatedResult) return;
    const t = setInterval(() => {
      setStudioInstructionIndex(prev => (prev + 1) % 4);
    }, 4800);
    return () => clearInterval(t);
  }, [isInstructionPaused, generatedResult]);

  // Form State - Logos
  const [logoDescription, setLogoDescription] = useState('');
  const [logoBrandName, setLogoBrandName] = useState('');
  const [briefingFeedback, setBriefingFeedback] = useState<DistilledBrandDNA | null>(null);
  const [showBriefingChat, setShowBriefingChat] = useState(false);
  const [selectedLogoStyle, setSelectedLogoStyle] = useState('Simétrico y Geométrico de Lujo');
  const [selectedLogoColorPalette, setSelectedLogoColorPalette] = useState<string | null>(null);
  const [customColor1, setCustomColor1] = useState('#F43F5E');
  const [customColor2, setCustomColor2] = useState('#FBBF24');
  const [customColor3, setCustomColor3] = useState('#FFFFFF');
  const [selectedCustomColors, setSelectedCustomColors] = useState<{ hex: string; name: string }[]>([]);
  const [paletteCategoryFilter, setPaletteCategoryFilter] = useState('all');

  // Form State - Flyers
  const [flyerPrompt, setFlyerPrompt] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('1:1');
  const [selectedFlyerStyle, setSelectedFlyerStyle] = useState('Moderno e Impactante (Negocios)');

  // Form State - Products & Mockup Engine
  const [productPrompt, setProductPrompt] = useState('Una taza de café de cerámica prémium en acabado mate sobre un pedestal circular de estudio con iluminación de catálogo 8k');
  const [selectedProductStyle, setSelectedProductStyle] = useState('Estudio Fotográfico Premium');
  const [selectedMockupCategory, setSelectedMockupCategory] = useState<string>('merchandising');
  const [selectedMockupId, setSelectedMockupId] = useState<string | null>('ceramic-mug');
  const [mockupSearchQuery, setMockupSearchQuery] = useState<string>('');
  const [printFinish, setPrintFinish] = useState<'auto' | 'dtg' | 'gloss' | 'foil_gold' | 'emboss' | 'matte'>('auto');

  // Brand Creation States (post-generation)
  const [isCreatingNewBrand, setIsCreatingNewBrand] = useState(false);
  const [newBrandName, setNewBrandName] = useState('');
  const [lastGenerationFeedback, setLastGenerationFeedback] = useState<{ message: string; remainingCredits: string | number; timestamp: number } | null>(null);
  const [alternativeBatchCount, setAlternativeBatchCount] = useState(1);
  const [sessionGallery, setSessionGallery] = useState<{ id: string; url: string; title: string; type: string; timestamp: number }[]>(() => {
    try {
      const saved = localStorage.getItem('futura_session_gallery');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [trashGallery, setTrashGallery] = useState<{ id: string; url: string; title: string; type: string; timestamp: number }[]>(() => {
    try {
      const saved = localStorage.getItem('futura_trash_gallery');
      if (!saved) return [];
      const items = JSON.parse(saved);
      // TTL de 7 días: eliminar items viejos automáticamente
      const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
      return items.filter((i: any) => i.timestamp > sevenDaysAgo);
    } catch {
      return [];
    }
  });
  const [showVaultDrawer, setShowVaultDrawer] = useState(false);
  const [vaultActiveTab, setVaultActiveTab] = useState<'active' | 'trash'>('active');
  const [activeRetouchAccordion, setActiveRetouchAccordion] = useState<'text' | 'ai' | 'brand' | 'logo' | null>(null);
  const [showAdvancedManualTools, setShowAdvancedManualTools] = useState(false);
  const [showFullHistory, setShowFullHistory] = useState(false);
  const [showQuotaModal, setShowQuotaModal] = useState(false);
  const [showCreditDetailsModal, setShowCreditDetailsModal] = useState(false);
  const [quotaModalReason, setQuotaModalReason] = useState<'quota_exhausted' | 'membership_required'>('quota_exhausted');
  const [emailSupportModalOpen, setEmailSupportModalOpen] = useState(false);
  const [logoAdjustmentInput, setLogoAdjustmentInput] = useState('');
  const [isRefiningLogo, setIsRefiningLogo] = useState(false);
  const [selectedNicheSceneId, setSelectedNicheSceneId] = useState<string | null>(null);
  const [userSelectedNicheCategory, setUserSelectedNicheCategory] = useState<string | null>(null);
  const [isNicheSelectorOpen, setIsNicheSelectorOpen] = useState(false);
  const [selectedFlyerStyleId, setSelectedFlyerStyleId] = useState<string>('3d_brand_glow');
  const [selectedFlyerColorPresetId, setSelectedFlyerColorPresetId] = useState<string>('brand_synced');

  const currentReferenceImage = generationType === 'logos' 
    ? logoReferenceImage 
    : (generationType === 'flyers' ? flyerReferenceImage : productReferenceImage);

  const setCurrentReferenceImage = (url: string | null) => {
    if (generationType === 'logos') setLogoReferenceImage(url);
    else if (generationType === 'flyers') setFlyerReferenceImage(url);
    else setProductReferenceImage(url);
  };
  const [showFineAdjustment, setShowFineAdjustment] = useState(false);
  const [activeAdvisoryDirective, setActiveAdvisoryDirective] = useState<BrandCreativeDna | null>(null);
  const [pendingAutoGenerate, setPendingAutoGenerate] = useState<{ desc?: string; brand?: string; colors?: { hex: string; name: string }[] } | null>(null);

  // Check for pending studio command from Advisory Hub and active Brand DNA
  useEffect(() => {
    const rawCmd = localStorage.getItem('futura_pending_studio_command');
    if (rawCmd) {
      try {
        const cmd = JSON.parse(rawCmd);
        if (cmd.targetTab) setGenerationType(cmd.targetTab);
        if (cmd.brandId) setSelectedBrandId(cmd.brandId);
        if (cmd.brandName) setLogoBrandName(cmd.brandName);
        if (cmd.palette && Array.isArray(cmd.palette) && cmd.palette.length > 0) {
          setSelectedCustomColors(cmd.palette);
        }
        if (cmd.briefingFeedback) {
          setBriefingFeedback(cmd.briefingFeedback);
        }
        if (cmd.suggestedPrompt) {
          if (cmd.targetTab === 'flyers') setFlyerPrompt(cmd.suggestedPrompt);
          else if (cmd.targetTab === 'products') setProductPrompt(cmd.suggestedPrompt);
          else if (cmd.targetTab === 'logos') setLogoDescription(cmd.suggestedPrompt);
        }
        if (cmd.autoGenerate && cmd.targetTab === 'logos') {
          setPendingAutoGenerate({
            desc: cmd.suggestedPrompt,
            brand: cmd.brandName,
            colors: cmd.palette
          });
        }
        localStorage.removeItem('futura_pending_studio_command');
      } catch {}
    }

    const dna = loadActiveBrandCreativeDna(activeBrand?.name);
    if (dna) {
      setActiveAdvisoryDirective(dna);
      if (dna.primaryColors && dna.primaryColors.length > 0 && selectedCustomColors.length === 0) {
        setSelectedCustomColors(dna.primaryColors);
      }
      if (dna.brandName && !logoBrandName) {
        setLogoBrandName(dna.brandName);
      }
    }
  }, [activeBrand]);

  // Sincronización y aislamiento de lienzo por cada modo (Logos, Flyers, Mockups)
  useEffect(() => {
    const modeRaw = rawResultsByMode[generationType] || null;
    const modeGenerated = resultsByMode[generationType] || null;
    setRawImageResult(modeRaw);
    setGeneratedResult(modeGenerated);
  }, [generationType]);

  // Auto-scroll directo al lienzo de entrega cuando comienza la generación
  useEffect(() => {
    if (isGenerating) {
      const scrollTimer = setTimeout(() => {
        const el = document.getElementById('creative-canvas-area');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
      return () => clearTimeout(scrollTimer);
    }
  }, [isGenerating]);

  // Set default brand vault on initial mount only (no volver a forzar cuando el usuario elige Nueva Marca)
  const hasInitializedBrand = useRef(false);
  useEffect(() => {
    if (hasInitializedBrand.current) return;
    if (projectsList && projectsList.length > 0) {
      hasInitializedBrand.current = true;
      if (initialBrandId) {
        setSelectedBrandId(initialBrandId);
      } else if (!selectedBrandId) {
        setSelectedBrandId(projectsList[0].id);
      }
    }
  }, [projectsList, initialBrandId]);

  // Guardado persistente automático en localStorage (Requerimiento 4)
  useEffect(() => {
    if (logoVariations.length > 0 || resultsByMode.logos || resultsByMode.flyers || resultsByMode.products) {
      try {
        localStorage.setItem('futura_persisted_session_v1', JSON.stringify({
          logoVariations,
          resultsByMode,
          rawResultsByMode,
          selectedBrandId,
          timestamp: Date.now()
        }));
      } catch (e) {
        console.warn("Storage quota limit, could not persist session:", e);
      }
    }
  }, [logoVariations, resultsByMode, rawResultsByMode, selectedBrandId]);

  // Restauración automática al montar el componente
  useEffect(() => {
    try {
      const saved = localStorage.getItem('futura_persisted_session_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.logoVariations && parsed.logoVariations.length > 0) {
          setLogoVariations(parsed.logoVariations);
          setInitialProposals(parsed.logoVariations);
        }
        if (parsed.resultsByMode) {
          setResultsByMode(parsed.resultsByMode);
          if (parsed.resultsByMode[generationType]) {
            setGeneratedResult(parsed.resultsByMode[generationType]);
          }
        }
        if (parsed.rawResultsByMode) {
          setRawResultsByMode(parsed.rawResultsByMode);
          if (parsed.rawResultsByMode[generationType]) {
            setRawImageResult(parsed.rawResultsByMode[generationType]);
          }
        }
      }
    } catch (e) {
      console.warn("Could not restore persisted session:", e);
    }
  }, []);

  // Auto-sync brand name, palette, logo and instagram from active brand vault (SIEMPRE al cambiar de marca)
  useEffect(() => {
    if (activeBrand?.name && !isPlaceholderBrand(activeBrand.name)) {
      setLogoBrandName(activeBrand.name);
    }
    if (activeBrand?.brandGuidelines?.palette && activeBrand.brandGuidelines.palette.length > 0) {
      setSelectedCustomColors(activeBrand.brandGuidelines.palette);
    }
    if (activeBrand?.logos && activeBrand.logos.length > 0) {
      setCustomUploadedLogo(activeBrand.logos[0]);
      setApplyLogo(true);
    } else {
      setCustomUploadedLogo(null); // Limpiar logo si la marca no tiene
    }
    if (activeBrand?.instagram || activeBrand?.brandGuidelines?.instagram) {
      setFlyerInstagram(activeBrand.instagram || activeBrand.brandGuidelines?.instagram || '');
    } else {
      setFlyerInstagram('');
    }
  }, [activeBrand?.id]);

  // Limpiar lienzo completo al cambiar de marca para evitar rastros de la marca anterior
  useEffect(() => {
    if (!selectedBrandId) return;
    setResultsByMode({ logos: null, flyers: null, products: null });
    setRawResultsByMode({ logos: null, flyers: null, products: null });
    setGeneratedResult(null);
    setRawImageResult(null);
    setLogoVariations([]);
    setInitialProposals([]);
    setIsBrandKitActive(false);
    setCorrectionPrompt('');
    setActiveAdvisoryDirective(null);
    setFlyerHeadline('');
    setFlyerSubtext('');
    setFlyerBadge('');
  }, [selectedBrandId]);

  useEffect(() => {
    if (initialGenerationType) {
      setGenerationType(initialGenerationType);
    }
  }, [initialGenerationType]);

  useEffect(() => {
    if (initialBrandId) {
      setSelectedBrandId(initialBrandId);
    }
  }, [initialBrandId]);

  useEffect(() => {
    if (initialLogoUrl) {
      setCustomUploadedLogo(initialLogoUrl);
      setApplyLogo(true);
    }
  }, [initialLogoUrl]);

  useEffect(() => {
    if (initialFlyerData) {
      if (initialFlyerData.prompt) setFlyerPrompt(initialFlyerData.prompt);
      if (initialFlyerData.headline) setFlyerHeadline(initialFlyerData.headline);
      if (initialFlyerData.subtext) setFlyerSubtext(initialFlyerData.subtext);
      if (initialFlyerData.badge) {
        setFlyerBadge(initialFlyerData.badge);
        setShowFlyerBadge(true);
      }
      if (initialFlyerData.format) setSelectedFormat(initialFlyerData.format);
      if (initialFlyerData.imageUrl) {
        setGeneratedResult(initialFlyerData.imageUrl);
        setRawImageResult(initialFlyerData.imageUrl);
      }
    }
  }, [initialFlyerData]);

  const handleQuickLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const compressed = await compressImage(base64, 450, 0.85);
        if (compressed) {
          setCustomUploadedLogo(compressed);
          setApplyLogo(true);
          if (auth.currentUser && selectedBrandId && selectedBrandId !== 'default_vault_brand') {
            try {
              const bRef = doc(db, 'projects', selectedBrandId);
              const currentLogos = activeBrand?.logos || [];
              const updatedLogos = [compressed, ...currentLogos.filter(l => l !== compressed)].slice(0, 8);
              await updateDoc(bRef, {
                logos: updatedLogos,
                updatedAt: serverTimestamp()
              });
            } catch (err) {
              console.error('Error auto-syncing uploaded logo to brand:', err);
            }
          }
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error('Error uploading logo:', err);
    }
  };

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      const lower = initialPrompt.toLowerCase();
      const isLogoPrompt = lower.includes("logo") || lower.includes("isotipo") || lower.includes("identidad");
      const isFlyer = lower.includes("flyer") || lower.includes("publicidad") || lower.includes("post") || lower.includes("banner") || lower.includes("volante") || lower.includes("campaña");
      const isProduct = lower.includes("mockup") || lower.includes("producto") || lower.includes("merch") || lower.includes("bolsa") || lower.includes("camiseta");

      if (initialGenerationType === 'flyers' || (isFlyer && initialGenerationType !== 'logos' && initialGenerationType !== 'products')) {
        setGenerationType('flyers');
        setFlyerPrompt(initialPrompt);
      } else if (initialGenerationType === 'products' || (isProduct && initialGenerationType !== 'logos')) {
        setGenerationType('products');
        setProductPrompt(initialPrompt);
      } else {
        setGenerationType('logos');
        setLogoDescription(initialPrompt);
      }

      // Si el mensaje pre-establecido viene de la bóveda ("Hola Futura..."), abrir la conversación con Futura
      if (lower.includes("hola futura") || lower.includes("futura")) {
        setShowBriefingChat(true);
      }

      if (onPromptConsumed) {
        onPromptConsumed();
      }
    }
  }, [initialPrompt]);

  // ==========================================
  // CANVAS EDITOR STATES
  // ==========================================
  const [isEditingInCanvas, setIsEditingInCanvas] = useState(false);
  const [canvas, setCanvas] = useState<fabric.Canvas | null>(null);
  const [selectedObject, setSelectedObject] = useState<fabric.Object | null>(null);
  const [activeTool, setActiveTool] = useState<'select' | 'pencil'>('select');
  const [brushColor, setBrushColor] = useState('#FFD700');
  const [brushSize, setBrushSize] = useState(6);
  const [fontSize, setFontSize] = useState(32);
  const [opacity, setOpacity] = useState(1);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  // Formats list for images
  const formats = [
    { id: '1:1', label: 'Cuadrado (1:1)', desc: 'Posts de Feed' },
    { id: '9:16', label: 'Vertical (9:16)', desc: 'Stories y Reels' },
    { id: '16:9', label: 'Horizontal (16:9)', desc: 'Banners y Vallas' }
  ];

  const logoStyles = [
    'Simétrico y Geométrico de Lujo',
    'Monograma / Siglas Elegantes',
    'Orgánico y Natural (Botánico)',
    'Tecnológico Moderno',
    'Heráldico / Emblema Corporativo',
    'Modern Bold Streetwear (Urbano)',
    'Vintage / Industrial Rústico',
    'Mascota / Esports Gaming (Ilustrado)',
    'Letrero Metálico 3D / Relieve en Textura',
    'Sello Circular / Insignia de Negocio'
  ];

  const flyerStyles = [
    '✨ Magnific AI Relight & Hyper-Detail (8K)',
    'Moderno e Impactante (Negocios)',
    'Elegante y Minimalista (Luxury)',
    'Llamativo con Neón y Contraste (Eventos)',
    'Vectorial Limpio e Ilustrado',
    'Estilo Banner Corporativo Limpio',
    'Maqueta de Folleto / Mockup Profesional',
    'Póster Colgante / Hanging Poster'
  ];

  const productStyles = [
    '✨ Magnific AI Relight & Hyper-Detail (8K)',
    'Estudio Fotográfico Premium',
    'Estilo de Vida Urbano (Modelo)',
    'Minimalista Orgánico',
    'Primer Plano Comercial nítido',
    'Fantasía Conceptual / Sci-Fi',
    'Bodegón de Producto / Mockup Escénico',
    'Mockup de Camisetas / Ropa (Merchandising)',
    'Mockup de Vasos y Tazas de Café',
    'Mockup de Empaques y Cajas (Packaging)',
    'Mockup de Bolsas de Papel / Tela (Tote)',
    'Mockup de Valla / Letrero Comercial',
    'Mockup de Dispositivos / Pantallas (UI)'
  ];

  const quickSuggestionsLogos = [
    { text: '🥖 Panadería / Gourmet', prompt: 'Cresta de espiga de trigo dorado artesanal con corona real y simetría de lujo', brand: 'PANADERÍA ARABIA' },
    { text: '📦 Logística & Carga', prompt: 'Cresta cinética de avance aerodinámico y prisma isométrico de comercio global', brand: 'VORTEX CARGO' },
    { text: '🌿 Spa & Botánica', prompt: 'Flor de loto en proporción áurea y pétalos botánicos en simetría fluida de lujo', brand: 'AURA BOTÁNICA' },
    { text: '💇 Belleza & Salón', prompt: 'Silueta de contorno fino estilo alta costura y monograma en lazos dorados', brand: 'ÉLITE BEAUTY' },
    { text: '🦷 Salud & Dental', prompt: 'Estrella cristalina de precisión geométrica y monograma médico de alta gama', brand: 'CLÍNICA DENTAL NOVA' },
    { text: '⚡ Tecnología & IA', prompt: 'Nodo cuántico prismático y lazo cibernético de infinito con cristal líquido', brand: 'SYNAPSE AI' },
    { text: '🏛️ Inmobiliaria & Obra', prompt: 'Ápice arquitectónico moderno y contorno de skyline en proporción áurea', brand: 'ALTUS ESTATE' },
    { text: '⚖️ Legal & Finanzas', prompt: 'Pilar soberano de equilibrio arquitectónico y sello de autoridad dorada', brand: 'VALOR & ASOCIADOS' },
    { text: '💎 Joyería & Moda', prompt: 'Diamante facetado brillante y monograma entrelazado de alta costura', brand: 'ROYAL JEWELRY' },
    { text: '🏋️ Fitness & Deportes', prompt: 'Alas cinéticas de velocidad y chevrón de alto impacto con escudo atlético', brand: 'TITAN ATHLETICS' },
    { text: '🏎️ Automotriz & Taller', prompt: 'Ala aerodinámica de velocidad y turbina de cromo pulido de precisión', brand: 'APEX DETAILING' },
    { text: '🐾 Mascotas & Vet', prompt: 'Silueta de animal en línea continua minimalista y corona de protección', brand: 'NOBLE PETS' },
    { text: '🎓 Educación & Escuela', prompt: 'Cresta académica con antorcha del saber, libro abierto y laureles dorados', brand: 'ACADEMIA LUMEN' },
    { text: '🥂 Eventos & Bodas', prompt: 'Anillos de infinito entrelazados con cinta de champaña y destellos dorados', brand: 'CELEBRA EVENTOS' },
    { text: '🕯️ Artesanías & Velas', prompt: 'Sello botánico artesanal en relieve con ramas de olivo y gota pura', brand: 'LUMEN BOTANICAL' }
  ];

  const quickSuggestionsFlyers = [
    { text: '🎉 Gran Inauguración', prompt: 'Gran inauguración de nuestra nueva sucursal con 50% de descuento en todos los servicios y productos' },
    { text: '🥖 Festival Panadería', prompt: 'Festival de panadería artesanal y café de especialidad con degustación exclusiva y 2x1 en repostería' },
    { text: '💆 Día de Spa & Relax', prompt: 'Día de relajación total: sesión de masajes con aromaterapia y tratamiento facial hidratante de spa' },
    { text: '🏋️ Pase Gym 7 Días', prompt: 'Semana de prueba gratis: entrena en nuestras instalaciones de crossfit y musculación con asesoría' },
    { text: '🦷 Jornada Dental', prompt: 'Jornada de salud bucal: valoración odontológica y limpieza ultrasónica con 40% de descuento' },
    { text: '🏎️ Paquete Detailing', prompt: 'Servicio de detailing premium: pulido cerámico, corrección de pintura y limpieza de motor' },
    { text: '📱 Lanzamiento App', prompt: 'Lanzamiento oficial de nuestra plataforma digital con 30 días de prueba gratuita sin compromiso' },
    { text: '⚖️ Diagnóstico Legal', prompt: 'Sesión de asesoría jurídica y diagnóstico financiero gratuito para empresas y emprendedores' },
    { text: '🍕 Promo Gastronómica', prompt: 'Jueves gourmet 2x1 en platos principales seleccionados con postre y bebida incluida' },
    { text: '💎 Venta Privada Joyería', prompt: 'Exclusiva venta privada de fin de temporada con piezas de alta joyería y descuentos únicos' }
  ];

  const quickSuggestionsProducts = [
    { text: '👕 Ropa / Camiseta', prompt: 'Una camiseta de algodón orgánico de color negro premium con textura suave' },
    { text: '☕ Vaso Kraft Café', prompt: 'Un vaso de papel kraft ecológico para café para llevar con tapa negra' },
    { text: '📦 Caja Packaging', prompt: 'Una caja de empaque de cartón rígido de lujo con acabado mate y cinta dorada' },
    { text: '👜 Bolsa Boutique', prompt: 'Una bolsa de papel kraft de compras de boutique de lujo con asas de cuerda' },
    { text: '🧴 Frasco Cosmético', prompt: 'Un frasco de vidrio ámbar con gotero para serum facial en pedestal de mármol' },
    { text: '🕯️ Vela Aromática', prompt: 'Una vela aromática de cera de soja en tarro de vidrio con mecha de madera encendida' },
    { text: '📱 Pantalla App UI', prompt: 'Una pantalla de smartphone moderno mostrando una interfaz digital limpia en mesa de estudio' }
  ];

  // Universal Harmonic Color Combinations Catalog (36 Curated Palettes)
  const UNIVERSAL_COLOR_PRESETS = [
    // 1. LUJO & METÁLICOS
    {
      id: 'gold_obsidian',
      name: 'Oro Real & Negro Obsidiana',
      group: 'lujo',
      category: 'Lujo & Joyería',
      colors: [
        { hex: '#FFD700', name: 'Oro Real' },
        { hex: '#111827', name: 'Negro Obsidiana' },
        { hex: '#C58927', name: 'Bronce Acento' }
      ]
    },
    {
      id: 'gold_beige',
      name: 'Oro & Beige Lujo',
      group: 'lujo',
      category: 'Lujo & Spa',
      colors: [
        { hex: '#D4AF37', name: 'Dorado Lujo' },
        { hex: '#F5F5DC', name: 'Beige Cálido' },
        { hex: '#FFFFFF', name: 'Blanco Puro' }
      ]
    },
    {
      id: 'rose_gold_copper',
      name: 'Oro Rosa & Cobre Cepillado',
      group: 'lujo',
      category: 'Lujo & Belleza',
      colors: [
        { hex: '#FB7185', name: 'Oro Rosa' },
        { hex: '#B45309', name: 'Cobre Cepillado' },
        { hex: '#FFF1F2', name: 'Blanco Perlado' }
      ]
    },
    {
      id: 'platinum_titanium',
      name: 'Platino & Plata Titanio',
      group: 'lujo',
      category: 'Lujo & Alta Gama',
      colors: [
        { hex: '#E2E8F0', name: 'Platino Brillante' },
        { hex: '#64748B', name: 'Plata Titanio' },
        { hex: '#1E293B', name: 'Carbón Oscuro' }
      ]
    },
    {
      id: 'champagne_marble',
      name: 'Champán & Mármol Blanco',
      group: 'lujo',
      category: 'Lujo & Hoteles',
      colors: [
        { hex: '#FDE68A', name: 'Champán Suave' },
        { hex: '#F8FAFC', name: 'Mármol Blanco' },
        { hex: '#EAB308', name: 'Oro Acento' }
      ]
    },

    // 2. ORGÁNICO, NATURALEZA & BIENESTAR
    {
      id: 'emerald_gold',
      name: 'Verde Esmeralda & Oro',
      group: 'organico',
      category: 'Orgánico & Salud',
      colors: [
        { hex: '#059669', name: 'Verde Esmeralda' },
        { hex: '#FBBF24', name: 'Oro Champán' },
        { hex: '#064E3B', name: 'Verde Bosque' }
      ]
    },
    {
      id: 'sage_eucalyptus',
      name: 'Verde Salvia & Eucalipto',
      group: 'organico',
      category: 'Orgánico & Spa',
      colors: [
        { hex: '#84CC16', name: 'Verde Salvia' },
        { hex: '#10B981', name: 'Eucalipto' },
        { hex: '#FDF4EC', name: 'Lino Suave' }
      ]
    },
    {
      id: 'olive_warm_clay',
      name: 'Verde Oliva & Arcilla Cálida',
      group: 'organico',
      category: 'Orgánico & Botánico',
      colors: [
        { hex: '#65A30D', name: 'Verde Oliva' },
        { hex: '#D97706', name: 'Arcilla Cálida' },
        { hex: '#FEF9C3', name: 'Blanco Hueso' }
      ]
    },
    {
      id: 'wild_lavender_rosemary',
      name: 'Lavanda Silvestre & Romero',
      group: 'organico',
      category: 'Bienestar & Aromas',
      colors: [
        { hex: '#A78BFA', name: 'Lavanda Silvestre' },
        { hex: '#059669', name: 'Romero Fresco' },
        { hex: '#DDD6FE', name: 'Bruma Floral' }
      ]
    },
    {
      id: 'matcha_bamboo',
      name: 'Té Matcha & Bambú Zen',
      group: 'organico',
      category: 'Bienestar & Té',
      colors: [
        { hex: '#65A30D', name: 'Té Matcha' },
        { hex: '#A3E635', name: 'Bambú Verde' },
        { hex: '#F7FEE7', name: 'Papel de Arroz' }
      ]
    },
    {
      id: 'terracotta_sage',
      name: 'Terracota & Verde Salvia',
      group: 'organico',
      category: 'Artesanías & Tierra',
      colors: [
        { hex: '#C2410C', name: 'Terracota' },
        { hex: '#84CC16', name: 'Verde Salvia' },
        { hex: '#FDF4EC', name: 'Lino Natural' }
      ]
    },

    // 3. TECNOLOGÍA, CIBERPUNK & FUTURISMO
    {
      id: 'cyber_neon',
      name: 'Ciberpunk Neón Cian & Magenta',
      group: 'tech',
      category: 'Tecnología & Gaming',
      colors: [
        { hex: '#06B6D4', name: 'Cian Neón' },
        { hex: '#EC4899', name: 'Magenta Eléctrico' },
        { hex: '#8B5CF6', name: 'Violeta Digital' }
      ]
    },
    {
      id: 'electric_blue_glitch',
      name: 'Azul Eléctrico & Púrpura Glitch',
      group: 'tech',
      category: 'Streaming & Esports',
      colors: [
        { hex: '#2563EB', name: 'Azul Eléctrico' },
        { hex: '#9333EA', name: 'Púrpura Neón' },
        { hex: '#030712', name: 'Negro Abisal' }
      ]
    },
    {
      id: 'matrix_green_quantum',
      name: 'Verde Matrix & Negro Cuántico',
      group: 'tech',
      category: 'Ciberseguridad & Dev',
      colors: [
        { hex: '#22C55E', name: 'Verde Terminal' },
        { hex: '#022C22', name: 'Verde Cuántico' },
        { hex: '#14532D', name: 'Circuito Oscuro' }
      ]
    },
    {
      id: 'electric_violet_cyan',
      name: 'Violeta Eléctrico & Azul Cielo',
      group: 'tech',
      category: 'SaaS & Cripto',
      colors: [
        { hex: '#7C3AED', name: 'Violeta Real' },
        { hex: '#38BDF8', name: 'Cian Cielo' },
        { hex: '#1E1B4B', name: 'Índigo Oscuro' }
      ]
    },
    {
      id: 'holographic_cobalt',
      name: 'Cobalto Holográfico & Naranja Sol',
      group: 'tech',
      category: 'Apps & FinTech',
      colors: [
        { hex: '#1D4ED8', name: 'Azul Cobalto' },
        { hex: '#F97316', name: 'Naranja Láser' },
        { hex: '#FFFFFF', name: 'Blanco Puro' }
      ]
    },

    // 4. CORPORATIVO, SALUD & PROFESIONAL
    {
      id: 'royal_blue_silver',
      name: 'Azul Real & Plata Titanio',
      group: 'corporativo',
      category: 'Corporativo & Dental',
      colors: [
        { hex: '#2563EB', name: 'Azul Real' },
        { hex: '#94A3B8', name: 'Plata Titanio' },
        { hex: '#0F172A', name: 'Azul Marino' }
      ]
    },
    {
      id: 'classic_navy_gold',
      name: 'Azul Marino Clásico & Oro Sutil',
      group: 'corporativo',
      category: 'Finanzas & Legal',
      colors: [
        { hex: '#1E3A8A', name: 'Azul Marino' },
        { hex: '#F59E0B', name: 'Oro Clásico' },
        { hex: '#FFFFFF', name: 'Blanco Imperial' }
      ]
    },
    {
      id: 'clinical_cyan_glacier',
      name: 'Cian Clínico & Blanco Glaciar',
      group: 'corporativo',
      category: 'Medicina & Clínicas',
      colors: [
        { hex: '#0EA5E9', name: 'Cian Clínico' },
        { hex: '#F0F9FF', name: 'Blanco Glaciar' },
        { hex: '#0284C7', name: 'Azul Médico' }
      ]
    },
    {
      id: 'executive_burgundy',
      name: 'Borgoña Ejecutivo & Oro Antiguo',
      group: 'corporativo',
      category: 'Abogados & Consultoría',
      colors: [
        { hex: '#881337', name: 'Borgoña Real' },
        { hex: '#D97706', name: 'Oro Antiguo' },
        { hex: '#FFFBEB', name: 'Marfil Suave' }
      ]
    },
    {
      id: 'graphite_sapphire',
      name: 'Gris Grafito & Azul Zafiro',
      group: 'corporativo',
      category: 'Ingeniería & Construcción',
      colors: [
        { hex: '#334155', name: 'Gris Grafito' },
        { hex: '#0284C7', name: 'Azul Zafiro' },
        { hex: '#F8FAFC', name: 'Platino' }
      ]
    },

    // 5. GASTRONOMÍA & RESTAURANTES
    {
      id: 'coffee_amber',
      name: 'Café Moca & Ámbar Cálido',
      group: 'gastronomia',
      category: 'Cafetería & Panadería',
      colors: [
        { hex: '#78350F', name: 'Café Tostado' },
        { hex: '#F59E0B', name: 'Ámbar Cálido' },
        { hex: '#FEF3C7', name: 'Crema Suave' }
      ]
    },
    {
      id: 'flame_red_yellow',
      name: 'Rojo Fuego & Amarillo Mostaza',
      group: 'gastronomia',
      category: 'Burgers, Pizza & Grill',
      colors: [
        { hex: '#DC2626', name: 'Rojo Pasión' },
        { hex: '#F59E0B', name: 'Amarillo Fuego' },
        { hex: '#7F1D1D', name: 'Vino Tinto' }
      ]
    },
    {
      id: 'dark_chocolate_vanilla',
      name: 'Chocolate Amargo & Vainilla',
      group: 'gastronomia',
      category: 'Chocolates & Pasteles',
      colors: [
        { hex: '#451A03', name: 'Chocolate 85%' },
        { hex: '#FEF08A', name: 'Vainilla Francesa' },
        { hex: '#B45309', name: 'Caramelo' }
      ]
    },
    {
      id: 'wine_aged_cheese',
      name: 'Vino Tinto & Queso Añejo',
      group: 'gastronomia',
      category: 'Vinos & Trattorias',
      colors: [
        { hex: '#831843', name: 'Vino Cabernet' },
        { hex: '#FBBF24', name: 'Amarillo Añejo' },
        { hex: '#78350F', name: 'Madera de Roble' }
      ]
    },
    {
      id: 'tropical_mango_dragon',
      name: 'Mango Tropical & Pitaya Rosa',
      group: 'gastronomia',
      category: 'Jugos & Heladerías',
      colors: [
        { hex: '#F59E0B', name: 'Mango Maduro' },
        { hex: '#F43F5E', name: 'Pitaya Rosa' },
        { hex: '#84CC16', name: 'Lima Verde' }
      ]
    },
    {
      id: 'ocean_navy_coral',
      name: 'Azul Marinero & Coral Naranja',
      group: 'gastronomia',
      category: 'Marisquerías & Pescados',
      colors: [
        { hex: '#0369A1', name: 'Azul Marinero' },
        { hex: '#FB923C', name: 'Coral Naranja' },
        { hex: '#F0F9FF', name: 'Espuma Blanca' }
      ]
    },

    // 6. BELLEZA, MODA & ESTÉTICA
    {
      id: 'rose_gold_blush',
      name: 'Oro Rosa & Rosa Pastel (Blush)',
      group: 'belleza',
      category: 'Belleza & Estética',
      colors: [
        { hex: '#FB7185', name: 'Oro Rosa' },
        { hex: '#F472B6', name: 'Rosa Pastel' },
        { hex: '#FFF1F2', name: 'Blanco Perlado' }
      ]
    },
    {
      id: 'crimson_velvet_gold',
      name: 'Terciopelo Carmesí & Oro Francés',
      group: 'belleza',
      category: 'Alta Costura & Pasarela',
      colors: [
        { hex: '#BE123C', name: 'Carmesí Real' },
        { hex: '#FBBF24', name: 'Oro Francés' },
        { hex: '#09090B', name: 'Negro Noche' }
      ]
    },
    {
      id: 'soft_peach_nude',
      name: 'Melocotón Suave & Nude Elegante',
      group: 'belleza',
      category: 'Cosméticos & Makeup',
      colors: [
        { hex: '#FB923C', name: 'Melocotón Suave' },
        { hex: '#FED7AA', name: 'Nude Seda' },
        { hex: '#FFF7ED', name: 'Perla Iluminadora' }
      ]
    },
    {
      id: 'baby_blue_rose_quartz',
      name: 'Azul Bebé & Rosa Cuarzo',
      group: 'belleza',
      category: 'Infantil & Tiendas Bebé',
      colors: [
        { hex: '#93C5FD', name: 'Azul Cielo Bebé' },
        { hex: '#F472B6', name: 'Rosa Cuarzo' },
        { hex: '#FFFFFF', name: 'Blanco Nieve' }
      ]
    },
    {
      id: 'imperial_purple_gold',
      name: 'Púrpura Imperial & Oro Barroco',
      group: 'belleza',
      category: 'Perfumes & Eventos VIP',
      colors: [
        { hex: '#6B21A8', name: 'Púrpura Imperial' },
        { hex: '#EAB308', name: 'Oro Barroco' },
        { hex: '#C084FC', name: 'Amatista' }
      ]
    },

    // 7. MINIMALISTA, URBANO & STREETWEAR
    {
      id: 'monochrome_titanium',
      name: 'Monocromático Negro & Blanco Puro',
      group: 'urbano',
      category: 'Minimalista & Moda',
      colors: [
        { hex: '#000000', name: 'Negro Puro' },
        { hex: '#FFFFFF', name: 'Blanco Puro' },
        { hex: '#64748B', name: 'Gris Grafito' }
      ]
    },
    {
      id: 'concrete_yellow_hazard',
      name: 'Gris Concreto & Amarillo Neón',
      group: 'urbano',
      category: 'Streetwear & Industria',
      colors: [
        { hex: '#475569', name: 'Gris Concreto' },
        { hex: '#FACC15', name: 'Amarillo Industrial' },
        { hex: '#0F172A', name: 'Negro Asfalto' }
      ]
    },
    {
      id: 'matte_black_acid_orange',
      name: 'Negro Mate & Naranja Ácido',
      group: 'urbano',
      category: 'Crossfit & Gym',
      colors: [
        { hex: '#18181B', name: 'Negro Mate' },
        { hex: '#FF5500', name: 'Naranja Ácido' },
        { hex: '#71717A', name: 'Gris Metal' }
      ]
    },
    {
      id: 'denim_tan_leather',
      name: 'Azul Denim & Cuero Tostado',
      group: 'urbano',
      category: 'Moda Casual & Calzado',
      colors: [
        { hex: '#1E40AF', name: 'Azul Denim' },
        { hex: '#B45309', name: 'Cuero Tostado' },
        { hex: '#F8FAFC', name: 'Lino Crudo' }
      ]
    },
    {
      id: 'mint_lavender',
      name: 'Verde Menta & Lavanda Suave',
      group: 'organico',
      category: 'Infantil & Bienestar',
      colors: [
        { hex: '#34D399', name: 'Verde Menta' },
        { hex: '#A78BFA', name: 'Lavanda Suave' },
        { hex: '#F0FDF4', name: 'Brillo Menta' }
      ]
    }
  ];

  const paletteGroups = [
    { id: 'all', label: 'Todas (36)' },
    { id: 'lujo', label: '✨ Lujo' },
    { id: 'organico', label: '🌿 Orgánico' },
    { id: 'tech', label: '⚡ Tech' },
    { id: 'corporativo', label: '👔 Corporativo' },
    { id: 'gastronomia', label: '🍽️ Comida' },
    { id: 'belleza', label: '🌸 Belleza' },
    { id: 'urbano', label: '🛹 Urbano' }
  ];

  const renderColorPaletteSection = (title = "Combinación de Colores") => {
    const filteredPresets = paletteCategoryFilter === 'all'
      ? UNIVERSAL_COLOR_PRESETS
      : UNIVERSAL_COLOR_PRESETS.filter(p => p.group === paletteCategoryFilter);

    return (
      <div className="space-y-2.5 pt-2.5 border-t border-white/5 select-none">
        <div className="flex items-center justify-between">
          <label className="text-xs md:text-sm font-mono font-semibold text-slate-300 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-brand-primary" />
            <span>{title}</span>
          </label>
          {selectedCustomColors.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedCustomColors([]);
                setSelectedLogoColorPalette(null);
              }}
              className="text-[10px] text-slate-400 hover:text-rose-400 underline font-mono cursor-pointer"
            >
              Limpiar paleta
            </button>
          )}
        </div>

        {/* Active Selection Banner */}
        {selectedCustomColors.length > 0 && (
          <div className="flex items-center gap-2.5 bg-brand-primary/10 border border-brand-primary/40 p-2.5 rounded-xl shadow-inner">
            <div className="flex items-center gap-1 shrink-0">
              {selectedCustomColors.map((c, i) => (
                <span
                  key={i}
                  className="w-4 h-4 rounded-full border border-white/40 shadow-sm"
                  style={{ backgroundColor: c.hex }}
                  title={`${c.name} (${c.hex})`}
                />
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] text-brand-primary font-mono block font-bold">Paleta Activa en Diseño:</span>
              <span className="text-xs font-mono text-white truncate block font-semibold">
                {selectedCustomColors.map(c => c.name).join(' + ')}
              </span>
            </div>
          </div>
        )}

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          {paletteGroups.map(grp => (
            <button
              key={grp.id}
              type="button"
              onClick={() => setPaletteCategoryFilter(grp.id)}
              className={cn(
                "px-2.5 py-1 rounded-lg text-[10px] font-mono whitespace-nowrap transition-all cursor-pointer border shrink-0",
                paletteCategoryFilter === grp.id
                  ? "bg-brand-primary text-white border-brand-primary font-bold shadow-sm"
                  : "bg-black/30 text-slate-400 border-white/5 hover:text-white hover:border-white/20"
              )}
            >
              {grp.label}
            </button>
          ))}
        </div>

        {/* Grid of Harmonic Presets */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
          {filteredPresets.map((preset) => {
            const isSelected = selectedLogoColorPalette === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  if (isSelected) {
                    setSelectedLogoColorPalette(null);
                    setSelectedCustomColors([]);
                  } else {
                    setSelectedLogoColorPalette(preset.id);
                    setSelectedCustomColors(preset.colors);
                  }
                }}
                className={cn(
                  "p-2 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 group relative overflow-hidden",
                  isSelected
                    ? "bg-brand-primary/20 border-brand-primary shadow-sm"
                    : "bg-black/30 border-white/5 hover:border-white/20 hover:bg-black/50"
                )}
              >
                <div className="flex items-center -space-x-1 shrink-0">
                  {preset.colors.map((c, ci) => (
                    <span
                      key={ci}
                      className="w-3.5 h-3.5 rounded-full border border-black/60 shadow-sm"
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={cn(
                    "text-[11px] font-bold truncate font-sans",
                    isSelected ? "text-white" : "text-slate-300 group-hover:text-white"
                  )}>
                    {preset.name}
                  </p>
                  <p className="text-[9px] text-slate-500 truncate">{preset.category}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Color Pickers (Free Customization) */}
        <div className="pt-2 border-t border-white/5 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-400">Personalizar Tonos Específicos:</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="flex items-center gap-2 bg-black/30 border border-white/10 rounded-xl p-1.5 px-2">
              <input
                type="color"
                value={customColor1}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomColor1(val);
                  setSelectedLogoColorPalette('custom');
                  setSelectedCustomColors([
                    { hex: val, name: 'Color Primario' },
                    { hex: customColor2, name: 'Color Secundario' },
                    { hex: customColor3, name: 'Color Acento' }
                  ]);
                }}
                className="w-6 h-6 rounded border-0 cursor-pointer bg-transparent"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] text-slate-400 font-mono">Primario</p>
                <p className="text-[10px] text-white font-mono uppercase truncate">{customColor1}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-black/30 border border-white/10 rounded-xl p-1.5 px-2">
              <input
                type="color"
                value={customColor2}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomColor2(val);
                  setSelectedLogoColorPalette('custom');
                  setSelectedCustomColors([
                    { hex: customColor1, name: 'Color Primario' },
                    { hex: val, name: 'Color Secundario' },
                    { hex: customColor3, name: 'Color Acento' }
                  ]);
                }}
                className="w-6 h-6 rounded border-0 cursor-pointer bg-transparent"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] text-slate-400 font-mono">Secundario</p>
                <p className="text-[10px] text-white font-mono uppercase truncate">{customColor2}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-black/30 border border-white/10 rounded-xl p-1.5 px-2">
              <input
                type="color"
                value={customColor3}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomColor3(val);
                  setSelectedLogoColorPalette('custom');
                  setSelectedCustomColors([
                    { hex: customColor1, name: 'Color Primario' },
                    { hex: customColor2, name: 'Color Secundario' },
                    { hex: val, name: 'Color Acento' }
                  ]);
                }}
                className="w-6 h-6 rounded border-0 cursor-pointer bg-transparent"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] text-slate-400 font-mono">Acento</p>
                <p className="text-[10px] text-white font-mono uppercase truncate">{customColor3}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Intelligent Niche & Industry Detector for Universal Brand & Product Adaptation (60+ Niches)
  const detectNicheBadge = (brandName: string, description: string, prompt: string): { icon: string; label: string; defaultStyle: 'gold' | 'white' | 'neon' } => {
    const combined = `${brandName} ${description} ${prompt}`.toLowerCase();
    
    // 1. Belleza & Cuidado
    if (combined.includes('herbal') || combined.includes('naturist') || combined.includes('botanic') || combined.includes('organ') || combined.includes('planta') || combined.includes('terapia')) {
      return { icon: '🌿', label: `${brandName.toUpperCase() || 'PRODUCTOS NATURALES'}`, defaultStyle: 'neon' };
    }
    if (combined.includes('spa') || combined.includes('relaj') || combined.includes('masaj') || combined.includes('holistic')) {
      return { icon: '🧖‍♀️', label: `${brandName.toUpperCase() || 'SPA & BIENESTAR'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('barber') || combined.includes('barba') || combined.includes('afeitad')) {
      return { icon: '💈', label: `${brandName.toUpperCase() || 'BARBERÍA & ESTILO'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('unas') || combined.includes('manicur') || combined.includes('pedicur') || combined.includes('nails')) {
      return { icon: '💅', label: `${brandName.toUpperCase() || 'NAILS & BEAUTY'}`, defaultStyle: 'white' };
    }
    if (combined.includes('pestana') || combined.includes('ceja') || combined.includes('lash') || combined.includes('brow') || combined.includes('microblading')) {
      return { icon: '👁️', label: `${brandName.toUpperCase() || 'LASH & BROW STUDIO'}`, defaultStyle: 'white' };
    }
    if (combined.includes('belleza') || combined.includes('cosmetic') || combined.includes('estetic') || combined.includes('skin') || combined.includes('facial') || combined.includes('pelo') || combined.includes('cabello') || combined.includes('maquillaj') || combined.includes('makeup')) {
      return { icon: '✨', label: `${brandName.toUpperCase() || 'ESTÉTICA & BELLEZA'}`, defaultStyle: 'white' };
    }

    // 2. Gastronomía
    if (combined.includes('cafe') || combined.includes('coffee') || combined.includes('panaderia') || combined.includes('dulce') || combined.includes('bakery') || combined.includes('reposteria') || combined.includes('postre') || combined.includes('torta') || combined.includes('croissant')) {
      return { icon: '☕', label: `${brandName.toUpperCase() || 'CAFETERÍA & REPOSTERÍA'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('pizza') || combined.includes('pizzeria')) {
      return { icon: '🍕', label: `${brandName.toUpperCase() || 'PIZZA ARTESANAL'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('burger') || combined.includes('hamburg') || combined.includes('fast food')) {
      return { icon: '🍔', label: `${brandName.toUpperCase() || 'BURGER & GRILL'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('taco') || combined.includes('mexican') || combined.includes('taqueri')) {
      return { icon: '🌮', label: `${brandName.toUpperCase() || 'SABOR MEXICANO'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('sushi') || combined.includes('ramen') || combined.includes('asiatic') || combined.includes('oriental')) {
      return { icon: '🍣', label: `${brandName.toUpperCase() || 'SUSHI & ASIAN FOOD'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('asado') || combined.includes('parrill') || combined.includes('carnicer') || combined.includes('steak') || combined.includes('bbq')) {
      return { icon: '🥩', label: `${brandName.toUpperCase() || 'PARRILLA & CORTES'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('helad') || combined.includes('palet') || combined.includes('gelato')) {
      return { icon: '🍦', label: `${brandName.toUpperCase() || 'GELATO & HELADOS'}`, defaultStyle: 'white' };
    }
    if (combined.includes('cervez') || combined.includes('bar') || combined.includes('pub') || combined.includes('coctel') || combined.includes('licor')) {
      return { icon: '🍻', label: `${brandName.toUpperCase() || 'BAR & COCTELERÍA'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('jugo') || combined.includes('smoothie') || combined.includes('frut')) {
      return { icon: '🥤', label: `${brandName.toUpperCase() || 'SMOOTHIES & JUGOS'}`, defaultStyle: 'neon' };
    }
    if (combined.includes('marisc') || combined.includes('pescad') || combined.includes('cevich')) {
      return { icon: '🦐', label: `${brandName.toUpperCase() || 'MARISCOS & CEVICHE'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('restauran') || combined.includes('comida') || combined.includes('gourmet') || combined.includes('catering') || combined.includes('chef')) {
      return { icon: '🍽️', label: `${brandName.toUpperCase() || 'ALTA GASTRONOMÍA'}`, defaultStyle: 'gold' };
    }

    // 3. Salud & Médica
    if (combined.includes('dental') || combined.includes('dentist') || combined.includes('diente') || combined.includes('sonrisa') || combined.includes('odontolog')) {
      return { icon: '🦷', label: `${brandName.toUpperCase() || 'CLÍNICA DENTAL'}`, defaultStyle: 'white' };
    }
    if (combined.includes('optic') || combined.includes('lente') || combined.includes('gafas') || combined.includes('oftalmolog')) {
      return { icon: '👓', label: `${brandName.toUpperCase() || 'ÓPTICA & VISIÓN'}`, defaultStyle: 'white' };
    }
    if (combined.includes('farmacia') || combined.includes('drogueria') || combined.includes('medicamento')) {
      return { icon: '💊', label: `${brandName.toUpperCase() || 'FARMACIA & BOTICA'}`, defaultStyle: 'neon' };
    }
    if (combined.includes('medic') || combined.includes('clinica') || combined.includes('doctor') || combined.includes('salud') || combined.includes('pediatr') || combined.includes('laboratorio')) {
      return { icon: '🩺', label: `${brandName.toUpperCase() || 'SALUD & ESPECIALISTAS'}`, defaultStyle: 'white' };
    }

    // 4. Fitness & Deportes
    if (combined.includes('gym') || combined.includes('fitness') || combined.includes('deport') || combined.includes('entren') || combined.includes('crossfit') || combined.includes('suplement') || combined.includes('musculo') || combined.includes('pesa')) {
      return { icon: '🏋️', label: `${brandName.toUpperCase() || 'ALTO RENDIMIENTO'}`, defaultStyle: 'neon' };
    }
    if (combined.includes('yoga') || combined.includes('pilates') || combined.includes('meditaci')) {
      return { icon: '🧘', label: `${brandName.toUpperCase() || 'YOGA & PILATES'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('box') || combined.includes('mma') || combined.includes('marcial') || combined.includes('karate')) {
      return { icon: '🥊', label: `${brandName.toUpperCase() || 'COMBATE & BOXEO'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('bici') || combined.includes('ciclis') || combined.includes('bike')) {
      return { icon: '🚴', label: `${brandName.toUpperCase() || 'CICLISMO & BIKE'}`, defaultStyle: 'neon' };
    }
    if (combined.includes('padel') || combined.includes('tenis') || combined.includes('futbol') || combined.includes('basket')) {
      return { icon: '🎾', label: `${brandName.toUpperCase() || 'CLUB DEPORTIVO'}`, defaultStyle: 'neon' };
    }

    // 5. Moda & Calzado
    if (combined.includes('joya') || combined.includes('oro') || combined.includes('plata') || combined.includes('reloj') || combined.includes('diamante') || combined.includes('luxury') || combined.includes('anillo')) {
      return { icon: '💎', label: `${brandName.toUpperCase() || 'ALTA JOYERÍA'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('ropa') || combined.includes('moda') || combined.includes('textil') || combined.includes('fashion') || combined.includes('vestir') || combined.includes('boutique') || combined.includes('zapato') || combined.includes('calzado') || combined.includes('sneaker') || combined.includes('streetwear') || combined.includes('cartera') || combined.includes('bolso')) {
      return { icon: '👗', label: `${brandName.toUpperCase() || 'NUEVA COLECCIÓN'}`, defaultStyle: 'white' };
    }

    // 6. Tecnología & Digital
    if (combined.includes('tech') || combined.includes('software') || combined.includes('digital') || combined.includes('ia') || combined.includes('futura') || combined.includes('crypto') || combined.includes('app') || combined.includes('program') || combined.includes('web') || combined.includes('gaming')) {
      return { icon: '💻', label: `${brandName.toUpperCase() || 'INNOVACIÓN DIGITAL'}`, defaultStyle: 'neon' };
    }

    // 7. Automotriz & Mecánica
    if (combined.includes('auto') || combined.includes('mecanic') || combined.includes('car') || combined.includes('detailing') || combined.includes('repuesto') || combined.includes('moto') || combined.includes('lavado') || combined.includes('taller') || combined.includes('llanta') || combined.includes('caucho')) {
      return { icon: '🚗', label: `${brandName.toUpperCase() || 'SERVICIO AUTOMOTRIZ'}`, defaultStyle: 'gold' };
    }

    // 8. Inmobiliaria, Construcción & Hogar
    if (combined.includes('inmobili') || combined.includes('propiedad') || combined.includes('casa') || combined.includes('apartamento') || combined.includes('arquitect') || combined.includes('construc') || combined.includes('mueble') || combined.includes('hogar') || combined.includes('pintur')) {
      return { icon: '🏠', label: `${brandName.toUpperCase() || 'BIENES RAÍCES & HOGAR'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('flor') || combined.includes('vivero') || combined.includes('jardin') || combined.includes('rosas')) {
      return { icon: '🌸', label: `${brandName.toUpperCase() || 'FLORISTERÍA & PLANTAS'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('cerraj') || combined.includes('llave') || combined.includes('candado')) {
      return { icon: '🔑', label: `${brandName.toUpperCase() || 'CERRAJERÍA DE SEGURIDAD'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('vela') || combined.includes('artesan') || combined.includes('aroma') || combined.includes('jabon') || combined.includes('manualidad') || combined.includes('ceramica') || combined.includes('tejido')) {
      return { icon: '🕯️', label: `${brandName.toUpperCase() || 'HECHO A MANO'}`, defaultStyle: 'gold' };
    }

    // 9. Servicios Profesionales & Legal
    if (combined.includes('abogad') || combined.includes('legal') || combined.includes('juridic') || combined.includes('contador') || combined.includes('finanz') || combined.includes('consultor') || combined.includes('agencia') || combined.includes('seguro')) {
      return { icon: '⚖️', label: `${brandName.toUpperCase() || 'SERVICIOS PROFESIONALES'}`, defaultStyle: 'gold' };
    }

    // 10. Mascotas
    if (combined.includes('mascota') || combined.includes('perro') || combined.includes('gato') || combined.includes('veterinar') || combined.includes('pet') || combined.includes('canin') || combined.includes('grooming')) {
      return { icon: '🐾', label: `${brandName.toUpperCase() || 'CUIDADO DE MASCOTAS'}`, defaultStyle: 'neon' };
    }

    // 11. Educación & Cursos
    if (combined.includes('curso') || combined.includes('colegio') || combined.includes('escuela') || combined.includes('academia') || combined.includes('clase') || combined.includes('idioma') || combined.includes('libro')) {
      return { icon: '🎓', label: `${brandName.toUpperCase() || 'ACADEMIA & FORMACIÓN'}`, defaultStyle: 'gold' };
    }

    // 12. Eventos & Viajes
    if (combined.includes('boda') || combined.includes('wedding')) {
      return { icon: '💍', label: `${brandName.toUpperCase() || 'WEDDING & EVENTOS'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('foto') || combined.includes('camara') || combined.includes('video')) {
      return { icon: '📸', label: `${brandName.toUpperCase() || 'FOTOGRAFÍA & CINE'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('viaje') || combined.includes('turismo') || combined.includes('vuelo') || combined.includes('hotel') || combined.includes('resort')) {
      return { icon: '✈️', label: `${brandName.toUpperCase() || 'TURISMO & VIAJES'}`, defaultStyle: 'gold' };
    }
    if (combined.includes('fiesta') || combined.includes('evento') || combined.includes('dj') || combined.includes('cumplean') || combined.includes('musica') || combined.includes('celebracion')) {
      return { icon: '🎉', label: `${brandName.toUpperCase() || 'EVENTOS ESPECIALES'}`, defaultStyle: 'gold' };
    }

    return { icon: '✨', label: `${brandName.toUpperCase() || 'OFERTA EXCLUSIVA'}`, defaultStyle: 'gold' };
  };

  // Helper to extract transparent PNG canvas with smart contrast processing
  const createTransparentLogoCanvas = (
    img: HTMLImageElement,
    colorMode: 'auto' | 'original' | 'white' | 'gold' | 'glass-pill' = 'auto',
    shouldInvertToWhite = false
  ): HTMLCanvasElement => {
    const lCv = document.createElement('canvas');
    lCv.width = img.width || 512;
    lCv.height = img.height || 512;
    const lCtx = lCv.getContext('2d');
    if (!lCtx) return lCv;

    lCtx.drawImage(img, 0, 0, lCv.width, lCv.height);

    try {
      const imgData = lCtx.getImageData(0, 0, lCv.width, lCv.height);
      const d = imgData.data;
      const W = lCv.width;
      const H = lCv.height;
      const totalPixels = W * H;

      // 1. CHEQUEO CRÍTICO: ¿La imagen YA ES UN PNG TRANSPARENTE?
      // Muestreamos el perímetro exterior para verificar presencia de canal alfa real.
      let transparentBorderPixels = 0;
      let borderSampleCount = 0;

      for (let x = 0; x < W; x += 4) {
        if (d[x * 4 + 3] < 50) transparentBorderPixels++;
        if (d[((H - 1) * W + x) * 4 + 3] < 50) transparentBorderPixels++;
        borderSampleCount += 2;
      }
      for (let y = 1; y < H - 1; y += 4) {
        if (d[(y * W) * 4 + 3] < 50) transparentBorderPixels++;
        if (d[(y * W + (W - 1)) * 4 + 3] < 50) transparentBorderPixels++;
        borderSampleCount += 2;
      }

      const isAlreadyTransparent = borderSampleCount > 0 && (transparentBorderPixels / borderSampleCount) > 0.35;

      // 2. SI NO ES TRANSPARENTE, ELIMINAMOS EL FONDO MEDIANTE FLOOD-FILL BFS REAL
      // Desde TODOS los pixels del perímetro, expandimos hacia adentro removiendo
      // pixels cuyo color sea similar al fondo detectado (distancia Euclidiana RGB).
      if (!isAlreadyTransparent) {
        // Muestrear color de fondo promediando 4 esquinas + bordes perimetrales
        let bgSumR = 0, bgSumG = 0, bgSumB = 0, bgSamples = 0;
        // Esquinas
        const cornerPositions = [
          0, (W - 1), ((H - 1) * W), ((H - 1) * W + (W - 1))
        ];
        for (const pos of cornerPositions) {
          const ci = pos * 4;
          bgSumR += d[ci]; bgSumG += d[ci + 1]; bgSumB += d[ci + 2];
          bgSamples++;
        }
        // Bordes perimetrales (cada 3 pixels)
        for (let x = 0; x < W; x += 3) {
          const topI = x * 4;
          const botI = ((H - 1) * W + x) * 4;
          bgSumR += d[topI] + d[botI];
          bgSumG += d[topI + 1] + d[botI + 1];
          bgSumB += d[topI + 2] + d[botI + 2];
          bgSamples += 2;
        }
        for (let y = 1; y < H - 1; y += 3) {
          const leftI = (y * W) * 4;
          const rightI = (y * W + W - 1) * 4;
          bgSumR += d[leftI] + d[rightI];
          bgSumG += d[leftI + 1] + d[rightI + 1];
          bgSumB += d[leftI + 2] + d[rightI + 2];
          bgSamples += 2;
        }
        const bgR = Math.round(bgSumR / bgSamples);
        const bgG = Math.round(bgSumG / bgSamples);
        const bgB = Math.round(bgSumB / bgSamples);

        // Distancia Euclidiana RGB
        const colorDist = (r: number, g: number, b: number) =>
          Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);

        const tolerance = 42; // Rango de color para considerar "fondo"
        const featherTolerance = 65; // Rango extendido para alpha feathering

        // BFS desde todos los pixels del perímetro
        const visited = new Uint8Array(totalPixels);
        const isBg = new Uint8Array(totalPixels);
        const queue: number[] = [];

        // Sembrar BFS con todos los pixels del borde exterior
        for (let x = 0; x < W; x++) {
          queue.push(x); // Fila superior
          queue.push((H - 1) * W + x); // Fila inferior
        }
        for (let y = 1; y < H - 1; y++) {
          queue.push(y * W); // Columna izquierda
          queue.push(y * W + W - 1); // Columna derecha
        }

        // Marcar semillas iniciales
        for (const idx of queue) {
          visited[idx] = 1;
          const pi = idx * 4;
          if (colorDist(d[pi], d[pi + 1], d[pi + 2]) < tolerance) {
            isBg[idx] = 1;
          }
        }

        // Procesar BFS
        let head = 0;
        while (head < queue.length) {
          const pos = queue[head++];
          if (!isBg[pos]) continue;

          const px = pos % W;
          const py = Math.floor(pos / W);
          const neighbors = [];
          if (px > 0) neighbors.push(pos - 1);
          if (px < W - 1) neighbors.push(pos + 1);
          if (py > 0) neighbors.push(pos - W);
          if (py < H - 1) neighbors.push(pos + W);

          for (const nIdx of neighbors) {
            if (visited[nIdx]) continue;
            visited[nIdx] = 1;
            const ni = nIdx * 4;
            const dist = colorDist(d[ni], d[ni + 1], d[ni + 2]);
            if (dist < tolerance) {
              isBg[nIdx] = 1;
              queue.push(nIdx);
            }
          }
        }

        // Aplicar transparencia: fondo = alpha 0, bordes = feathering suave
        for (let i = 0; i < totalPixels; i++) {
          const dIdx = i * 4;
          if (isBg[i]) {
            d[dIdx + 3] = 0; // Transparencia total para pixels de fondo
          } else {
            // Alpha feathering en pixels cercanos al fondo (anti-aliasing)
            const dist = colorDist(d[dIdx], d[dIdx + 1], d[dIdx + 2]);
            if (dist < featherTolerance && dist >= tolerance) {
              // Verificar si tiene vecinos de fondo (borde del objeto)
              const px = i % W;
              const py = Math.floor(i / W);
              let hasBgNeighbor = false;
              if (px > 0 && isBg[i - 1]) hasBgNeighbor = true;
              if (px < W - 1 && isBg[i + 1]) hasBgNeighbor = true;
              if (py > 0 && isBg[i - W]) hasBgNeighbor = true;
              if (py < H - 1 && isBg[i + W]) hasBgNeighbor = true;

              if (hasBgNeighbor) {
                // Gradiente suave de alpha basado en distancia al color de fondo
                const factor = (dist - tolerance) / (featherTolerance - tolerance);
                d[dIdx + 3] = Math.round(255 * Math.min(1, factor));
              }
            }
          }
        }
      }

      // 3. TRANSFORMACIONES DE CONTRASTE Y TINTA (PRESERVANDO EL 100% DEL CUERPO Y RELLENO SÓLIDO)
      for (let i = 0; i < d.length; i += 4) {
        const alpha = d[i + 3];
        if (alpha < 15) continue; // Píxel transparente del fondo, saltar

        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        const luma = r * 0.299 + g * 0.587 + b * 0.114;

        if (colorMode === 'white') {
          // Blanco Total: mantiene cuerpo sólido (alpha intacto) y rellena de blanco
          d[i] = 255;
          d[i + 1] = 255;
          d[i + 2] = 255;
        } else if (colorMode === 'gold') {
          // Oro: rellena sin afectar opacidad
          if (luma < 180) {
            d[i] = 245;
            d[i + 1] = 190;
            d[i + 2] = 50;
          }
        } else if (colorMode === 'auto') {
          // Preservar la integridad vectorial de los colores originales y el antialiasing
          // ¡Cero distorsión destructiva de píxeles ni bordes mordidos!
        }
      }

      lCtx.putImageData(imgData, 0, 0);
    } catch (e) {
      console.warn("[FUTURA UI] Transparency extraction skipped:", e);
    }
    return lCv;
  };

  // Helper to intelligently detect the primary product body surface & perspective profile (with robust backdrop sampling and body segmentation)
  const detectProductSurfaceProfile = (
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    promptText: string = '',
    preferredFacet: 'auto' | 'center' | 'left' | 'right' = 'auto'
  ): { x: number; y: number; widthScale: number; skewAngle: number } => {
    try {
      const isCandle = /vela|candle|cera|aromatica|aromática|scented-candle/i.test(promptText);
      const isBag = /bolsa|bag|tote|mochila|morral|paquete|doypack|sackpack|drawstring/i.test(promptText);
      const isBottleOrTumbler = !isCandle && /botella|termo|tumbler|vaso|frasco|lata|can|jar|serum|crema|gotero|suplemento|copa|pouch|cerveza|beer|wine|vino|coffee-paper-cup|stanley|shipping-tube/i.test(promptText);
      const isApparel = /sudadera|hoodie|camiseta|tshirt|playera|polo|ropa|chaqueta|delantal|apron|bomber|calcetin|calcetines|media|medias|bandana|pañoleta|toalla|towel|cap|gorra|snapback|textil/i.test(promptText);
      const isVehicle = /furgoneta|van|camioneta|carro|auto|vehiculo|vehículo|truck|camion|camión|moto|motocicleta|baul|baúl|delivery-van|cargo-truck|car-door|motorcycle/i.test(promptText);
      const isSignage = /letrero|rotulo|rótulo|sign|lightbox|neon|fachada|acrilico|acrílico|placa|luminoso|vitrina|cartel|storefront|pared|brick|pin|parche|lanyard|light-box|acrylic-sign/i.test(promptText);
      const isPhoneCase = /funda|smartphone|case|celular|telefono|teléfono|móvil|movil|iphone|powerbank|cargador|earbuds|auriculares|laptop|sleeve|usb/i.test(promptText);
      const isBanner = /banner|roll-up|rollup|pendon|pendón|muppi|marquesina|poster|póster|cartel|billboard|valla|carpa|canopy|toldo|bandera|flag|feather/i.test(promptText);
      const isBox = /caja|box|empaque|paquete|packaging|carton|cartón|mailer|pizza|hamburguesa|burger|embalaje|tubo|luxury-box/i.test(promptText);
      const isFloorOrMat = /felpudo|mat|alfombra|tapete|piso|floor|doormat|mousepad|yoga/i.test(promptText);
      const isStationery = /tarjeta|business card|cuaderno|libreta|notebook|journal|papeleria|papelería|stationery|pegatina|sticker|carpeta|folder|menu|menú|carta|hoja|membretada|boligrafo|bolígrafo|pluma|tag|hang-tag|moleskine/i.test(promptText);

      // 1. Precise background sampling from the upper canvas corners and top border (avoids floor/pedestal contamination)
      const topSamples = [
        ctx.getImageData(Math.max(2, Math.round(W * 0.05)), Math.max(2, Math.round(H * 0.05)), 1, 1).data,
        ctx.getImageData(Math.min(W - 4, Math.round(W * 0.95)), Math.max(2, Math.round(H * 0.05)), 1, 1).data,
        ctx.getImageData(Math.max(2, Math.round(W * 0.05)), Math.max(2, Math.round(H * 0.25)), 1, 1).data,
        ctx.getImageData(Math.min(W - 4, Math.round(W * 0.95)), Math.max(2, Math.round(H * 0.25)), 1, 1).data,
      ];
      let bgR = 0, bgG = 0, bgB = 0;
      for (const s of topSamples) {
        bgR += s[0];
        bgG += s[1];
        bgB += s[2];
      }
      bgR = Math.round(bgR / topSamples.length);
      bgG = Math.round(bgG / topSamples.length);
      bgB = Math.round(bgB / topSamples.length);

      // Scan zone: Y from 20% to 85%, X from 5% to 95%
      const startY = Math.round(H * 0.20);
      const endY = Math.round(H * 0.85);
      const startX = Math.round(W * 0.05);
      const endX = Math.round(W * 0.95);
      const scanW = endX - startX;
      const scanH = endY - startY;

      const imgData = ctx.getImageData(startX, startY, scanW, scanH);
      const data = imgData.data;

      let rowData: { y: number; minX: number; maxX: number; count: number; centerX: number; width: number }[] = [];
      let minProductX = scanW;
      let maxProductX = 0;
      let topProductY = scanH;
      let bottomProductY = 0;

      const step = 4;
      for (let y = 0; y < scanH; y += step) {
        let minX = scanW;
        let maxX = 0;
        let count = 0;

        for (let x = 0; x < scanW; x += step) {
          const idx = (y * scanW + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];

          const diff = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
          if (diff > 35) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            count++;
          }
        }

        const span = maxX > minX ? (maxX - minX) : 0;
        // Ignore very narrow top straps/handles or ultra-wide floor pedestals
        if (span > scanW * 0.06 && span < scanW * 0.92) {
          if (y < topProductY) topProductY = y;
          if (y > bottomProductY) bottomProductY = y;
          if (minX < minProductX) minProductX = minX;
          if (maxX > maxProductX) maxProductX = maxX;

          rowData.push({
            y,
            minX,
            maxX,
            count,
            centerX: (minX + maxX) / 2,
            width: span
          });
        }
      }

      if (rowData.length >= 4) {
        // Take the middle 50% of the detected product body (from 25% to 75%)
        const midStart = Math.floor(rowData.length * 0.25);
        const midEnd = Math.floor(rowData.length * 0.75);
        const midRows = rowData.slice(midStart, midEnd);

        let sumCenterX = 0;
        let sumWidth = 0;
        for (const r of midRows) {
          sumCenterX += r.centerX;
          sumWidth += r.width;
        }
        const avgBodyCenterX = sumCenterX / midRows.length;
        const avgBodyWidth = sumWidth / midRows.length;

        const bodyHeight = Math.max(80, bottomProductY - topProductY);
        let targetBodyY = topProductY + (bodyHeight * 0.50);

        if (isBanner) {
          targetBodyY = topProductY + (bodyHeight * 0.28);
        } else if (isFloorOrMat) {
          targetBodyY = topProductY + (bodyHeight * 0.70);
        } else if (isBox) {
          targetBodyY = topProductY + (bodyHeight * 0.58);
        } else if (isSignage) {
          targetBodyY = topProductY + (bodyHeight * 0.48);
        } else if (isBag) {
          targetBodyY = topProductY + (bodyHeight * 0.42);
        } else if (isBottleOrTumbler || isPhoneCase) {
          targetBodyY = topProductY + (bodyHeight * 0.52);
        } else if (isApparel) {
          targetBodyY = topProductY + (bodyHeight * 0.38);
        } else if (isVehicle) {
          targetBodyY = topProductY + (bodyHeight * 0.50);
        } else if (isStationery) {
          targetBodyY = topProductY + (bodyHeight * 0.50);
        }

        let finalX = (startX + avgBodyCenterX) / W;
        let finalY = (startY + targetBodyY) / H;

        // Specific category vertical clamping to guarantee accurate on-body placement
        if (isBox) {
          finalY = Math.min(0.55, Math.max(0.45, finalY));
          finalX = Math.min(0.58, Math.max(0.42, finalX));
        } else if (isFloorOrMat) {
          finalY = Math.min(0.65, Math.max(0.50, finalY));
          finalX = Math.min(0.58, Math.max(0.42, finalX));
        } else if (isBanner) {
          finalY = Math.min(0.36, Math.max(0.25, finalY));
          finalX = Math.min(0.58, Math.max(0.42, finalX));
        } else if (isApparel) {
          finalY = Math.min(0.42, Math.max(0.32, finalY));
          finalX = Math.min(0.58, Math.max(0.42, finalX));
        } else if (isBag) {
          finalY = Math.min(0.52, Math.max(0.40, finalY));
          finalX = Math.min(0.58, Math.max(0.42, finalX));
        } else if (isBottleOrTumbler || isPhoneCase) {
          finalY = Math.min(0.54, Math.max(0.44, finalY));
          finalX = Math.min(0.58, Math.max(0.42, finalX));
        } else if (isSignage) {
          finalY = Math.min(0.52, Math.max(0.42, finalY));
          finalX = Math.min(0.58, Math.max(0.42, finalX));
        } else {
          finalY = Math.min(0.54, Math.max(0.44, finalY));
          finalX = Math.min(0.56, Math.max(0.44, finalX));
        }

        // Calculate perspective tilt angle
        let skewAngle = 0;
        if (midRows.length >= 4 && !isSignage && !isPhoneCase && !isBanner && !isBox && !isFloorOrMat && !isStationery) {
          const topR = midRows[0];
          const botR = midRows[midRows.length - 1];
          if (topR && botR && Math.abs(botR.y - topR.y) > 20) {
            const dx = botR.centerX - topR.centerX;
            const dy = botR.y - topR.y;
            const angle = Math.atan2(dx, dy);
            if (Math.abs(angle) < 0.18) {
              skewAngle = angle * 0.35;
            }
          }
        }

        // Maximum safe width so logo fits comfortably inside the actual product body width
        let widthScale = Math.min(isBanner ? 1.25 : 1.0, Math.max(0.50, (avgBodyWidth * (isBanner ? 0.75 : 0.65)) / (W * 0.22)));

        let perspectiveTilt = 0;
        let shearY = 0;
        let widthCompression = 100;
        let isCylinderObj = false;

        if (isCandle) {
          finalX = 0.50;
          finalY = 0.68;
          widthScale = 0.85;
          isCylinderObj = true;
          perspectiveTilt = 0;
          shearY = 0;
          widthCompression = 92;
        } else if (isVehicle) {
          finalX = 0.50;
          finalY = 0.46;
          perspectiveTilt = 0;
          shearY = 0;
          widthCompression = 100;
        } else if (isBox) {
          finalX = 0.50;
          finalY = 0.50;
          perspectiveTilt = 0;
          shearY = 0;
          widthCompression = 100;
        } else if (isBottleOrTumbler) {
          finalX = 0.50;
          finalY = 0.50;
          isCylinderObj = false;
          perspectiveTilt = 0;
          shearY = 0;
          widthCompression = 100;
        } else if (isBag) {
          finalX = 0.50;
          finalY = 0.48;
          perspectiveTilt = 0;
          shearY = 0;
          widthCompression = 100;
        } else if (isStationery) {
          finalX = 0.50;
          finalY = 0.50;
          perspectiveTilt = 0;
          shearY = 0;
          widthCompression = 100;
        } else if (isApparel) {
          finalX = 0.50;
          finalY = 0.38;
          perspectiveTilt = 0;
          shearY = 0;
          widthCompression = 100;
        } else if (isSignage) {
          finalX = 0.50;
          finalY = 0.48;
          perspectiveTilt = 0;
          shearY = 0;
          widthCompression = 100;
        }

        return {
          x: Math.min(0.88, Math.max(0.12, finalX)),
          y: Math.min(0.85, Math.max(0.20, finalY)),
          widthScale,
          skewAngle: 0,
          perspectiveTilt: 0,
          shearY: 0,
          widthCompression: 100,
          isCylinder: false
        };
      }
    } catch (e) {
      console.warn("Product profile detection error:", e);
    }

    if (isCandle) return { x: 0.50, y: 0.68, widthScale: 0.85, skewAngle: 0, perspectiveTilt: 0, shearY: 0, widthCompression: 100, isCylinder: false };
    if (isFloorOrMat) return { x: 0.50, y: 0.74, widthScale: 1.0, skewAngle: 0, perspectiveTilt: 0, shearY: 0, widthCompression: 100 };
    if (isBox) return { x: 0.50, y: 0.50, widthScale: 1.0, skewAngle: 0, perspectiveTilt: 0, shearY: 0, widthCompression: 100 };
    if (isBanner) return { x: 0.50, y: 0.30, widthScale: 1.25, skewAngle: 0, perspectiveTilt: 0, shearY: 0, widthCompression: 100 };
    if (isApparel) return { x: 0.50, y: 0.38, widthScale: 1.0, skewAngle: 0, perspectiveTilt: 0, shearY: 0, widthCompression: 100 };
    if (isBag) return { x: 0.50, y: 0.48, widthScale: 1.0, skewAngle: 0, perspectiveTilt: 0, shearY: 0, widthCompression: 100 };
    if (isPhoneCase) return { x: 0.50, y: 0.54, widthScale: 0.85, skewAngle: 0, perspectiveTilt: 0, shearY: 0, widthCompression: 100 };
    if (isSignage) return { x: 0.50, y: 0.48, widthScale: 1.15, skewAngle: 0, perspectiveTilt: 0, shearY: 0, widthCompression: 100 };
    if (isStationery) return { x: 0.50, y: 0.50, widthScale: 1.0, skewAngle: 0, perspectiveTilt: 0, shearY: 0, widthCompression: 100 };
    if (isVehicle) return { x: 0.50, y: 0.46, widthScale: 1.20, skewAngle: 0, perspectiveTilt: 0, shearY: 0, widthCompression: 100 };
    if (isBottleOrTumbler) return { x: 0.50, y: 0.50, widthScale: 0.90, skewAngle: 0, perspectiveTilt: 0, shearY: 0, widthCompression: 100, isCylinder: false };
    return {
      x: 0.50,
      y: 0.50,
      widthScale: 1.0,
      skewAngle: 0,
      perspectiveTilt: 0,
      shearY: 0,
      widthCompression: 100
    };
  };

  // Helper to draw 3D perspective vanishing lines and cylindrical wrapping on HTML5 Canvas
  const drawPerspectiveMeshLogo = (
    targetCtx: CanvasRenderingContext2D,
    sourceCv: HTMLCanvasElement,
    centerX: number,
    centerY: number,
    targetW: number,
    targetH: number,
    params: {
      perspectiveTilt: number;
      rotationDeg: number;
      shearY: number;
      widthCompression: number;
      isCylinder?: boolean;
      opacity: number;
      shadowColor?: string;
      shadowBlur?: number;
      shadowOffsetY?: number;
    }
  ) => {
    const numStrips = 48;
    const srcW = sourceCv.width;
    const srcH = sourceCv.height;
    const stripW = srcW / numStrips;

    const tilt = (params.perspectiveTilt || 0) / 100.0;
    const rotRad = ((params.rotationDeg || 0) * Math.PI) / 180.0;
    const shear = (params.shearY || 0) / 100.0;
    const compress = (params.widthCompression || 100) / 100.0;
    const cosR = Math.cos(rotRad);
    const sinR = Math.sin(rotRad);

    targetCtx.save();
    targetCtx.globalAlpha = params.opacity;
    if (params.shadowColor) {
      targetCtx.shadowColor = params.shadowColor;
      targetCtx.shadowBlur = params.shadowBlur || 4;
      targetCtx.shadowOffsetY = params.shadowOffsetY || 1.5;
    }

    for (let i = 0; i < numStrips; i++) {
      const sx = i * stripW;
      const sw = stripW;
      const u = (i + 0.5) / numStrips - 0.5; // -0.5 to +0.5

      let dx = 0;
      let dy = 0;
      let dw = 0;
      let dh = 0;

      if (params.isCylinder) {
        const theta = u * (Math.PI / 2.3);
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);

        dx = sinT * (targetW * compress * 0.5);
        dw = (targetW / numStrips) * compress * cosT * 1.08;
        dh = targetH * (1.0 + tilt * u) * (0.94 + cosT * 0.06);
        dy = (u * shear * targetH) - (dh / 2);
      } else {
        const scaleAtU = Math.max(0.15, 1.0 + (tilt * u * 2.0));
        dx = u * targetW * compress;
        dw = (targetW / numStrips) * compress * scaleAtU * 1.05;
        dh = targetH * scaleAtU;
        dy = (u * shear * targetH) - (dh / 2);
      }

      const rotatedX = centerX + (dx * cosR - (dy + dh / 2) * sinR);
      const rotatedY = centerY + (dx * sinR + (dy + dh / 2) * cosR) - (dh / 2);

      targetCtx.drawImage(
        sourceCv,
        sx, 0, sw, srcH,
        rotatedX - dw / 2, rotatedY, dw, dh
      );
    }

    targetCtx.restore();
  };

  // Smart advertising copy extraction to keep main hook/punchline coherent and separate call-to-action
  const extractSmartFlyerCopy = (promptText: string, brandName?: string): { headline: string; subtext: string } => {
    return splitFlyerCopyNaturally(promptText, brandName);
  };

  // Helper to draw composited flyer with logo and professional typography client-side
  const compositeFlyerArtwork = (
    baseImageSrc: string,
    logoSrc: string | null,
    options: {
      applyLogo: boolean;
      logoPosition: string;
      logoOpacity: number;
      logoSizePercent: number;
      logoColorMode?: 'auto' | 'original' | 'white' | 'gold' | 'glass-pill';
      applyText: boolean;
      headline: string;
      subtext: string;
      badge: string;
      instagram?: string;
      textStyle: 'gold' | 'white' | 'neon' | 'badge' | 'luxury_serif' | 'modern_glass' | 'bold_impact' | 'event_neon' | 'minimal_clean';
      textPosition: 'top' | 'bottom' | 'split' | 'card_bottom' | 'card_top' | 'center';
      badgeBgColor?: string;
      badgeTextColor?: string;
      headlineColor?: string;
      subtextColor?: string;
      isProductMockup?: boolean;
      printFinish?: 'auto' | 'dtg' | 'gloss' | 'foil_gold' | 'emboss' | 'matte';
      logoOffsetX?: number;
      logoOffsetY?: number;
      logoPerspectiveMode?: 'auto' | 'flat' | 'fuga-left' | 'fuga-right' | 'cylinder' | 'tilted-up' | 'tilted-down';
      logoPerspectiveTilt?: number;
      logoRotation?: number;
      logoShearY?: number;
      logoWidthCompression?: number;
      isDemoWatermark?: boolean;
    }
  ): Promise<string> => {
    return new Promise((resolve) => {
      const baseImg = new Image();
      baseImg.crossOrigin = "anonymous";
      baseImg.onload = () => {
        let targetW = baseImg.width || 1024;
        let targetH = baseImg.height || 1024;

        if (selectedFormat === '9:16') {
          targetW = 1080;
          targetH = 1920;
        } else if (selectedFormat === '16:9') {
          targetW = 1920;
          targetH = 1080;
        } else if (selectedFormat === '4:5') {
          targetW = 1080;
          targetH = 1350;
        } else if (selectedFormat === '1:1') {
          targetW = 1080;
          targetH = 1080;
        }

        const cv = document.createElement('canvas');
        cv.width = targetW;
        cv.height = targetH;
        const ctx = cv.getContext('2d');
        if (!ctx) {
          resolve(baseImageSrc);
          return;
        }

        const W = cv.width;
        const H = cv.height;

        // 1. Draw base photo with aspect-cover
        const imgRatio = baseImg.width / baseImg.height;
        const targetRatio = targetW / targetH;
        let drawW = targetW;
        let drawH = targetH;
        let offsetX = 0;
        let offsetY = 0;

        if (imgRatio > targetRatio) {
          drawH = targetH;
          drawW = targetH * imgRatio;
          offsetX = (targetW - drawW) / 2;
        } else {
          drawW = targetW;
          drawH = targetW / imgRatio;
          offsetY = (targetH - drawH) / 2;
        }

        ctx.drawImage(baseImg, offsetX, offsetY, drawW, drawH);

        // 2. Draw Text Overlays if enabled
        if (options.applyText && (options.headline || options.subtext || options.badge)) {
          const headlineText = (options.headline || '').trim().toUpperCase();
          const subText = (options.subtext || '').trim();
          const badgeText = (options.badge || '').trim().toUpperCase();

          const padX = Math.round(W * 0.065);
          const headFontSize = Math.max(26, Math.round(W * 0.054));
          const subFontSize = Math.max(15, Math.round(W * 0.032));
          const badgeFontSize = Math.max(11, Math.round(W * 0.022));

          const wrapText = (text: string, maxWidth: number) => {
            const words = text.split(' ');
            const lines: string[] = [];
            let currentLine = words[0] || '';
            for (let i = 1; i < words.length; i++) {
              const testLine = currentLine + ' ' + words[i];
              if (ctx.measureText(testLine).width < maxWidth) {
                currentLine = testLine;
              } else {
                lines.push(currentLine);
                currentLine = words[i];
              }
            }
            if (currentLine) lines.push(currentLine);
            return lines;
          };

          const fontSans = "'Montserrat', 'Inter', sans-serif";
          const fontSerif = "'Cinzel', 'Playfair Display', 'Georgia', serif";
          const isSerif = options.textStyle === 'luxury_serif';
          const isNeon = options.textStyle === 'event_neon' || options.textStyle === 'neon';
          const isGold = options.textStyle === 'gold' || isSerif;
          const isGlassCard = options.textStyle === 'modern_glass' || options.textPosition === 'card_bottom' || options.textPosition === 'card_top';

          // ── LAYOUT A: FLOATING GLASS CARD (CARD BOTTOM / CARD TOP) ──
          if (isGlassCard) {
            ctx.font = `800 ${headFontSize}px ${fontSans}`;
            const maxWidth = W * 0.78;
            const headLines = headlineText ? wrapText(headlineText, maxWidth) : [];
            ctx.font = `500 ${subFontSize}px ${fontSans}`;
            const subLines = subText ? wrapText(subText, maxWidth) : [];

            let contentHeight = Math.round(H * 0.05);
            if (badgeText) contentHeight += badgeFontSize * 2.2 + Math.round(H * 0.015);
            if (headLines.length > 0) contentHeight += (headLines.length * headFontSize * 1.15) + Math.round(H * 0.012);
            if (subLines.length > 0) contentHeight += (subLines.length * subFontSize * 1.25) + Math.round(H * 0.01);

            const cardPad = Math.round(W * 0.045);
            const cardW = W - (cardPad * 2);
            const cardH = contentHeight + (cardPad * 1.2);
            const cardX = cardPad;
            const cardY = options.textPosition === 'card_top' 
              ? Math.round(H * 0.04) 
              : H - cardH - Math.round(H * 0.04);

            // Draw Glass Backdrop
            ctx.save();
            ctx.fillStyle = 'rgba(9, 13, 22, 0.82)';
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
            ctx.lineWidth = 1.5;
            ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.roundRect(cardX, cardY, cardW, cardH, 24);
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            let curY = cardY + (cardPad * 0.7);

            // Draw Badge
            if (badgeText) {
              ctx.save();
              ctx.font = `800 ${badgeFontSize}px ${fontSans}`;
              const badgeMetrics = ctx.measureText(badgeText);
              const bWidth = badgeMetrics.width + (padX * 0.5);
              const bHeight = badgeFontSize * 2.0;
              const bX = cardX + cardPad;
              const bY = curY;

              ctx.fillStyle = options.badgeBgColor || (isNeon ? '#06B6D4' : '#10B981');
              ctx.beginPath();
              ctx.roundRect(bX, bY, bWidth, bHeight, bHeight / 2);
              ctx.fill();

              ctx.fillStyle = options.badgeTextColor || '#060910';
              ctx.textAlign = 'left';
              ctx.textBaseline = 'middle';
              ctx.fillText(badgeText, bX + (padX * 0.25), bY + (bHeight / 2));
              ctx.restore();
              curY += bHeight + Math.round(H * 0.015);
            }

            // Draw Headline
            if (headLines.length > 0) {
              ctx.save();
              ctx.font = `900 ${headFontSize}px ${fontSans}`;
              ctx.textAlign = 'left';
              ctx.textBaseline = 'top';
              ctx.fillStyle = options.headlineColor || '#FFFFFF';
              ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
              ctx.shadowBlur = 8;
              headLines.forEach((line, idx) => {
                ctx.fillText(line, cardX + cardPad, curY + (idx * headFontSize * 1.15));
              });
              ctx.restore();
              curY += (headLines.length * headFontSize * 1.15) + Math.round(H * 0.012);
            }

            // Draw Subtext
            if (subLines.length > 0) {
              ctx.save();
              ctx.font = `500 ${subFontSize}px ${fontSans}`;
              ctx.fillStyle = options.subtextColor || '#CBD5E1';
              ctx.textAlign = 'left';
              ctx.textBaseline = 'top';
              subLines.forEach((line, idx) => {
                ctx.fillText(line, cardX + cardPad, curY + (idx * subFontSize * 1.25));
              });
              ctx.restore();
            }

          // ── LAYOUT B: LUXURY SERIF EDITORIAL ──
          } else if (isSerif) {
            const topGrad = ctx.createLinearGradient(0, 0, 0, H * 0.45);
            topGrad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
            topGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = topGrad;
            ctx.fillRect(0, 0, W, H * 0.45);

            let currentY = Math.round(H * 0.08);

            if (badgeText) {
              ctx.save();
              ctx.font = `700 ${badgeFontSize}px ${fontSerif}`;
              ctx.fillStyle = options.badgeBgColor || '#FEF08A';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'top';
              ctx.fillText(badgeText, W / 2, currentY);
              ctx.restore();
              currentY += badgeFontSize + Math.round(H * 0.018);
            }

            if (headlineText) {
              ctx.save();
              ctx.font = `700 ${headFontSize * 1.05}px ${fontSerif}`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'top';
              if (options.headlineColor && options.headlineColor !== '#FFFFFF') {
                ctx.fillStyle = options.headlineColor;
              } else {
                const goldGrad = ctx.createLinearGradient(W * 0.2, 0, W * 0.8, 0);
                goldGrad.addColorStop(0, '#FFFFFF');
                goldGrad.addColorStop(0.5, '#FDE68A');
                goldGrad.addColorStop(1, '#EAB308');
                ctx.fillStyle = goldGrad;
              }
              ctx.shadowColor = 'rgba(0,0,0,0.9)';
              ctx.shadowBlur = 10;
              const headLines = wrapText(headlineText, W * 0.85);
              headLines.forEach((line, idx) => {
                ctx.fillText(line, W / 2, currentY + (idx * headFontSize * 1.2));
              });
              ctx.restore();
              currentY += (headLines.length * headFontSize * 1.2) + Math.round(H * 0.015);
            }

            // Elegant Gold Divider
            ctx.save();
            ctx.strokeStyle = 'rgba(234, 179, 8, 0.5)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(W * 0.35, currentY);
            ctx.lineTo(W * 0.65, currentY);
            ctx.stroke();
            ctx.restore();

            if (subText) {
              const botGrad = ctx.createLinearGradient(0, H * 0.65, 0, H);
              botGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
              botGrad.addColorStop(1, 'rgba(0, 0, 0, 0.90)');
              ctx.fillStyle = botGrad;
              ctx.fillRect(0, H * 0.65, W, H * 0.35);

              ctx.save();
              ctx.font = `500 ${subFontSize}px ${fontSerif}`;
              ctx.fillStyle = options.subtextColor || '#F8FAFC';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'bottom';
              const subLines = wrapText(subText, W * 0.82);
              subLines.reverse().forEach((line, idx) => {
                ctx.fillText(line, W / 2, H - (H * 0.06) - (idx * subFontSize * 1.35));
              });
              ctx.restore();
            }

          // ── LAYOUT C: STANDARD / SPLIT / TOP / BOTTOM ──
          } else {
            if (options.textPosition === 'split' || options.textPosition === 'top') {
              const topGrad = ctx.createLinearGradient(0, 0, 0, H * 0.44);
              topGrad.addColorStop(0, 'rgba(0, 0, 0, 0.80)');
              topGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0.35)');
              topGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
              ctx.fillStyle = topGrad;
              ctx.fillRect(0, 0, W, H * 0.44);

              let currentY = Math.round(H * 0.07);

              // Draw Badge Pill
              if (badgeText) {
                ctx.font = `800 ${badgeFontSize}px ${fontSans}`;
                const badgeMetrics = ctx.measureText(badgeText);
                const badgeWidth = badgeMetrics.width + (padX * 0.7);
                const badgeHeight = badgeFontSize * 2.2;
                const badgeX = padX;
                const badgeY = currentY;

                ctx.save();
                if (options.badgeBgColor) {
                  ctx.fillStyle = options.badgeBgColor;
                } else if (options.textStyle === 'bold_impact') {
                  ctx.fillStyle = '#EF4444';
                } else if (isNeon) {
                  ctx.fillStyle = '#06B6D4';
                } else if (isGold) {
                  ctx.fillStyle = '#F59E0B';
                } else {
                  ctx.fillStyle = '#06B6D4';
                }
                ctx.beginPath();
                ctx.roundRect(badgeX, badgeY, badgeWidth, badgeHeight, badgeHeight / 2);
                ctx.fill();

                ctx.fillStyle = options.badgeTextColor || '#090D16';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.fillText(badgeText, badgeX + (padX * 0.35), badgeY + (badgeHeight / 2));
                ctx.restore();

                currentY += badgeHeight + Math.round(H * 0.018);
              }

              // Draw Headline
              if (headlineText) {
                ctx.save();
                ctx.font = `900 ${headFontSize}px ${fontSans}`;
                ctx.textAlign = 'left';
                ctx.textBaseline = 'top';
                ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
                ctx.shadowBlur = 12;

                const maxWidth = W * 0.85;
                const headLines = wrapText(headlineText, maxWidth);

                headLines.forEach((line, idx) => {
                  if (options.headlineColor && options.headlineColor !== '#FFFFFF') {
                    ctx.fillStyle = options.headlineColor;
                  } else if (options.textStyle === 'bold_impact') {
                    const impactGrad = ctx.createLinearGradient(padX, 0, padX + ctx.measureText(line).width, 0);
                    impactGrad.addColorStop(0, '#FF4B4B');
                    impactGrad.addColorStop(1, '#FFB800');
                    ctx.fillStyle = impactGrad;
                  } else if (isGold) {
                    const goldGrad = ctx.createLinearGradient(padX, 0, padX + ctx.measureText(line).width, 0);
                    goldGrad.addColorStop(0, '#FFFFFF');
                    goldGrad.addColorStop(0.35, '#FEF08A');
                    goldGrad.addColorStop(1, '#EAB308');
                    ctx.fillStyle = goldGrad;
                  } else if (isNeon) {
                    ctx.fillStyle = '#38BDF8';
                  } else {
                    ctx.fillStyle = '#FFFFFF';
                  }
                  ctx.fillText(line, padX, currentY + (idx * headFontSize * 1.15));
                });

                currentY += (headLines.length * headFontSize * 1.15) + Math.round(H * 0.012);
                ctx.restore();
              }

              if (options.textPosition === 'top' && subText) {
                ctx.save();
                ctx.font = `600 ${subFontSize}px ${fontSans}`;
                ctx.fillStyle = options.subtextColor || '#E2E8F0';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'top';
                ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
                ctx.shadowBlur = 8;
                const subLines = wrapText(subText, W * 0.85);
                subLines.forEach((line, idx) => {
                  ctx.fillText(line, padX, currentY + (idx * subFontSize * 1.25));
                });
                ctx.restore();
              }
            }

            // Bottom zone
            if (options.textPosition === 'split' || options.textPosition === 'bottom') {
              const botGrad = ctx.createLinearGradient(0, H * 0.62, 0, H);
              botGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
              botGrad.addColorStop(0.45, 'rgba(0, 0, 0, 0.70)');
              botGrad.addColorStop(1, 'rgba(0, 0, 0, 0.95)');
              ctx.fillStyle = botGrad;
              ctx.fillRect(0, H * 0.62, W, H * 0.38);

              if (options.textPosition === 'bottom' && headlineText) {
                ctx.save();
                ctx.font = `900 ${headFontSize}px ${fontSans}`;
                ctx.fillStyle = options.headlineColor || '#FFFFFF';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'bottom';
                ctx.shadowColor = 'rgba(0,0,0,0.95)';
                ctx.shadowBlur = 10;
                ctx.fillText(headlineText, padX, H - (H * 0.13));
                ctx.restore();
              }

              if (subText) {
                ctx.save();
                ctx.font = `600 ${subFontSize}px ${fontSans}`;
                ctx.fillStyle = options.subtextColor || '#F8FAFC';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'bottom';
                ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
                ctx.shadowBlur = 8;
                const subLines = wrapText(subText, W * 0.85);
                subLines.reverse().forEach((line, idx) => {
                  ctx.fillText(line, padX, H - (H * 0.05) - (idx * subFontSize * 1.3));
                });
                ctx.restore();
              }
            }
          }

          // 2.5 Draw Instagram Handle Chip if present
          if (options.instagram && options.instagram.trim().length > 1) {
            const rawInsta = options.instagram.trim();
            const instaHandle = rawInsta.startsWith('@') ? rawInsta : `@${rawInsta}`;
            const instaFontSize = Math.max(11, Math.round(W * 0.023));
            ctx.save();
            ctx.font = `700 ${instaFontSize}px 'Montserrat', sans-serif`;
            const instaMetrics = ctx.measureText(instaHandle);
            const iHeight = Math.round(instaFontSize * 2.2);
            const iWidth = Math.round(instaMetrics.width + (instaFontSize * 2.8));
            const padX = Math.round(W * 0.065);
            
            // Place near bottom-left or bottom-right depending on logo
            const iX = padX;
            const iY = Math.round(H - (H * 0.04) - iHeight);

            // Instagram Glass Capsule
            ctx.fillStyle = 'rgba(9, 13, 22, 0.80)';
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
            ctx.lineWidth = 1.2;
            ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.roundRect(iX, iY, iWidth, iHeight, iHeight / 2);
            ctx.fill();
            ctx.stroke();

            // Draw Instagram Glyph
            const iconSize = Math.round(instaFontSize * 0.95);
            const iconX = iX + Math.round(instaFontSize * 0.6);
            const iconY = iY + (iHeight - iconSize) / 2;

            ctx.strokeStyle = '#F43F5E';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(iconX, iconY, iconSize, iconSize);
            ctx.beginPath();
            ctx.arc(iconX + iconSize / 2, iconY + iconSize / 2, iconSize * 0.28, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#F43F5E';
            ctx.beginPath();
            ctx.arc(iconX + iconSize * 0.78, iconY + iconSize * 0.22, 1.2, 0, Math.PI * 2);
            ctx.fill();

            // Text Handle
            ctx.fillStyle = '#FFFFFF';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(instaHandle, iconX + iconSize + Math.round(instaFontSize * 0.4), iY + (iHeight / 2));
            ctx.restore();
          }
        }

        // 3. Draw Logo Overlay with Smart Contrast & Color Modes
        if (options.applyLogo && logoSrc) {
          const logoImg = new Image();
          logoImg.crossOrigin = "anonymous";
          logoImg.onload = () => {
            const isProduct = options.isProductMockup || options.logoPosition === 'center-product' || options.logoPosition === 'chest-left' || options.logoPosition === 'profile-left' || options.logoPosition === 'profile-right';
            let targetWidth = W * (options.logoSizePercent ? options.logoSizePercent / 100 : (isProduct ? 0.22 : 0.16));
            let targetHeight = targetWidth * (logoImg.height / logoImg.width);
            let targetOpacity = options.logoOpacity;
            const padding = W * 0.035;

            let lx = W - targetWidth - padding;
            let ly = padding;
            let detectedProfile = { x: 0.50, y: 0.50, widthScale: 1.0, skewAngle: 0 };

            const isCenterOrProfile = options.logoPosition === 'center-product' || 
                                      options.logoPosition === 'profile-left' || 
                                      options.logoPosition === 'profile-right' || 
                                      (isProduct && (options.logoPosition === 'auto' || !options.logoPosition));

            if (isCenterOrProfile) {
              const facetPref = options.logoPosition === 'profile-left' ? 'left' : (options.logoPosition === 'profile-right' ? 'right' : (options.logoPosition === 'center-product' ? 'center' : 'auto'));
              const fullContextPrompt = `${productPrompt || ''} ${selectedMockupId || ''} ${selectedMockupCategory || ''}`;
              detectedProfile = detectProductSurfaceProfile(ctx, W, H, fullContextPrompt, facetPref);
              targetWidth = W * (options.logoSizePercent ? options.logoSizePercent / 100 : 0.22) * detectedProfile.widthScale;
              targetHeight = targetWidth * (logoImg.height / logoImg.width);
              lx = (W * detectedProfile.x) - (targetWidth / 2) + (options.logoOffsetX ? W * (options.logoOffsetX / 100) : 0);
              ly = (H * detectedProfile.y) - (targetHeight / 2) + (options.logoOffsetY ? H * (options.logoOffsetY / 100) : 0);
            } else if (options.logoPosition === 'chest-left') {
              // Left chest / pocket badge for apparel
              targetWidth = W * (options.logoSizePercent ? Math.min(options.logoSizePercent / 100, 0.16) : 0.13);
              targetHeight = targetWidth * (logoImg.height / logoImg.width);
              lx = W * 0.32 - (targetWidth / 2) + (options.logoOffsetX ? W * (options.logoOffsetX / 100) : 0);
              ly = H * 0.38 - (targetHeight / 2) + (options.logoOffsetY ? H * (options.logoOffsetY / 100) : 0);
            } else if (options.logoPosition === 'auto' || options.logoPosition === 'top-right') {
              lx = W - targetWidth - padding + (options.logoOffsetX ? W * (options.logoOffsetX / 100) : 0);
              ly = padding + (options.logoOffsetY ? H * (options.logoOffsetY / 100) : 0);
            } else if (options.logoPosition === 'top-left') {
              lx = padding + (options.logoOffsetX ? W * (options.logoOffsetX / 100) : 0);
              ly = padding + (options.logoOffsetY ? H * (options.logoOffsetY / 100) : 0);
            } else if (options.logoPosition === 'top-center') {
              lx = (W - targetWidth) / 2 + (options.logoOffsetX ? W * (options.logoOffsetX / 100) : 0);
              ly = padding + (options.logoOffsetY ? H * (options.logoOffsetY / 100) : 0);
            } else if (options.logoPosition === 'bottom-left') {
              lx = padding + (options.logoOffsetX ? W * (options.logoOffsetX / 100) : 0);
              ly = H - targetHeight - padding + (options.logoOffsetY ? H * (options.logoOffsetY / 100) : 0);
            } else if (options.logoPosition === 'bottom-center') {
              lx = (W - targetWidth) / 2 + (options.logoOffsetX ? W * (options.logoOffsetX / 100) : 0);
              ly = H - targetHeight - padding + (options.logoOffsetY ? H * (options.logoOffsetY / 100) : 0);
            } else if (options.logoPosition === 'bottom-right') {
              lx = W - targetWidth - padding + (options.logoOffsetX ? W * (options.logoOffsetX / 100) : 0);
              ly = H - targetHeight - padding + (options.logoOffsetY ? H * (options.logoOffsetY / 100) : 0);
            } else if (options.logoPosition === 'center-watermark') {
              targetWidth = W * (options.logoSizePercent >= 40 ? options.logoSizePercent / 100 : 0.62);
              targetHeight = targetWidth * (logoImg.height / logoImg.width);
              lx = (W - targetWidth) / 2;
              ly = (H - targetHeight) / 2;
              targetOpacity = options.logoOpacity <= 0.35 ? options.logoOpacity : 0.20;
            }

            // Sample underlying background luminance for Auto-Contrast
            let isDarkUnderLogo = true;
            try {
              const bgSample = ctx.getImageData(
                Math.max(0, Math.round(lx)), 
                Math.max(0, Math.round(ly)), 
                Math.min(W - lx, Math.round(targetWidth)), 
                Math.min(H - ly, Math.round(targetHeight))
              );
              let totalLuma = 0;
              const step = 16;
              let samples = 0;
              for (let si = 0; si < bgSample.data.length; si += step) {
                totalLuma += (bgSample.data[si] * 0.299 + bgSample.data[si + 1] * 0.587 + bgSample.data[si + 2] * 0.114);
                samples++;
              }
              const avgLuma = samples > 0 ? totalLuma / samples : 50;
              isDarkUnderLogo = avgLuma < 130;
            } catch (e) {
              isDarkUnderLogo = true;
            }

            const colorMode = options.logoColorMode || 'auto';
            // Cero cápsulas ni fondos blancos forzados: el logo se estampa limpio y transparente directamente sobre la pieza

            const transparentLogoCv = createTransparentLogoCanvas(logoImg, colorMode, isDarkUnderLogo);
            
            if (isProduct) {
              try {
                // Offscreen canvas for realistic physics-based print compositing
                const rw = Math.max(1, Math.round(targetWidth));
                const rh = Math.max(1, Math.round(targetHeight));
                const renderCv = document.createElement('canvas');
                renderCv.width = rw;
                renderCv.height = rh;
                const rCtx = renderCv.getContext('2d');

                if (rCtx) {
                  // Draw scaled logo to offscreen buffer
                  rCtx.drawImage(transparentLogoCv, 0, 0, rw, rh);
                  const logoImageData = rCtx.getImageData(0, 0, rw, rh);
                  const lp = logoImageData.data;

                  // Extract underlying product pixels from base canvas
                  const bgImageData = ctx.getImageData(
                    Math.max(0, Math.round(lx)),
                    Math.max(0, Math.round(ly)),
                    rw,
                    rh
                  );
                  const bp = bgImageData.data;

                  // Sample average luminance of the product surface under the logo
                  let totalL = 0;
                  let samples = 0;
                  for (let i = 0; i < bp.length; i += 16) {
                    totalL += (bp[i] * 0.299 + bp[i + 1] * 0.587 + bp[i + 2] * 0.114);
                    samples++;
                  }
                  const meanLuma = samples > 0 ? totalL / samples : 128;

                  const finish = options.printFinish || 'auto';
                  const isSignage = /letrero|rotulo|rótulo|sign|lightbox|neon|fachada|acrilico|placa|luminoso|vitrina|cartel|storefront/i.test(productPrompt || '') ||
                    (selectedMockupId && /sign|lightbox|storefront|neon|billboard/i.test(selectedMockupId));

                  const isCylinder = finish === 'gloss' || /taza|mug|vaso|botella|termo|tumbler|cup|lata|frasco|tubo|cerveza|vino|tarro/i.test(productPrompt || '') ||
                    (selectedMockupId && /mug|cup|bottle|tumbler|can|glass|jar/i.test(selectedMockupId));

                  const isApparel = finish === 'dtg' || /sudadera|hoodie|camiseta|tshirt|polo|ropa|tela|chaqueta|bolsa|tote|delantal|gorra|uniforme/i.test(productPrompt || '') ||
                    (selectedMockupId && /hoodie|tshirt|polo|jacket|tote|apron|cap|textil/i.test(selectedMockupId));

                  const isFoil = finish === 'foil_gold' || colorMode === 'gold';
                  const isEmboss = finish === 'emboss';

                  for (let y = 0; y < rh; y++) {
                    for (let x = 0; x < rw; x++) {
                      const idx = (y * rw + x) * 4;
                      const a = lp[idx + 3];
                      if (a < 8) continue;

                      // Physical background pixel under this ink spot
                      const bgR = bp[idx];
                      const bgG = bp[idx + 1];
                      const bgB = bp[idx + 2];
                      const bgLuma = bgR * 0.299 + bgG * 0.587 + bgB * 0.114;
                      const delta = (bgLuma - meanLuma) / 255.0;

                      let r = lp[idx];
                      let g = lp[idx + 1];
                      let b = lp[idx + 2];

                      // 1. Signage / Lightbox LED bloom and clarity
                      if (isSignage && isDarkUnderLogo) {
                        r = Math.min(255, Math.max(0, r + 35));
                        g = Math.min(255, Math.max(0, g + 35));
                        b = Math.min(255, Math.max(0, b + 35));
                      }

                      // 2. Physical 3D Curvature on Cylindrical surfaces (Mugs, Tumblers, Cans, Bottles)
                      let cylFactor = 1.0;
                      if (isCylinder) {
                        const nx = (x - rw / 2) / (rw / 2); // -1 to 1
                        cylFactor = Math.max(0.72, Math.cos(nx * (Math.PI / 2.7)));
                        r = r * (0.84 + cylFactor * 0.18);
                        g = g * (0.84 + cylFactor * 0.18);
                        b = b * (0.84 + cylFactor * 0.18);
                      }

                      // 3. Realistic Wrinkle & Fold / Surface Highlights Transfer
                      if (delta > 0) {
                        // Light sheen / highlight on fabric or gloss
                        const boost = isCylinder ? 180 : (isApparel ? 140 : 160);
                        r = Math.min(255, r + delta * boost * (r / 255));
                        g = Math.min(255, g + delta * boost * (g / 255));
                        b = Math.min(255, b + delta * boost * (b / 255));
                      } else {
                        // Crease / wrinkle shadow / curvature edge darkening
                        const dim = isApparel ? 130 : 110;
                        r = Math.max(0, r + delta * dim);
                        g = Math.max(0, g + delta * dim);
                        b = Math.max(0, b + delta * dim);
                      }

                      // 4. Luxurious 3D Foil or Emboss Effects
                      if (isFoil) {
                        // Iridescent metallic foil shimmer
                        const shimmer = Math.sin((x + y * 0.5) / 18.0) * 25;
                        r = Math.min(255, 245 + shimmer + delta * 80);
                        g = Math.min(255, 190 + shimmer * 0.8 + delta * 60);
                        b = Math.min(255, 55 + shimmer * 0.3 + delta * 30);
                      } else if (isEmboss) {
                        // Debossed depth bevel
                        const topEdge = y < rh * 0.15 ? -25 : 15;
                        r = Math.min(255, Math.max(0, r + topEdge + delta * 120));
                        g = Math.min(255, Math.max(0, g + topEdge + delta * 120));
                        b = Math.min(255, Math.max(0, b + topEdge + delta * 120));
                      }

                      // 5. Textile fiber absorption (soft micro-blend into cotton)
                      if (isApparel) {
                        lp[idx + 3] = Math.min(255, a * 0.97);
                      }

                      lp[idx] = Math.round(Math.min(255, Math.max(0, r)));
                      lp[idx + 1] = Math.round(Math.min(255, Math.max(0, g)));
                      lp[idx + 2] = Math.round(Math.min(255, Math.max(0, b)));
                    }
                  }

                  rCtx.putImageData(logoImageData, 0, 0);

                  // Calculate combined 3D perspective, vanishing point and shear parameters
                  const mode = options.logoPerspectiveMode || 'auto';
                  let baseTilt = 0;
                  let baseShearY = 0;
                  let baseCompress = 100;
                  let isCyl = false;

                  if (mode === 'auto') {
                    baseTilt = detectedProfile.perspectiveTilt || 0;
                    baseShearY = detectedProfile.shearY || 0;
                    baseCompress = detectedProfile.widthCompression || 100;
                    isCyl = !!detectedProfile.isCylinder || isCylinder;
                  } else if (mode === 'fuga-left') {
                    baseTilt = -32;
                    baseShearY = 7;
                    baseCompress = 86;
                  } else if (mode === 'fuga-right') {
                    baseTilt = 32;
                    baseShearY = -7;
                    baseCompress = 86;
                  } else if (mode === 'cylinder') {
                    isCyl = true;
                    baseTilt = 0;
                    baseShearY = 0;
                    baseCompress = 90;
                  } else if (mode === 'tilted-up') {
                    baseTilt = 0;
                    baseShearY = -12;
                    baseCompress = 95;
                  } else if (mode === 'tilted-down') {
                    baseTilt = 0;
                    baseShearY = 12;
                    baseCompress = 95;
                  } else {
                    baseTilt = 0;
                    baseShearY = 0;
                    baseCompress = 100;
                  }

                  const finalTilt = baseTilt + (options.logoPerspectiveTilt || 0);
                  const finalRotation = options.logoRotation || 0;
                  const finalShearY = baseShearY + (options.logoShearY || 0);
                  const finalCompression = Math.max(30, Math.min(180, (baseCompress * (options.logoWidthCompression || 100)) / 100));

                  const shadowColor = isSignage
                    ? (isDarkUnderLogo ? 'rgba(255, 245, 215, 0.75)' : 'rgba(0, 0, 0, 0.40)')
                    : (isDarkUnderLogo ? 'rgba(0, 0, 0, 0.40)' : 'rgba(0, 0, 0, 0.14)');
                  const shadowBlur = isApparel ? 2 : (isCyl ? 3.5 : 4);
                  const shadowOffsetY = isApparel ? 0.8 : (isCyl ? 1.2 : 1.5);

                  // Draw composited realistic logo with physical depth shadow and true 3D perspective vanishing lines
                  drawPerspectiveMeshLogo(
                    ctx,
                    renderCv,
                    lx + targetWidth / 2,
                    ly + targetHeight / 2,
                    targetWidth,
                    targetHeight,
                    {
                      perspectiveTilt: finalTilt,
                      rotationDeg: finalRotation,
                      shearY: finalShearY,
                      widthCompression: finalCompression,
                      isCylinder: isCyl,
                      opacity: targetOpacity,
                      shadowColor,
                      shadowBlur,
                      shadowOffsetY
                    }
                  );
                } else {
                  ctx.save();
                  ctx.globalAlpha = targetOpacity;
                  ctx.drawImage(transparentLogoCv, lx, ly, targetWidth, targetHeight);
                  ctx.restore();
                }
              } catch (e) {
                ctx.save();
                ctx.globalAlpha = targetOpacity;
                ctx.drawImage(transparentLogoCv, lx, ly, targetWidth, targetHeight);
                ctx.restore();
              }
            } else {
              // Standard Flyer / Watermark
              const finalRotation = options.logoRotation || 0;
              if (finalRotation !== 0) {
                ctx.save();
                ctx.globalAlpha = targetOpacity;
                ctx.translate(lx + targetWidth / 2, ly + targetHeight / 2);
                ctx.rotate((finalRotation * Math.PI) / 180);
                ctx.drawImage(transparentLogoCv, -targetWidth / 2, -targetHeight / 2, targetWidth, targetHeight);
                ctx.restore();
              } else {
                ctx.save();
                ctx.globalAlpha = targetOpacity;
                ctx.drawImage(transparentLogoCv, lx, ly, targetWidth, targetHeight);
                ctx.restore();
              }
            }

            if (options.isDemoWatermark) {
              stampDemoWatermarkOnCanvas(ctx, cv.width, cv.height, 'bottom-right');
            }

            try {
              resolve(cv.toDataURL('image/png'));
            } catch (canvasErr) {
              console.warn("Canvas toDataURL security exception fallback:", canvasErr);
              resolve(baseImageSrc);
            }
          };
          logoImg.onerror = () => {
            if (options.isDemoWatermark) {
              stampDemoWatermarkOnCanvas(ctx, cv.width, cv.height, 'bottom-right');
            }
            try {
              resolve(cv.toDataURL('image/png'));
            } catch {
              resolve(baseImageSrc);
            }
          };
          logoImg.src = logoSrc;
        } else {
          if (options.isDemoWatermark) {
            stampDemoWatermarkOnCanvas(ctx, cv.width, cv.height, 'bottom-right');
          }
          try {
            resolve(cv.toDataURL('image/png'));
          } catch {
            resolve(baseImageSrc);
          }
        }
      };
      baseImg.onerror = () => resolve(baseImageSrc);
      baseImg.src = baseImageSrc;
    });
  };

  // Watermark, Logo Stamping and Typography Compositing Effect
  useEffect(() => {
    if (!rawImageResult) {
      setGeneratedResult(null);
      return;
    }

    const effectiveLogo = customUploadedLogo || (activeBrand?.logos && activeBrand.logos.length > 0 ? activeBrand.logos[0] : null);

    if (generationType === 'flyers') {
      compositeFlyerArtwork(
        rawImageResult,
        (applyLogo && effectiveLogo) ? effectiveLogo : null,
        {
          applyLogo,
          logoPosition,
          logoOpacity,
          logoSizePercent,
          logoColorMode: flyerLogoColorMode,
          applyText: applyFlyerText,
          headline: flyerHeadline,
          subtext: flyerSubtext,
          badge: (showFlyerBadge && flyerBadge) ? flyerBadge : '',
          instagram: flyerInstagram,
          textStyle: flyerTextStyle,
          textPosition: flyerTextPosition,
          badgeBgColor: flyerBadgeBgColor,
          badgeTextColor: flyerBadgeTextColor,
          headlineColor: flyerHeadlineColor,
          subtextColor: flyerSubtextColor,
          printFinish,
          logoOffsetX,
          logoOffsetY,
          isDemoWatermark: isDemo
        }
      ).then(composited => {
        setGeneratedResult(composited || rawImageResult);
      }).catch(err => {
        console.warn("Flyer compositing exception fallback:", err);
        setGeneratedResult(rawImageResult);
      });
    } else if (generationType === 'products' && (applyLogo && effectiveLogo)) {
      compositeFlyerArtwork(
        rawImageResult,
        effectiveLogo,
        {
          applyLogo: true,
          logoPosition: logoPosition || 'auto',
          logoOpacity: logoOpacity ?? 1.0,
          logoSizePercent: logoSizePercent ?? 24,
          logoColorMode: flyerLogoColorMode || 'auto',
          applyText: false,
          headline: '',
          subtext: '',
          badge: '',
          instagram: '',
          textStyle: 'minimal_clean',
          textPosition: 'top',
          isProductMockup: true,
          printFinish: printFinish || 'auto',
          logoOffsetX: logoOffsetX || 0,
          logoOffsetY: logoOffsetY || 0,
          logoPerspectiveMode,
          logoPerspectiveTilt,
          logoRotation,
          logoShearY,
          logoWidthCompression,
          isDemoWatermark: isDemo
        }
      ).then(composited => {
        setGeneratedResult(composited || rawImageResult);
      }).catch(err => {
        console.warn("Product compositing exception fallback:", err);
        setGeneratedResult(rawImageResult);
      });
    } else {
      setGeneratedResult(rawImageResult);
    }
  }, [
    rawImageResult,
    applyLogo,
    logoPosition,
    logoOpacity,
    logoSizePercent,
    logoOffsetX,
    logoOffsetY,
    logoPerspectiveMode,
    logoPerspectiveTilt,
    logoRotation,
    logoShearY,
    logoWidthCompression,
    flyerLogoColorMode,
    customUploadedLogo,
    activeBrand,
    generationType,
    applyFlyerText,
    flyerHeadline,
    flyerSubtext,
    flyerBadge,
    showFlyerBadge,
    flyerInstagram,
    flyerTextStyle,
    flyerTextPosition,
    flyerBadgeBgColor,
    flyerBadgeTextColor,
    flyerHeadlineColor,
    flyerSubtextColor,
    printFinish
  ]);

  // ==========================================
  // IA GENERATION FUNCTIONS
  // ==========================================
  const handleGenerateLogo = async (
    isAlternativeBatch: boolean = false, 
    overrideDesc?: string, 
    overrideBrand?: string,
    overrideColors?: { hex: string; name: string }[]
  ) => {
    const descToUse = (overrideDesc !== undefined ? overrideDesc : logoDescription).trim();
    if (!descToUse || isGenerating) return;

    if (!isMaster && typeof imagesRemaining === 'number' && imagesRemaining <= 0) {
      setShowQuotaModal(true);
      return;
    }

    setGeneratedResult(null);
    setRawImageResult(null);

    try {
      if (!isMaster && profile?.credits !== undefined && profile.credits < 1) {
        throw new Error("QUOTA_EXHAUSTED: Has agotado tu muestra gratuita. Recarga un pack de fichas para continuar creando.");
      }
      const quotaRequired = (!isMaster && (profile?.credits || 0) < 4) ? (profile?.credits || 1) : 4;
      await assertHasQuota(profile.id, profile.isPremium, 'image', auth.currentUser?.email || profile?.email, quotaRequired);
      setIsGenerating(true);

      // HUB DE ATENCIÓN CON IA: FILTRADO DE RUIDO Y DESTILACIÓN DE ADN
      const brandToUse = overrideBrand !== undefined ? overrideBrand : logoBrandName;
      const distilled = distillBrandIntent(brandToUse, descToUse);
      const isPlaceholder = (n?: string) => !n || isPlaceholderBrand(n) || isDesignFeedbackOrInstruction(n);
      
      const realExtractedBrand = !isPlaceholder(distilled.cleanBrandName)
        ? distilled.cleanBrandName
        : (!isPlaceholder(brandToUse) ? brandToUse.trim() : (!isPlaceholder(activeBrand?.name) ? activeBrand!.name.trim() : ''));

      // INMUTABILIDAD ESTRICTA: Si el proyecto activo ya tiene un nombre confirmado, jamás sobrescribirlo con instrucciones
      const fullCommercialBrand = (!isPlaceholder(activeBrand?.name)
        ? activeBrand!.name.trim()
        : (!isPlaceholder(brandToUse) 
            ? brandToUse.trim() 
            : (realExtractedBrand || 'MI MARCA')));
      const brandName = fullCommercialBrand;

      if (realExtractedBrand && !isPlaceholder(realExtractedBrand) && isPlaceholder(activeBrand?.name)) {
        if (activeBrand?.id && activeBrand.id !== 'default_vault_brand') {
          updateDoc(doc(db, 'projects', activeBrand.id), {
            name: realExtractedBrand,
            updatedAt: serverTimestamp()
          }).catch(console.warn);
        }
        if (activeBrand) activeBrand.name = realExtractedBrand;
        setLogoBrandName(realExtractedBrand);
      }

      const cleanLogoConcept = distilled.visualSymbolConcept;
      setBriefingFeedback(distilled);

      // PRIORIDAD ABSOLUTA A LOS COLORES INDICADOS POR EL CLIENTE (AMARILLO Y NEGRO)
      const colors = (overrideColors && overrideColors.length > 0)
        ? overrideColors
        : (distilled.palette.length > 0 
            ? distilled.palette 
            : (selectedCustomColors.length > 0 
                ? selectedCustomColors 
                : (activeBrand?.brandGuidelines 
                    ? [
                        { hex: activeBrand.brandGuidelines.primaryColor, name: 'Primario' },
                        { hex: activeBrand.brandGuidelines.secondaryColor, name: 'Secundario' }
                      ]
                    : undefined)));

      const batchVariationHints = [
        "Estilo minimalista 2D vectorial moderno con formas limpias",
        "Estilo lineal geométrico 2D con líneas finas y trazos precisos",
        "Estilo isotipo dinámico 2D con curvas fluidas y tipografía equilibrada",
        "Estilo emblema moderno 2D con simetría vectorial de alta gama"
      ];
      const hint = isAlternativeBatch ? ` (${batchVariationHints[alternativeBatchCount % batchVariationHints.length]})` : '';

      // Evaluación interna e inteligente de relevancia con el Hub de Asesoría (sin clics)
      const advisoryDna = loadActiveBrandCreativeDna(brandName);
      const relevance = evaluateAdvisoryRelevance(cleanLogoConcept, advisoryDna);
      const strategicContext = relevance.isRelevant && relevance.strategicEnrichment ? ` ${relevance.strategicEnrichment}` : '';
      const colorDirectives = (colors && colors.length > 0) ? ` Colores de marca obligatorios: ${colors.map(c => `${c.name} (${c.hex})`).join(', ')}.` : '';

      const fullPrompt = `Marca: "${brandName}". Logotipo e isotipo vectorial 2D: ${cleanLogoConcept}.${colorDirectives}${hint}.${strategicContext}`;

      const advisoryContext = localStorage.getItem('futura_active_advisory_context') || undefined;

      const result = await generateCreativeImage(fullPrompt, '1:1', undefined, {
        brandName,
        logoStyle: 'Minimalista Vectorial 2D',
        niche: logoDescription,
        colors,
        referenceImage: logoReferenceImage || undefined,
        generationType: 'logos',
        advisoryContext,
        isPremium: profile?.isPremium,
        isMaster,
        userEmail: auth.currentUser?.email || profile?.email,
        activePlan: profile?.activePlan
      });
      
      if (result) {
        const rawVariations = (typeof result === 'object' && Array.isArray(result.variations))
          ? result.variations.filter((v: any) => v && typeof v === 'object' && v.imageUrl)
          : [];

        if (rawVariations.length > 0) {
          const processedVariations = isDemo
            ? await Promise.all(rawVariations.map(async (v: any) => ({
                ...v,
                imageUrl: await applyDemoWatermarkToUrl(v.imageUrl, true)
              })))
            : rawVariations;

          setLogoVariations(processedVariations);
          setInitialProposals(processedVariations);
          setSelectedVariationId(processedVariations[0].id);
          const activeUrl = processedVariations[0].imageUrl || result.imageUrl;
          setRawImageResult(activeUrl);
          setGeneratedResult(activeUrl);
          setRawResultsByMode(prev => ({ ...prev, logos: activeUrl }));
          setResultsByMode(prev => ({ ...prev, logos: activeUrl }));
          setCustomUploadedLogo(activeUrl);
          setIsBrandKitActive(false);

          // Add all 4 variations to session gallery history
          const newBatchItems = processedVariations.map((v: any, i: number) => ({
            id: `logo_${Date.now()}_${i}`,
            url: v.imageUrl,
            title: `${brandName} - ${v.name || `Propuesta ${i + 1}`}`,
            type: 'logo',
            timestamp: Date.now()
          }));
          setSessionGallery(prev => {
            const updated = [...newBatchItems, ...prev].slice(0, 40);
            try { localStorage.setItem('futura_session_gallery', JSON.stringify(updated)); } catch {}
            return updated;
          });
        } else {
          const rawUrl = typeof result === 'string' ? result : (result.imageUrl || '');
          const singleUrl = isDemo ? await applyDemoWatermarkToUrl(rawUrl, true) : rawUrl;
          setLogoVariations([]);
          setInitialProposals([]);
          setRawImageResult(singleUrl);
          setGeneratedResult(singleUrl);
          setRawResultsByMode(prev => ({ ...prev, logos: singleUrl }));
          setResultsByMode(prev => ({ ...prev, logos: singleUrl }));
          setCustomUploadedLogo(singleUrl);
          setIsBrandKitActive(false);

          if (singleUrl) {
            setSessionGallery(prev => {
              const updated = [{
                id: `logo_${Date.now()}`,
                url: singleUrl,
                title: `${brandName} - Logotipo`,
                type: 'logo',
                timestamp: Date.now()
              }, ...prev].slice(0, 40);
              try { localStorage.setItem('futura_session_gallery', JSON.stringify(updated)); } catch {}
              return updated;
            });
          }
        }
        setApplyLogo(true); // Auto-enable logo overlay for subsequent flyer/product generations

        const deductAmt = (!isMaster && (profile?.credits || 0) < 4) ? (profile?.credits || 1) : 4;
        const trackRes = await trackActionConsumption(profile.id, profile.isPremium, 'image', deductAmt);
        const newCons = await getUserConsumption(profile.id, profile.isPremium);
        const newCredits = trackRes?.newCredits !== undefined ? trackRes.newCredits : Math.max(0, (profile?.credits || 1) - deductAmt);

        if (onUpdateProfile) {
          onUpdateProfile({
            ...profile,
            credits: newCredits,
            apiConsumption: newCons
          });
        }

        const calculatedRemaining = isMaster ? 'Ilimitados' : Math.max(0, (newCons?.monthlyImagesLimit ?? (profile?.isPremium ? 100 : 3)) - (newCons?.monthlyImagesUsed ?? 0));
        setLastGenerationFeedback({
          message: isAlternativeBatch 
            ? '¡Nuevo lote de 4 propuestas de diseño generado con éxito!' 
            : '¡4 propuestas creativas generadas con éxito!',
          remainingCredits: calculatedRemaining,
          timestamp: Date.now()
        });

        if (isAlternativeBatch) {
          setAlternativeBatchCount(prev => prev + 1);
        }
      }
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes('QUOTA_EXHAUSTED')) {
        setShowQuotaModal(true);
        return;
      }
      alert(err.message?.includes("CRÍTICO") 
        ? err.message 
        : 'Error al generar el logo. Favor de intentar nuevamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Ejecución automática inmediata cuando el usuario viene de acordar su ADN en el Hub de Asesoría
  useEffect(() => {
    if (pendingAutoGenerate && !isGenerating) {
      const { desc, brand, colors } = pendingAutoGenerate;
      setPendingAutoGenerate(null);
      const timer = setTimeout(() => {
        handleGenerateLogo(false, desc, brand, colors);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [pendingAutoGenerate, isGenerating]);

  // Generar variaciones estilísticas derivadas de un logo seleccionado (Requerimiento 1)
  const handleGenerateVariationsOfLogo = async (targetLogo: { id: string; name: string; imageUrl: string }) => {
    if (isGenerating || isRefiningLogo) return;
    const brandName = (activeBrand?.name && !/^(mi marca|nueva marca)/i.test(activeBrand.name)) ? activeBrand.name : (logoBrandName || 'Mi Marca');
    const colors = selectedCustomColors.length > 0 ? selectedCustomColors : (briefingFeedback?.palette || []);
    
    setIsRefiningLogo(true);
    try {
      await handleGenerateLogo(
        `Variaciones estilísticas y tipográficas refinadas derivadas de ${targetLogo.name} para la marca ${brandName}, explorando nuevas composiciones manteniendo el símbolo con fondo transparente`,
        brandName,
        colors
      );
    } finally {
      setIsRefiningLogo(false);
    }
  };

  const handleRefineLogoProposal = async () => {
    if (!logoAdjustmentInput.trim() || isRefiningLogo || isGenerating) return;
    if (!isMaster && typeof imagesRemaining === 'number' && imagesRemaining <= 0) {
      setShowQuotaModal(true);
      return;
    }

    const currentSelected = logoVariations.find(v => v.id === selectedVariationId) || logoVariations[0];
    const baseImg = currentSelected?.imageUrl || rawImageResult;

    try {
      if (!isMaster && profile?.credits !== undefined && profile.credits < 1) {
        throw new Error("QUOTA_EXHAUSTED: Has agotado tus fichas. Recarga un pack de consumo para continuar regenerando.");
      }
      const quotaRequiredAlt = (!isMaster && (profile?.credits || 0) < 4) ? (profile?.credits || 1) : 4;
      await assertHasQuota(profile.id, profile.isPremium, 'image', auth.currentUser?.email || profile?.email, quotaRequiredAlt);
      setIsRefiningLogo(true);

      const isPlaceholderRefine = (n?: string) => !n || /^(mi negocio|mi marca|mi marca principal|nueva marca|sin nombre|brand|starter|proyecto)( \d+)?$/i.test(n.trim());
      const brandName = (!isPlaceholderRefine(logoBrandName) ? logoBrandName.trim() : (!isPlaceholderRefine(activeBrand?.name) ? activeBrand!.name.trim() : 'Mi Negocio')).trim();
      const colors = selectedCustomColors.length > 0
        ? selectedCustomColors
        : (activeBrand?.brandGuidelines 
            ? [
                { hex: activeBrand.brandGuidelines.primaryColor, name: 'Primario' },
                { hex: activeBrand.brandGuidelines.secondaryColor, name: 'Secundario' }
              ]
            : undefined);

      const intent = interpretBrandIntent({
        brandName,
        userWords: logoDescription,
        existingColors: colors,
        contextType: 'logos',
        adjustmentFeedback: logoAdjustmentInput.trim()
      });

      const fullPrompt = `Marca: "${brandName}". Logotipo e isotipo vectorial 2D: ${intent.symbolConcept}. Ajuste del cliente: ${logoAdjustmentInput.trim()}.`;
      const advisoryContext = localStorage.getItem('futura_active_advisory_context') || undefined;

      const result = await generateCreativeImage(fullPrompt, '1:1', undefined, {
        brandName,
        logoStyle: 'Minimalista Vectorial 2D',
        niche: `${intent.symbolConcept} - Ajuste: ${logoAdjustmentInput.trim()}`,
        colors: intent.colorPalette,
        referenceImage: baseImg || undefined,
        generationType: 'logos',
        advisoryContext,
        isCorrection: true,
        correctionInstruction: logoAdjustmentInput.trim(),
        isPremium: profile?.isPremium,
        isMaster,
        userEmail: auth.currentUser?.email || profile?.email,
        activePlan: profile?.activePlan
      });

      if (result) {
        let activeUrl = "";
        if (typeof result === 'object' && result.variations && result.variations.length > 0) {
          const processedVariations = isDemo
            ? await Promise.all(result.variations.map(async (v: any) => ({
                ...v,
                imageUrl: await applyDemoWatermarkToUrl(v.imageUrl, true)
              })))
            : result.variations;

          setLogoVariations(processedVariations);
          setInitialProposals(processedVariations);
          setSelectedVariationId(processedVariations[0].id);
          activeUrl = processedVariations[0].imageUrl;
        } else {
          const rawUrl = typeof result === 'string' ? result : (result.imageUrl || '');
          activeUrl = isDemo ? await applyDemoWatermarkToUrl(rawUrl, true) : rawUrl;
          if (activeUrl) {
            setLogoVariations(prev => {
              if (prev.length > 0) {
                return prev.map(v => v.id === selectedVariationId ? { ...v, imageUrl: activeUrl } : v);
              }
              return [{ id: 'logo_corrected', name: 'Logotipo Corregido', imageUrl: activeUrl }];
            });
          }
        }

        if (activeUrl) {
          setRawImageResult(activeUrl);
          setGeneratedResult(activeUrl);
          setCustomUploadedLogo(activeUrl);
          setRawResultsByMode(prev => ({ ...prev, logos: activeUrl }));
          setResultsByMode(prev => ({ ...prev, logos: activeUrl }));
        }

        // Update active brand creative DNA
        saveBrandCreativeDna({
          brandId: activeBrand?.id,
          brandName,
          coreConcept: intent.symbolConcept,
          keySymbol: intent.symbolConcept,
          primaryColors: intent.colorPalette,
          styleAesthetic: 'SPE Minimalist 2D Vector',
          recentDirectives: [logoAdjustmentInput.trim()],
          updatedAt: Date.now()
        });

        const deductAmt = (!isMaster && (profile?.credits || 0) < 4) ? (profile?.credits || 1) : 4;
        const trackRes = await trackActionConsumption(profile.id, profile.isPremium, 'image', deductAmt);
        const newCons = await getUserConsumption(profile.id, profile.isPremium);
        const newCredits = trackRes?.newCredits !== undefined ? trackRes.newCredits : Math.max(0, (profile?.credits || 1) - deductAmt);

        if (onUpdateProfile) {
          onUpdateProfile({
            ...profile,
            credits: newCredits,
            apiConsumption: newCons
          });
        }

        const calculatedRemaining = isMaster ? 'Ilimitados' : Math.max(0, (newCons?.monthlyImagesLimit ?? (profile?.isPremium ? 100 : 3)) - (newCons?.monthlyImagesUsed ?? 0));
        setLastGenerationFeedback({
          message: `¡Propuesta refinada con éxito según tu instrucción: "${logoAdjustmentInput.trim()}"!`,
          remainingCredits: calculatedRemaining,
          timestamp: Date.now()
        });
        setLogoAdjustmentInput('');
      }
    } catch (err: any) {
      console.error("Refinement error:", err);
      if (err?.message?.includes('QUOTA_EXHAUSTED')) {
        setShowQuotaModal(true);
        return;
      }
      alert(err?.message || 'Error al aplicar el ajuste al logotipo.');
    } finally {
      setIsRefiningLogo(false);
    }
  };

  const handleGenerateBrandKitFromSelectedLogo = async () => {
    const activeLogo = rawImageResult || customUploadedLogo;
    if (!activeLogo || isGenerating || isGeneratingLockups) return;

    if (!isMaster && isDemo) {
      setQuotaModalReason('membership_required');
      setShowQuotaModal(true);
      return;
    }

    if (!isMaster && typeof imagesRemaining === 'number' && imagesRemaining <= 0) {
      setShowQuotaModal(true);
      return;
    }
    
    try {
      await assertHasQuota(profile.id, profile.isPremium, 'image', auth.currentUser?.email || profile?.email);
      setIsGeneratingLockups(true);

      const isPlaceholderKit = (n?: string) => !n || /^(mi negocio|mi marca|mi marca principal|nueva marca|sin nombre|brand|starter|proyecto)( \d+)?$/i.test(n.trim());
      const finalBrandName = (!isPlaceholderKit(logoBrandName) ? logoBrandName.trim() : (!isPlaceholderKit(activeBrand?.name) ? activeBrand!.name.trim() : 'BRAND')).trim();

      // Generate the 4 official Brand Kit lockups directly from the chosen logo (100% exact design fidelity)
      const lockups = await generateBrandKitFromSelectedLogo(activeLogo, finalBrandName);

      if (lockups && lockups.length > 0) {
        setLogoVariations(lockups);
        setSelectedVariationId(lockups[0].id);
        const activeUrl = lockups[0].imageUrl;
        setRawImageResult(activeUrl);
        setGeneratedResult(activeUrl);
        setCustomUploadedLogo(activeUrl);
        setIsBrandKitActive(true);

        const trackRes = await trackActionConsumption(profile.id, profile.isPremium, 'image');
        const newCons = await getUserConsumption(profile.id, profile.isPremium);
        const newCredits = trackRes?.newCredits !== undefined ? trackRes.newCredits : Math.max(0, (profile?.credits || 110) - 1);

        if (onUpdateProfile) {
          onUpdateProfile({
            ...profile,
            credits: newCredits,
            apiConsumption: newCons
          });
        }

        const calculatedRemaining = isMaster ? 'Ilimitados' : Math.max(0, (newCons?.monthlyImagesLimit ?? (profile?.isPremium ? 100 : 3)) - (newCons?.monthlyImagesUsed ?? 0));
        setLastGenerationFeedback({
          message: '¡Kit de 4 composiciones oficiales desplegado con éxito!',
          remainingCredits: calculatedRemaining,
          timestamp: Date.now()
        });
      }
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes('QUOTA_EXHAUSTED')) {
        setShowQuotaModal(true);
        return;
      }
      alert(err.message?.includes("CRÍTICO") 
        ? err.message 
        : (err.message || 'Error al generar las composiciones oficiales de marca.'));
    } finally {
      setIsGeneratingLockups(false);
    }
  };


  const handleGenerateAsset = async (type: 'flyers' | 'products', overridePrompt?: string) => {
    const rawPrompt = overridePrompt !== undefined ? overridePrompt : (type === 'flyers' ? flyerPrompt : productPrompt);
    const promptText = (rawPrompt || '').trim();
    if (!promptText || isGenerating) return;

    if (!isMaster && !profile.isPremium) {
      setQuotaModalReason('membership_required');
      setShowQuotaModal(true);
      return;
    }

    if (!isMaster && typeof imagesRemaining === 'number' && imagesRemaining <= 0) {
      setQuotaModalReason('quota_exhausted');
      setShowQuotaModal(true);
      return;
    }
    
    // CRITICAL: Do NOT wipe generatedResult or rawImageResult to null so the user NEVER gets a blank screen!
    // The previous render stays active with a sleek loading overlay until the new high-res image arrives.

    try {
      await assertHasQuota(profile.id, profile.isPremium, 'image', auth.currentUser?.email || profile?.email);
      setIsGenerating(true);

      const isPlaceholderBrandName = (n?: string) => !n || /^(mi negocio|mi marca|mi marca principal|nueva marca|sin nombre|brand|starter|proyecto)( \d+)?$/i.test(n.trim());
      const brandName = (activeBrand && !isPlaceholderBrandName(activeBrand.name))
        ? activeBrand.name
        : (!isPlaceholderBrandName(logoBrandName) ? logoBrandName : (!isPlaceholderBrandName(briefingFeedback?.cleanBrandName) ? briefingFeedback!.cleanBrandName : 'Mi Negocio'));
      const styleName = '✨ Magnific AI Relight & Hyper-Detail (8K)';

      // Extract colors from logo & brand guidelines
      const activeLogo = customUploadedLogo || (activeBrand?.logos && activeBrand.logos.length > 0 ? activeBrand.logos[0] : null);
      const brandLogoColors = extractColorsFromLogoOrBrand(activeLogo, activeBrand);
      const chosenColorPreset = FLYER_COLOR_PRESETS.find(p => p.id === selectedFlyerColorPresetId);
      const effectiveColors = (chosenColorPreset && chosenColorPreset.colors.length > 0)
        ? chosenColorPreset.colors
        : (selectedCustomColors.length > 0 ? selectedCustomColors : brandLogoColors);
      
      let fullPrompt = "";
      if (type === 'flyers') {
        const presets = getProvenNichePresets(
          brandName,
          activeBrand?.description || '',
          promptText,
          userSelectedNicheCategory
        );
        const activeScene = (selectedNicheSceneId && presets.scenes.find(s => s.id === selectedNicheSceneId)) || presets.scenes[0];
        
        fullPrompt = buildCreativeFlyerBackgroundPrompt({
          brandName,
          nicheTitle: presets.nicheTitle,
          nicheCategory: presets.category,
          flyerTopic: `${promptText}. Escenario y ambiente: ${activeScene.englishScene}`,
          selectedStyleId: selectedFlyerStyleId,
          selectedColors: effectiveColors
        });
      } else {
        fullPrompt = promptText.trim();
      }

      const colors = effectiveColors;

      const advisoryContext = localStorage.getItem('futura_active_advisory_context') || undefined;
      const refImageToUse = type === 'flyers' ? flyerReferenceImage : productReferenceImage;
      const brandNiche = type === 'flyers'
        ? (activeBrand?.description 
            ? `${activeBrand.name}. Industria y especialidad: ${activeBrand.description}` 
            : `${activeBrand?.name || ''} ${promptText}`)
        : promptText.trim();

      // Evaluación interna e inteligente de relevancia con el Hub de Asesoría (sin clics)
      const advisoryDna = loadActiveBrandCreativeDna(brandName);
      const relevance = evaluateAdvisoryRelevance(promptText, advisoryDna);
      const strategicContext = relevance.isRelevant && relevance.strategicEnrichment ? ` ${relevance.strategicEnrichment}` : '';
      const effectivePrompt = `${fullPrompt}${strategicContext}`;

      const result = await generateCreativeImage(effectivePrompt, selectedFormat, undefined, {
        brandName,
        niche: brandNiche,
        colors,
        referenceImage: refImageToUse || undefined,
        generationType: type,
        mockupType: '✨ Magnific AI Relight & Hyper-Detail (8K)',
        advisoryContext,
        isPremium: profile?.isPremium,
        isMaster,
        userEmail: auth.currentUser?.email || profile?.email,
        activePlan: profile?.activePlan
      });

      if (result) {
        const activeUrl = typeof result === 'string' ? result : (result.imageUrl || '');
        if (type === 'flyers') {
          const presets = getProvenNichePresets(
            brandName,
            activeBrand?.description || '',
            promptText,
            userSelectedNicheCategory
          );

          const isStyleLabel = (t?: string) => !t || /^(estilo|diseño|logotipo|identidad|s[íi]mbolo|simbolo|moderno|minimalista|elegante|sofisticado|premium)(\s*[/+–-]\s*|\s+|$)/i.test(t.trim());
          
          let { headline: h, subtext: s } = extractSmartFlyerCopy(promptText, brandName);
          if (isStyleLabel(h) || !h.trim()) {
            h = presets.badgeLabel || 'SABORES ÚNICOS QUE CONQUISTAN';
            s = `Excelencia, distinción y maestría artesanal en cada detalle · ${brandName}`;
          }

          if (overridePrompt || !flyerHeadline.trim() || flyerHeadline === 'TECNOLOGÍA QUE IMPULSA TU NEGOCIO' || flyerHeadline === 'CALIDAD & DISTINCIÓN') {
            setFlyerHeadline(h);
            setFlyerSubtext(s);
            setFlyerBadge(`${presets.icon} ${brandName.toUpperCase()}`);
          } else {
            setFlyerHeadline(prev => prev.trim() ? prev : h);
            setFlyerSubtext(prev => prev.trim() ? prev : s);
            setFlyerBadge(prev => prev.trim() ? prev : `${presets.icon} ${brandName.toUpperCase()}`);
          }
          setShowFlyerBadge(true);
          setFlyerTextStyle(presets.defaultStyle);
          setApplyFlyerText(true);
          if (activeBrand?.instagram || activeBrand?.brandGuidelines?.instagram) {
            setFlyerInstagram(activeBrand.instagram || activeBrand.brandGuidelines?.instagram || '');
          }
          const brandLogo = (activeBrand?.logos && activeBrand.logos.length > 0) ? activeBrand.logos[0] : null;
          if (brandLogo && !customUploadedLogo) {
            setCustomUploadedLogo(brandLogo);
          }
          setApplyLogo(true);
        } else if (type === 'products') {
          const catalogItem = selectedMockupId ? MOCKUP_CATEGORIES.flatMap(c => c.items).find(i => i.id === selectedMockupId) : null;
          if (catalogItem) {
            setLogoPosition(catalogItem.defaultPosition);
            setLogoSizePercent(catalogItem.defaultSizePercent);
          } else {
            setLogoPosition('center-product');
            setLogoSizePercent(24);
          }
          setLogoOpacity(1.0);
          const brandLogo = (activeBrand?.logos && activeBrand.logos.length > 0) ? activeBrand.logos[0] : null;
          if (brandLogo && !customUploadedLogo) {
            setCustomUploadedLogo(brandLogo);
          }
          setApplyLogo(true);
        }
        if (activeUrl) {
          const effectiveActiveUrl = isDemo ? await applyDemoWatermarkToUrl(activeUrl, true) : activeUrl;
          setRawImageResult(effectiveActiveUrl);
          setGeneratedResult(effectiveActiveUrl);
          setRawResultsByMode(prev => ({ ...prev, [type]: effectiveActiveUrl }));
          setResultsByMode(prev => ({ ...prev, [type]: effectiveActiveUrl }));
          setSessionGallery(prev => {
            const updated = [{
              id: `asset_${Date.now()}`,
              url: effectiveActiveUrl,
              title: `${brandName} - ${type === 'flyers' ? 'Flyer Publicitario' : 'Mockup 3D'}`,
              type,
              timestamp: Date.now()
            }, ...prev].slice(0, 40);
            try { localStorage.setItem('futura_session_gallery', JSON.stringify(updated)); } catch {}
            return updated;
          });

          const trackRes = await trackActionConsumption(profile.id, profile.isPremium, 'image');
          const newCons = await getUserConsumption(profile.id, profile.isPremium);
          const newCredits = trackRes?.newCredits !== undefined ? trackRes.newCredits : Math.max(0, (profile?.credits || 110) - 1);

          if (onUpdateProfile) {
            onUpdateProfile({
              ...profile,
              credits: newCredits,
              apiConsumption: newCons
            });
          }

          const calculatedRemaining = isMaster ? 'Ilimitados' : Math.max(0, (newCons?.monthlyImagesLimit ?? (profile?.isPremium ? 100 : 3)) - (newCons?.monthlyImagesUsed ?? 0));
          setLastGenerationFeedback({
            message: type === 'flyers' ? '¡Flyer publicitario creado con éxito!' : '¡Fotografía de producto creada con éxito!',
            remainingCredits: calculatedRemaining,
            timestamp: Date.now()
          });
        } else {
          throw new Error("No se pudo obtener el render de la imagen. Por favor reintenta.");
        }
      } else {
        throw new Error("El motor de diseño no devolvió un resultado. Por favor reintenta.");
      }
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes('QUOTA_EXHAUSTED')) {
        setShowQuotaModal(true);
        return;
      }
      alert(err.message?.includes("CRÍTICO") 
        ? err.message 
        : (err.message || 'Error al generar el diseño publicitario. Favor de intentar nuevamente.'));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApplyCorrection = async () => {
    if (!correctionPrompt.trim() || !generatedResult || isGenerating || isApplyingCorrection) return;

    if (!isMaster && typeof imagesRemaining === 'number' && imagesRemaining <= 0) {
      setShowQuotaModal(true);
      return;
    }

    const lowerCorrection = correctionPrompt.toLowerCase().trim();
    const isPureLogoPositionCorrection = 
      (lowerCorrection.includes('logo') || lowerCorrection.includes('marca')) &&
      (lowerCorrection.includes('centro') || lowerCorrection.includes('arriba') || lowerCorrection.includes('abajo') || lowerCorrection.includes('derecha') || lowerCorrection.includes('izquierda') || lowerCorrection.includes('fondo') || lowerCorrection.includes('marca de agua') || lowerCorrection.includes('opacidad') || lowerCorrection.includes('sutil'));

    // If user asked to reposition the logo, apply it immediately without consuming credit
    if (isPureLogoPositionCorrection && generationType !== 'logos') {
      if (lowerCorrection.includes('fondo') || lowerCorrection.includes('marca de agua') || lowerCorrection.includes('sutil') || lowerCorrection.includes('translucid')) {
        setLogoPosition('center-watermark');
        setLogoOpacity(0.20);
        setLogoSizePercent(65);
        setApplyLogo(true);
      } else if (lowerCorrection.includes('arriba') && lowerCorrection.includes('izquierda')) {
        setLogoPosition('top-left');
        setLogoOpacity(1.0);
        setApplyLogo(true);
      } else if (lowerCorrection.includes('arriba') && (lowerCorrection.includes('centro') || lowerCorrection.includes('medio'))) {
        setLogoPosition('top-center');
        setLogoOpacity(1.0);
        setApplyLogo(true);
      } else if (lowerCorrection.includes('arriba') && lowerCorrection.includes('derecha')) {
        setLogoPosition('top-right');
        setLogoOpacity(1.0);
        setApplyLogo(true);
      } else if (lowerCorrection.includes('abajo') && lowerCorrection.includes('izquierda')) {
        setLogoPosition('bottom-left');
        setLogoOpacity(1.0);
        setApplyLogo(true);
      } else if (lowerCorrection.includes('abajo') && (lowerCorrection.includes('centro') || lowerCorrection.includes('medio'))) {
        setLogoPosition('bottom-center');
        setLogoOpacity(1.0);
        setApplyLogo(true);
      } else if (lowerCorrection.includes('abajo') && lowerCorrection.includes('derecha')) {
        setLogoPosition('bottom-right');
        setLogoOpacity(1.0);
        setApplyLogo(true);
      } else if (lowerCorrection.includes('centro') || lowerCorrection.includes('medio')) {
        setLogoPosition('center-watermark');
        setLogoOpacity(0.20);
        setLogoSizePercent(65);
        setApplyLogo(true);
      }
      setCorrectionPrompt('');
      return;
    }

    if (generationType !== 'logos' && !isMaster && !profile.isPremium) {
      setQuotaModalReason('membership_required');
      setShowQuotaModal(true);
      return;
    }

    try {
      await assertHasQuota(profile.id, profile.isPremium, 'correction', auth.currentUser?.email || profile?.email);
      setIsApplyingCorrection(true);

      const brandName = logoBrandName.trim() || (activeBrand ? activeBrand.name : 'Mi Negocio');
      
      let baseConcept = "";
      if (generationType === 'logos') {
        baseConcept = `Modificación y corrección de logotipo para la marca "${brandName}". Concepto inicial: ${logoDescription || 'logotipo minimalista'}. CORRECCIÓN SOLICITADA POR EL USUARIO: ${correctionPrompt.trim()}. Aplica esta corrección de forma precisa sobre el diseño anterior, manteniendo geometría simétrica de lujo y alta resolución.`;
      } else if (generationType === 'flyers') {
        baseConcept = `Diseño de flyer publicitario para "${brandName}". Tema comercial: ${flyerPrompt}. CORRECCIÓN SOLICITADA: ${correctionPrompt.trim()}. Mostrar las herramientas, computadoras, equipos físicos y entorno del negocio. REGLA ESTRICTA: Cero personas, sin modelos humanos, sin rostros, sin mujeres ni hombres, solo el entorno profesional y los equipos.`;
      } else {
        baseConcept = `Fotografía de producto comercial para "${brandName}". Sujeto: ${productPrompt}. CORRECCIÓN SOLICITADA: ${correctionPrompt.trim()}. Iluminación de estudio 8K, sin personas.`;
      }

      const advisoryContext = localStorage.getItem('futura_active_advisory_context') || undefined;
      const refImageToPass = generationType === 'logos' 
        ? (rawImageResult || generatedResult || undefined)
        : (generationType === 'flyers' 
            ? (rawImageResult || generatedResult || flyerReferenceImage || undefined) 
            : (rawImageResult || generatedResult || productReferenceImage || undefined));

      const result = await generateCreativeImage(baseConcept, generationType === 'flyers' ? selectedFormat : '1:1', undefined, {
        brandName,
        logoStyle: '✨ Magnific AI Relight & Hyper-Detail (8K)',
        niche: baseConcept,
        referenceImage: refImageToPass,
        generationType,
        mockupType: '✨ Magnific AI Relight & Hyper-Detail (8K)',
        advisoryContext,
        isCorrection: true,
        correctionInstruction: correctionPrompt.trim(),
        isPremium: profile?.isPremium,
        isMaster,
        activePlan: profile?.activePlan,
        userEmail: auth.currentUser?.email || profile?.email
      });

      if (result) {
        let activeUrl = "";
        if (typeof result === 'object' && result.variations && result.variations.length > 0) {
          const processedVariations = isDemo
            ? await Promise.all(result.variations.map(async (v: any) => ({
                ...v,
                imageUrl: await applyDemoWatermarkToUrl(v.imageUrl, true)
              })))
            : result.variations;
          setLogoVariations(processedVariations);
          setInitialProposals(processedVariations);
          setSelectedVariationId(processedVariations[0].id);
          activeUrl = processedVariations[0].imageUrl || result.imageUrl || '';
          setIsBrandKitActive(false);
        } else {
          const rawUrl = typeof result === 'string' ? result : (result.imageUrl || '');
          activeUrl = isDemo ? await applyDemoWatermarkToUrl(rawUrl, true) : rawUrl;
        }

        if (activeUrl) {
          setRawImageResult(activeUrl);
          setGeneratedResult(activeUrl);
          setRawResultsByMode(prev => ({ ...prev, [generationType]: activeUrl }));
          setResultsByMode(prev => ({ ...prev, [generationType]: activeUrl }));
          if (generationType === 'logos') {
            setCustomUploadedLogo(activeUrl);
            setLogoVariations(prev => {
              if (prev.length > 0) {
                return prev.map(v => v.id === selectedVariationId ? { ...v, imageUrl: activeUrl } : v);
              }
              return [{ id: 'logo_corrected', name: 'Logotipo Corregido', imageUrl: activeUrl }];
            });
          }
        }
        setCorrectionPrompt('');
      }

      const trackRes = await trackActionConsumption(profile.id, profile.isPremium, 'correction', 0.5);
      const newCons = await getUserConsumption(profile.id, profile.isPremium);
      const newCredits = trackRes?.newCredits !== undefined ? trackRes.newCredits : Math.max(0, Number(((profile?.credits || 0) - 0.5).toFixed(1)));
      if (onUpdateProfile) {
        onUpdateProfile({
          ...profile,
          credits: newCredits,
          apiConsumption: newCons
        });
      }
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes('QUOTA_EXHAUSTED')) {
        setShowQuotaModal(true);
        return;
      }
      alert(err.message?.includes("CRÍTICO") ? err.message : 'Error al aplicar corrección. Favor de intentar nuevamente.');
    } finally {
      setIsApplyingCorrection(false);
    }
  };

  // ==========================================
  // SAVE & EXPORT FUNCTIONS
  // ==========================================
  const handleSaveToGallery = async () => {
    if (!generatedResult || isSaving) return;
    setIsSaving(true);

    try {
      const promptText = generationType === 'logos' 
        ? logoDescription 
        : (generationType === 'flyers' ? flyerPrompt : productPrompt);
      const styleName = generationType === 'logos' 
        ? selectedLogoStyle 
        : (generationType === 'flyers' ? selectedFlyerStyle : selectedProductStyle);

      // Compress image for safe Firestore storage (<1MB limit)
      const compressedImage = await compressImage(generatedResult, 900, 0.75);
      const uid = auth.currentUser?.uid || profile?.id || 'futura_user';

      await addDoc(collection(db, 'saved_assets'), {
        ownerId: uid,
        imageUrl: compressedImage,
        strategy: generationType === 'logos' 
          ? `Logotipo generado para: ${promptText}. Estilo: ${styleName}.`
          : `Diseño publicitario (${generationType}) generado para: ${promptText}. Formato: ${selectedFormat}.`,
        format: generationType === 'logos' ? 'Logotipo' : selectedFormat,
        style: styleName,
        brandName: activeBrand?.name || 'Marca General',
        createdAt: serverTimestamp()
      });
      alert('¡Diseño guardado exitosamente en tu Galería!');
    } catch (err: any) {
      console.error("Save Error:", err);
      alert(`Error al guardar en la Galería: ${err.message || 'Intente nuevamente'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSetAsOfficialLogo = async () => {
    if (!generatedResult || !selectedBrandId || isSaving) return;
    setIsSaving(true);
    try {
      const targetBrand = projectsList.find(p => p.id === selectedBrandId);
      if (!targetBrand) {
        alert('Marca seleccionada no encontrada.');
        return;
      }
      
      const compressedLogo = await compressImage(generatedResult, 600, 0.8);
      await updateDoc(doc(db, 'projects', selectedBrandId), {
        logos: [compressedLogo]
      });
      alert(`¡Logo asignado exitosamente como logo oficial de "${targetBrand.name}"!`);
    } catch (err: any) {
      console.error("Error setting official logo:", err);
      alert(`Error al asignar el logo a la marca: ${err.message || 'Intente nuevamente'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAll4VariantsToBrand = async (targetBrandId?: string) => {
    const brandIdToUse = targetBrandId || selectedBrandId;
    if (!brandIdToUse) {
      setShowBrandSelector(true);
      return;
    }

    if (logoVariations.length === 0 || isSaving) return;
    setIsSaving(true);

    try {
      const targetBrand = projectsList.find(p => p.id === brandIdToUse);
      if (!targetBrand) {
        alert('Marca no encontrada.');
        return;
      }

      // Compress all 4 variations for optimal Firestore storage (<150kb each)
      const compressedVariations = await Promise.all(
        logoVariations.map(async (v) => ({
          id: v.id,
          name: v.name,
          imageUrl: await compressImage(v.imageUrl, 750, 0.85),
          description: (v as any).description || ''
        }))
      );

      const logosList = compressedVariations.map(v => v.imageUrl);

      await updateDoc(doc(db, 'projects', brandIdToUse), {
        logos: logosList,
        logoVariations: compressedVariations,
        updatedAt: serverTimestamp()
      });

      alert(`¡Las 4 variantes oficiales del Kit de Marca se han guardado con éxito en "${targetBrand.name}"! Ahora podrás usarlas individualmente en tus Flyers y Productos.`);
      setShowBrandSelector(false);
    } catch (err: any) {
      console.error("Error saving brand kit variations to brand:", err);
      alert(`Error al guardar las 4 variantes: ${err.message || 'Intente nuevamente'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateBrandWith4Variants = async (nameOverride?: string) => {
    const finalName = (nameOverride || newBrandName || logoBrandName || (activeBrand ? activeBrand.name : '') || 'Nueva Marca').trim();
    if (!finalName || isSaving || logoVariations.length === 0) return;
    setIsSaving(true);
    try {
      const uid = auth.currentUser?.uid || profile?.id || 'futura_user';

      // Compress all 4 variations for optimal Firestore storage (<150kb each)
      const compressedVariations = await Promise.all(
        logoVariations.map(async (v) => ({
          id: v.id,
          name: v.name,
          imageUrl: await compressImage(v.imageUrl, 750, 0.85),
          description: (v as any).description || ''
        }))
      );

      const logosList = compressedVariations.map(v => v.imageUrl);

      const newProject = {
        name: finalName,
        description: logoDescription ? `Especialidad: ${logoDescription}\nTono: Profesional y Persuasivo.` : `Marca creada con Kit Oficial de 4 Variantes de Logotipo.`,
        logos: logosList,
        logoVariations: compressedVariations,
        trainingMaterial: [],
        methodology: 'SPE',
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'projects'), newProject);
      setSelectedBrandId(docRef.id);
      setNewBrandName('');
      setIsCreatingNewBrand(false);
      setShowBrandSelector(false);
      setRewardBrandName(finalName);
      setShowFirstBrandReward(true);
    } catch (err: any) {
      console.error("Error creating new brand with 4 variants:", err);
      alert(`Error al crear la nueva marca: ${err.message || 'Intente nuevamente'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateBrandAndSave = async () => {
    if (isBrandKitActive && logoVariations.length === 4) {
      await handleCreateBrandWith4Variants(newBrandName);
      return;
    }

    if (!newBrandName.trim() || !generatedResult || isSaving) return;
    setIsSaving(true);
    try {
      const isLogoGen = generationType === 'logos';
      const compressedImg = await compressImage(generatedResult, 800, 0.75);
      const uid = auth.currentUser?.uid || profile?.id || 'futura_user';

      const newProject = {
        name: newBrandName,
        description: `Misión: Dominar el nicho de mercado con impacto y efectividad.\nVisión: Sistema de conversión SPE.\nValores: Autenticidad, Métricas Claras.\nTono: Persuasivo de alta conversión.`,
        logos: isLogoGen ? [compressedImg] : [],
        trainingMaterial: isLogoGen ? [] : [compressedImg],
        methodology: 'SPE',
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      const docRef = await addDoc(collection(db, 'projects'), newProject);
      setSelectedBrandId(docRef.id);
      setNewBrandName('');
      setIsCreatingNewBrand(false);
      setShowBrandSelector(false);
      setRewardBrandName(newProject.name);
      setShowFirstBrandReward(true);
    } catch (err: any) {
      console.error("Error creating brand and saving:", err);
      alert(`Error al crear la marca: ${err.message || 'Intente nuevamente'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendToBrand = async (brandId: string) => {
    if (!generatedResult || isSendingToBrand) return;
    setIsSendingToBrand(true);

    try {
      const targetBrand = projectsList.find(p => p.id === brandId);
      if (!targetBrand) {
        alert('Marca no encontrada.');
        return;
      }

      const compressedImg = await compressImage(generatedResult, 800, 0.75);

      if (generationType === 'logos') {
        const updatedLogos = [...(targetBrand.logos || []).slice(-5), compressedImg];
        await updateDoc(doc(db, 'projects', brandId), {
          logos: updatedLogos,
          updatedAt: serverTimestamp()
        });
      } else if (generationType === 'flyers') {
        const newFlyer: BrandFlyer = {
          id: `flyer_${Date.now()}`,
          imageUrl: compressedImg,
          headline: flyerHeadline || 'Flyer Publicitario',
          subtext: flyerSubtext,
          badge: showFlyerBadge ? flyerBadge : undefined,
          format: selectedFormat,
          prompt: flyerPrompt,
          style: selectedFlyerStyle,
          logoUrl: customUploadedLogo || undefined,
          createdAt: new Date().toISOString()
        };
        const currentFlyers = targetBrand.savedFlyers || [];
        const updatedFlyers = [newFlyer, ...currentFlyers.filter(f => f.imageUrl !== compressedImg)].slice(0, 24);
        await updateDoc(doc(db, 'projects', brandId), {
          savedFlyers: updatedFlyers,
          updatedAt: serverTimestamp()
        });
      } else {
        // Mockups: guardar en campo dedicado savedMockups (no contaminar trainingMaterial)
        const newMockup = {
          id: `mockup_${Date.now()}`,
          imageUrl: compressedImg,
          prompt: productPrompt,
          createdAt: new Date().toISOString()
        };
        const currentMockups = (targetBrand as any).savedMockups || [];
        const updatedMockups = [newMockup, ...currentMockups].slice(0, 20);
        await updateDoc(doc(db, 'projects', brandId), {
          savedMockups: updatedMockups,
          updatedAt: serverTimestamp()
        });
      }

      alert(`¡Diseño agregado exitosamente a la marca "${targetBrand.name}"!`);
      setShowBrandSelector(false);
    } catch (err: any) {
      console.error("Error sending design to brand project:", err);
      alert(`Error al enviar el diseño a la marca: ${err.message || 'Intente nuevamente'}`);
    } finally {
      setIsSendingToBrand(false);
    }
  };

  const handleMoveToTrash = (itemUrl: string) => {
    const itemToTrash = sessionGallery.find(item => item.url === itemUrl) || {
      id: `asset_${Date.now()}`,
      url: itemUrl,
      title: `${activeBrand?.name || 'Diseño'} - ${generationType === 'logos' ? 'Logo' : generationType === 'flyers' ? 'Flyer' : 'Producto'}`,
      type: generationType,
      timestamp: Date.now()
    };

    setSessionGallery(prev => {
      const filtered = prev.filter(i => i.url !== itemUrl);
      try { localStorage.setItem('futura_session_gallery', JSON.stringify(filtered)); } catch {}
      return filtered;
    });

    setTrashGallery(prev => {
      const updated = [itemToTrash, ...prev.filter(i => i.url !== itemUrl)].slice(0, 50);
      try { localStorage.setItem('futura_trash_gallery', JSON.stringify(updated)); } catch {}
      return updated;
    });

    if (generatedResult === itemUrl || rawImageResult === itemUrl) {
      const remaining = sessionGallery.filter(i => i.url !== itemUrl);
      if (remaining.length > 0) {
        setGeneratedResult(remaining[0].url);
        setRawImageResult(remaining[0].url);
      } else {
        setGeneratedResult(null);
        setRawImageResult(null);
      }
    }
  };

  const handleRestoreFromTrash = (item: { id: string; url: string; title: string; type: string; timestamp: number }) => {
    setTrashGallery(prev => {
      const filtered = prev.filter(i => i.url !== item.url);
      try { localStorage.setItem('futura_trash_gallery', JSON.stringify(filtered)); } catch {}
      return filtered;
    });

    setSessionGallery(prev => {
      const updated = [item, ...prev.filter(i => i.url !== item.url)].slice(0, 40);
      try { localStorage.setItem('futura_session_gallery', JSON.stringify(updated)); } catch {}
      return updated;
    });

    setGeneratedResult(item.url);
    setRawImageResult(item.url);
  };

  const handleDeletePermanently = (itemUrl: string) => {
    setTrashGallery(prev => {
      const filtered = prev.filter(i => i.url !== itemUrl);
      try { localStorage.setItem('futura_trash_gallery', JSON.stringify(filtered)); } catch {}
      return filtered;
    });
  };

  const handleEmptyTrash = () => {
    setTrashGallery([]);
    try { localStorage.removeItem('futura_trash_gallery'); } catch {}
  };

  const handleQuickRegenerate = () => {
    if (isGenerating) return;
    if (!isMaster && typeof imagesRemaining === 'number' && imagesRemaining <= 0) {
      setShowQuotaModal(true);
      return;
    }
    if (generationType === 'logos') {
      handleGenerateLogo(true);
    } else if (generationType === 'flyers') {
      if (!flyerPrompt.trim()) {
        setFlyerPrompt(activeBrand ? `${activeBrand.name}. Soluciones de innovación y crecimiento digital.` : 'Publicidad comercial de alto impacto.');
      }
      handleGenerateAsset('flyers');
    } else if (generationType === 'products') {
      if (!productPrompt.trim()) {
        setProductPrompt(activeBrand ? `Mockup publicitario para ${activeBrand.name}` : 'Mockup comercial premium');
      }
      handleGenerateAsset('products');
    }
  };

  const handleUseLogoInFlyers = () => {
    if (!isMaster && !profile.isPremium) {
      setQuotaModalReason('membership_required');
      setShowQuotaModal(true);
      return;
    }

    let chosenLogo = customUploadedLogo || rawImageResult || generatedResult;
    if (!chosenLogo) return;

    // Convertir SVG a transparente nativo eliminando el rect de fondo
    if (typeof chosenLogo === 'string' && chosenLogo.includes('data:image/svg+xml')) {
      try {
        let svgStr = '';
        if (chosenLogo.includes(';base64,')) {
          const b64 = chosenLogo.split(';base64,')[1];
          svgStr = decodeURIComponent(escape(atob(b64)));
        } else {
          svgStr = decodeURIComponent(chosenLogo.split('data:image/svg+xml,')[1]);
        }
        const transparentSvg = svgStr.replace(/<rect\s+width="100%"\s+height="100%"[^>]*\/>/gi, '');
        chosenLogo = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(transparentSvg)))}`;
      } catch (e) {
        console.warn("[FUTURA UI] Error convirtiendo SVG a transparente:", e);
      }
    }

    setCustomUploadedLogo(chosenLogo);
    setApplyLogo(true);
    setGenerationType('flyers');
    setRawImageResult(null);
    setGeneratedResult(null);

    // PROPAGACIÓN DE CONTEXTO Y MARKETING COHERENTE AL MOTOR DE FLYERS
    const bName = activeBrand?.name || logoBrandName || 'MI NEGOCIO';
    const bContext = `${bName} ${logoDescription || ''} ${briefingFeedback?.nicheName || ''}`.toLowerCase();
    const kit = getNicheMarketingKit(bName, bContext, selectedCustomColors);

    setFlyerHeadline(kit.flyerHeadline);
    setFlyerSubtext(kit.flyerSubtext);
    setFlyerBadge(kit.flyerBadge);
    setShowFlyerBadge(true);
    setFlyerCta(kit.flyerCta);
    setFlyerPrompt(kit.flyerPrompt);
    if (kit.flyerStyleId) {
      setSelectedFlyerStyle(kit.flyerStyleId);
    }
    setActiveRetouchAccordion('text');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderCalibratedMockupItem = async (
    template: MockupTemplate,
    finish: MockupFinish = template.defaultFinish,
    logoUrlOverride?: string
  ) => {
    try {
      setIsGenerating(true);
      setSelectedMockupTemplate(template);
      setSelectedMockupFinish(finish);

      const effectiveLogo = logoUrlOverride || customUploadedLogo || (activeBrand?.logoDataUrlOrSvg) || rawResultsByMode.logos || resultsByMode.logos || generatedResult;
      if (!effectiveLogo) {
        alert("Por favor genera o selecciona un logotipo primero para estamparlo en el mockup.");
        setIsGenerating(false);
        return;
      }

      const cleanLogoCv = await createTransparentLogoCanvas(effectiveLogo);
      const resultCv = await renderPreCalibratedMockup(template, cleanLogoCv, finish);
      const dataUrl = resultCv.toDataURL('image/jpeg', 0.98);

      setGeneratedResult(dataUrl);
      setRawImageResult(dataUrl);
      setResultsByMode(prev => ({ ...prev, products: dataUrl }));
      setRawResultsByMode(prev => ({ ...prev, products: dataUrl }));
    } catch (err: any) {
      console.error("Error renderizando mockup pre-calibrado:", err);
      alert("Error al componer el mockup: " + (err?.message || err));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUseLogoInMockups = () => {
    if (!isMaster && !profile.isPremium) {
      setQuotaModalReason('membership_required');
      setShowQuotaModal(true);
      return;
    }

    let chosenLogo = customUploadedLogo || rawImageResult || generatedResult;
    if (!chosenLogo) return;

    if (typeof chosenLogo === 'string' && chosenLogo.includes('data:image/svg+xml')) {
      try {
        let svgStr = '';
        if (chosenLogo.includes(';base64,')) {
          const b64 = chosenLogo.split(';base64,')[1];
          svgStr = decodeURIComponent(escape(atob(b64)));
        } else {
          svgStr = decodeURIComponent(chosenLogo.split('data:image/svg+xml,')[1]);
        }
        const transparentSvg = svgStr.replace(/<rect\s+width="100%"\s+height="100%"[^>]*\/>/gi, '');
        chosenLogo = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(transparentSvg)))}`;
      } catch (e) {
        console.warn("[FUTURA UI] Error convirtiendo SVG a transparente:", e);
      }
    }

    setCustomUploadedLogo(chosenLogo);
    setGenerationType('products');

    // PROPAGACIÓN DE CONTEXTO Y MARKETING COHERENTE AL MOTOR DE MOCKUPS 3D
    const bName = activeBrand?.name || logoBrandName || 'MI NEGOCIO';
    const bContext = `${bName} ${logoDescription || ''} ${briefingFeedback?.nicheName || ''}`.toLowerCase();
    const kit = getNicheMarketingKit(bName, bContext, selectedCustomColors);
    setProductPrompt(kit.mockupPrompt);

    // Renderizado instantáneo de la primera plantilla pre-calibrada
    renderCalibratedMockupItem(CALIBRATED_MOCKUP_TEMPLATES[0], CALIBRATED_MOCKUP_TEMPLATES[0].defaultFinish, chosenLogo);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUseMockupInFlyers = () => {
    if (!isMaster && !profile.isPremium) {
      setQuotaModalReason('membership_required');
      setShowQuotaModal(true);
      return;
    }

    if (!generatedResult) return;
    const mockupImage = generatedResult;
    const brandName = activeBrand?.name || 'Tu Marca';
    setGenerationType('flyers');
    setRawImageResult(mockupImage);
    setGeneratedResult(mockupImage);
    setApplyFlyerText(true);
    setFlyerHeadline('CALIDAD & DISTINCIÓN');
    setFlyerSubtext(`Vive la experiencia oficial de nuestra marca · ${brandName}`);
    setFlyerBadge('MERCHANDISING OFICIAL');
    setShowFlyerBadge(true);
    setApplyLogo(false); // The product already has the 3D logo stamped!
    setActiveRetouchAccordion('text');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  
  // Copywriting & Content Hub States
  const [copyPrompt, setCopyPrompt] = useState('');
  const [generatedCopy, setGeneratedCopy] = useState<string>('');
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [copyNetwork, setCopyNetwork] = useState<'instagram' | 'facebook' | 'whatsapp' | 'email'>('instagram');

  const handleGenerateCopy = async (promptOverride?: string) => {
    const promptToUse = (promptOverride || copyPrompt || flyerPrompt || 'Promoción y lanzamiento oficial de marca').trim();
    if (isGenerating) return;
    try {
      setIsGenerating(true);
      await assertHasQuota(profile.id, profile.isPremium, 'consult', auth.currentUser?.email || profile?.email);
      const bName = (activeBrand && activeBrand.name) ? activeBrand.name : (logoBrandName || 'Nuestra Marca');
      const bDesc = activeBrand?.description || 'Comercio y servicios profesionales';
      
      const copyResponse = await generateSocialCopy(
        promptToUse,
        bName,
        bDesc,
        copyNetwork
      );

      if (copyResponse) {
        setGeneratedCopy(copyResponse);
        setResultsByMode(prev => ({ ...prev, copys: copyResponse }));
        recordUserFeedback({
          brandName: bName,
          assetType: 'social_copy' as any,
          action: 'like'
        });
      }
    } catch (err: any) {
      console.error('Error generando copy:', err);
      alert('No se pudo generar el copy publicitario: ' + (err?.message || 'Reintenta'));
    } finally {
      setIsGenerating(false);
    }
  };

  const [isVectorizing, setIsVectorizing] = useState(false);
  const handleDownloadSvgVector = async (urlOverride?: string) => {
    let targetUrl = urlOverride || generatedResult;
    if (!targetUrl) return;
    try {
      setIsVectorizing(true);
      const svgData = await vectorizeImageToSvg(targetUrl, {
        threshold: 128,
        colorMode: 'monochrome',
        fillColor: '#18181B'
      });
      const brandNameClean = (logoBrandName.trim() || activeBrand?.name || 'futura-brand').toLowerCase().replace(/\s+/g, '-');
      downloadSvgFile(svgData, `${brandNameClean}-vector-oficial.svg`);
      recordUserFeedback({
        brandName: logoBrandName || activeBrand?.name || 'Mi Marca',
        assetType: 'logo',
        action: 'download'
      });
    } catch (err) {
      console.error('Error al vectorizar SVG:', err);
      alert('No se pudo generar el vector SVG de esta variante.');
    } finally {
      setIsVectorizing(false);
    }
  };

  const handleDownloadImage = async (urlOverride?: string) => {
    let targetUrl = urlOverride || generatedResult;
    if (!targetUrl || typeof targetUrl !== 'string') return;
    if (isDemo) {
      targetUrl = await applyDemoWatermarkToUrl(targetUrl, true);
    }
    const dateStr = new Date().toISOString().slice(0, 10);
    const isSvg = targetUrl.startsWith('data:image/svg+xml');
    const extension = isSvg ? 'svg' : (generationType === 'logos' ? 'png' : 'jpg');
    const filename = `futura-${generationType === 'logos' ? 'logo' : 'diseno'}-${dateStr}.${extension}`;
    
    // For base64 data URIs, download directly
    if (targetUrl.startsWith('data:')) {
      const link = document.createElement('a');
      link.download = filename;
      link.href = targetUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    
    // For external URLs, fetch as blob then download
    try {
      const response = await fetch(targetUrl);
      if (response.ok) {
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = filename;
        link.href = blobUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
      } else {
        window.open(targetUrl, '_blank');
      }
    } catch {
      window.open(targetUrl, '_blank');
    }
  };

  const handleDownloadAllVariants = async () => {
    if (!logoVariations || logoVariations.length === 0) return;
    const brandNameSanitized = (logoBrandName.trim() || activeBrand?.name || 'LOGO').replace(/[^a-zA-Z0-9_-]/g, '_');
    
    for (let i = 0; i < logoVariations.length; i++) {
      const v = logoVariations[i];
      try {
        const effectiveUrl = isDemo ? await applyDemoWatermarkToUrl(v.imageUrl, true) : v.imageUrl;
        const isSvg = effectiveUrl.startsWith('data:image/svg+xml');
        const ext = isSvg ? 'svg' : 'png';
        const cleanName = (v.name || `Variante_${i + 1}`).replace(/[^a-zA-Z0-9_-]/g, '_');
        const filename = `${brandNameSanitized}_${cleanName}.${ext}`;
        
        const link = document.createElement('a');
        link.download = filename;
        link.href = effectiveUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        await new Promise(r => setTimeout(r, 250));
      } catch (err) {
        console.error('Error downloading variant', i, err);
      }
    }
  };

  // ==========================================
  // CANVAS EDITOR LIFECYCLE
  // ==========================================
  useEffect(() => {
    let internalCanvas: fabric.Canvas | null = null;

    if (isEditingInCanvas && canvasRef.current && generatedResult) {
      const timer = setTimeout(() => {
        if (!canvasRef.current || !canvasContainerRef.current) return;

        // Calculate size based on container
        const containerWidth = canvasContainerRef.current.clientWidth || 500;
        const containerHeight = canvasContainerRef.current.clientHeight || 500;

        internalCanvas = new fabric.Canvas(canvasRef.current, {
          width: containerWidth,
          height: containerHeight,
          backgroundColor: '#070707'
        });

        // Load the background image
        fabric.Image.fromURL(generatedResult, (img) => {
          if (!internalCanvas) return;
          
          const canvasWidth = internalCanvas.getWidth();
          const canvasHeight = internalCanvas.getHeight();
          const scale = Math.min(canvasWidth / (img.width || 1), canvasHeight / (img.height || 1));

          img.set({
            selectable: false,
            evented: false,
            scaleX: scale,
            scaleY: scale,
            left: (canvasWidth - (img.width || 0) * scale) / 2,
            top: (canvasHeight - (img.height || 0) * scale) / 2
          });

          internalCanvas.add(img);
          internalCanvas.sendToBack(img);

          // Add active brand logo as a layer if available (only for flyers and products)
          if (customUploadedLogo && generationType !== 'logos') {
             const isBase64 = customUploadedLogo.startsWith('data:');
             fabric.Image.fromURL(customUploadedLogo, (logoImg) => {
               if (!internalCanvas) return;
               logoImg.scaleToWidth(100);
               logoImg.set({
                 left: 30,
                 top: 30,
                 cornerColor: '#f43f5e',
                 cornerSize: 10,
                 transparentCorners: false,
                 padding: 4
               });
               internalCanvas.add(logoImg);
               internalCanvas.bringToFront(logoImg);
               internalCanvas.renderAll();
             }, isBase64 ? undefined : { crossOrigin: 'anonymous' });
           }

          // Auto-populate pre-formatted editable sharp text layers for flyers (Headline, Offer, Contact)
          if (generationType === 'flyers' && internalCanvas) {
            const brandTitle = activeBrand?.name || 'MI NEGOCIO';
            const headlineText = flyerPrompt.trim() 
              ? (flyerPrompt.length > 40 ? flyerPrompt.slice(0, 40) + '...' : flyerPrompt.toUpperCase()) 
              : 'TÍTULO DEL ANUNCIO / OFERTA';

            const headline = new fabric.IText(headlineText, {
              left: Math.round(canvasWidth * 0.08),
              top: Math.round(canvasHeight * 0.1),
              fontSize: Math.max(18, Math.round(canvasWidth * 0.05)),
              fill: '#FFFFFF',
              fontWeight: 'bold',
              fontFamily: 'sans-serif',
              stroke: '#000000',
              strokeWidth: 1.5,
              cornerColor: '#f43f5e',
              cornerSize: 8,
              transparentCorners: false
            });

            const subtext = new fabric.IText('¡OFERTA IMPERDIBLE POR TIEMPO LIMITADO!', {
              left: Math.round(canvasWidth * 0.08),
              top: Math.round(canvasHeight * 0.2),
              fontSize: Math.max(14, Math.round(canvasWidth * 0.032)),
              fill: '#FFD700',
              fontWeight: 'bold',
              fontFamily: 'sans-serif',
              stroke: '#000000',
              strokeWidth: 1,
              cornerColor: '#f43f5e',
              cornerSize: 8,
              transparentCorners: false
            });

            const contactBar = new fabric.IText(`📞 CONTACTO: +58 412 000 0000 | WWW.${brandTitle.toUpperCase().replace(/\s+/g, '')}.COM`, {
              left: Math.round(canvasWidth * 0.08),
              top: Math.round(canvasHeight * 0.86),
              fontSize: Math.max(11, Math.round(canvasWidth * 0.026)),
              fill: '#FFFFFF',
              backgroundColor: 'rgba(0,0,0,0.75)',
              padding: 6,
              fontFamily: 'monospace',
              cornerColor: '#f43f5e',
              cornerSize: 8,
              transparentCorners: false
            });

            internalCanvas.add(headline, subtext, contactBar);
            internalCanvas.bringToFront(headline);
            internalCanvas.bringToFront(subtext);
            internalCanvas.bringToFront(contactBar);
          }

          internalCanvas.renderAll();
        }, { crossOrigin: 'anonymous' });

        setCanvas(internalCanvas);

        // Object selection listeners
        internalCanvas.on('selection:created', (e) => setSelectedObject(e.target || null));
        internalCanvas.on('selection:updated', (e) => setSelectedObject(e.target || null));
        internalCanvas.on('selection:cleared', () => setSelectedObject(null));

      }, 100);

      return () => {
        clearTimeout(timer);
        if (internalCanvas) {
          try {
            internalCanvas.dispose();
          } catch (e) {
            console.warn(e);
          }
          setCanvas(null);
        }
      };
    }
  }, [isEditingInCanvas, generatedResult]);

  // Adjust tool mode
  useEffect(() => {
    if (!canvas) return;

    if (activeTool === 'pencil') {
      canvas.isDrawingMode = true;
      canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
      canvas.freeDrawingBrush.color = brushColor;
      canvas.freeDrawingBrush.width = brushSize;
    } else {
      canvas.isDrawingMode = false;
    }
  }, [activeTool, brushColor, brushSize, canvas]);

  // Sync brush properties to selected object
  useEffect(() => {
    if (!canvas || !selectedObject) return;

    selectedObject.set('opacity', opacity);

    if (selectedObject.type === 'i-text' || selectedObject.type === 'rect') {
      selectedObject.set('fill', brushColor);
      if (selectedObject.type === 'i-text') {
        const textObj = selectedObject as fabric.IText;
        textObj.set('fontSize', fontSize);
      }
    }
    canvas.renderAll();
  }, [canvas, selectedObject, brushColor, fontSize, opacity]);

  // Canvas Actions
  const addRect = () => {
    if (!canvas) return;
    const rect = new fabric.Rect({
      left: 120,
      top: 120,
      fill: brushColor,
      width: 150,
      height: 150,
      cornerColor: '#f43f5e',
      cornerSize: 10,
      transparentCorners: false,
      padding: 4
    });
    canvas.add(rect);
    canvas.setActiveObject(rect);
    setActiveTool('select');
  };

  const addText = () => {
    if (!canvas) return;
    const text = new fabric.IText('DOBLE CLICK\nPARA EDITAR', {
      left: 120,
      top: 150,
      fontFamily: 'system-ui',
      fontSize: fontSize,
      fill: brushColor,
      fontWeight: 'bold',
      cornerColor: '#f43f5e',
      cornerSize: 8,
      transparentCorners: false,
      textAlign: 'center'
    });
    canvas.add(text);
    canvas.setActiveObject(text);
    setActiveTool('select');
  };

  const deleteSelected = () => {
    if (!canvas) return;
    const activeObjects = canvas.getActiveObjects();
    canvas.discardActiveObject();
    activeObjects.forEach(obj => canvas.remove(obj));
    canvas.renderAll();
    setSelectedObject(null);
  };

  const duplicateSelected = () => {
    if (!canvas || !selectedObject) return;
    selectedObject.clone((cloned: fabric.Object) => {
      canvas.discardActiveObject();
      cloned.set({
        left: (cloned.left || 0) + 20,
        top: (cloned.top || 0) + 20,
        evented: true
      });
      canvas.add(cloned);
      canvas.setActiveObject(cloned);
      canvas.requestRenderAll();
    });
  };

  const bringToFront = () => {
    if (!canvas || !selectedObject) return;
    canvas.bringToFront(selectedObject);
    canvas.renderAll();
  };

  const sendToBack = () => {
    if (!canvas || !selectedObject) return;
    // Don't send below index 1 (which is the base image)
    const objects = canvas.getObjects();
    if (objects.indexOf(selectedObject) > 1) {
      canvas.sendBackwards(selectedObject);
    }
    canvas.renderAll();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!canvas || !e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      fabric.Image.fromURL(dataUrl, (img) => {
        img.scaleToWidth(140);
        img.set({
          left: 100,
          top: 100,
          cornerColor: '#f43f5e',
          cornerSize: 10,
          transparentCorners: false,
          padding: 6
        });
        canvas.add(img);
        canvas.setActiveObject(img);
        canvas.renderAll();
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleApplyCanvas = () => {
    if (!canvas) return;
    // Export base64 image representation
    const dataUrl = canvas.toDataURL({
      format: 'png',
      quality: 1.0
    });
    setGeneratedResult(dataUrl);
    setIsEditingInCanvas(false);
  };

  return (
    <div className="flex flex-col h-full space-y-6 text-left">
      {/* Header Panel with Live Credits & Design Quota Widget */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 bg-surface-900/40 border border-white/5 rounded-2xl backdrop-blur-md">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-white flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-brand-primary animate-pulse" />
            CREATIVE SUITE
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Suite Creativa con Inteligencia Artificial. Diseña logotipos, flyers de alto impacto y mockups 3D con un clic.
          </p>
        </div>

        {/* Live Credits, Design Quota & Vault Drawer Trigger */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
          {/* Vault & Trash Bin Button */}
          <button
            type="button"
            onClick={() => setShowVaultDrawer(true)}
            className="flex items-center gap-2 px-3.5 py-2 bg-black/60 hover:bg-white/10 border border-white/10 hover:border-brand-primary/40 text-slate-200 hover:text-white rounded-2xl text-xs font-mono font-bold transition-all shadow-md cursor-pointer"
            title="Abrir historial de renders y papelera"
          >
            <FolderArchive className="w-4 h-4 text-brand-primary" />
            <span>Bóveda ({sessionGallery.length})</span>
            {trashGallery.length > 0 && (
              <span className="flex items-center gap-0.5 text-[10px] text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded-full border border-rose-500/20 font-mono">
                <Trash2 className="w-2.5 h-2.5" />
                {trashGallery.length}
              </span>
            )}
          </button>

          {/* Widget Dinámico de Créditos, Renders y Correcciones IA */}
          <CreditBalancePanel 
            credits={credits} 
            isMaster={isMaster} 
            activePlan={profile?.activePlan} 
            onOpenPlans={() => setShowCreditDetailsModal(true)} 
            compact={true} 
          />
        </div>
      </div>

      {/* TikTok Live Traffic Welcome Banner */}
      {(() => {
        const isFromTikTok = typeof window !== 'undefined' && (() => {
          try {
            const params = new URLSearchParams(window.location.search);
            const utm = (params.get('utm_source') || '').toLowerCase();
            const ref = (params.get('ref') || '').toLowerCase();
            const refDoc = (document.referrer || '').toLowerCase();
            if (utm.includes('tiktok') || ref.includes('tiktok') || refDoc.includes('tiktok')) {
              sessionStorage.setItem('futura_traffic_source', 'tiktok');
              return true;
            }
            return sessionStorage.getItem('futura_traffic_source') === 'tiktok';
          } catch {
            return false;
          }
        })();

        if (!isFromTikTok) return null;

        return (
          <div className="p-3.5 px-4 rounded-2xl bg-gradient-to-r from-purple-900/40 via-surface-900 to-brand-primary/20 border border-brand-primary/40 flex items-center justify-between flex-wrap gap-3 shadow-xl backdrop-blur-md animate-fadeIn">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary shrink-0 shadow-md">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-mono font-black uppercase tracking-wider text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded border border-brand-primary/30">
                    AUDIENCIA TIKTOK LIVE
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">● Atendiendo en vivo</span>
                </div>
                <p className="text-xs text-white font-medium mt-0.5">
                  Diseño de prueba de cortesía activo. Conversa con la IA a la izquierda y genera tu muestra en tiempo real.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveTab('pro');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-3.5 py-1.5 rounded-xl bg-brand-primary/20 hover:bg-brand-primary/30 border border-brand-primary/50 text-white font-mono text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Crown className="w-3.5 h-3.5 text-amber-300" />
              <span>Ver Membresías</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })()}

      {isEditingInCanvas ? (
        /* CANVAS EDITOR WORKSPACE */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[550px] lg:min-h-[650px]">
          {/* Canvas workspace (3 cols) */}
          <div className="lg:col-span-3 flex flex-col bg-surface-950 border border-white/10 rounded-2xl overflow-hidden relative shadow-2xl">
            <div className="flex items-center justify-between p-4 lg:p-5 bg-[#0a0a0a] border-b border-white/10">
              <span className="text-xs md:text-sm font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Layers className="w-4 h-4 text-brand-primary" />
                Editor de Lienzo (Capas)
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setIsEditingInCanvas(false)}
                  className="px-3.5 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-xs uppercase font-mono flex items-center gap-1.5 cursor-pointer transition-colors border border-white/5"
                >
                  <X className="w-4 h-4" /> Cancelar
                </button>
                <button
                  onClick={handleApplyCanvas}
                  className="px-4 py-2 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl text-xs uppercase font-mono flex items-center gap-1.5 font-bold cursor-pointer transition-all shadow-md shadow-brand-primary/20"
                >
                  <Check className="w-4 h-4" /> Aplicar Diseño
                </button>
              </div>
            </div>

            {/* Container for the canvas */}
            <div 
              ref={canvasContainerRef}
              className="flex-1 flex items-center justify-center p-6 bg-[#060606] overflow-hidden"
            >
              <canvas ref={canvasRef} className="shadow-2xl border border-white/10 rounded-lg" />
            </div>
          </div>

          {/* Sidebar Tools Panel (1 col) */}
          <div className="space-y-5 p-5 lg:p-6 bg-surface-900/30 border border-white/10 rounded-2xl overflow-y-auto">
            <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-300 border-b border-white/10 pb-2.5 mb-3">
              Herramientas de Diseño
            </h3>

            {/* Mode Select */}
            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-400">Herramienta Activa</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setActiveTool('select')}
                  className={cn(
                    "px-3 py-2.5 text-xs font-mono font-bold rounded-xl border text-center transition-all cursor-pointer",
                    activeTool === 'select'
                      ? "bg-brand-primary/10 border-brand-primary text-brand-primary"
                      : "bg-black/20 border-white/5 text-slate-400 hover:text-white"
                  )}
                >
                  Seleccionar
                </button>
                <button
                  onClick={() => setActiveTool('pencil')}
                  className={cn(
                    "px-3 py-2.5 text-xs font-mono font-bold rounded-xl border text-center transition-all cursor-pointer",
                    activeTool === 'pencil'
                      ? "bg-brand-primary/10 border-brand-primary text-brand-primary"
                      : "bg-black/20 border-white/5 text-slate-400 hover:text-white"
                  )}
                >
                  Pincel / Dibujo
                </button>
              </div>
            </div>

            {/* Vector Shapes & Text */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <label className="text-xs font-mono text-slate-400">Agregar Elementos</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={addRect}
                  className="px-3 py-2.5 bg-white/5 hover:bg-white/10 text-slate-200 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer border border-white/5 transition-colors"
                >
                  <Square className="w-4 h-4" /> Rectángulo
                </button>
                <button
                  onClick={addText}
                  className="px-3 py-2.5 bg-white/5 hover:bg-white/10 text-slate-200 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer border border-white/5 transition-colors"
                >
                  <Type className="w-4 h-4" /> Texto
                </button>
              </div>
            </div>

            {/* Color selector */}
            <div className="space-y-1.5 pt-2 border-t border-white/5">
              <label className="text-xs font-mono text-slate-400">Color de Relleno</label>
              <input
                type="color"
                value={brushColor}
                onChange={(e) => setBrushColor(e.target.value)}
                className="w-full h-10 rounded-xl bg-black border border-white/10 px-1 py-1 cursor-pointer"
              />
            </div>

            {/* Object adjustments */}
            {selectedObject ? (
              <div className="space-y-3.5 pt-3 border-t border-brand-primary/20 bg-brand-primary/5 p-4 rounded-xl border border-white/5">
                <span className="text-xs font-mono font-bold text-brand-primary uppercase">Capa Seleccionada</span>
                
                {/* Size / Font adjust if text */}
                {selectedObject.type === 'i-text' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-300">Tamaño del Texto ({fontSize}px)</label>
                    <input
                      type="range"
                      min="12"
                      max="120"
                      value={fontSize}
                      onChange={(e) => setFontSize(parseInt(e.target.value))}
                      className="w-full accent-brand-primary h-1.5 cursor-pointer"
                    />
                  </div>
                )}

                {/* Opacity */}
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-300">Opacidad ({Math.round(opacity * 100)}%)</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={opacity}
                    onChange={(e) => setOpacity(parseFloat(e.target.value))}
                    className="w-full accent-brand-primary h-1.5 cursor-pointer"
                  />
                </div>

                {/* Ordering */}
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={bringToFront}
                    className="flex-1 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-mono flex items-center justify-center gap-1.5 text-slate-200 cursor-pointer border border-white/5"
                  >
                    <ArrowUp className="w-3.5 h-3.5" /> Traer
                  </button>
                  <button
                    onClick={sendToBack}
                    className="flex-1 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-mono flex items-center justify-center gap-1.5 text-slate-200 cursor-pointer border border-white/5"
                  >
                    <ArrowDown className="w-3.5 h-3.5" /> Fondo
                  </button>
                </div>

                {/* Duplicate / Delete */}
                <div className="flex gap-2">
                  <button
                    onClick={duplicateSelected}
                    className="flex-1 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-mono flex items-center justify-center gap-1.5 text-slate-200 cursor-pointer border border-white/5"
                  >
                    <Copy className="w-3.5 h-3.5" /> Duplicar
                  </button>
                  <button
                    onClick={deleteSelected}
                    className="flex-1 py-2 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg text-xs font-mono flex items-center justify-center gap-1.5 text-rose-400 cursor-pointer border border-rose-500/20"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Eliminar
                  </button>
                </div>
              </div>
            ) : activeTool === 'pencil' ? (
              <div className="space-y-1.5 pt-2 border-t border-white/5">
                <label className="text-xs font-mono text-slate-400">Grosor de Dibujo ({brushSize}px)</label>
                <input
                  type="range"
                  min="1"
                  max="40"
                  value={brushSize}
                  onChange={(e) => setBrushSize(parseInt(e.target.value))}
                  className="w-full accent-brand-primary h-1.5 cursor-pointer"
                />
              </div>
            ) : null}

            {/* Upload image to canvas */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <label className="text-xs font-mono text-slate-400">Insertar Imagen Local</label>
              <label className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-slate-200 rounded-xl text-xs font-medium flex items-center justify-center gap-2 cursor-pointer border border-white/5 transition-colors">
                <Upload className="w-4 h-4" />
                <span>Subir Archivo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      ) : (
        /* CORE GENERATORS PANEL - ARQUITECTURA SIDE-BY-SIDE COORDINADA */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:h-[calc(100vh-140px)] min-h-[580px]">
          {/* Panel Izquierdo: Ventana Nativa de Futura IA (5 cols) */}
          <div className="lg:col-span-5 flex flex-col h-[78dvh] sm:h-[82dvh] lg:h-full overflow-hidden min-h-0">
            <FuturaChatPanel
              generationType={generationType}
              setGenerationType={setGenerationType}
              activeBrand={activeBrand}
              onSelectBrand={(b) => {
                setSelectedBrandId(b ? b.id : 'new_brand');
                if (!b) {
                  setLogoBrandName('');
                  setLogoDescription('');
                  setBriefingFeedback(null);
                  setSelectedCustomColors([]);
                  setFlyerPrompt('');
                  setCustomUploadedLogo(null);
                  setResultsByMode({ logos: null, flyers: null, products: null });
                  setRawResultsByMode({ logos: null, flyers: null, products: null });
                  setGeneratedResult(null);
                  setRawImageResult(null);
                  setLogoVariations([]);
                  setInitialProposals([]);
                }
              }}
              projectsList={projectsList}
              isGenerating={isGenerating}
              initialPrompt={initialPrompt}
              referenceImage={currentReferenceImage}
              onUploadReferenceImage={setCurrentReferenceImage}
              isPremium={profile.isPremium}
              isMaster={isMaster}
              onRequireMembership={() => {
                setQuotaModalReason('membership_required');
                setShowQuotaModal(true);
              }}
              onNavigateToMemberships={() => {
                setActiveTab('pro');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onApplyBriefing={(bName, bDesc, bColors, autoGenerate, mode) => {
                const isPlaceholder = (n?: string) => !n || /^(mi negocio|mi marca|mi marca principal|nueva marca|sin nombre|brand|starter|proyecto)( \d+)?$/i.test(n.trim());
                if (bName && !isPlaceholder(bName)) {
                  setLogoBrandName(bName);
                  if (activeBrand && isPlaceholder(activeBrand.name)) {
                    activeBrand.name = bName;
                  }
                } else if (bName) {
                  setLogoBrandName(bName);
                }
                if (bColors && bColors.length > 0) {
                  setSelectedCustomColors(bColors);
                }

                if (mode === 'flyers') {
                  setGenerationType('flyers');
                  setFlyerPrompt(bDesc);
                  if (autoGenerate) {
                    handleGenerateAsset('flyers', bDesc);
                  }
                } else if (mode === 'products') {
                  setGenerationType('products');
                  setProductPrompt(bDesc);
                  if (autoGenerate) {
                    handleGenerateAsset('products', bDesc);
                  }
                } else if (mode === 'copys') {
                  setGenerationType('copys');
                  setCopyPrompt(bDesc);
                  if (autoGenerate) {
                    handleGenerateCopy(bDesc);
                  }
                } else {
                  setGenerationType('logos');
                  setLogoDescription(bDesc);
                  if (autoGenerate) {
                    handleGenerateLogo(false, bDesc, bName, bColors);
                  }
                }
              }}
            />
          </div>

          {/* Panel Derecho: Lienzo de Entrega & Diseño (7 cols) */}
          <div 
            id="creative-canvas-area"
            className={cn(
              "lg:col-span-7 flex flex-col h-full overflow-y-auto custom-scrollbar p-5 rounded-3xl relative transition-all duration-700 z-10",
              isGenerating 
                ? "ai-generating-canvas border-2 border-transparent shadow-[0_0_80px_rgba(168,85,247,0.35)]" 
                : "bg-gradient-to-b from-[#11131c] via-[#0b0c12] to-[#07080c] border-2 border-brand-primary/35 shadow-[0_0_60px_rgba(244,63,94,0.08)]"
            )}
          >
            {/* Fondo aurora arcoíris animado cuando genera la IA */}
            {isGenerating && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
                <div className="absolute -top-1/3 -left-1/3 w-[166%] h-[166%] ai-rainbow-aurora opacity-50 blur-3xl" />
              </div>
            )}

            <h3 className="text-xs md:text-sm uppercase font-mono font-bold tracking-wider text-slate-200 border-b border-white/10 pb-3 mb-4 shrink-0 flex items-center justify-between relative z-10">
              <div className="flex items-center gap-2">
                <Sparkles className={cn("w-4 h-4 text-brand-primary", isGenerating ? "animate-spin text-cyan-400" : "animate-pulse")} />
                <span className="font-bold text-white">Lienzo de Entrega & Diseño</span>
                <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                  (Cuota: <strong className="text-emerald-400">{imagesRemaining}</strong> restantes)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowVaultDrawer(true)}
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Abrir Bóveda de Diseños y Renders Archivados"
                >
                  <FolderArchive className="w-3.5 h-3.5 text-brand-primary" />
                  <span>Bóveda ({sessionGallery.length})</span>
                </button>
                {generatedResult ? (
                  <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                    Listo
                  </span>
                ) : isGenerating ? (
                  <span className="text-[11px] font-mono font-black text-cyan-300 bg-cyan-500/20 px-3 py-1 rounded-full border border-cyan-400/40 animate-pulse flex items-center gap-1.5 shadow-[0_0_15px_rgba(6,182,212,0.4)]">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    Sintetizando IA...
                  </span>
                ) : null}
              </div>
            </h3>

            {/* Post-generation Instant Credits Feedback Alert */}
            {lastGenerationFeedback && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-3 bg-gradient-to-r from-emerald-950/60 via-black/70 to-purple-950/40 border border-emerald-500/40 rounded-xl flex items-center justify-between gap-3 text-left shadow-lg shrink-0 relative z-10"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-mono font-bold text-white truncate">
                      {lastGenerationFeedback.message}
                    </p>
                    <p className="text-[11px] text-emerald-300 font-mono">
                      ✨ Te quedan <strong className="text-white font-black underline">{lastGenerationFeedback.remainingCredits} renders / diseños</strong> disponibles este mes.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLastGenerationFeedback(null)}
                  className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}

            {isGenerating && !generatedResult ? (
              <GenerationProgressWithTips
                generationType={generationType}
                brandName={activeBrand?.name || logoBrandName}
              />
            ) : generatedResult ? (
              <div className="flex-1 flex flex-col min-h-0 overflow-y-auto pr-1 space-y-5 scrollbar-thin">
                {/* BARRA SUPERIOR DE ACABADOS Y PLANTILLAS DE MOCKUP */}
                {generationType === 'products' && (
                  <div className="w-full p-3 bg-[#0d0e14] border border-amber-500/30 rounded-2xl flex flex-col items-center justify-between gap-3 shadow-xl">
                    {/* Selector de Acabados */}
                    <div className="flex items-center justify-between w-full flex-wrap gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-mono text-slate-400 mr-1 flex items-center gap-1">
                          <span>Acabado:</span>
                        </span>
                        {[
                          { id: 'gold-foil', label: '✨ Oro Foil' },
                          { id: 'embroidery', label: '🧵 Bordado Textil' },
                          { id: 'white-print', label: '⚪ Blanco Puro' },
                          { id: 'original', label: '🎨 Color Original' },
                          { id: 'silver-foil', label: '🪙 Plata' },
                        ].map(f => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => renderCalibratedMockupItem(selectedMockupTemplate, f.id as any)}
                            className={cn(
                              "px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer",
                              selectedMockupFinish === f.id
                                ? "bg-amber-500 text-black font-bold shadow-md shadow-amber-500/20 scale-105"
                                : "bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10"
                            )}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Filtro por Categorías de Rubro (Requerimiento 7) */}
                    <div className="flex items-center gap-1 overflow-x-auto py-1 border-t border-white/5 w-full">
                      <span className="text-[10px] font-mono text-slate-400 mr-1 shrink-0">Categoría:</span>
                      {[
                        { id: 'all', label: '🌟 Todos' },
                        { id: 'packaging', label: '🛍️ Empaques & Bolsas' },
                        { id: 'apparel', label: '👕 Ropa & Gorras' },
                        { id: 'merch', label: '☕ Tazas & Merch' },
                        { id: 'stationery', label: '📋 Papelería & Oficina' }
                      ].map(cat => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setMockupCategoryFilter(cat.id as any)}
                          className={cn(
                            "px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all cursor-pointer shrink-0 border",
                            mockupCategoryFilter === cat.id
                              ? "bg-brand-primary/20 text-brand-primary border-brand-primary/40 shadow-sm"
                              : "bg-white/5 text-slate-400 border-white/10 hover:text-white hover:bg-white/10"
                          )}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    {/* Tira Rápida de Artículos Filtrados */}
                    <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-0.5 w-full">
                      {CALIBRATED_MOCKUP_TEMPLATES.filter(t => mockupCategoryFilter === 'all' || t.category === mockupCategoryFilter).map(t => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => renderCalibratedMockupItem(t, selectedMockupFinish)}
                          title={t.name}
                          className={cn(
                            "w-8 h-8 rounded-lg border overflow-hidden shrink-0 transition-all cursor-pointer relative",
                            selectedMockupTemplate?.id === t.id
                              ? "border-amber-400 ring-2 ring-amber-400/40 scale-110 shadow-md shadow-amber-500/30"
                              : "border-white/15 opacity-60 hover:opacity-100"
                          )}
                        >
                          <img src={t.imageUrl} alt={t.name} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Image Display */}
                <div className={cn(
                  "w-full bg-[#121318] bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:16px_16px] border border-white/10 rounded-2xl overflow-hidden flex items-center justify-center p-3 relative group shrink-0 shadow-2xl transition-all duration-300",
                  generationType === 'flyers' && selectedFormat === '9:16'
                    ? "aspect-[9/16] max-h-[540px] max-w-[304px] mx-auto"
                    : generationType === 'flyers' && selectedFormat === '16:9'
                      ? "aspect-[16/9] max-h-[380px] w-full"
                      : generationType === 'flyers' && selectedFormat === '4:5'
                        ? "aspect-[4/5] max-h-[460px] max-w-[368px] mx-auto"
                        : "aspect-square max-h-[420px] w-full"
                )}>
                  {isDemo && (
                      <div className="absolute top-2.5 right-2.5 z-10 px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md border border-amber-400/35 text-[9.5px] font-mono font-bold text-amber-300 flex items-center gap-1.5 shadow-lg shadow-black/50 pointer-events-none select-none">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                        <span>Demo • Marca de agua activa</span>
                      </div>
                    )}
                  {/* OVERLAY TRANSLÚCIDO CUANDO SE RENUEVA EL RENDER (CERO PANTALLAS VACÍAS) */}
                  {isGenerating && (
                    <GenerationProgressWithTips
                      generationType={generationType}
                      isOverlay={true}
                      brandName={activeBrand?.name || logoBrandName}
                    />
                  )}
                  <img
                    src={generatedResult}
                    alt="IA Output"
                    className="max-w-full max-h-full object-contain rounded-xl shadow-xl"
                  />
                </div>

                {/* BARRA DE ACCIÓN PRINCIPAL PARA FLYERS */}
                {generationType === 'flyers' && generatedResult && (
                  <div className="pt-2 border-t border-white/10 space-y-2.5 shrink-0">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {/* 1. Guardar Flyer en Bóveda */}
                      <button
                        type="button"
                        onClick={() => setShowBrandSelector(true)}
                        className="py-3 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-surface-950 font-black text-xs md:text-sm font-mono flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-amber-400/20 active:scale-[0.99]"
                      >
                        <Save className="w-4 h-4 shrink-0" />
                        <span>Guardar en Bóveda</span>
                      </button>

                      {/* 2. Descargar Flyer HD */}
                      <button
                        type="button"
                        onClick={() => handleDownloadImage()}
                        className="py-3 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-xs md:text-sm font-mono border border-emerald-500/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99]"
                      >
                        <Download className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Descargar HD</span>
                      </button>

                      {/* 3. Pasar a Mockups 3D */}
                      <button
                        type="button"
                        onClick={handleUseLogoInMockups}
                        className="py-3 px-3 rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-bold text-xs md:text-sm font-mono flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md active:scale-[0.99]"
                      >
                        <Package className="w-4 h-4 shrink-0" />
                        <span>Crear Mockup 3D</span>
                      </button>

                      {/* 4. Editar Textos del Flyer */}
                      <button
                        type="button"
                        onClick={() => {
                          setShowAdvancedManualTools(true);
                          setActiveRetouchAccordion('typography');
                        }}
                        className="py-3 px-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-300 font-mono font-bold text-xs md:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99]"
                      >
                        <Edit3 className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>Editar Textos</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* BARRA DE ACCIÓN PRINCIPAL PARA MOCKUPS 3D */}
                {generationType === 'products' && generatedResult && (
                  <div className="pt-2 border-t border-white/10 space-y-2.5 shrink-0">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {/* 1. Guardar Mockup en Bóveda */}
                      <button
                        type="button"
                        onClick={() => setShowBrandSelector(true)}
                        className="py-3 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-surface-950 font-black text-xs md:text-sm font-mono flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-amber-400/20 active:scale-[0.99]"
                      >
                        <Save className="w-4 h-4 shrink-0" />
                        <span>Guardar en Bóveda</span>
                      </button>

                      {/* 2. Descargar Mockup HD */}
                      <button
                        type="button"
                        onClick={() => handleDownloadImage()}
                        className="py-3 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-xs md:text-sm font-mono border border-emerald-500/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99]"
                      >
                        <Download className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Descargar HD</span>
                      </button>

                      {/* 3. Pasar a Flyers con este Logo */}
                      <button
                        type="button"
                        onClick={handleUseLogoInFlyers}
                        className="py-3 px-3 rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-bold text-xs md:text-sm font-mono flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md active:scale-[0.99]"
                      >
                        <Sparkles className="w-4 h-4 shrink-0" />
                        <span>Crear Flyer</span>
                      </button>

                      {/* 4. Ajustar Logo & Perspectiva 3D */}
                      <button
                        type="button"
                        onClick={() => {
                          setShowAdvancedManualTools(true);
                          setActiveRetouchAccordion('logo');
                        }}
                        className="py-3 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs md:text-sm font-mono border border-white/15 hover:border-white/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99]"
                      >
                        <Box className="w-4 h-4 text-indigo-400 shrink-0" />
                        <span>Ajustar Logo 3D</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* 4 LOGO VARIATIONS / BRAND LOCKUPS SELECTOR (2-STEP BRANDING SYSTEM) */}
                {generationType === 'logos' && logoVariations.length > 0 && (
                  <div className={cn(
                    "rounded-2xl p-4 space-y-3.5 shrink-0 shadow-xl shadow-black/40 border transition-all",
                    isBrandKitActive
                      ? "bg-[#0e0f14] border-amber-400/40 ring-1 ring-amber-400/20"
                      : "bg-[#0e0f14] border-brand-primary/30"
                  )}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className={cn(
                          "text-xs font-mono font-bold flex items-center gap-1.5 uppercase tracking-wider",
                          isBrandKitActive ? "text-amber-400" : "text-white"
                        )}>
                          <Sparkles className={cn("w-3.5 h-3.5", isBrandKitActive ? "text-amber-400" : "text-brand-primary")} />
                          {isBrandKitActive 
                            ? "Manual de Composiciones Oficiales (Kit de Marca)" 
                            : "Paso 1: 4 Propuestas Creativas de Logotipo"}
                        </span>
                        <p className="text-[11px] text-slate-400 font-sans mt-0.5">
                          {isBrandKitActive
                            ? "Composiciones oficiales generadas para este isotipo exacto. Haz clic en cualquiera para usarla en tus Flyers y Mockups."
                            : "Selecciona tu propuesta favorita o genera 4 diseños más si deseas explorar otras opciones."}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        {isBrandKitActive && initialProposals.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setLogoVariations(initialProposals);
                              setSelectedVariationId(initialProposals[0].id);
                              setRawImageResult(initialProposals[0].imageUrl);
                              setCustomUploadedLogo(initialProposals[0].imageUrl);
                              setIsBrandKitActive(false);
                            }}
                            className="text-[10px] font-mono text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded-lg border border-white/10 transition-all cursor-pointer flex items-center gap-1"
                          >
                            ← Ver Propuestas Iniciales
                          </button>
                        )}
                        {!isBrandKitActive && logoVariations.length >= 2 && (
                          <button
                            type="button"
                            onClick={() => shareLogosComparisonOnWhatsApp(activeBrand?.name || logoBrandName, logoVariations)}
                            title="Descarga la imagen comparativa 1-4 y abre WhatsApp para pedir opiniones a tus socios o amigos"
                            className="px-3 py-1 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-black font-mono font-bold text-[10.5px] flex items-center gap-1.5 shadow-lg shadow-[#25D366]/20 transition-all cursor-pointer active:scale-95 shrink-0"
                          >
                            <Share2 className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>Votar en WhatsApp (1-4)</span>
                          </button>
                        )}
                        <span className={cn(
                          "text-[10px] font-mono px-2.5 py-0.5 rounded-full border font-bold",
                          isBrandKitActive 
                            ? "text-amber-400 bg-amber-400/10 border-amber-400/20" 
                            : "text-brand-primary bg-brand-primary/10 border-brand-primary/20"
                        )}>
                          {isBrandKitActive ? "4 VARIANTES OFICIALES" : "4 PROPUESTAS"}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {logoVariations.map((v, idx) => {
                        const isSelected = selectedVariationId === v.id;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => {
                              setSelectedVariationId(v.id);
                              setRawImageResult(v.imageUrl);
                              setCustomUploadedLogo(v.imageUrl);
                            }}
                            className={cn(
                              "p-2 rounded-xl border text-left transition-all cursor-pointer flex flex-col items-center gap-2 group relative overflow-hidden",
                              isSelected
                                ? isBrandKitActive
                                  ? "bg-amber-400/15 border-amber-400 shadow-md shadow-amber-400/20 ring-1 ring-amber-400"
                                  : "bg-brand-primary/15 border-brand-primary shadow-md shadow-brand-primary/20 ring-1 ring-brand-primary"
                                : "bg-black/40 border-white/10 hover:border-white/20 hover:bg-black/60"
                            )}
                          >
                            <div className="w-full aspect-square rounded-lg overflow-hidden bg-black/60 border border-white/5 relative flex items-center justify-center p-1">
                              {/* BADGE NUMÉRICO #1, #2, #3, #4 (REQUERIMIENTO 8) */}
                              <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/80 border border-white/20 text-[10px] font-mono font-black text-white shadow-md z-10">
                                #{idx + 1}
                              </div>

                              <img
                                src={v.imageUrl}
                                alt={v.name}
                                className="w-full h-full object-contain rounded-md"
                              />
                              {isSelected && (
                                <div className={cn(
                                  "absolute top-1.5 right-1.5 w-4 h-4 rounded-full text-black flex items-center justify-center font-bold text-[10px] shadow z-10",
                                  isBrandKitActive ? "bg-amber-400" : "bg-brand-primary"
                                )}>
                                  ✓
                                </div>
                              )}
                            </div>
                            <p className={cn(
                              "text-[10px] font-mono font-bold truncate text-center w-full",
                              isSelected 
                                ? (isBrandKitActive ? "text-amber-400" : "text-brand-primary") 
                                : "text-slate-300 group-hover:text-white"
                            )}>
                              {v.name}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                {/* BARRA PRINCIPAL DE ACCIÓN (SIMPLIFICADA: 2 PASOS LIMPIOS) */}
                <div className="pt-3 border-t border-white/10 space-y-2.5 shrink-0">
                  {!isBrandKitActive ? (
                    /* PASO 1: ACCIÓN PRINCIPAL DESTACADA + FLUJO DIRECTO A BÓVEDA, FLYERS Y MOCKUPS */
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {/* 1. Guardar en Bóveda */}
                        <button
                          type="button"
                          onClick={() => setShowBrandSelector(true)}
                          className="py-3 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-surface-950 font-black text-xs md:text-sm font-mono flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-amber-400/20 active:scale-[0.99]"
                        >
                          <Save className="w-4 h-4 shrink-0" />
                          <span>Guardar en Bóveda</span>
                        </button>

                        {/* 2. Crear Flyer con este Logo */}
                        <button
                          type="button"
                          onClick={handleUseLogoInFlyers}
                          className="py-3 px-3 rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-bold text-xs md:text-sm font-mono flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md active:scale-[0.99]"
                        >
                          <Sparkles className="w-4 h-4 shrink-0" />
                          <span>Crear Flyer</span>
                        </button>

                        {/* 3. Crear Mockup 3D */}
                        <button
                          type="button"
                          onClick={handleUseLogoInMockups}
                          className="py-3 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs md:text-sm font-mono border border-white/15 hover:border-white/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99]"
                        >
                          <Package className="w-4 h-4 text-indigo-400 shrink-0" />
                          <span>Mockup 3D</span>
                        </button>

                        {/* 4. Descargar Logo HD */}
                        <button
                          type="button"
                          onClick={() => handleDownloadImage()}
                          className="py-3 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-xs md:text-sm font-mono border border-emerald-500/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99]"
                        >
                          <Download className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>Descargar HD</span>
                        </button>

                        {/* 5. Descargar Vector (.SVG) */}
                        <button
                          type="button"
                          onClick={() => handleDownloadSvgVector()}
                          disabled={isVectorizing}
                          className="py-3 px-3 rounded-xl bg-gradient-to-r from-amber-500/20 via-yellow-500/20 to-amber-500/20 hover:from-amber-500/30 hover:to-amber-500/30 text-amber-300 font-bold text-xs md:text-sm font-mono border border-amber-400/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99] disabled:opacity-50"
                          title="Descarga el trazado vectorial limpio (.SVG) para ilustrador, plotter o imprenta"
                        >
                          <Code className={cn("w-4 h-4 text-amber-400 shrink-0", isVectorizing ? "animate-spin" : "")} />
                          <span>{isVectorizing ? "Trazando..." : "Vector (.SVG)"}</span>
                        </button>
                      </div>

                      {/* Opciones secundarias: Desplegar Kit Oficial de 4 variantes o Hub de correcciones */}
                      <div className="flex flex-col sm:flex-row items-stretch gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!isMaster && isDemo) {
                              setQuotaModalReason('membership_required');
                              setShowQuotaModal(true);
                              return;
                            }
                            handleGenerateBrandKitFromSelectedLogo();
                          }}
                          disabled={isGeneratingLockups}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white font-mono font-bold text-xs border border-white/10 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99] disabled:opacity-50"
                        >
                          <Sparkles className={cn("w-3.5 h-3.5 text-brand-primary", isGeneratingLockups ? "animate-spin" : "")} />
                          <span>{isGeneratingLockups ? "Generando 4 Variantes Oficiales..." : `⚡ Desplegar Kit de Marca (4 Variantes de #${(logoVariations.findIndex(v => v.id === selectedVariationId) + 1) || 1})`}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setShowAdvancedManualTools(true);
                            setActiveRetouchAccordion('ai');
                            setTimeout(() => {
                              const el = document.getElementById('ai-retouch-accordion-section');
                              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }, 100);
                          }}
                          className="py-2.5 px-3 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 hover:text-white font-mono font-bold text-xs border border-purple-500/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99] shrink-0"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                          <span>✏️ Ajustar con IA</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* PASO 2: LAS 4 VARIANTES OFICIALES LISTAS PARA TODA LA LÍNEA CREATIVA */
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {/* 1. Guardar en Marca */}
                        <button
                          type="button"
                          onClick={() => setShowBrandSelector(true)}
                          className="py-3 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-surface-950 font-black text-xs md:text-sm font-mono flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-amber-400/20 active:scale-[0.99]"
                        >
                          <Save className="w-4 h-4 shrink-0" />
                          <span>Guardar en Marca</span>
                        </button>

                        {/* 2. Crear Flyer con esta Variante */}
                        <button
                          type="button"
                          onClick={handleUseLogoInFlyers}
                          className="py-3 px-3 rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-bold text-xs md:text-sm font-mono flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md active:scale-[0.99]"
                        >
                          <Sparkles className="w-4 h-4 shrink-0" />
                          <span>Crear Flyer</span>
                        </button>

                        {/* 3. Crear Mockup 3D */}
                        <button
                          type="button"
                          onClick={handleUseLogoInMockups}
                          className="py-3 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs md:text-sm font-mono border border-white/15 hover:border-white/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99]"
                        >
                          <Package className="w-4 h-4 text-indigo-400 shrink-0" />
                          <span>Mockup 3D</span>
                        </button>

                        {/* 4. Descargar HD */}
                        <button
                          type="button"
                          onClick={() => handleDownloadImage()}
                          className="py-3 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-xs md:text-sm font-mono border border-emerald-500/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99]"
                        >
                          <Download className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>Descargar HD</span>
                        </button>
                      </div>

                      {/* Manual de Marca Oficial en PDF (10 Créditos) */}
                      <button
                        type="button"
                        onClick={async () => {
                          const PDF_CREDIT_COST = 10;
                          const currentCredits = profile?.credits ?? 0;
                          if (!isMaster && currentCredits < PDF_CREDIT_COST) {
                            triggerToast(`⚠️ Saldo insuficiente: Generar el Manual de Identidad Visual en PDF requiere ${PDF_CREDIT_COST} créditos de diseño (Saldo: ${currentCredits}).`);
                            if (onOpenPlans) onOpenPlans();
                            return;
                          }

                          if (!isMaster) {
                            try {
                              const trackRes = await trackActionConsumption(profile.id, profile.isPremium, 'image', PDF_CREDIT_COST);
                              const newCredits = trackRes?.newCredits !== undefined ? trackRes.newCredits : Math.max(0, currentCredits - PDF_CREDIT_COST);
                              if (onUpdateProfile) {
                                onUpdateProfile({
                                  ...profile,
                                  credits: newCredits,
                                  apiConsumption: trackRes?.cons || profile?.apiConsumption
                                });
                              }
                              triggerToast(`📄 Manual de Marca PDF generado (-${PDF_CREDIT_COST} créditos aplicados).`);
                            } catch (e) {
                              console.warn("Error tracking PDF consumption:", e);
                            }
                          }

                          exportBrandKitPdf({
                            brandName: activeBrand?.name || logoBrandName || 'Mi Marca',
                            niche: activeBrand?.description || briefingFeedback?.nicheName || 'Comercio & Servicios',
                            logoUrl: generatedResult || rawImageResult || undefined,
                            logoVariations,
                            palette: briefingFeedback?.palette || selectedCustomColors || undefined
                          });
                        }}
                        className="w-full py-2.5 px-3 rounded-xl bg-purple-950/30 hover:bg-purple-900/50 text-purple-300 font-bold text-xs font-mono border border-purple-500/30 flex items-center justify-between gap-2 cursor-pointer transition-all active:scale-[0.99]"
                      >
                        <div className="flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                          <span>Descargar Manual de Identidad Visual (PDF)</span>
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-purple-500/25 text-purple-300 text-[8.5px] font-mono font-black border border-purple-500/30">
                          10 Créditos
                        </span>
                      </button>
                    </div>
                  )}

                  {/* Acciones secundarias mínimas */}
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 px-1">
                    <button
                      type="button"
                      onClick={() => handleGenerateLogo(true)}
                      disabled={isGenerating}
                      className="hover:text-purple-300 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={cn("w-3 h-3", isGenerating ? "animate-spin" : "")} />
                      <span>Regenerar</span>
                    </button>

                    {logoVariations.length > 1 && (
                      <button
                        type="button"
                        onClick={handleDownloadAllVariants}
                        className="hover:text-emerald-300 transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>Pack ({logoVariations.length})</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowAdvancedManualTools(prev => !prev)}
                      className="hover:text-cyan-300 transition-colors flex items-center gap-1 cursor-pointer ml-auto"
                    >
                      <span>{showAdvancedManualTools ? '▲ Ocultar ajustes' : '⚙️ Ajustes'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

                {/* MODULAR COMPACT RETOUCH ACCORDION (Solo visible si el usuario solicita ajustes manuales avanzados) */}
                {showAdvancedManualTools && generatedResult && (
                  <div className="bg-[#0e0f14] border border-white/10 rounded-2xl overflow-hidden shadow-xl shrink-0 space-y-0">
                    {/* Header Tabs */}
                    <div className="flex border-b border-white/10 bg-black/40 p-1.5 gap-1.5 overflow-x-auto custom-scrollbar">
                      {generationType === 'logos' && (
                        <button
                          type="button"
                          onClick={() => setActiveRetouchAccordion(activeRetouchAccordion === 'ai' ? null : 'ai')}
                          className={cn(
                            "flex-1 py-2 px-3 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap",
                            activeRetouchAccordion === 'ai'
                              ? "bg-brand-primary text-surface-950 shadow-md font-black"
                              : "text-slate-400 hover:text-white"
                          )}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>✨ Ajustar Logo con IA</span>
                        </button>
                      )}

                      {generationType === 'flyers' && (
                        <button
                          type="button"
                          onClick={() => setActiveRetouchAccordion(activeRetouchAccordion === 'text' ? null : 'text')}
                          className={cn(
                            "flex-1 py-2 px-3 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap",
                            activeRetouchAccordion === 'text'
                              ? "bg-brand-primary text-surface-950 shadow-md font-black"
                              : "text-slate-400 hover:text-white"
                          )}
                        >
                          <Type className="w-3.5 h-3.5" />
                          <span>Textos & Titulares</span>
                        </button>
                      )}

                      {generationType !== 'logos' && (
                        <button
                          type="button"
                          onClick={() => setActiveRetouchAccordion(activeRetouchAccordion === 'logo' ? null : 'logo')}
                          className={cn(
                            "flex-1 py-2 px-3 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap",
                            activeRetouchAccordion === 'logo'
                              ? "bg-brand-primary text-surface-950 shadow-md font-black"
                              : "text-slate-400 hover:text-white"
                          )}
                        >
                          <Box className="w-3.5 h-3.5" />
                          <span>{generationType === 'products' ? '📐 Logo & Perspectiva 3D' : 'Mover Logo'}</span>
                        </button>
                      )}

                      {generationType !== 'logos' && (
                        <button
                          type="button"
                          onClick={() => setActiveRetouchAccordion(activeRetouchAccordion === 'ai' ? null : 'ai')}
                          className={cn(
                            "flex-1 py-2 px-3 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap",
                            activeRetouchAccordion === 'ai'
                              ? "bg-brand-primary text-surface-950 shadow-md font-black"
                              : "text-slate-400 hover:text-white"
                          )}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Refinar con IA</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          const promptUsed = generationType === 'flyers' ? flyerPrompt : productPrompt;
                          localStorage.setItem('futura_last_generated_image_context', promptUsed);
                          localStorage.setItem('futura_advisory_initial_mode', 'copys');
                          setActiveTab('advisory');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="py-2 px-3 bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                        title="Ir a redacción de copys publicitarios"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>✍️ Redactar Copys</span>
                      </button>
                    </div>

                    {/* Accordion Tab 1: Typography Overlay (Flyers only) */}
                    {activeRetouchAccordion === 'text' && generationType === 'flyers' && (
                      <div className="p-4 space-y-3.5 animate-fadeIn">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-slate-200 flex items-center gap-1.5">
                            <Type className="w-3.5 h-3.5 text-brand-primary" />
                            Personalizar Textos en el Flyer:
                          </span>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={applyFlyerText}
                              onChange={(e) => setApplyFlyerText(e.target.checked)}
                              className="w-3.5 h-3.5 accent-brand-primary rounded cursor-pointer"
                            />
                            <span className="text-[11px] font-mono text-brand-primary font-bold">Superponer Textos</span>
                          </label>
                        </div>

                        {applyFlyerText && (
                          <div className="space-y-3 pt-1">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {/* SUGERENCIAS DE FRASES ATRAYENTES (1 CLIC) */}
                              {(() => {
                                const currentBrandName = activeBrand ? activeBrand.name : 'Mi Negocio';
                                const copyOptions = generateCompellingCopyOptions(flyerHeadline || flyerPrompt, currentBrandName, userSelectedNicheCategory);
                                if (copyOptions && copyOptions.length > 0) {
                                  return (
                                    <div className="sm:col-span-2 p-2.5 bg-black/40 border border-brand-primary/30 rounded-xl space-y-1.5 shadow-inner">
                                      <div className="flex items-center justify-between text-[10px] font-mono">
                                        <span className="text-brand-primary font-bold flex items-center gap-1">
                                          <Sparkles className="w-3 h-3" />
                                          <span>Frases Publicitarias Atrayentes para tu Marca (1 Clic):</span>
                                        </span>
                                      </div>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                        {copyOptions.slice(0, 4).map(opt => (
                                          <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() => {
                                              setFlyerHeadline(opt.headline);
                                              setFlyerSubtext(opt.subtext);
                                            }}
                                            className="p-2 rounded-lg bg-black/60 border border-white/10 hover:border-brand-primary/50 text-left transition-all cursor-pointer flex flex-col gap-0.5 group"
                                          >
                                            <div className="flex items-center justify-between">
                                              <span className="text-[9.5px] font-mono text-slate-400 group-hover:text-brand-primary font-bold truncate">
                                                {opt.styleLabel}
                                              </span>
                                              <span className="text-[9px] text-emerald-400 font-bold">Aplicar ↵</span>
                                            </div>
                                            <span className="text-[11px] font-mono font-bold text-white group-hover:text-brand-primary truncate">
                                              {opt.headline}
                                            </span>
                                            <span className="text-[10px] text-slate-400 truncate">
                                              {opt.subtext}
                                            </span>
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                }
                                return null;
                              })()}

                              {/* Titular Principal */}
                              <div>
                                <label className="text-[10px] font-mono text-slate-400 block mb-1">Titular Principal:</label>
                                <input
                                  type="text"
                                  value={flyerHeadline}
                                  onChange={(e) => setFlyerHeadline(e.target.value)}
                                  placeholder="Ej: EL PESCADO MÁS FRESCO DE LA CIUDAD"
                                  className="w-full bg-black/50 border border-white/10 rounded-lg px-2.5 py-2 text-xs text-white outline-none focus:border-brand-primary/50 font-bold tracking-tight"
                                />
                                {(() => {
                                  const check = correctSentenceSpelling(flyerHeadline);
                                  if (check.hasCorrection && check.corrected !== flyerHeadline && flyerHeadline.trim().length > 2) {
                                    return (
                                      <button
                                        type="button"
                                        onClick={() => setFlyerHeadline(check.corrected.toUpperCase())}
                                        className="text-[9px] text-brand-primary hover:underline font-mono mt-1 block truncate cursor-pointer"
                                      >
                                        ✨ Corregir: {check.corrected.toUpperCase()}
                                      </button>
                                    );
                                  }
                                  return null;
                                })()}
                              </div>

                              {/* Mensaje / Subtítulo Inferior */}
                              <div>
                                <label className="text-[10px] font-mono text-slate-400 block mb-1">Mensaje / Subtítulo Inferior:</label>
                                <input
                                  type="text"
                                  value={flyerSubtext}
                                  onChange={(e) => setFlyerSubtext(e.target.value)}
                                  placeholder="Ej: Lo encuentras aquí"
                                  className="w-full bg-black/50 border border-white/10 rounded-lg px-2.5 py-2 text-xs text-white outline-none focus:border-brand-primary/50 font-medium"
                                />
                                {(() => {
                                  const check = correctSentenceSpelling(flyerSubtext);
                                  if (check.hasCorrection && check.corrected !== flyerSubtext && flyerSubtext.trim().length > 3) {
                                    return (
                                      <button
                                        type="button"
                                        onClick={() => setFlyerSubtext(check.corrected)}
                                        className="text-[9px] text-brand-primary hover:underline font-mono mt-1 block truncate cursor-pointer"
                                      >
                                        ✨ Corregir: {check.corrected}
                                      </button>
                                    );
                                  }
                                  return null;
                                })()}
                              </div>
                            </div>

                            {/* Instagram del Negocio (con @ pre-colocado) */}
                            <div>
                              <label className="text-[10px] font-mono text-slate-400 block mb-1 flex items-center justify-between">
                                <span>Instagram del Negocio (Burbuja en el Flyer):</span>
                                <span className="text-[9px] text-slate-500 font-mono font-normal lowercase">(opcional)</span>
                              </label>
                              <div className="relative flex items-center">
                                <span className="absolute left-3 font-mono font-bold text-brand-primary text-xs">@</span>
                                <input
                                  type="text"
                                  value={flyerInstagram.replace(/^@/, '')}
                                  onChange={(e) => setFlyerInstagram(e.target.value.replace(/^@/, ''))}
                                  placeholder="pescaderiadelpuerto"
                                  className="w-full bg-black/50 border border-white/10 rounded-lg pl-7 pr-3 py-1.5 text-xs text-white outline-none focus:border-brand-primary/50 font-mono font-medium"
                                />
                              </div>
                            </div>

                            {/* Insignia / Badge Superior (con Botón Activar/Desactivar y Paleta Minimalista) */}
                            <div className="p-3 bg-black/40 border border-white/10 rounded-xl space-y-2.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-mono font-bold text-slate-200 flex items-center gap-1.5">
                                  <span>🏷️ Insignia / Badge Superior:</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setShowFlyerBadge(!showFlyerBadge)}
                                  className={cn(
                                    "px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border transition-all cursor-pointer flex items-center gap-1",
                                    showFlyerBadge
                                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                                      : "bg-white/5 text-slate-400 border-white/10 hover:text-white"
                                  )}
                                >
                                  {showFlyerBadge ? '✓ Insignia Visible' : '✕ Insignia Oculta'}
                                </button>
                              </div>

                              {showFlyerBadge && (
                                <div className="space-y-2 pt-1 border-t border-white/5">
                                  <input
                                    type="text"
                                    value={flyerBadge}
                                    onChange={(e) => setFlyerBadge(e.target.value)}
                                    placeholder="Ej: 🐟 PESCADERÍA DEL PUERTO"
                                    className="w-full bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-brand-primary/50 font-medium"
                                  />

                                  {/* Paleta minimalista de color de insignia */}
                                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                                    <span className="text-[9px] font-mono text-slate-400">Color Insignia:</span>
                                    {[
                                      { id: 'cyan', bg: '#06B6D4', text: '#090D16', label: 'Cian' },
                                      { id: 'purple', bg: '#8B5CF6', text: '#FFFFFF', label: 'Púrpura' },
                                      { id: 'emerald', bg: '#10B981', text: '#090D16', label: 'Esmeralda' },
                                      { id: 'gold', bg: '#F59E0B', text: '#090D16', label: 'Oro' },
                                      { id: 'red', bg: '#EF4444', text: '#FFFFFF', label: 'Rojo' },
                                      { id: 'dark', bg: '#1E293B', text: '#FFFFFF', label: 'Oscuro' },
                                      { id: 'white', bg: '#FFFFFF', text: '#090D16', label: 'Blanco' }
                                    ].map(col => (
                                      <button
                                        key={col.id}
                                        type="button"
                                        onClick={() => {
                                          setFlyerBadgeBgColor(col.bg);
                                          setFlyerBadgeTextColor(col.text);
                                        }}
                                        className={cn(
                                          "px-2 py-0.5 rounded-md text-[9px] font-mono font-bold transition-all border cursor-pointer",
                                          flyerBadgeBgColor === col.bg
                                            ? "ring-2 ring-brand-primary border-white font-black scale-105"
                                            : "border-white/10 opacity-75 hover:opacity-100"
                                        )}
                                        style={{ backgroundColor: col.bg, color: col.text }}
                                      >
                                        {col.label}
                                      </button>
                                    ))}

                                    <label className="flex items-center gap-1 cursor-pointer bg-white/5 border border-white/10 rounded-md px-1.5 py-0.5 text-[9px] font-mono text-slate-300 hover:text-white relative" title="Color personalizado">
                                      <Palette className="w-3 h-3 text-brand-primary" />
                                      <input
                                        type="color"
                                        value={flyerBadgeBgColor || '#06B6D4'}
                                        onChange={(e) => {
                                          setFlyerBadgeBgColor(e.target.value);
                                          const hex = e.target.value.replace('#', '');
                                          const r = parseInt(hex.substr(0, 2), 16);
                                          const g = parseInt(hex.substr(2, 2), 16);
                                          const b = parseInt(hex.substr(4, 2), 16);
                                          const luma = r * 0.299 + g * 0.587 + b * 0.114;
                                          setFlyerBadgeTextColor(luma > 140 ? '#090D16' : '#FFFFFF');
                                        }}
                                        className="w-0 h-0 opacity-0 absolute"
                                      />
                                      <span>Libre</span>
                                    </label>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Position of Text Box */}
                            <div className="space-y-1.5 pt-1 border-t border-white/5">
                              <span className="text-[10px] font-mono text-slate-400 block">Ubicación de los Textos:</span>
                              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                                {[
                                  { id: 'card_bottom', label: '🎴 Tarjeta Abajo' },
                                  { id: 'card_top', label: '🎴 Tarjeta Arriba' },
                                  { id: 'split', label: '↕️ Dividido' },
                                  { id: 'top', label: '⬆️ Solo Arriba' },
                                  { id: 'bottom', label: '⬇️ Solo Abajo' }
                                ].map(tp => (
                                  <button
                                    key={tp.id}
                                    type="button"
                                    onClick={() => setFlyerTextPosition(tp.id as any)}
                                    className={cn(
                                      "py-1.5 px-2 rounded-lg text-[10px] font-mono border transition-all cursor-pointer text-center truncate",
                                      flyerTextPosition === tp.id
                                        ? "bg-brand-primary text-surface-950 font-black border-brand-primary shadow-sm"
                                        : "bg-black/30 border-white/5 text-slate-400 hover:text-white"
                                    )}
                                  >
                                    {tp.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Styles selection */}
                            <div className="space-y-1.5 pt-1 border-t border-white/5">
                              <span className="text-[10px] font-mono text-slate-400 block">Estilo Tipográfico:</span>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                                {[
                                  { id: 'modern_glass', label: '💎 Moderno Glass' },
                                  { id: 'luxury_serif', label: '✨ Lujo Serif' },
                                  { id: 'bold_impact', label: '⚡ Impacto Bold' },
                                  { id: 'event_neon', label: '🎪 Evento Neón' },
                                  { id: 'minimal_clean', label: '📄 Minimalista' },
                                  { id: 'gold', label: '🟡 Oro Clásico' },
                                  { id: 'white', label: '⚪ Blanco Puro' }
                                ].map(st => (
                                  <button
                                    key={st.id}
                                    type="button"
                                    onClick={() => setFlyerTextStyle(st.id as any)}
                                    className={cn(
                                      "py-1.5 px-2 rounded-lg text-[10px] font-mono border transition-all cursor-pointer text-center truncate",
                                      flyerTextStyle === st.id
                                        ? "bg-brand-primary text-surface-950 font-black border-brand-primary shadow-sm"
                                        : "bg-black/30 border-white/5 text-slate-400 hover:text-white"
                                    )}
                                  >
                                    {st.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Accordion Tab 2: Logo Placement & 3D Perspective (Ultra Simplified & Friendly) */}
                    {activeRetouchAccordion === 'logo' && (
                      <div className="p-4 space-y-4 animate-fadeIn">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Box className="w-4 h-4 text-brand-primary shrink-0" />
                            <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                              Ajuste Visual del Logo en el Producto
                            </span>
                          </div>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={applyLogo}
                              onChange={(e) => setApplyLogo(e.target.checked)}
                              className="w-3.5 h-3.5 accent-brand-primary rounded cursor-pointer"
                            />
                            <span className="text-[11px] font-mono text-brand-primary font-bold">Mostrar Logo</span>
                          </label>
                        </div>

                        {applyLogo && (
                          <div className="space-y-3.5 pt-1">
                            {/* 1-CLICK LOGO POSITIONING */}
                            <div className="space-y-1.5">
                              <span className="text-[11px] font-mono text-slate-300 font-bold block">
                                📍 Ubicación del Logo (1 Clic):
                              </span>
                              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                                {[
                                  { id: 'top-center', label: '📌 Arriba Centro', pos: 'top-center' },
                                  { id: 'top-left', label: '↖️ Arriba Izq', pos: 'top-left' },
                                  { id: 'top-right', label: '↗️ Arriba Der', pos: 'top-right' },
                                  { id: 'center-product', label: '🎯 Al Centro', pos: 'center-product' },
                                  { id: 'bottom-left', label: '↙️ Pie de Anuncio', pos: 'bottom-left' },
                                ].map(p => {
                                  const isActive = logoPosition === p.pos;
                                  return (
                                    <button
                                      key={p.id}
                                      type="button"
                                      onClick={() => {
                                        setLogoPosition(p.pos as any);
                                        setLogoPerspectiveMode('flat');
                                        setLogoOffsetX(0);
                                        setLogoOffsetY(0);
                                      }}
                                      className={cn(
                                        "py-2.5 px-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer text-center flex items-center justify-center shadow-sm",
                                        isActive
                                          ? "bg-brand-primary text-surface-950 font-black border-brand-primary shadow-md shadow-brand-primary/20"
                                          : "bg-black/50 border-white/10 text-slate-300 hover:text-white hover:border-white/20"
                                      )}
                                    >
                                      {p.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* 1-CLICK LOGO SIZE & COLOR */}
                            <div className="bg-black/40 border border-white/10 rounded-2xl p-3.5 space-y-3 shadow-inner">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {/* Tamaño de 1 Clic */}
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 font-bold">
                                    <span>🔍 Tamaño del Logo:</span>
                                    <span className="text-brand-primary">{logoSizePercent}%</span>
                                  </div>
                                  <div className="grid grid-cols-3 gap-1.5">
                                    {[
                                      { pct: 18, label: '▫️ Chico' },
                                      { pct: 28, label: '◻️ Medio' },
                                      { pct: 42, label: '◼️ Grande' },
                                    ].map(sz => (
                                      <button
                                        key={sz.pct}
                                        type="button"
                                        onClick={() => setLogoSizePercent(sz.pct)}
                                        className={cn(
                                          "py-2 rounded-xl text-xs font-mono border transition-all cursor-pointer text-center font-bold",
                                          logoSizePercent === sz.pct
                                            ? "bg-brand-primary text-surface-950 font-black border-brand-primary shadow-sm"
                                            : "bg-black/50 border-white/10 text-slate-300 hover:text-white"
                                        )}
                                      >
                                        {sz.label}
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                {/* Color / Contraste de 1 Clic */}
                                <div className="space-y-1.5">
                                  <span className="text-[11px] font-mono text-slate-300 font-bold block">
                                    🎨 Tinta / Contraste:
                                  </span>
                                  <div className="grid grid-cols-3 gap-1.5">
                                    {[
                                      { id: 'original', label: '🎨 Color' },
                                      { id: 'white', label: '⚪ Blanco' },
                                      { id: 'auto', label: '⚡ Auto' },
                                    ].map(cm => (
                                      <button
                                        key={cm.id}
                                        type="button"
                                        onClick={() => setFlyerLogoColorMode(cm.id as any)}
                                        className={cn(
                                          "py-2 rounded-xl text-xs font-mono border transition-all cursor-pointer text-center font-bold",
                                          flyerLogoColorMode === cm.id
                                            ? "bg-brand-primary text-surface-950 font-black border-brand-primary shadow-sm"
                                            : "bg-black/50 border-white/10 text-slate-300 hover:text-white"
                                        )}
                                      >
                                        {cm.label}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* AJUSTE MILIMÉTRICO OPCIONAL (COLAPSABLE) */}
                              <div className="pt-2 border-t border-white/10">
                                <button
                                  type="button"
                                  onClick={() => setShowFineAdjustment(!showFineAdjustment)}
                                  className="text-[11px] font-mono text-slate-400 hover:text-white flex items-center gap-1.5 cursor-pointer font-bold"
                                >
                                  <span>{showFineAdjustment ? '▾ Ocultar' : '▸ ⚙️'}</span>
                                  <span>Ajuste Milimétrico Fino (Desplazamiento Manual)</span>
                                </button>
                                {showFineAdjustment && (
                                  <div className="mt-2.5 pt-2 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 animate-fadeIn">
                                    <div className="space-y-1">
                                      <div className="flex justify-between text-[10.5px] font-mono text-slate-400">
                                        <span>↕️ Altura (Subir / Bajar):</span>
                                        <button type="button" onClick={() => setLogoOffsetY(0)} className="text-brand-primary hover:underline font-bold">Centrar</button>
                                      </div>
                                      <input
                                        type="range"
                                        min={-40}
                                        max={40}
                                        step={1}
                                        value={logoOffsetY}
                                        onChange={(e) => setLogoOffsetY(Number(e.target.value))}
                                        className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-primary"
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <div className="flex justify-between text-[10.5px] font-mono text-slate-400">
                                        <span>↔️ Posición (Izq / Der):</span>
                                        <button type="button" onClick={() => setLogoOffsetX(0)} className="text-brand-primary hover:underline font-bold">Centrar</button>
                                      </div>
                                      <input
                                        type="range"
                                        min={-40}
                                        max={40}
                                        step={1}
                                        value={logoOffsetX}
                                        onChange={(e) => setLogoOffsetX(Number(e.target.value))}
                                        className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-primary"
                                      />
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Accordion Tab 3: AI Refinement */}
                    {activeRetouchAccordion === 'ai' && (
                      <div id="ai-retouch-accordion-section" className="p-4 space-y-3 animate-fadeIn">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-brand-primary shrink-0" />
                            <span>{generationType === 'logos' ? 'Ajustes y Correcciones de Logotipo con IA' : 'Ajustes y Correcciones con IA'}</span>
                          </label>
                          <span className="text-[10px] font-mono text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded-full border border-brand-primary/20 font-bold">
                            Directo
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-sans leading-tight">
                          {generationType === 'logos'
                            ? 'Escribe cualquier cambio visual o usa los botones rápidos para corregir el fondo, tipografía o trazos de tu logotipo seleccionado:'
                            : (generationType === 'flyers'
                                ? 'Escribe cualquier modificación comercial (fondo, colores, entorno u objetos) y la IA refinará el flyer manteniendo la armonía de tu nicho:'
                                : 'Escribe ajustes para el acabado del producto (mate, brillante, kraft, fondo) y la IA generará el mockup con precisión:')}
                        </p>

                        {/* Quick Presets for Logos */}
                        {generationType === 'logos' && (
                          <div className="space-y-1.5 pt-1">
                            <span className="text-[10px] font-mono text-slate-400 block">Ajustes Rápidos de 1 Clic para Logo:</span>
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                { label: '⚪ Fondo Blanco', text: 'Cambiar a fondo blanco puro (#FFFFFF) limpio y plano' },
                                { label: '🌙 Fondo Negro', text: 'Modo oscuro sobre fondo negro puro (#000000) con trazos claros' },
                                { label: '🔵 Fondo Azul', text: 'Fondo azul marino elegante (#0B132B) con isotipo en contraste' },
                                { label: '🟡 Fondo Dorado', text: 'Fondo dorado cálido (#D97706) con isotipo estilizado' },
                                { label: '⚡ Letras Bold', text: 'Hacer la tipografía de la marca más gruesa, bold e impactante' },
                                { label: '🪶 Trazo Fino 2D', text: 'Hacer los trazos del isotipo más finos y elegantes en 2D plano' }
                              ].map((preset, pIdx) => (
                                <button
                                  key={pIdx}
                                  type="button"
                                  onClick={() => setCorrectionPrompt(preset.text)}
                                  className="px-2.5 py-1 bg-white/5 hover:bg-brand-primary/20 hover:border-brand-primary/40 text-slate-300 hover:text-white border border-white/10 rounded-lg text-[10px] font-mono font-medium transition-all cursor-pointer"
                                >
                                  {preset.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Quick Presets for Flyers */}
                        {generationType === 'flyers' && (
                          <div className="space-y-1.5 pt-1">
                            <span className="text-[10px] font-mono text-slate-400 block">Ajustes Rápidos de 1 Clic para Flyer:</span>
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                { label: '🌙 Modo Oscuro / Lujo', text: 'Fondo negro elegante con texturas oscuras y detalles sutiles de lujo' },
                                { label: '🌟 Iluminación Cálida', text: 'Iluminación cálida dorada de estudio comercial con sombras suaves' },
                                { label: '✨ Estilo Minimalista', text: 'Diseño minimalista ultra limpio con espacio despejado y colores sobrios' },
                                { label: '🔥 Colores Vivos y Neón', text: 'Colores saturados vibrantes con luces de acento modernas y alto contraste' },
                                { label: '🏢 Entorno Comercial Pro', text: 'Entorno comercial profesional con equipos físicos, herramientas y mobiliario de trabajo' }
                              ].map((preset, pIdx) => (
                                <button
                                  key={pIdx}
                                  type="button"
                                  onClick={() => setCorrectionPrompt(preset.text)}
                                  className="px-2.5 py-1 bg-white/5 hover:bg-brand-primary/20 hover:border-brand-primary/40 text-slate-300 hover:text-white border border-white/10 rounded-lg text-[10px] font-mono font-medium transition-all cursor-pointer"
                                >
                                  {preset.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Quick Presets for Products / Mockups */}
                        {generationType === 'products' && (
                          <div className="space-y-1.5 pt-1">
                            <span className="text-[10px] font-mono text-slate-400 block">Ajustes Rápidos de 1 Clic para Mockup:</span>
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                { label: '☕ Acabado Mate Satinado', text: 'Material mate satinado prémium sin reflejos excesivos' },
                                { label: '✨ Acabado Brillante Glossy', text: 'Superficie brillante con reflejos nítidos de estudio e iluminación de catálogo' },
                                { label: '📦 Cartón Kraft Eco', text: 'Material de papel o cartón kraft natural ecológico con textura real' },
                                { label: '🏷️ Podio Minimalista', text: 'Colocar el producto sobre un podio circular minimalista de concreto o mármol con luz cenital' },
                                { label: '🌙 Fondo Oscuro Dramático', text: 'Fondo de estudio fotográfico oscuro con iluminación dramática lateral' }
                              ].map((preset, pIdx) => (
                                <button
                                  key={pIdx}
                                  type="button"
                                  onClick={() => setCorrectionPrompt(preset.text)}
                                  className="px-2.5 py-1 bg-white/5 hover:bg-brand-primary/20 hover:border-brand-primary/40 text-slate-300 hover:text-white border border-white/10 rounded-lg text-[10px] font-mono font-medium transition-all cursor-pointer"
                                >
                                  {preset.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="space-y-2">
                          {/* Banner de Consumo & Precios de Corrección (1 Crédito por Corrección) */}
                          <div className="p-2.5 bg-gradient-to-r from-purple-500/10 via-black/60 to-brand-primary/10 border border-purple-500/30 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0 animate-pulse" />
                              <span className="font-mono font-bold text-white text-[11px] truncate">
                                Consumo: <span className="text-purple-300">1 Crédito</span> <span className="text-slate-400 font-normal">por corrección</span>
                              </span>
                              <span className="hidden sm:inline-block text-[10px] font-mono text-purple-200 bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20">
                                1 Crédito = 1 Ajuste
                              </span>
                            </div>
                            <div className="flex items-center gap-2 font-mono text-[10px] text-slate-300 bg-black/50 px-2.5 py-1 rounded-lg border border-white/10">
                              <span>Saldo: <strong className="text-white">{isMaster ? '∞' : (typeof credits === 'number' ? credits.toFixed(0) : credits)}</strong> Créditos</span>
                            </div>
                          </div>

                          <textarea
                            rows={2}
                            placeholder={generationType === 'logos' ? "Ej: 'Cambiar fondo a azul marino', 'Hacer las letras más gruesas', 'Añadir un sol en vez de olas'..." : "Ej: 'Fondo más oscuro', 'Hacer la iluminación más cálida', 'Quitar elementos secundarios'..."}
                            value={correctionPrompt}
                            onChange={(e) => setCorrectionPrompt(e.target.value)}
                            className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-xs md:text-sm text-white outline-none focus:border-brand-primary/50 transition-colors resize-none font-sans placeholder:text-slate-600"
                          />

                          <div className="flex items-center justify-between text-[10px] text-slate-400 font-sans px-1">
                            <span>Impulsado por el motor de IA para corregir detalles preservando la identidad de marca (1 crédito c/u).</span>
                          </div>

                          <button
                            type="button"
                            onClick={handleApplyCorrection}
                            disabled={!correctionPrompt.trim() || isGenerating || isApplyingCorrection}
                            className="w-full py-3 bg-brand-primary hover:bg-brand-primary/95 text-surface-950 font-black disabled:opacity-30 rounded-xl text-xs font-mono flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md shadow-brand-primary/20"
                          >
                            {isApplyingCorrection ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                                <span>Aplicando corrección con motor de IA...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-4 h-4 shrink-0" />
                                <span>{generationType === 'logos' ? 'Aplicar Ajuste al Logotipo (1 Crédito) 🔄' : 'Aplicar Corrección al Diseño (1 Crédito) 🔄'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* CALLOUT PROMINENTE PARA FLYERS: EDICIÓN EN LIENZO (CANVAS) */}
                {generationType === 'flyers' && generatedResult && (
                  <div className="p-3.5 bg-gradient-to-r from-purple-950/70 via-black/80 to-brand-primary/20 border border-purple-500/40 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xl shrink-0">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-purple-300 shrink-0">
                        <Edit3 className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-mono font-bold text-white">¿Deseas personalizar tu Flyer?</h4>
                        <p className="text-[11px] text-slate-300">Abre el editor de lienzo para cambiar textos, mover el logo, agregar stickers y ajustar capas.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditingInCanvas(true)}
                      className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-brand-primary hover:opacity-95 text-white font-mono font-black text-xs rounded-xl shadow-lg shadow-purple-900/40 transition-all flex items-center gap-2 cursor-pointer shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>✏️ Abrir en Editor de Lienzo</span>
                    </button>
                  </div>
                )}



                {/* NUBE DE INFORMACIÓN DE CONSUMO Y CRÉDITOS COBRADOS */}
                <div className="w-full p-3.5 bg-gradient-to-r from-[#0a121e] via-[#0d1527] to-[#120e24] border border-cyan-500/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono shadow-xl relative overflow-hidden shrink-0">
                  <div className="absolute top-0 right-0 w-36 h-36 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
                  <div className="flex items-center gap-3 relative z-10">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 text-lg shadow-sm">
                      ☁️
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-white font-bold tracking-tight">Diseño Comercial Generado</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                          ⚡ 1 Crédito Cobrado
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 font-sans mt-0.5">
                        Saldo en tu cuenta: <strong className="text-cyan-300 font-mono font-bold">{credits} créditos</strong> • Diseños creados: <strong className="text-white font-mono font-bold">{imagesUsed}</strong>
                      </p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right relative z-10 shrink-0 self-end sm:self-center border-t sm:border-t-0 border-white/5 pt-1.5 sm:pt-0 w-full sm:w-auto">
                    <span className="text-[10px] text-slate-400 block font-mono">Cuota Mensual</span>
                    <span className="text-xs font-bold text-emerald-400 font-mono flex items-center sm:justify-end gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      {imagesRemaining} restantes
                    </span>
                  </div>
                </div>
              </div>
            ) : generationType === 'flyers' ? (
              /* LIENZO CONTEXTUAL PARA FLYERS */
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 sm:p-10 space-y-5 animate-fadeIn my-auto">
                <div className="relative">
                  <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-brand-primary/25 via-purple-500/15 to-transparent border border-brand-primary/40 flex items-center justify-center shadow-xl shadow-brand-primary/20">
                    <Sparkles className="w-8 h-8 text-brand-primary animate-pulse" />
                  </div>
                </div>

                <div className="space-y-1.5 max-w-md">
                  <h4 className="text-base md:text-lg text-white font-display font-bold tracking-wide">
                    Lienzo de Flyers Publicitarios
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {activeBrand ? (
                      <>Diseñando campañas de alto impacto para <strong className="text-brand-primary font-bold">{activeBrand.name}</strong>. Describe tu oferta en el chat con Futura o elige una campaña sugerida:</>
                    ) : (
                      <>Crea anuncios publicitarios comerciales con inteligencia artificial. Describe tu promoción en el chat de la izquierda.</>
                    )}
                  </p>
                </div>

                {/* Tarjetas de Acción Rápida para Flyers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-lg pt-1">
                  {[
                    { title: '🎉 Gran Inauguración', desc: 'Apertura con ofertas y promociones de bienvenida' },
                    { title: '🔥 Oferta Flash 2x1', desc: 'Promoción comercial por tiempo limitado de alta conversión' },
                    { title: '⭐ Servicio Estrella', desc: 'Destaca tus especialidades y ventajas diferenciales' },
                    { title: '🏷️ Promo Fin de Semana', desc: 'Descuentos exclusivos de viernes a domingo' },
                  ].map((card, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        const bName = activeBrand ? activeBrand.name : (logoBrandName || 'Mi Negocio');
                        const p = `${card.title} para ${bName}: ${card.desc}.`;
                        setFlyerPrompt(p);
                        handleGenerateAsset('flyers');
                      }}
                      disabled={isGenerating}
                      className="p-3 bg-[#10121a] hover:bg-brand-primary/10 border border-white/10 hover:border-brand-primary/40 rounded-xl text-left transition-all cursor-pointer group"
                    >
                      <p className="text-xs font-mono font-bold text-white group-hover:text-brand-primary">{card.title}</p>
                      <p className="text-[11px] text-slate-400 font-sans mt-0.5">{card.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            ) : generationType === 'products' ? (
              /* CATÁLOGO OFICIAL DE MOCKUPS PRE-CALIBRADOS 3D */
              <div className="flex-1 flex flex-col p-4 sm:p-6 space-y-5 animate-fadeIn my-auto max-w-4xl mx-auto w-full">
                <div className="text-center space-y-1.5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-bold">
                    <Box className="w-3.5 h-3.5" />
                    <span>MOCKUPS ESTANDARIZADOS CON HOMOGRAFÍA 3D</span>
                  </div>
                  <h3 className="text-lg md:text-xl font-bold text-white font-display">
                    Catálogo de Mockups Pre-Calibrados de Estudio
                  </h3>
                  <p className="text-xs text-slate-300 max-w-lg mx-auto leading-relaxed">
                    Puntos de fuga matemáticos y perspectiva exacta garantizada al 100%. Elige un artículo para estampar tu marca al instante:
                  </p>
                </div>

                {/* Filtros de Categoría */}
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  {[
                    { id: 'all', label: 'Todos los Artículos' },
                    { id: 'packaging', label: '🛍️ Packaging & Bolsas' },
                    { id: 'apparel', label: '👕 Ropa & Prendas' },
                    { id: 'merch', label: '☕ Merchandising' },
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setMockupCategoryFilter(tab.id as any)}
                      className={cn(
                        "px-3 py-1 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer",
                        mockupCategoryFilter === tab.id
                          ? "bg-amber-500 text-black shadow-lg shadow-amber-500/25"
                          : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white border border-white/10"
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Grid de Plantillas de Estudio */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 max-h-[60vh] overflow-y-auto custom-scrollbar pr-1">
                  {CALIBRATED_MOCKUP_TEMPLATES
                    .filter(t => mockupCategoryFilter === 'all' || t.category === mockupCategoryFilter)
                    .map(t => {
                      const userPlan = (profile as any)?.activePlan || (profile?.isPremium ? 'pro' : 'free');
                      const isAccessible = isTemplateAccessibleByPlan(t.tier, userPlan);

                      return (
                        <div
                          key={t.id}
                          onClick={() => {
                            if (!isAccessible) {
                              setShowQuotaModal(true);
                              return;
                            }
                            renderCalibratedMockupItem(t, selectedMockupFinish);
                          }}
                          className={cn(
                            "group bg-[#10121a] hover:bg-[#141724] border rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer shadow-lg flex flex-col relative",
                            isAccessible 
                              ? "border-white/10 hover:border-amber-500/50 hover:shadow-amber-500/10"
                              : "border-amber-500/20 opacity-85 hover:opacity-100 hover:border-amber-400/50"
                          )}
                        >
                          <div className="aspect-square relative overflow-hidden bg-black/40">
                            <img
                              src={t.imageUrl}
                              alt={t.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md border border-white/15 text-[10px] font-mono text-amber-300 flex items-center gap-1">
                              <span>{t.icon}</span>
                              <span>{t.category.toUpperCase()}</span>
                            </div>

                            {/* Insignia de Membresía / Bloqueo */}
                            {t.tier !== 'free' && (
                              <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md border text-[10px] font-mono font-bold flex items-center gap-1 shadow-md z-10 border-amber-400/40 text-amber-300">
                                {isAccessible ? (
                                  <span>✨ {t.tier.toUpperCase()}</span>
                                ) : (
                                  <span className="flex items-center gap-1 text-amber-400">
                                    <Lock className="w-3 h-3" />
                                    <span>{t.tier.toUpperCase()}</span>
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                            <div>
                              <h4 className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors font-mono line-clamp-1">
                                {t.name}
                              </h4>
                              <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">
                                {t.description}
                              </p>
                            </div>
                            <button
                              type="button"
                              className={cn(
                                "w-full py-1.5 px-2.5 rounded-lg font-bold text-xs font-mono border transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-1",
                                isAccessible
                                  ? "bg-amber-500/15 hover:bg-amber-500 text-amber-400 hover:text-black border-amber-500/30"
                                  : "bg-white/5 hover:bg-amber-500/20 text-slate-300 hover:text-amber-300 border-white/10"
                              )}
                            >
                              {isAccessible ? (
                                <span>Estampar Marca ✨</span>
                              ) : (
                                <span className="flex items-center gap-1 text-amber-400">
                                  <Lock className="w-3 h-3" />
                                  <span>Desbloquear ({t.tier.toUpperCase()})</span>
                                </span>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            ) : (
              <div 
                onMouseEnter={() => setIsInstructionPaused(true)}
                onMouseLeave={() => setIsInstructionPaused(false)}
                className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 space-y-5 animate-fadeIn my-auto max-w-2xl mx-auto w-full select-none"
              >
                {/* Tarjeta de Instrucciones Rotativas */}
                <div className="w-full bg-[#0d0e17] border border-white/10 rounded-2xl p-4 sm:p-5 shadow-2xl relative overflow-hidden text-left space-y-3.5">
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-300">
                        Guía de Uso del Estudio
                      </span>
                    </div>

                    {/* Botones de Pasos 1, 2, 3, 4 */}
                    <div className="flex items-center gap-1">
                      {[
                        { num: 1, label: 'Escribe' },
                        { num: 2, label: '4 Logos' },
                        { num: 3, label: 'Flyers' },
                        { num: 4, label: 'Mockups' }
                      ].map((item, idx) => (
                        <button
                          key={item.num}
                          type="button"
                          onClick={() => setStudioInstructionIndex(idx)}
                          className={cn(
                            "px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all cursor-pointer border",
                            studioInstructionIndex === idx
                              ? "bg-brand-primary text-surface-950 border-brand-primary shadow-sm"
                              : "bg-white/5 text-slate-400 border-white/10 hover:text-white"
                          )}
                        >
                          Paso {item.num}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Contenido dinámico del Paso */}
                  {[
                    {
                      step: "PASO 01 · DEFINICIÓN",
                      icon: "💡",
                      title: "Escribe el Nombre y la Especialidad de tu Negocio",
                      desc: "Introduce tu idea en el panel izquierdo o responde a las preguntas guiadas del chat asistente. Si tienes colores corporativos en mente, selecciónalos abajo.",
                      tip: "Un nombre claro y sector definido le permiten a la IA diseñar isotipos con verdadero sentido comercial."
                    },
                    {
                      step: "PASO 02 · 4 LOGOS",
                      icon: "🎨",
                      title: "Generación de 4 Propuestas Vectoriales 2D",
                      desc: "Al pulsar 'Generar con IA', el motor creará en paralelo 4 opciones profesionales con fondo transparente. Puedes pulsar 'Variantes' para explorar nuevas versiones.",
                      tip: "En cuenta Demo se incluye la marca de agua oficial. Puedes descargar las variantes de tu logotipo favorito con 1 clic."
                    },
                    {
                      step: "PASO 03 · PUBLICIDAD",
                      icon: "📢",
                      title: "Pasa tu Logotipo a Flyers Comerciales Listos para Publicar",
                      desc: "Con un clic en 'Crear Flyer', tu logo se estampa en fondos publicitarios de tu sector con titulares comerciales de alta conversión para Instagram y WhatsApp.",
                      tip: "Usa el botón '✏️ Editar Textos del Flyer' para cambiar el titular y subtítulo en segundos sin gastar créditos de regeneración."
                    },
                    {
                      step: "PASO 04 · PRODUCCIÓN",
                      icon: "🛍️",
                      title: "Mockups 3D de Producto y Manual de Marca en PDF",
                      desc: "Estampa tu marca en empaques, gorras, tazas y papelería. Además, descarga tu Manual de Marca oficial en PDF y comparte en WhatsApp para pedir opiniones.",
                      tip: "El comparador 2x2 para WhatsApp te permite enviar tus 4 propuestas numeradas para que tus socios y clientes voten al instante."
                    }
                  ].map((inst, idx) => {
                    if (idx !== studioInstructionIndex) return null;
                    return (
                      <div key={idx} className="space-y-2.5 animate-fadeIn">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{inst.icon}</span>
                          <span className="text-[10px] font-mono text-brand-primary uppercase tracking-wider font-bold">
                            {inst.step}
                          </span>
                        </div>
                        <h4 className="text-sm sm:text-base font-bold text-white font-mono leading-snug">
                          {inst.title}
                        </h4>
                        <p className="text-xs text-slate-300 leading-relaxed font-sans">
                          {inst.desc}
                        </p>
                        <div className="p-2.5 rounded-xl bg-black/50 border border-amber-500/20 text-[11px] text-amber-200/90 font-sans flex items-start gap-2">
                          <span className="text-amber-400 font-bold">💡 Tip:</span>
                          <span>{inst.tip}</span>
                        </div>
                      </div>
                    );
                  })}

                  {/* Barra de progreso animada */}
                  <div className="h-0.5 bg-white/5 rounded-full overflow-hidden mt-2">
                    <div 
                      key={studioInstructionIndex} 
                      className="h-full bg-gradient-to-r from-brand-primary to-cyan-400 animate-progressLine" 
                      style={{ animationDuration: '4.8s' }} 
                    />
                  </div>
                </div>

                {/* Accesos Rápidos de Inspiración para 1-Clic */}
                <div className="w-full space-y-2 text-center">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                    Ideas de ejemplo para empezar con 1 clic:
                  </span>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {[
                      { brand: 'Café Origen', desc: 'Cafetería de especialidad y pastelería artesanal' },
                      { brand: 'Nova Studio', desc: 'Agencia de marketing digital y diseño estratégico' },
                      { brand: 'Apex Fit', desc: 'Gimnasio de alto rendimiento y suplementos deportivos' },
                      { brand: 'Aura Joyas', desc: 'Joyería fina en oro y piedras preciosas minimalistas' }
                    ].map((sugg, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setLogoBrandName(sugg.brand);
                          setLogoDescription(sugg.desc);
                          handleGenerateLogo(
                            `Logotipo minimalista vectorial 2D para ${sugg.brand}. Sector: ${sugg.desc}`,
                            sugg.brand
                          );
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-brand-primary/15 border border-white/10 hover:border-brand-primary/40 text-[11px] font-mono text-slate-300 hover:text-white transition-all cursor-pointer"
                      >
                        ✨ <strong>{sugg.brand}</strong>: {sugg.desc}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* BRAND VAULT SAVE MODAL */}
      {showBrandSelector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#0e1017] border border-white/15 rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-brand-primary/10 border border-brand-primary/30 flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-brand-primary" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
                    Guardar en Bóveda de Marca
                  </h3>
                  <p className="text-xs text-slate-400">
                    Selecciona la marca a la que deseas asociar este diseño o crea una nueva
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowBrandSelector(false);
                  setIsCreatingNewBrand(false);
                }}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto flex-1 pr-1 space-y-4 scrollbar-thin">
              {isCreatingNewBrand ? (
                /* Create New Brand Form */
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                      <Plus className="w-4 h-4 text-brand-primary" />
                      Crear Nueva Marca
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsCreatingNewBrand(false)}
                      className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
                    >
                      Ver marcas existentes
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-300">Nombre de la Marca:</label>
                    <input
                      type="text"
                      placeholder="Ej. Future Marketing Consult, Café Ritual..."
                      value={newBrandName}
                      onChange={(e) => setNewBrandName(e.target.value)}
                      className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-brand-primary font-medium"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      await handleCreateBrandAndSave();
                      setShowBrandSelector(false);
                    }}
                    disabled={!newBrandName.trim() || isSaving}
                    className="w-full py-3.5 bg-brand-primary hover:bg-brand-primary/90 text-surface-950 font-black rounded-xl text-xs md:text-sm font-mono flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-brand-primary/20 disabled:opacity-40"
                  >
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>Crear Marca y Vincular Diseño 🚀</span>
                  </button>
                </div>
              ) : (
                /* Brand Cards Grid */
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400 uppercase tracking-wider font-bold">
                      Marcas Disponibles ({projectsList.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsCreatingNewBrand(true)}
                      className="text-xs text-brand-primary hover:text-brand-primary/80 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Nueva Marca</span>
                    </button>
                  </div>

                  {projectsList.length === 0 ? (
                    <div className="text-center py-10 bg-white/5 rounded-2xl border border-white/5 space-y-3">
                      <Building2 className="w-10 h-10 text-slate-600 mx-auto" />
                      <p className="text-xs text-slate-400 font-medium">Aún no tienes marcas registradas en tu bóveda.</p>
                      <button
                        type="button"
                        onClick={() => setIsCreatingNewBrand(true)}
                        className="px-4 py-2 bg-brand-primary/15 hover:bg-brand-primary text-brand-primary hover:text-surface-950 font-mono text-xs font-bold rounded-xl border border-brand-primary/30 transition-all cursor-pointer"
                      >
                        + Crear tu primera marca
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {projectsList.map((brand) => {
                        const hasLogo = brand.logos && brand.logos.length > 0 && brand.logos[0];
                        const nicheInfo = detectNicheBadge(brand.name, brand.description, '');
                        
                        return (
                          <div
                            key={brand.id}
                            className="bg-[#141620] hover:bg-[#1a1d2b] border border-white/10 hover:border-brand-primary/50 rounded-2xl p-4 transition-all space-y-3 flex flex-col justify-between shadow-md group"
                          >
                            <div className="flex items-start gap-3">
                              <div className="w-12 h-12 rounded-xl bg-black/50 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                                {hasLogo ? (
                                  <img
                                    src={brand.logos![0]}
                                    alt={brand.name}
                                    className="w-full h-full object-contain p-1"
                                  />
                                ) : (
                                  <span className="text-base font-mono font-black text-brand-primary">
                                    {brand.name.slice(0, 2).toUpperCase()}
                                  </span>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <h4 className="text-sm font-bold text-white font-sans truncate group-hover:text-brand-primary transition-colors">
                                    {brand.name}
                                  </h4>
                                </div>
                                <span className="inline-block mt-0.5 text-[10px] font-mono text-brand-primary/90 bg-brand-primary/10 px-2 py-0.5 rounded-full border border-brand-primary/20 font-medium">
                                  {nicheInfo.icon} {nicheInfo.label.slice(0, 22)}
                                </span>
                              </div>
                            </div>

                            <div className="flex gap-2 pt-1 border-t border-white/5">
                              {generationType === 'logos' ? (
                                <>
                                  {isBrandKitActive && logoVariations.length === 4 ? (
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        setSelectedBrandId(brand.id);
                                        await handleSaveAll4VariantsToBrand(brand.id);
                                      }}
                                      className="flex-1 py-2 px-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-surface-950 rounded-lg text-xs font-mono font-black transition-all cursor-pointer text-center flex items-center justify-center gap-1 shadow-sm"
                                    >
                                      💾 Guardar 4 Variantes
                                    </button>
                                  ) : (
                                    <>
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          setSelectedBrandId(brand.id);
                                          const compressedLogo = await compressImage(generatedResult!, 600, 0.8);
                                          await updateDoc(doc(db, 'projects', brand.id), {
                                            logos: [compressedLogo]
                                          });
                                          alert(`¡Logo asignado exitosamente como logo oficial de "${brand.name}"!`);
                                          setShowBrandSelector(false);
                                        }}
                                        className="flex-1 py-2 px-2 bg-brand-primary hover:bg-brand-primary/90 text-surface-950 rounded-lg text-xs font-mono font-black transition-all cursor-pointer text-center"
                                      >
                                        ⭐ Logo Oficial
                                      </button>
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          await handleSendToBrand(brand.id);
                                          setShowBrandSelector(false);
                                        }}
                                        className="py-2 px-2.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer"
                                      >
                                        📁 Guardar
                                      </button>
                                    </>
                                  )}
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await handleSendToBrand(brand.id);
                                    setShowBrandSelector(false);
                                  }}
                                  className="w-full py-2.5 px-3 bg-brand-primary/15 hover:bg-brand-primary text-brand-primary hover:text-surface-950 border border-brand-primary/30 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                                >
                                  <Save className="w-3.5 h-3.5" />
                                  <span>Guardar en esta Marca</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="border-t border-white/10 pt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setShowBrandSelector(false)}
                className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RENDER VAULT & TRASH DRAWER MODAL */}
      {showVaultDrawer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#0c0e15] border border-white/15 rounded-3xl max-w-4xl w-full p-6 space-y-5 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-brand-primary/10 border border-brand-primary/30 flex items-center justify-center">
                  <FolderArchive className="w-5 h-5 text-brand-primary" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
                    Bóveda de Diseños & Papelera
                  </h3>
                  <p className="text-xs text-slate-400">
                    Historial de renders de esta sesión y elementos descartados
                  </p>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex items-center gap-2 bg-black/50 p-1 rounded-xl border border-white/10">
                <button
                  type="button"
                  onClick={() => setVaultActiveTab('active')}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
                    vaultActiveTab === 'active'
                      ? "bg-brand-primary text-surface-950 shadow font-black"
                      : "text-slate-400 hover:text-white"
                  )}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Activos ({sessionGallery.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVaultActiveTab('trash')}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
                    vaultActiveTab === 'trash'
                      ? "bg-rose-500 text-white shadow font-black"
                      : "text-slate-400 hover:text-white"
                  )}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Papelera ({trashGallery.length})</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowVaultDrawer(false)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-4 scrollbar-thin">
              {vaultActiveTab === 'active' ? (
                sessionGallery.length === 0 ? (
                  <div className="text-center py-16 space-y-3 bg-white/5 rounded-2xl border border-white/5">
                    <ImageIcon className="w-12 h-12 text-slate-600 mx-auto" />
                    <p className="text-sm text-slate-300 font-medium">Aún no has generado diseños en esta sesión.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                    {sessionGallery.map((item) => (
                      <div
                        key={item.id}
                        className="bg-[#12141e] border border-white/10 hover:border-brand-primary/40 rounded-2xl p-2.5 space-y-2 flex flex-col justify-between group shadow-md"
                      >
                        <div
                          onClick={() => {
                            setGeneratedResult(item.url);
                            setRawImageResult(item.url);
                            setShowVaultDrawer(false);
                          }}
                          className="w-full aspect-square rounded-xl bg-black/60 border border-white/5 flex items-center justify-center overflow-hidden cursor-pointer group-hover:opacity-90 relative"
                        >
                          <img src={item.url} alt={item.title} className="w-full h-full object-contain p-1" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-mono font-bold gap-1">
                            <span>👁️ Cargar</span>
                          </div>
                        </div>

                        <div className="min-w-0">
                          <p className="text-[11px] font-mono font-bold text-white truncate">{item.title}</p>
                          <span className="text-[9px] font-mono text-slate-400">
                            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 pt-1 border-t border-white/5">
                          <button
                            type="button"
                            onClick={() => {
                              setGeneratedResult(item.url);
                              setRawImageResult(item.url);
                              setShowVaultDrawer(false);
                            }}
                            className="flex-1 py-1.5 bg-brand-primary/15 hover:bg-brand-primary text-brand-primary hover:text-surface-950 rounded-lg text-[10px] font-mono font-bold transition-all text-center cursor-pointer"
                          >
                            Cargar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setGenerationType('flyers');
                              setRawImageResult(item.url);
                              setGeneratedResult(item.url);
                              const bName = activeBrand?.name || 'Tu Marca';
                              setFlyerHeadline('CALIDAD & DISTINCIÓN');
                              setFlyerSubtext(`Vive la experiencia de nuestra marca · ${bName}`);
                              setFlyerBadge('MERCHANDISING OFICIAL');
                              setShowFlyerBadge(true);
                              setApplyLogo(false);
                              setActiveRetouchAccordion('text');
                              setShowVaultDrawer(false);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="py-1.5 px-2 bg-purple-500/20 hover:bg-purple-500 text-purple-300 hover:text-white rounded-lg text-[10px] font-mono font-bold transition-all text-center cursor-pointer flex items-center gap-1"
                            title="Usar como fondo de publicidad/flyer"
                          >
                            <span>🚀 Flyer</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadImage(item.url)}
                            className="p-1.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-lg text-xs transition-colors cursor-pointer"
                            title="Descargar"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveToTrash(item.url)}
                            className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg text-xs transition-colors cursor-pointer"
                            title="Mover a papelera"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                trashGallery.length === 0 ? (
                  <div className="text-center py-16 space-y-3 bg-white/5 rounded-2xl border border-white/5">
                    <Trash2 className="w-12 h-12 text-slate-600 mx-auto" />
                    <p className="text-sm text-slate-300 font-medium">La papelera está vacía.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-slate-400">
                        {trashGallery.length} elementos en papelera
                      </span>
                      <button
                        type="button"
                        onClick={handleEmptyTrash}
                        className="px-3 py-1.5 bg-rose-500/15 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/30 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Vaciar Papelera</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                      {trashGallery.map((item) => (
                        <div
                          key={item.id}
                          className="bg-[#12141e] border border-rose-500/20 rounded-2xl p-2.5 space-y-2 flex flex-col justify-between shadow-md"
                        >
                          <div className="w-full aspect-square rounded-xl bg-black/60 border border-white/5 flex items-center justify-center overflow-hidden">
                            <img src={item.url} alt={item.title} className="w-full h-full object-contain p-1 opacity-70" />
                          </div>

                          <div className="min-w-0">
                            <p className="text-[11px] font-mono font-bold text-slate-300 truncate">{item.title}</p>
                          </div>

                          <div className="flex items-center gap-1.5 pt-1 border-t border-white/5">
                            <button
                              type="button"
                              onClick={() => handleRestoreFromTrash(item)}
                              className="flex-1 py-1.5 bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-surface-950 rounded-lg text-[10px] font-mono font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Restaurar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePermanently(item.url)}
                              className="p-1.5 bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white rounded-lg text-xs transition-colors cursor-pointer"
                              title="Eliminar definitivamente"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-white/10 pt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setShowVaultDrawer(false)}
                className="px-5 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Credit Breakdown & Capacity Detail Modal */}
      <AnimatePresence>
        {showCreditDetailsModal && (
          <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreditDetailsModal(false)}
              className="fixed inset-0 bg-black/85 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-xl bg-[#0c0d14] border border-brand-primary/30 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-brand-primary/10 z-10 space-y-5 text-left"
            >
              <CreditBalancePanel 
                credits={credits} 
                isMaster={isMaster} 
                activePlan={profile?.activePlan} 
                onOpenPlans={() => {
                  setShowCreditDetailsModal(false);
                  setActiveTab('pro');
                }} 
              />

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreditDetailsModal(false)}
                  className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-mono font-bold transition-all cursor-pointer"
                >
                  Entendido / Cerrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreditDetailsModal(false);
                    setActiveTab('pro');
                  }}
                  className="px-5 py-2.5 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-lg shadow-brand-primary/20 cursor-pointer"
                >
                  Ver Planes de Membresía
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Quota Exhausted Modal */}
      <AnimatePresence>
        {showQuotaModal && (
          <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowQuotaModal(false)}
              className="fixed inset-0 bg-black/85 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-[#0d0e17] border border-amber-400/40 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-amber-500/10 z-10 space-y-6 text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center mx-auto shadow-lg shadow-amber-400/20">
                <Crown className="w-9 h-9 text-amber-400 stroke-[2.5]" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight">
                  {quotaModalReason === 'membership_required'
                    ? '¡Membresía Requerida para Flyers y Mockups!'
                    : '¡Has Alcanzado tu Cuota de Diseños!'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
                  {quotaModalReason === 'membership_required'
                    ? 'Tu cuenta Demo incluye 4 cuotas de diseño exclusivamente para 4 propuestas de Logotipo oficial con marca de agua. Para diseñar Flyers publicitarios de alta conversión y Mockups comerciales 3D, activa una membresía oficial.'
                    : 'Has utilizado todos los renders y propuestas de diseño disponibles en tu plan actual para este mes.'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-400/5 border border-amber-400/20 text-left space-y-2 text-xs font-sans">
                <p className="font-bold text-amber-300 font-mono flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  {quotaModalReason === 'membership_required'
                    ? 'Al activar tu membresía oficial obtienes:'
                    : 'Al recargar o mejorar tu membresía obtienes:'}
                </p>
                <ul className="space-y-1.5 text-slate-300 pl-1">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>
                      {quotaModalReason === 'membership_required'
                        ? 'Acceso completo al motor de Flyers publicitarios sin marcas de agua'
                        : 'Nuevos renders inmediatos en ultra alta resolución (4K/8K)'}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>
                      {quotaModalReason === 'membership_required'
                        ? 'Modelado y renderizado fotorrealista de Mockups 3D de productos'
                        : 'Diseño ilimitado de composiciones vectoriales y kits de marca'}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>
                      {quotaModalReason === 'membership_required'
                        ? 'Descargas de ultra alta definición (4K/8K) con derechos comerciales'
                        : 'Soporte prioritario y almacenamiento ilimitado en bóveda'}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowQuotaModal(false);
                    setActiveTab('pro');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 hover:opacity-95 text-surface-950 font-black rounded-xl text-xs sm:text-sm font-mono shadow-xl shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Crown className="w-4 h-4" />
                  <span>
                    {quotaModalReason === 'membership_required'
                      ? 'Activar Membresía y Desbloquear 👑'
                      : 'Ver Planes y Recargar Membresía 👑'}
                  </span>
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowQuotaModal(false);
                      setEmailSupportModalOpen(true);
                    }}
                    className="flex-1 py-2.5 px-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer"
                  >
                    Contactar a Soporte ✉️
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowQuotaModal(false)}
                    className="py-2.5 px-4 bg-transparent hover:bg-white/5 text-slate-400 hover:text-white rounded-xl text-xs font-mono transition-all cursor-pointer"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Email Support Modal */}
      <EmailComposerModal
        isOpen={emailSupportModalOpen}
        onClose={() => setEmailSupportModalOpen(false)}
        defaultSubject="Solicitud de Ampliación de Cuota / Renders FUTURA"
      />

      {/* Modal de Recompensas por Primera Marca & Afiliados SPE */}
      <FirstBrandRewardModal
        isOpen={showFirstBrandReward}
        onClose={() => setShowFirstBrandReward(false)}
        brandName={rewardBrandName}
        onNavigateToAffiliates={() => setActiveTab('sales_agent')}
        onNavigateToCreateBrand={() => {
          setShowFirstBrandReward(false);
          setIsCreatingNewBrand(true);
          setShowBrandSelector(true);
        }}
        referralCode={profile?.id?.slice(0, 8)}
      />
    </div>
  );
}
