/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  MessageSquare, 
  FileText, 
  Send, 
  Loader2, 
  Copy, 
  Check, 
  Sparkles, 
  Briefcase, 
  ArrowRight, 
  RefreshCw, 
  Info, 
  Image as ImageIcon, 
  Building2, 
  Plus, 
  Layers, 
  FolderOpen, 
  Camera, 
  CheckCircle, 
  Target, 
  Zap, 
  Award, 
  X,
  Compass,
  User,
  Crown,
  Coins,
  Cpu,
  Lock
} from 'lucide-react';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { cn } from '../lib/utils';
import { chatWithAdvisor, generateSocialCopy, refineSocialCopy } from '../services/geminiService';
import { assertHasQuota, trackActionConsumption, getUserConsumption, getLimits } from '../services/consumptionTracker';
import { SPE_FIVE_PHASES, SpePhaseDefinition, buildPublicWhatsappUrl } from '../constants/futuraConfig';
import { ProjectContext, UserProfile } from '../types';
import { detectNicheBadge, getNicheVisualEnvironment } from '../utils/nicheDetector';
import { getProvenNichePresets, TOP_NICHE_SELECTOR_OPTIONS } from '../services/nicheBackgroundLibrary';
import { generateCompellingCopyOptions } from '../services/creativeCopyOptimizer';
import { interpretBrandIntent, saveBrandCreativeDna, SemanticBrandIntent } from '../services/brandIntelligenceService';
import { extractColorsFromText, isGenericProfessionOrRole, isPlaceholderBrand, isDesignFeedbackOrInstruction, isConversationalPhraseOrFeedback } from '../services/brandBriefingHubService';
import { analyzeBrandSemantics } from '../services/universalSemanticEngine';
import { matchExhaustiveTaxonomy } from '../services/taxonomyDictionary';

export interface ExtractedAdvisoryDna {
  brandName: string;
  niche: string;
  targetAudience: string;
  valueProposition: string;
  palette: { hex: string; name: string }[];
  isComplete: boolean;
}

interface AdvisoryHubProps {
  profile: UserProfile;
  projectsList: ProjectContext[];
  onUpdateProfile: (p: any) => void;
  setActiveTab: (tab: string) => void;
  setDashboardPrompt: (prompt: string) => void;
  setStudioInspirationPrompt?: (prompt: string) => void;
  onNavigateToStudio?: (
    mode: 'logos' | 'flyers' | 'products', 
    brandId: string, 
    logoUrl?: string, 
    flyerData?: any,
    initialPrompt?: string
  ) => void;
  initialPrompt?: string;
  onPromptConsumed?: () => void;
  initialMode?: 'consultation' | 'copys';
  embeddedInHub?: boolean;
}

