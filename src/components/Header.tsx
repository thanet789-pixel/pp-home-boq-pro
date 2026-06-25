import React from 'react';
import { Search, Bell, HelpCircle, ChevronDown, Sparkles, Menu } from 'lucide-react';

interface HeaderProps {
  title: string;
  onSearchClick?: () => void;
  onMenuClick?: () => void;
}

export default function Header({ title, onSearchClick, onMenuClick }: HeaderProps) {
  return (
    <header className="h-16 bg-slate-950 dark:bg-slate-950 lg:bg-white lg:dark:bg-card-dark border-b border-slate-900 dark:border-slate-900 lg:border-slate-200 lg:dark:border-slate-800/80 px-6 flex items-center justify-between transition-colors duration-200">
      {/* Title / Breadcrumbs */}
      <div className="flex items-center gap-2">
        <button 
          onClick={onMenuClick}
          className="lg:hidden text-slate-400 hover:text-white p-1 rounded-lg border border-slate-800 mr-1 hover:bg-slate-900 transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h2 className="text-base md:text-lg font-bold text-white lg:text-slate-800 lg:dark:text-white truncate max-w-[120px] sm:max-w-none">{title}</h2>
        <span className="text-slate-700 lg:text-slate-300 lg:dark:text-slate-700 hidden sm:inline">|</span>
        <span className="text-[10px] md:text-xs text-slate-400 lg:text-slate-500 lg:dark:text-slate-400 font-medium hidden sm:inline">Enterprise Estimation Workspace</span>
      </div>

      {/* Global Actions */}
      <div className="flex items-center gap-4">
        {/* Command Search Bar */}
        <button 
          onClick={onSearchClick}
          className="hidden sm:flex items-center gap-3 bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/50 dark:hover:bg-slate-800 px-4 py-2 rounded-lg text-slate-400 dark:text-slate-500 text-xs transition-all w-40 md:w-60 border border-transparent hover:border-slate-300/40 dark:hover:border-slate-700"
        >
          <Search className="h-4 w-4" />
          <span className="flex-grow text-left hidden md:inline">ค้นหาด่วน... (Search)</span>
          <kbd className="bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800 font-mono text-[10px] font-bold text-slate-500 hidden md:inline">
            ⌘ K
          </kbd>
        </button>

        {/* Support */}
        <button className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors">
          <HelpCircle className="h-5 w-5" />
        </button>

        {/* Notifications */}
        <div className="relative">
          <button className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-danger text-[10px] text-white font-bold flex items-center justify-center border border-white dark:border-slate-900">
              12
            </span>
          </button>
        </div>

        {/* Company Dropdown */}
        <div className="h-8 w-[1px] bg-slate-800 lg:bg-slate-200 lg:dark:bg-slate-800" />
        <button className="flex items-center gap-2 pl-2 text-slate-300 lg:text-slate-700 lg:dark:text-slate-300 lg:hover:text-slate-900 lg:dark:hover:text-white transition-colors">
          <div className="h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center border border-accent">
            <Sparkles className="h-4 w-4 text-accent" />
          </div>
          <div className="text-left hidden md:block">
            <div className="text-xs font-bold text-slate-850 dark:text-white leading-tight">PP HOME COMPANY</div>
            <div className="text-[10px] text-slate-400 font-medium">Enterprise Tenant</div>
          </div>
          <ChevronDown className="h-4 w-4 text-slate-500 lg:text-slate-400" />
        </button>
      </div>
    </header>
  );
}
