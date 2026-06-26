import { Material, Hardware, FormulaConfig, FurnitureTemplate, Project, Customer, Quotation, BusinessReport } from '../types/boq';

export const mockMaterials: Material[] = [
  {
    id: 'mat-hmr-16-oak',
    code: 'M-HMR16-OAK',
    name: 'HMR ไม้โอ๊คลายไม้ธรรมชาติ',
    category: 'ไม้โครงสร้างหลัก HMR',
    thickness: 16,
    width: 1220,
    height: 2440,
    costPerSheet: 729,
    supplier: 'วนชัย กรุ๊ป',
    leadTime: 3,
    wastePercentage: 12,
    texture: '#C19A6B',
    color: 'Oak Wood',
    status: 'active'
  },
  {
    id: 'mat-hmr-16-w',
    code: 'M-HMR16-WHT',
    name: 'HMR สีขาวซูเปอร์ไวท์',
    category: 'ไม้โครงสร้างหลัก HMR',
    thickness: 16,
    width: 1220,
    height: 2440,
    costPerSheet: 450,
    supplier: 'สยามไฟเบอร์บอร์ด',
    leadTime: 2,
    wastePercentage: 10,
    texture: '#F3F4F6',
    color: 'Super White',
    status: 'active'
  },
  {
    id: 'mat-hmr-16-g',
    code: 'M-HMR16-GRY',
    name: 'HMR สีเทาชาโคลพรีเมียม',
    category: 'ไม้โครงสร้างหลัก HMR',
    thickness: 16,
    width: 1220,
    height: 2440,
    costPerSheet: 510,
    supplier: 'สยามไฟเบอร์บอร์ด',
    leadTime: 2,
    wastePercentage: 10,
    texture: '#475569',
    color: 'Charcoal Grey',
    status: 'active'
  },
  {
    id: 'mat-hmr-6-backing',
    code: 'M-HMR6-BACK',
    name: 'HMR แผ่นหลัง 6มม. ลายผ้าขาว',
    category: 'ไม้แผ่นหลัง backing',
    thickness: 6,
    width: 1220,
    height: 2440,
    costPerSheet: 180,
    supplier: 'วนชัย กรุ๊ป',
    leadTime: 3,
    wastePercentage: 8,
    texture: '#E2E8F0',
    color: 'White Fabric',
    status: 'active'
  },
  {
    id: 'mat-plywood-18',
    code: 'M-PLY18-MR',
    name: 'ไม้อัดกันชื้น 18มม. เกรด AAA',
    category: 'ไม้อัด Plywood',
    thickness: 18,
    width: 1220,
    height: 2440,
    costPerSheet: 920,
    supplier: 'ไม้อัดไทย',
    leadTime: 5,
    wastePercentage: 15,
    texture: '#D2B48C',
    color: 'Raw Plywood',
    status: 'active'
  },
  {
    id: 'mat-glass-bronze',
    code: 'M-GLASS-BRZ',
    name: 'กระจกเงาสีชาทองพรีเมียม',
    category: 'กระจกและหินตกแต่ง',
    thickness: 6,
    width: 1000,
    height: 2000,
    costPerSheet: 1200,
    supplier: 'กระจกไทยแลนด์',
    leadTime: 7,
    wastePercentage: 5,
    texture: '#D4AF37',
    color: 'Bronze Mirror',
    status: 'active'
  },
  {
    id: 'mat-quartz-luxury',
    code: 'M-STONE-QTZ',
    name: 'หินควอตซ์ขาวลายคาราร่าสไตล์อิตาลี',
    category: 'หินท็อปครัว',
    thickness: 20,
    width: 600,
    height: 3000,
    costPerSheet: 8500,
    supplier: 'สโตนแกลเลอรี่',
    leadTime: 10,
    wastePercentage: 5,
    texture: '#F1F5F9',
    color: 'White Carrara Quartz',
    status: 'active'
  }
];

