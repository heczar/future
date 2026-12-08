import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  ArrowRight, 
  MessageCircle, 
  CheckCircle2, 
  Eye, 
  Layers, 
  Smartphone, 
  Zap, 
  ShieldCheck, 
  Award, 
  X, 
  Maximize2, 
  Check, 
  Coins, 
  ChevronRight, 
  TrendingUp, 
  Box, 
  Palette, 
  FileText, 
  Star,
  Clock
} from 'lucide-react';
import LegalDocumentsModal from './LegalDocumentsModal';
import RamaxAllianceSection from './RamaxAllianceSection';
import { FUTURA_CHANNELS } from '../constants/futuraConfig';

interface FuturaPublicLandingProps {
  onOpenAuth: (isRegister?: boolean) => void;
}

interface ProductShowcase {
  id: string;
  title: string;
  category: 'all' | 'logos' | 'flyers' | 'mockups' | 'whatsapp' | 'identity';
  categoryLabel: string;
  niche: string;
  badge: string;
  description: string;
  imageUrl: string;
  dimensions: string;
  highlight: string;
}

const PRODUCTS_CATALOG: ProductShowcase[] = [
  {
    id: 'p-1',
    title: 'Flyer Publicitario Fuego & Sazón Gourmet',
    category: 'flyers',
    categoryLabel: 'Flyers Comerciales 8K',
    niche: 'Restaurante & Grill Gourmet',
    badge: 'ALTA CONVERSIÓN',
    description: 'Flyer promocional para redes sociales y WhatsApp con integración de fotografía gastronómica y tipografía persuasiva.',
    imageUrl: '/FUTURA_Fuego_y_Sazon_Oficial_4x5.png',
    dimensions: '1080 x 1350 (4:5)',
    highlight: 'Optimizado para Instagram Feed & WhatsApp'
  },
  {
    id: 'p-2',
    title: 'Sede Corporativa & Lobby 3D en Concreto',
    category: 'mockups',
    categoryLabel: 'Producto Personalizado & Arquitectura',
    niche: 'Arquitectura & Sedes Corporativas',
    badge: 'RENDER 3D 8K',
    description: 'Letrero retroiluminado neón sobre muro de hormigón arquitectónico y madera fina para presentación de marca.',
    imageUrl: '/showcase/futura_mockup_lobby.png',
    dimensions: '1024 x 1024 (1:1)',
    highlight: 'Fotorrealismo arquitectónico inmediato'
  },
  {
    id: 'p-3',
    title: 'Logotipo Corporativo AURA Coffee',
    category: 'logos',
    categoryLabel: 'Logotipos de Élite',
    niche: 'Cafetería de Especialidad & Tostaduría',
    badge: 'VECTORIAL 2D',
    description: 'Isotipo canónico con geometría limpia, proporciones áureas y paleta de contraste lista para impresión.',
    imageUrl: '/showcase/aura_logo.jpg',
    dimensions: '1024 x 1024 (1:1)',
    highlight: 'Escalabilidad infinita sin pérdida'
  },
  {
    id: 'p-4',
    title: 'Packaging Stand-Up Pouch con Hot-Stamping',
    category: 'mockups',
    categoryLabel: 'Producto Personalizado & Packaging',
    niche: 'Empaque & Merchandising Gourmet',
    badge: 'PACKAGING 3D',
    description: 'Bolsa de café kraft negro mate con estampado dorado en relieve sobre base de piedra rústica.',
    imageUrl: '/showcase/aura_mockup_packaging.jpg',
    dimensions: '1024 x 1024 (1:1)',
    highlight: 'Listo para catálogos comerciales'
  },
  {
    id: 'p-5',
    title: 'Flyer Comercial Pasta Alfredo Artesanal',
    category: 'flyers',
    categoryLabel: 'Flyers Comerciales 8K',
    niche: 'Cocina Italiana & Trattoria',
    badge: 'GASTRONOMÍA 8K',
    description: 'Campaña de plato estrella con iluminación cenital de estudio y gancho comercial irresistible.',
    imageUrl: '/FUTURA_Showcase_Fuego_y_Sazon_V3_Alfredo_4x5.png',
    dimensions: '1080 x 1350 (4:5)',
    highlight: 'Incremento del 34% en pedidos de delivery'
  },
  {
    id: 'p-6',
    title: 'Logotipo de Lujo NOIR Parfums',
    category: 'logos',
    categoryLabel: 'Logotipos de Élite',
    niche: 'Alta Perfumería & Lujo Francés',
    badge: 'LUXURY BRANDING',
    description: 'Emblema refinado con detalles dorados de autor, diseñado para envases de cristal y cajas rígidas.',
    imageUrl: '/showcase/noir_parfums_logo.jpg',
    dimensions: '1024 x 1024 (1:1)',
    highlight: 'Posicionamiento premium garantizado'
  },
  {
    id: 'p-7',
    title: 'Flyer Automotriz Track Day TORQUE Works',
    category: 'flyers',
    categoryLabel: 'Flyers Comerciales 8K',
    niche: 'Taller de Rendimiento & Tuning',
    badge: 'VELOCIDAD & POTENCIA',
    description: 'Publicidad de alto dinamismo con tipografías agresivas y vehículo en acción para agendamiento de citas.',
    imageUrl: '/showcase/torque_auto_flyer.jpg',
    dimensions: '1080 x 1350 (4:5)',
    highlight: 'Generación con cero errores de texto'
  },
  {
    id: 'p-8',
    title: 'Camiseta Pit-Crew Oficial de Indumentaria',
    category: 'mockups',
    categoryLabel: 'Producto Personalizado & Packaging',
    niche: 'Merchandising & Ropa Deportiva',
    badge: 'INDUMENTARIA 0°',
    description: 'Mockup de camiseta textil 100% plana con escudo centrado para uniformes corporativos y venta de marca.',
    imageUrl: '/showcase/torque_auto_mockup.jpg',
    dimensions: '1024 x 1024 (1:1)',
    highlight: 'Cero distorsión para serigrafía textil'
  },
  {
    id: 'p-9',
    title: 'Manual de Identidad Visual de Marca (7 Páginas)',
    category: 'identity',
    categoryLabel: 'Manuales de Identidad',
    niche: 'Arquitectura Corporativa & Branding',
    badge: 'DOCUMENTO OFICIAL',
    description: 'Manual completo generado en PDF con paleta cromática CMYK/RGB, tipografías y normas de uso comercial.',
    imageUrl: '/PREVENTA_1_MANUAL_DE_IDENTIDAD.png',
    dimensions: 'Editorial A4',
    highlight: 'Imprescindible para agencias y franquicias'
  },
  {
    id: 'p-10',
    title: 'Publicidad & Campañas de Ventas Masivas',
    category: 'whatsapp',
    categoryLabel: 'FUTURA LITE (WhatsApp)',
    niche: 'Comercio Local & Redes Sociales',
    badge: 'OMNICANAL VENEZUELA',
    description: 'Muestra de generación instantánea de flyers y textos publicitarios directamente en tu chat de WhatsApp.',
    imageUrl: '/PREVENTA_2_PUBLICIDAD_Y_VENTAS.png',
    dimensions: 'Multi-formato Móvil',
    highlight: 'Genera desde tu teléfono sin apps'
  },
  {
    id: 'p-11',
    title: 'Suite Creativa de 4 Propuestas Vectoriales',
    category: 'logos',
    categoryLabel: 'Logotipos de Élite',
    niche: 'Identidad Visual Integral',
    badge: '4 VARIANTES EN 1 CLICK',
    description: 'El motor maestro entrega 4 ángulos creativos simultáneos: Minimalista, Emblema, Tipográfico y Abstracto.',
    imageUrl: '/futura_suite_4_propuestas.png',
    dimensions: '2048 x 2048 (4K)',
    highlight: 'Ahorro de hasta 15 días de diseño tradicional'
  },
  {
    id: 'p-12',
    title: 'Ecosistema Total: Suite Web + WhatsApp Bot',
    category: 'identity',
    categoryLabel: 'Manuales de Identidad',
    niche: 'Solución Integral 360°',
    badge: 'ACCESO FUNDADOR',
    description: 'Todo conectado: marcas guardadas en la nube, renders en WhatsApp y suite de exportación en tu PC.',
    imageUrl: '/PREVENTA_5_ECOSISTEMA_TOTAL.png',
    dimensions: 'Infraestructura Cloud',
    highlight: 'El paquete definitivo para líderes'
  }
];

