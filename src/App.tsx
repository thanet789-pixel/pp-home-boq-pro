import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, Trash2, Edit2, Download, Save, ArrowLeft, ArrowRight, 
  Sparkles, Check, CheckCircle2, CircleDollarSign, Percent, 
  FileSpreadsheet, FileText, Lock, FileDown, Layers, Wrench, 
  BookOpen, Calculator, Settings2, ReceiptText, BarChart3, 
  RefreshCw, ClipboardCopy, User, Building, Landmark, Settings,
  Shirt, Utensils, Tv, Laptop, ConciergeBell, Bed, Wine, Hammer, Bath,
  Sofa, Refrigerator, Lamp, Home, DoorOpen, Scissors, Box, Key, Coffee, Ruler, Layout, Briefcase, Heart, Star, Shield, Trophy, Flame, GlassWater, Palette, Brush, Compass, Lightbulb, Smile,
  Upload, Link2, Warehouse, DoorClosed, Columns, Grid, Table, List, Sliders, HardHat, Inbox, Disc, Package, Sun, Scale, Image, Folder, Award, Activity,
  FolderKanban, Search, Calendar, MapPin, Eye, Users, PhoneCall, MailPlus, Copy, Map, Navigation, Phone, Mail, ExternalLink, Printer,
  Cloud, Database, Wifi, WifiOff, LayoutDashboard, ScanLine, HelpCircle
} from 'lucide-react';


// Type imports
import { Material, Hardware, FormulaConfig, FurnitureTemplate, BOQItem, CostBreakdown, Project, PanelDetail, OptimizationResult, Customer, Quotation, BusinessReport, ReportRow } from './types/boq';

// Mock data imports
import { mockMaterials, mockHardware, mockFormulas, mockTemplates, mockProjects, mockCustomers, mockQuotations, mockReports } from './data/mockData';

// Utility engines imports
import { generatePanels, calculateBOQ } from './utils/formulaEngine';
import { optimizeSheets } from './utils/cuttingListOptimizer';
import { parseNaturalLanguageQuery } from './utils/aiEstimator';
import { 
  testFirebaseConnection, 
  initializeFirebase, 
  uploadToFirestore, 
  deleteFromFirestore, 
  fetchFromFirestore,
  type FirebaseConfig
} from './utils/firebase';
import { type Firestore } from 'firebase/firestore';

// Layout component imports
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import WardrobeViewer from './components/WardrobeViewer';
import SheetLayoutCanvas from './components/SheetLayoutCanvas';
import AIEstimatorPanel from './components/AIEstimatorPanel';
import LuxuryIcon from './components/LuxuryIcon';

const iconMap: Record<string, React.ComponentType<any>> = {
  Shirt, Utensils, Tv, Laptop, ConciergeBell, Bed, Wine, Hammer, Bath, BookOpen, Settings,
  Sofa, Refrigerator, Lamp, Home, DoorOpen, Scissors, Box, Key, Coffee, Ruler, Layout, Briefcase, Heart, Star, Shield, Trophy, Flame, GlassWater, Palette, Brush, Compass, Lightbulb, Smile,
  Warehouse, DoorClosed, Columns, Grid, Table, List, Sliders, HardHat, Inbox, Disc, Package, Sun, Scale, Image, Folder, Award, Activity, Wrench, Layers, Plus, Trash2, Edit2, Download, Save, Check, CheckCircle2, Lock, FileSpreadsheet, FileText, Calculator, Settings2, ReceiptText, BarChart3, RefreshCw
};


