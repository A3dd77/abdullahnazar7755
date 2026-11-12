import React, { useState } from 'react';
import { WAREHOUSE_CONFIG } from '../../data/mockData';
import { useApp } from '../../context/AppContext';
import {
  Phone,
  MessageSquare,
  MapPin,
  Clock,
  Building2,
  Send,
  CheckCircle2,
  FileCheck,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { requestPharmacyAccreditation } = useApp();
  const [formData, setFormData] = useState({
    pharmacyName: '',
    pharmacistName: '',
    licenseNumber: '',
    city: 'دمشق',
    phone: '',
    whatsapp: '',
    email: '',
    address: '',
    notes: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await requestPharmacyAccreditation({
        pharmacyName: formData.pharmacyName.trim(),
        pharmacistName: formData.pharmacistName.trim(),
        licenseNumber: formData.licenseNumber.trim(),
        city: formData.city,
        phone: formData.phone.trim(),
        whatsapp: formData.whatsapp.trim() || formData.phone.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        trackingCode: `REQ-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
        notes: formData.notes.trim(),
      });
      setSubmitted(true);
      setErrorMessage('');
    } catch {
      setErrorMessage('تعذر حفظ الطلب. لم يتم تسجيله؛ يرجى التحقق من الاتصال والمحاولة مرة أخرى.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 border border-teal-200">
            خدمة المبيعات والصيدليات
          </span>
          <span className="text-xs text-slate-400">
            إدارة المستودع والتوزيع الدوائي
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
          التواصل مع المستودع وطلب اعتماد صيدلية
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
          فريق المبيعات والصيادلة المشرفين جاهزون للرد على استفساراتكم بخصوص توريد الأدوية والمستلزمات الطبية.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Warehouse Information Cards */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
            <h2 className="text-base font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-teal-700" />
              <span>بيانات الاتصال بالمستودع المركزي</span>
            </h2>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <MapPin className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900 block mb-0.5">العنوان الجغرافي:</span>
                  <span className="text-slate-600 leading-relaxed">{WAREHOUSE_CONFIG.address}</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <Phone className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900 block mb-0.5">هاتف المقسم والمبيعات:</span>
                  <span className="text-slate-700 font-mono font-bold" dir="ltr">{WAREHOUSE_CONFIG.phone}</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                <MessageSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5 fill-current" />
                <div className="flex-1">
                  <span className="font-bold block mb-0.5">واتساب الطلبيات المباشرة:</span>
                  <span className="font-mono font-bold block" dir="ltr">{WAREHOUSE_CONFIG.whatsapp}</span>
                  <a
                    href={`https://wa.me/${WAREHOUSE_CONFIG.whatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 bg-white px-2.5 py-1 rounded-md border border-emerald-300"
                  >
                    <span>مراسلة واتساب فورية</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <Clock className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900 block mb-0.5">أوقات الدوام والتسليم:</span>
                  <span className="text-slate-600 leading-relaxed">{WAREHOUSE_CONFIG.workingHours}</span>
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span>
                مرخص رسمياً برقم {WAREHOUSE_CONFIG.licenseNumber} من وزارة الصحة ونقابة صيادلة سوريا.
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Pharmacy Accreditation Form */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-teal-100 text-teal-800 text-xs font-bold mb-2">
                <FileCheck className="w-3.5 h-3.5" />
                <span>طلب فتح حساب صيدلية جديد</span>
              </div>
              <h2 className="text-lg font-black text-slate-900">
                استمارة طلب اعتماد وتفعيل حساب صيدلية
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                املأ النموذج وسيقوم مندوب المستودع بزيارة صيدليتكم لاستلام صورة الترخيص وتفعيل حساب الصيدلية رسمياً.
              </p>
            </div>

            {submitted ? (
              <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-200 text-center space-y-3 animate-in fade-in">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="text-base font-bold text-emerald-950">
                  تم استلام طلب اعتماد صيدليتكم بنجاح
                </h3>
                <p className="text-xs text-emerald-800 max-w-md mx-auto leading-relaxed">
                  شكراً لتواصلكم معنا. سيقوم مندوب مبيعات المنطقة بالاتصال بكم خلال 24 ساعة للتحقق من بيانات الترخيص وتفعيل حسابكم في المنصة.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({
                      pharmacyName: '',
                      pharmacistName: '',
                      licenseNumber: '',
                      city: 'دمشق',
                      phone: '',
                      whatsapp: '',
                      email: '',
                      address: '',
                      notes: '',
                    });
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold text-xs hover:bg-emerald-800 transition-colors"
                >
                  إرسال طلب آخر
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {errorMessage && <div role="alert" className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-800">{errorMessage}</div>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">اسم الصيدلية الرسمي:</label>
                    <input
                      type="text"
                      required
                      value={formData.pharmacyName}
                      onChange={(e) => setFormData({ ...formData, pharmacyName: e.target.value })}
                      placeholder="مثال: صيدلية النور"
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:border-teal-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">اسم الصيدلي المسؤول / المدير:</label>
                    <input
                      type="text"
                      required
                      value={formData.pharmacistName}
                      onChange={(e) => setFormData({ ...formData, pharmacistName: e.target.value })}
                      placeholder="د. فراس المحمود"
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:border-teal-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">رقم الترخيص النقابي والصحي:</label>
                    <input
                      type="text"
                      required
                      value={formData.licenseNumber}
                      onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                      placeholder="مثال: SY-PH-88412"
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:border-teal-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">المحافظة / المدينة:</label>
                    <select
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:border-teal-500"
                    >
                      <option value="دمشق">دمشق</option>
                      <option value="ريف دمشق">ريف دمشق</option>
                      <option value="حمص">حمص</option>
                      <option value="حماة">حماة</option>
                      <option value="حلب">حلب</option>
                      <option value="اللاذقية">اللاذقية</option>
                      <option value="طرطوس">طرطوس</option>
                      <option value="السويداء">السويداء</option>
                      <option value="درعا">درعا</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">هاتف الصيدلية / الجوال:</label>
                    <input
                      type="text"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="0944XXXXXX"
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:border-teal-500 focus:outline-hidden"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">رقم الواتساب للطلبيات:</label>
                    <input
                      type="text"
                      value={formData.whatsapp}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                      placeholder="09XXXXXXXX"
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:border-teal-500 focus:outline-hidden"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">البريد الإلكتروني:</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="pharmacy@example.com"
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:border-teal-500 focus:outline-hidden"
                      dir="ltr"
                    />
                  </div>

                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">عنوان الصيدلية بالتفصيل وأي ملاحظات إضافية:</label>
                  <textarea
                    rows={3}
                    value={formData.address}
                    required
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="الشارع، معالم قريبة، أصناف دوائية مطلوبة بشكل عاجل..."
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:border-teal-500 focus:outline-hidden"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>إرسال طلب الاعتماد وتفعيل الحساب</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
