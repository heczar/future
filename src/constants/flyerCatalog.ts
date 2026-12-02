/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * FUTURA FLYER TEMPLATE & INSPIRATION CATALOG (HIGH-IMPACT COMMERCIAL FLYER ENGINE)
 * Catálogo masivo de plantillas comerciales reales, arquetipos visuales y
 * texturas de ultra-alta definición 8K para generación
 * de flyers publicitarios de alto impacto comercial con Ideogram 3.0.
 */

export interface FlyerTemplateItem {
  id: string;
  title: string;
  category: string;
  categoryName: string;
  icon: string;
  headline: string;
  subheadline?: string;
  productLines: string[];
  ctaText: string;
  location?: string;
  contactLine?: string;
  magnificTexture: string;
  cannesArtStyle: string;
  lightingDescription: string;
  colorSuggestion: string;
  recommendedAspect: '4:5' | '9:16' | '1:1';
  tags: string[];
}

export interface FlyerCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export const FLYER_CATEGORIES: FlyerCategory[] = [
  {
    id: 'all',
    name: 'Todas las Plantillas',
    icon: '✨',
    description: 'Explora toda la colección de inspiración publicitaria comercial'
  },
  {
    id: 'gastronomia',
    name: 'Gastronomía & Delivery',
    icon: '🍔',
    description: 'Burgers, pizzas, sushi, desayunos criollos y repostería gourmet'
  },
  {
    id: 'retail_moda',
    name: 'Retail, Moda & Calzado',
    icon: '🛍️',
    description: 'Streetwear, sneakers exclusivos, boutiques, trajes y accesorios'
  },
  {
    id: 'ofertas_flash',
    name: 'Ofertas 2x1 & Descuentos',
    icon: '⚡',
    description: 'Promociones flash, 2x1 quincenal, Black Friday y liquidaciones'
  },
  {
    id: 'gran_apertura',
    name: 'Gran Apertura & Sedes',
    icon: '🚀',
    description: 'Inauguraciones oficiales, cócteles de apertura y nuevas sedes'
  },
  {
    id: 'joyeria_lujo',
    name: 'Lujo, Joyería & Relojes',
    icon: '💎',
    description: 'Diamantes, relojería suiza, perfumes importados y alta gama'
  },
  {
    id: 'tecnologia',
    name: 'Tecnología & Celulares',
    icon: '💻',
    description: 'Smartphones, servicio técnico express en 30 min y computación'
  },
  {
    id: 'salud_belleza',
    name: 'Salud, Belleza & Barbería',
    icon: '💇',
    description: 'Barbería VIP, pestañas y cejas, estética facial y odontología'
  },
  {
    id: 'automotriz',
    name: 'Automotriz & Detailing',
    icon: '🚗',
    description: 'Autolavado VIP, repuestos, cambio de aceite y baterías'
  },
  {
    id: 'bodegon',
    name: 'Bodegón & Supermercado',
    icon: '🛒',
    description: 'Combos familiares de víveres, licores prémium y charcutería'
  },
  {
    id: 'eventos',
    name: 'Eventos & Fin de Semana',
    icon: '🎉',
    description: 'Noches de DJ, catas de vino, bazares y stand-up comedy'
  }
];

