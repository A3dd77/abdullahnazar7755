import React, { useState, useMemo } from 'react';
import { 
  X, CheckCircle, AlertTriangle, XCircle, Edit3, Printer, Phone, 
  Clock, MapPin, Building2, Package, Sparkles, MessageCircle, 
  Trash2, RefreshCw, Send, ShieldAlert, FileText, ChevronDown, ChevronUp
} from 'lucide-react';
import { Order, OrderItem, PharmacyAccount } from '../types';
import { StatusBadge } from './StatusBadge';
import { useApp } from '../context/AppContext';
import { OfficialInvoicePrintModal } from './OfficialInvoicePrintModal';

interface OrderDetailsModalProps {
  order: Order | null;
  onClose: () => void;
}

export const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({ order, onClose }) => {
  const { 
    userRole, 
    pharmacies, 
    formatCurrency, 
    approveOrder, 
    rejectOrder, 
    modifyOrderItems, 
    reorderOrder,
    showToast,
    recordOrderShortage,
    updateOrderStatus
  } = useApp();

  // Sub-modal states
  const [showApprovalModal, setShowApprovalModal] = useState<boolean>(false);
  const [showRejectionModal, setShowRejectionModal] = useState<boolean>(false);
  const [isEditingItems, setIsEditingItems] = useState<boolean>(false);
  const [showActivityLog, setShowActivityLog] = useState<boolean>(false);
  const [showShortageModal, setShowShortageModal] = useState(false);
  const [shortageRows, setShortageRows] = useState<Record<string, {available:number; reason:string}>>({});

  // Approval form state
  const [approvalNotes, setApprovalNotes] = useState<string>('');
  const [showOfficialPrintSheet, setShowOfficialPrintSheet] = useState<boolean>(false);

  // Rejection form state
  const [rejectionReason, setRejectionReason] = useState<string>('بعض الأصناف غير متوفرة');
  const [customRejectionNotes, setCustomRejectionNotes] = useState<string>('');

  // Edit items state (copy of items for modification)
  const [editableItems, setEditableItems] = useState<OrderItem[]>([]);
  const [modificationAdminNote, setModificationAdminNote] = useState<string>('');

  // Sync editable items when order changes or edit mode toggled
  React.useEffect(() => {
    if (order) {
      setEditableItems(order.items.map(item => ({ ...item })));
      setModificationAdminNote(order.modificationNote || '');
    }
  }, [order, isEditingItems]);

  // Find pharmacy for credit calculation
  const pharmacy = useMemo<PharmacyAccount | undefined>(() => {
    if (!order) return undefined;
    return pharmacies.find(p => p.id === order.pharmacyId || p.customerId === order.customerId);
  }, [order, pharmacies]);

  if (!order) return null;

  // Financial calculations
  const creditLimit = pharmacy?.creditLimit || 10000000;
  const currentBalance = pharmacy?.currentBalance || 0;
  const availableCredit = Math.max(0, creditLimit - currentBalance);
  const orderTotal = isEditingItems 
    ? editableItems.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0)
    : order.totalAmount;
  const expectedBalanceAfterOrder = currentBalance + orderTotal;
  const exceedsCreditLimit = expectedBalanceAfterOrder > creditLimit;

  // Handle item quantity change in edit mode
  const handleQuantityChange = (index: number, newQty: number) => {
    const validQty = Math.max(1, newQty);
    setEditableItems(prev => prev.map((item, idx) => {
      if (idx === index) {
        return {
          ...item,
          quantity: validQty,
          subtotal: item.unitPrice * validQty,
          wasModified: validQty !== (item.originalQuantity ?? item.quantity)
        };
      }
      return item;
    }));
  };

  // Remove item in edit mode
  const handleRemoveItem = (index: number) => {
    if (editableItems.length <= 1) {
      showToast('لا يمكن حذف كافة الأصناف من الطلبية.', 'warning');
      return;
    }
    setEditableItems(prev => prev.filter((_, idx) => idx !== index));
  };

  // Toggle item availability in edit mode
  const handleToggleAvailability = (index: number) => {
    setEditableItems(prev => prev.map((item, idx) => {
      if (idx === index) {
        const nextStatus = item.availabilityStatus === 'available' ? 'unavailable' : 'available';
        return { ...item, availabilityStatus: nextStatus };
      }
      return item;
    }));
  };

  // Save modified items
  const handleSaveModifications = () => {
    modifyOrderItems(order.id, editableItems, modificationAdminNote);
    setIsEditingItems(false);
  };

  // Confirm Approval
  const handleConfirmApproval = () => {
    approveOrder(order.id, approvalNotes);
    setShowApprovalModal(false);
  };

  // Confirm Rejection
  const handleConfirmRejection = () => {
    if (!rejectionReason) {
      showToast('يرجى تحديد سبب الرفض.', 'warning');
      return;
    }
    rejectOrder(order.id, rejectionReason, customRejectionNotes);
    setShowRejectionModal(false);
  };

  const canCancelApprovedOrder = isAdmin && ['تم اعتماد الطلب', 'قيد التجهيز', 'جاهز للتسليم', 'خرج للتوصيل'].includes(order.status);
  const handleCancelApprovedOrder = () => {
    const reason = window.prompt('اكتب سبب إلغاء الطلبية المعتمدة:');
    if (!reason || !reason.trim()) {
      showToast('يجب كتابة سبب الإلغاء حتى يتم حفظه في سجل الطلب.', 'warning');
      return;
    }
    if (!window.confirm('هل أنت متأكد من إلغاء هذه الطلبية؟ سيتم تحرير الكميات المحجوزة وتسجيل السبب.')) return;
    updateOrderStatus(order.id, 'ملغى', reason.trim());
  };

  // WhatsApp formatted string
  const handleOpenWhatsApp = () => {
    const lines = [
      `السلام عليكم د. ${order.pharmacistName || pharmacy?.pharmacistName || 'المحترم'}،`,
      `تحية طيبة من مستودع NEWMAX للتوريدات الدوائية والتجميلية، بخصوص طلبيتكم رقم (${order.id}):`,
      `الحالة: ${order.status}`,
      `قيمة الطلب: ${formatCurrency(order.totalAmount)} ل.س`,
      `عدد الأصناف: ${order.items.length} صنف`,
      '--------------------------------',
      order.wasModifiedByWarehouse ? `تنويه: تم إجراء تعديل في الكميات (${order.modificationNote || 'حسب المتوفر بالمستودع'}).` : '',
      'هل ترغبون في تأكيد التوريد مع جولة التوزيع القادمة؟'
    ].filter(Boolean).join('\n');

    const cleanPhone = (order.phone || pharmacy?.phone || '+963987654321').replace(/[^0-9]/g, '');
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(lines)}`;
    window.open(url, '_blank');
  };

  const handlePrint = () => {
    setShowOfficialPrintSheet(true);
  };

  const isAdmin = userRole === 'admin';
  const canModifyOrApprove = isAdmin && (order.status === 'قيد المراجعة' || order.status === 'بانتظار تعديل الصيدلية');
  const canRecordShortage = isAdmin && ['تم اعتماد الطلب','تمت الموافقة والتصدير','قيد التجهيز'].includes(order.status);
  const openShortage = () => {
    const initial: Record<string,{available:number;reason:string}> = {};
    order.items.forEach(i => { initial[i.productId] = {available: Math.min(i.quantity, i.quantity), reason:'نفاد/عدم كفاية المخزون'}; });
    setShortageRows(initial); setShowShortageModal(true);
  };
  const submitShortage = () => {
    const rows = order.items.filter(i => (shortageRows[i.productId]?.available ?? i.quantity) < i.quantity)
      .map(i => ({id:`short-${i.productId}-${Date.now()}`, productId:i.productId, productName:i.productName,
        requestedQty:i.quantity, availableQty:shortageRows[i.productId]?.available ?? 0,
        reason:shortageRows[i.productId]?.reason || 'نقص مخزون', createdAt:new Date().toISOString()}));
    if (!rows.length) { showToast('يجب تحديد كمية متوفرة أقل من الكمية المطلوبة لصنف واحد على الأقل.', 'warning'); return; }
    recordOrderShortage(order.id, rows); setShowShortageModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white">
      <div 
        id="order-details-modal"
        className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:border-none print:rounded-none"
      >
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 text-white border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">            {canRecordShortage && (
              <button onClick={openShortage} className="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> تسجيل نقص / إلغاء الاعتماد
              </button>
            )}

                <h2 className="text-xl font-bold tracking-tight text-white">تفاصيل الطلبية #{order.id}</h2>
                <StatusBadge status={order.status} size="sm" />
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                تاريخ وتوقيت التقديم: {order.date} • العميل: {order.pharmacyName} ({order.customerId})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              title="طباعة إشعار الطلب"
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors border border-slate-700 hidden sm:flex items-center gap-1.5 text-xs font-medium"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              aria-label="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Warning / Notice Banners */}
        {order.wasModifiedByWarehouse && (
          <div className="px-6 py-3 bg-amber-50 border-b border-amber-200 flex items-start gap-3 text-amber-900 shrink-0">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm">
              <span className="font-bold text-amber-950">تم تعديل هذا الطلب من قبل إدارة المستودع.</span>
              {order.modificationNote && (
                <span className="mr-1 text-amber-800">ملاحظة التعديل: "{order.modificationNote}"</span>
              )}
            </div>
          </div>
        )}

        {order.status === 'مرفوض' && (
          <div className="px-6 py-3 bg-rose-50 border-b border-rose-200 flex items-start gap-3 text-rose-900 shrink-0">
            <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm">
              <span className="font-bold text-rose-950">تم رفض هذه الطلبية من قبل إدارة المستودع.</span>
              {order.rejectionReason && (
                <span className="mr-1">السبب: <strong>{order.rejectionReason}</strong></span>
              )}
              {order.rejectionNotes && (
                <p className="text-xs text-rose-700 mt-0.5">تفاصيل الملاحظة: {order.rejectionNotes}</p>
              )}
            </div>
          </div>
        )}

        {exceedsCreditLimit && order.status === 'قيد المراجعة' && (
          <div className="px-6 py-3 bg-red-50 border-b border-red-200 flex items-start gap-3 text-red-900 shrink-0">
            <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm">
              <span className="font-bold text-red-950">تحذير مالي رقابي:</span> قيمة هذا الطلب تتجاوز الرصيد المتبقي لسقف ائتمان الصيدلية ({formatCurrency(availableCredit)} ل.س متاح مقابل {formatCurrency(orderTotal)} ل.س مطلوب).
            </div>
          </div>
        )}

        {/* Scrollable Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">

          {/* Action Toolbar for Admin */}
          {isAdmin && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">إجراءات إدارة المستودع:</span>
                {order.status === 'قيد المراجعة' && (
                  <span className="text-xs text-amber-700 bg-amber-100/60 px-2 py-0.5 rounded-md font-medium">
                    الطلب بانتظار قرار الإدارة
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {canModifyOrApprove && !isEditingItems && (
                  <>
                    <button
                      onClick={() => setShowApprovalModal(true)}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium text-xs sm:text-sm flex items-center gap-1.5 shadow-sm transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>اعتماد الطلب</span>
                    </button>
                    <button
                      onClick={() => setShowRejectionModal(true)}
                      className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-medium text-xs sm:text-sm flex items-center gap-1.5 shadow-sm transition-colors"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>رفض الطلب</span>
                    </button>
                    <button
                      onClick={() => setIsEditingItems(true)}
                      className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-xs sm:text-sm flex items-center gap-1.5 shadow-sm transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>تعديل الأصناف / الكميات</span>
                    </button>
                  </>
                )}

                {isEditingItems && (
                  <>
                    <button
                      onClick={handleSaveModifications}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium text-xs sm:text-sm flex items-center gap-1.5 shadow-sm transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>حفظ تعديلات المستودع</span>
                    </button>
                    <button
                      onClick={() => {
                        setEditableItems(order.items.map(i => ({ ...i })));
                        setIsEditingItems(false);
                      }}
                      className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-medium text-xs sm:text-sm transition-colors"
                    >
                      إلغاء التعديل
                    </button>
                  </>
                )}

                <button
                  onClick={handleOpenWhatsApp}
                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>تواصل WhatsApp</span>
                </button>

                {canCancelApprovedOrder && (
                  <button
                    type="button"
                    onClick={handleCancelApprovedOrder}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>إلغاء الطلب المعتمد</span>
                  </button>
                )}

                <a
                  href={`tel:${order.phone || pharmacy?.phone}`}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors"
                >
                  <Phone className="w-4 h-4 text-slate-600" />
                  <span>اتصال</span>
                </a>
              </div>
            </div>
          )}

          {/* Pharmacy View Action Bar */}
          {!isAdmin && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-xs font-semibold text-slate-600">خيارات الصيدلية للطلبية:</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    reorderOrder(order);
                    onClose();
                  }}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>إعادة طلب هذه المواد إلى السلة</span>
                </button>
                <button
                  onClick={handleOpenWhatsApp}
                  className="px-3 py-1.5 bg-white hover:bg-slate-100 text-emerald-700 border border-emerald-300 rounded-lg text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>متابعة مع المستودع عبر WhatsApp</span>
                </button>
              </div>
            </div>
          )}

          {/* Pharmacy Info & Financial Overview Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Pharmacy Details Card */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span>بيانات الصيدلية المسجلة</span>
                </div>
                <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full font-mono font-medium">
                  {order.customerId}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div>
                  <span className="text-slate-400 block text-xs">اسم الصيدلية:</span>
                  <span className="font-semibold text-slate-800">{order.pharmacyName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">الصيدلي المسؤول:</span>
                  <span className="font-semibold text-slate-800">{order.pharmacistName || pharmacy?.pharmacistName || 'د. الصيدلي المسؤول'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">رقم الهاتف / الواتساب:</span>
                  <span className="font-mono text-slate-800 dir-ltr inline-block font-medium">{order.phone || pharmacy?.phone}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">المدينة والمنطقة:</span>
                  <span className="text-slate-800 font-medium">{order.city || pharmacy?.city || 'دمشق'}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-400 block text-xs">عنوان التسليم التفصيلي:</span>
                  <span className="text-slate-800 flex items-center gap-1 font-medium mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {order.address || pharmacy?.address}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">جولة التوزيع:</span>
                  <span className="text-slate-800 font-medium flex items-center gap-1 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {order.deliveryShift || 'جولة التوزيع الصباحية'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">طريقة السداد:</span>
                  <span className="text-slate-800 font-medium">{order.paymentMethod || 'آجل على الحساب'}</span>
                </div>
              </div>

              {order.notes && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs font-semibold text-slate-600 block">ملاحظات الصيدلية مع الطلب:</span>
                  <p className="text-xs text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-100 mt-1">
                    {order.notes}
                  </p>
                </div>
              )}
            </div>

            {/* Financial Status & Accounting Separation Card */}
            <div className="lg:col-span-5 bg-gradient-to-br from-slate-50 to-slate-100/70 border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                  <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span>الوضع المالي وسقف الائتمان</span>
                  </div>
                  <span className="text-xs text-slate-500 font-medium">سجل الحساب</span>
                </div>

                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">الرصيد المدين الحالي:</span>
                    <span className="font-bold text-slate-900 font-mono">{formatCurrency(currentBalance)} ل.س</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">سقف الائتمان المعتمد:</span>
                    <span className="font-bold text-slate-900 font-mono">{formatCurrency(creditLimit)} ل.س</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">الرصيد الائتماني المتاح:</span>
                    <span className={`font-bold font-mono ${availableCredit < orderTotal ? 'text-rose-600' : 'text-emerald-700'}`}>
                      {formatCurrency(availableCredit)} ل.س
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                    <span className="font-bold text-slate-800">قيمة هذه الطلبية:</span>
                    <span className="font-bold text-blue-700 font-mono text-base">{formatCurrency(orderTotal)} ل.س</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">الرصيد المتوقع بعد الاعتماد:</span>
                    <span className={`font-bold font-mono ${expectedBalanceAfterOrder > creditLimit ? 'text-red-700' : 'text-slate-700'}`}>
                      {formatCurrency(expectedBalanceAfterOrder)} ل.س
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-200/80">
                <div className="p-2 bg-blue-50/70 rounded-lg border border-blue-100 text-[11px] text-blue-900 leading-relaxed">
                  <strong>ملاحظة محاسبية:</strong> يتم تسجيل قيمة هذا الطلب وإصدار الفاتورة الرسمية أصولاً بعد مراجعة واعتماد الطلبية من قبل إدارة المستودع.
                </div>
              </div>
            </div>
          </div>

          {/* Itemized Order Table (The Core Requirement) */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-emerald-600" />
                <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                  محتويات الطلبية ({isEditingItems ? editableItems.length : order.items.length} أصناف)
                </h3>
              </div>

              {isEditingItems && (
                <span className="text-xs bg-blue-100 text-blue-800 font-semibold px-2.5 py-1 rounded-full animate-pulse">
                  وضع تعديل الكميات والأصناف مفعّل
                </span>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-100/80 text-slate-700 font-semibold border-b border-slate-200">
                    <th className="p-3 w-10 text-center">#</th>
                    <th className="p-3">اسم المستحضر التجاري والعلمي</th>
                    <th className="p-3">المعمل</th>
                    <th className="p-3 text-center">الوحدة</th>
                    <th className="p-3 text-center">الكمية</th>
                    <th className="p-3 text-left">السعر الإفرادي</th>
                    <th className="p-3 text-center">البونص الممنوح</th>
                    <th className="p-3 text-left">الإجمالي</th>
                    <th className="p-3 text-center">حالة التوفر</th>
                    {isEditingItems && <th className="p-3 text-center w-24">إجراء</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {(isEditingItems ? editableItems : order.items).map((item, idx) => {
                    const isUnavailable = item.availabilityStatus === 'unavailable';
                    const isModified = item.wasModified || (item.originalQuantity !== undefined && item.originalQuantity !== item.quantity);

                    return (
                      <tr 
                        key={item.productId || idx} 
                        className={`hover:bg-slate-50/80 transition-colors ${isUnavailable ? 'bg-rose-50/50' : ''}`}
                      >
                        <td className="p-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                        <td className="p-3">
                          <div className="font-bold text-slate-900">{item.productName}</div>
                          {item.scientificName && (
                            <div className="text-xs text-slate-500 font-mono">{item.scientificName}</div>
                          )}
                        </td>
                        <td className="p-3 text-slate-600">{item.manufacturer}</td>
                        <td className="p-3 text-center text-slate-600">{item.unit || 'علبة'}</td>
                        
                        {/* Quantity Column */}
                        <td className="p-3 text-center">
                          {isEditingItems ? (
                            <div className="flex items-center justify-center gap-1">
                              <input
                                type="number"
                                min="1"
                                max="999"
                                value={item.quantity}
                                onChange={(e) => handleQuantityChange(idx, parseInt(e.target.value) || 1)}
                                className="w-16 p-1 text-center font-bold border border-blue-300 rounded bg-blue-50 text-blue-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          ) : (
                            <div className="font-bold font-mono text-slate-900 flex items-center justify-center gap-1.5">
                              {isModified && item.originalQuantity !== undefined && (
                                <span className="text-xs text-slate-400 line-through">
                                  {item.originalQuantity}
                                </span>
                              )}
                              <span>{item.quantity}</span>
                              {isModified && (
                                <span className="text-[10px] px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded font-normal">
                                  معدل
                                </span>
                              )}
                            </div>
                          )}
                        </td>

                        {/* Price */}
                        <td className="p-3 text-left font-mono text-slate-700">
                          {formatCurrency(item.unitPrice)} ل.س
                        </td>

                        {/* Bonus */}
                        <td className="p-3 text-center">
                          {item.bonusQuantity && item.bonusQuantity > 0 ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md text-xs font-semibold">
                              <Sparkles className="w-3 h-3 text-emerald-600" />
                              +{item.bonusQuantity} مجاناً
                            </span>
                          ) : (
                            <span className="text-slate-300 text-xs">—</span>
                          )}
                        </td>

                        {/* Subtotal */}
                        <td className="p-3 text-left font-mono font-bold text-slate-900">
                          {formatCurrency(item.unitPrice * item.quantity)} ل.س
                        </td>

                        {/* Availability */}
                        <td className="p-3 text-center">
                          {isEditingItems ? (
                            <button
                              type="button"
                              onClick={() => handleToggleAvailability(idx)}
                              className={`px-2 py-1 rounded text-xs font-bold transition-colors ${
                                isUnavailable 
                                  ? 'bg-rose-100 text-rose-800 hover:bg-rose-200' 
                                  : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              }`}
                            >
                              {isUnavailable ? 'غير متوفر (اضغط لتغيير)' : 'متوفر بالمستودع ✓'}
                            </button>
                          ) : (
                            isUnavailable ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-100 text-rose-800 border border-rose-200 rounded-md text-xs font-semibold">
                                <XCircle className="w-3.5 h-3.5 text-rose-600" />
                                غير متوفر بالمستودع
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md text-xs font-medium">
                                <CheckCircle className="w-3 h-3 text-emerald-600" />
                                متوفر
                              </span>
                            )
                          )}
                        </td>

                        {/* Edit Mode Remove */}
                        {isEditingItems && (
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(idx)}
                              title="إزالة الصنف من الطلبية"
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Note field if admin is editing */}
            {isEditingItems && (
              <div className="p-4 bg-blue-50/60 border-t border-blue-200 flex flex-col gap-2">
                <label className="text-xs font-bold text-blue-950">
                  سبب أو ملاحظة تعديل الطلبية (ستظهر للصيدلية بشكل رسمي):
                </label>
                <input
                  type="text"
                  value={modificationAdminNote}
                  onChange={(e) => setModificationAdminNote(e.target.value)}
                  placeholder="مثال: تم تعديل كمية سيتامول إلى 15 علبة نظراً لنفاد الحصة الصباحية في المستودع."
                  className="w-full p-2 text-xs sm:text-sm bg-white border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {/* Financial Totals Breakdown Bar */}
            <div className="bg-slate-50 p-4 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs sm:text-sm">
              <div>
                <span className="text-slate-500 block">إجمالي قيمة الأصناف:</span>
                <span className="font-bold text-slate-800 font-mono">{formatCurrency(order.itemsTotal || order.totalAmount)} ل.س</span>
              </div>
              <div>
                <span className="text-slate-500 block">قيمة البونص المجاني:</span>
                <span className="font-bold text-emerald-700 font-mono">+{formatCurrency(order.bonusTotal || 0)} ل.س</span>
              </div>
              <div>
                <span className="text-slate-500 block">أجور التوصيل والشحن:</span>
                <span className="font-bold text-emerald-700">مجاني لكافة الصيدليات</span>
              </div>
              <div className="border-r border-slate-200 pr-4">
                <span className="text-slate-500 block">الإجمالي الصافي النهائي:</span>
                <span className="text-lg font-extrabold text-blue-800 font-mono">
                  {formatCurrency(orderTotal)} ل.س
                </span>
              </div>
            </div>
          </div>

          {/* Order Timeline Visual Flow */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                <span>المسار الزمني لمتابعة الطلبية (Workflow Timeline)</span>
              </h3>
              <span className="text-xs text-slate-400">تتبع حي للمراحل</span>
            </div>

            <div className="relative pt-2 pb-1">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { key: 'قيد المراجعة', label: '1. إرسال الطلب', desc: 'تم التقديم بنجاح' },
                  { key: 'تم اعتماد الطلب', label: '2. اعتماد المستودع', desc: 'مراجعة وتدقيق' },
                  { key: 'قيد التجهيز', label: '3. تجهيز الطرود', desc: 'قسم التغليف' },
                  { key: 'خرج للتوصيل', label: '4. خرج للتوصيل', desc: 'مع سيارة التوزيع' },
                  { key: 'تم التسليم', label: '5. تم التسليم', desc: 'استلام الصيدلية' },
                ].map((step, idx) => {
                  // Determine completed state
                  const isRejected = order.status === 'مرفوض';
                  let isStepCompleted = false;
                  if (!isRejected) {
                    const statusOrder = ['قيد المراجعة', 'تم اعتماد الطلب', 'قيد التجهيز', 'خرج للتوصيل', 'تم التسليم'];
                    const currentIdx = statusOrder.indexOf(order.status);
                    isStepCompleted = currentIdx >= idx;
                  }

                  return (
                    <div 
                      key={step.key} 
                      className={`p-3 rounded-xl border text-center relative transition-all ${
                        isStepCompleted 
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-950 shadow-xs' 
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                      }`}
                    >
                      <div className={`w-7 h-7 mx-auto mb-1.5 rounded-full flex items-center justify-center text-xs font-bold ${
                        isStepCompleted ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {isStepCompleted ? '✓' : idx + 1}
                      </div>
                      <div className="font-bold text-xs">{step.label}</div>
                      <div className="text-[11px] opacity-80 mt-0.5">{step.desc}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Activity Log (سجل النشاط) Toggle */}
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <button
              onClick={() => setShowActivityLog(!showActivityLog)}
              className="w-full px-5 py-3 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-xs sm:text-sm font-bold text-slate-700 transition-colors"
            >
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-500" />
                <span>سجل النشاط وتوثيق الإجراءات ({order.activityLog?.length || 1} أحداث مسجلة)</span>
              </div>
              {showActivityLog ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showActivityLog && (
              <div className="p-4 divide-y divide-slate-100 text-xs sm:text-sm space-y-2">
                {(order.activityLog || []).map((log, idx) => (
                  <div key={log.id || idx} className="pt-2 first:pt-0 flex items-start justify-between gap-4">
                    <div>
                      <span className="font-bold text-slate-800">{log.action}: </span>
                      <span className="text-slate-600">{log.details}</span>
                    </div>
                    <div className="text-left shrink-0">
                      <span className="block text-[11px] text-slate-400 font-mono">{log.timestamp}</span>
                      <span className="text-[11px] text-slate-500 font-medium">{log.performedBy}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-slate-100 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <span>نظام مستودع NEWMAX الدوائي والتجميلي المرخص</span>
            <span>•</span>
            <span>الحالة المحاسبية: 'محفوظة في قاعدة بيانات المنصة'</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs sm:text-sm font-medium transition-colors"
          >
            إغلاق النافذة
          </button>
        </div>
      </div>

      {/* Sub-modal: Order Approval Confirmation */}
      {showApprovalModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">تأكيد اعتماد الطلبية #{order.id}</h3>
                <p className="text-xs text-slate-500">مراجعة وتأكيد إرسال الطلب لقسم التجهيز بالمستودع</p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">الصيدلية:</span>
                <span className="font-bold text-slate-800">{order.pharmacyName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">إجمالي الطلبية:</span>
                <span className="font-bold text-blue-700 font-mono">{formatCurrency(order.totalAmount)} ل.س</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">الرصيد بعد اعتماد الطلب:</span>
                <span className="font-bold text-slate-800 font-mono">{formatCurrency(expectedBalanceAfterOrder)} ل.س</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                ملاحظات إدارة المستودع (اختياري):
              </label>
              <input
                type="text"
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.target.value)}
                placeholder="مثال: تم الاعتماد مع جولة الصباح وسند تسليم رقم 412"
                className="w-full p-2.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowApprovalModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs sm:text-sm font-medium"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleConfirmApproval}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" />
                <span>تأكيد اعتماد الطلب</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sub-modal: Order Rejection with Mandatory Reason */}
      {showRejectionModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-700">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">رفض الطلبية #{order.id}</h3>
                <p className="text-xs text-slate-500">يرجى تحديد سبب الرفض وإشعار الصيدلية رسمياً</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">سبب الرفض الرئيسي:</label>
              {[
                'المنتج غير متوفر',
                'الكمية غير كافية',
                'تجاوز الحد الائتماني',
                'بيانات الطلب غير صحيحة',
                'طلب من الصيدلية',
                'سبب آخر',
              ].map((reasonOption) => (
                <label 
                  key={reasonOption} 
                  className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs sm:text-sm cursor-pointer transition-colors ${
                    rejectionReason === reasonOption 
                      ? 'bg-rose-50 border-rose-300 text-rose-950 font-medium' 
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="rejectionReason"
                    checked={rejectionReason === reasonOption}
                    onChange={() => setRejectionReason(reasonOption)}
                    className="text-rose-600 focus:ring-rose-500"
                  />
                  <span>{reasonOption}</span>
                </label>
              ))}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                تفاصيل إضافية للصيدلية (ستظهر في إشعار الصيدلية):
              </label>
              <textarea
                rows={3}
                value={customRejectionNotes}
                onChange={(e) => setCustomRejectionNotes(e.target.value)}
                placeholder="مثال: سيتوفر الصنف المطلوب خلال يومين، يرجى إعادة الطلب يوم السبت القادم أو التواصل مع المندوب."
                className="w-full p-2.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowRejectionModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs sm:text-sm font-medium"
              >
                تراجع
              </button>
              <button
                type="button"
                onClick={handleConfirmRejection}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4" />
                <span>تأكيد رفض الطلب</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Printable Invoice Sheet Modal */}
      {showOfficialPrintSheet && order && (
        <OfficialInvoicePrintModal
          data={{
            invoiceNumber: `INV-${order.id.replace('ORD-', '')}`,
            orderNumber: order.id,
            date: order.date,
            pharmacyName: order.pharmacyName || pharmacy?.name || 'صيدلية غير محددة',
            pharmacistName: pharmacy?.pharmacistName || 'د. مدير الصيدلية',
            customerId: order.customerId || pharmacy?.customerId || 'CUST-GEN',
            licenseNumber: pharmacy?.licenseNumber || 'SY-MOH-GEN',
            phone: order.phone || pharmacy?.phone,
            city: pharmacy?.city || 'دمشق',
            address: pharmacy?.address || 'عنوان الصيدلية',
            items: order.items.map((it) => ({
              code: it.productId,
              name: it.productName,
              scientificName: it.scientificName,
              manufacturer: it.manufacturer,
              unit: it.unit,
              quantity: it.quantity,
              bonus: it.bonusQuantity,
              unitPrice: it.unitPrice,
              total: it.subtotal,
            })),
            subtotal: order.subtotal || order.totalAmount,
            discount: order.discount || 0,
            totalAmount: order.totalAmount,
            paymentStatus: order.status,
            notes: order.notes || (order.modificationNote ? `تعديل مستودعي: ${order.modificationNote}` : undefined),
          }}
          onClose={() => setShowOfficialPrintSheet(false)}
        />
      )}
      {showShortageModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/75">
          <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl p-6" dir="rtl">
            <h3 className="text-lg font-black text-slate-900">تسجيل نقص وإرسال القرار للصيدلية</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">أدخل الكمية المتوفرة فعلياً لكل صنف ناقص.</p>
            <div className="space-y-3 max-h-[55vh] overflow-auto">
              {order.items.map(i => (
                <div key={i.productId} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center border rounded-xl p-3">
                  <div className="font-bold text-sm">{i.productName}</div>
                  <div className="text-xs text-slate-500">المطلوب: {i.quantity}</div>
                  <input type="number" min={0} max={i.quantity} value={shortageRows[i.productId]?.available ?? i.quantity}
                    onChange={e=>setShortageRows(s=>({...s,[i.productId]:{...(s[i.productId]||{reason:'نقص مخزون'}),available:Math.max(0,Math.min(i.quantity,Number(e.target.value)||0))}}))}
                    className="border rounded-lg px-3 py-2 text-sm" />
                  <input value={shortageRows[i.productId]?.reason || ''} onChange={e=>setShortageRows(s=>({...s,[i.productId]:{...(s[i.productId]||{available:i.quantity}),reason:e.target.value}}))}
                    className="border rounded-lg px-3 py-2 text-sm" placeholder="سبب النقص" />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={()=>setShowShortageModal(false)} className="px-4 py-2 bg-slate-100 rounded-lg text-sm">إلغاء</button>
              <button onClick={submitShortage} className="px-4 py-2 bg-amber-500 rounded-lg font-bold text-sm">إرسال إشعار النقص للصيدلية</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
