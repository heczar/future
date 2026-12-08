import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  Minus,
  Plus,
  RefreshCw,
  Send,
  ShoppingCart,
  Trash2,
  XCircle,
} from 'lucide-react';
import { generateRamaxLegalQuotePdf, triggerRamaxPdfDownload } from '../utils/ramaxQuotePdf';
import { buildPublicWhatsappUrl } from '../constants/futuraConfig';

export interface RamaxQuoteItemUI {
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

export interface RamaxQuoteCustomerUI {
  fullName: string;
  rifOrCedula: string;
  company: string;
  phone: string;
  email: string;
  fiscalAddress: string;
  notes?: string;
}

export interface RamaxQuoteRecord {
  id: string;
  quoteNumber: string;
  status: 'PENDIENTE' | 'AUTORIZADO' | 'RECHAZADO';
  createdAt: string;
  updatedAt: string;
  authorizedAt?: string | null;
  authorizedBy?: string | null;
  rejectedAt?: string | null;
  rejectedBy?: string | null;
  clientKeyId?: string;
  clientKeyLabel?: string;
  customer: RamaxQuoteCustomerUI;
  items: RamaxQuoteItemUI[];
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
  source?: 'client_portal' | 'admin_direct';
}

export interface CatalogPickerItem {
  sku: string;
  brand: string;
  category: string;
  model: string;
  specs: string;
  salePriceUsd?: number | null;
  wholesalePriceUsd?: number | null;
  stockQty?: number;
}

function roundMoney(v: number): number {
  return Math.round((Number.isFinite(v) ? v : 0) * 100) / 100;
}

function fmtUsd(v: number | null | undefined): string {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '$0.00';
  return `$${roundMoney(v).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function quoteStatusBadge(status: RamaxQuoteRecord['status']): string {
  if (status === 'AUTORIZADO') {
    return 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300';
  }
  if (status === 'RECHAZADO') {
    return 'bg-rose-500/15 border-rose-400/40 text-rose-300';
  }
  return 'bg-amber-500/15 border-amber-400/40 text-amber-300';
}

interface ClientCartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: Record<string, number>;
  catalogItems: CatalogPickerItem[];
  allowSalePrice: boolean;
  clientLabel: string;
  clientCompany?: string;
  keyCode: string;
  rawAccessKey: string;
  onUpdateQty: (sku: string, qty: number) => void;
  onClearCart: () => void;
  onQuoteSubmitted: (quote: RamaxQuoteRecord) => void;
}

export function ClientCartModal({
  open,
  onClose,
  cart,
  catalogItems,
  allowSalePrice,
  clientLabel,
  clientCompany,
  keyCode,
  rawAccessKey,
  onUpdateQty,
  onClearCart,
  onQuoteSubmitted,
}: ClientCartDrawerProps) {
  const [applyIva, setApplyIva] = useState(true);
  const [fullName, setFullName] = useState(clientLabel || '');
  const [rifOrCedula, setRifOrCedula] = useState('');
  const [company, setCompany] = useState(clientCompany || '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [fiscalAddress, setFiscalAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const lines = useMemo(() => {
    const bySku = new Map(catalogItems.map((it) => [it.sku.toUpperCase(), it]));
    const ivaRate = applyIva ? 0.16 : 0;
    const out: Array<{
      item: CatalogPickerItem;
      qty: number;
      unitNet: number;
      unitIva: number;
      unitTotal: number;
      lineNet: number;
      lineIva: number;
      lineTotal: number;
    }> = [];

    for (const [sku, qtyRaw] of Object.entries(cart)) {
      const qty = Math.max(0, Math.round(qtyRaw));
      if (qty <= 0) continue;
      const item = bySku.get(sku.toUpperCase());
      if (!item) continue;
      const unitNet = roundMoney(typeof item.salePriceUsd === 'number' ? item.salePriceUsd : 0);
      const unitIva = roundMoney(unitNet * ivaRate);
      const unitTotal = roundMoney(unitNet + unitIva);
      const lineNet = roundMoney(unitNet * qty);
      const lineIva = roundMoney(lineNet * ivaRate);
      const lineTotal = roundMoney(lineNet + lineIva);
      out.push({ item, qty, unitNet, unitIva, unitTotal, lineNet, lineIva, lineTotal });
    }
    return out;
  }, [applyIva, cart, catalogItems]);

  const totals = useMemo(() => {
    const subtotal = roundMoney(lines.reduce((s, l) => s + l.lineNet, 0));
    const iva = applyIva ? roundMoney(subtotal * 0.16) : 0;
    const total = roundMoney(subtotal + iva);
    const unitSumNet = roundMoney(lines.reduce((s, l) => s + l.unitNet, 0));
    const unitSumIva = roundMoney(lines.reduce((s, l) => s + l.unitIva, 0));
    const unitSumTot = roundMoney(lines.reduce((s, l) => s + l.unitTotal, 0));
    const totalUnits = lines.reduce((s, l) => s + l.qty, 0);
    return { subtotal, iva, total, unitSumNet, unitSumIva, unitSumTot, totalUnits };
  }, [applyIva, lines]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) {
      setErr('Agrega al menos un producto al carrito.');
      return;
    }
    setSubmitting(true);
    setErr(null);
    try {
      const resp = await fetch('/api/ramax/client-quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessKey: rawAccessKey,
          applyIva,
          customer: {
            fullName,
            rifOrCedula,
            company,
            phone,
            email,
            fiscalAddress,
            notes,
          },
          items: lines.map((l) => ({ sku: l.item.sku, qty: l.qty })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.ok) {
        setErr(data?.error || 'No se pudo enviar la solicitud de presupuesto.');
        return;
      }
      onQuoteSubmitted(data.quote as RamaxQuoteRecord);
      onClearCart();
      onClose();
    } catch {
      setErr('Error de conexión enviando la solicitud de presupuesto.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-sm p-3 sm:p-5 flex items-center justify-center overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92dvh] overflow-y-auto rounded-3xl bg-[#0A1120] border border-sky-500/35 p-4 sm:p-6 space-y-5 shadow-2xl my-auto"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <div className="text-[11px] font-mono font-bold text-sky-300 uppercase">
              Carrito de Pedido · Presupuesto Formal USD
            </div>
            <h2 className="text-base sm:text-lg font-black text-white">
              Solicitud de Presupuesto Legal ({totals.totalUnits} {totals.totalUnits === 1 ? 'unidad' : 'unidades'})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
          >
            Cerrar ×
          </button>
        </div>

        {err && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200">
            {err}
          </div>
        )}

        {lines.length === 0 ? (
          <div className="p-8 rounded-2xl bg-black/40 border border-white/10 text-center space-y-2">
            <ShoppingCart className="w-8 h-8 text-sky-400 mx-auto" />
            <div className="text-sm font-bold text-white">Tu carrito de presupuesto está vacío</div>
            <p className="text-xs text-slate-400">
              Pulsa “+ Agregar” en cualquier producto del catálogo para armar tu presupuesto formal.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/40">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.03] text-slate-300 font-mono text-[10px] uppercase">
                    <th className="p-3">Producto / SKU</th>
                    <th className="p-3 text-center">Cant.</th>
                    {allowSalePrice && (
                      <>
                        <th className="p-3 text-right">P. Unit. Neto</th>
                        <th className="p-3 text-right">IVA Unit.</th>
                        <th className="p-3 text-right">P.U. + IVA</th>
                        <th className="p-3 text-right">Sub-Total Neto</th>
                        <th className="p-3 text-right">IVA Línea</th>
                        <th className="p-3 text-right">Total USD</th>
                      </>
                    )}
                    <th className="p-3 text-right">Quitar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {lines.map(({ item, qty, unitNet, unitIva, unitTotal, lineNet, lineIva, lineTotal }) => (
                    <tr key={item.sku}>
                      <td className="p-3 min-w-[200px]">
                        <div className="font-bold text-white">{item.brand} · {item.model}</div>
                        <div className="text-[10px] font-mono text-slate-400">SKU: {item.sku}</div>
                      </td>
                      <td className="p-3">
                        <div className="inline-flex items-center gap-1.5 bg-black/60 border border-white/15 rounded-lg px-1.5 py-1">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.sku, qty - 1)}
                            className="p-1 text-slate-300 hover:text-white cursor-pointer"
                            aria-label="Restar cantidad"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <input
                            type="number"
                            min={1}
                            max={9999}
                            value={qty}
                            onChange={(e) => onUpdateQty(item.sku, Math.max(1, Number(e.target.value) || 1))}
                            className="w-11 text-center bg-transparent font-mono font-bold text-white outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.sku, qty + 1)}
                            className="p-1 text-slate-300 hover:text-white cursor-pointer"
                            aria-label="Sumar cantidad"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                      {allowSalePrice && (
                        <>
                          <td className="p-3 text-right font-mono text-slate-200 whitespace-nowrap">{fmtUsd(unitNet)}</td>
                          <td className="p-3 text-right font-mono text-slate-400 whitespace-nowrap">{fmtUsd(unitIva)}</td>
                          <td className="p-3 text-right font-mono font-bold text-sky-300 whitespace-nowrap">{fmtUsd(unitTotal)}</td>
                          <td className="p-3 text-right font-mono text-slate-200 whitespace-nowrap">{fmtUsd(lineNet)}</td>
                          <td className="p-3 text-right font-mono text-slate-400 whitespace-nowrap">{fmtUsd(lineIva)}</td>
                          <td className="p-3 text-right font-mono font-black text-emerald-300 whitespace-nowrap">{fmtUsd(lineTotal)}</td>
                        </>
                      )}
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.sku, 0)}
                          className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 cursor-pointer"
                          title="Eliminar del carrito"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-black/50 border border-white/10">
              <div className="space-y-2 text-xs">
                <label className="inline-flex items-center gap-2 text-slate-200 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyIva}
                    onChange={(e) => setApplyIva(e.target.checked)}
                    className="accent-emerald-400"
                  />
                  <span>Incluir cálculo de IVA 16% (SENIAT) en precios unitarios y total</span>
                </label>
                {allowSalePrice && (
                  <div className="text-[11px] font-mono text-slate-400">
                    Desglose Unitario Acumulado: P.U. Neto {fmtUsd(totals.unitSumNet)} · IVA U. {fmtUsd(totals.unitSumIva)} · Unit. + IVA {fmtUsd(totals.unitSumTot)}
                  </div>
                )}
              </div>

              {allowSalePrice ? (
                <div className="text-right font-mono space-y-1 min-w-[230px]">
                  <div className="flex justify-between gap-6 text-xs text-slate-300">
                    <span>Precio Neto / Sub-Total:</span>
                    <strong>{fmtUsd(totals.subtotal)}</strong>
                  </div>
                  <div className="flex justify-between gap-6 text-xs text-slate-400">
                    <span>IVA ({applyIva ? '16%' : 'Exento'}):</span>
                    <strong>{fmtUsd(totals.iva)}</strong>
                  </div>
                  <div className="flex justify-between gap-6 text-sm font-black text-emerald-300 border-t border-white/10 pt-1">
                    <span>TOTAL USD:</span>
                    <span>{fmtUsd(totals.total)} USD</span>
                  </div>
                </div>
              ) : (
                <div className="text-xs font-mono text-sky-300">
                  Los montos finales serán validados por administración al emitir el presupuesto.
                </div>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
              <div className="text-xs font-bold text-sky-300 uppercase tracking-wider">
                Datos Fiscales para Presupuesto Legal (Inversiones Ramax Service, C.A.)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-300 mb-1">Nombre / Razón Social *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nombre o Razón Social"
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 mb-1">RIF o C.I. Fiscal *</label>
                  <input
                    type="text"
                    required
                    value={rifOrCedula}
                    onChange={(e) => setRifOrCedula(e.target.value)}
                    placeholder="J-12345678-9 o V-17899805"
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 mb-1">Empresa (Opcional)</label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Nombre comercial"
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 mb-1">Teléfono / WhatsApp *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+58 412-0000000"
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 mb-1">Correo electrónico</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="compras@empresa.com"
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 mb-1">Dirección Fiscal *</label>
                  <input
                    type="text"
                    required
                    value={fiscalAddress}
                    onChange={(e) => setFiscalAddress(e.target.value)}
                    placeholder="Ciudad, Estado, Calle/Av."
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Notas o condiciones requeridas (Opcional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej. Requiero despacho a Caracas / Retiro personal"
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClearCart}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 cursor-pointer"
              >
                Vaciar Carrito
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-400 hover:brightness-110 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Enviando solicitud...' : 'Solicitar Presupuesto Formal'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

interface ClientQuotesListProps {
  quotes: RamaxQuoteRecord[];
  allowSalePrice: boolean;
  onRefresh: () => void;
  refreshing: boolean;
}

export function ClientQuotesSection({ quotes, allowSalePrice, onRefresh, refreshing }: ClientQuotesListProps) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleDownload = async (q: RamaxQuoteRecord) => {
    setDownloadingId(q.id);
    try {
      const pdfBytes = await generateRamaxLegalQuotePdf(q);
      triggerRamaxPdfDownload(pdfBytes, q.quoteNumber);
    } finally {
      setDownloadingId(null);
    }
  };

  if (quotes.length === 0) return null;

  return (
    <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold text-sky-300 inline-flex items-center gap-2">
          <FileText className="w-4 h-4" />
          <span>Mis Presupuestos Solicitados ({quotes.length})</span>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Actualizar estado</span>
        </button>
      </div>

      <div className="space-y-2.5">
        {quotes.map((q) => (
          <div
            key={q.id}
            className="p-3.5 rounded-xl bg-black/50 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-black text-white">{q.quoteNumber}</span>
                <span className={`px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold ${quoteStatusBadge(q.status)}`}>
                  {q.status === 'AUTORIZADO' ? 'AUTORIZADO · PDF LISTO' : q.status}
                </span>
                <span className="text-[11px] text-slate-400">
                  {new Date(q.createdAt).toLocaleDateString('es-VE')}
                </span>
              </div>
              <div className="text-[11px] text-slate-300">
                {q.items.length} ítem(s) · RIF/CI: {q.customer.rifOrCedula}
              </div>
              {allowSalePrice && (
                <div className="text-[11px] font-mono text-slate-300">
                  Neto: {fmtUsd(q.subtotalUsd)} · IVA ({q.applyIva ? `${q.ivaPercent}%` : 'Exento'}): {fmtUsd(q.ivaAmountUsd)} ·{' '}
                  <strong className="text-emerald-300">Total: {fmtUsd(q.totalUsd)} USD</strong>
                </div>
              )}
              {q.adminNotes && (
                <div className="text-[11px] text-sky-200">Obs. Gerencia: {q.adminNotes}</div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={buildPublicWhatsappUrl(
                  `Hola Inversiones Ramax Service C.A. 👋 Solicité el presupuesto ${q.quoteNumber} a nombre de ${q.customer.fullName} (${q.customer.rifOrCedula}) por ${fmtUsd(q.totalUsd)} USD.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-bold text-slate-200 cursor-pointer"
              >
                Avisar WhatsApp
              </a>
              {q.status === 'AUTORIZADO' ? (
                <button
                  type="button"
                  disabled={downloadingId === q.id}
                  onClick={() => handleDownload(q)}
                  className="px-3.5 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px] uppercase inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{downloadingId === q.id ? 'Generando...' : 'Descargar PDF Legal'}</span>
                </button>
              ) : (
                <span className="px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/25 text-[10px] font-mono text-amber-200">
                  {q.status === 'RECHAZADO' ? 'Solicitud cerrada' : 'Esperando autorización admin'}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface AdminQuotesPanelProps {
  quotes: RamaxQuoteRecord[];
  catalogItems: CatalogPickerItem[];
  hasFirebaseAdmin: boolean;
  loading: boolean;
  onRefresh: () => void;
  onQuoteAction: (payload: Record<string, any>) => Promise<void>;
}

export function AdminQuotesPanel({
  quotes,
  catalogItems,
  hasFirebaseAdmin,
  loading,
  onRefresh,
  onQuoteAction,
}: AdminQuotesPanelProps) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDIENTE' | 'AUTORIZADO' | 'RECHAZADO'>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftQuote, setDraftQuote] = useState<RamaxQuoteRecord | null>(null);
  const [addSkuValue, setAddSkuValue] = useState('');
  const [showNewDirect, setShowNewDirect] = useState(false);
  const [pdfBusyId, setPdfBusyId] = useState<string | null>(null);

  // New direct quote form state
  const [directName, setDirectName] = useState('');
  const [directRif, setDirectRif] = useState('');
  const [directCompany, setDirectCompany] = useState('');
  const [directPhone, setDirectPhone] = useState('');
  const [directEmail, setDirectEmail] = useState('');
  const [directAddress, setDirectAddress] = useState('');
  const [directCompanyRif, setDirectCompanyRif] = useState('');
  const [directApplyIva, setDirectApplyIva] = useState(true);
  const [directLines, setDirectLines] = useState<Array<{ sku: string; qty: number; unitSalePriceUsd: number }>>([]);
  const [directPickSku, setDirectPickSku] = useState('');

  const catalogBySku = useMemo(
    () => new Map(catalogItems.map((it) => [it.sku.toUpperCase(), it])),
    [catalogItems]
  );

  const filteredQuotes = useMemo(
    () => quotes.filter((q) => (statusFilter === 'ALL' ? true : q.status === statusFilter)),
    [quotes, statusFilter]
  );

  const startEdit = (q: RamaxQuoteRecord) => {
    setEditingId(q.id);
    setDraftQuote(JSON.parse(JSON.stringify(q)));
    setAddSkuValue('');
  };

  const recalcDraft = (next: RamaxQuoteRecord): RamaxQuoteRecord => {
    const ivaPct = next.applyIva ? Math.max(0, Math.min(30, Number(next.ivaPercent) || 16)) : 0;
    const nextItems = next.items.map((item) => {
      const qty = Math.max(1, Math.round(Number(item.qty) || 1));
      const unitSale = roundMoney(Number(item.unitSalePriceUsd) || 0);
      const unitIva = next.applyIva ? roundMoney((unitSale * ivaPct) / 100) : 0;
      const unitTotal = roundMoney(unitSale + unitIva);
      const lineSub = roundMoney(unitSale * qty);
      const lineIva = next.applyIva ? roundMoney((lineSub * ivaPct) / 100) : 0;
      const lineTot = roundMoney(lineSub + lineIva);
      const wholesaleUnit = item.unitWholesalePriceUsd ?? catalogBySku.get(item.sku.toUpperCase())?.wholesalePriceUsd ?? null;
      const lineWholesale = wholesaleUnit !== null ? roundMoney(wholesaleUnit * qty) : null;
      const lineProfit = lineWholesale !== null ? roundMoney(lineSub - lineWholesale) : null;
      return {
        ...item,
        qty,
        unitSalePriceUsd: unitSale,
        unitIvaUsd: unitIva,
        unitTotalUsd: unitTotal,
        lineSubtotalUsd: lineSub,
        lineIvaUsd: lineIva,
        lineTotalUsd: lineTot,
        unitWholesalePriceUsd: wholesaleUnit,
        lineWholesaleTotalUsd: lineWholesale,
        lineProfitUsd: lineProfit,
      };
    });
    const subtotalUsd = roundMoney(nextItems.reduce((s, it) => s + it.lineSubtotalUsd, 0));
    const ivaAmountUsd = next.applyIva ? roundMoney((subtotalUsd * ivaPct) / 100) : 0;
    const totalUsd = roundMoney(subtotalUsd + ivaAmountUsd);
    return {
      ...next,
      ivaPercent: next.applyIva ? ivaPct : 0,
      items: nextItems,
      subtotalUsd,
      ivaAmountUsd,
      totalUsd,
    };
  };

  const handleExportPdf = async (q: RamaxQuoteRecord) => {
    setPdfBusyId(q.id);
    try {
      const bytes = await generateRamaxLegalQuotePdf(q);
      triggerRamaxPdfDownload(bytes, q.quoteNumber);
    } finally {
      setPdfBusyId(null);
    }
  };

  const handleSaveOrAuthorize = async (action: 'update' | 'authorize' | 'reject', target: RamaxQuoteRecord) => {
    await onQuoteAction({
      action,
      quoteId: target.id,
      customer: target.customer,
      applyIva: target.applyIva,
      ivaPercent: target.applyIva ? target.ivaPercent || 16 : 0,
      validityDays: target.validityDays,
      paymentTerms: target.paymentTerms,
      deliveryTerms: target.deliveryTerms,
      companyRif: target.companyRif,
      adminNotes: target.adminNotes,
      items: target.items.map((it) => ({
        sku: it.sku,
        qty: it.qty,
        unitSalePriceUsd: it.unitSalePriceUsd,
      })),
    });
    if (editingId === target.id) {
      setEditingId(null);
      setDraftQuote(null);
    }
  };

  const handleCreateDirect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (directLines.length === 0) return;
    await onQuoteAction({
      action: 'create_direct',
      authorizeNow: true,
      applyIva: directApplyIva,
      ivaPercent: directApplyIva ? 16 : 0,
      companyRif: directCompanyRif,
      customer: {
        fullName: directName,
        rifOrCedula: directRif,
        company: directCompany,
        phone: directPhone,
        email: directEmail,
        fiscalAddress: directAddress,
      },
      items: directLines,
    });
    setShowNewDirect(false);
    setDirectName('');
    setDirectRif('');
    setDirectCompany('');
    setDirectPhone('');
    setDirectEmail('');
    setDirectAddress('');
    setDirectLines([]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-black/40 border border-white/10">
        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', 'PENDIENTE', 'AUTORIZADO', 'RECHAZADO'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                statusFilter === st
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
              }`}
            >
              {st === 'ALL' ? `Todos (${quotes.length})` : st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="px-3.5 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNewDirect((v) => !v)}
            className="px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Presupuesto Directo</span>
          </button>
        </div>
      </div>

      {!hasFirebaseAdmin && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[11px] text-amber-200">
          Modo almacenamiento temporal en servidor: puedes revisar, autorizar y descargar el PDF legal de inmediato; las copias generadas también se respaldan localmente en tu navegador.
        </div>
      )}

      {showNewDirect && (
        <form onSubmit={handleCreateDirect} className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-emerald-500/35 space-y-4">
          <div className="text-xs font-bold text-emerald-300 uppercase">
            Emitir Presupuesto Formal Directo (Autorizado para PDF)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={directName}
              onChange={(e) => setDirectName(e.target.value)}
              placeholder="Nombre / Razón Social *"
              className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
            />
            <input
              type="text"
              value={directRif}
              onChange={(e) => setDirectRif(e.target.value)}
              placeholder="RIF o C.I. cliente"
              className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs font-mono text-white"
            />
            <input
              type="text"
              value={directCompany}
              onChange={(e) => setDirectCompany(e.target.value)}
              placeholder="Empresa"
              className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
            />
            <input
              type="text"
              value={directPhone}
              onChange={(e) => setDirectPhone(e.target.value)}
              placeholder="Teléfono"
              className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
            />
            <input
              type="email"
              value={directEmail}
              onChange={(e) => setDirectEmail(e.target.value)}
              placeholder="Correo"
              className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
            />
            <input
              type="text"
              value={directAddress}
              onChange={(e) => setDirectAddress(e.target.value)}
              placeholder="Dirección Fiscal"
              className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white lg:col-span-2"
            />
            <input
              type="text"
              value={directCompanyRif}
              onChange={(e) => setDirectCompanyRif(e.target.value)}
              placeholder="RIF Ramax en PDF (Opcional)"
              className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs font-mono text-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={directPickSku}
              onChange={(e) => setDirectPickSku(e.target.value)}
              className="flex-1 min-w-[240px] px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
            >
              <option value="">Selecciona un producto para agregar...</option>
              {catalogItems.map((it) => (
                <option key={it.sku} value={it.sku}>
                  [{it.sku}] {it.brand} - {it.model} ({fmtUsd(it.salePriceUsd ?? 0)})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                if (!directPickSku) return;
                const found = catalogBySku.get(directPickSku.toUpperCase());
                if (!found) return;
                setDirectLines((prev) => {
                  const idx = prev.findIndex((p) => p.sku === found.sku);
                  if (idx !== -1) {
                    const copy = [...prev];
                    copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
                    return copy;
                  }
                  return [
                    ...prev,
                    { sku: found.sku, qty: 1, unitSalePriceUsd: roundMoney(found.salePriceUsd ?? 0) },
                  ];
                });
              }}
              className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs cursor-pointer"
            >
              + Agregar Ítem
            </button>
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-200 px-2">
              <input
                type="checkbox"
                checked={directApplyIva}
                onChange={(e) => setDirectApplyIva(e.target.checked)}
                className="accent-emerald-400"
              />
              <span>IVA 16%</span>
            </label>
          </div>

          {directLines.length > 0 && (
            <div className="space-y-2 p-3 rounded-xl bg-black/50 border border-white/10 text-xs">
              {directLines.map((ln, idx) => {
                const info = catalogBySku.get(ln.sku.toUpperCase());
                const unitIva = directApplyIva ? roundMoney(ln.unitSalePriceUsd * 0.16) : 0;
                const unitTot = roundMoney(ln.unitSalePriceUsd + unitIva);
                const lineNet = roundMoney(ln.unitSalePriceUsd * ln.qty);
                const lineIva = directApplyIva ? roundMoney(lineNet * 0.16) : 0;
                return (
                  <div key={ln.sku} className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-1.5">
                    <span className="font-bold text-white flex-1 min-w-[180px]">
                      {ln.sku} · {info?.model || ln.sku}
                    </span>
                    <label className="text-[11px] text-slate-400">
                      Cant:{' '}
                      <input
                        type="number"
                        min={1}
                        value={ln.qty}
                        onChange={(e) => {
                          const copy = [...directLines];
                          copy[idx] = { ...copy[idx], qty: Math.max(1, Number(e.target.value) || 1) };
                          setDirectLines(copy);
                        }}
                        className="w-14 px-2 py-1 rounded bg-black/70 border border-white/15 text-white font-mono"
                      />
                    </label>
                    <label className="text-[11px] text-slate-400">
                      P.U. Neto:{' '}
                      <input
                        type="number"
                        step="0.01"
                        min={0}
                        value={ln.unitSalePriceUsd}
                        onChange={(e) => {
                          const copy = [...directLines];
                          copy[idx] = { ...copy[idx], unitSalePriceUsd: Math.max(0, Number(e.target.value) || 0) };
                          setDirectLines(copy);
                        }}
                        className="w-20 px-2 py-1 rounded bg-black/70 border border-white/15 text-emerald-300 font-mono"
                      />
                    </label>
                    <span className="font-mono text-[11px] text-sky-300">
                      P.U.+IVA: {fmtUsd(unitTot)} · Total: {fmtUsd(lineNet + lineIva)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDirectLines((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-rose-400 hover:text-rose-300 cursor-pointer"
                    >
                      Quitar
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewDirect(false)}
              className="px-4 py-2 rounded-xl bg-white/5 text-xs text-slate-300 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || directLines.length === 0}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-black text-xs uppercase cursor-pointer"
            >
              Crear y Autorizar Presupuesto
            </button>
          </div>
        </form>
      )}

      {filteredQuotes.length === 0 ? (
        <div className="p-8 rounded-2xl bg-black/40 border border-white/10 text-center space-y-2">
          <ClipboardCheck className="w-8 h-8 text-sky-400 mx-auto" />
          <div className="text-sm font-bold text-white">No hay presupuestos registrados todavía</div>
          <p className="text-xs text-slate-400">
            Cuando un cliente envíe su carrito o emitas uno directo, aparecerá aquí para revisarlo, autorizarlo y generar su PDF legal.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuotes.map((quote) => {
            const isEditing = editingId === quote.id && draftQuote !== null;
            const current = isEditing ? draftQuote! : quote;
            const wholesaleSum = current.items.reduce(
              (sum, it) =>
                sum +
                (typeof it.lineWholesaleTotalUsd === 'number'
                  ? it.lineWholesaleTotalUsd
                  : typeof it.unitWholesalePriceUsd === 'number'
                    ? roundMoney(it.unitWholesalePriceUsd * it.qty)
                    : 0),
              0
            );
            const profitEstimate = roundMoney(current.subtotalUsd - wholesaleSum);

            return (
              <div key={quote.id} className="p-4 sm:p-5 rounded-2xl bg-black/45 border border-white/10 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-black text-white text-sm">{current.quoteNumber}</span>
                      <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-mono font-bold ${quoteStatusBadge(current.status)}`}>
                        {current.status}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(current.createdAt).toLocaleString('es-VE')}
                      </span>
                    </div>
                    <div className="text-slate-200 font-bold">
                      {current.customer.fullName} · RIF/CI: {current.customer.rifOrCedula}
                      {current.customer.company ? ` (${current.customer.company})` : ''}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Tel: {current.customer.phone}
                      {current.customer.email ? ` · ${current.customer.email}` : ''} · Dir: {current.customer.fiscalAddress}
                    </div>
                  </div>

                  <div className="text-right font-mono text-xs space-y-0.5">
                    <div className="text-slate-300">Sub-Total Neto: <strong>{fmtUsd(current.subtotalUsd)}</strong></div>
                    <div className="text-slate-400">
                      IVA ({current.applyIva ? `${current.ivaPercent}%` : 'Exento'}): <strong>{fmtUsd(current.ivaAmountUsd)}</strong>
                    </div>
                    <div className="text-emerald-300 font-black text-sm">
                      Total: {fmtUsd(current.totalUsd)} USD
                    </div>
                    <div className="text-[10px] text-amber-300">
                      Admin Neto Prov.: {fmtUsd(wholesaleSum)} · Utilidad: +{fmtUsd(profitEstimate)}
                    </div>
                  </div>
                </div>

                {/* Tabla de ítems con desglose Unitario + Línea + Costo Admin */}
                <div className="overflow-x-auto rounded-xl border border-white/10 bg-black/40">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/[0.03] text-slate-400 font-mono uppercase text-[10px]">
                        <th className="p-2.5">SKU / Producto</th>
                        <th className="p-2.5 text-center">Stock</th>
                        <th className="p-2.5 text-center">Cant.</th>
                        <th className="p-2.5 text-right">Costo Prov.</th>
                        <th className="p-2.5 text-right">P.U. Neto</th>
                        <th className="p-2.5 text-right">IVA Unit.</th>
                        <th className="p-2.5 text-right">P.U.+IVA</th>
                        <th className="p-2.5 text-right">Sub-Total</th>
                        <th className="p-2.5 text-right">IVA Línea</th>
                        <th className="p-2.5 text-right">Total USD</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {current.items.map((item, itemIdx) => (
                        <tr key={item.sku}>
                          <td className="p-2.5 min-w-[180px]">
                            <div className="font-bold text-white">{item.brand} · {item.model}</div>
                            <div className="font-mono text-[10px] text-slate-400">{item.sku}</div>
                          </td>
                          <td className="p-2.5 text-center font-mono text-slate-300">
                            {catalogBySku.get(item.sku.toUpperCase())?.stockQty ?? item.stockQtyAtRequest ?? '—'}
                          </td>
                          <td className="p-2.5 text-center font-mono font-bold text-white">
                            {isEditing ? (
                              <input
                                type="number"
                                min={1}
                                value={item.qty}
                                onChange={(e) => {
                                  const nextItems = [...current.items];
                                  nextItems[itemIdx] = {
                                    ...nextItems[itemIdx],
                                    qty: Math.max(1, Number(e.target.value) || 1),
                                  };
                                  setDraftQuote(recalcDraft({ ...current, items: nextItems }));
                                }}
                                className="w-14 px-1.5 py-1 rounded bg-black/70 border border-sky-400/40 text-center text-white"
                              />
                            ) : (
                              item.qty
                            )}
                          </td>
                          <td className="p-2.5 text-right font-mono text-amber-300">
                            {item.unitWholesalePriceUsd !== null && item.unitWholesalePriceUsd !== undefined
                              ? fmtUsd(item.unitWholesalePriceUsd)
                              : '—'}
                          </td>
                          <td className="p-2.5 text-right font-mono text-slate-200">
                            {isEditing ? (
                              <input
                                type="number"
                                step="0.01"
                                min={0}
                                value={item.unitSalePriceUsd}
                                onChange={(e) => {
                                  const nextItems = [...current.items];
                                  nextItems[itemIdx] = {
                                    ...nextItems[itemIdx],
                                    unitSalePriceUsd: Math.max(0, Number(e.target.value) || 0),
                                  };
                                  setDraftQuote(recalcDraft({ ...current, items: nextItems }));
                                }}
                                className="w-20 px-1.5 py-1 rounded bg-black/70 border border-sky-400/40 text-right text-white"
                              />
                            ) : (
                              fmtUsd(item.unitSalePriceUsd)
                            )}
                          </td>
                          <td className="p-2.5 text-right font-mono text-slate-400">{fmtUsd(item.unitIvaUsd)}</td>
                          <td className="p-2.5 text-right font-mono font-bold text-sky-300">{fmtUsd(item.unitTotalUsd)}</td>
                          <td className="p-2.5 text-right font-mono text-slate-200">{fmtUsd(item.lineSubtotalUsd)}</td>
                          <td className="p-2.5 text-right font-mono text-slate-400">{fmtUsd(item.lineIvaUsd)}</td>
                          <td className="p-2.5 text-right font-mono font-black text-emerald-300">{fmtUsd(item.lineTotalUsd)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {isEditing && (
                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-sky-500/30 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={addSkuValue}
                        onChange={(e) => setAddSkuValue(e.target.value)}
                        className="flex-1 min-w-[220px] px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white"
                      >
                        <option value="">Agregar producto adicional...</option>
                        {catalogItems.map((it) => (
                          <option key={it.sku} value={it.sku}>
                            [{it.sku}] {it.brand} - {it.model} ({fmtUsd(it.salePriceUsd ?? 0)})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const found = catalogBySku.get(addSkuValue.toUpperCase());
                          if (!found) return;
                          const nextItems = [
                            ...current.items,
                            {
                              sku: found.sku,
                              brand: found.brand,
                              category: found.category,
                              model: found.model,
                              specs: found.specs,
                              qty: 1,
                              unitSalePriceUsd: roundMoney(found.salePriceUsd ?? 0),
                              unitIvaUsd: 0,
                              unitTotalUsd: 0,
                              lineSubtotalUsd: 0,
                              lineIvaUsd: 0,
                              lineTotalUsd: 0,
                              unitWholesalePriceUsd: found.wholesalePriceUsd ?? null,
                              stockQtyAtRequest: found.stockQty,
                            },
                          ];
                          setDraftQuote(recalcDraft({ ...current, items: nextItems }));
                          setAddSkuValue('');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-sky-500 text-slate-950 font-bold text-xs cursor-pointer"
                      >
                        + Añadir
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      <label className="flex items-center gap-2 text-slate-200">
                        <input
                          type="checkbox"
                          checked={current.applyIva}
                          onChange={(e) =>
                            setDraftQuote(
                              recalcDraft({
                                ...current,
                                applyIva: e.target.checked,
                                ivaPercent: e.target.checked ? current.ivaPercent || 16 : 0,
                              })
                            )
                          }
                          className="accent-emerald-400"
                        />
                        <span>Aplicar IVA ({current.ivaPercent || 16}%)</span>
                      </label>
                      <input
                        type="text"
                        value={current.companyRif || ''}
                        onChange={(e) => setDraftQuote({ ...current, companyRif: e.target.value })}
                        placeholder="RIF Inversiones Ramax (opcional)"
                        className="px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 font-mono text-white"
                      />
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={current.validityDays}
                        onChange={(e) =>
                          setDraftQuote({ ...current, validityDays: Math.max(1, Number(e.target.value) || 7) })
                        }
                        placeholder="Validez (días)"
                        className="px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 font-mono text-white"
                      />
                      <input
                        type="text"
                        value={current.adminNotes || ''}
                        onChange={(e) => setDraftQuote({ ...current, adminNotes: e.target.value })}
                        placeholder="Observaciones para el PDF"
                        className="px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {!isEditing ? (
                      <button
                        type="button"
                        onClick={() => startEdit(quote)}
                        className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
                      >
                        Editar / Ajustar Precios e IVA
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => handleSaveOrAuthorize('update', current)}
                          className="px-3.5 py-1.5 rounded-full bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-black cursor-pointer"
                        >
                          Guardar Cambios
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setDraftQuote(null);
                          }}
                          className="px-3 py-1.5 rounded-full bg-white/5 text-xs text-slate-300 cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleSaveOrAuthorize('authorize', current)}
                      className="px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Autorizar Presupuesto</span>
                    </button>

                    {current.status !== 'RECHAZADO' && (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleSaveOrAuthorize('reject', current)}
                        className="px-3 py-1.5 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Rechazar</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => onQuoteAction({ action: 'delete', quoteId: current.id })}
                      className="p-1.5 rounded-full bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 cursor-pointer"
                      title="Eliminar registro"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={pdfBusyId === current.id}
                    onClick={() => handleExportPdf(current)}
                    className="px-4 py-2 rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 hover:brightness-110 text-slate-950 font-black text-xs uppercase inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{pdfBusyId === current.id ? 'Generando PDF...' : 'Generar PDF Legal'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
