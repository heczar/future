import PptxGenJS from 'pptxgenjs';
import QRCode from 'qrcode';
import type { ProjectContext } from '../types';
import {
  deriveNichePalette,
  hexToCmykStr,
  hexToRgbStr,
} from './brandKitPdfExporter';

export interface OrgNodeInput {
  role: string;
  member?: string;
}

export interface PaletteColorInput {
  hex: string;
  name: string;
  role?: string;
}

export interface BrandPackInput {
  brandName: string;
  tagline: string;
  niche: string;
  audience: string;
  logoUrl?: string;
  productPhotoUrl?: string;
  qrTargetUrl: string;
  palette: PaletteColorInput[];
  primaryFont: string;
  secondaryFont: string;
  missionPoints: string[];
  visionPoints: string[];
  generalObjective: string;
  specificObjectives: string[];
  orgChart: OrgNodeInput[];
  marketingMixPoints: string[];
  sampleClosingPoints: string[];
  brochureHighlights: string[];
  presentationDate: string;
}

export interface Slide6x6Validation {
  slide: number;
  title: string;
  bulletCount: number;
  maxWordsFound: number;
  isValid: boolean;
  bullets: string[];
}

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanHex(hex: string, fallback = '0D0B10'): string {
  const cleaned = String(hex || '').replace('#', '').trim().toUpperCase();
  return /^[0-9A-F]{6}$/.test(cleaned) ? cleaned : fallback;
}

export function countWords(text: string): number {
  return String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function trimToMaxWords(text: string, maxWords = 6): string {
  const words = String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length <= maxWords) return words.join(' ');
  return words.slice(0, maxWords).join(' ');
}

function buildSlidesBullets(input: BrandPackInput): Array<{ slide: number; title: string; bullets: string[] }> {
  const brand = input.brandName.trim() || 'Mi Marca';
  const slogan = trimToMaxWords(input.tagline || 'Calidad e identidad con propósito', 4);
  const nicheShort = trimToMaxWords(input.niche || 'Emprendimiento estratégico', 4);

  const slide1 = [
    trimToMaxWords(`Marca: ${nicheShort}`, 6),
    trimToMaxWords(`Eslogan: ${slogan}`, 6),
    'Identidad visual coherente y memorable',
    'Proyecto final de Marketing Empresarial',
    trimToMaxWords(`Equipo emprendedor · ${input.presentationDate || '2026'}`, 6),
  ].slice(0, 6);

  const slide2 = [
    ...input.missionPoints.slice(0, 3).map((b) => trimToMaxWords(b, 6)),
    ...input.visionPoints.slice(0, 3).map((b) => trimToMaxWords(b, 6)),
  ].slice(0, 6);

  const slide3 = [
    trimToMaxWords(input.generalObjective, 6),
    ...input.specificObjectives.slice(0, 5).map((b) => trimToMaxWords(b, 6)),
  ].slice(0, 6);

  const slide4 = input.orgChart
    .slice(0, 6)
    .map((node) => trimToMaxWords(node.role, 6));

  const p0 = input.palette[0];
  const p1 = input.palette[1];
  const p2 = input.palette[2];
  const slide5 = [
    trimToMaxWords(`Logo oficial único de ${brand}`, 6),
    trimToMaxWords(`Títulos: ${input.primaryFont} editorial elegante`, 6),
    trimToMaxWords(`Textos: ${input.secondaryFont} limpia legible`, 6),
    p0 ? trimToMaxWords(`${p0.name} ${p0.hex.toUpperCase()} identidad`, 6) : 'Obsidiana #0D0B10 presencia y solidez',
    p1 ? trimToMaxWords(`${p1.name} ${p1.hex.toUpperCase()} acento`, 6) : 'Oro #D4AF37 prestigio y valor',
    p2 ? trimToMaxWords(`${p2.name} ${p2.hex.toUpperCase()} contraste`, 6) : 'Marfil #F7F2EA claridad visual',
  ].slice(0, 6);

  const slide6 = input.marketingMixPoints
    .slice(0, 6)
    .map((b) => trimToMaxWords(b, 6));

  const slide7 = input.sampleClosingPoints
    .slice(0, 6)
    .map((b) => trimToMaxWords(b, 6));

  return [
    { slide: 1, title: 'Portada y Marca', bullets: slide1 },
    { slide: 2, title: 'Misión y Visión', bullets: slide2 },
    { slide: 3, title: 'Objetivos', bullets: slide3 },
    { slide: 4, title: 'Organigrama', bullets: slide4 },
    { slide: 5, title: 'Logo, Tipografía y Paleta', bullets: slide5 },
    { slide: 6, title: 'Imagen y Marketing Mix', bullets: slide6 },
    { slide: 7, title: 'Muestra, Material POP y Cierre', bullets: slide7 },
  ];
}

export function validate6x6Compliance(input: BrandPackInput): {
  allValid: boolean;
  slides: Slide6x6Validation[];
} {
  const rawSlides = [
    {
      slide: 1,
      title: 'Portada y Marca',
      bullets: [
        `Marca: ${input.niche}`,
        `Eslogan: ${input.tagline}`,
        'Identidad visual coherente y memorable',
        'Proyecto final de Marketing Empresarial',
        `Equipo emprendedor · ${input.presentationDate || '2026'}`,
      ],
    },
    {
      slide: 2,
      title: 'Misión y Visión',
      bullets: [...input.missionPoints.slice(0, 3), ...input.visionPoints.slice(0, 3)],
    },
    {
      slide: 3,
      title: 'Objetivos',
      bullets: [input.generalObjective, ...input.specificObjectives.slice(0, 5)],
    },
    {
      slide: 4,
      title: 'Organigrama',
      bullets: input.orgChart.slice(0, 6).map((n) => n.role),
    },
    {
      slide: 5,
      title: 'Logo, Tipografía y Paleta',
      bullets: [
        `Logo oficial único de ${input.brandName}`,
        `Títulos: ${input.primaryFont} editorial`,
        `Textos: ${input.secondaryFont} legible`,
        ...input.palette.slice(0, 3).map((p) => `${p.name} ${p.hex.toUpperCase()}`),
      ],
    },
    {
      slide: 6,
      title: 'Imagen y Marketing Mix',
      bullets: input.marketingMixPoints,
    },
    {
      slide: 7,
      title: 'Muestra, Material POP y Cierre',
      bullets: input.sampleClosingPoints,
    },
  ];

  const slides: Slide6x6Validation[] = rawSlides.map((s) => {
    const cleanBullets = s.bullets.map((b) => b.trim()).filter(Boolean);
    const maxWordsFound = cleanBullets.reduce((mx, b) => Math.max(mx, countWords(b)), 0);
    const isValid = cleanBullets.length <= 6 && maxWordsFound <= 6;
    return {
      slide: s.slide,
      title: s.title,
      bulletCount: cleanBullets.length,
      maxWordsFound,
      isValid,
      bullets: cleanBullets,
    };
  });

  return {
    allValid: slides.every((s) => s.isValid),
    slides,
  };
}

function buildThemeColors(palette: PaletteColorInput[]) {
  const bg = '#0D0B10';
  const card = '#16121C';
  const accent = palette[1]?.hex || palette[0]?.hex || '#D4AF37';
  const secondary = palette[2]?.hex || '#6B0F2B';
  const ivory = '#F7F2EA';
  const rose = palette[4]?.hex || '#C99E9A';
  const muted = '#B8B0A6';
  return { bg, card, accent, secondary, ivory, rose, muted };
}

async function toSafeDataUri(url?: string): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith('data:image/')) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

