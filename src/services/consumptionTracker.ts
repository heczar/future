/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { db } from '../lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

export interface ApiConsumption {
  dailyConsultsUsed: number;
  dailyConsultsLimit: number;
  monthlyConsultsUsed?: number;
  monthlyConsultsLimit?: number;
  monthlyTokensUsed: number;
  monthlyTokensLimit: number;
  monthlyImagesUsed: number;
  monthlyImagesLimit: number;
  lastResetDate: string; // YYYY-MM-DD for daily resets
}

// ═══════════════════════════════════════════════════════════════════════════
// PERÍODO DE LANZAMIENTO — Consultas ilimitadas hasta la fecha de inauguración
// A partir del día SIGUIENTE a la inauguración, entra el modelo graduado.
// Cambiar INAUGURATION_DATE para ajustar la ventana de lanzamiento.
// ═══════════════════════════════════════════════════════════════════════════
export const UNLIMITED = 999999;
export const INAUGURATION_DATE = new Date('2026-10-05T23:59:59-04:00'); // Domingo, 5 oct 2026

/** Retorna true mientras estemos en el período de lanzamiento (consultas ilimitadas para todos). */
export function isPreLaunchPeriod(): boolean {
  return new Date() <= INAUGURATION_DATE;
}

/** Días que quedan hasta la inauguración (0 si ya pasó). */
export function daysUntilInauguration(): number {
  const diff = INAUGURATION_DATE.getTime() - Date.now();
  return diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0;
}

// ─── Límites oficiales con Administración Responsable de Asesorías ───
const POST_LAUNCH_LIMITS = {
  free: {
    dailyConsultsLimit: 5,            // 5 asesorías estratégicas diarias en Demo
    monthlyConsultsLimit: 15,         // 15 asesorías mensuales en Demo
    monthlyTokensLimit: 999999999,
    monthlyImagesLimit: 1,            // 1 render de prueba gratuito (con marca de agua)
  },
  pilot: {
    dailyConsultsLimit: 30,           // 30 asesorías diarias
    monthlyConsultsLimit: 180,        // 180 asesorías mensuales
    monthlyTokensLimit: 999999999,
    monthlyImagesLimit: 25,           // 25 Renders de diseño maestro
  },
  pro: {
    dailyConsultsLimit: 100,          // 100 asesorías diarias
    monthlyConsultsLimit: 700,        // 700 asesorías mensuales
    monthlyTokensLimit: 999999999,
    monthlyImagesLimit: 70,           // 70 Renders de diseño maestro
  },
  agency: {
    dailyConsultsLimit: 300,          // 300 asesorías diarias
    monthlyConsultsLimit: 2500,       // 2.500 asesorías mensuales
    monthlyTokensLimit: 999999999,
    monthlyImagesLimit: 150,          // 150 Renders de diseño maestro
  }
};

/** Devuelve los límites correctos: Ilimitado hasta el domingo 5 oct; límite moderado de respeto a partir del lunes. */
export function getLimits(plan: keyof typeof POST_LAUNCH_LIMITS = 'free') {
  const base = POST_LAUNCH_LIMITS[plan] || POST_LAUNCH_LIMITS.free;
  if (isPreLaunchPeriod()) {
    // ¡Lanzamiento hasta el domingo 5 oct! Todo ilimitado
    return {
      ...base,
      dailyConsultsLimit: UNLIMITED,
      monthlyConsultsLimit: UNLIMITED,
    };
  }
  return base;
}

// Alias de compatibilidad — mantiene el LIMITS original para código existente
export const LIMITS = POST_LAUNCH_LIMITS;