export const mockHardware: Hardware[] = [
  {
    id: 'hw-hinge-blum',
    code: 'H-HINGE-BLUM',
    brand: 'Blum',
    name: 'บานพับถ้วยปิดนุ่มนวล Soft-Close 110 องศา',
    sku: 'BLUM-SC-110',
    cost: 165,
    supplier: 'Hafele Thailand',
    installationTime: 10,
    compatibility: 'บานพับประตูทั่วไป'
  },
  {
    id: 'hw-hinge-hafele',
    code: 'H-HINGE-HAFELE',
    brand: 'Hafele',
    name: 'บานพับถ้วยมาตรฐาน Soft-Close',
    sku: 'HF-SC-95',
    cost: 85,
    supplier: 'Hafele Thailand',
    installationTime: 8,
    compatibility: 'บานพับประตูทั่วไป'
  },
  {
    id: 'hw-slide-blum-tandem',
    code: 'H-SLIDE-BLUM-TD',
    brand: 'Blum',
    name: 'รางลิ้นชักซ่อนใต้กล่องระบบ Tandembox เปิดนุ่มนวล',
    sku: 'BLUM-TANDEM-500',
    cost: 1450,
    supplier: 'Hafele Thailand',
    installationTime: 20,
    compatibility: 'ลิ้นชักภายในตู้'
  },
  {
    id: 'hw-handle-gold',
    code: 'H-HDL-GOLD',
    brand: 'Euro Hardware',
    name: 'มือจับอลูมิเนียมสีทอง Luxury ยาว 200มม.',
    sku: 'EUR-GOLD-HDL-200',
    cost: 180,
    supplier: 'โฮมโปร',
    installationTime: 5,
    compatibility: 'หน้าบานเปิดและลิ้นชัก'
  },
  {
    id: 'hw-led-strip',
    code: 'H-LED-WARM',
    brand: 'King LED',
    name: 'ไฟ LED Ribbon Strip สีวอร์มไวท์ 3000K พร้อมรางครอบอลูมิเนียมฝัง',
    sku: 'K-LED-3000K',
    cost: 320,
    supplier: 'King Lighting',
    installationTime: 15,
    compatibility: 'ชั้นวางโชว์/ตู้เสื้อผ้า'
  },
  {
    id: 'hw-lift-blum',
    code: 'H-LIFT-AVENTOS',
    brand: 'Blum',
    name: 'โช๊คยกเปิดบานคู่ระบบ Aventos HF',
    sku: 'BLUM-AVENTOS-HF',
    cost: 4200,
    supplier: 'Hafele Thailand',
    installationTime: 30,
    compatibility: 'ตู้ลอยชั้นบนห้องครัว'
  }
];

export const mockFormulas: FormulaConfig[] = [
  {
    id: 'f-labor-rate',
    name: 'ค่าแรงประกอบและติดตั้งเฟอร์นิเจอร์',
    expression: '1200 * sheetCount',
    description: 'คิดค่าแรงประกอบและติดตั้ง 1,200 บาท ต่อการใช้ไม้ HMR 1 แผ่น',
    category: 'labor'
  },
  {
    id: 'f-cnc-rate',
    name: 'ค่าแรงตัดด้วยเครื่องจักร CNC / ตัว',
    expression: '350 * sheetCount',
    description: 'ค่าบริการซอฟต์แวร์และเครื่องจักร CNC ตัดไม้ละ 350 บาท/แผ่น',
    category: 'labor'
  },
  {
    id: 'f-margin',
    name: 'อัตรากำไรของบริษัท (Mark-up)',
    expression: '25',
    description: 'คิดกำไรขั้นต้น 25% จากต้นทุนทั้งหมดเพื่อหาท็อปอัพราคาขาย',
    category: 'margin'
  },
  {
    id: 'f-vat',
    name: 'ภาษีมูลค่าเพิ่ม (VAT)',
    expression: '7',
    description: 'อัตราภาษีมาตรฐานประเทศไทย 7%',
    category: 'other'
  },
  {
    id: 'f-transport',
    name: 'ค่าขนส่งและติดตั้งไซต์งาน',
    expression: '1500',
    description: 'ค่าบริการจัดส่งและติดตั้งเหมาจ่ายกทม.และปริมณฑล',
    category: 'other'
  }
];

