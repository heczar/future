/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, limit, onSnapshot, getDocs } from 'firebase/firestore';

export type AuditActionType =
  | 'MEMBERSHIP_ACTIVATION'
  | 'CREDITS_RECHARGE'
  | 'PAYMENT_APPROVAL'
  | 'PAYMENT_REJECTION'
  | 'USER_PROFILE_EDIT'
  | 'USER_ACCOUNT_DELETE'
  | 'SUPPORT_TICKET_REPLY'
  | 'SUPPORT_TICKET_STATUS_CHANGE'
  | 'AUTH_LOGIN'
  | 'AUTH_LOGOUT'
  | 'API_KEY_VALIDATION'
  | 'SECURITY_ALERT'
  | 'USER_FEEDBACK'
  | 'CUSTOM_ADJUSTMENT';

export interface AuditLogEntry {
  id?: string;
  timestamp: string;
  operatorEmail: string;
  operatorName: string;
  operatorRole: string;
  actionType: AuditActionType;
  targetUserId?: string;
  targetUserEmail?: string;
  targetUserName?: string;
  description: string;
  metadata?: {
    plan?: string;
    months?: number;
    creditsAdded?: number;
    creditsBefore?: number;
    creditsAfter?: number;
    amountUsd?: number | string;
    amountBs?: string;
    paymentMethod?: string;
    reference?: string;
    ticketId?: string;
    statusBefore?: string;
    statusAfter?: string;
    [key: string]: any;
  };
}

const LOCAL_STORAGE_KEY = 'futura_operator_audit_logs';

/**
 * Registra una acción u operación realizada por un agente o usuario autorizado.
 */
export async function logOperatorAction(
  data: Omit<AuditLogEntry, 'timestamp'>
): Promise<string | null> {
  const timestamp = new Date().toISOString();
  const operatorEmail = (data.operatorEmail || auth.currentUser?.email || 'operador_anonimo@futura.com').toLowerCase();
  const operatorName = data.operatorName || auth.currentUser?.displayName || (operatorEmail.split('@')[0] || 'Operador');
  const operatorRole = data.operatorRole || (operatorEmail === 'heczaroficial@gmail.com' ? 'Dueño Administrador' : 'Agente Autorizado');

  const fullEntry: AuditLogEntry = {
    ...data,
    timestamp,
    operatorEmail,
    operatorName,
    operatorRole
  };

  // 1. Guardar localmente para disponibilidad inmediata sin conexión
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    const existing: AuditLogEntry[] = raw ? JSON.parse(raw) : [];
    const updated = [fullEntry, ...existing].slice(0, 500); // Mantener últimos 500 logs
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  } catch (localErr) {
    console.warn("[AUDIT LOG] Error saving to localStorage:", localErr);
  }

  // 2. Guardar en Firestore para control centralizado y multi-dispositivo del Dueño
  try {
    const docRef = await addDoc(collection(db, 'audit_logs'), {
      ...fullEntry,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (fireErr: any) {
    console.warn("[AUDIT LOG] Error saving to Firestore audit_logs (saved in local buffer):", fireErr?.message || fireErr);
    return null;
  }
}

/**
 * Obtiene los registros de auditoría locales como respaldo.
 */
export function getLocalAuditLogs(): AuditLogEntry[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Valida la integridad y seguridad de las claves de API antes de enviarlas a producción.
 */
export function validateApiKeySecurity(provider: 'gemini' | 'ideogram' | 'openai', key: string): { isValid: boolean; message: string; masked: string } {
  if (!key || typeof key !== 'string' || key.trim().length === 0) {
    return { isValid: false, message: 'Clave no proporcionada', masked: '---' };
  }

  const trimmed = key.trim();
  const masked = trimmed.length > 8 ? `${trimmed.substring(0, 4)}...${trimmed.substring(trimmed.length - 4)}` : '****';

  if (trimmed.includes('YOUR_API_KEY') || trimmed.includes('PEGA_TU_CLAVE') || trimmed.length < 15) {
    return { isValid: false, message: 'Clave de prueba o marcador de posición inválido', masked };
  }

  if (provider === 'gemini') {
    const isStandard = trimmed.startsWith('AIzaSy') || trimmed.startsWith('AQ.');
    if (!isStandard && trimmed.length < 25) {
      return { isValid: false, message: 'Formato de clave de Google Gemini no reconocido', masked };
    }
  }

  return { isValid: true, message: 'Formato de clave válido y seguro', masked };
}

/**
 * Registra una reacción o calificación de calidad del usuario (like, dislike, favorite)
 * para alimentar el bucle de optimización de prompts y modelos.
 */
export async function recordUserFeedback(
  assetId: string,
  rating: 'like' | 'dislike' | 'favorite',
  assetType: string,
  brandName: string,
  engineUsed?: string
): Promise<boolean> {
  try {
    const feedbackKey = 'futura_user_feedbacks';
    const raw = localStorage.getItem(feedbackKey);
    const map = raw ? JSON.parse(raw) : {};
    map[assetId] = {
      rating,
      assetType,
      brandName,
      engineUsed: engineUsed || 'auto',
      timestamp: new Date().toISOString()
    };
    localStorage.setItem(feedbackKey, JSON.stringify(map));

    // Log to system audit
    await logOperatorAction({
      actionType: 'USER_FEEDBACK',
      operatorEmail: auth.currentUser?.email || 'usuario_anonimo@futura.com',
      operatorName: auth.currentUser?.displayName || 'Usuario Creador',
      operatorRole: 'Creador',
      description: `Valoración [${rating.toUpperCase()}] sobre ${assetType} de marca "${brandName}" (Motor: ${engineUsed || 'auto'})`,
      metadata: {
        assetId,
        rating,
        assetType,
        brandName,
        engineUsed
      }
    });

    return true;
  } catch (err) {
    console.warn('[FEEDBACK] Error saving rating:', err);
    return false;
  }
}


