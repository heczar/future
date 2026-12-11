import crypto from "crypto";
import fs from "fs";
import path from "path";
import type { Request, Response } from "express";
import { extractClientIp, verifyTurnstileToken } from "../_utils/turnstile.js";
import {
  applyMarkup,
  AvailabilityStatus,
  DEFAULT_MARKUP_PERCENT,
  INITIAL_RAMAX_SEED_ROWS,
} from "./initialCatalog.js";

export type { AvailabilityStatus };

export interface RamaxInventoryItem {
  id: string;
  sku: string;
  brand: string;
  category: string;
  model: string;
  specs: string;
  stockQty: number;
  availabilityStatus: AvailabilityStatus;
  wholesalePriceUsd: number | null;
  markupPercent: number;
  salePriceUsd: number | null;
  profitUsd: number | null;
  imageUrl?: string;
  notes?: string;
  updatedAt: string;
}

export interface RamaxClientAccessKey {
  id: string;
  code: string;
  encrypted: boolean;
  clientName: string;
  company?: string;
  active: boolean;
  showExactQty: boolean;
  allowSalePrice: boolean;
  createdBy: string;
  createdAt: string;
  expiresAt?: string | null;
  lastUsedAt?: string | null;
  usesCount: number;
}

export type RamaxQuoteStatus = "PENDIENTE" | "AUTORIZADO" | "RECHAZADO";

export interface RamaxQuoteItem {
  sku: string;
  brand: string;
  category: string;
  model: string;
  specs: string;
  qty: number;
  unitSalePriceUsd: number;
  unitIvaUsd: number;
  unitTotalUsd: number;
  lineSubtotalUsd: number;
  lineIvaUsd: number;
  lineTotalUsd: number;
  unitWholesalePriceUsd?: number | null;
  lineWholesaleTotalUsd?: number | null;
  lineProfitUsd?: number | null;
  stockQtyAtRequest?: number;
}

export interface RamaxQuoteCustomer {
  fullName: string;
  rifOrCedula: string;
  company: string;
  phone: string;
  email: string;
  fiscalAddress: string;
  notes?: string;
}

export interface RamaxQuoteRequest {
  id: string;
  quoteNumber: string;
  status: RamaxQuoteStatus;
  createdAt: string;
  updatedAt: string;
  authorizedAt?: string | null;
  authorizedBy?: string | null;
  rejectedAt?: string | null;
  rejectedBy?: string | null;
  clientKeyId: string;
  clientKeyLabel: string;
  customer: RamaxQuoteCustomer;
  items: RamaxQuoteItem[];
  applyIva: boolean;
  ivaPercent: number;
  subtotalUsd: number;
  ivaAmountUsd: number;
  totalUsd: number;
  validityDays: number;
  paymentTerms: string;
  deliveryTerms: string;
  companyRif: string;
  adminNotes?: string;
  source: "client_portal" | "admin_direct";
}

interface RamaxPortalStore {
  weekLabel: string;
  updatedAt: string;
  updatedBy: string;
  defaultMarkupPercent: number;
  items: RamaxInventoryItem[];
  clientKeys: RamaxClientAccessKey[];
  revokedKeyIds: string[];
  adminEmails: string[];
  quotes: RamaxQuoteRequest[];
}

const OWNER_EMAIL = "heczaroficial@gmail.com";
const DEFAULT_RAMAX_ADMIN_EMAILS = [
  OWNER_EMAIL,
  "inversionesramaxserviceca@gmail.com",
];
const DEFAULT_FIREBASE_DB_ID = "ai-studio-940ee2eb-eba9-4b19-a623-7185c5a75909";
const FIREBASE_WEB_API_KEY = (
  process.env.VITE_FIREBASE_API_KEY ||
  process.env.FIREBASE_WEB_API_KEY ||
  "AIzaSyAmol3J0XborjntV8g-axFnZzc7m63lXBA"
).trim();

const STORE_DOC_COLLECTION = "ramax_portal";
const STORE_DOC_ID = "state_v5_dic2026";
const SEED_IMAGE_BY_SKU = new Map<string, string>(
  INITIAL_RAMAX_SEED_ROWS.filter((r) => Boolean(r.imageUrl)).map((r) => [r.sku, r.imageUrl!])
);

function deriveAvailability(stockQty: number, explicitStatus?: string): AvailabilityStatus {
  const raw = String(explicitStatus || "").trim().toUpperCase();
  if (raw === "AGOTADO" || raw === "SIN STOCK" || stockQty <= 0) return "AGOTADO";
  if (raw === "BAJO_PEDIDO" || raw === "BAJO PEDIDO" || raw === "POR PEDIDO") return "BAJO_PEDIDO";
  if (raw === "ULTIMAS_UNIDADES" || raw === "ÚLTIMAS UNIDADES" || (stockQty > 0 && stockQty <= 3)) {
    return "ULTIMAS_UNIDADES";
  }
  return "DISPONIBLE";
}

function normalizeBrandName(rawBrand: unknown): string {
  const raw = String(rawBrand || "").trim();
  if (!raw) return "GENERAL";
  const upper = raw.toUpperCase();
  if (upper === "HEWLETT PACKARD" || upper === "HP INC") return "HP";
  return upper.slice(0, 40);
}

