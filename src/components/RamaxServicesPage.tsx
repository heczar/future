import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  FileSpreadsheet,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Unlock,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from './AuthWrapper';
import RamaxAllianceSection from './RamaxAllianceSection';
import TurnstileChallenge from './TurnstileChallenge';
import { RAMAX_ALLIANCE, buildPublicWhatsappUrl } from '../constants/futuraConfig';

interface RamaxServicesPageProps {
  onBackToApp?: () => void;
}

interface AdminInventoryItem {
  id: string;
  sku: string;
  brand: 'HP' | 'Epson' | 'Otro';
  category: string;
  model: string;
  specs: string;
  stockQty: number;
  availabilityStatus: 'DISPONIBLE' | 'ULTIMAS_UNIDADES' | 'BAJO_PEDIDO' | 'AGOTADO';
  wholesalePriceUsd: number | null;
  suggestedPriceUsd: number | null;
  notes?: string;
  updatedAt: string;
}

interface ClientInventoryItem {
  id: string;
  sku: string;
  brand: 'HP' | 'Epson' | 'Otro';
  category: string;
  model: string;
  specs: string;
  availabilityStatus: 'DISPONIBLE' | 'ULTIMAS_UNIDADES' | 'BAJO_PEDIDO' | 'AGOTADO';
  stockDisplay: string;
  updatedAt: string;
}

interface ClientAccessKeyItem {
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

interface PortalStatusSummary {
  turnstileConfigured: boolean;
  hasFirebaseAdmin: boolean;
  storageMode: string;
  summary: {
    totalItems: number;
    availableItems: number;
    brands: string[];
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
    /(sku|codigo|marca|brand|modelo|descripcion|description|stock|cantidad|precio|costo|price|categoria)/.test(h)
  );

  const dataRows = looksLikeHeader ? rows.slice(1) : rows;
  const colIndex = (regex: RegExp, fallbackIdx: number) => {
    if (!looksLikeHeader) return fallbackIdx;
    const found = headerNorm.findIndex((h) => regex.test(h));
    return found >= 0 ? found : -1;
  };

  const idxSku = colIndex(/^(sku|cod|codigo|part|nro_parte)/, 0);
  const idxBrand = colIndex(/(marca|brand|fabricante)/, 1);
  const idxCat = colIndex(/(categ|linea|rubro|tipo)/, 2);
  const idxModel = colIndex(/(modelo|model|descripcion|description|producto|nombre)/, 3);
  const idxSpecs = colIndex(/(espec|specs|detalle|caracteristica)/, 4);
  const idxStock = colIndex(/(stock|cant|qty|disponib|existencia)/, 5);
  const idxWholesale = colIndex(/(mayor|costo|wholesale|distrib|precio_base|precio$)/, 6);
  const idxSuggested = colIndex(/(sugerido|pvp|retail|cliente|publico)/, 7);