function thaiBahtText(num: number): string {
  if (isNaN(num) || num === null || num === undefined) return "ศูนย์บาทถ้วน";
  num = Math.round(num * 100) / 100;
  const str = num.toString().split(".");
  const bahtStr = str[0];
  const satangStr = str[1];

  const THAI_NUMBERS = ["ศูนย์", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"];
  const THAI_POSITIONS = ["", "สิบ", "ร้อย", "พัน", "หมื่น", "แสน", "ล้าน"];

  function convertSection(numberStr: string): string {
    let result = "";
    const len = numberStr.length;
    for (let i = 0; i < len; i++) {
      const digit = parseInt(numberStr.charAt(i));
      if (digit !== 0) {
        if (i === len - 1 && digit === 1 && len > 1) {
          result += "เอ็ด";
        } else if (i === len - 2 && digit === 2) {
          result += "ยี่สิบ";
        } else if (i === len - 2 && digit === 1) {
          result += "สิบ";
        } else {
          result += THAI_NUMBERS[digit] + THAI_POSITIONS[len - 1 - i];
        }
      }
    }
    return result;
  }

  function convert(valStr: string): string {
    let result = "";
    const len = valStr.length;
    if (len > 6) {
      const millionPart = valStr.substring(0, len - 6);
      const remainingPart = valStr.substring(len - 6);
      result += convert(millionPart) + "ล้าน" + convertSection(remainingPart);
    } else {
      result += convertSection(valStr);
    }
    return result;
  }

  let text = "";
  if (parseInt(bahtStr) === 0) {
    text = "ศูนย์บาท";
  } else {
    text = convert(bahtStr) + "บาท";
  }

  if (!satangStr || parseInt(satangStr) === 0) {
    text += "ถ้วน";
  } else {
    let satStr = satangStr;
    if (satStr.length === 1) satStr += "0";
    text += convertSection(satStr) + "สตางค์";
  }
  return text;
}

function downloadCSV(headers: string[], rows: (string | number)[][], filename: string) {
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(val => {
      const valStr = val === null || val === undefined ? '' : String(val);
      if (valStr.includes(',') || valStr.includes('"') || valStr.includes('\n')) {
        return `"${valStr.replace(/"/g, '""')}"`;
      }
      return valStr;
    }).join(','))
  ].join('\n');

  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function playBeepSound() {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.12);
  } catch (e) {
    console.error('Audio beep failed', e);
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('boq-builder');
  const [darkMode, setDarkMode] = useState(false);

  // Stateful icons map
  const [templateIcons, setTemplateIcons] = useState<Record<string, string>>({
    'tpl-wardrobe-4d': 'Shirt',
    'tpl-walkin-closet': 'Shirt',
    'tpl-kitchen-counter': 'Utensils',
    'tpl-pantry': 'Utensils',
    'tpl-tv-console': 'Tv',
    'tpl-bookshelf': 'Tv',
    'tpl-reception-counter': 'ConciergeBell',
    'tpl-bathroom-cabinet': 'Bath',
    'tpl-vanity': 'Bath',
    'tpl-headboard-bed': 'Bed',
    'tpl-wine-bar': 'Wine',
    'tpl-display-cabinet': 'Tv',
    'tpl-study-table': 'Laptop',
    'tpl-office-desk': 'Laptop',
    'tpl-cashier-counter': 'ConciergeBell',
    'tpl-storage-cabinet': 'Tv',
    'tpl-shoe-cabinet': 'Shirt',
    'tpl-laundry-cabinet': 'Utensils',
    'tpl-hotel-furniture': 'Bed',
    'tpl-retail-furniture': 'ConciergeBell',
    'tpl-office-furniture': 'Laptop',
    'tpl-hospital-furniture': 'ConciergeBell',
    'tpl-custom-furniture': 'Hammer'
  });

  // Master Libraries State
  const [materials, setMaterials] = useState<Material[]>(mockMaterials);
  const [hardwareList, setHardwareList] = useState<Hardware[]>(mockHardware);
  const [formulas, setFormulas] = useState<FormulaConfig[]>(mockFormulas);
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [templates, setTemplates] = useState<FurnitureTemplate[]>(mockTemplates);

  // Template Library Tab Edit Modal States
  const [editingTplObj, setEditingTplObj] = useState<FurnitureTemplate | null>(null);
  const [newTplName, setNewTplName] = useState('');
  const [newTplCategory, setNewTplCategory] = useState('');
  const [newTplW, setNewTplW] = useState(0);
  const [newTplH, setNewTplH] = useState(0);
  const [newTplD, setNewTplD] = useState(0);
  const [newTplImg, setNewTplImg] = useState('');
  const [isEditingTplModalOpen, setIsEditingTplModalOpen] = useState(false);
  const [isCreatingNewTpl, setIsCreatingNewTpl] = useState(false);
  const [customizerSelectedTplId, setCustomizerSelectedTplId] = useState('tpl-wardrobe-4d');
  const [managerSelectedTplId, setManagerSelectedTplId] = useState('tpl-wardrobe-4d');
  const [editingTemplate, setEditingTemplate] = useState<FurnitureTemplate | null>(null);
  const [editingMainMaterial, setEditingMainMaterial] = useState<Material | null>(null);
  const [editingMainHardware, setEditingMainHardware] = useState<Hardware | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState('prj-001');

  // BOQ Wizard Config State
  const [wizardStep, setWizardStep] = useState(4); // Default to review page matching screenshot
  const [selectedTemplateId, setSelectedTemplateId] = useState('tpl-wardrobe-4d');
  const [selectedTemplateCategory, setSelectedTemplateCategory] = useState('ทั้งหมด');
  const [templateSearchQuery, setTemplateSearchQuery] = useState('');
  
  // Sizing inputs
  const [width, setWidth] = useState(3600);
  const [height, setHeight] = useState(2700);
  const [depth, setDepth] = useState(600);

  // Components Configuration inputs
  const [numDoors, setNumDoors] = useState(4);
  const [numDrawers, setNumDrawers] = useState(6);
  const [numShelves, setNumShelves] = useState(6);

  // Material & Hardware selections
  const [selectedMainMaterialId, setSelectedMainMaterialId] = useState('mat-hmr-16-oak');
  const [selectedBackMaterialId, setSelectedBackMaterialId] = useState('mat-hmr-6-backing');
  const [hardwareQuantities, setHardwareQuantities] = useState<Record<string, number>>({
    'hw-hinge-blum': 16,
    'hw-slide-blum-tandem': 6,
    'hw-handle-gold': 10,
    'hw-led-strip': 4
  });

  // Quotation factors
  const [discount, setDiscount] = useState(0);
  const [profitMargin, setProfitMargin] = useState(25);
  const [signatureName, setSignatureName] = useState('คุณปิยะพงษ์ ทรัพย์โสภณ');

  // Evaluated Outputs State
  const [panels, setPanels] = useState<PanelDetail[]>([]);
  const [boqItems, setBoqItems] = useState<BOQItem[]>([]);
  const [costBreakdown, setCostBreakdown] = useState<CostBreakdown | null>(null);
  const [optimizationSheets, setOptimizationSheets] = useState<OptimizationResult[]>([]);

  // Search filter inside BOQ table
  const [boqSearchQuery, setBoqSearchQuery] = useState('');
  const [boqItemTypeTab, setBoqItemTypeTab] = useState<'all' | 'material' | 'hardware' | 'labor' | 'service'>('all');

  // Command palette state
  const [showCommandPalette, setShowCommandPalette] = useState(false);

  // Projects Management states
  const [projectSearchQuery, setProjectSearchQuery] = useState('');
  const [projectStatusFilter, setProjectStatusFilter] = useState<'all' | 'draft' | 'sent' | 'approved'>('all');
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectCustomerName, setNewProjectCustomerName] = useState('');
  const [newProjectRoomName, setNewProjectRoomName] = useState('');
  const [newProjectStatus, setNewProjectStatus] = useState<'draft' | 'sent' | 'approved'>('draft');
  const [isEditingProjectHeading, setIsEditingProjectHeading] = useState(false);
  const [userRole, setUserRole] = useState<'admin' | 'designer' | 'production'>('admin');
  const [panelStatuses, setPanelStatuses] = useState<Record<string, 'pending' | 'cut' | 'banded' | 'assembled'>>({});
  const [isScanningPanel, setIsScanningPanel] = useState(false);
  const [selectedPanelId, setSelectedPanelId] = useState('');
  const [scanLog, setScanLog] = useState<{ id: string; name: string; status: string; time: string }[]>([]);

  // Customers Management states
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>('cust-001');
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [mapViewMode, setMapViewMode] = useState<'google' | 'estimator'>('google');
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [isCreatingCustomer, setIsCreatingCustomer] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');
  const [newCustCompany, setNewCustCompany] = useState('');

  // Quotations Management states
  const [quotations, setQuotations] = useState<Quotation[]>(mockQuotations);
  const [selectedQuotationId, setSelectedQuotationId] = useState<string | null>('qt-001');
  const [quotationSearchQuery, setQuotationSearchQuery] = useState('');
  const [quotationStatusFilter, setQuotationStatusFilter] = useState<'all' | 'draft' | 'sent' | 'approved' | 'rejected'>('all');
  const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);
  const [isCreatingQuotation, setIsCreatingQuotation] = useState(false);

  // Reports Management states
  const [reports, setReports] = useState<BusinessReport[]>(mockReports);
  const [selectedReportId, setSelectedReportId] = useState<string | null>('rep-001');
  const [reportSearchQuery, setReportSearchQuery] = useState('');
  const [reportCategoryFilter, setReportCategoryFilter] = useState<'all' | 'financial' | 'production' | 'inventory' | 'custom'>('all');
  const [editingReport, setEditingReport] = useState<BusinessReport | null>(null);
  const [isCreatingReport, setIsCreatingReport] = useState(false);

  // Mobile Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showMobile3DPreview, setShowMobile3DPreview] = useState(false);

  const lastLoadedProjectId = useRef<string | null>(null);

  // Manual BOQ Item Edit/Add State
  const [isEditingBOQItem, setIsEditingBOQItem] = useState(false);
  const [activeBOQItem, setActiveBOQItem] = useState<BOQItem | null>(null);

  // Load BOQ configurations when selectedProjectId changes
  useEffect(() => {
    if (!selectedProjectId) return;
    const proj = projects.find(p => p.id === selectedProjectId);
    if (proj) {
      if (proj.boqItems) {
        lastLoadedProjectId.current = proj.id;
      }
      setSelectedTemplateId(proj.templateId || 'tpl-wardrobe-4d');
      if (proj.width) setWidth(proj.width);
      if (proj.height) setHeight(proj.height);
      if (proj.depth) setDepth(proj.depth);
      if (proj.numDrawers !== undefined) setNumDrawers(proj.numDrawers);
      if (proj.numDoors !== undefined) setNumDoors(proj.numDoors);
      if (proj.numShelves !== undefined) setNumShelves(proj.numShelves);
      if (proj.mainMaterialId) setSelectedMainMaterialId(proj.mainMaterialId);
      if (proj.backMaterialId) setSelectedBackMaterialId(proj.backMaterialId);
      if (proj.hardwareQuantities) setHardwareQuantities(proj.hardwareQuantities);
      if (proj.profitMargin !== undefined) setProfitMargin(proj.profitMargin);
      if (proj.discount !== undefined) setDiscount(proj.discount);
      
      if (proj.boqItems) {
        setBoqItems(proj.boqItems);
      }
    }
  }, [selectedProjectId]);

  // Save current BOQ configurations back to the active project
  const handleSaveBOQToProject = () => {
    if (!selectedProjectId) {
      alert('กรุณาเลือกโครงการที่ต้องการเชื่อมโยงก่อนทำการบันทึก');
      return;
    }
    const updatedProjects = projects.map(p => {
      if (p.id === selectedProjectId) {
        const updated = {
          ...p,
          templateId: selectedTemplateId,
          width,
          height,
          depth,
          numDrawers,
          numDoors,
          numShelves,
          mainMaterialId: selectedMainMaterialId,
          backMaterialId: selectedBackMaterialId,
          hardwareQuantities,
          profitMargin,
          discount,
          boqItems
        };
        if (firebaseDb) {
          uploadToFirestore(firebaseDb, 'projects', p.id, updated)
            .catch(err => console.error('Firestore save project failed:', err));
        }
        return updated;
      }
      return p;
    });
    setProjects(updatedProjects);
    alert('บันทึกรายละเอียด BOQ ลงในโครงการเรียบร้อยแล้ว!');
  };

  // Manual CRUD Handlers for BOQ Items
  const handleDeleteBOQItem = (itemId: string) => {
    if (confirm('คุณต้องการลบรายการนี้ออกจาก BOQ ใช่หรือไม่?')) {
      setBoqItems(prev => prev.filter(item => item.id !== itemId));
    }
  };

  const handleSaveBOQItem = (item: BOQItem) => {
    setBoqItems(prev => {
      const exists = prev.some(i => i.id === item.id);
      if (exists) {
        return prev.map(i => i.id === item.id ? item : i);
      } else {
        return [...prev, item];
      }
    });
    setIsEditingBOQItem(false);
    setActiveBOQItem(null);
  };

  // Firebase State
  const [firebaseConfig, setFirebaseConfig] = useState<FirebaseConfig>(() => {
    try {
      const saved = localStorage.getItem('pp_home_boq_firebase_config');
      return saved ? JSON.parse(saved) : {
        apiKey: 'AIzaSyAqfECbFZsjAVlg02RH9G1obK7Ea3fVmwc',
        authDomain: 'pp-home-erp-web.firebaseapp.com',
        projectId: 'pp-home-erp-web',
        storageBucket: 'pp-home-erp-web.firebasestorage.app',
        messagingSenderId: '925913083922',
        appId: '1:925913083922:web:946ed57c4ddafdbc2ae8cb',
        measurementId: 'G-6B1JML0W5K'
      };
    } catch {
      return {
        apiKey: 'AIzaSyAqfECbFZsjAVlg02RH9G1obK7Ea3fVmwc',
        authDomain: 'pp-home-erp-web.firebaseapp.com',
        projectId: 'pp-home-erp-web',
        storageBucket: 'pp-home-erp-web.firebasestorage.app',
        messagingSenderId: '925913083922',
        appId: '1:925913083922:web:946ed57c4ddafdbc2ae8cb',
        measurementId: 'G-6B1JML0W5K'
      };
    }
  });

  const [localFirebaseConfig, setLocalFirebaseConfig] = useState<FirebaseConfig>({ ...firebaseConfig });

  useEffect(() => {
    setLocalFirebaseConfig(firebaseConfig);
  }, [firebaseConfig]);

  const [useFirebase, setUseFirebase] = useState<boolean>(() => {
    return localStorage.getItem('pp_home_boq_use_firebase') === 'true';
  });

  const [firebaseDb, setFirebaseDb] = useState<Firestore | null>(null);
  const [firebaseConnectionStatus, setFirebaseConnectionStatus] = useState<'disconnected' | 'testing' | 'connected' | 'error'>('disconnected');
  const [firebaseErrorMsg, setFirebaseErrorMsg] = useState('');

  useEffect(() => {
    localStorage.setItem('pp_home_boq_firebase_config', JSON.stringify(firebaseConfig));
  }, [firebaseConfig]);

  useEffect(() => {
    localStorage.setItem('pp_home_boq_use_firebase', String(useFirebase));
  }, [useFirebase]);

  // Handle Firebase initialization
  useEffect(() => {
    let active = true;
    if (useFirebase && firebaseConfig.apiKey && firebaseConfig.projectId) {
      setFirebaseConnectionStatus('testing');
      initializeFirebase(firebaseConfig)
        .then((db) => {
          if (active) {
            setFirebaseDb(db);
            setFirebaseConnectionStatus('connected');
            setFirebaseErrorMsg('');
          }
        })
        .catch((err: any) => {
          if (active) {
            console.error(err);
            setFirebaseDb(null);
            setFirebaseConnectionStatus('error');
            setFirebaseErrorMsg(err?.message || 'การเริ่มต้น Firebase ล้มเหลว');
          }
        });
    } else {
      setFirebaseDb(null);
      setFirebaseConnectionStatus('disconnected');
    }
    return () => {
      active = false;
    };
  }, [useFirebase, firebaseConfig]);

  // Sync initial data from Firestore when connection is established
  useEffect(() => {
    if (!firebaseDb) return;

    const syncInitialData = async () => {
      try {
        // 1. Sync Projects
        const dbProjects = await fetchFromFirestore(firebaseDb, 'projects');
        if (dbProjects.length > 0) {
          setProjects(dbProjects);
        } else {
          for (const prj of projects) {
            await uploadToFirestore(firebaseDb, 'projects', prj.id, prj);
          }
        }

        // 2. Sync Customers
        const dbCustomers = await fetchFromFirestore(firebaseDb, 'customers');
        if (dbCustomers.length > 0) {
          setCustomers(dbCustomers);
        } else {
          for (const cust of customers) {
            await uploadToFirestore(firebaseDb, 'customers', cust.id, cust);
          }
        }

        // 3. Sync Quotations
        const dbQuotations = await fetchFromFirestore(firebaseDb, 'quotations');
        if (dbQuotations.length > 0) {
          setQuotations(dbQuotations);
        } else {
          for (const qt of quotations) {
            await uploadToFirestore(firebaseDb, 'quotations', qt.id, qt);
          }
        }

        // 4. Sync Reports
        const dbReports = await fetchFromFirestore(firebaseDb, 'reports');
        if (dbReports.length > 0) {
          setReports(dbReports);
        } else {
          for (const rep of reports) {
            await uploadToFirestore(firebaseDb, 'reports', rep.id, rep);
          }
        }
      } catch (err) {
        console.error('Failed to sync initial data from Firestore:', err);
      }
    };

    syncInitialData();
  }, [firebaseDb]);

  // Theme Sync effect
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Recalculate BOQ Engine on dimensions or dependencies change
  useEffect(() => {
    const mainMat = materials.find(m => m.id === selectedMainMaterialId) || materials[0];
    const backMat = materials.find(m => m.id === selectedBackMaterialId) || materials[3];

    // 1. Generate individual panels
    const generatedPanels = generatePanels(
      width,
      height,
      depth,
      mainMat,
      backMat,
      { numDrawers, numDoors, numShelves }
    );
    setPanels(generatedPanels);

    // 2. Map current hardware quantities to list format
    const hardwareListWithQty = Object.entries(hardwareQuantities)
      .map(([id, qty]) => {
        const hw = hardwareList.find(h => h.id === id);
        return hw ? { hardware: hw, qty } : null;
      })
      .filter(Boolean) as { hardware: Hardware; qty: number }[];

    // Convert formula array to config dictionary
    const formulaDict: Record<string, string> = {};
    formulas.forEach(f => {
      formulaDict[f.id] = f.expression;
    });

    // 3. Compile BOQ & Costs
    const { boqItems: items, costBreakdown: breakdown } = calculateBOQ(
      generatedPanels,
      materials,
      hardwareListWithQty,
      formulaDict,
      profitMargin,
      discount
    );

    if (lastLoadedProjectId.current === selectedProjectId) {
      lastLoadedProjectId.current = null;
    } else {
      setBoqItems(items);
    }

    // 4. Run cutting layout sheet optimization
    const sheetsResult = optimizeSheets(generatedPanels, 1220, 2440);
    setOptimizationSheets(sheetsResult);

  }, [
    width, height, depth, 
    numDoors, numDrawers, numShelves, 
    selectedMainMaterialId, selectedBackMaterialId, 
    hardwareQuantities, formulas, 
    materials, hardwareList
  ]);

  // Default selectedPanelId when barcode scanner is opened
  useEffect(() => {
    if (isScanningPanel && optimizationSheets.length > 0) {
      const firstPanel = optimizationSheets[0]?.placedPanels[0];
      if (firstPanel) {
        setSelectedPanelId(firstPanel.id);
      }
    }
  }, [isScanningPanel, optimizationSheets]);

  // Recalculate Pricing Cost Breakdown whenever BOQ Items, Profit Margin, or Discount changes
  useEffect(() => {
    if (boqItems.length === 0) return;
    
    let materialCost = 0;
    let hardwareCost = 0;
    let laborCost = 0;
    let serviceCost = 0;
    
    boqItems.forEach(item => {
      if (item.type === 'material') materialCost += item.totalPrice;
      else if (item.type === 'hardware') hardwareCost += item.totalPrice;
      else if (item.type === 'labor') laborCost += item.totalPrice;
      else if (item.type === 'service') serviceCost += item.totalPrice;
    });

    const subTotal = materialCost + hardwareCost + laborCost + serviceCost;
    const profitAmount = (subTotal * profitMargin) / 100;
    const preVatTotal = subTotal + profitAmount - discount;
    const vatAmount = (preVatTotal * 7) / 100;
    const grandTotal = preVatTotal + vatAmount;

    setCostBreakdown({
      materialCost,
      hardwareCost,
      laborCost,
      machineCost: 0,
      installationCost: 0,
      transportationCost: 0,
      paintingCost: 0,
      overheadCost: 0,
      subTotal,
      profitMargin,
      profitAmount,
      vatRate: 7,
      vatAmount,
      discount,
      grandTotal
    });
  }, [boqItems, profitMargin, discount]);

  // Template select mapper
  const handleSelectTemplate = (tplId: string) => {
    const tpl = templates.find(t => t.id === tplId);
    if (!tpl) return;
    
    setSelectedTemplateId(tplId);
    setWidth(tpl.defaultWidth);
    setHeight(tpl.defaultHeight);
    setDepth(tpl.defaultDepth);
    
    if (tpl.materialIds && tpl.materialIds.length > 0) {
      setSelectedMainMaterialId(tpl.materialIds[0]);
      if (tpl.materialIds.length > 1) {
        setSelectedBackMaterialId(tpl.materialIds[1]);
      }
    }

    const defaultHwQty: Record<string, number> = {};
    tpl.hardwareIds.forEach(h => {
      defaultHwQty[h.hardwareId] = h.quantity;
    });
    setHardwareQuantities(defaultHwQty);
    
    // Set matching counts
    if (tplId === 'tpl-wardrobe-4d') {
      setNumDoors(4);
      setNumDrawers(6);
      setNumShelves(6);
    } else if (tplId === 'tpl-kitchen-counter') {
      setNumDoors(3);
      setNumDrawers(3);
      setNumShelves(2);
    } else {
      setNumDoors(2);
      setNumDrawers(2);
      setNumShelves(4);
    }
  };

  // AI parsed applicator
  const handleApplyAIParsedConfig = (config: any) => {
    if (config.templateId) setSelectedTemplateId(config.templateId);
    setWidth(config.width);
    setHeight(config.height);
    setDepth(config.depth);
    setNumDoors(config.numDoors);
    setNumDrawers(config.numDrawers);
    setNumShelves(config.numShelves);
    setSelectedMainMaterialId(config.mainMaterialId);
    setSelectedBackMaterialId(config.backMaterialId);

    const hwMap: Record<string, number> = {};
    config.hardwareOptions.forEach((h: any) => {
      hwMap[h.hardwareId] = h.quantity;
    });
    setHardwareQuantities(hwMap);
    
    // Redirect wizard to Step 4 (Review) to see the results
    setWizardStep(4);
  };

  // Selected Project context
  const currentProject = projects.find(p => p.id === selectedProjectId) || projects[0];

  // Filters for BOQ Item Table
  const filteredBOQItems = boqItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(boqSearchQuery.toLowerCase()) || 
                          item.materialName.toLowerCase().includes(boqSearchQuery.toLowerCase());
    const matchesType = boqItemTypeTab === 'all' || item.type === boqItemTypeTab;
    return matchesSearch && matchesType;
  });

  return (
    <div className="flex h-screen overflow-hidden bg-background dark:bg-background-dark font-sans text-slate-700 dark:text-slate-200">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setIsSidebarOpen(false); // Close sidebar on click on mobile
          // Auto-reset steps if navigating to BOQ builder
          if (tab === 'boq-builder') setWizardStep(4);
        }} 
        darkMode={darkMode} 
        setDarkMode={setDarkMode} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        userRole={userRole}
      />

      {/* Backdrop overlay for mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Global Header */}
        <Header 
          title={
            activeTab === 'boq-builder' ? 'BOQ Builder' :
            activeTab === 'dashboard' ? 'แดชบอร์ดสรุปยอด' :
            activeTab === 'projects' ? 'คลังโครงการ' :
            activeTab === 'customers' ? 'ทะเบียนลูกค้าบิ้วอิน' :
            activeTab === 'materials' ? 'คลังวัสดุแผ่นไม้' :
            activeTab === 'hardware' ? 'คลังอุปกรณ์ฟิตติ้ง' :
            activeTab === 'formulas' ? 'เครื่องมือผูกสูตรคำนวณ' :
            activeTab === 'quotations' ? 'ใบเสนอราคาและสัญญาจ้าง' :
            'การตั้งค่าระบบ'
          }
          onSearchClick={() => setShowCommandPalette(true)}
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        {/* Dynamic Inner Views */}
        <main className="flex-1 overflow-y-auto p-6 pb-24 lg:pb-6">
          
          {/* TABS: DASHBOARD VIEW */}
          {activeTab === 'dashboard' && (() => {
            // Dynamic Valuation Engine Helper
            const getProjectValuation = (p: Project) => {
              const tpl = templates.find(t => t.id === p.templateId) || templates[0];
              const mainMat = materials.find(m => m.id === p.mainMaterialId) || materials[0];
              const backMat = materials.find(m => m.id === p.backMaterialId) || materials[0];
              
              if (!tpl || !mainMat) return 0;

              const generatedPanels = generatePanels(
                p.width || tpl.defaultWidth,
                p.height || tpl.defaultHeight,
                p.depth || tpl.defaultDepth,
                mainMat,
                backMat,
                {
                  numDrawers: p.numDrawers || 4,
                  numDoors: p.numDoors || 4,
                  numShelves: p.numShelves || 6
                }
              );

              const hws = Object.entries(p.hardwareQuantities || {}).map(([hwId, qty]) => {
                const hwObj = hardwareList.find(h => h.id === hwId);
                return {
                  hardware: hwObj || hardwareList[0],
                  qty
                };
              }).filter(item => item.hardware !== undefined);

              const formulaDict: Record<string, string> = {};
              formulas.forEach(f => {
                formulaDict[f.id] = f.expression;
              });

              try {
                const result = calculateBOQ(
                  generatedPanels,
                  materials,
                  hws,
                  formulaDict,
                  p.profitMargin || 35,
                  p.discount || 0
                );
                return result.costBreakdown.grandTotal;
              } catch (err) {
                return 0;
              }
            };

            const activeProjectsCount = projects.length;
            const totalValuation = projects.reduce((sum, p) => sum + getProjectValuation(p), 0);

            return (
              <div className="space-y-6">
                {/* Welcome Premium Banner */}
                <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 dark:from-slate-950 dark:via-card-dark dark:to-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 relative overflow-hidden shadow-luxury">
                  {/* Decorative background glow */}
                  <div className="absolute right-0 top-0 -mt-10 -mr-10 w-48 h-48 rounded-full bg-accent/10 blur-3xl pointer-events-none" />
                  <div className="absolute left-1/3 bottom-0 -mb-10 w-32 h-32 rounded-full bg-blue-500/10 blur-2xl pointer-events-none" />
                  
                  <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="bg-accent/15 text-accent text-[10px] font-black px-2 py-0.5 rounded-full border border-accent/20 uppercase tracking-wider">
                          Luxury BOQ Pro
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-success animate-ping" />
                          ระบบเชื่อมต่อโรงงานปกติ
                        </span>
                      </div>
                      <h3 className="text-lg md:text-xl font-black text-white font-sans tracking-tight">
                        ยินดีต้อนรับกลับมา, <span className="text-accent">{userRole === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : userRole === 'designer' ? 'นักออกแบบ (Designer)' : 'ช่างฝ่ายผลิต (Production)'}</span>
                      </h3>
                      <p className="text-xs text-slate-400 max-w-2xl font-medium">
                        ติดตามความคืบหน้าการคำนวณถอดสูตร ประเมินงบประมาณ แผงตัดบอร์ดชิ้นงานไม้ HMR/Plywood และสรุปค่าใช้จ่ายทุกโครงการของท่านในที่เดียวอย่างมีประสิทธิภาพสูงสุด
                      </p>
                    </div>
                    
                    <div className="flex gap-2 w-full md:w-auto">
                      {userRole !== 'production' && (
                        <button
                          onClick={() => { setActiveTab('boq-builder'); setWizardStep(1); }}
                          className="bg-accent hover:bg-accent-dark text-slate-905 font-black text-xs px-4 py-2.5 rounded-xl shadow-luxury transition-all flex items-center gap-1.5 flex-1 md:flex-none justify-center"
                        >
                          <Plus className="h-4 w-4" /> สร้างใบ BOQ ใหม่
                        </button>
                      )}
                      <button
                        onClick={() => setShowCommandPalette(true)}
                        className="bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-slate-700/60 font-bold text-xs px-3.5 py-2.5 rounded-xl transition-all flex items-center gap-1.5 flex-1 md:flex-none justify-center"
                      >
                        <Search className="h-4 w-4" /> ค้นหาด่วน (Ctrl+K)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Top stats grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
                  {/* Card 1: Active Estimates */}
                  <div className="bg-white dark:bg-card-dark p-5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
                    <div className="absolute right-0 top-0 -mt-2 -mr-2 w-16 h-16 rounded-full bg-success/5 dark:bg-success/10 blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold uppercase tracking-wider block">โครงการประเมินราคา</span>
                        <h3 className="text-xl font-black text-slate-800 dark:text-white mt-1">
                          {activeProjectsCount} โครงการ
                        </h3>
                        <span className="text-[10px] text-success font-extrabold flex items-center gap-0.5 mt-1">
                          ↑ 12.5% เทียบกับเดือนก่อน
                        </span>
                      </div>
                      <div className="h-10 w-10 rounded-xl bg-success/10 border border-success/20 flex items-center justify-center text-success">
                        <FolderKanban className="h-5 w-5" />
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Total Valuation */}
                  <div className="bg-white dark:bg-card-dark p-5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
                    <div className="absolute right-0 top-0 -mt-2 -mr-2 w-16 h-16 rounded-full bg-accent/5 dark:bg-accent/10 blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold uppercase tracking-wider block">มูลค่าเสนอราคารวม</span>
                        {userRole === 'production' ? (
                           <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold mt-2.5">
                             <Lock className="h-3.5 w-3.5 text-slate-400" /> เฉพาะแอดมิน/ดีไซเนอร์
                           </div>
                        ) : (
                          <>
                            <h3 className="text-xl font-black text-accent mt-1">
                              {totalValuation.toLocaleString()} ฿
                            </h3>
                            <span className="text-[10px] text-success font-extrabold flex items-center gap-0.5 mt-1">
                              ↑ 8.2% ปิดการขายสะสม
                            </span>
                          </>
                        )}
                      </div>
                      <div className="h-10 w-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                        <CircleDollarSign className="h-5 w-5" />
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Board Yield */}
                  <div className="bg-white dark:bg-card-dark p-5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
                    <div className="absolute right-0 top-0 -mt-2 -mr-2 w-16 h-16 rounded-full bg-purple-500/5 dark:bg-purple-500/10 blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold uppercase tracking-wider block">พื้นที่ชิ้นงานตัดเฉลี่ย</span>
                        <h3 className="text-xl font-black text-slate-800 dark:text-white mt-1">
                          82.4% Yield
                        </h3>
                        <span className="text-[10px] text-purple-500 dark:text-purple-400 font-extrabold flex items-center gap-0.5 mt-1">
                          ประสิทธิภาพสูงสุดประหยัดเนื้อไม้
                        </span>
                      </div>
                      <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-500">
                        <Layers className="h-5 w-5" />
                      </div>
                    </div>
                  </div>

                  {/* Card 4: Max Board Thickness */}
                  <div className="bg-white dark:bg-card-dark p-5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
                    <div className="absolute right-0 top-0 -mt-2 -mr-2 w-16 h-16 rounded-full bg-danger/5 dark:bg-danger/10 blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold uppercase tracking-wider block">วัสดุหลักใช้งานหลัก</span>
                        <h3 className="text-xl font-black text-slate-800 dark:text-white mt-1">
                          16 มม. HMR
                        </h3>
                        <span className="text-[10px] text-warning font-extrabold flex items-center gap-0.5 mt-1">
                          สต็อกวัตถุดิบและคู่ค้าปกติ
                        </span>
                      </div>
                      <div className="h-10 w-10 rounded-xl bg-danger/10 border border-danger/20 flex items-center justify-center text-danger">
                        <HardHat className="h-5 w-5" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Projects Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Active Estimates Pipeline */}
                  <div className="lg:col-span-2 bg-white dark:bg-card-dark rounded-2xl border border-slate-200 dark:border-slate-800/80 p-6 shadow-sm space-y-4">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <h3 className="font-extrabold text-slate-800 dark:text-white text-sm">ดีลเสนอราคาและงานร่างผลิตล่าสุด</h3>
                        <p className="text-[10px] text-slate-400 font-bold">ควบคุมสถานะ ข้อมูลถอดประกอบบอร์ด และราคาคำนวณแยกตามแผ่นไม้</p>
                      </div>
                      {userRole !== 'production' && (
                        <button 
                          onClick={() => { setActiveTab('boq-builder'); setWizardStep(1); }}
                          className="flex items-center gap-1 text-xs text-accent font-bold hover:underline"
                        >
                          <Plus className="h-3.5 w-3.5" /> สร้างใบ BOQ ใหม่
                        </button>
                      )}
                    </div>
                    
                    <div className="space-y-3.5">
                      {projects.map(p => {
                        const valuation = getProjectValuation(p);
                        const templateName = templates.find(t => t.id === p.templateId)?.name || 'ตู้สั่งทำพิเศษ';
                        
                        return (
                          <div 
                            key={p.id} 
                            className="group relative bg-slate-50/50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-accent/40 dark:hover:border-accent/30 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded font-extrabold border dark:border-slate-700">
                                  {p.code}
                                </span>
                                <h4 className="font-extrabold text-xs text-slate-800 dark:text-white group-hover:text-accent transition-colors">
                                  {p.name}
                                </h4>
                              </div>
                              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold flex-wrap">
                                <span>ลูกค้า: <strong className="text-slate-655 dark:text-slate-300">{p.customerName}</strong></span>
                                <span>•</span>
                                <span>ห้อง: <strong className="text-slate-655 dark:text-slate-300">{p.roomName}</strong></span>
                                <span>•</span>
                                <span>สเปกตั้งต้น: <strong className="text-slate-500 dark:text-slate-400">{templateName}</strong></span>
                              </div>
                            </div>
                            
                            {/* Control action triggers */}
                            <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-2.5 md:pt-0 border-slate-100 dark:border-slate-800">
                              {/* Cost Valuation */}
                              {userRole !== 'production' && (
                                <div className="text-left md:text-right pr-2">
                                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">งบเสนอราคารวม</span>
                                  <span className="font-black text-slate-800 dark:text-accent font-sans text-xs">
                                    {valuation.toLocaleString()} ฿
                                  </span>
                                </div>
                              )}

                              <div className="flex items-center gap-1.5">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold border ${
                                  p.status === 'sent' 
                                    ? 'bg-success/15 text-success border-success/20' 
                                    : 'bg-warning/15 text-warning border-warning/20'
                                }`}>
                                  {p.status === 'sent' ? 'ส่งลูกค้าแล้ว' : 'แบบร่างระบบ'}
                                </span>
                                <button 
                                  onClick={() => {
                                    setSelectedProjectId(p.id);
                                    if (userRole === 'production') {
                                      setActiveTab('cutting-list');
                                    } else {
                                      setActiveTab('boq-builder');
                                      setWizardStep(4);
                                    }
                                  }}
                                  className="bg-slate-900 hover:bg-accent text-white hover:text-slate-905 dark:bg-slate-800 dark:hover:bg-slate-750 font-bold text-[10px] px-3.5 py-1.5 rounded-lg transition-all shadow-sm flex items-center gap-1"
                                >
                                  {userRole === 'production' ? 'ดูแผนผังช่าง' : 'แก้ไข BOQ'}
                                  <ArrowRight className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* AI Assistant Quick Estimator Panel */}
                  <AIEstimatorPanel 
                    materials={materials}
                    hardwareList={hardwareList}
                    onApplyParsedConfig={handleApplyAIParsedConfig}
                  />
                </div>
              </div>
            );
          })()}
          {/* TABS: CUTTING LIST OPTIMIZER VIEW */}
          {activeTab === 'cutting-list' && (
            <div className="space-y-6">
              {optimizationSheets.length === 0 ? (
                <div className="bg-white dark:bg-card-dark rounded-xl p-8 border border-slate-200 dark:border-slate-800 text-center">
                  <HelpCircle className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                  <h3 className="font-bold text-slate-700 dark:text-slate-300">ไม่มีข้อมูลการทำ Optimization</h3>
                  <p className="text-xs text-slate-400 mt-1">กรุณากำหนดขนาดตู้เสื้อผ้าและคำนวณ BOQ ก่อนเรียกดู Cutting List</p>
                </div>
              ) : (() => {
                const allPanels = optimizationSheets.flatMap(sheet => 
                  sheet.placedPanels.map(panel => ({
                    ...panel,
                    sheetId: sheet.sheetId,
                    materialName: sheet.materialName
                  }))
                );

                const getStatusText = (status?: string) => {
                  switch (status) {
                    case 'cut': return 'ตัดบอร์ดแล้ว';
                    case 'banded': return 'ติดขอบแล้ว';
                    case 'assembled': return 'ประกอบแล้ว';
                    default: return 'รอการตัดบอร์ด';
                  }
                };

                const getStatusColor = (status?: string) => {
                  switch (status) {
                    case 'cut': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
                    case 'banded': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
                    case 'assembled': return 'bg-success/20 text-success';
                    default: return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300';
                  }
                };

                const totalPanels = allPanels.length;
                const cutCount = allPanels.filter(p => panelStatuses[p.id] === 'cut' || panelStatuses[p.id] === 'banded' || panelStatuses[p.id] === 'assembled').length;
                const bandedCount = allPanels.filter(p => panelStatuses[p.id] === 'banded' || panelStatuses[p.id] === 'assembled').length;
                const assembledCount = allPanels.filter(p => panelStatuses[p.id] === 'assembled').length;
                const pendingCount = totalPanels - cutCount;

                return (
                  <>
                    {/* Header bar */}
                    <div className="bg-white dark:bg-card-dark rounded-xl p-5 border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <h3 className="font-extrabold text-slate-800 dark:text-white text-base">ระบบรายงานผลงานตัดและประกอบไม้ (Cutting & Assembly Tracker)</h3>
                        <p className="text-xs text-slate-400 mt-1">ติดตามชิ้นงานตัดไม้บอร์ดและจัดการสถานะการทำงานของฝ่ายช่างผลิตด้วยระบบบาร์โค้ด</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            const headers = ['ID ชิ้นงาน', 'ชื่อชิ้นงาน', 'ความกว้าง (มม.)', 'ความยาว/สูง (มม.)', 'แผ่นบอร์ดที่สังกัด', 'วัสดุแผ่นไม้', 'สถานะการผลิต'];
                            const rows = allPanels.map(p => [
                              p.id,
                              p.name,
                              p.w,
                              p.h,
                              `แผ่นไม้ที่ ${p.sheetId}`,
                              p.materialName,
                              getStatusText(panelStatuses[p.id])
                            ]);
                            downloadCSV(headers, rows, `CuttingList_${currentProject.code || 'Draft'}.csv`);
                          }}
                          className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-350 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5 text-success" /> ส่งออก CSV
                        </button>
                        <button
                          onClick={() => {
                            setIsScanningPanel(true);
                          }}
                          className="flex items-center gap-1.5 bg-accent hover:bg-accent-dark text-slate-900 px-4 py-2 rounded-xl text-xs font-black shadow-luxury transition-all"
                        >
                          <ScanLine className="h-4 w-4" /> สแกนบาร์โค้ด (จำลอง)
                        </button>
                      </div>
                    </div>

                    {/* Assembly Progress Board */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      <div className="bg-white dark:bg-card-dark p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
                        <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">จำนวนชิ้นงานรวม</div>
                        <div className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">{totalPanels} ชิ้น</div>
                      </div>
                      <div className="bg-white dark:bg-card-dark p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
                        <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">รอการตัดบอร์ด</div>
                        <div className="text-xl font-extrabold text-amber-500 mt-1">{pendingCount} ชิ้น</div>
                      </div>
                      <div className="bg-white dark:bg-card-dark p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
                        <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">ตัดบอร์ดสำเร็จ</div>
                        <div className="text-xl font-extrabold text-blue-500 mt-1">{cutCount} ชิ้น</div>
                      </div>
                      <div className="bg-white dark:bg-card-dark p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
                        <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">ปิดขอบ PVC สำเร็จ</div>
                        <div className="text-xl font-extrabold text-purple-500 mt-1">{bandedCount} ชิ้น</div>
                      </div>
                      <div className="bg-white dark:bg-card-dark p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
                        <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">ประกอบติดตั้งเสร็จ</div>
                        <div className="text-xl font-extrabold text-success mt-1">{assembledCount} ชิ้น</div>
                      </div>
                    </div>

                    {/* SVG Nesting Board Canvas */}
                    <SheetLayoutCanvas 
                      optimizationSheets={optimizationSheets}
                    />

                    {/* Cutting List and Assembly Status Table */}
                    <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm overflow-hidden font-sans">
                      <div className="p-4 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50">
                        <h4 className="font-extrabold text-slate-800 dark:text-white text-xs">รายการชิ้นส่วนบิลต์อินย่อยและการติดตามสถานะชิ้นงาน</h4>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-500 font-extrabold">
                              <th className="p-3">รหัสชิ้นงาน</th>
                              <th className="p-3">ชื่อชิ้นงาน</th>
                              <th className="p-3">แผ่นบอร์ดสังกัด</th>
                              <th className="p-3">วัสดุไม้หลัก</th>
                              <th className="p-3 text-right">ขนาด (มม.)</th>
                              <th className="p-3 text-center">ลายไม้แนวตั้ง</th>
                              <th className="p-3 text-center">สถานะการผลิต</th>
                              <th className="p-3 text-center">เปลี่ยนสถานะ</th>
                            </tr>
                          </thead>
                          <tbody>
                            {allPanels.map((panel) => {
                              const status = panelStatuses[panel.id] || 'pending';
                              return (
                                <tr 
                                  key={panel.id}
                                  className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-850 font-semibold text-slate-700 dark:text-slate-300 font-sans"
                                >
                                  <td className="p-3 font-mono font-bold text-slate-400 dark:text-slate-600">{panel.id}</td>
                                  <td className="p-3 font-bold text-slate-800 dark:text-white">{panel.name}</td>
                                  <td className="p-3">แผ่นไม้ที่ {panel.sheetId}</td>
                                  <td className="p-3 text-slate-450">{panel.materialName}</td>
                                  <td className="p-3 text-right font-mono font-bold">{panel.w} x {panel.h}</td>
                                  <td className="p-3 text-center">
                                    {panel.rotated ? (
                                      <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-amber-500 font-bold">หมุนแนว</span>
                                    ) : (
                                      <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 font-bold">ลายตรง</span>
                                    )}
                                  </td>
                                  <td className="p-3 text-center">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-wide ${getStatusColor(status)}`}>
                                      {getStatusText(status)}
                                    </span>
                                  </td>
                                  <td className="p-3 text-center">
                                    <div className="flex items-center justify-center gap-1">
                                      <button 
                                        onClick={() => {
                                          setPanelStatuses(prev => ({ ...prev, [panel.id]: 'pending' }));
                                        }}
                                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-all ${status === 'pending' ? 'bg-amber-500 border-amber-600 text-white' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-750 text-slate-450 hover:bg-slate-100'}`}
                                      >
                                        รอ
                                      </button>
                                      <button 
                                        onClick={() => {
                                          setPanelStatuses(prev => ({ ...prev, [panel.id]: 'cut' }));
                                        }}
                                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-all ${status === 'cut' ? 'bg-blue-500 border-blue-600 text-white' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-750 text-slate-455 hover:bg-slate-100'}`}
                                      >
                                        ตัด
                                      </button>
                                      <button 
                                        onClick={() => {
                                          setPanelStatuses(prev => ({ ...prev, [panel.id]: 'banded' }));
                                        }}
                                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-all ${status === 'banded' ? 'bg-purple-500 border-purple-650 text-white' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-750 text-slate-455 hover:bg-slate-100'}`}
                                      >
                                        ขอบ
                                      </button>
                                      <button 
                                        onClick={() => {
                                          setPanelStatuses(prev => ({ ...prev, [panel.id]: 'assembled' }));
                                        }}
                                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-all ${status === 'assembled' ? 'bg-success border-success text-slate-900' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-750 text-slate-455 hover:bg-slate-100'}`}
                                      >
                                        ประกอบ
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* TABS: PROJECTS VIEW */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              
              {/* Header section */}
              <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 dark:from-slate-950 dark:via-card-dark dark:to-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 relative overflow-hidden shadow-luxury flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-left text-white">
                <div className="absolute right-0 top-0 -mt-10 -mr-10 w-32 h-32 rounded-full bg-accent/5 blur-2xl pointer-events-none" />
                <div className="space-y-1 relative z-10">
                  <h3 className="font-extrabold text-base tracking-tight text-white flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                    ระบบจัดการโครงการ (Projects Management)
                  </h3>
                  <p className="text-xs text-slate-350 font-medium">
                    ค้นหา ตรวจสอบข้อมูลร่าง และสร้างโครงการประเมินราคาบิ้วอินของ PP HOME ทั้งหมดอย่างเป็นระบบ
                  </p>
                </div>
                <button 
                  onClick={() => {
                    setEditingProject(null);
                    setNewProjectName('');
                    setNewProjectCustomerName('');
                    setNewProjectRoomName('');
                    setNewProjectStatus('draft');
                    setIsCreatingProject(true);
                  }}
                  className="relative z-10 flex items-center gap-1.5 bg-accent hover:bg-accent-dark text-slate-950 px-4.5 py-2.5 rounded-xl text-xs font-black shadow-luxury transition-all w-full md:w-auto justify-center"
                >
                  <Plus className="h-4 w-4" /> สร้างโครงการใหม่
                </button>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-card-dark p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">โครงการทั้งหมด</span>
                      <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1">{projects.length} โครงการ</h3>
                    </div>
                    <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-400">
                      <FolderKanban className="h-5 w-5" />
                    </div>
                  </div>
                </div>
                <div className="bg-white dark:bg-card-dark p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">แบบร่าง (Draft)</span>
                      <h3 className="text-2xl font-black text-warning mt-1">
                        {projects.filter(p => p.status === 'draft').length} โครงการ
                      </h3>
                    </div>
                    <div className="p-2 bg-warning/10 rounded-lg text-warning">
                      <FileText className="h-5 w-5" />
                    </div>
                  </div>
                </div>
                <div className="bg-white dark:bg-card-dark p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">ส่งเสนอราคาแล้ว</span>
                      <h3 className="text-2xl font-black text-info mt-1">
                        {projects.filter(p => p.status === 'sent').length} โครงการ
                      </h3>
                    </div>
                    <div className="p-2 bg-info/10 rounded-lg text-info">
                      <Download className="h-5 w-5" />
                    </div>
                  </div>
                </div>
                <div className="bg-white dark:bg-card-dark p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">อนุมัติผลิตแล้ว</span>
                      <h3 className="text-2xl font-black text-success mt-1">
                        {projects.filter(p => p.status === 'approved').length} โครงการ
                      </h3>
                    </div>
                    <div className="p-2 bg-success/10 rounded-lg text-success">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Add / Edit Project (Inline) */}
              {(isCreatingProject || editingProject) && (
                <div className="bg-gradient-to-br from-white to-slate-50/50 dark:from-card-dark dark:to-slate-900/50 rounded-xl border border-accent/20 p-6 shadow-luxury space-y-4">
                  <h4 className="font-extrabold text-slate-800 dark:text-white text-sm flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-accent" />
                    {isCreatingProject ? 'สร้างโครงการประเมินราคาบิ้วอินใหม่' : `แก้ไขข้อมูลโครงการ: ${editingProject?.code}`}
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">ชื่อโครงการ</label>
                      <input 
                        type="text"
                        placeholder="เช่น Condo Modern Room 101"
                        value={isCreatingProject ? newProjectName : editingProject?.name || ''}
                        onChange={(e) => {
                          if (isCreatingProject) {
                            setNewProjectName(e.target.value);
                          } else if (editingProject) {
                            setEditingProject({ ...editingProject, name: e.target.value });
                          }
                        }}
                        className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-850 dark:text-white focus:ring-1 focus:ring-accent"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">ชื่อลูกค้า</label>
                      <input 
                        type="text"
                        placeholder="ชื่อ-นามสกุล ลูกค้า"
                        value={isCreatingProject ? newProjectCustomerName : editingProject?.customerName || ''}
                        onChange={(e) => {
                          if (isCreatingProject) {
                            setNewProjectCustomerName(e.target.value);
                          } else if (editingProject) {
                            setEditingProject({ ...editingProject, customerName: e.target.value });
                          }
                        }}
                        className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-850 dark:text-white focus:ring-1 focus:ring-accent"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">ห้อง / ตำแหน่งติดตั้ง</label>
                      <input 
                        type="text"
                        placeholder="เช่น ห้องนอนใหญ่ (Master Bedroom)"
                        value={isCreatingProject ? newProjectRoomName : editingProject?.roomName || ''}
                        onChange={(e) => {
                          if (isCreatingProject) {
                            setNewProjectRoomName(e.target.value);
                          } else if (editingProject) {
                            setEditingProject({ ...editingProject, roomName: e.target.value });
                          }
                        }}
                        className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-850 dark:text-white focus:ring-1 focus:ring-accent"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">สถานะโครงการ</label>
                      <select 
                        value={isCreatingProject ? newProjectStatus : editingProject?.status || 'draft'}
                        onChange={(e) => {
                          const val = e.target.value as 'draft' | 'sent' | 'approved';
                          if (isCreatingProject) {
                            setNewProjectStatus(val);
                          } else if (editingProject) {
                            setEditingProject({ ...editingProject, status: val });
                          }
                        }}
                        className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-850 dark:text-white focus:ring-1 focus:ring-accent"
                      >
                        <option value="draft">แบบร่าง (Draft)</option>
                        <option value="sent">ส่งเสนอราคาแล้ว (Sent)</option>
                        <option value="approved">อนุมัติผลิตแล้ว (Approved)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      onClick={() => {
                        setIsCreatingProject(false);
                        setEditingProject(null);
                      }}
                      className="px-4 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold transition-all"
                    >
                      ยกเลิก
                    </button>
                    <button
                      onClick={() => {
                        if (isCreatingProject) {
                          if (!newProjectName || !newProjectCustomerName) {
                            alert('กรุณากรอกชื่อโครงการและชื่อลูกค้าให้ครบถ้วน');
                            return;
                          }
                          const newId = `prj-${Date.now()}`;
                          const randCodeNum = Math.floor(1000 + Math.random() * 9000);
                          const newCode = `BOQ-2026-${randCodeNum}`;
                          const newPrj: Project = {
                            id: newId,
                            code: newCode,
                            name: newProjectName,
                            customerName: newProjectCustomerName,
                            roomName: newProjectRoomName || 'ห้องบิ้วอินทั่วไป',
                            status: newProjectStatus,
                            createdAt: new Date().toISOString()
                          };
                          setProjects([newPrj, ...projects]);
                          if (firebaseDb) {
                            uploadToFirestore(firebaseDb, 'projects', newPrj.id, newPrj)
                              .catch(err => console.error('Firestore save failed:', err));
                          }
                          setIsCreatingProject(false);
                          setSelectedProjectId(newId);
                          alert('สร้างโครงการสำเร็จ ระบบเลือกโครงการนี้ให้คุณโดยอัตโนมัติ');
                        } else if (editingProject) {
                          if (!editingProject.name || !editingProject.customerName) {
                            alert('กรุณากรอกชื่อโครงการและชื่อลูกค้าให้ครบถ้วน');
                            return;
                          }
                          setProjects(projects.map(p => p.id === editingProject.id ? editingProject : p));
                          if (firebaseDb) {
                            uploadToFirestore(firebaseDb, 'projects', editingProject.id, editingProject)
                              .catch(err => console.error('Firestore edit failed:', err));
                          }
                          setEditingProject(null);
                          alert('บันทึกข้อมูลโครงการเรียบร้อย');
                        }
                      }}
                      className="px-4 py-2 bg-accent hover:bg-accent-dark text-slate-900 rounded-lg text-xs font-black shadow-luxury transition-all"
                    >
                      {isCreatingProject ? 'ยืนยันสร้างโครงการ' : 'บันทึกการเปลี่ยนแปลง'}
                    </button>
                  </div>
                </div>
              )}

              {/* Filter controls and Search */}
              <div className="bg-white dark:bg-card-dark rounded-xl p-5 border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-1.5 flex-wrap w-full md:w-auto">
                  {(['all', 'draft', 'sent', 'approved'] as const).map((filter) => {
                    const label = filter === 'all' ? 'ทั้งหมด' : 
                                  filter === 'draft' ? 'แบบร่าง' : 
                                  filter === 'sent' ? 'ส่งเสนอราคาแล้ว' : 'อนุมัติผลิตแล้ว';
                    const isActive = projectStatusFilter === filter;
                    return (
                      <button
                        key={filter}
                        onClick={() => setProjectStatusFilter(filter)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          isActive
                            ? 'bg-accent/15 text-accent border border-accent/30'
                            : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div className="w-full md:w-72 relative">
                  <input
                    type="text"
                    value={projectSearchQuery}
                    onChange={(e) => setProjectSearchQuery(e.target.value)}
                    placeholder="ค้นหาโครงการ ลูกค้า หรือรหัส..."
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none dark:text-white"
                  />
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                </div>
              </div>

              {/* Projects Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects
                  .filter((p) => {
                    const matchesFilter = projectStatusFilter === 'all' || p.status === projectStatusFilter;
                    const matchesSearch = 
                      p.name.toLowerCase().includes(projectSearchQuery.toLowerCase()) ||
                      p.customerName.toLowerCase().includes(projectSearchQuery.toLowerCase()) ||
                      p.code.toLowerCase().includes(projectSearchQuery.toLowerCase());
                    return matchesFilter && matchesSearch;
                  })
                  .map((project) => {
                    const isSelected = selectedProjectId === project.id;
                    return (
                      <div
                        key={project.id}
                        className={`bg-white dark:bg-card-dark rounded-xl border transition-all duration-200 flex flex-col justify-between overflow-hidden group shadow-sm hover:shadow-luxury ${
                          isSelected 
                            ? 'border-accent ring-1 ring-accent/30' 
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        {/* Upper Section */}
                        <div className="p-5 space-y-3.5">
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-mono text-slate-400 font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                              {project.code}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                              project.status === 'approved' 
                                ? 'bg-success/20 text-success' 
                                : project.status === 'sent'
                                  ? 'bg-info/20 text-info'
                                  : 'bg-warning/20 text-warning'
                            }`}>
                              {project.status === 'approved' ? 'อนุมัติผลิตแล้ว' : 
                               project.status === 'sent' ? 'ส่งเสนอราคาแล้ว' : 'แบบร่าง'}
                            </span>
                          </div>

                          <div>
                            <h4 className="font-extrabold text-sm text-slate-850 dark:text-white line-clamp-1 group-hover:text-accent transition-colors">
                              {project.name}
                            </h4>
                            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400 font-semibold">
                              <Users className="h-3 w-3" />
                              <span>ลูกค้า: {project.customerName}</span>
                            </div>
                            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400">
                              <MapPin className="h-3 w-3" />
                              <span>ห้อง: {project.roomName}</span>
                            </div>
                          </div>

                          <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-between items-center text-[10px] text-slate-400 font-medium">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              สร้างเมื่อ {new Date(project.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                            {isSelected && (
                              <span className="text-accent font-bold">กำลังใช้งานอยู่</span>
                            )}
                          </div>
                        </div>

                        {/* Lower Section Action Buttons */}
                        <div className="px-5 py-3.5 bg-slate-50/50 dark:bg-slate-900/30 border-t border-slate-100 dark:border-slate-850 flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedProjectId(project.id);
                              setActiveTab('boq-builder');
                              setWizardStep(4);
                            }}
                            className="flex-1 flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white dark:text-slate-200 py-2 rounded-lg text-xs font-bold transition-all shadow-sm"
                          >
                            <FolderKanban className="h-3.5 w-3.5 text-accent" />
                            เปิดทำ BOQ
                          </button>
                          
                          <button
                            onClick={() => {
                              setEditingProject(project);
                              setIsCreatingProject(false);
                            }}
                            className="p-2 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-all"
                            title="แก้ไขข้อมูลโครงการ"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>

                          <button
                            onClick={() => {
                              if (confirm(`คุณแน่ใจหรือไม่ที่จะลบโครงการ "${project.name}"? การดำเนินการนี้จะลบข้อมูลประเมินทั้งหมด`)) {
                                const newPrjs = projects.filter(p => p.id !== project.id);
                                setProjects(newPrjs);
                                if (firebaseDb) {
                                  deleteFromFirestore(firebaseDb, 'projects', project.id)
                                    .catch(err => console.error('Firestore delete failed:', err));
                                }
                                if (selectedProjectId === project.id && newPrjs.length > 0) {
                                  setSelectedProjectId(newPrjs[0].id);
                                }
                                alert('ลบโครงการเรียบร้อยแล้ว');
                              }
                            }}
                            className="p-2 border border-red-200 dark:border-red-900/40 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-all"
                            title="ลบโครงการ"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* TABS: CUSTOMERS VIEW */}
          {activeTab === 'customers' && (() => {
            const activeCustomer = customers.find(c => c.id === selectedCustomerId) || customers[0];
            
            const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
              if (!activeCustomer) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
              const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
              
              // Map center (50, 50) is PP HOME HQ (13.7563, 100.5018)
              const lat = parseFloat((13.7563 - (y - 50) * 0.0035).toFixed(4));
              const lng = parseFloat((100.5018 + (x - 50) * 0.0035).toFixed(4));
              
              // Straight line distance (center is 50,50), scale roughly 0.6 km per percent unit
              const dist = parseFloat((Math.sqrt(Math.pow(x - 50, 2) + Math.pow(y - 50, 2)) * 0.6).toFixed(1));
              
              const updatedCust = {
                ...activeCustomer,
                mapX: x,
                mapY: y,
                latitude: lat,
                longitude: lng,
                shippingDistance: dist
              };
              
              setCustomers(customers.map(c => c.id === activeCustomer.id ? updatedCust : c));
              if (firebaseDb) {
                uploadToFirestore(firebaseDb, 'customers', activeCustomer.id, updatedCust)
                  .catch(err => console.error('Firestore customer map update failed:', err));
              }
            };

            const handleCopyText = (text: string, label: string) => {
              navigator.clipboard.writeText(text);
              alert(`คัดลอก ${label} เรียบร้อยแล้ว: ${text}`);
            };

            return (
              <div className="space-y-6">
                
                {/* Header section */}
                <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 dark:from-slate-950 dark:via-card-dark dark:to-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 relative overflow-hidden shadow-luxury flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-left text-white">
                  <div className="absolute right-0 top-0 -mt-10 -mr-10 w-32 h-32 rounded-full bg-accent/5 blur-2xl pointer-events-none" />
                  <div className="space-y-1 relative z-10">
                    <h3 className="font-extrabold text-base tracking-tight text-white flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                      ฐานข้อมูลลูกค้า & พิกัดจัดส่ง (Customer Directory & Delivery Maps)
                    </h3>
                    <p className="text-xs text-slate-350 font-medium">
                      ระบบ CRM จัดการประวัติลูกค้า ที่อยู่พิกัดจัดส่งหน้างาน และวิเคราะห์ระยะขนส่งเพื่อประเมินงบประมาณการติดตั้งบิ้วอิน
                    </p>
                  </div>
                  <button 
                    onClick={() => {
                      setEditingCustomer(null);
                      setNewCustName('');
                      setNewCustPhone('');
                      setNewCustEmail('');
                      setNewCustAddress('');
                      setNewCustCompany('');
                      setIsCreatingCustomer(true);
                    }}
                    className="relative z-10 flex items-center gap-1.5 bg-accent hover:bg-accent-dark text-slate-950 px-4.5 py-2.5 rounded-xl text-xs font-black shadow-luxury transition-all w-full md:w-auto justify-center"
                  >
                    <Plus className="h-4 w-4" /> ลงทะเบียนลูกค้าใหม่
                  </button>
                </div>

                {/* Stats Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white dark:bg-card-dark p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">ลูกค้าทั้งหมด</span>
                        <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1">{customers.length} ท่าน</h3>
                      </div>
                      <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-400">
                        <Users className="h-5 w-5" />
                      </div>
                    </div>
                  </div>
                  <div className="bg-white dark:bg-card-dark p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">ลูกค้าที่มีความเคลื่อนไหว</span>
                        <h3 className="text-2xl font-black text-success mt-1">
                          {customers.filter(c => c.status === 'active').length} ท่าน
                        </h3>
                      </div>
                      <div className="p-2 bg-success/10 rounded-lg text-success">
                        <CheckCircle2 className="h-5 w-5" />
                      </div>
                    </div>
                  </div>
                  <div className="bg-white dark:bg-card-dark p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">มูลค่าปิดสัญญารวม</span>
                        <h3 className="text-2xl font-black text-accent mt-1">
                          {customers.reduce((acc, curr) => acc + curr.totalSpent, 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿
                        </h3>
                      </div>
                      <div className="p-2 bg-accent/10 rounded-lg text-accent-dark">
                        <CircleDollarSign className="h-5 w-5" />
                      </div>
                    </div>
                  </div>
                  <div className="bg-white dark:bg-card-dark p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">จำนวนโครงการสะสม</span>
                        <h3 className="text-2xl font-black text-info mt-1">
                          {customers.reduce((acc, curr) => acc + curr.projectCount, 0)} โครงการ
                        </h3>
                      </div>
                      <div className="p-2 bg-info/10 rounded-lg text-info">
                        <FolderKanban className="h-5 w-5" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Add / Edit Customer (Inline) */}
                {(isCreatingCustomer || editingCustomer) && (
                  <div className="bg-gradient-to-br from-white to-slate-50/50 dark:from-card-dark dark:to-slate-900/50 rounded-xl border border-accent/20 p-6 shadow-luxury space-y-4">
                    <h4 className="font-extrabold text-slate-800 dark:text-white text-sm flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-accent" />
                      {isCreatingCustomer ? 'ลงทะเบียนข้อมูลลูกค้าใหม่' : `แก้ไขข้อมูลลูกค้า: ${editingCustomer?.name}`}
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">ชื่อ-นามสกุลลูกค้า</label>
                        <input 
                          type="text"
                          placeholder="เช่น คุณสมชาย ดีงาม"
                          value={isCreatingCustomer ? newCustName : editingCustomer?.name || ''}
                          onChange={(e) => {
                            if (isCreatingCustomer) {
                              setNewCustName(e.target.value);
                            } else if (editingCustomer) {
                              setEditingCustomer({ ...editingCustomer, name: e.target.value });
                            }
                          }}
                          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-850 dark:text-white focus:ring-1 focus:ring-accent"
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">เบอร์โทรศัพท์</label>
                        <input 
                          type="text"
                          placeholder="เช่น 081-XXX-XXXX"
                          value={isCreatingCustomer ? newCustPhone : editingCustomer?.phone || ''}
                          onChange={(e) => {
                            if (isCreatingCustomer) {
                              setNewCustPhone(e.target.value);
                            } else if (editingCustomer) {
                              setEditingCustomer({ ...editingCustomer, phone: e.target.value });
                            }
                          }}
                          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-850 dark:text-white focus:ring-1 focus:ring-accent"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">อีเมล</label>
                        <input 
                          type="email"
                          placeholder="เช่น customer@domain.com"
                          value={isCreatingCustomer ? newCustEmail : editingCustomer?.email || ''}
                          onChange={(e) => {
                            if (isCreatingCustomer) {
                              setNewCustEmail(e.target.value);
                            } else if (editingCustomer) {
                              setEditingCustomer({ ...editingCustomer, email: e.target.value });
                            }
                          }}
                          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-850 dark:text-white focus:ring-1 focus:ring-accent"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">บริษัท / หน่วยงาน (ถ้ามี)</label>
                        <input 
                          type="text"
                          placeholder="เช่น บจก. พีพี เอสเตท"
                          value={isCreatingCustomer ? newCustCompany : editingCustomer?.company || ''}
                          onChange={(e) => {
                            if (isCreatingCustomer) {
                              setNewCustCompany(e.target.value);
                            } else if (editingCustomer) {
                              setEditingCustomer({ ...editingCustomer, company: e.target.value });
                            }
                          }}
                          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-850 dark:text-white focus:ring-1 focus:ring-accent"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">สถานะผู้ใช้</label>
                        <select 
                          value={isCreatingCustomer ? 'active' : editingCustomer?.status || 'active'}
                          onChange={(e) => {
                            const val = e.target.value as 'active' | 'inactive';
                            if (editingCustomer) {
                              setEditingCustomer({ ...editingCustomer, status: val });
                            }
                          }}
                          disabled={isCreatingCustomer}
                          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-850 dark:text-white focus:ring-1 focus:ring-accent disabled:opacity-55"
                        >
                          <option value="active">Active (มีโครงการ/ปกติ)</option>
                          <option value="inactive">Inactive (ไม่มีการเคลื่อนไหว)</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">ที่อยู่ในการจัดส่งไม้และติดตั้งงาน</label>
                      <textarea 
                        placeholder="กรอกบ้านเลขที่ ซอย ถนน แขวง เขต จังหวัด รหัสไปรษณีย์..."
                        value={isCreatingCustomer ? newCustAddress : editingCustomer?.address || ''}
                        onChange={(e) => {
                          if (isCreatingCustomer) {
                            setNewCustAddress(e.target.value);
                          } else if (editingCustomer) {
                            setEditingCustomer({ ...editingCustomer, address: e.target.value });
                          }
                        }}
                        rows={2}
                        className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-850 dark:text-white focus:ring-1 focus:ring-accent"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        onClick={() => {
                          setIsCreatingCustomer(false);
                          setEditingCustomer(null);
                        }}
                        className="px-4 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold transition-all"
                      >
                        ยกเลิก
                      </button>
                      <button
                        onClick={() => {
                          if (isCreatingCustomer) {
                            if (!newCustName || !newCustPhone) {
                              alert('กรุณากรอกชื่อและเบอร์โทรศัพท์ลูกค้า');
                              return;
                            }
                            // Randomize initial coordinates within map boundary
                            const rx = Math.round(20 + Math.random() * 60);
                            const ry = Math.round(20 + Math.random() * 60);
                            const lat = parseFloat((13.7563 - (ry - 50) * 0.0035).toFixed(4));
                            const lng = parseFloat((100.5018 + (rx - 50) * 0.0035).toFixed(4));
                            const dist = parseFloat((Math.sqrt(Math.pow(rx - 50, 2) + Math.pow(ry - 50, 2)) * 0.6).toFixed(1));

                            const newCust: Customer = {
                              id: `cust-${Date.now()}`,
                              name: newCustName,
                              phone: newCustPhone,
                              email: newCustEmail || '-',
                              address: newCustAddress || '-',
                              company: newCustCompany || undefined,
                              projectCount: 0,
                              totalSpent: 0,
                              status: 'active',
                              createdAt: new Date().toISOString(),
                              mapX: rx,
                              mapY: ry,
                              latitude: lat,
                              longitude: lng,
                              shippingDistance: dist
                            };
                            setCustomers([newCust, ...customers]);
                            if (firebaseDb) {
                              uploadToFirestore(firebaseDb, 'customers', newCust.id, newCust)
                                .catch(err => console.error('Firestore save customer failed:', err));
                            }
                            setSelectedCustomerId(newCust.id);
                            setIsCreatingCustomer(false);
                            alert('ลงทะเบียนลูกค้าใหม่สำเร็จเรียบร้อย');
                          } else if (editingCustomer) {
                            if (!editingCustomer.name || !editingCustomer.phone) {
                              alert('กรุณากรอกชื่อและเบอร์โทรศัพท์ลูกค้า');
                              return;
                            }
                            setCustomers(customers.map(c => c.id === editingCustomer.id ? editingCustomer : c));
                            if (firebaseDb) {
                              uploadToFirestore(firebaseDb, 'customers', editingCustomer.id, editingCustomer)
                                .catch(err => console.error('Firestore edit customer failed:', err));
                            }
                            setEditingCustomer(null);
                            alert('บันทึกประวัติการแก้ไขสำเร็จ');
                          }
                        }}
                        className="px-4 py-2 bg-accent hover:bg-accent-dark text-slate-900 rounded-lg text-xs font-black shadow-luxury transition-all"
                      >
                        {isCreatingCustomer ? 'ลงทะเบียนลูกค้า' : 'บันทึกประวัติ'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Split CRM Directory Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* LEFT PANE: Customer Compact Search List (1/3 Width) */}
                  <div className="space-y-4">
                    <div className="bg-white dark:bg-card-dark rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">ค้นหารายชื่อ</span>
                      <div className="relative">
                        <input
                          type="text"
                          value={customerSearchQuery}
                          onChange={(e) => setCustomerSearchQuery(e.target.value)}
                          placeholder="ชื่อ เบอร์ หรือคีย์เวิร์ด..."
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none dark:text-white"
                        />
                        <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      </div>
                    </div>

                    {/* Customers Compact Cards List */}
                    <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                      {customers
                        .filter((c) => {
                          const query = customerSearchQuery.toLowerCase();
                          return (
                            c.name.toLowerCase().includes(query) ||
                            c.phone.toLowerCase().includes(query) ||
                            c.email.toLowerCase().includes(query) ||
                            c.address.toLowerCase().includes(query) ||
                            (c.company && c.company.toLowerCase().includes(query))
                          );
                        })
                        .map((cust) => {
                          const isSelected = activeCustomer?.id === cust.id;
                          const initials = cust.name.replace('คุณ', '').trim().charAt(0) || 'C';
                          return (
                            <button
                              key={cust.id}
                              onClick={() => setSelectedCustomerId(cust.id)}
                              className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 flex items-center justify-between gap-3 ${
                                isSelected 
                                  ? 'bg-accent/10 border-accent shadow-luxury ring-1 ring-accent/20' 
                                  : 'bg-white dark:bg-card-dark border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm'
                              }`}
                            >
                              <div className="flex items-center gap-3 overflow-hidden">
                                <div className={`h-8 w-8 rounded-full flex items-center justify-center font-black text-xs shadow-sm flex-shrink-0 ${
                                  isSelected 
                                    ? 'bg-accent text-primary' 
                                    : 'bg-slate-100 dark:bg-slate-850 text-slate-600 dark:text-slate-300'
                                }`}>
                                  {initials}
                                </div>
                                <div className="overflow-hidden">
                                  <h4 className={`text-xs font-bold truncate ${isSelected ? 'text-slate-900 dark:text-white font-extrabold' : 'text-slate-700 dark:text-slate-300'}`}>
                                    {cust.name}
                                  </h4>
                                  <span className="text-[10px] text-slate-400 block truncate font-medium mt-0.5">{cust.phone} | {cust.company || 'บุคคลธรรมดา'}</span>
                                </div>
                              </div>
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${
                                cust.status === 'active' 
                                  ? 'bg-success/15 text-success' 
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                              }`}>
                                {cust.projectCount} โครงการ
                              </span>
                            </button>
                          );
                        })}
                    </div>
                  </div>

                  {/* RIGHT PANE: Deep Customer Profile Details & Map (2/3 Width) */}
                  <div className="lg:col-span-2 space-y-6">
                    {activeCustomer ? (
                      <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
                        
                        {/* Profile Title Header */}
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-5 border-b border-slate-100 dark:border-slate-800/80">
                          <div className="flex items-center gap-4">
                            <div className="h-14 w-14 rounded-full bg-gradient-to-br from-accent to-accent-dark flex items-center justify-center text-primary font-black text-xl shadow-luxury select-none">
                              {activeCustomer.name.replace('คุณ', '').trim().charAt(0) || 'C'}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">{activeCustomer.name}</h3>
                                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                                  activeCustomer.status === 'active' 
                                    ? 'bg-success/20 text-success' 
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                                }`}>
                                  {activeCustomer.status === 'active' ? 'Active' : 'Inactive'}
                                </span>
                              </div>
                              <p className="text-xs text-slate-400 font-semibold mt-0.5">
                                {activeCustomer.company ? `${activeCustomer.company} (นิติบุคคล)` : 'ลูกค้าทั่วไป (บุคคลธรรมดา)'}
                              </p>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setEditingCustomer(activeCustomer);
                                setIsCreatingCustomer(false);
                              }}
                              className="flex items-center gap-1 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                            >
                              <Edit2 className="h-3.5 w-3.5" /> แก้ไขข้อมูล
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`คุณแน่ใจหรือไม่ที่จะลบลูกค้า "${activeCustomer.name}"? ข้อมูลประวัติการติดต่อจะถูกลบทั้งหมด`)) {
                                  const newCusts = customers.filter(c => c.id !== activeCustomer.id);
                                  setCustomers(newCusts);
                                  if (firebaseDb) {
                                    deleteFromFirestore(firebaseDb, 'customers', activeCustomer.id)
                                      .catch(err => console.error('Firestore delete customer failed:', err));
                                  }
                                  if (newCusts.length > 0) {
                                    setSelectedCustomerId(newCusts[0].id);
                                  } else {
                                    setSelectedCustomerId(null);
                                  }
                                  alert('ลบประวัติลูกค้าเรียบร้อยแล้ว');
                                }
                              }}
                              className="flex items-center gap-1 border border-red-200 dark:border-red-900/40 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> ลบโปรไฟล์
                            </button>
                          </div>
                        </div>

                        {/* Customer Information Cards Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          
                          {/* Contact Info Deck */}
                          <div className="md:col-span-2 space-y-4">
                            <h4 className="font-extrabold text-slate-800 dark:text-white text-xs tracking-wider uppercase">ข้อมูลการติดต่อระดับมืออาชีพ</h4>
                            
                            <div className="space-y-2.5">
                              {/* Phone Row */}
                              <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-850 flex items-center justify-between group hover:border-accent/40 transition-all">
                                <div className="flex items-center gap-3 overflow-hidden">
                                  <div className="p-2 bg-slate-200/50 dark:bg-slate-800 text-slate-500 rounded-lg flex-shrink-0">
                                    <Phone className="h-4 w-4" />
                                  </div>
                                  <div className="overflow-hidden">
                                    <span className="text-[10px] text-slate-400 font-bold uppercase block">เบอร์โทรศัพท์ติดต่อ</span>
                                    <strong className="text-xs text-slate-800 dark:text-white font-semibold font-mono block mt-0.5">{activeCustomer.phone}</strong>
                                  </div>
                                </div>
                                <div className="flex gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                                  <button 
                                    onClick={() => handleCopyText(activeCustomer.phone, 'เบอร์โทร')}
                                    className="p-1.5 bg-white dark:bg-slate-800 hover:text-accent rounded-lg border border-slate-200 dark:border-slate-700 transition-all"
                                    title="คัดลอกเบอร์โทร"
                                  >
                                    <Copy className="h-3 w-3" />
                                  </button>
                                  <a 
                                    href={`tel:${activeCustomer.phone}`}
                                    className="p-1.5 bg-accent hover:bg-accent-dark text-slate-900 rounded-lg transition-all"
                                    title="โทรออกด่วน"
                                  >
                                    <PhoneCall className="h-3 w-3" />
                                  </a>
                                </div>
                              </div>

                              {/* Email Row */}
                              <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-850 flex items-center justify-between group hover:border-accent/40 transition-all">
                                <div className="flex items-center gap-3 overflow-hidden">
                                  <div className="p-2 bg-slate-200/50 dark:bg-slate-800 text-slate-500 rounded-lg flex-shrink-0">
                                    <Mail className="h-4 w-4" />
                                  </div>
                                  <div className="overflow-hidden">
                                    <span className="text-[10px] text-slate-400 font-bold uppercase block">อีเมลดิจิทัล</span>
                                    <strong className="text-xs text-slate-800 dark:text-white font-semibold font-mono block mt-0.5 truncate">{activeCustomer.email}</strong>
                                  </div>
                                </div>
                                <div className="flex gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                                  <button 
                                    onClick={() => handleCopyText(activeCustomer.email, 'อีเมล')}
                                    className="p-1.5 bg-white dark:bg-slate-800 hover:text-accent rounded-lg border border-slate-200 dark:border-slate-700 transition-all"
                                    title="คัดลอกอีเมล"
                                  >
                                    <Copy className="h-3 w-3" />
                                  </button>
                                  <a 
                                    href={`mailto:${activeCustomer.email}?subject=ใบเสนอราคาบิ้วอินเฟอร์นิเจอร์ PP HOME`}
                                    className="p-1.5 bg-accent hover:bg-accent-dark text-slate-900 rounded-lg transition-all"
                                    title="ส่งอีเมลเสนอราคา"
                                  >
                                    <MailPlus className="h-3 w-3" />
                                  </a>
                                </div>
                              </div>

                              {/* Installation Site Address Row */}
                              <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-850 flex justify-between group hover:border-accent/40 transition-all">
                                <div className="flex items-start gap-3 overflow-hidden">
                                  <div className="p-2 bg-slate-200/50 dark:bg-slate-800 text-slate-500 rounded-lg flex-shrink-0 mt-0.5">
                                    <MapPin className="h-4 w-4" />
                                  </div>
                                  <div className="overflow-hidden">
                                    <span className="text-[10px] text-slate-400 font-bold uppercase block">ที่อยู่จัดส่งและขนย้ายชิ้นงาน</span>
                                    <p className="text-xs text-slate-700 dark:text-slate-300 font-normal leading-relaxed mt-0.5 pr-2">
                                      {activeCustomer.address}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex-shrink-0 opacity-60 group-hover:opacity-100 transition-opacity mt-1">
                                  <button 
                                    onClick={() => handleCopyText(activeCustomer.address, 'ที่อยู่')}
                                    className="p-1.5 bg-white dark:bg-slate-800 hover:text-accent rounded-lg border border-slate-200 dark:border-slate-700 transition-all"
                                    title="คัดลอกที่อยู่"
                                  >
                                    <Copy className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Quick Stats Column */}
                          <div className="space-y-4">
                            <h4 className="font-extrabold text-slate-800 dark:text-white text-xs tracking-wider uppercase text-center md:text-left">ประมวลผลโครงการ</h4>
                            <div className="grid grid-cols-1 gap-3.5">
                              <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 dark:from-slate-900 dark:to-slate-850 p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-center items-center h-[90px] shadow-sm">
                                <span className="text-[9px] text-slate-400 font-bold uppercase block">โครงการในระบบ</span>
                                <strong className="text-xl font-black text-slate-850 dark:text-white mt-1">{activeCustomer.projectCount} โครงการ</strong>
                              </div>
                              <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 dark:from-slate-900 dark:to-slate-850 p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-center items-center h-[90px] shadow-sm">
                                <span className="text-[9px] text-slate-400 font-bold uppercase block">ยอดงบประมาณสะสม</span>
                                <strong className="text-xl font-black text-accent mt-1">{activeCustomer.totalSpent.toLocaleString()} ฿</strong>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* DELIVERY & COORDINATES INTERACTIVE MAP */}
                        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-6 space-y-4">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                            <div>
                              <h4 className="font-extrabold text-slate-800 dark:text-white text-xs tracking-wider uppercase flex items-center gap-1.5">
                                <Map className="h-4 w-4 text-accent" /> แผนที่บ้านลูกค้าและพื้นที่จัดส่ง (Customer Site Map)
                              </h4>
                              <p className="text-[10px] text-slate-400 mt-0.5">
                                ซูมแผนที่ดาวเทียม Google Maps หรือสลับเครื่องมือประมาณพิกัดระยะขนย้ายชิ้นงานบิ้วอิน
                              </p>
                            </div>

                            {/* View Switch Buttons */}
                            <div className="flex bg-slate-100 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200/50 dark:border-slate-800 text-[10px] font-bold">
                              <button
                                onClick={() => setMapViewMode('google')}
                                className={`px-3 py-1 rounded-md transition-all ${
                                  mapViewMode === 'google'
                                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                                }`}
                              >
                                🗺️ Google Maps
                              </button>
                              <button
                                onClick={() => setMapViewMode('estimator')}
                                className={`px-3 py-1 rounded-md transition-all ${
                                  mapViewMode === 'estimator'
                                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                                }`}
                              >
                                📍 เครื่องมือคำนวณระยะ
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                            
                            {/* Map Container */}
                            <div className="md:col-span-2 relative bg-slate-950 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner h-[240px]">
                              
                              {/* Google Maps embed iframe */}
                              {mapViewMode === 'google' ? (
                                <iframe
                                  width="100%"
                                  height="100%"
                                  frameBorder="0"
                                  style={{ border: 0 }}
                                  src={`https://maps.google.com/maps?q=${encodeURIComponent(activeCustomer.address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                                  allowFullScreen
                                  title="Google Maps Location"
                                  className="filter dark:invert dark:opacity-85"
                                ></iframe>
                              ) : (
                                // SVG Interactive Estimator Map
                                <svg 
                                  width="100%" 
                                  height="100%" 
                                  className="cursor-crosshair overflow-visible"
                                  onClick={handleMapClick}
                                >
                                  <defs>
                                    <pattern id="mapGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                                      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1E293B" strokeWidth="1" />
                                    </pattern>
                                  </defs>
                                  <rect width="100%" height="100%" fill="url(#mapGrid)" />
                                  
                                  {/* Delivery Zone Circles */}
                                  <circle cx="50%" cy="50%" r="30" fill="none" stroke="#B8860B" strokeWidth="1" strokeDasharray="3 3" opacity="0.25" />
                                  <circle cx="50%" cy="50%" r="60" fill="none" stroke="#B8860B" strokeWidth="1" strokeDasharray="3 3" opacity="0.2" />
                                  <circle cx="50%" cy="50%" r="90" fill="none" stroke="#B8860B" strokeWidth="1" strokeDasharray="3 3" opacity="0.15" />
                                  
                                  {/* Zone Markers text */}
                                  <text x="50%" y="calc(50% - 34px)" fill="#B8860B" fontSize="8" opacity="0.4" textAnchor="middle" fontWeight="bold">15 KM ZONE</text>
                                  <text x="50%" y="calc(50% - 64px)" fill="#B8860B" fontSize="8" opacity="0.3" textAnchor="middle" fontWeight="bold">35 KM ZONE</text>
                                  <text x="50%" y="calc(50% - 94px)" fill="#B8860B" fontSize="8" opacity="0.2" textAnchor="middle" fontWeight="bold">55 KM ZONE</text>

                                  {/* Route connecting Hub and Client */}
                                  {activeCustomer.mapX !== undefined && activeCustomer.mapY !== undefined && (
                                    <line 
                                      x1="50%" 
                                      y1="50%" 
                                      x2={`${activeCustomer.mapX}%`} 
                                      y2={`${activeCustomer.mapY}%`} 
                                      stroke="#D4AF37" 
                                      strokeWidth="1.5" 
                                      strokeDasharray="4 3"
                                      opacity="0.85" 
                                      className="animate-pulse"
                                    />
                                  )}

                                  {/* PP HOME HQ Hub Pin */}
                                  <circle cx="50%" cy="50%" r="6" fill="#D4AF37" className="animate-ping" opacity="0.5" />
                                  <circle cx="50%" cy="50%" r="4.5" fill="#D4AF37" />
                                  <g transform="translate(-10, -32)" className="pointer-events-none">
                                    <rect x="50%" y="50%" width="20" height="12" rx="3" fill="#D4AF37" opacity="0.9" />
                                    <text x="60%" y="58%" fill="#000" fontSize="7" fontWeight="black" textAnchor="middle">HUB</text>
                                  </g>

                                  {/* Customer Site Pin */}
                                  {activeCustomer.mapX !== undefined && activeCustomer.mapY !== undefined && (
                                    <g transform={`translate(0, 0)`}>
                                      <circle 
                                        cx={`${activeCustomer.mapX}%`} 
                                        cy={`${activeCustomer.mapY}%`} 
                                        r="7" 
                                        fill="#22C55E" 
                                        className="animate-pulse" 
                                        opacity="0.5" 
                                      />
                                      <circle 
                                        cx={`${activeCustomer.mapX}%`} 
                                        cy={`${activeCustomer.mapY}%`} 
                                        r="4" 
                                        fill="#22C55E" 
                                      />
                                      
                                      {/* Tooltip on Pin */}
                                      <g transform={`translate(${activeCustomer.mapX > 50 ? -90 : 10}, ${activeCustomer.mapY > 50 ? -30 : 10})`}>
                                        <rect 
                                          x={`${activeCustomer.mapX}%`} 
                                          y={`${activeCustomer.mapY}%`} 
                                          width="80" 
                                          height="22" 
                                          rx="4" 
                                          fill="#0F172A" 
                                          stroke="#22C55E" 
                                          strokeWidth="1" 
                                          opacity="0.95" 
                                        />
                                        <text 
                                          x={`calc(${activeCustomer.mapX}% + 40px)`} 
                                          y={`calc(${activeCustomer.mapY}% + 14px)`} 
                                          fill="#FFF" 
                                          fontSize="8" 
                                          fontWeight="bold" 
                                          textAnchor="middle"
                                        >
                                          บ้านลูกค้า ({activeCustomer.shippingDistance} กม.)
                                        </text>
                                      </g>
                                    </g>
                                  )}
                                </svg>
                              )}

                              {/* Static overlay label for Google Maps */}
                              {mapViewMode === 'google' && (
                                <div className="absolute left-2.5 bottom-2 text-[9px] bg-slate-900/90 border border-slate-800 px-2 py-0.5 rounded text-slate-400 font-bold uppercase tracking-wider">
                                  🗺️ ขับเคลื่อนโดย Google Maps Embed
                                </div>
                              )}

                              {/* Label indicators for Estimator */}
                              {mapViewMode === 'estimator' && (
                                <div className="absolute left-2.5 bottom-2 text-[9px] bg-slate-900/90 border border-slate-800 px-2 py-0.5 rounded text-slate-400 font-bold uppercase tracking-wider">
                                  📍 PP HOME สำนักงานใหญ่ (ลาดพร้าว)
                                </div>
                              )}
                            </div>

                            {/* Distance & Delivery Fee details */}
                            <div className="space-y-4 bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-850 h-[240px] flex flex-col justify-between">
                              <div className="space-y-2">
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">การคำนวณการจัดส่งและขนส่ง</span>
                                
                                <div className="space-y-2.5 text-xs">
                                  <div className="flex justify-between font-semibold">
                                    <span className="text-slate-400">ละติจูด (Lat):</span>
                                    <span className="font-mono text-slate-800 dark:text-white font-bold">{activeCustomer.latitude || '13.7563'}° N</span>
                                  </div>
                                  <div className="flex justify-between font-semibold">
                                    <span className="text-slate-400">ลองจิจูด (Lng):</span>
                                    <span className="font-mono text-slate-800 dark:text-white font-bold">{activeCustomer.longitude || '100.5018'}° E</span>
                                  </div>
                                  <div className="flex justify-between font-semibold pt-1.5 border-t border-slate-200/50 dark:border-slate-800">
                                    <span className="text-slate-400">ระยะจัดส่งตรง:</span>
                                    <span className="font-mono text-success font-black text-sm">{activeCustomer.shippingDistance || '0.0'} กม.</span>
                                  </div>
                                  <div className="flex justify-between font-semibold">
                                    <span className="text-slate-400">ค่าจัดส่ง (กม. ละ 50฿):</span>
                                    <span className="font-mono text-accent-dark dark:text-accent font-black text-sm">
                                      {((activeCustomer.shippingDistance || 0) * 50).toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿
                                    </span>
                                  </div>
                                </div>
                              </div>
                              
                              <div className="space-y-2 pt-2 border-t border-slate-200/50 dark:border-slate-800">
                                <a
                                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeCustomer.address)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="w-full flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-850 dark:bg-slate-800 dark:hover:bg-slate-700 text-white dark:text-slate-200 py-1.5 rounded-lg text-[10px] font-bold transition-all shadow-sm"
                                >
                                  <ExternalLink className="h-3 w-3 text-accent" />
                                  เปิดแผนที่ Google Maps จริง
                                </a>
                                {mapViewMode === 'estimator' && (
                                  <p className="text-[8px] text-slate-400 text-center leading-tight">
                                    💡 คลิกบนแผนที่ซ้ายเพื่อเปลี่ยนพิกัดจัดส่ง
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Customer Projects Section */}
                        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-6 space-y-4">
                          <h4 className="font-extrabold text-slate-800 dark:text-white text-xs tracking-wider uppercase">โครงการภายใต้ชื่อลูกค้ารายนี้</h4>
                          
                          <div className="space-y-2">
                            {projects.filter(p => p.customerName === activeCustomer.name).length > 0 ? (
                              projects
                                .filter(p => p.customerName === activeCustomer.name)
                                .map(p => (
                                  <div key={p.id} className="flex justify-between items-center p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/30 dark:border-slate-800">
                                    <div>
                                      <h5 className="font-bold text-xs text-slate-800 dark:text-white">{p.name}</h5>
                                      <span className="text-[10px] text-slate-400 font-semibold">{p.code} | {p.roomName}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold ${
                                        p.status === 'approved' 
                                          ? 'bg-success/20 text-success' 
                                          : p.status === 'sent'
                                            ? 'bg-info/20 text-info'
                                            : 'bg-warning/20 text-warning'
                                      }`}>
                                        {p.status === 'approved' ? 'อนุมัติผลิต' : p.status === 'sent' ? 'ส่งเสนอราคา' : 'แบบร่าง'}
                                      </span>
                                      <button 
                                        onClick={() => {
                                          setSelectedProjectId(p.id);
                                          setActiveTab('boq-builder');
                                          setWizardStep(4);
                                        }}
                                        className="bg-primary hover:bg-secondary dark:bg-slate-800 text-white dark:text-slate-350 text-[10px] px-2.5 py-1 rounded-lg transition-all"
                                      >
                                        เปิด BOQ
                                      </button>
                                    </div>
                                  </div>
                                ))
                            ) : (
                              <div className="text-center py-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 text-xs">
                                ไม่มีโครงการที่กำลังประเมินสำหรับลูกค้ารายนี้
                              </div>
                            )}
                          </div>
                        </div>

                      </div>
                    ) : (
                      <div className="h-full min-h-[400px] border border-dashed border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-center items-center text-slate-400 p-8 text-center bg-white dark:bg-card-dark">
                        <Users className="h-10 w-10 text-slate-300 dark:text-slate-700 animate-pulse mb-3" />
                        <h4 className="font-bold text-sm text-slate-750 dark:text-slate-300">กรุณาเลือกรายชื่อลูกค้า</h4>
                        <p className="text-xs text-slate-400 mt-1 max-w-xs">เลือกลูกค้าในแถบเมนูค้นหาทางซ้าย เพื่อดูข้อมูลโปรไฟล์ผู้ติดต่อเชิงลึก ระยะทางขนส่ง และแผนที่พิกัดบ้านอย่างละเอียด</p>
                      </div>
                    )}
                  </div>

                </div>

              </div>
            );
          })()}

          {/* TABS: REPORTS */}
          {activeTab === 'reports' && (() => {
            const filteredReports = reports.filter(r => {
              const matchesSearch = r.title.toLowerCase().includes(reportSearchQuery.toLowerCase()) ||
                                    r.author.toLowerCase().includes(reportSearchQuery.toLowerCase());
              const matchesCategory = reportCategoryFilter === 'all' || r.category === reportCategoryFilter;
              return matchesSearch && matchesCategory;
            });

            const activeReport = reports.find(r => r.id === selectedReportId) || reports[0];

            const handleDeleteReport = (id: string) => {
              if (confirm('คุณต้องการลบรายงานฉบับนี้ใช่หรือไม่?')) {
                const updated = reports.filter(r => r.id !== id);
                setReports(updated);
                if (firebaseDb) {
                  deleteFromFirestore(firebaseDb, 'reports', id)
                    .catch(err => console.error('Firestore delete report failed:', err));
                }
                if (selectedReportId === id) {
                  setSelectedReportId(updated[0]?.id || null);
                }
                alert('ลบรายงานเรียบร้อยแล้ว');
              }
            };

            const handleSave = (updated: BusinessReport) => {
              if (reports.some(r => r.id === updated.id)) {
                setReports(reports.map(r => r.id === updated.id ? updated : r));
              } else {
                setReports([...reports, updated]);
              }
              if (firebaseDb) {
                uploadToFirestore(firebaseDb, 'reports', updated.id, updated)
                  .catch(err => console.error('Firestore save report failed:', err));
              }
              setEditingReport(null);
              setIsCreatingReport(false);
              setSelectedReportId(updated.id);
              alert('บันทึกรายงานเรียบร้อยแล้ว');
            };

            const startCreate = () => {
              const nextNum = reports.length + 1;
              const blank: BusinessReport = {
                id: `rep-${Date.now()}`,
                title: `รายงานสรุปการวิเคราะห์ ฉบับที่ ${nextNum}`,
                category: 'custom',
                createdAt: new Date().toISOString().split('T')[0],
                author: signatureName || 'คุณปิยะพงษ์ ทรัพย์โสภณ',
                summaryText: 'สรุปการวิเคราะห์ข้อมูลยอดขายและสัดส่วนต้นทุนในกระบวนการจัดผลิตติดตั้งบิวอิน...',
                revenueTotal: 250000,
                woodCost: 65000,
                hardwareCost: 32000,
                laborCost: 50000,
                rows: [
                  { id: 'row-1', label: 'จำนวนโครงการทั้งหมด', value: 1, unit: 'โครงการ' },
                  { id: 'row-2', label: 'ประสิทธิภาพการจัดไม้ Yield', value: 82.4, unit: '%' }
                ]
              };
              setEditingReport(blank);
              setIsCreatingReport(true);
            };

            const startEdit = (r: BusinessReport) => {
              setEditingReport({ ...r });
              setIsCreatingReport(false);
            };

            const addReportRow = () => {
              if (!editingReport) return;
              const newRow: ReportRow = {
                id: `row-${Date.now()}`,
                label: 'ตัวชี้วัดใหม่',
                value: 0,
                unit: 'หน่วย'
              };
              setEditingReport({
                ...editingReport,
                rows: [...editingReport.rows, newRow]
              });
            };

            const removeReportRow = (rowId: string) => {
              if (!editingReport) return;
              setEditingReport({
                ...editingReport,
                rows: editingReport.rows.filter(r => r.id !== rowId)
              });
            };

            const handleRowChange = (rowId: string, field: keyof ReportRow, value: any) => {
              if (!editingReport) return;
              const updatedRows = editingReport.rows.map(r => {
                if (r.id === rowId) {
                  return { ...r, [field]: field === 'value' ? parseFloat(value) || 0 : value };
                }
                return r;
              });
              setEditingReport({
                ...editingReport,
                rows: updatedRows
              });
            };

            // Calculated values for SVG Donut chart in active viewer
            const woodVal = activeReport?.woodCost || 0;
            const hwVal = activeReport?.hardwareCost || 0;
            const laborVal = activeReport?.laborCost || 0;
            const totalCosts = woodVal + hwVal + laborVal;
            const woodPct = totalCosts > 0 ? Math.round((woodVal / totalCosts) * 100) : 0;
            const hwPct = totalCosts > 0 ? Math.round((hwVal / totalCosts) * 105 - woodPct) : 0; // offset for donut segments
            
            // Scaled monthly revenues relative to target 500,000 max
            const maxRevLimit = 500000;
            const reportRev = activeReport?.revenueTotal || 0;
            const scaledHeights = [
              Math.min(100, Math.round((reportRev * 0.35 / maxRevLimit) * 100)),
              Math.min(100, Math.round((reportRev * 0.50 / maxRevLimit) * 100)),
              Math.min(100, Math.round((reportRev * 0.65 / maxRevLimit) * 100)),
              Math.min(100, Math.round((reportRev * 0.80 / maxRevLimit) * 100)),
              Math.min(100, Math.round((reportRev * 0.90 / maxRevLimit) * 100)),
              Math.min(100, Math.round((reportRev / maxRevLimit) * 100))
            ];

            return (
              <div className="space-y-6">
                <style>{`
                  @media print {
                    body * {
                      visibility: hidden;
                    }
                    #printable-report-sheet, #printable-report-sheet * {
                      visibility: visible;
                    }
                    #printable-report-sheet {
                      position: absolute;
                      left: 0;
                      top: 0;
                      width: 100%;
                      border: none !important;
                      box-shadow: none !important;
                      background: white !important;
                      color: black !important;
                      padding: 20px !important;
                      margin: 0 !important;
                    }
                    .print\\:hidden {
                      display: none !important;
                    }
                  }
                `}</style>

                {/* Header section */}
                <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 dark:from-slate-950 dark:via-card-dark dark:to-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 relative overflow-hidden shadow-luxury flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-left text-white print:hidden">
                  <div className="absolute right-0 top-0 -mt-10 -mr-10 w-32 h-32 rounded-full bg-accent/5 blur-2xl pointer-events-none" />
                  <div className="space-y-1 relative z-10">
                    <h3 className="font-extrabold text-base tracking-tight text-white flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                      ระบบวิเคราะห์รายงานสรุปผู้บริหาร (Executive BI Analytics)
                    </h3>
                    <p className="text-xs text-slate-350 font-medium">
                      สรุปยอดโครงการ ต้นทุนวัสดุไม้ อุปกรณ์ฟิตติ้ง และข้อมูลค่าบริการปิดการขายเชิงสถิติของธุรกิจ PP HOME
                    </p>
                  </div>
                  <button 
                    onClick={startCreate}
                    className="relative z-10 flex items-center gap-1.5 bg-accent hover:bg-accent-dark text-slate-950 px-4.5 py-2.5 rounded-xl text-xs font-black shadow-luxury transition-all w-full md:w-auto justify-center"
                  >
                    <Plus className="h-4 w-4" /> เขียนรายงานใหม่
                  </button>
                </div>

                {/* EXECUTIVE ANALYTICS STATS CARDS */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 print:hidden">
                  <div className="bg-white dark:bg-card-dark p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 font-bold uppercase block">ยอดขายรวมสะสม</span>
                      <h3 className="text-xl font-black text-slate-800 dark:text-white mt-1">410,650.00 ฿</h3>
                      <p className="text-[10px] text-success font-bold mt-1">↑ 14.5% เทียบกับ Q1</p>
                    </div>
                    {/* SVG Line graph */}
                    <svg className="w-16 h-8 text-accent" viewBox="0 0 50 20">
                      <path d="M0,18 Q12,12 25,10 T50,2" fill="none" stroke="currentColor" strokeWidth="2" />
                      <circle cx="50" cy="2" r="2.5" fill="currentColor" />
                    </svg>
                  </div>
                  <div className="bg-white dark:bg-card-dark p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 font-bold uppercase block">กำไรสุทธิเฉลี่ย</span>
                      <h3 className="text-xl font-black text-accent mt-1">46.5% Net</h3>
                      <p className="text-[10px] text-success font-bold mt-1">↑ 2.1% ขยับสัดส่วนดีขึ้น</p>
                    </div>
                    {/* Circular dial */}
                    <svg className="w-10 h-10 transform -rotate-90 text-accent" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="15.915" fill="none" stroke="#E2E8F0" strokeWidth="3" className="dark:stroke-slate-800" />
                      <circle cx="18" cy="18" r="15.915" fill="none" stroke="currentColor" strokeWidth="3.5" strokeDasharray="46.5 53.5" />
                    </svg>
                  </div>
                  <div className="bg-white dark:bg-card-dark p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 font-bold uppercase block">Yield ประสิทธิภาพจัดไม้</span>
                      <h3 className="text-xl font-black text-slate-800 dark:text-white mt-1">82.4% Yield</h3>
                      <p className="text-[10px] text-slate-400 font-bold mt-1">Nesting 2D ทำงานปกติ</p>
                    </div>
                    {/* Mini bar graph */}
                    <div className="flex items-end gap-1 h-8 w-12 text-slate-400">
                      <div className="bg-slate-200 dark:bg-slate-800 w-2 h-[40%] rounded-sm"></div>
                      <div className="bg-slate-200 dark:bg-slate-800 w-2 h-[60%] rounded-sm"></div>
                      <div className="bg-accent w-2 h-[82.4%] rounded-sm"></div>
                    </div>
                  </div>
                  <div className="bg-white dark:bg-card-dark p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 font-bold uppercase block">อัตราปิดการขาย (BOQ)</span>
                      <h3 className="text-xl font-black text-slate-800 dark:text-white mt-1">75.0% Deal</h3>
                      <p className="text-[10px] text-warning font-bold mt-1">อนุมัติแล้ว 3 จาก 4 โครงการ</p>
                    </div>
                    <Award className="h-9 w-9 text-accent/50" />
                  </div>
                </div>

                {/* Split-Pane Reports Area */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  {/* Left list pane */}
                  <div className="space-y-4 print:hidden">
                    <div className="bg-white dark:bg-card-dark rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                        <input
                          type="text"
                          placeholder="ค้นหารายงานวิเคราะห์..."
                          value={reportSearchQuery}
                          onChange={(e) => setReportSearchQuery(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-accent"
                        />
                      </div>
                      
                      {/* Category Filters */}
                      <div className="flex flex-wrap gap-1">
                        {(['all', 'financial', 'production', 'inventory', 'custom'] as const).map(cat => (
                          <button
                            key={cat}
                            onClick={() => setReportCategoryFilter(cat)}
                            className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all ${
                              reportCategoryFilter === cat
                                ? 'bg-accent text-slate-900 shadow'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                          >
                            {cat === 'all' ? 'ทั้งหมด' :
                             cat === 'financial' ? 'การเงิน' :
                             cat === 'production' ? 'การผลิต' :
                             cat === 'inventory' ? 'คลังสินค้า' : 'สั่งทำย่อย'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Report Cards List */}
                    <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                      {filteredReports.length === 0 ? (
                        <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800/80 p-8 text-center text-slate-400 text-xs font-semibold">
                          ไม่พบรายงานประวัติที่ค้นหา
                        </div>
                      ) : (
                        filteredReports.map(r => {
                          const isSelected = activeReport?.id === r.id;
                          return (
                            <div
                              key={r.id}
                              onClick={() => {
                                setSelectedReportId(r.id);
                                setEditingReport(null);
                                setIsCreatingReport(false);
                              }}
                              className={`bg-white dark:bg-card-dark rounded-xl p-4 border transition-all cursor-pointer flex justify-between items-start ${
                                isSelected
                                  ? 'border-accent shadow-luxury ring-1 ring-accent'
                                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-750'
                              }`}
                            >
                              <div className="space-y-2 overflow-hidden flex-1">
                                <div className="flex items-center gap-2">
                                  <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                                    r.category === 'financial' ? 'bg-success/20 text-success' :
                                    r.category === 'production' ? 'bg-blue-500/20 text-blue-500' :
                                    r.category === 'inventory' ? 'bg-warning/20 text-warning' :
                                    'bg-slate-200 dark:bg-slate-800 text-slate-500'
                                  }`}>
                                    {r.category === 'financial' ? 'Financial' :
                                     r.category === 'production' ? 'Production' :
                                     r.category === 'inventory' ? 'Inventory' : 'Custom'}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-bold">{r.createdAt.split('T')[0]}</span>
                                </div>
                                <h4 className="font-extrabold text-xs text-slate-800 dark:text-white truncate">{r.title}</h4>
                                <p className="text-[10px] text-slate-400 truncate">โดย: {r.author}</p>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteReport(r.id);
                                }}
                                className="p-1.5 text-slate-400 hover:text-red-500 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                                title="ลบรายงาน"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                    
                    <button 
                      onClick={startCreate}
                      className="w-full flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white dark:text-slate-200 py-2.5 rounded-lg text-xs font-bold transition-all shadow-sm border border-slate-700"
                    >
                      <Plus className="h-4 w-4 text-accent" /> ออกรายงานสรุปฉบับใหม่
                    </button>
                  </div>

                  {/* Right Column - Viewer / Editor Form */}
                  <div className="xl:col-span-2 space-y-6">
                    {editingReport ? (
                      /* Editor Form Mode */
                      <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 print:hidden">
                        <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
                          <h3 className="font-extrabold text-slate-800 dark:text-white text-base">
                            {isCreatingReport ? 'ออกรายงานวิเคราะห์ฉบับใหม่' : `แก้ไขข้อมูลเอกสารรายงาน`}
                          </h3>
                          <p className="text-xs text-slate-400 mt-1">กรอกข้อมูลผู้จ้าง ผลวิเคราะห์และยอดต้นทุนของไตรมาสสรุปการผลิต</p>
                        </div>

                        {/* Input Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div className="space-y-1">
                            <label className="font-bold text-slate-400">หัวข้อรายงาน</label>
                            <input
                              type="text"
                              value={editingReport.title}
                              onChange={(e) => setEditingReport({ ...editingReport, title: e.target.value })}
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white font-extrabold"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-bold text-slate-400">ประเภทรายงาน</label>
                            <select
                              value={editingReport.category}
                              onChange={(e) => setEditingReport({ ...editingReport, category: e.target.value as any })}
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white"
                            >
                              <option value="financial">Financial - รายงานการเงินยอดขาย</option>
                              <option value="production">Production - รายงานการประกอบชิ้นงาน</option>
                              <option value="inventory">Inventory - รายงานคลังไม้และอุปกรณ์</option>
                              <option value="custom">Custom - รายงานวิเคราะห์ทั่วไป</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="font-bold text-slate-400">ผู้รายงานวิเคราะห์</label>
                            <input
                              type="text"
                              value={editingReport.author}
                              onChange={(e) => setEditingReport({ ...editingReport, author: e.target.value })}
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-bold text-slate-400">วันที่รายงาน</label>
                            <input
                              type="date"
                              value={editingReport.createdAt.split('T')[0]}
                              onChange={(e) => setEditingReport({ ...editingReport, createdAt: e.target.value })}
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white font-mono"
                            />
                          </div>

                          {/* Cost Breakdowns */}
                          <div className="space-y-1">
                            <label className="font-bold text-slate-400">ยอดขายรวมสะสม (฿)</label>
                            <input
                              type="number"
                              value={editingReport.revenueTotal || 0}
                              onChange={(e) => setEditingReport({ ...editingReport, revenueTotal: parseInt(e.target.value) || 0 })}
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white font-mono"
                            />
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div className="space-y-1">
                              <label className="font-bold text-slate-400">ต้นทุนแผ่นไม้ (฿)</label>
                              <input
                                type="number"
                                value={editingReport.woodCost || 0}
                                onChange={(e) => setEditingReport({ ...editingReport, woodCost: parseInt(e.target.value) || 0 })}
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-1.5 font-mono text-slate-800 dark:text-white"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="font-bold text-slate-400">ต้นทุนฟิตติ้ง (฿)</label>
                              <input
                                type="number"
                                value={editingReport.hardwareCost || 0}
                                onChange={(e) => setEditingReport({ ...editingReport, hardwareCost: parseInt(e.target.value) || 0 })}
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-1.5 font-mono text-slate-800 dark:text-white"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="font-bold text-slate-400">ค่าแรงรวมช่าง (฿)</label>
                              <input
                                type="number"
                                value={editingReport.laborCost || 0}
                                onChange={(e) => setEditingReport({ ...editingReport, laborCost: parseInt(e.target.value) || 0 })}
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-1.5 font-mono text-slate-800 dark:text-white"
                              />
                            </div>
                          </div>

                          <div className="md:col-span-2 space-y-1">
                            <label className="font-bold text-slate-400">บทสรุปความคิดเห็นผู้บริหาร (Executive Commentary)</label>
                            <textarea
                              rows={3}
                              value={editingReport.summaryText}
                              onChange={(e) => setEditingReport({ ...editingReport, summaryText: e.target.value })}
                              placeholder="กรอกข้อเสนอแนะและรายละเอียดวิเคราะห์ผล..."
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white"
                            />
                          </div>
                        </div>

                        {/* Dynamic Custom Report Rows CRUD */}
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <h4 className="font-extrabold text-slate-800 dark:text-white text-xs">ตารางรายการดัชนีวิเคราะห์ (Key Performance Rows)</h4>
                            <button
                              type="button"
                              onClick={addReportRow}
                              className="bg-accent hover:bg-accent-dark text-slate-900 px-2.5 py-1 rounded text-[10px] font-black transition-all"
                            >
                              + เพิ่มหัวข้อวิเคราะห์
                            </button>
                          </div>

                          <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-xl">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold">
                                  <th className="p-3 w-1/2">ดัชนีที่ต้องการชี้วัด / ผลสรุปการวิจัย</th>
                                  <th className="p-3 text-center">ค่าดัชนี (Value)</th>
                                  <th className="p-3">หน่วยนับ (Unit)</th>
                                  <th className="p-3 text-center">ลบ</th>
                                </tr>
                              </thead>
                              <tbody>
                                {editingReport.rows.length === 0 ? (
                                  <tr>
                                    <td colSpan={4} className="p-8 text-center text-slate-400 font-semibold italic">
                                      ไม่มีตารางสรุปผลวิเคราะห์ กรุณากด "+ เพิ่มหัวข้อวิเคราะห์"
                                    </td>
                                  </tr>
                                ) : (
                                  editingReport.rows.map((row, index) => (
                                    <tr key={row.id} className="border-b border-slate-100 dark:border-slate-800/80 hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                                      <td className="p-2">
                                        <input
                                          type="text"
                                          value={row.label}
                                          onChange={(e) => handleRowChange(row.id, 'label', e.target.value)}
                                          className="w-full bg-white dark:bg-slate-800 border rounded p-1 text-[11px] text-slate-800 dark:text-white"
                                        />
                                      </td>
                                      <td className="p-2 text-center">
                                        <input
                                          type="number"
                                          step="any"
                                          value={row.value}
                                          onChange={(e) => handleRowChange(row.id, 'value', e.target.value)}
                                          className="w-20 bg-white dark:bg-slate-800 border rounded p-1 text-center font-mono text-[11px] text-slate-800 dark:text-white"
                                        />
                                      </td>
                                      <td className="p-2">
                                        <input
                                          type="text"
                                          value={row.unit}
                                          onChange={(e) => handleRowChange(row.id, 'unit', e.target.value)}
                                          className="w-16 bg-white dark:bg-slate-800 border rounded p-1 text-[11px] text-slate-800 dark:text-white"
                                        />
                                      </td>
                                      <td className="p-2 text-center">
                                        <button
                                          type="button"
                                          onClick={() => removeReportRow(row.id)}
                                          className="text-red-500 hover:text-red-700 p-1"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                      </td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Save & Cancel Buttons */}
                        <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingReport(null);
                              setIsCreatingReport(false);
                            }}
                            className="border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-xl text-xs font-bold transition-all"
                          >
                            ยกเลิก
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSave(editingReport)}
                            className="bg-accent hover:bg-accent-dark text-slate-900 px-4 py-2 rounded-xl text-xs font-black shadow-luxury transition-all"
                          >
                            <Save className="h-3.5 w-3.5 inline mr-1" /> บันทึกรายงานวิเคราะห์
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Document Viewer Mode */
                      activeReport ? (
                        <div className="space-y-6">
                          {/* Official Report Document */}
                          <div 
                            id="printable-report-sheet"
                            className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm space-y-6 text-slate-800 dark:text-slate-200"
                          >
                            {/* Report Header */}
                            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
                              <div className="flex items-center gap-3">
                                <img 
                                  src="/logo.png" 
                                  alt="PP HOME BOQ PRO Logo" 
                                  className="h-12 w-12 rounded-lg border border-accent/40 shadow-luxury object-cover"
                                />
                                <div>
                                  <h2 className="text-lg font-black text-slate-900 dark:text-white">บริษัท พีพี โฮม จำกัด (มหาชน)</h2>
                                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">กองแผนงานและพัฒนาการจัดส่ง | ส่วนงานประเมินสถิติและ BOQ</p>
                                  <span className="text-[9px] text-slate-400 font-medium block">โทร. 02-123-4567 | อีเมล: boq.report@pphome.com</span>
                                </div>
                              </div>
                              <div className="text-left sm:text-right w-full sm:w-auto">
                                <h1 className="text-base font-black text-accent-dark dark:text-accent tracking-wider uppercase">Business Analytics Report</h1>
                                <div className="text-xs space-y-0.5 mt-2">
                                  <p><span className="text-slate-400">วันที่รายงาน:</span> <strong className="font-mono text-slate-800 dark:text-white">{activeReport.createdAt.split('T')[0]}</strong></p>
                                  <p><span className="text-slate-400">ผู้ประเมิน:</span> <span className="font-semibold">{activeReport.author}</span></p>
                                  <p><span className="text-slate-400">หมวดวิเคราะห์:</span> <span className="font-bold text-accent">{
                                    activeReport.category === 'financial' ? 'การเงินยอดขาย' :
                                    activeReport.category === 'production' ? 'ประสิทธิภาพประกอบงาน' :
                                    activeReport.category === 'inventory' ? 'คลังสินค้าจัดวาง' : 'สั่งทำย่อยทั่วไป'
                                  }</span></p>
                                </div>
                              </div>
                            </div>

                            {/* Commentary box */}
                            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800 text-xs">
                              <strong className="text-slate-400 font-bold uppercase block mb-1">บทสรุปผู้ประเมิน (Executive Summary Comments)</strong>
                              <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                                {activeReport.summaryText}
                              </p>
                            </div>

                            {/* Dynamic SVG Charts Section */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                              
                              {/* Chart A: cost donut ratio */}
                              <div className="bg-slate-50/50 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-100 dark:border-slate-850 flex flex-col items-center text-center space-y-4">
                                <h4 className="font-extrabold text-slate-800 dark:text-white text-xs">สัดส่วนสถิติต้นทุนรวม (Total Cost Distribution)</h4>
                                {totalCosts === 0 ? (
                                  <div className="h-32 flex items-center justify-center text-slate-400 text-xs italic font-semibold">
                                    ไม่มีข้อมูลต้นทุนเปรียบเทียบในรายงาน
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-6 w-full justify-center">
                                    {/* SVG Donut */}
                                    <svg width="100" height="100" viewBox="0 0 36 36" className="transform -rotate-90 text-accent">
                                      <circle cx="18" cy="18" r="15.915" fill="none" stroke="#E2E8F0" strokeWidth="4" className="dark:stroke-slate-800" />
                                      {/* Segment 1: Wood (Gold) */}
                                      <circle cx="18" cy="18" r="15.915" fill="none" stroke="currentColor" strokeWidth="4" 
                                        strokeDasharray={`${woodPct} ${100 - woodPct}`} strokeDashoffset="100" />
                                      {/* Segment 2: Hardware (Blue) */}
                                      <circle cx="18" cy="18" r="15.915" fill="none" stroke="#3B82F6" strokeWidth="4" 
                                        strokeDasharray={`${totalCosts > 0 ? Math.round((hwVal / totalCosts) * 100) : 0} ${100 - (totalCosts > 0 ? Math.round((hwVal / totalCosts) * 100) : 0)}`} 
                                        strokeDashoffset={100 - woodPct} />
                                      {/* Segment 3: Labor (Slate) */}
                                      <circle cx="18" cy="18" r="15.915" fill="none" stroke="#64748B" strokeWidth="4" 
                                        strokeDasharray={`${totalCosts > 0 ? Math.round((laborVal / totalCosts) * 100) : 0} ${100 - (totalCosts > 0 ? Math.round((laborVal / totalCosts) * 100) : 0)}`} 
                                        strokeDashoffset={100 - woodPct - (totalCosts > 0 ? Math.round((hwVal / totalCosts) * 100) : 0)} />
                                    </svg>
                                    
                                    {/* Legend tags */}
                                    <div className="text-left text-[10px] space-y-1.5">
                                      <div className="flex items-center gap-1.5">
                                        <div className="w-2.5 h-2.5 bg-accent rounded"></div>
                                        <span className="font-semibold text-slate-600 dark:text-slate-400">แผ่นไม้: {woodPct}%</span>
                                      </div>
                                      <div className="flex items-center gap-1.5">
                                        <div className="w-2.5 h-2.5 bg-blue-500 rounded"></div>
                                        <span className="font-semibold text-slate-600 dark:text-slate-400">ฟิตติ้ง: {totalCosts > 0 ? Math.round((hwVal / totalCosts) * 100) : 0}%</span>
                                      </div>
                                      <div className="flex items-center gap-1.5">
                                        <div className="w-2.5 h-2.5 bg-slate-500 rounded"></div>
                                        <span className="font-semibold text-slate-600 dark:text-slate-400">ค่าแรงช่าง: {totalCosts > 0 ? Math.round((laborVal / totalCosts) * 100) : 0}%</span>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Chart B: monthly revenues bars */}
                              <div className="bg-slate-50/50 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-100 dark:border-slate-850 flex flex-col items-center text-center space-y-4">
                                <h4 className="font-extrabold text-slate-800 dark:text-white text-xs">รายได้เปรียบเทียบ 6 เดือนย้อนหลัง (Revenues H1)</h4>
                                <div className="flex items-end justify-between w-full px-4 h-24">
                                  {scaledHeights.map((h, idx) => (
                                    <div key={idx} className="flex flex-col items-center gap-1.5 flex-1">
                                      {/* Bar element */}
                                      <div 
                                        className={`w-4 rounded-t-sm transition-all duration-300 ${
                                          idx === 5 ? 'bg-accent' : 'bg-slate-200 dark:bg-slate-800'
                                        }`} 
                                        style={{ height: `${h}px` }}
                                        title={`เดือนที่ ${idx+1}: ยอดขายเทียบเคียง`}
                                      ></div>
                                      <span className="text-[9px] text-slate-400 font-bold">
                                        {['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.'][idx]}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Report Data Rows Table */}
                            <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-xl mt-6">
                              <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold uppercase text-[10px]">
                                    <th className="p-3 text-center w-12">ลำดับ</th>
                                    <th className="p-3 w-2/3">ตัวชี้วัดความคุ้มค่าการปฏิบัติงาน (Key Indicators)</th>
                                    <th className="p-3 text-right">ค่าที่บันทึก (Metric Value)</th>
                                    <th className="p-3">หน่วยนับ (Unit)</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {activeReport.rows.length === 0 ? (
                                    <tr>
                                      <td colSpan={4} className="p-6 text-center text-slate-400 italic">
                                        ไม่มีแถวดัชนีตัวชี้วัดในรายงานนี้
                                      </td>
                                    </tr>
                                  ) : (
                                    activeReport.rows.map((row, index) => (
                                      <tr key={row.id} className="border-b border-slate-100 dark:border-slate-800/80 hover:bg-slate-50/20 dark:hover:bg-slate-900/20">
                                        <td className="p-3 text-center font-bold text-slate-400">{index + 1}</td>
                                        <td className="p-3 font-semibold text-slate-800 dark:text-white">{row.label}</td>
                                        <td className="p-3 text-right font-mono font-bold text-accent-dark dark:text-accent">
                                          {row.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                        </td>
                                        <td className="p-3 text-slate-500 font-semibold">{row.unit}</td>
                                      </tr>
                                    ))
                                  )}
                                </tbody>
                              </table>
                            </div>

                            {/* Digital signature stamp validation */}
                            <div className="border-t border-slate-100 dark:border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-6">
                              {/* stamp info */}
                              <div className="text-left text-[10px] text-slate-450 dark:text-slate-500 flex items-center gap-2">
                                <Activity className="h-5 w-5 text-accent animate-pulse" />
                                <span>รายงานนี้ผ่านการประมวลสถิติ BOQ Nesting และบิวด์สำเร็จโดยระบบ Enterprise Optimizer</span>
                              </div>

                              {/* Signer */}
                              <div className="relative text-center space-y-2 w-full sm:w-auto">
                                {/* Gold Stamp overlay */}
                                <div className="absolute -top-3 -left-8 h-14 w-14 rounded-full border-4 border-accent/25 bg-accent/5 flex items-center justify-center text-[6px] text-accent/40 font-black uppercase rotate-6 select-none pointer-events-none">
                                  <div className="border border-dashed border-accent/30 rounded-full h-full w-full flex items-center justify-center text-center leading-tight">
                                    PP HOME<br/>ANALYST
                                  </div>
                                </div>
                                <span className="text-[10px] text-slate-400 font-bold block">ผู้ตรวจการวิเคราะห์</span>
                                <div className="font-mono italic font-black text-xs text-slate-800 dark:text-white h-8 flex items-end justify-center pb-1">
                                  {activeReport.author}
                                </div>
                                <p className="text-[9px] text-slate-450 dark:text-slate-500 font-bold">Project Analyst / Manager</p>
                              </div>
                            </div>
                          </div>

                          {/* Action Toolbar */}
                          <div className="bg-white dark:bg-card-dark rounded-xl p-4 border border-slate-200 dark:border-slate-800/80 shadow-sm flex items-center justify-end gap-2 print:hidden">
                            <button
                              onClick={() => window.print()}
                              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-350 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
                            >
                              <Printer className="h-3.5 w-3.5" /> พิมพ์รายงานวิเคราะห์
                            </button>

                            <button
                              onClick={() => startEdit(activeReport)}
                              className="flex items-center gap-1.5 bg-accent hover:bg-accent-dark text-slate-900 px-4 py-2 rounded-xl text-xs font-black shadow-luxury transition-all"
                            >
                              <Edit2 className="h-3.5 w-3.5" /> แก้ไขข้อมูลเอกสารรายงาน
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800/80 p-12 text-center text-slate-400 font-bold text-xs print:hidden">
                          กรุณาเลือกเอกสารรายงานทางด้านซ้าย หรือกดปุ่ม "ออกรายงานฉบับใหม่"
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* TABS: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-6">
              
              {/* Settings Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="font-extrabold text-slate-800 dark:text-white text-base">การตั้งค่าระบบ (Enterprise Configurations)</h3>
                  <p className="text-xs text-slate-400 mt-1">จัดการข้อมูลสเปก รูปภาพ แบรนด์ดิ้ง และสัญลักษณะสากลของโปรแกรมจากหน้าการควบคุมนี้</p>
                </div>
                <div className="flex gap-2">
                  <a
                    href={`data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify({ icons: templateIcons, templates: templates }, null, 2))}`}
                    download="enterprise_config.json"
                    className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                  >
                    ดาวน์โหลดการตั้งค่าองค์กร (Download JSON)
                  </a>
                  <input 
                    type="file" 
                    accept=".json" 
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          try {
                            const parsed = JSON.parse(event.target?.result as string);
                            if (parsed && parsed.icons && parsed.templates) {
                              setTemplateIcons(parsed.icons);
                              setTemplates(parsed.templates);
                              alert('อัปโหลดและซิงโครไนซ์รูปแบบสัญลักษณ์ไอคอนและโครงสร้างเทมเพลตสำเร็จ!');
                            } else if (parsed && parsed.icons) {
                              setTemplateIcons(parsed.icons);
                              alert('อัปโหลดและซิงโครไนซ์รูปแบบสัญลักษณ์ไอคอนสำเร็จ!');
                            } else if (Array.isArray(parsed)) {
                              setTemplates(parsed);
                              alert('อัปโหลดและซิงโครไนซ์ข้อมูลโครงสร้างเทมเพลตสำเร็จ!');
                            } else {
                              // Fallback for simple key-value icons JSON
                              setTemplateIcons(parsed);
                              alert('อัปโหลดและซิงโครไนซ์รูปแบบสัญลักษณ์ไอคอนสำเร็จ!');
                            }
                          } catch (err) {
                            alert('โครงสร้างไฟล์ตั้งค่าไม่ถูกต้อง กรุณาตรวจสอบความถูกต้องของ JSON');
                          }
                        };
                        reader.readAsText(file);
                      }
                    }}
                    className="hidden" 
                    id="icon-upload-input"
                  />
                  <label 
                    htmlFor="icon-upload-input"
                    className="cursor-pointer bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                  >
                    อัปโหลดการตั้งค่าองค์กร (Upload JSON)
                  </label>
                </div>
              </div>

              {/* Firebase Cloud Sync Control Panel */}
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/30 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-accent/10 border border-accent/20">
                      <Cloud className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-800 dark:text-white">
                        ระบบซิงโครไนซ์คลาวด์ (Firebase Cloud Sync Engine)
                      </h4>
                      <p className="text-[10px] text-slate-400">
                        เชื่อมต่อโครงการ ลูกค้า ใบเสนอราคา และรายงานวิเคราะห์ธุรกิจของคุณขึ้นเก็บบนระบบคลาวด์แบบเรียลไทม์
                      </p>
                    </div>
                  </div>
                  
                  {/* Sync Switch toggle */}
                  <div className="flex items-center gap-3 bg-white dark:bg-card-dark px-3 py-1.5 rounded-lg border dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      เปิดใช้งานการซิงก์คลาวด์
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={useFirebase} 
                        onChange={(e) => {
                          const val = e.target.checked;
                          if (val && (!firebaseConfig.apiKey || !firebaseConfig.projectId)) {
                            alert('กรุณากรอกข้อมูลการตั้งค่า Firebase (API Key และ Project ID) และบันทึก/ทดสอบการเชื่อมต่อก่อนเปิดใช้งาน');
                            return;
                          }
                          setUseFirebase(val);
                        }} 
                        className="sr-only peer" 
                      />
                      <div className="w-9 h-5 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-accent"></div>
                    </label>
                  </div>
                </div>

                {/* Connection Status Badge */}
                <div className="flex flex-wrap items-center gap-3 py-2 px-3 rounded-lg bg-white dark:bg-card-dark border dark:border-slate-800 text-xs">
                  <span className="font-bold text-slate-400">สถานะการเชื่อมต่อ:</span>
                  {firebaseConnectionStatus === 'connected' && (
                    <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success/15 text-success font-extrabold animate-pulse">
                      <Wifi className="h-3.5 w-3.5" /> เชื่อมต่อคลาวด์สำเร็จ (Connected)
                    </span>
                  )}
                  {firebaseConnectionStatus === 'testing' && (
                    <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-warning/15 text-warning font-extrabold">
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" /> กำลังตรวจสอบพิกัดเซิร์ฟเวอร์...
                    </span>
                  )}
                  {firebaseConnectionStatus === 'error' && (
                    <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-danger/15 text-danger font-extrabold">
                      <WifiOff className="h-3.5 w-3.5" /> การตั้งค่าไม่ถูกต้องหรือขาดการเชื่อมต่อ (Error)
                    </span>
                  )}
                  {firebaseConnectionStatus === 'disconnected' && (
                    <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-extrabold">
                      <WifiOff className="h-3.5 w-3.5" /> ออฟไลน์ (Offline Mode)
                    </span>
                  )}

                  {firebaseErrorMsg && firebaseConnectionStatus === 'error' && (
                    <span className="text-[10px] text-danger font-bold block mt-1 w-full bg-danger/5 p-2 rounded border border-danger/10">
                      ข้อมูลขัดข้อง: {firebaseErrorMsg}
                    </span>
                  )}
                </div>

                {/* Credentials Input Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase">API Key</label>
                    <input 
                      type="password" 
                      value={localFirebaseConfig.apiKey}
                      onChange={(e) => setLocalFirebaseConfig({ ...localFirebaseConfig, apiKey: e.target.value })}
                      placeholder="AIzaSy..."
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs text-slate-800 dark:text-white font-mono focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase">Auth Domain</label>
                    <input 
                      type="text" 
                      value={localFirebaseConfig.authDomain}
                      onChange={(e) => setLocalFirebaseConfig({ ...localFirebaseConfig, authDomain: e.target.value })}
                      placeholder="project-id.firebaseapp.com"
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs text-slate-800 dark:text-white font-mono focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase">Project ID</label>
                    <input 
                      type="text" 
                      value={localFirebaseConfig.projectId}
                      onChange={(e) => setLocalFirebaseConfig({ ...localFirebaseConfig, projectId: e.target.value })}
                      placeholder="project-id"
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs text-slate-800 dark:text-white font-mono focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase">Storage Bucket</label>
                    <input 
                      type="text" 
                      value={localFirebaseConfig.storageBucket}
                      onChange={(e) => setLocalFirebaseConfig({ ...localFirebaseConfig, storageBucket: e.target.value })}
                      placeholder="project-id.appspot.com"
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs text-slate-800 dark:text-white font-mono focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase">Messaging Sender ID</label>
                    <input 
                      type="text" 
                      value={localFirebaseConfig.messagingSenderId}
                      onChange={(e) => setLocalFirebaseConfig({ ...localFirebaseConfig, messagingSenderId: e.target.value })}
                      placeholder="925913083922"
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs text-slate-800 dark:text-white font-mono focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase">App ID</label>
                    <input 
                      type="text" 
                      value={localFirebaseConfig.appId}
                      onChange={(e) => setLocalFirebaseConfig({ ...localFirebaseConfig, appId: e.target.value })}
                      placeholder="1:925913083922:web:946ed57c..."
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs text-slate-800 dark:text-white font-mono focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase">Measurement ID (Analytics)</label>
                    <input 
                      type="text" 
                      value={localFirebaseConfig.measurementId || ''}
                      onChange={(e) => setLocalFirebaseConfig({ ...localFirebaseConfig, measurementId: e.target.value })}
                      placeholder="G-..."
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs text-slate-800 dark:text-white font-mono focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                  <button 
                    onClick={async () => {
                      if (!localFirebaseConfig.apiKey || !localFirebaseConfig.projectId) {
                        alert('กรุณากรอก API Key และ Project ID ก่อนทดสอบการเชื่อมต่อ');
                        return;
                      }
                      setFirebaseConnectionStatus('testing');
                      const success = await testFirebaseConnection(localFirebaseConfig);
                      if (success) {
                        setFirebaseConnectionStatus('connected');
                        setFirebaseConfig(localFirebaseConfig);
                        setUseFirebase(true);
                        setFirebaseErrorMsg('');
                        alert('เชื่อมต่อสำเร็จและบันทึกคีย์ระบบ เรียบร้อย!');
                      } else {
                        setFirebaseConnectionStatus('error');
                        setFirebaseErrorMsg('สิทธิ์เข้าถึง Firestore ไม่ถูกต้อง หรือการตั้งค่า API Key คลาดเคลื่อน');
                        alert('เชื่อมต่อล้มเหลว กรุณาเช็คตัวแปรแอปพลิเคชันคีย์ หรือ Rules ของคลาวด์');
                      }
                    }}
                    className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 hover:dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-lg text-xs font-bold transition-all"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> ทดสอบและบันทึกคีย์ (Test & Connect)
                  </button>
                  <button 
                    onClick={() => {
                      setFirebaseConfig(localFirebaseConfig);
                      alert('บันทึกค่าพารามิเตอร์คีย์ฐานข้อมูลเรียบร้อยแล้ว!');
                    }}
                    className="flex items-center gap-1.5 bg-accent hover:bg-accent-dark text-slate-900 px-4 py-2 rounded-lg text-xs font-black transition-all shadow-luxury"
                  >
                    <Save className="h-3.5 w-3.5" /> บันทึกการตั้งค่า (Save Config)
                  </button>
                </div>
              </div>

              {/* Icons Customizer System */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-sm text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-accent" /> แก้ไขรายประเภทสัญลักษณ์ไอคอน (Icon Customizer Panel)
                  </h4>
                  <button 
                    onClick={() => {
                      if (confirm('คุณต้องการรีเซ็ตสัญลักษณ์ไอคอนกลับสู่ค่าเริ่มต้นโรงงานใช่หรือไม่?')) {
                        setTemplateIcons({
                          'tpl-wardrobe-4d': 'Shirt',
                          'tpl-walkin-closet': 'Shirt',
                          'tpl-kitchen-counter': 'Utensils',
                          'tpl-pantry': 'Utensils',
                          'tpl-tv-console': 'Tv',
                          'tpl-bookshelf': 'Tv',
                          'tpl-reception-counter': 'ConciergeBell',
                          'tpl-bathroom-cabinet': 'Bath',
                          'tpl-vanity': 'Bath',
                          'tpl-headboard-bed': 'Bed',
                          'tpl-wine-bar': 'Wine',
                          'tpl-display-cabinet': 'Tv',
                          'tpl-study-table': 'Laptop',
                          'tpl-office-desk': 'Laptop',
                          'tpl-cashier-counter': 'ConciergeBell',
                          'tpl-storage-cabinet': 'Tv',
                          'tpl-shoe-cabinet': 'Shirt',
                          'tpl-laundry-cabinet': 'Utensils',
                          'tpl-hotel-furniture': 'Bed',
                          'tpl-retail-furniture': 'ConciergeBell',
                          'tpl-office-furniture': 'Laptop',
                          'tpl-hospital-furniture': 'ConciergeBell',
                          'tpl-custom-furniture': 'Hammer'
                        });
                      }
                    }}
                    className="text-[10px] text-danger hover:underline font-bold"
                  >
                    รีเซ็ตสัญลักษณ์ไอคอนทั้งหมด
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-slate-50/50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                  <div className="space-y-1 w-full sm:w-72 text-left">
                    <label className="text-[10px] text-slate-400 font-bold block">เลือกแม่แบบเฟอร์นิเจอร์</label>
                    <select
                      value={customizerSelectedTplId}
                      onChange={(e) => setCustomizerSelectedTplId(e.target.value)}
                      className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none font-bold"
                    >
                      {templates.map(t => (
                        <option key={t.id} value={t.id}>{t.name} ({t.category})</option>
                      ))}
                    </select>
                  </div>
                  
                  {/* Selected Template Controls */}
                  {(() => {
                    const tpl = templates.find(t => t.id === customizerSelectedTplId);
                    if (!tpl) return null;
                    const iconValue = templateIcons[tpl.id] || 'Hammer';
                    const isCustomImage = iconValue.startsWith('http') || iconValue.startsWith('/') || iconValue.startsWith('data:image') || iconValue.startsWith('blob:') || iconValue.includes('.');
                    const CurrentIcon = !isCustomImage ? (iconMap[iconValue] || Hammer) : null;
                    
                    return (
                      <div className="flex-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full text-left">
                        {/* Current Icon Preview */}
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center border border-accent/25 overflow-hidden flex-shrink-0">
                            {isCustomImage ? (
                              <img src={iconValue} alt="Custom" className="h-6 w-6 object-contain rounded-md" />
                            ) : (
                              CurrentIcon && <CurrentIcon className="h-5 w-5 text-accent-dark dark:text-accent" />
                            )}
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold block">สัญลักษณ์ปัจจุบัน</span>
                            <span className="font-extrabold text-slate-800 dark:text-white">{tpl.name}</span>
                          </div>
                        </div>

                        {/* Control actions */}
                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Lucide selector */}
                          <select
                            value={isCustomImage ? '' : iconValue}
                            onChange={(e) => {
                              const newVal = e.target.value;
                              if (newVal) {
                                setTemplateIcons(prev => ({
                                  ...prev,
                                  [tpl.id]: newVal
                                }));
                              }
                            }}
                            className="bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 text-slate-700 dark:text-slate-300 focus:outline-none font-bold"
                          >
                            {isCustomImage && <option value="">(รูปภาพภายนอก)</option>}
                            {Object.keys(iconMap).map(key => (
                              <option key={key} value={key}>{key}</option>
                            ))}
                          </select>

                          {/* Image File Uploader */}
                          <label className="cursor-pointer bg-slate-900 text-white dark:bg-slate-800 border dark:border-slate-700 px-3 py-1.5 rounded font-bold hover:bg-accent hover:text-slate-900 transition-all flex items-center gap-1.5">
                            <Upload className="h-3.5 w-3.5" /> อัปภาพ
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onload = (event) => {
                                    const base64 = event.target?.result as string;
                                    setTemplateIcons(prev => ({
                                      ...prev,
                                      [tpl.id]: base64
                                    }));
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                          </label>

                          {/* Link URL Prompt */}
                          <button
                            onClick={() => {
                              const url = prompt('ระบุ URL ของรูปภาพจากภายนอก:', isCustomImage ? iconValue : '');
                              if (url !== null) {
                                setTemplateIcons(prev => ({
                                  ...prev,
                                  [tpl.id]: url || 'Hammer'
                                }));
                              }
                            }}
                            className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-750 dark:text-slate-305 px-3 py-1.5 rounded border dark:border-slate-700 font-bold transition-all flex items-center gap-1.5"
                          >
                            <Link2 className="h-3.5 w-3.5" /> ใส่ลิงก์ URL
                          </button>

                          {/* Delete/Reset */}
                          <button
                            onClick={() => {
                              if (confirm('คุณต้องการรีเซ็ตไอคอนของแม่แบบนี้กลับไปเป็นแบบไอคอนเริ่มต้นใช่หรือไม่?')) {
                                setTemplateIcons(prev => {
                                  const copy = { ...prev };
                                  delete copy[tpl.id];
                                  return copy;
                                });
                              }
                            }}
                            className="text-danger hover:underline font-bold px-2 py-1"
                          >
                            รีเซ็ตไอคอน
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Furniture Template Manager */}
              <div className="space-y-4 pt-6 border-t border-slate-100 dark:border-slate-800">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4 text-accent" /> จัดการโครงสร้างเทมเพลตเฟอร์นิเจอร์ (Furniture Template Manager)
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">เพิ่ม ลบ หรือแก้ไขเทมเพลตตั้งต้นที่จะไปปรากฏในคลัง (Template Library) และหน้าการคิด BOQ</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        if (confirm('คุณต้องการรีเซ็ตโครงสร้างเทมเพลตเฟอร์นิเจอร์ทั้งหมดกลับเป็นค่าเริ่มต้นโรงงานใช่หรือไม่? (การตั้งค่าที่เพิ่มมาใหม่จะสูญหาย)')) {
                          setTemplates(mockTemplates);
                        }
                      }}
                      className="text-[10px] text-danger hover:underline font-bold"
                    >
                      รีเซ็ตเทมเพลตทั้งหมด
                    </button>
                    <button
                      onClick={() => {
                        const newTplId = 'tpl-custom-' + Date.now();
                        setEditingTemplate({
                          id: newTplId,
                          name: 'เทมเพลตสั่งทำพิเศษใหม่',
                          category: 'เฟอร์นิเจอร์สั่งทำพิเศษ',
                          defaultWidth: 1500,
                          defaultHeight: 2000,
                          defaultDepth: 600,
                          materialIds: [materials[0]?.id || ''],
                          hardwareIds: []
                        });
                        setTemplateIcons(prev => ({
                          ...prev,
                          [newTplId]: 'Hammer'
                        }));
                      }}
                      className="bg-accent hover:bg-accent-dark text-slate-900 px-3 py-1.5 rounded-lg text-xs font-black shadow-luxury transition-all flex items-center gap-1"
                    >
                      <Plus className="h-3.5 w-3.5" /> เพิ่มเทมเพลตใหม่
                    </button>
                  </div>
                </div>

                {/* Edit Form (if active) */}
                {editingTemplate && (
                  <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-5 border border-accent/25 space-y-4">
                    <div className="flex justify-between items-center border-b dark:border-slate-800 pb-2">
                      <h5 className="font-bold text-xs text-accent">
                        {templates.some(t => t.id === editingTemplate.id) ? 'แก้ไขเทมเพลตเฟอร์นิเจอร์' : 'เพิ่มเทมเพลตใหม่'} (รหัสโมเดล: {editingTemplate.id})
                      </h5>
                      <button 
                        onClick={() => setEditingTemplate(null)}
                        className="text-[10px] text-slate-400 hover:text-slate-200"
                      >
                        ปิดหน้าต่าง [X]
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      {/* Name */}
                      <div className="space-y-1">
                        <label className="text-slate-400 font-bold block">ชื่อโมเดลเฟอร์นิเจอร์</label>
                        <input
                          type="text"
                          value={editingTemplate.name}
                          onChange={(e) => setEditingTemplate({ ...editingTemplate, name: e.target.value })}
                          className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none focus:ring-1 focus:ring-accent"
                          placeholder="ระบุชื่อเทมเพลต..."
                        />
                      </div>

                      {/* Category */}
                      <div className="space-y-1">
                        <label className="text-slate-400 font-bold block">หมวดหมู่หลัก</label>
                        <select
                          value={editingTemplate.category}
                          onChange={(e) => setEditingTemplate({ ...editingTemplate, category: e.target.value })}
                          className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                        >
                          {[
                            'ตู้เสื้อผ้า & Walk-in Closet',
                            'ห้องครัว & Pantry',
                            'ตู้วางทีวี & ตู้โชว์',
                            'เคาน์เตอร์บริการ & Counter',
                            'โต๊ะทำงาน & ตู้เอกสาร',
                            'โต๊ะแป้ง & ตู้ห้องน้ำ',
                            'เตียง & แผงหัวเตียง',
                            'มินิบาร์ & ตู้ไวน์',
                            'เฟอร์นิเจอร์สั่งทำพิเศษ'
                          ].map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>

                      {/* Default Dimensions */}
                      <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-1">
                          <label className="text-slate-400 font-bold block">กว้างเริ่มต้น (มม.)</label>
                          <input
                            type="number"
                            value={editingTemplate.defaultWidth}
                            onChange={(e) => setEditingTemplate({ ...editingTemplate, defaultWidth: parseInt(e.target.value) || 0 })}
                            className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-slate-400 font-bold block">สูงเริ่มต้น (มม.)</label>
                          <input
                            type="number"
                            value={editingTemplate.defaultHeight}
                            onChange={(e) => setEditingTemplate({ ...editingTemplate, defaultHeight: parseInt(e.target.value) || 0 })}
                            className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-slate-400 font-bold block">ลึกเริ่มต้น (มม.)</label>
                          <input
                            type="number"
                            value={editingTemplate.defaultDepth}
                            onChange={(e) => setEditingTemplate({ ...editingTemplate, defaultDepth: parseInt(e.target.value) || 0 })}
                            className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs border-t dark:border-slate-800 pt-3">
                      {/* Materials Sourcing Binding */}
                      <div className="space-y-2">
                        <span className="text-slate-400 font-bold block">การจับคู่กับวัสดุหลัก (Materials Mapping)</span>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-500 font-bold block">1. วัสดุโครงตู้หลัก</label>
                            <select
                              value={editingTemplate.materialIds[0] || ''}
                              onChange={(e) => {
                                const newMatIds = [...editingTemplate.materialIds];
                                newMatIds[0] = e.target.value;
                                setEditingTemplate({ ...editingTemplate, materialIds: newMatIds });
                              }}
                              className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2 py-1.5 dark:text-white focus:outline-none text-[11px]"
                            >
                              <option value="">(เลือกวัสดุ)</option>
                              {materials.map(mat => (
                                <option key={mat.id} value={mat.id}>{mat.name} ({mat.color})</option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-500 font-bold block">2. วัสดุแผ่นหลัง / ท็อป</label>
                            <select
                              value={editingTemplate.materialIds[1] || ''}
                              onChange={(e) => {
                                const newMatIds = [...editingTemplate.materialIds];
                                newMatIds[1] = e.target.value;
                                setEditingTemplate({ ...editingTemplate, materialIds: newMatIds });
                              }}
                              className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2 py-1.5 dark:text-white focus:outline-none text-[11px]"
                            >
                              <option value="">(เลือกวัสดุ - ไม่บังคับ)</option>
                              {materials.map(mat => (
                                <option key={mat.id} value={mat.id}>{mat.name} ({mat.color})</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Hardware Binding */}
                      <div className="space-y-2">
                        <span className="text-slate-400 font-bold block">การจับคู่อุปกรณ์ฟิตติ้ง (Hardware Mapping)</span>
                        <div className="border rounded-lg dark:border-slate-800 max-h-24 overflow-y-auto bg-white dark:bg-slate-800/40 p-2 space-y-1">
                          {editingTemplate.hardwareIds.length === 0 ? (
                            <div className="text-[10px] text-slate-500 italic p-1 text-center">ยังไม่มีการผูกฟิตติ้ง (คิดเฉพาะค่าไม้และค่าแรง)</div>
                          ) : (
                            editingTemplate.hardwareIds.map((hw, idx) => {
                              const hwItem = hardwareList.find(h => h.id === hw.hardwareId);
                              return (
                                <div key={idx} className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 p-1.5 rounded border dark:border-slate-800/50 text-[10px]">
                                  <span className="font-bold text-slate-700 dark:text-slate-300">
                                    {hwItem ? `${hwItem.brand} - ${hwItem.name}` : hw.hardwareId}
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <span>จำนวน: <strong>{hw.quantity}</strong></span>
                                    <button 
                                      onClick={() => {
                                        const newHws = editingTemplate.hardwareIds.filter((_, i) => i !== idx);
                                        setEditingTemplate({ ...editingTemplate, hardwareIds: newHws });
                                      }}
                                      className="text-danger hover:underline font-bold"
                                    >
                                      ลบ
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>

                        {/* Add Hardware Row */}
                        <div className="flex items-center gap-2">
                          <select
                            id="add-hw-select"
                            className="bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2 py-1 dark:text-white text-[11px] flex-1"
                          >
                            <option value="">-- เลือกฟิตติ้งที่จะผูก --</option>
                            {hardwareList.map(h => (
                              <option key={h.id} value={h.id}>{h.brand} - {h.name} ({h.cost}.-)</option>
                            ))}
                          </select>
                          <input 
                            type="number" 
                            id="add-hw-qty"
                            defaultValue={4}
                            min={1}
                            className="bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2 py-1 dark:text-white text-[11px] w-12 text-center"
                          />
                          <button
                            onClick={() => {
                              const selEl = document.getElementById('add-hw-select') as HTMLSelectElement;
                              const qtyEl = document.getElementById('add-hw-qty') as HTMLInputElement;
                              const hwId = selEl?.value;
                              const qty = parseInt(qtyEl?.value) || 0;
                              if (hwId && qty > 0) {
                                const existsIdx = editingTemplate.hardwareIds.findIndex(h => h.hardwareId === hwId);
                                let newHws = [...editingTemplate.hardwareIds];
                                if (existsIdx > -1) {
                                  newHws[existsIdx].quantity += qty;
                                } else {
                                  newHws.push({ hardwareId: hwId, quantity: qty });
                                }
                                setEditingTemplate({ ...editingTemplate, hardwareIds: newHws });
                                selEl.value = '';
                                qtyEl.value = '4';
                              } else {
                                alert('กรุณาเลือกฟิตติ้งระบุจำนวน');
                              }
                            }}
                            className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 px-2.5 py-1.5 rounded font-bold text-[10px]"
                          >
                            ผูกฟิตติ้ง
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="flex justify-end gap-2 border-t dark:border-slate-800 pt-3">
                      <button
                        onClick={() => setEditingTemplate(null)}
                        className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all"
                      >
                        ยกเลิก
                      </button>
                      <button
                        onClick={() => {
                          if (!editingTemplate.name.trim()) {
                            alert('กรุณากรอกชื่อโมเดล');
                            return;
                          }
                          // Add template to templates list state
                          setTemplates(prev => {
                            const exists = prev.some(t => t.id === editingTemplate.id);
                            if (exists) {
                              return prev.map(t => t.id === editingTemplate.id ? editingTemplate : t);
                            } else {
                              return [...prev, editingTemplate];
                            }
                          });
                          setManagerSelectedTplId(editingTemplate.id);
                          setEditingTemplate(null);
                          alert('บันทึกข้อมูลเทมเพลตเฟอร์นิเจอร์สำเร็จ!');
                        }}
                        className="bg-accent hover:bg-accent-dark text-slate-900 px-4 py-1.5 rounded-lg text-xs font-black shadow-luxury transition-all"
                      >
                        บันทึกโครงสร้าง
                      </button>
                    </div>
                  </div>
                )}

                {/* Templates List Dropdown Selector */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-slate-50/50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                  <div className="space-y-1 w-full sm:w-72 text-left">
                    <label className="text-[10px] text-slate-400 font-bold block">เลือกโครงสร้างเทมเพลตเฟอร์นิเจอร์</label>
                    <select
                      value={managerSelectedTplId}
                      onChange={(e) => {
                        setManagerSelectedTplId(e.target.value);
                        const tpl = templates.find(t => t.id === e.target.value);
                        if (tpl) {
                          setEditingTemplate(tpl);
                        }
                      }}
                      className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none font-bold"
                    >
                      {templates.map(t => (
                        <option key={t.id} value={t.id}>{t.name} ({t.category})</option>
                      ))}
                    </select>
                  </div>

                  {/* Actions for Selected Template */}
                  {(() => {
                    const tpl = templates.find(t => t.id === managerSelectedTplId);
                    if (!tpl) return null;
                    const matNames = tpl.materialIds.map(id => {
                      const mat = materials.find(m => m.id === id);
                      return mat ? mat.color : null;
                    }).filter(Boolean).join(' + ');
                    const totalHwCount = tpl.hardwareIds.reduce((sum, h) => sum + h.quantity, 0);

                    return (
                      <div className="flex-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full text-left">
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold block">รายละเอียดเริ่มต้น</span>
                          <div className="font-bold text-slate-800 dark:text-white flex items-center gap-1.5 flex-wrap">
                            <span>{tpl.name}</span>
                            <span className="text-slate-400 font-normal">|</span>
                            <span>{tpl.defaultWidth}x{tpl.defaultHeight}x{tpl.defaultDepth} มม.</span>
                            <span className="text-slate-400 font-normal">|</span>
                            <span className="text-slate-500 font-semibold">{matNames || 'ไม่ระบุวัสดุ'}</span>
                            <span className="text-slate-400 font-normal">|</span>
                            <span className="text-slate-500 font-semibold">{totalHwCount > 0 ? `ฟิตติ้ง ${totalHwCount} ชิ้น` : 'ไม่มีฟิตติ้ง'}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setEditingTemplate(tpl)}
                            className="bg-slate-900 hover:bg-accent text-white hover:text-slate-900 px-3.5 py-1.5 rounded font-bold transition-all"
                          >
                            แก้ไขโครงสร้างตู้
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`คุณต้องการลบเทมเพลต "${tpl.name}" ใช่หรือไม่?`)) {
                                const remaining = templates.filter(t => t.id !== tpl.id);
                                setTemplates(remaining);
                                if (remaining.length > 0) {
                                  setManagerSelectedTplId(remaining[0].id);
                                }
                              }
                            }}
                            className="text-danger hover:underline font-bold px-2 py-1"
                          >
                            ลบเทมเพลต
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* TABS: QUOTATIONS */}
          {activeTab === 'quotations' && (() => {
            const filteredQuotations = quotations.filter(q => {
              const matchesSearch = q.code.toLowerCase().includes(quotationSearchQuery.toLowerCase()) ||
                                    q.customerName.toLowerCase().includes(quotationSearchQuery.toLowerCase()) ||
                                    q.projectName.toLowerCase().includes(quotationSearchQuery.toLowerCase());
              const matchesStatus = quotationStatusFilter === 'all' || q.status === quotationStatusFilter;
              return matchesSearch && matchesStatus;
            });

            const activeQuotation = quotations.find(q => q.id === selectedQuotationId) || quotations[0];

            const handleDeleteQuotation = (id: string) => {
              if (confirm('คุณต้องการลบใบเสนอราคานี้ใช่หรือไม่?')) {
                const updated = quotations.filter(q => q.id !== id);
                setQuotations(updated);
                if (firebaseDb) {
                  deleteFromFirestore(firebaseDb, 'quotations', id)
                    .catch(err => console.error('Firestore delete quotation failed:', err));
                }
                if (selectedQuotationId === id) {
                  setSelectedQuotationId(updated[0]?.id || null);
                }
                alert('ลบใบเสนอราคาเรียบร้อยแล้ว');
              }
            };

            const handleSave = (updated: Quotation) => {
              if (quotations.some(q => q.id === updated.id)) {
                setQuotations(quotations.map(q => q.id === updated.id ? updated : q));
              } else {
                setQuotations([...quotations, updated]);
              }
              if (firebaseDb) {
                uploadToFirestore(firebaseDb, 'quotations', updated.id, updated)
                  .catch(err => console.error('Firestore save quotation failed:', err));
              }
              setEditingQuotation(null);
              setIsCreatingQuotation(false);
              setSelectedQuotationId(updated.id);
              alert('บันทึกใบเสนอราคาเรียบร้อยแล้ว');
            };

            const startCreate = () => {
              const nextNum = quotations.length + 1;
              const newCode = `QT-2026-${String(nextNum).padStart(4, '0')}`;
              const blank: Quotation = {
                id: `qt-${Date.now()}`,
                code: newCode,
                customerName: '',
                customerPhone: '',
                customerEmail: '',
                customerAddress: '',
                projectName: '',
                roomName: '',
                createdAt: new Date().toISOString().split('T')[0],
                validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                status: 'draft',
                items: [],
                costBreakdown: {
                  materialCost: 0,
                  hardwareCost: 0,
                  laborCost: 0,
                  machineCost: 0,
                  installationCost: 0,
                  transportationCost: 0,
                  paintingCost: 0,
                  overheadCost: 0,
                  subTotal: 0,
                  profitMargin: 25,
                  profitAmount: 0,
                  vatRate: 7,
                  vatAmount: 0,
                  discount: 0,
                  grandTotal: 0
                },
                notes: '',
                signatureName: signatureName || 'คุณปิยะพงษ์ ทรัพย์โสภณ',
                paymentTerms: 'มัดจำ 40% ก่อนเริ่มงาน, 40% หลังส่งหน้างานโครงสร้าง, 20% หลังติดตั้งเสร็จสมบูรณ์'
              };
              setEditingQuotation(blank);
              setIsCreatingQuotation(true);
            };

            const startEdit = (q: Quotation) => {
              setEditingQuotation({ ...q });
              setIsCreatingQuotation(false);
            };

            const handlePopulateFromBOQ = () => {
              if (!editingQuotation) return;
              
              // Find matching customer info
              const matchedCustomer = customers.find(c => c.name === currentProject.customerName);
              
              const populated: Quotation = {
                ...editingQuotation,
                customerName: currentProject.customerName || '',
                customerPhone: matchedCustomer?.phone || '',
                customerEmail: matchedCustomer?.email || '',
                customerAddress: matchedCustomer?.address || '',
                projectName: currentProject.name || '',
                roomName: currentProject.roomName || '',
                items: boqItems.length > 0 ? [...boqItems] : [],
                costBreakdown: costBreakdown ? { ...costBreakdown, discount: discount } : { ...editingQuotation.costBreakdown, discount: discount },
                signatureName: signatureName
              };
              
              setEditingQuotation(populated);
              alert('ดึงข้อมูลจากเครื่องคำนวณ BOQ ล่าสุดสำเร็จแล้ว!');
            };

            const handleItemChange = (itemId: string, field: keyof BOQItem, value: any) => {
              if (!editingQuotation) return;
              const updatedItems = editingQuotation.items.map(item => {
                if (item.id === itemId) {
                  const updatedItem = { ...item, [field]: value };
                  if (field === 'quantity' || field === 'unitPrice') {
                    const qty = field === 'quantity' ? parseFloat(value) || 0 : item.quantity;
                    const price = field === 'unitPrice' ? parseFloat(value) || 0 : item.unitPrice;
                    updatedItem.totalPrice = qty * price;
                  }
                  return updatedItem;
                }
                return item;
              });

              // Recalculate billing
              const subTotal = updatedItems.reduce((sum, item) => sum + item.totalPrice, 0);
              const profitMargin = editingQuotation.costBreakdown.profitMargin;
              const profitAmount = subTotal * (profitMargin / 100);
              const disc = editingQuotation.costBreakdown.discount;
              const vatRate = editingQuotation.costBreakdown.vatRate;
              const totalBeforeVat = subTotal + profitAmount - disc;
              const vatAmount = totalBeforeVat * (vatRate / 100);
              const grandTotal = totalBeforeVat + vatAmount;

              setEditingQuotation({
                ...editingQuotation,
                items: updatedItems,
                costBreakdown: {
                  ...editingQuotation.costBreakdown,
                  subTotal,
                  profitAmount,
                  grandTotal,
                  vatAmount
                }
              });
            };

            const handleBillingFactorChange = (field: 'profitMargin' | 'discount' | 'vatRate', value: number) => {
              if (!editingQuotation) return;
              const breakdown = { ...editingQuotation.costBreakdown };
              if (field === 'profitMargin') breakdown.profitMargin = value;
              if (field === 'discount') breakdown.discount = value;
              if (field === 'vatRate') breakdown.vatRate = value;

              const subTotal = breakdown.subTotal;
              breakdown.profitAmount = subTotal * (breakdown.profitMargin / 100);
              const totalBeforeVat = subTotal + breakdown.profitAmount - breakdown.discount;
              breakdown.vatAmount = totalBeforeVat * (breakdown.vatRate / 100);
              breakdown.grandTotal = totalBeforeVat + breakdown.vatAmount;

              setEditingQuotation({
                ...editingQuotation,
                costBreakdown: breakdown
              });
            };

            const addBlankItem = (type: 'material' | 'hardware' | 'labor' | 'service') => {
              if (!editingQuotation) return;
              const newItem: BOQItem = {
                id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                name: type === 'material' ? 'วัสดุสั่งตัดใหม่' : type === 'hardware' ? 'อุปกรณ์ฟิตติ้งติดตั้ง' : type === 'labor' ? 'ค่าแรงประกอบช่างฝีมือ' : 'ค่าบริการขนส่งและติดตั้งหน้างาน',
                materialName: '-',
                thickness: 0,
                width: 0,
                height: 0,
                quantity: 1,
                unit: type === 'material' ? 'แผ่น' : type === 'hardware' ? 'ชิ้น' : 'รายการ',
                areaSqm: 0,
                unitPrice: 0,
                totalPrice: 0,
                type: type
              };
              setEditingQuotation({
                ...editingQuotation,
                items: [...editingQuotation.items, newItem]
              });
            };

            const removeLineItem = (itemId: string) => {
              if (!editingQuotation) return;
              const updatedItems = editingQuotation.items.filter(item => item.id !== itemId);
              
              // Recalculate
              const subTotal = updatedItems.reduce((sum, item) => sum + item.totalPrice, 0);
              const profitMargin = editingQuotation.costBreakdown.profitMargin;
              const profitAmount = subTotal * (profitMargin / 100);
              const disc = editingQuotation.costBreakdown.discount;
              const vatRate = editingQuotation.costBreakdown.vatRate;
              const totalBeforeVat = subTotal + profitAmount - disc;
              const vatAmount = totalBeforeVat * (vatRate / 100);
              const grandTotal = totalBeforeVat + vatAmount;

              setEditingQuotation({
                ...editingQuotation,
                items: updatedItems,
                costBreakdown: {
                  ...editingQuotation.costBreakdown,
                  subTotal,
                  profitAmount,
                  grandTotal,
                  vatAmount
                }
              });
            };

            return (
              <div className="space-y-6">
                <style>{`
                  @media print {
                    body * {
                      visibility: hidden;
                    }
                    #printable-quotation-sheet, #printable-quotation-sheet * {
                      visibility: visible;
                    }
                    #printable-quotation-sheet {
                      position: absolute;
                      left: 0;
                      top: 0;
                      width: 100%;
                      border: none !important;
                      box-shadow: none !important;
                      background: white !important;
                      color: black !important;
                      padding: 20px !important;
                      margin: 0 !important;
                    }
                    .print\\:hidden {
                      display: none !important;
                    }
                  }
                `}</style>

                {/* Dashboard Header */}
                <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 dark:from-slate-950 dark:via-card-dark dark:to-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 relative overflow-hidden shadow-luxury flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-left text-white print:hidden">
                  <div className="absolute right-0 top-0 -mt-10 -mr-10 w-32 h-32 rounded-full bg-accent/5 blur-2xl pointer-events-none" />
                  <div className="flex items-center gap-3 relative z-10">
                    <div className="p-3 bg-accent/15 rounded-xl border border-accent/20 text-accent">
                      <ReceiptText className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base tracking-tight text-white flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                        ระบบจัดการใบเสนอราคาและสัญญาว่าจ้าง (Quotation Manager)
                      </h3>
                      <p className="text-xs text-slate-355 font-medium">คลังประวัติใบเสนอราคา ออกเอกสารสัญญา และสแกนชำระมัดจำ</p>
                    </div>
                  </div>
                  <button 
                    onClick={startCreate}
                    className="relative z-10 flex items-center gap-1.5 bg-accent hover:bg-accent-dark text-slate-955 px-4.5 py-2.5 rounded-xl text-xs font-black shadow-luxury transition-all w-full md:w-auto justify-center"
                  >
                    <Plus className="h-4 w-4" /> สร้างใบเสนอราคาใหม่
                  </button>
                </div>

                {/* Main Split-Pane */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  {/* Left Column - List */}
                  <div className="space-y-4 print:hidden">
                    {/* Search and Filters */}
                    <div className="bg-white dark:bg-card-dark rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                        <input
                          type="text"
                          placeholder="ค้นหาชื่อลูกค้า, เลขที่, โครงการ..."
                          value={quotationSearchQuery}
                          onChange={(e) => setQuotationSearchQuery(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-accent"
                        />
                      </div>
                      
                      {/* Filter Badges */}
                      <div className="flex flex-wrap gap-1">
                        {(['all', 'draft', 'sent', 'approved', 'rejected'] as const).map(status => (
                          <button
                            key={status}
                            onClick={() => setQuotationStatusFilter(status)}
                            className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all ${
                              quotationStatusFilter === status
                                ? 'bg-accent text-slate-900 shadow'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                          >
                            {status === 'all' ? 'ทั้งหมด' :
                             status === 'draft' ? 'แบบร่าง' :
                             status === 'sent' ? 'ส่งแล้ว' :
                             status === 'approved' ? 'อนุมัติ' : 'ปฏิเสธ'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Quotation Cards List */}
                    <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                      {filteredQuotations.length === 0 ? (
                        <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800/80 p-8 text-center text-slate-400 text-xs font-semibold">
                          ไม่พบข้อมูลใบเสนอราคาตามตัวกรอง
                        </div>
                      ) : (
                        filteredQuotations.map(q => {
                          const isSelected = activeQuotation?.id === q.id;
                          return (
                            <div
                              key={q.id}
                              onClick={() => {
                                setSelectedQuotationId(q.id);
                                setEditingQuotation(null);
                                setIsCreatingQuotation(false);
                              }}
                              className={`bg-white dark:bg-card-dark rounded-xl p-4 border transition-all cursor-pointer flex justify-between items-start ${
                                isSelected
                                  ? 'border-accent shadow-luxury ring-1 ring-accent'
                                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-750'
                              }`}
                            >
                              <div className="space-y-2 overflow-hidden flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-black text-slate-800 dark:text-white font-mono">{q.code}</span>
                                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                                    q.status === 'approved' ? 'bg-success/20 text-success' :
                                    q.status === 'sent' ? 'bg-warning/20 text-warning' :
                                    q.status === 'rejected' ? 'bg-danger/20 text-danger' :
                                    'bg-slate-200 dark:bg-slate-800 text-slate-500'
                                  }`}>
                                    {q.status === 'approved' ? 'Approved' :
                                     q.status === 'sent' ? 'Sent' :
                                     q.status === 'rejected' ? 'Rejected' : 'Draft'}
                                  </span>
                                </div>
                                <h4 className="font-bold text-xs text-slate-800 dark:text-white truncate">{q.customerName}</h4>
                                <p className="text-[10px] text-slate-400 truncate">{q.projectName}</p>
                                <span className="font-mono text-accent font-extrabold text-xs block">
                                  {q.costBreakdown.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿
                                </span>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteQuotation(q.id);
                                }}
                                className="p-1.5 text-slate-400 hover:text-red-500 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                                title="ลบใบเสนอราคา"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Right Column - Viewer or Editor */}
                  <div className="xl:col-span-2 space-y-6">
                    {/* Editor Form Mode */}
                    {editingQuotation ? (
                      <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 print:hidden">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                          <div>
                            <h3 className="font-extrabold text-slate-800 dark:text-white text-base">
                              {isCreatingQuotation ? 'สร้างใบเสนอราคาใหม่' : `แก้ไขใบเสนอราคา ${editingQuotation.code}`}
                            </h3>
                            <p className="text-xs text-slate-400 mt-1">กรอกข้อมูลผู้ว่าจ้าง รายการคิดราคา และต้นทุนอย่างละเอียด</p>
                          </div>
                          
                          {/* Auto populate button */}
                          <button
                            type="button"
                            onClick={handlePopulateFromBOQ}
                            className="flex items-center gap-1.5 bg-gradient-to-r from-accent to-accent-light text-slate-900 px-3 py-1.5 rounded-lg text-xs font-bold shadow-md hover:brightness-105 transition-all"
                          >
                            <RefreshCw className="h-3.5 w-3.5" /> ดึงข้อมูลจาก BOQ ล่าสุด
                          </button>
                        </div>

                        {/* Editor Fields Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div className="space-y-1">
                            <label className="font-bold text-slate-400">เลขที่ใบเสนอราคา</label>
                            <input
                              type="text"
                              value={editingQuotation.code}
                              onChange={(e) => setEditingQuotation({ ...editingQuotation, code: e.target.value })}
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white font-mono"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-bold text-slate-400">สถานะเอกสาร</label>
                            <select
                              value={editingQuotation.status}
                              onChange={(e) => setEditingQuotation({ ...editingQuotation, status: e.target.value as any })}
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white"
                            >
                              <option value="draft">Draft - แบบร่าง</option>
                              <option value="sent">Sent - ส่งใบเสนอราคาแล้ว</option>
                              <option value="approved">Approved - อนุมัติเซ็นรับงาน</option>
                              <option value="rejected">Rejected - ลูกค้าปฏิเสธ</option>
                            </select>
                          </div>
                          
                          <div className="space-y-1">
                            <label className="font-bold text-slate-400">ชื่อลูกค้า</label>
                            <input
                              type="text"
                              value={editingQuotation.customerName}
                              onChange={(e) => setEditingQuotation({ ...editingQuotation, customerName: e.target.value })}
                              placeholder="เช่น คุณภัทรินทร์ สมบูรณ์ทรัพย์"
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-bold text-slate-400">เบอร์โทรศัพท์</label>
                            <input
                              type="text"
                              value={editingQuotation.customerPhone}
                              onChange={(e) => setEditingQuotation({ ...editingQuotation, customerPhone: e.target.value })}
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="font-bold text-slate-400">อีเมล</label>
                            <input
                              type="email"
                              value={editingQuotation.customerEmail}
                              onChange={(e) => setEditingQuotation({ ...editingQuotation, customerEmail: e.target.value })}
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-bold text-slate-400">ชื่อโครงการ</label>
                            <input
                              type="text"
                              value={editingQuotation.projectName}
                              onChange={(e) => setEditingQuotation({ ...editingQuotation, projectName: e.target.value })}
                              placeholder="เช่น The Bliss Residence"
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="font-bold text-slate-400">ห้องที่ติดตั้ง</label>
                            <input
                              type="text"
                              value={editingQuotation.roomName}
                              onChange={(e) => setEditingQuotation({ ...editingQuotation, roomName: e.target.value })}
                              placeholder="เช่น Master Bedroom"
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <label className="font-bold text-slate-400">วันที่สร้าง</label>
                              <input
                                type="date"
                                value={editingQuotation.createdAt.split('T')[0]}
                                onChange={(e) => setEditingQuotation({ ...editingQuotation, createdAt: e.target.value })}
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="font-bold text-slate-400">ยืนยันราคาถึง</label>
                              <input
                                type="date"
                                value={editingQuotation.validUntil.split('T')[0]}
                                onChange={(e) => setEditingQuotation({ ...editingQuotation, validUntil: e.target.value })}
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white"
                              />
                            </div>
                          </div>

                          <div className="md:col-span-2 space-y-1">
                            <label className="font-bold text-slate-400">ที่อยู่จัดส่งติดตั้ง</label>
                            <textarea
                              rows={2}
                              value={editingQuotation.customerAddress}
                              onChange={(e) => setEditingQuotation({ ...editingQuotation, customerAddress: e.target.value })}
                              placeholder="กรอกรายละเอียดสถานที่ติดตั้ง"
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white"
                            />
                          </div>
                        </div>

                        {/* Interactive Line Items CRUD */}
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <h4 className="font-extrabold text-slate-800 dark:text-white text-xs">รายการสินค้า / บริการรับจ้าง</h4>
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() => addBlankItem('material')}
                                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-350 px-2.5 py-1 rounded text-[10px] font-bold transition-all"
                              >
                                + วัสดุไม้
                              </button>
                              <button
                                type="button"
                                onClick={() => addBlankItem('hardware')}
                                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-350 px-2.5 py-1 rounded text-[10px] font-bold transition-all"
                              >
                                + อุปกรณ์ฟิตติ้ง
                              </button>
                              <button
                                type="button"
                                onClick={() => addBlankItem('labor')}
                                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-350 px-2.5 py-1 rounded text-[10px] font-bold transition-all"
                              >
                                + ค่าแรงช่าง
                              </button>
                              <button
                                type="button"
                                onClick={() => addBlankItem('service')}
                                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-350 px-2.5 py-1 rounded text-[10px] font-bold transition-all"
                              >
                                + ค่าติดตั้ง/ขนส่ง
                              </button>
                            </div>
                          </div>

                          <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-xl">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold">
                                  <th className="p-3">ประเภท</th>
                                  <th className="p-3 w-1/3">รายละเอียดสินค้า</th>
                                  <th className="p-3 text-center">จำนวน</th>
                                  <th className="p-3">หน่วย</th>
                                  <th className="p-3 text-right">ราคาต่อหน่วย</th>
                                  <th className="p-3 text-right">ยอดรวม</th>
                                  <th className="p-3 text-center">ลบ</th>
                                </tr>
                              </thead>
                              <tbody>
                                {editingQuotation.items.length === 0 ? (
                                  <tr>
                                    <td colSpan={7} className="p-8 text-center text-slate-400 font-semibold italic">
                                      ไม่มีรายการสินค้า กรุณากด "+ เพิ่มรายการ" หรือ "ดึงจาก BOQ ล่าสุด"
                                    </td>
                                  </tr>
                                ) : (
                                  editingQuotation.items.map((item, index) => (
                                    <tr key={item.id} className="border-b border-slate-100 dark:border-slate-800/80 hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                                      <td className="p-2">
                                        <select
                                          value={item.type}
                                          onChange={(e) => handleItemChange(item.id, 'type', e.target.value as any)}
                                          className="bg-white dark:bg-slate-800 border rounded p-1 text-[11px] text-slate-800 dark:text-white"
                                        >
                                          <option value="material">วัสดุ</option>
                                          <option value="hardware">ฟิตติ้ง</option>
                                          <option value="labor">ค่าแรง</option>
                                          <option value="service">ขนส่ง/บริการ</option>
                                        </select>
                                      </td>
                                      <td className="p-2">
                                        <input
                                          type="text"
                                          value={item.name}
                                          onChange={(e) => handleItemChange(item.id, 'name', e.target.value)}
                                          className="w-full bg-white dark:bg-slate-800 border rounded p-1 text-[11px] text-slate-800 dark:text-white"
                                        />
                                      </td>
                                      <td className="p-2 text-center">
                                        <input
                                          type="number"
                                          value={item.quantity}
                                          onChange={(e) => handleItemChange(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                                          className="w-14 bg-white dark:bg-slate-800 border rounded p-1 text-center font-mono text-[11px] text-slate-800 dark:text-white"
                                        />
                                      </td>
                                      <td className="p-2">
                                        <input
                                          type="text"
                                          value={item.unit}
                                          onChange={(e) => handleItemChange(item.id, 'unit', e.target.value)}
                                          className="w-14 bg-white dark:bg-slate-800 border rounded p-1 text-[11px] text-slate-800 dark:text-white"
                                        />
                                      </td>
                                      <td className="p-2 text-right">
                                        <input
                                          type="number"
                                          value={item.unitPrice}
                                          onChange={(e) => handleItemChange(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                                          className="w-20 bg-white dark:bg-slate-800 border rounded p-1 text-right font-mono text-[11px] text-slate-800 dark:text-white"
                                        />
                                      </td>
                                      <td className="p-2 text-right font-mono font-bold text-slate-800 dark:text-white">
                                        {item.totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                      </td>
                                      <td className="p-2 text-center">
                                        <button
                                          type="button"
                                          onClick={() => removeLineItem(item.id)}
                                          className="text-red-500 hover:text-red-750 p-1 rounded"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                      </td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Adjusters & Signatures */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                          {/* Left settings */}
                          <div className="space-y-4 text-xs">
                            <div className="grid grid-cols-3 gap-3">
                              <div className="space-y-1">
                                <label className="font-bold text-slate-400">กำไร (%)</label>
                                <input
                                  type="number"
                                  value={editingQuotation.costBreakdown.profitMargin}
                                  onChange={(e) => handleBillingFactorChange('profitMargin', parseInt(e.target.value) || 0)}
                                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-1.5 font-mono text-slate-800 dark:text-white"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="font-bold text-slate-400">ส่วนลดพิเศษ (฿)</label>
                                <input
                                  type="number"
                                  value={editingQuotation.costBreakdown.discount}
                                  onChange={(e) => handleBillingFactorChange('discount', parseInt(e.target.value) || 0)}
                                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-1.5 font-mono text-slate-800 dark:text-white"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="font-bold text-slate-400">VAT (%)</label>
                                <input
                                  type="number"
                                  value={editingQuotation.costBreakdown.vatRate}
                                  onChange={(e) => handleBillingFactorChange('vatRate', parseInt(e.target.value) || 0)}
                                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-1.5 font-mono text-slate-800 dark:text-white"
                                />
                              </div>
                            </div>
                            
                            <div className="space-y-1">
                              <label className="font-bold text-slate-400">เงื่อนไขการชำระเงิน</label>
                              <input
                                type="text"
                                value={editingQuotation.paymentTerms}
                                onChange={(e) => setEditingQuotation({ ...editingQuotation, paymentTerms: e.target.value })}
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="font-bold text-slate-400">ผู้จัดทำ/ผู้อนุมัติเสนอราคา</label>
                              <input
                                type="text"
                                value={editingQuotation.signatureName}
                                onChange={(e) => setEditingQuotation({ ...editingQuotation, signatureName: e.target.value })}
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="font-bold text-slate-400">หมายเหตุเอกสาร</label>
                              <input
                                type="text"
                                value={editingQuotation.notes}
                                onChange={(e) => setEditingQuotation({ ...editingQuotation, notes: e.target.value })}
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-2 text-slate-800 dark:text-white"
                              />
                            </div>
                          </div>

                          {/* Pricing totals */}
                          <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2 text-xs h-fit self-end">
                            <div className="flex justify-between font-semibold">
                              <span className="text-slate-400">ต้นทุนรวมสินค้า/บริการ:</span>
                              <span className="font-mono">{editingQuotation.costBreakdown.subTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿</span>
                            </div>
                            <div className="flex justify-between font-semibold">
                              <span className="text-slate-400">บวกอัตรากำไร ({editingQuotation.costBreakdown.profitMargin}%):</span>
                              <span className="font-mono text-success">+{editingQuotation.costBreakdown.profitAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿</span>
                            </div>
                            {editingQuotation.costBreakdown.discount > 0 && (
                              <div className="flex justify-between font-semibold">
                                <span className="text-slate-400">หักส่วนลดพิเศษ:</span>
                                <span className="font-mono text-danger">-{editingQuotation.costBreakdown.discount.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿</span>
                              </div>
                            )}
                            <div className="flex justify-between font-semibold">
                              <span className="text-slate-400">ภาษีมูลค่าเพิ่ม ({editingQuotation.costBreakdown.vatRate}%):</span>
                              <span className="font-mono">+{editingQuotation.costBreakdown.vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿</span>
                            </div>
                            <div className="flex justify-between font-black text-sm border-t border-slate-200 dark:border-slate-800 pt-2 text-accent-dark dark:text-accent">
                              <span>ราคาสุทธิรวมภาษี (Grand Total):</span>
                              <span className="font-mono">{editingQuotation.costBreakdown.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿</span>
                            </div>
                          </div>
                        </div>

                        {/* Save Cancel Buttons */}
                        <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingQuotation(null);
                              setIsCreatingQuotation(false);
                            }}
                            className="border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-xl text-xs font-bold transition-all"
                          >
                            ยกเลิก
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSave(editingQuotation)}
                            className="bg-accent hover:bg-accent-dark text-slate-900 px-4 py-2 rounded-xl text-xs font-black shadow-luxury transition-all"
                          >
                            <Save className="h-3.5 w-3.5 inline mr-1" /> บันทึกใบเสนอราคา
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Document Viewer Mode */
                      activeQuotation ? (
                        <div className="space-y-6">
                          {/* Luxury Document Wrapper */}
                          <div 
                            id="printable-quotation-sheet"
                            className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm space-y-6 text-slate-800 dark:text-slate-200"
                          >
                            
                            {/* Company Header Info inside Invoice layout */}
                            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
                              <div className="flex items-center gap-3">
                                <img 
                                  src="/logo.png" 
                                  alt="PP HOME BOQ PRO Logo" 
                                  className="h-12 w-12 rounded-lg border border-accent/40 shadow-luxury object-cover"
                                />
                                <div>
                                  <h2 className="text-lg font-black text-slate-900 dark:text-white">บริษัท พีพี โฮม จำกัด (มหาชน)</h2>
                                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">สำนักงานใหญ่: 123 อาคารพีพีทาวเวอร์ ถ.สุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110</p>
                                  <span className="text-[9px] text-slate-400 font-medium block">เลขประจำตัวผู้เสียภาษีอากร: 0105560123456 | โทร. 02-123-4567</span>
                                </div>
                              </div>
                              <div className="text-left sm:text-right w-full sm:w-auto">
                                <h1 className="text-xl font-black text-accent-dark dark:text-accent tracking-wider">ใบเสนอราคา / QUOTATION</h1>
                                <div className="text-xs space-y-0.5 mt-2">
                                  <p><span className="text-slate-400">เลขที่เอกสาร (No.):</span> <strong className="font-mono text-slate-800 dark:text-white">{activeQuotation.code}</strong></p>
                                  <p><span className="text-slate-400">วันที่ออก (Date):</span> <span className="font-mono">{activeQuotation.createdAt.split('T')[0]}</span></p>
                                  <p><span className="text-slate-400">ยืนยันราคาถึง (Valid Until):</span> <span className="font-mono text-danger">{activeQuotation.validUntil.split('T')[0]}</span></p>
                                </div>
                              </div>
                            </div>

                            {/* Customer / Site Info details */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800">
                              <div>
                                <strong className="text-slate-400 font-bold uppercase block mb-1">ผู้รับการเสนอราคา (Client Detail)</strong>
                                <p className="font-black text-slate-900 dark:text-white">{activeQuotation.customerName}</p>
                                <p className="text-slate-500 mt-1"><strong>โครงการ (Project):</strong> {activeQuotation.projectName}</p>
                                <p className="text-slate-500"><strong>จุดติดตั้ง (Location):</strong> {activeQuotation.roomName}</p>
                                <p className="text-slate-500"><strong>ติดต่อ (Contact):</strong> {activeQuotation.customerPhone} | {activeQuotation.customerEmail}</p>
                              </div>
                              <div>
                                <strong className="text-slate-400 font-bold uppercase block mb-1">เงื่อนไขและข้อกำหนด (Terms)</strong>
                                <p className="text-slate-700 dark:text-slate-300"><strong>การรับประกัน:</strong> รับประกันงานโครงสร้างตู้บิ้วอิน 1 ปีเต็ม</p>
                                <p className="text-slate-700 dark:text-slate-300 mt-1"><strong>เงื่อนไขชำระเงิน:</strong> {activeQuotation.paymentTerms}</p>
                                {activeQuotation.notes && (
                                  <p className="text-slate-500 mt-1"><strong>หมายเหตุ:</strong> {activeQuotation.notes}</p>
                                )}
                              </div>
                            </div>

                            {/* Address details */}
                            <div className="text-xs space-y-1">
                              <span className="text-slate-400 font-bold uppercase block">สถานที่ติดตั้งติดตั้งจริง (Site Address)</span>
                              <p className="text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-900/30 p-2.5 rounded border border-slate-100 dark:border-slate-850">
                                {activeQuotation.customerAddress || 'ไม่ได้ระบุสถานที่จัดส่งติดตั้ง'}
                              </p>
                            </div>

                            {/* Items Table */}
                            <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-xl">
                              <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold uppercase text-[10px]">
                                    <th className="p-3 text-center w-12">ลำดับ</th>
                                    <th className="p-3 w-1/2">รายละเอียดสินค้า/บริการจ้างเหมาติดตั้ง</th>
                                    <th className="p-3">ประเภท</th>
                                    <th className="p-3 text-center">จำนวน</th>
                                    <th className="p-3 text-center">หน่วย</th>
                                    <th className="p-3 text-right">ราคาต่อหน่วย</th>
                                    <th className="p-3 text-right">ยอดรวม (฿)</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {activeQuotation.items.length === 0 ? (
                                    <tr>
                                      <td colSpan={7} className="p-6 text-center text-slate-400 italic">
                                        ไม่มีรายการในใบเสนอราคานี้
                                      </td>
                                    </tr>
                                  ) : (
                                    activeQuotation.items.map((item, index) => (
                                      <tr key={item.id} className="border-b border-slate-100 dark:border-slate-800/80 hover:bg-slate-50/20 dark:hover:bg-slate-900/20">
                                        <td className="p-3 text-center font-bold text-slate-400">{index + 1}</td>
                                        <td className="p-3 font-semibold text-slate-800 dark:text-white">{item.name}</td>
                                        <td className="p-3 text-slate-400">
                                          {item.type === 'material' ? 'วัสดุไม้ HMR' :
                                           item.type === 'hardware' ? 'อุปกรณ์ fitting' :
                                           item.type === 'labor' ? 'ค่าแรงช่าง' : 'บริการขนส่ง/ประกอบ'}
                                        </td>
                                        <td className="p-3 text-center font-mono">{item.quantity}</td>
                                        <td className="p-3 text-center text-slate-500">{item.unit}</td>
                                        <td className="p-3 text-right font-mono">{item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                        <td className="p-3 text-right font-mono font-bold text-slate-800 dark:text-white">
                                          {item.totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                      </tr>
                                    ))
                                  )}
                                </tbody>
                              </table>
                            </div>

                            {/* Billing calculations grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                              {/* Baht Text reading string */}
                              <div className="flex flex-col justify-between h-full space-y-4">
                                <div className="bg-accent/5 dark:bg-accent/10 border border-accent/20 p-3 rounded-lg flex items-center gap-2">
                                  <span className="text-[10px] font-black text-accent-dark dark:text-accent uppercase">ตัวอักษร:</span>
                                  <span className="text-xs font-black text-slate-800 dark:text-slate-100">
                                    ({thaiBahtText(activeQuotation.costBreakdown.grandTotal)})
                                  </span>
                                </div>

                                {/* PromptPay QR Code block */}
                                <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800 flex items-center gap-4">
                                  <div className="h-16 w-16 bg-white p-1 rounded border border-slate-200 flex items-center justify-center flex-shrink-0">
                                    {/* Simulated QR block pattern */}
                                    <div className="h-full w-full bg-slate-800 rounded flex flex-wrap p-0.5 gap-0.5">
                                      {Array.from({ length: 9 }).map((_, idx) => (
                                        <div key={idx} className={`h-4.5 w-4.5 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-800'}`} />
                                      ))}
                                    </div>
                                  </div>
                                  <div>
                                    <span className="text-[8px] bg-accent/25 text-accent font-bold px-1.5 py-0.5 rounded">PromptPay QR</span>
                                    <h4 className="font-bold text-[11px] text-slate-800 dark:text-white mt-1">สแกนชำระมัดจำเริ่มต้น 40%</h4>
                                    <p className="text-[10px] text-slate-400 font-bold mt-0.5">ยอดจองมัดจำ: <span className="text-accent font-extrabold font-mono">{((activeQuotation.costBreakdown.grandTotal) * 0.4).toLocaleString(undefined, { maximumFractionDigits: 0 })} ฿</span></p>
                                  </div>
                                </div>
                              </div>

                              {/* Math calculator summary table */}
                              <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800 space-y-2 text-xs">
                                <div className="flex justify-between font-semibold">
                                  <span className="text-slate-400">มูลค่าราคาสินค้าก่อนกำไร:</span>
                                  <span className="font-mono">{activeQuotation.costBreakdown.subTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿</span>
                                </div>
                                <div className="flex justify-between font-semibold">
                                  <span className="text-slate-400">บวกกำไรดำเนินการ ({activeQuotation.costBreakdown.profitMargin}%):</span>
                                  <span className="font-mono text-success">+{activeQuotation.costBreakdown.profitAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿</span>
                                </div>
                                {activeQuotation.costBreakdown.discount > 0 && (
                                  <div className="flex justify-between font-semibold">
                                    <span className="text-slate-400">หักส่วนลดพิเศษ:</span>
                                    <span className="font-mono text-danger">-{activeQuotation.costBreakdown.discount.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿</span>
                                  </div>
                                )}
                                <div className="flex justify-between font-semibold">
                                  <span className="text-slate-400">ภาษีมูลค่าเพิ่ม ({activeQuotation.costBreakdown.vatRate}%):</span>
                                  <span className="font-mono">+{activeQuotation.costBreakdown.vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿</span>
                                </div>
                                <div className="flex justify-between font-black text-sm border-t border-slate-200 dark:border-slate-800 pt-2 text-accent-dark dark:text-accent">
                                  <span>ยอดเงินสุทธิรวมทั้งสิ้น:</span>
                                  <span className="font-mono">{activeQuotation.costBreakdown.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿</span>
                                </div>
                              </div>
                            </div>

                            {/* Digital Signatures and Stamps */}
                            <div className="border-t border-slate-100 dark:border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-6">
                              {/* Signature block client */}
                              <div className="text-center space-y-4 w-full sm:w-auto">
                                <span className="text-[10px] text-slate-400 font-bold block">ลงชื่ออนุมัติสั่งจ้าง (ลูกค้า)</span>
                                <div className="h-14 w-40 border-b border-slate-300 dark:border-slate-700 mx-auto"></div>
                                <p className="text-[10px] text-slate-400 font-bold mt-1">(........................................................)</p>
                              </div>

                              {/* Signature block company with luxury Stamp */}
                              <div className="relative text-center space-y-4 w-full sm:w-auto flex flex-col items-center justify-center">
                                {/* Luxury Stamp */}
                                <div className="absolute -top-4 -left-6 h-16 w-16 rounded-full border-4 border-accent/30 bg-accent/5 flex items-center justify-center text-[7px] text-accent/50 font-black uppercase rotate-12 select-none pointer-events-none">
                                  <div className="border border-dashed border-accent/40 rounded-full h-full w-full flex items-center justify-center text-center leading-tight">
                                    PP HOME<br/>APPROVED
                                  </div>
                                </div>
                                <span className="text-[10px] text-slate-400 font-bold block">ในนาม บริษัท พีพี โฮม จำกัด (มหาชน)</span>
                                <div className="font-mono italic font-black text-sm text-slate-800 dark:text-white h-14 flex items-end justify-center pb-2">
                                  {activeQuotation.signatureName}
                                </div>
                                <p className="text-[10px] text-slate-400 font-bold mt-1">ผู้เสนอราคา / ผู้อนุมัติโครงการ</p>
                              </div>
                            </div>
                          </div>

                          {/* Actions Panel */}
                          <div className="bg-white dark:bg-card-dark rounded-xl p-4 border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-wrap items-center justify-between gap-4 print:hidden">
                            <div className="flex items-center gap-2">
                              {/* Quick Change Status Dropdown */}
                              <span className="text-xs text-slate-400 font-bold">สถานะ:</span>
                              <select
                                value={activeQuotation.status}
                                onChange={(e) => {
                                  const val = e.target.value as any;
                                  const updatedQt = { ...activeQuotation, status: val };
                                  setQuotations(quotations.map(q => q.id === activeQuotation.id ? updatedQt : q));
                                  if (firebaseDb) {
                                    uploadToFirestore(firebaseDb, 'quotations', activeQuotation.id, updatedQt)
                                      .catch(err => console.error('Firestore status update failed:', err));
                                  }
                                }}
                                className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-1.5 text-xs text-slate-800 dark:text-white"
                              >
                                <option value="draft">Draft - แบบร่าง</option>
                                <option value="sent">Sent - ส่งเอกสารแล้ว</option>
                                <option value="approved">Approved - เซ็นสัญญาแล้ว</option>
                                <option value="rejected">Rejected - ยกเลิก/ปฏิเสธ</option>
                              </select>
                            </div>

                            <div className="flex items-center gap-2">
                              {/* Print button */}
                              <button
                                onClick={() => window.print()}
                                className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-350 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
                              >
                                <Printer className="h-3.5 w-3.5" /> พิมพ์ / บันทึก PDF
                              </button>

                              {/* Send email button */}
                              <a
                                href={`mailto:${activeQuotation.customerEmail}?subject=ใบเสนอราคาเลขที่ ${activeQuotation.code} จาก PP HOME&body=เรียนคุณ ${activeQuotation.customerName},%0D%0A%0D%0Aทาง บริษัท พีพี โฮม จำกัด (มหาชน) ได้จัดทำใบเสนอราคาสำหรับโครงการ ${activeQuotation.projectName} ในส่วนห้อง ${activeQuotation.roomName} เรียบร้อยแล้ว ยอดรวมสุทธิคือ ${activeQuotation.costBreakdown.grandTotal.toLocaleString()} บาทถ้วน%0D%0A%0D%0Aท่านสามารถตรวจสอบข้อมูลพิกัดและรายละเอียดใบเสนอราคาได้ในระบบออนไลน์%0D%0A%0D%0Aขอแสดงความนับถือ%0D%0APP HOME BOQ PRO`}
                                className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white dark:text-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
                              >
                                <MailPlus className="h-3.5 w-3.5 text-accent" /> ส่งอีเมลเสนอราคา
                              </a>

                              {/* Edit button */}
                              <button
                                onClick={() => startEdit(activeQuotation)}
                                className="flex items-center gap-1.5 bg-accent hover:bg-accent-dark text-slate-900 px-4 py-2 rounded-xl text-xs font-black shadow-luxury transition-all"
                              >
                                <Edit2 className="h-3.5 w-3.5" /> แก้ไขข้อมูลใบเสนอราคา
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800/80 p-12 text-center text-slate-400 font-bold text-xs print:hidden">
                          กรุณาเลือกใบเสนอราคาทางด้านซ้าย หรือกดปุ่ม "สร้างใบเสนอราคาใหม่"
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          
          {/* TABS: BOQ BUILDER (MAIN WIZARD) */}
          {activeTab === 'boq-builder' && (
            <div className="space-y-6">
              
              {/* Sticky 3D Preview Bar for Mobile */}
              <div className="lg:hidden sticky top-0 z-30 bg-white/95 dark:bg-card-dark/95 backdrop-blur border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-md mb-1 space-y-2 transition-all">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded bg-accent/15 text-accent">
                      <Calculator className="h-4 w-4" />
                    </span>
                    <div>
                      <h4 className="font-extrabold text-xs text-slate-800 dark:text-white leading-tight">
                        {templates.find(t => t.id === selectedTemplateId)?.name || 'ตู้บิ้วอิน'}
                      </h4>
                      <p className="text-[9px] text-slate-400 mt-0.5">
                        ขนาด: {width}x{height}x{depth} มม. | ขั้นตอน {wizardStep}/5
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <div>
                      <span className="text-[8px] text-slate-400 block font-extrabold uppercase">ราคารวมภาษี</span>
                      <span className="font-mono font-black text-xs text-accent">
                        {costBreakdown ? costBreakdown.grandTotal.toLocaleString() : 0} ฿
                      </span>
                    </div>
                    <button 
                      onClick={() => setShowMobile3DPreview(!showMobile3DPreview)}
                      className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 px-2 py-1 rounded text-[9px] font-bold text-slate-700 dark:text-slate-300 transition-all border dark:border-slate-800"
                    >
                      {showMobile3DPreview ? 'ซ่อน 3D ▲' : 'ดู 3D ▼'}
                    </button>
                  </div>
                </div>

                {showMobile3DPreview && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <WardrobeViewer 
                      width={width}
                      height={height}
                      depth={depth}
                      numDrawers={numDrawers}
                      numDoors={numDoors}
                      numShelves={numShelves}
                      woodColor={materials.find(m => m.id === selectedMainMaterialId)?.texture || '#D4AF37'}
                      materialName={materials.find(m => m.id === selectedMainMaterialId)?.name || 'HMR'}
                    />
                  </div>
                )}
              </div>

              {/* Wizard Steps Bar & Actions */}
              <div className="bg-white dark:bg-card-dark rounded-xl p-4 border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                
                {/* Mobile version of steps navigation bar */}
                <div className="flex lg:hidden items-center justify-between w-full border-b border-slate-100 dark:border-slate-800 pb-3 mb-1">
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        onClick={() => setWizardStep(num)}
                        className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                          wizardStep === num
                            ? 'bg-accent text-primary font-black shadow-luxury'
                            : wizardStep > num
                              ? 'bg-success/20 text-success'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                        }`}
                      >
                        {wizardStep > num ? '✓' : num}
                      </button>
                    ))}
                  </div>
                  <div className="text-right">
                    <span className="text-[8px] text-slate-400 font-bold block uppercase">ขั้นตอนปัจจุบัน</span>
                    <span className="text-xs font-black text-slate-800 dark:text-white">
                      {wizardStep === 1 ? '1. เลือกแบบ' :
                       wizardStep === 2 ? '2. กำหนดขนาด' :
                       wizardStep === 3 ? '3. วัสดุ & อุปกรณ์' :
                       wizardStep === 4 ? '4. ตรวจสอบ BOQ' :
                       '5. สรุปราคา'}
                    </span>
                  </div>
                </div>

                {/* Desktop version of steps navigation bar */}
                <div className="hidden lg:flex items-center gap-1.5 md:gap-3 flex-wrap">
                  {[
                    { num: 1, name: 'เลือกแบบ' },
                    { num: 2, name: 'กำหนดขนาด' },
                    { num: 3, name: 'วัสดุ & อุปกรณ์' },
                    { num: 4, name: 'ตรวจสอบ BOQ' },
                    { num: 5, name: 'สรุปราคา' }
                  ].map((step) => (
                    <button
                      key={step.num}
                      onClick={() => setWizardStep(step.num)}
                      className="flex items-center gap-1.5 text-xs font-bold"
                    >
                      <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] ${
                        wizardStep === step.num
                          ? 'bg-accent text-primary font-black shadow-luxury'
                          : wizardStep > step.num
                            ? 'bg-success/25 text-success'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      }`}>
                        {wizardStep > step.num ? '✓' : step.num}
                      </div>
                      <span className={wizardStep === step.num ? 'text-slate-800 dark:text-white font-extrabold' : 'text-slate-400 font-semibold'}>
                        {step.name}
                      </span>
                      {step.num < 5 && <span className="text-slate-300 dark:text-slate-800">→</span>}
                    </button>
                  ))}
                </div>

                {/* Right Action buttons */}
                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleSaveBOQToProject}
                    className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all"
                  >
                    <Save className="h-3.5 w-3.5" /> บันทึกชั่วคราว
                  </button>
                  
                  {/* Export dropdown */}
                  <button 
                    onClick={() => {
                      alert('ส่งออกไฟล์ Quotation_BOQ_Draft.pdf สำเร็จเรียบร้อย!');
                    }}
                    className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all"
                  >
                    <Download className="h-3.5 w-3.5" /> ส่งออก PDF
                  </button>

                  <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-800" />
                  
                  <button 
                    disabled={wizardStep === 1}
                    onClick={() => setWizardStep(prev => prev - 1)}
                    className="flex items-center gap-1 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> ย้อนกลับ
                  </button>

                  <button 
                    disabled={wizardStep === 5}
                    onClick={() => setWizardStep(prev => prev + 1)}
                    className="flex items-center gap-1 bg-accent hover:bg-accent-dark text-slate-900 px-4 py-1.5 rounded-lg text-xs font-black shadow-luxury transition-all disabled:opacity-50"
                  >
                    ถัดไป <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Grid content */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                
                {/* LEFT 2/3 COLUMN: WIZARD SCREEN DETAIL */}
                <div className="xl:col-span-2 space-y-6">
                  
                  {/* STEP 1: SELECT TEMPLATE */}
                  {wizardStep === 1 && (
                    <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                      <div>
                        <h3 className="font-extrabold text-slate-800 dark:text-white text-base">ขั้นตอนที่ 1: เลือกประเภทเฟอร์นิเจอร์หลัก (Select Template)</h3>
                        <p className="text-xs text-slate-400 mt-1">กรองสเปกย่อยของแบบบิ้วอินที่ต้องการประเมินราคา ด้านล่างนี้:</p>
                      </div>

                      {/* Sub-category selector */}
                      <div className="flex items-center gap-1.5 flex-wrap border-b border-slate-100 dark:border-slate-800 pb-3">
                        {[
                          'ทั้งหมด', 
                          'ตู้เสื้อผ้า & Walk-in Closet', 
                          'ห้องครัว & Pantry', 
                          'ตู้วางทีวี & ตู้โชว์',
                          'เคาน์เตอร์บริการ & Counter',
                          'โต๊ะทำงาน & ตู้เอกสาร',
                          'โต๊ะแป้ง & ตู้ห้องน้ำ',
                          'เตียง & แผงหัวเตียง',
                          'มินิบาร์ & ตู้ไวน์',
                          'เฟอร์นิเจอร์สั่งทำพิเศษ'
                        ].map((category) => {
                          const isActive = selectedTemplateCategory === category;
                          return (
                            <button
                              key={category}
                              type="button"
                              onClick={() => setSelectedTemplateCategory(category)}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                                isActive
                                  ? 'bg-accent/15 text-accent border border-accent/30 shadow-sm'
                                  : 'bg-slate-50 dark:bg-slate-900 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                              }`}
                            >
                              {category}
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {templates.filter(tpl => {
                          return selectedTemplateCategory === 'ทั้งหมด' || tpl.category === selectedTemplateCategory;
                        }).map((tpl) => (
                          <button
                            key={tpl.id}
                            onClick={() => handleSelectTemplate(tpl.id)}
                            className={`p-4 rounded-xl border text-left space-y-3 transition-all ${
                              selectedTemplateId === tpl.id
                                ? 'border-accent bg-accent/10 text-accent shadow-luxury'
                                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <div className="h-28 bg-slate-100 dark:bg-slate-900/60 rounded-lg flex items-center justify-center border border-slate-200/30 dark:border-slate-800">
                              {(() => {
                                const iconValue = templateIcons[tpl.id] || 'Hammer';
                                const isCustomImage = iconValue.startsWith('http') || iconValue.startsWith('/') || iconValue.startsWith('data:image') || iconValue.startsWith('blob:') || iconValue.includes('.');
                                const iconProp = isCustomImage ? iconValue : (iconMap[iconValue] || Hammer);
                                return <LuxuryIcon icon={iconProp} size="xl" variant={selectedTemplateId === tpl.id ? 'glow' : 'gold'} />;
                              })()}
                            </div>
                            <div>
                              <h4 className="font-bold text-xs text-slate-800 dark:text-white">{tpl.name}</h4>
                              <span className="text-[10px] text-slate-400 font-semibold">{tpl.category}</span>
                            </div>
                            <div className="text-[10px] text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2 font-medium">
                              ขนาดเริ่มต้น: {tpl.defaultWidth} x {tpl.defaultHeight} x {tpl.defaultDepth} มม.
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* STEP 2: SET DIMENSIONS */}
                  {wizardStep === 2 && (
                    <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-6">
                      <div>
                        <h3 className="font-extrabold text-slate-800 dark:text-white text-base">ขั้นตอนที่ 2: ระบุขนาดและรายละเอียดโครงตู้ (Set Sizing)</h3>
                        <p className="text-xs text-slate-400 mt-1">ปรับขนาดหน่วยมิลลิเมตร (มม.) ระบบคำนวณราคาและปริมาณแผ่นไม้ตัดบอร์ดจะเปลี่ยนตามขนาดตู้ทันที</p>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 dark:text-slate-400">ความกว้างตู้เสื้อผ้า (มม.)</label>
                          <input 
                            type="number" 
                            value={width} 
                            onChange={(e) => setWidth(Math.max(100, parseInt(e.target.value) || 0))}
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 text-sm dark:text-white focus:outline-none focus:ring-1 focus:ring-accent"
                          />
                          <input 
                            type="range" 
                            min="600" 
                            max="5000" 
                            step="100" 
                            value={width} 
                            onChange={(e) => setWidth(parseInt(e.target.value))}
                            className="w-full accent-accent"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 dark:text-slate-400">ความสูงตู้เสื้อผ้า (มม.)</label>
                          <input 
                            type="number" 
                            value={height} 
                            onChange={(e) => setHeight(Math.max(100, parseInt(e.target.value) || 0))}
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 text-sm dark:text-white focus:outline-none focus:ring-1 focus:ring-accent"
                          />
                          <input 
                            type="range" 
                            min="1000" 
                            max="3600" 
                            step="100" 
                            value={height} 
                            onChange={(e) => setHeight(parseInt(e.target.value))}
                            className="w-full accent-accent"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 dark:text-slate-400">ความลึกหน้าบอร์ด (มม.)</label>
                          <input 
                            type="number" 
                            value={depth} 
                            onChange={(e) => setDepth(Math.max(100, parseInt(e.target.value) || 0))}
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 text-sm dark:text-white focus:outline-none focus:ring-1 focus:ring-accent"
                          />
                          <input 
                            type="range" 
                            min="300" 
                            max="1000" 
                            step="50" 
                            value={depth} 
                            onChange={(e) => setDepth(parseInt(e.target.value))}
                            className="w-full accent-accent"
                          />
                        </div>
                      </div>

                      {/* Cabinet internals counts */}
                      <div className="border-t border-slate-100 dark:border-slate-800 pt-6">
                        <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300 mb-4">ปริมาณและออปชันภายใน (Internal Options)</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">จำนวนบานพับประตูเปิด</label>
                            <select 
                              value={numDoors} 
                              onChange={(e) => setNumDoors(parseInt(e.target.value))}
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 text-sm dark:text-white focus:outline-none"
                            >
                              {[0, 1, 2, 3, 4, 5, 6, 8].map(n => <option key={n} value={n}>{n} บานเปิด</option>)}
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">จำนวนลิ้นชักซ่อนใต้บาน</label>
                            <select 
                              value={numDrawers} 
                              onChange={(e) => setNumDrawers(parseInt(e.target.value))}
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 text-sm dark:text-white focus:outline-none"
                            >
                              {[0, 1, 2, 3, 4, 6, 8, 10].map(n => <option key={n} value={n}>{n} ลิ้นชัก</option>)}
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">จำนวนชั้นวางปรับระดับ</label>
                            <select 
                              value={numShelves} 
                              onChange={(e) => setNumShelves(parseInt(e.target.value))}
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 text-sm dark:text-white focus:outline-none"
                            >
                              {[0, 2, 4, 6, 8, 10, 12].map(n => <option key={n} value={n}>{n} ชั้นวาง</option>)}
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 3: MATERIALS & HARDWARE */}
                  {wizardStep === 3 && (
                    <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-6">
                      <div className="flex justify-between items-center pb-2 border-b dark:border-slate-800">
                        <div>
                          <h3 className="font-extrabold text-slate-800 dark:text-white text-base">ขั้นตอนที่ 3: เลือกโครงสร้างวัสดุ และฟิตติ้ง (Sourcing)</h3>
                          <p className="text-xs text-slate-400 mt-1">กำหนดวัสดุแผ่นบอร์ด แผงหลัง และจำนวนฟิตติ้งที่ใช้จริง</p>
                        </div>
                      </div>

                      {/* Material Editor (Inline Box) */}
                      {editingMainMaterial && (
                        <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-accent/30 space-y-3 text-xs">
                          <div className="flex justify-between items-center pb-2 border-b dark:border-slate-800">
                            <h5 className="font-bold text-accent">
                              {materials.some(m => m.id === editingMainMaterial.id) ? '🔧 แก้ไขข้อมูลแผ่นไม้' : '➕ เพิ่มวัสดุใหม่'}
                            </h5>
                            <button onClick={() => setEditingMainMaterial(null)} className="text-[10px] text-slate-400 hover:text-slate-200 font-bold">ยกเลิก [X]</button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-400 font-bold block">ชื่อวัสดุแผ่นไม้</label>
                              <input 
                                type="text" 
                                value={editingMainMaterial.name} 
                                onChange={(e) => setEditingMainMaterial({ ...editingMainMaterial, name: e.target.value })} 
                                className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-400 font-bold block">หมวดหมู่ไม้</label>
                              <select 
                                value={editingMainMaterial.category} 
                                onChange={(e) => setEditingMainMaterial({ ...editingMainMaterial, category: e.target.value })} 
                                className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                              >
                                <option value="ไม้โครงสร้างหลัก HMR">ไม้โครงสร้างหลัก HMR</option>
                                <option value="ไม้แผ่นหลัง backing">ไม้แผ่นหลัง backing</option>
                                <option value="ไม้อัด Plywood">ไม้อัด Plywood</option>
                                <option value="กระจกและหินตกแต่ง">กระจกและหินตกแต่ง</option>
                                <option value="หินท็อปครัว">หินท็อปครัว</option>
                              </select>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-400 font-bold block">ราคาส่ง/แผ่น (฿)</label>
                              <input 
                                type="number" 
                                value={editingMainMaterial.costPerSheet} 
                                onChange={(e) => setEditingMainMaterial({ ...editingMainMaterial, costPerSheet: parseFloat(e.target.value) || 0 })} 
                                className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-400 font-bold block">ความหนา (มม.)</label>
                              <input 
                                type="number" 
                                value={editingMainMaterial.thickness} 
                                onChange={(e) => setEditingMainMaterial({ ...editingMainMaterial, thickness: parseFloat(e.target.value) || 0 })} 
                                className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-400 font-bold block">ผู้จัดจำหน่าย (Supplier)</label>
                              <input 
                                type="text" 
                                value={editingMainMaterial.supplier} 
                                onChange={(e) => setEditingMainMaterial({ ...editingMainMaterial, supplier: e.target.value })} 
                                className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-400 font-bold block">รหัสวัสดุ (Code)</label>
                              <input 
                                type="text" 
                                value={editingMainMaterial.code} 
                                onChange={(e) => setEditingMainMaterial({ ...editingMainMaterial, code: e.target.value })} 
                                className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-400 font-bold block">ค่าเผื่อเสีย (%)</label>
                              <input 
                                type="number" 
                                value={editingMainMaterial.wastePercentage} 
                                onChange={(e) => setEditingMainMaterial({ ...editingMainMaterial, wastePercentage: parseInt(e.target.value) || 0 })} 
                                className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                              />
                            </div>
                            
                            {/* Image Selector Grid Item */}
                            <div className="space-y-1 col-span-1 sm:col-span-2">
                              <label className="text-[10px] text-slate-400 font-bold block">รูปภาพประกอบวัสดุ</label>
                              <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded p-1">
                                {editingMainMaterial.imageUrl ? (
                                  <div className="relative h-7 w-7 border rounded overflow-hidden flex-shrink-0">
                                    <img src={editingMainMaterial.imageUrl} alt="Preview" className="h-full w-full object-cover" />
                                    <button 
                                      type="button" 
                                      onClick={() => setEditingMainMaterial({ ...editingMainMaterial, imageUrl: undefined })}
                                      className="absolute inset-0 bg-red-650/80 text-white text-[8px] font-bold flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                                    >
                                      ลบภาพ
                                    </button>
                                  </div>
                                ) : (
                                  <div className="h-7 w-7 bg-slate-100 dark:bg-slate-900 border rounded flex items-center justify-center text-[8px] text-slate-400 font-bold flex-shrink-0">
                                    ไม่มี
                                  </div>
                                )}
                                
                                <label className="cursor-pointer bg-slate-900 text-white dark:bg-slate-800 border dark:border-slate-700 px-2 py-1 rounded text-[10px] font-bold hover:bg-accent hover:text-slate-900 transition-all flex items-center gap-1">
                                  <Upload className="h-3 w-3" /> อัปภาพ
                                  <input 
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onload = (ev) => {
                                          setEditingMainMaterial({ ...editingMainMaterial, imageUrl: ev.target?.result as string });
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                  />
                                </label>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const url = prompt('ระบุ URL ของรูปภาพวัสดุภายนอก:', editingMainMaterial.imageUrl || '');
                                    if (url !== null) {
                                      setEditingMainMaterial({ ...editingMainMaterial, imageUrl: url || undefined });
                                    }
                                  }}
                                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-750 dark:text-slate-350 px-2 py-1 rounded border dark:border-slate-700 text-[10px] font-bold transition-all flex items-center gap-1"
                                >
                                  <Link2 className="h-3 w-3" /> URL
                                </button>
                              </div>
                            </div>

                            <div className="space-y-1 flex items-end">
                              <button
                                onClick={() => {
                                  if (!editingMainMaterial.name) {
                                    alert('กรุณากรอกชื่อวัสดุ');
                                    return;
                                  }
                                  setMaterials(prev => {
                                    const exists = prev.some(m => m.id === editingMainMaterial.id);
                                    if (exists) {
                                      return prev.map(m => m.id === editingMainMaterial.id ? editingMainMaterial : m);
                                    } else {
                                      return [...prev, editingMainMaterial];
                                    }
                                  });
                                  if (editingMainMaterial.category.includes('โครงสร้าง') || editingMainMaterial.category.includes('Plywood')) {
                                    setSelectedMainMaterialId(editingMainMaterial.id);
                                  } else if (editingMainMaterial.category.includes('แผ่นหลัง')) {
                                    setSelectedBackMaterialId(editingMainMaterial.id);
                                  }
                                  setEditingMainMaterial(null);
                                }}
                                className="w-full bg-accent hover:bg-accent-dark text-slate-900 font-bold py-1.5 rounded-lg transition-all"
                              >
                                บันทึกไม้แผ่น
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Main Wood selection */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">วัสดุโครงสร้างบอดี้ & บานตู้หลัก</label>
                            <button
                              onClick={() => {
                                setEditingMainMaterial({
                                  id: 'mat-custom-' + Date.now(),
                                  code: 'M-STR-' + Date.now().toString().slice(-4),
                                  name: 'วัสดุโครงใหม่สั่งทำพิเศษ',
                                  category: 'ไม้โครงสร้างหลัก HMR',
                                  thickness: 16,
                                  width: 1220,
                                  height: 2440,
                                  costPerSheet: 650,
                                  supplier: 'ซัพพลายเออร์บิลต์อิน',
                                  leadTime: 3,
                                  wastePercentage: 10,
                                  texture: '#CCCCCC',
                                  color: 'Custom Wood',
                                  status: 'active'
                                });
                              }}
                              className="text-[10px] text-accent hover:underline font-bold flex items-center gap-0.5"
                            >
                              <Plus className="h-3 w-3" /> เพิ่มวัสดุ
                            </button>
                          </div>

                          <div className="space-y-2">
                            {materials.filter(m => m.category.includes('โครงสร้าง') || m.category.includes('Plywood')).map(mat => (
                              <div key={mat.id} className="flex gap-2 items-stretch">
                                <button
                                  onClick={() => setSelectedMainMaterialId(mat.id)}
                                  className={`flex-1 text-left p-3 rounded-lg border text-xs font-medium flex justify-between items-center transition-all ${
                                    selectedMainMaterialId === mat.id
                                      ? 'bg-accent/15 border-accent text-accent'
                                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                                  }`}
                                >
                                  <div>
                                    <span className="font-bold block">{mat.name} ({mat.thickness} มม.)</span>
                                    <span className="text-[10px] text-slate-400">ซัพพลายเออร์: {mat.supplier}</span>
                                  </div>
                                  <span className="font-bold text-slate-800 dark:text-white">{mat.costPerSheet} ฿/แผ่น</span>
                                </button>
                                <div className="flex flex-col gap-1 justify-center">
                                  <button
                                    onClick={() => setEditingMainMaterial(mat)}
                                    className="text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-accent/20 dark:hover:bg-accent/20 border dark:border-slate-700 text-slate-500 dark:text-slate-300 p-1.5 rounded-lg transition-all"
                                    title="แก้ไขวัสดุ"
                                  >
                                    <Edit2 className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (confirm(`คุณต้องการลบวัสดุ "${mat.name}" หรือไม่?`)) {
                                        setMaterials(prev => prev.filter(m => m.id !== mat.id));
                                        if (selectedMainMaterialId === mat.id) {
                                          setSelectedMainMaterialId(materials.find(m => m.id !== mat.id)?.id || '');
                                        }
                                      }
                                    }}
                                    className="text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-danger/25 dark:hover:bg-danger/25 border dark:border-slate-700 text-danger p-1.5 rounded-lg transition-all"
                                    title="ลบวัสดุ"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Back panel selection */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">วัสดุสำหรับแผ่นหลัง (Backing Plate)</label>
                            <button
                              onClick={() => {
                                  setEditingMainMaterial({
                                    id: 'mat-custom-' + Date.now(),
                                    code: 'M-BCK-' + Date.now().toString().slice(-4),
                                    name: 'วัสดุแผ่นหลังสั่งพิเศษ',
                                    category: 'ไม้แผ่นหลัง backing',
                                    thickness: 6,
                                    width: 1220,
                                    height: 2440,
                                    costPerSheet: 190,
                                    supplier: 'ซัพพลายเออร์บิลต์อิน',
                                    leadTime: 3,
                                    wastePercentage: 8,
                                    texture: '#E2E8F0',
                                    color: 'Custom Backing',
                                    status: 'active'
                                  });
                              }}
                              className="text-[10px] text-accent hover:underline font-bold flex items-center gap-0.5"
                            >
                              <Plus className="h-3 w-3" /> เพิ่มวัสดุ
                            </button>
                          </div>

                          <div className="space-y-2">
                            {materials.filter(m => m.category.includes('แผ่นหลัง')).map(mat => (
                              <div key={mat.id} className="flex gap-2 items-stretch">
                                <button
                                  onClick={() => setSelectedBackMaterialId(mat.id)}
                                  className={`flex-1 text-left p-3 rounded-lg border text-xs font-medium flex justify-between items-center transition-all ${
                                    selectedBackMaterialId === mat.id
                                      ? 'bg-accent/15 border-accent text-accent'
                                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                                  }`}
                                >
                                  <div>
                                    <span className="font-bold block">{mat.name} ({mat.thickness} มม.)</span>
                                    <span className="text-[10px] text-slate-400">ซัพพลายเออร์: {mat.supplier}</span>
                                  </div>
                                  <span className="font-bold text-slate-800 dark:text-white">{mat.costPerSheet} ฿/แผ่น</span>
                                </button>
                                <div className="flex flex-col gap-1 justify-center">
                                  <button
                                    onClick={() => setEditingMainMaterial(mat)}
                                    className="text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-accent/20 dark:hover:bg-accent/20 border dark:border-slate-700 text-slate-500 dark:text-slate-300 p-1.5 rounded-lg transition-all"
                                    title="แก้ไขวัสดุ"
                                  >
                                    <Edit2 className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (confirm(`คุณต้องการลบวัสดุ "${mat.name}" หรือไม่?`)) {
                                        setMaterials(prev => prev.filter(m => m.id !== mat.id));
                                        if (selectedBackMaterialId === mat.id) {
                                          setSelectedBackMaterialId(materials.find(m => m.id !== mat.id)?.id || '');
                                        }
                                      }
                                    }}
                                    className="text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-danger/25 dark:hover:bg-danger/25 border dark:border-slate-700 text-danger p-1.5 rounded-lg transition-all"
                                    title="ลบวัสดุ"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Hardware details and quantities */}
                      <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-4">
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300">ปริมาณฟิตติ้งหลักและไฟแอลอีดี</h4>
                          <button
                            onClick={() => {
                              setEditingMainHardware({
                                id: 'hw-custom-' + Date.now(),
                                code: 'H-CST-' + Date.now().toString().slice(-4),
                                brand: 'แบรนด์สั่งพิเศษ',
                                name: 'อุปกรณ์ฟิตติ้งสั่งทำพิเศษ',
                                sku: 'SKU-' + Date.now().toString().slice(-4),
                                cost: 120,
                                supplier: 'ซัพพลายเออร์ฟิตติ้ง',
                                installationTime: 10,
                                compatibility: 'บานเปิดทั่วไป'
                              });
                            }}
                            className="text-[10px] text-accent hover:underline font-bold flex items-center gap-0.5"
                          >
                            <Plus className="h-3 w-3" /> เพิ่มฟิตติ้งใหม่
                          </button>
                        </div>

                        {/* Hardware Editor (Inline Box) */}
                        {editingMainHardware && (
                          <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-accent/30 space-y-3 text-xs">
                            <div className="flex justify-between items-center pb-2 border-b dark:border-slate-800">
                              <h5 className="font-bold text-accent">
                                {hardwareList.some(h => h.id === editingMainHardware.id) ? '🔧 แก้ไขข้อมูลฟิตติ้ง' : '➕ เพิ่มฟิตติ้งใหม่'}
                              </h5>
                              <button onClick={() => setEditingMainHardware(null)} className="text-[10px] text-slate-400 hover:text-slate-200 font-bold">ยกเลิก [X]</button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-400 font-bold block">ชื่อสินค้าอุปกรณ์</label>
                                <input 
                                  type="text" 
                                  value={editingMainHardware.name} 
                                  onChange={(e) => setEditingMainHardware({ ...editingMainHardware, name: e.target.value })} 
                                  className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-400 font-bold block">แบรนด์</label>
                                <input 
                                  type="text" 
                                  value={editingMainHardware.brand} 
                                  onChange={(e) => setEditingMainHardware({ ...editingMainHardware, brand: e.target.value })} 
                                  className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-400 font-bold block">ราคาต่อหน่วย (฿)</label>
                                <input 
                                  type="number" 
                                  value={editingMainHardware.cost} 
                                  onChange={(e) => setEditingMainHardware({ ...editingMainHardware, cost: parseFloat(e.target.value) || 0 })} 
                                  className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-400 font-bold block">รหัส SKU</label>
                                <input 
                                  type="text" 
                                  value={editingMainHardware.sku} 
                                  onChange={(e) => setEditingMainHardware({ ...editingMainHardware, sku: e.target.value })} 
                                  className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-400 font-bold block">ผู้ขาย (Supplier)</label>
                                <input 
                                  type="text" 
                                  value={editingMainHardware.supplier} 
                                  onChange={(e) => setEditingMainHardware({ ...editingMainHardware, supplier: e.target.value })} 
                                  className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-400 font-bold block">เวลาติดตั้ง (นาที)</label>
                                <input 
                                  type="number" 
                                  value={editingMainHardware.installationTime} 
                                  onChange={(e) => setEditingMainHardware({ ...editingMainHardware, installationTime: parseInt(e.target.value) || 0 })} 
                                  className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                                />
                              </div>
                              
                              {/* Image Selector Grid Item */}
                              <div className="space-y-1 col-span-1 sm:col-span-2">
                                <label className="text-[10px] text-slate-400 font-bold block">รูปภาพประกอบอุปกรณ์</label>
                                <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded p-1">
                                  {editingMainHardware.imageUrl ? (
                                    <div className="relative h-7 w-7 border rounded overflow-hidden flex-shrink-0">
                                      <img src={editingMainHardware.imageUrl} alt="Preview" className="h-full w-full object-cover" />
                                      <button 
                                        type="button" 
                                        onClick={() => setEditingMainHardware({ ...editingMainHardware, imageUrl: undefined })}
                                        className="absolute inset-0 bg-red-655/80 text-white text-[8px] font-bold flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                                      >
                                        ลบภาพ
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="h-7 w-7 bg-slate-100 dark:bg-slate-900 border rounded flex items-center justify-center text-[8px] text-slate-400 font-bold flex-shrink-0">
                                      ไม่มี
                                    </div>
                                  )}
                                  
                                  <label className="cursor-pointer bg-slate-900 text-white dark:bg-slate-800 border dark:border-slate-700 px-2 py-1 rounded text-[10px] font-bold hover:bg-accent hover:text-slate-900 transition-all flex items-center gap-1">
                                    <Upload className="h-3 w-3" /> อัปภาพ
                                    <input 
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          const reader = new FileReader();
                                          reader.onload = (ev) => {
                                            setEditingMainHardware({ ...editingMainHardware, imageUrl: ev.target?.result as string });
                                          };
                                          reader.readAsDataURL(file);
                                        }
                                      }}
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const url = prompt('ระบุ URL ของรูปภาพฟิตติ้งภายนอก:', editingMainHardware.imageUrl || '');
                                      if (url !== null) {
                                        setEditingMainHardware({ ...editingMainHardware, imageUrl: url || undefined });
                                      }
                                    }}
                                    className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-750 dark:text-slate-350 px-2 py-1 rounded border dark:border-slate-700 text-[10px] font-bold transition-all flex items-center gap-1"
                                  >
                                    <Link2 className="h-3 w-3" /> URL
                                  </button>
                                </div>
                              </div>

                              <div className="space-y-1 col-span-2 flex items-end">
                                <button
                                  onClick={() => {
                                    if (!editingMainHardware.name) {
                                      alert('กรุณากรอกชื่ออุปกรณ์');
                                      return;
                                    }
                                    setHardwareList(prev => {
                                      const exists = prev.some(h => h.id === editingMainHardware.id);
                                      if (exists) {
                                        return prev.map(h => h.id === editingMainHardware.id ? editingMainHardware : h);
                                      } else {
                                        return [...prev, editingMainHardware];
                                      }
                                    });
                                    setHardwareQuantities(prev => ({
                                      ...prev,
                                      [editingMainHardware.id]: prev[editingMainHardware.id] || 4
                                    }));
                                    setEditingMainHardware(null);
                                  }}
                                  className="w-full bg-accent hover:bg-accent-dark text-slate-900 font-bold py-1.5 rounded-lg transition-all"
                                >
                                  บันทึกอุปกรณ์ฟิตติ้ง
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {hardwareList.map(hw => {
                            const currentQty = hardwareQuantities[hw.id] || 0;
                            return (
                              <div key={hw.id} className="flex justify-between items-center p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800">
                                <div className="flex-1 min-w-0 pr-2">
                                  <span className="font-bold text-xs text-slate-800 dark:text-white block truncate">{hw.name}</span>
                                  <span className="text-[10px] text-slate-400">ยี่ห้อ: {hw.brand} | ราคาตัวละ {hw.cost} ฿</span>
                                </div>
                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                  {/* Inline Edit/Delete */}
                                  <button
                                    onClick={() => setEditingMainHardware(hw)}
                                    className="text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-accent/20 dark:hover:bg-accent/20 text-slate-500 dark:text-slate-300 p-1.5 rounded-lg transition-all"
                                    title="แก้ไขฟิตติ้ง"
                                  >
                                    <Edit2 className="h-3 w-3" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (confirm(`คุณต้องการลบอุปกรณ์ "${hw.name}" หรือไม่?`)) {
                                        setHardwareList(prev => prev.filter(h => h.id !== hw.id));
                                        setHardwareQuantities(prev => {
                                          const next = { ...prev };
                                          delete next[hw.id];
                                          return next;
                                        });
                                      }
                                    }}
                                    className="text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-danger/25 dark:hover:bg-danger/25 text-danger p-1.5 rounded-lg transition-all"
                                    title="ลบฟิตติ้ง"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>

                                  <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1"></div>

                                  <button 
                                    onClick={() => {
                                      setHardwareQuantities(prev => ({
                                        ...prev,
                                        [hw.id]: Math.max(0, currentQty - 1)
                                      }));
                                    }}
                                    className="h-7 w-7 rounded bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center font-bold text-xs dark:text-white"
                                  >
                                    -
                                  </button>
                                  <span className="w-8 text-center text-xs font-bold font-mono dark:text-white">{currentQty}</span>
                                  <button 
                                    onClick={() => {
                                      setHardwareQuantities(prev => ({
                                        ...prev,
                                        [hw.id]: currentQty + 1
                                      }));
                                    }}
                                    className="h-7 w-7 rounded bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center font-bold text-xs dark:text-white"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 4: REVIEW BOQ (HIGH-FIDELITY TABLE FROM SCREENSHOT) */}
                  {wizardStep === 4 && costBreakdown && (
                    <div className="space-y-6">
                      
                      {/* Metric Summary Cards Row */}
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                        <div className="bg-white dark:bg-card-dark p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-accent/10 flex items-center justify-center">
                            <Layers className="h-4.5 w-4.5 text-accent" />
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase block">มูลค่าวัสดุ</span>
                            <span className="text-xs font-extrabold text-slate-800 dark:text-white">{costBreakdown.materialCost.toLocaleString()} บาท</span>
                            <span className="text-[9px] text-success font-semibold block">↑ 12.5% จาก BOQ ล่าสุด</span>
                          </div>
                        </div>
                        <div className="bg-white dark:bg-card-dark p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-success/10 flex items-center justify-center">
                            <Wrench className="h-4.5 w-4.5 text-success" />
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase block">มูลค่าอุปกรณ์</span>
                            <span className="text-xs font-extrabold text-slate-800 dark:text-white">{costBreakdown.hardwareCost.toLocaleString()} บาท</span>
                            <span className="text-[9px] text-success font-semibold block">↑ 8.2% จาก BOQ ล่าสุด</span>
                          </div>
                        </div>
                        <div className="bg-white dark:bg-card-dark p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-info/10 flex items-center justify-center">
                            <CircleDollarSign className="h-4.5 w-4.5 text-info" />
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase block">ค่าแรงผลิต</span>
                            <span className="text-xs font-extrabold text-slate-800 dark:text-white">{costBreakdown.laborCost.toLocaleString()} บาท</span>
                            <span className="text-[9px] text-success font-semibold block">↑ 15.3% จาก BOQ ล่าสุด</span>
                          </div>
                        </div>
                        <div className="bg-white dark:bg-card-dark p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
                            <Percent className="h-4.5 w-4.5 text-slate-500" />
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase block">รวมทั้งหมด (ไม่รวม VAT)</span>
                            <span className="text-xs font-extrabold text-slate-800 dark:text-white">{costBreakdown.subTotal.toLocaleString()} บาท</span>
                            <span className="text-[9px] text-success font-semibold block">↑ 11.8% จาก BOQ ล่าสุด</span>
                          </div>
                        </div>
                        <div className="bg-accent/15 p-4 rounded-xl border border-accent/40 shadow-luxury flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-accent/25 flex items-center justify-center">
                            <Sparkles className="h-4.5 w-4.5 text-accent-dark dark:text-accent" />
                          </div>
                          <div>
                            <span className="text-[10px] text-accent-dark dark:text-accent font-extrabold uppercase block">รวมทั้งหมด (รวม VAT)</span>
                            <span className="text-xs font-black text-accent-dark dark:text-accent">{costBreakdown.grandTotal.toLocaleString()} บาท</span>
                          </div>
                        </div>
                      </div>

                      {/* The Big Data Table Section */}
                      <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm p-4 space-y-4">
                        {/* Table filter and tabs row */}
                        <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {[
                              { id: 'all', name: 'ทั้งหมด' },
                              { id: 'material', name: 'รายการวัสดุ' },
                              { id: 'hardware', name: 'รายการอุปกรณ์' },
                              { id: 'labor', name: 'ค่าแรง & บริการ' },
                            ].map(tab => (
                              <button
                                key={tab.id}
                                onClick={() => setBoqItemTypeTab(tab.id as any)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                  boqItemTypeTab === tab.id
                                    ? 'bg-accent/15 text-accent border border-accent/30'
                                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                                }`}
                              >
                                {tab.name}
                              </button>
                            ))}
                          </div>

                          <div className="flex items-center gap-2 w-full md:w-auto">
                            <input
                              type="text"
                              value={boqSearchQuery}
                              onChange={(e) => setBoqSearchQuery(e.target.value)}
                              placeholder="ค้นหารายการ..."
                              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs w-full md:w-56 focus:outline-none dark:text-white"
                            />
                            <button 
                              onClick={() => {
                                setActiveBOQItem({
                                  id: `item-custom-${Date.now()}`,
                                  name: '',
                                  materialName: 'อื่นๆ / Custom',
                                  thickness: 0,
                                  width: 0,
                                  height: 0,
                                  quantity: 1,
                                  unit: 'ชิ้น',
                                  areaSqm: 0,
                                  unitPrice: 0,
                                  totalPrice: 0,
                                  type: 'material'
                                });
                                setIsEditingBOQItem(true);
                              }}
                              className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 px-3 py-1.5 rounded-lg text-slate-500 text-xs font-semibold"
                            >
                              <Plus className="h-3.5 w-3.5" /> เพิ่มรายการ
                            </button>
                            <button 
                              onClick={() => {
                                const headers = ['ชื่อรายการ', 'วัสดุ', 'หนา (มม.)', 'กว้าง (มม.)', 'ยาว/สูง (มม.)', 'จำนวน', 'หน่วย', 'ราคาต่อหน่วย (฿)', 'ราคารวม (฿)', 'หมวดหมู่'];
                                const rows = boqItems.map(item => [
                                  item.name,
                                  item.materialName || '',
                                  item.thickness || 0,
                                  item.width || 0,
                                  item.height || 0,
                                  item.quantity,
                                  item.unit,
                                  item.unitPrice,
                                  item.totalPrice,
                                  item.type === 'material' ? 'วัสดุ' : item.type === 'hardware' ? 'อุปกรณ์ฟิตติ้ง' : item.type === 'labor' ? 'ค่าแรง' : 'บริการ'
                                ]);
                                downloadCSV(headers, rows, `BOQ_${currentProject.code || 'Draft'}.csv`);
                              }}
                              className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 px-3 py-1.5 rounded-lg text-slate-500 text-xs font-semibold hover:bg-slate-100 transition-all"
                            >
                              <FileSpreadsheet className="h-3.5 w-3.5 text-success" /> ส่งออก CSV
                            </button>
                          </div>
                        </div>

                        {/* Interactive Grid Table */}
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="bg-slate-50 dark:bg-slate-900/60 text-slate-400 dark:text-slate-500 font-extrabold uppercase border-b border-slate-100 dark:border-slate-800">
                                <th className="p-3 w-12 text-center">ลำดับ</th>
                                <th className="p-3">รายการ</th>
                                <th className="p-3">วัสดุ</th>
                                <th className="p-3 text-center">หนา (มม.)</th>
                                <th className="p-3 text-center">กว้าง (มม.)</th>
                                <th className="p-3 text-center">ยาว (มม.)</th>
                                <th className="p-3 text-center">จำนวน</th>
                                <th className="p-3 text-center">หน่วย</th>
                                <th className="p-3 text-center">พื้นที่ (ตร.ม.)</th>
                                <th className="p-3 text-right">ราคา/หน่วย (฿)</th>
                                <th className="p-3 text-right">รวมราคา (฿)</th>
                                <th className="p-3 w-16 text-center">จัดการ</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredBOQItems.map((item, index) => (
                                <tr key={item.id} className="border-b border-slate-100 dark:border-slate-800/80 hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors">
                                  <td className="p-3 text-center font-bold text-slate-400">{index + 1}</td>
                                  <td className="p-3 font-bold text-slate-800 dark:text-white">{item.name}</td>
                                  <td className="p-3 text-slate-500 dark:text-slate-400">{item.materialName}</td>
                                  <td className="p-3 text-center font-mono">{item.thickness || '-'}</td>
                                  <td className="p-3 text-center font-mono">{item.width || '-'}</td>
                                  <td className="p-3 text-center font-mono">{item.height || '-'}</td>
                                  <td className="p-3 text-center font-bold">{item.quantity}</td>
                                  <td className="p-3 text-center text-slate-400">{item.unit}</td>
                                  <td className="p-3 text-center font-mono">{item.areaSqm || '-'}</td>
                                  <td className="p-3 text-right font-mono">{item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                  <td className="p-3 text-right font-bold font-mono text-slate-800 dark:text-slate-200">{item.totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                  <td className="p-3 flex items-center justify-center gap-1.5">
                                    <button 
                                      onClick={() => {
                                        setActiveBOQItem(item);
                                        setIsEditingBOQItem(true);
                                      }}
                                      className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-slate-700"
                                      title="แก้ไขรายการ"
                                    >
                                      <Edit2 className="h-3.5 w-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => handleDeleteBOQItem(item.id)}
                                      className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-danger/80 hover:text-danger"
                                      title="ลบรายการ"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                              {filteredBOQItems.length === 0 && (
                                <tr>
                                  <td colSpan={12} className="p-6 text-center text-slate-400">
                                    ไม่พบรายการวัสดุตรงกับตัวกรองของคุณ
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>

                        {/* Paginated Footer */}
                        <div className="flex justify-between items-center text-xs text-slate-400 font-bold border-t border-slate-100 dark:border-slate-800 pt-3">
                          <span>รายการทั้งหมด {filteredBOQItems.length} รายการ</span>
                          <div className="flex items-center gap-2">
                            <button className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border rounded">ก่อนหน้า</button>
                            <span className="text-slate-800 dark:text-white">หน้า 1 จาก 1</span>
                            <button className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border rounded">ถัดไป</button>
                          </div>
                        </div>
                      </div>

                      {/* CNC layout optimizer redirection preview */}
                      <div className="bg-white dark:bg-card-dark rounded-xl p-4 border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                        <div>
                          <strong className="text-slate-800 dark:text-white block text-sm">พร้อมประกอบผลิต? ทำการจัดวางแผ่นไม้ตัดด่วน (Nesting Optimization)</strong>
                          <span className="text-xs text-slate-400">ระบบประเมินว่าแผงตู้ทั้งหมดใช้แผ่นดิบขนาด 1220x2440 มม. จำนวน {optimizationSheets.length} แผ่น</span>
                        </div>
                        <button 
                          onClick={() => setActiveTab('cutting-list')}
                          className="flex items-center gap-1 bg-primary hover:bg-secondary dark:bg-accent dark:hover:bg-accent-light text-white dark:text-primary px-4 py-2 rounded-lg text-xs font-black shadow-luxury transition-all"
                        >
                          <Layers className="h-4 w-4" /> สร้าง Cutting List & แผนผังตัดบอร์ด
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STEP 5: SUMMARY & QUOTATION */}
                  {wizardStep === 5 && costBreakdown && (
                    <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm space-y-6">
                      
                      {/* Company Header Info inside Invoice layout */}
                      <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-6">
                        <div>
                          <h2 className="text-xl font-black text-slate-900 dark:text-white">ใบเสนอราคา / QUOTATION</h2>
                          <p className="text-xs text-slate-400 font-semibold mt-1">บริษัท พีพี โฮม จำกัด (มหาชน)</p>
                          <span className="text-[10px] text-slate-400 font-medium">เลขทะเบียนผู้เสียภาษี 0105560123456</span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-slate-400 block">เลขที่เอกสาร</span>
                          <span className="text-sm font-extrabold text-slate-800 dark:text-white">{currentProject.code}</span>
                          <span className="text-[10px] text-slate-400 block mt-1">วันที่ประเมิน: 25 มิถุนายน 2569</span>
                        </div>
                      </div>

                      {/* Customer / Site Info details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800">
                        <div>
                          <strong className="text-slate-400 font-bold uppercase block mb-1">เสนอราคาแก่ลูกค้า (Client)</strong>
                          <p className="font-bold text-slate-800 dark:text-white">{currentProject.customerName}</p>
                          <p className="text-slate-500 mt-1">โครงการ: {currentProject.name}</p>
                          <p className="text-slate-500">ห้องติดตั้ง: {currentProject.roomName}</p>
                        </div>
                        <div>
                          <strong className="text-slate-400 font-bold uppercase block mb-1">ระยะเวลาส่งงาน (Schedule)</strong>
                          <p className="text-slate-800 dark:text-white">ติดตั้งเสร็จภายใน 30 วันทำการนับตั้งแต่มัดจำ</p>
                          <p className="text-slate-500 mt-1">การรับประกัน: โครงสร้างบิลต์อินรับประกัน 1 ปีเต็ม</p>
                        </div>
                      </div>

                      {/* Pricing Summary Engine */}
                      <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-3">
                        <h4 className="font-extrabold text-slate-800 dark:text-white text-xs">สรุปต้นทุนและการแจกแจงราคา (Detailed Cost Engine)</h4>
                        
                        {/* Adjusters */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400">อัตรากำไร (%)</label>
                            <input
                              type="number"
                              value={profitMargin}
                              onChange={(e) => setProfitMargin(parseInt(e.target.value) || 0)}
                              className="w-full bg-white dark:bg-slate-800 border rounded p-1.5 text-xs font-mono text-slate-800 dark:text-white"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400">ส่วนลดพิเศษ (฿)</label>
                            <input
                              type="number"
                              value={discount}
                              onChange={(e) => setDiscount(parseInt(e.target.value) || 0)}
                              className="w-full bg-white dark:bg-slate-800 border rounded p-1.5 text-xs font-mono text-slate-800 dark:text-white"
                            />
                          </div>
                        </div>

                        {/* Totals table */}
                        <div className="space-y-2 max-w-md ml-auto text-xs">
                          <div className="flex justify-between font-semibold">
                            <span className="text-slate-400">ต้นทุนรวมสุทธิ (ไม้ + ฟิตติ้ง + ค่าแรง):</span>
                            <span className="font-mono">{costBreakdown.subTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿</span>
                          </div>
                          <div className="flex justify-between font-semibold">
                            <span className="text-slate-400">บวกส่วนต่างกำไร ({costBreakdown.profitMargin}%):</span>
                            <span className="font-mono text-success">+{costBreakdown.profitAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿</span>
                          </div>
                          {costBreakdown.discount > 0 && (
                            <div className="flex justify-between font-semibold">
                              <span className="text-slate-400">หักส่วนลดพิเศษ:</span>
                              <span className="font-mono text-danger">-{costBreakdown.discount.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿</span>
                            </div>
                          )}
                          <div className="flex justify-between font-semibold">
                            <span className="text-slate-400">ภาษีมูลค่าเพิ่ม ({costBreakdown.vatRate}%):</span>
                            <span className="font-mono">+{costBreakdown.vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿</span>
                          </div>
                          <div className="flex justify-between font-black text-sm border-t border-slate-200 dark:border-slate-800 pt-2 text-accent-dark dark:text-accent">
                            <span>ราคาสุทธิรวมภาษี (Grand Total):</span>
                            <span className="font-mono">{costBreakdown.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿</span>
                          </div>
                        </div>
                      </div>

                      {/* Interactive Signature and payment QR code details */}
                      <div className="border-t border-slate-100 dark:border-slate-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-6">
                        {/* Digital Signature */}
                        <div className="space-y-2 w-full md:w-auto">
                          <label className="text-[10px] font-bold text-slate-400 block">ผู้มีอำนาจลงนามอนุมัติเสนอราคา</label>
                          <input
                            type="text"
                            value={signatureName}
                            onChange={(e) => setSignatureName(e.target.value)}
                            className="bg-slate-50 dark:bg-slate-900 border rounded px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-white"
                          />
                          <div className="p-4 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg text-center h-20 flex items-center justify-center text-slate-400 select-none bg-slate-50/20 font-mono italic">
                            {signatureName} (Digital Signature)
                          </div>
                        </div>

                        {/* PromptPay QR code */}
                        <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800 flex items-center gap-4 text-center md:text-left">
                          <div className="h-20 w-20 bg-white p-1 rounded border border-slate-200 flex items-center justify-center">
                            {/* Simple simulated PromptPay QR pattern */}
                            <div className="h-full w-full bg-slate-800 rounded flex flex-wrap p-1 gap-1">
                              {Array.from({ length: 16 }).map((_, idx) => (
                                <div key={idx} className={`h-3 w-3 ${idx % 3 === 0 ? 'bg-white' : 'bg-slate-800'}`} />
                              ))}
                            </div>
                          </div>
                          <div>
                            <span className="text-[10px] bg-accent/25 text-accent font-bold px-1.5 py-0.5 rounded">Scan To Pay</span>
                            <h4 className="font-bold text-xs text-slate-800 dark:text-white mt-1">ชำระค่าบริการมัดจำ 40%</h4>
                            <p className="text-[10px] text-slate-400 mt-0.5">ยอดจอง: {((costBreakdown.grandTotal) * 0.4).toLocaleString(undefined, { maximumFractionDigits: 0 })} ฿ ผ่าน PromptPay</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Bottom Wizard Navigation */}
                  <div className="bg-white dark:bg-card-dark rounded-xl p-4 border border-slate-200 dark:border-slate-800/80 shadow-sm flex items-center justify-between mt-6">
                    <button
                      disabled={wizardStep === 1}
                      onClick={() => {
                        setWizardStep(prev => prev - 1);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="flex items-center gap-2 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 px-5 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-30 disabled:pointer-events-none"
                    >
                      <ArrowLeft className="h-4 w-4" /> ย้อนกลับ
                    </button>

                    <div className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                      ขั้นตอนที่ {wizardStep} จาก 5
                    </div>

                    <button
                      disabled={wizardStep === 5}
                      onClick={() => {
                        setWizardStep(prev => prev + 1);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="flex items-center gap-2 bg-accent hover:bg-accent-dark text-slate-900 px-5 py-2.5 rounded-xl text-sm font-black shadow-luxury transition-all disabled:opacity-30 disabled:pointer-events-none"
                    >
                      ขั้นตอนถัดไป <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* RIGHT 1/3 COLUMN: PERSISTENT METRICS AND 3D DRAWING PREVIEW */}
                <div className="space-y-6">
                  
                  {/* cost breakdown chart donut */}
                  {costBreakdown && (
                    <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800/80 p-5 shadow-sm space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">สรุป BOQ Cost Ratio</h3>
                      <div className="flex items-center gap-4">
                        {/* Custom SVG Donut Chart */}
                        <svg width="100" height="100" viewBox="0 0 36 36" className="transform -rotate-90">
                          <circle cx="18" cy="18" r="15.915" fill="none" stroke="#E2E8F0" strokeWidth="3" />
                          
                          {/* Segment 1: Wood (Material) (e.g. 60%) */}
                          <circle cx="18" cy="18" r="15.915" fill="none" stroke="#D4AF37" strokeWidth="4" 
                            strokeDasharray="60 40" strokeDashoffset="100" />
                          {/* Segment 2: Hardware (e.g. 25%) */}
                          <circle cx="18" cy="18" r="15.915" fill="none" stroke="#3B82F6" strokeWidth="4" 
                            strokeDasharray="25 75" strokeDashoffset="40" />
                          {/* Segment 3: Labor (e.g. 15%) */}
                          <circle cx="18" cy="18" r="15.915" fill="none" stroke="#22C55E" strokeWidth="4" 
                            strokeDasharray="15 85" strokeDashoffset="15" />
                        </svg>

                        <div className="space-y-1.5 flex-1">
                          <div className="flex justify-between text-xs font-bold">
                            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-accent" /> วัสดุไม้</span>
                            <span>{costBreakdown.materialCost.toLocaleString()} ฿</span>
                          </div>
                          <div className="flex justify-between text-xs font-bold">
                            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-info" /> อุปกรณ์ฟิตติ้ง</span>
                            <span>{costBreakdown.hardwareCost.toLocaleString()} ฿</span>
                          </div>
                          <div className="flex justify-between text-xs font-bold">
                            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success" /> ค่าแรงช่าง</span>
                            <span>{costBreakdown.laborCost.toLocaleString()} ฿</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* BOQ Info panel metadata */}
                  <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800/80 p-5 shadow-sm space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">ข้อมูล BOQ เอกสาร</h3>
                      <button 
                        onClick={() => {
                          setNewProjectName(currentProject.name);
                          setNewProjectCustomerName(currentProject.customerName);
                          setNewProjectRoomName(currentProject.roomName);
                          setNewProjectStatus(currentProject.status);
                          setIsCreatingProject(false);
                          setIsEditingProjectHeading(true);
                        }}
                        className="text-[10px] text-accent font-bold hover:underline"
                      >
                        แก้ไขหัวข้อ
                      </button>
                    </div>
                    <div className="space-y-2.5 text-xs font-semibold">
                      <div className="flex justify-between">
                        <span className="text-slate-400">รหัส BOQ:</span>
                        <span className="text-slate-800 dark:text-white font-mono">{currentProject.code}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">โครงการ:</span>
                        <span className="text-slate-800 dark:text-white truncate max-w-[160px]">{currentProject.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">ห้อง / พื้นที่:</span>
                        <span className="text-slate-800 dark:text-white">{currentProject.roomName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">ผู้สร้าง BOQ:</span>
                        <span className="text-slate-800 dark:text-white">Admin User</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">วันที่ประเมิน:</span>
                        <span className="text-slate-800 dark:text-white">25 มิ.ย. 2569 09:00</span>
                      </div>
                    </div>
                  </div>

                  {/* Wardrobe Visualization Preview Drawer */}
                  <WardrobeViewer 
                    width={width}
                    height={height}
                    depth={depth}
                    numDrawers={numDrawers}
                    numDoors={numDoors}
                    numShelves={numShelves}
                    woodColor={materials.find(m => m.id === selectedMainMaterialId)?.texture || '#D4AF37'}
                    materialName={materials.find(m => m.id === selectedMainMaterialId)?.name || 'HMR'}
                  />

                  {/* Floating AI Panel (Only visible when active BOQ tab is on, for helper access) */}
                  {wizardStep !== 5 && (
                    <AIEstimatorPanel 
                      materials={materials}
                      hardwareList={hardwareList}
                      onApplyParsedConfig={handleApplyAIParsedConfig}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TABS: TEMPLATE LIBRARY */}
          {activeTab === 'templates' && (
            <div className="space-y-6">
              {/* Header & Filter Controls */}
              <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 dark:from-slate-950 dark:via-card-dark dark:to-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 relative overflow-hidden shadow-luxury space-y-4 text-white text-left">
                <div className="absolute right-0 top-0 -mt-10 -mr-10 w-32 h-32 rounded-full bg-accent/5 blur-2xl pointer-events-none" />
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1 relative z-10">
                    <h3 className="font-extrabold text-base tracking-tight text-white flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                      คลังแบบตู้เฟอร์นิเจอร์บิลต์อิน (Furniture Template Library)
                    </h3>
                    <p className="text-xs text-slate-350 font-medium">เลือกรูปแบบเฟอร์นิเจอร์ตั้งต้นที่ผ่านการคัดสรรสไตล์ Luxury เพื่อนำไปคำนวณปรับแต่งโครงตู้และบิลด์ BOQ ได้ภายในคลิกเดียว</p>
                  </div>
                  <button 
                    onClick={() => {
                      setEditingTplObj(null);
                      setNewTplName('');
                      setNewTplCategory('ตู้เสื้อผ้า & Walk-in Closet');
                      setNewTplW(3000);
                      setNewTplH(2400);
                      setNewTplD(600);
                      setNewTplImg('Hammer');
                      setIsCreatingNewTpl(true);
                      setIsEditingTplModalOpen(true);
                    }}
                    className="relative z-10 flex items-center gap-1 bg-accent hover:bg-accent-dark text-slate-955 px-4.5 py-2.5 rounded-xl text-xs font-black shadow-luxury transition-all w-full md:w-auto justify-center"
                  >
                    <Plus className="h-4 w-4" /> ออกแบบ Template ใหม่
                  </button>
                </div>

                {/* Filter and Search */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800 pt-4">
                  <div className="flex items-center gap-1.5 flex-wrap w-full md:w-auto">
                    {[
                      'ทั้งหมด', 
                      'ตู้เสื้อผ้า & Walk-in Closet', 
                      'ห้องครัว & Pantry', 
                      'ตู้วางทีวี & ตู้โชว์',
                      'เคาน์เตอร์บริการ & Counter',
                      'โต๊ะทำงาน & ตู้เอกสาร',
                      'โต๊ะแป้ง & ตู้ห้องน้ำ',
                      'เตียง & แผงหัวเตียง',
                      'มินิบาร์ & ตู้ไวน์',
                      'เฟอร์นิเจอร์สั่งทำพิเศษ'
                    ].map((category) => {
                      const isActive = selectedTemplateCategory === category;
                      return (
                        <button
                          key={category}
                          onClick={() => setSelectedTemplateCategory(category)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            isActive
                              ? 'bg-accent/15 text-accent border border-accent/30'
                              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                          }`}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>
                  <div className="w-full md:w-72">
                    <input
                      type="text"
                      value={templateSearchQuery}
                      onChange={(e) => setTemplateSearchQuery(e.target.value)}
                      placeholder="ค้นหาโมเดลสำเร็จรูป..."
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 text-xs focus:outline-none dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Templates Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {templates.filter(tpl => {
                  const matchesCategory = selectedTemplateCategory === 'ทั้งหมด' || tpl.category === selectedTemplateCategory;
                  const matchesSearch = tpl.name.toLowerCase().includes(templateSearchQuery.toLowerCase()) || 
                                        tpl.category.toLowerCase().includes(templateSearchQuery.toLowerCase());
                  return matchesCategory && matchesSearch;
                }).map((tpl) => {
                  const isWardrobe = tpl.id === 'tpl-wardrobe-4d';
                  const isKitchen = tpl.id === 'tpl-kitchen-counter';
                  
                  return (
                    <div 
                      key={tpl.id} 
                      className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-luxury transition-all border-t-4 border-t-accent/40"
                    >
                      {/* Visual SVG drawing of Cabinet or photorealistic image */}
                      <div className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 flex items-center justify-center h-48 relative overflow-hidden">
                        {/* Floating Icon Badge in top-left */}
                        <div className="absolute top-2 left-2 z-10 shadow-lg">
                          {(() => {
                            const iconValue = templateIcons[tpl.id] || 'Hammer';
                            const isCustomImage = iconValue.startsWith('http') || iconValue.startsWith('/') || iconValue.startsWith('data:image') || iconValue.startsWith('blob:') || iconValue.includes('.');
                            const iconProp = isCustomImage ? iconValue : (iconMap[iconValue] || Hammer);
                            return <LuxuryIcon icon={iconProp} size="sm" variant="gold" className="pointer-events-none" />;
                          })()}
                        </div>

                        {(() => {
                          const iconValue = templateIcons[tpl.id] || '';
                          const isCustomImage = iconValue.startsWith('http') || iconValue.startsWith('/') || iconValue.startsWith('data:image') || iconValue.startsWith('blob:') || iconValue.includes('.');
                          
                          if (isCustomImage) {
                            return <img src={iconValue} alt={tpl.name} className="w-full h-full object-cover" />;
                          }
                          
                          // Default hardcoded image checks for backwards compatibility
                          if (tpl.id === 'tpl-wardrobe-4d' || tpl.id === 'tpl-walkin-closet') {
                            return <img src="/wardrobe.png" alt={tpl.name} className="w-full h-full object-cover" />;
                          }
                          if (tpl.id === 'tpl-kitchen-counter' || tpl.id === 'tpl-pantry') {
                            return <img src="/kitchen.png" alt={tpl.name} className="w-full h-full object-cover" />;
                          }
                          if (tpl.id === 'tpl-tv-console') {
                            return <img src="/tvconsole.png" alt={tpl.name} className="w-full h-full object-cover" />;
                          }
                          if (tpl.id === 'tpl-bookshelf') {
                            return <img src="/bookshelf.png" alt={tpl.name} className="w-full h-full object-cover" />;
                          }
                          if (tpl.id === 'tpl-vanity-desk') {
                            return <img src="/vanity.png" alt={tpl.name} className="w-full h-full object-cover" />;
                          }
                          if (tpl.id === 'tpl-bathroom-cabinet') {
                            return <img src="/bathroom_cabinet.png" alt={tpl.name} className="w-full h-full object-cover" />;
                          }
                          if (tpl.id === 'tpl-reception-desk') {
                            return <img src="/reception_counter.png" alt={tpl.name} className="w-full h-full object-cover" />;
                          }
                          
                          // Fallback to large icon
                          const iconProp = iconMap[iconValue] || Hammer;
                          return (
                            <div className="transform scale-125">
                              <LuxuryIcon icon={iconProp} size="xl" variant="gold" className="pointer-events-none" />
                            </div>
                          );
                        })()}
                        <span className="absolute top-2 right-2 bg-slate-900/65 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                          {tpl.defaultWidth}x{tpl.defaultHeight}x{tpl.defaultDepth} มม.
                        </span>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingTplObj(tpl);
                            setNewTplName(tpl.name);
                            setNewTplCategory(tpl.category);
                            setNewTplW(tpl.defaultWidth);
                            setNewTplH(tpl.defaultHeight);
                            setNewTplD(tpl.defaultDepth);
                            setNewTplImg(templateIcons[tpl.id] || '');
                            setIsCreatingNewTpl(false);
                            setIsEditingTplModalOpen(true);
                          }}
                          className="absolute top-2 right-24 bg-slate-900/65 text-white hover:text-accent font-bold p-1 rounded shadow transition-all hover:bg-slate-800 flex items-center justify-center"
                          title="แก้ไขรูปภาพและรายละเอียด Template"
                        >
                          <Edit2 className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Content Card Body */}
                      <div className="p-5 space-y-4">
                        <div>
                          <span className="text-[10px] text-accent font-bold uppercase tracking-wider block">{tpl.category}</span>
                          <h4 className="font-extrabold text-sm text-slate-800 dark:text-white mt-0.5">{tpl.name}</h4>
                          <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                            {isWardrobe ? 'ตู้เสื้อผ้ารองรับโครงเหล็ก บอดี้และหน้าบาน HMR ปิดผิวโอ๊คสีทอง เหมาะสำหรับ Walk-in Closet หรูหรา' :
                             isKitchen ? 'เคาน์เตอร์เตรียมอาหารปิดผิว High gloss ทนความร้อน ท็อปหินควอตซ์ธรรมชาติ แข็งแรงทนทานต่อน้ำและความชื้น' :
                             'ตู้วางทีวีสไตล์เรียบหรูหน้าบานกระจกเงาชาทอง ตัดโครงไม้เทาชาโคล ช่วยเพิ่มมิติแสงเงาให้ห้องรับแขก'}
                          </p>
                        </div>

                        {/* Spec summary badges */}
                        <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-50 dark:bg-slate-900/40 p-2.5 rounded-lg border border-slate-200/40 dark:border-slate-800">
                          <div>
                            <span className="text-slate-400 block font-bold">วัสดุหลัก:</span>
                            <span className="text-slate-700 dark:text-slate-300 font-bold truncate block">
                              {isWardrobe ? 'ไม้ HMR ลายโอ๊ค' : isKitchen ? 'ไม้อัดกันชื้น 18มม.' : 'ไม้ HMR สีเทาชาโคล'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block font-bold">อุปกรณ์ฟิตติ้ง:</span>
                            <span className="text-slate-700 dark:text-slate-300 font-bold block">
                              {isWardrobe ? 'Blum Soft-Close' : isKitchen ? 'Hafele Soft-Close' : 'บานพับ Blum'}
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 pt-2">
                          <button 
                            onClick={() => {
                              handleSelectTemplate(tpl.id);
                              setActiveTab('boq-builder');
                              setWizardStep(4); // Go to step 4 direct
                            }}
                            className="flex-1 bg-accent hover:bg-accent-dark text-slate-900 font-black text-xs py-2 rounded-lg text-center shadow-luxury transition-all flex items-center justify-center gap-1"
                          >
                            <Calculator className="h-3.5 w-3.5" /> ใช้ประเมิน BOQ
                          </button>
                          <button 
                            onClick={() => {
                              alert(`โครงสร้างโมเดล: ${tpl.name}\n- บานพับ: Blum/Hafele\n- รายละเอียดชิ้นงาน: ไม้ HMR โครงสร้างหลัก หนา 16 มม. แผ่นหลังบอร์ดหนา 6 มม. มีระบบปิดเปิดนุ่มนวล`);
                            }}
                            className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-800/80 text-slate-600 dark:text-slate-300 px-3.5 py-2 rounded-lg text-xs font-bold"
                          >
                            สเปก
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TABS: MATERIALS LIBRARY */}
          {activeTab === 'materials' && (
            <div className="space-y-6">
              {/* Header section */}
              <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 dark:from-slate-950 dark:via-card-dark dark:to-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 relative overflow-hidden shadow-luxury flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-left text-white">
                <div className="absolute right-0 top-0 -mt-10 -mr-10 w-32 h-32 rounded-full bg-accent/5 blur-2xl pointer-events-none" />
                <div className="space-y-1 relative z-10">
                  <h3 className="font-extrabold text-base tracking-tight text-white flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                    คลังวัสดุแผ่นไม้ดิบและตกแต่ง (Raw Materials Library)
                  </h3>
                  <p className="text-xs text-slate-355 font-medium">แก้ไขข้อมูลราคาต้นทุน ขนาดบอร์ด และเปรียบเทียบไม้แต่ละยี่ห้อได้จากที่นี่</p>
                </div>
                <button 
                  onClick={() => {
                    setEditingMainMaterial({
                      id: 'mat-custom-' + Date.now(),
                      code: 'MAT-NEW',
                      name: '',
                      category: 'ไม้โครงสร้างหลัก HMR',
                      thickness: 16,
                      width: 1220,
                      height: 2440,
                      costPerSheet: 450,
                      supplier: 'PP Suppliers',
                      leadTime: 3,
                      wastePercentage: 5,
                      texture: '#D4AF37',
                      color: 'gold',
                      status: 'active'
                    });
                  }}
                  className="relative z-10 flex items-center gap-1.5 bg-accent hover:bg-accent-dark text-slate-955 px-4.5 py-2.5 rounded-xl text-xs font-black shadow-luxury transition-all w-full md:w-auto justify-center"
                >
                  <Plus className="h-4 w-4" /> เพิ่มวัสดุใหม่
                </button>
              </div>

              <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm p-6 space-y-4">

              {/* Material Editor (Inline Box) inside Settings Raw Materials Library */}
              {editingMainMaterial && (
                <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-accent/35 space-y-3 text-xs mb-4 text-left">
                  <div className="flex justify-between items-center pb-2 border-b dark:border-slate-800">
                    <h5 className="font-bold text-accent">
                      {materials.some(m => m.id === editingMainMaterial.id) ? '🔧 แก้ไขข้อมูลแผ่นไม้' : '➕ เพิ่มวัสดุใหม่'}
                    </h5>
                    <button onClick={() => setEditingMainMaterial(null)} className="text-[10px] text-slate-400 hover:text-slate-205 font-bold">ยกเลิก [X]</button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold block">ชื่อวัสดุแผ่นไม้</label>
                      <input 
                        type="text" 
                        value={editingMainMaterial.name} 
                        onChange={(e) => setEditingMainMaterial({ ...editingMainMaterial, name: e.target.value })} 
                        className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold block">หมวดหมู่ไม้</label>
                      <select 
                        value={editingMainMaterial.category} 
                        onChange={(e) => setEditingMainMaterial({ ...editingMainMaterial, category: e.target.value })} 
                        className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                      >
                        <option value="ไม้โครงสร้างหลัก HMR">ไม้โครงสร้างหลัก HMR</option>
                        <option value="ไม้แผ่นหลัง backing">ไม้แผ่นหลัง backing</option>
                        <option value="ไม้อัด Plywood">ไม้อัด Plywood</option>
                        <option value="กระจกและหินตกแต่ง">กระจกและหินตกแต่ง</option>
                        <option value="หินท็อปครัว">หินท็อปครัว</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold block">ราคาส่ง/แผ่น (฿)</label>
                      <input 
                        type="number" 
                        value={editingMainMaterial.costPerSheet} 
                        onChange={(e) => setEditingMainMaterial({ ...editingMainMaterial, costPerSheet: parseFloat(e.target.value) || 0 })} 
                        className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold block">ความหนา (มม.)</label>
                      <input 
                        type="number" 
                        value={editingMainMaterial.thickness} 
                        onChange={(e) => setEditingMainMaterial({ ...editingMainMaterial, thickness: parseFloat(e.target.value) || 0 })} 
                        className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold block">ผู้จัดจำหน่าย (Supplier)</label>
                      <input 
                        type="text" 
                        value={editingMainMaterial.supplier} 
                        onChange={(e) => setEditingMainMaterial({ ...editingMainMaterial, supplier: e.target.value })} 
                        className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold block">รหัสวัสดุ (Code)</label>
                      <input 
                        type="text" 
                        value={editingMainMaterial.code} 
                        onChange={(e) => setEditingMainMaterial({ ...editingMainMaterial, code: e.target.value })} 
                        className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold block">ค่าเผื่อเสีย (%)</label>
                      <input 
                        type="number" 
                        value={editingMainMaterial.wastePercentage} 
                        onChange={(e) => setEditingMainMaterial({ ...editingMainMaterial, wastePercentage: parseInt(e.target.value) || 0 })} 
                        className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                      />
                    </div>

                    {/* Image Selector Grid Item */}
                    <div className="space-y-1 col-span-1 sm:col-span-2">
                      <label className="text-[10px] text-slate-400 font-bold block">รูปภาพประกอบวัสดุ</label>
                      <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded p-1">
                        {editingMainMaterial.imageUrl ? (
                          <div className="relative h-7 w-7 border rounded overflow-hidden flex-shrink-0">
                            <img src={editingMainMaterial.imageUrl} alt="Preview" className="h-full w-full object-cover" />
                            <button 
                              type="button" 
                              onClick={() => setEditingMainMaterial({ ...editingMainMaterial, imageUrl: undefined })}
                              className="absolute inset-0 bg-red-655/80 text-white text-[8px] font-bold flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                            >
                              ลบภาพ
                            </button>
                          </div>
                        ) : (
                          <div className="h-7 w-7 bg-slate-100 dark:bg-slate-900 border rounded flex items-center justify-center text-[8px] text-slate-400 font-bold flex-shrink-0">
                            ไม่มี
                          </div>
                        )}
                        
                        <label className="cursor-pointer bg-slate-900 text-white dark:bg-slate-800 border dark:border-slate-700 px-2 py-1 rounded text-[10px] font-bold hover:bg-accent hover:text-slate-900 transition-all flex items-center gap-1">
                          <Upload className="h-3 w-3" /> อัปภาพ
                          <input 
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (ev) => {
                                  setEditingMainMaterial({ ...editingMainMaterial, imageUrl: ev.target?.result as string });
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const url = prompt('ระบุ URL ของรูปภาพวัสดุภายนอก:', editingMainMaterial.imageUrl || '');
                            if (url !== null) {
                              setEditingMainMaterial({ ...editingMainMaterial, imageUrl: url || undefined });
                            }
                          }}
                          className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-750 dark:text-slate-350 px-2 py-1 rounded border dark:border-slate-700 text-[10px] font-bold transition-all flex items-center gap-1"
                        >
                          <Link2 className="h-3 w-3" /> URL
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1 flex items-end">
                      <button
                        onClick={() => {
                          if (!editingMainMaterial.name) {
                            alert('กรุณากรอกชื่อวัสดุ');
                            return;
                          }
                          setMaterials(prev => {
                            const exists = prev.some(m => m.id === editingMainMaterial.id);
                            if (exists) {
                              return prev.map(m => m.id === editingMainMaterial.id ? editingMainMaterial : m);
                            } else {
                              return [...prev, editingMainMaterial];
                            }
                          });
                          setEditingMainMaterial(null);
                          alert('บันทึกวัสดุแผ่นไม้สำเร็จเรียบร้อย!');
                        }}
                        className="w-full bg-accent hover:bg-accent-dark text-slate-900 font-bold py-1.5 rounded-lg transition-all"
                      >
                        บันทึกวัสดุ
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/60 text-slate-400 font-extrabold border-b border-slate-100 dark:border-slate-800">
                      <th className="p-3">รหัส</th>
                      <th className="p-3 text-center">รูปภาพ</th>
                      <th className="p-3">ชื่อไม้แผ่น</th>
                      <th className="p-3">ประเภทวัสดุ</th>
                      <th className="p-3 text-center">ความหนา (มม.)</th>
                      <th className="p-3 text-center">ขนาด (กว้าง x ยาว มม.)</th>
                      <th className="p-3 text-right">ราคาส่ง/แผ่น (฿)</th>
                      <th className="p-3 text-center">ค่าเผื่อเสีย %</th>
                      <th className="p-3">ผู้ผลิต (Supplier)</th>
                      <th className="p-3 text-center">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {materials.map(m => (
                      <tr key={m.id} className="border-b border-slate-100 dark:border-slate-800/80 hover:bg-slate-50/50">
                        <td className="p-3 font-mono font-bold text-accent">{m.code}</td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center">
                            {m.imageUrl ? (
                              <img src={m.imageUrl} alt={m.name} className="h-10 w-10 object-cover rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm" />
                            ) : (
                              <div className="h-10 w-10 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 flex items-center justify-center text-[10px] text-slate-400 dark:text-slate-600 font-bold font-sans">
                                ไม่มีรูป
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="p-3 font-bold text-slate-800 dark:text-white">{m.name}</td>
                        <td className="p-3 text-slate-500">{m.category}</td>
                        <td className="p-3 text-center font-mono">{m.thickness}</td>
                        <td className="p-3 text-center font-mono">{m.width} x {m.height}</td>
                        <td className="p-3 text-right font-mono font-bold">{m.costPerSheet.toLocaleString()} ฿</td>
                        <td className="p-3 text-center font-mono">{m.wastePercentage}%</td>
                        <td className="p-3 text-slate-400 font-semibold">{m.supplier}</td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => setEditingMainMaterial(m)}
                              className="text-[10px] bg-slate-150 hover:bg-slate-250 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 font-bold px-2 py-1 rounded transition-all"
                            >
                              แก้ไข
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`คุณต้องการลบวัสดุ "${m.name}" ใช่หรือไม่?`)) {
                                  setMaterials(materials.filter(x => x.id !== m.id));
                                }
                              }}
                              className="text-[10px] text-danger hover:underline font-bold px-1"
                            >
                              ลบ
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            </div>
          )}

          {/* TABS: HARDWARE LIBRARY */}
          {activeTab === 'hardware' && (
            <div className="space-y-6">
              {/* Header section */}
              <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 dark:from-slate-950 dark:via-card-dark dark:to-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 relative overflow-hidden shadow-luxury flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-left text-white">
                <div className="absolute right-0 top-0 -mt-10 -mr-10 w-32 h-32 rounded-full bg-accent/5 blur-2xl pointer-events-none" />
                <div className="space-y-1 relative z-10">
                  <h3 className="font-extrabold text-base tracking-tight text-white flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                    คลังอุปกรณ์ฮาร์ดแวร์ฟิตติ้ง (Hardware Fitting Library)
                  </h3>
                  <p className="text-xs text-slate-355 font-medium">รวบรวมอุปกรณ์บานพับ รางลิ้นชัก ปุ่มจับ แบรนด์ Blum, Hafele, Hettich</p>
                </div>
                <button 
                  onClick={() => {
                    setEditingMainHardware({
                      id: 'hw-custom-' + Date.now(),
                      code: 'HW-NEW',
                      brand: 'Blum',
                      name: '',
                      sku: 'SKU-NEW',
                      cost: 150,
                      supplier: 'PP Fittings',
                      installationTime: 15,
                      compatibility: 'ตู้เสื้อผ้า & Walk-in Closet'
                    });
                  }}
                  className="relative z-10 flex items-center gap-1.5 bg-accent hover:bg-accent-dark text-slate-955 px-4.5 py-2.5 rounded-xl text-xs font-black shadow-luxury transition-all w-full md:w-auto justify-center"
                >
                  <Plus className="h-4 w-4" /> เพิ่มฮาร์ดแวร์ใหม่
                </button>
              </div>

              <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm p-6 space-y-4">

              {/* Hardware Editor (Inline Box) inside Settings Hardware Fitting Library */}
              {editingMainHardware && (
                <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-accent/35 space-y-3 text-xs mb-4 text-left">
                  <div className="flex justify-between items-center pb-2 border-b dark:border-slate-800">
                    <h5 className="font-bold text-accent">
                      {hardwareList.some(h => h.id === editingMainHardware.id) ? '🔧 แก้ไขข้อมูลอุปกรณ์' : '➕ เพิ่มฮาร์ดแวร์ใหม่'}
                    </h5>
                    <button onClick={() => setEditingMainHardware(null)} className="text-[10px] text-slate-400 hover:text-slate-205 font-bold">ยกเลิก [X]</button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold block">ชื่ออุปกรณ์</label>
                      <input 
                        type="text" 
                        value={editingMainHardware.name} 
                        onChange={(e) => setEditingMainHardware({ ...editingMainHardware, name: e.target.value })} 
                        className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold block">แบรนด์</label>
                      <input 
                        type="text" 
                        value={editingMainHardware.brand} 
                        onChange={(e) => setEditingMainHardware({ ...editingMainHardware, brand: e.target.value })} 
                        className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold block">ราคาต่อหน่วย (฿)</label>
                      <input 
                        type="number" 
                        value={editingMainHardware.cost} 
                        onChange={(e) => setEditingMainHardware({ ...editingMainHardware, cost: parseFloat(e.target.value) || 0 })} 
                        className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold block">รหัสสินค้า / SKU</label>
                      <input 
                        type="text" 
                        value={editingMainHardware.sku} 
                        onChange={(e) => setEditingMainHardware({ ...editingMainHardware, sku: e.target.value })} 
                        className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold block">ผู้จัดจำหน่าย (Supplier)</label>
                      <input 
                        type="text" 
                        value={editingMainHardware.supplier} 
                        onChange={(e) => setEditingMainHardware({ ...editingMainHardware, supplier: e.target.value })} 
                        className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold block">รหัสระบบ (Code)</label>
                      <input 
                        type="text" 
                        value={editingMainHardware.code} 
                        onChange={(e) => setEditingMainHardware({ ...editingMainHardware, code: e.target.value })} 
                        className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold block">เวลาติดตั้ง (นาที)</label>
                      <input 
                        type="number" 
                        value={editingMainHardware.installationTime} 
                        onChange={(e) => setEditingMainHardware({ ...editingMainHardware, installationTime: parseInt(e.target.value) || 0 })} 
                        className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded px-2.5 py-1.5 dark:text-white focus:outline-none"
                      />
                    </div>

                    {/* Image Selector Grid Item */}
                    <div className="space-y-1 col-span-1 sm:col-span-2">
                      <label className="text-[10px] text-slate-400 font-bold block">รูปภาพประกอบอุปกรณ์</label>
                      <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded p-1">
                        {editingMainHardware.imageUrl ? (
                          <div className="relative h-7 w-7 border rounded overflow-hidden flex-shrink-0">
                            <img src={editingMainHardware.imageUrl} alt="Preview" className="h-full w-full object-cover" />
                            <button 
                              type="button" 
                              onClick={() => setEditingMainHardware({ ...editingMainHardware, imageUrl: undefined })}
                              className="absolute inset-0 bg-red-655/80 text-white text-[8px] font-bold flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                            >
                              ลบภาพ
                            </button>
                          </div>
                        ) : (
                          <div className="h-7 w-7 bg-slate-100 dark:bg-slate-900 border rounded flex items-center justify-center text-[8px] text-slate-400 font-bold flex-shrink-0">
                            ไม่มี
                          </div>
                        )}
                        
                        <label className="cursor-pointer bg-slate-900 text-white dark:bg-slate-800 border dark:border-slate-700 px-2 py-1 rounded text-[10px] font-bold hover:bg-accent hover:text-slate-900 transition-all flex items-center gap-1">
                          <Upload className="h-3 w-3" /> อัปภาพ
                          <input 
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (ev) => {
                                  setEditingMainHardware({ ...editingMainHardware, imageUrl: ev.target?.result as string });
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const url = prompt('ระบุ URL ของรูปภาพฟิตติ้งภายนอก:', editingMainHardware.imageUrl || '');
                            if (url !== null) {
                              setEditingMainHardware({ ...editingMainHardware, imageUrl: url || undefined });
                            }
                          }}
                          className="bg-slate-100 hover:bg-slate-205 dark:bg-slate-800 text-slate-750 dark:text-slate-350 px-2 py-1 rounded border dark:border-slate-700 text-[10px] font-bold transition-all flex items-center gap-1"
                        >
                          <Link2 className="h-3 w-3" /> URL
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1 flex items-end">
                      <button
                        onClick={() => {
                          if (!editingMainHardware.name) {
                            alert('กรุณากรอกชื่ออุปกรณ์');
                            return;
                          }
                          setHardwareList(prev => {
                            const exists = prev.some(h => h.id === editingMainHardware.id);
                            if (exists) {
                              return prev.map(h => h.id === editingMainHardware.id ? editingMainHardware : h);
                            } else {
                              return [...prev, editingMainHardware];
                            }
                          });
                          setEditingMainHardware(null);
                          alert('บันทึกข้อมูลอุปกรณ์สำเร็จเรียบร้อย!');
                        }}
                        className="w-full bg-accent hover:bg-accent-dark text-slate-900 font-bold py-1.5 rounded-lg transition-all"
                      >
                        บันทึกอุปกรณ์
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/60 text-slate-400 font-extrabold border-b border-slate-100 dark:border-slate-800">
                      <th className="p-3">รหัส</th>
                      <th className="p-3 text-center">รูปภาพ</th>
                      <th className="p-3">แบรนด์</th>
                      <th className="p-3">ชื่อสินค้าอุปกรณ์</th>
                      <th className="p-3">SKU</th>
                      <th className="p-3 text-right">ราคาต่อตัว (฿)</th>
                      <th className="p-3 text-center">เวลาติดตั้ง (นาที)</th>
                      <th className="p-3">ซัพพลายเออร์</th>
                      <th className="p-3 text-center">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hardwareList.map(h => (
                      <tr key={h.id} className="border-b border-slate-100 dark:border-slate-800/80 hover:bg-slate-50/50">
                        <td className="p-3 font-mono font-bold text-accent">{h.code}</td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center">
                            {h.imageUrl ? (
                              <img src={h.imageUrl} alt={h.name} className="h-10 w-10 object-cover rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm" />
                            ) : (
                              <div className="h-10 w-10 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 flex items-center justify-center text-[10px] text-slate-400 dark:text-slate-600 font-bold font-sans">
                                ไม่มีรูป
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="p-3 font-extrabold text-slate-800 dark:text-white">{h.brand}</td>
                        <td className="p-3 font-bold text-slate-700 dark:text-slate-300">{h.name}</td>
                        <td className="p-3 font-mono text-slate-400">{h.sku}</td>
                        <td className="p-3 text-right font-mono font-bold">{h.cost.toLocaleString()} ฿</td>
                        <td className="p-3 text-center font-mono">{h.installationTime}</td>
                        <td className="p-3 text-slate-400 font-semibold">{h.supplier}</td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => setEditingMainHardware(h)}
                              className="text-[10px] bg-slate-150 hover:bg-slate-250 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 font-bold px-2 py-1 rounded transition-all"
                            >
                              แก้ไข
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`คุณต้องการลบอุปกรณ์ "${h.name}" ใช่หรือไม่?`)) {
                                  setHardwareList(hardwareList.filter(x => x.id !== h.id));
                                }
                              }}
                              className="text-[10px] text-danger hover:underline font-bold px-1"
                            >
                              ลบ
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            </div>
          )}

          {/* TABS: FORMULAS ENGINE CONFIG */}
          {activeTab === 'formulas' && (
            <div className="space-y-6">
              {/* Header section */}
              <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 dark:from-slate-950 dark:via-card-dark dark:to-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 relative overflow-hidden shadow-luxury flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-left text-white">
                <div className="absolute right-0 top-0 -mt-10 -mr-10 w-32 h-32 rounded-full bg-accent/5 blur-2xl pointer-events-none" />
                <div className="space-y-1 relative z-10">
                  <h3 className="font-extrabold text-base tracking-tight text-white flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                    เครื่องมือแก้ไขสูตรพลวัต (Rule Formula Configurator)
                  </h3>
                  <p className="text-xs text-slate-355 font-medium">ผูกตัวแปรการตัดและค่าแรงช่างกับจำนวนแผ่นไม้ที่วางจัดเรียงจริงเพื่อคำนวณราคาแบบ Real-time</p>
                </div>
                <button className="relative z-10 flex items-center gap-1.5 bg-accent hover:bg-accent-dark text-slate-955 px-4.5 py-2.5 rounded-xl text-xs font-black shadow-luxury transition-all w-full md:w-auto justify-center">
                  <Plus className="h-4 w-4" /> สร้างกฎการคำนวณใหม่
                </button>
              </div>

              <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm p-6 space-y-4">

              <div className="space-y-4 text-xs">
                {formulas.map(f => (
                  <div key={f.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 flex justify-between items-start">
                    <div className="space-y-2">
                      <span className="bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                        {f.category === 'labor' ? 'อัตราค่าแรงช่าง' : f.category === 'margin' ? 'กำไรขั้นต้น' : 'ตัวปรับแต่งค่าใช้จ่ายอื่น'}
                      </span>
                      <h4 className="font-extrabold text-slate-800 dark:text-white">{f.name}</h4>
                      <p className="text-slate-400 font-semibold">{f.description}</p>
                    </div>
                    <div className="text-right space-y-2">
                      <span className="text-[10px] text-slate-400 font-bold block">สูตรคำนวณที่ใช้ (Expression)</span>
                      <input
                        type="text"
                        value={f.expression}
                        onChange={(e) => {
                          const updatedVal = e.target.value;
                          setFormulas(prev => prev.map(item => item.id === f.id ? { ...item, expression: updatedVal } : item));
                        }}
                        className="bg-white dark:bg-slate-800 border rounded px-3 py-1.5 text-right font-mono font-extrabold text-accent-dark dark:text-accent focus:outline-none focus:ring-1 focus:ring-accent"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            </div>
          )}

        </main>
      </div>

      {/* Bottom Navigation Bar for Mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950 dark:bg-slate-950 border-t border-slate-900 dark:border-slate-900 px-6 py-2 flex justify-around items-center shadow-lg transition-colors duration-200">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 text-[10px] font-extrabold transition-all duration-150 ${
            activeTab === 'dashboard' ? 'text-accent' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <LayoutDashboard className="h-5 w-5" />
          <span>Home</span>
        </button>
        <button 
          onClick={() => setActiveTab('projects')}
          className={`flex flex-col items-center gap-1 text-[10px] font-extrabold transition-all duration-150 ${
            activeTab === 'projects' ? 'text-accent' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <FolderKanban className="h-5 w-5" />
          <span>โครงการ</span>
        </button>
        <button 
          onClick={() => {
            setActiveTab('boq-builder');
            setWizardStep(4);
          }}
          className={`flex flex-col items-center gap-1 text-[10px] font-extrabold transition-all duration-150 ${
            activeTab === 'boq-builder' ? 'text-accent' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Calculator className="h-5 w-5" />
          <span>BOQ Builder</span>
        </button>
        <button 
          onClick={() => setActiveTab('customers')}
          className={`flex flex-col items-center gap-1 text-[10px] font-extrabold transition-all duration-150 ${
            activeTab === 'customers' ? 'text-accent' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Users className="h-5 w-5" />
          <span>ลูกค้า</span>
        </button>
      </div>

      {/* BOQ ITEM EDITOR MODAL */}
      {isEditingBOQItem && activeBOQItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-luxury p-5 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-extrabold text-slate-800 dark:text-white uppercase flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                {activeBOQItem.name ? 'แก้ไขรายการเอกสาร BOQ' : 'เพิ่มรายการเอกสาร BOQ ใหม่'}
              </span>
              <button 
                onClick={() => {
                  setIsEditingBOQItem(false);
                  setActiveBOQItem(null);
                }}
                className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                ปิดออก
              </button>
            </div>
            
            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">ชื่อรายการ (Name)</label>
                <input
                  type="text"
                  value={activeBOQItem.name}
                  onChange={(e) => setActiveBOQItem({ ...activeBOQItem, name: e.target.value })}
                  placeholder="เช่น แผ่นชั้นปรับระดับเสริม, บานพับบานเปิดคู่พิเศษ"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">ประเภทรายการ (Type)</label>
                  <select
                    value={activeBOQItem.type}
                    onChange={(e) => setActiveBOQItem({ ...activeBOQItem, type: e.target.value as any })}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-800 dark:text-white focus:outline-none"
                  >
                    <option value="material">รายการวัสดุ (Material)</option>
                    <option value="hardware">รายการอุปกรณ์ (Hardware)</option>
                    <option value="labor">ค่าแรง & บริการ (Labor)</option>
                    <option value="service">ค่าบริการพิเศษ (Service)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">วัสดุอ้างอิง (Material Name)</label>
                  <input
                    type="text"
                    value={activeBOQItem.materialName}
                    onChange={(e) => setActiveBOQItem({ ...activeBOQItem, materialName: e.target.value })}
                    placeholder="เช่น HMR ลายไม้สัก, สแตนเลส"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">หนา (มม.)</label>
                  <input
                    type="number"
                    value={activeBOQItem.thickness || ''}
                    onChange={(e) => setActiveBOQItem({ ...activeBOQItem, thickness: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">กว้าง (มม.)</label>
                  <input
                    type="number"
                    value={activeBOQItem.width || ''}
                    onChange={(e) => setActiveBOQItem({ ...activeBOQItem, width: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">ยาว/สูง (มม.)</label>
                  <input
                    type="number"
                    value={activeBOQItem.height || ''}
                    onChange={(e) => setActiveBOQItem({ ...activeBOQItem, height: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">จำนวน</label>
                  <input
                    type="number"
                    value={activeBOQItem.quantity}
                    onChange={(e) => {
                      const qty = parseInt(e.target.value) || 0;
                      const area = ((activeBOQItem.width || 0) * (activeBOQItem.height || 0) * qty) / 1000000;
                      setActiveBOQItem({ 
                        ...activeBOQItem, 
                        quantity: qty,
                        areaSqm: parseFloat(area.toFixed(2)),
                        totalPrice: qty * activeBOQItem.unitPrice
                      });
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">หน่วย</label>
                  <input
                    type="text"
                    value={activeBOQItem.unit}
                    onChange={(e) => setActiveBOQItem({ ...activeBOQItem, unit: e.target.value })}
                    placeholder="ชิ้น, แผ่น, จุด"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">ราคาต่อหน่วย (฿)</label>
                  <input
                    type="number"
                    value={activeBOQItem.unitPrice}
                    onChange={(e) => {
                      const uPrice = parseFloat(e.target.value) || 0;
                      setActiveBOQItem({ 
                        ...activeBOQItem, 
                        unitPrice: uPrice,
                        totalPrice: activeBOQItem.quantity * uPrice
                      });
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button 
                onClick={() => {
                  setIsEditingBOQItem(false);
                  setActiveBOQItem(null);
                }}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-350 px-4 py-2 rounded-lg text-xs font-bold transition-all"
              >
                ยกเลิก
              </button>
              <button 
                onClick={() => {
                  if (!activeBOQItem.name) {
                    alert('กรุณากรอกชื่อรายการ');
                    return;
                  }
                  // Calculate dynamic fields
                  const qty = activeBOQItem.quantity;
                  const unitPrice = activeBOQItem.unitPrice;
                  const area = ((activeBOQItem.width || 0) * (activeBOQItem.height || 0) * qty) / 1000000;
                  const updated = {
                    ...activeBOQItem,
                    areaSqm: parseFloat(area.toFixed(2)),
                    totalPrice: qty * unitPrice
                  };
                  handleSaveBOQItem(updated);
                }}
                className="bg-accent hover:bg-accent-dark text-slate-900 px-4 py-2 rounded-lg text-xs font-black transition-all shadow-luxury"
              >
                บันทึกรายการ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROJECT HEADING EDIT MODAL */}
      {isEditingProjectHeading && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-luxury p-5 space-y-4 text-left">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-extrabold text-slate-800 dark:text-white uppercase flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-accent animate-pulse" />
                แก้ไขหัวข้อข้อมูลเอกสาร BOQ
              </span>
              <button 
                onClick={() => setIsEditingProjectHeading(false)}
                className="text-xs text-slate-400 hover:text-slate-650"
              >
                ปิดออก
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-450 uppercase">ชื่อโครงการ</label>
                <input 
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 text-xs text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-accent font-semibold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-450 uppercase">ชื่อลูกค้า</label>
                <input 
                  type="text"
                  value={newProjectCustomerName}
                  onChange={(e) => setNewProjectCustomerName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 text-xs text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-accent font-semibold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-450 uppercase">ห้อง / ตำแหน่งติดตั้ง</label>
                <input 
                  type="text"
                  value={newProjectRoomName}
                  onChange={(e) => setNewProjectRoomName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 text-xs text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-accent font-semibold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-455 uppercase">สถานะโครงการ</label>
                <select
                  value={newProjectStatus}
                  onChange={(e) => setNewProjectStatus(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 text-xs text-slate-850 dark:text-white focus:outline-none focus:ring-1 focus:ring-accent font-bold"
                >
                  <option value="draft">แบบร่าง (Draft)</option>
                  <option value="sent">ส่งเสนอราคาแล้ว (Sent)</option>
                  <option value="approved">อนุมัติผลิตแล้ว (Approved)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button 
                onClick={() => setIsEditingProjectHeading(false)}
                className="bg-slate-100 hover:bg-slate-205 dark:bg-slate-800 hover:dark:bg-slate-750 text-slate-700 dark:text-slate-305 px-4 py-2 rounded-lg text-xs font-bold transition-all"
              >
                ยกเลิก
              </button>
              <button 
                onClick={() => {
                  if (!newProjectName || !newProjectCustomerName) {
                    alert('กรุณากรอกข้อมูลให้ครบถ้วน');
                    return;
                  }
                  const updatedProjects = projects.map(p => {
                    if (p.id === selectedProjectId) {
                      const updated = {
                        ...p,
                        name: newProjectName,
                        customerName: newProjectCustomerName,
                        roomName: newProjectRoomName,
                        status: newProjectStatus
                      };
                      if (firebaseDb) {
                        uploadToFirestore(firebaseDb, 'projects', p.id, updated)
                          .catch(err => console.error('Firestore save project failed:', err));
                      }
                      return updated;
                    }
                    return p;
                  });
                  setProjects(updatedProjects);
                  setIsEditingProjectHeading(false);
                  alert('แก้ไขข้อมูลหัวข้อ BOQ สำเร็จเรียบร้อย!');
                }}
                className="bg-accent hover:bg-accent-dark text-slate-900 px-4 py-2 rounded-lg text-xs font-black transition-all shadow-luxury"
              >
                บันทึกหัวข้อข้อมูล
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BARCODE SCANNER SIMULATION MODAL */}
      {isScanningPanel && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 text-left">
          <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-luxury p-5 space-y-4">
            <style>{`
              @keyframes scan-laser {
                0% { transform: translateY(0); }
                50% { transform: translateY(140px); }
                100% { transform: translateY(0); }
              }
              .laser-line {
                animation: scan-laser 2.5s ease-in-out infinite;
              }
            `}</style>

            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-extrabold text-slate-800 dark:text-white uppercase flex items-center gap-1.5">
                <ScanLine className="h-4 w-4 text-accent animate-pulse" />
                เครื่องสแกนบาร์โค้ดจำลอง (Barcode Scanner Simulator)
              </span>
              <button 
                onClick={() => setIsScanningPanel(false)}
                className="text-xs text-slate-400 hover:text-slate-650"
              >
                ปิดหน้าต่าง
              </button>
            </div>

            {/* Neon Barcode Target Area */}
            <div className="relative h-40 bg-slate-900 rounded-xl border border-slate-850 overflow-hidden flex flex-col items-center justify-center p-4">
              {/* Target Aim Corner Brackets */}
              <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-accent" />
              <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-accent" />
              <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-accent" />
              <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-accent" />

              {/* Barcode Graphic */}
              <div className="w-48 h-16 flex items-center justify-between opacity-80 mt-2">
                {[2, 4, 1, 3, 2, 5, 1, 2, 4, 1, 3, 2, 1, 5, 2, 3, 1, 4, 2].map((w, i) => (
                  <div key={i} className="h-full bg-white" style={{ width: `${w * 2}px` }} />
                ))}
              </div>
              <span className="text-[10px] font-mono text-slate-400 font-bold mt-2 tracking-wider">
                {selectedPanelId || 'SELECT_PANEL_BARCODE'}
              </span>

              {/* Animated Laser Line */}
              <div className="absolute top-3 left-4 right-4 h-0.5 bg-danger shadow-[0_0_8px_#ef4444] laser-line pointer-events-none" />
            </div>

            {/* Controller Selector & Status Updater */}
            {(() => {
              const allPanels = optimizationSheets.flatMap(sheet => 
                sheet.placedPanels.map(panel => ({
                  ...panel,
                  sheetId: sheet.sheetId,
                  materialName: sheet.materialName
                }))
              );

              const handleSimulateScan = (status: 'cut' | 'banded' | 'assembled') => {
                const target = allPanels.find(p => p.id === selectedPanelId);
                if (!target) return;
                
                playBeepSound();
                setPanelStatuses(prev => ({ ...prev, [selectedPanelId]: status }));
                
                const now = new Date().toLocaleTimeString('th-TH');
                const label = status === 'cut' ? 'ตัดไม้แล้ว' : status === 'banded' ? 'ติดขอบแล้ว' : 'ประกอบชิ้นงานแล้ว';
                
                setScanLog(prev => [
                  { id: target.id, name: target.name, status: label, time: now },
                  ...prev.slice(0, 4) // Keep latest 5 logs
                ]);
              };

              return (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase">เลือกชิ้นงานที่จะยิงบาร์โค้ด</label>
                    <select
                      value={selectedPanelId}
                      onChange={(e) => setSelectedPanelId(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 text-xs text-slate-800 dark:text-white font-bold focus:outline-none focus:ring-1 focus:ring-accent"
                    >
                      {allPanels.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.id} - {p.name} ({p.w}x{p.h} มม.)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Actions Grid */}
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleSimulateScan('cut')}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs transition-all shadow-sm"
                    >
                      ตัดสำเร็จ (CUT)
                    </button>
                    <button
                      onClick={() => handleSimulateScan('banded')}
                      className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded-lg text-xs transition-all shadow-sm"
                    >
                      ติดขอบสำเร็จ
                    </button>
                    <button
                      onClick={() => handleSimulateScan('assembled')}
                      className="bg-success hover:bg-success-dark text-slate-905 font-extrabold py-2 rounded-lg text-xs transition-all shadow-sm"
                    >
                      ประกอบสำเร็จ
                    </button>
                  </div>

                  {/* Log console */}
                  {scanLog.length > 0 && (
                    <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-[10px] font-mono text-slate-400 space-y-1.5 text-left">
                      <span className="text-slate-500 font-bold block mb-1">LOGS CONSOLE - ผลสแกนบาร์โค้ดล่าสุด</span>
                      {scanLog.map((log, i) => (
                        <div key={i} className="flex justify-between items-center text-slate-355">
                          <span>[{log.time}] {log.id} ({log.name})</span>
                          <span className="text-success font-bold">→ {log.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <button 
                onClick={() => setIsScanningPanel(false)}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 hover:dark:bg-slate-750 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-lg text-xs font-bold transition-all"
              >
                เสร็จสิ้นการสแกน
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TEMPLATE EDIT / CREATE MODAL */}
      {isEditingTplModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-luxury p-5 space-y-4 text-left">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-extrabold text-slate-800 dark:text-white uppercase flex items-center gap-1.5 font-sans">
                <Sparkles className="h-4 w-4 text-accent animate-pulse" />
                {isCreatingNewTpl ? 'ออกแบบ Template ใหม่' : 'แก้ไขข้อมูลและสเปกแม่แบบเฟอร์นิเจอร์'}
              </span>
              <button 
                onClick={() => setIsEditingTplModalOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-655"
              >
                ปิดหน้าต่าง
              </button>
            </div>

            <div className="space-y-3.5 text-xs font-semibold">
              {/* Template Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase">ชื่อโมเดลแม่แบบ (Template Name)</label>
                <input 
                  type="text"
                  value={newTplName}
                  onChange={(e) => setNewTplName(e.target.value)}
                  placeholder="เช่น ตู้เสื้อผ้า Walk-in closet บานกระจก"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 text-slate-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>

              {/* Template Category */}
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase">หมวดหมู่หลัก (Category)</label>
                <select
                  value={newTplCategory}
                  onChange={(e) => setNewTplCategory(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 text-slate-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-accent font-bold"
                >
                  <option value="ตู้เสื้อผ้า & Walk-in Closet">ตู้เสื้อผ้า & Walk-in Closet</option>
                  <option value="ห้องครัว & Pantry">ห้องครัว & Pantry</option>
                  <option value="ตู้วางทีวี & ตู้โชว์">ตู้วางทีวี & ตู้โชว์</option>
                  <option value="เคาน์เตอร์บริการ & Counter">เคาน์เตอร์บริการ & Counter</option>
                  <option value="โต๊ะทำงาน & ตู้เอกสาร">โต๊ะทำงาน & ตู้เอกสาร</option>
                  <option value="โต๊ะแป้ง & ตู้ห้องน้ำ">โต๊ะแป้ง & ตู้ห้องน้ำ</option>
                  <option value="เตียง & แผงหัวเตียง">เตียง & แผงหัวเตียง</option>
                  <option value="มินิบาร์ & ตู้ไวน์">มินิบาร์ & ตู้ไวน์</option>
                  <option value="เฟอร์นิเจอร์สั่งทำพิเศษ">เฟอร์นิเจอร์สั่งทำพิเศษ</option>
                </select>
              </div>

              {/* Dimensions Input Grid */}
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">กว้างเริ่มต้น (W)</label>
                  <input 
                    type="number"
                    value={newTplW || ''}
                    onChange={(e) => setNewTplW(parseInt(e.target.value) || 0)}
                    placeholder="W (มม.)"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-center text-slate-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">สูงเริ่มต้น (H)</label>
                  <input 
                    type="number"
                    value={newTplH || ''}
                    onChange={(e) => setNewTplH(parseInt(e.target.value) || 0)}
                    placeholder="H (มม.)"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-center text-slate-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">ลึกเริ่มต้น (D)</label>
                  <input 
                    type="number"
                    value={newTplD || ''}
                    onChange={(e) => setNewTplD(parseInt(e.target.value) || 0)}
                    placeholder="D (มม.)"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-center text-slate-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>
              </div>

              {/* Template Image Specifier Panel */}
              <div className="space-y-2 border border-slate-100 dark:border-slate-800 p-3.5 rounded-xl bg-slate-50/50 dark:bg-slate-900/40">
                <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">สเปกรูปภาพหรือสัญลักษณ์กล่อง</span>
                
                {/* Image Preview inside modal */}
                {newTplImg && (
                  <div className="h-24 bg-slate-100 dark:bg-slate-900 rounded-lg border flex items-center justify-center relative overflow-hidden mb-2">
                    {newTplImg.startsWith('http') || newTplImg.startsWith('/') || newTplImg.startsWith('data:image') || newTplImg.startsWith('blob:') || newTplImg.includes('.') ? (
                      <img src={newTplImg} alt="Preview" className="h-full w-full object-cover" />
                    ) : (
                      (() => {
                        const Icon = iconMap[newTplImg] || Hammer;
                        return <LuxuryIcon icon={Icon} size="xl" variant="gold" />;
                      })()
                    )}
                    <button
                      onClick={() => setNewTplImg('')}
                      className="absolute top-1 right-1 bg-danger text-white text-[9px] font-bold px-1.5 py-0.5 rounded hover:bg-red-700 shadow"
                    >
                      ลบภาพ
                    </button>
                  </div>
                )}

                <div className="flex gap-2">
                  {/* File Upload Selector */}
                  <label className="flex-1 cursor-pointer bg-slate-900 text-white dark:bg-slate-800 border dark:border-slate-700 p-2 rounded-lg font-bold text-center hover:bg-accent hover:text-slate-900 transition-all flex items-center justify-center gap-1">
                    <Upload className="h-3.5 w-3.5" /> อัปไฟล์ภาพ
                    <input 
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            setNewTplImg(ev.target?.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>

                  {/* URL Prompt */}
                  <button
                    onClick={() => {
                      const url = prompt('ระบุ URL ของรูปภาพภายนอก:', newTplImg.startsWith('http') ? newTplImg : '');
                      if (url) setNewTplImg(url);
                    }}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 border dark:border-slate-700 p-2 rounded-lg font-bold text-slate-700 dark:text-slate-300 transition-all flex items-center justify-center gap-1"
                  >
                    <Link2 className="h-3.5 w-3.5" /> ระบุ URL
                  </button>

                  {/* Lucide selector */}
                  <select
                    value={newTplImg.startsWith('http') || newTplImg.startsWith('/') || newTplImg.startsWith('data:image') || newTplImg.startsWith('blob:') || newTplImg.includes('.') ? '' : newTplImg}
                    onChange={(e) => setNewTplImg(e.target.value)}
                    className="flex-1 bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 rounded-lg p-2 text-slate-800 dark:text-white font-bold focus:outline-none"
                  >
                    <option value="">-- เลือกสัญลักษณ์ --</option>
                    {Object.keys(iconMap).map(key => (
                      <option key={key} value={key}>{key}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800">
              {/* Delete button (Only for Edit Mode) */}
              {!isCreatingNewTpl && editingTplObj ? (
                <button
                  onClick={() => {
                    if (confirm(`คุณต้องการลบแม่แบบ "${editingTplObj.name}" ใช่หรือไม่?`)) {
                      setTemplates(templates.filter(t => t.id !== editingTplObj.id));
                      
                      // also remove icon mapping
                      setTemplateIcons(prev => {
                        const copy = { ...prev };
                        delete copy[editingTplObj.id];
                        return copy;
                      });
                      
                      setIsEditingTplModalOpen(false);
                      alert('ลบแม่แบบสำเร็จเรียบร้อย!');
                    }
                  }}
                  className="bg-danger/10 hover:bg-danger hover:text-white text-danger font-bold px-3 py-2 rounded-lg text-xs transition-all"
                >
                  ลบ Template
                </button>
              ) : <div />}

              <div className="flex gap-2">
                <button 
                  onClick={() => setIsEditingTplModalOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 hover:dark:bg-slate-750 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-lg text-xs font-bold transition-all"
                >
                  ยกเลิก
                </button>
                <button 
                  onClick={() => {
                    if (!newTplName) {
                      alert('กรุณากรอกชื่อโมเดลแม่แบบ');
                      return;
                    }
                    if (isCreatingNewTpl) {
                      const newId = `tpl-custom-${Date.now()}`;
                      const newTplObj: FurnitureTemplate = {
                        id: newId,
                        name: newTplName,
                        category: newTplCategory,
                        defaultWidth: newTplW || 3000,
                        defaultHeight: newTplH || 2400,
                        defaultDepth: newTplD || 600,
                        materialIds: ['mat-hmr-16-oak', 'mat-hmr-6-backing'],
                        hardwareIds: [{ hardwareId: 'hw-hinge-blum', quantity: 10 }]
                      };
                      setTemplates([...templates, newTplObj]);
                      if (newTplImg) {
                        setTemplateIcons(prev => ({ ...prev, [newId]: newTplImg }));
                      }
                      alert('ออกแบบ Template ใหม่สำเร็จเรียบร้อย!');
                    } else if (editingTplObj) {
                      const updated = templates.map(t => {
                        if (t.id === editingTplObj.id) {
                          return {
                            ...t,
                            name: newTplName,
                            category: newTplCategory,
                            defaultWidth: newTplW,
                            defaultHeight: newTplH,
                            defaultDepth: newTplD
                          };
                        }
                        return t;
                      });
                      setTemplates(updated);
                      if (newTplImg) {
                        setTemplateIcons(prev => ({ ...prev, [editingTplObj.id]: newTplImg }));
                      } else {
                        // Reset/delete image mapping
                        setTemplateIcons(prev => {
                          const copy = { ...prev };
                          delete copy[editingTplObj.id];
                          return copy;
                        });
                      }
                      alert('บันทึกการเปลี่ยนแปลงและอัปเดตรูปภาพเรียบร้อย!');
                    }
                    setIsEditingTplModalOpen(false);
                  }}
                  className="bg-accent hover:bg-accent-dark text-slate-900 px-4 py-2 rounded-lg text-xs font-black transition-all shadow-luxury"
                >
                  บันทึกข้อมูล
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* COMMAND PALETTE POPUP */}
      {showCommandPalette && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-lg shadow-luxury p-4 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-400 uppercase flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-accent" /> Command Palette
              </span>
              <button 
                onClick={() => setShowCommandPalette(false)}
                className="text-xs text-slate-400 hover:text-slate-600"
              >
                ปิดออก
              </button>
            </div>
            <input
              type="text"
              autoFocus
              placeholder="พิมพ์คำสั่ง เช่น 'ตู้เสื้อผ้าไม้สัก Blum'..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const inputVal = (e.target as HTMLInputElement).value;
                  // Feed to AI
                  handleApplyAIParsedConfig(
                    parseNaturalLanguageQuery(inputVal, materials, hardwareList)
                  );
                  setShowCommandPalette(false);
                }
              }}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 text-sm dark:text-white focus:outline-none"
            />
            <div className="text-[10px] text-slate-400 font-semibold leading-relaxed">
              <strong className="text-slate-500 block mb-0.5">ตัวอย่างคำสั่งพิมพ์เร็ว:</strong>
              • "ตู้ทีวี 2800 x 2400 x 500 ใช้บานพับ Blum"<br />
              • "เคาน์เตอร์ครัวกว้าง 2200 สูง 850 ลึก 600 ไม้อัด"<br />
              กด <kbd className="bg-slate-100 dark:bg-slate-900 px-1 rounded font-mono font-bold border">Enter</kbd> เพื่อสั่งประเมินราคาและบิลด์ BOQ ทันที
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
