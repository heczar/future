import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, FileText, Lock, X, Check, Scale, Mail, ExternalLink, Sparkles, Building2, PhoneCall } from 'lucide-react';
import EmailComposerModal from './EmailComposerModal';

interface LegalDocumentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'terms' | 'privacy';
}

export default function LegalDocumentsModal({ isOpen, onClose, initialTab = 'terms' }: LegalDocumentsModalProps) {
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>(initialTab);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState('Consulta Legal / Términos - FUTURA');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeTab]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl bg-surface-950/95 border border-white/15 rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col max-h-[90vh] z-10 text-left"
        >
          {/* Header */}
          <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight font-display flex items-center gap-2">
                  <span>Marco Legal & Condiciones de Uso</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">Dic 2026</span>
                </h3>
                <p className="text-[11px] text-slate-400 font-mono">
                  Future Marketing Consult F.P. (RIF V-24829302-7) • Ecosistema FUTURA
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-white/10 bg-black/40 px-6 pt-3 gap-2">
            <button
              onClick={() => setActiveTab('terms')}
              className={`pb-3 px-4 font-mono text-xs font-black uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                activeTab === 'terms'
                  ? 'border-brand-primary text-brand-primary'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="w-4 h-4" />
              1. Términos y Condiciones de Servicio
            </button>
            <button
              onClick={() => setActiveTab('privacy')}
              className={`pb-3 px-4 font-mono text-xs font-black uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                activeTab === 'privacy'
                  ? 'border-brand-primary text-brand-primary'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Lock className="w-4 h-4" />
              2. Política de Privacidad & Protección de Datos
            </button>
          </div>

          {/* Content Body */}
          <div 
            ref={scrollContainerRef}
            className="p-6 sm:p-8 overflow-y-auto custom-scrollbar space-y-6 text-slate-300 text-xs sm:text-sm leading-relaxed font-sans"
          >
            {activeTab === 'terms' ? (
              <div className="space-y-6">
                <div className="p-4 rounded-2xl bg-brand-primary/10 border border-brand-primary/25 flex gap-3 text-slate-300">
                  <ShieldCheck className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <p className="font-bold text-white uppercase tracking-wider">Acuerdo Legal Vinculante de Servicio</p>
                    <p className="text-slate-400">
                      El presente documento rige el acceso y uso de la plataforma digital <strong>FUTURA</strong> (en su canal web <em>futura.com.ve</em> y en su canal oficial de <em>WhatsApp Business</em>). Al registrarse, consultar asesoría o generar activos visuales, el Usuario acepta íntegramente las condiciones aquí establecidas.
                    </p>
                  </div>
                </div>

                <section className="space-y-3">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider font-mono border-b border-white/10 pb-1">
                    Cláusula 1: Objeto y Alcance del Ecosistema FUTURA
                  </h4>
                  <p>
                    <strong>FUTURA</strong> es una plataforma SaaS (<em>Software as a Service</em>) desarrollada y operada por <strong>Future Marketing Consult F.P. (RIF V-24829302-7)</strong>. Provee asistencia creativa (logotipos, flyers, carruseles, mockups 3D y copys), consultoría estratégica mediante el <strong>Sistema Pentagonal de Ejecución (SPE 5 Fases)</strong> y un <strong>Entorno de Pruebas (Sandbox)</strong> demostrativo para DOCUSCAN, VIGÍA VIAL IA, CENIT 2.0 y AssetGuard™ SHA.
                  </p>
                  <p>
                    Los servicios se prestan de manera omnicanal a través del <strong>Estudio Web (futura.com.ve)</strong> y el <strong>Canal Oficial de WhatsApp (+58 422-0596313)</strong>. Las simulaciones ejecutadas en el Entorno de Pruebas tienen carácter exclusivamente demostrativo, aplican anonimización local (<em>Zero-Retention / [DATO_PROTEGIDO]</em>) y no sustituyen dictámenes médicos, legales ni de seguridad industrial certificados.
                  </p>
                </section>

                <section className="space-y-3">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider font-mono border-b border-white/10 pb-1">
                    Cláusula 2: Licencia Comercial y Propiedad de los Activos Generados
                  </h4>
                  <ul className="list-disc pl-5 space-y-2 text-slate-300">
                    <li>
                      <strong>Licencia Universal de Explotación Comercial:</strong> El Usuario que genere y descargue piezas en FUTURA adquiere una licencia comercial mundial, perpetua, transferible y no exclusiva para usar, reproducir, imprimir, publicar y pautar publicitariamente dichos diseños en cualquier medio digital o físico para su empresa.
                    </li>
                    <li>
                      <strong>Responsabilidad sobre Logotipos y Búsqueda de Anterioridades:</strong> Las propuestas de identidad y logotipos son generadas mediante modelos de IA. <strong>FUTURA no garantiza la registrabilidad legal exclusiva ante oficinas gubernamentales de patentes y marcas (SAPI, IMPI, USPTO, etc.).</strong> Es responsabilidad exclusiva del Usuario efectuar las búsquedas de antecedentes fonéticos y gráficos antes de solicitar un registro marcario formal.
                    </li>
                    <li>
                      <strong>Material y Bocetos Suministrados:</strong> El Usuario declara ser titular o contar con las licencias sobre cualquier fotografía, logotipo o contenido que cargue a la plataforma, eximiendo a FUTURA de cualquier reclamo por derechos de autor de terceros.
                    </li>
                  </ul>
                </section>

                <section className="space-y-3">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider font-mono border-b border-white/10 pb-1">
                    Cláusula 3: Veracidad de la Información en Piezas Publicitarias
                  </h4>
                  <p>
                    El sistema procesa y renderiza con exactitud los datos de contacto suministrados por el Usuario (tales como números telefónicos, enlaces de WhatsApp, números de RIF/Cédula, listas de precios y direcciones físicas). <strong>Es responsabilidad del Usuario revisar y aprobar la estructura de datos antes del render final.</strong> FUTURA no asume responsabilidad civil o comercial por errores u omisiones en números de teléfono o precios proporcionados erróneamente por el Usuario.
                  </p>
                </section>

                <section className="space-y-3">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider font-mono border-b border-white/10 pb-1">
                    Cláusula 4: Membresías, Renders y Política de Reembolso
                  </h4>
                  <ul className="list-disc pl-5 space-y-2 text-slate-300">
                    <li>
                      <strong>Naturaleza del Cómputo:</strong> Los renders de diseño gráfico (flyers, logos, mockups) implican costos de procesamiento GPU inmediatos al ser generados.
                    </li>
                    <li>
                      <strong>No Reembolsabilidad por Discrepancia Subjetiva:</strong> Los créditos consumidos en renders completados no son reembolsables en dinero fiduciario o digital por desacuerdos de gusto personal.
                    </li>
                    <li>
                      <strong>Reposición por Falla Técnica:</strong> En caso de interrupción del servidor, fallas comprobables de API o error de render atribuible a la infraestructura de FUTURA, el soporte técnico repondrá los tokens correspondientes sin costo adicional.
                    </li>
                    <li>
                      <strong>Packs de Fichas Sin Vencimiento:</strong> Los Packs de Fichas Visuales (Pack Inicio $5, Pro Boost $15 y Master $30) son de pago único, no tienen mensualidades ni renovaciones automáticas y su saldo no caduca.
                    </li>
                  </ul>
                </section>

                <section className="space-y-3">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider font-mono border-b border-white/10 pb-1">
                    Cláusula 5: Reglas de Uso Aceptable y Prohibiciones
                  </h4>
                  <p>
                    Queda terminantemente prohibido utilizar la plataforma para:
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
                    <li>Generar material ilícito, fraudulento, difamatorio, pornográfico o que incite a la violencia.</li>
                    <li>Intentar vulnerar la seguridad perimetral, extraer claves de API o realizar ingeniería inversa de los modelos propietarios de FUTURA.</li>
                    <li>Suplantar la identidad de marcas de terceros reconocidas con fines de estafa o engaño comercial.</li>
                  </ul>
                </section>

                <section className="space-y-3">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider font-mono border-b border-white/10 pb-1">
                    Cláusula 6: Limitación de Responsabilidad
                  </h4>
                  <p>
                    Future Marketing Consult ofrece la plataforma "tal cual" y según disponibilidad. En ningún caso responderá por lucro cesante, pérdidas comerciales indirectas o interrupciones de servicios de telecomunicaciones ajenos a su control directo.
                  </p>
                </section>

                <section className="space-y-3">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider font-mono border-b border-white/10 pb-1">
                    Cláusula 7: Canal Oficial de Atención y Asistencia Legal
                  </h4>
                  <p>
                    Para cualquier requerimiento legal, soporte de cuenta o solicitud de reposición técnica, los canales oficiales y directos son:
                  </p>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold text-white uppercase">Future Marketing Consult F.P. (RIF V-24829302-7) • Dirección Legal & Soporte</p>
                      <p className="text-xs text-brand-primary font-mono font-bold">HeczarOficial@gmail.com · WhatsApp +58 422-0596313</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">Plataforma Web: https://futura.com.ve/terminos</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEmailSubject('Consulta Legal y Términos de Uso - FUTURA');
                          setEmailModalOpen(true);
                        }}
                        className="px-3 py-1.5 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Escribir Correo
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex gap-3 text-slate-300">
                  <Lock className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <p className="font-bold text-white uppercase tracking-wider">Compromiso Ético de Confidencialidad y Seguridad</p>
                    <p className="text-slate-400">
                      Tus proyectos, bocetos, nombres comerciales y datos de contacto son tratados bajo rigurosa custodia. <strong>FUTURA no vende tus datos ni utiliza tus marcas privadas para entrenar modelos públicos de terceros.</strong>
                    </p>
                  </div>
                </div>

                <section className="space-y-3">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider font-mono border-b border-white/10 pb-1">
                    1. Datos que Recopilamos
                  </h4>
                  <p>
                    Recopilamos únicamente la información necesaria para la prestación del servicio:
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
                    <li><strong>Datos de Cuenta:</strong> Correo electrónico, nombre de usuario y teléfono de contacto.</li>
                    <li><strong>Parámetros Creativos:</strong> Nombre comercial, descripciones de nicho, paletas de color y briefs suministrados voluntariamente.</li>
                    <li><strong>Archivos de Referencia:</strong> Fotografías de trabajo o bocetos de logotipo subidos para análisis de visión computacional.</li>
                  </ul>
                </section>

                <section className="space-y-3">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider font-mono border-b border-white/10 pb-1">
                    2. Finalidad del Tratamiento de Datos
                  </h4>
                  <p>
                    La información se emplea exclusivamente para:
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-slate-300">
                    <li>Generar y almacenar los activos visuales en la Bóveda de Marca del Usuario.</li>
                    <li>Procesar el control de calidad OCR y la transcripción exacta de datos en piezas publicitarias.</li>
                    <li>Gestionar la suscripción, facturación y soporte técnico directo.</li>
                  </ul>
                </section>

                <section className="space-y-3">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider font-mono border-b border-white/10 pb-1">
                    3. Protección de Fotos y Bocetos Subidos
                  </h4>
                  <p>
                    Las imágenes cargadas por el Usuario son procesadas en entornos cerrados y efímeros mediante visión artificial. Una vez sintetizada la referencia para el diseño, los datos no son indexados públicamente ni reutilizados para fines ajenos a la cuenta del Usuario.
                  </p>
                </section>

                <section className="space-y-3">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider font-mono border-b border-white/10 pb-1">
                    4. Medidas de Cifrado y Seguridad
                  </h4>
                  <p>
                    Todas las comunicaciones entre el navegador, la aplicación de WhatsApp y los servidores de FUTURA se realizan bajo cifrado SSL/TLS de 256 bits. Los datos se almacenan en infraestructura de nivel empresarial (Google Cloud Platform / Firebase) con reglas de seguridad perimetral a nivel de servidor.
                  </p>
                </section>

                <section className="space-y-3">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider font-mono border-b border-white/10 pb-1">
                    5. Derechos del Titular (Derechos ARCO)
                  </h4>
                  <p>
                    En cualquier momento, el Usuario tiene el derecho de solicitar el acceso, rectificación, exportación o eliminación total de sus datos y archivos de la Bóveda mediante solicitud escrita a nuestro canal oficial de soporte.
                  </p>
                </section>

                <section className="space-y-3">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider font-mono border-b border-white/10 pb-1">
                    6. Contacto del Delegado de Privacidad
                  </h4>
                  <p>
                    Para consultas relacionadas con la privacidad o el ejercicio de derechos sobre datos:
                  </p>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold text-white uppercase">Oficial de Privacidad • Future Marketing Consult</p>
                      <p className="text-xs text-emerald-400 font-mono font-bold">futuremarketingconsult@gmail.com</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEmailSubject('Ejercicio de Derechos de Privacidad / Datos - FUTURA');
                          setEmailModalOpen(true);
                        }}
                        className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Contactar Privacidad
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-5 border-t border-white/10 bg-white/[0.02] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-[11px] text-slate-500 font-mono text-center sm:text-left">
              Future Marketing Consult © 2026 • Todos los Derechos Reservados
            </div>
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 bg-brand-primary text-white rounded-xl font-mono text-xs font-black uppercase tracking-wider hover:bg-white hover:text-black transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              Entendido y Aceptado
            </button>
          </div>
        </motion.div>
      </div>

      {/* Email Composer Modal */}
      <EmailComposerModal
        isOpen={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
        defaultSubject={emailSubject}
      />
    </AnimatePresence>
  );
}
