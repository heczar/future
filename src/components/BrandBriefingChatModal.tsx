/**
 * BrandBriefingChatModal.tsx
 * SUITE CREATIVA FUTURA - VENTANA DE CHAT DIRECTA CON FUTURA IA
 * Permite seleccionar una marca existente de la Bóveda o empezar de cero
 * con Futura saludando y guiando al cliente en Logos, Flyers y Mockups.
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Send, 
  Sparkles, 
  Zap, 
  Bot, 
  User, 
  CheckCircle2, 
  ArrowRight,
  Palette,
  Layers,
  ShoppingBag,
  Plus,
  Briefcase,
  ChevronDown
} from 'lucide-react';
import { distillBrandIntent, DistilledBrandDNA, analyzeAndInquireRequirement } from '../services/brandBriefingHubService';
import { ProjectContext } from '../types';
import { cn } from '../lib/utils';

interface ChatMessage {
  id: string;
  sender: 'futura' | 'client';
  text: string;
  timestamp: string;
  distilledDna?: DistilledBrandDNA;
  quickActions?: Array<{ label: string; mode: 'logos' | 'flyers' | 'products'; promptText: string }>;
}

interface BrandBriefingChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyBriefing: (
    brandName: string, 
    description: string, 
    colors: { hex: string; name: string }[], 
    autoGenerate: boolean, 
    mode?: 'logos' | 'flyers' | 'products'
  ) => void;
  projectsList?: ProjectContext[];
  initialBrandName?: string;
  initialDescription?: string;
  initialTargetMode?: 'logos' | 'flyers' | 'products';
}

export default function BrandBriefingChatModal({
  isOpen,
  onClose,
  onApplyBriefing,
  projectsList = [],
  initialBrandName = '',
  initialDescription = '',
  initialTargetMode = 'logos'
}: BrandBriefingChatModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentDna, setCurrentDna] = useState<DistilledBrandDNA | null>(null);
  const [activeMode, setActiveMode] = useState<'logos' | 'flyers' | 'products'>(initialTargetMode);
  const [brandMode, setBrandMode] = useState<'new' | 'existing'>('new');
  const [selectedBrandId, setSelectedBrandId] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Inicializar o cambiar de marca
  const startConversationForNewBrand = () => {
    setBrandMode('new');
    setSelectedBrandId('');
    setCurrentDna(null);
    setMessages([
      {
        id: '1',
        sender: 'futura',
        text: `¡Hola! Soy **Futura**, tu Suite Creativa con Inteligencia Artificial. Cuéntame con total libertad:\n\n**¿Cómo se llama tu negocio o marca y qué te gustaría crear hoy?**\n\nPuedes pedirme un nuevo logotipo, flyers publicitarios para tus redes sociales o mockups comerciales para tus productos. Escribe como quieras, yo me encargo de todo el diseño.`,
        timestamp: 'Ahora'
      }
    ]);
  };

  const startConversationForExistingBrand = (brand: ProjectContext) => {
    setBrandMode('existing');
    setSelectedBrandId(brand.id);

    const colors: { hex: string; name: string }[] = [];
    if (brand.brandGuidelines?.primaryColor) {
      colors.push({ hex: brand.brandGuidelines.primaryColor, name: 'Color Principal' });
    }
    if (brand.brandGuidelines?.secondaryColor) {
      colors.push({ hex: brand.brandGuidelines.secondaryColor, name: 'Color Secundario' });
    }

    const dna = distillBrandIntent(brand.name, brand.description || '');
    if (colors.length > 0) dna.palette = colors;
    setCurrentDna(dna);

    setMessages([
      {
        id: Date.now().toString(),
        sender: 'futura',
        text: `¡Perfecto! Estamos trabajando con tu marca **${brand.name}** (${dna.nicheName}).\n\n¿Qué deseas crear hoy para **${brand.name}**?`,
        timestamp: 'Ahora',
        distilledDna: dna,
        quickActions: [
          {
            label: '📢 Crear Flyer Publicitario',
            mode: 'flyers',
            promptText: `Diseñar un flyer publicitario moderno y persuasivo para promocionar los productos y servicios de ${brand.name}.`
          },
          {
            label: '💎 Generar Producto Personalizado',
            mode: 'products',
            promptText: `Generar mockups comerciales de producto (bolsa kraft, indumentaria, empaque y rótulos) con el logotipo de ${brand.name}.`
          },
          {
            label: '🎨 Diseñar Nuevo Logotipo',
            mode: 'logos',
            promptText: `Diseñar 4 propuestas de logotipo vectorial contemporáneo de alta gama para ${brand.name}.`
          }
        ]
      }
    ]);
  };

  // Apertura inicial del modal
  useEffect(() => {
    if (!isOpen) return;

    // Si viene con un contexto pre-establecido desde la bóveda o props
    const hasInitialContext = initialBrandName.trim().length > 0 || initialDescription.trim().length > 0;
    
    if (hasInitialContext) {
      // Buscar si coincide con alguna marca existente
      const matchingBrand = projectsList.find(b => 
        b.name.toLowerCase().trim() === initialBrandName.toLowerCase().trim() ||
        initialDescription.toLowerCase().includes(b.name.toLowerCase().trim())
      );

      if (matchingBrand) {
        setBrandMode('existing');
        setSelectedBrandId(matchingBrand.id);
      } else {
        setBrandMode('new');
      }

      const dna = distillBrandIntent(initialBrandName, initialDescription);
      setCurrentDna(dna);

      let initialGreeting = '';
      const descLower = initialDescription.toLowerCase();
      let detectedMode: 'logos' | 'flyers' | 'products' = initialTargetMode;

      if (descLower.includes('flyer') || initialTargetMode === 'flyers') {
        detectedMode = 'flyers';
        initialGreeting = `¡Hola! Soy **Futura**, tu Directora de Arte. He recibido tu solicitud para diseñar un **Flyer Publicitario** para **${dna.cleanBrandName}** (${dna.nicheName}).\n\n¿Quieres enfocarlo en alguna promoción en particular (ej: gran apertura, 2x1, producto estrella) o prefieres generar el flyer principal de inmediato?`;
      } else if (descLower.includes('mockup') || descLower.includes('merch') || initialTargetMode === 'products') {
        detectedMode = 'products';
        initialGreeting = `¡Hola! Soy **Futura**, tu Directora de Arte. He recibido tu solicitud para crear **Mockups Comerciales y Merchandising** para **${dna.cleanBrandName}**.\n\nHe calibrado aplicaciones en bolsas kraft de lujo, indumentaria corporativa y rótulos de tienda. ¿Deseas ver las propuestas 3D ahora?`;
      } else {
        detectedMode = 'logos';
        initialGreeting = `¡Hola! Soy **Futura**, tu Directora de Arte e Identidad. He revisado tus notas sobre **${dna.cleanBrandName}** (${dna.nicheName}). ¿Te gustaría afinar algún detalle, o prefieres que sincronicemos y generemos tus 4 propuestas de logotipo de inmediato?`;
      }

      setActiveMode(detectedMode);
      setMessages([
        {
          id: '1',
          sender: 'futura',
          text: initialGreeting,
          timestamp: 'Ahora',
          distilledDna: dna
        }
      ]);
    } else {
      startConversationForNewBrand();
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = (textToSend?: string) => {
    const userText = (textToSend || inputText).trim();
    if (!userText) return;

    if (!textToSend) setInputText('');

    const newClientMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'client',
      text: userText,
      timestamp: 'Ahora'
    };

    setMessages(prev => [...prev, newClientMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const fullContext = messages.map(m => m.text).join(' ') + ' ' + userText;
      const analysis = analyzeAndInquireRequirement(
        currentDna?.cleanBrandName || initialBrandName || '',
        fullContext,
        activeMode
      );

      setCurrentDna(analysis.dna);
      setActiveMode(analysis.targetMode);

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'futura',
        text: analysis.replyText,
        timestamp: 'Ahora',
        distilledDna: analysis.dna,
        quickActions: analysis.quickReplies.map(q => ({
          label: q.label,
          mode: analysis.targetMode,
          promptText: q.text
        }))
      };

      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 500);
  };

  const handleApplyAndGenerate = () => {
    if (!currentDna) return;
    onApplyBriefing(
      currentDna.cleanBrandName,
      currentDna.visualSymbolConcept,
      currentDna.palette,
      true,
      activeMode
    );
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0c0e14] border border-brand-primary/40 rounded-3xl w-full max-w-2xl h-[88vh] max-h-[720px] flex flex-col shadow-2xl overflow-hidden relative">
        
        {/* HEADER */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-brand-primary/20 via-purple-500/10 to-transparent border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-primary/25 border border-brand-primary/40 flex items-center justify-center text-brand-primary shadow-md">
              <Bot className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white font-mono tracking-wide">FUTURA AI BRAND DIRECTOR</h3>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-black border border-emerald-500/30">EN LÍNEA</span>
              </div>
              <p className="text-xs text-slate-300">Directora de Arte Creativa para Logos, Flyers y Mockups</p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* PESTAÑA SUPERIOR: NUEVA MARCA VS MARCA EXISTENTE DE LA BÓVEDA */}
        <div className="px-5 py-2.5 bg-[#07090e] border-b border-white/10 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex bg-black/50 p-1 rounded-xl border border-white/10 gap-1">
            <button
              type="button"
              onClick={startConversationForNewBrand}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
                brandMode === 'new'
                  ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20"
                  : "text-slate-400 hover:text-white"
              )}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Empezar de Cero</span>
            </button>

            {projectsList.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setBrandMode('existing');
                  if (projectsList[0]) startConversationForExistingBrand(projectsList[0]);
                }}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5",
                  brandMode === 'existing'
                    ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20"
                    : "text-slate-400 hover:text-white"
                )}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Marca de la Bóveda ({projectsList.length})</span>
              </button>
            )}
          </div>

          {brandMode === 'existing' && projectsList.length > 0 && (
            <div className="flex items-center gap-2 flex-1 min-w-[200px] justify-end">
              <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Seleccionar:</span>
              <select
                value={selectedBrandId}
                onChange={(e) => {
                  const b = projectsList.find(p => p.id === e.target.value);
                  if (b) startConversationForExistingBrand(b);
                }}
                className="bg-[#141824] border border-brand-primary/40 rounded-xl px-3 py-1.5 text-xs text-white outline-none cursor-pointer font-bold focus:border-brand-primary shadow-inner"
              >
                {projectsList.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* ÁREA DE MENSAJES */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 font-sans text-sm">
          {messages.map((m) => (
            <div 
              key={m.id} 
              className={`flex gap-3 ${m.sender === 'client' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender === 'futura' && (
                <div className="w-8 h-8 rounded-xl bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4" />
                </div>
              )}
              <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 shadow-md ${
                m.sender === 'client' 
                  ? 'bg-brand-primary text-white ml-auto' 
                  : 'bg-[#141822] text-slate-200 border border-white/10'
              }`}>
                <div className="whitespace-pre-line leading-relaxed text-xs sm:text-sm">
                  {m.text}
                </div>



                {/* TARJETA DINÁMICA DE ADN DE MARCA */}
                {m.distilledDna && m.distilledDna.cleanBrandName && m.distilledDna.cleanBrandName !== 'MI NEGOCIO' && (
                  <div className="mt-3 p-3 rounded-xl bg-[#090b10] border border-brand-primary/30 space-y-2 text-xs">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="font-mono text-slate-400 uppercase text-[10px] font-bold">Dirección de Arte:</span>
                      <span className="font-mono font-black text-brand-primary text-xs tracking-wider">{m.distilledDna.cleanBrandName}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                      <div>
                        <span className="text-slate-500 block text-[9.5px]">RUBRO:</span>
                        <strong className="text-white font-bold">{m.distilledDna.nicheName}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[9.5px]">ESTILO:</span>
                        <strong className="text-white font-bold">{m.distilledDna.typographyStyle.toUpperCase()}</strong>
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[9.5px] mb-1">PALETA ARMONIZADA:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {m.distilledDna.palette.map((c, ci) => (
                          <span key={ci} className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10.5px]">
                            <span className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: c.hex }} />
                            {c.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              {m.sender === 'client' && (
                <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-white shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3 items-center text-slate-400 text-xs font-mono animate-pulse">
              <div className="w-8 h-8 rounded-xl bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary">
                <Sparkles className="w-4 h-4" />
              </div>
              <span>Futura está analizando tu negocio...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* BOTTOM ACTION BAR & INPUT */}
        <div className="p-3 sm:p-4 bg-[#090b10] border-t border-white/10 space-y-2">
          {currentDna && currentDna.cleanBrandName && currentDna.cleanBrandName !== 'MI NEGOCIO' && (
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-brand-primary/15 border border-brand-primary/35 animate-fadeIn">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs text-white truncate font-bold">
                  Dirección Lista para "{currentDna.cleanBrandName}"
                </span>
              </div>
              <button
                type="button"
                onClick={handleApplyAndGenerate}
                className="px-4 py-2 rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-white font-mono font-bold text-xs flex items-center gap-1.5 transition-all shadow-lg hover:shadow-brand-primary/30 shrink-0 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>
                  {activeMode === 'flyers' 
                    ? 'Generar Flyer Publicitario (1 cuota)' 
                    : (activeMode === 'products' 
                        ? 'Generar Producto Personalizado (1 cuota)' 
                        : 'Generar 4 Propuestas de Logo (4 cuotas)')}
                </span>
              </button>
            </div>
          )}

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Escribe lo que imaginas o responde a Futura..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              className="flex-1 bg-[#141822] border border-white/15 focus:border-brand-primary rounded-xl px-4 py-3 text-sm text-white outline-none transition-all placeholder:text-slate-500 font-sans shadow-inner"
            />
            <button
              type="button"
              onClick={() => handleSendMessage()}
              disabled={!inputText.trim()}
              className="px-4 rounded-xl bg-white/10 hover:bg-brand-primary disabled:opacity-40 text-white flex items-center justify-center transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
