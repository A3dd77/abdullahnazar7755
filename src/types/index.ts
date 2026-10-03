export type UserRole = 'visitor' | 'pharmacy' | 'admin';

export interface Product {
  id: string;
  name: string;
  scientificName: string;
  category: string;
  manufacturer: string;
  form: string; // أقراص، كبسولات، شراب، أمبول، محلول، مرهم
  strength: string; // 500 ملغ، 1 غرام، إلخ
  packageSize: string; // علبة 20 قرص، زجاجة 100 مل، إلخ
  price: number; // Wholesale price in SYP (ل.س)
  publicPrice?: number; // Official/suggested retail public price in SYP (سعر العموم)
  stock: number; // Available inventory in warehouse
  unit: string; // علبة، باكت 10 شريط، كرتونة (50 علبة)، زجاجة
  minOrderQuantity: number;
  storage: string; // شروط التخزين
  barcode: string;
  alAmeenCode: string; // رمز الصنف في الأمين 10
  description: string;
  isFeatured?: boolean;
  tags?: ('popular' | 'new' | 'in_stock' | 'wholesale_deal')[];
  image: string;
  hiddenFields?: string[]; // قائمة الحقول المخفية أو الملغى عرضها في بطاقة المواصفات (مثل alAmeenCode, barcode, packageSize, form, strength, unit, storage)
  bonusOffer?: string;
  hasOffer?: boolean;
}

export interface Category {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  iconName: string;
  count: number;
}

export interface PharmacyAccount {
  id: string;
  name: string;
  customerId: string; // DEMO-10452
  alAmeenAccountId: string; // ACC-4491
  licenseNumber: string;
  pharmacistName: string;
  email?: string;
  phone: string;
  whatsapp: string;
  address: string;
  city: string;
  creditLimit: number; // SYP
  currentBalance: number; // SYP الرصيد المستحق
  guaranteeAmount?: number;
  guaranteeWithdrawnAmount?: number;
  guaranteeStatus?: 'active' | 'partially_withdrawn' | 'withdrawn' | 'released';
  guaranteeWithdrawalReason?: string;
  guaranteeWithdrawnAt?: string;
  creditLimitHistory?: Array<{
    id: string;
    oldLimit: number;
    newLimit: number;
    reasonType: 'initial_approval' | 'guarantee_withdrawal' | 'late_payment' | 'admin_request' | 'risk_review' | 'other';
    reasonText: string;
    changedAt: string;
  }>;
  status: 'active' | 'suspended' | 'pending';
  lastOrderDate: string;
  salesRep: string; // مندوب المستودع
  orderPreferences?: string; // تفضيلات التوصيل والطلبيات
  username?: string; // اسم المستخدم المخصص لتسجيل الدخول
  password?: string; // كلمة المرور الخاصة بالصيدلية
  registrationDate?: string; // تاريخ تقديم طلب الاعتماد
  accreditationNotes?: string; // ملاحظات الاعتماد والتراخيص
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus =
  | 'قيد المراجعة'
  | 'بانتظار تعديل الصيدلية'
  | 'تم اعتماد الطلب'
  | 'تمت الموافقة والتصدير'
  | 'قيد التجهيز'
  | 'قيد التحضير والتسليم'
  | 'جاهز للتسليم'
  | 'خرج للتوصيل'
  | 'قيد التوصيل'
  | 'تم التسليم'
  | 'مرفوض'
  | 'ملغى'
  | 'تم التأكيد'
  | 'تم الشحن'
  | 'مكتمل'
  | 'ملغي';

export interface ShortageDetail {
  id: string;
  productId: string;
  productName: string;
  requestedQty: number;
  availableQty: number;
  reason: string;
  createdAt: string;
  resolvedAt?: string;
  decision?: 'accepted' | 'cancelled';
}

export interface OrderItem {
  productId: string;
  productName: string;
  scientificName: string;
  manufacturer: string;
  quantity: number;
  originalQuantity?: number;
  unitPrice: number;
  unit: string;
  bonusQuantity: number;
  bonusDescription?: string;
  subtotal: number;
  availabilityStatus?: 'available' | 'unavailable' | 'partial';
  wasModified?: boolean;
  alAmeenCode?: string;
}

export interface OrderTimelineStep {
  status: OrderStatus;
  title: string;
  timestamp?: string;
  actor?: string;
  completed: boolean;
  current?: boolean;
  note?: string;
}

export interface OrderActivityLogItem {
  id: string;
  timestamp: string;
  action: string;
  details: string;
  performedBy: string;
}

export interface Order {
  id: string; // #ORD-10482
  orderNumber?: string;
  createdAt?: string;
  pharmacyId: string;
  pharmacyName: string;
  pharmacistName?: string;
  customerId: string;
  phone: string;
  address: string;
  city?: string;
  date: string;
  items: OrderItem[];
  itemsTotal?: number;
  subtotal?: number;
  bonusTotal?: number;
  discount?: number;
  deliveryFee?: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod?: string;
  deliveryShift?: string;
  notes?: string;
  estimatedDelivery?: string;
  rejectionReason?: string;
  rejectionNotes?: string;
  wasModifiedByWarehouse?: boolean;
  wasModifiedByAdmin?: boolean;
  modificationNote?: string;
  timeline?: OrderTimelineStep[];
  activityLog?: OrderActivityLogItem[];
  syncedToAlAmeen?: boolean;
  alAmeenSyncStatus?: string;
  alAmeenVoucherNumber?: string;
  shortageDetails?: ShortageDetail[];
  shortageNotice?: string;
  shortageDecision?: 'accepted' | 'cancelled';
  shortageResolvedAt?: string;
}

export interface InAppNotification {
  id: string;
  orderId?: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type:
    | 'order_approved'
    | 'order_rejected'
    | 'order_modified'
    | 'order_processing'
    | 'order_dispatched'
    | 'order_delivered'
    | 'new_order'
    | 'general';
}

export type InvoiceStatus = 'مسدد بالكامل' | 'غير مسدد بالكامل' | 'مستحق الدفع' | 'مدفوعة' | 'مدفوعة جزئياً' | 'غير مدفوعة';
export type PaymentStatus = InvoiceStatus;

export interface Invoice {
  id: string; // INV-10482
  orderId: string;
  date: string;
  dueDate: string;
  totalAmount: number;
  amount?: number;
  paidAmount: number;
  remainingAmount: number;
  status: InvoiceStatus;
  pharmacyId: string;
  pharmacyName: string;
  customerId?: string;
  alAmeenVoucher?: string;
  syncedFromAlAmeen: boolean;
}

export interface WarehouseConfig {
  name: string;
  subtitle: string;
  logoUrl?: string; // Custom uploaded or linked logo (Data URL or HTTP URL)
  logoType?: 'default' | 'image' | 'text' | 'custom';
  licenseNumber: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  workingHours: string;
  defaultCreditLimit?: number;
  minOrderAmount?: number;
  freeDeliveryThreshold?: number;
  allowWhatsAppOrdering?: boolean;
  allowWhatsAppDirectOrder?: boolean;
  showAnnouncement?: boolean;
  announcementBanner?: string;
}

export interface AlAmeenSyncStatus {
  connected: boolean;
  statusText: string;
  productsSynced: number;
  pharmaciesSynced: number;
  ordersPendingSync: number;
  invoicesSynced: number;
  lastSyncTimestamp: string;
}

export interface AccreditationRequirement {
  id: string;
  label: string;
  description?: string;
  type: 'text' | 'file' | 'select' | 'checkbox';
  options?: string[];
  required: boolean;
  enabled?: boolean;
  active?: boolean;
}

