/**
 * POST /api/auth/verifyWhatsAppCode
 *
 * FUTURA — Sección 9: Identidad de Cuenta Unificada
 * Verifica el OTP enviado por sendWhatsAppCode. Si es correcto:
 * 1. Busca o crea el documento de identidad unificada en futura_identities.
 * 2. Crea o recupera la cuenta de Firebase Auth con el uid interno.
 * 3. Devuelve un Firebase Custom Token para que el cliente haga signInWithCustomToken.
 *
 * Body: { phone, code, sessionToken }
 * Response: { firebaseCustomToken, internalId, isNewUser }
 */

import type { Request, Response } from 'express';

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('58') && digits.length >= 12) return `+${digits}`;
  if (digits.startsWith('0') && digits.length === 11) return `+58${digits.slice(1)}`;
  if (digits.length === 10) return `+58${digits}`;
  return `+${digits}`;
}

export default async function handler(req: Request, res: Response) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

  const { phone, code, sessionToken } = req.body || {};
  if (!phone || !code || !sessionToken) {
    return res.status(400).json({ message: 'Parámetros incompletos (phone, code, sessionToken requeridos).' });
  }

  const normalizedPhone = normalizePhone(String(phone));

  try {
    const { initializeApp, cert, getApps } = await import('firebase-admin/app');
    const { getFirestore, Timestamp, FieldValue } = await import('firebase-admin/firestore');
    const { getAuth } = await import('firebase-admin/auth');

    let adminApp: any;
    if (!getApps().length) {
      adminApp = initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
          clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
          privateKey: (process.env.FIREBASE_ADMIN_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
        }),
      });
    } else {
      adminApp = getApps()[0];
    }

    const db = getFirestore(adminApp);
    const authAdmin = getAuth(adminApp);

  // 1. Recuperar sesión OTP
  const sessionRef = db.collection('futura_otp_sessions').doc(String(sessionToken));
  const sessionSnap = await sessionRef.get();

  if (!sessionSnap.exists) {
    return res.status(400).json({ message: 'Sesión no válida o expirada. Solicita un nuevo código.' });
  }

  const session = sessionSnap.data()!;

  // Validar expiración
  const expiresAt: any = session.expiresAt;
  if (expiresAt?.toDate && expiresAt.toDate() < new Date()) {
    await sessionRef.delete();
    return res.status(400).json({ message: 'El código expiró. Solicita uno nuevo.' });
  }

  // Validar teléfono
  if (session.phone !== normalizedPhone) {
    return res.status(400).json({ message: 'Número de teléfono no coincide con la sesión.' });
  }

  // Validar intentos (máximo 5)
  if ((session.attempts || 0) >= 5) {
    await sessionRef.delete();
    return res.status(400).json({ message: 'Demasiados intentos fallidos. Solicita un nuevo código.' });
  }

  // Validar código
  if (String(session.otp) !== String(code).replace(/\D/g, '')) {
    await sessionRef.update({ attempts: FieldValue.increment(1) });
    return res.status(400).json({ message: 'Código incorrecto. Inténtalo de nuevo.' });
  }

  // 2. OTP válido — eliminar sesión consumida
  await sessionRef.delete();

  // 3. Buscar o crear identidad unificada en futura_identities
  const identitiesRef = db.collection('futura_identities');
  const existingQuery = await identitiesRef.where('phone', '==', normalizedPhone).limit(1).get();

  let internalId: string;
  let firebaseUid: string;
  let isNewUser = false;

  if (!existingQuery.empty) {
    // Cuenta existente
    const existingDoc = existingQuery.docs[0];
    internalId = existingDoc.id;
    const existingData = existingDoc.data();
    firebaseUid = existingData.firebaseUid || internalId;

    // Actualizar lastLoginAt
    await existingDoc.ref.update({
      lastLoginAt: Timestamp.now(),
      linkedChannels: FieldValue.arrayUnion('web'),
    });
  } else {
    // Nueva identidad — UUID como internalId
    const newId = crypto.randomUUID();
    internalId = newId;
    isNewUser = true;

    // Crear usuario Firebase con el uid = internalId
    try {
      await authAdmin.createUser({
        uid: internalId,
        displayName: normalizedPhone,
        phoneNumber: normalizedPhone,
      });
    } catch (err: any) {
      // Si ya existe el uid en Firebase Auth (raro pero posible), reutilizarlo
      if (err.code !== 'auth/uid-already-exists') throw err;
    }

    firebaseUid = internalId;

    // Crear documento de identidad unificada
    await identitiesRef.doc(internalId).set({
      internalId,
      phone: normalizedPhone,
      email: null,
      firebaseUid: internalId,
      linkedChannels: ['web'],
      verificationStatus: { phone: true, email: false },
      plan: 'free',
      credits: 15,  // créditos iniciales del plan Free
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      lastLoginAt: Timestamp.now(),
    });
  }

  // 4. Emitir Firebase Custom Token
  const customToken = await authAdmin.createCustomToken(firebaseUid, {
    internalId,
    phone: normalizedPhone,
    channel: 'whatsapp',
  });

    return res.status(200).json({
      firebaseCustomToken: customToken,
      internalId,
      isNewUser,
    });
  } catch (err: any) {
    console.error('[VERIFY WHATSAPP ERROR]', err);
    return res.status(500).json({ message: 'Error interno en verificación de código.' });
  }
}
