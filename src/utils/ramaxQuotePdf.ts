import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import QRCode from 'qrcode';
import { RAMAX_ALLIANCE } from '../constants/futuraConfig';

export interface PrintableQuoteItem {
  sku: string;
  brand: string;
  category: string;
  model: string;
  specs: string;
  qty: number;
  unitSalePriceUsd: number;
  unitIvaUsd?: number;
  unitTotalUsd?: number;
  lineSubtotalUsd?: number;
  lineIvaUsd?: number;
  lineTotalUsd: number;
}

export interface PrintableQuoteCustomer {
  fullName: string;
  rifOrCedula: string;
  company: string;
  phone: string;
  email: string;
  fiscalAddress: string;
  notes?: string;
}

export interface PrintableQuoteData {
  quoteNumber: string;
  status: 'PENDIENTE' | 'AUTORIZADO' | 'RECHAZADO';
  createdAt: string;
  authorizedAt?: string | null;
  authorizedBy?: string | null;
  customer: PrintableQuoteCustomer;
  items: PrintableQuoteItem[];
  applyIva: boolean;
  ivaPercent: number;
  subtotalUsd: number;
  ivaAmountUsd: number;
  totalUsd: number;
  validityDays: number;
  paymentTerms: string;
  deliveryTerms: string;
  companyRif?: string;
  adminNotes?: string;
}

const PAGE_WIDTH = 612; // US Letter portrait
const PAGE_HEIGHT = 792;
const MARGIN = 32;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2; // 548 pt

const NAVY = rgb(0.05, 0.11, 0.22);
const EMERALD = rgb(0.04, 0.56, 0.42);
const SLATE = rgb(0.32, 0.37, 0.45);
const DARK_TEXT = rgb(0.09, 0.12, 0.18);
const LIGHT_BG = rgb(0.95, 0.97, 0.99);
const BORDER_GRAY = rgb(0.82, 0.86, 0.91);
const WHITE = rgb(1, 1, 1);
const AMBER_BG = rgb(0.99, 0.95, 0.86);
const AMBER_TEXT = rgb(0.65, 0.4, 0.03);