export default function FuturaPublicLanding({ onOpenAuth }: FuturaPublicLandingProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<ProductShowcase | null>(null);
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<'terms' | 'privacy'>('terms');

  const WHATSAPP_PHONE = FUTURA_CHANNELS.publicWhatsappDigits;
  const WHATSAPP_MESSAGE = encodeURIComponent(
    '¡Hola FUTURA! Estoy revisando futura.com.ve y quiero conocer los planes de membresía, el sistema SPE en vivo o un sistema IA a medida.'
  );
  const WHATSAPP_DIRECT_URL = `https://wa.me/${WHATSAPP_PHONE}?text=${WHATSAPP_MESSAGE}`;

  const filteredProducts = activeCategory === 'all'
    ? PRODUCTS_CATALOG
    : PRODUCTS_CATALOG.filter(p => p.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#06070B] text-white selection:bg-brand-primary selection:text-white relative overflow-x-hidden font-sans">
      
      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[15%] w-[600px] h-[600px] bg-brand-primary/10 rounded-full blur-[140px]" />
        <div className="absolute top-[35%] right-[-5%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-[10%] left-[5%] w-[550px] h-[550px] bg-emerald-500/8 rounded-full blur-[150px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem]" />
      </div>

      {/* ── BARRA SUPERIOR DE NAVEGACIÓN ── */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#06070B]/85 border-b border-white/10 px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-primary via-purple-600 to-emerald-400 p-[1.5px] shadow-[0_0_25px_rgba(139,92,246,0.3)]">
              <div className="w-full h-full bg-[#06070B] rounded-[10px] flex items-center justify-center">
                <span className="font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-emerald-400 text-lg">F</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-black tracking-widest text-lg text-white uppercase">FUTURA</span>
                <span className="text-[9px] font-mono font-bold bg-brand-primary/20 text-brand-primary border border-brand-primary/30 px-1.5 py-0.5 rounded">
                  V2.5
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block font-medium">Creative Suite & Studio de Marca</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300">
            <a
              href="/ramaxservices"
              onClick={(e) => {
                e.preventDefault();
                if (typeof window !== 'undefined') {
                  window.history.pushState(null, '', '/ramaxservices');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }
              }}
              className="text-sky-300 font-black hover:text-white transition-colors flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/10 border border-sky-400/35"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
              <span>Alianza C.A. &amp; HP/Epson</span>
            </a>
            <a 
              href="/soluciones" 
              onClick={(e) => {
                e.preventDefault();
                if (typeof window !== 'undefined') {
                  window.history.pushState(null, '', '/soluciones');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }
              }}
              className="text-cyan-400 font-bold hover:text-cyan-300 transition-colors flex items-center gap-1"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              Soluciones Tecnológicas
            </a>
            <a href="#catalogo" className="hover:text-brand-primary transition-colors">Catálogo de Ejemplos</a>
            <a href="/assetguard" className="hover:text-emerald-400 transition-colors">FUTURA AssetGuard</a>
            <a href="#planes" className="hover:text-brand-primary transition-colors">Packs de Créditos</a>
            <a href="#garantias" className="hover:text-brand-primary transition-colors">Garantía & Pagos</a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <a
              href={WHATSAPP_DIRECT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all shadow-sm"
              title="Hablar con un asesor comercial en WhatsApp"
            >
              <MessageCircle className="w-4 h-4 fill-current text-emerald-400" />
              <span className="hidden sm:inline">WhatsApp Asesor</span>
            </a>

            <button
              onClick={() => onOpenAuth(false)}
              className="px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-all cursor-pointer"
            >
              Iniciar Sesión
            </button>

            <button
              onClick={() => onOpenAuth(true)}
              className="px-4 py-2 text-xs font-black text-black bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 hover:brightness-110 rounded-xl transition-all shadow-[0_0_20px_rgba(52,211,153,0.35)] cursor-pointer flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 fill-black" />
              <span>Acceso Anticipado</span>
            </button>
          </div>

        </div>
      </header>

      {/* ── HERO PRINCIPAL ── */}
      <section className="relative z-10 pt-16 pb-20 px-4 sm:px-8 max-w-6xl mx-auto text-center space-y-8">
        
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex flex-wrap items-center justify-center gap-2 py-1.5 px-4 bg-white/5 border border-white/10 rounded-full text-[11px] font-mono font-semibold text-slate-300"
        >
          <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            ACCESO ANTICIPADO V2.5 ABIERTO
          </span>
          <span className="text-slate-600">•</span>
          <span className="text-slate-300">Resolución Gráfica 8K</span>
          <span className="text-slate-600">•</span>
          <span className="text-brand-primary font-bold">Línea WhatsApp Oficial Integrada</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4"
        >
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-display font-black tracking-tight text-white uppercase leading-[1.05]">
            El Estudio Creativo con IA que <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary via-indigo-300 to-emerald-400">Vende y Construye</span> Marcas Reales
          </h1>
          <p className="text-slate-300 text-base sm:text-xl max-w-3xl mx-auto font-normal leading-relaxed">
            Genera <strong className="text-white font-semibold">Logotipos Vectoriales</strong>, <strong className="text-white font-semibold">Flyers Publicitarios 8K de Alta Conversión</strong>, <strong className="text-white font-semibold">Producto Personalizado de Packaging</strong> y <strong className="text-white font-semibold">Copys de Venta</strong> en segundos.
            <br className="hidden sm:block" />
            <span className="text-slate-400 text-sm sm:text-base">Explora a continuación los ejemplos reales generados por la plataforma antes de adquirir tu acceso.</span>
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2"
        >
          <button
            onClick={() => onOpenAuth(true)}
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-brand-primary via-indigo-500 to-purple-600 hover:brightness-110 text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-[0_15px_40px_rgba(139,92,246,0.4)] flex items-center justify-center gap-3 group transition-all cursor-pointer"
          >
            <span>Obtener Acceso Anticipado</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          <a
            href={WHATSAPP_DIRECT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-7 py-4 bg-[#25D366]/15 hover:bg-[#25D366]/25 border-2 border-[#25D366]/50 text-emerald-300 hover:text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-[0_15px_35px_rgba(37,211,102,0.2)] flex items-center justify-center gap-3 transition-all"
          >
            <MessageCircle className="w-5 h-5 fill-current text-[#25D366]" />
            <span>Consultar por WhatsApp (+58 422-0596313)</span>
          </a>
        </motion.div>

        {/* Cifras y Credibilidad */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 border-t border-white/10 max-w-4xl mx-auto text-left">
          <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
            <div className="text-2xl font-black text-white font-mono">100% IA</div>
            <div className="text-xs text-slate-400">Sin plantillas genéricas</div>
          </div>
          <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
            <div className="text-2xl font-black text-emerald-400 font-mono">8K UHD</div>
            <div className="text-xs text-slate-400">Resolución de impresión</div>
          </div>
          <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
            <div className="text-2xl font-black text-purple-400 font-mono">WhatsApp</div>
            <div className="text-xs text-slate-400">Diseña desde tu móvil</div>
          </div>
          <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
            <div className="text-2xl font-black text-amber-400 font-mono">Pago Móvil</div>
            <div className="text-xs text-slate-400">Al precio de USDT</div>
          </div>
        </div>

      </section>

      {/* ── SECCIÓN HACKATHON VENEZUELA INNOVA 2026 & SISTEMAS A MEDIDA ── */}
      <section className="relative z-10 py-10 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#090D17] via-[#121024] to-[#090D17] border border-cyan-500/30 p-6 sm:p-10 shadow-[0_0_50px_rgba(6,182,212,0.12)]">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                Muestras Hackathon Venezuela Innova 2026
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                ¿Necesitas un Sistema de Inteligencia Artificial a la Medida de tu Empresa?
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Explora nuestros 3 sistemas probados del Hackathon (<strong>VIGÍA VIAL IA</strong> en Visión Artificial, <strong>DOCUSCAN</strong> en Auditoría Documental y <strong>CENIT 2.0</strong> en RAG Verificable) y solicita tu implementación personalizada en 14 días.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href="/hackathon"
                onClick={(e) => {
                  e.preventDefault();
                  if (typeof window !== 'undefined') {
                    window.history.pushState(null, '', '/hackathon');
                    window.dispatchEvent(new PopStateEvent('popstate'));
                  }
                }}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-black text-sm hover:brightness-110 transition-all cursor-pointer"
              >
                <span>Ver Muestras Hackathon 2026</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECCIÓN INDUSTRIAL: FUTURA ASSETGUARD™ (SOLUCIONES TECNOLÓGICAS AGÉNTICAS) ── */}
      <section className="relative z-10 py-10 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#090D17] via-[#0E1526] to-[#090D17] border border-emerald-500/30 p-6 sm:p-10 shadow-[0_0_50px_rgba(16,185,129,0.12)]">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-[100px] pointer-events-none rounded-full" />
          
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold uppercase">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Nueva Solución Industrial • Industria 4.0
              </div>
              <h3 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                FUTURA AssetGuard™:{' '}
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                  Sistemas Agénticos de Inspección y Seguridad SHA
                </span>
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Industrializamos el desarrollo de agentes autónomos. AssetGuard unifica la integridad mecánica de activos críticos y el cumplimiento de riesgos SHA en la industria petrolera y de energía mediante visión por IA y dictado de voz en campo.
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-emerald-300">
                <span>✓ Cero Papeleo en Campo</span>
                <span>•</span>
                <span>✓ Trazabilidad GPS & QR</span>
                <span>•</span>
                <span>✓ Alertas Predictivas de Parada</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 w-full lg:w-auto shrink-0">
              <a
                href="/soluciones"
                onClick={(e) => {
                  e.preventDefault();
                  if (typeof window !== 'undefined') {
                    window.history.pushState(null, '', '/soluciones');
                    window.dispatchEvent(new PopStateEvent('popstate'));
                  }
                }}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-cyan-500/10 border border-cyan-400/40 text-cyan-300 font-bold text-sm hover:bg-cyan-500/20 transition-all cursor-pointer"
              >
                <span>Ver Dossier & 3 Ramas</span>
                <ArrowRight className="w-4 h-4 text-cyan-400" />
              </a>
              <a
                href="/assetguard"
                onClick={(e) => {
                  e.preventDefault();
                  if (typeof window !== 'undefined') {
                    window.history.pushState(null, '', '/assetguard');
                    window.dispatchEvent(new PopStateEvent('popstate'));
                  }
                }}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-sm shadow-[0_0_25px_rgba(16,185,129,0.35)] hover:shadow-[0_0_35px_rgba(16,185,129,0.5)] transition-all cursor-pointer"
              >
                <span>Conocer FUTURA AssetGuard</span>
                <ArrowRight className="w-4 h-4 text-slate-950" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECCIÓN ALIANZA CORPORATIVA C.A.: INVERSIONES RAMAX SERVICE & HP/EPSON ── */}
      <RamaxAllianceSection
        onOpenDedicatedPage={() => {
          if (typeof window !== 'undefined') {
            window.history.pushState(null, '', '/ramaxservices');
            window.dispatchEvent(new PopStateEvent('popstate'));
          }
        }}
      />

      {/* ── SECCIÓN 2: CATÁLOGO DE PRODUCTOS REALES (MUESTRAS) ── */}
      <section id="catalogo" className="relative z-10 py-16 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-xs font-mono font-bold uppercase">
            <Eye className="w-3.5 h-3.5" />
            Galería Oficial de Productos
          </div>
          <h2 className="text-3xl sm:text-5xl font-display font-black text-white tracking-tight uppercase">
            Mira lo que FUTURA Puede Generar para Ti
          </h2>
          <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto">
            Cada imagen a continuación es un producto final comercial generado por el motor de FUTURA. Selecciona una categoría para explorar:
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
            {[
              { id: 'all', label: '🌟 Todos los Productos' },
              { id: 'logos', label: '🎨 Logotipos Vectoriales' },
              { id: 'flyers', label: '🍕 Flyers Comerciales (8K)' },
              { id: 'mockups', label: '📦 Producto Personalizado & Packaging' },
              
              { id: 'identity', label: '📘 Manuales de Marca' },
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-brand-primary text-white shadow-[0_0_20px_rgba(139,92,246,0.4)]'
                    : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/5'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <motion.div
              layout
              key={product.id}
              className="bg-[#0C0E17] border border-white/10 rounded-3xl overflow-hidden hover:border-brand-primary/50 transition-all group flex flex-col justify-between shadow-xl"
            >
              <div 
                className="relative aspect-square bg-[#05060A] overflow-hidden cursor-pointer"
                onClick={() => setSelectedProduct(product)}
              >
                <img 
                  src={product.imageUrl} 
                  alt={product.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0C0E17] via-transparent to-transparent opacity-80" />
                
                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between pointer-events-none">
                  <span className="px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md text-white border border-white/10 text-[10px] font-mono font-bold uppercase">
                    {product.badge}
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-brand-primary/80 backdrop-blur-md text-white text-[10px] font-mono font-bold">
                    {product.dimensions}
                  </span>
                </div>

                <div className="absolute inset-0 bg-brand-primary/20 opacity-0 group-hover:opacity-100 backdrop-blur-[2px] transition-opacity flex items-center justify-center gap-2 text-white font-bold text-xs">
                  <Maximize2 className="w-5 h-5" />
                  <span>Ver Detalle Ampliado</span>
                </div>
              </div>

              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
                    <span>{product.categoryLabel}</span>
                    <span className="text-emerald-400 font-bold">• {product.niche}</span>
                  </div>
                  <h3 className="text-base font-display font-bold text-white group-hover:text-brand-primary transition-colors leading-snug">
                    {product.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed mt-1.5 line-clamp-2">
                    {product.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400 bg-white/5 px-2 py-1 rounded-md">
                    💡 {product.highlight}
                  </span>
                  <button
                    onClick={() => setSelectedProduct(product)}
                    className="text-xs text-brand-primary hover:text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    Ver <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </section>

      {/* ── SECCIÓN 4: PACKS DE FICHAS VISUALES SIN VENCIMIENTO ── */}
      <section id="planes" className="relative z-10 py-16 px-4 sm:px-8 max-w-7xl mx-auto text-center">
        <div className="space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-xs font-mono font-bold uppercase">
            <Coins className="w-3.5 h-3.5" />
            Pago Único • Cero Mensualidades • Fichas Acumulables
          </div>
          <h2 className="text-3xl sm:text-5xl font-display font-black text-white tracking-tight uppercase">
            Packs de Fichas Sin Vencimiento
          </h2>
          <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto">
            Compra tus fichas visuales una sola vez y úsalas a tu ritmo. Sin renovaciones automáticas ni vencimiento mensual.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto text-left">
          
          {/* Pack 1: INICIO ($5) */}
          <div className="bg-[#0A0D15] border border-white/10 rounded-3xl p-6 flex flex-col justify-between space-y-6 hover:border-brand-primary/40 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-black uppercase text-brand-primary bg-brand-primary/10 border border-brand-primary/20 px-2 py-1 rounded">
                  PAGO ÚNICO • SIN VTO.
                </span>
                <Zap className="w-5 h-5 text-brand-primary" />
              </div>
              <div>
                <h3 className="text-xl font-display font-bold text-white uppercase">PACK INICIO</h3>
                <p className="text-xs text-slate-400 mt-1">Ideal para arrancar tu marca y piezas iniciales.</p>
              </div>
              <div className="pt-2">
                <span className="text-3xl font-black text-white font-mono">5</span>
                <span className="text-xs text-slate-400 font-mono"> USD · Pago Único</span>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-300 pt-2 border-t border-white/5 font-mono">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-brand-primary shrink-0" />
                  <span><strong>12 Fichas Visuales</strong> sin vencimiento</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-brand-primary shrink-0" />
                  <span>Sin renovaciones automáticas sorpresa</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-brand-primary shrink-0" />
                  <span>Copys de venta y consultas guiadas</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-brand-primary shrink-0" />
                  <span>Pago Móvil (Bs) o Binance Pay</span>
                </li>
              </ul>
            </div>

            <a
              href={`https://wa.me/584220596313?text=${encodeURIComponent('Hola FUTURA 👋 Deseo adquirir el PACK INICIO ($5 USD · 12 Fichas sin vencimiento).')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 text-center bg-brand-primary/15 hover:bg-brand-primary text-white font-black text-xs uppercase tracking-wider rounded-xl border border-brand-primary/30 transition-all cursor-pointer block"
            >
              Comprar 12 Fichas ($5 USD)
            </a>
          </div>

          {/* Pack 2: PRO BOOST ($15 Destacado) */}
          <div className="bg-gradient-to-b from-brand-primary/20 via-[#0E121E] to-[#0A0D15] border-2 border-brand-primary rounded-3xl p-6 flex flex-col justify-between space-y-6 relative shadow-[0_0_40px_rgba(139,92,246,0.25)]">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-brand-primary to-purple-500 text-white font-black text-[9px] uppercase tracking-widest px-3 py-1 rounded-full shadow-lg">
              MÁS ELEGIDO
            </div>
            <div className="space-y-4 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-black uppercase text-white bg-white/10 px-2 py-1 rounded">
                  PACK CRECIMIENTO 4K
                </span>
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              </div>
              <div>
                <h3 className="text-xl font-display font-bold text-white uppercase">FUTURA PRO BOOST</h3>
                <p className="text-xs text-slate-300 mt-1">Campañas completas y producción continua sin caducidad.</p>
              </div>
              <div className="pt-2">
                <span className="text-3xl font-black text-white font-mono">15</span>
                <span className="text-xs text-slate-400 font-mono"> USD · Pago Único</span>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-200 pt-2 border-t border-white/10 font-mono">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span><strong>45 Fichas Visuales</strong> 4K Ultra</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span><strong>Producto Personalizado</strong> y Flyers 4:5</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Saldo acumulable de forma vitalicia</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Soporte directo por WhatsApp</span>
                </li>
              </ul>
            </div>

            <a
              href={`https://wa.me/584220596313?text=${encodeURIComponent('Hola FUTURA 👋 Deseo adquirir el PACK PRO BOOST ($15 USD · 45 Fichas sin vencimiento).')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 text-center bg-brand-primary hover:bg-white hover:text-black text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all cursor-pointer block"
            >
              Comprar 45 Fichas ($15 USD)
            </a>
          </div>

          {/* Pack 3: MASTER 8K ($30) */}
          <div className="bg-[#0A0D15] border border-white/10 rounded-3xl p-6 flex flex-col justify-between space-y-6 hover:border-purple-500/40 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-black uppercase text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-1 rounded">
                  PACK ESTUDIO 8K
                </span>
                <Award className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="text-xl font-display font-bold text-white uppercase">FUTURA MASTER</h3>
                <p className="text-xs text-slate-400 mt-1">Máximo rendimiento multimarca sin límites de tiempo.</p>
              </div>
              <div className="pt-2">
                <span className="text-3xl font-black text-white font-mono">30</span>
                <span className="text-xs text-slate-400 font-mono"> USD · Pago Único</span>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-300 pt-2 border-t border-white/5 font-mono">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-purple-400 shrink-0" />
                  <span><strong>100 Fichas Visuales</strong> 8K Master</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-purple-400 shrink-0" />
                  <span><strong>Manual de Identidad (7 Págs PDF)</strong></span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-purple-400 shrink-0" />
                  <span>Multi-marcas y clientes ilimitados</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-purple-400 shrink-0" />
                  <span>Descargas sin marcas de agua</span>
                </li>
              </ul>
            </div>

            <a
              href={`https://wa.me/584220596313?text=${encodeURIComponent('Hola FUTURA 👋 Deseo adquirir el PACK MASTER ($30 USD · 100 Fichas sin vencimiento).')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 text-center bg-purple-500/15 hover:bg-purple-500 text-purple-300 hover:text-white font-black text-xs uppercase tracking-wider rounded-xl border border-purple-500/30 transition-all cursor-pointer block"
            >
              Comprar 100 Fichas ($30 USD)
            </a>
          </div>

        </div>

        {/* Banner Aclaratorio de Métodos de Pago y Precios */}
        <div className="mt-8 p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 shrink-0">
              <Coins className="w-4 h-4" />
            </div>
            <p className="text-xs text-slate-300 font-sans leading-relaxed">
              <strong className="text-white">Precios fijados en Dólares ($ USD):</strong> Montos fijados en Dólares ($ USD). En Bolívares (Bs) se acepta <strong className="text-emerald-400">Pago Móvil (BDV, BDT, Banco Venezolano de Crédito)</strong> al cambio oficial BCV. También puedes transferir directo por <strong className="text-amber-300">Binance Pay ($ USD)</strong>.
            </p>
          </div>
        </div>

      </section>

      {/* ── SECCIÓN 5: CIERRE DE VENTAS Y CONTACTO DIRECTO EN WHATSAPP ── */}
      <section id="garantias" className="relative z-10 py-16 px-4 sm:px-8 max-w-5xl mx-auto">
        <div className="p-8 sm:p-12 rounded-[2.5rem] bg-gradient-to-r from-surface-900 via-[#0A0D15] to-[#0D1512] border border-white/10 text-center space-y-6 shadow-2xl">
          
          <div className="w-16 h-16 rounded-full bg-[#25D366]/20 border-2 border-[#25D366] flex items-center justify-center mx-auto text-[#25D366] shadow-[0_0_30px_rgba(37,211,102,0.3)]">
            <MessageCircle className="w-8 h-8 fill-current" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl sm:text-4xl font-display font-black text-white uppercase tracking-tight">
              ¿Deseas una Recomendación o Ver una Muestra para tu Negocio?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto">
              Conversa directamente con nuestro equipo por WhatsApp. Te explicamos cómo aplica FUTURA a tu nicho (comida, ropa, servicios, autos, salud) y te habilitamos el plan que necesitas al instante.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={WHATSAPP_DIRECT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-[#25D366] hover:bg-[#1EBE5D] text-black font-black text-sm uppercase tracking-wider rounded-2xl shadow-[0_15px_40px_rgba(37,211,102,0.4)] flex items-center gap-3 transition-all transform hover:scale-105"
            >
              <MessageCircle className="w-5 h-5 fill-black" />
              <span>Chatear por WhatsApp (+58 422-0596313)</span>
            </a>

            <button
              onClick={() => onOpenAuth(true)}
              className="px-7 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/15 font-black text-sm uppercase tracking-wider rounded-2xl transition-all cursor-pointer"
            >
              Crear Cuenta Ahora
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 pt-4 text-xs text-slate-400 font-mono">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Pago Seguro Verificado
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-purple-400" />
              Activación Inmediata
            </span>
            <span className="flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" />
              Atención 1 a 1 en Venezuela
            </span>
          </div>

        </div>
      </section>

      {/* ── FOOTER Y LEGAL ── */}
      <footer className="relative z-10 border-t border-white/10 py-12 px-4 sm:px-8 text-center space-y-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-display font-black text-lg text-white">FUTURA</span>
            <span className="text-xs text-slate-500">© 2026 Future Marketing Consult. Todos los derechos reservados.</span>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400 font-mono">
            <button
              onClick={() => {
                setLegalTab('terms');
                setLegalModalOpen(true);
              }}
              className="hover:text-brand-primary underline transition-colors cursor-pointer"
            >
              Términos de Servicio
            </button>
            <span>•</span>
            <button
              onClick={() => {
                setLegalTab('privacy');
                setLegalModalOpen(true);
              }}
              className="hover:text-brand-primary underline transition-colors cursor-pointer"
            >
              Política de Privacidad
            </button>
          </div>
        </div>
      </footer>

      {/* ── MODAL LIGHTBOX DE PRODUCTO AMPLIADO ── */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[99999] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0C0E17] border border-white/15 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 text-left relative"
            >
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                <div className="aspect-square rounded-2xl overflow-hidden bg-black border border-white/10">
                  <img 
                    src={selectedProduct.imageUrl} 
                    alt={selectedProduct.title} 
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-4">
                  <span className="px-2.5 py-1 rounded bg-brand-primary/20 text-brand-primary font-mono text-[10px] font-bold uppercase">
                    {selectedProduct.badge} • {selectedProduct.categoryLabel}
                  </span>
                  
                  <h3 className="text-2xl font-display font-bold text-white leading-tight">
                    {selectedProduct.title}
                  </h3>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {selectedProduct.description}
                  </p>

                  <div className="space-y-2 text-xs font-mono text-slate-400 bg-white/5 p-4 rounded-xl border border-white/5">
                    <div><strong>Nicho:</strong> {selectedProduct.niche}</div>
                    <div><strong>Formato:</strong> {selectedProduct.dimensions}</div>
                    <div><strong>Destacado:</strong> {selectedProduct.highlight}</div>
                  </div>

                  <div className="pt-2 flex flex-col gap-2.5">
                    <button
                      onClick={() => {
                        setSelectedProduct(null);
                        onOpenAuth(true);
                      }}
                      className="w-full py-3 bg-brand-primary hover:bg-white hover:text-black text-white font-black text-xs uppercase rounded-xl transition-all cursor-pointer"
                    >
                      Generar Diseños como Este
                    </button>
                    <a
                      href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(`Hola, vi el ejemplo de "${selectedProduct.title}" en la portada de FUTURA y quisiera saber cómo solicitar algo similar para mi negocio.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 font-bold text-xs uppercase rounded-xl text-center flex items-center justify-center gap-2 transition-all"
                    >
                      <MessageCircle className="w-4 h-4 fill-current" />
                      <span>Consultar por este diseño en WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── BOTÓN FLOTANTE OMNIPRESENTE DE WHATSAPP ── */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#0C121E]/95 backdrop-blur-md border border-emerald-500/30 rounded-full shadow-2xl text-xs text-emerald-400 font-bold animate-pulse">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>¿Dudas? Chatea con FUTURA</span>
        </div>

        <a
          href={WHATSAPP_DIRECT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white flex items-center justify-center shadow-[0_10px_30px_rgba(37,211,102,0.45)] hover:scale-110 active:scale-95 transition-all group"
          title="Chatea con FUTURA en WhatsApp (+58 422-0596313)"
        >
          <MessageCircle className="w-7 h-7 fill-white text-transparent group-hover:rotate-12 transition-transform" />
        </a>
      </div>

      <LegalDocumentsModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        initialTab={legalTab}
      />

    </div>
  );
}
