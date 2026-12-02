/**
 * POST /api/auth/sendWhatsAppCode
 *
 * FUTURA — Sección 9: Identidad de Cuenta Unificada
 * Genera un OTP de 6 dígitos, lo almacena en Firestore (futura_otp_sessions)
 * con un TTL de 10 minutos, y lo envía al cliente por WhatsApp via WhatChimp.
 *
 * Body: { phone: string }  — número sin espacios, con o sin código de país
 * Response: { sessionToken: string }  — token UUID para la sesión de verificación
 */

import type { Request, Response } from 'express';
import { randomInt } from 'crypto';

// ── Firebase Admin init (dynamic singleton) ─────────────────────────────────
let adminDbInstance: any = null;
async function getAdminDb() {
  if (adminDbInstance) return adminDbInstance;
  try {
    const { initializeApp, cert, getApps } = await import('firebase-admin/app');
    const { getFirestore } = await import('firebase-admin/firestore');
    if (!getApps().length) {
      initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
          clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
          privateKey: (process.env.FIREBASE_ADMIN_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
        }),
      });
    }
    adminDbInstance = getFirestore();
  } catch (err: any) {
    console.warn('[AUTH] Firebase admin error:', err?.message);
  }
  return adminDbInstance;
}

// ── Normalize phone to E.164 (Venezuelan default) ────────────────────────────
function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('58') && digits.length >= 12) return `+${digits}`;
  if (digits.startsWith('0') && digits.length === 11) return `+58${digits.slice(1)}`;
  if (digits.length === 10) return `+58${digits}`;
  return `+${digits}`;
}

// ── Send WhatsApp message via WhatChimp ──────────────────────────────────────
async function sendWhatsAppOTP(phone: string, code: string): Promise<void> {
  const apiKey = process.env.WHATCHIMP_API_KEY || '23786|3qkb0PUX4W5pYdvWJnCH6kb7RGq1NVOHyoXkop2vbe031d8d';
  const phoneId = process.env.WHATCHIMP_PHONE_ID || '1260565310482666';
  if (!apiKey || !phoneId) throw new Error('Credenciales de WhatChimp no configuradas');

  const cleanPhone = phone.replace(/\D/g, '');
  const messageText = 
    `🔐 *FUTURA — Código de Verificación*\n\n` +
    `Tu código de acceso es:\n\n` +
    `*${code}*\n\n` +
    `⏱ Válido por 10 minutos. No lo compartas con nadie.\n` +
    `Si no solicitaste este código, ignora este mensaje.`;

  const params = new URLSearchParams();
  params.append('apiToken', apiKey);
  params.append('phone_number_id', phoneId);
  params.append('phone_number', cleanPhone);
  params.append('message', messageText);

  const res = await fetch('https://app.whatchimp.com/api/v1/whatsapp/send', {
    method: 'POST',
    body: params
  });

  const data: any = await res.json().catch(() => ({}));
  if (!res.ok || data.status === '0' || data.status === 0) {
    if (data.message && data.message.includes('outside 24 hour window')) {
      throw new Error('Para recibir códigos por WhatsApp, primero escribe "Hola" a nuestro WhatsApp oficial (+58 422 0596313) para abrir tu canal de sesión, o ingresa con tu Correo/Google.');
    }
    throw new Error(data.message || 'Error al despachar el código vía WhatsApp.');
  }
}

// ── Main handler ─────────────────────────────────────────────────────────────
export default async function handler(req: Request, res: Response) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

  const { phone } = req.body || {};
  if (!phone || typeof phone !== 'string' || phone.replace(/\D/g, '').length < 10) {
    return res.status(400).json({ message: 'Número de teléfono inválido.' });
  }

  const normalizedPhone = normalizePhone(phone);
  const otp = String(randomInt(100000, 999999)); // 6 dígitos seguros
  const sessionToken = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // +10 min

  try {
    const db = await getAdminDb();
    if (db) {
      // Guardar sesión OTP en Firestore
      await db.collection('futura_otp_sessions').doc(sessionToken).set({
        phone: normalizedPhone,
        otp,
        expiresAt,
        createdAt: new Date().toISOString(),
        attempts: 0,
      });
    }

    // Enviar por WhatsApp
    await sendWhatsAppOTP(normalizedPhone, otp);

    return res.status(200).json({ sessionToken });
  } catch (err: any) {
    console.error('[sendWhatsAppCode] Error:', err);
    return res.status(500).json({ message: err.message || 'Error interno al enviar el código.' });
  }
}
