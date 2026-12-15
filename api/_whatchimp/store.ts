/**
 * store.ts
 * Motor de persistencia para el ecosistema FUTURA en WhatsApp
 * Gestiona perfiles de usuario, membresías sincronizadas con la web (LITE, PILOT, PRO, AGENCY),
 * saldo de créditos, tickets de reclamo con resolución por IA y órdenes de pago.
 */

import fs from 'fs';
import path from 'path';
import { getSharedFirestoreDb, stripUndefinedDeep } from '../_utils/firestoreAdmin.js';

export type PlanType = 'PROSPECTO' | 'FUTURA LITE' | 'PILOT' | 'PRO' | 'AGENCY';

export interface WhatsAppCreation {
  id: string;
  url: string;
  concept: string;
  legalRif?: string;
  createdAt: string;
}

export interface WhatsAppUser {
  phone: string;
  name: string;
  clientRealName?: string; // Nombre real / de pila del cliente
  brandName?: string; // Nombre comercial oficial de su marca o negocio
  niche?: string; // Rubro o sector comercial
  email?: string;
  plan: PlanType;
  credits: number;
  hasWebMembership: boolean; // true si tiene PILOT, PRO o AGENCY activo
  isVerified: boolean;
  trialUsed?: boolean; // true si ya consumió su única (1) muestra de prueba gratuita
  trialChannel?: 'WEB' | 'WHATSAPP';
  trialUsedAt?: string;
  brandLogoUrl?: string; // URL del logotipo oficial enviado por el cliente
  prefersNoLogo?: boolean; // true si el cliente notificó explícitamente que no tiene ni desea logo para avanzar
  legalRif?: string; // RIF fiscal oficial (J-..., V-..., E-..., G-...)
  lastPhotoUrl?: string; // URL de la última foto de producto enviada por el cliente
  lastPhotoSubject?: string; // Sujeto o producto detectado en la foto
  pendingAspectRatio?: '1:1' | '4:5' | '9:16' | '16:9';
  lastRenderUrl?: string; // Último diseño generado en WhatsApp
  lastCleanFlyerUrl?: string; // Flyer base 100% limpio sin logo para micro-estudio
  sponsors?: string[]; // Logos de patrocinantes o co-marcas
  creations?: WhatsAppCreation[]; // Historial de diseños generados sincronizados
  sessionState?: string; // Estado de sesión persistente para Vercel Serverless
  pendingConcept?: string;
  pendingPrompt?: string;
  pendingItem?: string;
  pendingAmount?: number;
  briefing?: any;
  history?: Array<{ role: string; text: string }>;
  dailyConsultsUsed?: number;
  lastResetDate?: string;
  linkedAt: string;
  updatedAt: string;
}

export interface SupportTicket {
  id: string;
  phone: string;
  name: string;
  message: string;
  aiResolutionAttempted: boolean;
  aiResolutionSummary?: string;
  needsHumanIntervention: boolean;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED_BY_AI' | 'RESOLVED_BY_HUMAN';
  createdAt: string;
}

export interface PaymentOrder {
  id: string;
  phone: string;
  name: string;
  email?: string;
  item: string;
  amountUsd: number;
  reference: string;
  paymentMethod: 'PAGO_MOVIL' | 'BINANCE_USDT';
  status: 'PENDING_VERIFICATION' | 'APPROVED' | 'REJECTED';
  proofUrl?: string;
  createdAt: string;
}

export interface WhatsAppDatabase {
  users: Record<string, WhatsAppUser>;
  tickets: SupportTicket[];
  paymentOrders: PaymentOrder[];
}

const IS_VERCEL = !!process.env.VERCEL;
const DATA_DIR = IS_VERCEL ? '/tmp' : path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'whatsapp_ecosystem.json');
const INITIAL_REPO_PATH = path.join(process.cwd(), 'data', 'whatsapp_ecosystem.json');
const CLOUD_SYNC_URL = 'https://api.restful-api.dev/objects/ff808181a09d98f701a0d4baa37809db';
const WA_FIRESTORE_COLLECTION = 'whatsapp_ecosystem';
const WA_FIRESTORE_DOC_ID = 'state_v1';