export const TOKEN_PRICING = {
  costPerAction: {
    masterRender: 1.0,  // 1 Token por diseño maestro nuevo (Flyer o Mockup 3D)
    aiCorrection: 1.0,  // 1 Token por corrección asistida por IA
    logoProposal: 1.0,  // 1 Token por cada propuesta de logotipo generada (Lote de 4 = 4 tokens)
    logoBatch4: 4.0,    // 4 Tokens por el lote completo de 4 propuestas oficiales
    brandKitPdf: 10.0   // 10 Tokens por generación del Manual de Identidad Visual Oficial en PDF
  },
  calculateCapacity(tokens: number) {
    const safeTokens = Math.max(0, typeof tokens === 'number' ? tokens : 0);
    return {
      tokens: safeTokens,
      credits: safeTokens,
      masterRenders: Math.floor(safeTokens / 1.0),
      aiCorrections: Math.floor(safeTokens / 1.0),
      logoBatches: Math.floor(safeTokens / 4.0),
      brandKitPdfs: Math.floor(safeTokens / 10.0)
    };
  },
  plans: {
    free: {
      id: 'free',
      name: 'DEMO STARTER',
      priceUsd: 0,
      tokens: 1,
      credits: 1,
      costPerTokenUsd: 0,
      costPerCreditUsd: 0,
      costPerCorrectionUsd: 0,
      maxMasterRenders: 1,
      maxAiCorrections: 1,
      maxLogoBatches: 0,
      maxDailyConsults: 25,
      maxMonthlyConsults: 100,
      summary: '1 Token de diseño de prueba · Asesoría IA incluida'
    },
    starter: {
      id: 'starter',
      name: 'DEMO STARTER',
      priceUsd: 0,
      tokens: 1,
      credits: 1,
      costPerTokenUsd: 0,
      costPerCreditUsd: 0,
      costPerCorrectionUsd: 0,
      maxMasterRenders: 1,
      maxAiCorrections: 1,
      maxLogoBatches: 0,
      maxDailyConsults: 25,
      maxMonthlyConsults: 100,
      summary: '1 Token de diseño de prueba · Asesoría IA incluida'
    },
    pilot: {
      id: 'pilot',
      name: 'FUTURA Pilot',
      priceUsd: 10,
      tokens: 25,
      credits: 25,
      costPerTokenUsd: 0.40,
      costPerCreditUsd: 0.40,
      costPerCorrectionUsd: 0.40,
      maxMasterRenders: 25,
      maxAiCorrections: 25,
      maxLogoBatches: 6,
      maxDailyConsults: 50,
      maxMonthlyConsults: 200,
      summary: '25 Tokens de diseño · 200 consultas/mes · Asesoría IA incluida'
    },
    pro: {
      id: 'pro',
      name: 'FUTURA Pro',
      priceUsd: 22,
      tokens: 70,
      credits: 70,
      costPerTokenUsd: 0.31,
      costPerCreditUsd: 0.31,
      costPerCorrectionUsd: 0.31,
      maxMasterRenders: 70,
      maxAiCorrections: 70,
      maxLogoBatches: 17,
      maxDailyConsults: 150,
      maxMonthlyConsults: 700,
      summary: '70 Tokens de diseño · 700 consultas/mes · Asesoría IA extendida'
    },
    agency: {
      id: 'agency',
      name: 'FUTURA Agency',
      priceUsd: 45,
      tokens: 150,
      credits: 150,
      costPerTokenUsd: 0.30,
      costPerCreditUsd: 0.30,
      costPerCorrectionUsd: 0.30,
      maxMasterRenders: 150,
      maxAiCorrections: 150,
      maxLogoBatches: 37,
      maxDailyConsults: 400,
      maxMonthlyConsults: 2500,
      summary: '150 Tokens de diseño · 2500 consultas/mes · Asesoría IA prioritaria'
    }
  }
};

export const RENDER_PRICING = TOKEN_PRICING;

/**
 * Mensajes que la IA muestra cuando el usuario alcanza su límite de consultas.
 * Se inyectan en el system prompt de chatWithAdvisor.
 */
export const CONSULT_QUOTA_MESSAGES = {
  free_daily_warn: (used: number, limit: number) =>
    `⚠️ Has usado ${used} de tus ${limit} consultas diarias gratuitas. Cuando se agoten, podrás continuar mañana o activar una membresía para más consultas.`,
  free_monthly_warn: (used: number, limit: number) =>
    `⚠️ Has usado ${used} de tus ${limit} consultas gratuitas este mes. Al agotarse, necesitarás una membresía para continuar.`,
  free_exhausted: () =>
    `🚫 Has alcanzado tu límite de consultas gratuitas. Para continuar con asesoría ilimitada y acceso a diseño profesional, activa una membresía: Pilot \$10 / Pro \$22 / Agency \$45.`,
  pilot_daily_warn: (used: number, limit: number) =>
    `ℹ️ Has usado ${used}/${limit} consultas de hoy (Plan Pilot). Al llegar al límite diario, se reinicia mañana.`,
  pilot_monthly_warn: (used: number, limit: number) =>
    `ℹ️ Has usado ${used}/${limit} consultas este mes (Plan Pilot). Considera actualizar a Pro o Agency para más capacidad.`,
  pro_monthly_warn: (used: number, limit: number) =>
    `ℹ️ Has usado ${used}/${limit} consultas este mes (Plan Pro). El plan Agency ofrece 2500 consultas/mes.`,
  monthly_exhausted_paid: (planName: string) =>
    `⚠️ Alcanzaste el límite mensual de consultas de tu plan ${planName}. Tu cuota se renueva el 1° del próximo mes. Para mayor capacidad, considera actualizar tu plan.`
};

