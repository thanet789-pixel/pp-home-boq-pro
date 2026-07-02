export interface Material {
  id: string;
  code: string;
  name: string;
  category: string;
  thickness: number; // in mm
  width: number;     // in mm, e.g. 1220
  height: number;    // in mm, e.g. 2440
  costPerSheet: number; // in THB
  supplier: string;
  leadTime: number;  // in days
  wastePercentage: number;
  texture: string;
  color: string;
  status: 'active' | 'inactive';
  imageUrl?: string;
}

export interface Hardware {
  id: string;
  code: string;
  brand: string;
  name: string;
  sku: string;
  cost: number; // in THB
  supplier: string;
  installationTime: number; // in minutes
  compatibility: string;
  imageUrl?: string;
}

export interface FormulaConfig {
  id: string;
  name: string;
  expression: string;
  description: string;
  category: 'dimension' | 'panel' | 'labor' | 'margin' | 'other';
}

export interface FurnitureTemplate {
  id: string;
  name: string;
  category: string;
  defaultWidth: number;
  defaultHeight: number;
  defaultDepth: number;
  materialIds: string[];
  hardwareIds: { hardwareId: string; quantity: number }[];
  drawingUrl?: string;
}

export interface BOQItem {
  id: string;
  name: string;      // e.g. Left Side Panel
  materialName: string;
  thickness: number;
  width: number;     // mm
  height: number;    // mm
  quantity: number;
  unit: string;      // e.g. แผ่น (Sheet) / ชิ้น (Piece) / ตร.ม. (Sqm)
  areaSqm: number;
  unitPrice: number;
  totalPrice: number;
  type: 'material' | 'hardware' | 'labor' | 'service';
  notes?: string;
}

export interface PanelDetail {
  name: string;
  width: number;
  height: number;
  thickness: number;
  materialId: string;
  quantity: number;
  areaSqm: number;
  edgeBandLength: number; // in mm
  weightKg: number;
  cost: number;
}

export interface OptimizationResult {
  sheetId: number;
  materialName: string;
  width: number;
  height: number;
  placedPanels: {
    id: string;
    name: string;
    x: number;
    y: number;
    w: number;
    h: number;
    rotated: boolean;
  }[];
  wasteAreaSqm: number;
  yieldPercentage: number;
}

export interface CostBreakdown {
  materialCost: number;
  hardwareCost: number;
  laborCost: number;
  machineCost: number;
  installationCost: number;
  transportationCost: number;
  paintingCost: number;
  overheadCost: number;
  subTotal: number;
  profitMargin: number; // percentage
  profitAmount: number;
  vatRate: number;      // percentage, e.g. 7
  vatAmount: number;
  discount: number;
  grandTotal: number;
}

export interface Project {
  id: string;
  code: string;
  name: string;
  customerName: string;
  roomName: string;
  status: 'draft' | 'approved' | 'sent';
  createdAt: string;
  // Sizing and parameters for BOQ (optional)
  templateId?: string;
  width?: number;
  height?: number;
  depth?: number;
  numDrawers?: number;
  numDoors?: number;
  numShelves?: number;
  mainMaterialId?: string;
  backMaterialId?: string;
  hardwareQuantities?: Record<string, number>;
  profitMargin?: number;
  discount?: number;
  boqItems?: BOQItem[];
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  company?: string;
  projectCount: number;
  totalSpent: number;
  status: 'active' | 'inactive';
  createdAt: string;
  latitude?: number;
  longitude?: number;
  mapX?: number;
  mapY?: number;
  shippingDistance?: number;
}

export interface Quotation {
  id: string;
  code: string;
  projectId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  projectName: string;
  roomName: string;
  createdAt: string;
  validUntil: string;
  status: 'draft' | 'sent' | 'approved' | 'rejected';
  items: BOQItem[];
  costBreakdown: CostBreakdown;
  notes?: string;
  signatureName: string;
  paymentTerms?: string;
}

export interface ReportRow {
  id: string;
  label: string;
  value: number;
  unit: string;
}

export interface BusinessReport {
  id: string;
  title: string;
  category: 'financial' | 'production' | 'inventory' | 'custom';
  createdAt: string;
  author: string;
  summaryText: string;
  rows: ReportRow[];
  revenueTotal?: number;
  woodCost?: number;
  hardwareCost?: number;
  laborCost?: number;
}
