import React, { useRef } from 'react';
import { Printer, X, Download, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { NewmaxLogo } from './NewmaxLogo';
import { WAREHOUSE_CONFIG } from '../data/mockData';

interface PrintableInvoiceItem {
  code?: string;
  name: string;
  scientificName?: string;
  manufacturer?: string;
  unit?: string;
  quantity: number;
  bonus?: number;
  unitPrice: number;
  total: number;
}

interface PrintableInvoiceData {
  invoiceNumber: string;
  orderNumber?: string;
  alAmeenVoucher?: string;
  date: string;
  dueDate?: string;
  pharmacyName: string;
  pharmacistName?: string;
  customerId: string;
  licenseNumber?: string;
  phone?: string;
  city?: string;
  address?: string;
  items: PrintableInvoiceItem[];
  subtotal: number;
  discount?: number;
  totalAmount: number;
  notes?: string;
  paymentStatus?: string;
}

interface OfficialInvoicePrintModalProps {
  data: PrintableInvoiceData;
  onClose: () => void;
}

// Convert numbers to Arabic words for formal invoices
function numberToArabicWords(num: number): string {
  if (!num || num === 0) return 'صفر ليرة سورية';
  const millions = Math.floor(num / 1000000);
  const thousands = Math.floor((num % 1000000) / 1000);
  const remainder = num % 1000;

  const parts: string[] = [];
  if (millions > 0) {
    parts.push(`${millions} مليون`);
  }
  if (thousands > 0) {
    parts.push(`${thousands} ألف`);
  }
  if (remainder > 0) {
    parts.push(`${remainder}`);
  }
  return `فقط وقدره ${parts.join(' و ')} ليرة سورية لا غير`;
}

export const OfficialInvoicePrintModal: React.FC<OfficialInvoicePrintModalProps> = ({
  data,
  onClose,
}) => {
  const printContentRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    // 1. Create a dedicated hidden iframe to ensure print works inside sandboxed iframes
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const invoiceHtml = printContentRef.current ? printContentRef.current.innerHTML : '';

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(`
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
          <head>
            <meta charset="UTF-8">
            <title>فاتورة مبيعات - ${data.invoiceNumber}</title>
            <style>
              @page { size: A4; margin: 12mm 15mm; }
              * { box-sizing: border-box; }
              body {
                font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
                direction: rtl;
                margin: 0;
                padding: 10px;
                color: #0f172a;
                background: #fff;
                font-size: 11px;
                line-height: 1.4;
              }
              .invoice-box {
                width: 100%;
                border: 1.5px solid #0072CE;
                padding: 16px;
                border-radius: 8px;
              }
              .header-table { width: 100%; margin-bottom: 12px; border-bottom: 2px solid #0072CE; padding-bottom: 10px; }
              .logo-title { font-size: 18px; font-weight: 900; color: #0072CE; letter-spacing: 1px; }
              .doc-title { font-size: 14px; font-weight: 800; color: #0f172a; text-align: center; background: #f0f7ff; padding: 6px; border: 1px solid #cce3ff; border-radius: 6px; margin-bottom: 12px; }
              .info-table { width: 100%; margin-bottom: 12px; border-collapse: collapse; font-size: 11px; }
              .info-table td { padding: 4px 6px; border: 1px solid #e2e8f0; }
              .info-label { font-weight: bold; background: #f8fafc; color: #475569; width: 18%; }
              .items-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 10.5px; }
              .items-table th { background: #0072CE; color: #ffffff; padding: 6px; border: 1px solid #0059A3; text-align: right; }
              .items-table td { padding: 5px 6px; border: 1px solid #cbd5e1; text-align: right; }
              .items-table tr:nth-child(even) { background: #f8fafc; }
              .total-box { margin-top: 10px; width: 45%; margin-right: auto; border: 1.5px solid #0072CE; border-collapse: collapse; }
              .total-box td { padding: 5px 8px; border: 1px solid #cbd5e1; font-size: 11px; }
              .total-highlight { font-size: 13px; font-weight: 900; color: #0072CE; background: #eff6ff; }
              .words-box { padding: 8px; background: #f8fafc; border: 1px dashed #94a3b8; border-radius: 6px; margin-top: 10px; font-weight: bold; color: #1e293b; font-size: 10.5px; }
              .footer-signatures { display: flex; justify-content: space-between; margin-top: 25px; padding-top: 15px; border-top: 1px dashed #cbd5e1; }
              .sig-block { text-align: center; width: 30%; font-size: 10.5px; font-weight: bold; }
              .sig-line { margin-top: 35px; border-top: 1px solid #64748b; }
              .stamp-circle {
                width: 75px;
                height: 75px;
                border: 2px dashed #0072CE;
                border-radius: 50%;
                margin: 5px auto 0;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #0072CE;
                font-size: 9px;
                font-weight: 800;
                text-align: center;
              }
            </style>
          </head>
          <body>
            <div class="invoice-box">
              ${invoiceHtml}
            </div>
          </body>
        </html>
      `);
      doc.close();

      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (e) {
          console.error(e);
          // Fallback to standard window.print()
          window.print();
        }
        setTimeout(() => {
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe);
          }
        }, 2500);
      }, 300);
    } else {
      window.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto" dir="rtl">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[95vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in zoom-in-95">
        {/* Top Control Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-sm font-bold tracking-tight text-white font-mono">
              معاينة الفاتورة الرسمية الصالحة للطباعة (Official Invoice Print Sheet)
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-[#0072CE] hover:bg-[#005FA8] text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة الفاتورة الآن (Print / PDF)</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="إغلاق المعاينة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Paper View Container */}
        <div className="p-6 sm:p-8 overflow-y-auto bg-slate-100 flex justify-center">
          <div
            ref={printContentRef}
            className="w-full max-w-[210mm] bg-white rounded-2xl shadow-md border border-slate-300 p-8 sm:p-10 text-slate-900 text-xs select-text space-y-6"
          >
            {/* Header: Logo, Warehouse info, Republic License */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b-2 border-[#0072CE] pb-5 gap-4">
              <div className="space-y-1">
                <NewmaxLogo size="md" />
                <div className="text-[11px] text-slate-600 font-medium">
                  مستودع نيومكس للأدوية ومستحضرات التجميل
                </div>
                <div className="text-[10px] text-slate-500">
                  ترخيص وزارة الصحة: <strong className="font-mono text-slate-800">{WAREHOUSE_CONFIG.licenseNumber}</strong> • السجل التجاري: 18402/د
                </div>
              </div>

              <div className="text-left font-mono space-y-0.5 sm:text-left sm:self-end">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider">REPUBLIC OF SYRIA — MOH ACCREDITED</div>
                <div className="text-xs font-bold text-slate-800" dir="ltr">{WAREHOUSE_CONFIG.phone}</div>
                <div className="text-[11px] text-slate-500" dir="rtl">{WAREHOUSE_CONFIG.address}</div>
              </div>
            </div>

            {/* Document Title Banner */}
            <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 text-center">
              <h2 className="text-base font-black text-[#0072CE]">
                فاتورة مبيعات دوائية أصولية (مستودع مركزية)
              </h2>
              <span className="text-[11px] text-slate-600 font-mono">
                Official Pharmaceutical Wholesale Sales Invoice
              </span>
            </div>

            {/* Invoice & Customer Meta Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-400 block text-[10px] font-bold">رقم الفاتورة:</span>
                <span className="font-mono font-black text-[#0072CE] text-sm">{data.invoiceNumber}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-400 block text-[10px] font-bold">رقم الطلبية / القيد:</span>
                <span className="font-mono font-bold text-slate-800 text-xs">
                  {data.alAmeenVoucher || data.orderNumber || 'AL-AMEEN-VOUCHER'}
                </span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-400 block text-[10px] font-bold">تاريخ التحرير:</span>
                <span className="font-mono font-bold text-slate-800 text-xs">{data.date}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-400 block text-[10px] font-bold">حالة الفاتورة:</span>
                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-black bg-emerald-100 text-emerald-800">
                  {data.paymentStatus || 'معتمدة ومرحلة للأمين ✓'}
                </span>
              </div>
            </div>

            {/* Pharmacy Details Box */}
            <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block text-[10px]">العميل / الصيدلية:</span>
                <span className="font-black text-slate-900 text-sm">{data.pharmacyName}</span>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  الصيدلي المسؤول: {data.pharmacistName || 'د. الصيدلي المدير'}
                </div>
              </div>

              <div>
                <span className="text-slate-500 block text-[10px]">بيانات الترخيص والاتصال:</span>
                <div className="font-mono text-slate-800 font-bold">
                  كود العميل: {data.customerId} {data.licenseNumber ? `• ترخيص: ${data.licenseNumber}` : ''}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  العنوان: {data.city || 'دمشق'} — {data.address || 'شارع الصيدلية الرئيسي'}
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-right text-xs">
                <thead className="bg-[#0072CE] text-white font-bold text-[11px]">
                  <tr>
                    <th className="p-2.5 text-center w-8">#</th>
                    <th className="p-2.5">كود المادة</th>
                    <th className="p-2.5">المستحضر والمواصفة</th>
                    <th className="p-2.5">المعمل</th>
                    <th className="p-2.5 text-center">الكمية</th>
                    <th className="p-2.5 text-center">بونص</th>
                    <th className="p-2.5 text-left">السعر الإفرادي</th>
                    <th className="p-2.5 text-left">الإجمالي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data.items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-2.5 text-center font-mono text-[10px] text-slate-500">{idx + 1}</td>
                      <td className="p-2.5 font-mono text-[11px] text-[#0072CE] font-bold">
                        {item.code || `ITM-${1000 + idx}`}
                      </td>
                      <td className="p-2.5">
                        <div className="font-bold text-slate-900">{item.name}</div>
                        {item.scientificName && (
                          <div className="text-[10px] text-slate-500 font-mono" dir="ltr">
                            {item.scientificName}
                          </div>
                        )}
                      </td>
                      <td className="p-2.5 text-slate-600 text-[11px]">{item.manufacturer || 'معمل دوائي وطني'}</td>
                      <td className="p-2.5 text-center font-mono font-bold text-slate-900">
                        {item.quantity} {item.unit || 'عبوة'}
                      </td>
                      <td className="p-2.5 text-center font-mono font-bold text-emerald-700">
                        {item.bonus ? `+${item.bonus}` : '—'}
                      </td>
                      <td className="p-2.5 text-left font-mono font-bold text-slate-700">
                        {item.unitPrice.toLocaleString('ar-SY')} ل.س
                      </td>
                      <td className="p-2.5 text-left font-mono font-black text-slate-900">
                        {item.total.toLocaleString('ar-SY')} ل.س
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Financial Totals & Arabic Spelled Out Words */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-2">
              <div className="w-full sm:w-1/2 p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 block">التفقيط المالي القانوني:</span>
                <p className="text-xs font-bold text-slate-800 leading-relaxed">
                  {numberToArabicWords(data.totalAmount)}
                </p>
                {data.notes && (
                  <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-200 mt-1">
                    ملاحظات التوريد: {data.notes}
                  </div>
                )}
              </div>

              <div className="w-full sm:w-72 bg-slate-50 rounded-xl border border-slate-200 p-3.5 space-y-2">
                <div className="flex justify-between text-xs text-slate-600">
                  <span>المجموع الإفرادي:</span>
                  <span className="font-mono font-bold">{data.subtotal.toLocaleString('ar-SY')} ل.س</span>
                </div>
                {data.discount ? (
                  <div className="flex justify-between text-xs text-emerald-700 font-bold">
                    <span>الخصم التجاري والبونص:</span>
                    <span className="font-mono">-{data.discount.toLocaleString('ar-SY')} ل.س</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-sm font-black text-[#0072CE] pt-2 border-t border-slate-200">
                  <span>الصافي النهائي للدفع:</span>
                  <span className="font-mono text-base">{data.totalAmount.toLocaleString('ar-SY')} ل.س</span>
                </div>
              </div>
            </div>

            {/* Legal Notice & Warehouse Seals */}
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <p className="text-[10px] text-slate-400 text-center leading-relaxed">
                تنبيه نظامي: البضاعة المباعة تخضع لشروط التخزين والتبريد الدوائي المعتمدة، ولا ترد بعد فتح العبوات أو مضي 3 أيام على الاستلام أصولاً. سند القيد المالي مرحل ومقيد في السجلات المالية المعتمدة.
              </p>

              <div className="grid grid-cols-3 gap-4 pt-2 text-center text-xs">
                <div className="space-y-10">
                  <span className="font-bold text-slate-700 block">توقيع وخاتم الصيدلية المستلمة</span>
                  <div className="border-t border-slate-300 w-3/4 mx-auto pt-1 text-[10px] text-slate-400">
                    الاسم والتوقيع
                  </div>
                </div>

                <div className="space-y-2 flex flex-col items-center justify-center">
                  <div className="w-20 h-20 rounded-full border-2 border-dashed border-[#0072CE] p-1 flex flex-col items-center justify-center text-[#0072CE] text-[9px] font-black leading-tight">
                    <CheckCircle2 className="w-4 h-4 mb-0.5" />
                    <span>مستودع NEWMAX</span>
                    <span className="text-[7px]">قسم الفواتير المعتمد</span>
                  </div>
                </div>

                <div className="space-y-10">
                  <span className="font-bold text-slate-700 block">ختم وتوقيع إدارة المستودع</span>
                  <div className="border-t border-slate-300 w-3/4 mx-auto pt-1 text-[10px] text-slate-400">
                    أمين المستودع المركزي
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