function buildSeedCatalogItems(): RamaxInventoryItem[] {
  const seededAt = "2026-12-08T14:00:00.000Z";
  return INITIAL_RAMAX_SEED_ROWS.map((row, idx) => {
    const wholesale = row.wholesalePriceUsd;
    const sale = applyMarkup(wholesale, DEFAULT_MARKUP_PERCENT);
    const profit =
      wholesale !== null && sale !== null ? Math.round((sale - wholesale) * 100) / 100 : null;
    return {
      id: `rmx_seed_${idx + 1}_${row.sku.replace(/[^a-zA-Z0-9_-]/g, "")}`,
      sku: row.sku,
      brand: normalizeBrandName(row.brand),
      category: row.category,
      model: row.model,
      specs: row.specs,
      stockQty: row.stockQty,
      availabilityStatus: deriveAvailability(row.stockQty),
      wholesalePriceUsd: wholesale,
      markupPercent: DEFAULT_MARKUP_PERCENT,
      salePriceUsd: sale,
      profitUsd: profit,
      imageUrl: row.imageUrl,
      notes: row.notes,
      updatedAt: seededAt,
    };
  });
}

function createDefaultStore(): RamaxPortalStore {
  return {
    weekLabel: "Lista Oficial Diciembre 2026",
    updatedAt: "2026-12-08T14:00:00.000Z",
    updatedBy: "Lista Oficial Diciembre 2026 (181 SKUs)",
    defaultMarkupPercent: DEFAULT_MARKUP_PERCENT,
    items: buildSeedCatalogItems(),
    clientKeys: [],
    revokedKeyIds: [],
    adminEmails: [...DEFAULT_RAMAX_ADMIN_EMAILS],
    quotes: [],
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
    return "/tmp/ramax_portal_store_v5.json";
  }
  const dataDir = path.resolve(process.cwd(), ".data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  return path.join(dataDir, "ramax_portal_store_v5.json");
}

function sanitizeStore(raw: Partial<RamaxPortalStore> | null | undefined): RamaxPortalStore {
  const base = createDefaultStore();
  if (!raw) return base;
  const adminEmails = Array.isArray(raw.adminEmails)
    ? Array.from(
        new Set(
          [
            ...DEFAULT_RAMAX_ADMIN_EMAILS,
            ...raw.adminEmails.map((e) => String(e || "").trim().toLowerCase()),
          ].filter(Boolean)
        )
      )
    : [...DEFAULT_RAMAX_ADMIN_EMAILS];

  const rawItems = Array.isArray(raw.items) && raw.items.length > 0 ? raw.items : base.items;
  const items = rawItems.map((it) => ({
    ...it,
    imageUrl: it.imageUrl || SEED_IMAGE_BY_SKU.get(it.sku),
  }));
  const clientKeys = Array.isArray(raw.clientKeys)
    ? raw.clientKeys.map((k) => ({
        ...k,
        encrypted: Boolean(k?.code?.startsWith("RMX1.") || k?.encrypted),
        allowSalePrice: k?.allowSalePrice !== undefined ? Boolean(k.allowSalePrice) : true,
      }))
    : [];
  const revokedKeyIds = Array.isArray(raw.revokedKeyIds)
    ? raw.revokedKeyIds.map((id) => String(id || "")).filter(Boolean)
    : [];
  const quotes = Array.isArray(raw.quotes)
    ? raw.quotes.filter((q) => Boolean(q && q.id && q.quoteNumber && Array.isArray(q.items)))
    : [];

  return {
    weekLabel: String(raw.weekLabel || base.weekLabel),
    updatedAt: String(raw.updatedAt || base.updatedAt),
    updatedBy: String(raw.updatedBy || base.updatedBy),
    defaultMarkupPercent:
      typeof raw.defaultMarkupPercent === "number" && Number.isFinite(raw.defaultMarkupPercent)
        ? raw.defaultMarkupPercent
        : DEFAULT_MARKUP_PERCENT,
    items,
    clientKeys,
    revokedKeyIds,
    adminEmails,
    quotes,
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
  if (DEFAULT_RAMAX_ADMIN_EMAILS.includes(normalized)) return true;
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

function parseNumberOrNull(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const cleaned = String(val).replace(/[$,\s]/g, "").trim();
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? Math.round(num * 100) / 100 : null;
}

function sanitizeInventoryItems(rawItems: any[], markupPercent = DEFAULT_MARKUP_PERCENT): RamaxInventoryItem[] {
  const nowIso = new Date().toISOString();
  const safeMarkup = Number.isFinite(markupPercent) && markupPercent >= 0 ? markupPercent : DEFAULT_MARKUP_PERCENT;
  const out: RamaxInventoryItem[] = [];

  for (let i = 0; i < rawItems.length; i++) {
    const row = rawItems[i] || {};
    const model = String(row.model || row.descripcion || row.description || "").trim();
    const sku = String(row.sku || row.codigo || `ITEM-${i + 1}`).trim();
    if (!model) continue;

    const stockRaw = Number(row.stockQty ?? row.stock ?? row.cantidad ?? 0);
    const stockQty = Number.isFinite(stockRaw) && stockRaw >= 0 ? Math.floor(stockRaw) : 0;

    const wholesalePriceUsd = parseNumberOrNull(
      row.wholesalePriceUsd ?? row.precioMayor ?? row.costo ?? row.price
    );
    const explicitSale = parseNumberOrNull(row.salePriceUsd ?? row.suggestedPriceUsd ?? row.precioVenta);
    const salePriceUsd =
      wholesalePriceUsd !== null
        ? applyMarkup(wholesalePriceUsd, safeMarkup)
        : explicitSale;
    const profitUsd =
      wholesalePriceUsd !== null && salePriceUsd !== null
        ? Math.round((salePriceUsd - wholesalePriceUsd) * 100) / 100
        : null;

    out.push({
      id: String(row.id || `rmx_${i + 1}_${sku.replace(/[^a-zA-Z0-9_-]/g, "")}`).slice(0, 80),
      sku: sku.slice(0, 64),
      brand: normalizeBrandName(row.brand || row.marca || row.fabricante || "GENERAL"),
      category: String(row.category || row.categoria || "Tecnología").trim().slice(0, 64),
      model: model.slice(0, 220),
      specs: String(row.specs || row.especificaciones || "").trim().slice(0, 320),
      stockQty,
      availabilityStatus: deriveAvailability(stockQty, row.availabilityStatus || row.estado),
      wholesalePriceUsd,
      markupPercent: safeMarkup,
      salePriceUsd,
      profitUsd,
      imageUrl:
        typeof row.imageUrl === "string" && row.imageUrl.trim()
          ? row.imageUrl.trim().slice(0, 300)
          : SEED_IMAGE_BY_SKU.get(sku.slice(0, 64)),
      notes: String(row.notes || "").trim().slice(0, 200) || undefined,
      updatedAt: nowIso,
    });
  }
  return out;
}

function toClientSafeItem(item: RamaxInventoryItem, showExactQty: boolean, allowSalePrice: boolean) {
  const base = {
    id: item.id,
    sku: item.sku,
    brand: item.brand,
    category: item.category,
    model: item.model,
    specs: item.specs,
    imageUrl: item.imageUrl || SEED_IMAGE_BY_SKU.get(item.sku),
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
    notes: item.notes,
    updatedAt: item.updatedAt,
  };

  if (allowSalePrice && item.salePriceUsd !== null) {
    return {
      ...base,
      salePriceUsd: item.salePriceUsd,
    };
  }
  return base;
}

interface EncryptedClientPayload {
  id: string;
  c: string;
  co?: string;
  q: 0 | 1;
  p: 0 | 1;
  exp: number | null;
  by: string;
}

function getClientCipherKey(): Buffer {
  const seed =
    process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY ||
    process.env.FIREBASE_ADMIN_PRIVATE_KEY ||
    process.env.GEMINI_API_KEY ||
    "futura-ramax-local-session-secret";
  return crypto.createHash("sha256").update(`ramax-client-aes:${seed}`).digest();
}

function encryptClientAccessCode(payload: EncryptedClientPayload): string {
  const key = getClientCipherKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const plaintext = Buffer.from(JSON.stringify(payload), "utf8");
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `RMX1.${Buffer.concat([iv, tag, encrypted]).toString("base64url")}`;
}

function decryptClientAccessCode(rawCode: string): EncryptedClientPayload | null {
  const trimmed = rawCode.trim();
  if (!trimmed.startsWith("RMX1.")) return null;
  try {
    const packed = Buffer.from(trimmed.slice(5), "base64url");
    if (packed.length < 12 + 16 + 2) return null;
    const iv = packed.subarray(0, 12);
    const tag = packed.subarray(12, 28);
    const ciphertext = packed.subarray(28);
    const decipher = crypto.createDecipheriv("aes-256-gcm", getClientCipherKey(), iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    const parsed = JSON.parse(decrypted.toString("utf8")) as EncryptedClientPayload;
    if (!parsed?.id || !parsed?.c) return null;
    return parsed;
  } catch {
    return null;
  }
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
        turnstileCodes: tsCheck.codes || [],
        requiresTurnstile: true,
      });
      return null;
    }
  }

  return { authUser, ...loaded };
}

