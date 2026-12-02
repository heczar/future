// ============================================================================
// BRAND NAME SPELL CHECKER & TYPOGRAPHIC NORMALIZER FOR FUTURA LOGO SUITE
// Corrects Spanish and English spelling, accents, grammar, and capitalization
// ============================================================================

export const COMMON_BRAND_DICTIONARY: Record<string, string> = {
  // Spanish Accented Business & Industry Terms
  'panaderia': 'Panadería',
  'pasteleria': 'Pastelería',
  'joyas': 'Joyas',
  'joya': 'Joya',
  'joyeria': 'Joyería',
  'joyerias': 'Joyerías',
  'valenti\'n': 'Valentín',
  'valentin': 'Valentín',
  'valentín': 'Valentín',
  'valentin\'s': 'Valentin\'s',
  'd\'angelo': 'D\'Angelo',
  'l\'amour': 'L\'Amour',
  'l\'oreal': 'L\'Oreal',
  'mcdonald\'s': 'McDonald\'s',
  'o\'connor': 'O\'Connor',
  'o\'neill': 'O\'Neill',
  'optica': 'Óptica',
  'mecanica': 'Mecánica',
  'electronica': 'Electrónica',
  'estetica': 'Estética',
  'peluqueria': 'Peluquería',
  'barberia': 'Barbería',
  'clinica': 'Clínica',
  'odontologia': 'Odontología',
  'ortodoncia': 'Ortodoncia',
  'endodoncia': 'Endodoncia',
  'periodoncia': 'Periodoncia',
  'psicologia': 'Psicología',
  'psiquiatria': 'Psiquiatría',
  'fisioterapia': 'Fisioterapia',
  'quiropractica': 'Quiropráctica',
  'kinesiologia': 'Kinesiología',
  'podologia': 'Podología',
  'dermatologia': 'Dermatología',
  'pediatria': 'Pediatría',
  'cardiologia': 'Cardiología',
  'ginecologia': 'Ginecología',
  'obstetricia': 'Obstetricia',
  'traumatologia': 'Traumatología',
  'oftalmologia': 'Oftalmología',
  'neurologia': 'Neurología',
  'oncologia': 'Oncología',
  'urologia': 'Urología',
  'gastroenterologia': 'Gastroenterología',
  'anestesiologia': 'Anestesiología',
  'radiologia': 'Radiología',
  'ecografia': 'Ecografía',
  'laboratorio': 'Laboratorio',
  'bioanalisis': 'Bioanálisis',
  'microbiologia': 'Microbiología',
  'genetica': 'Genética',
  'patologia': 'Patología',
  'enfermeria': 'Enfermería',
  'farmacia': 'Farmacia',
  'fotografia': 'Fotografía',
  'consultoria': 'Consultoría',
  'asesoria': 'Asesoría',
  'inmobiliaria': 'Inmobiliaria',
  'construccion': 'Construcción',
  'logistica': 'Logística',
  'tecnologia': 'Tecnología',
  'gastronomia': 'Gastronomía',
  'artesanal': 'Artesanal',
  'artesania': 'Artesanía',
  'diseno': 'Diseño',
  'innovacion': 'Innovación',
  'solucion': 'Solución',
  'soluciones': 'Soluciones',
  'produccion': 'Producción',
  'producciones': 'Producciones',
  'distribucion': 'Distribución',
  'distribuidora': 'Distribuidora',
  'corporacion': 'Corporación',
  'asociacion': 'Asociación',
  'fundacion': 'Fundación',
  'educacion': 'Educación',
  'investigacion': 'Investigación',
  'nutricion': 'Nutrición',
  'dietetica': 'Dietética',
  'rehabilitacion': 'Rehabilitación',
  'iluminacion': 'Iluminación',
  'decoracion': 'Decoración',
  'administracion': 'Administración',
  'comunicacion': 'Comunicación',
  'comunicaciones': 'Comunicaciones',
  'inversion': 'Inversión',
  'inversiones': 'Inversiones',
  'publicidad': 'Publicidad',
  'seguridad': 'Seguridad',
  'energia': 'Energía',
  'ecologia': 'Ecología',
  'ferreteria': 'Ferretería',
  'cerrajeria': 'Cerrajería',
  'plomeria': 'Plomería',
  'fontaneria': 'Fontanería',
  'electricidad': 'Electricidad',
  'climatizacion': 'Climatización',
  'refrigeracion': 'Refrigeración',
  'carpinteria': 'Carpintería',
  'ebanisteria': 'Ebanistería',
  'muebleria': 'Mueblería',
  'vidrieria': 'Vidriería',
  'zapateria': 'Zapatería',
  'libreria': 'Librería',
  'papeleria': 'Papelería',
  'floristeria': 'Floristería',
  'heladeria': 'Heladería',
  'paleteria': 'Paletería',
  'pizzeria': 'Pizzería',
  'cerveceria': 'Cervecería',
  'licoreria': 'Licorería',
  'tintoreria': 'Tintorería',
  'lavanderia': 'Lavandería',
  'sastreria': 'Sastrería',
  'relojeria': 'Relojería',
  'carniceria': 'Carnicería',
  'pescaderia': 'Pescadería',
  'marisqueria': 'Marisquería',
  'cev национальной': 'Cevichería',
  'cevicheria': 'Cevichería',
  'fruteria': 'Frutería',
  'charcuteria': 'Charcutería',
  'quimica': 'Química',
  'farmaceutica': 'Farmacéutica',
  'veterinaria': 'Veterinaria',
  'agronomia': 'Agronomía',
  'agricultura': 'Agricultura',
  'ganaderia': 'Ganadería',
  'fumigacion': 'Fumigación',
  'sanitizacion': 'Sanitización',
  'impresion': 'Impresión',
  'serigrafia': 'Serigrafía',
  'sublimacion': 'Sublimación',
  'rotulacion': 'Rotulación',
  'medica': 'Médica',
  'medico': 'Médico',
  'quirurgica': 'Quirúrgica',
  'terapeutica': 'Terapéutica',
  'grafica': 'Gráfica',
  'graficas': 'Gráficas',
  'acustica': 'Acústica',
  'arquitectura': 'Arquitectura',
  'ingenieria': 'Ingeniería',
  
  // Common Typo Fixes
  'mordernismo': 'Modernismo',
  'morderno': 'Moderno',
  'morderna': 'Moderna',
  'fashon': 'Fashion',
  'marketig': 'Marketing',
  'maketig': 'Marketing',
  'cosmetic': 'Cosmetics',
  'cosmetica': 'Cosmética',
  'estetico': 'Estético',
  'elegancia': 'Elegancia',
  'futurista': 'Futurista',
  'boutiqe': 'Boutique',
  'restauran': 'Restaurant',
  'restaurante': 'Restaurante',
  'hamburguesas': 'Hamburguesas',
  'panaderias': 'Panaderías',
  'reposterias': 'Reposterías',
  
  // English Common Business Words
  'studio': 'Studio',
  'studios': 'Studios',
  'agency': 'Agency',
  'marketing': 'Marketing',
  'consult': 'Consult',
  'consulting': 'Consulting',
  'group': 'Group',
  'creative': 'Creative',
  'digital': 'Digital',
  'solutions': 'Solutions',
  'enterprises': 'Enterprises',
  'international': 'International',
  'global': 'Global',
  'ventures': 'Ventures',
  'partners': 'Partners',
  'capital': 'Capital',
  'holding': 'Holding',
  'holdings': 'Holdings',
  'luxury': 'Luxury',
  'premium': 'Premium',
  'express': 'Express',
  'elite': 'Elite',
  'future': 'Future',
  'craft': 'Craft',
  'lab': 'Lab',
  'labs': 'Labs',
  'tech': 'Tech',
  'technologies': 'Technologies',
  'tanbien': 'También',
  'tambien': 'También'
};

