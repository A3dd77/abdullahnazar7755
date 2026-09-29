import React from 'react';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Toast: React.FC = () => {
  const { toast } = useApp();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0" />,
    info: <Info className="w-5 h-5 text-sky-400 shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />,
  };

  const borderColors = {
    success: 'border-teal-500/40 bg-slate-900/95 text-white',
    info: 'border-sky-500/40 bg-slate-900/95 text-white',
    warning: 'border-amber-500/40 bg-slate-900/95 text-white',
  };

  const type = toast.type || 'success';

  return (
    <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 md:left-6 md:translate-x-0 z-50 pointer-events-none transition-all duration-300">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border backdrop-blur-md text-sm font-medium animate-in fade-in slide-in-from-bottom-3 ${borderColors[type]}`}
        role="alert"
      >
        {icons[type]}
        <span>{toast.message}</span>
      </div>
    </div>
  );
};
