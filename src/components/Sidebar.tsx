import React from 'react';
import { 
  LayoutDashboard, FolderKanban, Users2, Layers, Wrench, 
  Settings2, ReceiptText, BarChart3, Settings, Moon, Sun, 
  HelpCircle, Sparkles, BookOpen, Calculator, CircleDollarSign,
  X
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, darkMode, setDarkMode, isOpen, onClose }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', name: 'โครงการ', icon: FolderKanban },
    { id: 'customers', name: 'ลูกค้า', icon: Users2 },
    { id: 'boq-builder', name: 'BOQ Builder', icon: Calculator, badge: 'PRO' },
    { id: 'templates', name: 'Template Library', icon: BookOpen },
    { id: 'materials', name: 'วัสดุ (Materials)', icon: Layers },
    { id: 'hardware', name: 'อุปกรณ์ (Hardware)', icon: Wrench },
    { id: 'formulas', name: 'สูตรคำนวณ (Formula)', icon: Settings2 },
    { id: 'quotations', name: 'ใบเสนอราคา', icon: ReceiptText },
    { id: 'reports', name: 'รายงาน', icon: BarChart3 },
    { id: 'settings', name: 'การตั้งค่า', icon: Settings },
  ];

  return (
    <aside className={`w-64 flex-shrink-0 bg-primary dark:bg-primary-dark text-slate-300 flex flex-col justify-between border-r border-slate-800 transition-all duration-300 ease-in-out fixed lg:static inset-y-0 left-0 z-50 lg:translate-x-0 ${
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
              <span className="text-xs text-accent font-semibold tracking-widest block -mt-1">BOQ PRO</span>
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
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-accent/15 text-accent border-l-4 border-accent pl-3'
                    : 'hover:bg-slate-800/50 hover:text-white border-l-4 border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 ${isActive ? 'text-accent' : 'text-slate-400'}`} />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className="bg-gradient-to-r from-accent to-accent-light text-primary font-bold text-[10px] px-1.5 py-0.5 rounded shadow">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User profile and styling controls */}
      <div className="p-4 border-t border-slate-800 space-y-4">
        {/* User Block */}
        <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/30">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"
            alt="Admin avatar"
            className="h-10 w-10 rounded-full border-2 border-accent object-cover"
          />
          <div className="overflow-hidden">
            <h4 className="text-sm font-semibold text-white truncate">Admin User</h4>
            <span className="text-xs text-slate-400 font-medium">Super Admin</span>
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
