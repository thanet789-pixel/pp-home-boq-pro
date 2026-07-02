import React from 'react';
import { 
  LayoutDashboard, FolderKanban, Users2, Layers, Wrench, 
  Settings2, ReceiptText, BarChart3, Settings, Moon, Sun, 
  HelpCircle, Sparkles, BookOpen, Calculator, CircleDollarSign,
  X, Scissors
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  isOpen: boolean;
  onClose: () => void;
  userRole?: 'admin' | 'designer' | 'production';
}

export default function Sidebar({ activeTab, setActiveTab, darkMode, setDarkMode, isOpen, onClose, userRole = 'admin' }: SidebarProps) {
  const rawMenuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, section: 'core' },
    { id: 'projects', name: 'โครงการ (Projects)', icon: FolderKanban, section: 'core' },
    { id: 'customers', name: 'ทะเบียนลูกค้า', icon: Users2, section: 'core' },
    { id: 'boq-builder', name: 'BOQ Builder', icon: Calculator, badge: 'PRO', section: 'core' },
    
    { id: 'cutting-list', name: 'แผนผังตัดบอร์ด (CNC)', icon: Scissors, section: 'factory' },
    { id: 'templates', name: 'Template Library', icon: BookOpen, section: 'factory' },
    { id: 'materials', name: 'คลังแผ่นไม้ดิบ', icon: Layers, section: 'factory' },
    { id: 'hardware', name: 'คลังฟิตติ้งฮาร์ดแวร์', icon: Wrench, section: 'factory' },
    { id: 'formulas', name: 'สูตรคำนวณวัสดุ', icon: Settings2, section: 'factory' },
    
    { id: 'quotations', name: 'ใบเสนอราคา & สัญญา', icon: ReceiptText, section: 'office' },
    { id: 'reports', name: 'รายงานสรุปบริหาร', icon: BarChart3, section: 'office' },
    { id: 'settings', name: 'การตั้งค่าระบบ', icon: Settings, section: 'office' },
  ];

  const menuItems = rawMenuItems.filter(item => {
    if (userRole === 'admin') return true;
    if (userRole === 'designer') {
      return ['dashboard', 'projects', 'customers', 'boq-builder', 'cutting-list', 'templates', 'quotations', 'settings'].includes(item.id);
    }
    if (userRole === 'production') {
      return ['dashboard', 'projects', 'cutting-list', 'settings'].includes(item.id);
    }
    return true;
  });

  const sections = [
    { key: 'core', label: 'ระบบงานคำนวณ & ออกแบบ' },
    { key: 'factory', label: 'ระบบโรงงาน & สเปกผลิต' },
    { key: 'office', label: 'เอกสาร & สรุปบริหาร' }
  ];

  return (
    <aside className={`w-64 flex-shrink-0 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-300 flex flex-col justify-between border-r border-slate-800 transition-all duration-300 ease-in-out fixed lg:static inset-y-0 left-0 z-50 lg:translate-x-0 ${
      isOpen ? 'translate-x-0' : '-translate-x-full'
    }`}>
      <div>
        {/* Brand / Logo */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img 
              src="/logo.png" 
              alt="PP HOME BOQ PRO Logo" 
              className="h-10 w-10 rounded-lg border border-accent/40 shadow-luxury object-cover"
            />
            <div>
              <h1 className="font-extrabold text-base tracking-tight text-white">PP HOME</h1>
              <span className="text-[10px] text-accent font-black tracking-widest block -mt-0.5">BOQ PRO</span>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
 
        {/* Navigation Menu */}
        <nav className="p-4 space-y-5 text-left">
          {sections.map((sec) => {
            const secItems = menuItems.filter(item => item.section === sec.key);
            if (secItems.length === 0) return null;
            return (
              <div key={sec.key} className="space-y-1.5">
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-3 block pb-0.5">
                  {sec.label}
                </span>
                {secItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[11px] font-semibold transition-all duration-150 group hover:translate-x-1 ${
                        isActive
                          ? 'bg-gradient-to-r from-accent/15 to-accent/5 text-white border-l-4 border-accent pl-2.5 shadow-[inset_1px_0_0_0_rgba(212,175,55,0.15)] font-bold'
                          : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-100 border-l-4 border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`h-4 w-4 ${isActive ? 'text-accent' : 'text-slate-500 group-hover:text-slate-300'}`} />
                        <span>{item.name}</span>
                      </div>
                      {item.badge && (
                        <span className="bg-gradient-to-r from-accent to-accent-light text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded shadow">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </div>
 
      {/* User profile and styling controls */}
      <div className="p-4 border-t border-slate-800 space-y-4">
        {/* User Block */}
        <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/30 text-left">
          <img
            src={
              userRole === 'admin' 
                ? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"
                : userRole === 'designer'
                  ? "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=256&auto=format&fit=crop"
                  : "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=256&auto=format&fit=crop"
            }
            alt="User avatar"
            className="h-10 w-10 rounded-full border-2 border-accent object-cover"
          />
          <div className="overflow-hidden">
            <h4 className="text-sm font-semibold text-white truncate">
              {userRole === 'admin' ? 'คุณปิยะพงษ์ (Admin)' : userRole === 'designer' ? 'ช่างออกแบบ (Designer)' : 'ช่างฝ่ายผลิต (Production)'}
            </h4>
            <span className="text-xs text-slate-400 font-medium">
              {userRole === 'admin' ? 'ผู้บริหารระบบ / เจ้าของ' : userRole === 'designer' ? 'นักออกแบบบิ้วอิน' : 'ช่างเทคนิค CNC'}
            </span>
          </div>
        </div>
 
        {/* Dark Mode Switch */}
        <div className="flex items-center justify-between px-2 pt-2 border-t border-slate-800/50">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-2">
            {darkMode ? <Moon className="h-4.5 w-4.5 text-accent" /> : <Sun className="h-4.5 w-4.5 text-accent" />}
            {darkMode ? 'Dark Mode' : 'Light Mode'}
          </span>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="w-11 h-6 rounded-full bg-slate-800 relative transition-colors duration-200 focus:outline-none"
          >
            <div
              className={`absolute top-0.5 w-5 h-5 rounded-full bg-accent transition-all duration-200 ${
                darkMode ? 'left-5.5' : 'left-0.5'
              }`}
            />
          </button>
        </div>
      </div>
    </aside>
  );
}