  return dataRows
    .map((cells, idx) => {
      const model = (idxModel >= 0 ? cells[idxModel] : '') || cells[1] || cells[0] || '';
      if (!model.trim()) return null;
      return {
        sku: (idxSku >= 0 ? cells[idxSku] : '') || `RMX-${idx + 1}`,
        brand: (idxBrand >= 0 ? cells[idxBrand] : '') || model,
        category: (idxCat >= 0 ? cells[idxCat] : '') || 'Impresión & Cómputo',
        model,
        specs: idxSpecs >= 0 ? cells[idxSpecs] || '' : '',
        stockQty: idxStock >= 0 ? Number(String(cells[idxStock] || '0').replace(/[^\d]/g, '')) || 0 : 0,
        wholesalePriceUsd: idxWholesale >= 0 ? cells[idxWholesale] : null,
        suggestedPriceUsd: idxSuggested >= 0 ? cells[idxSuggested] : null,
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

export default function RamaxServicesPage({ onBackToApp }: RamaxServicesPageProps) {
  const { user, signIn, signInWithEmail, logout } = useAuth();

  const [portalStatus, setPortalStatus] = useState<PortalStatusSummary | null>(null);
  const [gateMode, setGateMode] = useState<'client' | 'admin'>('client');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);

  // Auth inputs inside admin tab when signed out
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Client access state
  const [clientKeyInput, setClientKeyInput] = useState('');
  const [clientSession, setClientSession] = useState<{
    clientLabel: string;
    company?: string;
    keyCode: string;
    weekLabel: string;
    updatedAt: string;
    items: ClientInventoryItem[];
  } | null>(null);

  // Admin session state
  const [adminSession, setAdminSession] = useState<{
    role: 'owner' | 'admin';
    email: string;
    isOwner: boolean;
    storageMode: string;
    hasFirebaseAdmin: boolean;
    ramaxSessionToken: string;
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

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState<'ALL' | 'HP' | 'Epson' | 'Otro'>('ALL');
  const [adminSubTab, setAdminSubTab] = useState<'inventory' | 'upload' | 'keys' | 'admins'>('inventory');

  // Weekly Excel/CSV upload state
  const [weekLabelInput, setWeekLabelInput] = useState(() => {
    const d = new Date();
    return `Semana ${d.toLocaleDateString('es-VE', { day: '2-digit', month: 'short', year: 'numeric' })}`;
  });
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('replace');
  const [rawImportText, setRawImportText] = useState('');

  // Client Key creator state
  const [newKeyClientName, setNewKeyClientName] = useState('');
  const [newKeyCompany, setNewKeyCompany] = useState('');
  const [newKeyCustomCode, setNewKeyCustomCode] = useState('');
  const [newKeyExpiresDays, setNewKeyExpiresDays] = useState('30');
  const [newKeyShowExactQty, setNewKeyShowExactQty] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Admin email creator state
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

  const resetTurnstile = () => {
    setTurnstileToken('');
    setTurnstileResetSignal((n) => n + 1);
  };

  const handleUnlockClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!clientKeyInput.trim()) {
      setErrorMsg('Ingresa tu clave de cliente asignada por un administrador.');
      return;
    }
    if (portalStatus?.turnstileConfigured && !turnstileToken) {
      setErrorMsg('Completa la verificación humana Cloudflare Turnstile antes de consultar.');
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch('/api/ramax/client-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessKey: clientKeyInput.trim(),
          turnstileToken,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.ok) {
        setErrorMsg(data?.error || 'No se pudo validar tu clave de acceso.');
        resetTurnstile();
        return;
      }
      setClientSession({
        clientLabel: data.clientLabel,
        company: data.company,
        keyCode: data.keyCode,
        weekLabel: data.weekLabel,
        updatedAt: data.updatedAt,
        items: data.items || [],
      });
      setSuccessMsg(`Acceso verificado para ${data.clientLabel}. Vista de disponibilidad en tiempo real activa.`);
      resetTurnstile();
    } catch {
      setErrorMsg('Error de conexión consultando el portal.');
    } finally {
      setLoading(false);
    }
  };

  const handleUnlockAdmin = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!user) {
      setErrorMsg('Primero inicia sesión con tu cuenta autorizada de Google o correo.');
      return;
    }
    if (portalStatus?.turnstileConfigured && !turnstileToken) {
      setErrorMsg('Completa la verificación humana Cloudflare Turnstile antes de entrar.');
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
        setErrorMsg(data?.error || 'No se pudo iniciar sesión administrativa.');
        resetTurnstile();
        return;
      }
      setAdminSession({
        role: data.role,
        email: data.email,
        isOwner: Boolean(data.isOwner),
        storageMode: data.storageMode,
        hasFirebaseAdmin: Boolean(data.hasFirebaseAdmin),
        ramaxSessionToken: data.ramaxSessionToken,
        weekLabel: data.weekLabel,
        updatedAt: data.updatedAt,
        updatedBy: data.updatedBy,
        items: data.items || [],
        clientKeys: data.clientKeys || [],
        adminEmails: data.adminEmails || [],
      });
      setSuccessMsg(`Sesión administrativa verificada (${data.email}). Precios en tiempo real desbloqueados.`);
      resetTurnstile();
    } catch {
      setErrorMsg('Error de conexión validando acceso administrativo.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      await signInWithEmail(loginEmail.trim(), loginPassword);
      setSuccessMsg('Sesión iniciada. Completa Cloudflare Turnstile y pulsa "Desbloquear Precios & Gestión".');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Credenciales inválidas.');
    } finally {
      setLoading(false);
    }
  };

