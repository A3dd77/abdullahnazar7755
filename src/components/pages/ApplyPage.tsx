import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Building2,
  FileCheck2,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Upload,
  AlertCircle,
  HelpCircle,
  LogIn,
  FileText,
} from 'lucide-react';
import { WAREHOUSE_CONFIG } from '../../data/mockData';
import { NewmaxLogo } from '../NewmaxLogo';

export const ApplyPage: React.FC = () => {
  const {
    requestPharmacyAccreditation,
    setCurrentPage,
    accreditationRequirements,
    accreditationPolicyNote,
  } = useApp();

  const [formData, setFormData] = useState({
    pharmacyName: '',
    pharmacistName: '',
    phone: '',
    email: '',
    city: 'دمشق',
    address: '',
    licenseNumber: '',
    notes: '',
  });

  const [customFields, setCustomFields] = useState<Record<string, string>>({});
  const [customFiles, setCustomFiles] = useState<Record<string, string>>({});
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [trackingId, setTrackingId] = useState('');

  const activeRequirements = accreditationRequirements.filter((r) => r.active);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setErrorMsg('');
  };

  const handleCustomFieldChange = (id: string, val: string) => {
    setCustomFields((prev) => ({ ...prev, [id]: val }));
    setErrorMsg('');
  };

  const handleCustomFileChange = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCustomFiles((prev) => ({ ...prev, [id]: file.name }));
      setErrorMsg('');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.pharmacyName.trim()) {
      setErrorMsg('يرجى إدخال اسم الصيدلية التجاري.');
      return;
    }
    if (!formData.pharmacistName.trim()) {
      setErrorMsg('يرجى إدخال اسم الصيدلي أو المسؤول.');
      return;
    }
    if (!formData.phone.trim()) {
      setErrorMsg('يرجى إدخال رقم الهاتف.');
      return;
    }
    if (!formData.email.trim()) {
      setErrorMsg('يرجى إدخال البريد الإلكتروني.');
      return;
    }
    if (!formData.licenseNumber.trim()) {
      setErrorMsg('يرجى إدخال رقم الترخيص الصادر عن وزارة الصحة.');
      return;
    }
    if (!formData.address.trim()) {
      setErrorMsg('يرجى إدخال العنوان التفصيلي للصيدلية.');
      return;
    }

    // Validate active required accreditation items set by the Admin
    for (const req of activeRequirements) {
      if (req.required) {
        if (req.type === 'file' && !customFiles[req.id]) {
          setErrorMsg(`يرجى رفع المستند الإلزامي المطلوب: "${req.label}"`);
          return;
        }
        if (req.type === 'checkbox' && customFields[req.id] !== 'true') {
          setErrorMsg(`يرجى الموافقة على التعهد الإلزامي: "${req.label}"`);
          return;
        }
        if (req.type === 'text' && !customFields[req.id]?.trim()) {
          setErrorMsg(`يرجى تعبئة الحقل الإلزامي: "${req.label}"`);
          return;
        }
      }
    }

    const ref = `REQ-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const customFieldsSummary = Object.entries(customFields)
      .map(([reqId, val]) => {
        const req = accreditationRequirements.find((r) => r.id === reqId);
        return `${req ? req.label : reqId}: ${val}`;
      })
      .join(' | ');

    const customFilesSummary = Object.entries(customFiles)
      .map(([reqId, fname]) => {
        const req = accreditationRequirements.find((r) => r.id === reqId);
        return `مستند [${req ? req.label : reqId}]: ${fname}`;
      })
      .join(' | ');

    try {
      await requestPharmacyAccreditation({
        pharmacyName: formData.pharmacyName.trim(),
        pharmacistName: formData.pharmacistName.trim(),
        licenseNumber: formData.licenseNumber.trim(),
        city: formData.city,
        phone: formData.phone.trim(),
        whatsapp: formData.phone.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        trackingCode: ref,
        notes: `${formData.notes ? `${formData.notes} | ` : ''}${customFieldsSummary ? ` | ${customFieldsSummary}` : ''}${customFilesSummary ? ` | ${customFilesSummary}` : ''} | المرفق العام: ${uploadedFile ? uploadedFile.name : 'لم يرفق'}`,
      });
      setTrackingId(ref);
      setIsSubmitted(true);
    } catch {
      setErrorMsg('تعذر حفظ طلب الاعتماد. لم يتم تسجيل الطلب؛ يرجى المحاولة مرة أخرى بعد التأكد من الاتصال.');
    }
  };

  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6 select-none" dir="rtl">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <div className="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold font-mono">
            رقم المتابعة: {trackingId}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            تم استلام طلبك بنجاح
          </h1>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span>حالة الطلب: قيد المراجعة والتدقيق</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed pt-2">
            تم تسجيل طلب اعتماد صيدلية <strong>{formData.pharmacyName}</strong> وهو الآن بانتظار مراجعة التراخيص والسجل المهني من قبل إدارة مستودع NEWMAX.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-right space-y-3 shadow-xs text-xs text-slate-600 max-w-lg mx-auto">
          <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
            <FileCheck2 className="w-4 h-4 text-sky-700" />
            <span>الخطوات التالية لتفعيل الحساب:</span>
          </h4>
          <ol className="list-decimal list-inside space-y-2 leading-relaxed text-slate-600">
            <li>يقوم قسم الرقابة الدوائية بالتحقق من صحة رقم الترخيص ومطابقته.</li>
            <li>يتم ربط الصيدلية في النظام وتعيين السقف الائتماني الابتدائي.</li>
            <li>ستصلكم رسالة ببيانات الدخول (اسم المستخدم وكلمة المرور) فور الاعتماد.</li>
          </ol>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <button
            type="button"
            onClick={() => setCurrentPage('/login')}
            className="px-5 py-2.5 rounded-xl bg-[#0072CE] text-white text-xs font-bold hover:bg-[#005FA8] transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>الانتقال لصفحة تسجيل الدخول</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentPage('/')}
            className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition-colors cursor-pointer"
          >
            العودة للرئيسية
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-8 select-none" dir="rtl">
      {/* Top Title & Header */}
      <div className="text-center space-y-3">
        <div className="flex justify-center mb-2">
          <NewmaxLogo size="md" showSubtitle={true} />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          طلب اعتماد صيدلية
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
          انضم إلى شبكة عملاء NEWMAX المعتمدة للوصول إلى أسعار الجملة، عروض البونص، وإدارة طلبياتك الدوائية والتجميلية.
        </p>
      </div>

      {/* Main Accreditation Form */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        {/* Official Accreditation Guidance Banner */}
        <div className="p-4 rounded-xl bg-teal-50 border border-teal-200/80 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
          <div className="text-xs text-teal-900 space-y-1">
            <span className="font-black block">توجيهات إدارة مستودع NEWMAX الرسمية للاعتماد:</span>
            <p className="leading-relaxed text-teal-800/90">{accreditationPolicyNote}</p>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Pharmacy Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                اسم الصيدلية <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="pharmacyName"
                value={formData.pharmacyName}
                onChange={handleChange}
                required
                placeholder="مثال: صيدلية النور الحديثة"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20 transition-all outline-none"
              />
            </div>

            {/* Responsible Person Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                اسم المسؤول / الصيدلي <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="pharmacistName"
                value={formData.pharmacistName}
                onChange={handleChange}
                required
                placeholder="مثال: د. أحمد الخطيب"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20 transition-all outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Phone */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                رقم الهاتف للتواصل والواتساب <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder="مثال: 0987654321"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20 transition-all outline-none"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                البريد الإلكتروني <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="مثال: info@alnoor-pharmacy.sy"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20 transition-all outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* City */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                المدينة / المحافظة <span className="text-rose-500">*</span>
              </label>
              <select
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20 transition-all outline-none cursor-pointer"
              >
                <option value="دمشق">دمشق</option>
                <option value="ريف دمشق">ريف دمشق</option>
                <option value="حلب">حلب</option>
                <option value="حمص">حمص</option>
                <option value="اللاذقية">اللاذقية</option>
                <option value="طرطوس">طرطوس</option>
                <option value="حماة">حماة</option>
              </select>
            </div>

            {/* License Number */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                رقم ترخيص وزارة الصحة / النقابة <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="licenseNumber"
                value={formData.licenseNumber}
                onChange={handleChange}
                required
                placeholder="مثال: ترخيص نقابة الصيادلة رقم 5892"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20 transition-all outline-none"
              />
            </div>
          </div>

          {/* Full Address */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              العنوان التفصيلي وموقع الصيدلية <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
              placeholder="مثال: دمشق - المزة أوتوستراد - جانب مشفى الأسد الجامعي"
              className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20 transition-all outline-none"
            />
          </div>

          {/* Document Upload (Optional or for future) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              إرفاق وثيقة الترخيص أو هوية مزاولة المهنة (اختياري)
            </label>
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center hover:border-sky-400 transition-colors bg-slate-50">
              <input
                type="file"
                id="docUpload"
                onChange={handleFileChange}
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
              />
              <label htmlFor="docUpload" className="cursor-pointer flex flex-col items-center gap-1.5">
                <Upload className="w-5 h-5 text-sky-600" />
                <span className="text-xs text-slate-700 font-semibold">
                  {uploadedFile ? uploadedFile.name : 'انقر لرفع صورة الترخيص أو المستند الطبي (PDF, JPG)'}
                </span>
                <span className="text-[10px] text-slate-400">الحد الأقصى للحجم: 5 ميغابايت</span>
              </label>
            </div>
          </div>

          {/* Custom & Admin-Configured Accreditation Requirements */}
          {activeRequirements.length > 0 && (
            <div className="pt-3 border-t border-slate-200 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-700" />
                <h4 className="text-xs font-black text-slate-800">
                  متطلبات ووثائق الاعتماد المحددة من إدارة المستودع:
                </h4>
              </div>

              <div className="space-y-3.5">
                {activeRequirements.map((req) => (
                  <div key={req.id} className="space-y-1.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-800">
                        {req.label} {req.required && <span className="text-rose-600">*</span>}
                      </label>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${req.required ? 'bg-rose-100 text-rose-800' : 'bg-slate-200 text-slate-600'}`}>
                        {req.required ? 'مطلوب إلزامي' : 'اختياري'}
                      </span>
                    </div>

                    {req.description && (
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        {req.description}
                      </p>
                    )}

                    {req.type === 'file' && (
                      <div className="mt-2">
                        <label className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-teal-300 hover:border-teal-500 bg-white cursor-pointer transition-colors text-xs font-bold text-teal-800">
                          <Upload className="w-4 h-4" />
                          <span>
                            {customFiles[req.id] ? `تم اختيار الملف: ${customFiles[req.id]}` : `رفع مستند / ملف (${req.label})`}
                          </span>
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => handleCustomFileChange(req.id, e)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    )}

                    {req.type === 'text' && (
                      <input
                        type="text"
                        value={customFields[req.id] || ''}
                        onChange={(e) => handleCustomFieldChange(req.id, e.target.value)}
                        placeholder={`أدخل ${req.label}...`}
                        className="w-full px-3.5 py-2 text-xs rounded-xl bg-white border border-slate-200 focus:bg-white focus:border-teal-600 focus:outline-hidden"
                      />
                    )}

                    {req.type === 'checkbox' && (
                      <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={customFields[req.id] === 'true'}
                          onChange={(e) => handleCustomFieldChange(req.id, e.target.checked ? 'true' : 'false')}
                          className="mt-0.5 text-teal-600 rounded-sm focus:ring-teal-500"
                        />
                        <span className="text-xs text-slate-700 font-semibold leading-relaxed">
                          أقر وأوافق على الالتزام بهذا الشرط بالكامل.
                        </span>
                      </label>
                    )}

                    {req.type === 'select' && (
                      <select
                        value={customFields[req.id] || ''}
                        onChange={(e) => handleCustomFieldChange(req.id, e.target.value)}
                        className="w-full px-3.5 py-2 text-xs rounded-xl bg-white border border-slate-200 focus:outline-hidden focus:border-teal-600"
                      >
                        <option value="">-- اختر من القائمة --</option>
                        {req.options?.map((opt, i) => (
                          <option key={i} value={opt}>{opt}</option>
                        )) || (
                          <>
                            <option value="نعم">نعم / موافق</option>
                            <option value="لا">لا</option>
                          </>
                        )}
                      </select>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              ملاحظات إضافية أو تفضيلات التوريد
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              placeholder="أي ملاحظات حول مواعيد التوصيل المفضلة أو الأصناف المطلوبة بشكل عاجل..."
              className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20 transition-all outline-none"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3.5 px-4 rounded-xl bg-[#0072CE] hover:bg-[#005FA8] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            <FileCheck2 className="w-4 h-4" />
            <span>إرسال طلب الاعتماد</span>
          </button>
        </form>
      </div>
    </div>
  );
};
