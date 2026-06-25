import { Material, Hardware, PanelDetail, BOQItem, CostBreakdown } from '../types/boq';

/**
 * Generates individual panel cutting requirements based on total furniture dimensions.
 */
export function generatePanels(
  width: number,  // mm
  height: number, // mm
  depth: number,  // mm
  mainMaterial: Material,
  backMaterial: Material,
  options: {
    numDrawers: number;
    numDoors: number;
    numShelves: number;
  }
): PanelDetail[] {
  const panels: PanelDetail[] = [];
  const t = mainMaterial.thickness; // usually 16 or 18mm
  const tBack = backMaterial.thickness; // usually 6mm

  // 1. Left Side Panel
  panels.push(createPanel('แผ่นข้างซ้าย', depth, height, t, mainMaterial, 1));

  // 2. Right Side Panel
  panels.push(createPanel('แผ่นข้างขวา', depth, height, t, mainMaterial, 1));

  // 3. Top Panel
  panels.push(createPanel('แผ่นบน', depth, width - 2 * t, t, mainMaterial, 1));

  // 4. Bottom Panel
  panels.push(createPanel('แผ่นล่าง', depth, width - 2 * t, t, mainMaterial, 1));

  // 5. Back Panel (using backMaterial)
  panels.push(createPanel('แผ่นหลังตู้ (Backing)', width, height, tBack, backMaterial, 1));

  // 6. Shelves
  if (options.numShelves > 0) {
    panels.push(createPanel('แผ่นชั้นปรับระดับ', depth - 20, (width - 2 * t) / Math.max(1, Math.round(width / 1200)), t, mainMaterial, options.numShelves));
  }

  // 7. Divider Partition (if wide cabinet, add middle support)
  const partitionCount = width > 1800 ? Math.floor(width / 1200) : 0;
  if (partitionCount > 0) {
    panels.push(createPanel('แผ่นตั้งกลาง', depth - 20, height - 2 * t - 100, t, mainMaterial, partitionCount));
  }

  // 8. Toe Kick (ฐานตู้)
  panels.push(createPanel('ฐานตู้ (Toe Kick)', depth - 40, 100, t, mainMaterial, 2));

  // 9. Door Panels (if any doors)
  if (options.numDoors > 0) {
    const doorW = (width - 4) / options.numDoors;
    const doorH = height - 120; // accounting for toe kick & top clearance
    panels.push(createPanel('หน้าบานประตู', doorW, doorH, t, mainMaterial, options.numDoors));
  }

  // 10. Drawer Panels (Front, Sides, Back, Bottom)
  if (options.numDrawers > 0) {
    const drFrontW = (width - 4 * t) / Math.max(1, Math.round(width / 1200));
    const drFrontH = 220;
    panels.push(createPanel('หน้าบานลิ้นชัก', drFrontW, drFrontH, t, mainMaterial, options.numDrawers));
    // Drawer Box Sides
    panels.push(createPanel('แผ่นข้างลิ้นชัก', depth - 100, 150, t, mainMaterial, options.numDrawers * 2));
    // Drawer Box Back
    panels.push(createPanel('แผ่นหลังลิ้นชัก', drFrontW - 40, 150, t, mainMaterial, options.numDrawers));
    // Drawer Box Bottom (Backing)
    panels.push(createPanel('แผ่นพื้นลิ้นชัก', drFrontW - 40, depth - 100, tBack, backMaterial, options.numDrawers));
  }

  return panels;
}

function createPanel(
  name: string,
  w: number,
  h: number,
  t: number,
  material: Material,
  qty: number
): PanelDetail {
  const roundedW = Math.round(w);
  const roundedH = Math.round(h);
  const areaSqm = (roundedW * roundedH * qty) / 1000000;
  const sheetArea = (material.width * material.height) / 1000000;
  
  // Sheet proportion cost
  const rawCost = (areaSqm / sheetArea) * material.costPerSheet;
  const wasteMultiplier = 1 + (material.wastePercentage / 100);
  const finalCost = rawCost * wasteMultiplier;
  
  // Edge band is 2*(W+H)*qty in mm
  const edgeBandLength = 2 * (roundedW + roundedH) * qty;

  // Weight (approx. density 750 kg/m3 for MDF/HMR)
  const weightKg = (areaSqm * (t / 1000) * 750);

  return {
    name,
    width: roundedW,
    height: roundedH,
    thickness: t,
    materialId: material.id,
    quantity: qty,
    areaSqm: parseFloat(areaSqm.toFixed(3)),
    edgeBandLength,
    weightKg: parseFloat(weightKg.toFixed(2)),
    cost: parseFloat(finalCost.toFixed(2))
  };
}