  const handlePublishWeeklyInventory = async () => {
    if (!adminSession || !user) return;
    if (parsedPreviewRows.length === 0) {
      setErrorMsg('Pega las filas desde Excel o sube un CSV válido antes de publicar.');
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
          weekLabel: weekLabelInput.trim(),
          items: parsedPreviewRows,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.ok) {
        setErrorMsg(data?.error || 'No se pudo publicar el inventario semanal.');
        return;
      }
      setAdminSession((prev) =>
        prev
          ? {
              ...prev,
              storageMode: data.storageMode,
              weekLabel: data.weekLabel,
              updatedAt: data.updatedAt,
              updatedBy: data.updatedBy,
              items: data.items || [],
            }
          : prev
      );
      setRawImportText('');
      setAdminSubTab('inventory');
      setSuccessMsg(`Inventario actualizado (${data.items?.length || 0} productos publicados en tiempo real).`);
      refreshStatus();
    } catch {
      setErrorMsg('Error guardando inventario semanal.');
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
        setSuccessMsg('Clave de cliente creada y lista para compartir.');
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
      setSuccessMsg(action === 'add' ? `Administrador autorizado: ${targetEmail}` : `Acceso removido: ${targetEmail}`);
    } catch {
      setErrorMsg('Error actualizando administradores.');
    } finally {
      setLoading(false);
    }
  };

