import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Order, OrderStatus } from '../../types';
import { StatusBadge } from '../StatusBadge';
import {
  Package,
  RotateCw,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle2,
  Calendar,
  FileText,
  Search,
  AlertCircle,
  Plus,
  Zap,
  Truck,
  ShieldCheck,
  Eye,
} from 'lucide-react';

export const OrdersPage: React.FC = () => {
  const { 
    orders, 
    currentPharmacy, 
    userRole, 
    reorderOrder, 
    setCurrentPage, 
    formatCurrency, 
    setIsCartDrawerOpen,
    openOrderDetails,
    resolveOrderShortage,
  } = useApp();

  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dateRange, setDateRange] = useState('month');

  // Filter orders for currently authenticated pharmacy
  const myOrders = orders.filter((o) => {
    if (userRole === 'pharmacy' && currentPharmacy) {
      return o.pharmacyId === currentPharmacy.id;
    }
    return true;
  });

  const filteredOrders = myOrders.filter((ord) => {
    if (statusFilter !== 'all') {
      if (statusFilter === 'قيد التوصيل') {
        if (ord.status !== 'تم الشحن' && ord.status !== 'قيد التوصيل') return false;
      } else if (statusFilter === 'تم التسليم') {
        if (ord.status !== 'مكتمل' && ord.status !== 'تم التسليم') return false;
      } else if (ord.status !== statusFilter) {
        return false;
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchId = ord.id.toLowerCase().includes(q);
      const matchItems = ord.items.some(
        (i) =>
          i.productName.toLowerCase().includes(q) ||
          i.scientificName?.toLowerCase().includes(q) ||
          i.manufacturer?.toLowerCase().includes(q)
      );
      if (!matchId && !matchItems) return false;
    }
    return true;
  });

  const toggleExpand = (id: string) => {
    setExpandedOrderId((prev) => (prev === id ? null : id));
  };

  const handleReorder = (e: React.MouseEvent, ord: Order) => {
    e.stopPropagation();
    reorderOrder(ord);
    setCurrentPage('/store/cart');
  };

  const filterTabs = [
    { id: 'all', label: 'الكل' },
    { id: 'قيد المراجعة', label: 'قيد المراجعة' },
    { id: 'قيد التجهيز', label: 'قيد التجهيز' },
    { id: 'قيد التوصيل', label: 'قيد التوصيل' },
    { id: 'تم التسليم', label: 'تم التسليم' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6" dir="rtl">
      {/* Page Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800">
              سجل التوريدات الدوائية
            </span>
            <span className="text-xs text-slate-500 font-bold">
              {currentPharmacy ? currentPharmacy.name : 'كافة الصيدليات المعتمدة'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            طلبات الصيدلية
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            متابعة حالة شحن الطلبيات السابقة والجارية، مع ميزة إعادة الطلب المباشر بنفس الأصناف والكميات.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">

          <button type="button" onClick={() => window.print()} className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5">
            <FileText className="w-4 h-4" /> طباعة ملخص الطلبيات / PDF
          </button>
          <select value={dateRange} onChange={e=>setDateRange(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold">
            <option value="month">هذا الشهر</option><option value="3months">آخر 3 أشهر</option><option value="all">كل الفترة</option>
          </select>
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
            className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>طلبية جديدة</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        {/* Search by Order ID or Product Name */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث برقم الطلبية (ORD-) أو اسم الدواء..."
            className="w-full pr-9 pl-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:border-teal-600 focus:outline-none transition-all"
          />
        </div>

        {/* Status filter tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;

            return (
              <div key={order.id} className="transition-colors print:break-inside-avoid">
                {order.status === 'بانتظار موافقة الصيدلية على النقص' && (
                  <div className="mx-5 mt-4 p-4 rounded-xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                    <div>
                      <div className="font-black text-amber-950 text-sm">تنبيه: يوجد نقص في الطلبية</div>
                      <div className="text-xs text-amber-800 mt-1">{order.shortageNotice}</div>
                      {(order.shortageDetails || []).map(s=><div key={s.id} className="text-xs text-amber-900 mt-1">• {s.productName}: المطلوب {s.requestedQty}، المتوفر {s.availableQty}</div>)}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button onClick={(e)=>{e.stopPropagation(); resolveOrderShortage(order.id,'accepted')}} className="px-3 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold">موافق على المتوفر</button>
                      <button onClick={(e)=>{e.stopPropagation(); resolveOrderShortage(order.id,'cancelled')}} className="px-3 py-2 bg-rose-600 text-white rounded-lg text-xs font-bold">إلغاء الطلبية</button>
                    </div>
                  </div>
                )
                {/* Order Summary Row */}
                <div
                  onClick={() => toggleExpand(order.id)}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-800 flex items-center justify-center shrink-0 border border-teal-100">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono font-black text-slate-900 text-sm sm:text-base">
                          {order.id}
                        </span>
                        <StatusBadge status={order.status} size="sm" />
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
                        <span className="font-mono">{order.date}</span>
                        <span>•</span>
                        <span className="font-bold text-slate-700">{order.items.length} أصناف دوائية</span>
                        <span>•</span>
                        <span>توصيل متوقع: {order.estimatedDelivery}</span>
                        {order.syncedToAlAmeen && (
                          <>
                            <span>•</span>
                            <span className="text-teal-700 font-bold bg-teal-50 px-2 py-0.5 rounded text-[10px] font-mono">
                              Al-Ameen Synced
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 flex-wrap">
                    <div className="text-right sm:text-left">
                      <span className="text-[10px] text-slate-400 block font-semibold">إجمالي الطلبية</span>
                      <span className="text-sm sm:text-base font-black text-slate-900 font-mono">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openOrderDetails(order);
                      }}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                      title="عرض وثيقة الطلب الكاملة ومخطط التتبع والاعتماد"
                    >
                      <Eye className="w-3.5 h-3.5 text-teal-700" />
                      <span>عرض الطلب</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleReorder(e, order)}
                      className="px-3 py-1.5 rounded-xl border border-teal-600/30 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                      title="إعادة نفس الطلبية إلى سلة المشتريات"
                    >
                      <RotateCw className="w-3.5 h-3.5 text-teal-700" />
                      <span>إعادة الطلب</span>
                    </button>

                    <div className="text-slate-400 p-1">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Order Items Details */}
                {isExpanded && (
                  <div className="p-5 pt-0 bg-slate-50/50 border-t border-slate-100 space-y-4 text-xs animate-in fade-in">
                    <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <h4 className="font-bold text-slate-900">قائمة الأدوية المعتمدة في هذه الفاتورة:</h4>
                        <span className="text-[11px] text-slate-500 font-mono">
                          وجهة التسليم: {order.address}
                        </span>
                      </div>

                      <div className="divide-y divide-slate-100">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="py-2.5 flex items-center justify-between gap-3">
                            <div className="space-y-0.5">
                              <span className="font-bold text-slate-900 block">{item.productName}</span>
                              <span className="text-[11px] text-slate-500 font-mono">
                                {item.scientificName} • {item.manufacturer}
                              </span>
                            </div>

                            <div className="text-left flex items-center gap-6">
                              <div className="text-center font-mono">
                                <span className="font-bold text-slate-800 block text-xs">
                                  {item.quantity} {item.unit}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  × {formatCurrency(item.unitPrice)}
                                </span>
                              </div>

                              <span className="font-mono font-black text-slate-900 min-w-[90px] text-left">
                                {formatCurrency(item.subtotal)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {order.notes && (
                        <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-lg">
                          <span className="font-bold text-slate-800">ملاحظات الصيدلية للمستودع: </span>
                          {order.notes}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Package className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-base text-slate-800">لا توجد طلبيات مطابقة للبحث</h3>
            <p className="text-xs text-slate-500">جرب تغيير حالة التصفية أو مسح كلمات البحث.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
          >
            إعادة تعيين التصفية
          </button>
        </div>
      )}
    </div>
  );
};
