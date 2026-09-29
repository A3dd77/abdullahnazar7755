import React from 'react';
import { X, Plus, Minus, Trash2, ArrowLeft, MessageSquare, ShoppingBag, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CartDrawer: React.FC = () => {
  const {
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartTotalCount,
    cartSubtotal,
    formatCurrency,
    setCurrentPage,
    setIsWhatsAppModalOpen,
    userRole,
  } = useApp();

  if (!isCartDrawerOpen) return null;

  const hasMoqViolations = cart.some(
    (item) => item.quantity < (item.product.minOrderQuantity || 1)
  );

  const handleCheckout = () => {
    setIsCartDrawerOpen(false);
    if (userRole === 'visitor') {
      setCurrentPage('login');
    } else {
      setCurrentPage('checkout');
    }
  };

  const handleOpenWhatsApp = () => {
    setIsWhatsAppModalOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" dir="rtl">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={() => setIsCartDrawerOpen(false)}
      />

      <div className="fixed inset-y-0 left-0 max-w-full flex pl-0 md:pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full border-r border-slate-200 animate-in slide-in-from-left duration-300">
          {/* Drawer Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-base text-slate-900">سلة طلبيات الجملة</h2>
                <p className="text-xs text-slate-500 font-mono">
                  {cart.length} أصناف ({cartTotalCount} عبوة إجمالاً)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-rose-600 hover:text-rose-700 font-semibold px-2 py-1 rounded hover:bg-rose-50 transition-colors cursor-pointer"
                  title="تفريغ السلة"
                >
                  مسح
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsCartDrawerOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="إغلاق السلة"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Drawer Body / Cart Items */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 divide-y divide-slate-100">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8 opacity-60" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-800">السلة فارغة حالياً</h3>
                  <p className="text-xs text-slate-500 max-w-xs">
                    ابدأ بإضافة الأدوية والمستلزمات الطبية التي تحتاجها صيدليتكم من الدليل.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartDrawerOpen(false);
                    setCurrentPage('products');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                >
                  تصفح المنتجات
                </button>
              </div>
            ) : (
              cart.map((item) => {
                const isNearLimit = item.quantity >= item.product.stock;
                return (
                  <div key={item.product.id} className="pt-3 first:pt-0 flex gap-3 group">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0 bg-slate-50"
                      referrerPolicy="no-referrer"
                    />

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-bold text-xs text-slate-900 line-clamp-1">
                            {item.product.name}
                          </h4>
                          <span className="text-[11px] text-slate-500 block truncate">
                            {item.product.scientificName}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          className="text-slate-400 hover:text-rose-600 p-1 transition-colors cursor-pointer"
                          aria-label="حذف الصنف"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        {/* Quantity Counter */}
                        <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-mono font-bold text-slate-800">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                            disabled={isNearLimit}
                            className={`w-7 h-7 flex items-center justify-center transition-colors ${
                              isNearLimit
                                ? 'text-slate-300 cursor-not-allowed'
                                : 'text-slate-600 hover:bg-slate-200 cursor-pointer'
                            }`}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Price & Subtotal */}
                        <div className="text-left">
                          <span className="text-[10px] text-slate-400 block">
                            {formatCurrency(item.product.price)} / {item.product.unit}
                          </span>
                          <span className="text-xs font-black text-slate-900 font-mono">
                            {formatCurrency(item.product.price * item.quantity)}
                          </span>
                        </div>
                      </div>

                      {isNearLimit && (
                        <span className="text-[10px] text-amber-600 font-medium flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3" />
                          الكمية بلغت الحد الأقصى للمخزون
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Drawer Footer */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 space-y-3.5">
              {/* Financial summary */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>إجمالي المنتجات ({cart.length} أصناف):</span>
                  <span className="font-mono font-bold text-slate-800">{cartTotalCount} عبوة</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900 pt-1 border-t border-slate-200">
                  <span>إجمالي الطلبية التقديري:</span>
                  <span className="text-base font-black text-teal-800 font-mono">
                    {formatCurrency(cartSubtotal)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                {hasMoqViolations && userRole !== 'visitor' && (
                  <div className="p-2 bg-amber-50 rounded-lg border border-amber-200 text-[11px] text-amber-900 flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>تنبيه: بعض الأصناف أقل من الحد الأدنى للطلب (MOQ).</span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={hasMoqViolations && userRole !== 'visitor'}
                  onClick={handleCheckout}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors ${
                    hasMoqViolations && userRole !== 'visitor'
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-teal-700 hover:bg-teal-800 text-white cursor-pointer'
                  }`}
                >
                  <span>
                    {hasMoqViolations && userRole !== 'visitor'
                      ? 'استوفِ الحد الأدنى للأصناف (MOQ)'
                      : 'متابعة الطلب ومراجعة الصيدلية'}
                  </span>
                  {(!hasMoqViolations || userRole === 'visitor') && <ArrowLeft className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={handleOpenWhatsApp}
                  className="w-full py-2.5 px-4 rounded-xl border border-emerald-600/30 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-700" />
                  <span>إرسال الطلب عبر WhatsApp</span>
                </button>
              </div>

              <p className="text-[10px] text-slate-500 text-center">
                الأسعار نهائية بالجملة ومخصصة للصيدليات المعتمدة فقط.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
