/* ==========================================================================
   ASTROSHOPNVIDIA — GPU CATALOG, BENCHMARKS & PROCESSOR DATA
   Brand: AstroShopNvidia | Version: 2.0.26
   ========================================================================== */

const ASTRO_CPUS = [
  { id: "i9-14900k", name: "Intel Core i9-14900K", multiplier: 1.05, tdp: 253 },
  { id: "r9-9950x", name: "AMD Ryzen 9 9950X", multiplier: 1.08, tdp: 170 },
  { id: "r7-9800x3d", name: "AMD Ryzen 7 9800X3D", multiplier: 1.12, tdp: 120 },
  { id: "i7-14700k", name: "Intel Core i7-14700K", multiplier: 1.0, tdp: 253 },
  { id: "r7-7800x3d", name: "AMD Ryzen 7 7800X3D", multiplier: 1.06, tdp: 120 },
  { id: "i5-14600kf", name: "Intel Core i5-14600KF", multiplier: 0.94, tdp: 181 }
];

const ASTRO_RESOLUTIONS = {
  "1080p": { label: "1920x1080 (Full HD)", factor: 1.32 },
  "1440p": { label: "2560x1440 (2K QHD)", factor: 1.0 },
  "4k": { label: "3840x2160 (4K UHD)", factor: 0.64 }
};

