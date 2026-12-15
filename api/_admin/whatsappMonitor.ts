import { Request, Response } from 'express';
import { whatsAppStore } from '../_whatchimp/store.js';
import { whatchimpClient } from '../_whatchimp/whatchimpService.js';

export default async function whatsappMonitorHandler(req: Request, res: Response) {
  const method = req.method.toUpperCase();

  // Validación de seguridad administrativa obligatoria
  const adminSecret = process.env.ADMIN_SECRET || process.env.WHATCHIMP_API_KEY;
  const provided = req.headers['x-admin-key'] || (req.headers['authorization'] ? String(req.headers['authorization']).replace(/^Bearer\s+/i, '') : '') || req.query.secret || req.query.key || (req.body && req.body.adminSecret);

  if (adminSecret && provided !== adminSecret) {
    if (req.path.endsWith('/data') || req.query.format === 'json' || method === 'POST') {
      return res.status(403).json({ error: 'Acceso denegado: Se requiere credencial administrativa autorizada.' });
    }
    return res.status(403).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Acceso Denegado | FUTURA Security</title>
        <style>
          body { background: #05060A; color: #fff; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; padding: 20px; box-sizing: border-box; }
          .card { background: #0c0d14; border: 1px solid rgba(239, 68, 68, 0.4); padding: 40px; border-radius: 24px; text-align: center; max-width: 480px; box-shadow: 0 20px 50px rgba(0,0,0,0.8); }
          h1 { color: #ef4444; font-size: 22px; margin-bottom: 12px; font-weight: 800; letter-spacing: 0.05em; }
          p { color: #94a3b8; font-size: 13px; line-height: 1.6; }
          .badge { display: inline-block; background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); padding: 6px 12px; border-radius: 8px; font-size: 11px; margin-top: 16px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="card">
          <h1>🛡️ ACCESO RESTRINGIDO</h1>
          <p>La consola de administración y base de datos de FUTURA está blindada bajo protocolo de seguridad de canal cerrado. El acceso está reservado exclusivamente para el Administrador Principal (<strong>heczaroficial@gmail.com</strong>).</p>
          <div class="badge">PROTOCOLO DE SEGURIDAD ACTIVO</div>
        </div>
      </body>
      </html>
    `);
  }

  // 1. API JSON Endpoint puro
  if (req.path.endsWith('/data') || req.query.format === 'json') {
    await whatsAppStore.syncFromCloud().catch(() => {});
    return res.json(whatsAppStore.getAllData());
  }

  // 2. Procesar Acciones Administrativas (POST)
  if (method === 'POST') {
    await whatsAppStore.syncFromCloud().catch(() => {});
    const { action, phone, email, name, plan, credits, orderId, ticketId, amount, notifyWhatsApp } = req.body || {};

    // A) Habilitación Directa Unificada (WhatsApp + Web)
    if (action === 'UNIFIED_ENABLE' && phone) {
      const user = whatsAppStore.unifiedEnableUser(
        phone,
        email || '',
        name || 'Cliente FUTURA',
        plan || 'FUTURA LITE',
        credits !== undefined ? Number(credits) : undefined
      );

      if (notifyWhatsApp !== false) {
        try {
          await whatchimpClient.sendTextMessage(
            user.phone,
            `🎉 *¡Tu Acceso a FUTURA ha sido HABILITADO!*\n\n` +
            `• Titular: *${user.name}*\n` +
            `• Membresía: *${user.plan}*\n` +
            `• Renders Disponibles: *${user.credits} Créditos*\n` +
            (user.email ? `• Correo Oficial Web: *${user.email}*\n` : '') +
            `• Portal Web: https://futura.com.ve\n\n` +
            `Tu cuenta está 100% activa. Para comenzar a generar tus flyers publicitarios comerciales en WhatsApp responde con *2* o escribe *MENU* para ver tus opciones.`
          );
        } catch (e) {
          console.warn('[ADMIN] No se pudo enviar WhatsApp de notificación:', e);
        }
      }

      return res.json({ status: 'ok', user });
    }

    // B) Aprobar Pago Bancario (Pago Móvil / Binance)
    if (action === 'APPROVE_ORDER' && orderId) {
      const result = whatsAppStore.approvePaymentOrder(orderId);
      if (result.success && result.order) {
        const user = whatsAppStore.getUser(result.order.phone);
        try {
          await whatchimpClient.sendTextMessage(
            result.order.phone,
            `🎉 *¡Tu Pago ha sido APROBADO!*

` +
            `• Concepto: *${result.order.item}*\n` +
            `• Saldo actual: *${user?.credits || 0} Créditos de Render*\n` +
            `• Membresía: *${user?.plan || 'FUTURA LITE'}*\n\n` +
            `Ya puedes generar tus diseños comerciales respondiendo con *2* o ver tu cuenta con *1*.`
          );
        } catch (e) {
          console.warn('[ADMIN] No se pudo enviar notificación de pago:', e);
        }
      }
      return res.json({ status: 'ok', result });
    }

    // C) Rechazar Pago
    if (action === 'REJECT_ORDER' && orderId) {
      const result = whatsAppStore.rejectPaymentOrder(orderId);
      return res.json({ status: 'ok', result });
    }

    // D) Recarga Manual de Créditos
    if (action === 'ADD_CREDITS' && phone && amount) {
      const newCredits = whatsAppStore.addCredits(phone, Number(amount));
      try {
        await whatchimpClient.sendTextMessage(
          phone,
          `🎁 *Recarga de Renders:* Se te han acreditado *+${amount} créditos*. Saldo actual disponible: *${newCredits} créditos*.`
        );
      } catch (e) {}
      return res.json({ status: 'ok', phone, credits: newCredits });
    }

    // E) Resetear / Borrar Usuario de Pruebas
    if (action === 'RESET_USER' && phone) {
      const result = whatsAppStore.resetUserCompletely(phone);
      return res.json({ status: 'ok', result });
    }

    // F) Resetear Todos los Prospectos del Sistema
    if (action === 'RESET_ALL_PROSPECTS') {
      const result = whatsAppStore.resetAllProspects();
      return res.json({ status: 'ok', result });
    }

    // D.2) Resetear Muestra de Prueba Gratuita (Restaurar Trial)
    if (action === 'RESET_TRIAL' && phone) {
      const restored = whatsAppStore.resetTrialUser(phone, credits !== undefined ? Number(credits) : 1);
      if (notifyWhatsApp !== false) {
        try {
          await whatchimpClient.sendTextMessage(
            restored.phone,
            `🎁 *¡Tu Muestra Gratuita Oficial en FUTURA ha sido Restaurada!* ✨🎨\n\n` +
            `Hola *${restored.name}*, hemos ajustado tu cuenta para que puedas disfrutar de tu diseño de cortesía en calidad 8K con el Motor FUTURA 2.5.\n\n` +
            `📸 *Envía ahora la fotografía de tu producto* directamente a este chat para procesar tu flyer publicitario comercial.`
          );
        } catch (e) {
          console.warn('[ADMIN] No se pudo enviar mensaje de trial restaurado:', e);
        }
      }
      return res.json({ status: 'ok', user: restored });
    }

    // E) Resolver Ticket
    if (action === 'RESOLVE_TICKET' && ticketId) {
      const result = whatsAppStore.resolveTicket(ticketId, 'Resuelto por administrador desde el panel maestro');
      return res.json({ status: 'ok', result });
    }

    // F) Actualizar Cuenta Completa desde el Editor Maestro
    if (action === 'UPDATE_USER' && phone) {
      const clean = String(phone).replace(/\D/g, '');
      const existing: any = whatsAppStore.getUser(clean) || {
        phone: clean,
        name: name || 'Cliente FUTURA',
        email: email || '',
        plan: plan || 'FUTURA LITE',
        credits: credits !== undefined ? Number(credits) : 15,
        hasWebMembership: false,
        isVerified: true,
        linkedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      if (name) existing.name = name;
      if (email !== undefined) existing.email = email;
      if (plan) existing.plan = plan;
      if (credits !== undefined) existing.credits = Number(credits);
      if (req.body.isVerified !== undefined) existing.isVerified = Boolean(req.body.isVerified);
      if (req.body.hasWebMembership !== undefined) existing.hasWebMembership = Boolean(req.body.hasWebMembership);

      whatsAppStore.saveUser(existing);
      return res.json({ status: 'ok', user: existing });
    }

    // G) Eliminar Usuario de WhatsApp
    if (action === 'DELETE_USER' && phone) {
      const clean = String(phone).replace(/\D/g, '');
      const all = whatsAppStore.getAllData();
      if (all.users[clean]) {
        delete all.users[clean];
        whatsAppStore.save();
      }
      return res.json({ status: 'ok', deleted: clean });
    }

    // H) Enviar Mensaje Informativo Directo por WhatsApp
    if (action === 'SEND_WHATSAPP_NOTICE' && phone && req.body.message) {
      const clean = String(phone).replace(/\D/g, '');
      try {
        await whatchimpClient.sendTextMessage(clean, req.body.message);
        return res.json({ status: 'ok', sent: true });
      } catch (e: any) {
        return res.status(500).json({ error: e.message || 'Error enviando WhatsApp' });
      }
    }

    return res.status(400).json({ error: 'Acción no reconocida' });
  }

  // 3. Renderizar Dashboard Maestro HTML Unificado
  const data = whatsAppStore.getAllData();
  const users = Object.values(data.users || {});
  const pendingOrders = (data.paymentOrders || []).filter(o => o.status === 'PENDING_VERIFICATION');
  const openTickets = (data.tickets || []).filter(t => t.status === 'OPEN');
  const activeMembers = users.filter(u => u.plan !== 'PROSPECTO' && u.isVerified);
  const totalCredits = users.reduce((acc, u) => acc + (u.credits || 0), 0);

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>FUTURA — Panel Maestro & Directorio Unificado</title>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #07080D;
      --card: #0F111B;
      --card-inner: #151824;
      --border: #202436;
      --accent: #10B981;
      --accent-glow: rgba(16, 185, 129, 0.25);
      --cyan: #06B6D4;
      --amber: #F59E0B;
      --rose: #F43F5E;
      --text: #F3F4F6;
      --text-muted: #94A3B8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: 'Inter', sans-serif;
      padding: 32px 24px;
      min-height: 100vh;
    }
    .top-header {
      max-width: 1280px;
      margin: 0 auto 28px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
    }
    .title-row {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .title {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.5px;
    }
    .badge-live {
      background: rgba(16, 185, 129, 0.15);
      color: var(--accent);
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 11.5px;
      font-weight: 700;
      font-family: 'Space Grotesk', sans-serif;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }
    .badge-live::before {
      content: '';
      width: 8px;
      height: 8px;
      background: var(--accent);
      border-radius: 50%;
      box-shadow: 0 0 8px var(--accent);
    }
    .quick-links {
      display: flex;
      gap: 12px;
    }
    .quick-link {
      color: var(--text-muted);
      text-decoration: none;
      font-size: 13px;
      font-weight: 600;
      padding: 6px 12px;
      border-radius: 8px;
      background: var(--card);
      border: 1px solid var(--border);
      transition: all 0.2s;
    }
    .quick-link:hover { color: #fff; border-color: var(--accent); }

    .main-grid {
      max-width: 1280px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 28px;
    }

    /* MÓDULO DE HABILITACIÓN DIRECTA */
    .enable-card {
      background: linear-gradient(135deg, #0d1f18 0%, #0c1622 100%);
      border: 1px solid rgba(16, 185, 129, 0.35);
      border-radius: 20px;
      padding: 24px 28px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    }
    .enable-title {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 18px;
      font-weight: 700;
      color: #fff;
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 6px;
    }
    .enable-subtitle {
      font-size: 13px;
      color: var(--text-muted);
      margin-bottom: 20px;
    }
    .enable-form {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      align-items: flex-end;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .form-label {
      font-size: 11.5px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #CBD5E1;
      font-weight: 600;
    }
    .form-input, .form-select {
      background: rgba(5, 7, 12, 0.8);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 10px;
      padding: 10px 14px;
      color: #fff;
      font-size: 13px;
      outline: none;
      transition: border-color 0.2s;
    }
    .form-input:focus, .form-select:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
    }
    .btn-submit {
      background: linear-gradient(135deg, #10B981 0%, #059669 100%);
      color: #000;
      border: none;
      border-radius: 10px;
      padding: 11px 20px;
      font-size: 13px;
      font-weight: 700;
      font-family: 'Space Grotesk', sans-serif;
      cursor: pointer;
      transition: all 0.2s;
      box-shadow: 0 4px 14px rgba(16, 185, 129, 0.3);
      white-space: nowrap;
      height: 42px;
    }
    .btn-submit:hover {
      filter: brightness(1.15);
      transform: translateY(-1px);
    }

    /* STATS ROW */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }
    .stat-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 18px 20px;
    }
    .stat-label {
      font-size: 12px;
      color: var(--text-muted);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 6px;
    }
    .stat-val {
      font-size: 26px;
      font-weight: 700;
      font-family: 'Space Grotesk', sans-serif;
      color: #fff;
    }

    /* SECTION CARD */
    .section-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 18px;
      overflow: hidden;
    }
    .section-header {
      padding: 18px 24px;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }
    .section-title {
      font-size: 17px;
      font-weight: 700;
      font-family: 'Space Grotesk', sans-serif;
    }
    .search-input {
      background: var(--card-inner);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 8px 14px;
      color: #fff;
      font-size: 13px;
      outline: none;
      min-width: 240px;
    }
    .search-input:focus { border-color: var(--cyan); }

    table { width: 100%; border-collapse: collapse; text-align: left; }
    th {
      padding: 12px 20px;
      font-size: 11.5px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-muted);
      border-bottom: 1px solid var(--border);
      background: rgba(255,255,255,0.015);
    }
    td {
      padding: 14px 20px;
      font-size: 13.5px;
      border-bottom: 1px solid rgba(255,255,255,0.03);
    }
    tr:hover td { background: rgba(255,255,255,0.02); }

    .pill {
      display: inline-block;
      padding: 3px 9px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      font-family: 'Space Grotesk', sans-serif;
    }
    .pill-prospecto { background: rgba(148, 163, 184, 0.15); color: #94A3B8; border: 1px solid rgba(148, 163, 184, 0.3); }
    .pill-lite { background: rgba(16, 185, 129, 0.15); color: #34D399; border: 1px solid rgba(16, 185, 129, 0.3); }
    .pill-pilot { background: rgba(6, 182, 212, 0.15); color: #22D3EE; border: 1px solid rgba(6, 182, 212, 0.3); }
    .pill-pro { background: rgba(245, 158, 11, 0.15); color: #FBBF24; border: 1px solid rgba(245, 158, 11, 0.3); }
    .pill-agency { background: rgba(244, 63, 94, 0.15); color: #FB7185; border: 1px solid rgba(244, 63, 94, 0.3); }

    .btn-sm {
      padding: 5px 10px;
      border-radius: 6px;
      font-size: 11.5px;
      font-weight: 600;
      border: none;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-approve { background: var(--accent); color: #000; font-weight: 700; }
    .btn-approve:hover { filter: brightness(1.2); }
    .btn-action { background: rgba(255,255,255,0.06); color: #fff; border: 1px solid rgba(255,255,255,0.1); margin-right: 4px; }
    .btn-action:hover { background: rgba(255,255,255,0.12); }
    .empty-state { padding: 40px 20px; text-align: center; color: var(--text-muted); font-size: 14px; }
  </style>
</head>
<body>
  <div class="top-header">
    <div class="title-row">
      <div class="title">⚡ FUTURA — Panel Maestro & Directorio Unificado</div>
      <span class="badge-live">Línea Oficial +58 422-0596313</span>
    </div>
    <div class="quick-links">
      <a href="https://app.whatchimp.com/" target="_blank" class="quick-link">↗ Live Chat WhatChimp</a>
      <a href="/" target="_blank" class="quick-link">↗ Ir a Futura Web</a>
    </div>
  </div>

  <div class="main-grid">
    <!-- MÓDULO 1: ALTA Y HABILITACIÓN DIRECTA UNIFICADA -->
    <div class="enable-card">
      <div class="enable-title">
        ⚡ Habilitación Directa de Cliente (WhatsApp + Web)
      </div>
      <div class="enable-subtitle">
        Registra o regulariza a un cliente con un solo clic. El sistema sincroniza su número, correo web, le otorga los renders y le envía una notificación inmediata por WhatsApp.
      </div>
      <form class="enable-form" onsubmit="handleUnifiedEnable(event)">
        <div class="form-group">
          <label class="form-label">Teléfono WhatsApp *</label>
          <input type="text" id="enPhone" class="form-input" placeholder="Ej: 584129486239" required />
        </div>
        <div class="form-group">
          <label class="form-label">Correo Oficial Web (futura.com.ve)</label>
          <input type="email" id="enEmail" class="form-input" placeholder="cliente@gmail.com" />
        </div>
        <div class="form-group">
          <label class="form-label">Nombre / Marca</label>
          <input type="text" id="enName" class="form-input" placeholder="Ej: Pizzería Napoli" />
        </div>
        <div class="form-group">
          <label class="form-label">Membresía</label>
          <select id="enPlan" class="form-select" onchange="updateDefaultCredits()">
            <option value="FUTURA LITE">FUTURA LITE (WhatsApp - $15)</option>
            <option value="PILOT">PILOT ($25 - 25 renders + Web)</option>
            <option value="PRO">PRO ($50 - 70 renders + Mockups 3D)</option>
            <option value="AGENCY">AGENCY ($100 - 150 renders + Manual)</option>
          </select>
        </div>
        <div class="form-group" style="max-width: 130px;">
          <label class="form-label">Renders Iniciales</label>
          <input type="number" id="enCredits" class="form-input" value="15" />
        </div>
        <div>
          <button type="submit" class="btn-submit">⚡ Habilitar Acceso</button>
        </div>
      </form>
    </div>

    <!-- MÓDULO 2: MÉTRICAS GENERALES -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Clientes en Directorio</div>
        <div class="stat-val">${users.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Membresías Habilitadas</div>
        <div class="stat-val" style="color: var(--accent);">${activeMembers.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Renders Totales Disponibles</div>
        <div class="stat-val" style="color: var(--cyan);">${totalCredits}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Pagos por Conciliar</div>
        <div class="stat-val" style="color: ${pendingOrders.length > 0 ? 'var(--amber)' : '#fff'};">${pendingOrders.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Tickets de Soporte</div>
        <div class="stat-val" style="color: ${openTickets.length > 0 ? 'var(--rose)' : '#fff'};">${openTickets.length}</div>
      </div>
    </div>

    <!-- MÓDULO 3: DIRECTORIO UNIFICADO EN VIVO -->
    <div class="section-card">
      <div class="section-header">
        <div class="section-title">📱 Directorio Maestro de Clientes y Teléfonos</div>
        <input type="text" id="searchInput" class="search-input" placeholder="🔍 Buscar por teléfono, correo o nombre..." oninput="filterDirectory()" />
      </div>
      ${users.length === 0 ? `
        <div class="empty-state">
          No hay usuarios registrados aún. Utiliza el formulario superior para habilitar el primer cliente o espera a que alguien escriba a WhatsApp.
        </div>
      ` : `
        <table>
          <thead>
            <tr>
              <th>Teléfono</th>
              <th>Correo Web</th>
              <th>Titular</th>
              <th>Membresía</th>
              <th>Renders</th>
              <th>Estado</th>
              <th style="text-align: right;">Acciones Rápidas</th>
            </tr>
          </thead>
          <tbody id="directoryBody">
            ${users.map(u => `
              <tr data-search="${(u.phone + ' ' + (u.email || '') + ' ' + (u.name || '')).toLowerCase()}">
                <td><strong>+${u.phone}</strong></td>
                <td>${u.email ? `<span style="color: var(--cyan); font-family: monospace;">${u.email}</span>` : '<span style="color: var(--text-muted); font-style: italic;">Sin vincular</span>'}</td>
                <td>${u.name || 'Emprendedor'}</td>
                <td>
                  <span class="pill pill-${u.plan.toLowerCase().replace(/[^a-z]/g, '')}">
                    ${u.plan}
                  </span>
                </td>
                <td><strong style="color: ${u.credits > 0 ? 'var(--accent)' : 'var(--rose)'};">${u.credits}</strong></td>
                <td>
                  ${u.isVerified && u.plan !== 'PROSPECTO'
                    ? '<span style="color: var(--accent); font-weight: 600; font-size: 12px;">✅ Habilitado</span>'
                    : '<span style="color: var(--text-muted); font-weight: 600; font-size: 12px;">🔒 Prospecto</span>'}
                </td>
                <td style="text-align: right;">
                  <button class="btn-sm btn-action" onclick="quickAddCredits('${u.phone}')">+ Recargar</button>
                  <button class="btn-sm btn-action" onclick="quickEditPlan('${u.phone}', '${u.email || ''}', '${u.name || ''}')">Editar</button>
                  <a href="https://web.whatsapp.com/send?phone=${u.phone}" target="_blank" class="btn-sm btn-action" style="text-decoration:none; display:inline-block;">Chat</a>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `}
    </div>

    <!-- MÓDULO 4: PAGOS POR VALIDAR -->
    <div class="section-card">
      <div class="section-header">
        <div class="section-title">💳 Órdenes de Pago Reportadas por WhatsApp</div>
      </div>
      ${(data.paymentOrders || []).length === 0 ? `
        <div class="empty-state">No hay órdenes de pago registradas por el momento.</div>
      ` : `
        <table>
          <thead>
            <tr>
              <th>ID Orden</th>
              <th>Teléfono</th>
              <th>Plan</th>
              <th>Monto</th>
              <th>Método / Ref</th>
              <th>Estado</th>
              <th style="text-align: right;">Acción</th>
            </tr>
          </thead>
          <tbody>
            ${(data.paymentOrders || []).map(o => `
              <tr>
                <td><code>${o.id}</code></td>
                <td>+${o.phone}</td>
                <td><strong>${o.item}</strong></td>
                <td>$${o.amountUsd} USD</td>
                <td><strong>${o.paymentMethod}</strong>: <code style="color: var(--amber);">${o.reference}</code></td>
                <td>
                  <span class="pill" style="background: ${o.status === 'APPROVED' ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)'}; color: ${o.status === 'APPROVED' ? 'var(--accent)' : 'var(--amber)'};">
                    ${o.status}
                  </span>
                </td>
                <td style="text-align: right;">
                  ${o.status === 'PENDING_VERIFICATION' ? `
                    <button class="btn-sm btn-approve" onclick="approvePayment('${o.id}')">✓ Aprobar & Habilitar</button>
                    <button class="btn-sm btn-action" style="color: var(--rose);" onclick="rejectPayment('${o.id}')">✕</button>
                  ` : '—'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `}
    </div>
  </div>

  <script>
    function updateDefaultCredits() {
      const plan = document.getElementById('enPlan').value;
      const creditsInput = document.getElementById('enCredits');
      if (plan === 'FUTURA LITE') creditsInput.value = '15';
      if (plan === 'PILOT') creditsInput.value = '25';
      if (plan === 'PRO') creditsInput.value = '70';
      if (plan === 'AGENCY') creditsInput.value = '150';
    }

    async function handleUnifiedEnable(e) {
      e.preventDefault();
      const phone = document.getElementById('enPhone').value.trim();
      const email = document.getElementById('enEmail').value.trim();
      const name = document.getElementById('enName').value.trim();
      const plan = document.getElementById('enPlan').value;
      const credits = Number(document.getElementById('enCredits').value);

      if (!phone) return alert('Debes ingresar el número de teléfono');

      const res = await fetch('/api/admin/whatsapp/monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'UNIFIED_ENABLE',
          phone,
          email,
          name,
          plan,
          credits,
          notifyWhatsApp: true
        })
      });

      if (res.ok) {
        alert('✅ Cliente habilitado exitosamente y notificado por WhatsApp.');
        window.location.reload();
      } else {
        alert('Error habilitando cliente');
      }
    }

    function filterDirectory() {
      const q = document.getElementById('searchInput').value.toLowerCase();
      const rows = document.querySelectorAll('#directoryBody tr');
      rows.forEach(r => {
        const text = r.getAttribute('data-search') || '';
        r.style.display = text.includes(q) ? '' : 'none';
      });
    }

    async function quickAddCredits(phone) {
      const amount = prompt('¿Cuántos renders deseas acreditar a +' + phone + '?', '15');
      if (!amount || isNaN(Number(amount))) return;
      const res = await fetch('/api/admin/whatsapp/monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'ADD_CREDITS', phone, amount: Number(amount) })
      });
      if (res.ok) window.location.reload();
    }

    function quickEditPlan(phone, email, name) {
      document.getElementById('enPhone').value = phone;
      document.getElementById('enEmail').value = email;
      document.getElementById('enName').value = name;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function approvePayment(orderId) {
      if (!confirm('¿Deseas confirmar este pago y acreditar la membresía al cliente?')) return;
      const res = await fetch('/api/admin/whatsapp/monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'APPROVE_ORDER', orderId })
      });
      if (res.ok) window.location.reload();
    }

    async function rejectPayment(orderId) {
      if (!confirm('¿Rechazar esta orden?')) return;
      const res = await fetch('/api/admin/whatsapp/monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'REJECT_ORDER', orderId })
      });
      if (res.ok) window.location.reload();
    }
  </script>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.send(html);
}
