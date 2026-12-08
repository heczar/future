import crypto from "crypto";
import fs from "fs";
import path from "path";
import type { Request, Response } from "express";
import { extractClientIp, verifyTurnstileToken } from "../_utils/turnstile.js";

export type AvailabilityStatus = "DISPONIBLE" | "ULTIMAS_UNIDADES" | "BAJO_PEDIDO" | "AGOTADO";

export interface RamaxInventoryItem {
  id: string;
  sku: string;
  brand: "HP" | "Epson" | "Otro";
  category: string;
  model: string;
  specs: string;
  stockQty: number;
  availabilityStatus: AvailabilityStatus;
  wholesalePriceUsd: number | null;
  suggestedPriceUsd: number | null;
  notes?: string;
  updatedAt: string;
}

export interface RamaxClientAccessKey {
  id: string;
  code: string;
  clientName: string;
  company?: string;
  active: boolean;
  showExactQty: boolean;
  createdBy: string;
  createdAt: string;
  expiresAt?: string | null;
  lastUsedAt?: string | null;
  usesCount: number;
}

interface RamaxPortalStore {
  weekLabel: string;
  updatedAt: string;
  updatedBy: string;
  items: RamaxInventoryItem[];
  clientKeys: RamaxClientAccessKey[];
  adminEmails: string[];
}

const OWNER_EMAIL = "heczaroficial@gmail.com";
const DEFAULT_FIREBASE_DB_ID = "ai-studio-940ee2eb-eba9-4b19-a623-7185c5a75909";
const FIREBASE_WEB_API_KEY = (
  process.env.VITE_FIREBASE_API_KEY ||
  process.env.FIREBASE_WEB_API_KEY ||
  "AIzaSyAmol3J0XborjntV8g-axFnZzc7m63lXBA"
).trim();

const STORE_DOC_COLLECTION = "ramax_portal";
const STORE_DOC_ID = "state_v1";

function createDefaultStore(): RamaxPortalStore {
  return {
    weekLabel: "Pendiente de carga semanal",
    updatedAt: "",
    updatedBy: "",
    items: [],
    clientKeys: [],
    adminEmails: [OWNER_EMAIL],
  };
}

let memoryStore: RamaxPortalStore | null = null;
let cachedAdminApp: any = null;
let cachedFirestoreDb: any = null;
let firestoreAttempted = false;

function hasFirebaseAdminEnv(): boolean {
  return Boolean(
    process.env.FIREBASE_ADMIN_PROJECT_ID &&
      process.env.FIREBASE_ADMIN_CLIENT_EMAIL &&
      process.env.FIREBASE_ADMIN_PRIVATE_KEY
  );
}

async function getAdminApp(): Promise<any | null> {
  if (!hasFirebaseAdminEnv()) return null;
  if (cachedAdminApp) return cachedAdminApp;
  try {
    const { initializeApp, cert, getApps } = await import("firebase-admin/app");
    if (getApps().length > 0) {
      cachedAdminApp = getApps()[0];
    } else {
      cachedAdminApp = initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
          clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
          privateKey: (process.env.FIREBASE_ADMIN_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
        }),
      });
    }
    return cachedAdminApp;
  } catch (err: any) {
    console.warn("[RAMAX STORE] Firebase Admin init error:", err?.message || err);
    return null;
  }
}

async function getFirestoreDb(): Promise<any | null> {
  if (cachedFirestoreDb) return cachedFirestoreDb;
  if (firestoreAttempted && !hasFirebaseAdminEnv()) return null;
  firestoreAttempted = true;

  const app = await getAdminApp();
  if (!app) return null;

  try {
    const { getFirestore } = await import("firebase-admin/firestore");
    const targetDbId = (process.env.FIREBASE_FIRESTORE_DATABASE_ID || DEFAULT_FIREBASE_DB_ID).trim();
    try {
      const dbNamed = getFirestore(app, targetDbId);
      await dbNamed.collection(STORE_DOC_COLLECTION).doc(STORE_DOC_ID).get();
      cachedFirestoreDb = dbNamed;
      return cachedFirestoreDb;
    } catch {
      const dbDefault = getFirestore(app);
      await dbDefault.collection(STORE_DOC_COLLECTION).doc(STORE_DOC_ID).get();
      cachedFirestoreDb = dbDefault;
      return cachedFirestoreDb;
    }
  } catch (err: any) {
    console.warn("[RAMAX STORE] Firestore unavailable, falling back to local file:", err?.message || err);
    return null;
  }
}