export const mockTemplates: FurnitureTemplate[] = [
  {
    id: 'tpl-wardrobe-4d',
    name: 'ตู้เสื้อผ้า built-in 4 บานเปิดหรูหรา',
    category: 'ตู้เสื้อผ้า & Walk-in Closet',
    defaultWidth: 3600,
    defaultHeight: 2700,
    defaultDepth: 600,
    materialIds: ['mat-hmr-16-oak', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-hinge-blum', quantity: 16 },
      { hardwareId: 'hw-slide-blum-tandem', quantity: 6 },
      { hardwareId: 'hw-handle-gold', quantity: 10 },
      { hardwareId: 'hw-led-strip', quantity: 4 }
    ]
  },
  {
    id: 'tpl-walkin-closet',
    name: 'ห้อง Walk-in Closet บอดี้ไม้โอ๊คไม่มีบานเปิด',
    category: 'ตู้เสื้อผ้า & Walk-in Closet',
    defaultWidth: 4200,
    defaultHeight: 2800,
    defaultDepth: 550,
    materialIds: ['mat-hmr-16-oak', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-slide-blum-tandem', quantity: 8 },
      { hardwareId: 'hw-led-strip', quantity: 6 },
      { hardwareId: 'hw-handle-gold', quantity: 8 }
    ]
  },
  {
    id: 'tpl-kitchen-counter',
    name: 'เคาน์เตอร์ครัวและท็อปหินหรูหรา',
    category: 'ห้องครัว & Pantry',
    defaultWidth: 2400,
    defaultHeight: 850,
    defaultDepth: 600,
    materialIds: ['mat-plywood-18', 'mat-quartz-luxury'],
    hardwareIds: [
      { hardwareId: 'hw-hinge-hafele', quantity: 8 },
      { hardwareId: 'hw-slide-blum-tandem', quantity: 3 },
      { hardwareId: 'hw-handle-gold', quantity: 5 }
    ]
  },
  {
    id: 'tpl-pantry',
    name: 'ชุดเตรียมอาหาร Pantry คอนโซลลอยตัวชั้นบน',
    category: 'ห้องครัว & Pantry',
    defaultWidth: 2000,
    defaultHeight: 2200,
    defaultDepth: 600,
    materialIds: ['mat-hmr-16-w', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-hinge-blum', quantity: 10 },
      { hardwareId: 'hw-lift-blum', quantity: 2 },
      { hardwareId: 'hw-handle-gold', quantity: 8 }
    ]
  },
  {
    id: 'tpl-tv-console',
    name: 'ตู้วางทีวีและผนังตกแต่ง Modern Luxury',
    category: 'ตู้วางทีวี & ตู้โชว์',
    defaultWidth: 3000,
    defaultHeight: 2400,
    defaultDepth: 450,
    materialIds: ['mat-hmr-16-g', 'mat-glass-bronze', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-hinge-blum', quantity: 8 },
      { hardwareId: 'hw-led-strip', quantity: 3 },
      { hardwareId: 'hw-handle-gold', quantity: 4 }
    ]
  },
  {
    id: 'tpl-bookshelf',
    name: 'ตู้โชว์กระจกและชั้นวางหนังสือเต็มผนัง',
    category: 'ตู้วางทีวี & ตู้โชว์',
    defaultWidth: 3200,
    defaultHeight: 2600,
    defaultDepth: 400,
    materialIds: ['mat-hmr-16-oak', 'mat-glass-bronze', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-hinge-blum', quantity: 12 },
      { hardwareId: 'hw-led-strip', quantity: 8 }
    ]
  },
  {
    id: 'tpl-reception-counter',
    name: 'เคาน์เตอร์ต้อนรับ และ Counter ประชาสัมพันธ์',
    category: 'เคาน์เตอร์บริการ & Counter',
    defaultWidth: 2800,
    defaultHeight: 1100,
    defaultDepth: 750,
    materialIds: ['mat-plywood-18', 'mat-quartz-luxury'],
    hardwareIds: [
      { hardwareId: 'hw-slide-blum-tandem', quantity: 4 },
      { hardwareId: 'hw-handle-gold', quantity: 4 }
    ]
  },
  {
    id: 'tpl-bathroom-cabinet',
    name: 'เคาน์เตอร์อ่างล้างหน้าและตู้อ่างล้างมือซ่อนท่อ',
    category: 'โต๊ะแป้ง & ตู้ห้องน้ำ',
    defaultWidth: 1200,
    defaultHeight: 800,
    defaultDepth: 550,
    materialIds: ['mat-plywood-18', 'mat-quartz-luxury'],
    hardwareIds: [
      { hardwareId: 'hw-hinge-blum', quantity: 4 },
      { hardwareId: 'hw-handle-gold', quantity: 2 }
    ]
  },
  {
    id: 'tpl-vanity',
    name: 'โต๊ะเครื่องแป้ง Built-in พร้อมกระจกเงาไฟซ่อน',
    category: 'โต๊ะแป้ง & ตู้ห้องน้ำ',
    defaultWidth: 1600,
    defaultHeight: 2200,
    defaultDepth: 500,
    materialIds: ['mat-hmr-16-w', 'mat-glass-bronze', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-slide-blum-tandem', quantity: 3 },
      { hardwareId: 'hw-led-strip', quantity: 2 }
    ]
  },
  {
    id: 'tpl-headboard-bed',
    name: 'เตียงนอนบิลต์อินพร้อมแผงระแนงหัวเตียงซ่อนไฟ',
    category: 'เตียง & แผงหัวเตียง',
    defaultWidth: 2100,
    defaultHeight: 1600,
    defaultDepth: 2200,
    materialIds: ['mat-hmr-16-oak', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-led-strip', quantity: 4 },
      { hardwareId: 'hw-slide-blum-tandem', quantity: 2 }
    ]
  },
  {
    id: 'tpl-wine-bar',
    name: 'ตู้แช่ไวน์ มินิบาร์ Luxury พร้อมชั้นแขวนแก้ว',
    category: 'มินิบาร์ & ตู้ไวน์',
    defaultWidth: 1800,
    defaultHeight: 2400,
    defaultDepth: 600,
    materialIds: ['mat-hmr-16-g', 'mat-glass-bronze', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-hinge-blum', quantity: 8 },
      { hardwareId: 'hw-led-strip', quantity: 4 },
      { hardwareId: 'hw-handle-gold', quantity: 6 }
    ]
  },
  {
    id: 'tpl-display-cabinet',
    name: 'ตู้โชว์กระจกเงาชาใสและไฟสปอตไลท์บิวอิน',
    category: 'ตู้วางทีวี & ตู้โชว์',
    defaultWidth: 1800,
    defaultHeight: 2600,
    defaultDepth: 400,
    materialIds: ['mat-hmr-16-oak', 'mat-glass-bronze', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-hinge-blum', quantity: 8 },
      { hardwareId: 'hw-led-strip', quantity: 6 }
    ]
  },
  {
    id: 'tpl-study-table',
    name: 'โต๊ะเขียนหนังสือติดผนังพร้อมชั้นวางเอกสารลอยตัว',
    category: 'โต๊ะทำงาน & ตู้เอกสาร',
    defaultWidth: 1500,
    defaultHeight: 1800,
    defaultDepth: 600,
    materialIds: ['mat-hmr-16-w', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-hinge-hafele', quantity: 4 },
      { hardwareId: 'hw-handle-gold', quantity: 2 }
    ]
  },
  {
    id: 'tpl-office-desk',
    name: 'โต๊ะทำงานผู้บริหารตัว L เข้ามุมบิวอินพรีเมียม',
    category: 'โต๊ะทำงาน & ตู้เอกสาร',
    defaultWidth: 2200,
    defaultHeight: 750,
    defaultDepth: 1600,
    materialIds: ['mat-hmr-16-oak'],
    hardwareIds: [
      { hardwareId: 'hw-slide-blum-tandem', quantity: 4 },
      { hardwareId: 'hw-handle-gold', quantity: 4 }
    ]
  },
  {
    id: 'tpl-cashier-counter',
    name: 'เคาน์เตอร์แคชเชียร์และรับชำระเงินพรีเมียม',
    category: 'เคาน์เตอร์บริการ & Counter',
    defaultWidth: 1800,
    defaultHeight: 1100,
    defaultDepth: 700,
    materialIds: ['mat-plywood-18', 'mat-quartz-luxury'],
    hardwareIds: [
      { hardwareId: 'hw-slide-blum-tandem', quantity: 2 },
      { hardwareId: 'hw-handle-gold', quantity: 2 }
    ]
  },
  {
    id: 'tpl-storage-cabinet',
    name: 'ตู้เก็บของอเนกประสงค์เมลามีนบานปิดกันรอยขีดข่วน',
    category: 'โต๊ะทำงาน & ตู้เอกสาร',
    defaultWidth: 1600,
    defaultHeight: 2000,
    defaultDepth: 450,
    materialIds: ['mat-hmr-16-w', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-hinge-hafele', quantity: 8 },
      { hardwareId: 'hw-handle-gold', quantity: 4 }
    ]
  },
  {
    id: 'tpl-shoe-cabinet',
    name: 'ตู้เก็บรองเท้าบิลต์อินสูงชนฝ้าหน้าบานระแนงระบายอากาศ',
    category: 'ตู้เสื้อผ้า & Walk-in Closet',
    defaultWidth: 1200,
    defaultHeight: 2600,
    defaultDepth: 400,
    materialIds: ['mat-hmr-16-oak', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-hinge-blum', quantity: 8 },
      { hardwareId: 'hw-handle-gold', quantity: 4 }
    ]
  },
  {
    id: 'tpl-laundry-cabinet',
    name: 'ตู้ลอนดรีจัดวางเครื่องซักผ้าและชั้นเก็บน้ำยาซักรีด',
    category: 'ห้องครัว & Pantry',
    defaultWidth: 1600,
    defaultHeight: 2200,
    defaultDepth: 700,
    materialIds: ['mat-plywood-18', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-hinge-hafele', quantity: 4 },
      { hardwareId: 'hw-handle-gold', quantity: 2 }
    ]
  },
  {
    id: 'tpl-hotel-furniture',
    name: 'เซ็ตตกแต่งห้องพักโรงแรมพรีเมียม Headboard + Console',
    category: 'เตียง & แผงหัวเตียง',
    defaultWidth: 3200,
    defaultHeight: 2400,
    defaultDepth: 600,
    materialIds: ['mat-hmr-16-oak', 'mat-glass-bronze', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-led-strip', quantity: 4 },
      { hardwareId: 'hw-hinge-blum', quantity: 4 }
    ]
  },
  {
    id: 'tpl-retail-furniture',
    name: 'แท่นดิสเพลย์โชว์สินค้าและตู้กระจกแขวนผนังสำหรับร้านค้า',
    category: 'เคาน์เตอร์บริการ & Counter',
    defaultWidth: 2000,
    defaultHeight: 2200,
    defaultDepth: 500,
    materialIds: ['mat-hmr-16-g', 'mat-glass-bronze', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-led-strip', quantity: 6 },
      { hardwareId: 'hw-hinge-blum', quantity: 6 }
    ]
  },
  {
    id: 'tpl-office-furniture',
    name: 'พาร์ทิชันตู้เก็บเอกสารบิลต์อินสำนักงานกุญแจล็อคระบบ',
    category: 'โต๊ะทำงาน & ตู้เอกสาร',
    defaultWidth: 2400,
    defaultHeight: 2200,
    defaultDepth: 450,
    materialIds: ['mat-hmr-16-w', 'mat-hmr-6-backing'],
    hardwareIds: [
      { hardwareId: 'hw-hinge-hafele', quantity: 12 },
      { hardwareId: 'hw-handle-gold', quantity: 6 }
    ]
  },
  {
    id: 'tpl-hospital-furniture',
    name: 'ตู้วางเครื่องมือแพทย์ปลอดเชื้ออ่างสเตนเลสโรงพยาบาล',
    category: 'เคาน์เตอร์บริการ & Counter',
    defaultWidth: 1800,
    defaultHeight: 900,
    defaultDepth: 600,
    materialIds: ['mat-plywood-18', 'mat-quartz-luxury'],
    hardwareIds: [
      { hardwareId: 'hw-hinge-blum', quantity: 6 },
      { hardwareId: 'hw-handle-gold', quantity: 4 }
    ]
  },
  {
    id: 'tpl-custom-furniture',
    name: 'ชุดตกแต่งผนังบิวอินสั่งทำพิเศษลาย Freeform Luxury',
    category: 'เฟอร์นิเจอร์สั่งทำพิเศษ',
    defaultWidth: 3000,
    defaultHeight: 2700,
    defaultDepth: 150,
    materialIds: ['mat-hmr-16-oak'],
    hardwareIds: [
      { hardwareId: 'hw-led-strip', quantity: 5 }
    ]
  }
];