// General Lowercase Spanish Word & Accent Dictionary for Phrases & Sentence Correcting
export const SPANISH_WORD_CORRECTIONS: Record<string, string> = {
  // Common Misspellings & Missing Accents in Spanish
  'tanbien': 'también',
  'tambien': 'también',
  'mas': 'más',
  'aqui': 'aquí',
  'alli': 'allí',
  'aca': 'acá',
  'dia': 'día',
  'dias': 'días',
  'ano': 'año',
  'anos': 'años',
  'esta': 'está',
  'estan': 'están',
  'estara': 'estará',
  'estaran': 'estarán',
  'podras': 'podrás',
  'podran': 'podrán',
  'tendras': 'tendrás',
  'tendran': 'tendrán',
  'habra': 'habrá',
  'habran': 'habrán',
  'seras': 'serás',
  'seran': 'serán',
  'promocion': 'promoción',
  'promociones': 'promociones',
  'oferton': 'ofertón',
  'edicion': 'edición',
  'ediciones': 'ediciones',
  'atencion': 'atención',
  'inauguracion': 'inauguración',
  'coleccion': 'colección',
  'exposicion': 'exposición',
  'presentacion': 'presentación',
  'estacion': 'estación',
  'conexion': 'conexión',
  'direccion': 'dirección',
  'ubicacion': 'ubicación',
  'inscripcion': 'inscripción',
  'cotizacion': 'cotización',
  'garantia': 'garantía',
  'garantias': 'garantías',
  'categoria': 'categoría',
  'categorias': 'categorías',
  'fotografia': 'fotografía',
  'fotografias': 'fotografías',
  'cafeteria': 'cafetería',
  'panaderia': 'panadería',
  'pescaderia': 'pescadería',
  'carniceria': 'carnicería',
  'fruteria': 'frutería',
  'pasteleria': 'pastelería',
  'zapateria': 'zapatería',
  'joyeria': 'joyería',
  'barberia': 'barbería',
  'peluqueria': 'peluquería',
  'ferreteria': 'ferretería',
  'optica': 'óptica',
  'mecanica': 'mecánica',
  'musica': 'música',
  'sabado': 'sábado',
  'sabados': 'sábados',
  'miercoles': 'miércoles',
  'ultimo': 'último',
  'ultimos': 'últimos',
  'ultima': 'última',
  'ultimas': 'últimas',
  'unico': 'único',
  'unica': 'única',
  'unicos': 'únicos',
  'unicas': 'únicas',
  'facil': 'fácil',
  'faciles': 'fáciles',
  'rapido': 'rápido',
  'rapida': 'rápida',
  'rapidos': 'rápidos',
  'rapidas': 'rápidas',
  'calido': 'cálido',
  'calida': 'cálida',
  'exito': 'éxito',
  'exitos': 'éxitos',
  'traelo': 'tráelo',
  'llevalo': 'llévalo',
  'pidelo': 'pídelo',
  'pruebalo': 'pruébalo',
  'disfrutalo': 'disfrútalo',
  'visitanos': 'visítanos',
  'contactanos': 'contáctanos',
  'llamanos': 'llámanos',
  'escribenos': 'escríbenos',
  'siguenos': 'síguenos',
  'unete': 'únete',
  'registrate': 'regístrate',
  'enterate': 'entérate',
  'informate': 'infórmate',
  'envio': 'envío',
  'envios': 'envíos',
  'pais': 'país',
  'paises': 'países',
  'menu': 'menú',
  'menus': 'menús',
  'cafe': 'café',
  'cafes': 'cafés',
  'numero': 'número',
  'numeros': 'números',
  'telefono': 'teléfono',
  'telefonos': 'teléfonos',
  'informacion': 'información',
  'sesion': 'sesión',
  'sesiones': 'sesiones',
  'clasico': 'clásico',
  'clasica': 'clásica',
  'clasicos': 'clásicos',
  'clasicas': 'clásicas',
  'valido': 'válido',
  'valida': 'válida',
  'orden': 'orden',
  'ordenes': 'órdenes',
  'limon': 'limón',
  'jamon': 'jamón',
  'salmon': 'salmón',
  'atun': 'atún',
  'corazon': 'corazón',
  'porcion': 'porción',
  'porciones': 'porciones',
  'nutricion': 'nutrición',
  'version': 'versión',
  'versiones': 'versiones',
  'mision': 'misión',
  'vision': 'visión',
  'pasion': 'pasión',
  'decision': 'decisión',
  'accion': 'acción',
  'acciones': 'acciones',
  'opcion': 'opción',
  'opciones': 'opciones',
  'seccion': 'sección',
  'secciones': 'secciones',
  'diseno': 'diseño',
  'disenos': 'diseños',
  'grax': 'gracias',
  'q': 'que',
  'k': 'que',
  'xq': 'porque',
  'd': 'de',
  'tb': 'también',
  'tmb': 'también',
  'x': 'por',
  'favor': 'favor',
  'porfa': 'por favor',
  'porfavor': 'por favor'
};

