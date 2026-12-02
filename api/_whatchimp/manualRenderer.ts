/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * SERVER-SIDE BRAND MANUAL RENDERER (7 PÁGINAS EDITORIAL)
 * Permite a cualquier cliente de WhatsApp o Web abrir e imprimir su Manual de Marca Oficial en formato A4 apaisado.
 */

import { Request, Response } from 'express';
import { whatsAppStore } from './store.js';

function hexToRgbStr(hex: string): string {
  let c = (hex || '#000000').replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const num = parseInt(c, 16);
  if (isNaN(num)) return 'RGB(0, 0, 0)';
  return `RGB(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255})`;
}

function hexToCmykStr(hex: string): string {
  let c = (hex || '#000000').replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const num = parseInt(c, 16);
  if (isNaN(num)) return 'C:0% M:0% Y:0% K:100%';
  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;
  const k = 1 - Math.max(r, g, b);
  if (k === 1) return 'C:0% M:0% Y:0% K:100%';
  const cyan = Math.round(((1 - r - k) / (1 - k)) * 100);
  const magenta = Math.round(((1 - g - k) / (1 - k)) * 100);
  const yellow = Math.round(((1 - b - k) / (1 - k)) * 100);
  const black = Math.round(k * 100);
  return `C:${cyan}% M:${magenta}% Y:${yellow}% K:${black}%`;
}

function deriveNichePalette(brandName: string, niche: string) {
  const combined = `${brandName} ${niche}`.toLowerCase();
  
  if (/fogon|sazon|brasas|parrilla|asador|carne|leña|crioll|llan/i.test(combined)) {
    return [
      { hex: '#1C1917', name: 'Carbón Roble', role: 'Fondo Rústico & Tipografía (60%)' },
      { hex: '#C2410C', name: 'Brasa Ardiente', role: 'Acento Primario & Energía (25%)' },
      { hex: '#D97706', name: 'Ámbar Maíz Criollo', role: 'Acento Cálido & Apetito (10%)' },
      { hex: '#FEF3C7', name: 'Harina Dorada', role: 'Neutro de Luz & Textura (5%)' }
    ];
  }
  if (/burger|smash|hamburg|hotdog|papas|fast|food|tacos/i.test(combined)) {
    return [
      { hex: '#18181B', name: 'Negro Carbón', role: 'Base Sólida & Tipografía (60%)' },
      { hex: '#DC2626', name: 'Rojo Fuego Smash', role: 'Acento Primario & Impacto (25%)' },
      { hex: '#F59E0B', name: 'Cheddar Fundido', role: 'Acento Cálido & Apetito (10%)' },
      { hex: '#FEF3C7', name: 'Brioche Tostado', role: 'Neutro de Luz & Textura (5%)' }
    ];
  }
  if (/helad|postre|dulce|reposter|pasteler|sabor|crema|cafe|panader|gourmet|chocolat|torta/i.test(combined)) {
    return [
      { hex: '#881337', name: 'Granate Artesanal', role: 'Color Primario & Logotipo (60%)' },
      { hex: '#E11D48', name: 'Carmesí Frutal', role: 'Acento & Titulares (25%)' },
      { hex: '#F59E0B', name: 'Vainilla Dorada', role: 'Acento Secundario (10%)' },
      { hex: '#FFFBEB', name: 'Crema Pastelera', role: 'Fondo Neutro & Soporte (5%)' }
    ];
  }
  if (/tech|computad|reparaci|software|digital|electr|celular|laptop|audio/i.test(combined)) {
    return [
      { hex: '#0F172A', name: 'Obsidiana Carbono', role: 'Base & Estructura (60%)' },
      { hex: '#0284C7', name: 'Azul Eléctrico', role: 'Identidad Primaria (25%)' },
      { hex: '#38BDF8', name: 'Cian Neón', role: 'Acento & Circuitos (10%)' },
      { hex: '#F8FAFC', name: 'Blanco Plata', role: 'Contraste & Luz (5%)' }
    ];
  }
  if (/salud|medic|clinic|dental|odont|farma|optica|terapia|estet/i.test(combined)) {
    return [
      { hex: '#0D9488', name: 'Verde Quirúrgico', role: 'Identidad Primaria (60%)' },
      { hex: '#0284C7', name: 'Azul Cerúleo', role: 'Confianza & Respaldo (25%)' },
      { hex: '#10B981', name: 'Menta Vital', role: 'Acento Positivo (10%)' },
      { hex: '#F0FDFA', name: 'Blanco Clínico', role: 'Pureza & Soporte (5%)' }
    ];
  }
  if (/moda|boutique|lujo|joya|cosmetic|perfum|beauty|spa|eleganc/i.test(combined)) {
    return [
      { hex: '#18181B', name: 'Negro Ébano', role: 'Elegancia Primaria (60%)' },
      { hex: '#D4AF37', name: 'Oro Champagne', role: 'Acento Metálico (25%)' },
      { hex: '#71717A', name: 'Platino Satinado', role: 'Equilibrio (10%)' },
      { hex: '#FAFAFA', name: 'Seda Marfil', role: 'Lienzo & Luz (5%)' }
    ];
  }
  
  return [
    { hex: '#1E293B', name: 'Gris Grafito', role: 'Identidad Primaria (60%)' },
    { hex: '#4F46E5', name: 'Índigo Real', role: 'Acento Corporativo (25%)' },
    { hex: '#06B6D4', name: 'Cian Vibrante', role: 'Dinamismo & Energía (10%)' },
    { hex: '#F8FAFC', name: 'Blanco Puro', role: 'Soporte & Contraste (5%)' }
  ];
}

