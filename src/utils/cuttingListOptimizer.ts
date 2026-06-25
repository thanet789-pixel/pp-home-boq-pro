import { PanelDetail, OptimizationResult } from '../types/boq';

/**
 * Optimizes a list of panel requirements onto standard raw sheets (default 1220 x 2440 mm).
 * Uses a greedy Shelf-First Bin Packing algorithm.
 */
export function optimizeSheets(
  panels: PanelDetail[],
  sheetWidth = 1220,
  sheetHeight = 2440
): OptimizationResult[] {
  // Flatten panel details by their quantity so we pack item-by-item
  const itemsToPack: { id: string; name: string; w: number; h: number }[] = [];
  panels.forEach((p, idx) => {
    for (let q = 0; q < p.quantity; q++) {
      itemsToPack.push({
        id: `panel-${idx}-${q}`,
        name: p.name,
        w: p.width,
        h: p.height
      });
    }
  });

  // Sort items by height (descending) to optimize shelf packing
  itemsToPack.sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h));

  const sheets: OptimizationResult[] = [];

  // Helper to start a new sheet
  const createNewSheet = (sheetIndex: number, matName = 'MDF/HMR'): OptimizationResult => ({
    sheetId: sheetIndex + 1,
    materialName: matName,
    width: sheetWidth,
    height: sheetHeight,
    placedPanels: [],
    wasteAreaSqm: 0,
    yieldPercentage: 0
  });

  // Main packing loop
  itemsToPack.forEach(item => {
    let placed = false;

    // Dimensions of the item, can be rotated
    let w = item.w;
    let h = item.h;

    // Check if item fits standard sheet bounds
    if ((w > sheetWidth && h > sheetWidth) || (w > sheetHeight && h > sheetHeight)) {
      console.warn(`Panel ${item.name} (${w}x${h}) exceeds sheet bounds (${sheetWidth}x${sheetHeight}).`);
      return; // Skip too-large items
    }

    // Try to pack into existing sheets
    for (let s = 0; s < sheets.length; s++) {
      const sheet = sheets[s];
      if (tryPackOnSheet(sheet, item, sheetWidth, sheetHeight)) {
        placed = true;
        break;
      }
    }

    // If it didn't fit on any existing sheet, open a new sheet and place it
    if (!placed) {
      const newSheet = createNewSheet(sheets.length);
      tryPackOnSheet(newSheet, item, sheetWidth, sheetHeight);
      sheets.push(newSheet);
    }
  });

  // Calculate stats (waste and yield) for each sheet
  const sheetAreaSqm = (sheetWidth * sheetHeight) / 1000000;
  sheets.forEach(sheet => {
    let placedAreaSqm = 0;
    sheet.placedPanels.forEach(p => {
      placedAreaSqm += (p.w * p.h) / 1000000;
    });

    sheet.yieldPercentage = parseFloat(((placedAreaSqm / sheetAreaSqm) * 100).toFixed(1));
    sheet.wasteAreaSqm = parseFloat((sheetAreaSqm - placedAreaSqm).toFixed(3));
  });

  return sheets;
}

/**
 * Attempts to pack an item onto a specific sheet using a simple shelf-packing heuristic.
 */
function tryPackOnSheet(
  sheet: OptimizationResult,
  item: { id: string; name: string; w: number; h: number },
  sheetWidth: number,
  sheetHeight: number
): boolean {
  // Simple heuristic: Pack in shelves from bottom to top.
  // We keep track of the current shelves.
  // Each shelf has a y-start, y-height, and next-x pointer.
  interface Shelf {
    y: number;
    height: number;
    currentX: number;
  }

  // Build current shelves state from already placed panels
  const shelves: Shelf[] = [];
  
  // Group placed panels by their Y levels to reconstruct shelves
  const yLevels = Array.from(new Set(sheet.placedPanels.map(p => p.y))).sort((a, b) => a - b);
  
  yLevels.forEach(y => {
    const panelsAtY = sheet.placedPanels.filter(p => p.y === y);
    const maxHeight = Math.max(...panelsAtY.map(p => p.h));
    const maxX = Math.max(...panelsAtY.map(p => p.x + p.w));
    shelves.push({
      y,
      height: maxHeight,
      currentX: maxX
    });
  });

  // Try to fit the panel in one of the dimensions
  const orientations = [
    { w: item.w, h: item.h, rotated: false },
    { w: item.h, h: item.w, rotated: true }
  ];

  for (const orient of orientations) {
    const { w, h, rotated } = orient;

    // 1. Try to fit in existing shelves
    for (const shelf of shelves) {
      if (shelf.currentX + w <= sheetWidth && h <= shelf.height) {
        // Fits on this shelf!
        sheet.placedPanels.push({
          id: item.id,
          name: item.name,
          x: shelf.currentX,
          y: shelf.y,
          w,
          h,
          rotated
        });
        return true;
      }
    }

    // 2. Try to create a new shelf on top of the last shelf
    let topY = 0;
    if (shelves.length > 0) {
      const lastShelf = shelves[shelves.length - 1];
      topY = lastShelf.y + lastShelf.height;
    }

    if (topY + h <= sheetHeight && w <= sheetWidth) {
      // Start a new shelf!
      sheet.placedPanels.push({
        id: item.id,
        name: item.name,
        x: 0,
        y: topY,
        w,
        h,
        rotated
      });
      return true;
    }
  }

  return false;
}