export const FLYER_CATALOG_TEMPLATES: FlyerTemplateItem[] = [
  // ── 1. GASTRONOMÍA & DELIVERY ──
  {
    id: 'gastro-smash-burger',
    title: 'Smash Burger Suprema & Papas Trufadas',
    category: 'gastronomia',
    categoryName: 'Gastronomía & Delivery',
    icon: '🍔',
    headline: 'SMASH BURGER SUPREMA',
    subheadline: 'Carne Angus 100% a la Plancha con Queso Cheddar Fundido',
    productLines: ['Combo Doble $8.99', 'Papas Rústicas Bs. 450', 'Bebida Refrescante Gratis'],
    ctaText: '¡PIDE YA POR WHATSAPP!',
    location: 'Las Mercedes, Caracas · Delivery Gratis',
    contactLine: 'WhatsApp: +58 412 000-0000',
    magnificTexture: 'Micro-Textura 8K Gourmet Sizzle: queso cheddar derretido burbujeante, carne jugosa con costra caramelizada, pan brioche brillante y gotas de condensación helada en el vaso',
    cannesArtStyle: 'Editorial Gourmet Chiaroscuro de Lujo',
    lightingDescription: 'Iluminación dramática de estudio con luz de recorte cálida y fondo en pizarra volcánica oscura',
    colorSuggestion: 'Ámbar dorado, rojo apetitoso y negro ónix',
    recommendedAspect: '4:5',
    tags: ['Hamburguesas', 'Comida Rápida', 'Delivery', 'Combo', 'Promo']
  },
  {
    id: 'gastro-pizza-leña',
    title: 'Pizza Napolitana al Horno de Leña 2x1',
    category: 'gastronomia',
    categoryName: 'Gastronomía & Delivery',
    icon: '🍕',
    headline: 'PIZZA A LA LEÑA 2X1',
    subheadline: 'Masa Madre Fermentada 48 Horas con Mozzarella de Búfala',
    productLines: ['2 Pizzas Familiares $15', 'Margarita Especial Bs. 550', 'Envío Gratis en la Zona'],
    ctaText: '¡ORDENA TU 2X1 HOY!',
    location: 'El Viñedo, Valencia · Horno Encendido',
    contactLine: 'Tel: 0241-000-0000 | @PizzaArtesanal',
    magnificTexture: 'Micro-Textura 8K Artisan Crust: masa con motas leopardo tostadas por horno de leña, albahaca fresca brillante con gotas de aceite de oliva extravirgen',
    cannesArtStyle: 'Fotografía Gastronómica Rústica de Revista',
    lightingDescription: 'Resplandor cálido de brasas y luz de ventana lateral orgánica',
    colorSuggestion: 'Rojo tomate San Marzano, verde albahaca y madera rústica',
    recommendedAspect: '4:5',
    tags: ['Pizza', '2x1', 'Masa Madre', 'Italiana', 'Promoción']
  },
  {
    id: 'gastro-sushi-experience',
    title: 'Sushi Bar & Experiencia Omakase',
    category: 'gastronomia',
    categoryName: 'Gastronomía & Delivery',
    icon: '🍣',
    headline: 'SUSHI NIGHT EXPERIENCE',
    subheadline: 'Barco Especial de 30 Piezas con Salmón Fresco y Rolls Tempura',
    productLines: ['Barco Imperial $24.99', 'Rolls Especiales Bs. 620', 'Postre Mochi Incluido'],
    ctaText: 'RESERVA O PIDE DELIVERY',
    location: 'Altamira, Caracas · Barra de Sushi VIP',
    contactLine: 'WhatsApp: +58 424 000-0000',
    magnificTexture: 'Micro-Textura 8K Ultra-Gloss: textura cristalina del corte de salmón fresco, semillas de sésamo tostadas al macro y lajas de pizarra negra pulida con agua',
    cannesArtStyle: 'Minimalismo Japonés Contemporáneo',
    lightingDescription: 'Luz cenital focalizada en el plato con sombras suaves y contraste negro puro',
    colorSuggestion: 'Negro obsidiana, naranja salmón y verde wasabi suave',
    recommendedAspect: '4:5',
    tags: ['Sushi', 'Japonesa', 'Salmón', 'Noche', 'Gourmet']
  },
  {
    id: 'gastro-desayuno-criollo',
    title: 'Desayunos Criollos & Café de Especialidad',
    category: 'gastronomia',
    categoryName: 'Gastronomía & Delivery',
    icon: '☕',
    headline: 'DESAYUNOS CRIOLLOS',
    subheadline: 'Arepas Tostaditas con Queso de Mano, Carne Mechada y Café Latte',
    productLines: ['Plato Criollo $6.50', 'Arepa Reina Pepiada Bs. 290', 'Café Latte $2.00'],
    ctaText: '¡EMPIEZA TU DÍA CON SABOR!',
    location: 'Barquisimeto · Abierto desde las 7:00 AM',
    contactLine: 'Pedidos: +58 414 000-0000',
    magnificTexture: 'Micro-Textura 8K Morning Light: vapor aromático saliendo de la taza de café con arte latte perfecto, queso blanco rallado y mantequilla derretida',
    cannesArtStyle: 'Atmósfera Golden Hour Mañanera',
    lightingDescription: 'Luz solar matutina difusa que entra por ventanal de madera',
    colorSuggestion: 'Café moca, amarillo mantequilla y blanco crema',
    recommendedAspect: '4:5',
    tags: ['Desayuno', 'Arepas', 'Café', 'Criollo', 'Mañanas']
  },

  // ── 2. RETAIL, MODA & CALZADO ──
  {
    id: 'retail-streetwear-drop',
    title: 'Streetwear Drop Urbano: Nueva Colección',
    category: 'retail_moda',
    categoryName: 'Retail, Moda & Calzado',
    icon: '👕',
    headline: 'NUEVA COLECCIÓN DROP 2026',
    subheadline: 'Hoodies Oversize de Algodón Pesado y Remeras Gráficas de Edición Limitada',
    productLines: ['Hoodies Pesados $38', 'Tees Oversize Bs. 850', 'Envíos Nacionales MRW / Zoom'],
    ctaText: 'COMPRA ONLINE AHORA',
    location: 'Showroom Chacao · Tienda Online 24/7',
    contactLine: 'DM @MarcaUrbana | WhatsApp: +58 412 111-2222',
    magnificTexture: 'Micro-Textura 8K Textile Macro: trama de hilo de algodón de 400 GSM, costuras reforzadas de precisión y caída natural de la tela en estudio',
    cannesArtStyle: 'Campaña Publicitaria Editorial Urbana',
    lightingDescription: 'Luz de pasarela de moda con contrastes directos y sombras limpias',
    colorSuggestion: 'Negro mate, blanco puro y acento azul cobalto',
    recommendedAspect: '4:5',
    tags: ['Moda', 'Streetwear', 'Ropa', 'Nueva Colección', 'Oversize']
  },
  {
    id: 'retail-sneakers-hype',
    title: 'Sneakers Exclusivos & Calzado Deportivo',
    category: 'retail_moda',
    categoryName: 'Retail, Moda & Calzado',
    icon: '👟',
    headline: 'SNEAKERS EXCLUSIVOS',
    subheadline: 'Calzado Deportivo 100% Original con Certificado de Autenticidad',
    productLines: ['Modelos Retro $65 - $120', 'Calzado Running Bs. 1.850', 'Entregas Personales'],
    ctaText: 'SOLICITA TU TALLA POR WHATSAPP',
    location: 'Maracaibo · Envíos a Toda Venezuela',
    contactLine: 'WhatsApp: +58 416 000-0000',
    magnificTexture: 'Micro-Textura 8K Sneaker Detail: textura del cuero genuino mikro-poroso, suela de goma con relieve nítido y cordones reflectantes con specular highlights',
    cannesArtStyle: 'Cartel de Publicidad Deportiva Global',
    lightingDescription: 'Iluminación volumétrica con pedestales flotantes y reflejos en acrílico',
    colorSuggestion: 'Gris titanio, rojo carmesí y negro profundo',
    recommendedAspect: '4:5',
    tags: ['Zapatos', 'Sneakers', 'Deporte', 'Calzado', 'Originales']
  },
  {
    id: 'retail-boutique-dama',
    title: 'Boutique Femenina & Vestidos Elegantes',
    category: 'retail_moda',
    categoryName: 'Retail, Moda & Calzado',
    icon: '👗',
    headline: 'ELEGANCIA & TENDENCIA',
    subheadline: 'Vestidos de Gala, Conjuntos de Lino y Accesorios para Brillar',
    productLines: ['Vestidos de Fiesta $45', 'Conjuntos de Lino Bs. 1.450', 'Accesorios de Lujo'],
    ctaText: 'VISITA NUESTRO SHOWROOM',
    location: 'Centro Sambil, Caracas · Nivel Autopista',
    contactLine: 'Instagram: @BoutiqueElegance',
    magnificTexture: 'Micro-Textura 8K Silk & Satin: brillo fluido de la tela satinada, pliegues arquitectónicos suaves y texturas florales bordadas con micro-detalles',
    cannesArtStyle: 'Revista de Alta Costura Parisina',
    lightingDescription: 'Luz envolvente suave de beauty dish con reflejos dorados sutiles',
    colorSuggestion: 'Rosa blush, champagne suave y dorado cálido',
    recommendedAspect: '4:5',
    tags: ['Boutique', 'Dama', 'Vestidos', 'Elegante', 'Moda Femenina']
  },

  // ── 3. OFERTAS 2X1 & DESCUENTOS FLASH ──
  {
    id: 'promo-2x1-flash',
    title: 'Mega Promo 2x1 Flash: Solo por 48 Horas',
    category: 'ofertas_flash',
    categoryName: 'Ofertas 2x1 & Descuentos',
    icon: '⚡',
    headline: '¡PROMO 2X1 SOLO POR HOY!',
    subheadline: 'Compra Uno y Llévate el Segundo Completamente Gratis en Todo el Menú',
    productLines: ['2x1 en Todos los Combos', 'Precios desde $5.99 / Bs. 300', 'Hasta Agotar Stock'],
    ctaText: '¡APROVECHA ANTES QUE TERMINE!',
    location: 'Todas Nuestras Sucursales y Delivery',
    contactLine: 'WhatsApp Pedidos: +58 414 999-8888',
    magnificTexture: 'Micro-Textura 8K Pop Dynamic: destellos comerciales luminosos de neón, pedestales reflectantes tipo espejo y sombras nítidas de alto impacto de retail',
    cannesArtStyle: 'Retail Pop Explosivo & Alto Impacto Comercial',
    lightingDescription: 'Focos de estadio brillantes con luces de neón en los colores de la marca',
    colorSuggestion: 'Amarillo sol intenso, rojo vibrante y blanco',
    recommendedAspect: '4:5',
    tags: ['2x1', 'Promo', 'Flash', 'Oferta', 'Ahorro']
  },
  {
    id: 'promo-descuento-50',
    title: 'Gran Liquidación: Hasta 50% de Descuento',
    category: 'ofertas_flash',
    categoryName: 'Ofertas 2x1 & Descuentos',
    icon: '🏷️',
    headline: 'HASTA 50% DE DESCUENTO',
    subheadline: 'Liquidación Total de Temporada en Toda la Tienda por Tiempo Limitado',
    productLines: ['Descuentos del 30% al 50%', 'Precios de Locura en Bs. y $', 'Aceptamos Pago Móvil y Zelle'],
    ctaText: '¡CORRE POR TUS FAVORITOS!',
    location: 'Boulevard de Sabana Grande, Caracas',
    contactLine: 'Info y Catálogo al WhatsApp',
    magnificTexture: 'Micro-Textura 8K High-Contrast Graphics: tarjetas de precio estilizadas con acabado mate de lujo, tipografía en relieve 3D brillante y pedestales limpios',
    cannesArtStyle: 'Cartel de Rebajas Internacional de Lujo',
    lightingDescription: 'Luz superior teatral focalizada en el centro del afiche',
    colorSuggestion: 'Rojo bermellón, blanco puro y negro obsidiana',
    recommendedAspect: '4:5',
    tags: ['50% Off', 'Descuento', 'Liquidación', 'Rebajas', 'Tienda']
  },
  {
    id: 'promo-quincena-familiar',
    title: 'Combos de Quincena & Ahorro Familiar',
    category: 'ofertas_flash',
    categoryName: 'Ofertas 2x1 & Descuentos',
    icon: '🪙',
    headline: 'COMBOS DE QUINCENA',
    subheadline: 'El Mayor Rendimiento para tu Bolsillo con Productos de Primera',
    productLines: ['Súper Combo $19.99', 'Ahorro Garantizado Bs. 980', 'Regalo Sorpresa Incluido'],
    ctaText: '¡PIDE TU COMBO AHORA!',
    location: 'San Cristóbal, Táchira · Reparto a Domicilio',
    contactLine: 'WhatsApp: +58 424 555-4433',
    magnificTexture: 'Micro-Textura 8K Fresh Sensation: cajas de empaque limpias con acabados satinados, sellos de garantía dorados y presentación comercial impecable',
    cannesArtStyle: 'Publicidad de Supermercado Prémium',
    lightingDescription: 'Luz clara de estudio comercial con tonos cálidos y acogedores',
    colorSuggestion: 'Verde esmeralda, dorado ámbar y blanco',
    recommendedAspect: '4:5',
    tags: ['Quincena', 'Combo', 'Familiar', 'Ahorro', 'Precios Bajos']
  },

  // ── 4. GRAN APERTURA & SEDES ──
  {
    id: 'apertura-gran-inauguracion',
    title: '¡Gran Apertura Oficial! Alfombra Roja',
    category: 'gran_apertura',
    categoryName: 'Gran Apertura & Sedes',
    icon: '🚀',
    headline: '¡GRAN APERTURA OFICIAL!',
    subheadline: 'Acompáñanos este Viernes en la Inauguración de Nuestra Nueva Sede',
    productLines: ['Cóctel de Bienvenida', 'Regalos a los Primeros 50 Clientes', '15% Off en Todas las Compras'],
    ctaText: '¡TE ESPERAMOS ESTE VIERNES!',
    location: 'Av. Principal de Las Delicias, Maracay',
    contactLine: 'Desde las 4:00 PM · Entrada Libre',
    magnificTexture: 'Micro-Textura 8K Gala Sparkle: copas de cristal con champán burbujeante y reflejos prismáticos, confeti dorado metálico suspendido en el aire y lazo de seda roja cortado',
    cannesArtStyle: 'Evento de Gala & Alfombra Roja Publicitaria',
    lightingDescription: 'Iluminación festiva con haces de luz ascendentes y resplandor dorado de celebración',
    colorSuggestion: 'Dorado oro brillante, negro profundo y rojo festivo',
    recommendedAspect: '4:5',
    tags: ['Inauguración', 'Apertura', 'Celebración', 'Nueva Tienda', 'Evento']
  },
  {
    id: 'apertura-nueva-sucursal',
    title: 'Nueva Sede Ahora en Tu Ciudad',
    category: 'gran_apertura',
    categoryName: 'Gran Apertura & Sedes',
    icon: '🏢',
    headline: '¡AHORA MÁS CERCA DE TI!',
    subheadline: 'Abrimos Nuestras Puertas en la Zona Norte con Todo el Stock Disponible',
    productLines: ['Ubicación Privilegiada', 'Estacionamiento Gratis y Seguro', 'Atención de Lunes a Domingo'],
    ctaText: '¡CONOCE NUESTRAS INSTALACIONES!',
    location: 'C.C. Metrópolis, Nivel Plaza · Valencia',
    contactLine: 'WhatsApp y Ubicación GPS: +58 412 777-6655',
    magnificTexture: 'Micro-Textura 8K Architectural Glass: reflejos cristalinos en vitrinas modernas, arquitectura minimalista de showroom iluminada con halo led y suelos de mármol pulido',
    cannesArtStyle: 'Editorial Arquitectónico Comercial',
    lightingDescription: 'Iluminación arquitectónica de atardecer combinada con luces interiores cálidas',
    colorSuggestion: 'Azul corporativo, gris platino y blanco puro',
    recommendedAspect: '4:5',
    tags: ['Nueva Sede', 'Sucursal', 'Expansión', 'Comercio', 'Ubicación']
  },

  // ── 5. JOYERÍA, LUJO & RELOJES ──
  {
    id: 'lujo-joyeria-diamantes',
    title: 'Alta Joyería: Oro 18K & Diamantes',
    category: 'joyeria_lujo',
    categoryName: 'Lujo, Joyería & Relojes',
    icon: '💎',
    headline: 'BRILLO ETERNO & LUJO',
    subheadline: 'Anillos de Compromiso, Cadenas y Dijes en Oro 18 Kilates Garantizado',
    productLines: ['Anillos de Compromiso Exclusivos', 'Piezas Certificadas en Oro 18K', 'Diseños Personalizados'],
    ctaText: 'CONSULTA MODELOS DISPONIBLES',
    location: 'Galería de Joyeros, Caracas',
    contactLine: 'Citas VIP: +58 424 888-9900',
    magnificTexture: 'Micro-Textura 8K Diamond Facets: micro-refracción luminosa dentro de las facetas del diamante, acabado especular del oro 18K pulido a mano sobre terciopelo negro mate',
    cannesArtStyle: 'Campaña de Alta Joyería y Lujo Suizo',
    lightingDescription: 'Luz de fibra óptica puntual para generar destellos de estrella en cada gema',
    colorSuggestion: 'Negro terciopelo, oro amarillo pulido y brillo diamantino',
    recommendedAspect: '4:5',
    tags: ['Joyería', 'Oro 18K', 'Diamantes', 'Anillos', 'Lujo']
  },
  {
    id: 'lujo-relojes-suizos',
    title: 'Relojería Fina & Cronógrafos de Alta Gama',
    category: 'joyeria_lujo',
    categoryName: 'Lujo, Joyería & Relojes',
    icon: '⌚',
    headline: 'TIEMPO DE PRESTIGIO',
    subheadline: 'Cronógrafos Automáticos con Cristal de Zafiro y Garantía Internacional',
    productLines: ['Maquinaria Automática Japonesa y Suiza', 'Resistentes al Agua 100M', 'Caja de Lujo y Certificado'],
    ctaText: 'PIDE EL CATÁLOGO EXCLUSIVO',
    location: 'Envíos Blindados a Toda Venezuela',
    contactLine: 'WhatsApp Concierge: +58 414 123-4567',
    magnificTexture: 'Micro-Textura 8K Precision Horology: bisel cerámico con números grabados, textura de la esfera guilloché y correa de acero inoxidable cepillado con reflejos ray-traced',
    cannesArtStyle: 'Publicidad de Revista de Relojería y Éxito',
    lightingDescription: 'Iluminación lateral rasante que destaca el relieve y bisel del cronógrafo',
    colorSuggestion: 'Azul noche marino, plata titanio y oro rosa',
    recommendedAspect: '4:5',
    tags: ['Relojes', 'Lujo', 'Cronógrafo', 'Elegancia', 'Hombre']
  },

  // ── 6. TECNOLOGÍA & CELULARES ──
  {
    id: 'tecno-smartphones-gama-alta',
    title: 'Smartphones de Última Generación & Accesorios',
    category: 'tecnologia',
    categoryName: 'Tecnología & Celulares',
    icon: '📱',
    headline: 'LO ÚLTIMO EN TECNOLOGÍA',
    subheadline: 'Equipos Nuevos en Caja Sellada con Garantía Escrita de 1 Año',
    productLines: ['Smartphones desde $140', 'Audífonos Bluetooth Bs. 480', 'Vidrio Templado y Forro Gratis'],
    ctaText: '¡PREGUNTA POR TU MODELO!',
    location: 'Centro Tecnológico City Market, Caracas',
    contactLine: 'WhatsApp Ventas: +58 412 333-4455',
    magnificTexture: 'Micro-Textura 8K Cyber Glass: marco de titanio satinado aeroespacial, reflejos en pantalla OLED oscura y módulo de cámaras con lentes cristalinos pulidos',
    cannesArtStyle: 'Keynote Tecnológica Internacional',
    lightingDescription: 'Halo led azul eléctrico posterior con luz frontal nítida y pedestal de aluminio',
    colorSuggestion: 'Azul cian neón, gris titanio oscuro y blanco puro',
    recommendedAspect: '4:5',
    tags: ['Celulares', 'Tecnología', 'iPhones', 'Smartphones', 'Ofertas']
  },
  {
    id: 'tecno-reparacion-express',
    title: 'Servicio Técnico Express de Celulares en 30 Min',
    category: 'tecnologia',
    categoryName: 'Tecnología & Celulares',
    icon: '🔧',
    headline: 'REPARACIÓN EN 30 MINUTOS',
    subheadline: 'Cambio de Pantallas, Baterías, Pines de Carga y Micro-soldadura con Garantía',
    productLines: ['Diagnóstico Técnico Sin Costo', 'Repuestos 100% Originales', 'Revisión en tu Presencia'],
    ctaText: 'TRAE TU EQUIPO HOY',
    location: 'C.C. Gran Bazar, Maracaibo · Local Técnico',
    contactLine: 'Tel y WhatsApp: +58 414 888-2211',
    magnificTexture: 'Micro-Textura 8K Circuit Precision: herramientas de precisión de acero inoxidable, placa madre con micro-componentes dorados y pantalla iluminada nítida',
    cannesArtStyle: 'Publicidad de Soporte de Alto Rendimiento',
    lightingDescription: 'Luz técnica de lámpara de aumento con reflejos precisos en el banco de trabajo',
    colorSuggestion: 'Azul cobalto, naranja energético y negro mate',
    recommendedAspect: '4:5',
    tags: ['Reparación', 'Servicio Técnico', 'Pantallas', 'Celulares', 'Rápido']
  },

  // ── 7. SALUD, BELLEZA & BARBERÍA ──
  {
    id: 'belleza-barberia-vip',
    title: 'Barbería Clásica & Cuidado Masculino VIP',
    category: 'salud_belleza',
    categoryName: 'Salud, Belleza & Barbería',
    icon: '💈',
    headline: 'CORTE CLÁSICO & BARBA VIP',
    subheadline: 'Ritual de Toalla Caliente, Afeitado Tradicional y Corte de Tendencia',
    productLines: ['Corte + Barba + Toalla $12', 'Perfilado al Detalle Bs. 320', 'Bebida de Cortesía Incluida'],
    ctaText: 'RESERVA TU TURNO AHORA',
    location: 'El Hatillo, Caracas · Ambiente Exclusivo',
    contactLine: 'Citas al WhatsApp: +58 412 666-5544',
    magnificTexture: 'Micro-Textura 8K Vintage Craftsman: cuero envejecido del sillón de barbería, acero forjado de la navaja de afeitar con gotas de agua y madera noble barnizada',
    cannesArtStyle: 'Publicidad de Estilo de Vida y Grooming Masculino',
    lightingDescription: 'Bombillos Edison cálidos de filamento con luz cenital rasante sobre el espejo',
    colorSuggestion: 'Café habano, dorado latón y negro carbón',
    recommendedAspect: '4:5',
    tags: ['Barbería', 'Corte', 'Barba', 'Hombre', 'VIP']
  },
  {
    id: 'belleza-estetica-cejas-pestañas',
    title: 'Estudio de Miradas: Cejas, Pestañas & Facial',
    category: 'salud_belleza',
    categoryName: 'Salud, Belleza & Barbería',
    icon: '👁️',
    headline: 'RESALTA TU MIRADA',
    subheadline: 'Lifting de Pestañas, Microblading y Diseño de Cejas con Efecto Natural',
    productLines: ['Lifting de Pestañas $15', 'Diseño y Sombreado Bs. 480', 'Limpieza Facial Profunda'],
    ctaText: '¡AGENDA TU CITA HOY!',
    location: 'Barquisimeto Este · Cabina Privada',
    contactLine: 'WhatsApp Citas: +58 424 333-2211',
    magnificTexture: 'Micro-Textura 8K Soft Glamour: pétalos de flores frescas con gotas de rocío matutino, frascos de serum en vidrio translúcido con gotero y atmósfera relajante',
    cannesArtStyle: 'Editorial de Belleza y Skincare Suave',
    lightingDescription: 'Luz envolvente de aro de luz difuso con tonos pastel aterciopelados',
    colorSuggestion: 'Rosa cuarzo, blanco perla y lila suave',
    recommendedAspect: '4:5',
    tags: ['Pestañas', 'Cejas', 'Belleza', 'Facial', 'Spa']
  },
  {
    id: 'salud-odontologia-sonrisa',
    title: 'Clínica Odontológica & Diseño de Sonrisa',
    category: 'salud_belleza',
    categoryName: 'Salud, Belleza & Barbería',
    icon: '🦷',
    headline: 'DISEÑA TU MEJOR SONRISA',
    subheadline: 'Blanqueamiento Dental Láser, Limpieza Ultrasónica y Ortodoncia Invisible',
    productLines: ['Limpieza Ultrasónica $20', 'Blanqueamiento Dental Bs. 1.200', 'Evaluación Gratuita'],
    ctaText: 'PROGRAMA TU EVALUACIÓN',
    location: 'Polifacética Norte, Valencia · Consultorio Dental',
    contactLine: 'WhatsApp y Teléfono: +58 414 777-1122',
    magnificTexture: 'Micro-Textura 8K Clinical Purity: superficie de mármol blanco impoluto, instrumental odontológico de titanio pulido y cristal brillante que emite un destello limpio de salud',
    cannesArtStyle: 'Fotografía Médica y Odontológica de Alta Gama',
    lightingDescription: 'Luz clínica ultra-blanca pura sin sombras con acentos azules relajantes',
    colorSuggestion: 'Azul celeste clínico, blanco inmaculado y cian suave',
    recommendedAspect: '4:5',
    tags: ['Odontología', 'Dientes', 'Sonrisa', 'Blanqueamiento', 'Salud']
  },

  // ── 8. AUTOMOTRIZ & DETAILING ──
  {
    id: 'auto-detailing-vip',
    title: 'Autolavado VIP & Detailing Profesional',
    category: 'automotriz',
    categoryName: 'Automotriz & Detailing',
    icon: '🚗',
    headline: 'BRILLO DE CONCESIONARIO',
    subheadline: 'Pulitura 3 Pasos, Corrección de Pintura, Lavado de Chasis y Tratamiento Cerámico',
    productLines: ['Combo Lavado VIP $10', 'Pulitura Cristalizada Bs. 1.100', 'Tratamiento Cerámico 9H'],
    ctaText: '¡TRAE TU AUTO ESTE FIN DE SEMANA!',
    location: 'La Trinidad, Caracas · Instalaciones Techadas',
    contactLine: 'WhatsApp Citas: +58 412 888-0099',
    magnificTexture: 'Micro-Textura 8K Wet Look: gotas de agua escurriendo perfectamente sobre pintura automotriz pulida como espejo, rines de aleación brillantes y espuma activa densa',
    cannesArtStyle: 'Publicidad de Superautos y Detailing Internacional',
    lightingDescription: 'Lámparas de techo lineales hexagonales LED con reflejos largos continuos en la carrocería',
    colorSuggestion: 'Negro brillante, azul eléctrico y plata metálica',
    recommendedAspect: '4:5',
    tags: ['Autolavado', 'Carros', 'Detailing', 'Pulitura', 'Vehículos']
  },
  {
    id: 'auto-repuestos-mecanica',
    title: 'Venta de Repuestos, Frenos & Cambio de Aceite',
    category: 'automotriz',
    categoryName: 'Automotriz & Detailing',
    icon: '🔩',
    headline: 'REPUESTOS & MECÁNICA RÁPIDA',
    subheadline: 'Pastillas de Freno, Aceites de Motor Sintéticos, Bujías y Tren Delantero',
    productLines: ['Cambio de Aceite + Filtro $25', 'Pastillas de Freno Bs. 890', 'Instalación Inmediata'],
    ctaText: 'COTIZA TU REPUESTO HOY',
    location: 'Puente Hierro, Caracas · Taller Mecánico',
    contactLine: 'WhatsApp Repuestos: +58 424 111-3344',
    magnificTexture: 'Micro-Textura 8K High-Performance Metal: discos de freno perforados de acero forjado, envases de lubricante de alta gama con sellos de autenticidad y herramientas de impacto',
    cannesArtStyle: 'Fotografía de Ingeniería y Competición Automotriz',
    lightingDescription: 'Luz de taller limpio con focos industriales y reflejos metálicos definidos',
    colorSuggestion: 'Rojo carrera, amarillo advertencia y gris grafito',
    recommendedAspect: '4:5',
    tags: ['Repuestos', 'Mecánica', 'Aceite', 'Frenos', 'Taller']
  },

  // ── 9. BODEGÓN & SUPERMERCADO ──
  {
    id: 'bodegon-licores-premium',
    title: 'Bodegón & Licores Prémium Importados',
    category: 'bodegon',
    categoryName: 'Bodegón & Supermercado',
    icon: '🍾',
    headline: 'LICORES & DELI EXCLUSIVO',
    subheadline: 'Whiskies 12 Años, Vinos del Mundo, Cervezas Importadas y Charcutería Selecta',
    productLines: ['Whisky Escocés 12 Años $29.99', 'Tabla de Quesos y Jamón Bs. 750', 'Cervezas Importadas 6-Pack'],
    ctaText: 'PIDE TU DELIVERY NOCTURNO',
    location: 'Plaza Las Américas, Caracas · Delivery 24H',
    contactLine: 'WhatsApp Pedidos: +58 412 444-5566',
    magnificTexture: 'Micro-Textura 8K Amber Glow: botella de licor con condensación helada en vidrio grueso tallado, copa de cristal con hielo tallado y tablas de madera con jamón serrano curado',
    cannesArtStyle: 'Bodegón Publicitario Editorial Nocturno',
    lightingDescription: 'Luz cálida de fondo de bar con destellos ámbar en el líquido dorado',
    colorSuggestion: 'Ámbar dorado profundo, negro ébano y vino bordeaux',
    recommendedAspect: '4:5',
    tags: ['Bodegón', 'Licores', 'Whisky', 'Vino', 'Delivery Nocturno']
  },
  {
    id: 'bodegon-combo-viveres',
    title: 'Súper Combo de Víveres & Mercado para el Hogar',
    category: 'bodegon',
    categoryName: 'Bodegón & Supermercado',
    icon: '🛒',
    headline: 'MERCADO COMPLETO FAMILIAR',
    subheadline: 'Harina PAN, Arroz, Aceite, Pasta, Azúcar, Café y Enlatados de Primeras Marcas',
    productLines: ['Combo Familiar 15 Artículos $22', 'Ahorro Garantizado Bs. 1.150', 'Entregas a Domicilio'],
    ctaText: '¡PÍDELO DIRECTO A TU CASA!',
    location: 'Maracay · Despachos Diarios en Toda la Ciudad',
    contactLine: 'WhatsApp Mercado: +58 416 999-0011',
    magnificTexture: 'Micro-Textura 8K Supermarket Fresh: empaques con colores vivos y sellados perfectos, granos limpios y productos seleccionados organizados con estética comercial pulcra',
    cannesArtStyle: 'Publicidad Comercial de Retail y Abastecimiento',
    lightingDescription: 'Luz diurna brillante y acogedora que transmite abundancia y frescura',
    colorSuggestion: 'Azul rey, amarillo maíz y blanco',
    recommendedAspect: '4:5',
    tags: ['Víveres', 'Mercado', 'Harina', 'Comida', 'Familia']
  },

  // ── 10. EVENTOS & FIN DE SEMANA ──
  {
    id: 'evento-dj-party-weekend',
    title: 'Noche de DJ & Weekend Party en Vivo',
    category: 'eventos',
    categoryName: 'Eventos & Fin de Semana',
    icon: '🎧',
    headline: 'WEEKEND NIGHT PARTY',
    subheadline: 'Los Mejores DJs en Vivo, Show de Luces Láser y Promoción de Cocteles Toda la Noche',
    productLines: ['Entrada Libre hasta las 11:00 PM', 'Tragos 2x1 en la Barra', 'Mesa VIP con Reserva'],
    ctaText: '¡RESERVA TU MESA VIP!',
    location: 'Rooftop Lounge, Las Mercedes · Caracas',
    contactLine: 'Reservas WhatsApp: +58 414 000-7788',
    magnificTexture: 'Micro-Textura 8K Volumetric Neon: rayos láser cruzados en niebla de discoteca con iluminación volumétrica, copas de neón y multitud celebrando en silueta elegante',
    cannesArtStyle: 'Cartel de Festival de Música Electrónica Internacional',
    lightingDescription: 'Luces estroboscópicas púrpuras y cian neón con alto contraste nocturno',
    colorSuggestion: 'Violeta eléctrico, magenta y cian neón',
    recommendedAspect: '9:16',
    tags: ['DJ', 'Fiesta', 'Rumba', 'Noche', 'Weekend']
  },
  {
    id: 'evento-standup-comedy',
    title: 'Noche de Stand-up Comedy & Risas en Vivo',
    category: 'eventos',
    categoryName: 'Eventos & Fin de Semana',
    icon: '🎙️',
    headline: 'NOCHE DE COMEDIA & RISAS',
    subheadline: 'El Show de Humor en Vivo que no te Puedes Perder este Sábado por la Noche',
    productLines: ['Entrada General $10', 'Preventa Especial Bs. 480', 'Consumo Mínimo no Exigido'],
    ctaText: '¡ASEGURA TU ENTRADA HOY!',
    location: 'Teatro Bar Chacao · Función 8:00 PM',
    contactLine: 'Tickets por WhatsApp: +58 412 555-9988',
    magnificTexture: 'Micro-Textura 8K Theatrical Spotlight: micrófono clásico de metal cromado con destellos cálidos de reflector, telón de terciopelo rojo profundo y ambiente de club de comedia íntimo',
    cannesArtStyle: 'Cartel Teatral de Comedia y Entretenimiento',
    lightingDescription: 'Foco teatral cenital cálido de alta intensidad enfocado en el micrófono central',
    colorSuggestion: 'Rojo terciopelo, dorado cálido y negro carbón',
    recommendedAspect: '4:5',
    tags: ['Comedia', 'Stand-up', 'Humor', 'Show', 'Teatro']
  }
];