export function manualPageHandler(req: Request, res: Response) {
  const query = String(req.query.phone || req.query.query || req.query.email || '').trim();
  const brandParam = String(req.query.brand || req.query.name || '').trim();
  const cleanPhone = query.replace(/\D/g, '');

  let user = cleanPhone ? whatsAppStore.getUser(cleanPhone) : null;
  if (!user && query.includes('@')) {
    user = whatsAppStore.getUserByEmail(query);
  }

  const brandName = brandParam || user?.name || 'Fogón & Sazón';
  const niche = 'Gastronomía Criolla, Carnes a la Brasa & Restaurante Artesanal';
  const tagline = 'Cocina a la Leña, Brasas Nobles y Tradición Criolla Venezolana';
  const legalRif = user?.legalRif || 'J-50493821-0';
  const currentDate = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

  // Recopilar activos del usuario
  let logoImg = user?.brandLogoUrl || '';
  let flyerImg = '';
  let mockupImg = '';
  let sampleCopy = '';

  if (user?.creations && user.creations.length > 0) {
    user.creations.forEach((c: any) => {
      const conceptLow = (c.concept || '').toLowerCase();
      if ((c.type === 'logo' || conceptLow.includes('logo')) && !logoImg) logoImg = c.url;
      if ((c.type === 'flyer' || conceptLow.includes('flyer')) && !flyerImg) flyerImg = c.url;
      if ((c.type === 'mockup' || conceptLow.includes('mockup') || conceptLow.includes('empaque')) && !mockupImg) mockupImg = c.url;
      if ((c.type === 'copy' || conceptLow.includes('copy')) && !sampleCopy) sampleCopy = c.prompt || c.concept || '';
    });
  }

  // Fallbacks de alta calidad si no hay imagen generada aún
  if (!logoImg) {
    logoImg = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=80';
  }
  if (!flyerImg) {
    flyerImg = 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80';
  }
  if (!mockupImg) {
    mockupImg = 'https://images.unsplash.com/photo-1586880244406-556ebe35f282?w=800&auto=format&fit=crop&q=80';
  }
  if (!sampleCopy) {
    sampleCopy = `🔥¿HUELE A BRASAS? ES HORA DE VENIR A ${brandName.toUpperCase()}🔥\n\nNo hay nada que una más a la familia que una buena mesa servida con amor, cortes tiernos asados lentamente y recetas caseras de la buena.\n\n🥩 Cortes seleccionados con maduración perfecta\n🪵 Ahumado artesanal con leña 100% natural\n🌽 Acompañantes preparados al momento con ingredientes frescos\n📍 Abiertos de Miércoles a Domingo.\n📲 Reserva tu mesa familiar con descuento especial haciendo clic al link en perfil.`;
  }

  const palette = deriveNichePalette(brandName, niche);

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>${brandName} — Manual Oficial de Identidad Visual (7 Páginas)</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800;900&family=Outfit:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap');
    
    * { box-sizing: border-box; margin: 0; padding: 0; }
    
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: #0B0E14;
      color: #0F172A;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
      line-height: 1.5;
      padding: 24px 0;
    }

    @page {
      size: 297mm 210mm landscape;
      margin: 0;
    }

    .page {
      width: 297mm;
      height: 210mm;
      max-height: 210mm;
      padding: 12mm 18mm 10mm 18mm;
      margin: 20px auto;
      background: #FFFFFF;
      position: relative;
      page-break-after: always;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      box-shadow: 0 16px 40px rgba(0,0,0,0.5);
      border-radius: 4px;
    }

    @media print {
      body { background: transparent; padding: 0; }
      .page { margin: 0; box-shadow: none; border-radius: 0; page-break-after: always; }
      .no-print { display: none !important; }
    }

    .print-actions {
      max-width: 297mm;
      margin: 0 auto 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #111827;
      padding: 12px 24px;
      border-radius: 10px;
      color: #FFFFFF;
      border: 1px solid #1F2937;
    }
    .print-btn {
      background: #4F46E5;
      color: #FFFFFF;
      border: none;
      padding: 10px 22px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      font-family: 'Outfit', sans-serif;
      letter-spacing: 0.3px;
      transition: all 0.2s;
    }
    .print-btn:hover { background: #4338CA; }

    /* HEADER EDITORIAL BLANCO (Págs 2 a 7) */
    .header-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 8px;
      border-bottom: 1px solid #E2E8F0;
      margin-bottom: 8px;
    }
    .header-left { display: flex; align-items: baseline; gap: 10px; }
    .header-brand {
      font-family: 'Outfit', sans-serif;
      font-weight: 900;
      font-size: 14px;
      letter-spacing: 1px;
      color: #0F172A;
      text-transform: uppercase;
    }
    .header-doc-sub { 
      font-size: 10px; 
      color: #64748B; 
      font-weight: 600; 
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .header-section-pill {
      font-size: 9.5px;
      font-weight: 700;
      color: #3B82F6;
      background: #EFF6FF;
      border: 1px solid #DBEAFE;
      padding: 3px 12px;
      border-radius: 9999px;
      font-family: 'JetBrains Mono', monospace;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }

    /* FOOTER EDITORIAL BLANCO (Págs 2 a 7) */
    .footer-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 6px;
      border-top: 1px solid #E2E8F0;
      font-size: 8.5px;
      color: #64748B;
      font-weight: 500;
      font-family: 'Plus Jakarta Sans', sans-serif;
    }
    .footer-folio { 
      font-weight: 800; 
      color: #0F172A; 
      font-family: 'JetBrains Mono', monospace;
      letter-spacing: 1px;
    }

    .content-body { 
      flex: 1; 
      display: flex; 
      flex-direction: column; 
      justify-content: flex-start;
    }
    
    .title-row {
      margin-bottom: 10px;
    }
    .page-title {
      font-family: 'Outfit', sans-serif;
      font-size: 21px;
      font-weight: 800;
      color: #0F172A;
      letter-spacing: -0.3px;
      margin-bottom: 2px;
    }
    .page-lead {
      font-size: 10.5px;
      color: #64748B;
      max-width: 820px;
      line-height: 1.4;
    }

    .card-box {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 12px;
      padding: 16px;
    }

    /* PÁGINA 1: PORTADA OBSIDIANA (#0B0E14) */
    .cover-page-dark {
      padding: 24mm 24mm 16mm 24mm;
      background: #0B0E14 !important;
      color: #FFFFFF !important;
      border: 1px solid #1E2330 !important;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .cover-top-badge-row {
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .cover-top-pill {
      font-family: 'JetBrains Mono', monospace;
      font-size: 9.5px;
      font-weight: 600;
      color: #E2E8F0;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 9999px;
      padding: 5px 20px;
      letter-spacing: 2px;
      text-transform: uppercase;
      background: rgba(255, 255, 255, 0.03);
    }
    .cover-center-content {
      text-align: center;
      margin: auto 0;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .cover-logo-white-card {
      width: 140px;
      height: 140px;
      background: #FFFFFF;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 14px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.6);
      margin-bottom: 24px;
    }
    .cover-logo-white-card img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }
    .cover-title-brand {
      font-family: 'Outfit', sans-serif;
      font-size: 46px;
      font-weight: 900;
      letter-spacing: 2px;
      color: #FFFFFF;
      text-transform: uppercase;
      line-height: 1.1;
      margin-bottom: 8px;
    }
    .cover-subtitle-doc {
      font-size: 14px;
      font-weight: 400;
      color: #94A3B8;
      max-width: 620px;
      line-height: 1.5;
    }
    .cover-meta-grid-bottom {
      display: grid;
      grid-template-columns: 1.4fr 1fr 1fr 1fr;
      gap: 16px;
      border-top: 1px solid rgba(255, 255, 255, 0.12);
      padding-top: 14px;
      font-size: 8.5px;
      text-align: left;
    }
    .cover-meta-grid-bottom span {
      display: block;
      color: #64748B;
      font-size: 7.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 3px;
      font-family: 'JetBrains Mono', monospace;
    }
    .cover-meta-grid-bottom strong {
      color: #F8FAFC;
      font-size: 10.5px;
      font-weight: 600;
      line-height: 1.35;
      display: block;
    }
    .cover-confidential-bar {
      margin-top: 12px;
      text-align: center;
      font-family: 'JetBrains Mono', monospace;
      font-size: 7.5px;
      color: #475569;
      letter-spacing: 1.5px;
      text-transform: uppercase;
    }
  </style>
</head>
<body>

  <div class="no-print print-actions">
    <div>
      <h3 style="font-size: 14px; font-weight: 800; color: #FFFFFF; margin-bottom: 2px; letter-spacing: 0.5px;">
        ${brandName} · Manual de Identidad Visual Oficial (7 Páginas)
      </h3>
      <p style="font-size: 11px; color: #94A3B8;">
        Edición editorial A4 apaisado homologada para imprenta offset, registro comercial y pauta digital.
      </p>
    </div>
    <button class="print-btn" onclick="window.print()">
      Imprimir / Guardar como PDF
    </button>
  </div>

  <!-- PÁGINA 1: PORTADA OBSIDIANA (#0B0E14) -->
  <div class="page cover-page-dark">
    <div class="cover-top-badge-row">
      <div class="cover-top-pill">
        MANUAL OFICIAL DE IDENTIDAD VISUAL · DOSSIER COMERCIAL
      </div>
    </div>

    <div class="cover-center-content">
      <div class="cover-logo-white-card">
        <img src="${logoImg}" alt="${brandName} Logo">
      </div>
      <h1 class="cover-title-brand">${brandName}</h1>
      <p class="cover-subtitle-doc">${tagline}</p>
    </div>

    <div>
      <div class="cover-meta-grid-bottom">
        <div>
          <span>RUBRO / INDUSTRIA</span>
          <strong>${niche}</strong>
        </div>
        <div>
          <span>DIRECCIÓN CREATIVA</span>
          <strong>FUTURA Creative Studio</strong>
        </div>
        <div>
          <span>FECHA DE EMISIÓN</span>
          <strong>${currentDate}</strong>
        </div>
        <div>
          <span>ESTADO DE MARCA</span>
          <strong style="color: #34D399;">Aprobada · Producción Canónica</strong>
        </div>
      </div>
      <div class="cover-confidential-bar">
        DOCUMENTO CONFIDENCIAL DE IDENTIDAD CORPORATIVA · LICENCIA DE EXPLOTACIÓN COMERCIAL OFICIAL · RIF ${legalRif}
      </div>
    </div>
  </div>

  <!-- PÁGINA 2: 01 · ADN DE MARCA & ESTRATEGIA -->
  <div class="page">
    <div class="header-bar">
      <div class="header-left">
        <span class="header-brand">${brandName}</span>
        <span class="header-doc-sub">MANUAL DE MARCA OFICIAL</span>
      </div>
      <span class="header-section-pill">01 · ADN DE MARCA & ESTRATEGIA</span>
    </div>

    <div class="content-body">
      <div class="title-row">
        <h2 class="page-title">Concepto Rector & Posicionamiento</h2>
        <p class="page-lead">Definición conceptual y fundamentos estratégicos diseñados para asegurar liderazgo de mercado y coherencia visual en todos los puntos de contacto.</p>
      </div>

      <div style="display: grid; grid-template-columns: 1.25fr 0.75fr; gap: 16px; flex: 1;">
        <div class="card-box" style="display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="font-family: 'JetBrains Mono', monospace; font-size: 9px; color: #4F46E5; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 10px;">
              MANIFIESTO DE MARCA
            </div>
            <p style="font-size: 11px; color: #334155; line-height: 1.65; margin-bottom: 12px;">
              <strong>${brandName}</strong> nace del amor por el humo del roble, el crepitar de las brasas vivas y la mesa compartida. En nuestra cocina el tiempo no se apresura: cada corte se asa pacientemente sobre carbón vegetal seleccionado, sellando los jugos naturales y desprendiendo ese aroma inconfundible que despierta los sentidos.
            </p>
            <p style="font-size: 11px; color: #334155; line-height: 1.65;">
              Nuestra identidad gráfica rinde tributo a la nobleza del hierro forjado y la tierra fértil. No somos comida rápida; somos memoria viva, sazón criolla de verdad y la promesa de que aquí comerás como en casa de los abuelos.
            </p>
          </div>

          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 14px;">
            <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 10px; text-align: center;">
              <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5px; color: #64748B; display: block; text-transform: uppercase;">Pilar 01</span>
              <strong style="display: block; font-size: 11px; color: #0F172A; margin-top: 2px;">Fuego a la Leña</strong>
            </div>
            <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 10px; text-align: center;">
              <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5px; color: #64748B; display: block; text-transform: uppercase;">Pilar 02</span>
              <strong style="display: block; font-size: 11px; color: #0F172A; margin-top: 2px;">Cortes Selectos</strong>
            </div>
            <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 10px; text-align: center;">
              <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5px; color: #64748B; display: block; text-transform: uppercase;">Pilar 03</span>
              <strong style="display: block; font-size: 11px; color: #0F172A; margin-top: 2px;">Sazón Criolla</strong>
            </div>
          </div>
        </div>

        <div class="card-box" style="display: flex; flex-direction: column; justify-content: space-between; font-size: 10.5px;">
          <div>
            <div style="margin-bottom: 12px;">
              <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5px; color: #64748B; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px; display: block;">NICHO DE MERCADO</span>
              <strong style="display: block; font-size: 11px; color: #0F172A; margin-top: 2px;">${niche}</strong>
            </div>

            <div style="margin-bottom: 12px;">
              <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5px; color: #64748B; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px; display: block;">PÚBLICO OBJETIVO</span>
              <strong style="display: block; font-size: 11px; color: #0F172A; margin-top: 2px;">Familias, amantes de la carne a las brasas y comensales que buscan sabor tradicional con servicio impecable.</strong>
            </div>

            <div style="margin-bottom: 12px;">
              <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5px; color: #64748B; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px; display: block;">PROPUESTA DE VALOR ÚNICA (UVP)</span>
              <strong style="display: block; font-size: 11px; color: #0F172A; margin-top: 2px;">El auténtico sabor del fuego de leña de roble con cortes premium y recetas criollas transmitidas por generaciones.</strong>
            </div>

            <div style="margin-bottom: 12px;">
              <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5px; color: #64748B; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px; display: block;">ARQUETIPO DE MARCA</span>
              <strong style="display: block; font-size: 11px; color: #0F172A; margin-top: 2px;">El Cuidador & El Explorador (Hospitalidad cálida, sabor hogareño y nobleza de la tierra)</strong>
            </div>

            <div>
              <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5px; color: #64748B; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px; display: block;">ESTILO VISUAL RECTOR</span>
              <strong style="display: block; font-size: 11px; color: #0F172A; margin-top: 2px;">Rústico refinado, tonos brasa cálidos, hierro forjado, madera añeja y calidez artesanal</strong>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="footer-bar">
      <span>${brandName} · Manual de Identidad Visual</span>
      <span class="footer-folio">PÁGINA 02 / 07</span>
      <span>Generado por FUTURA Creative Studio</span>
    </div>
  </div>

  <!-- PÁGINA 3: 02 · ARQUITECTURA VISUAL DEL LOGOTIPO & 4 VARIANTES -->
  <div class="page">
    <div class="header-bar">
      <div class="header-left">
        <span class="header-brand">${brandName}</span>
        <span class="header-doc-sub">MANUAL DE MARCA OFICIAL</span>
      </div>
      <span class="header-section-pill">02 · LOGOTIPO & CONTRASTE</span>
    </div>

    <div class="content-body">
      <div class="title-row">
        <h2 class="page-title">Arquitectura Visual del Logotipo</h2>
        <p class="page-lead">Comportamiento del imagotipo maestro sobre superficies de luz y oscuridad para asegurar legibilidad milimétrica en cualquier soporte físico o digital.</p>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 12px; flex: 1; margin-bottom: 10px;">
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; padding: 12px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
          <div style="flex: 1; display: flex; align-items: center; justify-content: center; width: 100%;">
            <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px; width: 150px; height: 110px; display: flex; align-items: center; justify-content: center;">
              <img src="${logoImg}" style="max-width: 100%; max-height: 100%; object-fit: contain;">
            </div>
          </div>
          <div style="width: 100%; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #E2E8F0; padding-top: 6px; font-family: 'JetBrains Mono', monospace; font-size: 7.5px; text-transform: uppercase;">
            <span style="font-weight: 700; color: #475569;">01 · APLICACIÓN VERTICAL MAESTRA</span>
            <span style="color: #94A3B8;">PAPELERÍA, FACTURACIÓN & WEB</span>
          </div>
        </div>

        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; padding: 12px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
          <div style="flex: 1; display: flex; align-items: center; justify-content: center; width: 100%;">
            <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 10px; width: 120px; height: 110px; display: flex; align-items: center; justify-content: center;">
              <img src="${logoImg}" style="max-width: 100%; max-height: 100%; object-fit: contain;">
            </div>
          </div>
          <div style="width: 100%; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #E2E8F0; padding-top: 6px; font-family: 'JetBrains Mono', monospace; font-size: 7.5px; text-transform: uppercase;">
            <span style="font-weight: 700; color: #475569;">02 · ISOTIPO PURO (SÍMBOLO OFICIAL)</span>
            <span style="color: #94A3B8;">AVATARES, BORDADOS & FAVICON</span>
          </div>
        </div>

        <div style="background: #0B0E14; border: 1px solid #1E2330; border-radius: 12px; padding: 12px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
          <div style="flex: 1; display: flex; align-items: center; justify-content: center; width: 100%;">
            <div style="background: #111520; border: 1px solid #232838; border-radius: 8px; padding: 12px; width: 150px; height: 110px; display: flex; align-items: center; justify-content: center;">
              <img src="${logoImg}" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: brightness(1.2);">
            </div>
          </div>
          <div style="width: 100%; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #1E2330; padding-top: 6px; font-family: 'JetBrains Mono', monospace; font-size: 7.5px; text-transform: uppercase;">
            <span style="font-weight: 700; color: #E2E8F0;">03 · APLICACIÓN SOBRE FONDO OSCURO</span>
            <span style="color: #64748B;">DIGITAL, APPS & SEÑALÉTICA</span>
          </div>
        </div>

        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; padding: 12px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
          <div style="flex: 1; display: flex; align-items: center; justify-content: center; width: 100%;">
            <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px 20px; width: 220px; height: 95px; display: flex; align-items: center; justify-content: center;">
              <img src="${logoImg}" style="max-width: 100%; max-height: 100%; object-fit: contain;">
            </div>
          </div>
          <div style="width: 100%; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #E2E8F0; padding-top: 6px; font-family: 'JetBrains Mono', monospace; font-size: 7.5px; text-transform: uppercase;">
            <span style="font-weight: 700; color: #475569;">04 · LOCKUP HORIZONTAL CORPORATIVO</span>
            <span style="color: #94A3B8;">CABECERAS DE FLYER & BARRA WEB</span>
          </div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; font-size: 9px;">
        <div class="card-box" style="padding: 10px 14px;">
          <strong style="color: #0F172A; display: block; font-size: 9.5px; margin-bottom: 2px; text-transform: uppercase; font-family: 'JetBrains Mono', monospace;">
            Área de Reserva Perimetral
          </strong>
          <span style="color: #64748B; line-height: 1.4; display: block;">
            Mantén un margen libre equivalente al 20% del diámetro del isotipo alrededor de la marca para evitar invasión visual.
          </span>
        </div>
        <div class="card-box" style="padding: 10px 14px;">
          <strong style="color: #0F172A; display: block; font-size: 9.5px; margin-bottom: 2px; text-transform: uppercase; font-family: 'JetBrains Mono', monospace;">
            Tamaño Mínimo Recomendado
          </strong>
          <span style="color: #64748B; line-height: 1.4; display: block;">
            Digital: 48px de ancho. Impresión offset / litografía: mínimo 22mm de ancho para garantizar legibilidad de la tipografía.
          </span>
        </div>
        <div class="card-box" style="padding: 10px 14px;">
          <strong style="color: #0F172A; display: block; font-size: 9.5px; margin-bottom: 2px; text-transform: uppercase; font-family: 'JetBrains Mono', monospace;">
            Integridad Geométrica
          </strong>
          <span style="color: #64748B; line-height: 1.4; display: block;">
            Queda estrictamente prohibido alterar proporciones, deformar tipografía o aplicar sombras paralelas ajenas al sistema.
          </span>
        </div>
      </div>
    </div>

    <div class="footer-bar">
      <span>${brandName} · Manual de Identidad Visual</span>
      <span class="footer-folio">PÁGINA 03 / 07</span>
      <span>Generado por FUTURA Creative Studio</span>
    </div>
  </div>

  <!-- PÁGINA 4: 03 · SISTEMA CROMÁTICO & TIPOGRAFÍA -->
  <div class="page">
    <div class="header-bar">
      <div class="header-left">
        <span class="header-brand">${brandName}</span>
        <span class="header-doc-sub">MANUAL DE MARCA OFICIAL</span>
      </div>
      <span class="header-section-pill">03 · COLOR & TIPOGRAFÍA</span>
    </div>

    <div class="content-body">
      <div class="title-row">
        <h2 class="page-title">Sistema Cromático Oficial & Espécimen Tipográfico</h2>
        <p class="page-lead">Códigos maestros calibrados para reproducción offset, serigrafía y medios digitales de ultra alta fidelidad (Pantone style).</p>
      </div>

      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 14px;">
        ${palette.slice(0, 4).map((c) => `
        <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.04);">
          <div style="height: 75px; background: ${c.hex};"></div>
          <div style="padding: 10px 12px; font-family: 'JetBrains Mono', monospace; font-size: 8.5px; color: #475569;">
            <strong style="color: #0F172A; font-size: 11px; display: block; font-family: 'Outfit', sans-serif; margin-bottom: 2px;">${c.name}</strong>
            <span style="color: #64748B; font-size: 8px; display: block; margin-bottom: 6px;">${c.role || 'Calibrado'}</span>
            <div style="line-height: 1.5; color: #0F172A; font-weight: 600;">
              HEX: ${c.hex}<br>
              ${hexToRgbStr(c.hex)}<br>
              ${hexToCmykStr(c.hex)}
            </div>
          </div>
        </div>
        `).join('')}
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; flex: 1;">
        <div class="card-box" style="display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <span style="font-family: 'JetBrains Mono', monospace; font-size: 8px; color: #4F46E5; text-transform: uppercase; font-weight: 800; letter-spacing: 0.5px;">
              TIPOGRAFÍA PRIMARIA PARA TITULARES
            </span>
            <div style="font-family: 'Outfit', sans-serif; font-size: 17px; font-weight: 900; color: #0F172A; margin: 4px 0;">
              Outfit Serif / Plus Jakarta Sans (Black 900)
            </div>
            <div style="font-family: 'Outfit', sans-serif; font-size: 12px; font-weight: 800; color: #1E293B; letter-spacing: 1px; margin-bottom: 6px;">
              ABCDEFGHIJKLMNÑOPQRSTUVWXYZ<br>
              abcdefghijklmnñopqrstuvwxyz<br>
              0123456789 & # % $ ! ¿ ?
            </div>
          </div>
          <p style="font-size: 8.5px; color: #64748B; border-top: 1px solid #E2E8F0; padding-top: 6px;">
            Uso obligatorio en titulares de flyers, marquesinas, cabeceras web y señalética comercial.
          </p>
        </div>

        <div class="card-box" style="display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <span style="font-family: 'JetBrains Mono', monospace; font-size: 8px; color: #4F46E5; text-transform: uppercase; font-weight: 800; letter-spacing: 0.5px;">
              TIPOGRAFÍA SECUNDARIA PARA CUERPO & COPYS
            </span>
            <div style="font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 700; color: #0F172A; margin: 4px 0;">
              Inter / Roboto (Regular 400 & Medium 500)
            </div>
            <p style="font-size: 9.5px; color: #334155; line-height: 1.55; margin-bottom: 6px;">
              La armonía entre jerarquías tipográficas garantiza que el mensaje comercial sea comprendido en menos de 3 segundos por el consumidor. Emplear espaciado regular (tracking 0) y altura de línea 1.6 para párrafos de lectura en redes sociales y propuestas comerciales.
            </p>
          </div>
          <div style="font-family: 'JetBrains Mono', monospace; font-size: 8px; color: #64748B; border-top: 1px solid #E2E8F0; padding-top: 6px;">
            Licencia Open Source de libre uso comercial (Google Fonts).
          </div>
        </div>
      </div>
    </div>

    <div class="footer-bar">
      <span>${brandName} · Manual de Identidad Visual</span>
      <span class="footer-folio">PÁGINA 04 / 07</span>
      <span>Generado por FUTURA Creative Studio</span>
    </div>
  </div>

  <!-- PÁGINA 5: 04 · APLICACIÓN FOTORREALISTA 3D -->
  <div class="page">
    <div class="header-bar">
      <div class="header-left">
        <span class="header-brand">${brandName}</span>
        <span class="header-doc-sub">MANUAL DE MARCA OFICIAL</span>
      </div>
      <span class="header-section-pill">04 · APLICACIÓN FOTORREALISTA 3D</span>
    </div>

    <div class="content-body">
      <div class="title-row">
        <h2 class="page-title">Visualización Comercial en Entorno Real</h2>
        <p class="page-lead">Renderizado fotorrealista que valida el impacto de la marca en empaques comerciales, soportes físicos y punto de venta.</p>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; flex: 1; margin-bottom: 8px;">
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden; display: flex; flex-direction: column;">
          <div style="flex: 1; min-height: 190px; background: #000000; overflow: hidden; position: relative;">
            <img src="${mockupImg}" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
          <div style="padding: 10px 14px; background: #FFFFFF; border-top: 1px solid #E2E8F0;">
            <strong style="font-family: 'JetBrains Mono', monospace; font-size: 8.5px; color: #0F172A; text-transform: uppercase; display: block; margin-bottom: 2px;">
              EMPAQUE KRAFT TAKE-AWAY & DELIVERY
            </strong>
            <p style="font-size: 8.5px; color: #64748B; line-height: 1.4;">
              Bolsas biodegradables de papel kraft con serigrafía en tinta carbón natural y sellos térmicos de seguridad.
            </p>
          </div>
        </div>

        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden; display: flex; flex-direction: column;">
          <div style="flex: 1; min-height: 190px; background: #FFFFFF; display: flex; align-items: center; justify-content: center; padding: 14px; overflow: hidden; position: relative;">
            <img src="${logoImg}" style="max-width: 90%; max-height: 90%; object-fit: contain;">
          </div>
          <div style="padding: 10px 14px; background: #FFFFFF; border-top: 1px solid #E2E8F0;">
            <strong style="font-family: 'JetBrains Mono', monospace; font-size: 8.5px; color: #0F172A; text-transform: uppercase; display: block; margin-bottom: 2px;">
              CUCHILLERÍA & DELANTALES EN CUERO FORJADO
            </strong>
            <p style="font-size: 8.5px; color: #64748B; line-height: 1.4;">
              Aplicación grabada a fuego sobre cuero vacuno legítimo y tablas de servicio en madera curada de teca.
            </p>
          </div>
        </div>
      </div>
    </div>

    <div class="footer-bar">
      <span>${brandName} · Manual de Identidad Visual</span>
      <span class="footer-folio">PÁGINA 05 / 07</span>
      <span>Generado por FUTURA Creative Studio</span>
    </div>
  </div>

  <!-- PÁGINA 6: 05 · FLYER PUBLICITARIO 4:5 -->
  <div class="page">
    <div class="header-bar">
      <div class="header-left">
        <span class="header-brand">${brandName}</span>
        <span class="header-doc-sub">MANUAL DE MARCA OFICIAL</span>
      </div>
      <span class="header-section-pill">05 · FLYER PUBLICITARIO 4:5</span>
    </div>

    <div class="content-body">
      <div class="title-row">
        <h2 class="page-title">Campaña Publicitaria de Alto Impacto</h2>
        <p class="page-lead">Pieza publicitaria en proporción vertical calibrada para captar atención y generar conversión en Instagram, Meta Ads y vía pública.</p>
      </div>

      <div style="display: grid; grid-template-columns: 0.85fr 1.15fr; gap: 20px; flex: 1; align-items: stretch;">
        <div style="display: flex; align-items: center; justify-content: center;">
          <div style="width: 100%; max-width: 250px; aspect-ratio: 4/5; border-radius: 12px; overflow: hidden; background: #000000; box-shadow: 0 16px 36px rgba(0,0,0,0.18); border: 1px solid #E2E8F0;">
            <img src="${flyerImg}" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
        </div>

        <div class="card-box" style="display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <span style="font-family: 'JetBrains Mono', monospace; font-size: 8.5px; color: #4F46E5; font-weight: 800; letter-spacing: 0.5px; text-transform: uppercase; display: block; margin-bottom: 10px;">
              ESTRATEGIA DE COMUNICACIÓN DE LA PIEZA
            </span>

            <div style="margin-bottom: 10px;">
              <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5px; color: #64748B; text-transform: uppercase; font-weight: 700; display: block;">OBJETIVO COMERCIAL</span>
              <p style="font-size: 10.5px; color: #0F172A; font-weight: 600; margin-top: 2px;">
                Atracción directa de familias y grupos para fines de semana, destacando las parrilladas al carbón y la sazón auténtica.
              </p>
            </div>

            <div style="margin-bottom: 10px;">
              <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5px; color: #64748B; text-transform: uppercase; font-weight: 700; display: block;">GANCHO TITULAR</span>
              <p style="font-size: 10.5px; color: #0F172A; font-weight: 700; margin-top: 2px;">
                "EL AUTÉNTICO SABOR A LA LEÑA · CARNES A LAS BRASAS"
              </p>
            </div>

            <div style="margin-bottom: 10px;">
              <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5px; color: #64748B; text-transform: uppercase; font-weight: 700; display: block;">LLAMADO A LA ACCIÓN (CTA)</span>
              <p style="font-size: 10.5px; color: #0F172A; font-weight: 600; margin-top: 2px;">
                Reserva tu mesa familiar por WhatsApp · 2x1 en cócteles criollos
              </p>
            </div>

            <div>
              <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5px; color: #64748B; text-transform: uppercase; font-weight: 700; display: block;">CANALES DE DISTRIBUCIÓN ÓPTIMOS</span>
              <p style="font-size: 10px; color: #334155; margin-top: 2px;">
                Instagram Feed (4:5 vertical), campañas publicitarias en Meta Ads, afiches físicos en vitrina y catálogos de WhatsApp.
              </p>
            </div>
          </div>

          <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 8px 12px; margin-top: 8px;">
            <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5px; color: #4F46E5; font-weight: 800; text-transform: uppercase; display: block;">CONSEJO DE PAUTA PUBLICITARIA</span>
            <p style="font-size: 8.5px; color: #64748B; line-height: 1.4; margin-top: 2px;">
              Utiliza esta pieza con una segmentación geográfica local (radio de 5 a 10 km) para maximizar la tasa de respuesta en las primeras 48 horas.
            </p>
          </div>
        </div>
      </div>
    </div>

    <div class="footer-bar">
      <span>${brandName} · Manual de Identidad Visual</span>
      <span class="footer-folio">PÁGINA 06 / 07</span>
      <span>Generado por FUTURA Creative Studio</span>
    </div>
  </div>

  <!-- PÁGINA 7: 06 · VOZ DE MARCA & COPYS -->
  <div class="page">
    <div class="header-bar">
      <div class="header-left">
        <span class="header-brand">${brandName}</span>
        <span class="header-doc-sub">MANUAL DE MARCA OFICIAL</span>
      </div>
      <span class="header-section-pill">06 · VOZ DE MARCA & COPYS</span>
    </div>

    <div class="content-body">
      <div class="title-row">
        <h2 class="page-title">Guía de Voz Comercial & Textos Persuasivos</h2>
        <p class="page-lead">Estructura de mensajes, slogan de combate y copys listos para publicación comercial en redes sociales y WhatsApp Business.</p>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; flex: 1;">
        <div class="card-box" style="display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <span style="font-family: 'JetBrains Mono', monospace; font-size: 8px; color: #4F46E5; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 6px;">
              SLOGAN OFICIAL & ELEVATOR PITCH
            </span>
            <div style="font-family: 'Outfit', sans-serif; font-size: 16px; font-weight: 800; color: #0F172A; line-height: 1.35; margin-bottom: 10px;">
              "Donde el fuego cuenta historias y la sazón reúne a la familia."
            </div>
            <p style="font-size: 10px; color: #475569; line-height: 1.6; font-style: italic;">
              "${brandName} es un restaurante criollo especializado en cortes de carne a la leña, asados tradicionales y sazón de herencia, brindando un banquete memorable en un ambiente rústico y acogedor."
            </p>
          </div>

          <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 10px 12px; margin-top: 10px;">
            <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5px; color: #64748B; text-transform: uppercase; font-weight: 800; display: block; margin-bottom: 2px;">
              PILARES DEL TONO DE COMUNICACIÓN
            </span>
            <strong style="font-size: 11px; color: #0F172A; display: block;">
              Acogedor · Auténtico · Sabroso · Generoso
            </strong>
          </div>
        </div>

        <div class="card-box" style="display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <span style="font-family: 'JetBrains Mono', monospace; font-size: 8px; color: #4F46E5; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 4px;">
              COPY DE CAMPAÑA PARA INSTAGRAM / WHATSAPP
            </span>
            <strong style="font-size: 13px; color: #0F172A; display: block; margin-bottom: 8px;">
              Lanzamiento & Captación Comercial
            </strong>
            <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 10px 12px; font-size: 9.5px; color: #1E293B; line-height: 1.5; white-space: pre-line; max-height: 195px; overflow-y: auto;">
              ${sampleCopy}
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'JetBrains Mono', monospace; font-size: 8px; color: #64748B; border-top: 1px solid #E2E8F0; padding-top: 6px; margin-top: 6px;">
            <span>Estructura: AIDA (Atención + Interés + Deseo + Acción)</span>
            <span style="color: #10B981; font-weight: 700;">100% Listo para pautar</span>
          </div>
        </div>
      </div>
    </div>

    <div class="footer-bar">
      <span>${brandName} · Manual de Identidad Visual</span>
      <span class="footer-folio">PÁGINA 07 / 07</span>
      <span>Generado por FUTURA Creative Studio</span>
    </div>
  </div>

</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(200).send(html);
}
