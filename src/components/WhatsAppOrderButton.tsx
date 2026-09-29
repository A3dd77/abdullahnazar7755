import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MessageSquare, ExternalLink, Copy, Check } from 'lucide-react';
import { WAREHOUSE_CONFIG } from '../data/mockData';

interface WhatsAppOrderButtonProps {
  className?: string;
  variant?: 'primary' | 'secondary' | 'outline';
}

export const WhatsAppOrderButton: React.FC<WhatsAppOrderButtonProps> = ({
  className = '',
  variant = 'primary',
}) => {
  const { cart, generateWhatsAppOrderMessage, userRole, currentPharmacy } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [copied, setCopied] = useState(false);

  if (cart.length === 0) return null;

  const { text, url } = generateWhatsAppOrderMessage();

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const baseStyle =
    variant === 'primary'
      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
      : variant === 'secondary'
      ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300'
      : 'border-2 border-emerald-600 text-emerald-700 hover:bg-emerald-50';

  return (
    <>
      <button
        type="button"
        onClick={() => setShowModal(true)}
        className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${baseStyle} ${className}`}
      >
        <MessageSquare className="w-4 h-4 text-white fill-current" />
        <span>إرسال الطلب عبر WhatsApp</span>
      </button>

      {/* WhatsApp Message Review Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    توليد رسالة طلب الواتساب المباشر
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    رقم مبيعات المستودع: <span dir="ltr" className="font-mono text-emerald-700 font-bold">{WAREHOUSE_CONFIG.whatsapp}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm px-2 py-1 rounded"
              >
                إغلاق ✕
              </button>
            </div>

            <div className="my-4">
              <p className="text-xs text-slate-600 mb-2">
                تم صياغة نص الطلبية الصيدلانية بالجملة تلقائياً مع ربط كود الصيدلية المعتمدة:
              </p>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 whitespace-pre-wrap max-h-60 overflow-y-auto leading-relaxed select-all">
                {text}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2 pt-2">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>فتح محادثة WhatsApp الآن</span>
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="w-full sm:w-auto py-2.5 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'تم النسخ' : 'نسخ النص'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