class WhatsAppStore {
  private data: WhatsAppDatabase;
  private isSyncing: boolean = false;

  constructor() {
    this.ensureDir();
    this.data = this.load();
    this.initDefaults();
    // Iniciar sincronización de estado en segundo plano
    this.syncFromCloud().catch(() => {});
  }

  private ensureDir() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
    } catch (e) {
      console.warn('[WHATSAPP STORE] Error asegurando directorio de datos:', e);
    }
  }

  private load(): WhatsAppDatabase {
    try {
      if (fs.existsSync(DB_PATH)) {
        const raw = fs.readFileSync(DB_PATH, 'utf-8');
        return JSON.parse(raw);
      }
      if (fs.existsSync(INITIAL_REPO_PATH)) {
        const raw = fs.readFileSync(INITIAL_REPO_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        try {
          fs.writeFileSync(DB_PATH, raw, 'utf-8');
        } catch (_) {}
        return parsed;
      }
    } catch (e) {
      console.warn('[WHATSAPP STORE] Error leyendo archivo de datos, inicializando nuevo:', e);
    }
    return {
      users: {},
      tickets: [],
      paymentOrders: []
    };
  }

  private applyRemoteData(remoteData: WhatsAppDatabase | null | undefined): boolean {
    if (!remoteData || typeof remoteData !== 'object' || !remoteData.users) return false;
    let hasChanges = false;
    for (const [phone, remoteUser] of Object.entries(remoteData.users)) {
      const localUser = this.data.users[phone];
      if (!localUser || !localUser.updatedAt || (remoteUser.updatedAt && new Date(remoteUser.updatedAt) >= new Date(localUser.updatedAt))) {
        this.data.users[phone] = remoteUser;
        hasChanges = true;
      }
    }
    if (Array.isArray(remoteData.paymentOrders) && remoteData.paymentOrders.length > 0) {
      this.data.paymentOrders = remoteData.paymentOrders;
      hasChanges = true;
    }
    if (Array.isArray(remoteData.tickets) && remoteData.tickets.length > 0) {
      this.data.tickets = remoteData.tickets;
      hasChanges = true;
    }
    if (hasChanges) {
      this.saveLocal();
    }
    return true;
  }

  public async syncFromCloud(): Promise<boolean> {
    if (this.isSyncing) return false;
    this.isSyncing = true;
    try {
      const db = await getSharedFirestoreDb();
      if (db) {
        try {
          const snap = await db.collection(WA_FIRESTORE_COLLECTION).doc(WA_FIRESTORE_DOC_ID).get();
          if (snap.exists) {
            const applied = this.applyRemoteData(snap.data() as WhatsAppDatabase);
            if (applied) return true;
          }
        } catch (fsErr) {
          console.warn('[WHATSAPP STORE] Firestore syncFromCloud error, trying HTTP backup:', fsErr);
        }
      }

      const res = await fetch(CLOUD_SYNC_URL, {
        headers: { 'Accept': 'application/json' },
        signal: AbortSignal.timeout(3000)
      });
      if (res.ok) {
        const payload = (await res.json()) as any;
        const remoteData = payload?.data as WhatsAppDatabase;
        if (this.applyRemoteData(remoteData)) {
          if (db) {
            db.collection(WA_FIRESTORE_COLLECTION)
              .doc(WA_FIRESTORE_DOC_ID)
              .set(stripUndefinedDeep(this.data), { merge: true })
              .catch(() => {});
          }
          return true;
        }
      }
    } catch (err) {
      // Fallback silencioso a almacenamiento local
    } finally {
      this.isSyncing = false;
    }
    return false;
  }

  public syncToCloud() {
    getSharedFirestoreDb()
      .then((db) => {
        if (db) {
          return db
            .collection(WA_FIRESTORE_COLLECTION)
            .doc(WA_FIRESTORE_DOC_ID)
            .set(stripUndefinedDeep(this.data), { merge: true });
        }
        return undefined;
      })
      .catch((err) => {
        console.warn('[WHATSAPP STORE] Firestore syncToCloud error:', err);
      });

    try {
      fetch(CLOUD_SYNC_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'futura_wa_store', data: this.data }),
        signal: AbortSignal.timeout(4000)
      }).catch(() => {});
    } catch (_) {}
  }

  private saveLocal() {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error('[WHATSAPP STORE] Error guardando base de datos local:', e);
    }
    try {
      if (DB_PATH !== INITIAL_REPO_PATH) {
        fs.writeFileSync(INITIAL_REPO_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
      }
    } catch (_) {}
  }

  public save() {
    this.saveLocal();
    this.syncToCloud();
  }

  private initDefaults() {
    if (!this.data.users) this.data.users = {};
    if (!this.data.tickets) this.data.tickets = [];
    if (!this.data.paymentOrders) this.data.paymentOrders = [];

    // Limpieza de datos obsoletos o nombres de prueba residuales
    for (const [phone, user] of Object.entries(this.data.users)) {
      if (user.name && /llano market/i.test(user.name)) {
        user.name = 'Emprendedor';
      }
    }
  }

  public getUser(phone: string): WhatsAppUser | null {
    const clean = (phone || '').replace(/\D/g, '');
    return this.data.users[clean] || null;
  }

  public getUserByEmail(email: string): WhatsAppUser | null {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail) return null;
    return Object.values(this.data.users).find(u => (u.email || '').toLowerCase() === cleanEmail) || null;
  }

  public saveUser(user: WhatsAppUser) {
    const clean = (user.phone || '').replace(/\D/g, '');
    this.data.users[clean] = {
      ...user,
      phone: clean,
      updatedAt: new Date().toISOString()
    };
    this.save();
  }

  public linkUserEmail(phone: string, email: string, name?: string): WhatsAppUser {
    const clean = (phone || '').replace(/\D/g, '');
    let existing = this.data.users[clean];
    if (!existing) {
      existing = {
        phone: clean,
        name: name || 'Emprendedor',
        email,
        plan: 'FUTURA LITE',
        credits: 15,
        hasWebMembership: false,
        isVerified: true,
        linkedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    } else {
      existing.email = email;
      existing.isVerified = true;
      if (name) existing.name = name;
      existing.updatedAt = new Date().toISOString();
    }
    this.data.users[clean] = existing;
    this.save();
    return existing;
  }

  public upgradeMembership(phone: string, plan: PlanType, newCredits: number): WhatsAppUser {
    const clean = (phone || '').replace(/\D/g, '');
    let user = this.getUser(clean);
    if (!user) {
      user = {
        phone: clean,
        name: 'Usuario Futura',
        plan,
        credits: newCredits,
        hasWebMembership: plan !== 'FUTURA LITE',
        isVerified: true,
        trialUsed: false,
        linkedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    } else {
      user.plan = plan;
      user.credits += newCredits;
      user.hasWebMembership = plan !== 'FUTURA LITE';
      user.isVerified = true;
      user.trialUsed = false;
      user.trialChannel = undefined;
      user.trialUsedAt = undefined;
      user.sessionState = 'IDLE';
      user.updatedAt = new Date().toISOString();
    }
    this.saveUser(user);
    return user;
  }

  public isMember(user: WhatsAppUser | null | undefined): boolean {
    if (!user) return false;
    return Boolean(user.credits > 0 && (user.isVerified || user.plan !== 'PROSPECTO'));
  }

  public deductCredits(phone: string, amount: number = 1): { success: boolean; remaining: number } {
    const clean = (phone || '').replace(/\D/g, '');
    const user = this.data.users[clean];
    if (!user) {
      return { success: false, remaining: 0 };
    }
    if (user.credits < amount) {
      return { success: false, remaining: user.credits };
    }
    user.credits -= amount;
    user.updatedAt = new Date().toISOString();
    this.save();
    return { success: true, remaining: user.credits };
  }

  public addCredits(phone: string, amount: number): number {
    const clean = (phone || '').replace(/\D/g, '');
    let user = this.data.users[clean];
    if (!user) {
      user = {
        phone: clean,
        name: 'Usuario Futura',
        plan: 'FUTURA LITE',
        credits: amount,
        hasWebMembership: false,
        isVerified: true,
        trialUsed: false,
        linkedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      this.data.users[clean] = user;
    } else {
      user.credits += amount;
      user.isVerified = true;
      user.trialUsed = false;
      user.trialChannel = undefined;
      user.trialUsedAt = undefined;
      user.updatedAt = new Date().toISOString();
    }
    this.save();
    return user.credits;
  }

  public createTicket(
    phone: string,
    name: string,
    message: string,
    aiResolutionAttempted: boolean = false,
    aiResolutionSummary?: string,
    needsHumanIntervention: boolean = true
  ): SupportTicket {
    const id = `TCK-${Math.floor(1000 + Math.random() * 9000)}`;
    const ticket: SupportTicket = {
      id,
      phone: (phone || '').replace(/\D/g, ''),
      name: name || 'Cliente',
      message,
      aiResolutionAttempted,
      aiResolutionSummary,
      needsHumanIntervention,
      status: needsHumanIntervention ? 'OPEN' : 'RESOLVED_BY_AI',
      createdAt: new Date().toISOString()
    };
    this.data.tickets.unshift(ticket);
    this.save();
    return ticket;
  }

  public createPaymentOrder(
    phone: string,
    name: string,
    item: string,
    amountUsd: number,
    reference: string,
    paymentMethod: 'PAGO_MOVIL' | 'BINANCE_USDT' = 'PAGO_MOVIL',
    proofUrl?: string,
    email?: string
  ): PaymentOrder {
    const id = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const cleanPhone = (phone || '').replace(/\D/g, '');
    const cleanEmail = (email || '').trim().toLowerCase();

    const order: PaymentOrder = {
      id,
      phone: cleanPhone,
      name: name || 'Cliente',
      email: cleanEmail || undefined,
      item,
      amountUsd,
      reference,
      paymentMethod,
      proofUrl,
      status: 'PENDING_VERIFICATION',
      createdAt: new Date().toISOString()
    };
    this.data.paymentOrders.unshift(order);

    // Garantizar que AMBOS datos (teléfono y correo) queden registrados en el perfil del usuario
    if (cleanPhone) {
      if (cleanEmail) {
        this.linkUserEmail(cleanPhone, cleanEmail, name);
      } else if (!this.data.users[cleanPhone]) {
        const now = new Date().toISOString();
        this.saveUser({
          phone: cleanPhone,
          name: name || 'Emprendedor',
          plan: 'FUTURA LITE',
          credits: 15,
          hasWebMembership: false,
          isVerified: false,
          linkedAt: now,
          updatedAt: now
        });
      }
    }

    this.save();
    return order;
  }

  public getAllData(): WhatsAppDatabase {
    return {
      users: { ...this.data.users },
      tickets: [...this.data.tickets],
      paymentOrders: [...this.data.paymentOrders]
    };
  }

  public approvePaymentOrder(orderId: string): { success: boolean; order?: PaymentOrder; error?: string } {
    const order = this.data.paymentOrders.find(o => o.id === orderId);
    if (!order) return { success: false, error: 'Orden no encontrada' };
    order.status = 'APPROVED';
    
    // Auto acreditar beneficios de membresía o recargas
    const itemUpper = (order.item || '').toUpperCase();
    let user = this.data.users[order.phone];
    if (order.email && user && !user.email) {
      user.email = order.email;
    }
    if (itemUpper.includes('PILOT')) {
      user = this.upgradeMembership(order.phone, 'PILOT', 25);
    } else if (itemUpper.includes('PRO')) {
      user = this.upgradeMembership(order.phone, 'PRO', 70);
    } else if (itemUpper.includes('AGENCY')) {
      user = this.upgradeMembership(order.phone, 'AGENCY', 150);
    } else if (
      itemUpper.includes('LITE') || 
      itemUpper.includes('MEMBRES') || 
      itemUpper.includes('MENSUAL') || 
      itemUpper.includes('SUSCRIP') || 
      itemUpper.includes('PLAN') ||
      itemUpper === 'MEMBRESÍA FUTURA' ||
      itemUpper === 'MEMBRESIA FUTURA'
    ) {
      user = this.upgradeMembership(order.phone, 'FUTURA LITE', 15);
    } else {
      // Recargas extra (+10, +25, etc.)
      const match = order.item.match(/\+(\d+)/);
      const creditsToAdd = match ? parseInt(match[1]) : 15;
      this.addCredits(order.phone, creditsToAdd);
      user = this.getUser(order.phone)!;
      if (user && user.plan === 'PROSPECTO') {
        user.plan = 'FUTURA LITE';
      }
    }

    if (user) {
      user.isVerified = true;
      user.trialUsed = false;
      user.trialChannel = undefined;
      user.trialUsedAt = undefined;
      user.sessionState = 'IDLE';
      user.briefing = undefined;
      user.pendingConcept = undefined;
      user.pendingPrompt = undefined;
      user.pendingItem = undefined;
      user.pendingAmount = undefined;
    }
    this.save();
    return { success: true, order };
  }

  public resetUserCompletely(phone: string): { success: boolean; phone: string } {
    const clean = (phone || '').replace(/\D/g, '');
    if (!clean) return { success: false, phone: '' };
    delete this.data.users[clean];
    this.data.tickets = this.data.tickets.filter(t => t.phone !== clean);
    this.data.paymentOrders = this.data.paymentOrders.filter(o => o.phone !== clean);
    this.save();
    return { success: true, phone: clean };
  }

  public resetAllProspects(): { success: boolean; count: number } {
    let count = 0;
    for (const phone of Object.keys(this.data.users)) {
      if (phone !== '584129486239' && !phone.endsWith('4129486239')) {
        delete this.data.users[phone];
        count++;
      }
    }
    this.data.tickets = this.data.tickets.filter(t => t.phone === '584129486239' || t.phone.endsWith('4129486239'));
    this.data.paymentOrders = this.data.paymentOrders.filter(o => o.phone === '584129486239' || o.phone.endsWith('4129486239'));
    this.save();
    return { success: true, count };
  }

  public rejectPaymentOrder(orderId: string): { success: boolean; order?: PaymentOrder } {
    const order = this.data.paymentOrders.find(o => o.id === orderId);
    if (!order) return { success: false };
    order.status = 'REJECTED';
    this.save();
    return { success: true, order };
  }

  public resolveTicket(ticketId: string, resolutionNote?: string): { success: boolean } {
    const ticket = this.data.tickets.find(t => t.id === ticketId);
    if (!ticket) return { success: false };
    ticket.status = 'RESOLVED_BY_HUMAN';
    ticket.needsHumanIntervention = false;
    if (resolutionNote) ticket.aiResolutionSummary = resolutionNote;
    this.save();
    return { success: true };
  }

  public whitelistUser(phone: string, name: string, plan: PlanType = 'FUTURA LITE', credits: number = 15): WhatsAppUser {
    const clean = (phone || '').replace(/\D/g, '');
    const user: WhatsAppUser = {
      phone: clean,
      name: name || 'Cliente FUTURA',
      plan: plan,
      credits: credits,
      hasWebMembership: plan !== 'PROSPECTO' && plan !== 'FUTURA LITE',
      isVerified: true,
      linkedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.users[clean] = user;
    this.save();
    return user;
  }

  public isTrialConsumed(phone?: string, email?: string): { consumed: boolean; channel?: 'WEB' | 'WHATSAPP'; user?: WhatsAppUser } {
    const cleanPhone = (phone || '').replace(/\D/g, '');
    const cleanEmail = (email || '').trim().toLowerCase();

    // 1. Verificar por teléfono
    if (cleanPhone && this.data.users[cleanPhone]) {
      const u = this.data.users[cleanPhone];
      if (u.trialUsed) {
        return { consumed: true, channel: u.trialChannel || 'WHATSAPP', user: u };
      }
    }

    // 2. Verificar por correo en toda la base de datos
    if (cleanEmail) {
      for (const u of Object.values(this.data.users)) {
        if (u.email && u.email.trim().toLowerCase() === cleanEmail) {
          if (u.trialUsed) {
            return { consumed: true, channel: u.trialChannel || 'WEB', user: u };
          }
        }
      }
    }

    return { consumed: false };
  }

  public consumeTrial(phone: string, email?: string, channel: 'WEB' | 'WHATSAPP' = 'WHATSAPP'): WhatsAppUser {
    const cleanPhone = (phone || '').replace(/\D/g, '');
    const cleanEmail = (email || '').trim().toLowerCase();

    let user = this.getUser(cleanPhone);
    if (!user) {
      user = {
        phone: cleanPhone,
        name: 'Prospecto FUTURA',
        email: cleanEmail || undefined,
        plan: 'PROSPECTO',
        credits: 0,
        hasWebMembership: false,
        isVerified: false,
        trialUsed: true,
        trialChannel: channel,
        trialUsedAt: new Date().toISOString(),
        linkedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    } else {
      user.trialUsed = true;
      user.trialChannel = channel;
      user.trialUsedAt = new Date().toISOString();
      if (cleanEmail) user.email = cleanEmail;
      user.updatedAt = new Date().toISOString();
    }

    this.saveUser(user);

    // Sincronizar cualquier otro registro que comparta el mismo correo
    if (cleanEmail) {
      for (const other of Object.values(this.data.users)) {
        if (other.phone !== cleanPhone && other.email && other.email.trim().toLowerCase() === cleanEmail) {
          other.trialUsed = true;
          other.trialChannel = channel;
          other.trialUsedAt = user.trialUsedAt;
          other.updatedAt = new Date().toISOString();
        }
      }
      this.save();
    }

    return user;
  }

  public unifiedEnableUser(phone: string, name?: string, email?: string, plan: PlanType = 'FUTURA LITE', credits?: number): WhatsAppUser {
    const clean = (phone || '').replace(/\D/g, '');
    let defaultCredits = 15;
    if (plan === 'PILOT') defaultCredits = 25;
    if (plan === 'PRO') defaultCredits = 70;
    if (plan === 'AGENCY') defaultCredits = 150;
    const finalCredits = credits !== undefined ? Number(credits) : defaultCredits;

    let user = this.getUser(clean);
    if (!user) {
      user = {
        phone: clean,
        name: name || 'Cliente FUTURA',
        email: email ? email.trim().toLowerCase() : undefined,
        plan,
        credits: finalCredits,
        hasWebMembership: plan !== 'PROSPECTO' && plan !== 'FUTURA LITE',
        isVerified: true,
        linkedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    } else {
      user.name = name || user.name;
      if (email) user.email = email.trim().toLowerCase();
      user.plan = plan;
      user.credits = finalCredits;
      user.hasWebMembership = plan !== 'PROSPECTO' && plan !== 'FUTURA LITE';
      user.isVerified = true;
      user.updatedAt = new Date().toISOString();
    }
    this.saveUser(user);
    return user;
  }

  public resetTrialUser(phone: string, credits: number = 1): WhatsAppUser {
    const clean = (phone || '').replace(/\D/g, '');
    let user = this.getUser(clean);
    if (!user) {
      user = {
        phone: clean,
        name: 'Cliente FUTURA',
        plan: 'PROSPECTO',
        credits: credits,
        hasWebMembership: false,
        isVerified: true,
        trialUsed: false,
        linkedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        creations: []
      };
    } else {
      user.trialUsed = false;
      user.trialChannel = undefined;
      user.trialUsedAt = undefined;
      user.credits = Math.max(user.credits, credits);
      user.sessionState = 'IDLE';
      user.briefing = undefined;
      user.pendingConcept = undefined;
      user.pendingPrompt = undefined;
      user.updatedAt = new Date().toISOString();
    }
    this.saveUser(user);
    return user;
  }
}

export const whatsAppStore = new WhatsAppStore();
export default whatsAppStore;