/**
 * Validates and gets/initializes user consumption from Firestore.
 */
export async function getUserConsumption(userId: string, isPremium: boolean): Promise<ApiConsumption> {
  const docRef = doc(db, 'users', userId);
  const snap = await getDoc(docRef);
  
  const todayStr = new Date().toISOString().split('T')[0];
  const userData = snap.exists() ? snap.data() : null;
  
  // Resolve plan based on Firestore property activePlan
  let activePlan = userData?.activePlan || (isPremium ? 'pro' : 'free');
  
  // Normalise obsolete plans for total database compatibility
  if (activePlan === 'copy_chat') activePlan = 'pilot';
  if (activePlan === 'starter' || activePlan === 'growth') activePlan = 'pro';
  if (activePlan === 'scale') activePlan = 'agency';
  
  const activeLimits = LIMITS[activePlan as keyof typeof LIMITS] || LIMITS.free;

  const defaultConsumption: ApiConsumption = {
    dailyConsultsUsed: 0,
    dailyConsultsLimit: activeLimits.dailyConsultsLimit,
    monthlyConsultsUsed: 0,
    monthlyConsultsLimit: activeLimits.monthlyConsultsLimit,
    monthlyTokensUsed: 0,
    monthlyTokensLimit: activeLimits.monthlyTokensLimit,
    monthlyImagesUsed: 0,
    monthlyImagesLimit: activeLimits.monthlyImagesLimit,
    lastResetDate: todayStr
  };

  if (!snap.exists()) {
    return defaultConsumption;
  }

  let cons: ApiConsumption = userData.apiConsumption || { ...defaultConsumption };

  // Sync limits to match membership tier changes dynamically, preserving custom or booster limits
  cons.dailyConsultsLimit = activeLimits.dailyConsultsLimit;
  cons.monthlyConsultsLimit = activeLimits.monthlyConsultsLimit;
  cons.monthlyTokensLimit = activeLimits.monthlyTokensLimit;
  cons.monthlyImagesLimit = userData.apiConsumption?.monthlyImagesLimit !== undefined
    ? userData.apiConsumption.monthlyImagesLimit
    : activeLimits.monthlyImagesLimit;

  // Initialize monthly consult properties if they don't exist
  if (cons.monthlyConsultsUsed === undefined) cons.monthlyConsultsUsed = 0;
  if (cons.monthlyConsultsLimit === undefined) cons.monthlyConsultsLimit = activeLimits.monthlyConsultsLimit;

  // Check if daily reset is needed
  if (cons.lastResetDate !== todayStr) {
    cons.dailyConsultsUsed = 0;
    cons.lastResetDate = todayStr;
  }

  return cons;
}

/**
 * Verifies if user has remaining quota before performing an action.
 */
export async function assertHasQuota(
  userId: string, 
  isPremium: boolean, 
  actionType: 'consult' | 'image' | 'correction' | 'strategy',
  userEmail?: string,
  requiredUnits: number = 1
): Promise<boolean> {
  const isMaster = userEmail?.toLowerCase() === 'heczaroficial@gmail.com';
  if (isMaster) return true;

  try {
    const cons = await getUserConsumption(userId, isPremium);
    const cost = actionType === 'correction' ? 1.0 : requiredUnits;
    console.log(`[QUOTA CHECK] User: ${userId}, Action: ${actionType} (${cost} cuotas), Used: Images:${cons.monthlyImagesUsed}/${cons.monthlyImagesLimit}`);
    
    if (actionType === 'consult' || actionType === 'strategy') {
      const dailyLimit = cons.dailyConsultsLimit ?? 5;
      const monthlyLimit = cons.monthlyConsultsLimit ?? 15;
      if ((cons.dailyConsultsUsed || 0) >= dailyLimit) {
        throw new Error(`CONSULT_QUOTA_EXHAUSTED: Alcanzaste tu límite diario de ${dailyLimit} asesorías SPE. Activa una membresía para ampliar tu capacidad o espera al reinicio de mañana.`);
      }
      if ((cons.monthlyConsultsUsed || 0) >= monthlyLimit) {
        throw new Error(`CONSULT_QUOTA_EXHAUSTED: Alcanzaste tu límite mensual de ${monthlyLimit} asesorías SPE. Activa o mejora tu membresía para continuar sin límites.`);
      }
    }

    if (actionType === 'image' || actionType === 'correction') {
      const limit = cons.monthlyImagesLimit !== undefined ? cons.monthlyImagesLimit : (isPremium ? 100 : 1);
      const used = cons.monthlyImagesUsed ?? 0;
      if (used + cost > limit) {
        throw new Error(`QUOTA_EXHAUSTED: Se requieren ${cost} cuotas de render y tu saldo/límite disponible es insuficiente.`);
      }
    }
  } catch (e: any) {
    if (e?.message?.includes('QUOTA_EXHAUSTED')) {
      throw e;
    }
    console.warn("[QUOTA] Error checking consumption:", e);
  }
  return true;
}