function getLocalFilePath(): string {
  if (process.env.VERCEL || process.platform !== "win32") {
    return "/tmp/ramax_portal_store.json";
  }
  const dataDir = path.resolve(process.cwd(), ".data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  return path.join(dataDir, "ramax_portal_store.json");
}

function sanitizeStore(raw: Partial<RamaxPortalStore> | null | undefined): RamaxPortalStore {
  const base = createDefaultStore();
  if (!raw) return base;
  const adminEmails = Array.isArray(raw.adminEmails)
    ? Array.from(
        new Set(
          [OWNER_EMAIL, ...raw.adminEmails.map((e) => String(e || "").trim().toLowerCase())].filter(Boolean)
        )
      )
    : [OWNER_EMAIL];
  return {
    weekLabel: String(raw.weekLabel || base.weekLabel),
    updatedAt: String(raw.updatedAt || ""),
    updatedBy: String(raw.updatedBy || ""),
    items: Array.isArray(raw.items) ? raw.items : [],
    clientKeys: Array.isArray(raw.clientKeys) ? raw.clientKeys : [],
    adminEmails,
  };
}

async function loadStore(): Promise<{ store: RamaxPortalStore; storageMode: "firestore" | "local_file" }> {
  const db = await getFirestoreDb();
  if (db) {
    try {
      const snap = await db.collection(STORE_DOC_COLLECTION).doc(STORE_DOC_ID).get();
      if (snap.exists) {
        const clean = sanitizeStore(snap.data() as Partial<RamaxPortalStore>);
        memoryStore = clean;
        return { store: clean, storageMode: "firestore" };
      }
      const fresh = createDefaultStore();
      memoryStore = fresh;
      return { store: fresh, storageMode: "firestore" };
    } catch (err: any) {
      console.warn("[RAMAX STORE] Firestore read failed:", err?.message || err);
    }
  }

  try {
    const filePath = getLocalFilePath();
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as Partial<RamaxPortalStore>;
      const clean = sanitizeStore(parsed);
      memoryStore = clean;
      return { store: clean, storageMode: "local_file" };
    }
  } catch (err: any) {
    console.warn("[RAMAX STORE] Local read failed:", err?.message || err);
  }

  if (!memoryStore) {
    memoryStore = createDefaultStore();
  }
  return { store: memoryStore, storageMode: "local_file" };
}

async function saveStore(store: RamaxPortalStore): Promise<"firestore" | "local_file"> {
  const clean = sanitizeStore(store);
  memoryStore = clean;

  const db = await getFirestoreDb();
  if (db) {
    try {
      await db.collection(STORE_DOC_COLLECTION).doc(STORE_DOC_ID).set(clean, { merge: false });
      return "firestore";
    } catch (err: any) {
      console.warn("[RAMAX STORE] Firestore write failed:", err?.message || err);
    }
  }

  try {
    const filePath = getLocalFilePath();
    fs.writeFileSync(filePath, JSON.stringify(clean, null, 2), "utf8");
  } catch (err: any) {
    console.warn("[RAMAX STORE] Local write failed:", err?.message || err);
  }
  return "local_file";
}

function getSessionSecret(): string {
  const seed =
    process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY ||
    process.env.FIREBASE_ADMIN_PRIVATE_KEY ||
    process.env.GEMINI_API_KEY ||
    "futura-ramax-local-session-secret";
  return crypto.createHash("sha256").update(`ramax:${seed}`).digest("hex");
}