async function generateQrDataUri(targetUrl: string): Promise<string> {
  const safeTarget =
    targetUrl && targetUrl.trim()
      ? targetUrl.trim()
      : 'https://futura.com.ve';
  return QRCode.toDataURL(safeTarget, {
    width: 320,
    margin: 1,
    color: { dark: '#0D0B10', light: '#F7F2EA' },
  });
}

function getGoogleFontsHead(primaryFont: string, secondaryFont: string): string {
  const p = encodeURIComponent(primaryFont || 'Playfair Display');
  const s = encodeURIComponent(secondaryFont || 'Montserrat');
  return `
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=${p}:ital,wght@0,600;0,700;1,400&family=${s}:wght@400;500;600;700&display=swap" rel="stylesheet">
  `;
}

function openPrintHtmlWindow(html: string, docTitle: string): void {
  const win = window.open('', '_blank');
  if (!win) {
    throw new Error('Tu navegador bloqueó la ventana emergente. Permite ventanas emergentes para FUTURA e intenta nuevamente.');
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.document.title = docTitle;
  setTimeout(() => {
    try {
      win.focus();
      win.print();
    } catch {
      // User can trigger Ctrl+P manually if print dialog was dismissed
    }
  }, 650);
}

// ── 1. EXPORTAR POWERPOINT EDITABLE (.PPTX) — 7 DIAPOSITIVAS 6x6 ─────────────────────
export async function downloadBrandPresentationPptx(input: BrandPackInput): Promise<void> {
  const slidesData = buildSlidesBullets(input);
  const theme = buildThemeColors(input.palette);
  const C = {
    obsidian: cleanHex(theme.bg, '0D0B10'),
    card: cleanHex(theme.card, '16121C'),
    gold: cleanHex(theme.accent, 'D4AF37'),
    burgundy: cleanHex(theme.secondary, '6B0F2B'),
    ivory: 'F7F2EA',
    rose: cleanHex(theme.rose, 'C99E9A'),
    muted: 'B8B0A6',
  };

  const logoDataUri = await toSafeDataUri(input.logoUrl);
  const sampleDataUri = await toSafeDataUri(input.productPhotoUrl || input.logoUrl);

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = `${input.brandName} · FUTURA Hub`;
  pptx.title = `${input.brandName} — Presentación Ejecutiva (7 Diapositivas 6x6)`;

  const decorateBase = (slide: PptxGenJS.Slide, pageNum: number, sectionTag: string, titleText: string) => {
    slide.background = { color: C.obsidian };
    slide.addShape(pptx.ShapeType.rect, {
      x: 0.28,
      y: 0.24,
      w: 9.44,
      h: 5.14,
      fill: { color: C.obsidian, transparency: 100 },
      line: { color: C.gold, width: 1, transparency: 55 },
    });
    slide.addShape(pptx.ShapeType.rect, {
      x: 0.28,
      y: 0.24,
      w: 0.08,
      h: 5.14,
      fill: { color: C.burgundy },
      line: { color: C.burgundy },
    });

    if (pageNum > 1) {
      slide.addText(sectionTag.toUpperCase(), {
        x: 0.56,
        y: 0.38,
        w: 7.5,
        h: 0.24,
        fontFace: input.secondaryFont || 'Montserrat',
        fontSize: 9.5,
        bold: true,
        color: C.rose,
        charSpacing: 3,
      });
      slide.addText(titleText, {
        x: 0.56,
        y: 0.62,
        w: 8.8,
        h: 0.5,
        fontFace: input.primaryFont || 'Georgia',
        fontSize: 24,
        bold: true,
        color: C.gold,
      });
      slide.addShape(pptx.ShapeType.line, {
        x: 0.56,
        y: 1.18,
        w: 8.88,
        h: 0,
        line: { color: C.gold, width: 0.75, transparency: 60 },
      });
    }

    slide.addText(`${input.brandName.toUpperCase()} · ${input.tagline}`, {
      x: 0.56,
      y: 5.04,
      w: 7.4,
      h: 0.24,
      fontFace: input.secondaryFont || 'Montserrat',
      fontSize: 8.5,
      color: C.muted,
    });
    slide.addText(`${pageNum} / 7`, {
      x: 8.54,
      y: 5.04,
      w: 0.9,
      h: 0.24,
      align: 'right',
      fontFace: input.secondaryFont || 'Montserrat',
      fontSize: 9,
      bold: true,
      color: C.gold,
    });
  };

  const addBullets = (
    slide: PptxGenJS.Slide,
    items: string[],
    opts: {
      x?: number;
      y?: number;
      w?: number;
      boxH?: number;
      stepY?: number;
      fontSize?: number;
      highlightFirst?: boolean;
    } = {},
  ) => {
    const x = opts.x ?? 0.56;
    const y = opts.y ?? 1.45;
    const w = opts.w ?? 5.6;
    const boxH = opts.boxH ?? 0.48;
    const stepY = opts.stepY ?? 0.57;
    const fontSize = opts.fontSize ?? 11.5;

    items.forEach((text, i) => {
      const cy = y + i * stepY;
      slide.addShape(pptx.ShapeType.rect, {
        x,
        y: cy,
        w,
        h: boxH,
        fill: { color: C.card },
        line: { color: C.gold, width: 0.6, transparency: 70 },
      });
      slide.addShape(pptx.ShapeType.ellipse, {
        x: x + 0.14,
        y: cy + (boxH - 0.09) / 2,
        w: 0.09,
        h: 0.09,
        fill: { color: C.gold },
        line: { color: C.gold },
      });
      slide.addText(text, {
        x: x + 0.34,
        y: cy + 0.02,
        w: w - 0.46,
        h: boxH - 0.04,
        fontFace: input.secondaryFont || 'Montserrat',
        fontSize,
        bold: i === 0 && Boolean(opts.highlightFirst),
        color: i === 0 && Boolean(opts.highlightFirst) ? C.gold : C.ivory,
        valign: 'middle',
        margin: 0,
      });
    });
  };

  // SLIDE 1
  {
    const s = pptx.addSlide();
    decorateBase(s, 1, '', '');
    if (logoDataUri) {
      s.addImage({ data: logoDataUri, x: 0.64, y: 0.86, w: 3.65, h: 3.65 });
    } else {
      s.addShape(pptx.ShapeType.rect, {
        x: 0.64,
        y: 0.86,
        w: 3.65,
        h: 3.65,
        fill: { color: C.card },
        line: { color: C.gold, width: 1.5 },
      });
      s.addText(input.brandName.slice(0, 2).toUpperCase(), {
        x: 0.64,
        y: 0.86,
        w: 3.65,
        h: 3.65,
        align: 'center',
        valign: 'middle',
        fontFace: input.primaryFont || 'Georgia',
        fontSize: 64,
        bold: true,
        color: C.gold,
      });
    }
    s.addText('MARKETING EMPRESARIAL', {
      x: 4.65,
      y: 0.86,
      w: 4.75,
      h: 0.26,
      fontFace: input.secondaryFont || 'Montserrat',
      fontSize: 10,
      bold: true,
      color: C.rose,
      charSpacing: 3,
    });
    s.addText(input.brandName.toUpperCase(), {
      x: 4.65,
      y: 1.14,
      w: 4.75,
      h: 0.56,
      fontFace: input.primaryFont || 'Georgia',
      fontSize: 28,
      bold: true,
      color: C.gold,
    });
    addBullets(s, slidesData[0].bullets, {
      x: 4.65,
      y: 1.88,
      w: 4.78,
      boxH: 0.48,
      stepY: 0.56,
      fontSize: 11.5,
      highlightFirst: true,
    });
  }

  // SLIDE 2: MISIÓN Y VISIÓN
  {
    const s = pptx.addSlide();
    decorateBase(s, 2, 'Propósito & Horizonte', 'Misión y Visión');
    s.addText('MISIÓN CORPORATIVA', {
      x: 0.58,
      y: 1.38,
      w: 4.2,
      h: 0.26,
      fontFace: input.secondaryFont || 'Montserrat',
      fontSize: 11,
      bold: true,
      color: C.gold,
      charSpacing: 2,
    });
    addBullets(s, slidesData[1].bullets.slice(0, 3), {
      x: 0.56,
      y: 1.72,
      w: 4.28,
      boxH: 0.68,
      stepY: 0.88,
      fontSize: 11.5,
    });
    s.addShape(pptx.ShapeType.rect, {
      x: 4.99,
      y: 1.44,
      w: 0.02,
      h: 3.25,
      fill: { color: C.burgundy },
      line: { color: C.burgundy },
    });
    s.addText('VISIÓN ESTRATÉGICA', {
      x: 5.18,
      y: 1.38,
      w: 4.2,
      h: 0.26,
      fontFace: input.secondaryFont || 'Montserrat',
      fontSize: 11,
      bold: true,
      color: C.gold,
      charSpacing: 2,
    });
    addBullets(s, slidesData[1].bullets.slice(3, 6), {
      x: 5.16,
      y: 1.72,
      w: 4.28,
      boxH: 0.68,
      stepY: 0.88,
      fontSize: 11.5,
    });
  }

  // SLIDE 3: OBJETIVOS
  {
    const s = pptx.addSlide();
    decorateBase(s, 3, 'Dirección Estratégica', 'Objetivos General y Específicos');
    s.addText('OBJETIVO GENERAL', {
      x: 0.56,
      y: 1.36,
      w: 4.2,
      h: 0.24,
      fontFace: input.secondaryFont || 'Montserrat',
      fontSize: 10.5,
      bold: true,
      color: C.rose,
      charSpacing: 2,
    });
    addBullets(s, [slidesData[2].bullets[0] || input.generalObjective], {
      x: 0.56,
      y: 1.64,
      w: 8.88,
      boxH: 0.54,
      stepY: 0.6,
      fontSize: 13,
      highlightFirst: true,
    });
    s.addText('OBJETIVOS ESPECÍFICOS', {
      x: 0.56,
      y: 2.34,
      w: 4.2,
      h: 0.24,
      fontFace: input.secondaryFont || 'Montserrat',
      fontSize: 10.5,
      bold: true,
      color: C.rose,
      charSpacing: 2,
    });
    const spec = slidesData[2].bullets.slice(1);
    spec.forEach((b, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = 0.56 + col * 4.52;
      const by = 2.66 + row * 0.86;
      addBullets(s, [b], { x: bx, y: by, w: 4.36, boxH: 0.68, stepY: 0.72, fontSize: 11.5 });
    });
  }

  // SLIDE 4: ORGANIGRAMA
  {
    const s = pptx.addSlide();
    decorateBase(s, 4, 'Estructura Organizacional', 'Organigrama del Equipo');
    const nodes = input.orgChart.slice(0, 6);
    const root = nodes[0] || { role: 'Dirección General y Marca', member: 'Líder de Equipo' };
    const subs = nodes.slice(1);

    s.addShape(pptx.ShapeType.rect, {
      x: 3.1,
      y: 1.46,
      w: 3.8,
      h: 0.76,
      fill: { color: C.burgundy },
      line: { color: C.gold, width: 1.3 },
    });
    s.addText(trimToMaxWords(root.role, 6), {
      x: 3.2,
      y: 1.5,
      w: 3.6,
      h: 0.42,
      align: 'center',
      valign: 'middle',
      fontFace: input.primaryFont || 'Georgia',
      fontSize: 13,
      bold: true,
      color: C.ivory,
    });
    s.addText(root.member || 'Líder de Marca', {
      x: 3.2,
      y: 1.94,
      w: 3.6,
      h: 0.22,
      align: 'center',
      fontFace: input.secondaryFont || 'Montserrat',
      fontSize: 9,
      color: C.gold,
    });

    if (subs.length > 0) {
      s.addShape(pptx.ShapeType.line, {
        x: 5.0,
        y: 2.22,
        w: 0,
        h: 0.36,
        line: { color: C.gold, width: 1 },
      });
      s.addShape(pptx.ShapeType.line, {
        x: 1.3,
        y: 2.58,
        w: 7.4,
        h: 0,
        line: { color: C.gold, width: 1 },
      });
      const count = subs.length;
      const gap = 0.14;
      const totalW = 8.88;
      const cardW = (totalW - gap * (count - 1)) / count;
      subs.forEach((node, idx) => {
        const cx = 0.56 + idx * (cardW + gap);
        s.addShape(pptx.ShapeType.line, {
          x: cx + cardW / 2,
          y: 2.58,
          w: 0,
          h: 0.24,
          line: { color: C.gold, width: 1 },
        });
        s.addShape(pptx.ShapeType.rect, {
          x: cx,
          y: 2.82,
          w: cardW,
          h: 1.88,
          fill: { color: C.card },
          line: { color: C.gold, width: 0.8, transparency: 40 },
        });
        s.addText(trimToMaxWords(node.role, 6), {
          x: cx + 0.08,
          y: 3.0,
          w: cardW - 0.16,
          h: 1.0,
          align: 'center',
          valign: 'middle',
          fontFace: input.secondaryFont || 'Montserrat',
          fontSize: 11,
          bold: true,
          color: C.ivory,
        });
        s.addText(node.member || `Área 0${idx + 2}`, {
          x: cx + 0.08,
          y: 4.18,
          w: cardW - 0.16,
          h: 0.32,
          align: 'center',
          fontFace: input.secondaryFont || 'Montserrat',
          fontSize: 8.5,
          color: C.rose,
        });
      });
    }
  }

  // SLIDE 5: LOGO, TIPOGRAFÍA Y PALETA
  {
    const s = pptx.addSlide();
    decorateBase(s, 5, 'Identidad Visual', 'Logo, Tipografía y Paleta');
    if (logoDataUri) {
      s.addImage({ data: logoDataUri, x: 0.56, y: 1.44, w: 2.4, h: 2.4 });
    }
    addBullets(s, slidesData[4].bullets, {
      x: logoDataUri ? 3.2 : 0.56,
      y: 1.44,
      w: logoDataUri ? 6.24 : 8.88,
      boxH: 0.44,
      stepY: 0.52,
      fontSize: 10.5,
      highlightFirst: true,
    });
    const swatches = input.palette.slice(0, 5);
    const swGap = 0.14;
    const swW = (2.4 - swGap * Math.max(0, swatches.length - 1)) / Math.max(1, swatches.length);
    swatches.forEach((p, idx) => {
      s.addShape(pptx.ShapeType.rect, {
        x: 0.56 + idx * (swW + swGap),
        y: 4.02,
        w: swW,
        h: 0.42,
        fill: { color: cleanHex(p.hex, 'D4AF37') },
        line: { color: C.gold, width: 0.5 },
      });
    });
  }

  // SLIDE 6: IMAGEN Y MARKETING MIX
  {
    const s = pptx.addSlide();
    decorateBase(s, 6, 'Estrategia Comercial', 'Imagen y Marketing Mix');
    addBullets(s, slidesData[5].bullets, {
      x: 0.56,
      y: 1.44,
      w: sampleDataUri ? 5.95 : 8.88,
      boxH: 0.48,
      stepY: 0.57,
      fontSize: 11.2,
    });
    if (sampleDataUri) {
      s.addImage({ data: sampleDataUri, x: 6.72, y: 1.44, w: 2.72, h: 3.38 });
    }
  }

  // SLIDE 7: MUESTRA, POP Y CIERRE
  {
    const s = pptx.addSlide();
    decorateBase(s, 7, 'Experiencia del Jurado', 'Muestra Física, Material POP y Cierre');
    if (sampleDataUri) {
      s.addImage({ data: sampleDataUri, x: 0.56, y: 1.44, w: 2.72, h: 3.38 });
    }
    addBullets(s, slidesData[6].bullets, {
      x: sampleDataUri ? 3.5 : 0.56,
      y: 1.48,
      w: sampleDataUri ? 5.94 : 8.88,
      boxH: 0.52,
      stepY: 0.64,
      fontSize: 11.5,
      highlightFirst: true,
    });
  }

  const slug = input.brandName.replace(/[^a-zA-Z0-9_-]/g, '_');
  await pptx.writeFile({ fileName: `${slug}_Presentacion_7Slides_6x6.pptx` });
}

// ── 2. PRESENTACIÓN PDF / IMPRESIÓN (7 DIAPOSITIVAS 16:9 REGLA 6x6) ───────────────────
export async function openBrandPresentationPdf(input: BrandPackInput): Promise<void> {
  const slidesData = buildSlidesBullets(input);
  const theme = buildThemeColors(input.palette);
  const logoImg = input.logoUrl || '';
  const sampleImg = input.productPhotoUrl || input.logoUrl || '';
  const root = input.orgChart[0] || { role: 'Dirección General', member: 'Líder de Equipo' };
  const subs = input.orgChart.slice(1, 6);

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  ${getGoogleFontsHead(input.primaryFont, input.secondaryFont)}
  <style>
    @page { size: 13.333in 7.5in; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: ${theme.bg}; color: ${theme.ivory}; font-family: '${input.secondaryFont}', sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .slide {
      width: 13.333in; height: 7.5in; page-break-after: always; position: relative; overflow: hidden;
      background: radial-gradient(circle at 82% 22%, rgba(107,15,43,0.34), transparent 52%), ${theme.bg};
      padding: 0.48in 0.72in; display: flex; flex-direction: column; justify-content: space-between;
    }
    .slide:last-child { page-break-after: auto; }
    .frame { position: absolute; inset: 0.24in; border: 1px solid ${theme.accent}66; pointer-events: none; }
    .frame::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 6px; background: ${theme.secondary}; }
    .tag { font-size: 11px; font-weight: 700; letter-spacing: 3.5px; color: ${theme.rose}; text-transform: uppercase; margin-bottom: 4px; }
    h1, h2 { font-family: '${input.primaryFont}', Georgia, serif; color: ${theme.accent}; font-weight: 700; }
    h1 { font-size: 40px; line-height: 1.08; }
    h2 { font-size: 32px; padding-bottom: 10px; border-bottom: 1px solid ${theme.accent}55; }
    .content { flex: 1; display: flex; gap: 34px; align-items: center; padding: 12px 0; min-height: 0; }
    .bullets { list-style: none; display: flex; flex-direction: column; gap: 10px; width: 100%; }
    .bullets li {
      background: ${theme.card}; border: 1px solid ${theme.accent}44; border-left: 4px solid ${theme.accent};
      padding: 11px 16px; font-size: 16px; line-height: 1.3; font-weight: 500; color: ${theme.ivory}; border-radius: 4px;
      display: flex; align-items: center; gap: 12px; min-height: 44px;
    }
    .bullets li::before { content: "◆"; color: ${theme.accent}; font-size: 11px; flex-shrink: 0; }
    .bullets li.gold { color: ${theme.accent}; font-weight: 700; }
    .footer { display: flex; justify-content: space-between; font-size: 11.5px; color: ${theme.muted}; letter-spacing: 1px; z-index: 2; }
    .footer .pg { color: ${theme.accent}; font-weight: 700; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; width: 100%; }
    .col-title { font-size: 12.5px; letter-spacing: 3px; color: ${theme.accent}; font-weight: 700; margin-bottom: 10px; text-transform: uppercase; }
    .org-wrap { width: 100%; display: flex; flex-direction: column; align-items: center; gap: 24px; }
    .org-root { background: ${theme.secondary}; border: 2px solid ${theme.accent}; padding: 16px 36px; text-align: center; border-radius: 6px; }
    .org-root .role { font-family: '${input.primaryFont}', serif; font-size: 20px; color: ${theme.ivory}; font-weight: 700; }
    .org-root .member { font-size: 11.5px; color: ${theme.accent}; margin-top: 4px; letter-spacing: 1px; }
    .org-grid { display: grid; grid-template-columns: repeat(${Math.max(1, subs.length)}, 1fr); gap: 14px; width: 100%; border-top: 2px solid ${theme.accent}; padding-top: 20px; }
    .org-node { background: ${theme.card}; border: 1px solid ${theme.accent}70; padding: 14px 12px; text-align: center; border-radius: 6px; display: flex; flex-direction: column; justify-content: space-between; min-height: 158px; }
    .org-node .role { font-size: 14px; font-weight: 600; color: ${theme.ivory}; line-height: 1.35; }
    .org-node .member { font-size: 11px; color: ${theme.rose}; border-top: 1px solid rgba(255,255,255,0.12); padding-top: 8px; }
    .swatches { display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 0; }
    .sw-row { display: flex; align-items: center; gap: 10px; background: ${theme.card}; padding: 7px 12px; border: 1px solid ${theme.accent}38; border-radius: 4px; font-size: 12.5px; white-space: nowrap; }
    .sw-box { width: 32px; height: 22px; border: 1px solid ${theme.accent}; border-radius: 3px; flex-shrink: 0; }
    .img-card { border: 1px solid ${theme.accent}70; border-radius: 6px; overflow: hidden; }
  </style>
</head>
<body>
  <section class="slide">
    <div class="frame"></div>
    <div class="content">
      <div style="width:410px; height:410px; border:1px solid ${theme.accent}88; border-radius:6px; overflow:hidden; flex-shrink:0; display:flex; align-items:center; justify-content:center; background:${theme.card};">
        ${logoImg ? `<img src="${escapeHtml(logoImg)}" style="width:100%; height:100%; object-fit:cover;" />` : `<div style="font-family:'${input.primaryFont}',serif; font-size:88px; color:${theme.accent};">${escapeHtml(input.brandName.slice(0, 2).toUpperCase())}</div>`}
      </div>
      <div style="flex:1; min-width:0;">
        <div class="tag">Proyecto Final · Marketing Empresarial</div>
        <h1 style="margin-bottom:20px;">${escapeHtml(input.brandName.toUpperCase())}</h1>
        <ul class="bullets">${slidesData[0].bullets.map((b, i) => `<li class="${i === 0 ? 'gold' : ''}">${escapeHtml(b)}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="footer"><span>${escapeHtml(input.brandName.toUpperCase())} · ${escapeHtml(input.tagline)}</span><span class="pg">1 / 7</span></div>
  </section>

  <section class="slide">
    <div class="frame"></div>
    <div><div class="tag">Propósito & Horizonte</div><h2>Misión y Visión</h2></div>
    <div class="content">
      <div class="two-col">
        <div><div class="col-title">Misión Corporativa</div><ul class="bullets">${slidesData[1].bullets.slice(0, 3).map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul></div>
        <div><div class="col-title">Visión Estratégica</div><ul class="bullets">${slidesData[1].bullets.slice(3, 6).map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul></div>
      </div>
    </div>
    <div class="footer"><span>${escapeHtml(input.brandName.toUpperCase())} · ${escapeHtml(input.tagline)}</span><span class="pg">2 / 7</span></div>
  </section>

  <section class="slide">
    <div class="frame"></div>
    <div><div class="tag">Dirección Estratégica</div><h2>Objetivos General y Específicos</h2></div>
    <div class="content" style="flex-direction:column; align-items:stretch; justify-content:center; gap:20px;">
      <div><div class="col-title">Objetivo General</div><ul class="bullets"><li class="gold">${escapeHtml(slidesData[2].bullets[0] || '')}</li></ul></div>
      <div><div class="col-title">Objetivos Específicos</div><div class="two-col" style="gap:14px;">
        ${slidesData[2].bullets.slice(1).map((b) => `<ul class="bullets"><li>${escapeHtml(b)}</li></ul>`).join('')}
      </div></div>
    </div>
    <div class="footer"><span>${escapeHtml(input.brandName.toUpperCase())} · ${escapeHtml(input.tagline)}</span><span class="pg">3 / 7</span></div>
  </section>

  <section class="slide">
    <div class="frame"></div>
    <div><div class="tag">Estructura Organizacional</div><h2>Organigrama del Equipo</h2></div>
    <div class="content">
      <div class="org-wrap">
        <div class="org-root"><div class="role">${escapeHtml(trimToMaxWords(root.role, 6))}</div><div class="member">${escapeHtml(root.member || 'Dirección')}</div></div>
        ${subs.length > 0 ? `<div class="org-grid">${subs.map((n, idx) => `<div class="org-node"><div class="role">${escapeHtml(trimToMaxWords(n.role, 6))}</div><div class="member">${escapeHtml(n.member || `Área 0${idx + 2}`)}</div></div>`).join('')}</div>` : ''}
      </div>
    </div>
    <div class="footer"><span>${escapeHtml(input.brandName.toUpperCase())} · ${escapeHtml(input.tagline)}</span><span class="pg">4 / 7</span></div>
  </section>

  <section class="slide">
    <div class="frame"></div>
    <div><div class="tag">Identidad Visual</div><h2>Logo, Tipografía y Paleta</h2></div>
    <div class="content">
      <div style="width:280px; display:flex; flex-direction:column; gap:12px; flex-shrink:0;">
        <div class="img-card" style="width:280px; height:280px; display:flex; align-items:center; justify-content:center; background:${theme.card};">
          ${logoImg ? `<img src="${escapeHtml(logoImg)}" style="width:100%; height:100%; object-fit:cover;" />` : `<div style="font-family:'${input.primaryFont}',serif; font-size:64px; color:${theme.accent};">${escapeHtml(input.brandName.slice(0, 2).toUpperCase())}</div>`}
        </div>
        <div class="swatches">
          ${input.palette.slice(0, 3).map((p) => `<div class="sw-row"><div class="sw-box" style="background:${escapeHtml(p.hex)};"></div><span>${escapeHtml(p.name)} · ${escapeHtml(p.hex.toUpperCase())}</span></div>`).join('')}
        </div>
      </div>
      <div style="flex:1; min-width:0;">
        <ul class="bullets">${slidesData[4].bullets.map((b, i) => `<li class="${i === 0 ? 'gold' : ''}">${escapeHtml(b)}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="footer"><span>${escapeHtml(input.brandName.toUpperCase())} · ${escapeHtml(input.tagline)}</span><span class="pg">5 / 7</span></div>
  </section>

  <section class="slide">
    <div class="frame"></div>
    <div><div class="tag">Estrategia Comercial</div><h2>Imagen y Marketing Mix</h2></div>
    <div class="content">
      <div style="flex:1.25; min-width:0;">
        <ul class="bullets">${slidesData[5].bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
      </div>
      ${sampleImg ? `<div class="img-card" style="width:300px; height:380px; flex-shrink:0;"><img src="${escapeHtml(sampleImg)}" style="width:100%; height:100%; object-fit:cover;" /></div>` : ''}
    </div>
    <div class="footer"><span>${escapeHtml(input.brandName.toUpperCase())} · ${escapeHtml(input.tagline)}</span><span class="pg">6 / 7</span></div>
  </section>

  <section class="slide">
    <div class="frame"></div>
    <div><div class="tag">Experiencia del Jurado</div><h2>Muestra Física, Material POP y Cierre</h2></div>
    <div class="content">
      ${sampleImg ? `<div class="img-card" style="width:300px; height:380px; flex-shrink:0;"><img src="${escapeHtml(sampleImg)}" style="width:100%; height:100%; object-fit:cover;" /></div>` : ''}
      <div style="flex:1.25; min-width:0;">
        <ul class="bullets">${slidesData[6].bullets.map((b, i) => `<li class="${i === slidesData[6].bullets.length - 1 ? 'gold' : ''}">${escapeHtml(b)}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="footer"><span>${escapeHtml(input.brandName.toUpperCase())} · ${escapeHtml(input.tagline)}</span><span class="pg">7 / 7</span></div>
  </section>
</body>
</html>`;
  openPrintHtmlWindow(html, `${input.brandName} — Presentación 7 Diapositivas 6x6`);
}

// ── 3. MANUAL DE IDENTIDAD VISUAL 1-PÁGINA (LOGO OFICIAL ÚNICO + ZERO PILL OVERFLOW) ─
export async function openIdentityManualPdf(input: BrandPackInput): Promise<void> {
  const theme = buildThemeColors(input.palette);
  const logoImg = input.logoUrl || '';
  const swatches = input.palette.slice(0, 5);

  const html = `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" />${getGoogleFontsHead(input.primaryFont, input.secondaryFont)}
<style>
  @page { size: letter portrait; margin: 0; }
  * { box-sizing: border-box; margin:0; padding:0; }
  body { width:8.5in; height:11in; overflow:hidden; background:${theme.bg}; color:${theme.ivory}; font-family:'${input.secondaryFont}',sans-serif; padding:0.46in 0.55in; display:flex; flex-direction:column; justify-content:space-between; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .card { border:1px solid ${theme.accent}70; padding:20px 24px; background:#141019; border-radius:4px; }
  h1, h2 { font-family:'${input.primaryFont}',serif; color:${theme.accent}; }
  .hero-grid { display:grid; grid-template-columns:270px 1fr; gap:24px; align-items:center; }
  .spec-pill { background:${theme.bg}; border:1px solid ${theme.accent}48; border-left:3px solid ${theme.accent}; padding:9px 14px; font-size:11.5px; line-height:1.38; border-radius:3px; }
  .sw-grid { display:grid; grid-template-columns:repeat(${Math.max(1, swatches.length)},1fr); gap:10px; margin-top:12px; }
  .sw { background:${theme.bg}; border:1px solid ${theme.accent}48; padding:8px; text-align:center; border-radius:3px; }
  .sw-color { height:44px; margin-bottom:7px; border:1px solid rgba(255,255,255,0.18); }
  .sw-name { font-size:10px; font-weight:700; color:${theme.ivory}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .sw-hex { font-size:9.5px; color:${theme.rose}; margin-top:2px; font-family:monospace; }
  .sw-sub { font-size:8px; color:${theme.muted}; margin-top:2px; font-family:monospace; }
  .type-grid { display:grid; grid-template-columns:1fr 1fr; gap:22px; }
</style></head>
<body>
  <div style="text-align:center;">
    <div style="font-size:10.5px; letter-spacing:4px; color:${theme.rose}; font-weight:700;">SISTEMA DE IDENTIDAD VISUAL OFICIAL</div>
    <h1 style="font-size:33px; margin-top:4px;">${escapeHtml(input.brandName.toUpperCase())}</h1>
    <div style="font-family:'${input.primaryFont}',serif; font-style:italic; color:${theme.rose}; font-size:15px; margin-top:2px;">${escapeHtml(input.tagline)}</div>
  </div>

  <div class="card hero-grid">
    <div style="border:1px solid ${theme.accent}80; border-radius:4px; overflow:hidden; background:${theme.bg}; width:270px; height:270px; display:flex; align-items:center; justify-content:center;">
      ${logoImg ? `<img src="${escapeHtml(logoImg)}" style="display:block; width:100%; height:100%; object-fit:cover;" />` : `<div style="font-family:'${input.primaryFont}',serif; font-size:74px; color:${theme.accent};">${escapeHtml(input.brandName.slice(0, 2).toUpperCase())}</div>`}
    </div>
    <div style="display:flex; flex-direction:column; gap:10px;">
      <div style="font-size:11px; letter-spacing:2.5px; color:${theme.accent}; font-weight:700;">LOGOTIPO MAESTRO Y NORMAS DE USO</div>
      <div class="spec-pill"><strong style="color:${theme.accent};">Identidad Única:</strong> Logotipo maestro oficial de ${escapeHtml(input.brandName)}, diseñado para el nicho de ${escapeHtml(input.niche)}.</div>
      <div class="spec-pill"><strong style="color:${theme.accent};">Uso Correcto:</strong> Respetar siempre este emblema oficial sobre fondo oscuro o en sello de alto contraste, sin deformar sus proporciones.</div>
      <div class="spec-pill"><strong style="color:${theme.accent};">Audiencia Objetivo:</strong> ${escapeHtml(input.audience || 'Público estratégico de alto valor y fidelidad de marca.')}</div>
    </div>
  </div>

  <div class="card">
    <h2 style="font-size:19px;">Paleta Cromática Oficial (HEX · RGB · CMYK)</h2>
    <div class="sw-grid">
      ${swatches
        .map(
          (p) => `
        <div class="sw">
          <div class="sw-color" style="background:${escapeHtml(p.hex)};"></div>
          <div class="sw-name">${escapeHtml(p.name)}</div>
          <div class="sw-hex">${escapeHtml(p.hex.toUpperCase())}</div>
          <div class="sw-sub">${escapeHtml(hexToRgbStr(p.hex))}</div>
          <div class="sw-sub">${escapeHtml(hexToCmykStr(p.hex))}</div>
        </div>`,
        )
        .join('')}
    </div>
  </div>

  <div class="card type-grid">
    <div>
      <div style="font-size:10px; color:${theme.rose}; letter-spacing:2px; font-weight:700;">TIPOGRAFÍA PRIMARIA (DISPLAY)</div>
      <div style="font-family:'${input.primaryFont}',serif; font-size:24px; color:${theme.accent}; margin:5px 0;">${escapeHtml(input.primaryFont)}</div>
      <div style="font-size:11.5px; color:${theme.muted}; line-height:1.4;">Titulares editoriales, nombre de marca y portadas principales.</div>
    </div>
    <div>
      <div style="font-size:10px; color:${theme.rose}; letter-spacing:2px; font-weight:700;">TIPOGRAFÍA SECUNDARIA (CUERPO)</div>
      <div style="font-family:'${input.secondaryFont}',sans-serif; font-size:22px; font-weight:600; color:${theme.ivory}; margin:5px 0;">${escapeHtml(input.secondaryFont)}</div>
      <div style="font-size:11.5px; color:${theme.muted}; line-height:1.4;">Viñetas 6×6, descripciones comerciales, folletos y material digital.</div>
    </div>
  </div>

  <div style="text-align:center; font-size:10px; color:${theme.muted}; letter-spacing:1.5px;">
    MANUAL DE IDENTIDAD VISUAL · ${escapeHtml(input.brandName.toUpperCase())} · GENERADO EN FUTURA HUB
  </div>
</body>
</html>`;
  openPrintHtmlWindow(html, `${input.brandName} — Manual de Identidad Visual`);
}

// ── 4. MATERIAL POP: FOLLETO DÍPTICO CON QR ──────────────────────────────────────────
export async function openDiptychBrochurePdf(input: BrandPackInput): Promise<void> {
  const theme = buildThemeColors(input.palette);
  const qrDataUri = await generateQrDataUri(input.qrTargetUrl);
  const logoImg = input.logoUrl || '';
  const sampleImg = input.productPhotoUrl || input.logoUrl || '';
  const highlights = input.brochureHighlights.slice(0, 4);

  const html = `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" />${getGoogleFontsHead(input.primaryFont, input.secondaryFont)}
<style>
  @page { size: letter landscape; margin: 0; }
  * { box-sizing:border-box; margin:0; padding:0; }
  body { background:${theme.bg}; color:${theme.ivory}; font-family:'${input.secondaryFont}',sans-serif; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .sheet { width:11in; height:8.5in; page-break-after:always; display:grid; grid-template-columns:1fr 1fr; }
  .sheet:last-child { page-break-after:auto; }
  .panel { padding:0.55in; border:1px solid ${theme.accent}40; display:flex; flex-direction:column; justify-content:space-between; position:relative; }
  .panel-left { border-right: 1px dashed ${theme.accent}70; }
  h1, h2 { font-family:'${input.primaryFont}',serif; color:${theme.accent}; }
  .box { background:#16121C; border:1px solid ${theme.accent}48; border-left:3px solid ${theme.accent}; padding:14px 16px; border-radius:4px; }
</style></head>
<body>
  <section class="sheet">
    <div class="panel panel-left" style="align-items:center; justify-content:center; text-align:center; gap:20px;">
      <div style="font-size:10px; letter-spacing:3.5px; color:${theme.rose}; font-weight:700;">CONTRAPORTADA · CATÁLOGO DIGITAL</div>
      <div style="background:#F7F2EA; padding:14px; border-radius:8px; border:2px solid ${theme.accent};">
        <img src="${qrDataUri}" style="width:170px; height:170px; display:block;" />
      </div>
      <div>
        <h2 style="font-size:22px;">Escanea y Conecta</h2>
        <p style="font-size:12.5px; color:${theme.muted}; margin-top:6px; line-height:1.5;">Accede directo a nuestra atención<br/>personalizada y catálogo oficial.</p>
      </div>
      <div style="font-size:11px; color:${theme.accent}; letter-spacing:1.5px;">${escapeHtml(input.brandName.toUpperCase())} · ${escapeHtml(input.tagline)}</div>
    </div>
    <div class="panel" style="align-items:center; justify-content:center; text-align:center; background:radial-gradient(circle at center, rgba(107,15,43,0.35), ${theme.bg} 70%);">
      <div style="font-size:10.5px; letter-spacing:4px; color:${theme.rose}; font-weight:700; margin-bottom:18px;">PORTADA OFICIAL</div>
      ${logoImg ? `<img src="${escapeHtml(logoImg)}" style="width:270px; height:270px; object-fit:cover; border:1px solid ${theme.accent}88; border-radius:6px;" />` : ''}
      <h1 style="font-size:34px; margin-top:20px;">${escapeHtml(input.brandName.toUpperCase())}</h1>
      <div style="font-family:'${input.primaryFont}',serif; font-style:italic; font-size:17px; color:${theme.rose}; margin-top:6px;">${escapeHtml(input.tagline)}</div>
    </div>
  </section>

  <section class="sheet">
    <div class="panel panel-left" style="gap:16px;">
      <div>
        <div style="font-size:10px; letter-spacing:3px; color:${theme.rose}; font-weight:700;">IDENTIDAD & PROPUESTA</div>
        <h2 style="font-size:28px; margin-top:4px;">Pilares de Valor</h2>
      </div>
      <div style="display:flex; flex-direction:column; gap:12px;">
        ${highlights.map((h, i) => `<div class="box"><strong style="color:${theme.accent};">0${i + 1}.</strong> <span style="font-size:12.5px;">${escapeHtml(h)}</span></div>`).join('')}
      </div>
      <div style="font-size:11px; color:${theme.muted};">Presentado en ${escapeHtml(input.niche)}.</div>
    </div>
    <div class="panel" style="gap:16px;">
      <div>
        <div style="font-size:10px; letter-spacing:3px; color:${theme.rose}; font-weight:700;">MUESTRA & EXPERIENCIA</div>
        <h2 style="font-size:28px; margin-top:4px;">Nuestro Producto</h2>
      </div>
      ${sampleImg ? `<div style="border:1px solid ${theme.accent}80; border-radius:6px; overflow:hidden; height:320px;"><img src="${escapeHtml(sampleImg)}" style="width:100%; height:100%; object-fit:cover;" /></div>` : ''}
      <div class="box">
        <div style="font-size:12px; font-weight:700; color:${theme.accent};">¿Por qué elegir ${escapeHtml(input.brandName)}?</div>
        <div style="font-size:11.5px; color:${theme.ivory}; margin-top:4px;">${escapeHtml(input.missionPoints[0] || input.generalObjective)}</div>
      </div>
    </div>
  </section>
</body>
</html>`;
  openPrintHtmlWindow(html, `${input.brandName} — Folleto Díptico Imprimible`);
}

// ── 5. MATERIAL POP: VOLANTE PROMOCIONAL CON QR ─────────────────────────────────────
export async function openPromotionalFlyerPdf(input: BrandPackInput): Promise<void> {
  const theme = buildThemeColors(input.palette);
  const qrDataUri = await generateQrDataUri(input.qrTargetUrl);
  const logoImg = input.logoUrl || '';
  const sampleImg = input.productPhotoUrl || input.logoUrl || '';

  const html = `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" />${getGoogleFontsHead(input.primaryFont, input.secondaryFont)}
<style>
  @page { size: letter portrait; margin: 0; }
  * { box-sizing:border-box; margin:0; padding:0; }
  body { width:8.5in; height:11in; overflow:hidden; background:${theme.bg}; color:${theme.ivory}; font-family:'${input.secondaryFont}',sans-serif; padding:0.45in; display:flex; flex-direction:column; justify-content:space-between; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .frame { border:1.5px solid ${theme.accent}88; height:100%; padding:28px; display:flex; flex-direction:column; justify-content:space-between; background:radial-gradient(circle at top right, rgba(107,15,43,0.38), ${theme.bg} 62%); }
  h1 { font-family:'${input.primaryFont}',serif; color:${theme.accent}; font-size:38px; line-height:1.05; }
  .pill { background:#16121C; border:1px solid ${theme.accent}48; border-left:3px solid ${theme.accent}; padding:10px 14px; font-size:12.5px; border-radius:4px; }
</style></head>
<body>
  <div class="frame">
    <div style="display:flex; justify-content:space-between; align-items:center; gap:18px;">
      <div>
        <div style="font-size:10.5px; letter-spacing:3.5px; color:${theme.rose}; font-weight:700;">VOLANTE PROMOCIONAL OFICIAL</div>
        <h1 style="margin-top:6px;">${escapeHtml(input.brandName.toUpperCase())}</h1>
        <div style="font-family:'${input.primaryFont}',serif; font-style:italic; font-size:17px; color:${theme.rose}; margin-top:4px;">${escapeHtml(input.tagline)}</div>
      </div>
      ${logoImg ? `<img src="${escapeHtml(logoImg)}" style="width:110px; height:110px; object-fit:cover; border:1px solid ${theme.accent}; border-radius:6px; flex-shrink:0;" />` : ''}
    </div>

    ${sampleImg ? `<div style="border:1px solid ${theme.accent}80; border-radius:6px; overflow:hidden; height:380px;"><img src="${escapeHtml(sampleImg)}" style="width:100%; height:100%; object-fit:cover;" /></div>` : ''}

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
      ${input.brochureHighlights.slice(0, 4).map((h) => `<div class="pill"><strong style="color:${theme.accent};">◆</strong> ${escapeHtml(h)}</div>`).join('')}
    </div>

    <div style="display:flex; align-items:center; justify-content:space-between; background:#16121C; border:1px solid ${theme.accent}70; padding:14px 18px; border-radius:6px;">
      <div>
        <div style="font-size:11px; letter-spacing:2px; color:${theme.accent}; font-weight:700;">SOLICITA TU MUESTRA O CATÁLOGO</div>
        <div style="font-size:13px; color:${theme.ivory}; margin-top:4px;">Escanea el código QR para conectar directamente.</div>
        <div style="font-size:10.5px; color:${theme.muted}; margin-top:4px;">${escapeHtml(input.qrTargetUrl)}</div>
      </div>
      <div style="background:#F7F2EA; padding:8px; border-radius:6px; border:1.5px solid ${theme.accent}; flex-shrink:0;">
        <img src="${qrDataUri}" style="width:100px; height:100px; display:block;" />
      </div>
    </div>
  </div>
</body>
</html>`;
  openPrintHtmlWindow(html, `${input.brandName} — Volante Promocional`);
}

// ── 6. PLANILLA DE 12 STICKERS CIRCULARES (SOLO LOGO OFICIAL ÚNICO) ──────────────────
export async function openStickerSheetPdf(input: BrandPackInput): Promise<void> {
  const theme = buildThemeColors(input.palette);
  const logoImg = input.logoUrl || '';

  const stickerHtml = Array.from({ length: 12 })
    .map(
      () => `
      <div class="sticker">
        <div class="ring">
          ${logoImg ? `<img src="${escapeHtml(logoImg)}" />` : `<div style="font-family:'${input.primaryFont}',serif; font-size:44px; color:${theme.accent}; font-weight:700;">${escapeHtml(input.brandName.slice(0, 2).toUpperCase())}</div>`}
        </div>
      </div>`,
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" />${getGoogleFontsHead(input.primaryFont, input.secondaryFont)}
<style>
  @page { size: letter portrait; margin: 0; }
  * { box-sizing:border-box; margin:0; padding:0; }
  body { width:8.5in; height:11in; background:#FFFFFF; padding:0.42in; font-family:'${input.secondaryFont}',sans-serif; display:flex; flex-direction:column; justify-content:space-between; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .head { text-align:center; border-bottom:1.5px solid ${theme.accent}; padding-bottom:8px; }
  .grid { display:grid; grid-template-columns:repeat(3,1fr); gap:0.24in; place-items:center; flex:1; padding:0.16in 0; }
  .sticker { width:2.18in; height:2.18in; border-radius:50%; border:1.5px dashed #B8B0A6; display:flex; align-items:center; justify-content:center; padding:5px; }
  .ring { width:100%; height:100%; border-radius:50%; border:2.5px solid ${theme.accent}; overflow:hidden; background:${theme.bg}; display:flex; align-items:center; justify-content:center; }
  .ring img { width:100%; height:100%; object-fit:cover; }
</style></head>
<body>
  <div class="head">
    <div style="font-size:10px; letter-spacing:3px; color:#6B0F2B; font-weight:700;">PLANILLA TROQUELADA DE STICKERS OFICIALES (12 UNIDADES)</div>
    <div style="font-family:'${input.primaryFont}',serif; font-size:18px; color:#0D0B10; font-weight:700; margin-top:2px;">${escapeHtml(input.brandName.toUpperCase())} — ${escapeHtml(input.tagline)}</div>
  </div>
  <div class="grid">${stickerHtml}</div>
  <div style="text-align:center; font-size:9.5px; color:#555;">Recorte circular por la línea punteada · Logotipo Oficial Único · Generado en FUTURA Hub</div>
</body>
</html>`;
  openPrintHtmlWindow(html, `${input.brandName} — Planilla 12 Stickers`);
}

// ── 7. DOSSIER ESCRITO + GUIÓN DE EXPOSICIÓN (.MD DESCARGABLE) ──────────────────────
export function downloadDossierAndScriptMd(input: BrandPackInput): void {
  const content = `# ${input.brandName.toUpperCase()} — Dossier Estratégico y Guión de Exposición
**Eslogan:** ${input.tagline}
**Nicho:** ${input.niche}
**Audiencia:** ${input.audience}
**Fecha de Presentación:** ${input.presentationDate}

---

## 1. Identidad Corporativa
### Misión
${input.missionPoints.map((m) => `- ${m}`).join('\n')}

### Visión
${input.visionPoints.map((v) => `- ${v}`).join('\n')}

---

## 2. Objetivos Estratégicos
- **Objetivo General:** ${input.generalObjective}
- **Objetivos Específicos:**
${input.specificObjectives.map((o, i) => `  ${i + 1}. ${o}`).join('\n')}

---

## 3. Organigrama del Equipo
${input.orgChart.map((n, i) => `${i === 0 ? '**Dirección:**' : '-'} ${n.role}${n.member ? ` (${n.member})` : ''}`).join('\n')}

---

## 4. Identidad Visual Oficial
- **Tipografía Primaria (Display):** ${input.primaryFont}
- **Tipografía Secundaria (Cuerpo):** ${input.secondaryFont}
- **Paleta Cromática:**
${input.palette.map((p) => `  - ${p.name}: \`${p.hex.toUpperCase()}\``).join('\n')}

---

## 5. Marketing Mix & Muestra
${input.marketingMixPoints.map((m) => `- ${m}`).join('\n')}

### Cierre y Entrega al Jurado
${input.sampleClosingPoints.map((s) => `- ${s}`).join('\n')}

---

## 6. Guión Sugerido de Exposición (Equipo · 7 Diapositivas 6×6)
1. **Diapositiva 1 (Portada):** "Buenas tardes jurado. Presentamos **${input.brandName}**, *${input.tagline}*."
2. **Diapositiva 2 (Misión y Visión):** Explicar el propósito actual y dónde proyectan la marca a mediano plazo.
3. **Diapositiva 3 (Objetivos):** Conectar el objetivo general con metas medibles de posicionamiento y recompra.
4. **Diapositiva 4 (Organigrama):** Cada integrante presenta brevemente su rol dentro de la estructura.
5. **Diapositiva 5 (Identidad Visual):** Mostrar el logotipo único, justificar la paleta y las tipografías elegidas.
6. **Diapositiva 6 (Imagen y Marketing Mix):** Explicar producto, precio, canal digital (QR/WhatsApp) y segmento.
7. **Diapositiva 7 (Muestra Física y Cierre):** Entregar la muestra física + folleto/volante/sticker al jurado y cerrar con el eslogan oficial.
`;

  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${input.brandName.replace(/[^a-zA-Z0-9_-]/g, '_')}_Dossier_y_Guion.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ── 8. CONSTRUCTOR DE PLANTILLA POR DEFECTO DESDE CUALQUIER MARCA DE FUTURA ──────────
export function buildDefaultBrandPackFromProject(
  project?: ProjectContext | null,
  ownerName?: string,
): BrandPackInput {
  const brandName = project?.name?.trim() || 'Mi Marca Emprendedora';
  const niche = (project as any)?.niche?.trim() || project?.description?.slice(0, 60) || 'Marca Comercial & Servicios';
  const derivedPalette = deriveNichePalette(brandName, niche);
  const projectColors: PaletteColorInput[] =
    project?.colors && project.colors.length >= 3
      ? project.colors.slice(0, 5).map((c, idx) => ({
          hex: c.hex,
          name: c.name,
          role: idx === 0 ? 'Primario' : idx === 1 ? 'Acento' : 'Soporte',
        }))
      : derivedPalette.map((c) => ({ hex: c.hex, name: c.name, role: c.role }));

  const firstLogo = project?.logos?.[0] || project?.logoVariations?.[0]?.imageUrl || '';
  const firstMockup =
    project?.savedMockups?.[0]?.imageUrl ||
    project?.savedFlyers?.[0]?.imageUrl ||
    firstLogo ||
    '';

  const contactPhone = (project as any)?.contactPhone?.replace(/\D/g, '') || '';
  const qrUrl = contactPhone
    ? `https://wa.me/${contactPhone.startsWith('58') ? contactPhone : `58${contactPhone.replace(/^0/, '')}`}?text=${encodeURIComponent(`Hola, quiero información sobre ${brandName}`)}`
    : project?.instagram
    ? `https://instagram.com/${project.instagram.replace('@', '')}`
    : 'https://futura.com.ve';

  return {
    brandName,
    tagline: project?.brandGuidelines?.tone
      ? trimToMaxWords(project.brandGuidelines.tone, 5)
      : 'Calidad e identidad que enamoran',
    niche,
    audience: 'Clientes de 20 a 45 años que valoran calidad, estética y atención cercana.',
    logoUrl: firstLogo,
    productPhotoUrl: firstMockup,
    qrTargetUrl: qrUrl,
    palette: projectColors,
    primaryFont: 'Playfair Display',
    secondaryFont: 'Montserrat',
    missionPoints: [
      `Ofrecer soluciones memorables en ${trimToMaxWords(niche, 2)}`,
      'Brindar experiencia cercana y de calidad',
      'Construir confianza real en cada entrega',
    ],
    visionPoints: [
      'Liderar nuestro segmento regional al 2028',
      'Consolidar comunidad fiel con alta recompra',
      'Escalar canales digitales con sello propio',
    ],
    generalObjective: `Posicionar ${trimToMaxWords(brandName, 2)} como marca referente`,
    specificObjectives: [
      'Validar identidad visual y branding oficial',
      'Entregar muestras reales de alto impacto',
      'Activar ventas directas vía código QR',
      'Fidelizar clientes con recompra constante',
    ],
    orgChart: [
      { role: 'Dirección General y Marca', member: ownerName || 'Líder de Proyecto' },
      { role: 'Diseño e Identidad Visual', member: 'Integrante 2' },
      { role: 'Producción y Calidad', member: 'Integrante 3' },
      { role: 'Marketing Digital y Redes', member: 'Integrante 4' },
      { role: 'Ventas y Experiencia Cliente', member: 'Integrante 5' },
      { role: 'Finanzas y Logística', member: 'Integrante 6' },
    ],
    marketingMixPoints: [
      'Imagen editorial coherente con identidad única',
      'Producto validado con muestra física real',
      'Precio competitivo acorde al valor percibido',
      'Plaza digital directa mediante WhatsApp Business',
      'Promoción con folleto, volante y QR',
      'Segmento enfocado en clientes de valor',
    ],
    sampleClosingPoints: [
      'Muestra física entregada al jurado evaluador',
      'Folleto díptico con propuesta de valor',
      'Volante promocional con código QR activo',
      'Stickers troquelados con logotipo oficial único',
      `${trimToMaxWords(brandName, 3)}: calidad que deja huella`,
    ],
    brochureHighlights: [
      'Identidad visual única, coherente y memorable.',
      'Producto o servicio validado con muestra física real.',
      'Atención personalizada y catálogo digital vía QR.',
      'Garantía de calidad y experiencia postventa.',
    ],
    presentationDate: '21 de noviembre de 2026',
  };
}
