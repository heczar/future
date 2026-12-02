/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  Paperclip, 
  Plus, 
  CheckCircle2, 
  Layers, 
  Zap, 
  Loader2, 
  User, 
  Briefcase,
  Palette,
  Box,
  Archive,
  Trash2,
  RotateCcw,
  Clock,
  X,
  ChevronDown,
  ArrowDown,
  Edit3,
  Check,
  Crown,
  FileText,
  ArrowRight
} from 'lucide-react';
import { db } from '../lib/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ProjectContext } from '../types';
import { 
  distillBrandIntent, 
  analyzeAndInquireRequirement,
  DistilledBrandDNA,
  getNicheMarketingKit,
  isGenericProfessionOrRole,
  isPlaceholderBrand,
  isDesignFeedbackOrInstruction
} from '../services/brandBriefingHubService';
import { extractColorsFromPrompt } from '../services/geminiService';
import { cn } from '../lib/utils';

export { isPlaceholderBrand };

export interface ChatMessage {
  id: string;
  sender: 'futura' | 'client';
  text: string;
  timestamp: string;
  distilledDna?: DistilledBrandDNA;
  isFullyUnderstood?: boolean;
  quickActions?: Array<{ label: string; mode: 'logos' | 'flyers' | 'products' | 'copys' | 'copys'; promptText: string }>;
}

export interface ArchivedConversation {
  id: string;
  brandName: string;
  brandId?: string;
  mode: 'logos' | 'flyers' | 'products' | 'copys' | 'copys';
  createdAt: string;
  summary: string;
  messages: ChatMessage[];
}

interface FuturaChatPanelProps {
  generationType: 'logos' | 'flyers' | 'products' | 'copys';
  setGenerationType: (type: 'logos' | 'flyers' | 'products' | 'copys') => void;
  activeBrand: ProjectContext | null;
  onSelectBrand: (brand: ProjectContext | null) => void;
  projectsList: ProjectContext[];
  isGenerating: boolean;
  onApplyBriefing: (
    brandName: string, 
    description: string, 
    colors: { hex: string; name: string }[], 
    autoGenerate: boolean, 
    mode?: 'logos' | 'flyers' | 'products' | 'copys'
  ) => void;
  initialBrandName?: string;
  initialDescription?: string;
  referenceImage?: string | null;
  onUploadReferenceImage?: (dataUrl: string | null) => void;
  isPremium?: boolean;
  isMaster?: boolean;
  onRequireMembership?: () => void;
  onNavigateToMemberships?: () => void;
}

// Opciones rápidas contextuales según el modo
  const getContextualQuickActions = (brandName: string, mode: 'logos' | 'flyers' | 'products' | 'copys' | 'copys') => {
    const isGeneric = isPlaceholderBrand(brandName);
    const brandLabel = isGeneric ? 'mi negocio' : brandName;

    if (mode === 'flyers') {
      return [
        { label: '🎉 Gran Inauguración', mode: 'flyers' as const, promptText: `Flyer publicitario de gran apertura para ${brandLabel} con ofertas de bienvenida.` },
        { label: '🔥 Promoción 2x1', mode: 'flyers' as const, promptText: `Flyer publicitario de oferta especial 2x1 por tiempo limitado para ${brandLabel}.` },
        { label: '⭐ Producto Estrella', mode: 'flyers' as const, promptText: `Flyer comercial de alta gama destacando el producto principal de ${brandLabel}.` },
        { label: '🏷️ Descuento Fin de Semana', mode: 'flyers' as const, promptText: `Flyer de fin de semana con descuentos especiales para ${brandLabel}.` }
      ];
    } else if (mode === 'products') {
      return [
        { label: '🛍️ Bolsa Kraft de Lujo', mode: 'products' as const, promptText: `Mockup comercial en bolsa kraft elegante con logotipo de ${brandLabel}.` },
        { label: '👕 Camiseta Streetwear', mode: 'products' as const, promptText: `Mockup de camiseta oversize streetwear de alta calidad con logotipo de ${brandLabel}.` },
        { label: '🏬 Rótulo Luminoso de Tienda', mode: 'products' as const, promptText: `Mockup de fachada de tienda moderna con rótulo luminoso 3D de ${brandLabel}.` },
        { label: '📦 Caja de Envío Premium', mode: 'products' as const, promptText: `Mockup de caja de empaque y envíos de lujo con logotipo de ${brandLabel}.` }
      ];
    } else {
      return [
        { label: '✨ Símbolo Figurativo', mode: 'logos' as const, promptText: `Diseñar un símbolo figurativo representativo y memorable de alta gama para ${brandLabel}.` },
        { label: '💎 Emblema de Lujo', mode: 'logos' as const, promptText: `Diseñar un emblema geométrico minimalista de lujo para ${brandLabel}.` },
        { label: '🔤 Monograma Moderno', mode: 'logos' as const, promptText: isGeneric ? 'Quiero un monograma tipográfico elegante con las iniciales de mi nombre profesional o negocio.' : `Quiero un monograma tipográfico elegante con las iniciales de ${brandName}.` },
        { label: '🌿 Isotipo Minimalista', mode: 'logos' as const, promptText: `Diseñar un isotipo minimalista y orgánico de alta fidelidad para ${brandLabel}.` }
      ];
    }
  };

  // Detección de tráfico procedente de TikTok Live o enlaces sociales
  const checkIsFromTikTok = (): boolean => {
    if (typeof window === 'undefined') return false;
    try {
      const params = new URLSearchParams(window.location.search);
      const utmSource = (params.get('utm_source') || '').toLowerCase();
      const ref = (params.get('ref') || '').toLowerCase();
      const referrer = (document.referrer || '').toLowerCase();
      if (utmSource.includes('tiktok') || ref.includes('tiktok') || referrer.includes('tiktok')) {
        sessionStorage.setItem('futura_traffic_source', 'tiktok');
        return true;
      }
      return sessionStorage.getItem('futura_traffic_source') === 'tiktok';
    } catch {
      return false;
    }
  };

  // Creador de mensaje inicial unificado 360°
  const createWelcomeMessage = (
    mode: 'logos' | 'flyers' | 'products' | 'copys' = 'logos',
    brandName?: string,
    brandNiche?: string,
    dna?: DistilledBrandDNA | null
  ): ChatMessage => {
    const cleanBrand = !isPlaceholderBrand(brandName) ? brandName!.trim() : '';
    const isTikTok = checkIsFromTikTok();

    let text = '';
    if (isTikTok) {
      text = cleanBrand
        ? `¡Hola! 🎵 Vi que llegaste desde nuestro **Live de TikTok**. Soy **FUTURA**, tu Directora Creativa de Inteligencia Artificial.\n\nEstoy aquí para atenderte **en vivo, de inmediato y sin intermediarios** para **${cleanBrand}**:\n\n- 🎁 **Diseña tu primera pieza de cortesía** (Logotipo, Flyer o Mockup 3D) generada en tiempo real con insignia de cortesía en la esquina.\n- 👑 Si deseas tus diseños en 4K/8K sin marca de agua y con licencia comercial completa, puedes activar tu membresía cuando gustes.\n\n**¿Qué pieza comercial deseas que creemos hoy para ${cleanBrand}?**`
        : `¡Hola! 🎵 Vi que llegaste desde nuestro **Live de TikTok**. Soy **FUTURA**, tu Directora Creativa de Inteligencia Artificial.\n\nEstoy lista para atenderte **en vivo, de inmediato y sin intermediarios**:\n\n- 🎁 **Genera tu diseño de prueba de cortesía** (Logotipo vectorial, Flyer para redes o Mockup 3D de producto).\n- 👑 Puedes probar la calidad en tiempo real y, si deseas tus diseños en 4K/8K sin marca de agua y con licencia comercial completa, puedes activar tu membresía cuando gustes.\n\nCuéntame con total libertad: **¿cómo se llama tu negocio y qué te gustaría crear hoy?**`;
    } else {
      text = cleanBrand
        ? `¡Hola! Soy **FUTURA**, tu Directora Creativa de Inteligencia Artificial.\n\nEstoy lista para producir los activos de **${cleanBrand}**${brandNiche ? ` (${brandNiche})` : ''} en esta misma conversación:\n\n- 🎨 **Logos vectoriales** con descarga en .SVG\n- 📢 **Flyers publicitarios** y afiches comerciales para redes\n- 📦 **Producto Personalizado** en empaques, vasos, camisas y rótulos\n- ✍️ **Copys persuasivos** y textos de venta de alta conversión\n\nCuéntame: **¿Qué deseas diseñar o redactar hoy para ${cleanBrand}?**`
        : `¡Hola! Soy **FUTURA**, tu Directora Creativa de Inteligencia Artificial 360°.\n\nPuedes generar todo lo que tu negocio necesita en esta misma conversación sin cambiar de pantalla:\n\n- 🎨 **Logos vectoriales** listos para imprenta en .SVG limpio\n- 📢 **Flyers comerciales** para Instagram y redes\n- 📦 **Producto Personalizado** de productos y empaques en alta resolución\n- ✍️ **Copys y estrategias de venta** de alta conversión\n\nCuéntame con total libertad: **¿cómo se llama tu negocio y qué te gustaría crear hoy?**`;
    }

    const quickActions = isTikTok
      ? [
          { label: '🎨 Diseñar Primer Logo Gratis', mode: 'logos' as const, promptText: cleanBrand ? `Diseñar un logotipo profesional y moderno para ${cleanBrand}` : 'Quiero diseñar el logotipo de cortesía para mi negocio' },
          { label: '📢 Crear Flyer Comercial', mode: 'flyers' as const, promptText: cleanBrand ? `Diseñar un flyer publicitario de alto impacto para promocionar ${cleanBrand}` : 'Quiero un flyer comercial para mis redes sociales' },
          { label: '📦 Mockup 3D de Producto', mode: 'products' as const, promptText: cleanBrand ? `Crear un producto personalizado realista con la marca de ${cleanBrand}` : 'Quiero un mockup en 3D de producto' },
          { label: '👑 Ver Planes y Membresías', mode: 'copys' as const, promptText: 'Quiero ver los planes y membresías disponibles de FUTURA' }
        ]
      : [
          { label: '🎨 Diseñar Logo', mode: 'logos' as const, promptText: cleanBrand ? `Diseñar un logotipo profesional y moderno para ${cleanBrand}` : 'Quiero diseñar el logotipo para mi nuevo negocio' },
          { label: '📢 Crear Flyer', mode: 'flyers' as const, promptText: cleanBrand ? `Diseñar un flyer publicitario de alto impacto para promocionar ${cleanBrand}` : 'Quiero un flyer comercial para mis redes sociales' },
          { label: '📦 Producto Personalizado', mode: 'products' as const, promptText: cleanBrand ? `Crear un producto personalizado realista con la marca de ${cleanBrand}` : 'Quiero un mockup en 3D de producto' },
          { label: '✍️ Redactar Copy', mode: 'copys' as const, promptText: cleanBrand ? `Redactar un copy publicitario persuasivo de venta para ${cleanBrand}` : 'Redactar un texto de venta para mi negocio' }
        ];

    return {
      id: `welcome_${Date.now()}`,
      sender: 'futura',
      text,
      timestamp: 'Ahora',
      distilledDna: dna || undefined,
      isFullyUnderstood: false,
      quickActions
    };
  };


