export type AvailabilityStatus = "DISPONIBLE" | "ULTIMAS_UNIDADES" | "BAJO_PEDIDO" | "AGOTADO";

export interface RamaxSeedRow {
  category: string;
  sku: string;
  brand: string;
  model: string;
  specs: string;
  stockQty: number;
  wholesalePriceUsd: number | null;
  imageUrl?: string;
  notes?: string;
}

export const DEFAULT_MARKUP_PERCENT = 35;

export function applyMarkup(wholesale: number | null, markupPercent = DEFAULT_MARKUP_PERCENT): number | null {
  if (wholesale === null || !Number.isFinite(wholesale)) return null;
  return Math.round(wholesale * (1 + markupPercent / 100) * 100) / 100;
}

// Lista Oficial Diciembre 2026 — 181 SKUs / 20 Marcas (+35% Ganancia) con fotos extraídas del Excel
export const INITIAL_RAMAX_SEED_ROWS: RamaxSeedRow[] = [
  {
    "category": "HEADSET",
    "sku": "POL-8X228A6",
    "brand": "POLY",
    "model": "Poly Blackwire 3220 Stereo USB-C + Adaptador USB-C/A (Bulk)",
    "specs": "Auricular estéreo binaural con cable USB-C + adaptador USB-A, micrófono con cancelación de ruido y control en línea para PC/Mac.",
    "stockQty": 40,
    "wholesalePriceUsd": 30.57,
    "imageUrl": "/ramax-products/POL-8X228A6.png"
  },
  {
    "category": "HEADSET",
    "sku": "POL-8X230AA",
    "brand": "POLY",
    "model": "Poly Blackwire 5210 Monaural USB-C + Plug 3.5mm + Adaptador USB-C/A",
    "specs": "Diadema monoaural de gama ejecutiva, triple conectividad (USB-C, USB-A y Jack 3.5mm), almohadillas memory foam y audio SoundGuard.",
    "stockQty": 10,
    "wholesalePriceUsd": 81.86,
    "imageUrl": "/ramax-products/POL-8X230AA.png"
  },
  {
    "category": "HEADSET",
    "sku": "POL-77Y93AA",
    "brand": "POLY",
    "model": "Poly Voyager 4310 UC Microsoft Teams + Dongle BT700 + Base de Carga",
    "specs": "Inalámbrico Bluetooth 5.2 (alcance hasta 50m con dongle USB BT700), certificado Microsoft Teams, micrófono dual Acoustic Fence y base de escritorio.",
    "stockQty": 1,
    "wholesalePriceUsd": 132.29,
    "imageUrl": "/ramax-products/POL-77Y93AA.png"
  },
  {
    "category": "HEADSET",
    "sku": "POL-77Y95AA",
    "brand": "POLY",
    "model": "Poly Voyager 4310 Microsoft Teams Certified + Dongle BT700",
    "specs": "Auricular inalámbrico monoaural Bluetooth multipunto con adaptador USB BT700, hasta 24h de conversación continua y botón dedicado Teams.",
    "stockQty": 3,
    "wholesalePriceUsd": 123.62,
    "imageUrl": "/ramax-products/POL-77Y95AA.png"
  },
  {
    "category": "BARRA DE VIDEO CONFERENCIA",
    "sku": "POL-842D2AA-ABM",
    "brand": "POLY",
    "model": "Barra de Video Poly Studio R30 USB 4K (120-240V) América Latina",
    "specs": "Cámara 4K UHD con campo visual de 120°, encuadre automático Poly DirectorAI, 3 micrófonos beamforming y altavoz integrado para salas medianas.",
    "stockQty": 2,
    "wholesalePriceUsd": 792,
    "imageUrl": "/ramax-products/POL-842D2AA-ABM.png"
  },
  {
    "category": "PORTATIL",
    "sku": "HPC-BH8M4LT-ABM",
    "brand": "HP",
    "model": "Laptop HP ProBook 4 G1i AI 14\" WUXGA Intel Core Ultra 5 225U / 16GB / 512GB SSD",
    "specs": "Portátil empresarial HP ProBook 4 G1i con IA integrada: pantalla 14\" WUXGA (1920x1200) antirreflejo, procesador Intel Core Ultra 5 225U, 16GB RAM DDR5, SSD PCIe NVMe de 512GB y Windows.",
    "stockQty": 3,
    "wholesalePriceUsd": 1243.93,
    "imageUrl": "/ramax-products/HPC-BH8M4LT-ABM.png"
  },
  {
    "category": "DESKTOP",
    "sku": "DEL-YDHJD",
    "brand": "DELL",
    "model": "Desktop Dell Pro Slim QCS1250 Intel Core Ultra 7 265 / 16GB / 512GB SSD / Win11 Pro (3Y)",
    "specs": "Estación de escritorio corporativa Dell Pro Slim (QCS1250): procesador Intel Core Ultra 7 265 con NPU para IA, 16GB RAM DDR5, SSD NVMe 512GB, Windows 11 Pro en Español y garantía empresarial de 3 años.",
    "stockQty": 8,
    "wholesalePriceUsd": 1550.87,
    "imageUrl": "/ramax-products/DEL-YDHJD.png"
  },
  {
    "category": "PORTATIL",
    "sku": "LEN-81WE011UUS",
    "brand": "LENOVO",
    "model": "Lenovo IdeaPad 15.6\" Intel Core i3-1005G1 / 8GB RAM / 256GB SSD / Win 10 Home",
    "specs": "Pantalla 15.6\" HD, procesador Intel Core i3-1005G1 Dual-Core (hasta 3.4GHz), 8GB RAM DDR4, unidad SSD 256GB NVMe y Windows 10 Home original.",
    "stockQty": 2,
    "wholesalePriceUsd": 608.52,
    "imageUrl": "/ramax-products/LEN-81WE011UUS.jpeg"
  },
  {
    "category": "MONITOR",
    "sku": "VIE-VA2433-H",
    "brand": "VIEWSONIC",
    "model": "ViewSonic 24\" Frameless Full HD 1080p (VA2433-H)",
    "specs": "Monitor 24\" sin bordes en tres lados, resolución 1920x1080 Full HD, entrada HDMI y VGA, tecnología Flicker-Free y filtro de luz azul.",
    "stockQty": 7,
    "wholesalePriceUsd": 110.88,
    "imageUrl": "/ramax-products/VIE-VA2433-H.png"
  },
  {
    "category": "MONITOR",
    "sku": "VIE-VA1655",
    "brand": "VIEWSONIC",
    "model": "ViewSonic 15.6\" Monitor Portátil IPS Full HD 1920x1080",
    "specs": "Monitor portátil ultrafino panel IPS 15.6\" FHD 1080p, conectividad USB-C bidireccional (video + energía) y mini HDMI, incluye funda soporte.",
    "stockQty": 2,
    "wholesalePriceUsd": 133.68,
    "imageUrl": "/ramax-products/VIE-VA1655.png"
  },
  {
    "category": "HEADSET",
    "sku": "HPC-428H5AA-ABL",
    "brand": "HP",
    "model": "HP USB G2 Stereo Headset",
    "specs": "Auricular estéreo corporativo con conexión USB-A plug-and-play, micrófono ajustable con reducción de ruido y diadema acolchada.",
    "stockQty": 17,
    "wholesalePriceUsd": 22.11,
    "imageUrl": "/ramax-products/HPC-428H5AA-ABL.png"
  },
  {
    "category": "HEADSET",
    "sku": "HPC-428H6AA-ABL",
    "brand": "HP",
    "model": "Audífono HP G2 Stereo 3.5mm (HPC-428H6AA-ABL)",
    "specs": "Diadema estéreo con conector jack 3.5mm universal, micrófono boom flexible con reducción de ruido y almohadillas acolchadas para llamadas y teletrabajo.",
    "stockQty": 15,
    "wholesalePriceUsd": 14.68,
    "imageUrl": "/ramax-products/HPC-428H6AA-ABL.png"
  },
  {
    "category": "AUDIFONO",
    "sku": "HPC-519T1AA",
    "brand": "HP",
    "model": "HP HyperX Cloud Stinger 2 Wired Gaming Headset",
    "specs": "Audífono gamer con cable 3.5mm, drivers direccionales de 50mm, sonido DTS Headphone:X Spatial Audio, micrófono abatible y peso ligero.",
    "stockQty": 28,
    "wholesalePriceUsd": 46.81,
    "imageUrl": "/ramax-products/HPC-519T1AA.png"
  },
  {
    "category": "AUDIFONO",
    "sku": "HPC-676A2AA",
    "brand": "HP",
    "model": "HP HyperX Cloud Stinger 2 Wireless Gaming Headset",
    "specs": "Audífono inalámbrico 2.4GHz con hasta 20h de batería, drivers de 50mm, audio espacial DTS y copas giratorias con memory foam.",
    "stockQty": 30,
    "wholesalePriceUsd": 94.8,
    "imageUrl": "/ramax-products/HPC-676A2AA.png"
  },
  {
    "category": "ADAPTADOR",
    "sku": "HPC-2PC54AA-ABL",
    "brand": "HP",
    "model": "Adaptador HP USB-C a HDMI 2.0 (HPC-2PC54AA-ABL)",
    "specs": "Convertidor compacto USB Tipo-C a HDMI 2.0 con soporte de salida de video 4K @ 60Hz y audio multicanal, Plug & Play para laptops y estaciones de trabajo.",
    "stockQty": 15,
    "wholesalePriceUsd": 17.5,
    "imageUrl": "/ramax-products/HPC-2PC54AA-ABL.png"
  },
  {
    "category": "TECLADO",
    "sku": "HPC-805T2AA-ABM",
    "brand": "HP",
    "model": "Teclado Inalámbrico HP 220 Wireless LTNA (HPC-805T2AA-ABM)",
    "specs": "Teclado inalámbrico de tamaño completo con receptor USB 2.4 GHz (alcance hasta 10m), teclas silenciosas de perfil bajo y diseño resistente a salpicaduras.",
    "stockQty": 50,
    "wholesalePriceUsd": 16.93,
    "imageUrl": "/ramax-products/HPC-805T2AA-ABM.png"
  },
  {
    "category": "TECLADO",
    "sku": "HPC-8T6M1AA-ABA",
    "brand": "HP",
    "model": "Teclado HP 480 Comfort Wired USB Keyboard (HPC-8T6M1AA-ABA)",
    "specs": "Teclado ergonómico cableado USB con reposamuñecas integrado, diseño dividido suavemente curvado para postura natural y 12 teclas programables de productividad.",
    "stockQty": 5,
    "wholesalePriceUsd": 44.35,
    "imageUrl": "/ramax-products/HPC-8T6M1AA-ABA.png"
  },
  {
    "category": "TECLADO",
    "sku": "HPC-3LL1E7AA-ABM",
    "brand": "HP",
    "model": "Teclado Inalámbrico HP 230 Negro Wireless LTNA (HPC-3LL1E7AA-ABM)",
    "specs": "Teclado inalámbrico elegante tipo chiclet color negro con conexión RF 2.4 GHz, hasta 16 meses de duración de batería, teclado numérico y 12 accesos directos.",
    "stockQty": 20,
    "wholesalePriceUsd": 20.33,
    "imageUrl": "/ramax-products/HPC-3LL1E7AA-ABM.png"
  },
  {
    "category": "TECLADO",
    "sku": "HPC-692S8AA-ABM",
    "brand": "HP",
    "model": "HP 350 Compact Multi-Device Bluetooth Keyboard (Negro)",
    "specs": "Teclado compacto inalámbrico Bluetooth multidispositivo (empareja hasta 3 equipos), perfil bajo tipo tijera y distribución en español.",
    "stockQty": 3,
    "wholesalePriceUsd": 25.43,
    "imageUrl": "/ramax-products/HPC-692S8AA-ABM.png"
  },
  {
    "category": "TECLADO",
    "sku": "HPC-BD5F4AA-ABM",
    "brand": "HP",
    "model": "HP 490K Multi-Device Dual-Mode Wireless Keyboard LTNA",
    "specs": "Teclado inalámbrico tamaño completo modo dual (receptor USB 2.4GHz + Bluetooth), teclas programables y batería de larga duración.",
    "stockQty": 5,
    "wholesalePriceUsd": 34.28,
    "imageUrl": "/ramax-products/HPC-BD5F4AA-ABM.png"
  },
  {
    "category": "MOUSE",
    "sku": "HPC-6VY96AA-ABM",
    "brand": "HP",
    "model": "Mouse Óptico Cableado HP Wired 100 USB Negro (HPC-6VY96AA-ABM)",
    "specs": "Mouse óptico alámbrico USB-A con sensor de alta precisión hasta 1600 DPI, diseño ambidiestro ergonómico de 3 botones y rueda de desplazamiento.",
    "stockQty": 80,
    "wholesalePriceUsd": 5.64,
    "imageUrl": "/ramax-products/HPC-6VY96AA-ABM.png"
  },
  {
    "category": "MOUSE",
    "sku": "HPC-43N04AA-ABM",
    "brand": "HP",
    "model": "HP 240 Pike Silver Bluetooth Mouse",
    "specs": "Mouse inalámbrico Bluetooth 5.1 plateado, sensor óptico de hasta 1600 DPI y diseño ambidiestro portátil con batería AA hasta 15 meses.",
    "stockQty": 9,
    "wholesalePriceUsd": 11.06,
    "imageUrl": "/ramax-products/HPC-43N04AA-ABM.png"
  },
  {
    "category": "MOUSE",
    "sku": "HPC-X6W31AA-ABL",
    "brand": "HP",
    "model": "HP 200 Black Wireless Mouse",
    "specs": "Mouse inalámbrico 2.4GHz con nanorreceptor USB, agarre ergonómico contorneado de 3 botones y sensor óptico de 1000 DPI.",
    "stockQty": 8,
    "wholesalePriceUsd": 11.06,
    "imageUrl": "/ramax-products/HPC-X6W31AA-ABL.png"
  },
  {
    "category": "MOUSE",
    "sku": "HPC-6V2J7AA-ABL",
    "brand": "HP",
    "model": "HP 250 Dual Wireless Mouse",
    "specs": "Mouse inalámbrico dual (Bluetooth + receptor USB 2.4GHz), sensor multisuperficie hasta 1600 DPI y funcionamiento silencioso.",
    "stockQty": 8,
    "wholesalePriceUsd": 13.27,
    "imageUrl": "/ramax-products/HPC-6V2J7AA-ABL.png"
  },
  {
    "category": "MOUSE",
    "sku": "HPC-758A9AA-ABA",
    "brand": "HP",
    "model": "HP Z3700 Dual Wireless Mouse Silver",
    "specs": "Mouse ultradelgado de diseño ejecutivo en plata, conexión dual (Bluetooth 5.0 / 2.4GHz) y sensor azul LED adaptable a múltiples superficies.",
    "stockQty": 21,
    "wholesalePriceUsd": 16.03,
    "imageUrl": "/ramax-products/HPC-758A9AA-ABA.png"
  },
  {
    "category": "DISCO",
    "sku": "CRU-CT1000BX500SSD1",
    "brand": "CRUCIAL",
    "model": "Crucial BX500 1TB (1000GB) SATA 2.5\" SSD",
    "specs": "Unidad de estado sólido interna 2.5\" SATA III 6Gb/s de 1TB, lectura secuencial hasta 540 MB/s (ideal para acelerar PC y laptops).",
    "stockQty": 11,
    "wholesalePriceUsd": 174.57,
    "imageUrl": "/ramax-products/CRU-CT1000BX500SSD1.png"
  },
  {
    "category": "DISCO",
    "sku": "CRU-CT2000BX500SSD1",
    "brand": "CRUCIAL",
    "model": "Crucial BX500 2TB (2000GB) SATA 2.5\" SSD",
    "specs": "Unidad SSD interna de 2TB formato 2.5\" SATA III, lectura hasta 540 MB/s y escritura 500 MB/s con bajo consumo energético.",
    "stockQty": 23,
    "wholesalePriceUsd": 285.76,
    "imageUrl": "/ramax-products/CRU-CT2000BX500SSD1.png"
  },
  {
    "category": "DISCO",
    "sku": "ADA-SLEG-860-1000GCS",
    "brand": "ADATA",
    "model": "ADATA LEGEND 860 1TB (1000GB) SSD PCIe Gen4 x4 M.2 2280",
    "specs": "SSD NVMe M.2 2280 PCIe Gen4 x4 de 1TB con disipador incluido; velocidades extremas de lectura hasta 6000 MB/s y escritura 4000 MB/s (apto PS5/PC).",
    "stockQty": 10,
    "wholesalePriceUsd": 224.84,
    "imageUrl": "/ramax-products/ADA-SLEG-860-1000GCS.png"
  },
  {
    "category": "DISCO",
    "sku": "ADA-ASU650SS-512GT-R",
    "brand": "ADATA",
    "model": "ADATA Ultimate SU650 512GB SATA 2.5\" SSD (520/450 MB/s)",
    "specs": "Disco sólido SATA III 2.5\" con memoria 3D NAND Flash de 512GB, lectura 520 MB/s, escritura 450 MB/s y corrección de errores ECC.",
    "stockQty": 9,
    "wholesalePriceUsd": 95.33,
    "imageUrl": "/ramax-products/ADA-ASU650SS-512GT-R.jpeg"
  },
  {
    "category": "DISCO",
    "sku": "ADA-ASU650SS-1TT-R",
    "brand": "ADATA",
    "model": "ADATA Ultimate SU650 1TB SATA 2.5\" SSD (520/450 MB/s)",
    "specs": "SSD interno 1TB SATA III 6Gb/s con tecnología SLC Caching y 3D NAND para arranque rápido de sistema operativo y aplicaciones.",
    "stockQty": 10,
    "wholesalePriceUsd": 177.7,
    "imageUrl": "/ramax-products/ADA-ASU650SS-1TT-R.jpeg"
  },
  {
    "category": "DISCO",
    "sku": "ADA-AHV320-1TU31-CBL",
    "brand": "ADATA",
    "model": "ADATA HV320 Disco Duro Externo Portátil 1TB Slim USB 3.2 Azul",
    "specs": "Disco portátil de 1TB factor slim 2.5\", interfaz USB 3.2 Gen1 (compatible USB 2.0), sensor de impactos integrado y cifrado AES 256-bit.",
    "stockQty": 10,
    "wholesalePriceUsd": 81.11,
    "imageUrl": "/ramax-products/ADA-AHV320-1TU31-CBL.png"
  },
  {
    "category": "PENDRIVE",
    "sku": "ADA-UR350-64G-RSR-BK",
    "brand": "ADATA",
    "model": "ADATA UR350 64GB Memoria Flash USB 3.2 Gen1 Metálica",
    "specs": "Pendrive de 64GB USB 3.2 Gen1 con cuerpo metálico unibody sin tapa resistente al agua/polvo y orificio para llavero.",
    "stockQty": 40,
    "wholesalePriceUsd": 7.41,
    "imageUrl": "/ramax-products/ADA-UR350-64G-RSR-BK.png"
  },
  {
    "category": "PENDRIVE",
    "sku": "ADA-UR350-128G-RSR-BK",
    "brand": "ADATA",
    "model": "ADATA UR350 128GB Memoria Flash USB 3.2 Gen1 Metálica",
    "specs": "Unidad flash metálica de 128GB interfaz USB 3.2 Gen1 (hasta 100 MB/s lectura), diseño elegante sin tapa y acabado níquel negro.",
    "stockQty": 73,
    "wholesalePriceUsd": 14.9,
    "imageUrl": "/ramax-products/ADA-UR350-128G-RSR-BK.png"
  },
  {
    "category": "MEMORIA",
    "sku": "ADA-AD4U320032G22-SGN",
    "brand": "ADATA",
    "model": "ADATA Premier DDR4 3200MHz 32GB U-DIMM (PC Escritorio)",
    "specs": "Memoria RAM 32GB (1x32GB) DDR4-3200 PC4-25600 CL22 de 288 pines a 1.2V para PCs de escritorio y servidores ligeros.",
    "stockQty": 10,
    "wholesalePriceUsd": 373.15,
    "imageUrl": "/ramax-products/ADA-AD4U320032G22-SGN.png"
  },
  {
    "category": "MEMORIA",
    "sku": "ADA-AD4U320016G22-SGN",
    "brand": "ADATA",
    "model": "ADATA Premier DDR4 3200MHz 16GB U-DIMM (PC Escritorio)",
    "specs": "Módulo individual RAM DDR4 16GB a 3200MHz CL22 (288 pines, 1.2V), compatible con plataformas Intel y AMD Ryzen.",
    "stockQty": 10,
    "wholesalePriceUsd": 186.99,
    "imageUrl": "/ramax-products/ADA-AD4U320016G22-SGN.png"
  },
  {
    "category": "MEMORIA",
    "sku": "ADA-AD4U32008G22-SGN",
    "brand": "ADATA",
    "model": "ADATA Premier DDR4 3200MHz 8GB U-DIMM (PC Escritorio)",
    "specs": "Memoria RAM 8GB DDR4-3200 PC4-25600 CL22 para PC de escritorio; bajo voltaje (1.2V) y alta estabilidad.",
    "stockQty": 10,
    "wholesalePriceUsd": 93.9,
    "imageUrl": "/ramax-products/ADA-AD4U32008G22-SGN.png"
  },
  {
    "category": "MEMORIA",
    "sku": "ADA-AD4S320016G22-SGN",
    "brand": "ADATA",
    "model": "ADATA Premier DDR4 3200MHz 16GB SO-DIMM (Laptop)",
    "specs": "Memoria RAM para laptop / mini PC de 16GB (1x16GB) DDR4 3200MHz CL22 PC4-25600 de 260 pines.",
    "stockQty": 15,
    "wholesalePriceUsd": 186.99,
    "imageUrl": "/ramax-products/ADA-AD4S320016G22-SGN.png"
  },
  {
    "category": "MEMORIA",
    "sku": "ADA-AD4S32008G22-SGN",
    "brand": "ADATA",
    "model": "ADATA Premier DDR4 3200MHz 8GB SO-DIMM (Laptop)",
    "specs": "Módulo RAM 8GB para laptop (260 pines SO-DIMM) DDR4-3200 PC4-25600 CL22 a 1.2V.",
    "stockQty": 18,
    "wholesalePriceUsd": 93.9,
    "imageUrl": "/ramax-products/ADA-AD4S32008G22-SGN.png"
  },
  {
    "category": "TECLADO Y MOUSE",
    "sku": "COO-CM_MS-111-KKMF1-LS",
    "brand": "COOLERMASTER",
    "model": "Cooler Master MS111 Combo Teclado + Mouse Gaming RGB (Español LS)",
    "specs": "Combo gamer membrana híbrida Mem-chanical, anti-ghosting 26 teclas, iluminación RGB de 6 zonas + mouse óptico 3200 DPI.",
    "stockQty": 63,
    "wholesalePriceUsd": 47,
    "imageUrl": "/ramax-products/COO-CM_MS-111-KKMF1-LS.png"
  },
  {
    "category": "MOUSE",
    "sku": "COO-CM-MO_MM-710-KKOL1",
    "brand": "COOLERMASTER",
    "model": "Cooler Master MM710 Ultralight Gaming Mouse 16.000 DPI",
    "specs": "Mouse ultraligero honeycomb de solo 53g, sensor óptico PixArt PMW3389 de 16.000 DPI, switches Omron 20M y cable Ultraweave.",
    "stockQty": 12,
    "wholesalePriceUsd": 40.5,
    "imageUrl": "/ramax-products/COO-CM-MO_MM-710-KKOL1.png"
  },
  {
    "category": "MOUSE",
    "sku": "COO-CM-MO_MM-711-KKOL1",
    "brand": "COOLERMASTER",
    "model": "Cooler Master MM711 Ultralight RGB Gaming Mouse 16.000 DPI",
    "specs": "Mouse gamer de 60g con chasis panal e iluminación RGB en rueda y logo, sensor PixArt 16.000 DPI y patines PTFE.",
    "stockQty": 3,
    "wholesalePriceUsd": 44,
    "imageUrl": "/ramax-products/COO-CM-MO_MM-711-KKOL1.png"
  },
  {
    "category": "MOUSE",
    "sku": "EVM-903-W1-17BK-KR",
    "brand": "EVGA",
    "model": "EVGA X17 Gaming Mouse 8K Wired 16.000 DPI",
    "specs": "Mouse competitivo alámbrico con tasa de sondeo USB de 8000Hz, triple sensor (PixArt 3389 + doble sensor LOD) y pesos ajustables.",
    "stockQty": 4,
    "wholesalePriceUsd": 39,
    "imageUrl": "/ramax-products/EVM-903-W1-17BK-KR.png"
  },
  {
    "category": "MOUSE",
    "sku": "EVM-904-W1-15BK-KR",
    "brand": "EVGA",
    "model": "EVGA X15 MMO Gaming Mouse 8K 16.000 DPI (20 Botones)",
    "specs": "Mouse especializado MMO/productividad con 20 botones programables, switches ópticos mecánicos y sondeo USB 8000Hz.",
    "stockQty": 1,
    "wholesalePriceUsd": 39,
    "imageUrl": "/ramax-products/EVM-904-W1-15BK-KR.png"
  },
  {
    "category": "CAMARA",
    "sku": "CHE-CAMICCHERRY-AHD2KTRI",
    "brand": "CHERRY",
    "model": "Webcam Cherry Electronics AHD 2K con Trípode y Micrófono",
    "specs": "Cámara web resolución 2K QHD para videollamadas y streaming, micrófono digital integrado, clip universal y trípode de mesa incluido.",
    "stockQty": 84,
    "wholesalePriceUsd": 22.56,
    "imageUrl": "/ramax-products/CHE-CAMICCHERRY-AHD2KTRI.jpeg"
  },
  {
    "category": "TARJETA GRAFICA",
    "sku": "MSI-GEFORCEGTX1060GAMINGX6G",
    "brand": "MSI",
    "model": "MSI GeForce GTX 1060 GAMING X 6GB GDDR5",
    "specs": "Tarjeta de video NVIDIA GTX 1060 6GB GDDR5 192-bit, disipación TWIN FROZR VI silenciosa y backplate metálico negro/rojo.",
    "stockQty": 1,
    "wholesalePriceUsd": 472.12,
    "imageUrl": "/ramax-products/MSI-GEFORCEGTX1060GAMINGX6G.png"
  },
  {
    "category": "FUENTE DE PODER",
    "sku": "EVP-100-W1-0700-K1",
    "brand": "EVGA",
    "model": "Fuente de Poder EVGA 700W 80 PLUS White",
    "specs": "Fuente ATX de 700W certificación 80+ White, riel único +12V, ventilador silencioso de 120mm y protecciones eléctricas OVP/UVP/OCP/SCP.",
    "stockQty": 25,
    "wholesalePriceUsd": 66.19,
    "imageUrl": "/ramax-products/EVP-100-W1-0700-K1.png"
  },
  {
    "category": "FUENTE DE PODER",
    "sku": "EVP-100-N1-0400-L1",
    "brand": "EVGA",
    "model": "Fuente de Poder EVGA 400W N1",
    "specs": "Fuente ATX 400W para equipos de oficina y PC de escritorio estándar, protecciones integradas y ventilador de 120mm.",
    "stockQty": 55,
    "wholesalePriceUsd": 34.88,
    "imageUrl": "/ramax-products/EVP-100-N1-0400-L1.png"
  },
  {
    "category": "FUENTE DE PODER",
    "sku": "COO-CM-PS_MPE-7501-AFAA",
    "brand": "COOLERMASTER",
    "model": "Cooler Master MWE Gold 750W V2 Full Modular 80 PLUS Gold",
    "specs": "Fuente 750W 100% modular, eficiencia 80 PLUS Gold, doble conector EPS 8-pin, ventilador HDB 120mm y cables planos negros.",
    "stockQty": 24,
    "wholesalePriceUsd": 102.22,
    "imageUrl": "/ramax-products/COO-CM-PS_MPE-7501-AFAA.png"
  },
  {
    "category": "FUENTE DE PODER",
    "sku": "COO-CM-PS-MPZ-8501-AFBA",
    "brand": "COOLERMASTER",
    "model": "Cooler Master V850 Platinum 850W Full Modular 80 PLUS Platinum",
    "specs": "Fuente tope de gama 850W 80+ Platinum (92%+ eficiencia), condensadores 100% japoneses y switch Single/Multi-Rail.",
    "stockQty": 27,
    "wholesalePriceUsd": 209.26,
    "imageUrl": "/ramax-products/COO-CM-PS-MPZ-8501-AFBA.png"
  },
  {
    "category": "FUENTE DE PODER",
    "sku": "COO-CM-PS-MPZ-A001-AFBA",
    "brand": "COOLERMASTER",
    "model": "Cooler Master V1000 Platinum 1000W Full Modular 80 PLUS Platinum",
    "specs": "Fuente de 1000W grado servidor/workstation, certificación 80+ Platinum, cables 16AWG PCIe y modo térmico sin ventilador bajo 40% carga.",
    "stockQty": 1,
    "wholesalePriceUsd": 235.72,
    "imageUrl": "/ramax-products/COO-CM-PS-MPZ-A001-AFBA.png"
  },
  {
    "category": "ROUTER",
    "sku": "LIN-NW001LKS06",
    "brand": "LINKSYS",
    "model": "Router Linksys Velop VLP0102 Mesh System AC2400 (Pack 2 Nodos)",
    "specs": "Sistema Wi-Fi Mesh doble banda AC2400 (2 nodos AC1200) para cobertura uniforme sin cortes hasta 280m² y roaming automático.",
    "stockQty": 3,
    "wholesalePriceUsd": 70,
    "imageUrl": "/ramax-products/LIN-NW001LKS06.png"
  },
  {
    "category": "ROUTER",
    "sku": "LIN-NW000LKS69",
    "brand": "LINKSYS",
    "model": "Router Linksys Velop WHW0101 Dual Band AC1300 (1 Nodo)",
    "specs": "Nodo Mesh Wi-Fi 5 AC1300 doble banda con 2 puertos Gigabit Ethernet y gestión por App Linksys.",
    "stockQty": 3,
    "wholesalePriceUsd": 30,
    "imageUrl": "/ramax-products/LIN-NW000LKS69.png"
  },
  {
    "category": "ROUTER",
    "sku": "LIN-NW000LKS83",
    "brand": "LINKSYS",
    "model": "Router Linksys AC1200 Doble Banda Gigabit Wi-Fi 5",
    "specs": "Enrutador Wi-Fi 5 hasta 1.2 Gbps, puertos LAN Gigabit, cobertura ~1.000 sq ft, control parental y soporte +10 dispositivos.",
    "stockQty": 1,
    "wholesalePriceUsd": 20,
    "imageUrl": "/ramax-products/LIN-NW000LKS83.png"
  },
  {
    "category": "ROUTER",
    "sku": "LIN-NW000LKS85",
    "brand": "LINKSYS",
    "model": "Router Linksys MR6350 Mesh AC1300 Dual-Band Wi-Fi",
    "specs": "Router Wi-Fi Mesh Inteligente AC1300 con 4 puertos Gigabit LAN, puerto USB 3.0 y ampliable con otros nodos Velop.",
    "stockQty": 3,
    "wholesalePriceUsd": 20,
    "imageUrl": "/ramax-products/LIN-NW000LKS85.png"
  },
  {
    "category": "REPETIDOR",
    "sku": "LIN-NW000LKS31",
    "brand": "LINKSYS",
    "model": "Extensor de Alcance Wireless Linksys RE3000W N300",
    "specs": "Repetidor Wi-Fi N300 de enchufe directo con tecnología Cross-Band y puerto Ethernet para conectar TV, POS o consola.",
    "stockQty": 19,
    "wholesalePriceUsd": 20,
    "imageUrl": "/ramax-products/LIN-NW000LKS31.png"
  },
  {
    "category": "UPS",
    "sku": "CDP-R-SMART1210",
    "brand": "CDP",
    "model": "UPS CDP R-SMART1210 1200VA / 720W Smart AVR",
    "specs": "UPS interactiva 1200VA/720W con regulador automático de voltaje AVR, 10 tomas NEMA 5-15R (respaldo + supresión) y pantalla LCD.",
    "stockQty": 11,
    "wholesalePriceUsd": 123.96,
    "imageUrl": "/ramax-products/CDP-R-SMART1210.png"
  },
  {
    "category": "BATERIA",
    "sku": "CDP-SLB12-38",
    "brand": "CDP",
    "model": "Batería Sellada CDP SLB12-38 (12V 38Ah) Ciclo Profundo",
    "specs": "Batería AGM VRLA libre de mantenimiento 12Vdc 38Ah para bancos de inversores solares, UPS de alta capacidad y telecomunicaciones.",
    "stockQty": 6,
    "wholesalePriceUsd": 79.74,
    "imageUrl": "/ramax-products/CDP-SLB12-38.png"
  },
  {
    "category": "BATERIA",
    "sku": "CDP-SLB12-65",
    "brand": "CDP",
    "model": "Batería Sellada CDP SLB12-65 (12V 65Ah) Ciclo Profundo",
    "specs": "Batería AGM sellada 12Vdc 65Ah de alta descarga para inversores híbridos, racks críticos y respaldo energético prolongado.",
    "stockQty": 17,
    "wholesalePriceUsd": 125.9,
    "imageUrl": "/ramax-products/CDP-SLB12-65.png"
  },
  {
    "category": "UPS",
    "sku": "CDP-UPO22-6",
    "brand": "CDP",
    "model": "UPS Online Doble Conversión CDP UPO22-6 6KVA / 6KW Torre c/ Transformador Aislado",
    "specs": "UPS Online True Double-Conversion torre de 6000VA / 6000W Factor de Potencia 1.0, transformador de aislamiento integrado, entrada 220/240V a salida configurable 208/120V y pantalla LCD.",
    "stockQty": 1,
    "wholesalePriceUsd": 1167.56
  },
  {
    "category": "UPS",
    "sku": "CDP-UPO22-6RTAXPM",
    "brand": "CDP",
    "model": "Módulo de Potencia UPS Online CDP UPO22-6RTAXPM 6KVA/6KW PF 1.0 (3U)",
    "specs": "Módulo de potencia doble conversión online rack/torre 6KVA/6KW factor de potencia 1.0, 220Vac 3U, certificaciones UL/FCC/CE.",
    "stockQty": 1,
    "wholesalePriceUsd": 854.83
  },
  {
    "category": "UPS",
    "sku": "CDP-UPO22-6RTAXTM",
    "brand": "CDP",
    "model": "Módulo Transformador Aislamiento CDP UPO22-6RTAXTM 6KVA (3U)",
    "specs": "Módulo transformador de aislamiento 6KVA entrada/salida 220/240V a 208Vac en formato rack 3U para serie UPO22-6RTAX.",
    "stockQty": 1,
    "wholesalePriceUsd": 1036.17
  },
  {
    "category": "UPS",
    "sku": "CDP-UPO22-6RTAXBM",
    "brand": "CDP",
    "model": "Banco de Baterías Rack CDP UPO22-6RTAXBM (20 Baterías 7Ah · 4U)",
    "specs": "Módulo externo de baterías formato rack 4U con 20 baterías selladas de 12V 7Ah preinstaladas para UPS CDP 6KVA-10KVA.",
    "stockQty": 1,
    "wholesalePriceUsd": 817.98
  },
  {
    "category": "UPS",
    "sku": "CDP-UPO22-610RTAXMBS",
    "brand": "CDP",
    "model": "Switch Bypass Manual CDP UPO22-610RTAXMBS 6-10KVA",
    "specs": "Módulo de bypass de mantenimiento manual para sistemas UPS Online CDP de 6KVA a 10KVA (220/240V a 208Vac).",
    "stockQty": 1,
    "wholesalePriceUsd": 175.57
  },
  {
    "category": "UPS",
    "sku": "CDP-UPO22-10AX",
    "brand": "CDP",
    "model": "UPS Online CDP UPO22-10AX 10KVA/10KW PF 1.0 Torre c/ Transformador",
    "specs": "UPS Online doble conversión industrial 10KVA/10KW reales con transformador de aislamiento integrado, display LCD 208/220Vac.",
    "stockQty": 1,
    "wholesalePriceUsd": 2388.42
  },
  {
    "category": "INVERSOR",
    "sku": "CDP-XVERTER-5048WM",
    "brand": "CDP",
    "model": "Inversor Híbrido CDP XVERTER-5048WM 5KVA / 4KW 48V",
    "specs": "Inversor/cargador solar híbrido onda sinusoidal pura 5KVA/4KW banco 48Vdc con controlador MPPT para respaldo residencial o comercial.",
    "stockQty": 2,
    "wholesalePriceUsd": 701.24,
    "imageUrl": "/ramax-products/CDP-XVERTER-5048WM.png"
  },
  {
    "category": "UPS",
    "sku": "APC-BE425M",
    "brand": "APC",
    "model": "APC Back-UPS 425VA / 255W 120V (6 Tomas)",
    "specs": "Respaldo de energía APC 425VA 120V con 6 tomacorrientes (4 respaldo + supresión, 2 solo supresión), ideal para routers, módems y puntos de venta.",
    "stockQty": 16,
    "wholesalePriceUsd": 64.06,
    "notes": "Facturado/referenciado en lista bajo código 425 / proveedor CDP-APC",
    "imageUrl": "/ramax-products/APC-BE425M.png"
  },
  {
    "category": "UPS",
    "sku": "APC-BV500",
    "brand": "APC",
    "model": "APC Easy UPS BV 500VA / 300W AVR 120V",
    "specs": "UPS 500VA con regulación automática AVR, 6 tomas protegidas, montaje en pared y recarga inteligente de batería.",
    "stockQty": 12,
    "wholesalePriceUsd": 57.72,
    "imageUrl": "/ramax-products/APC-BV500.png"
  },
  {
    "category": "UPS",
    "sku": "APC-BE600M1-LM",
    "brand": "APC",
    "model": "APC Back-UPS ES 600VA / 330W 120V + Puerto Carga USB",
    "specs": "UPS compacto 600VA con 7 salidas NEMA 5-15R (5 respaldo por batería + 2 supresor) y puerto USB 1.5A para teléfonos.",
    "stockQty": 21,
    "wholesalePriceUsd": 82.33,
    "imageUrl": "/ramax-products/APC-BE600M1-LM.png"
  },
  {
    "category": "UPS",
    "sku": "APC-BX1600M-LM",
    "brand": "APC",
    "model": "APC Back-UPS Pro 1600VA / 960W AVR 120V",
    "specs": "UPS de alto desempeño 1600VA/960W con regulación AVR, protección coaxial/red y autonomía extendida para workstations y servidores.",
    "stockQty": 9,
    "wholesalePriceUsd": 164.99,
    "imageUrl": "/ramax-products/APC-BX1600M-LM.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "CAN-PRI-CAN-LBP-8468B003AA",
    "brand": "CANON",
    "model": "Impresora Láser Canon imageCLASS LBP6030w Wi-Fi 110V",
    "specs": "Impresora láser monocromática compacta inalámbrica Wi-Fi, velocidad 19 ppm Carta, primera página en 7.8s y modo ahorro de energía.",
    "stockQty": 326,
    "wholesalePriceUsd": 134.31,
    "imageUrl": "/ramax-products/CAN-PRI-CAN-LBP-8468B003AA.png"
  },
  {
    "category": "TINTA",
    "sku": "CAN-IN-4535C001AA",
    "brand": "CANON",
    "model": "Botella de Tinta Canon GI-11 Magenta Original (Japón)",
    "specs": "Tinta original Canon GI-11 Magenta (70ml) para impresoras Canon PIXMA MegaTank serie G (G2160, G3160, G1160); rendimiento hasta 7.700 págs.",
    "stockQty": 7,
    "wholesalePriceUsd": 11.58,
    "imageUrl": "/ramax-products/CAN-IN-4535C001AA.png"
  },
  {
    "category": "PROYECTOR",
    "sku": "EPS-V11HA03020",
    "brand": "EPSON",
    "model": "Proyector Epson PowerLite 118 XGA 3800 Lúmenes 3LCD",
    "specs": "Proyector corporativo/educativo tecnología 3LCD de 3.800 lúmenes en blanco y color, resolución XGA (1024x768), doble HDMI y lámpara hasta 17.000h.",
    "stockQty": 1,
    "wholesalePriceUsd": 657.1,
    "imageUrl": "/ramax-products/EPS-V11HA03020.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "EPS-C31CH51001",
    "brand": "EPSON",
    "model": "Impresora Térmica POS Epson TM-T20III-01 USB + Serial (Tickera)",
    "specs": "Impresora térmica de recibos/facturas 80mm, velocidad hasta 250 mm/s, cortador automático integrado y doble interfaz USB + Serial RS-232.",
    "stockQty": 146,
    "wholesalePriceUsd": 138.63,
    "imageUrl": "/ramax-products/EPS-C31CH51001.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "EPS-C11CF37201",
    "brand": "EPSON",
    "model": "Impresora Matricial Epson FX-890II (9 Pines)",
    "specs": "Impresora de impacto industrial 9 pines alta velocidad hasta 735 cps, manejo de formas continuas hasta 7 copias (original + 6) y USB.",
    "stockQty": 21,
    "wholesalePriceUsd": 445.32,
    "imageUrl": "/ramax-products/EPS-C11CF37201.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "EPS-C11CG94301",
    "brand": "EPSON",
    "model": "Impresora EcoTank Monocromática Epson M1180 Wi-Fi 110V",
    "specs": "Impresora de tanque de tinta monocromática de ultra bajo costo, velocidad 20 ppm ISO, Wi-Fi Direct, Ethernet, PCL y dúplex automático.",
    "stockQty": 4,
    "wholesalePriceUsd": 313.99,
    "imageUrl": "/ramax-products/EPS-C11CG94301.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "EPS-SLD570SE",
    "brand": "EPSON",
    "model": "Minilab Fotográfico Profesional Epson SureLab D570 Standard Edition",
    "specs": "Impresora fotográfica compacta de 6 colores UltraChrome D6r-S ideal para estudios/eventos; imprime 4x6, 3.5x5, 4x4 sin bordes, Wi-Fi y Ethernet.",
    "stockQty": 3,
    "wholesalePriceUsd": 720.43,
    "imageUrl": "/ramax-products/EPS-SLD570SE.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "EPS-C11CH72301",
    "brand": "EPSON",
    "model": "Multifuncional EcoTank A3+ Epson L15150 Wi-Fi 110V",
    "specs": "Multifuncional empresarial gran formato hasta A3+ (13x19\"), imprime/copia/escanea/fax dúplex, cabezal PrecisionCore sin calor, ADF 50 hojas y Red.",
    "stockQty": 3,
    "wholesalePriceUsd": 1160.74,
    "imageUrl": "/ramax-products/EPS-C11CH72301.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "EPS-C11CK24301",
    "brand": "EPSON",
    "model": "Epson WorkForce Pro WF-C5810 Multifuncional Color Empresarial",
    "specs": "Multifuncional empresarial a color con sistema de bolsas de tinta reemplazables, hasta 25 ppm ISO, dúplex automático, PCL/PostScript y seguridad IP.",
    "stockQty": 9,
    "wholesalePriceUsd": 497.25,
    "imageUrl": "/ramax-products/EPS-C11CK24301.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "EPS-C11CK76301",
    "brand": "EPSON",
    "model": "Epson WorkForce Pro WF-M5899 Multifuncional Monocromática",
    "specs": "Multifuncional monocromática alto volumen de oficina, bolsas de tinta hasta 40.000 págs, 25 ppm ISO, escaneo dúplex y emulación PCL/PS3.",
    "stockQty": 22,
    "wholesalePriceUsd": 563.19,
    "imageUrl": "/ramax-products/EPS-C11CK76301.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T12B120-AL",
    "brand": "EPSON",
    "model": "Bolsa de Tinta Negra Epson T12B120 Std (WorkForce M5399 / M5899)",
    "specs": "Bolsa de tinta pigmentada negra DURABrite Ultra rendimiento estándar (~5.000 págs) para impresoras Epson WorkForce Pro WF-M5399 y WF-M5899.",
    "stockQty": 13,
    "wholesalePriceUsd": 49.61,
    "imageUrl": "/ramax-products/EPS-T12B120-AL.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T554120-AL",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson T554 Negra Dye (L8180 / L8160)",
    "specs": "Botella de tinta fotográfica negra dye original 70ml (Claria ET Premium) para EcoTank Photo L8160 y L8180.",
    "stockQty": 2,
    "wholesalePriceUsd": 15.26,
    "imageUrl": "/ramax-products/EPS-T554120-AL.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T555220-AL",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson T555 Cian (L8180 / L8160)",
    "specs": "Tinta fotográfica Claria ET Premium Cyan original de 70ml con llenado automático sin derrames para EcoTank L8160 / L8180.",
    "stockQty": 1,
    "wholesalePriceUsd": 15.26,
    "imageUrl": "/ramax-products/EPS-T555220-AL.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T555120-AL",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson T555 Negra Pigmentada (L8180 / L8160)",
    "specs": "Tinta negra pigmentada Claria ET Premium 70ml para texto nítido resistente al agua en EcoTank L8160 / L8180.",
    "stockQty": 14,
    "wholesalePriceUsd": 15.26,
    "imageUrl": "/ramax-products/EPS-T555220-AL.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T555320-AL",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson T555 Magenta (L8180 / L8160)",
    "specs": "Tinta fotográfica Claria ET Premium Magenta original 70ml para EcoTank Photo L8160 y L8180.",
    "stockQty": 1,
    "wholesalePriceUsd": 15.26,
    "imageUrl": "/ramax-products/EPS-T555220-AL.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T555420-AL",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson T555 Amarilla (L8180 / L8160)",
    "specs": "Tinta fotográfica Claria ET Premium Yellow original 70ml para EcoTank Photo L8160 y L8180.",
    "stockQty": 18,
    "wholesalePriceUsd": 15.26,
    "imageUrl": "/ramax-products/EPS-T555220-AL.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T54C220",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson UltraChrome D6r-S Cyan (SureLab D570)",
    "specs": "Tinta profesional base agua 70ml UltraChrome D6r-S color Cian diseñada exclusivamente para el minilab fotográfico Epson SureLab D570.",
    "stockQty": 2,
    "wholesalePriceUsd": 19.01,
    "imageUrl": "/ramax-products/EPS-T54C220.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T54C320",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson UltraChrome D6r-S Magenta (SureLab D570)",
    "specs": "Tinta profesional 70ml UltraChrome D6r-S color Magenta de alta resistencia al ozono y luz para Epson SureLab D570.",
    "stockQty": 2,
    "wholesalePriceUsd": 19.01,
    "imageUrl": "/ramax-products/EPS-T54C220.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T54C420",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson UltraChrome D6r-S Yellow (SureLab D570)",
    "specs": "Tinta profesional 70ml UltraChrome D6r-S color Amarillo para laboratorio fotográfico Epson SureLab D570.",
    "stockQty": 2,
    "wholesalePriceUsd": 19.01,
    "imageUrl": "/ramax-products/EPS-T54C220.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T54C520",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson UltraChrome D6r-S Light Cyan (SureLab D570)",
    "specs": "Tinta profesional 70ml UltraChrome D6r-S Light Cyan para degradados suaves y tonos de piel en SureLab D570.",
    "stockQty": 4,
    "wholesalePriceUsd": 19.01,
    "imageUrl": "/ramax-products/EPS-T54C220.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T54C620",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson UltraChrome D6r-S Light Magenta (SureLab D570)",
    "specs": "Tinta profesional 70ml UltraChrome D6r-S Light Magenta para impresión fotográfica de galería en SureLab D570.",
    "stockQty": 4,
    "wholesalePriceUsd": 19.01,
    "imageUrl": "/ramax-products/EPS-T54C220.png"
  },
  {
    "category": "PLOTTER",
    "sku": "EPS-SCF570LA",
    "brand": "EPSON",
    "model": "Plotter de Sublimación Epson SureColor F570 (24\" / 61 cm)",
    "specs": "Impresora profesional de sublimación llave en mano de 24\", acepta rollos y hojas A3/A4, tanques recargables de alta capacidad y cabezal PrecisionCore.",
    "stockQty": 6,
    "wholesalePriceUsd": 2222.66,
    "imageUrl": "/ramax-products/EPS-SCF570LA.png"
  },
  {
    "category": "CINTA",
    "sku": "EPS-S015337",
    "brand": "EPSON",
    "model": "Cartucho de Cinta Epson S015337 Original (LQ-590 / LQ-590II)",
    "specs": "Cinta de tela entintada original negra de larga duración (~5 millones de caracteres) para impresoras matriciales Epson LQ-590.",
    "stockQty": 136,
    "wholesalePriceUsd": 11.02,
    "imageUrl": "/ramax-products/EPS-S015337.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T40W120",
    "brand": "EPSON",
    "model": "Cartucho Epson UltraChrome XD2 T40W120 Negro 80ml (Plotter T3170/T5170)",
    "specs": "Cartucho pigmentado negro de 80ml resistente al agua y manchas para planos CAD/GIS en plotters Epson SureColor T2170, T3170 y T5170.",
    "stockQty": 31,
    "wholesalePriceUsd": 65.16,
    "imageUrl": "/ramax-products/EPS-T40W120.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T40W220",
    "brand": "EPSON",
    "model": "Cartucho Epson UltraChrome XD2 T40W220 Cian 50ml (Plotter T3170/T5170)",
    "specs": "Cartucho de tinta pigmentada Cian 50ml original UltraChrome XD2 para plotters técnicos SureColor T2170, T3170 y T5170.",
    "stockQty": 47,
    "wholesalePriceUsd": 52.76,
    "imageUrl": "/ramax-products/EPS-T40W220.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T40W320",
    "brand": "EPSON",
    "model": "Cartucho Epson UltraChrome XD2 T40W320 Magenta 50ml (Plotter T3170/T5170)",
    "specs": "Cartucho pigmentado Magenta 50ml original UltraChrome XD2 de secado rápido para líneas nítidas en SureColor serie T.",
    "stockQty": 47,
    "wholesalePriceUsd": 52.76,
    "imageUrl": "/ramax-products/EPS-T40W320.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T40W420",
    "brand": "EPSON",
    "model": "Cartucho Epson UltraChrome XD2 T40W420 Amarillo 50ml (Plotter T3170/T5170)",
    "specs": "Cartucho pigmentado Yellow 50ml original UltraChrome XD2 para plotters de ingeniería SureColor T2170/T3170/T5170.",
    "stockQty": 32,
    "wholesalePriceUsd": 52.76,
    "imageUrl": "/ramax-products/EPS-T40W420.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T49M220",
    "brand": "EPSON",
    "model": "Botella de Tinta Sublimación Epson T49M220 Cian 140ml (F170 / F570)",
    "specs": "Tinta original de sublimación UltraChrome DS 140ml color Cian con certificación OEKO-TEX Eco Passport para SureColor F170 y F570.",
    "stockQty": 9,
    "wholesalePriceUsd": 16.42,
    "imageUrl": "/ramax-products/EPS-T49M220.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T49M320",
    "brand": "EPSON",
    "model": "Botella de Tinta Sublimación Epson T49M320 Magenta 140ml (F170 / F570)",
    "specs": "Tinta de sublimación original UltraChrome DS Magenta 140ml de alta saturación para textiles y rígidos en SureColor F170 / F570.",
    "stockQty": 1,
    "wholesalePriceUsd": 18.19,
    "imageUrl": "/ramax-products/EPS-T49M320.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T544120-AL",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson T544 Negra 65ml (L1110 / L3110 / L3150 / L3250 / L5190)",
    "specs": "Botella original EcoTank negra 65ml serie 544 con llave EcoFit; rendimiento hasta 4.500 páginas en negro.",
    "stockQty": 123,
    "wholesalePriceUsd": 11.07,
    "imageUrl": "/ramax-products/EPS-T544120-AL.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T544220-AL",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson T544 Cian 65ml (L1110 / L3110 / L3150 / L3250 / L5190)",
    "specs": "Botella de tinta original EcoTank Cian 65ml serie T544 para sistema continuo Epson (hasta 7.500 págs a color combinado).",
    "stockQty": 27,
    "wholesalePriceUsd": 11.07,
    "imageUrl": "/ramax-products/EPS-T544220-AL.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T544320-AL",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson T544 Magenta 65ml (L1110 / L3110 / L3150 / L3250 / L5190)",
    "specs": "Botella de tinta original EcoTank Magenta 65ml serie T544 con boquilla antiderrame EcoFit.",
    "stockQty": 11,
    "wholesalePriceUsd": 11.07,
    "imageUrl": "/ramax-products/EPS-T544320-AL.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T544420-AL",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson T544 Amarilla 65ml (L1110 / L3110 / L3150 / L3250 / L5190)",
    "specs": "Botella de tinta original EcoTank Yellow 65ml serie T544 compatible con L1210, L3110, L3150, L3210, L3250 y L5190.",
    "stockQty": 28,
    "wholesalePriceUsd": 11.07,
    "imageUrl": "/ramax-products/EPS-T544420-AL.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T215120-AL",
    "brand": "EPSON",
    "model": "Cartucho de Tinta Negra Epson T215 (WorkForce WF-100 Portátil)",
    "specs": "Cartucho pigmentado negro original DURABrite Ultra (~250 págs) para impresora móvil inalámbrica Epson WorkForce WF-100.",
    "stockQty": 3,
    "wholesalePriceUsd": 29.71,
    "imageUrl": "/ramax-products/EPS-T215120-AL.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T215520-AL",
    "brand": "EPSON",
    "model": "Cartucho de Tinta Tricolor Epson T215 (WorkForce WF-100 Portátil)",
    "specs": "Cartucho tricolor original (Cian/Magenta/Amarillo) para impresora portátil Epson WorkForce WF-100.",
    "stockQty": 3,
    "wholesalePriceUsd": 24.91,
    "imageUrl": "/ramax-products/EPS-T215520-AL.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T504120-AL",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson T504 Negra Pigmentada 127ml (L4150 / L4160 / L4260 / L6171)",
    "specs": "Botella EcoTank negra de alta capacidad 127ml serie 504 (hasta 7.500 págs), tinta pigmentada resistente al agua.",
    "stockQty": 25,
    "wholesalePriceUsd": 11.35,
    "imageUrl": "/ramax-products/EPS-T504120-AL.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T504320-AL",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson T504 Magenta 70ml (L4150 / L4160 / L6161 / L6171 / L6270)",
    "specs": "Botella EcoTank Magenta original serie T504 (70ml) compatible con series L4150, L4160, L4260, L6161, L6171 y L6270.",
    "stockQty": 1,
    "wholesalePriceUsd": 10.59,
    "imageUrl": "/ramax-products/EPS-T504320-AL.png"
  },
  {
    "category": "TINTA",
    "sku": "EPS-T504420-AL",
    "brand": "EPSON",
    "model": "Botella de Tinta Epson T504 Amarilla 70ml (L4150 / L4160 / L6161 / L6171 / L6270)",
    "specs": "Botella EcoTank Yellow original serie T504 (70ml) de alto rendimiento (hasta 6.000 páginas a color).",
    "stockQty": 37,
    "wholesalePriceUsd": 10.59,
    "imageUrl": "/ramax-products/EPS-T504420-AL.png"
  },
  {
    "category": "PLOTTER",
    "sku": "HPC-5HB06D-B1K",
    "brand": "HP",
    "model": "Plotter HP DesignJet T250 24\" (610 mm) Arquitectura e Ingeniería",
    "specs": "El plotter de 24\" más compacto del mercado; imprime planos A1/D en 30 seg, Wi-Fi/Ethernet, tintas HP Bright Office y bandeja multiuso incluida en promoción.",
    "stockQty": 18,
    "wholesalePriceUsd": 874.27,
    "imageUrl": "/ramax-products/HPC-5HB06D-B1K.png"
  },
  {
    "category": "BANDEJAS",
    "sku": "HPC-8AJ60A",
    "brand": "HP",
    "model": "Bandeja Multiuso HP T250 24\" (OBSEQUIO con Plotter T250)",
    "specs": "Accesorio alimentador automático de hojas sueltas A3/A4 para Plotter HP DesignJet T250; incluido como obsequio al adquirir el plotter HPC-5HB06D-B1K.",
    "stockQty": 17,
    "wholesalePriceUsd": 1.4,
    "notes": "OBSEQUIO CON PLOTTER HP DESIGNJET T250 24\" (PRECIO REF. $1.40)",
    "imageUrl": "/ramax-products/HPC-8AJ60A.png"
  },
  {
    "category": "PLOTTER",
    "sku": "HPC-5HB08D",
    "brand": "HP",
    "model": "Plotter HP DesignJet T650 24\" con Pedestal y Bandeja Automática",
    "specs": "Plotter 24\" profesional con soporte y alimentador A3/A4 integrado para cambio automático entre rollo y hoja; planos A1 en 26s, Wi-Fi/Gigabit.",
    "stockQty": 2,
    "wholesalePriceUsd": 1708.13,
    "imageUrl": "/ramax-products/HPC-5HB08D.png"
  },
  {
    "category": "SCANNER",
    "sku": "HPC-6FW07A-BGJ",
    "brand": "HP",
    "model": "Escáner Documental HP ScanJet Pro 3000 s4",
    "specs": "Escáner dúplex de una sola pasada hasta 40 ppm / 80 ipm, alimentador ADF de 50 hojas, ciclo diario 4.000 págs y OCR integrado.",
    "stockQty": 1,
    "wholesalePriceUsd": 419.45,
    "imageUrl": "/ramax-products/HPC-6FW07A-BGJ.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "HPC-4A8S2A",
    "brand": "HP",
    "model": "Impresora Multifuncional HP Smart Tank 523 All-in-One Sistema Continuo",
    "specs": "Multifuncional de tanque de tinta continua (Imprime, Copia, Escanea) con conexión USB 2.0 Hi-Speed y botellas antiderrame de alto rendimiento hasta 6.000 págs.",
    "stockQty": 25,
    "wholesalePriceUsd": 168.54,
    "imageUrl": "/ramax-products/HPC-4A8S2A.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "HPC-1F3Y2A-AKY",
    "brand": "HP",
    "model": "Impresora Multifuncional HP Smart Tank 580 Wi-Fi All-in-One",
    "specs": "Multifuncional inalámbrica de inyección continua (Imprime, Copia, Escanea) con Wi-Fi autoreparable, Bluetooth Low Energy, HP Smart App y botellas GT53/GT52.",
    "stockQty": 26,
    "wholesalePriceUsd": 183.88,
    "imageUrl": "/ramax-products/HPC-1F3Y2A-AKY.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "HPC-4SB24A-AKY",
    "brand": "HP",
    "model": "Multifuncional HP Smart Tank 530 Wireless con ADF",
    "specs": "Sistema continuo de tinta original, pantalla táctil mono, alimentador ADF de 35 hojas, Wi-Fi doble banda y botellas incluidas para hasta 12.000 págs negras / 8.000 color.",
    "stockQty": 135,
    "wholesalePriceUsd": 218.93,
    "imageUrl": "/ramax-products/HPC-4SB24A-AKY.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "HPC-6UU47A-AKY",
    "brand": "HP",
    "model": "Multifuncional HP Smart Tank 750 All-in-One Wi-Fi Dúplex + ADF",
    "specs": "Multifuncional tanque de tinta gama alta con impresión automática a doble cara (dúplex), ADF 35 hojas, Ethernet y Wi-Fi autorreparable.",
    "stockQty": 2,
    "wholesalePriceUsd": 268.75,
    "imageUrl": "/ramax-products/HPC-6UU47A-AKY.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "HPC-6UU46A-AKY",
    "brand": "HP",
    "model": "Multifuncional HP Smart Tank 720 All-in-One Wi-Fi Dúplex",
    "specs": "Sistema continuo HP con dúplex automático, botones inteligentes guiados por luz, Bluetooth LE y Wi-Fi doble banda.",
    "stockQty": 55,
    "wholesalePriceUsd": 226.7,
    "imageUrl": "/ramax-products/HPC-6UU46A-AKY.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "HPC-2Z611A-BGJ",
    "brand": "HP",
    "model": "Impresora Láser HP LaserJet Pro 4003n (Reemplazo M404n)",
    "specs": "Impresora láser corporativa alto rendimiento hasta 40 ppm, conectividad Gigabit Ethernet/USB y seguridad HP Wolf Pro Security.",
    "stockQty": 13,
    "wholesalePriceUsd": 222.01,
    "imageUrl": "/ramax-products/HPC-2Z611A-BGJ.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "HPC-5HH48A",
    "brand": "HP",
    "model": "Impresora Láser Color HP Color LaserJet Pro 4203dw Wi-Fi Dúplex",
    "specs": "Láser profesional a color hasta 33 ppm negro y color, tecnología TerraJet, dúplex automático, Wi-Fi doble banda y Ethernet.",
    "stockQty": 4,
    "wholesalePriceUsd": 469.36,
    "imageUrl": "/ramax-products/HPC-5HH48A.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "HPC-1PV64A",
    "brand": "HP",
    "model": "Multifuncional Empresarial HP LaserJet Enterprise MFP M528dn",
    "specs": "Multifuncional láser monocromático de alto tráfico (43 ppm), pantalla táctil color 8\", escaneo dúplex de una pasada y seguridad HP Sure Start.",
    "stockQty": 12,
    "wholesalePriceUsd": 1215.29,
    "imageUrl": "/ramax-products/HPC-1PV64A.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "HPC-5HH65A-BGJ",
    "brand": "HP",
    "model": "Multifuncional HP Color LaserJet Pro MFP 4303dw Wi-Fi Dúplex",
    "specs": "Impresora láser multifuncional empresarial a color (Imprime, Copia, Escanea): hasta 33 ppm, impresión dúplex automática, ADF 50 hojas, Gigabit Ethernet y Wi-Fi doble banda.",
    "stockQty": 5,
    "wholesalePriceUsd": 611.25,
    "imageUrl": "/ramax-products/HPC-5HH65A-BGJ.png"
  },
  {
    "category": "IMPRESORA",
    "sku": "HPC-4RY26A-BGJ",
    "brand": "HP",
    "model": "Multifuncional HP Neverstop Laser 1200w Wireless (Tóner Recargable)",
    "specs": "Multifuncional láser de tanque recargable en 15 segundos sin cartuchos tradicionales; incluye tóner para 5.000 páginas y Wi-Fi.",
    "stockQty": 1,
    "wholesalePriceUsd": 381.38,
    "imageUrl": "/ramax-products/HPC-4RY26A-BGJ.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-CF289A",
    "brand": "HP",
    "model": "Tóner HP 89A Negro Original LaserJet (M507 / M528)",
    "specs": "Cartucho de tóner negro estándar JetIntelligence (~5.000 págs) para HP LaserJet Enterprise M507 y MFP M528.",
    "stockQty": 18,
    "wholesalePriceUsd": 382.78,
    "imageUrl": "/ramax-products/HPC-CF289A.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-W1105A",
    "brand": "HP",
    "model": "Tóner HP 105A Negro Original LaserJet (107a / 107w / MFP 135a / 135w)",
    "specs": "Cartucho original negro (~1.000 páginas ISO) para línea HP Laser 107 y HP Laser MFP 135/137.",
    "stockQty": 30,
    "wholesalePriceUsd": 65.27,
    "imageUrl": "/ramax-products/HPC-W1105A.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-CF258A",
    "brand": "HP",
    "model": "Tóner HP 58A Negro Original LaserJet (M404 / M428 / 4003)",
    "specs": "Cartucho JetIntelligence con chip original (~3.000 páginas) para HP LaserJet Pro M404n/dn/dw y MFP M428.",
    "stockQty": 25,
    "wholesalePriceUsd": 151.36,
    "imageUrl": "/ramax-products/HPC-CF258A.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-CF230A",
    "brand": "HP",
    "model": "Tóner HP 30A Negro Original LaserJet (M203 / MFP M227)",
    "specs": "Cartucho de tóner negro original JetIntelligence (~1.600 páginas) para HP LaserJet Pro M203 y MFP M227.",
    "stockQty": 154,
    "wholesalePriceUsd": 85.78,
    "imageUrl": "/ramax-products/HPC-CF230A.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-W2300A",
    "brand": "HP",
    "model": "Tóner HP 230A Negro Original LaserJet Pro (4203 / 4303)",
    "specs": "Tóner original HP TerraJet negro (~2.000 págs) para impresoras Color LaserJet Pro 4203 y multifuncionales 4303.",
    "stockQty": 3,
    "wholesalePriceUsd": 116.23,
    "imageUrl": "/ramax-products/HPC-W2300A.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-W2301A",
    "brand": "HP",
    "model": "Tóner HP 230A Cian Original LaserJet Pro (4203 / 4303)",
    "specs": "Tóner original HP TerraJet Cian (~1.800 págs) para equipos HP Color LaserJet Pro 4203 y 4303.",
    "stockQty": 13,
    "wholesalePriceUsd": 140.24,
    "imageUrl": "/ramax-products/HPC-W2301A.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-W2220A",
    "brand": "HP",
    "model": "Tóner HP 222A Negro Original LaserJet",
    "specs": "Cartucho de tóner negro HP 222A original (~1.300 págs) para Color LaserJet Pro 3203 / MFP 3303.",
    "stockQty": 21,
    "wholesalePriceUsd": 140.24,
    "imageUrl": "/ramax-products/HPC-W2220A.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-W2221A",
    "brand": "HP",
    "model": "Tóner HP 222A Cian Original LaserJet",
    "specs": "Cartucho de tóner Cian HP 222A original (~1.200 págs) para HP Color LaserJet Pro 3203 / MFP 3303.",
    "stockQty": 33,
    "wholesalePriceUsd": 90.51,
    "imageUrl": "/ramax-products/HPC-W2221A.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-W2222A",
    "brand": "HP",
    "model": "Tóner HP 222A Amarillo Original LaserJet",
    "specs": "Cartucho de tóner Yellow HP 222A original (~1.200 págs) para HP Color LaserJet Pro 3203 / MFP 3303.",
    "stockQty": 20,
    "wholesalePriceUsd": 90.51,
    "imageUrl": "/ramax-products/HPC-W2222A.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-W2223A",
    "brand": "HP",
    "model": "Tóner HP 222A Magenta Original LaserJet",
    "specs": "Cartucho de tóner Magenta HP 222A original (~1.200 págs) para HP Color LaserJet Pro 3203 / MFP 3303.",
    "stockQty": 26,
    "wholesalePriceUsd": 90.51,
    "imageUrl": "/ramax-products/HPC-W2223A.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-W1103A",
    "brand": "HP",
    "model": "Kit de Recarga Original HP 103A Negro (Neverstop Laser)",
    "specs": "Jeringa de recarga original HP 103A (~2.500 páginas) para recarga limpia en 15 segundos de impresoras HP Neverstop Laser 1000/1200.",
    "stockQty": 9,
    "wholesalePriceUsd": 13.65,
    "imageUrl": "/ramax-products/HPC-W1103A.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-W2120A",
    "brand": "HP",
    "model": "Tóner HP 212A Negro Original LaserJet (M554 / M555 / M578)",
    "specs": "Cartucho de tóner negro estándar JetIntelligence (~5.500 págs) para HP Color LaserJet Enterprise M554, M555 y M578.",
    "stockQty": 7,
    "wholesalePriceUsd": 213.14,
    "imageUrl": "/ramax-products/HPC-W2120A.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-W2121A",
    "brand": "HP",
    "model": "Tóner HP 212A Cian Original LaserJet (M554 / M555 / M578)",
    "specs": "Cartucho de tóner Cian original (~4.500 págs) para equipos HP Color LaserJet Enterprise M554, M555 y MFP M578.",
    "stockQty": 7,
    "wholesalePriceUsd": 267.04,
    "imageUrl": "/ramax-products/HPC-W2121A.png"
  },
  {
    "category": "CONSUMIBLE",
    "sku": "HPC-3ED70A",
    "brand": "HP",
    "model": "Cartucho de Tinta Original HP 712 Negro 38ml (HPC-3ED70A)",
    "specs": "Cartucho de tinta pigmentada negra original HP 712 de 38ml para plotters HP DesignJet T210, T230, T250, T630 y T650; trazos de precisión CAD.",
    "stockQty": 27,
    "wholesalePriceUsd": 56.57,
    "imageUrl": "/ramax-products/HPC-3ED70A.png"
  },
  {
    "category": "CARTUCHO",
    "sku": "HPC-3YM78AL",
    "brand": "HP",
    "model": "Cartucho de Tinta HP 667 Tricolor — REMATE (Fecha Vencida / Sin Devolución)",
    "specs": "Cartucho tricolor original para DeskJet Ink Advantage 1275/2375/2775/6075. Artículo de liquidación con fecha vencida; se entrega tal cual sin garantía ni devolución.",
    "stockQty": 40,
    "wholesalePriceUsd": 5,
    "notes": "REMATE · SIN DEVOLUCIÓN",
    "imageUrl": "/ramax-products/HPC-3YM78AL.png"
  },
  {
    "category": "CARTUCHO",
    "sku": "HPC-CZ131A",
    "brand": "HP",
    "model": "Cartucho HP 711 Magenta 29ml Original (DesignJet T120 / T520)",
    "specs": "Cartucho de tinta original de 29ml color Magenta diseñado para plotters HP DesignJet T120 y T520.",
    "stockQty": 5,
    "wholesalePriceUsd": 35.91,
    "imageUrl": "/ramax-products/HPC-CZ131A.png"
  },
  {
    "category": "CARTUCHO",
    "sku": "HPC-F6V30AL",
    "brand": "HP",
    "model": "Cartucho HP 664XL Tricolor Alta Capacidad Original",
    "specs": "Cartucho tricolor XL (~330 páginas) compatible con HP DeskJet Ink Advantage 1115, 2135, 3635, 3775, 4535 y 4675.",
    "stockQty": 21,
    "wholesalePriceUsd": 34.15,
    "imageUrl": "/ramax-products/HPC-F6V30AL.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-W1500A",
    "brand": "HP",
    "model": "Tóner HP 150A Negro Original (LaserJet M111 / M141)",
    "specs": "Cartucho de tóner negro original HP 150A (~975 páginas) para HP LaserJet M111w y multifuncional M141w.",
    "stockQty": 30,
    "wholesalePriceUsd": 66.27,
    "imageUrl": "/ramax-products/HPC-W1500A.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-W2113A",
    "brand": "HP",
    "model": "Tóner HP 206A Magenta Original (M255 / MFP M282 / M283)",
    "specs": "Cartucho JetIntelligence Magenta (~1.250 págs) para HP Color LaserJet Pro M255dw, MFP M282nw y M283fdw.",
    "stockQty": 81,
    "wholesalePriceUsd": 92.29,
    "imageUrl": "/ramax-products/HPC-W2113A.png"
  },
  {
    "category": "TONER",
    "sku": "HPC-CF226A",
    "brand": "HP",
    "model": "Tóner HP 26A Negro Original (M402 / MFP M426)",
    "specs": "Cartucho original JetIntelligence (~3.100 págs) para impresoras HP LaserJet Pro M402 y multifuncionales M426.",
    "stockQty": 15,
    "wholesalePriceUsd": 152,
    "imageUrl": "/ramax-products/HPC-CF226A.png"
  },
  {
    "category": "CONSUMIBLE",
    "sku": "HPC-CF279A",
    "brand": "HP",
    "model": "Tóner HP 79A Negro Original (LaserJet Pro M12 / MFP M26)",
    "specs": "Cartucho de tóner negro estándar (~1.000 páginas) para HP LaserJet Pro M12a/M12w y MFP M26a/M26nw.",
    "stockQty": 37,
    "wholesalePriceUsd": 71.9,
    "imageUrl": "/ramax-products/HPC-CF279A.png"
  },
  {
    "category": "TINTA",
    "sku": "HPC-1VV22AL",
    "brand": "HP",
    "model": "Botella de Tinta Original HP GT53 Negra 90ml (HPC-1VV22AL)",
    "specs": "Botella de tinta negra pigmentada original HP GT53 de 90ml antiderrame para impresoras HP Smart Tank / Ink Tank, rendimiento aprox. de 4.000 páginas.",
    "stockQty": 96,
    "wholesalePriceUsd": 9.68,
    "imageUrl": "/ramax-products/HPC-1VV22AL.png"
  },
  {
    "category": "TINTA",
    "sku": "HPC-M0H56AL",
    "brand": "HP",
    "model": "Botella de Tinta HP GT52 Amarilla Original 70ml (Smart Tank / Ink Tank)",
    "specs": "Botella original amarilla con sistema antiderrame para sistemas continuos HP DeskJet GT, Ink Tank y Smart Tank (~8.000 págs color).",
    "stockQty": 75,
    "wholesalePriceUsd": 9.68,
    "imageUrl": "/ramax-products/HPC-M0H56AL.png"
  },
  {
    "category": "TINTA",
    "sku": "HPC-M0H55AL",
    "brand": "HP",
    "model": "Botella de Tinta HP GT52 Magenta Original 70ml (Smart Tank / Ink Tank)",
    "specs": "Botella de tinta original Magenta para impresoras HP Ink Tank 315/415 y Smart Tank serie 500/600/700.",
    "stockQty": 80,
    "wholesalePriceUsd": 9.68,
    "imageUrl": "/ramax-products/HPC-M0H55AL.png"
  },
  {
    "category": "TINTA",
    "sku": "HPC-M0H54AL",
    "brand": "HP",
    "model": "Botella de Tinta HP GT52 Cian Original 70ml (Smart Tank / Ink Tank)",
    "specs": "Botella de tinta original Cyan HP GT52 compatible con líneas Ink Tank y Smart Tank con sellado hermético.",
    "stockQty": 75,
    "wholesalePriceUsd": 9.68,
    "imageUrl": "/ramax-products/HPC-M0H54AL.png"
  },
  {
    "category": "CABEZALES",
    "sku": "HPC-3YP17AL",
    "brand": "HP",
    "model": "Cabezal HP Ink Tank Tricolor Original",
    "specs": "Cabezal de impresión a color original HP de repuesto para líneas Ink Tank y Smart Tank serie 500.",
    "stockQty": 3,
    "wholesalePriceUsd": 36.14
  },
  {
    "category": "MORRAL",
    "sku": "HPC-7J594AA",
    "brand": "HP",
    "model": "Morral HP Campus XL Tartan Plaid hasta 15.6\" / 16\"",
    "specs": "Mochila ejecutiva/estudiantil amplia con compartimiento acolchado para laptop, bolsillo antirrobo y tela repelente al agua.",
    "stockQty": 14,
    "wholesalePriceUsd": 25.43,
    "imageUrl": "/ramax-products/HPC-7J594AA.png"
  },
  {
    "category": "MORRAL",
    "sku": "HPC-7J595AA",
    "brand": "HP",
    "model": "Morral HP Campus Verde hasta 15.6\"",
    "specs": "Morral ergonómico verde oliva con compartimiento acolchado para portátil 15.6\", puerto paso cable USB y espalda transpirable.",
    "stockQty": 2,
    "wholesalePriceUsd": 19.9,
    "imageUrl": "/ramax-products/HPC-7J595AA.png"
  },
  {
    "category": "MORRAL",
    "sku": "HPC-7J596AA",
    "brand": "HP",
    "model": "Morral HP Campus Azul hasta 15.6\"",
    "specs": "Mochila ligera azul marino con protección acolchada para laptop 15.6\", bolsillos organizadores y correa para maleta.",
    "stockQty": 3,
    "wholesalePriceUsd": 19.9,
    "imageUrl": "/ramax-products/HPC-7J596AA.png"
  },
  {
    "category": "MORRAL",
    "sku": "HPC-500S6AA",
    "brand": "HP",
    "model": "Morral HP Professional 17.3\" Laptop Backpack (HPC-500S6AA)",
    "specs": "Mochila profesional acolchada para laptops de hasta 17.3 pulgadas con materiales reciclados, bolsillo RFID protector y banda pasante para maleta de viaje.",
    "stockQty": 15,
    "wholesalePriceUsd": 31.05,
    "imageUrl": "/ramax-products/HPC-500S6AA.png"
  },
  {
    "category": "MORRAL",
    "sku": "HPC-2Z8P3AA",
    "brand": "HP",
    "model": "Morral HP Prelude 15.6\" Laptop Backpack Gris/Negro (HPC-2Z8P3AA)",
    "specs": "Mochila ejecutiva ligera con compartimento acolchado para portátiles de hasta 15.6\", tela resistente al agua y múltiples bolsillos organizadores.",
    "stockQty": 30,
    "wholesalePriceUsd": 23.71,
    "imageUrl": "/ramax-products/HPC-2Z8P3AA.png"
  },
  {
    "category": "MORRAL",
    "sku": "TAR-TBS964GL",
    "brand": "TARGUS",
    "model": "Funda/Maletín Targus 15-16\" Slipskin Sleeve con Asas Retráctiles",
    "specs": "Funda protectora de neopreno resistente al desgaste para laptops de 15\" a 16\", con asas ocultables y bolsillo frontal.",
    "stockQty": 10,
    "wholesalePriceUsd": 11.97,
    "imageUrl": "/ramax-products/TAR-TBS964GL.png"
  },
  {
    "category": "MORRAL",
    "sku": "TAR-TBS975GL",
    "brand": "TARGUS",
    "model": "Funda Acolchada Targus 15-16\" Puffer Sleeve Negra",
    "specs": "Sleeve acolchado tipo puffer con interior suave antirrayaduras y cierre reforzado para laptops hasta 16\".",
    "stockQty": 5,
    "wholesalePriceUsd": 17.03,
    "imageUrl": "/ramax-products/TAR-TBS975GL.png"
  },
  {
    "category": "MORRAL",
    "sku": "TAR-NB-PA248U5-50",
    "brand": "TARGUS",
    "model": "Base Refrigerante Targus Laptop Chill Mat™ (Negro)",
    "specs": "Base ergonómica con doble ventilador silencioso alimentado por USB y almohadilla inferior ventilada para laptops hasta 17\".",
    "stockQty": 12,
    "wholesalePriceUsd": 15.89,
    "imageUrl": "/ramax-products/TAR-NB-PA248U5-50.png"
  },
  {
    "category": "MORRAL",
    "sku": "TAR-BA-TBB63805GL",
    "brand": "TARGUS",
    "model": "Morral Targus 15-16\" Drifter Essentials Backpack (TAR-BA-TBB63805GL)",
    "specs": "Mochila robusta Targus Drifter Essentials para laptops de 15\" a 16\", compartimento acolchado antichoque, base resistente al clima y correas ergonómicas.",
    "stockQty": 1,
    "wholesalePriceUsd": 52.75,
    "imageUrl": "/ramax-products/TAR-BA-TBB63805GL.png"
  },
  {
    "category": "FPP",
    "sku": "KW9-00259",
    "brand": "MICROSOFT",
    "model": "Microsoft Windows 10 Home FPP en Español (Licencia Original en Caja)",
    "specs": "Licencia minorista FPP original transferible en español con medio de instalación para PC nueva o actualización de equipo.",
    "stockQty": 324,
    "wholesalePriceUsd": 10.99,
    "imageUrl": "/ramax-products/KW9-00259.png"
  },
  {
    "category": "APUNTADOR",
    "sku": "MAX-348599",
    "brand": "MAXELL",
    "model": "Presentador Láser Maxell AC-DLPC200 Dual Dongle USB-A / USB-C",
    "specs": "Puntero láser inalámbrico para presentaciones con receptor dual USB-A y USB-C magnético, controles de diapositivas y alcance hasta 15m.",
    "stockQty": 109,
    "wholesalePriceUsd": 15.61,
    "imageUrl": "/ramax-products/MAX-348599.jpeg"
  },
  {
    "category": "BOLSO",
    "sku": "MAX-348492",
    "brand": "MAXELL",
    "model": "Estuche Rígido Maxell BX-SB1 Hard Cover Scooter Bag Negro",
    "specs": "Bolso de carcasa rígida resistente a golpes y salpicaduras con montaje al manubrio para scooters, bicicletas o uso diario.",
    "stockQty": 3,
    "wholesalePriceUsd": 8.12,
    "imageUrl": "/ramax-products/MAX-348492.png"
  },
  {
    "category": "MICROFONO",
    "sku": "MAX-348270",
    "brand": "MAXELL",
    "model": "Micrófono USB Karaoke Maxell USBK-MIC",
    "specs": "Micrófono de mano con cable USB plug-and-play para PC, clases virtuales y entretenimiento doméstico.",
    "stockQty": 12,
    "wholesalePriceUsd": 3.75,
    "imageUrl": "/ramax-products/MAX-348270.png"
  },
  {
    "category": "MICROFONO",
    "sku": "MAX-348271",
    "brand": "MAXELL",
    "model": "Micrófono de Escritorio Maxell USBM-MIC USB",
    "specs": "Micrófono USB de escritorio con cuello flexible ajustable e interruptor de silencio integrado para conferencias y grabaciones.",
    "stockQty": 1,
    "wholesalePriceUsd": 8.62,
    "imageUrl": "/ramax-products/MAX-348271.png"
  },
  {
    "category": "CABLE",
    "sku": "MAX-347886",
    "brand": "MAXELL",
    "model": "Cable Trenzado Maxell USB-A a Lightning 3 Metros (10ft) Negro/Rojo",
    "specs": "Cable extralargo de 3 metros con malla trenzada reforzada para carga y sincronización de dispositivos Apple Lightning.",
    "stockQty": 31,
    "wholesalePriceUsd": 6.87,
    "imageUrl": "/ramax-products/MAX-347886.jpeg"
  },
  {
    "category": "CABLE",
    "sku": "MAX-347214",
    "brand": "MAXELL",
    "model": "Hub Multipuerto USB-C Flexible Maxell USB-FLEXC",
    "specs": "Adaptador concentrador USB Type-C compacto con cable flexible para expandir puertos USB en laptops modernas.",
    "stockQty": 13,
    "wholesalePriceUsd": 8.12,
    "imageUrl": "/ramax-products/MAX-347214.png"
  },
  {
    "category": "AUDIFONO",
    "sku": "MAX-347952",
    "brand": "MAXELL",
    "model": "Audífonos In-Ear Metálicos Maxell iMetalz Rosa",
    "specs": "Auriculares intrauditivos con carcasa metálica, micrófono en línea para llamadas y cable plano anti-enredos color rosa.",
    "stockQty": 3,
    "wholesalePriceUsd": 5.62,
    "imageUrl": "/ramax-products/MAX-347952.png"
  },
  {
    "category": "AUDIFONO",
    "sku": "MAX-347953",
    "brand": "MAXELL",
    "model": "Audífonos In-Ear Metálicos Maxell iMetalz Blanco",
    "specs": "Auriculares in-ear acabado metálico blanco con micrófono manos libres y conector 3.5mm compatible universal.",
    "stockQty": 15,
    "wholesalePriceUsd": 5.62,
    "imageUrl": "/ramax-products/MAX-347953.png"
  },
  {
    "category": "AUDIFONO",
    "sku": "MAX-347672",
    "brand": "MAXELL",
    "model": "Audífonos Infantiles Plegables Maxell KZ-13 Kidz Azul",
    "specs": "Audífonos infantiles plegables con volumen limitado seguro (<85dB) y diadema acolchada resistente en color azul.",
    "stockQty": 77,
    "wholesalePriceUsd": 5.62,
    "imageUrl": "/ramax-products/MAX-347672.png"
  },
  {
    "category": "AUDIFONO",
    "sku": "MAX-347673",
    "brand": "MAXELL",
    "model": "Audífonos Infantiles Plegables Maxell KZ-13 Kidz Púrpura",
    "specs": "Audífonos infantiles plegables con límite de decibeles seguro para oídos de niños, plug 3.5mm en color púrpura.",
    "stockQty": 77,
    "wholesalePriceUsd": 5.62,
    "imageUrl": "/ramax-products/MAX-347673.png"
  },
  {
    "category": "AUDIFONO",
    "sku": "MAX-347025",
    "brand": "MAXELL",
    "model": "Audífono de Viaje Maxell H-MIC One Con Micrófono",
    "specs": "Auricular ligero plegable con conector 3.5mm y micrófono en línea para llamadas, laptop y viajes.",
    "stockQty": 53,
    "wholesalePriceUsd": 2.87,
    "imageUrl": "/ramax-products/MAX-347025.png"
  },
  {
    "category": "AUDIFONO",
    "sku": "MAX-348107",
    "brand": "MAXELL",
    "model": "Audífonos Bluetooth Maxell MXH-BT800 c/ Micrófono (Negro)",
    "specs": "Diadema inalámbrica Bluetooth con micrófono incorporado, almohadillas circumaurales y batería recargable USB.",
    "stockQty": 10,
    "wholesalePriceUsd": 18.61,
    "imageUrl": "/ramax-products/MAX-348107.jpeg"
  },
  {
    "category": "PILA",
    "sku": "MAX-723807",
    "brand": "MAXELL",
    "model": "Pilas Alcalinas Maxell AAA LR03 Blíster x 2 Unidades (Precio por Blíster)",
    "specs": "Blíster de 2 baterías alcalinas AAA 1.5V libres de mercurio/cadmio, larga vida útil (disponibles cajas de 48 blísteres).",
    "stockQty": 66,
    "wholesalePriceUsd": 0.42,
    "notes": "Precio unitario por blíster de 2 pilas (presentación en caja de 48 blísteres)",
    "imageUrl": "/ramax-products/MAX-723807.png"
  },
  {
    "category": "PILA",
    "sku": "MAX-723867",
    "brand": "MAXELL",
    "model": "Pilas Alcalinas Maxell AAA LR03 5TS Blíster x 5 Unidades (Precio por Blíster)",
    "specs": "Blíster tear-strip con 5 baterías alcalinas AAA de 1.5V larga duración (disponible en cajas de 10 blísteres), ideal para controles, sensores e instrumentos.",
    "stockQty": 2,
    "wholesalePriceUsd": 0.87,
    "imageUrl": "/ramax-products/MAX-723867.png"
  },
  {
    "category": "MONITOR",
    "sku": "HIK-317500585",
    "brand": "HIKVISION",
    "model": "Monitor Hikvision 23.8\" Full HD 100Hz IPS (VGA + HDMI + Audio Out)",
    "specs": "Pantalla IPS 23.8\" 1920x1080 a 100Hz de fluido refresco, ángulos 178°, entradas HDMI y VGA más salida de audio y soporte en V.",
    "stockQty": 12,
    "wholesalePriceUsd": 82.93,
    "imageUrl": "/ramax-products/HIK-317500585.png"
  },
  {
    "category": "ROUTER",
    "sku": "HIK-317200149",
    "brand": "HIKVISION",
    "model": "Router Hikvision Wi-Fi 6 AX1500 Dual-Band Gigabit (DS-3WR15X)",
    "specs": "Wi-Fi 6 hasta 1500 Mbps (1201 Mbps en 5GHz + 300 Mbps en 2.4GHz), 3 LAN Gigabit + 1 WAN Gigabit, 4 antenas alta ganancia y App Hik-Connect.",
    "stockQty": 176,
    "wholesalePriceUsd": 24.97,
    "imageUrl": "/ramax-products/HIK-317200149.png"
  },
  {
    "category": "ROUTER",
    "sku": "HIK-317200026",
    "brand": "HIKVISION",
    "model": "Router Hikvision AC1200 Dual-Band Wi-Fi 5 (DS-3WR12C)",
    "specs": "Router inalámbrico 1200 Mbps doble banda (867 Mbps 5GHz + 300 Mbps 2.4GHz), 4 puertos LAN Fast Ethernet y 4 antenas externas de 5dBi.",
    "stockQty": 5,
    "wholesalePriceUsd": 15.45,
    "imageUrl": "/ramax-products/HIK-317200026.png"
  },
  {
    "category": "SWITCH",
    "sku": "HIK-301802705",
    "brand": "HIKVISION",
    "model": "Switch Hikvision Smart Managed 8 Puertos PoE + 1 Gigabit (DS-3E1309P-EI/M)",
    "specs": "Switch administrado nube Hik-Partner Pro con 8 puertos PoE 802.3af/at (presupuesto 60W, alcance largo PoE hasta 300m) + 1 puerto Uplink Gigabit.",
    "stockQty": 24,
    "wholesalePriceUsd": 45.14,
    "imageUrl": "/ramax-products/HIK-301802705.png"
  },
  {
    "category": "SWITCH",
    "sku": "HIK-301802707",
    "brand": "HIKVISION",
    "model": "Switch Hikvision Smart Managed 16 Puertos PoE + 2 Uplink Gigabit Rack (DS-3E1318P-EI/M)",
    "specs": "Switch montable en rack con 16 puertos PoE 10/100M 802.3af/at + 1 RJ45 Gigabit + 1 puerto combo Gigabit, gestión de topología y nube Hik-Central.",
    "stockQty": 21,
    "wholesalePriceUsd": 128.67,
    "imageUrl": "/ramax-products/HIK-301802707.png"
  },
  {
    "category": "SWITCH",
    "sku": "HIK-301802709",
    "brand": "HIKVISION",
    "model": "Switch Hikvision Smart Managed 24 Puertos PoE Rack (DS-3E1326P-EI/M)",
    "specs": "Switch empresarial rackeable de 24 puertos PoE 10/100M con uplinks Gigabit, administración inteligente en la nube, VLAN y protección contra sobretensión.",
    "stockQty": 9,
    "wholesalePriceUsd": 169.33,
    "imageUrl": "/ramax-products/HIK-301802709.png"
  },
  {
    "category": "ACCESS POINT",
    "sku": "HIK-317200305",
    "brand": "HIKVISION",
    "model": "Access Point Techo Hikvision AC1200 Dual-Band Gigabit PoE (DS-3WAP522-SI)",
    "specs": "Punto de acceso de techo Wi-Fi 5 1200 Mbps MIMO 2x2 con puerto Gigabit PoE, gestión web autónoma o centralizada vía router AC y alimentación DC 12V.",
    "stockQty": 16,
    "wholesalePriceUsd": 51.41,
    "imageUrl": "/ramax-products/HIK-317200305.png"
  },
  {
    "category": "ACCESS POINT",
    "sku": "HIK-317200307",
    "brand": "HIKVISION",
    "model": "Access Point Techo Hikvision Wi-Fi 6 AX3000 Gigabit (DS-3WAP622E-SI)",
    "specs": "Punto de acceso empresarial Wi-Fi 6 de hasta 3000 Mbps montaje en techo, puerto Gigabit con PoE, ideal para oficinas, hoteles y alta densidad.",
    "stockQty": 14,
    "wholesalePriceUsd": 97.63,
    "imageUrl": "/ramax-products/HIK-317200307.png"
  },
  {
    "category": "BOBINA",
    "sku": "HIK-307400069",
    "brand": "HIKVISION",
    "model": "Bobina Cable UTP Cat5e 100% Cobre Gris 305m Hikvision (DS-1LN5E-E/EO-STD)",
    "specs": "Bobina de 305 metros (1000ft) cable UTP Categoría 5e 100% cobre sólido para redes Gigabit, PoE estable y CCTV IP.",
    "stockQty": 72,
    "wholesalePriceUsd": 90.24,
    "imageUrl": "/ramax-products/HIK-307400069.png"
  },
  {
    "category": "BOBINA",
    "sku": "HIK-307400659",
    "brand": "HIKVISION",
    "model": "Bobina Cable UTP Cat5e Cobre Sólido 0.45mm Gris Hikvision",
    "specs": "Bobina de cable de red U/UTP Cat5e conductor de cobre sólido 0.45mm color gris para instalaciones estructuradas y transmisión PoE confiable.",
    "stockQty": 31,
    "wholesalePriceUsd": 86.39,
    "imageUrl": "/ramax-products/HIK-307400659.png"
  }
];
