import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Invoice, PaymentStatus } from '../../types';
import { StatusBadge } from '../StatusBadge';
import { AlAmeenExportModal } from '../AlAmeenExportModal';
import {
  generateAlAmeenSalesInvoiceCSV,
  downloadAlAmeenCSV,
} from '../../utils/alAmeenExport';
import {
  FileText,
  CreditCard,
  Printer,
  Calendar,
  AlertCircle,
  Building2,
  CheckCircle2,
  Download,
  Filter,
  Eye,
  X,
  FileSpreadsheet,
  Layers,
} from 'lucide-react';
import { OfficialInvoicePrintModal } from '../OfficialInvoicePrintModal';

export const InvoicesPage: React.FC = () => {
  const {
    invoices,
    orders,
    products,
    pharmacies,
    currentPharmacy,
    userRole,
    formatCurrency,
    showToast,
  } = useApp();

  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [exportTargetInvoice, setExportTargetInvoice] = useState<Invoice | null>(null);
  const [printModalData, setPrintModalData] = useState<any | null>(null);

  // Filter invoices for current pharmacy
  const myInvoices = invoices.filter((inv) => {
    if (userRole === 'pharmacy' && currentPharmacy) {
      return inv.pharmacyId === currentPharmacy.id;
    }
    return true;
  });

  const filteredInvoices = myInvoices.filter((inv) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'مدفوعة' && (inv.status === 'مدفوعة' || inv.status === 'مسدد بالكامل')) return true;
    if (statusFilter === 'مدفوعة جزئياً' && (inv.status === 'مدفوعة جزئياً' || inv.status === 'غير مسدد بالكامل')) return true;
    if (statusFilter === 'غير مدفوعة' && (inv.status === 'غير مدفوعة' || inv.status === 'مستحق الدفع')) return true;
    return inv.status === statusFilter;
  });

  // Calculate metrics
  const totalPurchases = myInvoices.reduce((sum, inv) => sum + (inv.totalAmount || inv.amount || 0), 0);
  const totalUnpaid = myInvoices.reduce((sum, inv) => sum + inv.remainingAmount, 0);

  // Print handlers for official invoice view
  const handlePrintInvoice = (inv: Invoice) => {
    const matchingOrder = orders.find((o) => o.id === inv.orderId || o.id === inv.id);
    const targetPharmacy = pharmacies.find((p) => p.id === inv.pharmacyId) || currentPharmacy;

    const items =
      matchingOrder?.items && matchingOrder.items.length > 0
        ? matchingOrder.items.map((it) => ({
            code: it.alAmeenCode || `ITM-${it.productId}`,
            name: it.productName,
            scientificName: it.scientificName,
            manufacturer: it.manufacturer,
            unit: it.unit,
            quantity: it.quantity,
            bonus: it.bonusQuantity,
            unitPrice: it.unitPrice,
            total: it.subtotal,
          }))
        : [
            {
              code: 'MED-101',
              name: 'سيتامول 500 ملغ (أقراص مغلفة)',
              scientificName: 'Paracetamol 500mg',
              manufacturer: 'تاميكو للصناعات الدوائية',
              unit: 'علبة 20 قرص',
              quantity: 20,
              bonus: 2,
              unitPrice: 12500,
              total: 250000,
            },
            {
              code: 'MED-104',
              name: 'أموكسيسيلين 1 غرام فموي',
              scientificName: 'Amoxicillin 1g Trihydrate',
              manufacturer: 'أوبري للصناعات الدوائية',
              unit: 'باكت 16 قرص',
              quantity: 15,
              bonus: 1,
              unitPrice: 38000,
              total: 570000,
            },
          ];

    const invoiceTotal = inv.totalAmount || inv.amount || 820000;

    setPrintModalData({
      invoiceNumber: inv.id,
      orderNumber: inv.orderId,
      alAmeenVoucher: inv.alAmeenVoucher || `ACC-VOUCHER-${inv.id}`,
      date: inv.date,
      dueDate: inv.dueDate,
      pharmacyName: targetPharmacy?.name || inv.pharmacyName || 'صيدلية الشفاء المركزية',
      pharmacistName: targetPharmacy?.pharmacistName || 'د. الصيدلي المدير',
      customerId: targetPharmacy?.customerId || inv.customerId || 'CUST-10452',
      licenseNumber: targetPharmacy?.licenseNumber || 'SY-MOH-4921',
      phone: targetPharmacy?.phone || targetPharmacy?.whatsapp,
      city: targetPharmacy?.city || 'دمشق',
      address: targetPharmacy?.address || 'شارع الصيدلية الرئيسي',
      items,
      subtotal: invoiceTotal,
      discount: 0,
      totalAmount: invoiceTotal,
      paymentStatus: inv.status,
    });
  };

  const handlePrintStatement = () => {
    const targetPharmacy = currentPharmacy || pharmacies[0];
    setPrintModalData({
      invoiceNumber: `STMT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      orderNumber: 'كشف حساب إجمالي',
      alAmeenVoucher: `LEDGER-${targetPharmacy?.customerId || 'CUST-10452'}`,
      date: new Date().toISOString().split('T')[0],
      pharmacyName: targetPharmacy?.name || 'صيدلية الشفاء المركزية',
      pharmacistName: targetPharmacy?.pharmacistName || 'د. محمد بشير الحمصي',
      customerId: targetPharmacy?.customerId || 'CUST-10452',
      licenseNumber: targetPharmacy?.licenseNumber || 'SY-MOH-4921',
      phone: targetPharmacy?.phone,
      city: targetPharmacy?.city || 'دمشق',
      address: targetPharmacy?.address,
      items: filteredInvoices.map((inv) => ({
        code: inv.id,
        name: `فاتورة توريد دوائية (${inv.orderId}) - ${inv.status}`,
        scientificName: `تاريخ الاستحقاق: ${inv.dueDate}`,
        manufacturer: 'مستودع نيومكس المركزي',
        unit: 'سند مالي',
        quantity: 1,
        bonus: 0,
        unitPrice: inv.totalAmount || inv.amount || 0,
        total: inv.totalAmount || inv.amount || 0,
      })),
      subtotal: totalPurchases,
      discount: 0,
      totalAmount: totalPurchases,
      paymentStatus: `الرصيد القائم المستحق: ${formatCurrency(targetPharmacy?.currentBalance || totalUnpaid)}`,
      notes: 'كشف حساب شامل لكافة الفواتير المستحقة والمسددة وفق القيود المحاسبية المعتمدة.',
    });
  };

  // Quick 1-click export for a single invoice
  const handleQuickSingleExport = (inv: Invoice) => {
    const { csvString } = generateAlAmeenSalesInvoiceCSV(
      [inv],
      orders,
      products,
      pharmacies,
      { delimiter: ',', includeHeader: true }
    );
    const dateStr = inv.date ? inv.date.replace(/-/g, '') : '20260914';
    downloadAlAmeenCSV(csvString, `Invoice_${inv.id}_${dateStr}.csv`);
    showToast(`تم تصدير الفاتورة ${inv.id} بتنسيق CSV بنجاح`, 'success');
  };

  const handleOpenExportModal = (targetInv: Invoice | null = null) => {
    setExportTargetInvoice(targetInv);
    setIsExportModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800">
              قسم المحاسبة والمطابقات المالية
            </span>
            <span className="text-xs text-slate-400">
              {currentPharmacy ? currentPharmacy.name : 'الصيدليات'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            فواتير المبيعات وكشف الحساب
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            كشف فواتير التوريد الصادرة ومطابقة السندات النقدية والمدفوعات الرسمية.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleOpenExportModal(null)}
            className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-black flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            title="تصدير الفواتير بتنسيق ملف CSV"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>تصدير الفواتير (CSV)</span>
          </button>

          <button
            type="button"
            onClick={handlePrintStatement}
            className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
            title="طباعة كشف الحساب المالي الرسمي"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span>طباعة كشف الحساب</span>
          </button>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-500 block mb-1">الرصيد القائم المستحق</span>
          <span className="text-2xl font-black text-teal-800">
            {formatCurrency(currentPharmacy?.currentBalance || totalUnpaid)}
          </span>
          <span className="text-[11px] text-slate-400 block mt-2 pt-2 border-t border-slate-100">
            مطابق لقيود الحساب المعتمدة
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-500 block mb-1">سقف التسهيل الائتماني</span>
          <span className="text-2xl font-black text-slate-900">
            {formatCurrency(currentPharmacy?.creditLimit || 15000000)}
          </span>
          <span className="text-[11px] text-emerald-700 block mt-2 pt-2 border-t border-slate-100 font-semibold">
            ضمن الحدود المعتمدة
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-500 block mb-1">إجمالي المشتريات المفوترة</span>
          <span className="text-2xl font-black text-slate-900">
            {formatCurrency(totalPurchases)}
          </span>
          <span className="text-[11px] text-slate-400 block mt-2 pt-2 border-t border-slate-100">
            مجموع الفواتير الرسمية
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-500 block mb-1">عدد الفواتير المسجلة</span>
          <span className="text-2xl font-black text-slate-900">
            {myInvoices.length} فواتير
          </span>
          <span className="text-[11px] text-slate-400 block mt-2 pt-2 border-t border-slate-100">
            جميعها مقيدة في اليومية العامة
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
            statusFilter === 'all' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          كافة الفواتير ({myInvoices.length})
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter('مدفوعة')}
          className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
            statusFilter === 'مدفوعة' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          مسددة بالكامل
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter('مدفوعة جزئياً')}
          className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
            statusFilter === 'مدفوعة جزئياً' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          مسددة جزئياً
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter('غير مدفوعة')}
          className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
            statusFilter === 'غير مدفوعة' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          مستحقة للدفع
        </button>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
              <tr>
                <th className="p-4">رقم الفاتورة</th>
                <th className="p-4">تاريخ الإصدار</th>
                <th className="p-4">تاريخ الاستحقاق</th>
                <th className="p-4">رقم السند المالي</th>
                <th className="p-4">القيمة الإجمالية</th>
                <th className="p-4">المدفوع</th>
                <th className="p-4">المتبقي</th>
                <th className="p-4">حالة السداد</th>
                <th className="p-4 text-center">الإجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="p-4 font-mono font-bold text-slate-900">{inv.id}</td>
                  <td className="p-4 text-slate-600">{inv.date}</td>
                  <td className="p-4 text-slate-600">{inv.dueDate}</td>
                  <td className="p-4 font-mono text-teal-800">{inv.alAmeenVoucher || `VCH-${inv.id.replace('INV-', '')}`}</td>
                  <td className="p-4 font-bold text-slate-900">{formatCurrency(inv.totalAmount || inv.amount || 0)}</td>
                  <td className="p-4 text-emerald-700 font-bold">{formatCurrency(inv.paidAmount)}</td>
                  <td className="p-4 font-black text-rose-700">{formatCurrency(inv.remainingAmount)}</td>
                  <td className="p-4">
                    <StatusBadge status={inv.status} size="sm" />
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedInvoice(inv)}
                        className="px-2.5 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer transition-colors"
                        title="معاينة تفاصيل الفاتورة"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>معاينة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePrintInvoice(inv)}
                        className="px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer transition-colors"
                        title="طباعة الفاتورة الرسمية أصولاً"
                      >
                        <Printer className="w-3.5 h-3.5 text-sky-600" />
                        <span>طباعة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickSingleExport(inv)}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer transition-colors"
                        title="تصدير هذه الفاتورة مباشرة بتنسيق ملف CSV"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>تصدير CSV</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reconciliation Footer Note */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
          <p>
            <strong className="text-slate-900">ملاحظة المطابقة المالية: </strong>
            تمت هيكلة وتوثيق كافة الفواتير والسندات النقدية وفق المعايير المحاسبية الدوائية المعتمدة.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenExportModal(null)}
          className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold flex items-center gap-2 self-start sm:self-auto cursor-pointer shrink-0 transition-colors"
        >
          <FileSpreadsheet className="w-4 h-4 text-teal-700" />
          <span>تخصيص تصدير الفواتير (CSV)</span>
        </button>
      </div>

      {/* Invoice Detail Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-[11px] text-teal-700 font-bold block">فاتورة مبيعات صيدلانية رسمية</span>
                <h3 className="font-mono font-black text-slate-900 text-base">{selectedInvoice.id}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-400 block">الصيدلية:</span>
                <span className="font-bold text-slate-900">{selectedInvoice.pharmacyName}</span>
              </div>
              <div>
                <span className="text-slate-400 block">رقم العميل المعتمد:</span>
                <span className="font-mono font-bold text-teal-800">{selectedInvoice.customerId || currentPharmacy?.customerId || 'DEMO-10452'}</span>
              </div>
              <div>
                <span className="text-slate-400 block">سند القيد المحاسبي:</span>
                <span className="font-mono text-slate-800">{selectedInvoice.alAmeenVoucher || `VCH-${selectedInvoice.id.replace('INV-', '')}`}</span>
              </div>
              <div>
                <span className="text-slate-400 block">تاريخ الفاتورة:</span>
                <span className="text-slate-800">{selectedInvoice.date}</span>
              </div>
            </div>

            {/* Financial Breakdown in Modal */}
            <div className="space-y-2 text-xs pt-2">
              <div className="flex justify-between">
                <span className="text-slate-600">المبلغ الإجمالي للفاتورة:</span>
                <span className="font-bold text-slate-900">{formatCurrency(selectedInvoice.totalAmount || selectedInvoice.amount || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">المبلغ المسدد نقداً/حوالة:</span>
                <span className="text-emerald-700 font-bold">{formatCurrency(selectedInvoice.paidAmount)}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                <span className="font-bold text-slate-900">المبلغ المتبقي ذمة:</span>
                <span className="text-lg font-black text-rose-700">
                  {formatCurrency(selectedInvoice.remainingAmount)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  const inv = selectedInvoice;
                  setSelectedInvoice(null);
                  handleOpenExportModal(inv);
                }}
                className="px-4 py-2 rounded-xl bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                title="تصدير هذه الفاتورة بتنسيق CSV"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>تصدير ملف الفاتورة (CSV)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (selectedInvoice) {
                    handlePrintInvoice(selectedInvoice);
                  }
                }}
                className="px-3.5 py-2 rounded-xl bg-[#0072CE] hover:bg-[#005FA8] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة الفاتورة</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Printable Invoice Sheet & PDF Modal */}
      {printModalData && (
        <OfficialInvoicePrintModal
          data={printModalData}
          onClose={() => setPrintModalData(null)}
        />
      )}

      {/* Al-Ameen 10 CSV Export Modal */}
      <AlAmeenExportModal
        isOpen={isExportModalOpen}
        onClose={() => {
          setIsExportModalOpen(false);
          setExportTargetInvoice(null);
        }}
        invoices={filteredInvoices}
        targetInvoice={exportTargetInvoice}
        orders={orders}
        products={products}
        pharmacies={pharmacies}
        formatCurrency={formatCurrency}
        onExportSuccess={(msg) => showToast(msg, 'success')}
      />
    </div>
  );
};