  const copyClientInvite = async (k: ClientAccessKeyItem) => {
    const inviteText = `Hola ${k.clientName} 👋 Te compartimos tu acceso verificado al stock en tiempo real HP y Epson de FUTURA × Inversiones Ramax Service, C.A.:\n\n🔗 Enlace: https://futura.com.ve/ramaxservices#inventario-vivo\n🔑 Clave de Cliente: ${k.code}\n\nEntra en la pestaña "Acceso Clientes", completa la verificación de Cloudflare e ingresa tu clave para consultar disponibilidad inmediata.`;
    try {
      await navigator.clipboard.writeText(inviteText);
      setCopiedId(k.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard permission failures
    }
  };

  const activeItems = adminSession ? adminSession.items : clientSession ? clientSession.items : [];
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeItems.filter((item) => {
      if (brandFilter !== 'ALL' && item.brand !== brandFilter) return false;
      if (!q) return true;
      return (
        item.sku.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.specs.toLowerCase().includes(q)
      );
    });
  }, [activeItems, brandFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100 font-sans selection:bg-sky-500/30">
      {/* Barra superior */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#050811]/90 border-b border-white/10 px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {onBackToApp && (
              <button
                type="button"
                onClick={onBackToApp}
                className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono font-bold text-slate-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>FUTURA</span>
              </button>
            )}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white p-1 border border-sky-400/40 shrink-0">
                <img
                  src={RAMAX_ALLIANCE.logoUrl}
                  alt={RAMAX_ALLIANCE.tradeBrand}
                  className="w-full h-full object-contain block rounded-lg"
                />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black tracking-wide text-white truncate">
                  FUTURA × {RAMAX_ALLIANCE.tradeBrand}
                </div>
                <div className="text-[10px] font-mono text-sky-400 truncate">
                  {RAMAX_ALLIANCE.companyName} · futura.com.ve/ramaxservices
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#inventario-vivo"
              className="px-3.5 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-300 text-xs font-mono font-bold inline-flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Portal Inventario HP/Epson</span>
            </a>
            <a
              href={buildPublicWhatsappUrl(
                'Hola FUTURA × Inversiones Ramax Service C.A. 👋 Quiero cotizar un proyecto integral / stock HP & Epson.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Cotizar C.A.</span>
            </a>
          </div>
        </div>
      </header>

      <main className="py-8 sm:py-10 px-4 sm:px-8 space-y-10 max-w-7xl mx-auto">
        {/* Sección explicativa de la Sociedad Raíz y Modelo Integrado */}
        <RamaxAllianceSection embedded />

        {/* Portal Seguro de Inventario HP & Epson en Tiempo Real */}
        <section id="inventario-vivo" className="space-y-6">
          <div className="rounded-3xl bg-gradient-to-br from-[#080E1B] via-[#0B1325] to-[#070B13] border border-sky-500/30 p-5 sm:p-8 shadow-2xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/35 text-sky-300 text-[11px] font-mono font-bold uppercase">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Acceso Protegido con Cloudflare Turnstile</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-black text-white">
                  Portal de Inventario Mayorista HP &amp; Epson en Tiempo Real
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                  Consulta semanal del canal directo HP &amp; Epson. Los <strong>administradores autorizados</strong> acceden a precios mayoristas, carga semanal del Excel y generación de claves; los <strong>clientes con clave</strong> ven exclusivamente disponibilidad de stock en tiempo real.
                </p>
              </div>

              {portalStatus && (
                <div className="p-3.5 rounded-2xl bg-black/50 border border-white/10 text-xs font-mono space-y-1 shrink-0">
                  <div className="text-slate-400">
                    Actualización:{' '}
                    <span className="text-sky-300 font-bold">{portalStatus.summary.weekLabel}</span>
                  </div>
                  <div className="text-slate-400">
                    SKUs en catálogo:{' '}
                    <span className="text-emerald-300 font-bold">
                      {portalStatus.summary.availableItems} disponibles / {portalStatus.summary.totalItems} total
                    </span>
                  </div>
                </div>
              )}
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Gate cuando todavía no hay sesión desbloqueada */}
            {!adminSession && !clientSession && (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setGateMode('client');
                      setErrorMsg(null);
                    }}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-all ${
                      gateMode === 'client'
                        ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/25'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>Acceso Clientes (Solo Disponibilidad)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setGateMode('admin');
                      setErrorMsg(null);
                    }}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-all ${
                      gateMode === 'admin'
                        ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    <Lock className="w-4 h-4" />
                    <span>Administradores &amp; Dueño (Precios + Claves)</span>
                  </button>
                </div>

                {gateMode === 'client' ? (
                  <form onSubmit={handleUnlockClient} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <div className="lg:col-span-7 p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
                      <div>
                        <label htmlFor="ramax-client-key" className="block text-xs font-mono font-bold uppercase text-sky-300 mb-2">
                          Clave de Acceso de Cliente
                        </label>
                        <input
                          id="ramax-client-key"
                          type="text"
                          value={clientKeyInput}
                          onChange={(e) => setClientKeyInput(e.target.value.toUpperCase())}
                          placeholder="Ej. RMX-A4F9-21C0"
                          className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/15 focus:border-sky-400 outline-none text-sm font-mono tracking-wider text-white uppercase"
                        />
                        <p className="text-[11px] text-slate-400 mt-1.5">
                          ¿No tienes clave todavía? Solicítala por WhatsApp a nuestro equipo comercial de Inversiones Ramax Service, C.A.
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 hover:brightness-110 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Unlock className="w-4 h-4" />
                        <span>{loading ? 'Verificando...' : 'Consultar Disponibilidad HP & Epson'}</span>
                      </button>
                    </div>

                    <div className="lg:col-span-5">
                      <TurnstileChallenge
                        onTokenChange={handleTurnstileChange}
                        resetSignal={turnstileResetSignal}
                        label="Verificación Humana Obligatoria (Clientes)"
                      />
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <div className="lg:col-span-7 p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
                      {user ? (
                        <div className="space-y-3">
                          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2">
                            <div className="text-xs">
                              <div className="text-slate-400">Cuenta Firebase conectada:</div>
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
                            onClick={handleUnlockAdmin}
                            disabled={loading}
                            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:brightness-110 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            <span>{loading ? 'Validando acceso...' : 'Desbloquear Precios Mayoristas & Gestión'}</span>
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <p className="text-xs text-slate-300">
                            Inicia sesión con tu correo autorizado de administrador/dueño y completa Cloudflare Turnstile para ver precios en tiempo real, subir el Excel semanal y crear claves de clientes.
                          </p>

                          <button
                            type="button"
                            onClick={() => signIn()}
                            className="w-full py-3 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer transition-all"
                          >
                            Continuar con Google (Admin / Dueño)
                          </button>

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
                              Entrar con Correo
                            </button>
                          </form>
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-5">
                      <TurnstileChallenge
                        onTokenChange={handleTurnstileChange}
                        resetSignal={turnstileResetSignal}
                        label="Verificación Obligatoria Administradores"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* VISTA CLIENTE (Solo Disponibilidad — Cero Precios Mayoristas) */}
            {clientSession && !adminSession && (
              <div className="space-y-5">
                <div className="p-4 rounded-2xl bg-sky-950/30 border border-sky-400/30 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5 text-xs">
                    <div className="font-mono font-bold text-sky-300 uppercase">
                      Acceso Cliente Activo · Clave {clientSession.keyCode}
                    </div>
                    <div className="text-white font-semibold">
                      Bienvenido, {clientSession.clientLabel}
                      {clientSession.company ? ` (${clientSession.company})` : ''} · {clientSession.weekLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setClientSession(null);
                      setSuccessMsg(null);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-slate-300 cursor-pointer"
                  >
                    Cerrar consulta
                  </button>
                </div>

                {/* Filtros */}
                <div className="flex flex-col sm:flex-row gap-3 justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar por modelo, SKU o categoría..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white outline-none focus:border-sky-400"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(['ALL', 'HP', 'Epson', 'Otro'] as const).map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBrandFilter(b)}
                        className={`px-3 py-2 rounded-xl text-xs font-mono font-bold cursor-pointer ${
                          brandFilter === b
                            ? 'bg-sky-500 text-slate-950'
                            : 'bg-white/5 text-slate-300 border border-white/10'
                        }`}
                      >
                        {b === 'ALL' ? 'Todas las marcas' : b}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredItems.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-black/40 border border-white/10 text-center space-y-2">
                    <Package className="w-8 h-8 text-sky-400 mx-auto" />
                    <div className="text-sm font-bold text-white">
                      {clientSession.items.length === 0
                        ? 'Inventario semanal HP & Epson en proceso de carga inicial'
                        : 'No hay coincidencias para ese filtro'}
                    </div>
                    <p className="text-xs text-slate-400">
                      Cuando administración publique la lista semanal del mayorista, aparecerá aquí en tiempo real.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/40">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/10 bg-white/[0.03] text-slate-300 font-mono uppercase text-[11px]">
                          <th scope="col" className="p-3.5">Marca</th>
                          <th scope="col" className="p-3.5">SKU</th>
                          <th scope="col" className="p-3.5">Modelo &amp; Especificaciones</th>
                          <th scope="col" className="p-3.5">Categoría</th>
                          <th scope="col" className="p-3.5">Disponibilidad</th>
                          <th scope="col" className="p-3.5">Cotizar</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {(filteredItems as ClientInventoryItem[]).map((item) => (
                          <tr key={item.id} className="hover:bg-white/[0.02]">
                            <td className="p-3.5 font-mono font-bold text-sky-300">{item.brand}</td>
                            <td className="p-3.5 font-mono text-slate-400">{item.sku}</td>
                            <td className="p-3.5">
                              <div className="font-bold text-white">{item.model}</div>
                              {item.specs && <div className="text-[11px] text-slate-400 mt-0.5">{item.specs}</div>}
                            </td>
                            <td className="p-3.5 text-slate-300">{item.category}</td>
                            <td className="p-3.5">
                              <span
                                className={`inline-flex px-2.5 py-1 rounded-full border text-[10px] font-mono font-bold ${availabilityBadgeStyle(
                                  item.availabilityStatus
                                )}`}
                              >
                                {item.stockDisplay}
                              </span>
                            </td>
                            <td className="p-3.5">
                              <a
                                href={buildPublicWhatsappUrl(
                                  `Hola RMax Services × FUTURA 👋 (Clave ${clientSession.keyCode}). Solicito cotización para: ${item.brand} ${item.model} (SKU: ${item.sku}).`
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-300 font-bold"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Cotizar</span>
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* VISTA ADMINISTRADORES Y DUEÑO (Precios Reales + Carga Excel + Claves de Clientes) */}
            {adminSession && (
              <div className="space-y-6">
                <div className="p-4 rounded-2xl bg-emerald-950/25 border border-emerald-400/30 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-bold uppercase text-[10px]">
                        {adminSession.isOwner ? 'DUEÑO PRINCIPAL' : 'ADMINISTRADOR'}
                      </span>
                      <span className="font-mono text-white font-bold">{adminSession.email}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                          adminSession.storageMode === 'firestore'
                            ? 'bg-sky-500/15 text-sky-300 border border-sky-400/30'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
                        }`}
                      >
                        {adminSession.storageMode === 'firestore'
                          ? 'Persistencia Firestore Activa'
                          : 'Almacenamiento temporal (/tmp — verifica FIREBASE_ADMIN_* en Vercel)'}
                      </span>
                    </div>
                    <div className="text-slate-300">
                      Corte actual: <strong>{adminSession.weekLabel}</strong>
                      {adminSession.updatedAt && ` · Actualizado por ${adminSession.updatedBy}`}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setAdminSession(null);
                      setSuccessMsg(null);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-slate-300 cursor-pointer"
                  >
                    Bloquear panel
                  </button>
                </div>

                {/* Pestañas internas Admin */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'inventory', label: `Precios & Stock (${adminSession.items.length})`, icon: Package },
                    { id: 'upload', label: 'Subir Inventario Semanal (Excel/CSV)', icon: FileSpreadsheet },
                    { id: 'keys', label: `Claves de Clientes (${adminSession.clientKeys.length})`, icon: KeyRound },
                    ...(adminSession.isOwner
                      ? [{ id: 'admins', label: `Administradores (${adminSession.adminEmails.length})`, icon: Users }]
                      : []),
                  ].map((tab) => {
                    const TabIcon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setAdminSubTab(tab.id as any)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-all ${
                          adminSubTab === tab.id
                            ? 'bg-sky-500 text-slate-950'
                            : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                        }`}
                      >
                        <TabIcon className="w-4 h-4" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* TAB 1: TABLA CON PRECIOS EN TIEMPO REAL */}
                {adminSubTab === 'inventory' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-3 justify-between">
                      <div className="relative flex-1 max-w-md">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Buscar SKU, modelo, marca..."
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white outline-none focus:border-sky-400"
                        />
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(['ALL', 'HP', 'Epson', 'Otro'] as const).map((b) => (
                          <button
                            key={b}
                            type="button"
                            onClick={() => setBrandFilter(b)}
                            className={`px-3 py-2 rounded-xl text-xs font-mono font-bold cursor-pointer ${
                              brandFilter === b
                                ? 'bg-emerald-500 text-slate-950'
                                : 'bg-white/5 text-slate-300 border border-white/10'
                            }`}
                          >
                            {b === 'ALL' ? 'Todos' : b}
                          </button>
                        ))}
                      </div>
                    </div>

                    {filteredItems.length === 0 ? (
                      <div className="p-8 rounded-2xl bg-black/40 border border-white/10 text-center space-y-3">
                        <FileSpreadsheet className="w-9 h-9 text-sky-400 mx-auto" />
                        <div className="text-sm font-bold text-white">
                          Aún no has cargado el Excel semanal de HP &amp; Epson
                        </div>
                        <p className="text-xs text-slate-400 max-w-lg mx-auto">
                          Ve a la pestaña <strong>&quot;Subir Inventario Semanal (Excel/CSV)&quot;</strong>, pega las filas directo desde Excel o importa el CSV para activar precios y disponibilidad en vivo.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/40">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-white/10 bg-white/[0.03] text-slate-300 font-mono uppercase text-[11px]">
                              <th scope="col" className="p-3.5">Marca</th>
                              <th scope="col" className="p-3.5">SKU</th>
                              <th scope="col" className="p-3.5">Modelo</th>
                              <th scope="col" className="p-3.5">Stock</th>
                              <th scope="col" className="p-3.5">Mayorista USD</th>
                              <th scope="col" className="p-3.5">Sugerido Cliente USD</th>
                              <th scope="col" className="p-3.5">Estado</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {(filteredItems as AdminInventoryItem[]).map((item) => (
                              <tr key={item.id} className="hover:bg-white/[0.02]">
                                <td className="p-3.5 font-mono font-bold text-sky-300">{item.brand}</td>
                                <td className="p-3.5 font-mono text-slate-400">{item.sku}</td>
                                <td className="p-3.5">
                                  <div className="font-bold text-white">{item.model}</div>
                                  <div className="text-[11px] text-slate-400">
                                    {item.category}
                                    {item.specs ? ` · ${item.specs}` : ''}
                                  </div>
                                </td>
                                <td className="p-3.5 font-mono font-bold text-white">{item.stockQty}</td>
                                <td className="p-3.5 font-mono font-bold text-emerald-300">
                                  {item.wholesalePriceUsd !== null ? `$${item.wholesalePriceUsd.toFixed(2)}` : '—'}
                                </td>
                                <td className="p-3.5 font-mono text-amber-300">
                                  {item.suggestedPriceUsd !== null ? `$${item.suggestedPriceUsd.toFixed(2)}` : '—'}
                                </td>
                                <td className="p-3.5">
                                  <span
                                    className={`inline-flex px-2.5 py-1 rounded-full border text-[10px] font-mono font-bold ${availabilityBadgeStyle(
                                      item.availabilityStatus
                                    )}`}
                                  >
                                    {item.availabilityStatus}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 2: CARGA SEMANAL EXCEL / CSV */}
                {adminSubTab === 'upload' && (
                  <div className="space-y-4 p-5 rounded-2xl bg-black/40 border border-white/10">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-mono text-slate-300 mb-1.5">Etiqueta de Semana / Corte</label>
                        <input
                          type="text"
                          value={weekLabelInput}
                          onChange={(e) => setWeekLabelInput(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-slate-300 mb-1.5">Modo de Publicación</label>
                        <select
                          value={importMode}
                          onChange={(e) => setImportMode(e.target.value as 'replace' | 'merge')}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                        >
                          <option value="replace">Reemplazar todo el corte semanal</option>
                          <option value="merge">Fusionar / actualizar por SKU</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-slate-300 mb-1.5">Subir archivo CSV</label>
                        <label className="w-full px-3.5 py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-xs font-bold text-sky-300 inline-flex items-center justify-center gap-2 cursor-pointer">
                          <Upload className="w-4 h-4" />
                          <span>Seleccionar .CSV / .TSV</span>
                          <input type="file" accept=".csv,.tsv,.txt" onChange={handleCsvFileUpload} className="hidden" />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1.5">
                        O copia en Excel y pega aquí directo (columnas: SKU, Marca, Categoría, Modelo, Especificaciones, Stock, Precio Mayor USD, Precio Sugerido USD)
                      </label>
                      <textarea
                        rows={7}
                        value={rawImportText}
                        onChange={(e) => setRawImportText(e.target.value)}
                        placeholder={`SKU\tMarca\tCategoria\tModelo\tEspecificaciones\tStock\tPrecio Mayor\tPrecio Sugerido\n499Q7A\tHP\tImpresoras\tHP Smart Tank 580\tMultifuncional WiFi Tanque de Tinta\t12\t185.00\t230.00`}
                        className="w-full p-3.5 rounded-xl bg-black/70 border border-white/15 text-xs font-mono text-slate-200 outline-none focus:border-sky-400"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-mono text-sky-300">
                        Filas válidas detectadas: <strong>{parsedPreviewRows.length}</strong>
                      </span>
                      <button
                        type="button"
                        disabled={loading || parsedPreviewRows.length === 0}
                        onClick={handlePublishWeeklyInventory}
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-400 hover:brightness-110 disabled:opacity-40 text-slate-950 font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4" />
                        <span>{loading ? 'Publicando...' : 'Publicar Inventario en Tiempo Real'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 3: CLAVES PARA CLIENTES */}
                {adminSubTab === 'keys' && (
                  <div className="space-y-5">
                    <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
                      <div className="text-xs font-mono font-bold uppercase text-sky-300">
                        Generar Nueva Clave de Cliente (Solo Disponibilidad — Oculta Precios Mayoristas)
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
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
                        <input
                          type="text"
                          value={newKeyCustomCode}
                          onChange={(e) => setNewKeyCustomCode(e.target.value.toUpperCase())}
                          placeholder="Código personalizado (opc.)"
                          className="px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs font-mono text-white uppercase"
                        />
                        <input
                          type="number"
                          min="0"
                          value={newKeyExpiresDays}
                          onChange={(e) => setNewKeyExpiresDays(e.target.value)}
                          placeholder="Días vigencia (0=sin venc.)"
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
                            })
                          }
                          className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-black text-xs uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Crear Clave</span>
                        </button>
                      </div>

                      <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newKeyShowExactQty}
                          onChange={(e) => setNewKeyShowExactQty(e.target.checked)}
                        />
                        <span>Mostrar cantidad exacta de unidades en stock (por defecto muestra solo Disponible / Últimas unidades)</span>
                      </label>
                    </div>

                    <div className="space-y-2.5">
                      {adminSession.clientKeys.map((k) => (
                        <div
                          key={k.id}
                          className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono font-black text-sm text-sky-300">{k.code}</span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                                  k.active
                                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                                    : 'bg-rose-500/15 text-rose-300 border border-rose-400/30'
                                }`}
                              >
                                {k.active ? 'ACTIVA' : 'REVOCADA'}
                              </span>
                              <span className="text-white font-bold">{k.clientName}</span>
                              {k.company && <span className="text-slate-400">· {k.company}</span>}
                            </div>
                            <div className="text-[11px] font-mono text-slate-400">
                              Creada por {k.createdBy} · Usos: {k.usesCount}
                              {k.expiresAt ? ` · Vence: ${new Date(k.expiresAt).toLocaleDateString('es-VE')}` : ' · Sin vencimiento'}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => copyClientInvite(k)}
                              className="px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-300 font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              {copiedId === k.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedId === k.id ? 'Copiado' : 'Copiar invitación'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleManageKey({ action: 'toggle', id: k.id })}
                              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 cursor-pointer"
                            >
                              {k.active ? 'Desactivar' : 'Reactivar'}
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

                {/* TAB 4: ADMINISTRADORES AUTORIZADOS (SOLO DUEÑO) */}
                {adminSubTab === 'admins' && adminSession.isOwner && (
                  <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
                    <div className="text-xs font-mono font-bold uppercase text-emerald-300">
                      Administradores Autorizados para Precios Mayoristas &amp; Claves
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
                      <input
                        type="email"
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        placeholder="correo.administrador@gmail.com"
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                      />
                      <button
                        type="button"
                        disabled={loading || !newAdminEmail.includes('@')}
                        onClick={() => handleManageAdminEmail('add', newAdminEmail)}
                        className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-black text-xs uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>Autorizar Correo</span>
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
          </div>
        </section>
      </main>
    </div>
  );
}
