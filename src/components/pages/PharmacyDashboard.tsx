import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  CreditCard,
  Package,
  Calendar,
  ShieldCheck,
  Building2,
  PlusCircle,
  FileText,
  PhoneCall,
  ArrowLeft,
  RotateCw,
  Zap,
  TrendingUp,
  Percent,
  CheckCircle2,
  AlertTriangle,
  Eye,
} from 'lucide-react';
import { StatusBadge } from '../StatusBadge';

export const PharmacyDashboard: React.FC = () => {
  const {
    currentPharmacy,
    orders,
    invoices,
    setCurrentPage,
    reorderOrder,
    formatCurrency,
    openOrderDetails,
  } = useApp();

  if (!currentPharmacy) {
    return null;
  }

  // Filter orders for this pharmacy
  const pharmacyOrders = orders.filter((o) => o.pharmacyId === currentPharmacy.id);
  const recentOrders = pharmacyOrders.slice(0, 5);

  // Financial calculations
  const totalPurchases = pharmacyOrders.reduce((sum, o) => sum + o.totalAmount, 0) + 12850000;
  const remainingCredit = Math.max(0, currentPharmacy.creditLimit - currentPharmacy.currentBalance);
  const creditUsagePercent = Math.min(
    100,
    Math.round((currentPharmacy.currentBalance / currentPharmacy.creditLimit) * 100)
  );

  // Monthly purchases chart data for clean visual
  const monthlyData = [
    { month: 'أيار', amount: 3200000, height: '45%' },
    { month: 'حزيران', amount: 4100000, height: '60%' },
    { month: 'تموز', amount: 3800000, height: '55%' },
    { month: 'آب', amount: 5200000, height: '80%' },
    { month: 'أيلول', amount: 4900000, height: '75%' },
    { month: 'تشرين الأول (الحالي)', amount: 6150000, height: '95%', active: true },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8" dir="rtl">
      {/* 9. Welcome & Credential Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-100 text-teal-800 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              حساب صيدلية موثق
            </span>
            <span className="text-xs font-mono font-bold text-teal-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
              كود العميل: {currentPharmacy.customerId}
            </span>
            <span className="text-xs font-mono text-slate-500">
              رقم الحساب المالي: {currentPharmacy.alAmeenAccountId}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            مرحباً، {currentPharmacy.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            الصيدلي المسؤول: <span className="text-slate-800 font-bold">{currentPharmacy.pharmacistName}</span> • ترخيص النقابة: <span className="font-mono text-slate-700">{currentPharmacy.licenseNumber}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setCurrentPage('quick-order')}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            <span>طلب سريع</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentPage('products')}
            className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>طلب جديد من الدليل</span>
          </button>
        </div>
      </div>

      {/* 10. FINANCIAL OVERVIEW: 4 Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: الرصيد الحالي */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs text-right space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold">الرصيد القائم المستحق</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-700 font-mono">
            {formatCurrency(currentPharmacy.currentBalance)}
          </div>
          <div className="text-[11px] text-slate-400">مجموع الفواتير غير المسددة</div>
        </div>

        {/* Card 2: سقف الائتمان */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs text-right space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold">سقف الائتمان المعتمد</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono">
            {formatCurrency(currentPharmacy.creditLimit)}
          </div>
          <div className="text-[11px] text-slate-400">الحد الائتماني من إدارة المستودع</div>
        </div>

        {/* Card 3: المتبقي من الائتمان */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs text-right space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold">المتبقي من الائتمان</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-700 font-mono">
            {formatCurrency(remainingCredit)}
          </div>
          <div className="text-[11px] text-slate-400">متاح لطلبيات الأدوية الفورية</div>
        </div>

        {/* Card 4: إجمالي المشتريات */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs text-right space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold">إجمالي المشتريات</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-sky-800 font-mono">
            {formatCurrency(totalPurchases)}
          </div>
          <div className="text-[11px] text-slate-400">إجمالي سحوبات الصيدلية التراكمية</div>
        </div>
      </div>

      {/* Credit Utilization Bar & Monthly Purchases Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Credit Utilization Bar */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900">مؤشر استهلاك الائتمان</h3>
            <span className="font-mono text-xs font-bold text-slate-700">
              {creditUsagePercent}% مستهلك
            </span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden p-0.5 border border-slate-200">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                creditUsagePercent > 85
                  ? 'bg-rose-500'
                  : creditUsagePercent > 65
                  ? 'bg-amber-500'
                  : 'bg-teal-600'
              }`}
              style={{ width: `${creditUsagePercent}%` }}
            />
          </div>

          <div className="flex justify-between text-[11px] text-slate-500 pt-1">
            <span>مستخدم: {formatCurrency(currentPharmacy.currentBalance)}</span>
            <span>السقف: {formatCurrency(currentPharmacy.creditLimit)}</span>
          </div>

          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 text-xs text-slate-600 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
            <span>حساب صيدليتكم في وضع ممتاز، يمكنك الاستمرار بإنشاء الطلبيات بالآجل.</span>
          </div>
        </div>

        {/* Purchases over recent months chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-slate-900">حركة المشتريات الشهرية (ل.س)</h3>
              <p className="text-[11px] text-slate-500">حجم التوريد خلال الأشهر الستة الأخيرة</p>
            </div>
            <button
              type="button"
              onClick={() => setCurrentPage('invoices')}
              className="text-xs font-bold text-teal-700 hover:underline"
            >
              كشف الحساب التفصيلي ←
            </button>
          </div>

          {/* Clean Restrained Visual Bars */}
          <div className="h-36 pt-6 flex items-end justify-between gap-3 border-b border-slate-100 pb-2">
            {monthlyData.map((item, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <span className="text-[10px] font-mono text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  {(item.amount / 1000000).toFixed(1)}M
                </span>
                <div
                  style={{ height: item.height }}
                  className={`w-full max-w-[42px] rounded-t-lg transition-all ${
                    item.active
                      ? 'bg-teal-600 group-hover:bg-teal-700'
                      : 'bg-slate-200 group-hover:bg-teal-200'
                  }`}
                />
                <span className="text-[11px] text-slate-600 font-semibold truncate max-w-full">
                  {item.month}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <h3 className="text-xs font-bold text-slate-500 mb-3">إجراءات سريعة</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          <button
            type="button"
            onClick={() => setCurrentPage('products')}
            className="p-3.5 rounded-xl bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 font-bold text-slate-800 text-center transition-all flex flex-col items-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-5 h-5 text-teal-700" />
            <span>طلب جديد</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentPage('quick-order')}
            className="p-3.5 rounded-xl bg-amber-50/60 hover:bg-amber-50 border border-amber-200 hover:border-amber-300 font-bold text-amber-900 text-center transition-all flex flex-col items-center gap-2 cursor-pointer"
          >
            <Zap className="w-5 h-5 text-amber-600" />
            <span>طلب سريع</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentPage('invoices')}
            className="p-3.5 rounded-xl bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 font-bold text-slate-800 text-center transition-all flex flex-col items-center gap-2 cursor-pointer"
          >
            <FileText className="w-5 h-5 text-teal-700" />
            <span>عرض الفواتير</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentPage('invoices')}
            className="p-3.5 rounded-xl bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 font-bold text-slate-800 text-center transition-all flex flex-col items-center gap-2 cursor-pointer"
          >
            <CreditCard className="w-5 h-5 text-teal-700" />
            <span>كشف حساب</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentPage('profile')}
            className="p-3.5 rounded-xl bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 font-bold text-slate-800 text-center transition-all flex flex-col items-center gap-2 cursor-pointer col-span-2 sm:col-span-1"
          >
            <Building2 className="w-5 h-5 text-teal-700" />
            <span>تفضيلات الصيدلية</span>
          </button>
        </div>
      </div>

      {/* Recent Orders Section with Reorder button */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900">سجل آخر الطلبيات</h2>
            <p className="text-xs text-slate-500">حالة التجهيز، المبالغ، وإمكانية إعادة الطلب المباشر</p>
          </div>
          <button
            type="button"
            onClick={() => setCurrentPage('orders')}
            className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1 cursor-pointer"
          >
            <span>كل الطلبيات ({pharmacyOrders.length})</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Table representation */}
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5">رقم الطلبية</th>
                <th className="p-3.5">التاريخ</th>
                <th className="p-3.5">عدد الأصناف</th>
                <th className="p-3.5">إجمالي الطلبية</th>
                <th className="p-3.5">الحالة</th>
                <th className="p-3.5 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-slate-900">
                    {ord.id}
                  </td>
                  <td className="p-3.5 text-slate-600 font-mono">
                    {ord.date}
                  </td>
                  <td className="p-3.5 text-slate-700 font-bold">
                    {ord.items.length} أصناف
                  </td>
                  <td className="p-3.5 font-mono font-black text-slate-900">
                    {formatCurrency(ord.totalAmount)}
                  </td>
                  <td className="p-3.5">
                    <StatusBadge status={ord.status} size="sm" />
                  </td>
                  <td className="p-3.5 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => reorderOrder(ord)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-teal-50 hover:border-teal-400 text-teal-800 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        title="إعادة طلب نفس المنتجات"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>إعادة الطلب</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openOrderDetails(ord)}
                        className="px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-800 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                        title="عرض تفاصيل ومحتويات الطلبية"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>عرض الطلب</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
