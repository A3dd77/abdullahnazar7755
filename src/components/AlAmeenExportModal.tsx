import React, { useState, useMemo } from 'react';
import { Invoice, Order, PharmacyAccount, Product } from '../types';
import {
  generateAlAmeenSalesInvoiceCSV,
  generateAlAmeenJournalVouchersCSV,
  downloadAlAmeenCSV,
} from '../utils/alAmeenExport';
import {
  X,
  Download,
  FileSpreadsheet,
  Check,
  Copy,
  Layers,
  HelpCircle,
  Table,
  Code,
  ShieldCheck,
  Building2,
  Calendar,
  DollarSign,
  AlertCircle,
} from 'lucide-react';

interface AlAmeenExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoices: Invoice[];
  targetInvoice?: Invoice | null;
  orders: Order[];
  products: Product[];
  pharmacies: PharmacyAccount[];
  formatCurrency: (val: number) => string;
  onExportSuccess?: (message: string) => void;
}

export const AlAmeenExportModal: React.FC<AlAmeenExportModalProps> = ({
  isOpen,
  onClose,
  invoices,
  targetInvoice,
  orders,
  products,
  pharmacies,
  formatCurrency,
  onExportSuccess,
}) => {
  const [exportScope, setExportScope] = useState<'all' | 'single'>(
    targetInvoice ? 'single' : 'all'
  );
  const [selectedFormat, setSelectedFormat] = useState<'sales_invoices' | 'journal_vouchers'>(
    'sales_invoices'
  );
  const [delimiter, setDelimiter] = useState<',' | ';'>(',');
  const [includeHeader, setIncludeHeader] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'table' | 'raw' | 'guide'>('table');
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // Invoices to be exported
  const effectiveInvoices = useMemo(() => {
    if (exportScope === 'single' && targetInvoice) {
      return [targetInvoice];
    }
    return invoices;
  }, [exportScope, targetInvoice, invoices]);

  // Generate CSV data based on options
  const generatedData = useMemo(() => {
    if (selectedFormat === 'sales_invoices') {
      return generateAlAmeenSalesInvoiceCSV(effectiveInvoices, orders, products, pharmacies, {
        delimiter,
        includeHeader,
      });
    } else {
      return generateAlAmeenJournalVouchersCSV(effectiveInvoices, pharmacies, {
        delimiter,
        includeHeader,
      });
    }
  }, [effectiveInvoices, orders, products, pharmacies, selectedFormat, delimiter, includeHeader]);

  // Parse lines for table preview
  const previewRows = useMemo(() => {
    const rawLines = generatedData.csvString.split('\r\n').filter((l) => l.trim().length > 0);
    return rawLines.map((line) => {
      // Split by delimiter considering simple quoted entries
      if (delimiter === ',') {
        const matches = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
        if (matches) return matches.map((m) => m.replace(/^"|"$/g, '').replace(/""/g, '"'));
      }
      return line.split(delimiter).map((c) => c.replace(/^"|"$/g, '').replace(/""/g, '"'));
    });
  }, [generatedData.csvString, delimiter]);

  if (!isOpen) return null;

  const handleDownload = () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    const scopeStr = exportScope === 'single' && targetInvoice ? targetInvoice.id : `Batch_${effectiveInvoices.length}Inv`;
    const typeStr = selectedFormat === 'sales_invoices' ? 'SalesInvoices' : 'JournalVouchers';
    const fileName = `AlAmeen10_${typeStr}_${scopeStr}_${dateStr}.csv`;

    downloadAlAmeenCSV(generatedData.csvString, fileName);

    if (onExportSuccess) {
      onExportSuccess(`تم تحميل ملف استيراد الأمين 10 بنجاح: ${fileName}`);
    }
    onClose();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedData.csvString);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const totalAmountSum = effectiveInvoices.reduce((sum, inv) => sum + (inv.totalAmount || inv.amount || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full p-5 sm:p-7 shadow-2xl border border-slate-200 space-y-6 my-auto max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5" />
                تصدير مهيأ لنظام الأمين 10 (Al-Ameen 10 ERP)
              </span>
              <span className="text-xs text-slate-400 font-mono">
                UTF-8 + BOM
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              تصدير الفواتير والسندات بصيغة استيراد الأمين
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              ملف CSV قياسي مهيأ لمطابقة دليل الحسابات والمواد في برنامج الأمين 10 دون حاجة لتعديل يدوي.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Options Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
          {/* 1. Scope Selection */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 block">نطاق الفواتير المصدّرة:</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setExportScope('all')}
                className={`flex-1 py-2 px-2.5 rounded-lg font-bold border transition-colors cursor-pointer text-center ${
                  exportScope === 'all'
                    ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                كافة الفواتير ({invoices.length})
              </button>
              {targetInvoice && (
                <button
                  type="button"
                  onClick={() => setExportScope('single')}
                  className={`flex-1 py-2 px-2.5 rounded-lg font-bold border transition-colors cursor-pointer text-center ${
                    exportScope === 'single'
                      ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  الفاتورة {targetInvoice.id}
                </button>
              )}
            </div>
          </div>

          {/* 2. Format Selection */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 block">نمط ملف الأمين 10:</label>
            <select
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value as 'sales_invoices' | 'journal_vouchers')}
              className="w-full py-2 px-3 rounded-lg bg-white border border-slate-300 text-slate-800 font-bold focus:ring-2 focus:ring-teal-600 focus:outline-hidden"
            >
              <option value="sales_invoices">فاتورة مبيعات تفصيلية (أصناف + مستودع)</option>
              <option value="journal_vouchers">سندات قيد محاسبية (يومية + حسابات أستاذ)</option>
            </select>
          </div>

          {/* 3. Delimiter & Settings */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 block">محرف الفصل (Delimiter):</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDelimiter(',')}
                className={`flex-1 py-2 px-2 rounded-lg font-bold border transition-colors cursor-pointer text-center ${
                  delimiter === ','
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
                title="الفاصلة القياسية لملفات CSV"
              >
                فاصلة ( , )
              </button>
              <button
                type="button"
                onClick={() => setDelimiter(';')}
                className={`flex-1 py-2 px-2 rounded-lg font-bold border transition-colors cursor-pointer text-center ${
                  delimiter === ';'
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
                title="فاصلة منقوطة لإعدادات ويندوز باللغة العربية"
              >
                منقوطة ( ; )
              </button>
            </div>
          </div>
        </div>

        {/* Feature Highlights & Checkbox */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-teal-50/60 p-3 rounded-xl border border-teal-200">
          <div className="flex items-center gap-4 text-teal-900">
            <span className="flex items-center gap-1.5 font-bold">
              <ShieldCheck className="w-4 h-4 text-teal-700" />
              تضمين كود الصنف بالأمين (ITM-CODE)
            </span>
            <span className="flex items-center gap-1.5 font-bold">
              <Building2 className="w-4 h-4 text-teal-700" />
              كود حساب العميل (ACC-4491)
            </span>
            <span className="flex items-center gap-1.5 font-bold">
              <DollarSign className="w-4 h-4 text-teal-700" />
              عملة الليرة السورية (ل.س)
            </span>
          </div>

          <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
            <input
              type="checkbox"
              checked={includeHeader}
              onChange={(e) => setIncludeHeader(e.target.checked)}
              className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 w-4 h-4"
            />
            <span>تضمين صف عناوين الأعمدة (Header)</span>
          </label>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 text-xs pb-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('table')}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'table' ? 'bg-teal-800 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>معاينة الجدول المصدّر ({generatedData.rowCount} سطر)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('raw')}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'raw' ? 'bg-teal-800 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span>نص CSV الخام</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'guide' ? 'bg-teal-800 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>دليل الاستيراد في الأمين 10</span>
            </button>
          </div>

          {activeTab === 'raw' && (
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold flex items-center gap-1 text-[11px] cursor-pointer"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{isCopied ? 'تم النسخ!' : 'نسخ النص'}</span>
            </button>
          )}
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto min-h-[220px] max-h-[320px] border border-slate-200 rounded-xl bg-slate-50/50">
          {activeTab === 'table' && (
            <div className="overflow-x-auto">
              <table className="w-full text-[11px] text-right">
                {previewRows.length > 0 && includeHeader && (
                  <thead className="bg-slate-100 text-slate-700 font-black border-b border-slate-200 sticky top-0">
                    <tr>
                      {previewRows[0].map((headerCell, idx) => (
                        <th key={idx} className="p-2.5 whitespace-nowrap">
                          {headerCell}
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody className="divide-y divide-slate-200 bg-white">
                  {(includeHeader ? previewRows.slice(1) : previewRows).map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="p-2.5 whitespace-nowrap text-slate-700 font-mono">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'raw' && (
            <pre className="p-3.5 text-[11px] font-mono text-slate-800 whitespace-pre overflow-x-auto bg-slate-900 text-slate-100 rounded-xl m-1">
              {generatedData.csvString}
            </pre>
          )}

          {activeTab === 'guide' && (
            <div className="p-4 sm:p-5 space-y-4 text-xs text-slate-700">
              <div className="flex items-center gap-2 text-teal-800 font-black text-sm">
                <FileSpreadsheet className="w-4 h-4" />
                <span>خطوات استيراد الملف في برنامج الأمين 10 (Al-Ameen 10):</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center text-[11px]">1</span>
                    <span>فتح نافذة الاستيراد في الأمين</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    من القائمة الرئيسية في برنامج الأمين: اختر <strong>ملف &gt; استيراد &gt; استيراد فواتير</strong> (أو سندات قيد).
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center text-[11px]">2</span>
                    <span>اختيار الملف ومحرف الفصل</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    حدد مسار ملف الـ CSV المحمّل، واختر محرف الفصل <strong>({delimiter === ',' ? 'فاصلة ,' : 'فاصلة منقوطة ;'})</strong>، مع ترميز <strong>UTF-8</strong>.
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center text-[11px]">3</span>
                    <span>تطابق الحقول التلقائي</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    تمت تسمية الترويسة طبقاً لحقول الأمين القياسية (رمز المادة، اسم المادة، الكمية، الإفرادي، رمز الحساب).
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center text-[11px]">4</span>
                    <span>ترحيل الفواتير والمخزون</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    اضغط زر <strong>استيراد</strong> ليتم قيد الفواتير وتحديث ذمة الصيدلية وأرصدة المستودع فورياً في اليومية.
                  </p>
                </div>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-[11px] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
                <span>
                  <strong>ملاحظة للمحاسب:</strong> يحتوي الملف على علامة <strong>UTF-8 BOM</strong> مدمجة تضمن فتح الملف مباشرة في Microsoft Excel والأمين دون تشوه الحروف العربية.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-200">
          <div className="text-xs text-slate-500">
            <span>إجمالي القيمة المفوترة: </span>
            <strong className="text-slate-900 font-mono text-sm">
              {formatCurrency(totalAmountSum)}
            </strong>
            <span className="mx-2 text-slate-300">|</span>
            <span>عدد الفواتير: </span>
            <strong className="text-slate-900 font-mono">
              {effectiveInvoices.length}
            </strong>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>تحميل ملف CSV للأمين 10</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