function safePdfText(input: unknown): string {
  return String(input ?? '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014\u2022\u00B7]/g, '-')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '')
    .trim();
}

function roundMoney(v: number): number {
  return Math.round((Number.isFinite(v) ? v : 0) * 100) / 100;
}

function fmtUsd(v: number): string {
  return `$${roundMoney(v).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function fmtDate(iso?: string | null): string {
  if (!iso) return 'Pendiente';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
  return d.toLocaleDateString('es-VE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + Math.max(1, days));
  return fmtDate(d.toISOString());
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number, maxLines = 4): string[] {
  const clean = safePdfText(text);
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length >= maxLines) break;
      if (font.widthOfTextAtSize(word, size) > maxWidth) {
        let clipped = word;
        while (clipped.length > 4 && font.widthOfTextAtSize(`${clipped}...`, size) > maxWidth) {
          clipped = clipped.slice(0, -1);
        }
        current = `${clipped}...`;
      } else {
        current = word;
      }
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

async function fetchImageBytes(url: string): Promise<Uint8Array | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    return new Uint8Array(buf);
  } catch {
    return null;
  }
}

function drawRightText(page: PDFPage, text: string, rightX: number, y: number, font: PDFFont, size: number, color = DARK_TEXT) {
  const clean = safePdfText(text);
  const w = font.widthOfTextAtSize(clean, size);
  page.drawText(clean, { x: rightX - w, y, font, size, color });
}

export async function generateRamaxLegalQuotePdf(quote: PrintableQuoteData): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  // Embed company logo if reachable
  let logoImage: Awaited<ReturnType<PDFDocument['embedJpg']>> | null = null;
  const logoBytes = await fetchImageBytes(RAMAX_ALLIANCE.logoUrl);
  if (logoBytes) {
    try {
      logoImage = await doc.embedJpg(logoBytes);
    } catch {
      try {
        logoImage = await doc.embedPng(logoBytes);
      } catch {
        logoImage = null;
      }
    }
  }

  // Verification QR code
  let qrImage: Awaited<ReturnType<PDFDocument['embedPng']>> | null = null;
  try {
    const qrPayload = [
      'INVERSIONES RAMAX SERVICE, C.A.',
      `PRESUPUESTO: ${quote.quoteNumber}`,
      `ESTADO: ${quote.status}`,
      `CLIENTE: ${quote.customer.fullName}`,
      `RIF/CI: ${quote.customer.rifOrCedula}`,
      `NETO: ${fmtUsd(quote.subtotalUsd)} | IVA: ${fmtUsd(quote.ivaAmountUsd)} | TOTAL: ${fmtUsd(quote.totalUsd)} USD`,
      'REG. MERCANTIL 3RO ANZOATEGUI EXP. 264-1333 TOMO 207-A N.4',
    ].join('\n');
    const dataUrl = await QRCode.toDataURL(qrPayload, { width: 160, margin: 1 });
    const base64 = dataUrl.split(',')[1];
    if (base64) {
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      qrImage = await doc.embedPng(bytes);
    }
  } catch {
    qrImage = null;
  }

  // Normalize lines cleanly in case any legacy record lacks precomputed unit/line IVA fields
  const normalizedLines = quote.items.map((item) => {
    const qty = Math.max(1, Math.round(Number(item.qty) || 1));
    const unitNet = roundMoney(item.unitSalePriceUsd);
    const unitIva =
      item.unitIvaUsd !== undefined
        ? roundMoney(item.unitIvaUsd)
        : quote.applyIva
          ? roundMoney((unitNet * quote.ivaPercent) / 100)
          : 0;
    const unitTotal = item.unitTotalUsd !== undefined ? roundMoney(item.unitTotalUsd) : roundMoney(unitNet + unitIva);
    const lineNet = item.lineSubtotalUsd !== undefined ? roundMoney(item.lineSubtotalUsd) : roundMoney(unitNet * qty);
    const lineIva =
      item.lineIvaUsd !== undefined
        ? roundMoney(item.lineIvaUsd)
        : quote.applyIva
          ? roundMoney((lineNet * quote.ivaPercent) / 100)
          : 0;
    const lineTotal = roundMoney(lineNet + lineIva);
    return {
      ...item,
      qty,
      unitNet,
      unitIva,
      unitTotal,
      lineNet,
      lineIva,
      lineTotal,
    };
  });

  const subtotalUsd = roundMoney(normalizedLines.reduce((acc, l) => acc + l.lineNet, 0));
  const ivaAmountUsd = quote.applyIva ? roundMoney((subtotalUsd * quote.ivaPercent) / 100) : 0;
  const totalUsd = roundMoney(subtotalUsd + ivaAmountUsd);

  const unitSumNet = roundMoney(normalizedLines.reduce((acc, l) => acc + l.unitNet, 0));
  const unitSumIva = roundMoney(normalizedLines.reduce((acc, l) => acc + l.unitIva, 0));
  const unitSumTotal = roundMoney(normalizedLines.reduce((acc, l) => acc + l.unitTotal, 0));

  // Column x offsets across 548 pt usable width
  const colIdxW = 18;
  const colDescW = 176;
  const colQtyW = 26;
  const colUnitNetW = 54;
  const colUnitIvaW = 46;
  const colUnitTotW = 54;
  const colLineNetW = 58;
  const colLineIvaW = 52;
  const colLineTotW = 64;

  const xIdx = MARGIN;
  const xDesc = xIdx + colIdxW;
  const xQty = xDesc + colDescW;
  const xUnitNetRight = xQty + colQtyW + colUnitNetW;
  const xUnitIvaRight = xUnitNetRight + colUnitIvaW;
  const xUnitTotRight = xUnitIvaRight + colUnitTotW;
  const xLineNetRight = xUnitTotRight + colLineNetW;
  const xLineIvaRight = xLineNetRight + colLineIvaW;
  const xLineTotRight = xLineIvaRight + colLineTotW; // MARGIN + 548 = 580

  const pages: PDFPage[] = [];

  const drawPageHeader = (page: PDFPage, isFirstPage: boolean): number => {
    // Top navy accent band
    page.drawRectangle({ x: 0, y: PAGE_HEIGHT - 10, width: PAGE_WIDTH, height: 10, color: EMERALD });

    let y = PAGE_HEIGHT - 28;
    const logoSize = isFirstPage ? 52 : 34;

    if (logoImage) {
      page.drawImage(logoImage, {
        x: MARGIN,
        y: y - logoSize + 10,
        width: logoSize,
        height: logoSize,
      });
    }

    const titleX = logoImage ? MARGIN + logoSize + 12 : MARGIN;
    page.drawText('INVERSIONES RAMAX SERVICE, C.A.', {
      x: titleX,
      y,
      font: fontBold,
      size: isFirstPage ? 14 : 11,
      color: NAVY,
    });

    const rightBoxW = 186;
    const rightBoxX = PAGE_WIDTH - MARGIN - rightBoxW;
    const rightBoxH = isFirstPage ? 74 : 44;
    page.drawRectangle({
      x: rightBoxX,
      y: y - rightBoxH + 14,
      width: rightBoxW,
      height: rightBoxH,
      color: LIGHT_BG,
      borderColor: NAVY,
      borderWidth: 1,
    });
    page.drawRectangle({
      x: rightBoxX,
      y: y - 4,
      width: rightBoxW,
      height: 18,
      color: NAVY,
    });
    page.drawText('PRESUPUESTO FORMAL USD', {
      x: rightBoxX + 10,
      y: y + 1,
      font: fontBold,
      size: 9.5,
      color: WHITE,
    });
    page.drawText(safePdfText(`N° ${quote.quoteNumber}`), {
      x: rightBoxX + 10,
      y: y - 18,
      font: fontBold,
      size: 11,
      color: NAVY,
    });

    const statusLabel =
      quote.status === 'AUTORIZADO'
        ? 'AUTORIZADO'
        : quote.status === 'RECHAZADO'
          ? 'NO APROBADO'
          : 'EN REVISION';
    drawRightText(
      page,
      statusLabel,
      rightBoxX + rightBoxW - 8,
      y - 17,
      fontBold,
      8,
      quote.status === 'AUTORIZADO' ? EMERALD : AMBER_TEXT
    );

    if (isFirstPage) {
      page.drawText(safePdfText(`Emision: ${fmtDate(quote.createdAt)}`), {
        x: rightBoxX + 10,
        y: y - 32,
        font: fontRegular,
        size: 8,
        color: DARK_TEXT,
      });
      page.drawText(safePdfText(`Valido hasta: ${addDays(quote.authorizedAt || quote.createdAt, quote.validityDays)} (${quote.validityDays} d.)`), {
        x: rightBoxX + 10,
        y: y - 43,
        font: fontRegular,
        size: 7.5,
        color: SLATE,
      });
      page.drawText(safePdfText(`Moneda: Dolares Americanos ($ USD)`), {
        x: rightBoxX + 10,
        y: y - 54,
        font: fontBold,
        size: 7.5,
        color: EMERALD,
      });

      const companyInfoWidth = rightBoxX - titleX - 10;
      const companyMeta = [
        quote.companyRif ? `RIF: ${quote.companyRif} | Registro Mercantil 3ro Edo. Anzoategui` : 'Registro Mercantil Tercero del Estado Anzoategui',
        'Exp. N° 264-1333 - Tomo 207-A - N° 4 (Inscrita 16/10/2023)',
        'Domicilio Fiscal: Urb. Oropeza Castillo, Sector D3, Casa N# 140, Puerto La Cruz, Edo. Anzoategui.',
        'Clausula 3ra: Tecnologia, Computo, Impresoras, Plotters, Consumibles, Seguridad Ind., Publicidad y Sistemas.',
      ];

      let metaY = y - 14;
      for (const line of companyMeta) {
        const wrapped = wrapText(line, fontRegular, 7.3, companyInfoWidth, 2);
        for (const wLine of wrapped) {
          page.drawText(wLine, { x: titleX, y: metaY, font: fontRegular, size: 7.3, color: SLATE });
          metaY -= 9.5;
        }
      }

      y = Math.min(metaY, y - rightBoxH + 4) - 8;

      // Client legal data card
      const addrLines = wrapText(`Direccion Fiscal: ${quote.customer.fiscalAddress}`, fontRegular, 8, CONTENT_WIDTH - 20, 2);
      const clientBoxH = 62 + (addrLines.length - 1) * 10;
      page.drawRectangle({
        x: MARGIN,
        y: y - clientBoxH,
        width: CONTENT_WIDTH,
        height: clientBoxH,
        color: LIGHT_BG,
        borderColor: BORDER_GRAY,
        borderWidth: 0.8,
      });
      page.drawText('DATOS FISCALES DEL CLIENTE / SOLICITANTE', {
        x: MARGIN + 10,
        y: y - 13,
        font: fontBold,
        size: 8.5,
        color: NAVY,
      });

      const col2X = MARGIN + 295;
      page.drawText(safePdfText(`Razon Social / Nombre: ${quote.customer.fullName}`), {
        x: MARGIN + 10,
        y: y - 26,
        font: fontBold,
        size: 8.5,
        color: DARK_TEXT,
      });
      page.drawText(safePdfText(`RIF / C.I.: ${quote.customer.rifOrCedula}`), {
        x: col2X,
        y: y - 26,
        font: fontBold,
        size: 8.5,
        color: DARK_TEXT,
      });

      page.drawText(
        safePdfText(`Empresa: ${quote.customer.company || 'Particular / Persona Natural'}`),
        { x: MARGIN + 10, y: y - 38, font: fontRegular, size: 8, color: DARK_TEXT }
      );
      page.drawText(
        safePdfText(`Telefono: ${quote.customer.phone}${quote.customer.email ? ` | ${quote.customer.email}` : ''}`),
        { x: col2X, y: y - 38, font: fontRegular, size: 8, color: DARK_TEXT }
      );

      let addrY = y - 50;
      for (const aLine of addrLines) {
        page.drawText(aLine, { x: MARGIN + 10, y: addrY, font: fontRegular, size: 8, color: SLATE });
        addrY -= 10;
      }

      y -= clientBoxH + 10;
    } else {
      page.drawText(safePdfText(`Continuacion de conceptos - Presupuesto ${quote.quoteNumber}`), {
        x: titleX,
        y: y - 15,
        font: fontRegular,
        size: 8.5,
        color: SLATE,
      });
      y -= 42;
    }

    return y;
  };

  const drawTableHeader = (page: PDFPage, y: number): number => {
    const headerH = 26;
    page.drawRectangle({
      x: MARGIN,
      y: y - headerH,
      width: CONTENT_WIDTH,
      height: headerH,
      color: NAVY,
    });

    const topLabelY = y - 10;
    const subLabelY = y - 20;

    page.drawText('#', { x: xIdx + 5, y: subLabelY, font: fontBold, size: 7.2, color: WHITE });
    page.drawText('SKU / PRODUCTO / DESCRIPCION', { x: xDesc + 4, y: subLabelY, font: fontBold, size: 7.2, color: WHITE });
    page.drawText('CANT', { x: xQty + 3, y: subLabelY, font: fontBold, size: 7, color: WHITE });

    // Unit group header
    drawRightText(page, 'P. UNIT. NETO', xUnitNetRight - 4, topLabelY, fontBold, 6.5, WHITE);
    drawRightText(page, '(SIN IVA USD)', xUnitNetRight - 4, subLabelY, fontRegular, 6, WHITE);

    drawRightText(page, 'IVA UNIT.', xUnitIvaRight - 4, topLabelY, fontBold, 6.5, WHITE);
    drawRightText(page, quote.applyIva ? `(${quote.ivaPercent}% USD)` : '(EXENTO)', xUnitIvaRight - 4, subLabelY, fontRegular, 6, WHITE);

    drawRightText(page, 'P.U. + IVA', xUnitTotRight - 4, topLabelY, fontBold, 6.5, WHITE);
    drawRightText(page, '(UNIT. TOTAL)', xUnitTotRight - 4, subLabelY, fontRegular, 6, WHITE);

    // Line total group header
    drawRightText(page, 'SUB-TOTAL', xLineNetRight - 4, topLabelY, fontBold, 6.5, WHITE);
    drawRightText(page, '(NETO USD)', xLineNetRight - 4, subLabelY, fontRegular, 6, WHITE);

    drawRightText(page, 'IVA LINEA', xLineIvaRight - 4, topLabelY, fontBold, 6.5, WHITE);
    drawRightText(page, quote.applyIva ? `(${quote.ivaPercent}% USD)` : '(EXENTO)', xLineIvaRight - 4, subLabelY, fontRegular, 6, WHITE);

    drawRightText(page, 'TOTAL USD', xLineTotRight - 4, topLabelY, fontBold, 6.8, WHITE);
    drawRightText(page, '(C/IVA)', xLineTotRight - 4, subLabelY, fontRegular, 6, WHITE);

    return y - headerH;
  };

  let currentPage = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  pages.push(currentPage);
  let y = drawPageHeader(currentPage, true);
  y = drawTableHeader(currentPage, y);

  for (let i = 0; i < normalizedLines.length; i++) {
    const line = normalizedLines[i];
    const titleLines = wrapText(`${line.brand} - ${line.model}`, fontBold, 7.6, colDescW - 8, 2);
    const specLines = wrapText(`SKU: ${line.sku}${line.specs ? ` | ${line.specs}` : ''}`, fontRegular, 6.7, colDescW - 8, 2);
    const rowH = Math.max(24, 8 + titleLines.length * 9 + specLines.length * 8);

    if (y - rowH < 56) {
      currentPage = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      pages.push(currentPage);
      y = drawPageHeader(currentPage, false);
      y = drawTableHeader(currentPage, y);
    }

    if (i % 2 === 1) {
      currentPage.drawRectangle({
        x: MARGIN,
        y: y - rowH,
        width: CONTENT_WIDTH,
        height: rowH,
        color: rgb(0.98, 0.985, 0.995),
      });
    }
    currentPage.drawLine({
      start: { x: MARGIN, y: y - rowH },
      end: { x: PAGE_WIDTH - MARGIN, y: y - rowH },
      thickness: 0.4,
      color: BORDER_GRAY,
    });

    const textY = y - 10;
    currentPage.drawText(String(i + 1), { x: xIdx + 5, y: textY, font: fontRegular, size: 7.5, color: SLATE });

    let dy = textY;
    for (const tl of titleLines) {
      currentPage.drawText(tl, { x: xDesc + 4, y: dy, font: fontBold, size: 7.5, color: DARK_TEXT });
      dy -= 9;
    }
    for (const sl of specLines) {
      currentPage.drawText(sl, { x: xDesc + 4, y: dy, font: fontRegular, size: 6.6, color: SLATE });
      dy -= 8;
    }

    drawRightText(currentPage, String(line.qty), xQty + colQtyW - 5, textY, fontBold, 8, DARK_TEXT);
    drawRightText(currentPage, fmtUsd(line.unitNet), xUnitNetRight - 4, textY, fontRegular, 7.5, DARK_TEXT);
    drawRightText(currentPage, fmtUsd(line.unitIva), xUnitIvaRight - 4, textY, fontRegular, 7.2, SLATE);
    drawRightText(currentPage, fmtUsd(line.unitTotal), xUnitTotRight - 4, textY, fontBold, 7.5, NAVY);
    drawRightText(currentPage, fmtUsd(line.lineNet), xLineNetRight - 4, textY, fontRegular, 7.5, DARK_TEXT);
    drawRightText(currentPage, fmtUsd(line.lineIva), xLineIvaRight - 4, textY, fontRegular, 7.2, SLATE);
    drawRightText(currentPage, fmtUsd(line.lineTotal), xLineTotRight - 4, textY, fontBold, 7.8, EMERALD);

    y -= rowH;
  }

  // Ensure enough room for summary, terms & signature block (~225 pt)
  if (y < 235) {
    currentPage = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    pages.push(currentPage);
    y = drawPageHeader(currentPage, false);
  }

  y -= 10;

  // Dual breakdown totals section (Unit Summary on left + Grand Totals Box on right)
  const totalsBoxW = 248;
  const totalsBoxX = PAGE_WIDTH - MARGIN - totalsBoxW;
  const totalsBoxH = 82;

  // Left: Unit breakdown & Terms preview
  const leftBoxW = CONTENT_WIDTH - totalsBoxW - 12;
  currentPage.drawRectangle({
    x: MARGIN,
    y: y - totalsBoxH,
    width: leftBoxW,
    height: totalsBoxH,
    color: quote.status === 'AUTORIZADO' ? LIGHT_BG : AMBER_BG,
    borderColor: BORDER_GRAY,
    borderWidth: 0.8,
  });

  currentPage.drawText('DESGLOSE UNITARIO ACUMULADO (REFERENCIA EN USD):', {
    x: MARGIN + 8,
    y: y - 13,
    font: fontBold,
    size: 7.3,
    color: NAVY,
  });
  currentPage.drawText(
    safePdfText(
      `Suma P. Unit. Neto: ${fmtUsd(unitSumNet)}  |  IVA Unit.: ${fmtUsd(unitSumIva)}  |  Unit. Total: ${fmtUsd(unitSumTotal)}`
    ),
    { x: MARGIN + 8, y: y - 24, font: fontRegular, size: 7.2, color: DARK_TEXT }
  );

  const payLines = wrapText(`Forma de Pago: ${quote.paymentTerms}`, fontRegular, 7, leftBoxW - 16, 2);
  let py = y - 37;
  for (const pl of payLines) {
    currentPage.drawText(pl, { x: MARGIN + 8, y: py, font: fontRegular, size: 7, color: SLATE });
    py -= 9;
  }
  const delLines = wrapText(`Entrega / Stock: ${quote.deliveryTerms}`, fontRegular, 7, leftBoxW - 16, 2);
  for (const dl of delLines) {
    currentPage.drawText(dl, { x: MARGIN + 8, y: py, font: fontRegular, size: 7, color: SLATE });
    py -= 9;
  }

  // Right: Grand Fiscal Totals Box
  currentPage.drawRectangle({
    x: totalsBoxX,
    y: y - totalsBoxH,
    width: totalsBoxW,
    height: totalsBoxH,
    color: LIGHT_BG,
    borderColor: NAVY,
    borderWidth: 1,
  });

  currentPage.drawText('PRECIO NETO / SUB-TOTAL (USD):', {
    x: totalsBoxX + 10,
    y: y - 16,
    font: fontBold,
    size: 8,
    color: DARK_TEXT,
  });
  drawRightText(currentPage, fmtUsd(subtotalUsd), totalsBoxX + totalsBoxW - 10, y - 16, fontBold, 8.5, DARK_TEXT);

  currentPage.drawText(quote.applyIva ? `IVA (${quote.ivaPercent}% SENIAT USD):` : 'IVA (EXENTO / NO APLICA):', {
    x: totalsBoxX + 10,
    y: y - 32,
    font: fontRegular,
    size: 8,
    color: SLATE,
  });
  drawRightText(currentPage, fmtUsd(ivaAmountUsd), totalsBoxX + totalsBoxW - 10, y - 32, fontBold, 8.5, SLATE);

  currentPage.drawRectangle({
    x: totalsBoxX,
    y: y - totalsBoxH,
    width: totalsBoxW,
    height: 30,
    color: NAVY,
  });
  currentPage.drawText('TOTAL GENERAL (USD):', {
    x: totalsBoxX + 10,
    y: y - 68,
    font: fontBold,
    size: 9.5,
    color: WHITE,
  });
  drawRightText(currentPage, `${fmtUsd(totalUsd)} USD`, totalsBoxX + totalsBoxW - 10, y - 68, fontBold, 11, rgb(0.4, 0.96, 0.72));

  y -= totalsBoxH + 12;

  // Notes & Legal Disclaimer
  const noteParts = [
    quote.customer.notes ? `Obs. Cliente: ${quote.customer.notes}` : '',
    quote.adminNotes ? `Obs. Gerencia: ${quote.adminNotes}` : '',
  ].filter(Boolean);

  if (noteParts.length > 0) {
    const nLines = wrapText(noteParts.join(' | '), fontRegular, 7.5, CONTENT_WIDTH - 12, 3);
    for (const nl of nLines) {
      currentPage.drawText(nl, { x: MARGIN, y, font: fontRegular, size: 7.5, color: SLATE });
      y -= 10;
    }
    y -= 4;
  }

  // Signature + QR legal block
  const sigTopY = Math.max(88, y);
  if (qrImage) {
    currentPage.drawImage(qrImage, {
      x: PAGE_WIDTH - MARGIN - 64,
      y: sigTopY - 64,
      width: 64,
      height: 64,
    });
    currentPage.drawText('VERIFICACION', {
      x: PAGE_WIDTH - MARGIN - 60,
      y: sigTopY - 72,
      font: fontBold,
      size: 6,
      color: SLATE,
    });
  }

  currentPage.drawLine({
    start: { x: MARGIN, y: sigTopY - 38 },
    end: { x: MARGIN + 205, y: sigTopY - 38 },
    thickness: 0.8,
    color: DARK_TEXT,
  });
  currentPage.drawText('POR INVERSIONES RAMAX SERVICE, C.A.', {
    x: MARGIN,
    y: sigTopY - 49,
    font: fontBold,
    size: 7.5,
    color: NAVY,
  });
  currentPage.drawText(
    safePdfText(
      quote.authorizedBy
        ? `Autorizado digitalmente por: ${quote.authorizedBy} (${fmtDate(quote.authorizedAt)})`
        : 'Pendiente de firma y autorizacion administrativa'
    ),
    { x: MARGIN, y: sigTopY - 59, font: fontRegular, size: 6.8, color: SLATE }
  );

  currentPage.drawLine({
    start: { x: MARGIN + 235, y: sigTopY - 38 },
    end: { x: MARGIN + 440, y: sigTopY - 38 },
    thickness: 0.8,
    color: DARK_TEXT,
  });
  currentPage.drawText('ACEPTACION Y CONFORMIDAD DEL CLIENTE', {
    x: MARGIN + 235,
    y: sigTopY - 49,
    font: fontBold,
    size: 7.5,
    color: NAVY,
  });
  currentPage.drawText(safePdfText(`${quote.customer.fullName} | ${quote.customer.rifOrCedula}`), {
    x: MARGIN + 235,
    y: sigTopY - 59,
    font: fontRegular,
    size: 6.8,
    color: SLATE,
  });

  // Footer page numbering on all pages
  const totalPages = pages.length;
  for (let p = 0; p < totalPages; p++) {
    const pg = pages[p];
    pg.drawLine({
      start: { x: MARGIN, y: 28 },
      end: { x: PAGE_WIDTH - MARGIN, y: 28 },
      thickness: 0.5,
      color: BORDER_GRAY,
    });
    pg.drawText(
      'INVERSIONES RAMAX SERVICE, C.A. - Exp. 264-1333 Tomo 207-A N° 4 - Presupuesto comercial sujeto a disponibilidad y tasa oficial vigente.',
      { x: MARGIN, y: 17, font: fontRegular, size: 6.5, color: SLATE }
    );
    drawRightText(pg, `Pagina ${p + 1} de ${totalPages}`, PAGE_WIDTH - MARGIN, 17, fontBold, 6.8, NAVY);
  }

  return doc.save();
}

export function triggerRamaxPdfDownload(bytes: Uint8Array, quoteNumber: string): void {
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Presupuesto_Ramax_${quoteNumber.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}