/**
 * Calculates complete Cost Breakdown and generates final BOQ items.
 */
export function calculateBOQ(
  panels: PanelDetail[],
  materials: Material[],
  hardwaresList: { hardware: Hardware; qty: number }[],
  customFormulas: Record<string, string>,
  marginPct = 25,
  discountAmount = 0
): { boqItems: BOQItem[]; costBreakdown: CostBreakdown } {
  const boqItems: BOQItem[] = [];
  
  // 1. Material Costs
  let totalMaterialCost = 0;
  
  // Group panels by material to calculate sheet counts
  const panelsByMaterial: Record<string, { totalArea: number; material: Material; panels: PanelDetail[] }> = {};
  
  panels.forEach(p => {
    if (!panelsByMaterial[p.materialId]) {
      const mat = materials.find(m => m.id === p.materialId);
      if (mat) {
        panelsByMaterial[p.materialId] = { totalArea: 0, material: mat, panels: [] };
      }
    }
    if (panelsByMaterial[p.materialId]) {
      panelsByMaterial[p.materialId].totalArea += p.areaSqm;
      panelsByMaterial[p.materialId].panels.push(p);
    }
  });

  let seq = 1;
  let totalSheetsUsed = 0;

  // Generate BOQ entries for panel materials
  Object.values(panelsByMaterial).forEach(({ totalArea, material, panels: subPanels }) => {
    const sheetArea = (material.width * material.height) / 1000000;
    const wasteFactor = 1 + (material.wastePercentage / 100);
    const sheetsNeeded = (totalArea / sheetArea) * wasteFactor;
    const sheetsRounded = Math.ceil(sheetsNeeded * 10) / 10; // Round to 1 decimal place
    totalSheetsUsed += sheetsRounded;

    const matTotalCost = sheetsRounded * material.costPerSheet;
    totalMaterialCost += matTotalCost;

    // Add aggregate sheet BOQ item
    boqItems.push({
      id: `boq-mat-${material.id}`,
      name: `${material.name} (หนา ${material.thickness} มม.)`,
      materialName: material.name,
      thickness: material.thickness,
      width: material.width,
      height: material.height,
      quantity: sheetsRounded,
      unit: 'แผ่น',
      areaSqm: parseFloat(totalArea.toFixed(2)),
      unitPrice: material.costPerSheet,
      totalPrice: parseFloat(matTotalCost.toFixed(2)),
      type: 'material',
      notes: `รวมจากการตัดแผ่นประกอบ: ${subPanels.map(p => `${p.name}x${p.quantity}`).join(', ')}`
    });
  });

  // 2. Hardware Costs
  let totalHardwareCost = 0;
  hardwaresList.forEach(({ hardware, qty }) => {
    const hwTotalCost = hardware.cost * qty;
    totalHardwareCost += hwTotalCost;

    boqItems.push({
      id: `boq-hw-${hardware.id}`,
      name: `${hardware.name} [แบรนด์ ${hardware.brand}]`,
      materialName: '-',
      thickness: 0,
      width: 0,
      height: 0,
      quantity: qty,
      unit: 'ชุด/ตัว',
      areaSqm: 0,
      unitPrice: hardware.cost,
      totalPrice: hwTotalCost,
      type: 'hardware',
      notes: `SKU: ${hardware.sku} | เวลาติดตั้ง ${hardware.installationTime} นาที`
    });
  });

  // 3. Formula-driven Costs
  // Safe helper to evaluate custom math formulas
  const evaluate = (expr: string, vars: Record<string, number>): number => {
    try {
      // Clean and simple formula evaluator replacing variables
      let cleaned = expr;
      Object.keys(vars).forEach(k => {
        cleaned = cleaned.replace(new RegExp(k, 'g'), String(vars[k]));
      });
      // Safety check for only safe symbols
      if (/^[0-9+\-*/().\s]+$/.test(cleaned)) {
        return Function(`"use strict"; return (${cleaned})`)();
      }
    } catch (e) {
      console.error("Formula Eval Error for: ", expr, e);
    }
    return 0;
  };

  const sheetCount = totalSheetsUsed;
  const hardwareCount = hardwaresList.reduce((sum, h) => sum + h.qty, 0);

  const laborExpr = customFormulas['f-labor-rate'] || '1200 * sheetCount';
  const machineExpr = customFormulas['f-cnc-rate'] || '350 * sheetCount';
  const transportExpr = customFormulas['f-transport'] || '1500';

  const laborCost = evaluate(laborExpr, { sheetCount, hardwareCount });
  const machineCost = evaluate(machineExpr, { sheetCount });
  const transportationCost = evaluate(transportExpr, {});
  const installationCost = laborCost * 0.3; // Assembly/Install ratio
  const paintingCost = totalMaterialCost * 0.15; // Lamination/Edgeband glue/Finishing overhead
  const overheadCost = (totalMaterialCost + totalHardwareCost + laborCost) * 0.05;

  const subTotal = totalMaterialCost + totalHardwareCost + laborCost + machineCost + installationCost + transportationCost + paintingCost + overheadCost;

  // Margin calculation
  const marginExpr = customFormulas['f-margin'] || '25';
  const parsedMarginPct = parseFloat(marginExpr) || marginPct;
  const profitAmount = subTotal * (parsedMarginPct / 100);

  // Subtotal before taxes & discounts
  const baseCost = subTotal + profitAmount;
  const subTotalAfterDiscount = Math.max(0, baseCost - discountAmount);

  // VAT (usually 7%)
  const vatExpr = customFormulas['f-vat'] || '7';
  const vatRate = parseFloat(vatExpr) || 7;
  const vatAmount = subTotalAfterDiscount * (vatRate / 100);

  const grandTotal = subTotalAfterDiscount + vatAmount;

  // Add labor items to BOQ
  boqItems.push({
    id: 'boq-labor-prod',
    name: 'ค่าแรงผลิตและติดตั้งเฟอร์นิเจอร์',
    materialName: '-',
    thickness: 0,
    width: 0,
    height: 0,
    quantity: 1,
    unit: 'งาน',
    areaSqm: 0,
    unitPrice: parseFloat(laborCost.toFixed(2)),
    totalPrice: parseFloat(laborCost.toFixed(2)),
    type: 'labor'
  });

  boqItems.push({
    id: 'boq-srv-delivery',
    name: 'ค่าบริการจัดส่งและติดตั้งหน้าไซต์งาน',
    materialName: '-',
    thickness: 0,
    width: 0,
    height: 0,
    quantity: 1,
    unit: 'เหมา',
    areaSqm: 0,
    unitPrice: parseFloat(transportationCost.toFixed(2)),
    totalPrice: parseFloat(transportationCost.toFixed(2)),
    type: 'service'
  });

  return {
    boqItems,
    costBreakdown: {
      materialCost: parseFloat(totalMaterialCost.toFixed(2)),
      hardwareCost: parseFloat(totalHardwareCost.toFixed(2)),
      laborCost: parseFloat(laborCost.toFixed(2)),
      machineCost: parseFloat(machineCost.toFixed(2)),
      installationCost: parseFloat(installationCost.toFixed(2)),
      transportationCost: parseFloat(transportationCost.toFixed(2)),
      paintingCost: parseFloat(paintingCost.toFixed(2)),
      overheadCost: parseFloat(overheadCost.toFixed(2)),
      subTotal: parseFloat(subTotal.toFixed(2)),
      profitMargin: parsedMarginPct,
      profitAmount: parseFloat(profitAmount.toFixed(2)),
      vatRate,
      vatAmount: parseFloat(vatAmount.toFixed(2)),
      discount: discountAmount,
      grandTotal: parseFloat(grandTotal.toFixed(2))
    }
  };
}
