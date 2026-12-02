/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * FUTURA Creative Suite - Motor de Prompt Ideal (Centralized Ideal Prompt Engine)
 * Módulo central único para la construcción de prompts consistentes en todas las piezas
 * (Flyers, Logotipos y Mockups 3D) en Web Ultra y WhatsApp Lite.
 */

export interface ColorHexEntry {
  color_hex: string;
  weight?: number;
}

export interface IdealPromptOptions {
  type: 'flyer' | 'logo' | 'mockup';
  brandName: string;
  niche?: string;
  headline?: string;
  visualSubject?: string;
  colorHexList?: string[]; // Lista de HEX e.g. ['#E11D48', '#0F172A', '#8B5CF6']
  headerHeightPercent?: number; // default 0.18
  reservedPosition?: 'top-left' | 'top-center' | 'top-right' | 'bottom-right' | 'auto';
  aspectRatio?: '1:1' | '4:5' | '3:4' | '9:16' | '16:9';
}

export interface BuiltIdealPromptResult {
  promptText: string;
  negativePrompt: string;
  colorPalette?: {
    members: ColorHexEntry[];
  };
  aspectRatio: string;
  model: string;
  magicPromptOption: 'OFF' | 'AUTO';
}

export const FIXED_NEGATIVE_PROMPT = 
  "texto adicional, etiquetas de código, marcas de agua, logos extra inventados, carteles secundarios, texto en la esquina superior izquierda, nombres de marca distintos al indicado, deformidades tipográficas, caracteres deformes, gibberish text, lorem ipsum, duplicate letters, blur, low quality artifacts, messy cluttered header";

/**
 * Función central unificada para armar el prompt de generación en toda la suite FUTURA.
 */
export function buildIdealPrompt(options: IdealPromptOptions): BuiltIdealPromptResult {
  const {
    type,
    brandName,
    niche = 'general commercial',
    headline,
    visualSubject,
    colorHexList = [],
    headerHeightPercent = 0.18,
    reservedPosition = 'top-left',
    aspectRatio = '3:4'
  } = options;

  let promptText = "";

  // 1. Mapeo de Aspect Ratio para Ideogram
  let ideogramAspect = "ASPECT_3_4";
  if (aspectRatio === '1:1') ideogramAspect = "ASPECT_1_1";
  else if (aspectRatio === '9:16') ideogramAspect = "ASPECT_9_16";
  else if (aspectRatio === '16:9') ideogramAspect = "ASPECT_16_9";
  else if (aspectRatio === '4:5' || aspectRatio === '3:4') ideogramAspect = "ASPECT_3_4";

  // 2. Construcción según tipo de pieza
  if (type === 'flyer') {
    // Zona reservada para el logo según posición y porcentaje
    const headerHeightInt = Math.round(headerHeightPercent * 100);
    let reservedAreaDirective = "";
    if (reservedPosition === 'top-left') {
      reservedAreaDirective = `The upper-left header area (${headerHeightInt}% height) is clean, solid or subtle gradient negative space completely free of any text, logos or intrusive elements, reserved for brand emblem overlay.`;
    } else if (reservedPosition === 'top-right') {
      reservedAreaDirective = `The upper-right header area (${headerHeightInt}% height) is clean, spacious negative space free of text or logos.`;
    } else {
      reservedAreaDirective = `The top ${headerHeightInt}% header zone is clean, smooth gradient negative space with zero letters, zero words, and zero floating symbols.`;
    }

    // Sujeto visual principal
    const subjectDesc = visualSubject 
      ? visualSubject.trim() 
      : `commercial scene representing ${niche} services with cinematic lighting and premium atmosphere`;

    // Titular único aislado entre comillas (Máximo 1)
    const cleanHeadline = headline ? headline.trim().toUpperCase() : "";
    const typographyDirective = cleanHeadline 
      ? `Near the bottom, featured bold commercial typography in crisp 3D styling reading "${cleanHeadline}".` 
      : "";

    promptText = `Masterclass commercial advertising poster for ${brandName}. ${subjectDesc}. ${reservedAreaDirective} ${typographyDirective} Professional studio depth of field, award-winning commercial layout, 8k crisp details, ultra-high resolution photography.`;
  } else if (type === 'logo') {
    promptText = `Minimalist 2D flat vector brand logo for "${brandName}". Modern iconic vector graphic symbol representing ${niche}. Centered composition on solid flat white background #FFFFFF, sharp crisp lines, 2D vector graphic design, Behance Dribbble modern branding standard.`;
  } else {
    // Mockup 3D
    const mockupObject = visualSubject || `premium luxury packaging and branded merchandise for ${brandName}`;
    promptText = `Hyper-realistic 3D commercial product mockup showcasing ${mockupObject}. Pristine architectural studio showcase stage, soft directional lighting, luxury commercial depth of field, 8k resolution.`;
  }

  // 3. Estructuración de Paleta de Color (parámetro nativo structured color_palette)
  let colorPaletteObject: { members: ColorHexEntry[] } | undefined = undefined;
  if (colorHexList && colorHexList.length > 0) {
    const validHexList = colorHexList
      .map(h => h.startsWith('#') ? h : `#${h}`)
      .filter(h => /^#[0-9A-Fa-f]{6}$/.test(h))
      .slice(0, 5); // Máximo 5 colores permitidos por la API

    if (validHexList.length > 0) {
      colorPaletteObject = {
        members: validHexList.map(hex => ({ color_hex: hex }))
      };
    }
  }

  return {
    promptText: promptText.replace(/\s+/g, ' ').trim(),
    negativePrompt: FIXED_NEGATIVE_PROMPT,
    colorPalette: colorPaletteObject,
    aspectRatio: ideogramAspect,
    model: "V_2_TURBO",
    magicPromptOption: "OFF"
  };
}