const LOWERCASE_CONNECTORS = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', 'o', 'en', 'con', 'por', 'para', 'a', 'al', 'of', 'and', 'the', 'in', 'for', 'with', 'by']);

function capitalizeWord(word: string): string {
  if (!word) return '';
  // If word has apostrophe inside like Valentin's or D'Angelo
  if (word.includes("'")) {
    return word.split("'").map((part, idx) => {
      if (idx === 0) return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
      if (part.length === 1 && part.toLowerCase() === 's') return part.toLowerCase();
      return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
    }).join("'");
  }
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export function sanitizeBrandName(raw: string): string {
  if (!raw) return '';
  // 1. Normalize typographic apostrophes and acute accent typos
  let cleaned = raw
    .replace(/’/g, "'")
    .replace(/a'/gi, "á")
    .replace(/e'/gi, "é")
    .replace(/i'/gi, "í")
    .replace(/o'/gi, "ó")
    .replace(/u'/gi, "ú");

  return cleaned
    .replace(/[^\w\s\u00C0-\u017F\-'&]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface SpellCheckResult {
  original: string;
  corrected: string;
  hasCorrection: boolean;
  changes: string[];
}

export function correctBrandNameSpelling(rawName: string): SpellCheckResult {
  const original = (rawName || '').trim();
  if (!original) {
    return { original: '', corrected: '', hasCorrection: false, changes: [] };
  }

  const cleaned = sanitizeBrandName(original);
  const words = cleaned.split(' ').filter(w => w.length > 0);
  const changes: string[] = [];

  const correctedWords = words.map((w, index) => {
    const rawLower = w.toLowerCase();
    
    if (COMMON_BRAND_DICTIONARY[rawLower]) {
      const match = COMMON_BRAND_DICTIONARY[rawLower];
      if (w !== match) {
        changes.push(`"${w}" ➔ "${match}"`);
      }
      return match;
    }

    if (index > 0 && LOWERCASE_CONNECTORS.has(rawLower)) {
      if (w !== rawLower) {
        changes.push(`"${w}" ➔ "${rawLower}"`);
      }
      return rawLower;
    }

    const titleCased = capitalizeWord(w);
    if (w === w.toLowerCase() && w !== titleCased) {
      changes.push(`"${w}" ➔ "${titleCased}"`);
      return titleCased;
    }

    return w;
  });

  const corrected = correctedWords.join(' ').trim();
  const hasCorrection = original !== corrected && changes.length > 0;

  return {
    original,
    corrected,
    hasCorrection,
    changes
  };
}

/**
 * Corrects sentences, advertising copy prompts, and headlines with full Spanish grammar, accents, and sentence capitalization.
 */
export function correctSentenceSpelling(rawSentence: string): SpellCheckResult {
  const original = (rawSentence || '').trim();
  if (!original) {
    return { original: '', corrected: '', hasCorrection: false, changes: [] };
  }

  const changes: string[] = [];

  // 1. Tokenize preserving punctuation, newlines, and spaces
  const tokenRegex = /([a-zA-Z\u00C0-\u017F0-9_]+|[^a-zA-Z\u00C0-\u017F0-9_\s]+|\s+)/g;
  const tokens = rawSentence.match(tokenRegex) || [rawSentence];

  let capitalizeNext = true;

  const correctedTokens = tokens.map((token) => {
    // If whitespace or newline
    if (/^\s+$/.test(token)) {
      if (token.includes('\n')) {
        capitalizeNext = true;
      }
      return token;
    }

    // If punctuation
    if (/^[^a-zA-Z\u00C0-\u017F0-9_\s]+$/.test(token)) {
      if (/[.!?]/.test(token)) {
        capitalizeNext = true;
      }
      return token;
    }

    // It's a word
    const lower = token.toLowerCase();
    let replacement = token;

    // Check in Spanish word dictionary
    if (SPANISH_WORD_CORRECTIONS[lower]) {
      replacement = SPANISH_WORD_CORRECTIONS[lower];
    } else if (COMMON_BRAND_DICTIONARY[lower]) {
      replacement = SPANISH_WORD_CORRECTIONS[lower] || COMMON_BRAND_DICTIONARY[lower].toLowerCase();
    }

    // Apply capitalization rule
    if (capitalizeNext) {
      const cased = replacement.charAt(0).toUpperCase() + replacement.slice(1);
      if (token !== cased) {
        changes.push(`"${token}" ➔ "${cased}"`);
      }
      replacement = cased;
      capitalizeNext = false;
    } else {
      // If original was capitalized and replacement wasn't
      if (token.charAt(0) === token.charAt(0).toUpperCase() && token.charAt(0) !== token.charAt(0).toLowerCase()) {
        replacement = replacement.charAt(0).toUpperCase() + replacement.slice(1);
      }
      if (token !== replacement) {
        changes.push(`"${token}" ➔ "${replacement}"`);
      }
    }

    return replacement;
  });

  const corrected = correctedTokens.join('').trim();
  const hasCorrection = original !== corrected && changes.length > 0;

  return {
    original,
    corrected,
    hasCorrection,
    changes
  };
}
