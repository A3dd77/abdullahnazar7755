import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, Package, ArrowLeft, ArrowRight, Printer, Clock, FileText, Phone } from 'lucide-react';
import { StatusBadge } from '../StatusBadge';
import { WAREHOUSE_CONFIG } from '../../data/mockData';

export const OrderConfirmationPage: React.FC = () => {
  const { confirmedOrder, setCurrentPage, formatCurrency } = useApp();

  if (!confirmedOrder) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <h2 className="text-lg font-bold text-slate-900 mb-2">لا يوجد طلب حالي لعرضه</h2>
        <button
          type="button"
          onClick={() => setCurrentPage('orders')}
          className="mt-4 px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold"
        >
          الانتقال إلى قائمة طلباتي
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Success Hero Badge */}
      <div className="bg-white rounded-3xl border border-teal-200 p-8 shadow-sm text-center space-y-4">
        <div className="w-16 h-16 bg-teal-50 text-teal-700 rounded-2xl flex items-center justify-center mx-auto border border-teal-200">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div>
          <span className="text-xs font-bold text-teal-700 block mb-1">
            تم تسجيل الطلبية في النظام التجريبي
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            تم إرسال طلبك بنجاح
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 max-w-lg mx-auto leading-relaxed">
            سيتم مراجعة الطلب من قبل إدارة المستودع ومطابقة المخزون والتواصل معكم لتأكيد موعد خروج سيارة التوزيع.
          </p>
        </div>

        <div className="inline-flex items-center gap-3 p-3 px-5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm">
          <span className="text-slate-500">رقم الطلب الصيدلاني:</span>
          <span className="font-mono font-black text-teal-800 text-base">{confirmedOrder.id}</span>
          <span className="text-slate-300">|</span>
          <StatusBadge status={confirmedOrder.status} size="sm" />
        </div>
      </div>

      {/* Order Details Invoice-style card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
        {/* Meta Header */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-6 border-b border-slate-100 text-xs">
          <div>
            <span className="text-slate-400 block">الصيدلية المستلمة:</span>
            <span className="text-base font-bold text-slate-900">{confirmedOrder.pharmacyName}</span>
            <span className="text-teal-700 block font-mono mt-0.5">رقم العميل: {confirmedOrder.customerId}</span>
            <span className="text-slate-500 block mt-1">{confirmedOrder.address}</span>
          </div>

          <div className="sm:text-left space-y-1">
            <div>
              <span className="text-slate-400">تاريخ الطلب: </span>
              <span className="font-bold text-slate-800">{confirmedOrder.date}</span>
            </div>
            <div>
              <span className="text-slate-400">الموعد التقديري للشحن: </span>
              <span className="font-bold text-teal-800">{confirmedOrder.estimatedDelivery || 'خلال 24-48 ساعة'}</span>
            </div>
            <div>
              <span className="text-slate-400">هاتف التواصل: </span>
              <span className="font-mono text-slate-800" dir="ltr">{confirmedOrder.phone}</span>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-700">الأصناف المطلوبة بالجملة:</h3>
          <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 text-xs">
            <div className="bg-slate-50 p-3 grid grid-cols-12 font-bold text-slate-700">
              <span className="col-span-6">الصنف الصيدلاني</span>
              <span className="col-span-2 text-center">الكمية</span>
              <span className="col-span-2 text-left">سعر الجملة</span>
              <span className="col-span-2 text-left">المجموع</span>
            </div>

            {confirmedOrder.items.map((item, idx) => (
              <div key={idx} className="p-3 grid grid-cols-12 items-center hover:bg-slate-50/60">
                <div className="col-span-6">
                  <span className="font-bold text-slate-900 block">{item.productName}</span>
                  <span className="text-[11px] text-slate-400">{item.manufacturer}</span>
                </div>
                <div className="col-span-2 text-center font-bold text-slate-800">
                  {item.quantity} {item.unit}
                </div>
                <div className="col-span-2 text-left text-slate-600">
                  {formatCurrency(item.unitPrice)}
                </div>
                <div className="col-span-2 text-left font-black text-slate-900">
                  {formatCurrency(item.subtotal)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notes if present */}
        {confirmedOrder.notes && (
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700">
            <span className="font-bold block mb-1">ملاحظات الصيدلية المسجلة:</span>
            <p className="text-slate-600 leading-relaxed">{confirmedOrder.notes}</p>
          </div>
        )}

        {/* Total calculation */}
        <div className="pt-4 border-t border-slate-200 flex items-baseline justify-between">
          <span className="text-sm font-bold text-slate-900">إجمالي قيمة الطلبية:</span>
          <span className="text-2xl font-black text-teal-800">
            {formatCurrency(confirmedOrder.totalAmount)}
          </span>
        </div>

        {/* Navigation Actions */}
        <div className="pt-4 flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={() => setCurrentPage('orders')}
            className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
          >
            <Package className="w-4 h-4" />
            <span>عرض طلباتي السابقة والحالية</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentPage('products')}
            className="w-full sm:w-auto py-3 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <span>العودة لدليل الأدوية</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
