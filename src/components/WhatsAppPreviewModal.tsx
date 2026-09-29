import React, { useState } from 'react';
import { X, Send, Copy, Check, MessageSquare, ShieldCheck, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const WhatsAppPreviewModal: React.FC = () => {
  const {
    isWhatsAppModalOpen,
    setIsWhatsAppModalOpen,
    generateWhatsAppOrderMessage,
    currentPharmacy,
    cart,
    cartSubtotal,
    formatCurrency,
    showToast,
  } = useApp();

  const [copied, setCopied] = useState(false);

  if (!isWhatsAppModalOpen) return null;

  const { text, url, totalItems, totalQuantity } = generateWhatsAppOrderMessage();
  const pharmacyName = currentPharmacy ? currentPharmacy.name : 'صيدلية الشفاء (حساب تجريبي)';
  const customerId = currentPharmacy ? currentPharmacy.customerId : 'DEMO-10452';

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    showToast('تم نسخ نص الطلبية بنجاح ✓', 'info');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSend = () => {
    window.open(url, '_blank', 'noopener,noreferrer');
    setIsWhatsAppModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-right"
        dir="rtl"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
              <MessageSquare className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">إرسال الطلب عبر WhatsApp</h3>
              <p className="text-xs text-emerald-100">معاينة نص الطلبية قبل التوجيه المباشر للمبيعات</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsWhatsAppModalOpen(false)}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pharmacy Order Summary Cards */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-200">
              <span className="font-semibold">طلب الصيدلية الرسمي</span>
              <span className="font-mono text-teal-800 font-bold">{customerId}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-xs text-slate-500 block">الصيدلية:</span>
                <span className="font-bold text-slate-900">{pharmacyName}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">عدد المنتجات:</span>
                <span className="font-bold text-slate-900">{totalItems} أصناف</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">إجمالي الكمية:</span>
                <span className="font-bold text-slate-900">{totalQuantity} عبوة</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">إجمالي الطلب:</span>
                <span className="font-black text-teal-700">{formatCurrency(cartSubtotal)}</span>
              </div>
            </div>
          </div>

          {/* Formatted Message Preview */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-teal-700" />
                <span>نص الرسالة التلقائي للمستودع:</span>
              </label>
              <button
                type="button"
                onClick={handleCopy}
                className="text-[11px] font-semibold text-teal-700 hover:text-teal-800 flex items-center gap-1 cursor-pointer transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ النص</span>
                  </>
                )}
              </button>
            </div>
            <textarea
              readOnly
              rows={8}
              value={text}
              className="w-full text-xs font-mono bg-slate-900 text-slate-100 p-3 rounded-xl border border-slate-700 resize-none focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-emerald-50/60 p-2.5 rounded-lg border border-emerald-100">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>سيتم توجيهكم مباشرة إلى رقم قسم الطلبيات المعتمد مع الحفاظ على كود الصيدلية.</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setIsWhatsAppModalOpen(false)}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-100 transition-colors cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleSend}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>إرسال عبر WhatsApp الآن</span>
          </button>
        </div>
      </div>
    </div>
  );
};