export async function handleRamaxStatus(_req: Request, res: Response) {
  const { store, storageMode } = await loadStore();
  const brands = Array.from(new Set(store.items.map((item) => item.brand))).sort();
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

interface ResolvedClientAccess {
  ok: true;
  keyId: string;
  encrypted: boolean;
  clientLabel: string;
  company: string;
  keyCodePreview: string;
  allowSalePrice: boolean;
  showExactQty: boolean;
  storedIndex: number;
}

function resolveClientAccess(
  rawKeyInput: string,
  store: RamaxPortalStore
): ResolvedClientAccess | { ok: false; statusCode: number; error: string } {
  const trimmed = rawKeyInput.trim();
  if (!trimmed) {
    return {
      ok: false,
      statusCode: 400,
      error: "Ingresa tu código encriptado de cliente asignado por un administrador.",
    };
  }

  const decrypted = decryptClientAccessCode(trimmed);
  if (decrypted) {
    if (decrypted.exp && decrypted.exp < Date.now()) {
      return {
        ok: false,
        statusCode: 403,
        error: "Este código encriptado ha vencido. Solicita uno nuevo.",
      };
    }
    const storedIdx = store.clientKeys.findIndex((k) => k.id === decrypted.id);
    if (store.revokedKeyIds.includes(decrypted.id) || (storedIdx !== -1 && !store.clientKeys[storedIdx].active)) {
      return {
        ok: false,
        statusCode: 403,
        error: "Este código fue desactivado por la administración.",
      };
    }
    return {
      ok: true,
      keyId: decrypted.id,
      encrypted: true,
      clientLabel: decrypted.c,
      company: decrypted.co || "",
      keyCodePreview: `${trimmed.slice(0, 14)}…`,
      allowSalePrice: decrypted.p === 1,
      showExactQty: decrypted.q === 1,
      storedIndex: storedIdx,
    };
  }

  const accessKeyUpper = trimmed.toUpperCase();
  const keyIndex = store.clientKeys.findIndex((k) => k.code.toUpperCase() === accessKeyUpper);
  if (keyIndex === -1) {
    return {
      ok: false,
      statusCode: 403,
      error: "Código de cliente inválido o no reconocido.",
    };
  }
  const keyRecord = store.clientKeys[keyIndex];
  if (!keyRecord.active || store.revokedKeyIds.includes(keyRecord.id)) {
    return {
      ok: false,
      statusCode: 403,
      error: "Esta clave ha sido desactivada por la administración.",
    };
  }
  if (keyRecord.expiresAt && new Date(keyRecord.expiresAt).getTime() < Date.now()) {
    return {
      ok: false,
      statusCode: 403,
      error: "Esta clave ha vencido. Solicita una actualización.",
    };
  }
  return {
    ok: true,
    keyId: keyRecord.id,
    encrypted: keyRecord.encrypted,
    clientLabel: keyRecord.clientName,
    company: keyRecord.company || "",
    keyCodePreview: keyRecord.code,
    allowSalePrice: Boolean(keyRecord.allowSalePrice),
    showExactQty: keyRecord.showExactQty,
    storedIndex: keyIndex,
  };
}

export async function handleRamaxClientAccess(req: Request, res: Response) {
  const turnstileCheck = await verifyTurnstileToken(req.body?.turnstileToken, extractClientIp(req));
  if (!turnstileCheck.ok) {
    return res.status(turnstileCheck.statusCode).json({
      ok: false,
      error: turnstileCheck.error,
      turnstileCodes: turnstileCheck.codes || [],
    });
  }

  const rawKeyInput = String(req.body?.accessKey || "").trim();
  const { store } = await loadStore();
  const resolved = resolveClientAccess(rawKeyInput, store);
  if ("statusCode" in resolved) {
    return res.status(resolved.statusCode).json({ ok: false, error: resolved.error });
  }

  if (resolved.storedIndex !== -1) {
    store.clientKeys[resolved.storedIndex] = {
      ...store.clientKeys[resolved.storedIndex],
      lastUsedAt: new Date().toISOString(),
      usesCount: (store.clientKeys[resolved.storedIndex].usesCount || 0) + 1,
    };
    await saveStore(store);
  }

  return res.status(200).json({
    ok: true,
    role: "client",
    encrypted: resolved.encrypted,
    clientLabel: resolved.clientLabel,
    company: resolved.company,
    keyCode: resolved.keyCodePreview,
    allowSalePrice: resolved.allowSalePrice,
    weekLabel: store.weekLabel,
    updatedAt: store.updatedAt,
    items: store.items.map((item) =>
      toClientSafeItem(item, resolved.showExactQty, resolved.allowSalePrice)
    ),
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
    defaultMarkupPercent: ctx.store.defaultMarkupPercent,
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
  const markupPercent = Number(req.body?.markupPercent ?? ctx.store.defaultMarkupPercent ?? DEFAULT_MARKUP_PERCENT);
  const weekLabel = String(req.body?.weekLabel || "").trim() || `Semana ${new Date().toLocaleDateString("es-VE")}`;

  const parsedItems = sanitizeInventoryItems(rawItems, markupPercent);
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
    defaultMarkupPercent: Number.isFinite(markupPercent) ? markupPercent : DEFAULT_MARKUP_PERCENT,
    weekLabel,
    updatedAt: new Date().toISOString(),
    updatedBy: ctx.authUser.email,
    items: nextItems,
  };

  const storageMode = await saveStore(nextStore);
  return res.status(200).json({
    ok: true,
    storageMode,
    defaultMarkupPercent: nextStore.defaultMarkupPercent,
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
  let nextRevoked = [...ctx.store.revokedKeyIds];

  if (action === "create") {
    const clientName = String(req.body?.clientName || "").trim();
    if (!clientName) {
      return res.status(400).json({ ok: false, error: "Indica el nombre del cliente o empresa para generar el código encriptado." });
    }
    const company = String(req.body?.company || "").trim().slice(0, 80);
    const requestedCode = String(req.body?.customCode || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, "");

    const expiresDays = Number(req.body?.expiresDays || 0);
    const expMs =
      Number.isFinite(expiresDays) && expiresDays > 0 ? Date.now() + expiresDays * 86400000 : null;
    const expiresAt = expMs ? new Date(expMs).toISOString() : null;
    const showExactQty = Boolean(req.body?.showExactQty);
    const allowSalePrice = req.body?.allowSalePrice !== undefined ? Boolean(req.body.allowSalePrice) : true;
    const keyId = `k_${Date.now().toString(36)}_${crypto.randomBytes(2).toString("hex")}`;

    let code: string;
    let encrypted = true;
    if (requestedCode && requestedCode.length >= 4) {
      if (nextKeys.some((k) => k.code.toUpperCase() === requestedCode)) {
        return res.status(409).json({ ok: false, error: `La clave ${requestedCode} ya existe. Usa otro código.` });
      }
      code = requestedCode;
      encrypted = false;
    } else {
      code = encryptClientAccessCode({
        id: keyId,
        c: clientName.slice(0, 60),
        ...(company ? { co: company.slice(0, 60) } : {}),
        q: showExactQty ? 1 : 0,
        p: allowSalePrice ? 1 : 0,
        exp: expMs,
        by: ctx.authUser.email,
      });
    }

    nextKeys.unshift({
      id: keyId,
      code,
      encrypted,
      clientName: clientName.slice(0, 80),
      company,
      active: true,
      showExactQty,
      allowSalePrice,
      createdBy: ctx.authUser.email,
      createdAt: new Date().toISOString(),
      expiresAt,
      lastUsedAt: null,
      usesCount: 0,
    });
  } else if (action === "toggle") {
    const id = String(req.body?.id || "");
    const idx = nextKeys.findIndex((k) => k.id === id);
    if (idx === -1) return res.status(404).json({ ok: false, error: "Código no encontrado." });
    const nextActive = !nextKeys[idx].active;
    nextKeys[idx] = { ...nextKeys[idx], active: nextActive };
    nextRevoked = nextActive
      ? nextRevoked.filter((rid) => rid !== id)
      : Array.from(new Set([...nextRevoked, id]));
  } else if (action === "delete") {
    const id = String(req.body?.id || "");
    const filtered = nextKeys.filter((k) => k.id !== id);
    if (filtered.length === nextKeys.length) {
      return res.status(404).json({ ok: false, error: "Código no encontrado." });
    }
    nextKeys.splice(0, nextKeys.length, ...filtered);
    nextRevoked = Array.from(new Set([...nextRevoked, id]));
  } else {
    return res.status(400).json({ ok: false, error: "Acción no soportada." });
  }

  const nextStore = { ...ctx.store, clientKeys: nextKeys, revokedKeyIds: nextRevoked };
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

function roundMoney(value: number): number {
  return Math.round((Number.isFinite(value) ? value : 0) * 100) / 100;
}

function nextQuoteNumber(quotes: RamaxQuoteRequest[]): string {
  const year = new Date().getFullYear();
  let maxSeq = 0;
  for (const q of quotes) {
    const m = /^PRES-\d{4}-(\d+)$/.exec(String(q.quoteNumber || ""));
    if (m) {
      const n = Number(m[1]);
      if (Number.isFinite(n) && n > maxSeq) maxSeq = n;
    }
  }
  return `PRES-${year}-${String(maxSeq + 1).padStart(4, "0")}`;
}

function recalculateQuoteItemsTax(
  items: RamaxQuoteItem[],
  applyIva: boolean,
  ivaPercent: number
): RamaxQuoteItem[] {
  const safeIvaPct = applyIva ? Math.max(0, Math.min(30, ivaPercent)) : 0;
  return items.map((item) => {
    const qty = Math.max(1, Math.min(9999, Math.round(Number(item.qty) || 1)));
    const unitSale = roundMoney(item.unitSalePriceUsd);
    const unitIvaUsd = applyIva ? roundMoney((unitSale * safeIvaPct) / 100) : 0;
    const unitTotalUsd = roundMoney(unitSale + unitIvaUsd);
    const lineSubtotalUsd = roundMoney(unitSale * qty);
    const lineIvaUsd = applyIva ? roundMoney((lineSubtotalUsd * safeIvaPct) / 100) : 0;
    const lineTotalUsd = roundMoney(lineSubtotalUsd + lineIvaUsd);
    const wholesaleUnit = item.unitWholesalePriceUsd ?? null;
    const lineWholesaleTotalUsd = wholesaleUnit !== null ? roundMoney(wholesaleUnit * qty) : null;
    const lineProfitUsd = lineWholesaleTotalUsd !== null ? roundMoney(lineSubtotalUsd - lineWholesaleTotalUsd) : null;
    return {
      ...item,
      qty,
      unitSalePriceUsd: unitSale,
      unitIvaUsd,
      unitTotalUsd,
      lineSubtotalUsd,
      lineIvaUsd,
      lineTotalUsd,
      lineWholesaleTotalUsd,
      lineProfitUsd,
    };
  });
}

function computeQuoteTotals(
  items: RamaxQuoteItem[],
  applyIva: boolean,
  ivaPercent: number
): { subtotalUsd: number; ivaAmountUsd: number; totalUsd: number } {
  const subtotalUsd = roundMoney(items.reduce((acc, item) => acc + (item.lineSubtotalUsd ?? roundMoney(item.unitSalePriceUsd * item.qty)), 0));
  const safeIvaPct = applyIva ? Math.max(0, Math.min(30, ivaPercent)) : 0;
  const ivaAmountUsd = applyIva ? roundMoney((subtotalUsd * safeIvaPct) / 100) : 0;
  const totalUsd = roundMoney(subtotalUsd + ivaAmountUsd);
  return { subtotalUsd, ivaAmountUsd, totalUsd };
}

function sanitizeCustomerPayload(raw: any): RamaxQuoteCustomer {
  return {
    fullName: String(raw?.fullName || "").trim().slice(0, 120),
    rifOrCedula: String(raw?.rifOrCedula || "").trim().toUpperCase().slice(0, 32),
    company: String(raw?.company || "").trim().slice(0, 120),
    phone: String(raw?.phone || "").trim().slice(0, 40),
    email: String(raw?.email || "").trim().toLowerCase().slice(0, 120),
    fiscalAddress: String(raw?.fiscalAddress || "").trim().slice(0, 260),
    notes: String(raw?.notes || "").trim().slice(0, 400),
  };
}

function toClientSafeQuote(quote: RamaxQuoteRequest) {
  return {
    id: quote.id,
    quoteNumber: quote.quoteNumber,
    status: quote.status,
    createdAt: quote.createdAt,
    updatedAt: quote.updatedAt,
    authorizedAt: quote.authorizedAt || null,
    rejectedAt: quote.rejectedAt || null,
    customer: quote.customer,
    items: quote.items.map((item) => {
      const unitIva = item.unitIvaUsd ?? (quote.applyIva ? roundMoney((item.unitSalePriceUsd * quote.ivaPercent) / 100) : 0);
      const unitTotal = item.unitTotalUsd ?? roundMoney(item.unitSalePriceUsd + unitIva);
      const lineSub = item.lineSubtotalUsd ?? roundMoney(item.unitSalePriceUsd * item.qty);
      const lineIva = item.lineIvaUsd ?? (quote.applyIva ? roundMoney((lineSub * quote.ivaPercent) / 100) : 0);
      const lineTot = roundMoney(lineSub + lineIva);
      return {
        sku: item.sku,
        brand: item.brand,
        category: item.category,
        model: item.model,
        specs: item.specs,
        qty: item.qty,
        unitSalePriceUsd: item.unitSalePriceUsd,
        unitIvaUsd: unitIva,
        unitTotalUsd: unitTotal,
        lineSubtotalUsd: lineSub,
        lineIvaUsd: lineIva,
        lineTotalUsd: lineTot,
      };
    }),
    applyIva: quote.applyIva,
    ivaPercent: quote.ivaPercent,
    subtotalUsd: quote.subtotalUsd,
    ivaAmountUsd: quote.ivaAmountUsd,
    totalUsd: quote.totalUsd,
    validityDays: quote.validityDays,
    paymentTerms: quote.paymentTerms,
    deliveryTerms: quote.deliveryTerms,
    companyRif: quote.companyRif,
    adminNotes: quote.adminNotes || "",
  };
}

function buildQuoteItemsFromCatalog(
  rawLines: any[],
  catalogItems: RamaxInventoryItem[],
  allowAdminOverrides: boolean,
  applyIva: boolean,
  ivaPercent: number
): RamaxQuoteItem[] {
  const bySku = new Map(catalogItems.map((it) => [it.sku.toUpperCase(), it]));
  const built: RamaxQuoteItem[] = [];
  const safeIvaPct = applyIva ? Math.max(0, Math.min(30, ivaPercent)) : 0;

  for (const line of rawLines) {
    const sku = String(line?.sku || "").trim().toUpperCase();
    if (!sku) continue;
    const qty = Math.max(1, Math.min(9999, Math.round(Number(line?.qty) || 1)));
    const catalog = bySku.get(sku);
    if (!catalog) continue;

    const unitSale =
      allowAdminOverrides && Number.isFinite(Number(line?.unitSalePriceUsd)) && Number(line.unitSalePriceUsd) >= 0
        ? roundMoney(Number(line.unitSalePriceUsd))
        : roundMoney(catalog.salePriceUsd ?? 0);

    const unitIvaUsd = applyIva ? roundMoney((unitSale * safeIvaPct) / 100) : 0;
    const unitTotalUsd = roundMoney(unitSale + unitIvaUsd);
    const lineSubtotalUsd = roundMoney(unitSale * qty);
    const lineIvaUsd = applyIva ? roundMoney((lineSubtotalUsd * safeIvaPct) / 100) : 0;
    const lineTotalUsd = roundMoney(lineSubtotalUsd + lineIvaUsd);
    const wholesaleUnit = catalog.wholesalePriceUsd;
    const lineWholesale = wholesaleUnit !== null ? roundMoney(wholesaleUnit * qty) : null;
    const lineProfit = lineWholesale !== null ? roundMoney(lineSubtotalUsd - lineWholesale) : null;

    built.push({
      sku: catalog.sku,
      brand: catalog.brand,
      category: catalog.category,
      model: catalog.model,
      specs: catalog.specs,
      qty,
      unitSalePriceUsd: unitSale,
      unitIvaUsd,
      unitTotalUsd,
      lineSubtotalUsd,
      lineIvaUsd,
      lineTotalUsd,
      unitWholesalePriceUsd: wholesaleUnit,
      lineWholesaleTotalUsd: lineWholesale,
      lineProfitUsd: lineProfit,
      stockQtyAtRequest: catalog.stockQty,
    });
  }
  return built;
}

const DEFAULT_PAYMENT_TERMS =
  "Transferencia Bancaria Nacional / Pago Móvil (Tasa BCV) / Divisas Efectivo / Zelle (Previo Acuerdo).";
const DEFAULT_DELIVERY_TERMS =
  "Entrega inmediata sujeto a verificación de stock al confirmar pago · Despachos en Puerto La Cruz y envíos asegurados a todo el país.";

export async function handleRamaxClientQuoteRequest(req: Request, res: Response) {
  const rawKeyInput = String(req.body?.accessKey || "").trim();
  const { store } = await loadStore();
  const resolved = resolveClientAccess(rawKeyInput, store);
  if ("statusCode" in resolved) {
    return res.status(resolved.statusCode).json({ ok: false, error: resolved.error });
  }

  const customer = sanitizeCustomerPayload(req.body?.customer);
  if (customer.fullName.length < 2) {
    return res.status(400).json({ ok: false, error: "Indica el nombre o razón social para emitir el presupuesto." });
  }
  if (customer.rifOrCedula.length < 4) {
    return res.status(400).json({ ok: false, error: "Indica el RIF o Cédula de Identidad fiscal del solicitante." });
  }
  if (customer.phone.length < 6) {
    return res.status(400).json({ ok: false, error: "Indica un número de teléfono / WhatsApp de contacto." });
  }
  if (customer.fiscalAddress.length < 5) {
    return res.status(400).json({ ok: false, error: "Indica la dirección fiscal para el presupuesto legal." });
  }

  const applyIva = req.body?.applyIva !== false;
  const ivaPercent = 16;
  const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
  const items = buildQuoteItemsFromCatalog(rawItems, store.items, false, applyIva, ivaPercent);
  if (items.length === 0) {
    return res.status(400).json({ ok: false, error: "Tu carrito de presupuesto está vacío o contiene SKUs inválidos." });
  }

  const { subtotalUsd, ivaAmountUsd, totalUsd } = computeQuoteTotals(items, applyIva, ivaPercent);
  const now = new Date().toISOString();

  const quote: RamaxQuoteRequest = {
    id: `q_${crypto.randomBytes(6).toString("hex")}`,
    quoteNumber: nextQuoteNumber(store.quotes),
    status: "PENDIENTE",
    createdAt: now,
    updatedAt: now,
    authorizedAt: null,
    authorizedBy: null,
    rejectedAt: null,
    rejectedBy: null,
    clientKeyId: resolved.keyId,
    clientKeyLabel: resolved.clientLabel,
    customer,
    items,
    applyIva,
    ivaPercent,
    subtotalUsd,
    ivaAmountUsd,
    totalUsd,
    validityDays: 7,
    paymentTerms: DEFAULT_PAYMENT_TERMS,
    deliveryTerms: DEFAULT_DELIVERY_TERMS,
    companyRif: "J-5043971-6",
    adminNotes: "",
    source: "client_portal",
  };

  const nextStore: RamaxPortalStore = {
    ...store,
    quotes: [quote, ...store.quotes].slice(0, 250),
  };
  const storageMode = await saveStore(nextStore);

  return res.status(200).json({
    ok: true,
    storageMode,
    quote: toClientSafeQuote(quote),
  });
}

export async function handleRamaxClientQuoteList(req: Request, res: Response) {
  const rawKeyInput = String(req.body?.accessKey || "").trim();
  const { store } = await loadStore();
  const resolved = resolveClientAccess(rawKeyInput, store);
  if ("statusCode" in resolved) {
    return res.status(resolved.statusCode).json({ ok: false, error: resolved.error });
  }

  const clientQuotes = store.quotes
    .filter((q) => q.clientKeyId === resolved.keyId)
    .map((q) => toClientSafeQuote(q));

  return res.status(200).json({
    ok: true,
    quotes: clientQuotes,
  });
}

export async function handleRamaxAdminQuotes(req: Request, res: Response) {
  const ctx = await authenticateAdminRequest(req, res, false);
  if (!ctx) return;

  const action = String(req.body?.action || "list");

  if (action === "list") {
    return res.status(200).json({
      ok: true,
      storageMode: ctx.storageMode,
      hasFirebaseAdmin: hasFirebaseAdminEnv(),
      quotes: ctx.store.quotes,
    });
  }

  const now = new Date().toISOString();

  if (action === "create_direct") {
    const customer = sanitizeCustomerPayload(req.body?.customer);
    if (customer.fullName.length < 2) {
      return res.status(400).json({ ok: false, error: "Indica el nombre o razón social del cliente." });
    }
    const applyIva = req.body?.applyIva !== false;
    const ivaPercent = Number.isFinite(Number(req.body?.ivaPercent)) ? Number(req.body.ivaPercent) : 16;
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
    const items = buildQuoteItemsFromCatalog(rawItems, ctx.store.items, true, applyIva, ivaPercent);
    if (items.length === 0) {
      return res.status(400).json({ ok: false, error: "Agrega al menos un producto válido del catálogo." });
    }

    const validityDays = Math.max(1, Math.min(90, Math.round(Number(req.body?.validityDays) || 7)));
    const authorizeNow = req.body?.authorizeNow !== false;
    const { subtotalUsd, ivaAmountUsd, totalUsd } = computeQuoteTotals(items, applyIva, ivaPercent);

    const newQuote: RamaxQuoteRequest = {
      id: `q_${crypto.randomBytes(6).toString("hex")}`,
      quoteNumber: nextQuoteNumber(ctx.store.quotes),
      status: authorizeNow ? "AUTORIZADO" : "PENDIENTE",
      createdAt: now,
      updatedAt: now,
      authorizedAt: authorizeNow ? now : null,
      authorizedBy: authorizeNow ? ctx.authUser.email : null,
      rejectedAt: null,
      rejectedBy: null,
      clientKeyId: "admin_direct",
      clientKeyLabel: `Emitido por ${ctx.authUser.email}`,
      customer: {
        ...customer,
        rifOrCedula: customer.rifOrCedula || "Por confirmar",
        phone: customer.phone || "Por confirmar",
        fiscalAddress: customer.fiscalAddress || "Venezuela",
      },
      items,
      applyIva,
      ivaPercent,
      subtotalUsd,
      ivaAmountUsd,
      totalUsd,
      validityDays,
      paymentTerms: String(req.body?.paymentTerms || DEFAULT_PAYMENT_TERMS).trim().slice(0, 300),
      deliveryTerms: String(req.body?.deliveryTerms || DEFAULT_DELIVERY_TERMS).trim().slice(0, 300),
      companyRif: String(req.body?.companyRif || "J-5043971-6").trim().toUpperCase().slice(0, 32),
      adminNotes: String(req.body?.adminNotes || "").trim().slice(0, 500),
      source: "admin_direct",
    };

    const nextQuotes = [newQuote, ...ctx.store.quotes].slice(0, 250);
    const storageMode = await saveStore({ ...ctx.store, quotes: nextQuotes });
    return res.status(200).json({ ok: true, storageMode, quote: newQuote, quotes: nextQuotes });
  }

  const quoteId = String(req.body?.quoteId || "").trim();
  const idx = ctx.store.quotes.findIndex((q) => q.id === quoteId);
  if (idx === -1) {
    return res.status(404).json({ ok: false, error: "Presupuesto no encontrado en el registro." });
  }

  if (action === "delete") {
    const nextQuotes = ctx.store.quotes.filter((q) => q.id !== quoteId);
    const storageMode = await saveStore({ ...ctx.store, quotes: nextQuotes });
    return res.status(200).json({ ok: true, storageMode, quotes: nextQuotes });
  }

  const existing = ctx.store.quotes[idx];
  const applyIva = req.body?.applyIva !== undefined ? Boolean(req.body.applyIva) : existing.applyIva;
  const ivaPercent =
    req.body?.ivaPercent !== undefined && Number.isFinite(Number(req.body.ivaPercent))
      ? Number(req.body.ivaPercent)
      : existing.ivaPercent;
  const updatedItems =
    Array.isArray(req.body?.items) && req.body.items.length > 0
      ? buildQuoteItemsFromCatalog(req.body.items, ctx.store.items, true, applyIva, ivaPercent)
      : recalculateQuoteItemsTax(existing.items, applyIva, ivaPercent);

  if (updatedItems.length === 0) {
    return res.status(400).json({ ok: false, error: "El presupuesto debe conservar al menos un producto." });
  }

  const { subtotalUsd, ivaAmountUsd, totalUsd } = computeQuoteTotals(updatedItems, applyIva, ivaPercent);

  let nextStatus = existing.status;
  let authorizedAt = existing.authorizedAt || null;
  let authorizedBy = existing.authorizedBy || null;
  let rejectedAt = existing.rejectedAt || null;
  let rejectedBy = existing.rejectedBy || null;

  if (action === "authorize") {
    nextStatus = "AUTORIZADO";
    authorizedAt = now;
    authorizedBy = ctx.authUser.email;
    rejectedAt = null;
    rejectedBy = null;
  } else if (action === "reject") {
    nextStatus = "RECHAZADO";
    rejectedAt = now;
    rejectedBy = ctx.authUser.email;
  }

  const updatedQuote: RamaxQuoteRequest = {
    ...existing,
    status: nextStatus,
    updatedAt: now,
    authorizedAt,
    authorizedBy,
    rejectedAt,
    rejectedBy,
    customer: req.body?.customer ? sanitizeCustomerPayload(req.body.customer) : existing.customer,
    items: updatedItems,
    applyIva,
    ivaPercent,
    subtotalUsd,
    ivaAmountUsd,
    totalUsd,
    validityDays:
      req.body?.validityDays !== undefined
        ? Math.max(1, Math.min(90, Math.round(Number(req.body.validityDays) || 7)))
        : existing.validityDays,
    paymentTerms:
      req.body?.paymentTerms !== undefined
        ? String(req.body.paymentTerms || DEFAULT_PAYMENT_TERMS).trim().slice(0, 300)
        : existing.paymentTerms,
    deliveryTerms:
      req.body?.deliveryTerms !== undefined
        ? String(req.body.deliveryTerms || DEFAULT_DELIVERY_TERMS).trim().slice(0, 300)
        : existing.deliveryTerms,
    companyRif:
      req.body?.companyRif !== undefined
        ? String(req.body.companyRif || "").trim().toUpperCase().slice(0, 32)
        : existing.companyRif,
    adminNotes:
      req.body?.adminNotes !== undefined
        ? String(req.body.adminNotes || "").trim().slice(0, 500)
        : existing.adminNotes,
  };

  const nextQuotes = [...ctx.store.quotes];
  nextQuotes[idx] = updatedQuote;
  const storageMode = await saveStore({ ...ctx.store, quotes: nextQuotes });
  return res.status(200).json({ ok: true, storageMode, quote: updatedQuote, quotes: nextQuotes });
}