export const mockProjects: Project[] = [
  {
    id: 'prj-001',
    code: 'BOQ-2026-0056',
    name: 'The Bliss Residence - Master Bedroom Wardrobe',
    customerName: 'คุณภัทรินทร์ สมบูรณ์ทรัพย์',
    roomName: 'ห้องนอนใหญ่ (Master Bedroom)',
    status: 'draft',
    createdAt: '2026-06-25T09:00:00Z',
    templateId: 'tpl-wardrobe-4d',
    width: 3600,
    height: 2700,
    depth: 600,
    numDrawers: 4,
    numDoors: 4,
    numShelves: 6,
    mainMaterialId: 'mat-hmr-16-oak',
    backMaterialId: 'mat-hmr-6-white',
    hardwareQuantities: { 'hw-hinge-hafele': 16, 'hw-slide-soft': 4, 'hw-handle-gold': 8 },
    profitMargin: 35,
    discount: 5000
  },
  {
    id: 'prj-002',
    code: 'BOQ-2026-0057',
    name: 'Lumpini Suite Sukhumvit - Modern Kitchen',
    customerName: 'คุณเอกชัย ตระกูลไทย',
    roomName: 'ห้องครัว (Kitchen Room)',
    status: 'sent',
    createdAt: '2026-06-24T14:30:00Z',
    templateId: 'tpl-kitchen-counter',
    width: 2400,
    height: 850,
    depth: 600,
    numDrawers: 3,
    numDoors: 3,
    numShelves: 2,
    mainMaterialId: 'mat-hmr-16-teak',
    backMaterialId: 'mat-hmr-6-white',
    hardwareQuantities: { 'hw-hinge-hafele': 6, 'hw-slide-soft': 3, 'hw-handle-gold': 6 },
    profitMargin: 40,
    discount: 2000
  }
];