/**
 * Permite al Administrador Principal ajustar o reiniciar cuotas de asesoría de un usuario de forma responsable.
 */
export async function adminAdjustUserQuotas(
  userId: string,
  updates: Partial<Pick<ApiConsumption, 'dailyConsultsUsed' | 'dailyConsultsLimit' | 'monthlyConsultsUsed' | 'monthlyConsultsLimit' | 'monthlyImagesLimit' | 'monthlyImagesUsed'>>
): Promise<void> {
  const docRef = doc(db, 'users', userId);
  const patch: Record<string, any> = {};
  for (const [k, v] of Object.entries(updates)) {
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      patch[`apiConsumption.${k}`] = v;
    }
  }
  if (Object.keys(patch).length > 0) {
    await updateDoc(docRef, patch);
  }
}

/**
 * Registers and increments consumption metrics inside user record in Firestore.
 */
export async function trackActionConsumption(
  userId: string, 
  isPremium: boolean, 
  actionType: 'consult' | 'image' | 'correction' | 'strategy' | 'ignition_brand',
  count?: number
) {
  try {
    const docRef = doc(db, 'users', userId);
    const snap = await getDoc(docRef);
    const userData = snap.exists() ? snap.data() : null;
    
    const effectiveCount = count !== undefined 
      ? count 
      : (actionType === 'correction' ? 0.5 : 1.0);

    // Decrement credits on image and correction
    const currentCredits = userData?.credits !== undefined ? userData.credits : (isPremium ? 100 : 10);
    const creditCost = (actionType === 'image' || actionType === 'correction' || actionType === 'ignition_brand') ? effectiveCount : 0;
    const newCredits = Math.max(0, Number((currentCredits - creditCost).toFixed(1)));
    const currentDesignsCount = (userData?.designsCount || 0) + (actionType === 'image' ? 1 : 0);

    const cons = await getUserConsumption(userId, isPremium);
    
    if (actionType === 'consult') {
      cons.dailyConsultsUsed += 1;
      cons.monthlyConsultsUsed = (cons.monthlyConsultsUsed || 0) + 1;
      cons.monthlyTokensUsed += Math.floor(1200 + Math.random() * 800);
    } else if (actionType === 'strategy') {
      cons.dailyConsultsUsed += 1;
      cons.monthlyConsultsUsed = (cons.monthlyConsultsUsed || 0) + 1;
      cons.monthlyTokensUsed += Math.floor(3800 + Math.random() * 1500);
    } else if (actionType === 'image') {
      cons.monthlyImagesUsed = Number(((cons.monthlyImagesUsed || 0) + effectiveCount).toFixed(1));
    } else if (actionType === 'correction') {
      cons.monthlyImagesUsed = Number(((cons.monthlyImagesUsed || 0) + effectiveCount).toFixed(1));
    } else if (actionType === 'ignition_brand') {
      cons.dailyConsultsUsed += 1;
      cons.monthlyConsultsUsed = (cons.monthlyConsultsUsed || 0) + 1;
      cons.monthlyTokensUsed += 3500;
    }

    await updateDoc(docRef, {
      apiConsumption: cons,
      credits: newCredits,
      designsCount: currentDesignsCount
    });

    return {
      newCredits,
      cons,
      designsCount: currentDesignsCount
    };
  } catch (error) {
    console.warn("Could not record consumption inside Firestore document:", error);
    return null;
  }
}
