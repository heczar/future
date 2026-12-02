import fs from 'fs';
import path from 'path';

export interface ServerInferenceLog {
  id: string;
  timestamp: string;
  localTime: string;
  type: 'LOGO_GENERATION' | 'FLYER_GENERATION' | 'MOCKUP_GENERATION' | 'COPY_GENERATION' | 'BRAND_KIT_EXPORT' | 'BASELINE_AUDIT_CHECKPOINT';
  description: string;
  modelUsed: string;
  estimatedCostUsd: number;
  creditsDeducted: number;
  brandName: string;
  userEmail: string;
  prompt: string;
  metadata?: Record<string, any>;
}

// In-memory array for fast access
let memoryLogs: ServerInferenceLog[] = [];

function getStoragePath(): string {
  // En Vercel Serverless o Linux, /tmp es la única ruta con permisos de lectura/escritura
  if (process.env.VERCEL || process.platform !== 'win32') {
    return '/tmp/futura_inference_logs.json';
  }
  try {
    const dataDir = path.resolve(process.cwd(), '.data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    return path.join(dataDir, 'inference_logs.json');
  } catch (e) {
    return path.join(process.env.TEMP || '/tmp', 'futura_inference_logs.json');
  }
}

function loadLogs(): ServerInferenceLog[] {
  try {
    const filePath = getStoragePath();
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const list = JSON.parse(raw);
      if (Array.isArray(list) && list.length > 0) {
        memoryLogs = list;
      }
    }
  } catch (e) {
    console.warn('[INFERENCE LOGS API] Could not load from disk:', e);
  }
  return memoryLogs;
}

function saveLogs() {
  try {
    const filePath = getStoragePath();
    fs.writeFileSync(filePath, JSON.stringify(memoryLogs.slice(0, 500), null, 2), 'utf-8');
  } catch (e) {
    console.warn('[INFERENCE LOGS API] Could not save to disk:', e);
  }
}

/**
 * Registra una inferencia en el servidor inmediatamente desde cualquier endpoint.
 */
export function recordServerInferenceLog(entry: {
  type: 'LOGO_GENERATION' | 'FLYER_GENERATION' | 'MOCKUP_GENERATION' | 'COPY_GENERATION' | 'BRAND_KIT_EXPORT' | 'BASELINE_AUDIT_CHECKPOINT';
  description: string;
  modelUsed?: string;
  estimatedCostUsd?: number;
  creditsDeducted?: number;
  brandName?: string;
  userEmail?: string;
  prompt?: string;
  metadata?: Record<string, any>;
}): ServerInferenceLog {
  loadLogs();
  const now = new Date();
  const timestamp = now.toISOString();

  const timeStr = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const dateStr = now.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const localTime = `${timeStr} · ${dateStr}`;

  const newLog: ServerInferenceLog = {
    id: `inf_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp,
    localTime,
    type: entry.type || 'FLYER_GENERATION',
    description: entry.description || 'Generación en producción',
    modelUsed: entry.modelUsed || 'ideogram/ideogram-3.0',
    estimatedCostUsd: Number(entry.estimatedCostUsd ?? 0.08),
    creditsDeducted: Number(entry.creditsDeducted ?? 1),
    brandName: entry.brandName || 'Marca Comercial',
    userEmail: entry.userEmail || 'usuario@futura.com',
    prompt: entry.prompt || '',
    metadata: entry.metadata
  };

  memoryLogs.unshift(newLog);
  if (memoryLogs.length > 500) {
    memoryLogs = memoryLogs.slice(0, 500);
  }

  saveLogs();
  console.log(`[FUTURA SERVER] 📝 Inferencia registrada en tiempo real: [${newLog.type}] ${newLog.brandName} (${newLog.modelUsed})`);
  return newLog;
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-user-id');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  loadLogs();

  try {
    if (req.method === 'GET') {
      return res.status(200).json({
        success: true,
        events: memoryLogs,
        baseline: {
          timestamp: '2026-09-14T00:00:00.000Z',
          initialRequests: 222,
          initialSpendUsd: 12.15,
          averageCostPerRequest: 0.0547,
          togetherModel: 'ideogram/ideogram-3.0'
        },
        count: memoryLogs.length,
        serverTime: new Date().toISOString()
      });
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      const log = recordServerInferenceLog({
        type: body.type,
        description: body.description,
        modelUsed: body.modelUsed,
        estimatedCostUsd: body.estimatedCostUsd,
        creditsDeducted: body.creditsDeducted,
        brandName: body.brandName,
        userEmail: body.userEmail,
        prompt: body.prompt,
        metadata: body.metadata
      });
      return res.status(200).json({ success: true, log });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    console.error('[INFERENCE LOGS API] Error:', err);
    return res.status(500).json({ error: err?.message || 'Internal error' });
  }
}