function issueAdminSessionToken(email: string): string {
  const exp = Date.now() + 12 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ email: email.toLowerCase(), exp })).toString("base64url");
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifyAdminSessionToken(tokenRaw: unknown, expectedEmail: string): boolean {
  const token = String(tokenRaw || "").trim();
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return (
      typeof parsed?.email === "string" &&
      parsed.email === expectedEmail.toLowerCase() &&
      typeof parsed?.exp === "number" &&
      parsed.exp > Date.now()
    );
  } catch {
    return false;
  }
}

async function verifyFirebaseBearer(req: Request): Promise<{ uid: string; email: string } | null> {
  const authHeader = String(req.headers.authorization || "");
  if (!authHeader.toLowerCase().startsWith("bearer ")) return null;
  const idToken = authHeader.slice(7).trim();
  if (!idToken) return null;

  const app = await getAdminApp();
  if (app) {
    try {
      const { getAuth } = await import("firebase-admin/auth");
      const decoded = await getAuth(app).verifyIdToken(idToken);
      if (decoded?.email) {
        return { uid: decoded.uid, email: decoded.email.toLowerCase() };
      }
    } catch (err: any) {
      console.warn("[RAMAX AUTH] Admin SDK verifyIdToken fallback:", err?.message || err);
    }
  }

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as { users?: Array<{ localId?: string; email?: string }> };
    const u = data?.users?.[0];
    if (!u?.email || !u?.localId) return null;
    return { uid: u.localId, email: u.email.toLowerCase() };
  } catch {
    return null;
  }
}