export default function AdvisoryHub({
  profile,
  projectsList,
  onUpdateProfile,
  setActiveTab,
  setDashboardPrompt,
  setStudioInspirationPrompt,
  onNavigateToStudio,
  initialPrompt,
  onPromptConsumed,
  initialMode,
  embeddedInHub = false
}: AdvisoryHubProps) {
  // Internal mode state — user can switch between consultation and copys
  const [activeMode, setActiveMode] = useState<'consultation' | 'copys'>(() => {
    // Check if there's a stored mode hint from external navigation
    const storedMode = localStorage.getItem('futura_advisory_initial_mode');
    if (storedMode === 'copys' || storedMode === 'consultation') {
      localStorage.removeItem('futura_advisory_initial_mode');
      return storedMode;
    }
    return initialMode || 'consultation';
  });

  const [showFichaEditor, setShowFichaEditor] = useState(false);
  const [fichaSavedMsg, setFichaSavedMsg] = useState(false);
  const [manualFicha, setManualFicha] = useState<{
    brandName: string;
    niche: string;
    targetAudience: string;
    valueProposition: string;
  }>(() => {
    try {
      const saved = localStorage.getItem('futura_manual_brand_ficha');
      if (saved) return JSON.parse(saved);
      const intake = localStorage.getItem('futura_pending_brand_intake');
      if (intake) {
        const parsed = JSON.parse(intake);
        return {
          brandName: parsed.brandName || '',
          niche: parsed.niche || '',
          targetAudience: '',
          valueProposition: '',
        };
      }
    } catch {}
    return { brandName: '', niche: '', targetAudience: '', valueProposition: '' };
  });

  // Sync with external initialMode changes (e.g. navigating from vault)
  useEffect(() => {
    const storedMode = localStorage.getItem('futura_advisory_initial_mode');
    if (storedMode === 'copys' || storedMode === 'consultation') {
      setActiveMode(storedMode);
      localStorage.removeItem('futura_advisory_initial_mode');
    }
  }, [initialPrompt]);

  const renderInlineFormatted = (rawInline: string) => {
    if (!rawInline) return null;

    // 1. Parse inline code `code`
    const codeSegments = rawInline.split(/`([^`]+)`/g);
    return codeSegments.map((seg, cIdx) => {
      const isCode = cIdx % 2 === 1;
      if (isCode) {
        return (
          <code key={cIdx} className="px-1.5 py-0.5 rounded bg-black/60 border border-white/10 text-violet-300 font-mono text-[11px] font-semibold tracking-tight mx-0.5 shadow-sm">
            {seg}
          </code>
        );
      }

      // 2. Parse bold (**text**)
      const boldSegments = seg.split(/\*\*([^*]+)\*\*/g);
      return boldSegments.map((bPart, bIdx) => {
        const isBold = bIdx % 2 === 1;

        // 3. Parse italics (*text*) inside part
        const italicSegments = bPart.split(/\*([^*]+)\*/g);
        const renderedInner = italicSegments.map((iPart, iIdx) => {
          const isItalic = iIdx % 2 === 1;
          if (isItalic) {
            return <em key={iIdx} className="italic text-slate-300">{iPart}</em>;
          }
          return <React.Fragment key={iIdx}>{iPart}</React.Fragment>;
        });

        if (isBold) {
          return (
            <strong key={bIdx} className="font-bold text-white tracking-normal drop-shadow-sm">
              {renderedInner}
            </strong>
          );
        }
        return <React.Fragment key={bIdx}>{renderedInner}</React.Fragment>;
      });
    });
  };

  const renderFormattedChatMessage = (text: string, isCopyView: boolean = false) => {
    if (typeof text !== 'string') return text;

    // 1. Clean up internal DNA metadata, excessive markdown symbols, isolated asterisks, and quotes
    const cleaned = text
      .replace(/<!--FUTURA_DNA:[\s\S]*?-->/g, '')
      .replace(/\*\s*«([^»]+)»\s*\*/g, '«$1»')
      .replace(/\*\s*"/g, '"')
      .replace(/"\s*\*/g, '"');

    const rawLines = cleaned.split('\n');
    const processedLines: string[] = [];

    // 2. Preprocess lines: Sanitize raw markdown tables into clean bulleted items
    for (let i = 0; i < rawLines.length; i++) {
      const line = rawLines[i].trim();
      if (!line) {
        processedLines.push('');
        continue;
      }

      // Skip table separator rows like |:---|:---| or |---|---|
      if (/^\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(line)) {
        continue;
      }

      // Check if line is a table header or table row with pipes
      if (line.startsWith('|') && line.endsWith('|')) {
        const cells = line
          .split('|')
          .map(c => c.trim())
          .filter(Boolean);

        if (cells.length > 0) {
          if (cells.some(c => c.toLowerCase().includes('nombre propuesto') || c.toLowerCase().includes('core insight'))) {
            continue;
          }
          if (cells.length >= 2) {
            const title = cells[0];
            const details = cells.slice(1).join(' — ');
            processedLines.push(`**${title}**: ${details}`);
          } else {
            processedLines.push(`• ${cells.join(' — ')}`);
          }
          continue;
        }
      }

      processedLines.push(line);
    }

    return (
      <div className={cn("space-y-2.5 leading-relaxed text-slate-200 text-left", isCopyView && "text-xs sm:text-sm font-sans")}>
        {processedLines.map((line, lIdx) => {
          const trimmed = line.trim();
          if (!trimmed) {
            return <div key={lIdx} className="h-1.5" />;
          }

          if (trimmed === '---' || trimmed === '___') {
            return <hr key={lIdx} className="border-0 h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent my-3.5" />;
          }

          // Handle headings
          if (trimmed.startsWith('# ')) {
            return (
              <h2 key={lIdx} className="text-base sm:text-lg font-bold font-mono text-white pt-3 pb-1 tracking-tight flex items-center gap-2 border-b border-white/10">
                <Sparkles className="w-4 h-4 text-violet-400 shrink-0" />
                <span>{trimmed.replace(/^#\s+/, '')}</span>
              </h2>
            );
          }
          if (trimmed.startsWith('## ')) {
            return (
              <h3 key={lIdx} className="text-sm sm:text-base font-bold font-mono text-white pt-2.5 pb-1 tracking-tight flex items-center gap-2 border-b border-white/10">
                <Sparkles className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                <span>{trimmed.replace(/^##\s+/, '')}</span>
              </h3>
            );
          }
          if (trimmed.startsWith('### ')) {
            return (
              <h4 key={lIdx} className="text-xs sm:text-sm font-bold font-mono text-violet-300 pt-2 pb-0.5 tracking-tight flex items-center gap-1.5 border-b border-white/5">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-400 shrink-0 shadow-[0_0_6px_rgba(167,139,250,0.8)]" />
                <span>{trimmed.replace(/^###\s+/, '')}</span>
              </h4>
            );
          }

          // Handle blockquotes / callouts
          if (trimmed.startsWith('> ') || trimmed.startsWith('💡') || trimmed.startsWith('🎯') || trimmed.startsWith('🚨') || trimmed.startsWith('📌')) {
            const quoteContent = trimmed.startsWith('> ') ? trimmed.replace(/^>\s*/, '') : trimmed;
            return (
              <div key={lIdx} className="my-2 p-3 sm:p-3.5 rounded-xl bg-violet-950/25 border-l-2 border-violet-500 border border-violet-500/20 text-slate-200 text-xs sm:text-sm shadow-inner leading-relaxed">
                {renderInlineFormatted(quoteContent)}
              </div>
            );
          }

          // Handle numbered list items (e.g., "1. Item", "2) Item")
          const numMatch = trimmed.match(/^(\d+)[.)]\s+(.*)$/);
          if (numMatch) {
            return (
              <div key={lIdx} className="flex items-start gap-2.5 my-1.5 pl-1 text-slate-200 leading-relaxed text-xs sm:text-sm">
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 font-bold border border-violet-500/30 shrink-0 mt-0.5 shadow-sm">
                  {numMatch[1].padStart(2, '0')}
                </span>
                <div className="flex-1">{renderInlineFormatted(numMatch[2])}</div>
              </div>
            );
          }

          // Handle bullet list items (e.g., "• Item", "- Item", "* Item")
          if (/^[•\-*+]\s+/.test(trimmed)) {
            const bulletContent = trimmed.replace(/^[•\-*+]\s+/, '');
            return (
              <div key={lIdx} className="flex items-start gap-2.5 my-1 pl-1 text-slate-200 leading-relaxed text-xs sm:text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-400 mt-2 shrink-0 shadow-[0_0_6px_rgba(167,139,250,0.6)]" />
                <div className="flex-1">{renderInlineFormatted(bulletContent)}</div>
              </div>
            );
          }

          // Regular paragraph
          return (
            <p key={lIdx} className="leading-relaxed text-slate-200 text-xs sm:text-sm">
              {renderInlineFormatted(line)}
            </p>
          );
        })}
      </div>
    );
  };

  const [selectedBrandId, setSelectedBrandId] = useState<string>('');

  // Get active brand from list
  const activeBrand = projectsList.find(p => p.id === selectedBrandId);

  // Set default brand on load ONLY for copys mode (consultation mode remains clean and brand-agnostic until defined)
  useEffect(() => {
    if (activeMode === 'copys' && projectsList && projectsList.length > 0 && !selectedBrandId) {
      const defaultBrand = projectsList.find(p => p.id !== 'futura_brand_vault') || projectsList[0];
      if (defaultBrand && defaultBrand.id) {
        setSelectedBrandId(defaultBrand.id);
      }
    }
  }, [projectsList, activeMode]);

  // Handle initial prompt and last generated image context
  useEffect(() => {
    if (activeMode === 'copys') {
      const lastContext = localStorage.getItem('futura_last_generated_image_context');
      if (lastContext && !copyTopic) {
        setCopyTopic(`Copy publicitario para la campaña: ${lastContext}`);
        localStorage.removeItem('futura_last_generated_image_context');
      }
    }
    if (initialPrompt && initialPrompt.trim()) {
      if (activeMode === 'copys') {
        setCopyTopic(initialPrompt);
      } else {
        // Trigger chat message
        handleSendChatMessage(undefined, initialPrompt);
      }
      if (onPromptConsumed) onPromptConsumed();
    }
  }, [initialPrompt, activeMode]);

  // ==========================================
  // ==========================================
  // CHAT / ADVISORY LOGIC & BRAND DNA EXTRACTION
  // ==========================================
  const isValidBrandNameCandidate = (raw: string): boolean => {
    const candidate = String(raw || '').replace(/["'»«*]/g, '').trim();
    if (candidate.length < 2 || candidate.length > 45) return false;
    const upper = candidate.toUpperCase();
    if (
      upper === 'FUTURA' ||
      upper.includes('FUTURA HUB') ||
      upper.includes('ESTUDIO CREATIVO') ||
      upper.includes('CREATIVE STUDIO') ||
      /^(nombre real del cliente|caf[eé] alma m[ií]a|dulcer[ií]a nany|mi marca|tu marca|mi negocio|tu negocio|nueva marca|sin nombre|por definir|definiendo marca|sistema pentagonal|identidad visual|muestra de dise[nñ]o|propuesta de valor|cliente ideal|p[uú]blico objetivo|paleta de colores|abrir cuenta|ficha de marca|estrategia|marketing|publicidad)$/i.test(candidate) ||
      /^(un|una|el|la|los|las|este|esta|mi|tu|de|para|con|sin)\b/i.test(candidate)
    ) {
      return false;
    }
    if (
      isPlaceholderBrand(candidate) ||
      isGenericProfessionOrRole(candidate) ||
      isDesignFeedbackOrInstruction(candidate) ||
      isConversationalPhraseOrFeedback(candidate)
    ) {
      return false;
    }
    return true;
  };

  const extractAdvisoryDna = (messages: { role: 'user' | 'model'; text: string }[], currentBrand?: ProjectContext): ExtractedAdvisoryDna => {
    let brandName = (currentBrand && isValidBrandNameCandidate(currentBrand.name)) ? currentBrand.name.trim() : '';
    let niche = currentBrand?.description || '';
    let targetAudience = '';
    let valueProposition = '';
    let palette: { hex: string; name: string }[] = currentBrand?.colors || [];
    let isComplete = false;

    const fullText = messages.map(m => m.text).join('\n');
    const modelMessages = messages.filter(m => m.role === 'model');
    const lastModelMsg = modelMessages.length > 0 ? modelMessages[modelMessages.length - 1].text : '';
    const userMessages = messages.filter(m => m.role === 'user');
    const lastUserMsg = userMessages.length > 0 ? userMessages[userMessages.length - 1].text : '';

    // 0. CAPA ESTRUCTURADA: Analizar si el modelo devolvió metadatos <!--FUTURA_DNA:...-->
    for (let i = modelMessages.length - 1; i >= 0; i--) {
      const msgText = modelMessages[i].text;
      const dnaMatch = msgText.match(/<!--FUTURA_DNA:([\s\S]*?)-->/);
      if (dnaMatch && dnaMatch[1]) {
        try {
          const parsed = JSON.parse(dnaMatch[1].trim());
          if (parsed.brandName && isValidBrandNameCandidate(parsed.brandName)) {
            if (!brandName) brandName = parsed.brandName.trim();
          }
          if (parsed.niche && typeof parsed.niche === 'string' && parsed.niche.trim().length <= 45 && !parsed.niche.toLowerCase().includes('con muchísimas')) {
            if (!niche) niche = parsed.niche.trim();
          }
          if (parsed.targetAudience && typeof parsed.targetAudience === 'string' && parsed.targetAudience.trim()) {
            if (!targetAudience) targetAudience = parsed.targetAudience.trim();
          }
          if (parsed.valueProposition && typeof parsed.valueProposition === 'string' && parsed.valueProposition.trim()) {
            if (!valueProposition) valueProposition = parsed.valueProposition.trim();
          }
          if (Array.isArray(parsed.palette) && parsed.palette.length > 0) {
            palette = parsed.palette;
          }
          if (parsed.isReadyForStudio === true) {
            isComplete = true;
          }
          break;
        } catch (e) {
          console.warn("[ADVISORY DNA] Error parsing FUTURA_DNA tag:", e);
        }
      }
    }

    // 1. Extraer nombre de marca SOLO si el usuario lo declaró explícitamente (nunca desde encabezados en negritas de la IA)
    if (!brandName) {
      const userTextOnly = userMessages.map((m) => m.text).join('\n');
      const explicitPatterns = [
        /(?:mi\s+marca\s+(?:se\s+llama|es)|mi\s+negocio\s+(?:se\s+llama|es)|mi\s+empresa\s+(?:se\s+llama|es)|se\s+llama|nombre\s*[:=]|marca\s*[:=])\s*["'«]?([A-Za-zÁÉÍÓÚáéíóúñÑ0-9\.&,'\- ]{2,40}?)(?:["'»\.\,\n]|$)/i,
      ];
      for (const pat of explicitPatterns) {
        const m = userTextOnly.match(pat);
        if (m && m[1]) {
          const cand = m[1].trim();
          if (isValidBrandNameCandidate(cand)) {
            brandName = cand;
            break;
          }
        }
      }
    }

    // 2. Extraer Paleta de Colores
    const isRemovalMsg = /\b(?:quita(?:r)?|elimina(?:r)?|borra(?:r)?|sin|saca(?:r)?|no\s+quiero|no\s+usar)\s+(?:el\s+)?(?:color\s+)?/i.test(lastUserMsg);
    if (isRemovalMsg) {
      const removedHexes = new Set<string>();
      const removedNames = new Set<string>();
      if (/\b(?:rojo|roja|carmes[íi]|red)\b/i.test(lastUserMsg)) {
        removedHexes.add('#dc2626'); removedHexes.add('#ef4444'); removedNames.add('rojo'); removedNames.add('rojo carmesí');
      }
      if (/\b(?:negro|negra|black|obsidiana)\b/i.test(lastUserMsg)) {
        removedHexes.add('#0a0a0c'); removedHexes.add('#000000'); removedHexes.add('#111827'); removedNames.add('negro');
      }
      if (/\b(?:blanco|blanca|white)\b/i.test(lastUserMsg)) {
        removedHexes.add('#ffffff'); removedNames.add('blanco');
      }
      if (/\b(?:amarillo|yellow)\b/i.test(lastUserMsg)) {
        removedHexes.add('#eab308'); removedNames.add('amarillo');
      }
      if (/\b(?:azul|blue)\b/i.test(lastUserMsg)) {
        removedHexes.add('#0284c7'); removedNames.add('azul');
      }
      if (/\b(?:verde|green)\b/i.test(lastUserMsg)) {
        removedHexes.add('#059669'); removedNames.add('verde');
      }
      if (/\b(?:rosa|rosado|fucsia|magenta|pink)\b/i.test(lastUserMsg)) {
        removedHexes.add('#ec4899'); removedNames.add('fucsia'); removedNames.add('rosa');
      }

      palette = palette.filter(c => 
        !removedHexes.has((c.hex || '').toLowerCase()) && 
        !removedNames.has((c.name || '').toLowerCase())
      );
    }

    const lastMsgColors = extractColorsFromText(lastModelMsg);
    if (lastMsgColors.length > 0 && (palette.length === 0 || isRemovalMsg || lastModelMsg.toLowerCase().includes('ahora será'))) {
      palette = lastMsgColors.slice(0, 5);
    } else if (palette.length === 0) {
      // Buscar patrón específico de paleta entre paréntesis
      const palMatch = fullText.match(/\((?:tu\s+paleta\s+(?:de\s+colores\s+)?distintiva\s*)?([A-Za-zÁÉÍÓÚáéíóúñÑ\s,y]+)\)/i);
      if (palMatch && palMatch[1]) {
        const extracted = extractColorsFromText(palMatch[1]);
        if (extracted.length > 0) {
          palette = extracted;
        }
      }
      if (palette.length === 0) {
        const allExtracted = extractColorsFromText(fullText);
        if (allExtracted.length > 0) {
          palette = allExtracted.slice(0, 3);
        }
      }
    }

    // 3. Extraer Nicho / Sector (Validación Semántica Estricta)
    if (!niche || niche.length > 40 || niche.toLowerCase().includes('con muchísimas') || niche.toLowerCase().includes('posibilidades')) {
      const taxonomyMatch = matchExhaustiveTaxonomy(`${brandName} ${fullText}`);
      if (taxonomyMatch) {
        niche = taxonomyMatch.subIndustry;
      } else {
        const semantic = analyzeBrandSemantics(brandName, fullText);
        if (semantic && semantic.commercialPurpose && !semantic.commercialPurpose.includes('SUITE CREATIVA')) {
          niche = semantic.commercialPurpose;
        } else {
          // Búsqueda regex con filtros anti-ruido
          const nicheMatch = fullText.match(/(?:necesidades\s+en|rubro|sector|enfoque\s+en)\s*(?:de\s+|del\s+)?([a-záéíóúñ\s]{3,30}?)(?:\?|\.|,|¿|\sy\s)/i);
          if (nicheMatch && nicheMatch[1]) {
            const cand = nicheMatch[1].trim();
            if (!cand.includes('con muchísimas') && !cand.includes('posibilidades') && cand.length <= 30) {
              niche = cand.charAt(0).toUpperCase() + cand.slice(1);
            }
          }
        }
      }
    }

    // 4. Extraer Cliente Ideal
    if (!targetAudience) {
      const audMatch = fullText.match(/(?:público\s+objetivo|clientes?\s+para|enfocarnos\s+en)\s*(?:\(([^)]+)\)|([a-záéíóúñ\s,y]+)(?:como\s+clientes|\.))/i);
      if (audMatch) {
        targetAudience = (audMatch[1] || audMatch[2] || '').trim();
      }
    }

    // 5. Extraer Propuesta de Valor
    if (!valueProposition) {
      const propMatch = fullText.match(/(?:propuesta\s+de\s+valor\s+muy\s+clara|están\s+ofreciendo|ofreces|ofrecen)\s*(?:para[^:]*:)?\s*([^\.\n]+(?:\.[^\.\n]+)?)/i);
      if (propMatch && propMatch[1]) {
        valueProposition = propMatch[1].trim();
      }
    }

    // 6. Señal de Completitud: ÚNICAMENTE cuando la consultora invita formalmente a pasar al estudio y se tiene el núcleo estratégico real
    const studioInvite = /(?:¿te\s+parece\s+si\s+pasamos|pasamos\s+ahora|vamos\s+ahora|te\s+invito\s+a\s+pasar|estamos\s+listos\s+para\s+pasar)\s+al\s+estudio\s+creativo/i.test(lastModelMsg);
    const userWantsToProduce = /(?:producir|crear|generar|hazme|hacer)\s+(?:el\s+)?logo|vamos\s+al\s+estudio|pasar\s+al\s+estudio|estoy\s+listo\s+para\s+el\s+logo/i.test(lastUserMsg);

    // REGLA FUNDAMENTAL: NUNCA interrumpir al usuario ni mandarlo al estudio con información incompleta
    const hasRealBriefing = Boolean(
      brandName && 
      brandName.toUpperCase() !== 'FUTURA' &&
      palette.length > 0 &&
      (targetAudience || valueProposition)
    );

    if (hasRealBriefing && (studioInvite || userWantsToProduce)) {
      isComplete = true;
    } else {
      isComplete = false;
    }

    return {
      brandName: brandName || '',
      niche: niche || (brandName ? `Comercio de ${brandName}` : 'Servicios Comerciales & Empresariales'),
      targetAudience: targetAudience || 'Clientes y Consumidores Directos',
      valueProposition: valueProposition || `Propuesta comercial distintiva y calidad garantizada para ${brandName || 'tu marca'}`,
      palette: palette.length > 0 ? palette : [{ hex: '#78350F', name: 'Marrón Cálido' }, { hex: '#EA580C', name: 'Naranja Cálido' }],
      isComplete
    };
  };

  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'model'; text: string; image?: string; timestamp?: string }[]>(() => {
    return [
      {
        role: 'model',
        text: '¡Hola! Soy FUTURA, tu consultora estratégica y centro operativo de marca ⚡.\n\nAquí en Futura Hub centralizamos tu visión comercial: definimos la identidad de tu negocio, redactamos tus copys de ventas de alto impacto y estructuramos tu estrategia publicitaria.\n\nSi vienes a solicitar tu **Muestra de Diseño de Cortesía (100% Gratis)**, te acompaño paso a paso en todo el proceso creativo para que tu marca comunique con máxima autoridad y convierta clientes reales.\n\nPara comenzar: ¿Cómo se llama tu negocio o de qué se trata tu proyecto comercial? (También puedes subir fotos de tus productos, bocetos o flyers actuales con el clip 📎 para analizarlos).',
        timestamp: 'Inicio'
      }
    ];
  });
  const [chatInput, setChatInput] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [savedConversations, setSavedConversations] = useState<any[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string>('');
  const [isTransferring, setIsTransferring] = useState(false);
  const [copiedMsgIdx, setCopiedMsgIdx] = useState<number | null>(null);
  const [activeSpeStep, setActiveSpeStep] = useState<number>(1);
  const [completedSpePhases, setCompletedSpePhases] = useState<number[]>([]);
  const [quotaExceededMsg, setQuotaExceededMsg] = useState<string | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const isMaster =
    (auth.currentUser?.email || profile?.email || '').toLowerCase().trim() === 'heczaroficial@gmail.com' ||
    Boolean(profile?.roles?.includes('Administrador Principal'));
  const activePlanKey = (profile?.activePlan === 'pilot' || profile?.activePlan === 'pro' || profile?.activePlan === 'agency')
    ? profile.activePlan
    : (profile?.isPremium ? 'pro' : 'free');
  const planLimits = getLimits(activePlanKey);
  const dailyConsultsUsed = profile?.apiConsumption?.dailyConsultsUsed ?? 0;
  const dailyConsultsLimit = isMaster ? 999999 : (profile?.apiConsumption?.dailyConsultsLimit ?? planLimits.dailyConsultsLimit);
  const monthlyConsultsUsed = profile?.apiConsumption?.monthlyConsultsUsed ?? 0;
  const monthlyConsultsLimit = isMaster ? 999999 : (profile?.apiConsumption?.monthlyConsultsLimit ?? planLimits.monthlyConsultsLimit);
  const userTokens = isMaster ? 999999 : (profile?.credits ?? 0);

  const handleCopyMessageText = (text: string, idx: number) => {
    const cleaned = text
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/[#*`_«»]/g, '')
      .trim();
    navigator.clipboard.writeText(cleaned || text);
    setCopiedMsgIdx(idx);
    setTimeout(() => {
      setCopiedMsgIdx(null);
    }, 2000);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const result = uploadEvent.target?.result;
      if (typeof result === 'string') {
        const img = new Image();
        img.onload = () => {
          const maxDim = 1024;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            setAttachedImage(canvas.toDataURL('image/jpeg', 0.82));
          } else {
            setAttachedImage(result);
          }
        };
        img.src = result;
      }
    };
    reader.readAsDataURL(file);
  };

  // ADN destilado en vivo de la conversación activa + prioridad de Ficha Manual (cero alucinaciones)
  const activeDna = useMemo(() => {
    const extracted = extractAdvisoryDna(chatMessages, activeBrand);
    const mergedBrand = manualFicha.brandName.trim() || extracted.brandName;
    const mergedNiche = manualFicha.niche.trim() || extracted.niche;
    const mergedAudience = manualFicha.targetAudience.trim() || extracted.targetAudience;
    const mergedProp = manualFicha.valueProposition.trim() || extracted.valueProposition;
    return {
      ...extracted,
      brandName: mergedBrand,
      niche: mergedNiche,
      targetAudience: mergedAudience,
      valueProposition: mergedProp,
      isComplete: Boolean(mergedBrand && mergedNiche) || extracted.isComplete,
    };
  }, [chatMessages, activeBrand, manualFicha]);

  // Load saved conversations on mount
  useEffect(() => {
    const savedConvsRaw = localStorage.getItem('futura_saved_conversations');
    if (savedConvsRaw) {
      try {
        setSavedConversations(JSON.parse(savedConvsRaw));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const saveActiveChat = (currentId: string, messagesList: any[]) => {
    if (messagesList.length <= 1) return;
    const savedConvsRaw = localStorage.getItem('futura_saved_conversations');
    let convs = savedConvsRaw ? JSON.parse(savedConvsRaw) : [];
    
    const dna = extractAdvisoryDna(messagesList, activeBrand);
    const chatBrand = dna.brandName || activeBrand?.name || '';
    const firstUserMsg = messagesList.find(m => m.role === 'user')?.text || 'Nueva Conversación';
    const cleanTitle = chatBrand
      ? `${chatBrand}`
      : (firstUserMsg.substring(0, 25) + (firstUserMsg.length > 25 ? '...' : ''));

    const exists = convs.some((c: any) => c.id === currentId);
    if (!exists) {
      convs.unshift({
        id: currentId,
        title: cleanTitle,
        brandName: chatBrand,
        brandId: activeBrand?.id,
        dna: dna,
        messages: messagesList,
        isComplete: dna.isComplete,
        updatedAt: Date.now()
      });
    } else {
      convs = convs.map((c: any) => {
        if (c.id === currentId) {
          return {
            ...c,
            title: chatBrand || c.title,
            brandName: chatBrand || c.brandName,
            brandId: activeBrand?.id || c.brandId,
            dna: dna,
            messages: messagesList,
            isComplete: dna.isComplete,
            updatedAt: Date.now()
          };
        }
        return c;
      });
    }
    localStorage.setItem('futura_saved_conversations', JSON.stringify(convs));
    setSavedConversations(convs);

    // Guardar contexto activo para Studio y Copys
    const modelAdvice = messagesList
      .filter((m: any) => m.role === 'model')
      .slice(-3)
      .map((m: any) => m.text)
      .join(" ");
    if (modelAdvice) {
      const cleanSummary = modelAdvice.replace(/[*#`_]/g, '').slice(0, 600);
      localStorage.setItem('futura_active_advisory_context', cleanSummary);
    }
  };

  const handleNewChat = () => {
    const newId = 'conv_' + Date.now();
    setActiveConversationId(newId);
    setSelectedBrandId('');
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatMessages([
      {
        role: 'model',
        text: '¡Hola! Soy FUTURA, tu consultora estratégica y centro operativo de marca ⚡.\n\nAquí en Futura Hub centralizamos tu visión comercial: definimos la identidad de tu negocio, redactamos tus copys de ventas de alto impacto y estructuramos tu estrategia publicitaria.\n\nSi vienes a solicitar tu **Muestra de Diseño de Cortesía (100% Gratis)**, te acompaño paso a paso en todo el proceso creativo para que tu marca comunique con máxima autoridad y convierta clientes reales.\n\nPara comenzar: ¿Cómo se llama tu negocio o de qué se trata tu proyecto comercial?',
        timestamp: nowTime
      }
    ]);
  };

  const handleLoadConversation = (conv: any) => {
    setActiveConversationId(conv.id);
    setChatMessages(conv.messages);
    if (conv.brandId && projectsList.some(p => p.id === conv.brandId)) {
      setSelectedBrandId(conv.brandId);
    }
  };

  const handleDeleteConversation = (id: string) => {
    const savedConvsRaw = localStorage.getItem('futura_saved_conversations');
    let convs = savedConvsRaw ? JSON.parse(savedConvsRaw) : [];
    convs = convs.filter((c: any) => c.id !== id);
    localStorage.setItem('futura_saved_conversations', JSON.stringify(convs));
    setSavedConversations(convs);
    
    if (activeConversationId === id) {
      handleNewChat();
    }
  };

  // Traspaso directo de todos los parámetros acordados en Asesoría al Estudio Creativo
  const handleTransferDnaToStudioAndProduce = async (dnaToUse?: ExtractedAdvisoryDna) => {
    const dna = dnaToUse || activeDna;
    if (!dna || !dna.brandName) return;
    setIsTransferring(true);

    try {
      let targetBrandId = activeBrand?.id;
      const existingProject = projectsList.find(p => p.name?.toLowerCase().trim() === dna.brandName.toLowerCase().trim());

      if (existingProject) {
        targetBrandId = existingProject.id;
        try {
          if (targetBrandId && targetBrandId !== 'default_vault_brand' && targetBrandId !== 'futura_brand_vault') {
            await updateDoc(doc(db, 'projects', targetBrandId), {
              name: dna.brandName,
              description: dna.valueProposition || dna.niche,
              'brandGuidelines.primaryColor': dna.palette[0]?.hex || '#059669',
              'brandGuidelines.secondaryColor': dna.palette[1]?.hex || '#D4AF37',
              'brandGuidelines.palette': dna.palette,
              'brandGuidelines.targetAudience': dna.targetAudience,
              updatedAt: serverTimestamp()
            });
          }
        } catch (e) {
          console.warn("Could not update project in Firestore:", e);
        }
      } else {
        try {
          const newProj = {
            name: dna.brandName,
            description: dna.valueProposition || dna.niche,
            instagram: '',
            brandGuidelines: {
              primaryColor: dna.palette[0]?.hex || '#059669',
              secondaryColor: dna.palette[1]?.hex || '#D4AF37',
              palette: dna.palette,
              targetAudience: dna.targetAudience,
              tone: 'Estratégico, Corporativo y Confiable'
            },
            logos: [],
            discardedLogos: [],
            trainingMaterial: [],
            savedFlyers: [],
            discardedFlyers: [],
            savedMockups: [],
            methodology: 'SPE',
            ownerId: auth.currentUser?.uid || profile.id,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          };
          const docRef = await addDoc(collection(db, 'projects'), newProj);
          targetBrandId = docRef.id;
        } catch (e) {
          console.warn("Could not create project in Firestore, using memory ID:", e);
          targetBrandId = 'brand_' + Date.now();
        }
      }

      const suggestedPrompt = `Logotipo corporativo vector 2D minimalista y limpio para ${dna.brandName}. Rubro: ${dna.niche}. Enfoque y valor diferencial: ${dna.valueProposition}.`;

      // Grabar comando y briefing completo en localStorage para que CreativeStudio cargue todos los parámetros a la vez y produzca
      localStorage.setItem('futura_pending_studio_command', JSON.stringify({
        targetTab: 'logos',
        brandId: targetBrandId,
        brandName: dna.brandName,
        palette: dna.palette,
        suggestedPrompt,
        autoGenerate: true,
        briefingFeedback: {
          cleanBrandName: dna.brandName,
          nicheName: dna.niche,
          visualSymbolConcept: `Isotipo vectorial distintivo para ${dna.brandName}`,
          palette: dna.palette,
          typographyStyle: 'elegante',
          archetype: 'universal_corporate',
          summary: dna.valueProposition,
          discardedNoise: []
        }
      }));

      localStorage.setItem('futura_active_advisory_context', `Marca: ${dna.brandName} | Nicho: ${dna.niche} | Cliente Ideal: ${dna.targetAudience} | Paleta: ${dna.palette.map(p => p.name).join(', ')} | Propuesta: ${dna.valueProposition}`);

      // Redirigir de inmediato al Estudio Creativo con todos los parámetros pre-cargados
      if (onNavigateToStudio && targetBrandId) {
        onNavigateToStudio('logos', targetBrandId, undefined, undefined, suggestedPrompt);
      } else {
        if (setStudioInspirationPrompt) {
          setStudioInspirationPrompt(suggestedPrompt);
        }
        setDashboardPrompt(suggestedPrompt);
        setActiveTab('images');
      }
    } catch (err) {
      console.error("Error transferring DNA to studio:", err);
      setActiveTab('images');
    } finally {
      setIsTransferring(false);
    }
  };

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages, isChatLoading]);

  const handleSendChatMessage = async (e?: React.FormEvent, forceText?: string) => {
    if (e) e.preventDefault();
    const promptText = (forceText || chatInput).trim();
    if ((!promptText && !attachedImage) || isChatLoading) return;

    const currentImage = attachedImage;
    if (!forceText) setChatInput('');
    setAttachedImage(null);

    setIsChatLoading(true);

    let currentId = activeConversationId;
    if (!currentId) {
      currentId = 'conv_' + Date.now();
      setActiveConversationId(currentId);
    }

    try {
      setQuotaExceededMsg(null);
      // Validate responsible advisory quota before calling AI
      await assertHasQuota(profile.id || 'guest', Boolean(profile.isPremium), 'consult', profile.email || auth.currentUser?.email || '');

      // Add user message to history
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const effectiveText = promptText || (currentImage ? "Analiza esta foto adjunta de mi negocio y bríndame asesoría estratégica de marketing." : "");
      const updatedMessages = [
        ...chatMessages, 
        { 
          role: 'user' as const, 
          text: effectiveText,
          image: currentImage || undefined,
          timestamp: nowTime
        }
      ];
      setChatMessages(updatedMessages);
      saveActiveChat(currentId, updatedMessages);

      const currentChatBrand = activeDna.brandName || (activeConversationId ? savedConversations.find(c => c.id === activeConversationId)?.brandName : '') || (selectedBrandId ? activeBrand?.name : '');
      const brandCtx = currentChatBrand
        ? `MARCA EN ASESORÍA: ${currentChatBrand}.`
        : "El cliente está iniciando su asesoría. Aún no tiene marca confirmada.";

      const response = await chatWithAdvisor(
        effectiveText, 
        chatMessages, 
        brandCtx, 
        currentImage, 
        'advisor', 
        'logos', 
        currentChatBrand, 
        profile.credits, 
        Boolean(profile.roles?.includes('Administrador Principal')), 
        profile.activePlan
      );
      const safeResponse = response;
      const modelTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const finalMessages = [
        ...updatedMessages, 
        { 
          role: 'model' as const, 
          text: safeResponse,
          timestamp: modelTime
        }
      ];
      setChatMessages(finalMessages);
      saveActiveChat(currentId, finalMessages);

      // Extract brand intelligence and active commands
      const brandNameForDna = currentChatBrand || 'Mi Negocio';
      const intent = interpretBrandIntent({
        brandName: brandNameForDna,
        userWords: `${promptText} ${safeResponse}`,
        contextType: 'advisory',
        existingColors: activeBrand?.brandGuidelines ? [
          { hex: activeBrand.brandGuidelines.primaryColor, name: 'Primario' },
          { hex: activeBrand.brandGuidelines.secondaryColor, name: 'Secundario' }
        ] : undefined
      });

      saveBrandCreativeDna({
        brandId: activeBrand?.id,
        brandName: brandNameForDna,
        coreConcept: intent.symbolConcept,
        keySymbol: intent.symbolConcept,
        primaryColors: intent.colorPalette,
        styleAesthetic: 'SPE Modern Creative Direction',
        recentDirectives: [promptText.slice(0, 140)],
        updatedAt: Date.now()
      });

      // Record consumption on database
      await trackActionConsumption(profile.id, profile.isPremium, 'consult');

      // Sync local profile state to update dashboard progress bars
      const newCons = await getUserConsumption(profile.id, profile.isPremium);
      if (onUpdateProfile) {
        onUpdateProfile({
          ...profile,
          apiConsumption: newCons
        });
      }
    } catch (err: any) {
      console.error("Chat Error:", err);
      const rawErrorMsg = typeof err === 'string' ? err : String(err?.message || err || 'Error desconocido');
      const isQuota = typeof rawErrorMsg === 'string' && (rawErrorMsg.includes("QUOTA_EXHAUSTED") || rawErrorMsg.includes("CRÍTICO"));
      if (isQuota) {
        setQuotaExceededMsg(rawErrorMsg.replace('CONSULT_QUOTA_EXHAUSTED:', '').trim());
      }
      const errorMessages = [...chatMessages, { role: 'user' as const, text: promptText }, {
        role: 'model' as const,
        text: isQuota
          ? `🔒 **Cuota de Asesorías Alcanzada:** ${rawErrorMsg.replace('CONSULT_QUOTA_EXHAUSTED:', '').trim()}`
          : `⚠️ **Error de conexión:** No se pudo completar la respuesta (${rawErrorMsg}). Por favor reintenta.`
      }];
      setChatMessages(errorMessages);
      saveActiveChat(currentId, errorMessages);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleClearChat = () => {
    handleNewChat();
  };

  // ==========================================
  // COPY GENERATOR LOGIC
  // ==========================================
  const [copyTopic, setCopyTopic] = useState('');
  const [copyAngle, setCopyAngle] = useState<string>('direct_response');
  const [isGeneratingCopy, setIsGeneratingCopy] = useState(false);
  const [generatedCopy, setGeneratedCopy] = useState('');
  
  // Refinement states
  const [refineInput, setRefineInput] = useState('');
  const [isRefiningCopy, setIsRefiningCopy] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // Multimodal image upload & Studio Gallery Selection
  const [copyImage, setCopyImage] = useState<string | null>(null);
  const [copyImageLabel, setCopyImageLabel] = useState<string>('');
  const [showStudioGalleryModal, setShowStudioGalleryModal] = useState(false);
  const [studioRendersList, setStudioRendersList] = useState<Array<{ id: string; name: string; imageUrl: string; category?: string }>>([]);
  const [userSelectedNicheCategory, setUserSelectedNicheCategory] = useState<string | null>(null);
  const [isNicheSelectorOpen, setIsNicheSelectorOpen] = useState(false);

  // Load Studio Renders and Vault images on mount or project changes
  useEffect(() => {
    const list: Array<{ id: string; name: string; imageUrl: string; category?: string }> = [];
    try {
      const storedSession = localStorage.getItem('futura_session_gallery');
      if (storedSession) {
        const parsed = JSON.parse(storedSession);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (item.imageUrl || item.url) {
              list.push({
                id: item.id || `sess_${Math.random()}`,
                name: item.title || item.name || 'Diseño de Estudio Creativo',
                imageUrl: item.imageUrl || item.url,
                category: item.type === 'flyer' ? 'Flyer / Publicidad' : item.type === 'logo' ? 'Logotipo' : 'Estudio Creativo'
              });
            }
          }
        }
      }

      const storedVault = localStorage.getItem('futura_vault_renders');
      if (storedVault) {
        const parsedV = JSON.parse(storedVault);
        if (Array.isArray(parsedV)) {
          for (const item of parsedV) {
            if ((item.imageUrl || item.url) && !list.some(x => x.imageUrl === (item.imageUrl || item.url))) {
              list.push({
                id: item.id || `vault_${Math.random()}`,
                name: item.name || 'Bóveda de Diseños',
                imageUrl: item.imageUrl || item.url,
                category: 'Bóveda'
              });
            }
          }
        }
      }

      for (const p of projectsList) {
        if (p.logos && p.logos.length > 0) {
          for (let i = 0; i < p.logos.length; i++) {
            if (!list.some(x => x.imageUrl === p.logos[i])) {
              list.push({
                id: `logo_${p.id}_${i}`,
                name: `Logo ${p.name}`,
                imageUrl: p.logos[i],
                category: 'Logotipos'
              });
            }
          }
        }
      }
    } catch (e) {
      console.warn("Error loading studio renders for copywriter:", e);
    }
    setStudioRendersList(list);
  }, [projectsList]);

  const handleCopyImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      alert("La fotografía es demasiado pesada. Favor de subir una imagen menor a 4MB.");
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCopyImage(reader.result);
        setCopyImageLabel(file.name);
      }
    };
    reader.onerror = (err) => {
      console.error("FileReader error:", err);
    };
  };

  const handleSelectStudioRender = (renderItem: { name: string; imageUrl: string }) => {
    setCopyImage(renderItem.imageUrl);
    setCopyImageLabel(renderItem.name);
    setShowStudioGalleryModal(false);
    if (!copyTopic.trim()) {
      setCopyTopic(`Promoción y publicación especial para ${renderItem.name}`);
    }
  };

  const handleGenerateCopy = async () => {
    if (!copyTopic.trim() || isGeneratingCopy) return;
    setIsGeneratingCopy(true);
    setGeneratedCopy('');
    setRefineInput('');

    const brandName = activeBrand ? activeBrand.name : '';
    const brandDesc = activeBrand ? activeBrand.description : '';

    const presets = getProvenNichePresets(
      brandName || 'Mi Negocio',
      brandDesc || '',
      copyTopic,
      userSelectedNicheCategory
    );

    const angleTitles: Record<string, string> = {
      direct_response: 'Respuesta Directa (Dolor ➔ Solución Inmediata)',
      flash_offer: 'Oferta Flash / Promoción Comercial con Urgencia',
      authority_story: 'Autoridad, Prestigio & Storytelling de Élite',
      launch_vip: 'Lanzamiento VIP / Presentación Exclusiva de Producto',
      whatsapp_close: 'Conversión Directa y Cierre a WhatsApp'
    };

    const angleDesc = angleTitles[copyAngle] || copyAngle;

    try {
      setQuotaExceededMsg(null);
      // Validate responsible advisory quota before calling AI
      await assertHasQuota(profile.id || 'guest', Boolean(profile.isPremium), 'consult', profile.email || auth.currentUser?.email || '');

      const result = await generateSocialCopy({
        copyType: 'advertising',
        platform: 'Instagram, Facebook y Redes Sociales',
        tone: `${angleDesc} - Filosofía SPE (Results over Aesthetics)`,
        clientDetails: copyTopic.trim(),
        extraContext: `Marca: "${brandName || 'Tu Marca'}". Nicho: ${presets.nicheTitle}. Pautas: ${brandDesc || ''}.`,
        language: 'es',
        projectName: brandName || undefined,
        projectDescription: presets.category || undefined,
        imageUrl: copyImage || undefined
      });
      setGeneratedCopy(result);

      // Record consumption on database
      await trackActionConsumption(profile.id, profile.isPremium, 'consult');

      // Sync local profile state to update dashboard progress bars
      const newCons = await getUserConsumption(profile.id, profile.isPremium);
      if (onUpdateProfile) {
        onUpdateProfile({
          ...profile,
          apiConsumption: newCons
        });
      }
    } catch (err: any) {
      console.error("Copy generation error:", err);
      const rawMsg = String(err?.message || err || '');
      const isQuota = rawMsg.includes('QUOTA_EXHAUSTED') || rawMsg.includes('CRÍTICO');
      if (isQuota) setQuotaExceededMsg(rawMsg.replace('CONSULT_QUOTA_EXHAUSTED:', '').trim());
      setGeneratedCopy(isQuota
        ? `🔒 **Límite de Asesorías Alcanzado:** ${rawMsg.replace('CONSULT_QUOTA_EXHAUSTED:', '').trim()}`
        : `⚠️ **Error al generar copy:** ${rawMsg}`);
    } finally {
      setIsGeneratingCopy(false);
    }
  };

  const handleRefineCopy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refineInput.trim() || !generatedCopy || isRefiningCopy) return;
    setIsRefiningCopy(true);
    const instruction = refineInput.trim();
    setRefineInput('');

    try {
      setQuotaExceededMsg(null);
      // Validate responsible advisory quota before calling AI
      await assertHasQuota(profile.id || 'guest', Boolean(profile.isPremium), 'consult', profile.email || auth.currentUser?.email || '');

      const refined = await refineSocialCopy(generatedCopy, instruction);
      setGeneratedCopy(refined);

      // Record consumption on database
      await trackActionConsumption(profile.id, profile.isPremium, 'consult');

      // Sync local profile state to update dashboard progress bars
      const newCons = await getUserConsumption(profile.id, profile.isPremium);
      if (onUpdateProfile) {
        onUpdateProfile({
          ...profile,
          apiConsumption: newCons
        });
      }
    } catch (err: any) {
      console.error("Copy refinement error:", err);
      alert(err.message?.includes("CRÍTICO") 
        ? err.message 
        : "Hubo un error al refinar el copy: " + (err.message || err));
    } finally {
      setIsRefiningCopy(false);
    }
  };

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleTransferAdviceToCopy = (topicText: string) => {
    setCopyTopic(topicText);
    setActiveMode('copys');
  };

  const handleTransferCopyToStudio = (copyText: string) => {
    const brandName = activeBrand?.name || activeDna.brandName || 'Mi Negocio';
    const lines = copyText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const headline = lines.find(l => !l.startsWith('#') && l.length < 90) || lines[0] || 'Promoción Especial';
    const cleanHeadline = headline.replace(/[*_#«»"']/g, '').trim();
    const suggestedPrompt = `Flyer publicitario comercial de alto impacto para ${brandName}. Titular: "${cleanHeadline}". Estilo moderno, fotografía publicitaria internacional, 8K ultra realista.`;
    
    if (onNavigateToStudio && (selectedBrandId || activeBrand?.id)) {
      onNavigateToStudio('flyers', selectedBrandId || activeBrand?.id || '', undefined, undefined, suggestedPrompt);
    } else {
      setDashboardPrompt(suggestedPrompt);
      setActiveTab('images');
    }
  };

  const handleAskAdvisorAboutCopy = (copyText: string) => {
    const summary = copyText.slice(0, 300).replace(/[*_#]/g, '').trim();
    const brandName = activeBrand?.name || activeDna.brandName || 'mi negocio';
    const prompt = `He redactado este texto publicitario para ${brandName}:\n\n"${summary}"\n\n¿Qué recomendaciones estratégicas de marketing me das para optimizarlo, cómo me sugieres publicarlo en redes (Instagram/WhatsApp) y cuál sería la mejor llamada a la acción para cerrar ventas?`;
    setActiveMode('consultation');
    handleSendChatMessage(undefined, prompt);
  };

  const applyCopyPreset = (presetType: 'flash' | 'whatsapp' | 'launch' | 'combo' | 'story') => {
    const brandName = activeBrand?.name || activeDna.brandName || 'mi marca';
    const niche = activeDna.niche || activeBrand?.description || 'mi rubro comercial';
    switch (presetType) {
      case 'flash':
        setCopyAngle('flash_offer');
        setCopyTopic(`Promoción flash por tiempo limitado para ${brandName}: 20% de descuento en nuestros productos estrella de ${niche}. Válido solo este fin de semana o hasta agotar cupos.`);
        break;
      case 'whatsapp':
        setCopyAngle('whatsapp_close');
        setCopyTopic(`Campaña de ventas directa a WhatsApp para ${brandName}: solicita catálogo de precios y atención personalizada de inmediato.`);
        break;
      case 'launch':
        setCopyAngle('launch_vip');
        setCopyTopic(`Lanzamiento oficial de nueva colección/servicio para ${brandName} en el sector de ${niche}: beneficios exclusivos y reserva anticipada para los primeros clientes.`);
        break;
      case 'combo':
        setCopyAngle('direct_response');
        setCopyTopic(`Combo especial 2x1 para consentir a los clientes de ${brandName}: llévate nuestro pack estrella de ${niche} a precio de locura.`);
        break;
      case 'story':
        setCopyAngle('authority_story');
        setCopyTopic(`La historia, misión y propósito detrás de ${brandName}: por qué hacemos lo que hacemos y la calidad que nos diferencia en ${niche}.`);
        break;
    }
  };



  const handleRunSpePhaseLive = async (phase: SpePhaseDefinition) => {
    setActiveSpeStep(phase.step);
    setActiveMode('consultation');
    const brandName = activeDna.brandName || activeBrand?.name || '';
    const niche = activeDna.niche || activeBrand?.description || '';
    const livePrompt = phase.livePromptTemplate(brandName, niche);
    setCompletedSpePhases((prev) => (prev.includes(phase.step) ? prev : [...prev, phase.step]));
    await handleSendChatMessage(undefined, livePrompt);
  };

  return (
    <div className="flex flex-col h-full space-y-4 text-left">
      {/* Header Panel — Compacto cuando está embebido en el Hub Unificado */}
      <div className="hub-header-cq flex flex-col gap-3 p-4 sm:p-5 bg-white/[0.02] border border-white/10 rounded-2xl">
        {!embeddedInHub && (
          <div className="hub-header-main">
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-display font-bold text-white flex flex-wrap items-center gap-2">
                <Compass className="w-5 h-5 text-violet-400 shrink-0" />
                <span>HUB CENTRAL SPE · 5 FASES</span>
                <span className="text-[10px] font-mono bg-white/10 text-slate-300 px-2 py-0.5 rounded-full uppercase">
                  {isMaster ? 'MASTER' : activePlanKey}
                </span>
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <div className="px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/10 text-[10.5px] font-mono">
                <span className="text-slate-400 mr-1.5">Asesorías:</span>
                <span className="text-white font-bold">
                  {isMaster ? 'Ilimitadas' : `${dailyConsultsUsed}/${dailyConsultsLimit} · ${monthlyConsultsUsed}/${monthlyConsultsLimit}`}
                </span>
              </div>
              <div className="px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/10 text-[10.5px] font-mono">
                <span className="text-amber-300 mr-1">Tokens:</span>
                <span className="text-white font-bold">{isMaster ? '∞' : userTokens}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('pro')}
                className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 font-mono font-bold text-[10.5px] cursor-pointer"
              >
                Membresía
              </button>
            </div>
          </div>
        )}

        {/* Barra Interactiva: Las 5 Fases del SPE en Vivo */}
        <div className={cn("space-y-2.5", !embeddedInHub && "pt-3 border-t border-white/10")}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            <span className="text-slate-300 font-semibold">
              Fases SPE ({completedSpePhases.length}/5)
            </span>
            {embeddedInHub && (
              <div className="flex items-center gap-3 text-slate-400">
                <span>Asesorías: <strong className="text-white">{isMaster ? '∞' : `${dailyConsultsUsed}/${dailyConsultsLimit}`}</strong></span>
                <span>Tokens: <strong className="text-amber-300">{isMaster ? '∞' : userTokens}</strong></span>
              </div>
            )}
          </div>
          <div className="hub-phases-grid">
            {SPE_FIVE_PHASES.map((phase) => {
              const isCurrent = activeSpeStep === phase.step;
              const isDone = completedSpePhases.includes(phase.step);
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => handleRunSpePhaseLive(phase)}
                  disabled={isChatLoading}
                  className={cn(
                    'p-2.5 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-50',
                    isCurrent
                      ? 'bg-violet-600/25 border-violet-400 text-white shadow-lg shadow-violet-600/20'
                      : isDone
                        ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-100'
                        : 'bg-black/40 border-white/10 text-slate-300 hover:border-violet-400/40 hover:bg-white/[0.04]'
                  )}
                >
                  <div className="flex items-center justify-between gap-1 text-[10px] font-mono font-bold">
                    <span className="text-violet-300">FASE {phase.step}</span>
                    <span className="text-[9px] text-slate-400">{isDone ? '✓' : phase.actionType === 'image' ? '1 Token' : 'Asesoría'}</span>
                  </div>
                  <div className="text-xs font-bold text-white mt-0.5 truncate">{phase.name}</div>
                  <div className="text-[10px] text-slate-400 truncate">{phase.shortLabel}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Alerta de Cuota Responsable Agotada -> Conversión Directa a Membresía */}
        {quotaExceededMsg && (
          <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-400/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-100">
                <strong className="block text-white">Límite de Asesorías Alcanzado</strong>
                <span>{quotaExceededMsg}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('pro')}
                className="px-3.5 py-2 rounded-xl bg-amber-400 text-black font-black text-xs uppercase cursor-pointer"
              >
                Activar Membresía
              </button>
              <a
                href={buildPublicWhatsappUrl('Hola FUTURA 👋 Alcanzé mi límite de asesorías en el Hub y quiero activar una membresía.')}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl bg-white/10 text-white text-xs font-mono"
              >
                WhatsApp
              </a>
            </div>
          </div>
        )}

        {/* Segmented Control — Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-white/5">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-black/60 rounded-xl border border-white/10 w-full sm:w-fit">
            <button
              type="button"
              onClick={() => setActiveMode('consultation')}
              className={cn(
                "flex-1 sm:flex-initial justify-center px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer",
                activeMode === 'consultation'
                  ? "bg-violet-600/30 text-violet-200 border border-violet-400/50 shadow-md shadow-violet-600/20"
                  : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
              )}
            >
              <Compass className="w-3.5 h-3.5 text-violet-400 shrink-0" />
              <span>🧭 1. Asesoría Estratégica</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('copys')}
              className={cn(
                "flex-1 sm:flex-initial justify-center px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer",
                activeMode === 'copys'
                  ? "bg-fuchsia-600/30 text-fuchsia-200 border border-fuchsia-400/50 shadow-md shadow-fuchsia-600/20"
                  : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
              )}
            >
              <FileText className="w-3.5 h-3.5 text-fuchsia-400 shrink-0" />
              <span>✍️ 2. Redactor & Copys</span>
            </button>
          </div>

          <div className="hidden md:flex items-center gap-2 text-[11px] font-mono text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span>Flujo integrado: transfiere ideas de la asesoría al redactor en 1 clic</span>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 min-h-0">
          {activeMode === 'consultation' ? (
            <div
              key="chat-container-layout"
              className="flex flex-col md:flex-row min-h-[580px] lg:min-h-[660px] bg-surface-900/20 border border-white/5 rounded-2xl overflow-hidden animate-fade-in"
            >
              {/* Left Sidebar: Saved Conversations */}
              <div className="w-full md:w-64 bg-[#070707]/95 border-b md:border-b-0 md:border-r border-white/5 flex flex-col min-h-0 shrink-0">
                <div className="p-4 border-b border-white/5 flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">Historial de Marcas</span>
                  <button
                    type="button"
                    onClick={handleNewChat}
                    className="text-xs font-mono font-bold bg-violet-600/15 text-violet-300 border border-violet-500/25 px-2.5 py-1.5 rounded-xl hover:bg-violet-600/30 cursor-pointer active:scale-95 transition-all flex items-center gap-1.5"
                    title="Iniciar consultoría para otra marca o proyecto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Nueva Marca</span>
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-thin">
                  {savedConversations.length === 0 ? (
                    <div className="text-center py-8 px-2 text-xs text-slate-500 font-mono italic">
                      Sin consultas guardadas
                    </div>
                  ) : (
                    savedConversations.map((conv: any) => (
                      <div
                        key={conv.id}
                        className={cn(
                          "w-full flex items-center justify-between p-2.5 rounded-xl group transition-all text-left border cursor-pointer",
                          activeConversationId === conv.id
                            ? "bg-violet-600/20 border-violet-500/40 text-white font-medium shadow-sm"
                            : "bg-transparent border-transparent hover:bg-white/5 text-slate-400 hover:text-slate-200"
                        )}
                        onClick={() => handleLoadConversation(conv)}
                      >
                        <div className="flex items-center gap-2 truncate min-w-0 pr-1">
                          <Building2 className={cn("w-4 h-4 shrink-0", conv.isComplete || conv.dna?.isComplete ? "text-violet-400" : "text-slate-500")} />
                          <div className="truncate min-w-0">
                            <span className="text-xs truncate block font-bold text-white leading-tight">
                              {conv.brandName || conv.title}
                            </span>
                            {(conv.isComplete || conv.dna?.isComplete) && (
                              <span className="text-[9.5px] font-mono text-violet-300 block truncate font-bold">
                                ✓ Parámetros listos
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteConversation(conv.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 hover:text-red-400 p-1 rounded transition-opacity cursor-pointer shrink-0"
                          title="Eliminar consulta"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Right Side: Chat Panel */}
              <div className="flex-1 flex flex-col min-w-0 min-h-[580px] lg:min-h-[660px] bg-transparent">
                {/* Brand Consultation Header */}
                <div className="px-4 py-3 bg-[#0a0c10] border-b border-white/5 flex items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-violet-500/20 border border-violet-500/30 flex items-center justify-center text-violet-400 shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono text-slate-400 uppercase block leading-none">
                        Marca en Asesoría:
                      </span>
                      <strong className="text-xs font-mono font-bold text-white truncate block mt-0.5">
                        {activeDna.brandName || (activeConversationId ? savedConversations.find(c => c.id === activeConversationId)?.brandName : '') || (selectedBrandId ? activeBrand?.name : '') || 'Definiendo Marca...'}
                      </strong>
                    </div>
                    {activeDna.isComplete && (
                      <span className="px-2 py-0.5 rounded-md bg-violet-500/20 text-violet-300 font-mono text-[9.5px] font-bold border border-violet-500/30 shrink-0">
                        ✓ Estrategia Lista
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowFichaEditor((v) => !v)}
                      className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-mono text-slate-200 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer"
                      title="Llenar o corregir la Ficha de Marca manualmente"
                    >
                      <FileText className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{showFichaEditor ? 'Cerrar Ficha' : 'Ficha de Marca'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleNewChat}
                      className="px-3 py-1.5 rounded-xl bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/20 text-[11px] font-mono text-violet-300 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                      title="Iniciar una nueva conversación para asesorar otra marca"
                    >
                      <Plus className="w-3.5 h-3.5 text-violet-400" />
                      <span>+ Consultar otra marca</span>
                    </button>
                  </div>
                </div>

                {showFichaEditor && (
                  <div className="px-6 py-4 bg-black/50 border-b border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold text-cyan-300 uppercase tracking-wider">
                        Ficha de Marca Directa (Sin Alucinaciones)
                      </span>
                      {fichaSavedMsg && (
                        <span className="text-[11px] font-mono text-emerald-400">✓ Ficha guardada</span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={manualFicha.brandName}
                        onChange={(e) => setManualFicha((p) => ({ ...p, brandName: e.target.value }))}
                        placeholder="Nombre comercial de tu marca (ej: Café Sol)"
                        className="rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                      <input
                        type="text"
                        value={manualFicha.niche}
                        onChange={(e) => setManualFicha((p) => ({ ...p, niche: e.target.value }))}
                        placeholder="Rubro / Nicho (ej: Cafetería, Odontología)"
                        className="rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                      <input
                        type="text"
                        value={manualFicha.targetAudience}
                        onChange={(e) => setManualFicha((p) => ({ ...p, targetAudience: e.target.value }))}
                        placeholder="Cliente ideal (ej: Empresas y familias en Caracas)"
                        className="rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                      <input
                        type="text"
                        value={manualFicha.valueProposition}
                        onChange={(e) => setManualFicha((p) => ({ ...p, valueProposition: e.target.value }))}
                        placeholder="Propuesta diferencial (ej: Entrega el mismo día)"
                        className="rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400">
                        Estos datos tienen prioridad sobre la detección automática y te permiten producir directo en 1 clic.
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            try {
                              localStorage.setItem('futura_manual_brand_ficha', JSON.stringify(manualFicha));
                              if (manualFicha.brandName || manualFicha.niche) {
                                localStorage.setItem(
                                  'futura_active_advisory_context',
                                  `Marca: ${manualFicha.brandName || 'Sin definir'} | Nicho: ${manualFicha.niche || 'General'} | Cliente Ideal: ${manualFicha.targetAudience || 'General'} | Propuesta: ${manualFicha.valueProposition || 'Diferencial'}`
                                );
                              }
                            } catch {}
                            setFichaSavedMsg(true);
                            setTimeout(() => setFichaSavedMsg(false), 2500);
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs cursor-pointer"
                        >
                          Guardar Ficha
                        </button>
                        {onNavigateToStudio && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                const bName = manualFicha.brandName.trim() || activeDna.brandName || 'Mi Marca';
                                const nName = manualFicha.niche.trim() || activeDna.niche || 'Comercio y Servicios';
                                onNavigateToStudio('logos', activeBrand?.id || '', undefined, undefined, `Logotipo corporativo profesional para ${bName}. Rubro: ${nName}. ${manualFicha.valueProposition ? `Diferencial: ${manualFicha.valueProposition}.` : ''}`);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs cursor-pointer"
                            >
                              🎨 Producir Logos
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const bName = manualFicha.brandName.trim() || activeDna.brandName || 'Mi Marca';
                                const nName = manualFicha.niche.trim() || activeDna.niche || 'Comercio y Servicios';
                                onNavigateToStudio('flyers', activeBrand?.id || '', undefined, { brandName: bName, niche: nName }, `Flyer publicitario comercial para ${bName}. Rubro: ${nName}. ${manualFicha.valueProposition || ''}`);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold text-xs cursor-pointer"
                            >
                              📣 Producir Flyer
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const bName = manualFicha.brandName.trim() || activeDna.brandName || 'Mi Marca';
                                const nName = manualFicha.niche.trim() || activeDna.niche || 'Comercio y Servicios';
                                onNavigateToStudio('products', activeBrand?.id || '', undefined, undefined, `Mockup comercial 3D para ${bName} (${nName}).`);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs cursor-pointer"
                            >
                              📦 Mockup 3D
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Chat messages */}
                <div 
                  ref={chatContainerRef}
                  translate="no"
                  className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin text-xs sm:text-sm py-4 notranslate"
                >
                  <div className="space-y-4 flex flex-col w-full min-h-0">
                    {chatMessages.map((msg, idx) => (
                      <div 
                        key={`msg-${idx}-${msg.role}`}
                        translate="no"
                        className={cn(
                          "w-full flex flex-col notranslate group/msg",
                          msg.role === 'user' ? "items-end" : "items-start"
                        )}
                      >
                        {/* Bubble Container */}
                        <div
                          className={cn(
                            "rounded-2xl transition-all text-left text-xs sm:text-sm font-sans relative shadow-lg",
                            msg.role === 'user'
                              ? "max-w-[85%] sm:max-w-[78%] p-4 bg-gradient-to-br from-violet-600/25 to-purple-800/20 border border-violet-500/35 text-white rounded-tr-sm shadow-violet-950/20"
                              : "max-w-[95%] sm:max-w-[88%] p-4 sm:p-5 bg-[#0d111a]/95 border border-white/10 text-slate-200 rounded-tl-sm backdrop-blur-md shadow-black/50"
                          )}
                        >
                          {/* Message Header */}
                          <div className={cn(
                            "flex items-center gap-2 mb-2.5 pb-2 border-b",
                            msg.role === 'user' 
                              ? "justify-end border-violet-400/20" 
                              : "justify-between border-white/5"
                          )}>
                            {msg.role === 'user' ? (
                              <div className="flex items-center gap-2">
                                {msg.timestamp && (
                                  <span className="text-[10px] font-mono text-violet-300/60">
                                    {msg.timestamp}
                                  </span>
                                )}
                                <span className="text-[11px] font-mono font-semibold text-violet-200">
                                  Tú
                                </span>
                                <div className="w-5 h-5 rounded-full bg-violet-500/30 border border-violet-400/40 flex items-center justify-center text-violet-300">
                                  <User className="w-3 h-3" />
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 p-[1px] shadow-sm">
                                    <div className="w-full h-full bg-[#0a0c10] rounded-[7px] flex items-center justify-center">
                                      <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[11px] font-mono font-bold text-white tracking-wide">
                                      FUTURA
                                    </span>
                                    <span className="px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 font-mono text-[9px] uppercase tracking-wider border border-violet-500/30">
                                      Asesora Estratégica
                                    </span>
                                    {msg.timestamp && (
                                      <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">
                                        • {msg.timestamp}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleCopyMessageText(msg.text, idx)}
                                  className="flex items-center gap-1 px-2 py-1 rounded-md bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-[11px] font-mono border border-white/10 transition-all cursor-pointer shadow-sm"
                                  title="Copiar texto de esta respuesta"
                                >
                                  {copiedMsgIdx === idx ? (
                                    <>
                                      <Check className="w-3 h-3 text-emerald-400" />
                                      <span className="text-emerald-400 font-bold text-[10px]">Copiado</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" />
                                      <span className="text-[10px] hidden sm:inline">Copiar</span>
                                    </>
                                  )}
                                </button>
                              </>
                            )}
                          </div>

                          {/* Attached image if any */}
                          {msg.image && (
                            <div className="mb-3 rounded-xl overflow-hidden border border-white/10 bg-black/50 max-w-xs">
                              <img src={msg.image} alt="Adjunto" className="w-full h-auto max-h-56 object-cover" />
                            </div>
                          )}

                          {/* Message Body */}
                          {renderFormattedChatMessage(msg.text)}


                        </div>
                      </div>
                    ))}
                  </div>

                  {/* TARJETA ESTRATÉGICA FINAL — DIRECTO DESDE EL CHAT DE ASESORÍA */}
                  {activeDna.isComplete && activeDna.brandName && (
                    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-[#180e2e] via-[#100a20] to-[#07050e] border-2 border-violet-500/50 shadow-[0_0_35px_rgba(139,92,246,0.25)] space-y-3.5 animate-fadeIn text-left mt-3">
                      <div className="flex items-center justify-between border-b border-violet-500/20 pb-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-violet-500/20 border border-violet-500/50 flex items-center justify-center text-violet-400 shrink-0 shadow-sm">
                            <Sparkles className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-violet-300 block">
                              ESTRATEGIA DEFINIDA Y PARÁMETROS CONFIRMADOS
                            </span>
                            <span className="text-sm text-white font-bold truncate block">
                              {activeDna.brandName}
                            </span>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-md bg-violet-500/20 text-violet-300 font-mono text-[10px] font-black border border-violet-500/40 shrink-0 animate-pulse">
                          PARÁMETROS LISTOS
                        </span>
                      </div>

                      {/* Resumen Visual de los Parámetros Acordados */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono bg-black/50 p-3 rounded-xl border border-white/10">
                        <div>
                          <span className="text-[10px] text-slate-500 block">RUBRO / NICHO:</span>
                          <strong className="text-white truncate block">{activeDna.niche}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">CLIENTE IDEAL:</span>
                          <strong className="text-white truncate block">{activeDna.targetAudience}</strong>
                        </div>
                        {activeDna.valueProposition && (
                          <div className="sm:col-span-2">
                            <span className="text-[10px] text-slate-500 block">PROPUESTA DE VALOR:</span>
                            <p className="text-slate-300 text-[11px] leading-snug line-clamp-2">{activeDna.valueProposition}</p>
                          </div>
                        )}
                        {activeDna.palette && activeDna.palette.length > 0 && (
                          <div className="sm:col-span-2 pt-1 border-t border-white/5">
                            <span className="text-[10px] text-slate-500 block mb-1">PALETA ESTRATÉGICA DEFINIDA:</span>
                            <div className="flex flex-wrap gap-1.5">
                              {activeDna.palette.map((c, ci) => (
                                <span key={ci} className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] text-slate-200">
                                  <span className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: c.hex }} />
                                  {c.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* BOTONES PRINCIPALES: ESTUDIO Y REDACTOR DE COPYS */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleTransferDnaToStudioAndProduce(activeDna)}
                          disabled={isTransferring}
                          className="py-3.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(139,92,246,0.35)] hover:scale-[1.01] active:scale-[0.99] cursor-pointer disabled:opacity-50"
                        >
                          {isTransferring ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin text-white" />
                              <span>TRASPASANDO AL ESTUDIO...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4 text-cyan-300" />
                              <span>🚀 PRODUCIR 4 LOGOTIPOS</span>
                              <ArrowRight className="w-4 h-4 text-white" />
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCopyTopic(`Campaña para ${activeDna.brandName}. Rubro: ${activeDna.niche}. Propuesta de valor: ${activeDna.valueProposition}. Público: ${activeDna.targetAudience}`);
                            setActiveMode('copys');
                          }}
                          className="py-3.5 px-4 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 hover:to-purple-500 text-white font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(217,70,239,0.3)] hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                        >
                          <FileText className="w-4 h-4 text-fuchsia-200" />
                          <span>✍️ REDACTAR COPYS COMERCIALES</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setChatInput("Quiero ajustar y profundizar más en la propuesta antes de pasar al estudio creativo.");
                        }}
                        className="w-full py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-mono text-xs flex items-center justify-center gap-2 border border-white/10 transition-all cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-violet-400" />
                        <span>💬 Continuar conversando con FUTURA (Ajustar más detalles de mi negocio)</span>
                      </button>
                      <p className="text-[10px] text-slate-400 text-center font-mono">
                        ⚡ Parámetros guardados y sincronizados. Puedes pasar a redactar textos comerciales o diseñar piezas en el Estudio Creativo.
                      </p>
                    </div>
                  )}

                  <div className={cn(
                    "w-full flex justify-start transition-all duration-300 overflow-hidden",
                    isChatLoading ? "opacity-100 h-auto py-2" : "opacity-0 h-0 pointer-events-none"
                  )}>
                    <div className="bg-white/5 border border-violet-500/20 text-slate-400 mr-auto rounded-tl-none p-4 rounded-2xl max-w-[70%] flex items-center gap-3 animate-pulse">
                      <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
                      <span className="text-xs text-violet-300 uppercase tracking-[0.2em] font-bold">FUTURA está analizando...</span>
                    </div>
                  </div>
                </div>

                {/* Chat Input panel */}
                <div className="p-4 bg-[#070707] border-t border-white/5 space-y-2.5">


                  {/* Vista previa de foto adjunta si existe */}
                  {attachedImage && (
                    <div className="flex items-center gap-2.5 p-2 bg-white/5 border border-violet-500/30 rounded-xl w-fit animate-fadeIn">
                      <div className="w-12 h-12 rounded-lg overflow-hidden border border-white/10 bg-black shrink-0 relative">
                        <img src={attachedImage} alt="Vista previa" className="w-full h-full object-cover" />
                      </div>
                      <div className="text-left pr-2">
                        <span className="text-[11px] font-mono text-white font-bold block">Foto o Boceto Adjunto</span>
                        <span className="text-[10px] text-slate-400 block">Gemini Vision analizará esta imagen</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAttachedImage(null)}
                        className="p-1.5 hover:bg-white/10 text-slate-400 hover:text-red-400 rounded-lg transition-colors cursor-pointer"
                        title="Quitar foto"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Pills de Inicio Rápido y Acompañamiento Estratégico */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-left">
                    <button
                      type="button"
                      onClick={() => handleSendChatMessage(undefined, "¡Hola! Vengo a solicitar mi muestra de diseño de cortesía para mi negocio. ¿Cómo empezamos?")}
                      className="px-2.5 py-1 rounded-full bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 text-violet-300 text-[10.5px] font-mono font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1 active:scale-95"
                    >
                      <span>🎁 Muestra Gratis</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendChatMessage(undefined, "Quiero definir la identidad y estrategia comercial para mi negocio.")}
                      className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-[10.5px] font-mono whitespace-nowrap transition-all cursor-pointer flex items-center gap-1 active:scale-95"
                    >
                      <span>💡 Estrategia de Marca</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendChatMessage(undefined, "Quiero redactar copys persuasivos de alta conversión para mis redes.")}
                      className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-[10.5px] font-mono whitespace-nowrap transition-all cursor-pointer flex items-center gap-1 active:scale-95"
                    >
                      <span>✍️ Redactar Copys</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendChatMessage(undefined, "Quiero conocer los planes y membresías disponibles para escalar mi negocio.")}
                      className="px-2.5 py-1 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[10.5px] font-mono font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1 active:scale-95"
                    >
                      <span>👑 Ver Membresías</span>
                    </button>
                  </div>

                  <form onSubmit={handleSendChatMessage} className="flex gap-2 items-center">
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title="Subir foto de producto, boceto, flyer o local para que FUTURA la analice"
                      className={cn(
                        "p-3 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 border",
                        attachedImage 
                          ? "bg-brand-primary/20 border-brand-primary text-brand-primary shadow-sm"
                          : "bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white"
                      )}
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleClearChat}
                      title="Reiniciar chat"
                      className="p-3 bg-white/5 hover:bg-white/10 text-slate-400 rounded-xl transition-all cursor-pointer shrink-0 border border-white/10"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                    <input
                      type="text"
                      placeholder={activeDna.brandName ? `Pregunta a FUTURA sobre ${activeDna.brandName} o sube una foto...` : "Escribe tu consulta o sube una foto de tu producto/negocio..."}
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="flex-1 bg-[#0d0d0d] border border-white/10 rounded-xl px-4 py-3.5 text-xs sm:text-sm text-white outline-none focus:border-brand-primary/40 transition-colors placeholder:text-slate-500"
                    />
                    <button
                      type="submit"
                      disabled={(!chatInput.trim() && !attachedImage) || isChatLoading}
                      className="px-5 py-3.5 bg-brand-primary hover:bg-brand-primary/90 disabled:opacity-40 text-white rounded-xl transition-all font-bold flex items-center justify-center gap-1.5 cursor-pointer text-xs sm:text-sm shadow-lg shadow-brand-primary/20 shrink-0"
                    >
                      {isChatLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <span>Consultar</span>
                          <Send className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Strategic Sync Bar between Consultation & Copywriter */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-violet-950/20 border border-violet-500/25 rounded-2xl text-xs font-mono backdrop-blur-sm">
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-violet-500/20 border border-violet-500/40 flex items-center justify-center text-violet-400">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-slate-300">
                    Marca activa: <strong className="text-white font-bold">{activeBrand?.name || activeDna.brandName || 'Mi Negocio'}</strong>
                    {(activeDna.niche || activeBrand?.description) && (
                      <span className="text-violet-300/80 hidden sm:inline"> · {activeDna.niche || activeBrand?.description}</span>
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveMode('consultation')}
                  className="px-3 py-1.5 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 text-violet-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5 text-[11px]"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>🧭 Abrir Asesoría de Negocios</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Settings Panel (2 cols) */}
                <div className="lg:col-span-2 space-y-4 p-6 bg-surface-900/20 border border-white/5 rounded-2xl text-left">
                  <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-300 border-b border-white/5 pb-2">
                    1. Configura tu anuncio
                  </h3>

                  {/* Brand Selector */}
                  {projectsList && projectsList.length > 0 && (
                    <div className="space-y-1.5 pb-2 border-b border-white/5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                          <Building2 className="w-3.5 h-3.5 text-violet-400" />
                          <span>Marca del Anuncio:</span>
                        </label>
                        {activeBrand && (
                          <span className="text-[10px] font-mono text-violet-300 bg-violet-500/15 px-2 py-0.5 rounded-full border border-violet-500/30 font-bold">
                            {activeBrand.name}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {projectsList.map((brand) => {
                          const isSelected = selectedBrandId === brand.id;
                          const brandLogo = brand.logos && brand.logos.length > 0 ? brand.logos[0] : null;

                          return (
                            <button
                              key={brand.id}
                              type="button"
                              onClick={() => setSelectedBrandId(brand.id)}
                              className={cn(
                                "p-2 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 group relative overflow-hidden",
                                isSelected
                                  ? "bg-violet-600/20 border-violet-400 shadow-sm"
                                  : "bg-black/30 border-white/10 hover:border-white/20 hover:bg-black/40"
                              )}
                            >
                              {brandLogo ? (
                                <img
                                  src={brandLogo}
                                  alt={brand.name}
                                  className="w-6 h-6 rounded-md object-contain bg-black/40 border border-white/10 p-0.5 shrink-0"
                                />
                              ) : (
                                <div className="w-6 h-6 rounded-md bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                  <Sparkles className="w-3 h-3 text-slate-500 group-hover:text-violet-400 transition-colors" />
                                </div>
                              )}

                              <div className="min-w-0 flex-1">
                                <p className={cn(
                                  "text-[11px] font-mono font-bold truncate",
                                  isSelected ? "text-white" : "text-slate-300 group-hover:text-white"
                                )}>
                                  {brand.name}
                                </p>
                              </div>

                              {isSelected && (
                                <div className="w-1.5 h-1.5 rounded-full bg-violet-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  
                  {/* Topic / Offer Input */}
                  {(() => {
                    const presets = getProvenNichePresets(activeBrand?.name || 'Mi Negocio', activeBrand?.description || '', copyTopic, userSelectedNicheCategory);
                    const quickHooks = generateCompellingCopyOptions(copyTopic || presets.nicheTitle, activeBrand?.name || 'Mi Negocio', userSelectedNicheCategory);

                    return (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between relative">
                          <label className="text-xs font-mono text-slate-400 font-bold">¿Qué deseas anunciar o comunicar?</label>
                          {/* Auto-detected Niche Badge & 1-Click Selector */}
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => setIsNicheSelectorOpen(!isNicheSelectorOpen)}
                              className="text-[10px] font-mono text-violet-300 bg-violet-500/15 border border-violet-500/30 hover:bg-violet-500/25 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                            >
                              <span>{presets.icon}</span>
                              <span>{presets.nicheTitle}</span>
                              <span className="text-[8px] opacity-75">▾</span>
                            </button>

                            {isNicheSelectorOpen && (
                              <div className="absolute top-6 right-0 z-50 w-72 max-h-56 overflow-y-auto bg-[#07090e] border border-violet-500/50 rounded-xl shadow-2xl p-1.5 space-y-1 animate-fadeIn">
                                <div className="px-2 py-1 text-[10px] font-mono text-slate-400 font-bold border-b border-white/10 flex justify-between items-center">
                                  <span>Elegir Nicho Comercial:</span>
                                  <button type="button" onClick={() => setIsNicheSelectorOpen(false)} className="text-white hover:text-red-400 font-bold">✕</button>
                                </div>
                                {TOP_NICHE_SELECTOR_OPTIONS.map(n => (
                                  <button
                                    key={n.id}
                                    type="button"
                                    onClick={() => {
                                      setUserSelectedNicheCategory(n.id);
                                      setIsNicheSelectorOpen(false);
                                    }}
                                    className={cn(
                                      "w-full px-2 py-1 rounded-lg text-left text-xs font-mono flex items-center gap-2 transition-all cursor-pointer",
                                      (userSelectedNicheCategory === n.id || (!userSelectedNicheCategory && presets.category === n.id))
                                        ? "bg-violet-500 text-white font-black"
                                        : "hover:bg-white/10 text-slate-200"
                                    )}
                                  >
                                    <span>{n.icon}</span>
                                    <span className="truncate">{n.label}</span>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Plantillas 1-Clic para Redacción Instantánea */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono text-slate-400 font-bold flex items-center gap-1">
                            <Zap className="w-3 h-3 text-fuchsia-400" />
                            <span>Plantillas rápidas (1 clic para auto-rellenar):</span>
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => applyCopyPreset('flash')}
                              className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-fuchsia-600/20 border border-white/10 hover:border-fuchsia-500/40 text-[10.5px] font-mono text-slate-300 hover:text-fuchsia-200 transition-all cursor-pointer"
                            >
                              ⚡ Oferta Flash
                            </button>
                            <button
                              type="button"
                              onClick={() => applyCopyPreset('whatsapp')}
                              className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-fuchsia-600/20 border border-white/10 hover:border-fuchsia-500/40 text-[10.5px] font-mono text-slate-300 hover:text-fuchsia-200 transition-all cursor-pointer"
                            >
                              💬 Cierre WhatsApp
                            </button>
                            <button
                              type="button"
                              onClick={() => applyCopyPreset('launch')}
                              className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-fuchsia-600/20 border border-white/10 hover:border-fuchsia-500/40 text-[10.5px] font-mono text-slate-300 hover:text-fuchsia-200 transition-all cursor-pointer"
                            >
                              🚀 Lanzamiento
                            </button>
                            <button
                              type="button"
                              onClick={() => applyCopyPreset('combo')}
                              className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-fuchsia-600/20 border border-white/10 hover:border-fuchsia-500/40 text-[10.5px] font-mono text-slate-300 hover:text-fuchsia-200 transition-all cursor-pointer"
                            >
                              🛍️ Combo 2x1
                            </button>
                            <button
                              type="button"
                              onClick={() => applyCopyPreset('story')}
                              className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-fuchsia-600/20 border border-white/10 hover:border-fuchsia-500/40 text-[10.5px] font-mono text-slate-300 hover:text-fuchsia-200 transition-all cursor-pointer"
                            >
                              👑 Historia
                            </button>
                          </div>
                        </div>

                        <textarea
                          rows={3}
                          placeholder={`Ejemplo: Lanzamiento o promoción especial para ${presets.nicheTitle}...`}
                          value={copyTopic}
                          onChange={(e) => setCopyTopic(e.target.value)}
                          className="w-full bg-[#090909] border border-white/10 rounded-xl p-3.5 text-xs sm:text-sm text-white outline-none focus:border-violet-500/50 transition-colors resize-none leading-relaxed"
                        />

                        {/* GANCHOS PUBLICITARIOS RECOMENDADOS (1 Clic) */}
                        {quickHooks && quickHooks.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-[10px] font-mono text-slate-400 font-bold flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-violet-400" />
                              <span>Ganchos recomendados para tu nicho (1 Clic para usar):</span>
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {quickHooks.slice(0, 3).map(hook => (
                                <button
                                  key={hook.id}
                                  type="button"
                                  onClick={() => setCopyTopic(`${hook.headline}. ${hook.subtext}`)}
                                  className="text-[10.5px] font-mono px-2 py-1 rounded-lg bg-black/60 border border-white/10 hover:border-violet-500/50 text-slate-300 hover:text-white transition-all text-left flex items-center gap-1 cursor-pointer"
                                >
                                  <span className="text-violet-400 font-bold">↵</span>
                                  <span className="font-semibold">{hook.headline}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Ángulo Estratégico de Redacción */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-violet-400" />
                      <span>Ángulo & Enfoque Publicitario:</span>
                    </label>
                    <select
                      value={copyAngle}
                      onChange={(e) => setCopyAngle(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-violet-500 cursor-pointer font-sans"
                    >
                      <option value="direct_response">🎯 Respuesta Directa (Dolor ➔ Solución Inmediata)</option>
                      <option value="flash_offer">⚡ Oferta Flash / Promoción Comercial con Urgencia</option>
                      <option value="authority_story">👑 Autoridad, Prestigio & Storytelling de Élite</option>
                      <option value="launch_vip">🚀 Lanzamiento VIP / Presentación Exclusiva</option>
                      <option value="whatsapp_close">💬 Conversión Directa y Cierre a WhatsApp</option>
                    </select>
                  </div>

                  {/* Imagen del Copy (Fotografía de Apoyo o Render de Estudio) */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5 text-violet-400" />
                        <span>Fotografía o Render de Apoyo:</span>
                      </label>
                      {copyImage && (
                        <button 
                          type="button" 
                          onClick={() => {
                            setCopyImage(null);
                            setCopyImageLabel('');
                          }} 
                          className="text-[10px] font-bold text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                        >
                          ELIMINAR
                        </button>
                      )}
                    </div>
                    
                    {copyImage ? (
                      <div className="relative rounded-xl border border-violet-500/30 overflow-hidden bg-black/60 p-2 flex items-center gap-3">
                        <img src={copyImage} alt="Preview" className="w-14 h-14 rounded-lg object-contain bg-black/40 border border-white/10 shrink-0" />
                        <div className="min-w-0 flex-1 text-left">
                          <span className="text-[9px] font-mono font-bold text-violet-300 uppercase tracking-widest block">
                            ✓ FOTO O RENDER CARGADO
                          </span>
                          <p className="text-xs text-white truncate font-medium">{copyImageLabel || "Imagen para análisis de IA"}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowStudioGalleryModal(true)}
                          className="px-2.5 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-lg text-[10px] font-mono cursor-pointer shrink-0"
                        >
                          Cambiar
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <label className="flex items-center justify-center gap-1.5 p-3 border border-dashed border-white/10 hover:border-violet-500/40 bg-white/[0.01] hover:bg-violet-500/[0.02] rounded-xl cursor-pointer text-[11px] text-slate-400 hover:text-white transition-all select-none text-center font-mono">
                          <FolderOpen className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                          <span className="truncate">Subir Archivo</span>
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleCopyImageChange} 
                            className="hidden" 
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => setShowStudioGalleryModal(true)}
                          className="flex items-center justify-center gap-1.5 p-3 border border-violet-500/25 hover:border-violet-500 bg-violet-600/10 hover:bg-violet-600/20 text-violet-300 rounded-xl cursor-pointer text-[11px] font-mono font-bold transition-all text-center"
                        >
                          <Sparkles className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">Del Estudio ({studioRendersList.length})</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Submit button */}
                  <button
                    type="button"
                    onClick={handleGenerateCopy}
                    disabled={!copyTopic.trim() || isGeneratingCopy}
                    className="w-full py-3.5 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-40 text-white rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer transition-all mt-4 text-xs sm:text-sm shadow-lg shadow-violet-600/25 hover:scale-[1.01] active:scale-[0.99]"
                  >
                    {isGeneratingCopy ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Redactando con Inteligencia...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Generar Texto Publicitario</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Output Panel (3 cols) */}
                <div className="lg:col-span-3 flex flex-col min-h-[520px] lg:min-h-[600px] p-6 bg-surface-900/20 border border-white/5 rounded-2xl text-left">
                  <div className="flex flex-wrap items-center justify-between border-b border-white/5 pb-2 mb-4 gap-2">
                    <h3 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-300">
                      2. Texto Generado
                    </h3>

                    {generatedCopy && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyToClipboard(generatedCopy)}
                          className="text-xs font-mono flex items-center gap-1.5 text-violet-300 hover:text-white transition-colors cursor-pointer bg-violet-600/15 hover:bg-violet-600/25 px-3 py-1.5 rounded-lg border border-violet-500/30"
                        >
                          {copiedText ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-400" />
                              <span className="text-emerald-300">¡Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 text-violet-400" />
                              <span>Copiar Texto</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTransferCopyToStudio(generatedCopy)}
                          className="text-xs font-mono flex items-center gap-1.5 text-cyan-300 hover:text-white transition-colors cursor-pointer bg-cyan-600/15 hover:bg-cyan-600/25 px-3 py-1.5 rounded-lg border border-cyan-500/30"
                          title="Llevar este texto al Estudio Creativo para renderizar un flyer 8K"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                          <span>🚀 Diseñar Flyer con este Copy</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 bg-[#090909] border border-white/10 rounded-xl p-5 overflow-y-auto text-left min-h-0 select-text scrollbar-thin">
                    {generatedCopy ? (
                      <div className="space-y-4">
                        <div className="text-slate-200 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">
                          {renderFormattedChatMessage(generatedCopy, false)}
                        </div>

                        {/* Botón Integrado de Consulta al Asesor sobre este Copy */}
                        <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleAskAdvisorAboutCopy(generatedCopy)}
                            className="text-xs font-mono flex items-center gap-1.5 text-violet-300 hover:text-white transition-colors cursor-pointer bg-violet-500/15 hover:bg-violet-500/25 px-3 py-1.5 rounded-lg border border-violet-500/30"
                          >
                            <Compass className="w-3.5 h-3.5 text-violet-400" />
                            <span>🧠 Pedir asesoría sobre cómo vender con este copy</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 space-y-2 p-8">
                        <FileText className="w-8 h-8 text-violet-400/40 animate-pulse" />
                        <p className="text-xs sm:text-sm">Configura las opciones a la izquierda o haz clic en una plantilla rápida para generar tu texto publicitario.</p>
                      </div>
                    )}
                  </div>

                  {/* Text Refinement Bar */}
                  {generatedCopy && (
                    <form onSubmit={handleRefineCopy} className="mt-4 flex gap-2">
                      <input
                        type="text"
                        placeholder="Pide un cambio (ej: 'Hazlo más corto', 'Usa emoticonos', 'Cambia el llamado a la acción')..."
                        value={refineInput}
                        onChange={(e) => setRefineInput(e.target.value)}
                        className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs sm:text-sm text-white outline-none focus:border-violet-500/50 transition-colors"
                        disabled={isRefiningCopy}
                      />
                      <button
                        type="submit"
                        disabled={!refineInput.trim() || isRefiningCopy}
                        className="px-5 bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/30 text-violet-200 disabled:opacity-40 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs sm:text-sm font-bold"
                      >
                        {isRefiningCopy ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <span>Ajustar</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}
      </div>

      {/* Modal de Selección de Diseños del Estudio Creativo */}
      {showStudioGalleryModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0e111a] border border-brand-primary/30 rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl text-left animate-enter">
            {/* Modal Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-primary/20 border border-brand-primary/30 flex items-center justify-center text-brand-primary">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-display tracking-wide">
                    Galería de Diseños del Estudio Creativo
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Selecciona una imagen creada para que la IA redacte un copy que complemente el diseño
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowStudioGalleryModal(false)}
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/5 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Renders Grid */}
            <div className="p-5 overflow-y-auto flex-1 scrollbar-thin">
              {studioRendersList.length === 0 ? (
                <div className="py-12 text-center text-slate-500 font-mono text-xs space-y-2">
                  <Camera className="w-8 h-8 mx-auto text-slate-600 animate-pulse" />
                  <p>No tienes diseños creados aún en esta sesión.</p>
                  <p className="text-[10px] text-slate-600">Genera un flyer o logo en el Estudio Creativo o sube una foto desde tu dispositivo.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {studioRendersList.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleSelectStudioRender(item)}
                      className="group relative rounded-2xl border border-white/10 hover:border-brand-primary/60 bg-black/40 overflow-hidden cursor-pointer transition-all hover:scale-[1.02] flex flex-col"
                    >
                      <div className="aspect-square w-full bg-black/60 flex items-center justify-center overflow-hidden p-1">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300 rounded-xl"
                        />
                      </div>
                      <div className="p-2.5 border-t border-white/5 bg-[#090d16]">
                        <p className="text-[11px] font-bold text-white truncate font-sans">{item.name}</p>
                        <span className="text-[9px] font-mono text-brand-primary/80 block mt-0.5">{item.category || "Estudio"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-white/10 bg-black/40 flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400">
                Total disponibles: <strong className="text-white">{studioRendersList.length}</strong>
              </span>
              <button
                type="button"
                onClick={() => setShowStudioGalleryModal(false)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-xs font-mono transition-all cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
