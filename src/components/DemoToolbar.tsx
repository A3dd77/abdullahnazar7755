import React from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, UserCheck, Eye, Database, Info, LogOut } from 'lucide-react';

export const DemoToolbar: React.FC = () => {
  const { userRole, switchRoleFast, currentPharmacy, setCurrentPage } = useApp();

  return (
    <aside aria-label="شريط المعاينة التفاعلية والتنقل السريع" className="bg-slate-900 text-slate-100 border-b border-slate-800 text-xs py-1.5 px-3">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Notice of prototype mode */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 font-medium border border-teal-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping"></span>
            معاينة تجريبية (B2B Demo Prototype)
          </span>
          <span className="hidden md:inline-block text-slate-400">
            محاكاة بوابة مستودع الأدوية مع تكامل نظام الأمين 10
          </span>
        </div>

        {/* Quick Role Switcher */}
        <div className="flex items-center gap-1 sm:gap-2">
          <span className="text-slate-400 hidden sm:inline">تبديل وضع العرض:</span>

          {/* Visitor */}
          <button
            type="button"
            onClick={() => {
              switchRoleFast('visitor');
              setCurrentPage('/');
            }}
            className={`px-2.5 py-1 rounded transition-all flex items-center gap-1 cursor-pointer ${
              userRole === 'visitor'
                ? 'bg-slate-700 text-white font-semibold shadow-sm border border-slate-600'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>بوابة الزوار (Landing)</span>
          </button>

          {/* Pharmacy Active */}
          <button
            type="button"
            onClick={() => {
              switchRoleFast('pharmacy');
              setCurrentPage('/store');
            }}
            className={`px-2.5 py-1 rounded transition-all flex items-center gap-1 cursor-pointer ${
              userRole === 'pharmacy' && currentPharmacy?.status === 'active'
                ? 'bg-teal-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>صيدلية معتمدة (Store)</span>
          </button>

          {/* Admin */}
          <button
            type="button"
            onClick={() => {
              switchRoleFast('admin');
              setCurrentPage('/admin');
            }}
            className={`px-2.5 py-1 rounded transition-all flex items-center gap-1 cursor-pointer ${
              userRole === 'admin'
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>إدارة المستودع (Admin)</span>
          </button>

          {/* Al-Ameen shortcut */}
          <button
            type="button"
            onClick={() => {
              switchRoleFast('admin');
              setCurrentPage('/admin');
            }}
            className="hidden lg:flex items-center gap-1 px-2.5 py-1 rounded text-cyan-300 hover:bg-slate-800 border border-cyan-800/60 cursor-pointer"
            title="معاينة تكامل نظام الأمين 10"
          >
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span>الأمين 10</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