const ASTRO_PRODUCTS = [
  {
    id: "rtx-5090-astral",
    brand: "NVIDIA",
    series: "RTX 50 Series",
    vendor: "ASUS ROG Astral",
    name: "ASUS ROG Astral GeForce RTX 5090 OC 32GB",
    price: 2499,
    oldPrice: 2799,
    vram: "32GB GDDR7",
    vramGb: 32,
    bus: "512-bit",
    boostClock: "2610 MHz",
    tdp: 575,
    recommendedPsu: 1000,
    dlss: "DLSS 4 + Multi-Frame Gen",
    interface: "PCIe 5.0 x16",
    rating: 5.0,
    reviewsCount: 184,
    inStock: true,
    isHit: true,
    isSale: true,
    image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=800&q=80",
    fpsBase1440p: {
      cyberpunk: 185,
      cs2: 540,
      alanWake2: 148,
      blackMyth: 132
    },
    description: {
      ru: "Абсолютный флагман AstroShopNvidia с архитектурой Blackwell, 32 ГБ сверхбыстрой памяти GDDR7, четырёхвентиляторным охлаждением и испарительной камерой нового поколения.",
      en: "The flagship GPU at AstroShopNvidia powered by Blackwell architecture, 32GB ultra-fast GDDR7 memory, quad-fan cooling, and next-gen vapor chamber.",
      uz: "Blackwell arxitekturasi, 32 GB tezkor GDDR7 xotirasi va 4 ta ventilyatorli sovitish tizimiga ega AstroShopNvidia flagman videokartasi."
    },
    highlights: {
      ru: [
        "32 ГБ видеопамяти GDDR7 на 512-битной шине",
        "Поддержка DLSS 4 и генерации кадров нового поколения",
        "Усиленный металлический бэкплейт и фазовый термоинтерфейс",
        "Рекомендуемый блок питания от 1000W (ATX 3.1 / PCIe 5.1)"
      ],
      en: [
        "32GB GDDR7 memory on a 512-bit bus",
        "DLSS 4 and next-gen Frame Generation support",
        "Reinforced metal backplate and phase-change thermal pad",
        "Recommended PSU 1000W+ (ATX 3.1 / PCIe 5.1)"
      ],
      uz: [
        "512-bitli shinada 32 GB GDDR7 xotira",
        "DLSS 4 va yangi avlod kadr generatsiyasi qo'llab-quvvatlovi",
        "Mustahkam metall bekpleyt va faza o'zgaruvchan termoprokladka",
        "Tavsiya etilgan quvvat bloki 1000W+ (ATX 3.1 / PCIe 5.1)"
      ]
    }
  },
  {
    id: "rtx-5080-tuf",
    brand: "NVIDIA",
    series: "RTX 50 Series",
    vendor: "ASUS TUF Gaming",
    name: "ASUS TUF Gaming GeForce RTX 5080 16GB GDDR7",
    price: 1299,
    oldPrice: 1449,
    vram: "16GB GDDR7",
    vramGb: 16,
    bus: "256-bit",
    boostClock: "2685 MHz",
    tdp: 360,
    recommendedPsu: 850,
    dlss: "DLSS 4 + Frame Gen",
    interface: "PCIe 5.0 x16",
    rating: 4.9,
    reviewsCount: 142,
    inStock: true,
    isHit: true,
    isSale: true,
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=800&q=80",
    fpsBase1440p: {
      cyberpunk: 142,
      cs2: 470,
      alanWake2: 112,
      blackMyth: 98
    },
    description: {
      ru: "Бронированный боец серии TUF Gaming с компонентами военного класса, двойными шарикоподшипниками и эталонной производительностью в 2K и 4K.",
      en: "Armor-clad TUF Gaming warrior built with military-grade components, dual-ball bearings, and blistering 2K & 4K performance.",
      uz: "Harbiy darajadagi komponentlar, qo'sh podshipnikli ventilyatorlar va 2K/4K da yuqori tezlikka ega TUF Gaming videokartasi."
    },
    highlights: {
      ru: [
        "16 ГБ памяти GDDR7 с пропускной способностью до 960 ГБ/с",
        "Дроссели и конденсаторы TUF 5K с увеличенным ресурсом",
        "Двойной BIOS: режим производительности и тихий режим 0dB",
        "Идеальный баланс цены и FPS в AstroShopNvidia"
      ],
      en: [
        "16GB GDDR7 memory with up to 960 GB/s bandwidth",
        "TUF 5K chokes and capacitors for extended durability",
        "Dual BIOS: Performance mode and 0dB quiet mode",
        "Prime price-to-FPS value at AstroShopNvidia"
      ],
      uz: [
        "960 GB/s o'tkazuvchanlikka ega 16 GB GDDR7 xotira",
        "Uzoq xizmat qiluvchi TUF 5K drossellar va kondensatorlar",
        "Dual BIOS: unumdorlik va 0dB shovqinsiz rejim",
        "AstroShopNvidia'da eng maqbul narx va FPS nisbati"
      ]
    }
  },
  {
    id: "rtx-5070-ti-gaming-x",
    brand: "NVIDIA",
    series: "RTX 50 Series",
    vendor: "MSI GAMING X SLIM",
    name: "MSI GeForce RTX 5070 Ti 16GB GAMING TRIO",
    price: 949,
    oldPrice: 1029,
    vram: "16GB GDDR7",
    vramGb: 16,
    bus: "256-bit",
    boostClock: "2572 MHz",
    tdp: 300,
    recommendedPsu: 750,
    dlss: "DLSS 4 + Ray Tracing",
    interface: "PCIe 5.0 x16",
    rating: 4.8,
    reviewsCount: 96,
    inStock: true,
    isHit: true,
    isSale: false,
    image: "https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&w=800&q=80",
    fpsBase1440p: {
      cyberpunk: 118,
      cs2: 420,
      alanWake2: 92,
      blackMyth: 81
    },
    description: {
      ru: "Тихая и холодная видеокарта MSI с системой охлаждения TRI FROZR, мягкой ARGB-подсветкой и поддержкой трассировки путей.",
      en: "Quiet and cool MSI graphics card featuring TRI FROZR thermal design, subtle ARGB lighting, and full path tracing support.",
      uz: "TRI FROZR sovitish tizimi, nafis ARGB yoritgichi va Path Tracing texnologiyasiga ega MSI videokartasi."
    },
    highlights: {
      ru: [
        "16 ГБ GDDR7 — запас видеопамяти на годы вперёд",
        "Вентиляторы TORX Fan 5.0 с кольцевыми дугами",
        "Энергопотребление 300W — подходит для компактных сборок",
        "Фирменная утилита MSI Center для тонкого разгона"
      ],
      en: [
        "16GB GDDR7 — future-proof VRAM headroom",
        "TORX Fan 5.0 with ring-arc blade design",
        "300W TDP — great fit for sleek compact builds",
        "MSI Center utility for fine-tuned overclocking"
      ],
      uz: [
        "Kelajak o'yinlari uchun yetarli 16 GB GDDR7 xotira",
        "TORX Fan 5.0 maxsus shaklli ventilyator kuraklari",
        "300W TDP — ixcham tizimlar uchun qulay",
        "MSI Center orqali chastotalarni aniq sozlash imkoni"
      ]
    }
  },
  {
    id: "rtx-4090-suprim",
    brand: "NVIDIA",
    series: "RTX 40 Series",
    vendor: "MSI SUPRIM LIQUID X",
    name: "MSI GeForce RTX 4090 SUPRIM X 24GB GDDR6X",
    price: 1899,
    oldPrice: 2150,
    vram: "24GB GDDR6X",
    vramGb: 24,
    bus: "384-bit",
    boostClock: "2625 MHz",
    tdp: 450,
    recommendedPsu: 850,
    dlss: "DLSS 3.5 + Ray Reconstruction",
    interface: "PCIe 4.0 x16",
    rating: 5.0,
    reviewsCount: 312,
    inStock: true,
    isHit: false,
    isSale: true,
    image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=800&q=80",
    fpsBase1440p: {
      cyberpunk: 154,
      cs2: 495,
      alanWake2: 121,
      blackMyth: 105
    },
    description: {
      ru: "Легендарная видеокарта с 24 ГБ памяти — топ-выбор для 3D-рендеринга, локальных моделей ИИ, нейросетей и ультра-гейминга в 4K.",
      en: "Iconic 24GB powerhouse — top choice for 3D rendering, local AI/LLM workloads, neural networks, and 4K ultra gaming.",
      uz: "3D-renderlash, mahalliy AI modellar va 4K ultra o'yinlar uchun afsonaviy 24 GB xotirali videokarta."
    },
    highlights: {
      ru: [
        "24 ГБ GDDR6X на 384-битной шине для тяжёлых задач и AI",
        "Премиальный корпус из шлифованного алюминия",
        "Низкие рабочие температуры даже под 100% нагрузкой",
        "Официальная гарантия AstroShopNvidia — 24 месяца"
      ],
      en: [
        "24GB GDDR6X on 384-bit bus for heavy creator & AI workloads",
        "Brushed aluminum premium shroud construction",
        "Low operating temperatures even under 100% load",
        "Official AstroShopNvidia 24-month warranty"
      ],
      uz: [
        "AI va og'ir grafik vazifalar uchun 384-bit shinada 24 GB GDDR6X",
        "Silliqlangan alyuminiydan ishlangan premium korpus",
        "100% yuklamada ham past ish harorati",
        "AstroShopNvidia rasmiy 24 oylik kafolati"
      ]
    }
  },
  {
    id: "rtx-4070-super-eagle",
    brand: "NVIDIA",
    series: "RTX 40 Series",
    vendor: "GIGABYTE WINDFORCE",
    name: "GIGABYTE GeForce RTX 4070 SUPER WINDFORCE OC 12GB",
    price: 649,
    oldPrice: 699,
    vram: "12GB GDDR6X",
    vramGb: 12,
    bus: "192-bit",
    boostClock: "2550 MHz",
    tdp: 220,
    recommendedPsu: 650,
    dlss: "DLSS 3.5 + Frame Gen",
    interface: "PCIe 4.0 x16",
    rating: 4.8,
    reviewsCount: 228,
    inStock: true,
    isHit: true,
    isSale: true,
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80",
    fpsBase1440p: {
      cyberpunk: 96,
      cs2: 375,
      alanWake2: 74,
      blackMyth: 64
    },
    description: {
      ru: "Холодный и энергоэффективный хит для QuadHD (2K): 220W TDP и высокая производительность в киберспорте и ААА-проектах.",
      en: "Cool and power-efficient 1440p champion with 220W TDP and high frame rates across esports and AAA titles.",
      uz: "220W TDP va 2K (1440p) formatda yuqori kadr chastotasiga ega tejamkor va salqin videokarta."
    },
    highlights: {
      ru: [
        "Всего 220W энергопотребления при высокой частоте ядра",
        "Система охлаждения WINDFORCE с альтернативным вращением",
        "Металлическая пластина защиты задней части PCB",
        "Отличный апгрейд с GTX 1080 Ti / RTX 2070 / RTX 3060"
      ],
      en: [
        "Only 220W power draw with high boost clocks",
        "WINDFORCE cooling with alternate spinning fans",
        "Protective metal backplate for structural rigidity",
        "Great upgrade path from GTX 1080 Ti / RTX 2070 / RTX 3060"
      ],
      uz: [
        "Yuqori chastotada bor-yo'g'i 220W quvvat sarfi",
        "Qarama-qarshi aylanuvchi ventilyatorli WINDFORCE sovitish",
        "PCB platani himoya qiluvchi metall orqa plastinka",
        "GTX 1080 Ti / RTX 2070 / RTX 3060 dan ajoyib yangilanish"
      ]
    }
  },
  {
    id: "rx-7900-xtx-nitro",
    brand: "AMD",
    series: "Radeon RX 7000",
    vendor: "SAPPHIRE NITRO+",
    name: "SAPPHIRE NITRO+ AMD Radeon RX 7900 XTX Vapor-X 24GB",
    price: 1049,
    oldPrice: 1149,
    vram: "24GB GDDR6",
    vramGb: 24,
    bus: "384-bit",
    boostClock: "2680 MHz",
    tdp: 420,
    recommendedPsu: 850,
    dlss: "FSR 3.1 + Fluid Motion Frames",
    interface: "PCIe 4.0 x16",
    rating: 4.9,
    reviewsCount: 163,
    inStock: true,
    isHit: false,
    isSale: true,
    image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=800&q=80",
    fpsBase1440p: {
      cyberpunk: 131,
      cs2: 510,
      alanWake2: 88,
      blackMyth: 79
    },
    description: {
      ru: "Флагманская видеокарта Radeon от SAPPHIRE с 24 ГБ памяти, испарительной камерой Vapor-X и молниеносной растеризацией в нативном разрешении.",
      en: "SAPPHIRE flagship Radeon card with 24GB VRAM, Vapor-X cooling chamber, and blistering native rasterization performance.",
      uz: "24 GB xotira, Vapor-X sovitish kamerasi va tabiiy o'lchamda yuqori tezlikka ega SAPPHIRE Radeon flagmani."
    },
    highlights: {
      ru: [
        "24 ГБ GDDR6 — огромная видеопамять для текстур 4K",
        "Испарительная камера Vapor-X и съёмные вентиляторы Quick Connect",
        "Поддержка AMD FSR 3.1 и DisplayPort 2.1",
        "Скрытый кабельный менеджмент внутри корпуса"
      ],
      en: [
        "24GB GDDR6 — massive framebuffer for 4K textures",
        "Vapor-X vapor chamber and Quick Connect removable fans",
        "AMD FSR 3.1 and DisplayPort 2.1 support",
        "Hidden cable management routing inside chassis"
      ],
      uz: [
        "4K teksturalar uchun katta hajmli 24 GB GDDR6 xotira",
        "Vapor-X bug' kamerasi va tez almashtiriluvchi ventilyatorlar",
        "AMD FSR 3.1 hamda DisplayPort 2.1 qo'llab-quvvatlovi",
        "Korpus ichida kabellarni yashirin joylashtirish dizayni"
      ]
    }
  }
];
