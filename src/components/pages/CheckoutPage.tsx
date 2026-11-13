import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Building2,
  FileText,
  Truck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Send,
  CreditCard,
  Phone,
  MapPin,
  User,
} from 'lucide-react';
import { WhatsAppOrderButton } from '../WhatsAppOrderButton';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    currentPharmacy,
    userRole,
    cartSubtotal,
    cartTotalCount,
    submitOrder,
    setCurrentPage,
    formatCurrency,
  } = useApp();

  const [orderNotes, setOrderNotes] = useState('يرجى تجهيز الطلب مع شحنة يوم الخميس وإرفاق الفاتورة الورقية المختومة.');
  const [preferredDelivery, setPreferredDelivery] = useState('توصيل بسيارة المستودع المبردة (مجاني للطلبيات فوق 500,000 ل.س)');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If visitor reached here accidentally, redirect to login
  if (userRole === 'visitor' || !currentPharmacy) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-200">
          <AlertCircle className="w-8 h-8 text-amber-600" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">تسجيل الدخول مطلوب لإتمام الطلب</h2>
        <p className="text-xs text-slate-500 mb-6">
          يجب أن تكون مسجلاً بحساب صيدلية معتمد لدى المستودع لإصدار الطلبية وتوثيقها رسمياً.
        </p>
        <button
          type="button"
          onClick={() => setCurrentPage('login')}
          className="w-full py-2.5 rounded-xl bg-teal-700 text-white font-bold text-sm"
        >
          الانتقال إلى صفحة تسجيل دخول الصيدلية
        </button>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <h2 className="text-lg font-bold text-slate-800 mb-2">لا توجد أصناف في السلة لمتابعة الطلب</h2>
        <button
          type="button"
          onClick={() => setCurrentPage('products')}
          className="mt-4 px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold"
        >
          العودة لدليل المنتجات
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await submitOrder(orderNotes);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div>
          <span className="text-xs font-bold text-teal-700 block">المرحلة الأخيرة</span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-0.5">
            مراجعة وتأكيد طلبية الجملة
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setCurrentPage('cart')}
          className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة لتعديل السلة</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: B2B Authenticated Pharmacy Card & Notes */}
        <div className="lg:col-span-7 space-y-6">
          {/* Pharmacy Profile Card (Non-editable, bound to account) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-teal-700" />
                <h2 className="text-base font-black text-slate-900">بيانات الصيدلية المعتمدة</h2>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded bg-teal-50 text-teal-800 border border-teal-200">
                حساب صيدلية معتمد
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block mb-0.5">اسم الصيدلية:</span>
                <span className="text-sm font-bold text-slate-900">{currentPharmacy.name}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block mb-0.5">رمز حساب العميل المالي:</span>
                <span className="text-sm font-black text-teal-800 font-mono">
                  {currentPharmacy.customerId}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block mb-0.5">الصيدلي المسؤول والترخيص:</span>
                <span className="font-bold text-slate-800">
                  {currentPharmacy.pharmacistName} • {currentPharmacy.licenseNumber}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block mb-0.5">هاتف التواصل المسجل:</span>
                <span className="font-bold text-slate-800 font-mono" dir="ltr">
                  {currentPharmacy.phone}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 sm:col-span-2">
                <span className="text-slate-400 block mb-0.5">عنوان استلام الشحنة:</span>
                <span className="font-bold text-slate-800">{currentPharmacy.address} - {currentPharmacy.city}</span>
              </div>
            </div>

            <div className="p-3 bg-teal-50/60 rounded-xl border border-teal-100 flex items-center justify-between text-xs text-teal-900">
              <span>الرصيد المستحق الحالي للصيدلية:</span>
              <span className="font-black text-teal-950">{formatCurrency(currentPharmacy.currentBalance)}</span>
            </div>
          </div>

          {/* Delivery & Notes */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Truck className="w-4 h-4 text-teal-700" />
              <span>طريقة الشحن وملاحظات التجهيز</span>
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                طريقة التسليم المفضلة:
              </label>
              <select
                value={preferredDelivery}
                onChange={(e) => setPreferredDelivery(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:border-teal-500"
              >
                <option value="توصيل بسيارة المستودع المبردة">
                  توصيل بسيارة المستودع المبردة (مجاني للطلبيات المعتمدة)
                </option>
                <option value="استلام مباشر من المستودع المركزي">
                  استلام مباشر من مكتب المستودع المركزي (القابون / دمشق)
                </option>
                <option value="شحن عبر مكتب شحن المحافظات">
                  شحن للمحافظات عبر مكتب الشحن المعتمد مع الصيدلية
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                ملاحظات الصيدلية على الطلب (اختياري):
              </label>
              <textarea
                rows={3}
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="مثال: يرجى تجهيز الطلب مع شحنة يوم الخميس، أو إرفاق الفاتورة الورقية..."
                className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:border-teal-500 focus:outline-hidden"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary Table & Action */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
            <h2 className="text-base font-black text-slate-900 border-b border-slate-100 pb-3">
              مراجعة الأصناف ({cart.length} أصناف)
            </h2>

            {/* Micro items list */}
            <div className="max-h-64 overflow-y-auto space-y-2.5 pr-1 divide-y divide-slate-100 text-xs">
              {cart.map((item) => (
                <div key={item.product.id} className="pt-2 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900 block truncate">
                      {item.product.name}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {item.quantity} {item.product.unit} × {formatCurrency(item.product.discountPrice != null && item.product.discountPrice > 0 && item.product.discountPrice < item.product.price ? item.product.discountPrice : item.product.price)}
                    </span>
                  </div>
                  <span className="font-black text-slate-900 shrink-0">
                    {formatCurrency((item.product.discountPrice != null && item.product.discountPrice > 0 && item.product.discountPrice < item.product.price ? item.product.discountPrice : item.product.price) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Financial summary */}
            <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>إجمالي قيمة الأصناف بالجملة:</span>
                <span className="font-bold text-slate-900">{formatCurrency(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>رسوم التوصيل والتجهيز:</span>
                <span className="text-emerald-700 font-bold">مجاني</span>
              </div>
              <div className="pt-2 border-t border-slate-100 flex justify-between items-baseline">
                <span className="text-sm font-bold text-slate-900">صافي الفاتورة المستحقة:</span>
                <span className="text-2xl font-black text-teal-700">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
            </div>

            {/* Submit Action */}
            <div className="space-y-2 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-teal-400 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? 'جاري إرسال الطلبية...' : 'إرسال الطلب واعتماد الفاتورة'}</span>
              </button>

              <WhatsAppOrderButton className="w-full" variant="secondary" />
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
              بمجرد النقر على "إرسال الطلب"، سيتم تسجيل الطلبية بحالة "قيد المراجعة" وإرسال إشعار لقسم مستودع الشام لإعداد سند الإخراج.
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
