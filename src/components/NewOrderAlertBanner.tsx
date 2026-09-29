import React from 'react';
import { Package, CheckCircle, X, ArrowUpRight, BellRing } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const NewOrderAlertBanner: React.FC = () => {
  const { newOrderAlert, dismissNewOrderAlert, openOrderDetails, formatCurrency } = useApp();

  if (!newOrderAlert || !newOrderAlert.visible) return null;

  const { order } = newOrderAlert;

  const handleOpen = () => {
    openOrderDetails(order);
    dismissNewOrderAlert();
  };

  return (
    <div className="fixed bottom-6 left-6 z-50 max-w-md w-full animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-2xl border border-slate-700/80 flex items-start gap-3 relative overflow-hidden">
        {/* Glowing emerald accent */}
        <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-teal-400 via-emerald-500 to-teal-400 animate-pulse" />

        <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400 shrink-0 mt-0.5">
          <BellRing className="w-5 h-5 animate-bounce" />
        </div>

        <div className="flex-1 min-w-0 text-right">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-teal-400 uppercase tracking-wider bg-teal-950/80 px-2 py-0.5 rounded border border-teal-800/60">
              طلبية جديدة واردة
            </span>
            <button
              onClick={dismissNewOrderAlert}
              className="text-slate-400 hover:text-white transition-colors p-1"
              aria-label="إغلاق التنبيه"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h3 className="text-sm font-bold text-white mt-1.5 flex items-center gap-1.5">
            <span>{order.pharmacyName}</span>
            <span className="text-xs text-slate-400 font-mono">({order.id})</span>
          </h3>

          <p className="text-xs text-slate-300 mt-1">
            إجمالي الطلب: <span className="text-teal-300 font-bold font-mono">{formatCurrency(order.totalAmount)} ل.س</span> • عدد الأصناف: <span className="font-mono font-bold">{order.items.length}</span>
          </p>

          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={handleOpen}
              className="flex-1 px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1 shadow-xs"
            >
              <span>فتح ومراجعة الأصناف والاعتماد</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={dismissNewOrderAlert}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg transition-colors"
            >
              تجاهل
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
