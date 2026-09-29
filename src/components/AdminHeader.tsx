import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Building2,
  Database,
  RefreshCw,
  LogOut,
  ShieldCheck,
  Zap,
  Phone,
} from 'lucide-react';
import { NewmaxLogo } from './NewmaxLogo';
import { NotificationDropdown } from './NotificationDropdown';
import { WAREHOUSE_CONFIG } from '../data/mockData';

export const AdminHeader: React.FC = () => {
  const {
    alAmeenSync,
    simulateAlAmeenSync,
    logout,
  } = useApp();

  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-md select-none" dir="rtl">
      {/* Main Admin Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-4">
          {/* Brand & Warehouse Identity */}
          <div className="flex items-center gap-3">
            <NewmaxLogo size="sm" variant="white" showSubtitle={false} />
            <div className="border-r border-slate-700 pr-3">
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-black tracking-tight text-white font-mono">
                  Warehouse Management
                </span>
                <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30 text-[10px] font-mono font-bold">
                  Admin Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                منظومة توريد الأدوية ومطابقة أرصدة الصيدليات
              </p>
            </div>
          </div>

          {/* Center Actions: Al-Ameen sync status */}
          <div className="hidden md:flex items-center gap-3">
            {/* Accounting Sync Status Pill */}
            <button
              type="button"
              onClick={simulateAlAmeenSync}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-xs font-semibold flex items-center gap-2 text-cyan-300 transition-colors cursor-pointer"
              title="مزامنة فورية مع المخدم المحاسبي المركزي"
            >
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              <span>المخدم المحاسبي: متصل بنجاح ✓</span>
              <RefreshCw className="w-3 h-3 text-slate-400" />
            </button>
          </div>

          {/* Right Controls: Notifications & Logout */}
          <div className="flex items-center gap-2 sm:gap-3">
            <NotificationDropdown />

            {/* Admin Profile & Logout */}
            <div className="flex items-center gap-2 pr-2 border-r border-slate-800">
              <div className="hidden sm:block text-right">
                <span className="text-xs font-bold text-white block">مدير المستودع</span>
                <span className="text-[10px] text-slate-400 font-mono">operations@newmax-pharma.sy</span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/60 hover:text-rose-200 text-slate-300 transition-colors cursor-pointer"
                title="تسجيل الخروج"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
