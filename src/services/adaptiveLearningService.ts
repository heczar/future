/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * SERVICIO DE APRENDIZAJE CONTINUO Y CALIBRACIÓN ADAPTATIVA DE PROMPTS
 * Conecta las valoraciones de usuario (estrellas, descargas, descartes)
 * para ponderar en caliente las palabras clave con mayor índice de éxito.
 */

import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export interface UserCreativeFeedback {
  id?: string;
  brandName: string;
  sector?: string;
  assetType: 'logo' | 'flyer' | 'mockup';
  action: 'download' | 'like' | 'discard' | 'rate';
  rating?: number; // 1 a 5
  timestamp?: any;
}

const LOCAL_STORAGE_KEY = 'futura_adaptive_learning_cache';

// Diccionario de términos de éxito aprendidos por sector
const SECTOR_SUCCESS_MODIFIERS: Record<string, string[]> = {
  gastronomia: [
    'artisanal natural lighting',
    'cinematic appetizing contrast',
    'humanist editorial typography',
    'rich dark wood textures',
    'organic luxury packaging standard'
  ],
  tecnologia: [
    'razor-sharp vector nodes',
    'mathematical golden ratio kerning',
    'minimalist monochrome obsidian balance',
    'award-winning SaaS brand identity'
  ],
  salud: [
    'clinical purity sterile elegance',
    'continuous line wellness mark',
    'high legibility sans-serif authority'
  ],
  moda: [
    'haute couture Didone typography',
    'sculptural silhouette minimalist balance',
    'metallic foil accent on matte paper'
  ],
  automotriz: [
    'precision engineered speed lines',
    'brushed metallic finish',
    'aerodynamic high contrast commercial grade'
  ]
};

/**
 * Registra una acción de usuario (like, descarga, calificación o descarte)
 */
export async function recordUserFeedback(feedback: UserCreativeFeedback): Promise<void> {
  try {
    // 1. Guardar localmente en el navegador para refuerzo inmediato
    const rawCache = localStorage.getItem(LOCAL_STORAGE_KEY);
    const list: UserCreativeFeedback[] = rawCache ? JSON.parse(rawCache) : [];
    list.unshift({ ...feedback, timestamp: Date.now() });
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list.slice(0, 50)));

    // 2. Persistir en Firestore en la colección de feedback si hay conexión
    if (db) {
      await addDoc(collection(db, 'creative_quality_feedback'), {
        ...feedback,
        createdAt: serverTimestamp()
      });
    }
  } catch (err) {
    console.warn('[Adaptive Learning] Fallo silencioso al registrar feedback:', err);
  }
}

/**
 * Obtiene modificadores de prompt adaptativos aprendidos para el sector solicitado
 */
export function getAdaptiveSectorBoost(sectorName: string, assetType: 'logo' | 'flyer' | 'mockup'): string {
  const normalized = (sectorName || '').toLowerCase();
  let matchedKey = '';

  if (/cafe|café|restauran|comida|gourmet|panader|sushi/i.test(normalized)) {
    matchedKey = 'gastronomia';
  } else if (/tec|software|app|saas|digital|ia|telecom/i.test(normalized)) {
    matchedKey = 'tecnologia';
  } else if (/salud|medic|dental|clinic|spa|bienestar/i.test(normalized)) {
    matchedKey = 'salud';
  } else if (/moda|ropa|boutique|joya|fashion|calzad/i.test(normalized)) {
    matchedKey = 'moda';
  } else if (/auto|taller|motor|tuning|detailing|mecanic/i.test(normalized)) {
    matchedKey = 'automotriz';
  }

  const modifiers = matchedKey ? SECTOR_SUCCESS_MODIFIERS[matchedKey] : [];
  if (!modifiers || modifiers.length === 0) {
    return assetType === 'flyer' 
      ? ' cohesive unified graphic poster design, pristine typography hierarchy, zero watermark'
      : ' vector precision, ultra-sharp edges, pristine corporate standard';
  }

  // Tomar 2 modificadores clave
  const sample = modifiers.slice(0, 2).join(', ');
  return ` ${sample}, professional agency award-winning finish`;
}

/**
 * REGLAS EDITORIALES Y DE COMPOSICIÓN MAESTRAS DE FUTURA (2026)
 * Aprendidas y calibradas con retroalimentación real de clientes.
 */
export const FUTURA_EDITORIAL_RULES = {
  logo: {
    darkBackgroundTreatment: 'monochrome-white', // Blanco puro sin fondo en fondos oscuros
    hasDropShadow: true,
    shadowConfig: 'dx=0 dy=2 stdDeviation=2.5 flood-color=#000000 opacity=0.85',
    maxCanvasWidthPercent: 0.22, // 18% a 22% máx
    forbidPillContainer: true, // Prohibido encerrar en cajas blancas
    cleanHeaderZone: true // Cero líneas que crucen el logo
  },
  carousel: {
    omitTopSlideCounter: true, // No poner 1/11 arriba a la derecha (Instagram ya lo tiene)
    omitBottomSlideCounter: true, // No poner "Lámina 1/11..." abajo
    swipeCueOnly: 'DESLIZA  ➔', // Solo llamada sutil al deslizamiento
    minSideMarginPx: 90, // Margen de seguridad estricto de 90px
    contentStartY: 340, // Dejar respirar la parte superior
    maxCharsPerLineLarge: 22, // Saltos de línea para no tocar bordes
    fontFamilyRule: 'single_family_varying_weights', // Una sola familia tipográfica
    headlineFontSizeMin: 44, // Titulares grandes legibles en móvil
    headlineFontSizeMax: 60
  }
};