export const mockCustomers: Customer[] = [
  {
    id: 'cust-001',
    name: 'คุณภัทรินทร์ สมบูรณ์ทรัพย์',
    phone: '081-234-5678',
    email: 'patharin.s@gmail.com',
    address: '123/45 หมู่บ้านเดอะบลิส ถ.ศรีนครินทร์ แขวงหนองบอน เขตประเวศ กรุงเทพฯ 10250',
    company: 'Bliss Design Studio',
    projectCount: 1,
    totalSpent: 124500,
    status: 'active',
    createdAt: '2026-01-15T09:00:00Z',
    latitude: 13.6744,
    longitude: 100.6482,
    mapX: 65,
    mapY: 70,
    shippingDistance: 12.8
  },
  {
    id: 'cust-002',
    name: 'คุณเอกชัย ตระกูลไทย',
    phone: '089-876-5432',
    email: 'ekachai.t@outlook.com',
    address: 'Lumpini Suite สุขุมวิท 41 ห้อง 902 แขวงคลองตันเหนือ เขตวัฒนา กรุงเทพฯ 10110',
    projectCount: 1,
    totalSpent: 85200,
    status: 'active',
    createdAt: '2026-03-22T14:30:00Z',
    latitude: 13.7314,
    longitude: 100.5702,
    mapX: 35,
    mapY: 45,
    shippingDistance: 8.5
  },
  {
    id: 'cust-003',
    name: 'คุณนันทนา วงศ์สว่าง',
    phone: '095-555-1234',
    email: 'nantana.w@yahoo.com',
    address: '55/9 หมู่บ้านแกรนด์พลัส ถ.ราชพฤกษ์ ต.บางรักน้อย อ.เมือง นนทบุรี 11000',
    projectCount: 0,
    totalSpent: 0,
    status: 'inactive',
    createdAt: '2026-06-10T11:20:00Z',
    latitude: 13.8821,
    longitude: 100.4682,
    mapX: 18,
    mapY: 15,
    shippingDistance: 24.2
  }
];

