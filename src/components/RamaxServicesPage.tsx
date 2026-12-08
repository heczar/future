import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Unlock,
  Upload,
  UserPlus,
  Users,
  X,
  ZoomIn,
} from 'lucide-react';
import { useAuth } from './AuthWrapper';
import RamaxAllianceSection from './RamaxAllianceSection';
import TurnstileChallenge from './TurnstileChallenge';
import {
  AdminQuotesPanel,
  ClientCartModal,
  ClientQuotesSection,
  type RamaxQuoteRecord,
} from './RamaxQuotesWorkspace';
import { RAMAX_ALLIANCE, buildPublicWhatsappUrl } from '../constants/futuraConfig';

interface RamaxServicesPageProps {
  onBackToApp?: () => void;
  embeddedInApp?: boolean;
}

interface AdminInventoryItem {
  id: string;
  sku: string;
  brand: string;
  category: string;
  model: string;
  specs: string;
  stockQty: number;
  availabilityStatus: 'DISPONIBLE' | 'ULTIMAS_UNIDADES' | 'BAJO_PEDIDO' | 'AGOTADO';
  wholesalePriceUsd: number | null;
  markupPercent: number;
  salePriceUsd: number | null;
  profitUsd: number | null;
  imageUrl?: string;
  notes?: string;
  updatedAt: string;
}

interface ClientInventoryItem {
  id: string;
  sku: string;
  brand: string;
  category: string;
  model: string;
  specs: string;
  imageUrl?: string;
  availabilityStatus: 'DISPONIBLE' | 'ULTIMAS_UNIDADES' | 'BAJO_PEDIDO' | 'AGOTADO';
  stockDisplay: string;
  salePriceUsd?: number;
  notes?: string;
  updatedAt: string;
}

function buildProductWebSearchUrl(item: { brand: string; sku: string; model: string }): string {
  const q = `${item.brand} ${item.sku} ${item.model} especificaciones ficha tecnica`;
  return `https://www.google.com/search?q=${encodeURIComponent(q.trim())}`;
}

