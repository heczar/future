/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * OPERATIONS LEDGER SERVICE — REGISTRO HISTÓRICO Y FINANCIERO EN VIVO
 * Registra cada inferencia de Together AI (Ideogram / FLUX), créditos consumidos,
 * tipo de entregable generado, hora exacta del render y costo acumulado.
 */

import ledgerInitialData from './operationsLedgerData.json';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export interface LedgerEvent {
  id?: string;
  timestamp: string;
  localTime?: string;
  type: 'LOGO_GENERATION' | 'FLYER_GENERATION' | 'MOCKUP_GENERATION' | 'COPY_GENERATION' | 'BRAND_KIT_EXPORT' | 'BASELINE_AUDIT_CHECKPOINT';
  description: string;
  modelUsed?: string;
  estimatedCostUsd: number;
  creditsDeducted: number;
  brandName?: string;
  userEmail?: string;
  prompt?: string;
  metadata?: Record<string, any>;
  snapshot?: any;
}

export interface OperationsLedgerState {
  baseline: {
    timestamp: string;
    initialRequests: number;
    initialSpendUsd: number;
    averageCostPerRequest: number;
    togetherModel: string;
  };
  current: {
    totalRequests: number;
    totalSpendUsd: number;
    averageCostPerRequest: number;
    newGenerationsSinceBaseline: number;
    newSpendSinceBaseline: number;
    generationsByType: {
      logos: number;
      flyers: number;
      mockups: number;
      copys: number;
      brandKits: number;
    };
    creditsConsumed: number;
    lastUpdated: string;
  };
  events: LedgerEvent[];
}

const LOCAL_STORAGE_LEDGER_KEY = 'futura_operations_ledger_v1';

export function getOperationsLedger(): OperationsLedgerState {
  if (typeof window === 'undefined') {
    return ledgerInitialData as OperationsLedgerState;
  }

  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_LEDGER_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Sincronizar baseline oficial si la guardada es anterior
      if (!parsed.baseline || parsed.baseline.initialRequests < ledgerInitialData.baseline.initialRequests) {
        parsed.baseline = ledgerInitialData.baseline;
        if (parsed.current.totalRequests < ledgerInitialData.current.totalRequests) {
          parsed.current.totalRequests = ledgerInitialData.current.totalRequests;
          parsed.current.totalSpendUsd = ledgerInitialData.current.totalSpendUsd;
          parsed.current.averageCostPerRequest = ledgerInitialData.current.averageCostPerRequest;
        }
      }
      return parsed;
    }
  } catch (err) {
    console.warn("Could not read operations ledger from localStorage:", err);
  }

  return ledgerInitialData as OperationsLedgerState;
}

export function recordOperationEvent(event: Omit<LedgerEvent, 'timestamp' | 'localTime'>): OperationsLedgerState {
  const state = getOperationsLedger();
  const now = new Date();
  const timestamp = now.toISOString();
  
  const timeStr = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const dateStr = now.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const localTime = `${timeStr} · ${dateStr}`;

  const newEvent: LedgerEvent = {
    ...event,
    timestamp,
    localTime
  };

  const cost = event.estimatedCostUsd || 0;
  const credits = event.creditsDeducted || 0;

  state.current.totalRequests += 1;
  state.current.newGenerationsSinceBaseline += 1;
  state.current.totalSpendUsd = Math.round((state.current.totalSpendUsd + cost) * 1000) / 1000;
  state.current.newSpendSinceBaseline = Math.round((state.current.newSpendSinceBaseline + cost) * 1000) / 1000;
  state.current.creditsConsumed += credits;
  state.current.lastUpdated = timestamp;

  if (state.current.totalRequests > 0) {
    state.current.averageCostPerRequest = Math.round((state.current.totalSpendUsd / state.current.totalRequests) * 10000) / 10000;
  }

  if (event.type === 'LOGO_GENERATION') state.current.generationsByType.logos += 1;
  else if (event.type === 'FLYER_GENERATION') state.current.generationsByType.flyers += 1;
  else if (event.type === 'MOCKUP_GENERATION') state.current.generationsByType.mockups += 1;
  else if (event.type === 'COPY_GENERATION') state.current.generationsByType.copys += 1;
  else if (event.type === 'BRAND_KIT_EXPORT') state.current.generationsByType.brandKits += 1;

  state.events.unshift(newEvent);
  if (state.events.length > 300) {
    state.events = state.events.slice(0, 300);
  }

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(LOCAL_STORAGE_LEDGER_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("Could not save operations ledger:", err);
    }
  }

  // Sincronizar con la API centralizada del servidor (/api/admin/inference-logs) para tiempo real
  if (typeof window !== 'undefined') {
    fetch('/api/admin/inference-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newEvent)
    }).catch(apiErr => console.warn("Could not sync inference log to server API:", apiErr));
  }

  // Persistir en Firestore en la colección 'inference_logs' para auditoría centralizada
  try {
    if (db) {
      addDoc(collection(db, 'inference_logs'), {
        ...newEvent,
        serverCreatedAt: serverTimestamp()
      }).catch(fireErr => console.warn("Could not save to firestore inference_logs:", fireErr));
    }
  } catch (cloudErr) {
    console.warn("Error queuing inference audit log to cloud:", cloudErr);
  }

  return state;
}

export async function fetchServerInferenceLogs(): Promise<{
  success: boolean;
  baseline?: any;
  current?: any;
  events: LedgerEvent[];
}> {
  try {
    const res = await fetch('/api/admin/inference-logs', {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });
    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch (err) {
    console.warn("Could not fetch server inference logs:", err);
  }
  return {
    success: false,
    events: []
  };
}