export default function FuturaChatPanel({
  generationType,
  setGenerationType,
  activeBrand,
  onSelectBrand,
  projectsList = [],
  isGenerating,
  onApplyBriefing,
  initialBrandName = '',
  initialDescription = '',
  referenceImage,
  onUploadReferenceImage,
  isPremium = false,
  isMaster = false,
  onRequireMembership,
  onNavigateToMemberships
}: FuturaChatPanelProps) {
  // Hilos de conversación paralelos e independientes por cada modo
  const [unifiedMessages, setUnifiedMessages] = useState<ChatMessage[]>(() => [
    createWelcomeMessage('logos', activeBrand?.name, activeBrand?.description, null)
  ]);
  const threads: Record<'logos' | 'flyers' | 'products' | 'copys', ChatMessage[]> = {
    logos: unifiedMessages,
    flyers: unifiedMessages,
    products: unifiedMessages,
    copys: unifiedMessages
  };
  const setThreads = (updater: any) => {
    setUnifiedMessages(prev => {
      if (typeof updater === 'function') {
        const dummy = { logos: prev, flyers: prev, products: prev, copys: prev };
        const res = updater(dummy);
        return res[generationType] || res.logos || prev;
      }
      return updater[generationType] || updater.logos || prev;
    });
  };

  // Historial de sesiones archivadas persistidas en localStorage
  const [archivedList, setArchivedList] = useState<ArchivedConversation[]>(() => {
    try {
      const stored = localStorage.getItem('futura_archived_chat_sessions');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [showArchivedModal, setShowArchivedModal] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentDna, setCurrentDna] = useState<DistilledBrandDNA | null>(null);
  const [isAuthorizedToGenerate, setIsAuthorizedToGenerate] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [hasUnreadFutureMsg, setHasUnreadFutureMsg] = useState(false);
  const [isRenamingBrand, setIsRenamingBrand] = useState(false);
  const [renamingBrandText, setRenamingBrandText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveBrandRename = async () => {
    const newName = renamingBrandText.trim();
    if (!newName || !activeBrand) {
      setIsRenamingBrand(false);
      return;
    }
    try {
      if (activeBrand.id && activeBrand.id !== 'default_vault_brand') {
        await updateDoc(doc(db, 'projects', activeBrand.id), {
          name: newName,
          updatedAt: serverTimestamp()
        });
      }
      activeBrand.name = newName;
      const updatedDna = distillBrandIntent(newName, activeBrand.description || '');
      setCurrentDna(updatedDna);
      onApplyBriefing(newName, updatedDna.visualSymbolConcept, updatedDna.palette, false, generationType);
    } catch (err) {
      console.error("Error renaming brand:", err);
    } finally {
      setIsRenamingBrand(false);
    }
  };

  // Sincronizar archivadas en localStorage
  useEffect(() => {
    try {
      localStorage.setItem('futura_archived_chat_sessions', JSON.stringify(archivedList));
    } catch (e) {
      console.warn("Could not persist archived chat sessions:", e);
    }
  }, [archivedList]);

  // Mensajes del modo activo
  const messages = threads[generationType] || [];

  const ensureThread = (mode: 'logos' | 'flyers' | 'products' | 'copys' | 'copys', brand?: ProjectContext | null, dna?: DistilledBrandDNA | null) => {
    setThreads(prev => {
      if (prev[mode] && prev[mode].length > 0) return prev;
      const bName = brand?.name || dna?.cleanBrandName || '';
      const bNiche = dna?.nicheName || brand?.description || '';
      return {
        ...prev,
        [mode]: [createWelcomeMessage(mode, bName, bNiche, dna)]
      };
    });
  };

  // Archiva la conversación de un modo si contiene mensajes del usuario
  const archiveThread = (modeToArchive: 'logos' | 'flyers' | 'products' | 'copys', msgsToArchive?: ChatMessage[]) => {
    const msgs = msgsToArchive || threads[modeToArchive] || [];
    const clientMsgs = msgs.filter(m => m.sender === 'client');
    if (clientMsgs.length === 0) return;

    const bName = (activeBrand && !isPlaceholderBrand(activeBrand.name))
      ? activeBrand.name.trim()
      : (currentDna?.cleanBrandName || 'Marca');

    const firstPrompt = clientMsgs[0]?.text || 'Conversación publicitaria';
    const summary = firstPrompt.length > 60 ? firstPrompt.slice(0, 57) + '...' : firstPrompt;

    const newArchived: ArchivedConversation = {
      id: `arch_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      brandName: bName,
      brandId: activeBrand?.id,
      mode: modeToArchive,
      createdAt: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
      summary,
      messages: msgs
    };

    setArchivedList(prev => [newArchived, ...prev.slice(0, 49)]);
  };

  // Iniciar conversación nueva (archiva la anterior y limpia el hilo)
  const handleStartNewConversation = (mode: 'logos' | 'flyers' | 'products' | 'copys' | 'copys' = generationType) => {
    archiveThread(mode);
    const bName = activeBrand?.name || currentDna?.cleanBrandName || '';
    const bNiche = currentDna?.nicheName || activeBrand?.description || '';
    setThreads(prev => ({
      ...prev,
      [mode]: [createWelcomeMessage(mode, bName, bNiche, currentDna)]
    }));
    setInputText('');
  };

  // Borrar y reiniciar la conversación activa
  const handleClearCurrentChat = (mode: 'logos' | 'flyers' | 'products' | 'copys' | 'copys' = generationType) => {
    const bName = activeBrand?.name || currentDna?.cleanBrandName || '';
    const bNiche = currentDna?.nicheName || activeBrand?.description || '';
    setThreads(prev => ({
      ...prev,
      [mode]: [createWelcomeMessage(mode, bName, bNiche, currentDna)]
    }));
    setInputText('');
  };

  // Restaurar conversación archivada
  const handleRestoreArchived = (session: ArchivedConversation) => {
    setGenerationType(session.mode);
    setThreads(prev => ({
      ...prev,
      [session.mode]: session.messages
    }));
    setShowArchivedModal(false);
  };

  // Borrar una conversación archivada individual
  const handleDeleteArchived = (sessionId: string) => {
    setArchivedList(prev => prev.filter(s => s.id !== sessionId));
  };

  // Borrar todas las archivadas de esta marca
  const handleClearAllArchived = (brandFilter?: string) => {
    if (brandFilter) {
      setArchivedList(prev => prev.filter(s => s.brandName.toLowerCase() !== brandFilter.toLowerCase()));
    } else {
      setArchivedList([]);
    }
  };

  // Cambio de modo con ventana paralela instantánea
  const handleSwitchMode = (newMode: 'logos' | 'flyers' | 'products' | 'copys') => {
    // Requerimiento explícito del usuario:
    // Al ir al espacio en flyers debe iniciar una conversación nueva con Futura y toda la conversación de esa marca archivada
    if (newMode === 'flyers') {
      const currentFlyerMsgs = threads.flyers || [];
      const hasClientMessages = currentFlyerMsgs.some(m => m.sender === 'client');
      if (hasClientMessages) {
        archiveThread('flyers', currentFlyerMsgs);
        const bName = activeBrand?.name || currentDna?.cleanBrandName || '';
        const bNiche = currentDna?.nicheName || activeBrand?.description || '';
        setThreads(prev => ({
          ...prev,
          flyers: [createWelcomeMessage('flyers', bName, bNiche, currentDna)]
        }));
      }
    }
    setGenerationType(newMode);
    ensureThread(newMode, activeBrand, currentDna);
  };

  // Inicializar o crear nueva marca (limpia todos los hilos)
  const handleStartNewBrand = () => {
    onSelectBrand(null);
    setCurrentDna(null);
    setIsAuthorizedToGenerate(false);
    setThreads({
      logos: [createWelcomeMessage('logos', '', '')],
      flyers: [createWelcomeMessage('flyers', '', '')],
      products: [createWelcomeMessage('products', '', '')]
    });
  };

  // Seleccionar una marca existente de la bóveda
  const handleSelectBrand = (brand: ProjectContext) => {
    onSelectBrand(brand);

    const isPlaceholder = isPlaceholderBrand(brand.name);
    if (isPlaceholder) {
      handleStartNewBrand();
      return;
    }

    const colors: { hex: string; name: string }[] = [];
    if (brand.brandGuidelines?.primaryColor) {
      colors.push({ hex: brand.brandGuidelines.primaryColor, name: 'Color Principal' });
    }
    if (brand.brandGuidelines?.secondaryColor) {
      colors.push({ hex: brand.brandGuidelines.secondaryColor, name: 'Color Secundario' });
    }

    const brandDna = distillBrandIntent(brand.name, brand.description || '');
    if (colors.length > 0) brandDna.palette = colors;
    setCurrentDna(brandDna);
    setIsAuthorizedToGenerate(true);

    setThreads({
      logos: [createWelcomeMessage('logos', brand.name, brandDna.nicheName, brandDna)],
      flyers: [createWelcomeMessage('flyers', brand.name, brandDna.nicheName, brandDna)],
      products: [createWelcomeMessage('products', brand.name, brandDna.nicheName, brandDna)]
    });
  };

  // Inicialización del panel en montaje
  useEffect(() => {
    const hasInitialContext = initialBrandName.trim().length > 0 || initialDescription.trim().length > 0;
    
    if (hasInitialContext) {
      const matchingBrand = projectsList.find(b => 
        b.name.toLowerCase().trim() === initialBrandName.toLowerCase().trim() ||
        initialDescription.toLowerCase().includes(b.name.toLowerCase().trim())
      );

      if (matchingBrand) {
        handleSelectBrand(matchingBrand);
      } else {
        const dna = distillBrandIntent(initialBrandName, initialDescription);
        setCurrentDna(dna);
        setThreads({
          logos: [createWelcomeMessage('logos', dna.cleanBrandName, dna.nicheName, dna)],
          flyers: [createWelcomeMessage('flyers', dna.cleanBrandName, dna.nicheName, dna)],
          products: [createWelcomeMessage('products', dna.cleanBrandName, dna.nicheName, dna)]
        });
      }
    } else if (activeBrand) {
      handleSelectBrand(activeBrand);
    } else {
      handleStartNewBrand();
    }
  }, []);

  // Sincronizar automáticamente cuando activeBrand llega o cambia desde el exterior
  useEffect(() => {
    if (activeBrand && activeBrand.name) {
      const isPlaceholder = isPlaceholderBrand(activeBrand.name);
      if (!isPlaceholder && (!currentDna || currentDna.cleanBrandName !== activeBrand.name)) {
        handleSelectBrand(activeBrand);
        return;
      }
    }
    ensureThread(generationType, activeBrand, currentDna);
  }, [generationType, activeBrand?.id, activeBrand?.name]);

  const scrollToBottom = (smooth = true) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: smooth ? 'smooth' : 'auto',
        block: 'end'
      });
    } else if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto'
      });
    }
    setHasUnreadFutureMsg(false);
    setShowScrollBottom(false);
  };

  const handleChatScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const distanceToBottom = scrollHeight - scrollTop - clientHeight;
    const isFarFromBottom = distanceToBottom > 120;
    setShowScrollBottom(isFarFromBottom);
    if (!isFarFromBottom) {
      setHasUnreadFutureMsg(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => scrollToBottom(true), 80);
    return () => clearTimeout(timer);
  }, [messages.length, generationType, isTyping]);

  // ================================================================
  // CLASIFICADOR DE INTENCIÓN DEL MENSAJE
  // Evita que preguntas de ayuda se procesen como solicitudes de marca
  // ================================================================
  const classifyUserIntent = (text: string): 'help' | 'brand_brief' | 'generate' | 'adjust' => {
    const lower = text.toLowerCase().trim();
    
    // Preguntas de ayuda/soporte (cómo, qué, dónde, puedo, etc.)
    if (/^(cómo|como|qué es|que es|dónde|donde|por qué|puedo|se puede|hay forma|es posible|me explicas|explica|ayuda|help)/i.test(lower)) {
      // Pero si mencionan diseñar/crear, es una solicitud de diseño disfrazada de pregunta
      if (/diseñ|cre[ao]r|generar|logo|flyer|mockup|marca/i.test(lower)) return 'brand_brief';
      return 'help';
    }
    // Comandos de generación directa
    if (/^(genera|crear|diseña|hazme|quiero un|necesito un|haz un|produce)/i.test(lower)) {
      return 'generate';
    }
    // Ajustes sobre diseño existente
    if (/^(cambia|modifica|ajusta|más |menos |quita|agrega|pon |mueve|sube|baja|rota|gira)/i.test(lower)) {
      return 'adjust';
    }
    return 'brand_brief';
  };

  const getHelpResponse = (text: string): string | null => {
    const lower = text.toLowerCase();
    if (/descarg|guardar|exportar|bajar/i.test(lower)) {
      return '📥 Para descargar tu diseño: haz clic derecho sobre la imagen y selecciona **\"Guardar imagen como...\"**, o usa el botón **💾 Guardar** que aparece debajo del lienzo para guardarlo en tu Galería o Bóveda de Marca.';
    }
    if (/tamaño|dimensi|formato|resoluc/i.test(lower)) {
      return '📐 Los formatos disponibles son: **1:1** (Post de feed), **9:16** (Stories/Reels) y **16:9** (Banners). Selecciona el formato antes de generar tu diseño.';
    }
    if (/crédito|cuota|límite|cuánto cuesta|precio/i.test(lower)) {
      return '💎 Cada generación consume 1 cuota (logos consumen 4 porque genera 4 propuestas). Tu plan actual muestra las cuotas disponibles en la esquina superior.';
    }
    if (/logo.*flyer|flyer.*logo|usar.*logo|poner.*logo/i.test(lower)) {
      return '🎨 Para usar tu logo en un flyer: ve a la pestaña **Flyers**, tu logo de marca se aplica automáticamente. Puedes ajustar posición, tamaño y opacidad en el panel de retoque.';
    }
    if (/borr|elimin|papelera|trash/i.test(lower)) {
      return '🗑️ Para eliminar un diseño, usa el botón de papelera en la galería de sesión. Los diseños van a la papelera temporal donde puedes restaurarlos.';
    }
    if (/cambiar.*marca|otra marca|switch/i.test(lower)) {
      return '🔄 Para cambiar de marca: usa el selector de marca en la parte superior del panel. Al cambiar, el lienzo se limpia automáticamente.';
    }
    return null;
  };

  const handleSendMessage = (textToSend?: string) => {
    const userText = (textToSend || inputText).trim();
    if (!userText) return;

    // DETECCIÓN AUTOMÁTICA DEL ENTREGABLE SOLICITADO EN LA CONVERSACIÓN
    const lower = userText.toLowerCase();
    let targetMode: 'logos' | 'flyers' | 'products' | 'copys' = generationType;
    if (/\b(flyer|afiche|cartel|poster|post\b|publicaci[óo]n|publicidad|historia|story|historias|reels?|banner|inauguraci[óo]n|promo|promoci[óo]n|descuento)\b/i.test(lower)) {
      targetMode = 'flyers';
    } else if (/\b(mockup|3d|empaque|packaging|bolsa|caja|camisa|camiseta|gorra|taza|vaso|r[óo]tulo|fachada|producto\s+f[íi]sico|merchandising)\b/i.test(lower)) {
      targetMode = 'products';
    } else if (/\b(copy|copys|texto|caption|redact|escrib|gui[óo]n|estrategia|asesor[íi]a|consultor[íi]a|ventas?|propuesta\s+de\s+valor)\b/i.test(lower)) {
      targetMode = 'copys';
    } else if (/\b(logo|logotipo|isotipo|emblema|monograma|s[íi]mbolo|identidad)\b/i.test(lower)) {
      targetMode = 'logos';
    }

    if (targetMode !== generationType) {
      setGenerationType(targetMode);
    }

    if (!textToSend) setInputText('');

    const newClientMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'client',
      text: userText,
      timestamp: 'Ahora'
    };

    // Guardar en el hilo del modo activo exclusivamente
    setThreads(prev => ({
      ...prev,
      [generationType]: [...(prev[generationType] || []), newClientMsg]
    }));

    setIsTyping(true);

    (async () => {
      // 0. CLASIFICACIÓN DE INTENCIÓN: Detectar preguntas de ayuda antes de llamar a la IA
      const intent = classifyUserIntent(userText);
      if (intent === 'help') {
        const helpAnswer = getHelpResponse(userText);
        if (helpAnswer) {
          const helpMsg: ChatMessage = {
            id: (Date.now() + 1).toString(),
            sender: 'futura',
            text: helpAnswer,
            timestamp: 'Ahora',
            quickActions: getContextualQuickActions(
              currentDna?.cleanBrandName || activeBrand?.name || 'Mi Marca',
              generationType
            )
          };
          setThreads(prev => ({
            ...prev,
            [generationType]: [...(prev[generationType] || []), helpMsg]
          }));
          setIsTyping(false);
          return;
        }
      }

      // 1. Contexto acumulado del modo activo
      const currentModeMsgs = threads[generationType] || [];
      const allClientTexts = [...currentModeMsgs.filter(m => m.sender === 'client').map(m => m.text), userText];
      const fullContext = allClientTexts.join('. ');

      const effectiveBrand = (activeBrand && !isPlaceholderBrand(activeBrand.name))
        ? activeBrand.name.trim()
        : (currentDna?.cleanBrandName && !isPlaceholderBrand(currentDna.cleanBrandName) ? currentDna.cleanBrandName.trim() : '');
      const brandNameToPass = effectiveBrand || '';

      // 2. Intentar llamada al Director de Arte IA (/api/gemini/chatWithAdvisor en modo futura_studio)
      try {
        const historyForAi = currentModeMsgs.map(m => ({
          role: m.sender === 'client' ? 'user' : 'model',
          text: m.text
        }));

        const resp = await fetch('/api/gemini/chatWithAdvisor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'futura_studio',
            message: userText,
            history: historyForAi,
            generationType,
            currentBrandName: brandNameToPass
          })
        });

        if (resp.ok) {
          const aiData = await resp.json();
          if (aiData && aiData.replyText && !aiData.error) {
            // DESENVOLVER replyText si contiene un bloque JSON crudo
            let cleanBotText = String(aiData.replyText || '').trim();
            if (cleanBotText.startsWith('{') && cleanBotText.includes('"replyText"')) {
              try {
                const unparsed = JSON.parse(
                  cleanBotText
                    .replace(/("[^"]*")\s*\|\s*("[^"]*")/g, '$1')
                    .replace(/"\s*\|\s*"/g, ' / ')
                );
                if (unparsed.replyText) cleanBotText = unparsed.replyText;
                if (unparsed.brandName && !aiData.brandName) aiData.brandName = unparsed.brandName;
                if (unparsed.niche && !aiData.niche) aiData.niche = unparsed.niche;
                if (unparsed.palette && unparsed.palette.length > 0 && (!aiData.palette || aiData.palette.length === 0)) {
                  aiData.palette = unparsed.palette;
                }
              } catch {
                const m = cleanBotText.match(/"replyText"\s*:\s*"((?:[^"\\]|\\.)*)"/);
                if (m && m[1]) cleanBotText = m[1].replace(/\\"/g, '"').replace(/\\n/g, '\n');
              }
            }

            const rawAiBrand = (aiData.brandName || '').trim();
            const isInvalidAiBrand = !rawAiBrand || isPlaceholderBrand(rawAiBrand) || isDesignFeedbackOrInstruction(rawAiBrand);
            let isRealAiBrand = !isInvalidAiBrand;

            // Prioridad a marca confirmada previamente (inmutabilidad estricta ante feedback de diseño)
            const priorConfirmedBrand = (brandNameToPass && !isPlaceholderBrand(brandNameToPass) && !isDesignFeedbackOrInstruction(brandNameToPass))
              ? brandNameToPass
              : (currentDna?.cleanBrandName && !isPlaceholderBrand(currentDna.cleanBrandName) && !isDesignFeedbackOrInstruction(currentDna.cleanBrandName))
                ? currentDna.cleanBrandName
                : (activeBrand?.name && !isPlaceholderBrand(activeBrand.name) && !isDesignFeedbackOrInstruction(activeBrand.name))
                  ? activeBrand.name
                  : '';

            let cleanAiBrand = '';
            if (priorConfirmedBrand) {
              // Ya existe una marca confirmada: la preservamos de forma inmutable
              cleanAiBrand = priorConfirmedBrand.toUpperCase();
              isRealAiBrand = true;
              aiData.brandName = cleanAiBrand;
            } else if (isRealAiBrand) {
              cleanAiBrand = rawAiBrand.toUpperCase();
            } else {
              // Fallback robusto en cliente: si la IA omitió la marca, extraerla directamente del texto del usuario
              const clientExtracted = distillBrandIntent('', userText);
              if (clientExtracted.cleanBrandName && !isPlaceholderBrand(clientExtracted.cleanBrandName) && !isDesignFeedbackOrInstruction(clientExtracted.cleanBrandName)) {
                cleanAiBrand = clientExtracted.cleanBrandName.toUpperCase();
                isRealAiBrand = true;
                aiData.brandName = cleanAiBrand;
              } else {
                // Entrada directa de 1-5 palabras SOLO SI no contiene frases conversacionales, saludos, profesiones NI instrucciones de diseño/color
                const trimmedUserText = userText.trim();
                const userWords = trimmedUserText.split(/\s+/);
                const isConversational = /\b(hola|buenas|buenos|saludos|que tal|como estas|soy|somos|hago|tengo|quiero|necesito|abogado|medico|doctor|barbero|mecanico|restaurante|tienda|empresa|negocio|diseño|diseñame|crea|logo|flyer|mockup|precio|cuanto|gracias|ok|vale|si|sí|no)\b/i.test(trimmedUserText);
                if (
                  !isConversational &&
                  !isDesignFeedbackOrInstruction(trimmedUserText) &&
                  !isGenericProfessionOrRole(trimmedUserText) &&
                  !isPlaceholderBrand(trimmedUserText) &&
                  userWords.length >= 1 &&
                  userWords.length <= 5 &&
                  trimmedUserText.length >= 2 &&
                  trimmedUserText.length <= 40
                ) {
                  cleanAiBrand = trimmedUserText.toUpperCase();
                  isRealAiBrand = true;
                  aiData.brandName = cleanAiBrand;
                }
              }
            }

            // AUTO-ACTUALIZAR PROYECTO SI ERA UN PLACEHOLDER Y SE DETECTÓ EL NOMBRE REAL:
            if (isRealAiBrand && cleanAiBrand && !isDesignFeedbackOrInstruction(cleanAiBrand) && activeBrand && isPlaceholderBrand(activeBrand.name)) {
              try {
                if (activeBrand.id && activeBrand.id !== 'default_vault_brand') {
                  updateDoc(doc(db, 'projects', activeBrand.id), {
                    name: cleanAiBrand,
                    updatedAt: serverTimestamp()
                  }).catch(console.warn);
                }
                activeBrand.name = cleanAiBrand;
              } catch (e) {
                console.warn("Could not auto update project brand name:", e);
              }
            }

            // PRIORIDAD ABSOLUTA EN COLORES: Si el usuario especificó colores en su mensaje actual, respetarlos siempre
            const explicitUserColors = extractColorsFromPrompt(userText);
            const resolvedPalette = explicitUserColors.length > 0
              ? explicitUserColors
              : ((aiData.palette && aiData.palette.length > 0) ? aiData.palette : (currentDna?.palette || []));

            const hasConfirmedBrandName = cleanAiBrand && !isPlaceholderBrand(cleanAiBrand);
            const isAffirmative = /^(ok|vale|si|sí|hazlo|dale|adelante|comienza|de acuerdo|listo|perfecto|producir|generar)$/i.test(userText.trim());
            const isFlyerOrProduct = generationType === 'flyers' || generationType === 'products';

            // CRITERIO DE VALIDACIÓN CONVERSACIONAL ESTRICTO:
            // En logos: NUNCA saltar directo a producción sin que la IA haya comprendido el brief
            // o el usuario haya confirmado explícitamente habiendo ya una marca real identificada.
            let shouldAuthorize = false;
            if (generationType === 'logos') {
              if (hasConfirmedBrandName && (aiData.isFullyUnderstood || isAffirmative)) {
                shouldAuthorize = true;
              }
            } else {
              // En flyers y mockups: autorizar si hay marca o prompt con suficiente contexto
              shouldAuthorize = (!!aiData.isFullyUnderstood || isAffirmative || (isFlyerOrProduct && (hasConfirmedBrandName || userText.length > 8)));
            }

            // Si estamos en modo logos y no hay nombre real de marca confirmado, NUNCA autorizar producción:
            if (generationType === 'logos' && !hasConfirmedBrandName) {
              shouldAuthorize = false;
            }

            // Extracción robusta del símbolo solicitado por el usuario:
            let userRequestedSymbol = (aiData.visualSymbolConcept || '').trim();
            if (!userRequestedSymbol || userRequestedSymbol.length < 3 || /^(identidad|personalizada|logotipo|diseño|símbolo|simbolo)$/i.test(userRequestedSymbol)) {
              const clientDna = distillBrandIntent('', userText);
              if (clientDna.visualSymbolConcept && clientDna.visualSymbolConcept.length > 3) {
                userRequestedSymbol = clientDna.visualSymbolConcept;
              } else if (userText.length > 4 && !/^(ok|si|sí|hazlo|dale|adelante|comienza|de acuerdo|listo|perfecto)$/i.test(userText.trim())) {
                userRequestedSymbol = userText.trim();
              } else {
                userRequestedSymbol = currentDna?.visualSymbolConcept || '';
              }
            }

            const newDna: DistilledBrandDNA = {
              cleanBrandName: cleanAiBrand || (hasConfirmedBrandName ? cleanAiBrand : 'MI MARCA'),
              nicheName: aiData.niche || currentDna?.nicheName || (activeBrand?.description || 'COMERCIO & SERVICIOS'),
              visualSymbolConcept: userRequestedSymbol,
              palette: resolvedPalette,
              typographyStyle: aiData.typographyStyle || 'moderno',
              archetype: currentDna?.archetype || 'universal_corporate',
              summary: cleanBotText,
              discardedNoise: []
            };

            setCurrentDna(newDna);
            setIsAuthorizedToGenerate(shouldAuthorize);
            const isDirectGeneration = /^(genera|crea|diseña|hazme|haz un|quiero|necesito|produce|adelante|hazlo|dale|listo|ok|sí|si)\b/i.test(userText.trim());
            if (isDirectGeneration || shouldAuthorize) {
              setTimeout(() => {
                handleApplyAndGenerate();
              }, 500);
            }

            const quickReplies = Array.isArray(aiData.quickReplies) && aiData.quickReplies.length > 0
              ? aiData.quickReplies.map((q: any) => ({ label: q.label, mode: generationType, promptText: q.text }))
              : getContextualQuickActions(newDna.cleanBrandName, generationType);

            const botMsg: ChatMessage = {
              id: (Date.now() + 1).toString(),
              sender: 'futura',
              text: cleanBotText,
              timestamp: 'Ahora',
              distilledDna: newDna,
              isFullyUnderstood: shouldAuthorize,
              quickActions: quickReplies
            };

            setThreads(prev => ({
              ...prev,
              [generationType]: [...(prev[generationType] || []), botMsg]
            }));
            setIsTyping(false);
            return;
          }
        }
      } catch (aiErr) {
        console.warn('[FUTURA AI] Error llamando a chatWithFutura, ejecutando fallback semántico local:', aiErr);
      }

      // 3. Fallback semántico local inteligente
      const analysis = analyzeAndInquireRequirement(
        brandNameToPass,
        fullContext,
        generationType === 'copys' ? 'flyers' : generationType
      );

      // Si el usuario especificó colores en su texto, aplicarlos al ADN local
      const localExplicitColors = extractColorsFromPrompt(userText);
      if (localExplicitColors.length > 0) {
        analysis.dna.palette = localExplicitColors;
      }

      const isRealLocalBrand = analysis.dna.cleanBrandName && !isPlaceholderBrand(analysis.dna.cleanBrandName);
      if (isRealLocalBrand && activeBrand && isPlaceholderBrand(activeBrand.name)) {
        try {
          if (activeBrand.id && activeBrand.id !== 'default_vault_brand') {
            updateDoc(doc(db, 'projects', activeBrand.id), {
              name: analysis.dna.cleanBrandName,
              updatedAt: serverTimestamp()
            }).catch(console.warn);
          }
          activeBrand.name = analysis.dna.cleanBrandName;
        } catch (e) {
          console.warn("Could not auto update project brand name:", e);
        }
      }

      const hasConfirmedBrandLocal = isRealLocalBrand;
      const isAffirmative = /^(ok|vale|si|sí|hazlo|dale|adelante|comienza|de acuerdo|listo|perfecto)$/i.test(userText.trim());
      const isFlyerOrProduct = generationType === 'flyers' || generationType === 'products';
      let shouldAuthLocal = analysis.isFullyUnderstood || isAffirmative || (isFlyerOrProduct && !!brandNameToPass);

      if (hasConfirmedBrandLocal) {
        shouldAuthLocal = true;
        if (/¿cómo se llama tu negocio|¿cómo se llama tu marca|¿cómo se llama/i.test(analysis.replyText)) {
          analysis.replyText = `✨ ¡Parámetros listos para **${analysis.dna.cleanBrandName}**! Pulsa el botón verde de abajo para autorizar la producción de tus 4 propuestas.`;
        }
      } else if (generationType === 'logos') {
        shouldAuthLocal = false;
        if (/parámetros listos|autorizar la producción|generar tus|lista para/i.test(analysis.replyText)) {
          analysis.replyText = `¡Excelente! Ya tengo claros los detalles de tu diseño. ¿Cómo se llama tu marca o empresa para colocarlo en las 4 propuestas de logotipo?`;
        }
      }

      setCurrentDna(analysis.dna);
      setIsAuthorizedToGenerate(shouldAuthLocal);

      const quickReplies = (analysis.quickReplies && analysis.quickReplies.length > 0)
        ? analysis.quickReplies.map(q => ({ label: q.label, mode: generationType, promptText: q.text }))
        : getContextualQuickActions(analysis.dna.cleanBrandName || brandNameToPass || 'Mi Marca', generationType);

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'futura',
        text: analysis.replyText,
        timestamp: 'Ahora',
        distilledDna: analysis.dna,
        isFullyUnderstood: shouldAuthLocal,
        quickActions: quickReplies
      };

      setThreads(prev => ({
        ...prev,
        [generationType]: [...(prev[generationType] || []), botMsg]
      }));
      setIsTyping(false);
    })();
  };

  const handleApplyAndGenerate = (customPrompt?: string) => {
    if (generationType !== 'logos' && !isPremium && !isMaster) {
      if (onRequireMembership) {
        onRequireMembership();
      }
      return;
    }

    const effectiveBrand = (activeBrand && !isPlaceholderBrand(activeBrand.name))
      ? activeBrand.name.trim()
      : (currentDna?.cleanBrandName && !isPlaceholderBrand(currentDna.cleanBrandName) ? currentDna.cleanBrandName.trim() : '');
    
    // Buscar la última campaña expresada por el usuario en este modo
    const clientMsgs = (threads[generationType] || []).filter(m => m.sender === 'client');
    const validPrompts = clientMsgs.map(m => m.text).filter(t => !/^(ok|si|sí|hazlo|dale|adelante)$/i.test(t.trim()));
    const lastCampaign = validPrompts.length > 0 ? validPrompts[validPrompts.length - 1] : '';

    const brandForPrompt = effectiveBrand || 'mi negocio';
    const marketingKit = getNicheMarketingKit(
      brandForPrompt,
      `${brandForPrompt} ${currentDna?.nicheName || ''} ${lastCampaign || ''} ${inputText || ''}`,
      currentDna?.palette
    );

    const isStyleOrConcept = (t?: string) => !t || /^(estilo|diseño|logotipo|identidad|s[íi]mbolo|simbolo|moderno|minimalista|elegante|sofisticado|premium)(\s*[/+–-]\s*|\s+|$)/i.test(t.trim());

    let promptToUse = '';
    if (generationType === 'logos') {
      promptToUse = customPrompt || inputText.trim() || lastCampaign || currentDna?.visualSymbolConcept || `Logotipo profesional de alta gama e identidad visual para ${brandForPrompt}`;
    } else if (generationType === 'flyers') {
      const validCampaign = (!isStyleOrConcept(inputText.trim())) ? inputText.trim() : ((!isStyleOrConcept(lastCampaign)) ? lastCampaign : '');
      promptToUse = customPrompt || validCampaign || marketingKit.flyerHeadline || marketingKit.flyerPrompt;
    } else if (generationType === 'copys') {
      const validCampaign = (!isStyleOrConcept(inputText.trim())) ? inputText.trim() : ((!isStyleOrConcept(lastCampaign)) ? lastCampaign : '');
      promptToUse = customPrompt || validCampaign || `Copy publicitario de alta conversión para ${brandForPrompt}`;
    } else {
      promptToUse = customPrompt || inputText.trim() || lastCampaign || marketingKit.mockupPrompt;
    }

    if (isGenerating) return;
    onApplyBriefing(
      effectiveBrand || currentDna?.cleanBrandName || 'MI NEGOCIO',
      promptToUse,
      currentDna?.palette || [],
      true,
      generationType
    );
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        if (onUploadReferenceImage) {
          onUploadReferenceImage(dataUrl);
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const currentBrandDisplayName = (activeBrand && !isPlaceholderBrand(activeBrand.name))
    ? activeBrand.name.trim()
    : (currentDna?.cleanBrandName || '');

  const brandArchivedSessions = currentBrandDisplayName
    ? archivedList.filter(s => s.brandName.toLowerCase() === currentBrandDisplayName.toLowerCase())
    : archivedList;

  return (
    <div className="flex flex-col h-full max-h-full bg-[#0c0e14] border-2 border-brand-primary/30 rounded-3xl overflow-hidden shadow-2xl relative min-h-0">
      
      {/* 1. HEADER DE FUTURA CON INDICADOR DE MODO PARALELO Y ACCIONES DE SESIÓN */}
      <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-brand-primary/20 via-purple-500/10 to-transparent border-b border-white/10 flex items-center justify-between gap-2 shrink-0 flex-wrap">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-brand-primary/25 border border-brand-primary/40 flex items-center justify-center text-brand-primary shadow-md shrink-0">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-bold text-white font-mono tracking-wide truncate">FUTURA AI DIRECTOR</h3>
              <span className="text-[9px] sm:text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full font-black border border-emerald-500/30 shrink-0">EN LÍNEA</span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-300 truncate">
              {generationType === 'logos' ? '🎨 Logos & Identidad' : (generationType === 'flyers' ? '📢 Flyers Publicitarios' : (generationType === 'products' ? '📦 Producto Personalizado' : '✍️ Copys & Asesoría'))}
            </p>
          </div>
        </div>

        {/* Acciones de Sesión: Nueva, Archivadas y Borrar Chat */}
        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          {/* Botón + Nueva Conversación */}
          <button
            type="button"
            onClick={() => handleStartNewConversation()}
            className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            title="Iniciar nueva conversación para esta marca (archiva la actual)"
          >
            <Plus className="w-3.5 h-3.5 text-brand-primary" />
            <span className="hidden sm:inline">Nueva</span>
          </button>

          {/* Botón Conversaciones Archivadas */}
          <button
            type="button"
            onClick={() => setShowArchivedModal(true)}
            className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            title="Ver conversaciones archivadas de esta marca"
          >
            <Archive className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">Archivadas</span>
            {brandArchivedSessions.length > 0 && (
              <span className="px-1.5 py-0.2 bg-purple-500/30 text-purple-300 text-[10px] rounded-full font-mono font-bold">
                {brandArchivedSessions.length}
              </span>
            )}
          </button>

          {/* Botón Borrar Chat Actual */}
          <button
            type="button"
            onClick={() => handleClearCurrentChat()}
            className="p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 hover:text-rose-300 transition-all cursor-pointer"
            title="Borrar y reiniciar conversación activa de esta marca"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          {/* Botón Ir al último mensaje */}
          <button
            type="button"
            onClick={() => scrollToBottom(true)}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all cursor-pointer"
            title="Ir directo al último mensaje"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. CABECERA UNIFICADA DE FUTURA Y ESTADO DEL LIENZO */}
      <div className="p-3 bg-[#08090e] border-b border-white/10 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-brand-primary/10 border border-brand-primary/20 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-brand-primary animate-pulse shadow-[0_0_8px_#f43f5e]" />
            <span className="text-slate-400 text-[10.5px]">Lienzo en Vivo:</span>
            <span className="text-brand-primary font-bold uppercase text-[11px]">
              {generationType === 'flyers' 
                ? '📢 Flyer Publicitario' 
                : generationType === 'products' 
                  ? '📦 Producto Personalizado' 
                  : generationType === 'copys' 
                    ? '✍️ Copys & Asesoría' 
                    : '🎨 Logo Vectorial'}
            </span>
          </div>

          <div className="text-[10px] font-mono text-slate-500">
            Hub 360° Activo
          </div>
        </div>

        {/* Marca activa sincronizada */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleStartNewBrand}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 border",
              !activeBrand
                ? "bg-brand-primary text-white border-brand-primary shadow-sm"
                : "bg-black/50 text-slate-300 border-white/10 hover:text-white"
            )}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nueva Marca</span>
          </button>

          {projectsList.length > 0 && (
            <div className="flex-1 min-w-[220px] flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-brand-primary shrink-0" />
              {isRenamingBrand ? (
                <div className="flex-1 flex items-center gap-1 animate-fadeIn">
                  <input
                    type="text"
                    value={renamingBrandText}
                    onChange={(e) => setRenamingBrandText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveBrandRename();
                      if (e.key === 'Escape') setIsRenamingBrand(false);
                    }}
                    placeholder="Escribe el nombre de tu marca..."
                    autoFocus
                    className="w-full bg-black/90 border border-brand-primary rounded-xl px-2.5 py-1 text-xs text-white outline-none font-mono shadow-lg"
                  />
                  <button
                    type="button"
                    onClick={handleSaveBrandRename}
                    className="p-1.5 rounded-xl bg-brand-primary text-surface-950 hover:bg-brand-primary/80 transition-all cursor-pointer shrink-0"
                    title="Guardar nombre"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRenamingBrand(false)}
                    className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 transition-all cursor-pointer shrink-0"
                    title="Cancelar"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex-1 flex items-center gap-1.5">
                  <select
                    value={activeBrand ? activeBrand.id : ''}
                    onChange={(e) => {
                      if (!e.target.value || e.target.value === 'new_brand') {
                        handleStartNewBrand();
                      } else {
                        const found = projectsList.find(p => p.id === e.target.value);
                        if (found) {
                          handleSelectBrand(found);
                        }
                      }
                    }}
                    className="flex-1 bg-black/60 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white outline-none font-mono focus:border-brand-primary transition-all cursor-pointer"
                  >
                    <option value="">✨ + Crear Nueva Marca</option>
                    {projectsList.map((p) => (
                      <option key={p.id} value={p.id}>
                        📁 {p.name || 'Sin Nombre'}
                      </option>
                    ))}
                  </select>

                  {activeBrand && (
                    <button
                      type="button"
                      onClick={() => {
                        setRenamingBrandText(activeBrand.name || '');
                        setIsRenamingBrand(true);
                      }}
                      className={cn(
                        "px-2 py-1.5 rounded-xl text-xs font-mono flex items-center gap-1 transition-all cursor-pointer shrink-0 border",
                        isPlaceholderBrand(activeBrand.name)
                          ? "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30 animate-pulse"
                          : "bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white"
                      )}
                      title={isPlaceholderBrand(activeBrand.name) ? "¡Haz clic para poner el nombre real de tu negocio!" : "Renombrar esta marca"}
                    >
                      <Edit3 className="w-3 h-3" />
                      <span className="text-[11px]">{isPlaceholderBrand(activeBrand.name) ? 'Poner Nombre' : 'Renombrar'}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 3. HISTORIAL DE MENSAJES DE LA VENTANA ACTIVA */}
      <div 
        ref={chatContainerRef}
        onScroll={handleChatScroll}
        className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 text-xs font-sans scroll-smooth scrollbar-thin scrollbar-thumb-white/20 hover:scrollbar-thumb-brand-primary scrollbar-track-transparent relative"
      >
        {messages.map((m) => {
          const isWelcome = m.id.startsWith('welcome_');

          // Helper para formatear negritas Markdown (**texto**) en JSX limpio
          const renderFormattedText = (text: string) => {
            if (!text) return null;
            const parts = text.split(/(\*\*[^*]+\*\*)/g);
            return parts.map((part, i) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return (
                  <strong key={i} className="text-white font-black tracking-wide">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              return <span key={i}>{part}</span>;
            });
          };

          if (isWelcome) {
            return (
              <div key={m.id} className="flex gap-3 max-w-[98%] mr-auto animate-fadeIn">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-primary via-purple-500 to-cyan-400 p-[2px] shadow-[0_0_20px_rgba(139,92,246,0.6)] shrink-0 mt-0.5">
                  <div className="w-full h-full bg-[#0e0c1a] rounded-[10px] flex items-center justify-center text-cyan-300">
                    <Bot className="w-5 h-5 animate-pulse" />
                  </div>
                </div>

                <div className="flex-1 p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-[#1c1833] via-[#120f22] to-[#090812] text-slate-100 border-2 border-brand-primary/60 shadow-[0_0_35px_rgba(139,92,246,0.35)] rounded-tl-sm relative overflow-hidden space-y-3.5">
                  {/* Barra de luz superior dinámica */}
                  <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-transparent via-cyan-400 to-brand-primary animate-pulse" />

                  {/* Header de bienvenida con estado de Futura */}
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-brand-primary/20">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-primary/25 text-brand-primary font-mono text-[10px] font-black tracking-wider uppercase border border-brand-primary/50 shadow-sm">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-300 animate-spin" /> PASO 1: DIRECCIÓN CREATIVA
                    </span>
                    <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1.5 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> EN LÍNEA
                    </span>
                  </div>

                  {/* Mensaje de bienvenida con formato limpio */}
                  <div className="space-y-2.5">
                    <p className="whitespace-pre-line text-xs sm:text-sm leading-relaxed text-slate-200 font-medium">
                      {renderFormattedText(m.text)}
                    </p>
                  </div>



                  {/* Indicador visual inferior guiando directo al chat */}
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-cyan-300 font-bold bg-brand-primary/15 -mx-4 -mb-4 sm:-mx-5 sm:-mb-5 p-2.5 px-4 rounded-b-2xl">
                    <span className="flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Escribe tu respuesta abajo en la barra de chat</span>
                    </span>
                    <span className="text-base animate-bounce">👇</span>
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div
              key={m.id}
              className={cn(
                "flex gap-3 max-w-[92%]",
                m.sender === 'client' ? "ml-auto flex-row-reverse" : "mr-auto flex-row"
              )}
            >
              {m.sender === 'futura' && (
                <div className="w-7 h-7 rounded-lg bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary shrink-0 mt-0.5">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              )}
              <div
                className={cn(
                  "p-3.5 rounded-2xl space-y-2.5 shadow-md",
                  m.sender === 'client'
                    ? "bg-brand-primary text-white rounded-tr-sm"
                    : "bg-surface-900/90 text-slate-200 border border-white/10 rounded-tl-sm backdrop-blur-md"
                )}
              >
                <p className="whitespace-pre-line text-xs leading-relaxed">
                  {renderFormattedText(m.text)}
                </p>



              {/* Resumen del ADN detectado: Solo visible cuando el brief fue completamente validado y la marca es real */}
              {m.distilledDna && m.isFullyUnderstood && m.distilledDna.cleanBrandName && !isPlaceholderBrand(m.distilledDna.cleanBrandName) && (
                <div className="mt-2 pt-2 border-t border-emerald-500/20 bg-emerald-500/5 -mx-3 -mb-3 p-3 rounded-b-2xl space-y-1.5 text-[11px] font-mono">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-[10px] uppercase mb-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Brief Validado</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-slate-300">
                    <div>
                      <span className="text-slate-500 block text-[9px]">MARCA:</span>
                      <strong className="text-emerald-400 font-bold">{m.distilledDna.cleanBrandName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[9px]">RUBRO / NICHO:</span>
                      <strong className="text-white font-bold">{m.distilledDna.nicheName}</strong>
                    </div>
                    {m.distilledDna.visualSymbolConcept && (
                      <div className="col-span-2">
                        <span className="text-slate-500 block text-[9px]">SÍMBOLO IDENTIFICADO:</span>
                        <strong className="text-amber-300 font-bold">{m.distilledDna.visualSymbolConcept}</strong>
                      </div>
                    )}
                    <div>
                      <span className="text-slate-500 block text-[9px]">ESTILO:</span>
                      <strong className="text-white font-bold">{m.distilledDna.typographyStyle.toUpperCase()}</strong>
                    </div>
                  </div>
                  {m.distilledDna.palette && m.distilledDna.palette.length > 0 && (
                    <div>
                      <span className="text-slate-500 block text-[9px] mb-1">PALETA ARMONIZADA:</span>
                      <div className="flex flex-wrap gap-1">
                        {m.distilledDna.palette.map((c, ci) => (
                          <span key={ci} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px]">
                            <span className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: c.hex }} />
                            {c.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Botones de Respuesta Rápida (Quick Actions) */}
              {m.sender === 'futura' && m.quickActions && m.quickActions.length > 0 && (
                <div className="pt-2 flex flex-wrap gap-1.5 border-t border-white/5">
                  {m.quickActions.map((qa, qai) => {
                    const isMembership = qa.label.includes('Membresía') || qa.label.includes('Planes');
                    return (
                      <button
                        key={qai}
                        type="button"
                        onClick={() => {
                          if (isMembership && (onNavigateToMemberships || onRequireMembership)) {
                            if (onNavigateToMemberships) onNavigateToMemberships();
                            else if (onRequireMembership) onRequireMembership();
                          } else {
                            if (qa.mode && qa.mode !== generationType) {
                              setGenerationType(qa.mode);
                            }
                            handleSendMessage(qa.promptText);
                          }
                        }}
                        className={cn(
                          "px-2.5 py-1.5 rounded-xl text-[11px] font-mono font-medium transition-all text-left flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95",
                          isMembership
                            ? "bg-gradient-to-r from-amber-500/25 to-amber-600/20 border border-amber-500/50 text-amber-300 hover:bg-amber-500/35 hover:border-amber-400 font-bold"
                            : "bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 hover:border-brand-primary/50"
                        )}
                      >
                        <span>{qa.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Tarjeta de Cierre de Membresía si el mensaje menciona planes o membresías */}
              {m.sender === 'futura' && (m.text.toLowerCase().includes('membresía') || m.text.toLowerCase().includes('pilot') || m.text.toLowerCase().includes('adquiere membresía')) && (
                <div className="mt-2.5 p-3 rounded-xl bg-gradient-to-br from-amber-500/15 via-[#131622] to-brand-primary/10 border border-amber-500/30 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-amber-300 font-bold text-xs font-mono">
                      <Crown className="w-3.5 h-3.5" />
                      <span>Planes & Membresías Oficiales</span>
                    </div>
                    <span className="text-[9px] font-mono uppercase bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                      Auto-Cierre
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                    Descargas 4K/8K sin marca de agua, licencia comercial y suite publicitaria completa. Pago directo con Pago Móvil, Binance Pay o Transferencia.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (onNavigateToMemberships) {
                        onNavigateToMemberships();
                      } else if (onRequireMembership) {
                        onRequireMembership();
                      }
                    }}
                    className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 hover:opacity-95 text-surface-950 font-black rounded-lg text-xs font-mono shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Crown className="w-3.5 h-3.5" />
                    <span>Ver Planes & Activar Membresía</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
            {m.sender === 'client' && (
              <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-white shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        );
      })}

        {isTyping && (
          <div className="flex gap-2.5 items-center text-slate-400 text-xs font-mono animate-pulse">
            <div className="w-7 h-7 rounded-lg bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <span>Futura está analizando tu solicitud...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 4. ACTION BAR & INPUT INFERIOR CON CLIP 📎 PARA ADJUNTAR ARCHIVOS */}
      <div className="p-3.5 bg-[#090b10] border-t border-white/10 space-y-2 shrink-0 relative">
        {/* BOTÓN FLOTANTE INTELIGENTE: IR AL ÚLTIMO MENSAJE (Posicionado siempre arriba de la barra de acciones, nunca sobre los botones) */}
        {showScrollBottom && (
          <div className="absolute -top-12 right-4 z-30 animate-fadeIn pointer-events-auto">
            <button
              type="button"
              onClick={() => scrollToBottom(true)}
              className={cn(
                "px-3.5 py-1.5 rounded-full shadow-2xl flex items-center gap-2 text-xs font-mono font-bold transition-all cursor-pointer border backdrop-blur-md",
                hasUnreadFutureMsg
                  ? "bg-brand-primary text-surface-950 border-brand-primary shadow-brand-primary/40 animate-bounce ring-4 ring-brand-primary/20"
                  : "bg-[#121520]/95 text-slate-200 border-white/20 hover:border-brand-primary hover:text-white shadow-black/80 hover:bg-[#181d2c]"
              )}
            >
              <ArrowDown className="w-3.5 h-3.5 shrink-0" />
              <span>
                {hasUnreadFutureMsg ? '✨ Nuevo mensaje · Ir abajo' : 'Ir al último mensaje'}
              </span>
            </button>
          </div>
        )}
        
        {/* Referencia de final de mensajes para scroll automático perfecto */}
        <div ref={messagesEndRef} className="h-1 w-full" />
      </div>

      {/* 4. FOOTER FIJO INFERIOR: ACCIONES Y BARRA DE ENTRADA (INMÓVIL, NUNCA SE SALE DE PANTALLA) */}
      <div className="shrink-0 bg-[#08090e]/95 backdrop-blur-md border-t border-white/10 p-2.5 sm:p-3 space-y-2 relative z-20 shadow-2xl">
        {/* Banner de confirmación cuando los datos están 100% listos para autorizar */}
        {(() => {
          const effectiveBrand = (activeBrand && !isPlaceholderBrand(activeBrand.name))
            ? activeBrand.name.trim()
            : (currentDna?.cleanBrandName && !isPlaceholderBrand(currentDna.cleanBrandName) ? currentDna.cleanBrandName.trim() : '');
          
          const hasClientMessages = (threads[generationType] || []).filter(m => m.sender === 'client').length > 0;
          const showBanner = (isAuthorizedToGenerate || (generationType !== 'logos' && (hasClientMessages || !!inputText.trim()))) && !!effectiveBrand;

          if (!showBanner) return null;

          return (
            <div className="p-3.5 rounded-2xl bg-gradient-to-b from-[#141b27] via-[#0b1019] to-[#06080d] border-2 border-emerald-500/60 shadow-[0_0_35px_rgba(16,185,129,0.25)] space-y-2.5 animate-fadeIn">
              {/* Header de Estado y Marca */}
              <div className="flex items-center justify-between gap-2 border-b border-emerald-500/20 pb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shrink-0 shadow-sm">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-emerald-400 block">
                      PARÁMETROS CONFIRMADOS
                    </span>
                    <span className="text-xs text-white font-bold truncate block">
                      {effectiveBrand}
                    </span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-black border border-emerald-500/40 shrink-0 animate-pulse">
                  LISTO PARA PRODUCCIÓN
                </span>
              </div>

              {/* Botón Principal de Impacto Total */}
              {generationType !== 'logos' && !isPremium && !isMaster ? (
                <button
                  type="button"
                  onClick={() => {
                    if (onRequireMembership) {
                      onRequireMembership();
                    }
                  }}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all duration-300 shadow-[0_0_25px_rgba(245,158,11,0.4)] hover:shadow-[0_0_35px_rgba(245,158,11,0.6)] hover:scale-[1.01] active:scale-[0.99] cursor-pointer group"
                >
                  <Crown className="w-4 h-4 text-slate-950" />
                  <span>
                    {generationType === 'flyers'
                      ? '🔒 ACTIVAR MEMBRESÍA PARA CREAR FLYERS'
                      : '🔒 ACTIVAR MEMBRESÍA PARA CREAR PRODUCTO PERSONALIZADO'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                      const el = document.getElementById('creative-canvas-area');
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }
                    handleApplyAndGenerate();
                  }}
                  disabled={isGenerating}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 hover:from-emerald-400 hover:via-teal-300 hover:to-cyan-400 text-slate-950 font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all duration-300 shadow-[0_0_25px_rgba(16,185,129,0.5)] hover:shadow-[0_0_35px_rgba(6,182,212,0.7)] hover:scale-[1.01] active:scale-[0.99] cursor-pointer disabled:opacity-50 group"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                      <span>PRODUCIENDO TU DISEÑO EN EL LIENZO...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-slate-950 group-hover:rotate-12 transition-transform" />
                      <span>
                        {generationType === 'flyers' 
                          ? '🚀 CREAR MI FLYER PUBLICITARIO (1 Cuota)' 
                          : (generationType === 'products' 
                              ? '🛍️ CREAR PRODUCTO PERSONALIZADO DE PRODUCTO (1 Cuota)' 
                              : (generationType === 'copys'
                                  ? '✍️ CREAR COPY PUBLICITARIO & CAMPAÑA (1 Cuota)'
                                  : '✨ CREAR MIS 4 PROPUESTAS DE LOGO (4 Cuotas)'))}
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })()}

        {/* Input Bar con Clip */}
        <div className="flex items-center gap-2 bg-[#0a0c16] border-2 border-brand-primary/40 hover:border-brand-primary/70 focus-within:border-brand-primary rounded-2xl p-1.5 shadow-[0_0_20px_rgba(139,92,246,0.15)] focus-within:shadow-[0_0_30px_rgba(139,92,246,0.4)] transition-all">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileAttach}
            accept="image/*"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 border",
              referenceImage
                ? "bg-brand-primary text-white border-brand-primary shadow-md shadow-brand-primary/30"
                : "text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border-white/10"
            )}
            title={referenceImage ? "Imagen adjunta activa" : "Adjuntar foto o boceto de referencia"}
          >
            <Paperclip className="w-4 h-4" />
          </button>

          {referenceImage && (
            <div className="relative group shrink-0">
              <img
                src={referenceImage}
                alt="Adjunto"
                className="w-8 h-8 object-cover rounded-lg border-2 border-brand-primary shadow-md"
              />
              <button
                type="button"
                onClick={() => onUploadReferenceImage && onUploadReferenceImage(null)}
                className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 hover:bg-rose-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold shadow-md transition-all cursor-pointer"
              >
                ×
              </button>
            </div>
          )}

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onFocus={() => {
              setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
              }, 250);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder={
              generationType === 'flyers'
                ? "Escribe aquí la oferta o promoción de tu flyer..."
                : (generationType === 'products'
                    ? "Escribe aquí el producto a personalizar..."
                    : "Escribe aquí el nombre de tu negocio y qué deseas crear...")
            }
            className="flex-1 bg-transparent border-none text-base sm:text-xs text-white outline-none font-sans px-2.5 placeholder:text-slate-400 placeholder:italic"
          />

          <button
            type="button"
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim() || isTyping}
            className="p-2.5 rounded-xl bg-gradient-to-r from-brand-primary to-purple-600 hover:from-brand-primary/90 hover:to-purple-500 text-white disabled:opacity-30 transition-all cursor-pointer shrink-0 shadow-lg shadow-brand-primary/30 active:scale-95 flex items-center justify-center"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* MODAL DE CONVERSACIONES ARCHIVADAS */}
      {showArchivedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#0e1017] border border-white/15 rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Archive className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                    Conversaciones Archivadas
                  </h3>
                  <p className="text-[11px] text-slate-400 font-sans">
                    {currentBrandDisplayName ? `Historial de ${currentBrandDisplayName}` : 'Historial de sesiones creativas'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowArchivedModal(false)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Contenido del Modal */}
            <div className="overflow-y-auto flex-1 space-y-3 pr-1 scrollbar-thin">
              {brandArchivedSessions.length === 0 ? (
                <div className="text-center py-10 space-y-2 bg-white/5 rounded-2xl border border-white/5">
                  <Archive className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-xs text-slate-400">No hay conversaciones archivadas para esta marca.</p>
                  <span className="text-[11px] text-slate-500 block">
                    Al cambiar a Flyers o pulsar "+ Nueva", las conversaciones previas se archivarán aquí automáticamente.
                  </span>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {brandArchivedSessions.map((session) => (
                    <div
                      key={session.id}
                      className="p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={cn(
                            "px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase",
                            session.mode === 'flyers' ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" :
                            (session.mode === 'products' ? "bg-blue-500/20 text-blue-300 border border-blue-500/30" : "bg-purple-500/20 text-purple-300 border border-purple-500/30")
                          )}>
                            {session.mode}
                          </span>
                          <span className="text-xs text-white font-bold font-mono truncate max-w-[180px]">
                            {session.brandName}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
                          <Clock className="w-3 h-3" />
                          <span>{session.createdAt}</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 font-sans line-clamp-2 italic bg-black/30 p-2 rounded-xl border border-white/5">
                        "{session.summary}"
                      </p>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[10px] text-slate-400 font-mono">
                          {session.messages.length} mensajes
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleRestoreArchived(session)}
                            className="px-2.5 py-1 rounded-xl bg-brand-primary/20 hover:bg-brand-primary text-brand-primary hover:text-black font-mono font-bold text-[11px] flex items-center gap-1 transition-all cursor-pointer"
                            title="Restaurar esta conversación en el chat"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Restaurar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteArchived(session.id)}
                            className="p-1 rounded-xl bg-rose-500/15 hover:bg-rose-500 text-rose-400 hover:text-white transition-all cursor-pointer"
                            title="Eliminar definitivamente del archivo"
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

            {/* Footer Modal con Vaciar Archivo */}
            {brandArchivedSessions.length > 0 && (
              <div className="flex items-center justify-between border-t border-white/10 pt-3">
                <span className="text-xs text-slate-400 font-mono">
                  Total: {brandArchivedSessions.length} archivadas
                </span>
                <button
                  type="button"
                  onClick={() => handleClearAllArchived(currentBrandDisplayName)}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-rose-500/20"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Vaciar Archivo</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
