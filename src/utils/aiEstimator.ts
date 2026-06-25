import { Material, Hardware } from '../types/boq';

interface ParsedFurnitureConfig {
  templateId?: string;
  width: number;
  height: number;
  depth: number;
  mainMaterialId: string;
  backMaterialId: string;
  numDrawers: number;
  numDoors: number;
  numShelves: number;
  hardwareOptions: { hardwareId: string; quantity: number }[];
  feedbackMessage: string;
}

/**
 * Natural Language Parser for built-in furniture configuration text.
 * Handles Thai and English descriptions.
 */
export function parseNaturalLanguageQuery(
  text: string,
  materials: Material[],
  hardwareList: Hardware[]
): ParsedFurnitureConfig {
  const normalizedText = text.toLowerCase();
  
  // Default values
  let width = 1800;
  let height = 2400;
  let depth = 600;
  let numDrawers = 4;
  let numDoors = 4;
  let numShelves = 6;
  
  // 1. Try to parse dimensions: e.g. "3600 x 2700 x 600" or "กว้าง 2400 สูง 2200 ลึก 600"
  // Match sequences like "3600x2700x600" or "3600*2700*600" or "3600 / 2700 / 600"
  const dimRegex = /(\d{3,4})\s*([x*×/|-]|by)\s*(\d{3,4})\s*([x*×/|-]|by)\s*(\d{3,4})/;
  const dimMatch = normalizedText.match(dimRegex);
  
  if (dimMatch) {
    width = parseInt(dimMatch[1]);
    height = parseInt(dimMatch[3]);
    depth = parseInt(dimMatch[5]);
  } else {
    // Look for single indicators like "กว้าง 2400" (w: 2400), "สูง 2700" (h: 2700), "ลึก 600" (d: 600)
    const wMatch = normalizedText.match(/(กว้าง|width|w)\s*:?\s*(\d{3,4})/i);
    const hMatch = normalizedText.match(/(สูง|height|h)\s*:?\s*(\d{3,4})/i);
    const dMatch = normalizedText.match(/(ลึก|depth|d)\s*:?\s*(\d{3,4})/i);
    
    if (wMatch) width = parseInt(wMatch[2]);
    if (hMatch) height = parseInt(hMatch[2]);
    if (dMatch) depth = parseInt(dMatch[2]);
  }

  // 2. Parse Drawer/Door counts: e.g. "6 ลิ้นชัก", "4 บานเปิด", "ชั้นวาง 5 ชั้น"
  const drawerMatch = normalizedText.match(/(\d+)\s*(ลิ้นชัก|drawer)/i);
  if (drawerMatch) numDrawers = parseInt(drawerMatch[1]);

  const doorMatch = normalizedText.match(/(\d+)\s*(บานเปิด|บาน|door)/i);
  if (doorMatch) numDoors = parseInt(doorMatch[1]);

  const shelfMatch = normalizedText.match(/(\d+)\s*(ชั้นวาง|แผ่นชั้น|ชั้น|shelf)/i);
  if (shelfMatch) numShelves = parseInt(shelfMatch[1]);

  // 3. Find Materials
  // Default main: HMR Oak or first active HMR
  let mainMaterial = materials.find(m => m.id === 'mat-hmr-16-oak') || materials[0];
  let backMaterial = materials.find(m => m.id === 'mat-hmr-6-backing') || materials[0];

  if (normalizedText.includes('ขาว') || normalizedText.includes('white')) {
    const whiteMat = materials.find(m => m.id === 'mat-hmr-16-w');
    if (whiteMat) mainMaterial = whiteMat;
  } else if (normalizedText.includes('เทา') || normalizedText.includes('gray') || normalizedText.includes('grey') || normalizedText.includes('ชาโคล')) {
    const grayMat = materials.find(m => m.id === 'mat-hmr-16-g');
    if (grayMat) mainMaterial = grayMat;
  } else if (normalizedText.includes('ไม้อัด') || normalizedText.includes('plywood')) {
    const plyMat = materials.find(m => m.id === 'mat-plywood-18');
    if (plyMat) mainMaterial = plyMat;
  }

  // 4. Find Hardware Options
  const hardwareOptions: { hardwareId: string; quantity: number }[] = [];
  
  // Set up standard hinges and runners
  const hinge = normalizedText.includes('hafele') 
    ? (hardwareList.find(h => h.id === 'hw-hinge-hafele') || hardwareList[0])
    : (hardwareList.find(h => h.id === 'hw-hinge-blum') || hardwareList[0]);

  const slide = hardwareList.find(h => h.id === 'hw-slide-blum-tandem') || hardwareList[1];
  const goldHandle = hardwareList.find(h => h.id === 'hw-handle-gold') || hardwareList[2];
  const ledStrip = hardwareList.find(h => h.id === 'hw-led-strip');

  // Estimate hardware quantities based on door/drawer count
  if (numDoors > 0) {
    hardwareOptions.push({ hardwareId: hinge.id, quantity: numDoors * 4 });
    hardwareOptions.push({ hardwareId: goldHandle.id, quantity: numDoors });
  }
  if (numDrawers > 0) {
    hardwareOptions.push({ hardwareId: slide.id, quantity: numDrawers });
    // If not already counted as door handles
    if (numDoors === 0) {
      hardwareOptions.push({ hardwareId: goldHandle.id, quantity: numDrawers });
    }
  }
  if (normalizedText.includes('led') || normalizedText.includes('ไฟ') || normalizedText.includes('แสงสว่าง')) {
    if (ledStrip) {
      hardwareOptions.push({ hardwareId: ledStrip.id, quantity: Math.ceil(width / 1000) });
    }
  }

  // Guess Template ID
  let templateId = 'tpl-wardrobe-4d';
  if (normalizedText.includes('ครัว') || normalizedText.includes('kitchen') || normalizedText.includes('เคาน์เตอร์')) {
    templateId = 'tpl-kitchen-counter';
  } else if (normalizedText.includes('ทีวี') || normalizedText.includes('tv') || normalizedText.includes('คอนโซล')) {
    templateId = 'tpl-tv-console';
  }

  // User feedback message listing what was inferred
  const feedbackMessage = `AI ตรวจจับคำสั่งและตีความสำเร็จ:
- โครงสร้าง: ${templateId === 'tpl-kitchen-counter' ? 'ชุดครัว' : templateId === 'tpl-tv-console' ? 'ตู้วางทีวี' : 'ตู้เสื้อผ้า'}
- ขนาดตู้: กว้าง ${width} มม. x สูง ${height} มม. x ลึก ${depth} มม.
- วัสดุบอร์ด: ${mainMaterial.name} (${mainMaterial.thickness}มม.)
- บานเปิด: ${numDoors} บาน | ลิ้นชัก: ${numDrawers} ช่อง | ชั้นวาง: ${numShelves} ชั้น
- อุปกรณ์ฟิตติ้งหลัก: บานพับ ${hinge.brand} และ รางลิ้นชัก ${slide.brand}
- ตัวจับ: ${goldHandle.name}`;

  return {
    templateId,
    width,
    height,
    depth,
    mainMaterialId: mainMaterial.id,
    backMaterialId: backMaterial.id,
    numDrawers,
    numDoors,
    numShelves,
    hardwareOptions,
    feedbackMessage
  };
}