function getEnvAdminEmails(): string[] {
  return String(process.env.RAMAX_ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

async function isAuthorizedAdmin(email: string, uid: string, store: RamaxPortalStore): Promise<boolean> {
  const normalized = email.toLowerCase();
  if (normalized === OWNER_EMAIL) return true;
  if (getEnvAdminEmails().includes(normalized)) return true;
  if (store.adminEmails.some((e) => e.toLowerCase() === normalized)) return true;

  const db = await getFirestoreDb();
  if (db && uid) {
    try {
      const userSnap = await db.collection("users").doc(uid).get();
      const roles = userSnap.data()?.roles;
      if (Array.isArray(roles) && (roles.includes("Administrador Principal") || roles.includes("Admin Ramax"))) {
        return true;
      }
    } catch {
      // Ignore profile lookup errors
    }
  }
  return false;
}

function deriveAvailability(stockQty: number, explicitStatus?: string): AvailabilityStatus {
  const raw = String(explicitStatus || "").trim().toUpperCase();
  if (raw === "AGOTADO" || raw === "SIN STOCK" || stockQty <= 0) return "AGOTADO";
  if (raw === "BAJO_PEDIDO" || raw === "BAJO PEDIDO" || raw === "POR PEDIDO") return "BAJO_PEDIDO";
  if (raw === "ULTIMAS_UNIDADES" || raw === "ÚLTIMAS UNIDADES" || (stockQty > 0 && stockQty <= 3)) {
    return "ULTIMAS_UNIDADES";
  }
  return "DISPONIBLE";
}

function normalizeBrand(rawBrand: unknown): "HP" | "Epson" | "Otro" {
  const val = String(rawBrand || "").trim().toLowerCase();
  if (val.includes("hp") || val.includes("hewlett")) return "HP";
  if (val.includes("epson")) return "Epson";
  return "Otro";
}

function parseNumberOrNull(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const cleaned = String(val).replace(/[$,\s]/g, "").trim();
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? Math.round(num * 100) / 100 : null;
}

function sanitizeInventoryItems(rawItems: any[]): RamaxInventoryItem[] {
  const nowIso = new Date().toISOString();
  const out: RamaxInventoryItem[] = [];
  for (let i = 0; i < rawItems.length; i++) {
    const row = rawItems[i] || {};
    const model = String(row.model || row.descripcion || row.description || "").trim();
    const sku = String(row.sku || row.codigo || `ITEM-${i + 1}`).trim();
    if (!model) continue;

    const stockRaw = Number(row.stockQty ?? row.stock ?? row.cantidad ?? 0);
    const stockQty = Number.isFinite(stockRaw) && stockRaw >= 0 ? Math.floor(stockRaw) : 0;

    out.push({
      id: String(row.id || `rmx_${i + 1}_${sku.replace(/[^a-zA-Z0-9_-]/g, "")}`).slice(0, 80),
      sku: sku.slice(0, 64),
      brand: normalizeBrand(row.brand || row.marca || model),
      category: String(row.category || row.categoria || "Hardware & Consumibles").trim().slice(0, 64),
      model: model.slice(0, 180),
      specs: String(row.specs || row.especificaciones || "").trim().slice(0, 260),
      stockQty,
      availabilityStatus: deriveAvailability(stockQty, row.availabilityStatus || row.estado),
      wholesalePriceUsd: parseNumberOrNull(row.wholesalePriceUsd ?? row.precioMayor ?? row.costo ?? row.price),
      suggestedPriceUsd: parseNumberOrNull(row.suggestedPriceUsd ?? row.precioSugerido ?? row.retailPrice),
      notes: String(row.notes || "").trim().slice(0, 200) || undefined,
      updatedAt: nowIso,
    });
  }
  return out;
}

function toClientSafeItem(item: RamaxInventoryItem, showExactQty: boolean) {
  return {
    id: item.id,
    sku: item.sku,
    brand: item.brand,
    category: item.category,
    model: item.model,
    specs: item.specs,
    availabilityStatus: item.availabilityStatus,
    stockDisplay: showExactQty
      ? `${item.stockQty} und.`
      : item.availabilityStatus === "DISPONIBLE"
        ? "Disponible en almacén"
        : item.availabilityStatus === "ULTIMAS_UNIDADES"
          ? "Últimas unidades"
          : item.availabilityStatus === "BAJO_PEDIDO"
            ? "Bajo pedido"
            : "Agotado temporalmente",
    updatedAt: item.updatedAt,
  };
}

function generateClientCode(): string {
  const part1 = crypto.randomBytes(2).toString("hex").toUpperCase();
  const part2 = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `RMX-${part1}-${part2}`;
}

async function authenticateAdminRequest(req: Request, res: Response, requireFreshTurnstile = false) {
  const authUser = await verifyFirebaseBearer(req);
  if (!authUser) {
    res.status(401).json({ ok: false, error: "Inicia sesión con tu cuenta autorizada de administrador." });
    return null;
  }

  const loaded = await loadStore();
  const authorized = await isAuthorizedAdmin(authUser.email, authUser.uid, loaded.store);
  if (!authorized) {
    res.status(403).json({
      ok: false,
      error: `La cuenta ${authUser.email} no tiene permisos de administrador para precios mayoristas.`,
    });
    return null;
  }

  const sessionHeader = req.headers["x-ramax-session"];
  const hasValidSession = verifyAdminSessionToken(sessionHeader, authUser.email);

  if (requireFreshTurnstile || !hasValidSession) {
    const turnstileToken = req.body?.turnstileToken || req.headers["x-turnstile-token"];
    const tsCheck = await verifyTurnstileToken(turnstileToken, extractClientIp(req));
    if (!tsCheck.ok) {
      res.status(tsCheck.statusCode).json({
        ok: false,
        error: tsCheck.error,
        requiresTurnstile: true,
      });
      return null;
    }
  }

  return { authUser, ...loaded };
}

export async function handleRamaxStatus(_req: Request, res: Response) {
  const { store, storageMode } = await loadStore();
  const brands = Array.from(new Set(store.items.map((item) => item.brand)));
  return res.status(200).json({
    ok: true,
    turnstileConfigured: Boolean((process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY || "").trim()),
    hasFirebaseAdmin: hasFirebaseAdminEnv(),
    storageMode,
    summary: {
      totalItems: store.items.length,
      availableItems: store.items.filter((i) => i.availabilityStatus !== "AGOTADO").length,
      brands,
      weekLabel: store.weekLabel,
      updatedAt: store.updatedAt,
    },
  });
}

export async function handleRamaxClientAccess(req: Request, res: Response) {
  const turnstileCheck = await verifyTurnstileToken(req.body?.turnstileToken, extractClientIp(req));
  if (!turnstileCheck.ok) {
    return res.status(turnstileCheck.statusCode).json({ ok: false, error: turnstileCheck.error });
  }

  const accessKey = String(req.body?.accessKey || "").trim().toUpperCase();
  if (!accessKey) {
    return res.status(400).json({ ok: false, error: "Ingresa tu clave de cliente asignada por un administrador." });
  }

  const { store } = await loadStore();
  const keyIndex = store.clientKeys.findIndex((k) => k.code.toUpperCase() === accessKey);
  if (keyIndex === -1) {
    return res.status(403).json({ ok: false, error: "Clave de cliente no encontrada. Solicita una clave vigente." });
  }

  const keyRecord = store.clientKeys[keyIndex];
  if (!keyRecord.active) {
    return res.status(403).json({ ok: false, error: "Esta clave ha sido desactivada por la administración." });
  }
  if (keyRecord.expiresAt && new Date(keyRecord.expiresAt).getTime() < Date.now()) {
    return res.status(403).json({ ok: false, error: "Esta clave ha vencido. Solicita una actualización." });
  }

  store.clientKeys[keyIndex] = {
    ...keyRecord,
    lastUsedAt: new Date().toISOString(),
    usesCount: (keyRecord.usesCount || 0) + 1,
  };
  await saveStore(store);

  return res.status(200).json({
    ok: true,
    role: "client",
    clientLabel: keyRecord.clientName,
    company: keyRecord.company || "",
    keyCode: keyRecord.code,
    weekLabel: store.weekLabel,
    updatedAt: store.updatedAt,
    items: store.items.map((item) => toClientSafeItem(item, keyRecord.showExactQty)),
  });
}

export async function handleRamaxAdminSession(req: Request, res: Response) {
  const ctx = await authenticateAdminRequest(req, res, true);
  if (!ctx) return;

  const sessionToken = issueAdminSessionToken(ctx.authUser.email);
  return res.status(200).json({
    ok: true,
    role: ctx.authUser.email === OWNER_EMAIL ? "owner" : "admin",
    email: ctx.authUser.email,
    isOwner: ctx.authUser.email === OWNER_EMAIL,
    storageMode: ctx.storageMode,
    hasFirebaseAdmin: hasFirebaseAdminEnv(),
    ramaxSessionToken: sessionToken,
    weekLabel: ctx.store.weekLabel,
    updatedAt: ctx.store.updatedAt,
    updatedBy: ctx.store.updatedBy,
    items: ctx.store.items,
    clientKeys: ctx.store.clientKeys,
    adminEmails: ctx.store.adminEmails,
  });
}

export async function handleRamaxAdminInventory(req: Request, res: Response) {
  const ctx = await authenticateAdminRequest(req, res, false);
  if (!ctx) return;

  const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
  const mode = req.body?.mode === "merge" ? "merge" : "replace";
  const weekLabel = String(req.body?.weekLabel || "").trim() || `Semana ${new Date().toLocaleDateString("es-VE")}`;

  const parsedItems = sanitizeInventoryItems(rawItems);
  if (parsedItems.length === 0) {
    return res.status(400).json({ ok: false, error: "No se detectaron productos válidos con modelo/descripción." });
  }

  let nextItems: RamaxInventoryItem[];
  if (mode === "merge") {
    const bySku = new Map(ctx.store.items.map((it) => [it.sku.toUpperCase(), it]));
    for (const item of parsedItems) {
      bySku.set(item.sku.toUpperCase(), item);
    }
    nextItems = Array.from(bySku.values());
  } else {
    nextItems = parsedItems;
  }

  const nextStore: RamaxPortalStore = {
    ...ctx.store,
    weekLabel,
    updatedAt: new Date().toISOString(),
    updatedBy: ctx.authUser.email,
    items: nextItems,
  };

  const storageMode = await saveStore(nextStore);
  return res.status(200).json({
    ok: true,
    storageMode,
    weekLabel: nextStore.weekLabel,
    updatedAt: nextStore.updatedAt,
    updatedBy: nextStore.updatedBy,
    items: nextStore.items,
  });
}

export async function handleRamaxAdminKeys(req: Request, res: Response) {
  const ctx = await authenticateAdminRequest(req, res, false);
  if (!ctx) return;

  const action = String(req.body?.action || "create");
  const nextKeys = [...ctx.store.clientKeys];

  if (action === "create") {
    const clientName = String(req.body?.clientName || "").trim();
    if (!clientName) {
      return res.status(400).json({ ok: false, error: "Indica el nombre del cliente o empresa para crear la clave." });
    }
    const requestedCode = String(req.body?.customCode || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, "");
    const code = requestedCode && requestedCode.length >= 4 ? requestedCode : generateClientCode();
    if (nextKeys.some((k) => k.code.toUpperCase() === code)) {
      return res.status(409).json({ ok: false, error: `La clave ${code} ya existe. Usa otro código.` });
    }

    const expiresDays = Number(req.body?.expiresDays || 0);
    const expiresAt =
      Number.isFinite(expiresDays) && expiresDays > 0
        ? new Date(Date.now() + expiresDays * 86400000).toISOString()
        : null;

    nextKeys.unshift({
      id: `key_${Date.now()}_${crypto.randomBytes(2).toString("hex")}`,
      code,
      clientName: clientName.slice(0, 80),
      company: String(req.body?.company || "").trim().slice(0, 80),
      active: true,
      showExactQty: Boolean(req.body?.showExactQty),
      createdBy: ctx.authUser.email,
      createdAt: new Date().toISOString(),
      expiresAt,
      lastUsedAt: null,
      usesCount: 0,
    });
  } else if (action === "toggle") {
    const id = String(req.body?.id || "");
    const idx = nextKeys.findIndex((k) => k.id === id);
    if (idx === -1) return res.status(404).json({ ok: false, error: "Clave no encontrada." });
    nextKeys[idx] = { ...nextKeys[idx], active: !nextKeys[idx].active };
  } else if (action === "delete") {
    const id = String(req.body?.id || "");
    const filtered = nextKeys.filter((k) => k.id !== id);
    if (filtered.length === nextKeys.length) {
      return res.status(404).json({ ok: false, error: "Clave no encontrada." });
    }
    nextKeys.splice(0, nextKeys.length, ...filtered);
  } else {
    return res.status(400).json({ ok: false, error: "Acción no soportada." });
  }

  const nextStore = { ...ctx.store, clientKeys: nextKeys };
  const storageMode = await saveStore(nextStore);
  return res.status(200).json({ ok: true, storageMode, clientKeys: nextKeys });
}

export async function handleRamaxAdminAdmins(req: Request, res: Response) {
  const ctx = await authenticateAdminRequest(req, res, false);
  if (!ctx) return;

  if (ctx.authUser.email !== OWNER_EMAIL) {
    return res.status(403).json({
      ok: false,
      error: "Solo el titular principal (heczaroficial@gmail.com) puede agregar o quitar administradores.",
    });
  }

  const action = String(req.body?.action || "add");
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return res.status(400).json({ ok: false, error: "Ingresa un correo electrónico válido." });
  }

  let nextAdmins = [...ctx.store.adminEmails];
  if (action === "add") {
    if (!nextAdmins.includes(email)) nextAdmins.push(email);
  } else if (action === "remove") {
    if (email === OWNER_EMAIL) {
      return res.status(400).json({ ok: false, error: "No se puede remover al titular principal." });
    }
    nextAdmins = nextAdmins.filter((e) => e !== email);
  }

  const nextStore = { ...ctx.store, adminEmails: nextAdmins };
  const storageMode = await saveStore(nextStore);
  return res.status(200).json({ ok: true, storageMode, adminEmails: nextAdmins });
}
