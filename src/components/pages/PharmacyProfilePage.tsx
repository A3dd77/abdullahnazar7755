import React, { useState } from 'react';
import { Building2, Phone, MapPin, ShieldCheck, FileText, CheckCircle2, Edit3, Save, Clock, UserCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const PharmacyProfilePage: React.FC = () => {
  const { currentPharmacy, updatePharmacyProfile, formatCurrency, setCurrentPage } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    pharmacistName: currentPharmacy?.pharmacistName || '',
    phone: currentPharmacy?.phone || '',
    whatsapp: currentPharmacy?.whatsapp || '',
    address: currentPharmacy?.address || '',
    city: currentPharmacy?.city || '',
    orderPreferences: currentPharmacy?.orderPreferences || 'تجهيز الشحنة صباحاً، ومطابقة الفاتورة الورقية مع كشف الحساب.',
  });

  if (!currentPharmacy) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4" dir="rtl">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <Building2 className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-slate-800">يرجى تسجيل الدخول بحساب صيدلية</h2>
        <p className="text-xs text-slate-500">لعرض وتحديث ملف الصيدلية والبيانات النقابية المعتمدة.</p>
        <button
          type="button"
          onClick={() => setCurrentPage('login')}
          className="px-5 py-2.5 rounded-xl bg-teal-700 text-white font-bold text-xs"
        >
          تسجيل الدخول
        </button>
      </div>
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePharmacyProfile(formData);
    setIsEditing(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8" dir="rtl">
      {/* Header Profile Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-teal-700 text-white flex items-center justify-center shadow-md shrink-0">
            <Building2 className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900">{currentPharmacy.name}</h1>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                <CheckCircle2 className="w-3 h-3" />
                حساب معتمد
              </span>
            </div>
            <p className="text-xs text-slate-500 font-mono">
              كود العميل: <span className="font-bold text-teal-800">{currentPharmacy.customerId}</span> | رقم الترخيص النقابي: <span className="text-slate-700">{currentPharmacy.licenseNumber}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditing ? 'إلغاء التعديل' : 'تعديل البيانات'}</span>
          </button>
          <button
            type="button"
            onClick={() => setCurrentPage('dashboard')}
            className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            لوحة الصيدلية
          </button>
        </div>
      </div>

      {/* Main Profile Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Non-editable Official Credentials */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <ShieldCheck className="w-5 h-5 text-teal-700" />
            <h2 className="text-sm font-black text-slate-900">البيانات الرسمية والاعتماد النقابي (غير قابلة للتعديل الذاتي)</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-400 block mb-1">اسم الصيدلية الرسمي:</span>
              <span className="font-bold text-slate-900 text-sm">{currentPharmacy.name}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-400 block mb-1">رقم الحساب المالي المعتمد:</span>
              <span className="font-mono font-bold text-teal-800 text-sm">{currentPharmacy.alAmeenAccountId}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-400 block mb-1">ترخيص نقابة الصيادلة:</span>
              <span className="font-bold text-slate-900 text-sm">{currentPharmacy.licenseNumber}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-400 block mb-1">سقف الائتمان الدوائي:</span>
              <span className="font-mono font-black text-emerald-700 text-sm">{formatCurrency(currentPharmacy.creditLimit)}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-400 block mb-1">الرصيد القائم المستحق:</span>
              <span className="font-mono font-black text-rose-700 text-sm">{formatCurrency(currentPharmacy.currentBalance)}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-400 block mb-1">مندوب المبيعات المعتمد:</span>
              <span className="font-bold text-slate-800">{currentPharmacy.salesRep}</span>
            </div>
          </div>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2 bg-gradient-to-br from-slate-950 via-[#004e8c] to-[#0072CE] text-white rounded-3xl p-5 shadow-lg">
            <div className="flex items-center justify-between mb-4"><div><span className="text-[10px] text-cyan-200 font-bold">الحساب الائتماني</span><h2 className="text-lg font-black">سقف الشراء المتاح</h2></div><ShieldCheck className="w-7 h-7 text-cyan-200"/></div>
            <div className="grid grid-cols-3 gap-2 text-xs"><div className="bg-white/10 rounded-2xl p-3"><span className="block text-cyan-200 text-[10px]">السقف</span><strong className="font-mono text-sm">{formatCurrency(currentPharmacy.creditLimit)}</strong></div><div className="bg-white/10 rounded-2xl p-3"><span className="block text-cyan-200 text-[10px]">المستخدم</span><strong className="font-mono text-sm">{formatCurrency(currentPharmacy.currentBalance)}</strong></div><div className="bg-white/10 rounded-2xl p-3"><span className="block text-cyan-200 text-[10px]">المتاح</span><strong className="font-mono text-sm text-emerald-300">{formatCurrency(Math.max(0,currentPharmacy.creditLimit-currentPharmacy.currentBalance))}</strong></div></div>
          </div>
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center gap-2 mb-3"><ShieldCheck className="w-5 h-5 text-teal-700"/><h2 className="font-black text-sm">الضمان / التأمين</h2></div>
            <div className="space-y-2 text-xs"><div className="flex justify-between"><span className="text-slate-500">القيمة</span><strong className="font-mono">{formatCurrency(currentPharmacy.guaranteeAmount || 0)}</strong></div><div className="flex justify-between"><span className="text-slate-500">الحالة</span><strong className={currentPharmacy.guaranteeStatus==='withdrawn'?'text-rose-700':'text-emerald-700'}>{currentPharmacy.guaranteeStatus==='withdrawn'?'تم سحب الضمان':currentPharmacy.guaranteeStatus==='partially_withdrawn'?'سحب جزئي':'فعال'}</strong></div>{currentPharmacy.guaranteeWithdrawalReason && <div className="p-2.5 rounded-xl bg-rose-50 text-rose-800 border border-rose-100">سبب السحب: {currentPharmacy.guaranteeWithdrawalReason}</div>}</div>
          </div>
        </section>

        {currentPharmacy.creditLimitHistory && currentPharmacy.creditLimitHistory.length > 0 && (
          <section className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs"><div className="flex items-center gap-2 mb-4"><Clock className="w-5 h-5 text-teal-700"/><h2 className="text-sm font-black">سجل تغييرات سقف الائتمان</h2></div><div className="space-y-2">{currentPharmacy.creditLimitHistory.slice(0,6).map(h=><div key={h.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"><span className="font-mono">{formatCurrency(h.oldLimit)} → {formatCurrency(h.newLimit)}</span><span className="text-slate-600">{h.reasonText}</span><span className="text-slate-400">{new Date(h.changedAt).toLocaleDateString('ar-IQ')}</span></div>)}</div></section>
        )}

        {/* Section 2: Contact & Operational Details (Editable) */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Phone className="w-5 h-5 text-teal-700" />
              <h2 className="text-sm font-black text-slate-900">بيانات التواصل والمسؤول</h2>
            </div>
            {isEditing && (
              <span className="text-[11px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                وضع التعديل مفعل
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1.5">اسم الصيدلي المسؤول / المدير الفني:</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.pharmacistName}
                onChange={(e) => setFormData({ ...formData, pharmacistName: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 disabled:opacity-80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1.5">رقم هاتف الصيدلية الأرضي:</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 disabled:opacity-80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1.5">رقم الواتساب لاستقبال إشعارات الطلبيات:</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 disabled:opacity-80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1.5">المدينة / المحافظة:</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 disabled:opacity-80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Delivery Address & Procurement Preferences */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <MapPin className="w-5 h-5 text-teal-700" />
            <h2 className="text-sm font-black text-slate-900">عنوان التسليم وتفضيلات الطلب</h2>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1.5">العنوان التفصيلي وموقع الصيدلية:</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 disabled:opacity-80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1.5">تفضيلات وملاحظات التجهيز والتسليم:</label>
              <textarea
                rows={3}
                disabled={!isEditing}
                value={formData.orderPreferences}
                onChange={(e) => setFormData({ ...formData, orderPreferences: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 disabled:opacity-80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>
          </div>

          {isEditing && (
            <div className="flex justify-end pt-3">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>حفظ التعديلات في الحساب</span>
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};
