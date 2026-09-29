import React from 'react';
import { OrderStatus, InvoiceStatus } from '../types';

interface StatusBadgeProps {
  status: OrderStatus | InvoiceStatus | 'active' | 'suspended' | 'pending' | 'in_stock' | 'low_stock' | 'out_of_stock';
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-semibold';

  switch (status) {
    // Order statuses
    case 'قيد المراجعة':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-900 border border-amber-300 font-medium ${sizeClasses}`}>
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
          قيد المراجعة
        </span>
      );
    case 'بانتظار تعديل الصيدلية':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-orange-50 text-orange-900 border border-orange-300 font-medium ${sizeClasses}`}>
          <span className="w-2 h-2 rounded-full bg-orange-500"></span>
          بانتظار تعديل الصيدلية
        </span>
      );
    case 'تم اعتماد الطلب':
    case 'تم التأكيد':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-900 border border-blue-300 font-medium ${sizeClasses}`}>
          <span className="w-2 h-2 rounded-full bg-blue-600"></span>
          تم اعتماد الطلب
        </span>
      );
    case 'قيد التجهيز':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-purple-50 text-purple-900 border border-purple-300 font-medium ${sizeClasses}`}>
          <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
          قيد التجهيز بالمستودع
        </span>
      );
    case 'جاهز للتسليم':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-cyan-50 text-cyan-900 border border-cyan-300 font-medium ${sizeClasses}`}>
          <span className="w-2 h-2 rounded-full bg-cyan-600"></span>
          جاهز للتسليم
        </span>
      );
    case 'خرج للتوصيل':
    case 'تم الشحن':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-indigo-50 text-indigo-900 border border-indigo-300 font-medium ${sizeClasses}`}>
          <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
          خرج للتوصيل
        </span>
      );
    case 'تم التسليم':
    case 'مكتمل':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-300 font-medium ${sizeClasses}`}>
          <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
          تم التسليم
        </span>
      );
    case 'مرفوض':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-rose-50 text-rose-900 border border-rose-300 font-medium ${sizeClasses}`}>
          <span className="w-2 h-2 rounded-full bg-rose-600"></span>
          مرفوض
        </span>
      );
    case 'ملغى':
    case 'ملغي':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-slate-100 text-slate-800 border border-slate-300 font-medium ${sizeClasses}`}>
          <span className="w-2 h-2 rounded-full bg-slate-500"></span>
          ملغى
        </span>
      );

    // Invoice statuses
    case 'مسدد بالكامل':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 ${sizeClasses}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          مسدد بالكامل
        </span>
      );
    case 'غير مسدد بالكامل':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 ${sizeClasses}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
          غير مسدد بالكامل
        </span>
      );
    case 'مستحق الدفع':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200 ${sizeClasses}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
          مستحق الدفع
        </span>
      );

    // Account statuses
    case 'active':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 ${sizeClasses}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
          حساب معتمد نشط
        </span>
      );
    case 'suspended':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200 ${sizeClasses}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
          موقوف مؤقتاً
        </span>
      );
    case 'pending':
      return (
        <span className={`inline-flex items-center gap-1 rounded-full bg-slate-100 text-slate-700 border border-slate-300 ${sizeClasses}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
          قيد التدقيق
        </span>
      );

    // Stock statuses
    case 'in_stock':
      return (
        <span className={`inline-flex items-center gap-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100 ${sizeClasses}`}>
          متوفر في المستودع
        </span>
      );
    case 'low_stock':
      return (
        <span className={`inline-flex items-center gap-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200 ${sizeClasses}`}>
          مخزون محدود
        </span>
      );
    case 'out_of_stock':
      return (
        <span className={`inline-flex items-center gap-1 rounded-md bg-slate-100 text-slate-600 border border-slate-200 ${sizeClasses}`}>
          غير متوفر حالياً
        </span>
      );

    default:
      return <span className={`inline-flex rounded-md bg-slate-100 text-slate-700 ${sizeClasses}`}>{status}</span>;
  }
};
