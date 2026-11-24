import React, { useMemo, useState } from 'react';
import { FileDown, CalendarRange, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Order } from '../types';

const escapeHtml = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char] || char));

const toDateInput = (date: Date) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

const orderDate = (order: Order) => {
  const parsed = new Date(order.createdAt || order.date);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const AdminOrderReports: React.FC = () => {
  const { orders, pharmacies, formatCurrency, showToast } = useApp();
  const today = new Date();
  const monthAgo = new Date(today);
  monthAgo.setDate(monthAgo.getDate() - 30);
  const [fromDate, setFromDate] = useState(toDateInput(monthAgo));
  const [toDate, setToDate] = useState(toDateInput(today));
  const [pharmacyId, setPharmacyId] = useState('all');
  const [includeTopProducts, setIncludeTopProducts] = useState(false);

  const filteredOrders = useMemo(() => orders.filter((order) => {
    const date = orderDate(order);
    if (!date) return false;
    const day = toDateInput(date);
    return day >= fromDate && day <= toDate && (pharmacyId === 'all' || order.pharmacyId === pharmacyId);
  }), [orders, fromDate, toDate, pharmacyId]);

  const generatePdf = () => {
    if (!fromDate || !toDate || fromDate > toDate) {
      showToast('يرجى تحديد فترة زمنية صحيحة.', 'warning');
      return;
    }
    if (!filteredOrders.length) {
      showToast('لا توجد طلبات ضمن الفترة المحددة.', 'warning');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showToast('يرجى السماح بفتح النوافذ المنبثقة لتنزيل التقرير.', 'error');
      return;
    }

    const grouped = new Map<string, Order[]>();
    filteredOrders.forEach((order) => {
      const key = order.pharmacyId || order.pharmacyName || 'unknown';
      grouped.set(key, [...(grouped.get(key) || []), order]);
    });

    const pharmacySections = Array.from(grouped.entries()).map(([key, pharmacyOrders]) => {
      const pharmacyName = pharmacyOrders[0]?.pharmacyName || pharmacies.find((p) => p.id === key)?.name || 'صيدلية غير معروفة';
      const cards = pharmacyOrders.map((order) => {
        const items = order.items.map((item) => `<tr><td>${escapeHtml(item.productName)}</td><td>${escapeHtml(item.manufacturer)}</td><td>${Number(item.quantity || 0)}</td><td>${escapeHtml(item.unit)}</td><td>${escapeHtml(formatCurrency(item.unitPrice))}</td><td>${escapeHtml(formatCurrency(item.subtotal))}</td></tr>`).join('');
        return `<article class="order"><div class="order-head"><strong>${escapeHtml(order.id)}</strong><span>${escapeHtml(order.date)}</span><b>${escapeHtml(order.status)}</b></div><table><thead><tr><th>المنتج</th><th>الشركة</th><th>الكمية</th><th>الوحدة</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead><tbody>${items}</tbody></table><div class="total">إجمالي الطلب: ${escapeHtml(formatCurrency(order.totalAmount))} ل.س</div>${order.notes ? `<p class="note">ملاحظات: ${escapeHtml(order.notes)}</p>` : ''}</article>`;
      }).join('');
      return `<section class="pharmacy"><div class="pharmacy-title"><h2>${escapeHtml(pharmacyName)}</h2><span>عدد الطلبات: ${pharmacyOrders.length}</span></div>${cards}</section>`;
    }).join('');

    const deliveredStatuses = new Set(['تم التسليم', 'مكتمل']);
    const productTotals = new Map<string, { name: string; manufacturer: string; quantity: number; orders: number }>();
    if (includeTopProducts) {
      filteredOrders.filter((order) => deliveredStatuses.has(order.status)).forEach((order) => {
        order.items.forEach((item) => {
          const key = item.productId || item.productName;
          const current = productTotals.get(key) || { name: item.productName, manufacturer: item.manufacturer || '', quantity: 0, orders: 0 };
          current.quantity += Number(item.quantity || 0);
          current.orders += 1;
          productTotals.set(key, current);
        });
      });
    }
    const topProducts = Array.from(productTotals.values()).sort((a, b) => b.quantity - a.quantity).slice(0, 15);
    const topProductsHtml = includeTopProducts ? `<section class="top-products"><h2>الأكثر مبيعاً (الطلبات المسلّمة فقط)</h2>${topProducts.length ? `<table><thead><tr><th>#</th><th>اسم المنتج</th><th>الشركة</th><th>إجمالي الكمية المسلّمة</th></tr></thead><tbody>${topProducts.map((p, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(p.name)}</td><td>${escapeHtml(p.manufacturer)}</td><td>${p.quantity}</td></tr>`).join('')}</tbody></table>` : '<p>لا توجد طلبات مسلّمة ضمن الفترة المحددة لحساب الأكثر مبيعاً.</p>'}</section>` : '';

    const totalValue = filteredOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
    const pharmacyLabel = pharmacyId === 'all' ? 'جميع الصيدليات' : pharmacies.find((p) => p.id === pharmacyId)?.name || 'صيدلية محددة';
    printWindow.document.open();
    printWindow.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير طلبات NEWMAX</title><style>
      @page{size:A4;margin:14mm}*{box-sizing:border-box}body{font-family:Arial,Tahoma,sans-serif;color:#172033;margin:0;font-size:11px}header{border-bottom:3px solid #0f766e;padding-bottom:12px;margin-bottom:18px}h1{font-size:22px;margin:0 0 8px;color:#0f766e}header p{margin:3px 0;color:#475569}.summary{display:flex;gap:10px;margin:14px 0 20px}.summary div{border:1px solid #cbd5e1;border-radius:8px;padding:10px;flex:1}.summary strong{display:block;font-size:16px;margin-top:4px}.pharmacy{margin:20px 0;break-inside:avoid}.pharmacy-title{display:flex;justify-content:space-between;align-items:center;background:#e6f4f1;border-right:4px solid #0f766e;padding:9px 12px;margin-bottom:10px}.pharmacy-title h2{font-size:15px;margin:0}.pharmacy-title span{font-weight:bold}.order{border:1px solid #cbd5e1;border-radius:8px;padding:10px;margin:10px 0;break-inside:avoid}.order-head{display:flex;gap:16px;justify-content:space-between;margin-bottom:8px}.order-head b{color:#0f766e}table{width:100%;border-collapse:collapse;margin:7px 0}th,td{border:1px solid #cbd5e1;padding:6px;text-align:right}th{background:#f1f5f9}.total{font-weight:bold;text-align:left;margin-top:8px}.note{color:#475569}.top-products{margin-top:24px;break-inside:avoid}.top-products h2{font-size:16px;color:#0f766e;border-bottom:1px solid #cbd5e1;padding-bottom:8px}.footer{margin-top:25px;padding-top:8px;border-top:1px solid #cbd5e1;color:#64748b;text-align:center}@media print{.order,.pharmacy-title,table{break-inside:avoid}}
      </style></head><body><header><h1>NEWMAX | تقرير طلبات المستودع</h1><p>النطاق: ${escapeHtml(pharmacyLabel)}</p><p>الفترة: ${escapeHtml(fromDate)} — ${escapeHtml(toDate)}</p><p>تاريخ إنشاء التقرير: ${escapeHtml(new Date().toLocaleString('ar-IQ'))}</p></header><div class="summary"><div>عدد الطلبات<strong>${filteredOrders.length}</strong></div><div>عدد الصيدليات<strong>${grouped.size}</strong></div><div>القيمة الإجمالية<strong>${escapeHtml(formatCurrency(totalValue))} ل.س</strong></div></div>${pharmacySections}${topProductsHtml}<div class="footer">NEWMAX — منصة التوريد الدوائي بالجملة والصيدليات</div><script>window.onload=()=>setTimeout(()=>window.print(),350);</script></body></html>`);
    printWindow.document.close();
    showToast('تم تجهيز التقرير. اختر «حفظ كملف PDF» من نافذة الطباعة.', 'success');
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <FileDown className="w-5 h-5 text-teal-700" />
        <div>
          <h3 className="font-black text-sm text-slate-900">تقارير الطلبات PDF</h3>
          <p className="text-[11px] text-slate-500">تقرير مجمّع حسب الصيدلية مع عدد طلباتها وتفاصيل كل طلب.</p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label className="text-xs font-bold text-slate-700 space-y-1">من تاريخ<input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-full mt-1 rounded-lg border border-slate-300 bg-white p-2 font-normal" /></label>
        <label className="text-xs font-bold text-slate-700 space-y-1">إلى تاريخ<input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-full mt-1 rounded-lg border border-slate-300 bg-white p-2 font-normal" /></label>
        <label className="text-xs font-bold text-slate-700 space-y-1">الصيدلية<select value={pharmacyId} onChange={(e) => setPharmacyId(e.target.value)} className="w-full mt-1 rounded-lg border border-slate-300 bg-white p-2"><option value="all">جميع الصيدليات</option>{pharmacies.map((pharmacy) => <option key={pharmacy.id} value={pharmacy.id}>{pharmacy.name}</option>)}</select></label>
      </div>
      <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
        <input type="checkbox" checked={includeTopProducts} onChange={(e) => setIncludeTopProducts(e.target.checked)} className="mt-0.5 accent-teal-700" />
        <span><strong className="flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5" /> إظهار أكثر المنتجات مبيعاً</strong><span className="block text-[11px] text-slate-500 mt-0.5">للصيدلية المحددة أو لجميع الصيدليات حسب الاختيار أعلاه. يعتمد الحساب على الطلبات المسلّمة فقط.</span></span>
      </label>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-500">الطلبات المطابقة: <strong className="text-slate-900">{filteredOrders.length}</strong></span>
        <button type="button" onClick={generatePdf} className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center gap-2"><FileDown className="w-4 h-4" /> إنشاء تقرير PDF</button>
      </div>
    </section>
  );
};
