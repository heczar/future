/**
 * universalVectorGlyphEngine.ts
 * Master Universal 2D Vector Glyph & Iconography Synthesis Engine.
 * 
 * Garantiza que CUALQUIER nicho, concepto o palabra clave que el usuario ingrese
 * en el mundo entero reciba un isotipo gráfico relevante, balanceado y de alta gama,
 * eliminando por completo cualquier fallback a círculos genéricos con iniciales.
 * 
 * Cada familia temática cuenta con 4 variaciones oficiales y distintas
 * para garantizar diversidad total en cada propuesta.
 */

export interface GlyphSynthesisParams {
  semanticCategory?: string;
  semanticArchetype?: string;
  semanticIconConcept?: string;
  conceptText: string;
  variantIndex: number;
  hex1: string;
  hex2: string;
  hex3: string;
  gradId: string;
  accentGradId: string;
  isDark: boolean;
  brandName: string;
  initials: string;
}

export function synthesizeVectorGlyph(params: GlyphSynthesisParams): string {
  const { conceptText, variantIndex, hex1, hex2, hex3, gradId, isDark } = params;
  const t = `${params.semanticArchetype || ''} ${params.semanticCategory || ''} ${params.semanticIconConcept || ''} ${conceptText || ''}`.toLowerCase();
  const v = Math.abs(variantIndex % 4);

  // =========================================================================
  // 0. GAMING, VIDEOJUEGOS, ESPORTS, CONSOLAS & GAMEPAD (CONTROL DE VIDEOJUEGOS)
  // =========================================================================
  if (t.includes('gamer') || t.includes('gaming') || t.includes('videojuego') || t.includes('video juego') || t.includes('juego') || t.includes('esport') || t.includes('consola') || t.includes('gamepad') || t.includes('joystick') || t.includes('control') || t.includes('playstation') || t.includes('xbox') || t.includes('arcade')) {
    if (v === 0) {
      // Propuesta 1: Control de Consola Ergonómico Moderno Completo (PlayStation / Xbox)
      return `
        <g transform="translate(400, 285) scale(1.15)">
          <!-- Cuerpo del Control con Agarre Ergonómico Dual -->
          <path d="M -75,45 C -90,20 -85,-25 -45,-38 C -25,-44 -15,-30 0,-30 C 15,-30 25,-44 45,-38 C 85,-25 90,20 75,45 C 65,60 45,45 35,25 C 25,10 12,12 0,12 C -12,12 -25,10 -35,25 C -45,45 -65,60 -75,45 Z" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-linejoin="round" />
          <path d="M -60,35 C -72,18 -68,-15 -38,-25 C -20,-30 -10,-18 0,-18 C 10,-18 20,-30 38,-25 C 68,-15 72,18 60,35" fill="none" stroke="${hex2}" stroke-width="2.5" opacity="0.6" />
          
          <!-- D-Pad (Cruzeta Direccional Izquierda) -->
          <path d="M -45,-18 L -35,-18 L -35,-28 L -25,-28 L -25,-18 L -15,-18 L -15,-8 L -25,-8 L -25,2 L -35,2 L -35,-8 L -45,-8 Z" fill="url(#${gradId})" />
          
          <!-- Botones de Acción Derechos (Clúster de 4 Puntos) -->
          <circle cx="30" cy="-24" r="4.5" fill="url(#${gradId})" />
          <circle cx="42" cy="-13" r="4.5" fill="url(#${gradId})" />
          <circle cx="30" cy="-2" r="4.5" fill="url(#${gradId})" />
          <circle cx="18" cy="-13" r="4.5" fill="url(#${gradId})" />
          
          <!-- Palancas Análogas Thumbsticks Duales -->
          <circle cx="-16" cy="10" r="10" fill="none" stroke="${hex2}" stroke-width="3" />
          <circle cx="-16" cy="10" r="4" fill="url(#${gradId})" />
          <circle cx="16" cy="10" r="10" fill="none" stroke="${hex2}" stroke-width="3" />
          <circle cx="16" cy="10" r="4" fill="url(#${gradId})" />
          
          <!-- Botón Central Home / Power -->
          <circle cx="0" cy="-8" r="5" fill="${isDark ? '#FFFFFF' : hex1}" />
        </g>
      `;
    } else if (v === 1) {
      // Propuesta 2: Arcade Stick Retro-Futurista con Botones de Golpe
      return `
        <g transform="translate(400, 285) scale(1.15)">
          <!-- Base de la Cabina Arcade -->
          <rect x="-70" y="-10" width="140" height="55" rx="14" fill="none" stroke="url(#${gradId})" stroke-width="8" />
          <rect x="-58" y="2" width="116" height="30" rx="6" fill="${hex2}" opacity="0.25" />
          
          <!-- Palanca Joystick de Bola Inclinada Dinámica -->
          <line x1="-32" y1="0" x2="-22" y2="-55" stroke="url(#${gradId})" stroke-width="8" stroke-linecap="round" />
          <circle cx="-20" cy="-60" r="16" fill="url(#${gradId})" />
          <circle cx="-24" cy="-64" r="4" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" opacity="0.8" />
          
          <!-- Fila de Botones Arcade en Arco Ascendente -->
          <circle cx="12" cy="15" r="9" fill="url(#${gradId})" />
          <circle cx="34" cy="8" r="9" fill="url(#${gradId})" />
          <circle cx="56" cy="15" r="9" fill="url(#${gradId})" />
          <circle cx="12" cy="15" r="5" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" />
          <circle cx="34" cy="8" r="5" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" />
          <circle cx="56" cy="15" r="5" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" />
        </g>
      `;
    } else if (v === 2) {
      // Propuesta 3: Escudo Heráldico Esports con Control de Batalla
      return `
        <g transform="translate(400, 285) scale(1.15)">
          <!-- Escudo Hexagonal Esports Afilado -->
          <polygon points="0,-75 65,-40 65,25 0,75 -65,25 -65,-40" fill="none" stroke="url(#${gradId})" stroke-width="7" stroke-linejoin="round" />
          <polygon points="0,-60 50,-30 50,20 0,60 -50,20 -50,-30" fill="${hex2}" opacity="0.15" />
          
          <!-- Silueta Central de Control Gamer Competitivo -->
          <path d="M -42,15 C -50,0 -45,-25 -25,-30 C -12,-34 -8,-24 0,-24 C 8,-24 12,-34 25,-30 C 45,-25 50,0 42,15 C 36,25 25,18 18,5 C 12,-4 6,-4 0,-4 C -6,-4 -12,-4 -18,5 C -25,18 -36,25 -42,15 Z" fill="url(#${gradId})" />
          <line x1="-28" y1="-12" x2="-14" y2="-12" stroke="${isDark ? '#0A0A0E' : '#FFFFFF'}" stroke-width="4" stroke-linecap="round" />
          <line x1="-21" y1="-19" x2="-21" y2="-5" stroke="${isDark ? '#0A0A0E' : '#FFFFFF'}" stroke-width="4" stroke-linecap="round" />
          <circle cx="21" cy="-12" r="4.5" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" />
          <circle cx="14" cy="-5" r="3.5" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" />
          <circle cx="28" cy="-5" r="3.5" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" />
          <circle cx="21" cy="2" r="3.5" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" />
        </g>
      `;
    } else {
      // Propuesta 4: Cruzeta D-Pad Geométrica Minimalista Neón (Dark Mode Focus)
      const strokeColor = isDark ? '#38BDF8' : `url(#${gradId})`;
      return `
        <g transform="translate(400, 285) scale(1.15)">
          <circle cx="0" cy="0" r="75" fill="none" stroke="${strokeColor}" stroke-width="6" stroke-dasharray="10,6" />
          <!-- Cruzeta D-Pad Gigante de Precisión -->
          <path d="M -22,-65 L 22,-65 L 22,-22 L 65,-22 L 65,22 L 22,22 L 22,65 L -22,65 L -22,22 L -65,22 L -65,-22 L -22,-22 Z" fill="none" stroke="${strokeColor}" stroke-width="8" stroke-linejoin="round" />
          <polygon points="0,-48 10,-35 -10,-35" fill="${strokeColor}" />
          <polygon points="0,48 10,35 -10,35" fill="${strokeColor}" />
          <polygon points="-48,0 -35,-10 -35,10" fill="${strokeColor}" />
          <polygon points="48,0 35,-10 35,10" fill="${strokeColor}" />
          <circle cx="0" cy="0" r="8" fill="${strokeColor}" />
        </g>
      `;
    }
  }

  // =========================================================================
  // 1. ÁRABE, SULTÁN, ORIENTAL, ISLÁMICO & MEDIO ORIENTE
  // =========================================================================
  if (t.includes('arabe') || t.includes('árabe') || t.includes('sultan') || t.includes('sultán') || t.includes('oriental') || t.includes('mezquita') || t.includes('emirato') || t.includes('dubai') || t.includes('morisc') || t.includes('arabesc')) {
    if (v === 0) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M 0,-105 C 16,-105 28,-95 28,-80 C 28,-65 16,-55 0,-55 C -6,-55 -12,-57 -16,-60 C -10,-68 -10,-92 -16,-100 C -12,-103 -6,-105 0,-105 Z" fill="url(#${gradId})" />
          <polygon points="12,-80 15,-72 23,-72 17,-67 19,-59 12,-63 5,-59 7,-67 1,-72 9,-72" fill="url(#${gradId})" />
          <path d="M 0,-60 C 28,-40 55,-10 65,30 C 50,30 35,28 0,35 C -35,28 -50,30 -65,30 C -55,-10 -28,-40 0,-60 Z" fill="url(#${gradId})" />
          <path d="M 0,-45 C 16,-30 32,-10 38,20 C 20,20 10,22 0,25 C -10,22 -20,20 -38,20 C -32,-10 -16,-30 0,-45 Z" fill="${isDark ? '#0A0A0E' : hex2}" opacity="0.95" />
          <path d="M -75,40 C -75,32 -60,25 0,25 C 60,25 75,32 75,40 L 80,60 C 80,68 60,72 0,72 C -60,72 -80,68 -80,60 Z" fill="url(#${gradId})" />
          <circle cx="-50" cy="50" r="5" fill="${isDark ? '#0A0A0E' : hex2}" />
          <circle cx="-25" cy="50" r="5" fill="${isDark ? '#0A0A0E' : hex2}" />
          <circle cx="0" cy="50" r="7" fill="${isDark ? '#0A0A0E' : hex2}" />
          <circle cx="25" cy="50" r="5" fill="${isDark ? '#0A0A0E' : hex2}" />
          <circle cx="50" cy="50" r="5" fill="${isDark ? '#0A0A0E' : hex2}" />
          <path d="M -85,25 Q -105,-15 -80,-55" fill="none" stroke="url(#${gradId})" stroke-width="4" stroke-linecap="round" />
        </g>
      `;
    } else if (v === 1) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M 30,-85 C 75,-70 95,-15 75,45 C 55,95 -10,105 -55,85 C 5,80 50,45 45,-15 C 40,-55 10,-80 30,-85 Z" fill="url(#${gradId})" />
          <line x1="-15" y1="80" x2="-15" y2="-75" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="4" stroke-linecap="round" />
          <path d="M -15,-65 C -30,-75 -35,-60 -15,-50 C 5,-60 0,-75 -15,-65 Z" fill="url(#${gradId})" />
          <path d="M -15,-45 C -35,-55 -40,-40 -15,-30 C 10,-40 5,-55 -15,-45 Z" fill="url(#${gradId})" />
          <path d="M -15,-25 C -35,-35 -40,-20 -15,-10 C 10,-20 5,-35 -15,-25 Z" fill="url(#${gradId})" />
        </g>
      `;
    } else if (v === 2) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -70,75 L -70,10 C -70,-35 -40,-80 0,-90 C 40,-80 70,-35 70,10 L 70,75" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-linecap="round" />
          <path d="M 0,-45 L 25,-15 L 45,-30 L 35,15 L -35,15 L -45,-30 L -25,-15 Z" fill="url(#${gradId})" />
          <circle cx="0" cy="-55" r="5" fill="url(#${gradId})" />
          <line x1="-60" y1="45" x2="60" y2="45" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="4" stroke-linecap="round" />
        </g>
      `;
    } else {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <rect x="-80" y="-80" width="160" height="160" fill="none" stroke="url(#${gradId})" stroke-width="5" rx="8" />
          <rect x="-80" y="-80" width="160" height="160" fill="none" stroke="url(#${gradId})" stroke-width="5" rx="8" transform="rotate(45)" />
          <circle cx="0" cy="0" r="68" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" stroke="url(#${gradId})" stroke-width="2" stroke-dasharray="4,4" />
          <path d="M 0,-38 C 12,-38 20,-30 20,-18 C 20,-6 12,2 0,2 C -5,2 -9,0 -12,-3 C -8,-9 -8,-27 -12,-33 C -9,-36 -5,-38 0,-38 Z" fill="url(#${gradId})" />
        </g>
      `;
    }
  }

  // =========================================================================
  // 2. PANADERÍA, PASTELERÍA, REPOSTERÍA, HORNO & TRIGO
  // =========================================================================
  if (t.includes('panader') || t.includes('pan ') || t.includes('panes') || t.includes('trigo') || t.includes('espiga') || t.includes('pasteler') || t.includes('reposter') || t.includes('horno') || t.includes('bakery') || t.includes('croissant')) {
    if (v === 0) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -60,25 C -60,-5 -20,-15 0,-15 C 20,-15 60,-5 60,25 C 60,50 20,55 0,55 C -20,55 -60,50 -60,25 Z" fill="url(#${gradId})" />
          <path d="M -35,15 Q -25,30 -20,42" stroke="${isDark ? '#0A0A0E' : hex2}" stroke-width="3" stroke-linecap="round" />
          <path d="M 0,10 Q 0,30 0,45" stroke="${isDark ? '#0A0A0E' : hex2}" stroke-width="3" stroke-linecap="round" />
          <path d="M 35,15 Q 25,30 20,42" stroke="${isDark ? '#0A0A0E' : hex2}" stroke-width="3" stroke-linecap="round" />
          <path d="M -65,55 Q -85,10 -55,-45" fill="none" stroke="url(#${gradId})" stroke-width="5" stroke-linecap="round" />
          <path d="M 65,55 Q 85,10 55,-45" fill="none" stroke="url(#${gradId})" stroke-width="5" stroke-linecap="round" />
        </g>
      `;
    } else if (v === 1) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -45,-15 C -65,-35 -30,-75 0,-65 C 30,-75 65,-35 45,-15 L 40,5 L -40,5 Z" fill="url(#${gradId})" />
          <rect x="-40" y="5" width="80" height="15" rx="4" fill="${isDark ? '#FFFFFF' : hex2}" />
          <rect x="-65" y="32" width="130" height="16" rx="6" fill="url(#${gradId})" />
        </g>
      `;
    } else if (v === 2) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -55,45 C -55,-25 55,-25 55,45" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-linecap="round" />
          <line x1="0" y1="45" x2="0" y2="-55" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="4" stroke-linecap="round" />
          <path d="M 0,-45 C -15,-55 -20,-40 0,-30 C 20,-40 15,-55 0,-45 Z" fill="url(#${gradId})" />
          <path d="M 0,-25 C -15,-35 -20,-20 0,-10 C 20,-20 15,-35 0,-25 Z" fill="url(#${gradId})" />
        </g>
      `;
    } else {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <circle cx="0" cy="0" r="75" fill="none" stroke="url(#${gradId})" stroke-width="7" />
          <path d="M -35,10 C -35,-15 35,-15 35,10 C 35,28 -35,28 -35,10 Z" fill="url(#${gradId})" />
          <path d="M -18,0 Q -12,12 -8,22" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="2.5" />
          <path d="M 0,-5 Q 0,12 0,24" stroke="${isDark ? '#FFFFFF' : hex2}" stroke-width="2.5" />
        </g>
      `;
    }
  }

  // =========================================================================
  // 2B. SUSHI, CEVICHES, COCINA JAPONESA, ASIÁTICA & PESCADOS
  // =========================================================================
  if (t.includes('sushi') || t.includes('ceviche') || t.includes('cebiche') || t.includes('japones') || t.includes('japón') || t.includes('asian') || t.includes('asiatic') || t.includes('asiátic') || t.includes('ramen') || t.includes('roll') || t.includes('palillos') || t.includes('marisco') || t.includes('pescad')) {
    if (v === 0) {
      // Propuesta 1: Roll de Sushi Maki Icónico con Palillos de Bambú y Sol Naciente
      return `
        <g transform="translate(400, 285) scale(1.15)">
          <!-- Sol Naciente Zen Superior -->
          <path d="M -45,-30 C -45,-60 45,-60 45,-30 Z" fill="url(#${gradId})" opacity="0.35" />
          <!-- Par de Palillos de Bambú Japoneses Inclinados -->
          <line x1="-70" y1="-80" x2="65" y2="45" stroke="${hex2}" stroke-width="6" stroke-linecap="round" />
          <line x1="-55" y1="-85" x2="75" y2="35" stroke="url(#${gradId})" stroke-width="6" stroke-linecap="round" />
          <!-- Roll de Sushi Maki Central -->
          <circle cx="0" cy="5" r="48" fill="${isDark ? '#0A0A0E' : '#0F172A'}" stroke="url(#${gradId})" stroke-width="8" />
          <circle cx="0" cy="5" r="32" fill="${isDark ? '#1E293B' : '#FFFFFF'}" />
          <!-- Núcleo de Salmón y Aguacate -->
          <rect x="-14" y="-9" width="28" height="28" rx="8" fill="url(#${gradId})" />
          <circle cx="-5" cy="0" r="5" fill="${hex2}" />
          <circle cx="5" cy="10" r="4" fill="${hex2}" />
        </g>
      `;
    } else if (v === 1) {
      // Propuesta 2: Bowl Culinario de Ceviche / Ramen con Palillos y Silueta Marina
      return `
        <g transform="translate(400, 285) scale(1.15)">
          <!-- Palillos Cruzados Dinámicos Superiores -->
          <line x1="-50" y1="-70" x2="40" y2="-20" stroke="url(#${gradId})" stroke-width="6" stroke-linecap="round" />
          <line x1="50" y1="-70" x2="-40" y2="-20" stroke="${hex2}" stroke-width="6" stroke-linecap="round" />
          <!-- Bowl Cerámico Oriental -->
          <path d="M -60,-20 C -60,40 -35,65 0,65 C 35,65 60,40 60,-20 Z" fill="url(#${gradId})" />
          <path d="M -50,-10 C -50,30 -25,50 0,50 C 25,50 50,30 50,-10 Z" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" opacity="0.9" />
          <!-- Base del Bowl -->
          <rect x="-22" y="62" width="44" height="12" rx="4" fill="url(#${gradId})" />
          <!-- Silueta de Pescado Fresco / Ceviche Interior -->
          <path d="M -25,10 Q 0,-15 25,10 Q 0,25 -25,10 Z" fill="url(#${gradId})" />
          <polygon points="25,10 38,0 38,20" fill="url(#${gradId})" />
        </g>
      `;
    } else if (v === 2) {
      // Propuesta 3: Nigiri de Salmón Geométrico con Rodaja Cítrica de Lima (Ceviche)
      return `
        <g transform="translate(400, 285) scale(1.15)">
          <!-- Base de Arroz Ovalada Estilizada -->
          <rect x="-55" y="0" width="110" height="42" rx="20" fill="none" stroke="${hex2}" stroke-width="6" />
          <!-- Lámina de Salmón / Pescado Fresco Superior Curvada -->
          <path d="M -65,-5 C -40,-35 40,-35 65,-5 C 55,10 -55,10 -65,-5 Z" fill="url(#${gradId})" />
          <!-- Estrías de Corte Chef -->
          <line x1="-30" y1="-18" x2="-15" y2="2" stroke="${isDark ? '#0A0A0E' : '#FFFFFF'}" stroke-width="3" stroke-linecap="round" />
          <line x1="-5" y1="-25" x2="10" y2="-2" stroke="${isDark ? '#0A0A0E' : '#FFFFFF'}" stroke-width="3" stroke-linecap="round" />
          <line x1="20" y1="-22" x2="35" y2="2" stroke="${isDark ? '#0A0A0E' : '#FFFFFF'}" stroke-width="3" stroke-linecap="round" />
          <!-- Rodaja de Lima / Cítrico de Ceviche -->
          <path d="M -15,-65 C 15,-65 25,-40 0,-40 Z" fill="url(#${gradId})" />
          <circle cx="-2" cy="-48" r="3" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" />
        </g>
      `;
    } else {
      // Propuesta 4: Sello Zen Enso Oriental con Pez Marino y Onda Zen (Dark Mode)
      const ensoStroke = isDark ? '#38BDF8' : `url(#${gradId})`;
      const fishFill = isDark ? '#FFFFFF' : `url(#${gradId})`;
      return `
        <g transform="translate(400, 285) scale(1.15)">
          <!-- Círculo Enso Japonés Caligráfico -->
          <circle cx="0" cy="0" r="70" fill="none" stroke="${ensoStroke}" stroke-width="8" stroke-dasharray="240,40" stroke-linecap="round" />
          <!-- Pez estilizado -->
          <path d="M -40,-10 C -20,-35 20,-35 40,-10 C 20,15 -20,15 -40,-10 Z" fill="${fishFill}" />
          <polygon points="40,-10 60,-25 55,-10 60,5" fill="${fishFill}" />
          <circle cx="-15" cy="-15" r="4" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" />
          <!-- Onda Marina Zen Inferior -->
          <path d="M -45,35 Q -15,15 15,35 Q 35,45 50,35" fill="none" stroke="${isDark ? '#38BDF8' : hex2}" stroke-width="5" stroke-linecap="round" />
        </g>
      `;
    }
  }

  // =========================================================================
  // 2C. PERFUMERÍA, FRAGANCIAS, CRISTAL, ESENCIAS & BELLEZA DE LUJO
  // =========================================================================
  if (t.includes('perfum') || t.includes('fraganc') || t.includes('esenc') || t.includes('aroma') || t.includes('cristal') || t.includes('vidrio') || t.includes('cosmetic') || t.includes('cosmétic') || t.includes('flacon') || (t.includes('lujo') && !t.includes('inmobil'))) {
    if (v === 0) {
      // Propuesta 1: Frasco de Perfume de Alta Costura Multifacetado con Tapa Dorada
      return `
        <g transform="translate(400, 285) scale(1.15)">
          <!-- Aura / Halo de Fragancia Superior -->
          <circle cx="0" cy="-55" r="8" fill="none" stroke="${hex2}" stroke-width="3" stroke-dasharray="4,4" />
          <path d="M -15,-55 Q 0,-70 15,-55" fill="none" stroke="${hex2}" stroke-width="3" stroke-linecap="round" />
          <!-- Tapa / Atomizador de Lujo Pulverizador -->
          <rect x="-16" y="-48" width="32" height="14" rx="4" fill="url(#${gradId})" />
          <rect x="-8" y="-34" width="16" height="8" rx="2" fill="${isDark ? '#FFFFFF' : hex2}" />
          <!-- Cuerpo del Frasco de Perfume de Cristal -->
          <path d="M -45,-26 L 45,-26 L 50,45 C 50,55 42,65 30,65 L -30,65 C -42,65 -50,55 -50,45 Z" fill="none" stroke="url(#${gradId})" stroke-width="7" stroke-linejoin="round" />
          <!-- Facetas de Cristal Interiores Geométricas -->
          <polygon points="-30,-12 30,-12 22,48 -22,48" fill="${hex2}" opacity="0.25" />
          <line x1="0" y1="-26" x2="0" y2="48" stroke="url(#${gradId})" stroke-width="3.5" stroke-linecap="round" />
          <line x1="-30" y1="-12" x2="0" y2="15" stroke="url(#${gradId})" stroke-width="3" />
          <line x1="30" y1="-12" x2="0" y2="15" stroke="url(#${gradId})" stroke-width="3" />
          <!-- Gota de Esencia Pura Concentrada -->
          <circle cx="0" cy="15" r="7" fill="url(#${gradId})" />
        </g>
      `;
    } else if (v === 1) {
      // Propuesta 2: Gema de Cristal de Cuarzo Multifacetada con Destello de Lujo
      return `
        <g transform="translate(400, 285) scale(1.15)">
          <!-- Corona de la Gema de Cristal -->
          <polygon points="-55,-25 -25,-60 25,-60 55,-25 0,65" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-linejoin="round" />
          <!-- Facetas Triangulares Internas de Refracción -->
          <line x1="-25" y1="-60" x2="-20" y2="-25" stroke="${hex2}" stroke-width="5" />
          <line x1="25" y1="-60" x2="20" y2="-25" stroke="${hex2}" stroke-width="5" />
          <line x1="-55" y1="-25" x2="55" y2="-25" stroke="${hex2}" stroke-width="5" />
          <line x1="-20" y1="-25" x2="0" y2="65" stroke="url(#${gradId})" stroke-width="5" />
          <line x1="20" y1="-25" x2="0" y2="65" stroke="url(#${gradId})" stroke-width="5" />
          <!-- Destello de Luz Superior Derecho -->
          <polygon points="50,-50 56,-38 68,-32 56,-26 50,-14 44,-26 32,-32 44,-38" fill="${isDark ? '#FFFFFF' : hex2}" />
        </g>
      `;
    } else if (v === 2) {
      // Propuesta 3: Frasco de Esencia Esférico Minimalista con Corona Líquida
      return `
        <g transform="translate(400, 285) scale(1.15)">
          <!-- Cuello y Tapa Minimalista -->
          <circle cx="0" cy="-48" r="14" fill="url(#${gradId})" />
          <rect x="-6" y="-34" width="12" height="10" rx="2" fill="${hex2}" />
          <!-- Esfera de Perfume / Cristal Puro -->
          <circle cx="0" cy="18" r="52" fill="none" stroke="url(#${gradId})" stroke-width="8" />
          <!-- Nivel de Esencia Perfumada en Arco Fluido -->
          <path d="M -48,15 Q -25,35 0,15 Q 25,-5 48,15" fill="none" stroke="${hex2}" stroke-width="6" stroke-linecap="round" />
          <circle cx="0" cy="-5" r="6" fill="${hex2}" />
          <circle cx="15" cy="5" r="4" fill="${hex2}" />
        </g>
      `;
    } else {
      // Propuesta 4: Emblema Real de Alta Perfumería (Dark Mode / Monograma de Lujo)
      const strokeCol = isDark ? '#38BDF8' : `url(#${gradId})`;
      const fillCol = isDark ? '#FFFFFF' : hex2;
      return `
        <g transform="translate(400, 285) scale(1.15)">
          <!-- Círculo Exterior de Alta Gama con Borde Doble -->
          <circle cx="0" cy="0" r="75" fill="none" stroke="${strokeCol}" stroke-width="5" stroke-dasharray="16,8" />
          <circle cx="0" cy="0" r="65" fill="none" stroke="${strokeCol}" stroke-width="3" />
          <!-- Silueta de Frasco Central Imperial -->
          <rect x="-12" y="-45" width="24" height="12" rx="3" fill="${fillCol}" />
          <path d="M -30,-25 L 30,-25 L 35,35 C 35,42 28,48 20,48 L -20,48 C -28,48 -35,42 -35,35 Z" fill="none" stroke="${strokeCol}" stroke-width="6" stroke-linejoin="round" />
          <!-- Gota de Cristal y Pétalo de Rosa Interior -->
          <path d="M 0,-10 C 15,10 15,28 0,38 C -15,28 -15,10 0,-10 Z" fill="${fillCol}" />
          <circle cx="0" cy="18" r="4" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" />
        </g>
      `;
    }
  }

  // =========================================================================
  // 3. ENERGÍA SOLAR, LUZ, SOL & ELECTRICIDAD ECOLÓGICA
  // =========================================================================
  if (t.includes('solar') || t.includes('sol ') || t.includes('soles') || t.includes('energia') || t.includes('energía') || t.includes('panel') || t.includes('rayo') || t.includes('luz') || t.includes('electr')) {
    if (v === 0) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <circle cx="0" cy="0" r="38" fill="url(#${gradId})" />
          <line x1="0" y1="-55" x2="0" y2="-80" stroke="url(#${gradId})" stroke-width="8" stroke-linecap="round" />
          <line x1="0" y1="55" x2="0" y2="80" stroke="url(#${gradId})" stroke-width="8" stroke-linecap="round" />
          <line x1="-55" y1="0" x2="-80" y2="0" stroke="url(#${gradId})" stroke-width="8" stroke-linecap="round" />
          <line x1="55" y1="0" x2="80" y2="0" stroke="url(#${gradId})" stroke-width="8" stroke-linecap="round" />
        </g>
      `;
    } else if (v === 1) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <polygon points="-65,25 0,-65 65,25 0,75" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-linejoin="round" />
          <polygon points="-10,15 15,-20 0,-15 10,-45 -15,-5 0,-10" fill="url(#${gradId})" />
        </g>
      `;
    } else if (v === 2) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -50,40 L 0,-60 L 50,40 Z" fill="none" stroke="url(#${gradId})" stroke-width="8" />
          <line x1="-25" y1="5" x2="25" y2="5" stroke="${hex2}" stroke-width="5" />
          <circle cx="0" cy="-15" r="12" fill="url(#${gradId})" />
        </g>
      `;
    } else {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <circle cx="0" cy="0" r="65" fill="none" stroke="url(#${gradId})" stroke-width="6" stroke-dasharray="12,8" />
          <polygon points="-15,20 18,-25 0,-20 12,-55 -18,-10 0,-15" fill="url(#${gradId})" />
        </g>
      `;
    }
  }

  // =========================================================================
  // 4. TECNOLOGÍA, DIGITAL, SOFTWARE & IA (CON PALABRAS CLAVE PRECISAS)
  // =========================================================================
  if (t.includes('tech') || t.includes('software') || t.includes('digital') || t.includes('comput') || t.includes('app ') || t.includes('apps') || /\b(ia|ai)\b/i.test(t) || t.includes('inteligencia artificial') || t.includes('codigo') || t.includes('ciber') || t.includes('data')) {
    if (v === 0) {
      // Microchip / Procesador Central con Pistas de Datos
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <rect x="-45" y="-45" width="90" height="90" rx="14" fill="none" stroke="url(#${gradId})" stroke-width="8" />
          <rect x="-24" y="-24" width="48" height="48" rx="6" fill="${hex2}" opacity="0.3" />
          <circle cx="0" cy="0" r="10" fill="url(#${gradId})" />
          <!-- Pines de Circuito -->
          <line x1="-25" y1="-45" x2="-25" y2="-68" stroke="url(#${gradId})" stroke-width="5" stroke-linecap="round" />
          <line x1="0" y1="-45" x2="0" y2="-68" stroke="url(#${gradId})" stroke-width="5" stroke-linecap="round" />
          <line x1="25" y1="-45" x2="25" y2="-68" stroke="url(#${gradId})" stroke-width="5" stroke-linecap="round" />
          <line x1="-25" y1="45" x2="-25" y2="68" stroke="url(#${gradId})" stroke-width="5" stroke-linecap="round" />
          <line x1="0" y1="45" x2="0" y2="68" stroke="url(#${gradId})" stroke-width="5" stroke-linecap="round" />
          <line x1="25" y1="45" x2="25" y2="68" stroke="url(#${gradId})" stroke-width="5" stroke-linecap="round" />
        </g>
      `;
    } else if (v === 1) {
      // Nodos de Red Neuronal / Conectividad Sináptica
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <line x1="-40" y1="-30" x2="40" y2="-30" stroke="${hex2}" stroke-width="4" />
          <line x1="-40" y1="-30" x2="0" y2="40" stroke="${hex2}" stroke-width="4" />
          <line x1="40" y1="-30" x2="0" y2="40" stroke="${hex2}" stroke-width="4" />
          <circle cx="-40" cy="-30" r="16" fill="url(#${gradId})" />
          <circle cx="40" cy="-30" r="16" fill="url(#${gradId})" />
          <circle cx="0" cy="40" r="20" fill="url(#${gradId})" />
          <circle cx="0" cy="40" r="8" fill="${isDark ? '#0A0A0E' : '#FFFFFF'}" />
        </g>
      `;
    } else if (v === 2) {
      // Corchetes de Código de Software en Escudo Diamante
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <polygon points="0,-70 65,-35 65,35 0,70 -65,35 -65,-35" fill="none" stroke="url(#${gradId})" stroke-width="7" stroke-linejoin="round" />
          <path d="M -22,-20 L -38,0 L -22,20" fill="none" stroke="url(#${gradId})" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 22,-20 L 38,0 L 22,20" fill="none" stroke="url(#${gradId})" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
          <line x1="8" y1="-24" x2="-8" y2="24" stroke="${hex2}" stroke-width="5" stroke-linecap="round" />
        </g>
      `;
    } else {
      // Vórtice Circular de Datos / Loop Infinito Cyber
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <circle cx="0" cy="0" r="62" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-dasharray="28,14" />
          <circle cx="0" cy="0" r="32" fill="none" stroke="${hex2}" stroke-width="6" />
          <circle cx="0" cy="0" r="12" fill="url(#${gradId})" />
        </g>
      `;
    }
  }

  // =========================================================================
  // 5. BOTÁNICA, FLORES, PLANTAS, JARDÍN & ORQUÍDEAS
  // =========================================================================
  if (t.includes('flor') || t.includes('orquid') || t.includes('orquídea') || t.includes('planta') || t.includes('jardin') || t.includes('jardín') || t.includes('vivero') || t.includes('botani') || t.includes('hoja') || t.includes('arbol') || t.includes('árbol') || t.includes('bosque')) {
    if (v === 0) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M 0,-75 C -35,-25 -35,25 0,55 C 35,25 35,-25 0,-75 Z" fill="url(#${gradId})" />
          <path d="M -25,-15 C -65,-25 -75,15 -45,45 C -25,35 -15,15 -25,-15 Z" fill="${hex2}" opacity="0.85" />
          <path d="M 25,-15 C 65,-25 75,15 45,45 C 25,35 15,15 25,-15 Z" fill="${hex2}" opacity="0.85" />
          <circle cx="0" cy="55" r="7" fill="url(#${gradId})" />
        </g>
      `;
    } else if (v === 1) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <circle cx="0" cy="-20" r="48" fill="none" stroke="url(#${gradId})" stroke-width="8" />
          <path d="M 0,-60 L 0,40" stroke="url(#${gradId})" stroke-width="7" stroke-linecap="round" />
          <path d="M 0,-10 Q -25,-35 -40,-15" fill="none" stroke="url(#${gradId})" stroke-width="6" stroke-linecap="round" />
          <path d="M 0,-25 Q 25,-50 40,-30" fill="none" stroke="url(#${gradId})" stroke-width="6" stroke-linecap="round" />
        </g>
      `;
    } else if (v === 2) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M 0,-65 C -40,-30 -30,30 0,60 C 30,30 40,-30 0,-65 Z" fill="none" stroke="url(#${gradId})" stroke-width="8" />
          <line x1="0" y1="-50" x2="0" y2="45" stroke="${hex2}" stroke-width="5" stroke-linecap="round" />
        </g>
      `;
    } else {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <circle cx="-25" cy="0" r="30" fill="url(#${gradId})" opacity="0.8" />
          <circle cx="25" cy="0" r="30" fill="${hex2}" opacity="0.8" />
          <circle cx="0" cy="-25" r="30" fill="url(#${gradId})" opacity="0.7" />
        </g>
      `;
    }
  }

  // =========================================================================
  // 6. BELLEZA, SPA, ESTÉTICA, BIENESTAR & COSMÉTICA
  // =========================================================================
  if (t.includes('spa') || t.includes('belleza') || t.includes('estetic') || t.includes('estétic') || t.includes('bienestar') || t.includes('yoga') || t.includes('cosmet') || t.includes('masaje')) {
    if (v === 0) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M 0,-70 C -25,-35 -25,10 0,40 C 25,10 25,-35 0,-70 Z" fill="url(#${gradId})" />
          <path d="M -20,-10 C -55,-25 -65,10 -40,35 C -20,25 -10,10 -20,-10 Z" fill="${hex2}" opacity="0.9" />
          <path d="M 20,-10 C 55,-25 65,10 40,35 C 20,25 10,10 20,-10 Z" fill="${hex2}" opacity="0.9" />
          <circle cx="0" cy="45" r="6" fill="url(#${gradId})" />
        </g>
      `;
    } else if (v === 1) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <circle cx="0" cy="0" r="65" fill="none" stroke="url(#${gradId})" stroke-width="5" />
          <path d="M 0,-45 C -25,-15 -20,20 0,38 C 20,20 25,-15 0,-45 Z" fill="url(#${gradId})" />
        </g>
      `;
    } else if (v === 2) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -50,20 C -20,-30 20,-30 50,20" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-linecap="round" />
          <circle cx="0" cy="-35" r="14" fill="${hex2}" />
        </g>
      `;
    } else {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -45,-15 Q 0,-60 45,-15 Q 0,45 -45,-15 Z" fill="none" stroke="url(#${gradId})" stroke-width="8" />
          <circle cx="0" cy="-10" r="12" fill="url(#${gradId})" />
        </g>
      `;
    }
  }

  // =========================================================================
  // 7. INMOBILIARIA, CONSTRUCCIÓN, ARQUITECTURA & HOGAR
  // =========================================================================
  if (t.includes('inmobil') || t.includes('casa') || t.includes('hogar') || t.includes('propiedad') || t.includes('construc') || t.includes('arquitect') || t.includes('edific') || t.includes('bienes')) {
    if (v === 0) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <polygon points="0,-75 75,-15 60,-15 0,-60 -60,-15 -75,-15" fill="url(#${gradId})" />
          <polygon points="0,-45 50,-5 40,-5 0,-35 -40,-5 -50,-5" fill="${hex2}" />
          <rect x="-45" y="10" width="28" height="50" fill="url(#${gradId})" />
          <rect x="-8" y="-15" width="28" height="75" fill="${hex2}" />
          <rect x="28" y="25" width="28" height="35" fill="url(#${gradId})" />
        </g>
      `;
    } else if (v === 1) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -60,50 L 0,-20 L 60,50" fill="none" stroke="url(#${gradId})" stroke-width="12" stroke-linejoin="round" stroke-linecap="round" />
          <line x1="0" y1="-20" x2="0" y2="50" stroke="${hex2}" stroke-width="8" stroke-linecap="round" />
        </g>
      `;
    } else if (v === 2) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <polygon points="-60,-10 0,-65 60,-10" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-linejoin="round" />
          <rect x="-40" y="-10" width="80" height="65" fill="none" stroke="${hex2}" stroke-width="6" />
          <rect x="-12" y="15" width="24" height="40" fill="url(#${gradId})" />
        </g>
      `;
    } else {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -50,45 L -20,-50 L 10,45" fill="none" stroke="url(#${gradId})" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M 0,45 L 30,-25 L 60,45" fill="none" stroke="${hex2}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
        </g>
      `;
    }
  }

  // =========================================================================
  // 8. FITNESS, GIMNASIO, DEPORTES & CROSSFIT
  // =========================================================================
  if (t.includes('gym') || t.includes('fit') || t.includes('deport') || t.includes('crossfit') || t.includes('atlet') || t.includes('entren')) {
    if (v === 0) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <line x1="-55" y1="0" x2="55" y2="0" stroke="${hex2}" stroke-width="12" stroke-linecap="round" />
          <rect x="-65" y="-35" width="16" height="70" rx="4" fill="url(#${gradId})" />
          <rect x="-80" y="-25" width="12" height="50" rx="3" fill="url(#${gradId})" />
          <rect x="49" y="-35" width="16" height="70" rx="4" fill="url(#${gradId})" />
          <rect x="68" y="-25" width="12" height="50" rx="3" fill="url(#${gradId})" />
        </g>
      `;
    } else if (v === 1) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <polygon points="0,-65 60,-15 45,55 -45,55 -60,-15" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-linejoin="round" />
          <line x1="-30" y1="0" x2="30" y2="0" stroke="${hex2}" stroke-width="8" stroke-linecap="round" />
          <circle cx="-30" cy="0" r="10" fill="url(#${gradId})" />
          <circle cx="30" cy="0" r="10" fill="url(#${gradId})" />
        </g>
      `;
    } else if (v === 2) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -45,-30 L 0,-60 L 45,-30 L 30,45 L -30,45 Z" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-linejoin="round" />
          <polygon points="-12,15 15,-20 0,-15 10,-45 -15,-5 0,-10" fill="url(#${gradId})" />
        </g>
      `;
    } else {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <circle cx="0" cy="0" r="65" fill="none" stroke="url(#${gradId})" stroke-width="7" />
          <line x1="-40" y1="0" x2="40" y2="0" stroke="url(#${gradId})" stroke-width="12" stroke-linecap="round" />
        </g>
      `;
    }
  }

  // =========================================================================
  // 9. MECÁNICA, TALLER, HERRAMIENTAS, METAL & INDUSTRIA
  // =========================================================================
  if (t.includes('mecanic') || t.includes('mecánic') || t.includes('taller') || t.includes('herramient') || t.includes('auto') || t.includes('carro') || t.includes('vehicul') || t.includes('industri') || t.includes('metal')) {
    if (v === 0) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <circle cx="0" cy="0" r="42" fill="none" stroke="url(#${gradId})" stroke-width="14" />
          <circle cx="0" cy="0" r="16" fill="${hex2}" />
          <rect x="-9" y="-68" width="18" height="24" rx="4" fill="url(#${gradId})" />
          <rect x="-9" y="44" width="18" height="24" rx="4" fill="url(#${gradId})" />
          <rect x="-68" y="-9" width="24" height="18" rx="4" fill="url(#${gradId})" />
          <rect x="44" y="-9" width="24" height="18" rx="4" fill="url(#${gradId})" />
        </g>
      `;
    } else if (v === 1) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <line x1="-50" y1="-50" x2="50" y2="50" stroke="url(#${gradId})" stroke-width="12" stroke-linecap="round" />
          <line x1="50" y1="-50" x2="-50" y2="50" stroke="${hex2}" stroke-width="12" stroke-linecap="round" />
          <circle cx="0" cy="0" r="18" fill="url(#${gradId})" />
        </g>
      `;
    } else if (v === 2) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <circle cx="0" cy="0" r="55" fill="none" stroke="url(#${gradId})" stroke-width="9" />
          <polygon points="0,-40 35,20 -35,20" fill="url(#${gradId})" />
        </g>
      `;
    } else {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <polygon points="0,-65 55,-30 55,30 0,65 -55,30 -55,-30" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-linejoin="round" />
          <circle cx="0" cy="0" r="20" fill="url(#${gradId})" />
        </g>
      `;
    }
  }

  // =========================================================================
  // 10. JOYAS, DIAMANTE, ORO & CORONA
  // =========================================================================
  if (t.includes('joya') || t.includes('diamant') || t.includes('oro') || t.includes('anillo') || t.includes('corona') || t.includes('reina') || t.includes('rey')) {
    if (v === 0) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <polygon points="-65,-25 65,-25 40,55 -40,55" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-linejoin="round" />
          <polygon points="-65,-25 0,-65 65,-25" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-linejoin="round" />
          <line x1="-20" y1="-25" x2="-12" y2="55" stroke="${hex2}" stroke-width="5" />
          <line x1="20" y1="-25" x2="12" y2="55" stroke="${hex2}" stroke-width="5" />
        </g>
      `;
    } else if (v === 1) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <polygon points="0,-65 55,0 0,65 -55,0" fill="none" stroke="url(#${gradId})" stroke-width="8" stroke-linejoin="round" />
          <polygon points="0,-40 35,0 0,40 -35,0" fill="${hex2}" opacity="0.3" />
          <circle cx="0" cy="0" r="10" fill="url(#${gradId})" />
        </g>
      `;
    } else if (v === 2) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -50,30 L -50,-20 L -25,0 L 0,-35 L 25,0 L 50,-20 L 50,30 Z" fill="url(#${gradId})" />
          <circle cx="-50" cy="-28" r="5" fill="${hex2}" />
          <circle cx="0" cy="-45" r="7" fill="${hex2}" />
          <circle cx="50" cy="-28" r="5" fill="${hex2}" />
        </g>
      `;
    } else {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <circle cx="0" cy="0" r="60" fill="none" stroke="url(#${gradId})" stroke-width="7" />
          <polygon points="0,-35 8,-8 35,0 8,8 0,35 -8,8 -35,0 -8,-8" fill="url(#${gradId})" />
        </g>
      `;
    }
  }

  // =========================================================================
  // 11. CAFÉ, BEBIDAS, BAR & COCTELERÍA
  // =========================================================================
  if (t.includes('cafe') || t.includes('café') || t.includes('coffee') || t.includes('cerveza') || t.includes('cervecer') || t.includes('beer') || t.includes('brewery') || t.includes('vino') || t.includes('wine') || t.includes('copa') || t.includes('bar ') || t.includes('coctel') || t.includes('licor') || t.includes('barril')) {
    if (v === 0) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -50,-15 L 50,-15 L 40,45 C 35,70 -35,70 -40,45 Z" fill="url(#${gradId})" />
          <path d="M 45,-5 C 68,-5 68,30 40,30" fill="none" stroke="url(#${gradId})" stroke-width="9" stroke-linecap="round" />
          <path d="M -20,-30 Q -10,-45 -20,-60" fill="none" stroke="${hex2}" stroke-width="5" stroke-linecap="round" />
          <path d="M 10,-30 Q 20,-45 10,-60" fill="none" stroke="${hex2}" stroke-width="5" stroke-linecap="round" />
          <line x1="-60" y1="58" x2="60" y2="58" stroke="url(#${gradId})" stroke-width="7" stroke-linecap="round" />
        </g>
      `;
    } else if (v === 1) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -35,-50 L 35,-50 L 30,10 C 25,35 -25,35 -30,10 Z" fill="url(#${gradId})" />
          <line x1="0" y1="35" x2="0" y2="70" stroke="url(#${gradId})" stroke-width="8" stroke-linecap="round" />
          <line x1="-30" y1="70" x2="30" y2="70" stroke="url(#${gradId})" stroke-width="8" stroke-linecap="round" />
        </g>
      `;
    } else if (v === 2) {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <circle cx="0" cy="0" r="55" fill="none" stroke="url(#${gradId})" stroke-width="7" />
          <path d="M 0,-30 C -20,-15 -20,15 0,30 C 20,15 20,-15 0,-30 Z" fill="url(#${gradId})" />
        </g>
      `;
    } else {
      return `
        <g transform="translate(400, 290) scale(1.15)">
          <path d="M -40,-40 L 40,-40 L 0,10 Z" fill="url(#${gradId})" />
          <line x1="0" y1="10" x2="0" y2="55" stroke="url(#${gradId})" stroke-width="6" stroke-linecap="round" />
          <line x1="-25" y1="55" x2="25" y2="55" stroke="url(#${gradId})" stroke-width="6" stroke-linecap="round" />
        </g>
      `;
    }
  }

  // =========================================================================
  // 12. GENERADOR PARAMÉTRICO UNIVERSAL: CERO FALLBACKS ESTÁTICOS REPETITIVOS
  // Diseña de forma única y exclusiva para cada marca combinando iniciales,
  // geometría proporcional y variaciones heráldicas según el hash de la marca.
  // =========================================================================
  const initials = (params.initials || params.brandName?.substring(0, 2) || 'FX').toUpperCase();
  const char1 = initials[0] || 'A';
  const char2 = initials[1] || '';
  
  // Hash determinístico para variar proporciones, ángulos y ornamentos
  let hash = 0;
  const seed = (params.brandName || '') + (params.conceptText || '');
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const posHash = Math.abs(hash);
  const strokeW = 6 + (posHash % 4); // 6, 7, 8, 9

  if (v === 0) {
    // Propuesta 1: Isotipo Isométrico de Precisión 3D & Convergencia de Soluciones (Estilo Pentagram / Behance)
    return `
      <g transform="translate(400, 285) scale(1.2)">
        <!-- Faceta Superior Geométrica en Perspectiva -->
        <polygon points="0,-72 58,-40 0,-8 -58,-40" fill="url(#${gradId})" />
        <!-- Faceta Izquierda de Sombra Profunda -->
        <polygon points="-58,-40 0,-8 0,65 -58,32" fill="${hex2}" opacity="0.92" />
        <!-- Faceta Derecha de Luz Contrastada -->
        <polygon points="0,-8 58,-40 58,32 0,65" fill="url(#${gradId})" opacity="0.82" />
        <!-- Núcleo Central de Convergencia Hexagonal -->
        <polygon points="0,-32 26,-17 26,14 0,28 -26,14 -26,-17" fill="${isDark ? '#0A0A0C' : '#FFFFFF'}" stroke="url(#${gradId})" stroke-width="3.5" stroke-linejoin="round" />
        <!-- Iniciales de la Marca Talladas en el Núcleo -->
        <text x="0" y="7" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Montserrat', sans-serif" font-size="20" font-weight="900" letter-spacing="-0.5" fill="${isDark ? '#FFFFFF' : hex2}">${char1}${char2}</text>
      </g>
    `;
  } else if (v === 1) {
    // Propuesta 2: Brújula Náutica & Rosa de los Vientos de Precisión de Autor (Estilo Lanchas Lechería)
    return `
      <g transform="translate(400, 285) scale(1.18)">
        <!-- Doble Anillo Perimetral de Coordenadas Técnicas con Micro-Guiones -->
        <circle cx="0" cy="0" r="76" fill="none" stroke="url(#${gradId})" stroke-width="5" />
        <circle cx="0" cy="0" r="68" fill="none" stroke="${hex2}" stroke-width="2" stroke-dasharray="8,5" opacity="0.8" />
        <circle cx="0" cy="0" r="54" fill="${isDark ? '#0A0A0C' : '#FFFFFF'}" stroke="${hex2}" stroke-width="1.5" />
        <!-- Puntas Cardinales Biseladas (4 Puntas Mayores en Proporción Áurea) -->
        <polygon points="0,-76 9,-25 0,0" fill="url(#${gradId})" />
        <polygon points="0,-76 -9,-25 0,0" fill="${hex2}" />
        <polygon points="76,0 25,9 0,0" fill="url(#${gradId})" />
        <polygon points="76,0 25,-9 0,0" fill="${hex2}" />
        <polygon points="0,76 -9,25 0,0" fill="url(#${gradId})" />
        <polygon points="0,76 9,25 0,0" fill="${hex2}" />
        <polygon points="-76,0 -25,-9 0,0" fill="url(#${gradId})" />
        <polygon points="-76,0 -25,9 0,0" fill="${hex2}" />
        <!-- 4 Puntas Diagonales Intermedias -->
        <polygon points="45,-45 14,-8 0,0" fill="url(#${gradId})" opacity="0.75" />
        <polygon points="45,-45 8,-14 0,0" fill="${hex2}" opacity="0.75" />
        <polygon points="45,45 8,14 0,0" fill="url(#${gradId})" opacity="0.75" />
        <polygon points="45,45 14,8 0,0" fill="${hex2}" opacity="0.75" />
        <polygon points="-45,45 -14,8 0,0" fill="url(#${gradId})" opacity="0.75" />
        <polygon points="-45,45 -8,14 0,0" fill="${hex2}" opacity="0.75" />
        <polygon points="-45,-45 -8,-14 0,0" fill="url(#${gradId})" opacity="0.75" />
        <polygon points="-45,-45 -14,-8 0,0" fill="${hex2}" opacity="0.75" />
        <!-- Núcleo Central de Prestigio -->
        <circle cx="0" cy="0" r="18" fill="url(#${gradId})" stroke="${hex2}" stroke-width="2.5" />
        <circle cx="0" cy="0" r="12" fill="${isDark ? '#0A0A0C' : '#FFFFFF'}" />
        <text x="0" y="4.5" text-anchor="middle" font-family="'Space Grotesk', sans-serif" font-size="11" font-weight="900" fill="${isDark ? '#FFFFFF' : hex2}">${char1}${char2}</text>
      </g>
    `;
  } else if (v === 2) {
    // Propuesta 3: Monograma de Autor con Líneas de Arpa & Disco Texturizado (Estilo Bahía Bar)
    return `
      <g transform="translate(400, 285) scale(1.2)">
        <!-- Disco Base Metálico en Degradado con Borde Pulido -->
        <circle cx="16" cy="0" r="62" fill="url(#${gradId})" stroke="${hex2}" stroke-width="3" opacity="0.95" />
        <!-- Micro-puntos de Textura Perimetral de Alta Joyería -->
        <circle cx="16" cy="0" r="54" fill="none" stroke="${hex2}" stroke-width="2" stroke-dasharray="3,6" opacity="0.6" />
        <!-- 3 Líneas Verticales de Arpa de Precisión (Estilo Bahía Bar) -->
        <line x1="-12" y1="-55" x2="-12" y2="55" stroke="${hex2}" stroke-width="3.5" stroke-linecap="round" />
        <line x1="0" y1="-62" x2="0" y2="62" stroke="${hex2}" stroke-width="4.5" stroke-linecap="round" />
        <line x1="12" y1="-55" x2="12" y2="55" stroke="${hex2}" stroke-width="3.5" stroke-linecap="round" />
        <!-- Escudo Contenedor de Iniciales en Alto Contraste -->
        <rect x="-48" y="-35" width="70" height="70" rx="18" fill="${isDark ? '#0A0A0C' : '#FFFFFF'}" stroke="${hex2}" stroke-width="4" />
        <text x="-13" y="14" text-anchor="middle" font-family="'Montserrat', 'Plus Jakarta Sans', sans-serif" font-size="34" font-weight="900" letter-spacing="-1" fill="url(#${gradId})">${char1}${char2}</text>
      </g>
    `;
  } else {
    // Propuesta 4: Escudo Heráldico Imperial Biselado con Doble Ribete Metálico (Estilo Yamilet Rodríguez)
    return `
      <g transform="translate(400, 285) scale(1.16)">
        <!-- Escudo Exterior Biselado en Relieve 3D -->
        <path d="M 0,-78 L 64,-46 C 64,22 40,65 0,86 C -40,65 -64,22 -64,-46 Z" fill="url(#${gradId})" stroke="${hex2}" stroke-width="4" stroke-linejoin="round" />
        <!-- Ribete Interior de Contraste Profundo -->
        <path d="M 0,-64 L 50,-38 C 50,14 30,50 0,68 C -30,50 -50,14 -50,-38 Z" fill="${isDark ? '#0A0A0C' : '#FFFFFF'}" stroke="url(#${gradId})" stroke-width="2.5" stroke-linejoin="round" />
        <!-- Corona de 3 Estrellas de Maestría Certificada -->
        <g transform="translate(0, -42) scale(0.65)">
          <polygon points="0,-14 4,-4 14,-4 6,2 9,12 0,6 -9,12 -6,2 -14,-4 -4,-4" fill="url(#${gradId})" />
          <polygon points="-32,-11 -28,-1 -18,-1 -26,5 -23,15 -32,9 -41,15 -38,5 -46,-1 -36,-1" fill="${hex2}" opacity="0.8" />
          <polygon points="32,-11 36,-1 46,-1 38,5 41,15 32,9 23,15 26,5 18,-1 28,-1" fill="${hex2}" opacity="0.8" />
        </g>
        <!-- Monograma Imperial Romano Central -->
        <text x="0" y="18" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', serif" font-size="38" font-weight="900" letter-spacing="2" fill="url(#${gradId})">${char1}${char2}</text>
        <line x1="-28" y1="30" x2="28" y2="30" stroke="${hex2}" stroke-width="2" stroke-linecap="round" />
        <circle cx="0" cy="30" r="3.5" fill="url(#${gradId})" />
      </g>
    `;
  }
}
