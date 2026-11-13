import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Building,
  AlertCircle,
  FileCheck,
} from 'lucide-react';
import { WhatsAppOrderButton } from '../WhatsAppOrderButton';

export const CartPage: React.FC = () => {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartSubtotal,
    cartTotalCount,
    setCurrentPage,
    userRole,
    currentPharmacy,
    formatCurrency,
  } = useApp();

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 bg-teal-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-teal-100">
          <ShoppingCart className="w-10 h-10 text-teal-600" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">سلة طلبيات الجملة فارغة</h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mb-6">
          لم تقم بإضافة أي أصناف دوائية أو مستلزمات طبية إلى طلبيتك الحالية بعد. يمكنك استعراض دليل الأدوية وإضافة احتياجات صيدليتك.
        </p>
        <button
          type="button"
          onClick={() => setCurrentPage('products')}
          className="px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-xs transition-colors cursor-pointer inline-flex items-center gap-2"
        >
          <span>تصفح دليل الأدوية والمنتجات</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const hasMoqViolations = cart.some(
    (item) => item.quantity < (item.product.minOrderQuantity || 1)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800">
              طلبية بيع بالجملة
            </span>
            <span className="text-xs text-slate-400">
              {cartTotalCount} وحدة صيدلانية
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            سلة المشتريات والطلبيات
          </h1>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>تفريغ السلة بالكامل</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
            {cart.map((item) => {
              const itemMoq = item.product.minOrderQuantity || 1;
              const isBelowMoq = item.quantity < itemMoq;

              return (
                <div
                  key={item.product.id}
                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    isBelowMoq ? 'bg-amber-50/50' : 'hover:bg-slate-50/50'
                  }`}
                >
                  {/* Product Meta */}
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 p-2 shrink-0 flex items-center justify-center">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="max-h-full object-contain mix-blend-multiply"
                      />
                    </div>

                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-slate-400 block">
                        {item.product.manufacturer} • كود الصنف: {item.product.alAmeenCode}
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                        {item.product.name}
                      </h3>
                      <p className="text-xs text-teal-700 font-mono" dir="ltr">
                        {item.product.scientificName}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                        <span>سعر الجملة: {item.product.discountPrice != null && item.product.discountPrice > 0 && item.product.discountPrice < item.product.price ? <><span className="text-red-600 line-through ml-1">{formatCurrency(item.product.price)}</span><span className="text-emerald-700 font-bold">{formatCurrency(item.product.discountPrice)}</span></> : formatCurrency(item.product.price)}</span>
                        <span className="text-slate-300">•</span>
                        <span className="font-bold text-amber-900 bg-amber-100/80 px-1.5 py-0.2 rounded text-[10px]">
                          الحد الأدنى (MOQ): {itemMoq} علب
                        </span>
                      </div>
                      {isBelowMoq && (
                        <p className="text-[11px] font-bold text-rose-600 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>الكمية أقل من الحد الأدنى ({itemMoq} علب). يرجى زيادة الكمية.</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Quantity & Actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    {/* Quantity controls */}
                    <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden bg-white">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.product.id, Math.max(1, item.quantity - 1))}
                        disabled={item.quantity <= itemMoq}
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                        title={`الحد الأدنى هو ${itemMoq}`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className={`w-9 text-center text-xs font-bold font-mono ${isBelowMoq ? 'text-rose-600' : 'text-slate-900'}`}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock}
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                        title="زيادة"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Subtotal */}
                    <div className="text-left min-w-[100px]">
                      <span className="text-[10px] text-slate-400 block">المجموع الجزئي</span>
                      <span className="text-sm sm:text-base font-black text-slate-900">
                        {formatCurrency((item.product.discountPrice != null && item.product.discountPrice > 0 && item.product.discountPrice < item.product.price ? item.product.discountPrice : item.product.price) * item.quantity)}
                      </span>
                    </div>

                    {/* Remove Button */}
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg transition-colors cursor-pointer"
                      title="حذف الصنف من السلة"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setCurrentPage('products')}
              className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>متابعة تصفح الأصناف وإضافة منتجات أخرى</span>
            </button>
          </div>
        </div>

        {/* Order Summary & B2B Checkout Column */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
            <h2 className="text-base font-black text-slate-900 border-b border-slate-100 pb-3">
              ملخص الطلبية بالجملة
            </h2>

            {/* Authenticated Pharmacy Binding notice */}
            {userRole === 'pharmacy' && currentPharmacy ? (
              <div className="p-3 bg-teal-50 rounded-xl border border-teal-200 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-teal-900">{currentPharmacy.name}</span>
                  <span className="font-mono text-[10px] bg-teal-200/70 text-teal-950 px-1.5 py-0.5 rounded">
                    {currentPharmacy.customerId}
                  </span>
                </div>
                <p className="text-slate-600 text-[11px]">
                  سيتم إصدار فاتورة المبيعات وسند التجهيز باسم هذه الصيدلية.
                </p>
              </div>
            ) : (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p>
                  تنبيه: أنت تتصفح كزائر. لإرسال الطلبية واعتمادها رسمياً في مستودعنا يجب تسجيل الدخول بحساب الصيدلية.
                </p>
              </div>
            )}

            {/* Breakdown */}
            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>إجمالي الأصناف:</span>
                <span className="font-bold text-slate-900">{cart.length} أصناف</span>
              </div>
              <div className="flex justify-between">
                <span>إجمالي الوحدات/العبوات:</span>
                <span className="font-bold text-slate-900">{cartTotalCount} عبوة</span>
              </div>
              <div className="flex justify-between">
                <span>الخصم التجاري الإضافي:</span>
                <span className="text-emerald-700 font-bold">0 ل.س (أسعار جملة صافية)</span>
              </div>
              <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
                <span className="text-sm font-bold text-slate-900">المجموع الإجمالي:</span>
                <span className="text-xl font-black text-teal-700">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              {hasMoqViolations && userRole !== 'visitor' && (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p>
                    تنبيه: يوجد أصناف في السلة لم تستوفِ الحد الأدنى للطلب (MOQ). يرجى زيادة الكمية لتتوافق مع سياسة التوريد بالجملة.
                  </p>
                </div>
              )}

              {userRole === 'visitor' ? (
                <button
                  type="button"
                  onClick={() => setCurrentPage('login')}
                  className="w-full py-3 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>تسجيل دخول الصيدلية لمتابعة الطلب</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={hasMoqViolations}
                  onClick={() => setCurrentPage('checkout')}
                  className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 ${
                    hasMoqViolations
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                      : 'bg-teal-700 hover:bg-teal-800 text-white cursor-pointer'
                  }`}
                >
                  <span>
                    {hasMoqViolations ? 'يرجى استيفاء الحد الأدنى للطلب (MOQ)' : 'متابعة مراجعة وتأكيد الطلب'}
                  </span>
                  {!hasMoqViolations && <ArrowLeft className="w-4 h-4" />}
                </button>
              )}

              {/* WhatsApp Quick Order Option */}
              <WhatsAppOrderButton className="w-full" variant="secondary" />
            </div>

            {/* Trust note */}
            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
              <span>مراجعة الطلبيات وتجهيز الفواتير تتم خلال ساعات الدوام الرسمي.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
