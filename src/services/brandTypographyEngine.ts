/**
 * brandTypographyEngine.ts
 * Master Typographic Art Direction & Font Pairing Engine for Futura Creative Suite.
 * 
 * Proporciona diversidad tipográfica real a las 4 propuestas de logotipos,
 * alternando entre familias Serif romanas, Sans geométricas, Display condensadas,
 * tipografías artesanales y grotescas futuristas según el nicho de negocio.
 */

export interface TypographyProfile {
  fontFamily: string;
  fontWeight: string;
  letterSpacing: string;
  textTransform?: 'uppercase' | 'none' | 'capitalize';
  subFontFamily?: string;
  subFontWeight?: string;
  subLetterSpacing?: string;
  fontCategory: 'roman_serif' | 'geometric_sans' | 'editorial_serif' | 'condensed_bold' | 'boutique_zen' | 'tech_grotesk';
}

export function resolveBrandTypography(
  conceptText: string,
  archetype: string = '',
  variantIndex: number = 0
): TypographyProfile {
  const t = `${archetype} ${conceptText}`.toLowerCase();
  const v = Math.abs(variantIndex % 4);

  // 1. NICHO: ÁRABE, SULTÁN, REALEZA, LUJO & JOYERÍA
  if (t.includes('arabe') || t.includes('árabe') || t.includes('sultan') || t.includes('sultán') || t.includes('joya') || t.includes('diamant') || t.includes('oro') || t.includes('luxury') || t.includes('realeza')) {
    if (v === 0) {
      return {
        fontFamily: "'Cinzel', 'Trajan Pro', 'Times New Roman', 'Georgia', serif",
        fontWeight: '900',
        letterSpacing: '6px',
        subFontFamily: "'Montserrat', sans-serif",
        subFontWeight: '700',
        subLetterSpacing: '8px',
        fontCategory: 'roman_serif'
      };
    } else if (v === 1) {
      return {
        fontFamily: "'Playfair Display', 'Didot', 'Bodoni MT', serif",
        fontWeight: '800',
        letterSpacing: '4px',
        subFontFamily: "'Cinzel', serif",
        subFontWeight: '700',
        subLetterSpacing: '7px',
        fontCategory: 'editorial_serif'
      };
    } else if (v === 2) {
      return {
        fontFamily: "'Montserrat', 'Helvetica Neue', Arial, sans-serif",
        fontWeight: '900',
        letterSpacing: '5px',
        subFontFamily: "'Montserrat', sans-serif",
        subFontWeight: '800',
        subLetterSpacing: '9px',
        fontCategory: 'geometric_sans'
      };
    } else {
      return {
        fontFamily: "'Cinzel', 'Baskerville', 'Times New Roman', serif",
        fontWeight: '900',
        letterSpacing: '8px',
        subFontFamily: "'Cinzel', serif",
        subFontWeight: '700',
        subLetterSpacing: '10px',
        fontCategory: 'roman_serif'
      };
    }
  }

  // 2. NICHO: PANADERÍA, PASTELERÍA, REPOSTERÍA, CAFÉ, VINO & GASTRONOMÍA
  if (t.includes('panader') || t.includes('pan ') || t.includes('bakery') || t.includes('cafe') || t.includes('café') || t.includes('pasteler') || t.includes('reposter') || t.includes('vino') || t.includes('restauran') || t.includes('cocina')) {
    if (v === 0) {
      return {
        fontFamily: "'Playfair Display', 'Baskerville', 'Georgia', serif",
        fontWeight: '900',
        letterSpacing: '4px',
        subFontFamily: "'Montserrat', sans-serif",
        subFontWeight: '700',
        subLetterSpacing: '7px',
        fontCategory: 'editorial_serif'
      };
    } else if (v === 1) {
      return {
        fontFamily: "'Cinzel', 'Times New Roman', serif",
        fontWeight: '800',
        letterSpacing: '5px',
        subFontFamily: "'Playfair Display', serif",
        subFontWeight: '600',
        subLetterSpacing: '6px',
        fontCategory: 'roman_serif'
      };
    } else if (v === 2) {
      return {
        fontFamily: "'Montserrat', 'Inter', sans-serif",
        fontWeight: '900',
        letterSpacing: '5px',
        subFontFamily: "'Montserrat', sans-serif",
        subFontWeight: '700',
        subLetterSpacing: '8px',
        fontCategory: 'geometric_sans'
      };
    } else {
      return {
        fontFamily: "'Playfair Display', serif",
        fontWeight: '900',
        letterSpacing: '6px',
        subFontFamily: "'Cinzel', serif",
        subFontWeight: '700',
        subLetterSpacing: '9px',
        fontCategory: 'editorial_serif'
      };
    }
  }

  // 3B. NICHO: PINTURA AUTOMOTRIZ, CHAPA Y PINTURA, DETAILING & CARROCERÍA
  if (t.includes('pintura') || t.includes('chapa') || t.includes('detailing') || t.includes('latoneria') || t.includes('carroceria') || t.includes('machelo')) {
    if (v === 0) {
      return {
        fontFamily: "'Montserrat', 'Inter', sans-serif",
        fontWeight: '900',
        letterSpacing: '5px',
        subFontFamily: "'Montserrat', sans-serif",
        subFontWeight: '700',
        subLetterSpacing: '7px',
        fontCategory: 'geometric_sans'
      };
    } else if (v === 1) {
      return {
        fontFamily: "'Oswald', 'Montserrat', sans-serif",
        fontWeight: '700',
        letterSpacing: '5px',
        subFontFamily: "'Montserrat', sans-serif",
        subFontWeight: '600',
        subLetterSpacing: '6px',
        fontCategory: 'condensed_bold'
      };
    } else if (v === 2) {
      return {
        fontFamily: "'Space Grotesk', 'Montserrat', sans-serif",
        fontWeight: '700',
        letterSpacing: '5px',
        subFontFamily: "'Space Grotesk', sans-serif",
        subFontWeight: '600',
        subLetterSpacing: '6px',
        fontCategory: 'tech_grotesk'
      };
    } else {
      return {
        fontFamily: "'Cinzel', 'Playfair Display', serif",
        fontWeight: '800',
        letterSpacing: '6px',
        subFontFamily: "'Montserrat', sans-serif",
        subFontWeight: '700',
        subLetterSpacing: '8px',
        fontCategory: 'roman_serif'
      };
    }
  }

  // 3. NICHO: DEPORTES, GIMNASIO, FITNESS, MECÁNICA, TALLER & AUTOMOTRIZ
  if (t.includes('gym') || t.includes('fit') || t.includes('deport') || t.includes('mecanic') || t.includes('taller') || t.includes('auto') || t.includes('carro') || t.includes('box') || t.includes('crossfit')) {
    if (v === 0) {
      return {
        fontFamily: "'Oswald', 'Impact', 'Arial Black', sans-serif",
        fontWeight: '700',
        letterSpacing: '4px',
        subFontFamily: "'Montserrat', sans-serif",
        subFontWeight: '800',
        subLetterSpacing: '6px',
        fontCategory: 'condensed_bold'
      };
    } else if (v === 1) {
      return {
        fontFamily: "'Montserrat', 'Arial Black', sans-serif",
        fontWeight: '900',
        letterSpacing: '4px',
        subFontFamily: "'Oswald', sans-serif",
        subFontWeight: '700',
        subLetterSpacing: '6px',
        fontCategory: 'geometric_sans'
      };
    } else if (v === 2) {
      return {
        fontFamily: "'Oswald', 'Impact', sans-serif",
        fontWeight: '700',
        letterSpacing: '6px',
        subFontFamily: "'Montserrat', sans-serif",
        subFontWeight: '700',
        subLetterSpacing: '7px',
        fontCategory: 'condensed_bold'
      };
    } else {
      return {
        fontFamily: "'Montserrat', sans-serif",
        fontWeight: '900',
        letterSpacing: '5px',
        subFontFamily: "'Oswald', sans-serif",
        subFontWeight: '700',
        subLetterSpacing: '8px',
        fontCategory: 'geometric_sans'
      };
    }
  }

  // 4. NICHO: BELLEZA, SPA, ESTÉTICA, BIENESTAR, YOGA, MODA, BOUTIQUE, MARIPOSA & IMPORTACIONES FEMENINAS
  if (t.includes('spa') || t.includes('belleza') || t.includes('estetic') || t.includes('estétic') || t.includes('yoga') || t.includes('cosmet') || t.includes('moda') || t.includes('boutique') || t.includes('flor') || t.includes('mariposa') || t.includes('butterfly') || t.includes('ari') || t.includes('shop') || t.includes('import') || t.includes('femenin')) {
    if (v === 0) {
      return {
        fontFamily: "'Marcellus', 'Playfair Display', 'Georgia', serif",
        fontWeight: '700',
        letterSpacing: '7px',
        subFontFamily: "'Montserrat', sans-serif",
        subFontWeight: '600',
        subLetterSpacing: '8px',
        fontCategory: 'boutique_zen'
      };
    } else if (v === 1) {
      return {
        fontFamily: "'Playfair Display', 'Didot', serif",
        fontWeight: '800',
        letterSpacing: '5px',
        subFontFamily: "'Marcellus', serif",
        subFontWeight: '600',
        subLetterSpacing: '7px',
        fontCategory: 'editorial_serif'
      };
    } else if (v === 2) {
      return {
        fontFamily: "'Montserrat', sans-serif",
        fontWeight: '800',
        letterSpacing: '6px',
        subFontFamily: "'Montserrat', sans-serif",
        subFontWeight: '600',
        subLetterSpacing: '8px',
        fontCategory: 'geometric_sans'
      };
    } else {
      return {
        fontFamily: "'Marcellus', 'Cinzel', serif",
        fontWeight: '800',
        letterSpacing: '9px',
        subFontFamily: "'Playfair Display', serif",
        subFontWeight: '700',
        subLetterSpacing: '10px',
        fontCategory: 'boutique_zen'
      };
    }
  }

  // 5. NICHO: TECNOLOGÍA, DIGITAL, SOFTWARE, IA & FUTURISTA
  if (t.includes('tech') || t.includes('software') || t.includes('digital') || t.includes('ia') || t.includes('ai') || t.includes('app') || t.includes('comput') || t.includes('data')) {
    if (v === 0) {
      return {
        fontFamily: "'Space Grotesk', 'Syne', 'Inter', sans-serif",
        fontWeight: '700',
        letterSpacing: '3px',
        subFontFamily: "'Space Grotesk', sans-serif",
        subFontWeight: '600',
        subLetterSpacing: '6px',
        fontCategory: 'tech_grotesk'
      };
    } else if (v === 1) {
      return {
        fontFamily: "'Montserrat', sans-serif",
        fontWeight: '900',
        letterSpacing: '4px',
        subFontFamily: "'Space Grotesk', sans-serif",
        subFontWeight: '700',
        subLetterSpacing: '6px',
        fontCategory: 'geometric_sans'
      };
    } else if (v === 2) {
      return {
        fontFamily: "'Space Grotesk', sans-serif",
        fontWeight: '700',
        letterSpacing: '5px',
        subFontFamily: "'Montserrat', sans-serif",
        subFontWeight: '600',
        subLetterSpacing: '7px',
        fontCategory: 'tech_grotesk'
      };
    } else {
      return {
        fontFamily: "'Montserrat', sans-serif",
        fontWeight: '900',
        letterSpacing: '6px',
        subFontFamily: "'Space Grotesk', sans-serif",
        subFontWeight: '700',
        subLetterSpacing: '8px',
        fontCategory: 'geometric_sans'
      };
    }
  }

  // 5B. NICHO: SALUD, ODONTOLOGÍA, CLÍNICAS, DENTAL & MEDICINA (ESTÁNDAR DE AUTOR)
  if (t.includes('odont') || t.includes('dent') || t.includes('salud') || t.includes('medic') || t.includes('clinic') || t.includes('clínic') || t.includes('doctor') || t.includes('diente')) {
    if (v === 0) {
      return {
        fontFamily: "'Playfair Display', 'Times New Roman', 'Georgia', serif",
        fontWeight: '800',
        letterSpacing: '2px',
        subFontFamily: "'Montserrat', system-ui, sans-serif",
        subFontWeight: '700',
        subLetterSpacing: '5px',
        fontCategory: 'editorial_serif'
      };
    } else if (v === 1) {
      return {
        fontFamily: "'Montserrat', 'Outfit', 'Segoe UI', system-ui, sans-serif",
        fontWeight: '800',
        letterSpacing: '2.5px',
        subFontFamily: "'Montserrat', system-ui, sans-serif",
        subFontWeight: '700',
        subLetterSpacing: '6px',
        fontCategory: 'geometric_sans'
      };
    } else if (v === 2) {
      return {
        fontFamily: "'Cinzel', 'Times New Roman', 'Georgia', serif",
        fontWeight: '800',
        letterSpacing: '3px',
        subFontFamily: "'Playfair Display', Georgia, serif",
        subFontWeight: '700',
        subLetterSpacing: '5px',
        fontCategory: 'roman_serif'
      };
    } else {
      return {
        fontFamily: "'Playfair Display', 'Didot', 'Georgia', serif",
        fontWeight: '900',
        letterSpacing: '2.5px',
        subFontFamily: "'Montserrat', system-ui, sans-serif",
        subFontWeight: '800',
        subLetterSpacing: '6px',
        fontCategory: 'editorial_serif'
      };
    }
  }

  // 6. DEFAULT UNIVERSAL / CORPORATIVO / INMOBILIARIA / LEGAL
  if (v === 0) {
    return {
      fontFamily: "'Montserrat', 'Helvetica Neue', Arial, sans-serif",
      fontWeight: '900',
      letterSpacing: '4px',
      subFontFamily: "'Montserrat', sans-serif",
      subFontWeight: '700',
      subLetterSpacing: '6px',
      fontCategory: 'geometric_sans'
    };
  } else if (v === 1) {
    return {
      fontFamily: "'Cinzel', 'Times New Roman', 'Georgia', serif",
      fontWeight: '800',
      letterSpacing: '5px',
      subFontFamily: "'Montserrat', sans-serif",
      subFontWeight: '600',
      subLetterSpacing: '7px',
      fontCategory: 'roman_serif'
    };
  } else if (v === 2) {
    return {
      fontFamily: "'Playfair Display', 'Baskerville', serif",
      fontWeight: '800',
      letterSpacing: '3px',
      subFontFamily: "'Cinzel', serif",
      subFontWeight: '700',
      subLetterSpacing: '6px',
      fontCategory: 'editorial_serif'
    };
  } else {
    return {
      fontFamily: "'Cinzel', 'Times New Roman', serif",
      fontWeight: '900',
      letterSpacing: '7px',
      subFontFamily: "'Montserrat', sans-serif",
      subFontWeight: '700',
      subLetterSpacing: '8px',
      fontCategory: 'roman_serif'
    };
  }
}

export const GOOGLE_FONTS_SVG_IMPORT = `
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800;900&amp;family=Marcellus&amp;family=Montserrat:wght@700;800;900&amp;family=Oswald:wght@600;700&amp;family=Playfair+Display:wght@700;800;900&amp;family=Space+Grotesk:wght@600;700&amp;display=swap');
  </style>
`.trim();