interface ClientAccessKeyItem {
  id: string;
  code: string;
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

interface PortalStatusSummary {
  turnstileConfigured: boolean;
  hasFirebaseAdmin: boolean;
  storageMode: string;
  summary: {
    totalItems: number;
    availableItems: number;
    brands: string[];
    defaultMarkupPercent: number;
    weekLabel: string;
    updatedAt: string;
  };
}

function splitDelimitedLine(line: string, delimiter: string): string[] {
  if (delimiter === '\t') {
    return line.split('\t').map((cell) => cell.trim().replace(/^"|"$/g, ''));
  }
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseWeeklyInventoryText(rawText: string): Array<Record<string, any>> {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const first = lines[0];
  const delimiter = first.includes('\t') ? '\t' : first.includes(';') ? ';' : ',';
  const rows = lines.map((l) => splitDelimitedLine(l, delimiter));

  const headerNorm = rows[0].map((h) => h.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
  const looksLikeHeader = headerNorm.some((h) =>
    /(sku|codigo|parte|marca|fabricante|brand|modelo|descripcion|description|stock|cantidad|precio|costo|price|categoria)/.test(
      h
    )
  );

  const dataRows = looksLikeHeader ? rows.slice(1) : rows;
  const colIndex = (regex: RegExp, fallbackIdx: number) => {
    if (!looksLikeHeader) return fallbackIdx;
    const found = headerNorm.findIndex((h) => regex.test(h));
    return found >= 0 ? found : -1;
  };

  const idxCat = colIndex(/(categ|linea|rubro|tipo)/, 0);
  const idxSku = colIndex(/(sku|cod|codigo|numero de parte|nro_parte|part)/, 1);
  const idxBrand = colIndex(/(fabricante|marca|brand)/, 2);
  const idxModel = colIndex(/(descripcion|description|modelo|model|producto|nombre)/, 3);
  const idxSpecs = colIndex(/(espec|specs|detalle|caracteristica)/, -1);
  const idxStock = colIndex(/(stock|cant|qty|disponib|existencia)/, 4);
  const idxWholesale = colIndex(/(nota de entrega|mayor|costo|wholesale|distrib|precio)/, 5);
  const idxSuggested = colIndex(/(sugerido|pvp|venta|retail|publico)/, -1);

  return dataRows
    .map((cells, idx) => {
      const model = (idxModel >= 0 ? cells[idxModel] : '') || cells[3] || cells[1] || '';
      if (!model.trim()) return null;
      return {
        sku: (idxSku >= 0 ? cells[idxSku] : '') || `RMX-${idx + 1}`,
        brand: (idxBrand >= 0 ? cells[idxBrand] : '') || 'GENERAL',
        category: (idxCat >= 0 ? cells[idxCat] : '') || 'Tecnología',
        model,
        specs: idxSpecs >= 0 ? cells[idxSpecs] || '' : '',
        stockQty: idxStock >= 0 ? Number(String(cells[idxStock] || '0').replace(/[^\d]/g, '')) || 0 : 0,
        wholesalePriceUsd: idxWholesale >= 0 ? cells[idxWholesale] : null,
        salePriceUsd: idxSuggested >= 0 ? cells[idxSuggested] : null,
      };
    })
    .filter(Boolean) as Array<Record<string, any>>;
}

function availabilityBadgeStyle(status: string): string {
  switch (status) {
    case 'DISPONIBLE':
      return 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300';
    case 'ULTIMAS_UNIDADES':
      return 'bg-amber-500/15 border-amber-400/40 text-amber-300';
    case 'BAJO_PEDIDO':
      return 'bg-sky-500/15 border-sky-400/40 text-sky-300';
    default:
      return 'bg-rose-500/15 border-rose-400/40 text-rose-300';
  }
}

function getRamaxViewFromLocation(): 'overview' | 'inventory' {
  if (typeof window === 'undefined') return 'overview';
  const path = window.location.pathname.toLowerCase().replace(/\/$/, '');
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const hasCode = Boolean((params.get('codigo') || params.get('code') || '').trim());
  const vista = (params.get('vista') || params.get('view') || '').toLowerCase();
  if (
    path.endsWith('/inventario') ||
    hash === '#inventario-vivo' ||
    vista === 'inventario' ||
    vista === 'inventory' ||
    hasCode
  ) {
    return 'inventory';
  }
  return 'overview';
}

export default function RamaxServicesPage({ onBackToApp, embeddedInApp = false }: RamaxServicesPageProps) {
  const { user, signIn, signInWithEmail, logout } = useAuth();

  const initialCodeFromUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    return (params.get('codigo') || params.get('code') || '').trim();
  }, []);

  const [activeView, setActiveView] = useState<'overview' | 'inventory'>(() => getRamaxViewFromLocation());

  useEffect(() => {
    const onPopState = () => {
      setActiveView(getRamaxViewFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const switchView = useCallback(
    (nextView: 'overview' | 'inventory') => {
      setActiveView(nextView);
      if (!embeddedInApp && typeof window !== 'undefined') {
        const targetPath = nextView === 'inventory' ? '/ramaxservices/inventario' : '/ramaxservices';
        if (window.location.pathname.toLowerCase().replace(/\/$/, '') !== targetPath) {
          window.history.pushState(null, '', targetPath);
        }
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [embeddedInApp]
  );

  const [portalStatus, setPortalStatus] = useState<PortalStatusSummary | null>(null);
  const [gateMode, setGateMode] = useState<'client' | 'admin'>(() => {
    if (initialCodeFromUrl) return 'client';
    return 'admin';
  });
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);

  const [showEmailForm, setShowEmailForm] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [clientKeyInput, setClientKeyInput] = useState(initialCodeFromUrl);
  const [clientSession, setClientSession] = useState<{
    clientLabel: string;
    company?: string;
    keyCode: string;
    allowSalePrice: boolean;
    weekLabel: string;
    updatedAt: string;
    items: ClientInventoryItem[];
  } | null>(null);

  const [adminSession, setAdminSession] = useState<{
    role: 'owner' | 'admin';
    email: string;
    isOwner: boolean;
    storageMode: string;
    hasFirebaseAdmin: boolean;
    ramaxSessionToken: string;
    defaultMarkupPercent: number;
    weekLabel: string;
    updatedAt: string;
    updatedBy: string;
    items: AdminInventoryItem[];
    clientKeys: ClientAccessKeyItem[];
    adminEmails: string[];
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const autoTriedAdminRef = useRef(false);
  const autoTriedClientRef = useRef(false);
  const manualLockRef = useRef(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [adminSubTab, setAdminSubTab] = useState<'inventory' | 'quotes' | 'upload' | 'keys' | 'admins'>('inventory');
  const [previewItem, setPreviewItem] = useState<(AdminInventoryItem | ClientInventoryItem) | null>(null);

  const [clientRawKey, setClientRawKey] = useState('');
  const [clientCart, setClientCart] = useState<Record<string, number>>({});
  const [cartModalOpen, setCartModalOpen] = useState(false);
  const [clientQuotes, setClientQuotes] = useState<RamaxQuoteRecord[]>([]);
  const [refreshingClientQuotes, setRefreshingClientQuotes] = useState(false);
  const [adminQuotes, setAdminQuotes] = useState<RamaxQuoteRecord[]>([]);

  const [weekLabelInput, setWeekLabelInput] = useState(() => {
    const d = new Date();
    return `Lista ${d.toLocaleDateString('es-VE', { day: '2-digit', month: 'short', year: 'numeric' })}`;
  });
  const [importMarkupPercent, setImportMarkupPercent] = useState('35');
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('replace');
  const [rawImportText, setRawImportText] = useState('');

  const [newKeyClientName, setNewKeyClientName] = useState('');
  const [newKeyCompany, setNewKeyCompany] = useState('');
  const [newKeyCustomCode, setNewKeyCustomCode] = useState('');
  const [newKeyExpiresDays, setNewKeyExpiresDays] = useState('30');
  const [newKeyShowExactQty, setNewKeyShowExactQty] = useState(false);
  const [newKeyAllowSalePrice, setNewKeyAllowSalePrice] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [newAdminEmail, setNewAdminEmail] = useState('');

  const refreshStatus = useCallback(async () => {
    try {
      const resp = await fetch('/api/ramax/status');
      const data = await resp.json();
      if (resp.ok && data?.ok) {
        setPortalStatus(data);
      }
    } catch {
      // Ignore network status probe failure
    }
  }, []);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  const parsedPreviewRows = useMemo(() => parseWeeklyInventoryText(rawImportText), [rawImportText]);

  const handleTurnstileChange = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const resetTurnstile = useCallback(() => {
    setTurnstileToken('');
    setTurnstileResetSignal((n) => n + 1);
  }, []);

  const turnstileRequired = portalStatus ? portalStatus.turnstileConfigured : true;
  const isTurnstileReady = !turnstileRequired || Boolean(turnstileToken);

  const executeClientUnlock = useCallback(
    async (keyCode: string) => {
      setErrorMsg(null);
      setSuccessMsg(null);
      if (!keyCode.trim()) {
        setErrorMsg('Pega tu código de acceso de cliente.');
        return;
      }
      if (turnstileRequired && !turnstileToken) {
        setErrorMsg('Espera 1–2 segundos a que termine la verificación de Cloudflare.');
        return;
      }

      setLoading(true);
      try {
        const resp = await fetch('/api/ramax/client-access', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accessKey: keyCode.trim(),
            turnstileToken,
          }),
        });
        const data = await resp.json();
        if (!resp.ok || !data?.ok) {
          setErrorMsg(data?.error || 'Código inválido o vencido.');
          resetTurnstile();
          return;
        }
        setClientRawKey(keyCode.trim());
        setClientSession({
          clientLabel: data.clientLabel,
          company: data.company,
          keyCode: data.keyCode,
          allowSalePrice: Boolean(data.allowSalePrice),
          weekLabel: data.weekLabel,
          updatedAt: data.updatedAt,
          items: data.items || [],
        });
        // Cargar presupuestos previos del cliente
        try {
          const qResp = await fetch('/api/ramax/client-quotes/list', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accessKey: keyCode.trim() }),
          });
          const qData = await qResp.json();
          if (qResp.ok && qData?.ok && Array.isArray(qData.quotes)) {
            setClientQuotes(qData.quotes);
          }
        } catch {
          // Ignore optional initial quote history load failure
        }
        setBrandFilter('ALL');
        setCategoryFilter('ALL');
        setSuccessMsg(`Bienvenido ${data.clientLabel}. Catálogo actualizado listo.`);
        resetTurnstile();
      } catch {
        setErrorMsg('Error de conexión consultando el portal.');
      } finally {
        setLoading(false);
      }
    },
    [resetTurnstile, turnstileRequired, turnstileToken]
  );

  const handleUnlockClient = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeClientUnlock(clientKeyInput);
  };

  const executeAdminUnlock = useCallback(async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!user) {
      setErrorMsg('Primero entra con tu cuenta de Google o correo autorizado.');
      return;
    }
    if (turnstileRequired && !turnstileToken) {
      setErrorMsg('Espera 1–2 segundos a que termine la verificación de Cloudflare.');
      return;
    }

    setLoading(true);
    try {
      const idToken = await user.getIdToken();
      const resp = await fetch('/api/ramax/admin/session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ turnstileToken }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.ok) {
        setErrorMsg(data?.error || 'No se pudo entrar al panel administrador.');
        resetTurnstile();
        return;
      }
      manualLockRef.current = false;
      setAdminSession({
        role: data.role,
        email: data.email,
        isOwner: Boolean(data.isOwner),
        storageMode: data.storageMode,
        hasFirebaseAdmin: Boolean(data.hasFirebaseAdmin),
        ramaxSessionToken: data.ramaxSessionToken,
        defaultMarkupPercent: data.defaultMarkupPercent ?? 35,
        weekLabel: data.weekLabel,
        updatedAt: data.updatedAt,
        updatedBy: data.updatedBy,
        items: data.items || [],
        clientKeys: data.clientKeys || [],
        adminEmails: data.adminEmails || [],
      });
      // Cargar solicitudes de presupuesto para revisión administrativa
      try {
        const qResp = await fetch('/api/ramax/admin/quotes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
            'x-ramax-session': data.ramaxSessionToken,
          },
          body: JSON.stringify({ action: 'list' }),
        });
        const qData = await qResp.json();
        if (qResp.ok && qData?.ok && Array.isArray(qData.quotes)) {
          setAdminQuotes(qData.quotes);
        }
      } catch {
        // Ignore initial quotes list error; admin can refresh in tab
      }
      setBrandFilter('ALL');
      setCategoryFilter('ALL');
      setSuccessMsg(`Panel activo (${data.email}). Costos, +35% y generador de claves listos.`);
      resetTurnstile();
    } catch {
      setErrorMsg('Error de conexión validando acceso administrativo.');
    } finally {
      setLoading(false);
    }
  }, [resetTurnstile, turnstileRequired, turnstileToken, user]);

  // Auto-entrar al Panel Admin en cuanto estamos en /ramaxservices/inventario y Google + Cloudflare están listos
  useEffect(() => {
    if (
      activeView === 'inventory' &&
      gateMode === 'admin' &&
      user &&
      portalStatus !== null &&
      isTurnstileReady &&
      !adminSession &&
      !clientSession &&
      !loading &&
      !manualLockRef.current &&
      !autoTriedAdminRef.current
    ) {
      autoTriedAdminRef.current = true;
      executeAdminUnlock();
    }
  }, [activeView, adminSession, clientSession, executeAdminUnlock, gateMode, isTurnstileReady, loading, portalStatus, user]);

  // Auto-entrar Vista Cliente si viene un enlace directo ?codigo=RMX1...
  useEffect(() => {
    if (
      gateMode === 'client' &&
      initialCodeFromUrl &&
      portalStatus !== null &&
      isTurnstileReady &&
      !clientSession &&
      !adminSession &&
      !loading &&
      !autoTriedClientRef.current
    ) {
      autoTriedClientRef.current = true;
      executeClientUnlock(initialCodeFromUrl);
    }
  }, [adminSession, clientSession, executeClientUnlock, gateMode, initialCodeFromUrl, isTurnstileReady, loading, portalStatus]);

  // Si cambia de cuenta Firebase, permitir nuevo auto-unlock
  useEffect(() => {
    autoTriedAdminRef.current = false;
    manualLockRef.current = false;
  }, [user?.email]);

  const handleAdminEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      await signInWithEmail(loginEmail.trim(), loginPassword);
      autoTriedAdminRef.current = false;
      manualLockRef.current = false;
      setSuccessMsg('Cuenta conectada. Entrando al panel...');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Correo o contraseña incorrectos.');
    } finally {
      setLoading(false);
    }
  };

  const handlePublishWeeklyInventory = async () => {
    if (!adminSession || !user) return;
    if (parsedPreviewRows.length === 0) {
      setErrorMsg('Pega las filas desde Excel o sube un archivo CSV válido.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const idToken = await user.getIdToken();
      const resp = await fetch('/api/ramax/admin/inventory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
          'x-ramax-session': adminSession.ramaxSessionToken,
        },
        body: JSON.stringify({
          mode: importMode,
          markupPercent: Number(importMarkupPercent) || 35,
          weekLabel: weekLabelInput.trim(),
          items: parsedPreviewRows,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.ok) {
        setErrorMsg(data?.error || 'No se pudo publicar el inventario.');
        return;
      }
      setAdminSession((prev) =>
        prev
          ? {
              ...prev,
              storageMode: data.storageMode,
              defaultMarkupPercent: data.defaultMarkupPercent ?? 35,
              weekLabel: data.weekLabel,
              updatedAt: data.updatedAt,
              updatedBy: data.updatedBy,
              items: data.items || [],
            }
          : prev
      );
      setRawImportText('');
      setAdminSubTab('inventory');
      setSuccessMsg(
        `Inventario actualizado (${data.items?.length || 0} productos con +${data.defaultMarkupPercent ?? 35}% de ganancia).`
      );
      refreshStatus();
    } catch {
      setErrorMsg('Error guardando inventario.');
    } finally {
      setLoading(false);
    }
  };

  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRawImportText(String(reader.result || ''));
    };
    reader.readAsText(file, 'UTF-8');
  };

  const handleManageKey = async (payload: Record<string, any>) => {
    if (!adminSession || !user) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const idToken = await user.getIdToken();
      const resp = await fetch('/api/ramax/admin/keys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
          'x-ramax-session': adminSession.ramaxSessionToken,
        },
        body: JSON.stringify(payload),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.ok) {
        setErrorMsg(data?.error || 'No se pudo actualizar la clave de cliente.');
        return;
      }
      setAdminSession((prev) => (prev ? { ...prev, clientKeys: data.clientKeys || [] } : prev));
      if (payload.action === 'create') {
        setNewKeyClientName('');
        setNewKeyCompany('');
        setNewKeyCustomCode('');
        setSuccessMsg('Clave creada. Pulsa "Copiar invitación" para enviarla por WhatsApp.');
      }
    } catch {
      setErrorMsg('Error gestionando claves de cliente.');
    } finally {
      setLoading(false);
    }
  };

  const handleManageAdminEmail = async (action: 'add' | 'remove', targetEmail: string) => {
    if (!adminSession || !user) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const idToken = await user.getIdToken();
      const resp = await fetch('/api/ramax/admin/admins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
          'x-ramax-session': adminSession.ramaxSessionToken,
        },
        body: JSON.stringify({ action, email: targetEmail }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.ok) {
        setErrorMsg(data?.error || 'No se pudo actualizar la lista de administradores.');
        return;
      }
      setAdminSession((prev) => (prev ? { ...prev, adminEmails: data.adminEmails || [] } : prev));
      setNewAdminEmail('');
      setSuccessMsg(action === 'add' ? `Administrador agregado: ${targetEmail}` : `Acceso quitado: ${targetEmail}`);
    } catch {
      setErrorMsg('Error actualizando administradores.');
    } finally {
      setLoading(false);
    }
  };

  const copyClientInvite = async (k: ClientAccessKeyItem) => {
    const directLink = `https://futura.com.ve/ramaxservices/inventario?codigo=${encodeURIComponent(k.code)}`;
    const inviteText = `Hola ${k.clientName} 👋 Aquí tienes tu enlace directo al inventario disponible de Inversiones Ramax Service, C.A.:\n\n🔗 Entrar directo: ${directLink}\n🔐 Código: ${k.code}`;
    try {
      await navigator.clipboard.writeText(inviteText);
      setCopiedId(k.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard permission failures
    }
  };

  const refreshClientQuotes = useCallback(async () => {
    if (!clientRawKey) return;
    setRefreshingClientQuotes(true);
    try {
      const resp = await fetch('/api/ramax/client-quotes/list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessKey: clientRawKey }),
      });
      const data = await resp.json();
      if (resp.ok && data?.ok && Array.isArray(data.quotes)) {
        setClientQuotes(data.quotes);
      }
    } finally {
      setRefreshingClientQuotes(false);
    }
  }, [clientRawKey]);

  const handleAdminQuoteAction = useCallback(
    async (payload: Record<string, any>) => {
      if (!adminSession || !user) return;
      setLoading(true);
      setErrorMsg(null);
      try {
        const idToken = await user.getIdToken();
        const resp = await fetch('/api/ramax/admin/quotes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
            'x-ramax-session': adminSession.ramaxSessionToken,
          },
          body: JSON.stringify(payload),
        });
        const data = await resp.json();
        if (!resp.ok || !data?.ok) {
          setErrorMsg(data?.error || 'No se pudo procesar el presupuesto.');
          return;
        }
        if (Array.isArray(data.quotes)) {
          setAdminQuotes(data.quotes);
        }
        if (payload.action === 'authorize') {
          setSuccessMsg('Presupuesto autorizado correctamente. PDF formal listo para descarga.');
        } else if (payload.action === 'create_direct') {
          setSuccessMsg('Presupuesto formal creado y autorizado correctamente.');
        } else if (payload.action === 'update') {
          setSuccessMsg('Cambios guardados en el presupuesto.');
        } else if (payload.action === 'reject') {
          setSuccessMsg('Presupuesto marcado como rechazado.');
        } else if (payload.action === 'delete') {
          setSuccessMsg('Presupuesto eliminado.');
        }
      } catch {
        setErrorMsg('Error de conexión gestionando presupuestos.');
      } finally {
        setLoading(false);
      }
    },
    [adminSession, user]
  );

  const updateCartQty = useCallback((sku: string, nextQty: number) => {
    setClientCart((prev) => {
      const cleanQty = Math.max(0, Math.round(nextQty));
      if (cleanQty <= 0) {
        const copy = { ...prev };
        delete copy[sku];
        return copy;
      }
      return { ...prev, [sku]: cleanQty };
    });
  }, []);

  const cartUnitsCount = useMemo(
    () => Object.values(clientCart).reduce((acc, q) => acc + Math.max(0, q), 0),
    [clientCart]
  );

  const cartEstimatedTotals = useMemo(() => {
    if (!clientSession || !clientSession.allowSalePrice) return null;
    const bySku = new Map(clientSession.items.map((it) => [it.sku.toUpperCase(), it]));
    let subtotal = 0;
    for (const [sku, qty] of Object.entries(clientCart)) {
      const found = bySku.get(sku.toUpperCase());
      if (found && typeof found.salePriceUsd === 'number' && qty > 0) {
        subtotal += found.salePriceUsd * qty;
      }
    }
    subtotal = Math.round(subtotal * 100) / 100;
    const iva = Math.round(subtotal * 16) / 100;
    const total = Math.round((subtotal + iva) * 100) / 100;
    return { subtotal, iva, total };
  }, [clientCart, clientSession]);

  const activeItems = adminSession ? adminSession.items : clientSession ? clientSession.items : [];

  const availableBrands = useMemo(
    () => Array.from(new Set(activeItems.map((it) => it.brand))).sort(),
    [activeItems]
  );

  const availableCategories = useMemo(
    () => Array.from(new Set(activeItems.map((it) => it.category))).sort(),
    [activeItems]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeItems.filter((item) => {
      if (brandFilter !== 'ALL' && item.brand !== brandFilter) return false;
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.sku.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.specs.toLowerCase().includes(q)
      );
    });
  }, [activeItems, brandFilter, categoryFilter, searchQuery]);

  return (
    <div
      className={
        embeddedInApp
          ? 'text-slate-100 font-sans space-y-6 pb-12 w-full max-w-full overflow-x-hidden'
          : 'min-h-screen bg-[#050811] text-slate-100 font-sans selection:bg-sky-500/30 w-full max-w-full overflow-x-hidden'
      }
    >
      {!embeddedInApp && (
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#050811]/95 border-b border-white/10 px-3 sm:px-8 py-3">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              {onBackToApp && (
                <button
                  type="button"
                  onClick={onBackToApp}
                  className="px-2.5 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>FUTURA</span>
                </button>
              )}
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white p-1 border border-sky-400/40 shrink-0">
                  <img
                    src={RAMAX_ALLIANCE.logoUrl}
                    alt={RAMAX_ALLIANCE.tradeBrand}
                    className="w-full h-full object-contain block rounded-lg"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-black text-white truncate">
                    {RAMAX_ALLIANCE.tradeBrand} · {RAMAX_ALLIANCE.companyName}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-sky-400 truncate">
                    {activeView === 'overview'
                      ? 'futura.com.ve/ramaxservices'
                      : 'futura.com.ve/ramaxservices/inventario'}
                  </div>
                </div>
              </div>
            </div>

            <a
              href={buildPublicWhatsappUrl(
                'Hola Inversiones Ramax Service C.A. × FUTURA 👋 Quiero cotizar un proyecto o producto del inventario.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black inline-flex items-center gap-1.5 shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp C.A.</span>
            </a>
          </div>
        </header>
      )}

      <main className={embeddedInApp ? 'space-y-6 max-w-7xl mx-auto w-full min-w-0' : 'py-4 sm:py-8 px-3 sm:px-8 space-y-6 max-w-7xl mx-auto w-full min-w-0'}>
        {/* BARRA DE PILLS PARALELAS: DESCRIPCIÓN RAMAX SERVICES vs ACCEDER INVENTARIO */}
        <nav
          aria-label="Vistas de Ramax Services"
          className="flex flex-wrap items-center justify-between gap-3 w-full min-w-0"
        >
          <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto p-1 rounded-full bg-white/[0.04] border border-white/10 gap-1 min-w-0">
            <button
              type="button"
              onClick={() => switchView('overview')}
              className={`px-3 sm:px-5 py-2.5 rounded-full text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all min-w-0 truncate ${
                activeView === 'overview'
                  ? 'bg-white text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Ramax Services</span>
            </button>

            <button
              type="button"
              onClick={() => switchView('inventory')}
              className={`px-3 sm:px-5 py-2.5 rounded-full text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all min-w-0 truncate ${
                activeView === 'inventory'
                  ? 'bg-gradient-to-r from-sky-500 to-cyan-400 text-slate-950 shadow'
                  : 'text-sky-300 hover:text-white'
              }`}
            >
              <Package className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Acceder Inventario</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono text-slate-400">
            <span>{portalStatus?.summary.totalItems || 181} SKUs</span>
            <span>·</span>
            <span>{portalStatus?.summary.brands.length || 20} Marcas</span>
            {adminSession && (
              <>
                <span>·</span>
                <span className="text-emerald-300 font-bold">+{adminSession.defaultMarkupPercent}% Admin</span>
              </>
            )}
          </div>
        </nav>

        {/* PÁGINA 1: /ramaxservices — EXPLICACIÓN RAMAX SERVICES, MARCAS Y STACK */}
        {activeView === 'overview' && (
          <RamaxAllianceSection
            embedded
            onOpenInventoryPage={() => switchView('inventory')}
          />
        )}

        {/* PÁGINA 2 PARALELA: /ramaxservices/inventario — PORTAL COMPLETO CON TODO EL ACCESO */}
        {activeView === 'inventory' && (
        <section id="inventario-vivo" className="w-full max-w-full min-w-0 overflow-hidden rounded-3xl bg-gradient-to-br from-[#080E1B] via-[#0B1325] to-[#070B13] border border-sky-500/30 p-3.5 sm:p-7 shadow-2xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4 min-w-0">
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-[11px] font-bold">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Portal Seguro Cloudflare</span>
              </div>
              <h1 className="text-lg sm:text-2xl font-display font-black text-white">
                {adminSession
                  ? `Inventario Ramax Services (+${adminSession.defaultMarkupPercent}% Admin)`
                  : 'Inventario Ramax Services'}
              </h1>
              <p className="text-xs text-slate-300">
                Catálogo en tiempo real ({portalStatus?.summary.totalItems || 181} productos · {portalStatus?.summary.brands.length || 20} marcas).
              </p>
            </div>

            {portalStatus && (
              <div className="px-3.5 py-2.5 rounded-2xl bg-black/50 border border-white/10 text-xs flex flex-wrap sm:flex-col gap-x-4 gap-y-0.5 shrink-0 max-w-full">
                <div className="text-emerald-300 font-bold">
                  {portalStatus.summary.availableItems} disponibles ({portalStatus.summary.brands.length} marcas)
                </div>
                <div className="text-[11px] text-slate-400">{portalStatus.summary.weekLabel}</div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-200 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* ACCESO SIMPLIFICADO CON PILLS BIEN AJUSTADAS */}
          {!adminSession && !clientSession && (
            <div className="space-y-4 w-full max-w-xl mx-auto min-w-0">
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-black/60 border border-white/10 w-full min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setGateMode('client');
                    setErrorMsg(null);
                  }}
                  className={`py-2.5 px-3 rounded-full text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all min-w-0 ${
                    gateMode === 'client'
                      ? 'bg-sky-500 text-slate-950 shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Soy Cliente</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setGateMode('admin');
                    setErrorMsg(null);
                  }}
                  className={`py-2.5 px-3 rounded-full text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all min-w-0 ${
                    gateMode === 'admin'
                      ? 'bg-emerald-500 text-slate-950 shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Soy Administrador</span>
                </button>
              </div>

              {/* PASO 1: TURNSTILE CONTENIDO SIN DESBORDAMIENTO */}
              <TurnstileChallenge
                onTokenChange={handleTurnstileChange}
                resetSignal={turnstileResetSignal}
                label="Paso 1 · Cloudflare"
              />

              {/* PASO 2 */}
              {gateMode === 'client' ? (
                <form onSubmit={handleUnlockClient} className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3.5">
                  <div>
                    <label htmlFor="ramax-client-key" className="block text-xs font-bold text-sky-300 mb-1.5">
                      Paso 2 · Pega tu código de acceso
                    </label>
                    <input
                      id="ramax-client-key"
                      type="text"
                      value={clientKeyInput}
                      onChange={(e) => setClientKeyInput(e.target.value.trim())}
                      placeholder="Ejemplo: RMX1.xxxxxx"
                      className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/15 focus:border-sky-400 outline-none text-sm font-mono text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !isTurnstileReady}
                    className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 hover:brightness-110 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Unlock className="w-4 h-4" />
                    <span>
                      {loading
                        ? 'Abriendo catálogo...'
                        : !isTurnstileReady
                          ? 'Esperando verificación Cloudflare...'
                          : 'Ver Inventario Disponible'}
                    </span>
                  </button>
                </form>
              ) : (
                <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
                  <div className="text-xs font-bold text-emerald-300">
                    Paso 2 · Cuenta de Administrador
                  </div>

                  {user ? (
                    <div className="space-y-3">
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <div className="text-slate-400">Sesión activa:</div>
                          <div className="font-mono font-bold text-white">{user.email}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => logout()}
                          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Cambiar cuenta</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={executeAdminUnlock}
                        disabled={loading || !isTurnstileReady}
                        className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:brightness-110 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>
                          {loading
                            ? 'Entrando al panel...'
                            : !isTurnstileReady
                              ? 'Esperando verificación Cloudflare...'
                              : 'Entrar al Panel Administrador'}
                        </span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() => signIn()}
                        className="w-full py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer transition-all"
                      >
                        Entrar con Google (Administrador)
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowEmailForm((v) => !v)}
                        className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showEmailForm ? 'rotate-180' : ''}`} />
                        <span>O entrar con correo y contraseña</span>
                      </button>

                      {showEmailForm && (
                        <form onSubmit={handleAdminEmailLogin} className="space-y-2.5 pt-2 border-t border-white/10">
                          <input
                            type="email"
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            placeholder="Correo administrador"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                          />
                          <input
                            type="password"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            placeholder="Contraseña"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                          />
                          <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
                          >
                            Iniciar sesión
                          </button>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* VISTA CLIENTE */}
          {clientSession && !adminSession && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-sky-950/30 border border-sky-400/30 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs">
                  <div className="font-bold text-sky-300">
                    Cliente: {clientSession.clientLabel}
                    {clientSession.company ? ` (${clientSession.company})` : ''}
                  </div>
                  <div className="text-slate-400 text-[11px]">{clientSession.weekLabel}</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCartModalOpen(true)}
                    className="px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400 hover:brightness-110 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 shadow cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>
                      Pedido ({cartUnitsCount})
                      {cartEstimatedTotals && cartUnitsCount > 0
                        ? ` · Neto $${cartEstimatedTotals.subtotal.toFixed(2)} | Total c/IVA $${cartEstimatedTotals.total.toFixed(2)}`
                        : ''}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setClientSession(null);
                      setClientCart({});
                      setClientQuotes([]);
                      setSuccessMsg(null);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 cursor-pointer"
                  >
                    Salir
                  </button>
                </div>
              </div>

              <ClientQuotesSection
                quotes={clientQuotes}
                allowSalePrice={clientSession.allowSalePrice}
                onRefresh={refreshClientQuotes}
                refreshing={refreshingClientQuotes}
              />

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-6 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar producto, SKU o marca..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white outline-none focus:border-sky-400"
                  />
                </div>
                <div className="md:col-span-3">
                  <select
                    value={brandFilter}
                    onChange={(e) => setBrandFilter(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white outline-none focus:border-sky-400"
                  >
                    <option value="ALL">Todas las marcas ({availableBrands.length})</option>
                    {availableBrands.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-3">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white outline-none focus:border-sky-400"
                  >
                    <option value="ALL">Todas las categorías ({availableCategories.length})</option>
                    {availableCategories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="text-[11px] font-mono text-slate-400">
                Mostrando <strong className="text-white">{filteredItems.length}</strong> de {clientSession.items.length} productos
              </div>

              {filteredItems.length === 0 ? (
                <div className="p-8 rounded-2xl bg-black/40 border border-white/10 text-center space-y-2">
                  <Package className="w-8 h-8 text-sky-400 mx-auto" />
                  <div className="text-sm font-bold text-white">No hay productos con ese filtro</div>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/40">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/[0.03] text-slate-300 font-mono uppercase text-[11px]">
                        <th scope="col" className="p-3.5">Foto</th>
                        <th scope="col" className="p-3.5">Marca / Cat.</th>
                        <th scope="col" className="p-3.5">SKU</th>
                        <th scope="col" className="p-3.5">Producto &amp; Especificaciones</th>
                        {clientSession.allowSalePrice && <th scope="col" className="p-3.5">Precio USD</th>}
                        <th scope="col" className="p-3.5">Stock</th>
                        <th scope="col" className="p-3.5">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {(filteredItems as ClientInventoryItem[]).map((item) => (
                        <tr key={item.id} className="hover:bg-white/[0.02]">
                          <td className="p-3 align-top">
                            <button
                              type="button"
                              onClick={() => setPreviewItem(item)}
                              title="Ver foto y ficha ampliada"
                              className="group relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white p-1 border border-white/15 overflow-hidden flex items-center justify-center shrink-0 cursor-pointer"
                            >
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.model}
                                  loading="lazy"
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                <Package className="w-6 h-6 text-slate-400" />
                              )}
                              <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <ZoomIn className="w-4 h-4 text-white" />
                              </span>
                            </button>
                          </td>
                          <td className="p-3.5 align-top">
                            <div className="font-mono font-bold text-sky-300">{item.brand}</div>
                            <div className="text-[10px] text-slate-400">{item.category}</div>
                          </td>
                          <td className="p-3.5 font-mono text-slate-400 align-top whitespace-nowrap">{item.sku}</td>
                          <td className="p-3.5 align-top min-w-[230px]">
                            <div className="font-bold text-white">{item.model}</div>
                            {item.specs && <div className="text-[11px] text-slate-300 mt-1 leading-relaxed">{item.specs}</div>}
                            {item.notes && (
                              <div className="inline-block mt-1.5 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/30 text-[10px] font-mono text-amber-300">
                                {item.notes}
                              </div>
                            )}
                          </td>
                          {clientSession.allowSalePrice && (
                            <td className="p-3.5 font-mono font-bold text-emerald-300 align-top whitespace-nowrap">
                              {typeof item.salePriceUsd === 'number' ? `$${item.salePriceUsd.toFixed(2)}` : 'Obsequio / Cons.'}
                            </td>
                          )}
                          <td className="p-3.5 align-top whitespace-nowrap">
                            <span
                              className={`inline-flex px-2.5 py-1 rounded-full border text-[10px] font-mono font-bold ${availabilityBadgeStyle(
                                item.availabilityStatus
                              )}`}
                            >
                              {item.stockDisplay}
                            </span>
                          </td>
                          <td className="p-3.5 align-top">
                            <div className="flex flex-col gap-1.5">
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.sku, (clientCart[item.sku] || 0) + 1)}
                                className={`inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full font-bold whitespace-nowrap cursor-pointer ${
                                  clientCart[item.sku]
                                    ? 'bg-emerald-500 text-slate-950'
                                    : 'bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200'
                                }`}
                              >
                                <ShoppingCart className="w-3.5 h-3.5" />
                                <span>
                                  {clientCart[item.sku] ? `En Pedido (${clientCart[item.sku]}) +1` : '+ Agregar'}
                                </span>
                              </button>
                              <a
                                href={buildPublicWhatsappUrl(
                                  `Hola Inversiones Ramax Service C.A. × FUTURA 👋 (Clave ${clientSession.keyCode}). Solicito cotización: ${item.brand} — ${item.model} (SKU: ${item.sku}).`
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-300 font-bold whitespace-nowrap"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>WhatsApp</span>
                              </a>
                              <a
                                href={buildProductWebSearchUrl(item)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 font-bold whitespace-nowrap"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Ref. Web</span>
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* VISTA ADMINISTRADORES Y DUEÑO */}
          {adminSession && (
            <div className="space-y-5">
              <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-950/25 border border-emerald-400/30 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                      {adminSession.isOwner ? 'DUEÑO' : 'ADMIN'}
                    </span>
                    <span className="font-mono text-white font-bold">{adminSession.email}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-mono text-emerald-300">
                      +{adminSession.defaultMarkupPercent}% Ganancia
                    </span>
                  </div>
                  <div className="text-slate-400 text-[11px]">{adminSession.weekLabel}</div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    manualLockRef.current = true;
                    setAdminSession(null);
                    setSuccessMsg(null);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 cursor-pointer"
                >
                  Salir / Bloquear
                </button>
              </div>

              {/* Pestañas simples del administrador */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'inventory', label: `Inventario (${adminSession.items.length})`, icon: Package },
                  {
                    id: 'quotes',
                    label: `Presupuestos (${adminQuotes.filter((q) => q.status === 'PENDIENTE').length > 0 ? `${adminQuotes.filter((q) => q.status === 'PENDIENTE').length} pend.` : adminQuotes.length})`,
                    icon: FileText,
                  },
                  { id: 'keys', label: `Claves Clientes (${adminSession.clientKeys.length})`, icon: KeyRound },
                  { id: 'upload', label: 'Subir Excel', icon: FileSpreadsheet },
                  ...(adminSession.isOwner
                    ? [{ id: 'admins', label: `Admins (${adminSession.adminEmails.length})`, icon: Users }]
                    : []),
                ].map((tab) => {
                  const TabIcon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAdminSubTab(tab.id as any)}
                      className={`px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                        adminSubTab === tab.id
                          ? 'bg-sky-500 text-slate-950 shadow'
                          : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                      }`}
                    >
                      <TabIcon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: TABLA ADMIN */}
              {adminSubTab === 'inventory' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-6 relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar modelo, SKU o marca..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white outline-none focus:border-sky-400"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <select
                        value={brandFilter}
                        onChange={(e) => setBrandFilter(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white outline-none focus:border-sky-400"
                      >
                        <option value="ALL">Todas las marcas ({availableBrands.length})</option>
                        {availableBrands.map((b) => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-3">
                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white outline-none focus:border-sky-400"
                      >
                        <option value="ALL">Todas las categorías ({availableCategories.length})</option>
                        {availableCategories.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="text-[11px] font-mono text-slate-400">
                    Mostrando <strong className="text-white">{filteredItems.length}</strong> de {adminSession.items.length} productos (Venta = Costo + {adminSession.defaultMarkupPercent}%)
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/40">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/10 bg-white/[0.03] text-slate-300 font-mono uppercase text-[11px]">
                          <th scope="col" className="p-3.5">Foto</th>
                          <th scope="col" className="p-3.5">Marca / Cat.</th>
                          <th scope="col" className="p-3.5">SKU</th>
                          <th scope="col" className="p-3.5">Producto &amp; Especificaciones</th>
                          <th scope="col" className="p-3.5">Stock</th>
                          <th scope="col" className="p-3.5">Costo Neto USD</th>
                          <th scope="col" className="p-3.5">Ganancia (+{adminSession.defaultMarkupPercent}%)</th>
                          <th scope="col" className="p-3.5">Venta Final USD</th>
                          <th scope="col" className="p-3.5">Ref.</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {(filteredItems as AdminInventoryItem[]).map((item) => (
                          <tr key={item.id} className="hover:bg-white/[0.02]">
                            <td className="p-3 align-top">
                              <button
                                type="button"
                                onClick={() => setPreviewItem(item)}
                                title="Ver foto y ficha ampliada"
                                className="group relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white p-1 border border-white/15 overflow-hidden flex items-center justify-center shrink-0 cursor-pointer"
                              >
                                {item.imageUrl ? (
                                  <img
                                    src={item.imageUrl}
                                    alt={item.model}
                                    loading="lazy"
                                    className="w-full h-full object-contain"
                                  />
                                ) : (
                                  <Package className="w-6 h-6 text-slate-400" />
                                )}
                                <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <ZoomIn className="w-4 h-4 text-white" />
                                </span>
                              </button>
                            </td>
                            <td className="p-3.5 align-top">
                              <div className="font-mono font-bold text-sky-300">{item.brand}</div>
                              <div className="text-[10px] text-slate-400">{item.category}</div>
                            </td>
                            <td className="p-3.5 font-mono text-slate-400 align-top whitespace-nowrap">{item.sku}</td>
                            <td className="p-3.5 align-top min-w-[230px]">
                              <div className="font-bold text-white">{item.model}</div>
                              {item.specs && (
                                <div className="text-[11px] text-slate-300 mt-1 leading-relaxed">{item.specs}</div>
                              )}
                              {item.notes && (
                                <div className="inline-block mt-1.5 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/30 text-[10px] font-mono text-amber-300">
                                  {item.notes}
                                </div>
                              )}
                            </td>
                            <td className="p-3.5 font-mono font-bold text-white align-top whitespace-nowrap">
                              <div>{item.stockQty}</div>
                              <span
                                className={`inline-flex mt-1 px-2 py-0.5 rounded-full border text-[9px] font-mono font-bold ${availabilityBadgeStyle(
                                  item.availabilityStatus
                                )}`}
                              >
                                {item.availabilityStatus}
                              </span>
                            </td>
                            <td className="p-3.5 font-mono text-slate-300 align-top whitespace-nowrap">
                              {item.wholesalePriceUsd !== null ? `$${item.wholesalePriceUsd.toFixed(2)}` : 'Obsequio'}
                            </td>
                            <td className="p-3.5 font-mono text-amber-300 align-top whitespace-nowrap">
                              {item.profitUsd !== null ? `+$${item.profitUsd.toFixed(2)}` : '—'}
                            </td>
                            <td className="p-3.5 font-mono font-black text-emerald-300 align-top whitespace-nowrap">
                              {item.salePriceUsd !== null ? `$${item.salePriceUsd.toFixed(2)}` : 'Obsequio'}
                            </td>
                            <td className="p-3.5 align-top whitespace-nowrap">
                              <a
                                href={buildProductWebSearchUrl(item)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-sky-300 font-bold"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Ref. Web</span>
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 2: CLAVES PARA CLIENTES (SIMPLIFICADO) */}
              {adminSubTab === 'keys' && (
                <div className="space-y-5">
                  <div className="p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
                    <div className="text-xs font-bold text-sky-300">
                      Crear clave para un cliente (muestra disponibilidad y precio final +{adminSession.defaultMarkupPercent}%)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={newKeyClientName}
                        onChange={(e) => setNewKeyClientName(e.target.value)}
                        placeholder="Nombre del cliente *"
                        className="px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={newKeyCompany}
                        onChange={(e) => setNewKeyCompany(e.target.value)}
                        placeholder="Empresa (opcional)"
                        className="px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                      />
                      <button
                        type="button"
                        disabled={loading || !newKeyClientName.trim()}
                        onClick={() =>
                          handleManageKey({
                            action: 'create',
                            clientName: newKeyClientName,
                            company: newKeyCompany,
                            customCode: newKeyCustomCode,
                            expiresDays: Number(newKeyExpiresDays) || 0,
                            showExactQty: newKeyShowExactQty,
                            allowSalePrice: newKeyAllowSalePrice,
                          })
                        }
                        className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-black text-xs uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Crear Clave</span>
                      </button>
                    </div>

                    <details className="text-xs text-slate-300">
                      <summary className="cursor-pointer text-slate-400 hover:text-white select-none">
                        Opciones avanzadas (vencimiento, alias, precios)
                      </summary>
                      <div className="mt-3 pt-3 border-t border-white/10 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={newKeyCustomCode}
                            onChange={(e) => setNewKeyCustomCode(e.target.value.toUpperCase())}
                            placeholder="Alias manual (vacío = encriptado automático)"
                            className="px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 text-xs font-mono text-white uppercase"
                          />
                          <input
                            type="number"
                            min="0"
                            value={newKeyExpiresDays}
                            onChange={(e) => setNewKeyExpiresDays(e.target.value)}
                            placeholder="Días vigencia (0 = sin vencimiento)"
                            className="px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-4">
                          <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newKeyShowExactQty}
                              onChange={(e) => setNewKeyShowExactQty(e.target.checked)}
                            />
                            <span>Mostrar cantidad exacta en stock</span>
                          </label>
                          <label className="inline-flex items-center gap-2 text-emerald-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newKeyAllowSalePrice}
                              onChange={(e) => setNewKeyAllowSalePrice(e.target.checked)}
                            />
                            <span>Mostrar precio de venta (+{adminSession.defaultMarkupPercent}%)</span>
                          </label>
                        </div>
                      </div>
                    </details>
                  </div>

                  <div className="space-y-2.5">
                    {adminSession.clientKeys.map((k) => (
                      <div
                        key={k.id}
                        className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-white">{k.clientName}</span>
                            {k.company && <span className="text-slate-400">· {k.company}</span>}
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                k.active
                                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                                  : 'bg-rose-500/15 text-rose-300 border border-rose-400/30'
                              }`}
                            >
                              {k.active ? 'ACTIVA' : 'PAUSADA'}
                            </span>
                          </div>
                          <div className="font-mono text-[11px] text-sky-300 break-all">{k.code}</div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => copyClientInvite(k)}
                            className="px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-300 font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedId === k.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedId === k.id ? 'Copiado' : 'Copiar link'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleManageKey({ action: 'toggle', id: k.id })}
                            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 cursor-pointer"
                          >
                            {k.active ? 'Pausar' : 'Activar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleManageKey({ action: 'delete', id: k.id })}
                            className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 cursor-pointer"
                            title="Eliminar clave"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 1.5: PRESUPUESTOS Y AUTORIZACIONES PDF */}
              {adminSubTab === 'quotes' && (
                <AdminQuotesPanel
                  quotes={adminQuotes}
                  catalogItems={adminSession.items}
                  hasFirebaseAdmin={adminSession.hasFirebaseAdmin}
                  loading={loading}
                  onRefresh={() => handleAdminQuoteAction({ action: 'list' })}
                  onQuoteAction={handleAdminQuoteAction}
                />
              )}

              {/* TAB 3: SUBIR EXCEL */}
              {adminSubTab === 'upload' && (
                <div className="space-y-4 p-5 rounded-2xl bg-black/40 border border-white/10">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Nombre del corte</label>
                      <input
                        type="text"
                        value={weekLabelInput}
                        onChange={(e) => setWeekLabelInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">% Ganancia</label>
                      <input
                        type="number"
                        min="0"
                        max="300"
                        value={importMarkupPercent}
                        onChange={(e) => setImportMarkupPercent(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs font-mono text-emerald-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Modo</label>
                      <select
                        value={importMode}
                        onChange={(e) => setImportMode(e.target.value as 'replace' | 'merge')}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                      >
                        <option value="replace">Reemplazar lista</option>
                        <option value="merge">Actualizar por SKU</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Subir archivo CSV / TSV</label>
                      <label className="w-full px-3.5 py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-xs font-bold text-sky-300 inline-flex items-center justify-center gap-2 cursor-pointer">
                        <Upload className="w-4 h-4" />
                        <span>Elegir archivo</span>
                        <input type="file" accept=".csv,.tsv,.txt" onChange={handleCsvFileUpload} className="hidden" />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">
                      Pega las filas desde Excel (CATEGORIA · CÓDIGO · FABRICANTE · DESCRIPCIÓN · STOCK · PRECIO):
                    </label>
                    <textarea
                      rows={6}
                      value={rawImportText}
                      onChange={(e) => setRawImportText(e.target.value)}
                      placeholder={`CATEGORIA\tCODIGO\tFABRICANTE\tDESCRIPCION\tSTOCK\tPRECIO\nIMPRESORA\tHPC-4SB24A-AKY\tHP\tHP Smart Tank 530\t135\t218.93`}
                      className="w-full p-3.5 rounded-xl bg-black/70 border border-white/15 text-xs font-mono text-slate-200 outline-none focus:border-sky-400"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-mono text-sky-300">
                      Productos detectados: <strong>{parsedPreviewRows.length}</strong> (+{importMarkupPercent || 35}%)
                    </span>
                    <button
                      type="button"
                      disabled={loading || parsedPreviewRows.length === 0}
                      onClick={handlePublishWeeklyInventory}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-400 hover:brightness-110 disabled:opacity-40 text-slate-950 font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>{loading ? 'Guardando...' : 'Publicar Lista'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 4: ADMINISTRADORES */}
              {adminSubTab === 'admins' && adminSession.isOwner && (
                <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
                  <div className="text-xs font-bold text-emerald-300">
                    Correos autorizados como Administradores
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
                    <input
                      type="email"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      placeholder="correo@gmail.com"
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                    />
                    <button
                      type="button"
                      disabled={loading || !newAdminEmail.includes('@')}
                      onClick={() => handleManageAdminEmail('add', newAdminEmail)}
                      className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-black text-xs uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Agregar</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {adminSession.adminEmails.map((em) => (
                      <div
                        key={em}
                        className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-slate-200 flex items-center gap-2"
                      >
                        <span>{em}</span>
                        {em !== 'heczaroficial@gmail.com' && (
                          <button
                            type="button"
                            onClick={() => handleManageAdminEmail('remove', em)}
                            className="text-rose-400 hover:text-rose-300 cursor-pointer"
                            title="Quitar acceso"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
        )}
      </main>

      {/* MODAL DE VISTA AMPLIADA DE FOTO Y REFERENCIA WEB (EN PORTAL SOBRE document.body PARA EVITAR transform DE #root) */}
      {previewItem &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setPreviewItem(null)}
            className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-sm p-3 sm:p-5 flex items-center justify-center overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl max-h-[88dvh] overflow-y-auto rounded-3xl bg-[#0A1120] border border-sky-500/35 p-4 sm:p-6 space-y-4 shadow-2xl my-auto"
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                <div className="min-w-0 space-y-1">
                  <div className="text-[11px] font-mono font-bold text-sky-300 uppercase">
                    {previewItem.brand} · {previewItem.category} · {previewItem.sku}
                  </div>
                  <h2 className="text-sm sm:text-base font-bold text-white leading-snug">
                    {previewItem.model}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Cerrar vista"
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                <div className="w-36 h-36 sm:w-40 sm:h-40 shrink-0 rounded-2xl bg-white p-2.5 flex items-center justify-center overflow-hidden border border-white/20">
                  {previewItem.imageUrl ? (
                    <img
                      src={previewItem.imageUrl}
                      alt={previewItem.model}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-slate-400 space-y-1 px-2">
                      <Package className="w-8 h-8 mx-auto" />
                      <div className="text-[11px] font-mono">Sin foto en Excel</div>
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-3 w-full">
                  {previewItem.specs && (
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {previewItem.specs}
                    </p>
                  )}

                  {previewItem.notes && (
                    <div className="inline-block px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/30 text-[11px] font-mono text-amber-300">
                      {previewItem.notes}
                    </div>
                  )}

                  {adminSession && 'wholesalePriceUsd' in previewItem ? (
                    <div className="p-2.5 rounded-xl bg-black/50 border border-white/10 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono">
                      <span className="text-slate-300">
                        Neto: {previewItem.wholesalePriceUsd !== null ? `$${previewItem.wholesalePriceUsd.toFixed(2)}` : 'Obsequio'}
                      </span>
                      {previewItem.profitUsd !== null && (
                        <span className="text-amber-300">
                          +{adminSession.defaultMarkupPercent}%: +${previewItem.profitUsd.toFixed(2)}
                        </span>
                      )}
                      <span className="text-emerald-300 font-black">
                        Cliente: {previewItem.salePriceUsd !== null ? `$${previewItem.salePriceUsd.toFixed(2)}` : 'Obsequio'}
                      </span>
                    </div>
                  ) : (
                    typeof previewItem.salePriceUsd === 'number' && (
                      <div className="text-sm font-mono font-black text-emerald-300">
                        Precio USD: ${previewItem.salePriceUsd.toFixed(2)}
                      </div>
                    )
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {clientSession && !adminSession && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            updateCartQty(previewItem.sku, (clientCart[previewItem.sku] || 0) + 1);
                            setSuccessMsg(`${previewItem.model} agregado al carrito de presupuesto.`);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase cursor-pointer"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>
                            {clientCart[previewItem.sku] ? `En Pedido (${clientCart[previewItem.sku]}) +1` : '+ Agregar al Carrito'}
                          </span>
                        </button>
                        <a
                          href={buildPublicWhatsappUrl(
                            `Hola Inversiones Ramax Service C.A. × FUTURA 👋 (Clave ${clientSession.keyCode}). Solicito cotización: ${previewItem.brand} — ${previewItem.model} (SKU: ${previewItem.sku}).`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-emerald-300 font-bold text-xs cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      </>
                    )}
                    <a
                      href={buildProductWebSearchUrl(previewItem)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs uppercase cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Buscar Ficha en la Web</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* MODAL CARRITO Y SOLICITUD DE PRESUPUESTO CLIENTE */}
      {clientSession &&
        !adminSession &&
        typeof document !== 'undefined' &&
        createPortal(
          <ClientCartModal
            open={cartModalOpen}
            onClose={() => setCartModalOpen(false)}
            cart={clientCart}
            catalogItems={clientSession.items}
            allowSalePrice={clientSession.allowSalePrice}
            clientLabel={clientSession.clientLabel}
            clientCompany={clientSession.company}
            keyCode={clientSession.keyCode}
            rawAccessKey={clientRawKey}
            onUpdateQty={updateCartQty}
            onClearCart={() => setClientCart({})}
            onQuoteSubmitted={(newQ) => {
              setClientQuotes((prev) => [newQ, ...prev]);
              setSuccessMsg(
                `Solicitud ${newQ.quoteNumber} enviada para revisión administrativa. Podrás descargar tu PDF oficial apenas sea autorizada.`
              );
            }}
          />,
          document.body
        )}
    </div>
  );
}
