export interface MockupItem {
  id: string;
  name: string;
  category: string;
  icon: string;
  prompt: string;
  defaultPosition: 'center-product' | 'chest-left' | 'auto' | 'top-center' | 'bottom-center';
  defaultSizePercent: number;
}

export interface MockupCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
  items: MockupItem[];
}

export const MOCKUP_CATEGORIES: MockupCategory[] = [
  {
    id: 'textil',
    name: 'Indumentaria & Textil',
    icon: '👕',
    description: 'Prendas de vestir, uniformes y accesorios textiles',
    items: [
      {
        id: 'tshirt-oversize',
        name: 'Camiseta / Playera Oversize',
        category: 'textil',
        icon: '👕',
        prompt: 'Una camiseta streetwear de algodón prémium pesada vista 100% frontal simétrica, extendida sobre superficie neutra de estudio minimalista con el pecho superior amplio y despejado',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'polo-shirt',
        name: 'Camisa tipo Polo Bordada',
        category: 'textil',
        icon: '👔',
        prompt: 'Una camisa tipo polo de piqué de lujo con botones en cuello, colocada sobre mesa de madera noble en estudio fotográfico',
        defaultPosition: 'chest-left',
        defaultSizePercent: 13
      },
      {
        id: 'hoodie',
        name: 'Sudadera con Capucha (Hoodie)',
        category: 'textil',
        icon: '🧥',
        prompt: 'Una sudadera con capucha (hoodie) de algodón prémium, colocada sobre fondo de estudio fotográfico con los cordones de la capucha descansando abiertos a los lados dejando el pecho completamente despejado y limpio, iluminación 8k',
        defaultPosition: 'center-product',
        defaultSizePercent: 22
      },
      {
        id: 'cap-snapback',
        name: 'Gorra Snapback Frontal Recta',
        category: 'textil',
        icon: '🧢',
        prompt: 'Una gorra técnica snapback moderna de visera plana vista 100% frontal con costura vertical recta simétrica, colocada recta en estudio fotográfico 8k',
        defaultPosition: 'center-product',
        defaultSizePercent: 26
      },
      {
        id: 'apron',
        name: 'Delantal de Cocina / Barismo',
        category: 'textil',
        icon: '🧑‍🍳',
        prompt: 'Un delantal de lona y cuero de barista profesional colgado en pared rústica de cafetería con iluminación cálida',
        defaultPosition: 'center-product',
        defaultSizePercent: 22
      },
      {
        id: 'bomber-jacket',
        name: 'Chaqueta Bomber / Rompevientos',
        category: 'textil',
        icon: '🧥',
        prompt: 'Una chaqueta bomber urbana con cremallera metálica en soporte de exhibición minimalista con iluminación suave',
        defaultPosition: 'chest-left',
        defaultSizePercent: 14
      },
      {
        id: 'socks',
        name: 'Medias / Calcetines de Algodón',
        category: 'textil',
        icon: '🧦',
        prompt: 'Un par de calcetines de algodón de diseño contemporáneo sobre superficie limpia de estudio',
        defaultPosition: 'center-product',
        defaultSizePercent: 18
      },
      {
        id: 'bandana',
        name: 'Pañoleta / Bandana Textil',
        category: 'textil',
        icon: '🧣',
        prompt: 'Una bandana de seda o algodón doblada con elegancia sobre superficie de madera oscura',
        defaultPosition: 'center-product',
        defaultSizePercent: 22
      }
    ]
  },
  {
    id: 'merchandising',
    name: 'Merchandising & Promocionales',
    icon: '☕',
    description: 'Tazas, termos, tote bags, llaveros y artículos de regalo',
    items: [
      {
        id: 'ceramic-mug',
        name: 'Taza de Cerámica Prémium',
        category: 'merchandising',
        icon: '☕',
        prompt: 'Una taza de café de cerámica prémium en acabado mate sobre un pedestal circular de estudio con iluminación de catálogo 8k',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'stanley-tumbler',
        name: 'Vaso Térmico (Tipo Stanley)',
        category: 'merchandising',
        icon: '🥤',
        prompt: 'Un vaso térmico tumbler de acero inoxidable con pajita y asa ergonómica sobre barra de cocina moderna',
        defaultPosition: 'center-product',
        defaultSizePercent: 20
      },
      {
        id: 'water-bottle',
        name: 'Botella de Agua / Termo de Aluminio',
        category: 'merchandising',
        icon: '🍶',
        prompt: 'Una botella térmica deportiva de aluminio mate con tapón de rosca sobre roca de fondo limpio en estudio',
        defaultPosition: 'center-product',
        defaultSizePercent: 20
      },
      {
        id: 'tote-bag',
        name: 'Bolsa de Tela Ecológica (Tote Bag)',
        category: 'merchandising',
        icon: '👜',
        prompt: 'Una bolsa tote bag de tela de algodón orgánico colgada de un gancho de madera en pared minimalista de estudio',
        defaultPosition: 'center-product',
        defaultSizePercent: 26
      },
      {
        id: 'keychain',
        name: 'Llavero de Cuero y Metal',
        category: 'merchandising',
        icon: '🔑',
        prompt: 'Un llavero elegante de cuero genuino y mosquetón metálico dorado sobre superficie de nogal oscuro',
        defaultPosition: 'center-product',
        defaultSizePercent: 20
      },
      {
        id: 'enamel-pin',
        name: 'Pin Metálico Esmaltado',
        category: 'merchandising',
        icon: '📍',
        prompt: 'Un pin metálico dorado esmaltado con relieve fino sujeto en tarjeta de respaldo de cartulina prémium',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'embroidered-patch',
        name: 'Parche Bordado Textil',
        category: 'merchandising',
        icon: '🛡️',
        prompt: 'Un parche bordado con textura de hilos de alta densidad con borde reforzado sobre tela de mezclilla',
        defaultPosition: 'center-product',
        defaultSizePercent: 26
      },
      {
        id: 'stickers-pack',
        name: 'Set de Stickers Troquelados',
        category: 'merchandising',
        icon: '🏷️',
        prompt: 'Un set de pegatinas troqueladas en vinilo holográfico y mate esparcidas sobre un escritorio aesthetic',
        defaultPosition: 'center-product',
        defaultSizePercent: 25
      }
    ]
  },
  {
    id: 'empaque',
    name: 'Empaque & Packaging',
    icon: '📦',
    description: 'Cajas mailer, bolsas kraft, doypacks y etiquetas',
    items: [
      {
        id: 'mailer-box',
        name: 'Caja de Envío E-commerce (Mailer)',
        category: 'empaque',
        icon: '📦',
        prompt: 'Una caja de envío de cartón corrugado prémium cerrada con papel kraft en estudio de fotografía de producto',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'kraft-bag',
        name: 'Bolsa de Papel Kraft con Asas',
        category: 'empaque',
        icon: '🛍️',
        prompt: 'Una bolsa de papel kraft de boutique con asas de cordón trenzado sobre piso de concreto pulido',
        defaultPosition: 'center-product',
        defaultSizePercent: 25
      },
      {
        id: 'doypack',
        name: 'Bolsa Pouch Hermética (Doypack)',
        category: 'empaque',
        icon: '👝',
        prompt: 'Una bolsa doypack de empaque alimentario o café con cierre zip en acabado mate blanco sobre tarima de madera',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'hang-tag',
        name: 'Etiqueta Colgante para Ropa (Hang Tag)',
        category: 'empaque',
        icon: '🏷️',
        prompt: 'Una etiqueta colgante de cartulina gruesa con cordón de cáñamo e imperdible sobre tejido de algodón fino',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'luxury-box',
        name: 'Caja Rígida de Lujo con Tapa',
        category: 'empaque',
        icon: '🎁',
        prompt: 'Una caja rígida de lujo con cierre magnético forrada en papel texturizado negro mate con luz rasante',
        defaultPosition: 'center-product',
        defaultSizePercent: 22
      },
      {
        id: 'packing-tape',
        name: 'Cinta de Embalaje Personalizada',
        category: 'empaque',
        icon: '📼',
        prompt: 'Un rollo de cinta de embalaje personalizada colocado sobre una caja de cartón lista para despachar',
        defaultPosition: 'center-product',
        defaultSizePercent: 25
      },
      {
        id: 'shipping-tube',
        name: 'Tubo Cilíndrico de Cartón',
        category: 'empaque',
        icon: '📜',
        prompt: 'Un tubo cilíndrico de cartón rígido con tapas metálicas para planos y pósters sobre mesa de arquitecto',
        defaultPosition: 'center-product',
        defaultSizePercent: 20
      }
    ]
  },
  {
    id: 'papeleria',
    name: 'Papelería & Oficina',
    icon: '📄',
    description: 'Tarjetas de visita, carpetas, libretas, sellos y lanyards',
    items: [
      {
        id: 'business-cards-foil',
        name: 'Tarjetas de Presentación (Foil / Relieve)',
        category: 'papeleria',
        icon: '📇',
        prompt: 'Un apilado de tarjetas de presentación en papel de alto gramaje con cantos dorados sobre losa de mármol',
        defaultPosition: 'center-product',
        defaultSizePercent: 26
      },
      {
        id: 'moleskine-notebook',
        name: 'Libreta / Cuaderno Tipo Moleskine',
        category: 'papeleria',
        icon: '📓',
        prompt: 'Un cuaderno de tapa dura encuadernado en cuero sintético con elástico de cierre y cinta marcapáginas',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'corporate-folder',
        name: 'Carpeta Corporativa con Hojas Membretadas',
        category: 'papeleria',
        icon: '📁',
        prompt: 'Una carpeta corporativa abierta con hojas membretadas y sobre oficial en composición flatlay cenital',
        defaultPosition: 'center-product',
        defaultSizePercent: 26
      },
      {
        id: 'metal-pen',
        name: 'Bolígrafo / Pluma Metálica Grabada',
        category: 'papeleria',
        icon: '🖊️',
        prompt: 'Una pluma estilográfica de metal cepillado de lujo en estuche abierto con iluminación cenital',
        defaultPosition: 'center-product',
        defaultSizePercent: 20
      },
      {
        id: 'lanyard-id',
        name: 'Lanyard Porta-Carnet con Credencial',
        category: 'papeleria',
        icon: '🪪',
        prompt: 'Una cinta lanyard de cuello con mosquetón metálico y portacredencial de acrílico transparente para eventos',
        defaultPosition: 'center-product',
        defaultSizePercent: 22
      },
      {
        id: 'desk-mousepad',
        name: 'Mousepad / Tapete de Escritorio',
        category: 'papeleria',
        icon: '🖱️',
        prompt: 'Un tapete de escritorio de cuero sintético y microfibra con teclado inalámbrico y ratón de diseño',
        defaultPosition: 'center-product',
        defaultSizePercent: 22
      }
    ]
  },
  {
    id: 'tecnologia',
    name: 'Tecnología & Dispositivos',
    icon: '📱',
    description: 'Fundas móviles, protectores laptop, power banks y USBs',
    items: [
      {
        id: 'phone-case',
        name: 'Funda para Teléfono Móvil (Case)',
        category: 'tecnologia',
        icon: '📱',
        prompt: 'Una funda para smartphone de última generación en silicona mate sobre pedestal de hormigón con luz suave',
        defaultPosition: 'center-product',
        defaultSizePercent: 22
      },
      {
        id: 'laptop-sleeve',
        name: 'Funda Protectora para Laptop',
        category: 'tecnologia',
        icon: '💻',
        prompt: 'Una funda de neopreno y cuero para portátil de 14 pulgadas sobre escritorio moderno de trabajo',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'powerbank',
        name: 'Batería Externa (Power Bank)',
        category: 'tecnologia',
        icon: '🔋',
        prompt: 'Una batería externa portátil delgada con acabado de aluminio anodizado y cable de carga trenzado',
        defaultPosition: 'center-product',
        defaultSizePercent: 22
      },
      {
        id: 'wireless-charger',
        name: 'Cargador Inalámbrico Circular',
        category: 'tecnologia',
        icon: '⚡',
        prompt: 'Una base de carga inalámbrica circular con superficie antideslizante iluminada sutilmente por led lateral',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'earbuds-case',
        name: 'Estuche de Audífonos Inalámbricos',
        category: 'tecnologia',
        icon: '🎧',
        prompt: 'Un estuche de carga para auriculares inalámbricos bluetooth en blanco mate sobre superficie de granito',
        defaultPosition: 'center-product',
        defaultSizePercent: 20
      },
      {
        id: 'usb-drive',
        name: 'Memoria USB Metálica Giratoria',
        category: 'tecnologia',
        icon: '💾',
        prompt: 'Una memoria USB de metal grabado colocada en ángulo sobre bloque de madera con iluminación de detalle',
        defaultPosition: 'center-product',
        defaultSizePercent: 20
      }
    ]
  },
  {
    id: 'hosteleria',
    name: 'Alimentos, Bebidas & Hostelería',
    icon: '🍽️',
    description: 'Vasos café, botellas vino/cerveza, cajas comida y menús',
    items: [
      {
        id: 'coffee-paper-cup',
        name: 'Vaso Desechable de Café con Faja',
        category: 'hosteleria',
        icon: '☕',
        prompt: 'Un vaso desechable de café de papel con tapa negra y faja protectora de cartón sobre mostrador de cafetería',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'wine-bottle',
        name: 'Botella de Vino con Etiqueta de Lujo',
        category: 'hosteleria',
        icon: '🍷',
        prompt: 'Una botella de vino de vidrio oscuro con cápsula de cera sobre mesa de bodega rústica con copa de cristal',
        defaultPosition: 'center-product',
        defaultSizePercent: 22
      },
      {
        id: 'craft-beer',
        name: 'Botella de Cerveza Artesanal',
        category: 'hosteleria',
        icon: '🍺',
        prompt: 'Una botella de cerveza artesanal ámbar con gotas de condensación fresca sobre barra de bar iluminada',
        defaultPosition: 'center-product',
        defaultSizePercent: 22
      },
      {
        id: 'pizza-box',
        name: 'Caja para Pizza Artesanal',
        category: 'hosteleria',
        icon: '🍕',
        prompt: 'Una caja cuadrada de cartón para pizza artesanal colocada sobre mesa de pizzería con ingredientes rústicos',
        defaultPosition: 'center-product',
        defaultSizePercent: 26
      },
      {
        id: 'burger-box',
        name: 'Caja para Hamburguesa Gourmet',
        category: 'hosteleria',
        icon: '🍔',
        prompt: 'Una caja de cartón kraft para hamburguesa gourmet sobre papel parafinado con papas fritas al fondo',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'restaurant-menu',
        name: 'Carta / Menú de Restaurante',
        category: 'hosteleria',
        icon: '📜',
        prompt: 'Una carta de menú de restaurante encuadernada en piel sintética abierta sobre mesa con cubertería de lujo',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      }
    ]
  },
  {
    id: 'publicidad-btl',
    name: 'Publicidad Exterior & Eventos',
    icon: '🏙️',
    description: 'Vallas publicitarias, roll-ups, marquesinas y carpas',
    items: [
      {
        id: 'billboard',
        name: 'Valla Publicitaria de Carretera (Billboard)',
        category: 'publicidad-btl',
        icon: '🏙️',
        prompt: 'Una valla publicitaria monumental de carretera en estructura metálica con cielo azul despejado y luz diurna',
        defaultPosition: 'center-product',
        defaultSizePercent: 32
      },
      {
        id: 'bus-shelter-muppi',
        name: 'Muppi / Marquesina de Parada de Bus',
        category: 'publicidad-btl',
        icon: '🚏',
        prompt: 'Un panel publicitario luminoso muppi en marquesina de parada de autobús en avenida urbana moderna',
        defaultPosition: 'center-product',
        defaultSizePercent: 26
      },
      {
        id: 'rollup-banner',
        name: 'Pendón / Banner Tipo Roll-Up',
        category: 'publicidad-btl',
        icon: '📜',
        prompt: 'Un banner retráctil roll-up vertical de aluminio de pie en hall de convenciones moderno iluminado',
        defaultPosition: 'center-product',
        defaultSizePercent: 26
      },
      {
        id: 'light-box-sign',
        name: 'Letrero Luminoso Tipo Caja de Luz',
        category: 'publicidad-btl',
        icon: '💡',
        prompt: 'Un letrero circular luminoso en relieve acrílico instalado en la fachada de ladrillo de un local comercial',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'event-canopy',
        name: 'Toldo / Carpa Publicitaria de Eventos',
        category: 'publicidad-btl',
        icon: '⛺',
        prompt: 'Una carpa publicitaria de lona de 3x3 metros para ferias instalada en plaza al aire libre',
        defaultPosition: 'center-product',
        defaultSizePercent: 28
      },
      {
        id: 'feather-flag',
        name: 'Bandera Tipo Gota / Pluma para Eventos',
        category: 'publicidad-btl',
        icon: '🚩',
        prompt: 'Una bandera publicitaria tipo gota ondeando suavemente clavada en césped de evento deportivo exterior',
        defaultPosition: 'center-product',
        defaultSizePercent: 22
      }
    ]
  },
  {
    id: 'vehiculos',
    name: 'Vehículos & Movilidad',
    icon: '🚗',
    description: 'Rotulación de furgonetas, camiones y autos de reparto',
    items: [
      {
        id: 'delivery-van',
        name: 'Rotulación de Furgoneta de Reparto',
        category: 'vehiculos',
        icon: '🚐',
        prompt: 'Una furgoneta de reparto moderna de color blanco brillante estacionada en calle comercial con luz de atardecer',
        defaultPosition: 'center-product',
        defaultSizePercent: 26
      },
      {
        id: 'cargo-truck',
        name: 'Rotulación de Camión de Carga',
        category: 'vehiculos',
        icon: '🚛',
        prompt: 'El lateral de un camión de transporte de carga pesada en carretera con iluminación diurna nítida',
        defaultPosition: 'center-product',
        defaultSizePercent: 30
      },
      {
        id: 'car-door-magnet',
        name: 'Imán Publicitario para Puerta de Auto',
        category: 'vehiculos',
        icon: '🚗',
        prompt: 'La puerta lateral de un automóvil sedán contemporáneo con acabado metálico limpio y reflejos de estudio',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'delivery-motorcycle',
        name: 'Caja Térmica de Moto de Delivery',
        category: 'vehiculos',
        icon: '🛵',
        prompt: 'Una motocicleta de mensajería con baúl cúbico de delivery en estacionamiento urbano iluminado',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      }
    ]
  },
  {
    id: 'decoracion',
    name: 'Decoración & Retail',
    icon: '🖼️',
    description: 'Lienzos de arte, cojines, vinilos de pared y señalética',
    items: [
      {
        id: 'framed-canvas',
        name: 'Cuadro Enmarcado / Lienzo Artístico',
        category: 'decoracion',
        icon: '🖼️',
        prompt: 'Un lienzo de arte con marco de madera de roble colgado en sala de estar contemporánea con sofá escandinavo',
        defaultPosition: 'center-product',
        defaultSizePercent: 28
      },
      {
        id: 'sofa-pillow',
        name: 'Cojín Decorativo de Sala',
        category: 'decoracion',
        icon: '🛋️',
        prompt: 'Un cojín cuadrado de lino suave apoyado en sillón de diseño con iluminación ambiental acogedora',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'acrylic-sign',
        name: 'Placa de Señalización en Acrílico',
        category: 'decoracion',
        icon: '🏢',
        prompt: 'Una placa de acrílico transparente con separadores de acero inoxidable instalada en recepción de oficinas',
        defaultPosition: 'center-product',
        defaultSizePercent: 25
      },
      {
        id: 'welcome-doormat',
        name: 'Alfombra de Bienvenida (Doormat)',
        category: 'decoracion',
        icon: '🚪',
        prompt: 'Un felpudo de fibra de coco natural en la entrada de madera de una boutique moderna',
        defaultPosition: 'center-product',
        defaultSizePercent: 25
      }
    ]
  },
  {
    id: 'salud-bienestar',
    name: 'Salud, Cosmética & Deporte',
    icon: '🧴',
    description: 'Frascos cosméticos, velas, esterillas yoga y toallas',
    items: [
      {
        id: 'cosmetic-bottle',
        name: 'Frasco Gotero de Cosmética (Serum / Crema)',
        category: 'salud-bienestar',
        icon: '🧴',
        prompt: 'Un frasco gotero de cosmética en vidrio ámbar y pipeta dorada sobre piedra volcánica con gotas de agua',
        defaultPosition: 'center-product',
        defaultSizePercent: 22
      },
      {
        id: 'scented-candle',
        name: 'Vela Aromática en Vaso de Vidrio',
        category: 'salud-bienestar',
        icon: '🕯️',
        prompt: 'Una vela aromática de cera de soja en vaso de cristal mate con llama encendida y ambiente zen cálido',
        defaultPosition: 'center-product',
        defaultSizePercent: 22
      },
      {
        id: 'yoga-mat',
        name: 'Mat / Esterilla de Yoga Enrollada',
        category: 'salud-bienestar',
        icon: '🧘',
        prompt: 'Una esterilla de yoga de caucho natural con textura antideslizante sobre piso de madera de estudio zen',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'microfiber-towel',
        name: 'Toalla Deportiva de Microfibra',
        category: 'salud-bienestar',
        icon: '🧘‍♀️',
        prompt: 'Una toalla deportiva doblada con textura de microfibra de secado rápido junto a mancuernas en gimnasio',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'supplement-jar',
        name: 'Frasco para Suplementos / Vitaminas',
        category: 'salud-bienestar',
        icon: '💊',
        prompt: 'Un envase cilíndrico de suplementos deportivos en plástico negro mate con tapa de rosca estriada',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      },
      {
        id: 'drawstring-backpack',
        name: 'Mochila de Cuerdas (Sackpack)',
        category: 'salud-bienestar',
        icon: '🎒',
        prompt: 'Una mochila deportiva de cuerdas de poliéster impermeable apoyada contra pared de concreto de gimnasio',
        defaultPosition: 'center-product',
        defaultSizePercent: 24
      }
    ]
  }
];
