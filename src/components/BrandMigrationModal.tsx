/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * FUTURA Creative Suite - Brand Migration & Onboarding Modal
 * Permite a los clientes con identidad gráfica existente (logotipo, colores, RIF)
 * migrar su marca al ecosistema FUTURA y comenzar a diseñar de inmediato.
 */

import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  Sparkles, 
  X, 
  Check, 
  Building2, 
  Palette, 
  ShieldCheck, 
  FileText,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ProjectContext } from '../types';

interface BrandMigrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBrandCreated: (newBrand: ProjectContext) => void;
}

export default function BrandMigrationModal({
  isOpen,
  onClose,
  onBrandCreated
}: BrandMigrationModalProps) {
  const [brandName, setBrandName] = useState('');
  const [niche, setNiche] = useState('');
  const [legalRif, setLegalRif] = useState('');
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [primaryColor, setPrimaryColor] = useState('#00F5FF');
  const [secondaryColor, setSecondaryColor] = useState('#3B82F6');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Extraer colores predominantes del logo cargado
  const extractColorsFromLogo = (dataUrl: string) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 64, 64);
        const data = ctx.getImageData(0, 0, 64, 64).data;

        const colorCounts: { [hex: string]: number } = {};
        for (let i = 0; i < data.length; i += 16) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          // Ignorar píxeles transparentes o blancos/negros puros
          if (a < 80) continue;
          if (r > 240 && g > 240 && b > 240) continue;
          if (r < 15 && g < 15 && b < 15) continue;

          const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
          colorCounts[hex] = (colorCounts[hex] || 0) + 1;
        }

        const sorted = Object.entries(colorCounts).sort((a, b) => b[1] - a[1]);
        if (sorted.length > 0) setPrimaryColor(sorted[0][0]);
        if (sorted.length > 1) setSecondaryColor(sorted[1][0]);
      } catch (e) {
        console.warn('Could not auto-extract logo colors:', e);
      }
    };
    img.src = dataUrl;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Por favor selecciona una imagen válida (PNG, SVG, JPG o WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const res = event.target?.result as string;
      if (res) {
        setLogoPreview(res);
        extractColorsFromLogo(res);
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) {
      setErrorMsg('Por favor introduce el nombre de tu marca o negocio.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const cleanName = brandName.trim();
      const cleanNiche = niche.trim() || 'Comercio & Servicios';
      const cleanRif = legalRif.trim().toUpperCase();

      const newBrandDoc: any = {
        name: cleanName,
        description: cleanNiche,
        legalRif: cleanRif,
        logos: logoPreview ? [logoPreview] : [],
        trainingMaterial: [],
        savedFlyers: [],
        methodology: 'SPE',
        brandGuidelines: {
          primaryColor: primaryColor,
          secondaryColor: secondaryColor,
          tone: 'Comercial de Alto Impacto',
          instagram: ''
        },
        ownerId: auth.currentUser?.uid || 'guest_user',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      let createdId = `local_brand_${Date.now()}`;

      if (auth.currentUser) {
        const docRef = await addDoc(collection(db, 'projects'), newBrandDoc);
        createdId = docRef.id;
      }

      const completedBrand: ProjectContext = {
        id: createdId,
        ...newBrandDoc
      };

      onBrandCreated(completedBrand);
      onClose();
    } catch (err: any) {
      console.error('Error migrating brand:', err);
      setErrorMsg('No se pudo guardar la marca: ' + (err?.message || 'Error de conexión'));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-lg bg-[#0A0D18] border border-brand-primary/30 rounded-2xl shadow-2xl p-6 overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Subtle background glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-brand-primary/15 rounded-full blur-3xl pointer-events-none" />

          {/* Modal Header */}
          <div className="flex items-start justify-between pb-4 border-b border-white/10 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-primary/10 border border-brand-primary/30 flex items-center justify-center text-brand-primary">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  Migrar Marca a FUTURA
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                    Identidad Existente
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  Carga tu logotipo oficial y colores para crear flyers 8K al instante.
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Brand Name */}
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-brand-primary" />
                Nombre del Negocio o Marca *
              </label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="Ej: Charcutería El Sabor, Franelas Urban, etc."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 text-sm focus:outline-none focus:border-brand-primary/60 transition-colors"
                required
              />
            </div>

            {/* Niche / Activity */}
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-brand-primary" />
                Rubro o Productos Principales
              </label>
              <input
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="Ej: Charcutería, embutidos y quesos | Ropa deportiva"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 text-sm focus:outline-none focus:border-brand-primary/60 transition-colors"
              />
            </div>

            {/* Logo Upload Box */}
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <UploadCloud className="w-3.5 h-3.5 text-brand-primary" />
                Logotipo Oficial de la Marca (PNG / SVG / JPG)
              </label>

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-white/15 hover:border-brand-primary/50 bg-white/[0.02] hover:bg-white/[0.04] rounded-xl p-4 transition-all cursor-pointer flex flex-col items-center justify-center gap-2 group text-center"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {logoPreview ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-24 h-24 rounded-lg bg-black/40 border border-white/10 p-2 flex items-center justify-center overflow-hidden">
                      <img
                        src={logoPreview}
                        alt="Logo preview"
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                    <span className="text-[11px] text-brand-primary font-medium group-hover:underline">
                      Cambiar logotipo
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-brand-primary group-hover:bg-brand-primary/10 transition-colors">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-200">
                        Haz clic para subir el logo de tu marca
                      </p>
                      <p className="text-[10.5px] text-slate-400 mt-0.5">
                        PNG con fondo transparente recomendado (o cualquier fondo)
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Brand Colors */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10.5px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Palette className="w-3 h-3 text-brand-primary" />
                  Color Primario
                </label>
                <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-white/5 border border-white/10">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-7 h-7 rounded-lg border-0 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={primaryColor.toUpperCase()}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-full bg-transparent text-xs font-mono text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Palette className="w-3 h-3 text-brand-primary" />
                  Color Secundario
                </label>
                <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-white/5 border border-white/10">
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="w-7 h-7 rounded-lg border-0 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={secondaryColor.toUpperCase()}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="w-full bg-transparent text-xs font-mono text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Legal RIF (Optional) */}
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  RIF Legal (Opcional)
                </span>
                <span className="text-[10px] text-slate-400 font-normal">Solo si tienes registro</span>
              </label>
              <input
                type="text"
                value={legalRif}
                onChange={(e) => setLegalRif(e.target.value)}
                placeholder="Ej: J-12345678-0 o V-12345678-9 (dejar vacío si no tienes)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 text-sm focus:outline-none focus:border-brand-primary/60 transition-colors uppercase font-mono"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Si no tienes RIF, déjalo en blanco. Tus piezas se diseñarán con estética limpia sin sello legal.
              </p>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-brand-primary to-blue-600 hover:from-brand-primary/90 hover:to-blue-500 text-black font-bold text-sm tracking-wide transition-all shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Guardando Marca en Bóveda...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Migrar Marca y Empezar a Diseñar</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