export const mockQuotations: Quotation[] = [
  {
    id: 'qt-001',
    code: 'QT-2026-0001',
    projectId: 'prj-001',
    customerName: 'คุณภัทรินทร์ สมบูรณ์ทรัพย์',
    customerPhone: '081-234-5678',
    customerEmail: 'patharin.s@gmail.com',
    customerAddress: '123/45 หมู่บ้านเดอะบลิส ถ.ศรีนครินทร์ แขวงหนองบอน เขตประเวศ กรุงเทพฯ 10250',
    projectName: 'The Bliss Residence - Master Bedroom Wardrobe',
    roomName: 'ห้องนอนใหญ่ (Master Bedroom)',
    createdAt: '2026-06-25T09:00:00Z',
    validUntil: '2026-07-25T09:00:00Z',
    status: 'approved',
    signatureName: 'สมศักดิ์ รักดี',
    paymentTerms: 'มัดจำ 40% ก่อนเริ่มงาน, 40% หลังส่งหน้างานโครงสร้าง, 20% หลังติดตั้งเสร็จสมบูรณ์',
    notes: 'รวมค่าทำสีบานประตูภายนอกและบานพับ Soft-Close Blum ทั้งเซ็ต',
    items: [
      {
        id: 'item-001',
        name: 'แผงข้างตู้ไม้ HMR 16 มม.',
        materialName: 'HMR ไม้โอ๊คลายไม้ธรรมชาติ',
        thickness: 16,
        width: 600,
        height: 2700,
        quantity: 2,
        unit: 'แผ่น',
        areaSqm: 3.24,
        unitPrice: 1500,
        totalPrice: 3000,
        type: 'material'
      },
      {
        id: 'item-002',
        name: 'แผ่นชั้นปรับระดับ HMR 16 มม.',
        materialName: 'HMR ไม้โอ๊คลายไม้ธรรมชาติ',
        thickness: 16,
        width: 580,
        height: 880,
        quantity: 6,
        unit: 'แผ่น',
        areaSqm: 3.06,
        unitPrice: 950,
        totalPrice: 5700,
        type: 'material'
      },
      {
        id: 'item-003',
        name: 'บานพับถ้วยปิดนุ่มนวล Soft-Close 110 องศา (Blum)',
        materialName: 'บานพับ Blum-SC-110',
        thickness: 0,
        width: 0,
        height: 0,
        quantity: 8,
        unit: 'ชิ้น',
        areaSqm: 0,
        unitPrice: 165,
        totalPrice: 1320,
        type: 'hardware'
      },
      {
        id: 'item-004',
        name: 'มือจับอลูมิเนียมสีทอง Luxury ยาว 200มม.',
        materialName: 'มือจับ EUR-GOLD-HDL-200',
        thickness: 0,
        width: 0,
        height: 0,
        quantity: 4,
        unit: 'ชิ้น',
        areaSqm: 0,
        unitPrice: 180,
        totalPrice: 720,
        type: 'hardware'
      },
      {
        id: 'item-005',
        name: 'ค่าแรงผลิตและประกอบตัวตู้เสื้อผ้า',
        materialName: 'ค่าแรงช่างฝีมือ',
        thickness: 0,
        width: 0,
        height: 0,
        quantity: 1,
        unit: 'รายการ',
        areaSqm: 0,
        unitPrice: 4500,
        totalPrice: 4500,
        type: 'labor'
      },
      {
        id: 'item-006',
        name: 'ค่าติดตั้งและขนส่งหน้างาน',
        materialName: 'บริการขนส่งและติดตั้ง',
        thickness: 0,
        width: 0,
        height: 0,
        quantity: 1,
        unit: 'รายการ',
        areaSqm: 0,
        unitPrice: 3500,
        totalPrice: 3500,
        type: 'service'
      }
    ],
    costBreakdown: {
      materialCost: 8700,
      hardwareCost: 2040,
      laborCost: 4500,
      machineCost: 1500,
      installationCost: 2500,
      transportationCost: 1000,
      paintingCost: 0,
      overheadCost: 1200,
      subTotal: 21440,
      profitMargin: 45,
      profitAmount: 9648,
      vatRate: 7,
      vatAmount: 2176.16,
      discount: 1000,
      grandTotal: 32264.16
    }
  },
  {
    id: 'qt-002',
    code: 'QT-2026-0002',
    projectId: 'prj-002',
    customerName: 'คุณเอกชัย ตระกูลไทย',
    customerPhone: '089-876-5432',
    customerEmail: 'ekachai.t@outlook.com',
    customerAddress: 'Lumpini Suite สุขุมวิท 41 ห้อง 902 แขวงคลองตันเหนือ เขตวัฒนา กรุงเทพฯ 10110',
    projectName: 'Lumpini Suite Sukhumvit - Modern Kitchen',
    roomName: 'ห้องครัว (Kitchen Room)',
    createdAt: '2026-06-24T14:30:00Z',
    validUntil: '2026-07-24T14:30:00Z',
    status: 'sent',
    signatureName: 'สมศักดิ์ รักดี',
    paymentTerms: 'มัดจำ 40% ก่อนเริ่มงาน, 40% หลังส่งหน้างานโครงสร้าง, 20% หลังติดตั้งเสร็จสมบูรณ์',
    notes: 'รวมเคาน์เตอร์ท็อปหินควอตซ์และไฟซ่อน LED ใต้ตู้แขวน',
    items: [
      {
        id: 'item-201',
        name: 'โครงตู้ครัวและบานซิงค์ไม้อัดกันชื้น 18มม.',
        materialName: 'ไม้อัดกันชื้น 18มม. เกรด AAA',
        thickness: 18,
        width: 600,
        height: 850,
        quantity: 4,
        unit: 'แผ่น',
        areaSqm: 2.04,
        unitPrice: 2200,
        totalPrice: 8800,
        type: 'material'
      },
      {
        id: 'item-202',
        name: 'หินท็อปครัวควอตซ์ขาวลายคาราร่าสไตล์อิตาลี',
        materialName: 'หินควอตซ์ขาวลายคาราร่าสไตล์อิตาลี',
        thickness: 20,
        width: 600,
        height: 3000,
        quantity: 1,
        unit: 'เมตร',
        areaSqm: 1.8,
        unitPrice: 12500,
        totalPrice: 12500,
        type: 'material'
      },
      {
        id: 'item-203',
        name: 'รางลิ้นชักซ่อนใต้กล่องระบบ Tandembox (Blum)',
        materialName: 'Blum Tandembox',
        thickness: 0,
        width: 0,
        height: 0,
        quantity: 2,
        unit: 'ชิ้น',
        areaSqm: 0,
        unitPrice: 1450,
        totalPrice: 2900,
        type: 'hardware'
      },
      {
        id: 'item-204',
        name: 'ไฟ LED Ribbon Strip สีวอร์มไวท์ 3000K พร้อมราง',
        materialName: 'King LED 3000K',
        thickness: 0,
        width: 0,
        height: 0,
        quantity: 3,
        unit: 'เมตร',
        areaSqm: 0,
        unitPrice: 320,
        totalPrice: 960,
        type: 'hardware'
      },
      {
        id: 'item-205',
        name: 'ค่าแรงประกอบและติดตั้งชุดตู้ครัว',
        materialName: 'ค่าแรงช่างฝีมือ',
        thickness: 0,
        width: 0,
        height: 0,
        quantity: 1,
        unit: 'รายการ',
        areaSqm: 0,
        unitPrice: 8500,
        totalPrice: 8500,
        type: 'labor'
      }
    ],
    costBreakdown: {
      materialCost: 21300,
      hardwareCost: 3860,
      laborCost: 8500,
      machineCost: 3000,
      installationCost: 4500,
      transportationCost: 1500,
      paintingCost: 0,
      overheadCost: 2000,
      subTotal: 44660,
      profitMargin: 50,
      profitAmount: 22330,
      vatRate: 7,
      vatAmount: 4689.3,
      discount: 0,
      grandTotal: 71679.3
    }
  }
];

export const mockReports: BusinessReport[] = [
  {
    id: 'rep-001',
    title: 'รายงานวิเคราะห์ยอดขายและสัดส่วนต้นทุน Q2',
    category: 'financial',
    createdAt: '2026-06-25T11:00:00Z',
    author: 'คุณปิยะพงษ์ ทรัพย์โสภณ',
    summaryText: 'ภาพรวมผลประกอบการไตรมาสที่ 2 แสดงการเติบโตของยอดสั่งทำบิลต์อิน โดยสัดส่วนกำไรขั้นต้นเฉลี่ยอยู่ที่ 45% ต้นทุนส่วนใหญ่มาจากไม้ HMR คิดเป็น 47% ของต้นทุนวัสดุรวม อุปกรณ์ฟิตติ้ง Blum คิดเป็นสัดส่วนสูงขึ้นเนื่องจากลูกค้าเลือกชุดอุปกรณ์พรีเมียมมากขึ้น แนะนำให้จัดโปรโมชั่นบานประตูสำเร็จรูปเพิ่มในไตรมาสถัดไปเพื่อเพิ่มกำไรสุทธิ',
    revenueTotal: 325450,
    woodCost: 85400,
    hardwareCost: 48200,
    laborCost: 64000,
    rows: [
      { id: 'row-1', label: 'จำนวนโครงการบิวอินทั้งหมด', value: 4, unit: 'โครงการ' },
      { id: 'row-2', label: 'จำนวนตู้ที่ประกอบและติดตั้งแล้ว', value: 8, unit: 'ตัว' },
      { id: 'row-3', label: 'สัดส่วนชิ้นงานเฉลี่ยใน BOQ', value: 124, unit: 'ชิ้นส่วน' },
      { id: 'row-4', label: 'อัตรากำไรขั้นต้นเฉลี่ย (Gross Margin)', value: 46.5, unit: '%' },
      { id: 'row-5', label: 'อัตราเศษไม้เสียเฉลี่ย (Waste rate)', value: 11.2, unit: '%' },
      { id: 'row-6', label: 'ยอดรับชำระเงินมัดจำล่วงหน้า (40%)', value: 130180, unit: '฿' }
    ]
  },
  {
    id: 'rep-002',
    title: 'รายงานสรุปการใช้วัสดุไม้แผ่นและการจัดเรียง (Nesting Optimization Summary)',
    category: 'production',
    createdAt: '2026-06-23T09:30:00Z',
    author: 'ช่างสมบูรณ์ แผ่นใส',
    summaryText: 'การใช้อัลกอริทึม Nesting 2D ในโปรแกรมช่วยลดการสูญเสียแผ่นไม้ HMR และไม้อัดกันชื้นได้อย่างมีประสิทธิภาพ โดยมีค่าเฉลี่ย Yield สูงถึง 82.4% มีเศษไม้ตกค้างที่สามารถนำไปสร้างหน้าบานลิ้นชักย่อยได้อีก 12.8 ตร.ม. แนะนำให้จัดกลุ่มขนาดบอร์ดตัดใน BOQ ล่วงหน้าก่อนสั่งซื้อวัสดุกับ วนชัย กรุ๊ป เพื่อให้ได้ส่วนลดปริมาณสูงสุด',
    revenueTotal: 210000,
    woodCost: 54000,
    hardwareCost: 28000,
    laborCost: 45000,
    rows: [
      { id: 'row-201', label: 'ไม้ HMR 16มม. ที่สั่งซื้อจัดตัด', value: 36, unit: 'แผ่น' },
      { id: 'row-202', label: 'ไม้ HMR 6มม. แผ่นหลังตู้ที่ใช้', value: 14, unit: 'แผ่น' },
      { id: 'row-203', label: 'อัตราส่วนการใช้พื้นที่แผ่นไม้จริง (Yield)', value: 84.8, unit: '%' },
      { id: 'row-204', label: 'เศษพื้นที่ทิ้งจริงสูญเปล่า (Waste area)', value: 8.5, unit: 'ตร.ม.' },
      { id: 'row-205', label: 'จำนวนรอบการตัดด้วยเครื่อง CNC', value: 18, unit: 'ครั้ง' }
    ]
  }
];
