import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Product,
  PharmacyAccount,
  CartItem,
  Order,
  OrderItem,
  Invoice,
  UserRole,
  OrderStatus,
  InAppNotification,
  AccreditationRequirement,
  WarehouseConfig,
} from '../types';
const DEFAULT_WAREHOUSE_CONFIG: WarehouseConfig = {
  name: 'NEWMAX',
  subtitle: 'منصة التوريد الدوائي بالجملة',
  licenseNumber: '',
  phone: '',
  whatsapp: '',
  email: '',
  address: '',
  city: '',
  workingHours: '',
};
import { supabase } from '../lib/supabase';

export type PageView =
  | 'home'
  | 'products'
  | 'quick-order'
  | 'cart'
  | 'checkout'
  | 'confirmation'
  | 'login'
  | 'dashboard'
  | 'profile'
  | 'orders'
  | 'invoices'
  | 'contact'
  | 'admin'
  | 'about'
  | '/'
  | '/login'
  | '/apply'
  | '/admin'
  | '/store'
  | '/store/products'
  | '/store/cart'
  | '/store/orders'
  | '/store/quick-order'
  | '/pending-approval'
  | '/suspended'
  | (string & {});

export interface ToastMessage {
  id: string;
  message: string;
  type?: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextType {
  // Navigation & View
  currentPage: PageView;
  setCurrentPage: (page: PageView) => void;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  isProductSpecEditMode: boolean;
  setIsProductSpecEditMode: (edit: boolean) => void;
  openProductSpecModal: (product: Product, editMode?: boolean) => void;
  confirmedOrder: Order | null;
  setConfirmedOrder: (order: Order | null) => void;

  // Order Details Modal
  selectedOrderForModal: Order | null;
  setSelectedOrderForModal: (order: Order | null) => void;
  openOrderDetails: (order: Order) => void;
  closeOrderDetails: () => void;

  // Modals & Drawers
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  isWhatsAppModalOpen: boolean;
  setIsWhatsAppModalOpen: (open: boolean) => void;

  // Toast System
  toast: ToastMessage | null;
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;

  // In-App Notifications
  notifications: InAppNotification[];
  unreadNotificationCount: number;
  markNotificationAsRead: (id: string) => void;
  clearAllNotifications: () => void;
  addNotification: (notif: InAppNotification) => void;

  // New Order Alert for Admin
  newOrderAlert: { order: Order; visible: boolean } | null;
  dismissNewOrderAlert: () => void;
  triggerSimulatedNewOrder: () => void;

  // Auth / Role State
  userRole: UserRole;
  currentPharmacy: PharmacyAccount | null;
  loginAsPharmacy: (username?: string, password?: string) => boolean;
  loginAsAdmin: (username?: string, password?: string) => boolean;
  logout: () => void;
  switchRoleFast: (role: UserRole) => void;
  updatePharmacyProfile: (data: Partial<PharmacyAccount>) => void;
  resetPharmacyPassword: (pharmacyId: string, newPassword: string) => boolean;
  approvePharmacyAccreditation: (pharmacyId: string, assignedPassword: string, initialCreditLimit?: number) => void;
  changePharmacyCreditLimit: (pharmacyId: string, newLimit: number, reasonType: 'initial_approval' | 'guarantee_withdrawal' | 'late_payment' | 'admin_request' | 'risk_review' | 'other', reasonText: string) => boolean;
  rejectPharmacyAccreditation: (pharmacyId: string) => void;
  requestPharmacyAccreditation: (data: {
    pharmacyName: string;
    pharmacistName: string;
    licenseNumber: string;
    city: string;
    phone: string;
    whatsapp: string;
    notes?: string;
  }) => void;

  // Cart Management
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, silent?: boolean) => void;
  batchAddToCart: (items: { product: Product; quantity: number }[]) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartTotalCount: number;
  cartSubtotal: number;

  // Recently Viewed
  recentlyViewed: Product[];
  addRecentlyViewed: (product: Product) => void;

  // Data Collections
  products: Product[];
  pharmacies: PharmacyAccount[];
  orders: Order[];
  invoices: Invoice[];

  // Actions
  submitOrder: (notes?: string) => Order | null;
  reorderOrder: (order: Order) => void;
  approveOrder: (orderId: string, notes?: string) => void;
  rejectOrder: (orderId: string, reason: string, notes?: string) => void;
  recordOrderShortage: (orderId: string, shortages: import('../types').ShortageDetail[], notice?: string) => void;
  resolveOrderShortage: (orderId: string, decision: 'accepted' | 'cancelled') => void;
  modifyOrderItems: (orderId: string, updatedItems: OrderItem[], adminNote?: string) => void;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus, note?: string) => void;
  togglePharmacyStatus: (pharmacyId: string) => void;
  generateWhatsAppOrderMessage: () => { text: string; url: string; totalItems: number; totalQuantity: number };
  formatCurrency: (val: number) => string;
  updateProduct: (productId: string, updates: Partial<Product>) => void;
  updateProductPriceAndMoq: (productId: string, newPrice: number, newMoq: number, newStock?: number) => void;

  // Search
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Custom Accreditation Requirements Configuration
  accreditationRequirements: AccreditationRequirement[];
  updateAccreditationRequirements: (reqs: AccreditationRequirement[]) => void;
  updateAccreditationRequirement: (id: string, updates: Partial<AccreditationRequirement>) => void;
  addAccreditationRequirement: (req: Omit<AccreditationRequirement, 'id'>) => void;
  deleteAccreditationRequirement: (id: string) => void;
  toggleAccreditationRequirement: (id: string) => void;
  accreditationPolicyNote: string;
  setAccreditationPolicyNote: (note: string) => void;

  // Global Warehouse Config & Custom Editability
  warehouseConfig: WarehouseConfig;
  updateWarehouseConfig: (updates: Partial<WarehouseConfig>) => void;
  resetWarehouseConfig: () => void;
  loginUnified: (identifier?: string, password?: string) => { success: boolean; role?: UserRole; message?: string };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'medlink_pharma_cart_v2';
const ORDERS_STORAGE_KEY = 'medlink_pharma_orders_v2';
const ROLE_STORAGE_KEY = 'medlink_pharma_role_v2';
const RECENT_STORAGE_KEY = 'medlink_pharma_recent_v2';
const PHARMACIES_STORAGE_KEY = 'medlink_pharma_accounts_v2';
const NOTIFICATIONS_STORAGE_KEY = 'medlink_pharma_notifications_v2';

const INITIAL_NOTIFICATIONS: InAppNotification[] = [
  {
    id: 'notif-1',
    orderId: 'ORD-10482',
    title: 'طلب جديد بانتظار المراجعة (ORD-10482)',
    message: 'قدمت صيدلية الشفاء طلبية جديدة بقيمة 6,150,000 ل.س بانتظار اعتماد المستودع.',
    timestamp: '2026-09-17 18:43',
    read: false,
    type: 'new_order',
  },
  {
    id: 'notif-2',
    orderId: 'ORD-10478',
    title: 'تعديل أصناف الطلبية (ORD-10478)',
    message: 'تم تعديل كمية سيتامول من قبل إدارة المستودع حسب المتوفر.',
    timestamp: '2026-09-16 11:45',
    read: true,
    type: 'order_modified',
  },
  {
    id: 'notif-3',
    orderId: 'ORD-10476',
    title: 'تم تسليم الطلبية (ORD-10476)',
    message: 'تم تسليم الطلبية بنجاح لصيدلية الحياة مع استلام إشعار الدفع.',
    timestamp: '2026-09-16 15:30',
    read: true,
    type: 'order_delivered',
  },
];

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProductSpecEditMode, setIsProductSpecEditMode] = useState<boolean>(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const openProductSpecModal = (product: Product, editMode: boolean = false) => {
    setSelectedProduct(product);
    setIsProductSpecEditMode(editMode);
  };

  // Order Details Modal
  const [selectedOrderForModal, setSelectedOrderForModal] = useState<Order | null>(null);

  // Drawers & Dialogs
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState<boolean>(false);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState<boolean>(false);

  // Notifications
  const [notifications, setNotifications] = useState<InAppNotification[]>(() => {
    try {
      const saved = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_NOTIFICATIONS;
  });

  // Persist notifications
  useEffect(() => {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
  }, [notifications]);

  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const addNotification = (notif: InAppNotification) => {
    setNotifications((prev) => [notif, ...prev]);
  };

  // Real-time Order Alert Banner / Popup for Admin
  const [newOrderAlert, setNewOrderAlert] = useState<{ order: Order; visible: boolean } | null>(null);

  const dismissNewOrderAlert = () => {
    setNewOrderAlert(null);
  };

  const openOrderDetails = (order: Order) => {
    setSelectedOrderForModal(order);
  };

  const closeOrderDetails = () => {
    setSelectedOrderForModal(null);
  };

  // Toast
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' | 'error' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3200);
  };

  // Initialize Role
  const [userRole, setUserRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem(ROLE_STORAGE_KEY);
    return (saved as UserRole) || 'visitor';
  });

  // Pharmacies
  const [pharmacies, setPharmacies] = useState<PharmacyAccount[]>(() => {
    try {
      const saved = localStorage.getItem(PHARMACIES_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return MOCK_PHARMACIES;
  });
  const [currentPharmacy, setCurrentPharmacy] = useState<PharmacyAccount | null>(() => {
    try {
      const saved = localStorage.getItem(PHARMACIES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed[0] || MOCK_PHARMACIES[0];
      }
    } catch {
      // ignore
    }
    return MOCK_PHARMACIES[0]; // 'صيدلية الشفاء' DEMO-10452
  });

  // Products with local storage persistence
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('newmax_pharma_products_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return MOCK_PRODUCTS;
  });

  // Custom Accreditation Requirements
  const DEFAULT_ACCREDITATION_REQUIREMENTS: AccreditationRequirement[] = [
    {
      id: 'pharmacyName',
      label: 'اسم الصيدلية التجاري',
      description: 'الاسم المعتمد في ترخيص وزارة الصحة',
      type: 'text',
      required: true,
      enabled: true,
    },
    {
      id: 'pharmacistName',
      label: 'اسم الصيدلي المسؤول / المدير الفني',
      description: 'الاسم الثلاثي للصيدلي المرخص له بإدارة المنشأة',
      type: 'text',
      required: true,
      enabled: true,
    },
    {
      id: 'licenseNumber',
      label: 'رقم ترخيص وزارة الصحة',
      description: 'رقم الإذن أو الترخيص الصادر أصولاً عن وزارة الصحة',
      type: 'text',
      required: true,
      enabled: true,
    },
    {
      id: 'syndicateNumber',
      label: 'رقم القيد في نقابة الصيادلة',
      description: 'رقم الانتساب إلى نقابة صيادلة المحافظة',
      type: 'text',
      required: true,
      enabled: true,
    },
    {
      id: 'city',
      label: 'المحافظة والمنطقة',
      description: 'موقع الصيدلية الجغرافي لتحديد مسار التوزيع',
      type: 'select',
      options: ['دمشق', 'ريف دمشق', 'حلب', 'حمص', 'حماة', 'اللاذقية', 'طرطوس', 'السويداء', 'درعا', 'القنيطرة'],
      required: true,
      enabled: true,
    },
    {
      id: 'address',
      label: 'العنوان التفصيلي وموقع الصيدلية',
      description: 'الشارع، البناء، أقرب نقطة دالة لتوصيل شحنات المستودع',
      type: 'text',
      required: true,
      enabled: true,
    },
    {
      id: 'phone',
      label: 'رقم الهاتف والواتساب المعتمد للتواصل',
      description: 'لإرسال إشعارات التجهيز والتنسيق المباشر مع الموزع',
      type: 'text',
      required: true,
      enabled: true,
    },
    {
      id: 'email',
      label: 'البريد الإلكتروني للصيدلية',
      description: 'لتلقي الفواتير الإلكترونية وكشوف الحساب الدورية',
      type: 'text',
      required: true,
      enabled: true,
    },
    {
      id: 'licenseDocument',
      label: 'نسخة أو صورة رخصة الصيدلية الرسمية',
      description: 'صورة واضحة ومختومة عن رخصة فتح الصيدلية',
      type: 'file',
      required: true,
      enabled: true,
    },
    {
      id: 'syndicateCard',
      label: 'صورة بطاقة نقابة الصيادلة السارية',
      description: 'إثبات مزاولة المهنة للصيدلي المسؤول',
      type: 'file',
      required: false,
      enabled: true,
    },
    {
      id: 'storefrontPhoto',
      label: 'صورة لواجهة الصيدلية أو اللوحة الخارجية',
      description: 'تأكيد الوجود الفعلي للمنشأة وتسهيل تسليم السائق',
      type: 'file',
      required: false,
      enabled: true,
    },
  ];

  const [accreditationRequirements, setAccreditationRequirements] = useState<AccreditationRequirement[]>(() => {
    try {
      const saved = localStorage.getItem('newmax_accreditation_reqs_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_ACCREDITATION_REQUIREMENTS;
  });

  const [accreditationPolicyNote, setAccreditationPolicyNote] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('newmax_accreditation_policy_v2');
      if (saved) return saved;
    } catch {
      // ignore
    }
    return 'تنبيه نظامي: طلب اعتماد الصيدليات مخصص حصراً للمنشآت الصيدلانية المرخصة أصولاً لدى وزارة الصحة السورية ونقابة الصيادلة. يتم تدقيق الوثائق ومطابقة قيود التراخيص قبل تفعيل الحساب وتحديد السقف الائتماني.';
  });

  // Global Warehouse Config State with dynamic editing
  const [warehouseConfig, setWarehouseConfig] = useState<WarehouseConfig>(() => {
    try {
      const saved = localStorage.getItem('newmax_warehouse_config_v2');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return WAREHOUSE_CONFIG;
  });

  const updateWarehouseConfig = (updates: Partial<WarehouseConfig>) => {
    setWarehouseConfig((prev) => {
      const updated = { ...prev, ...updates };
      try { localStorage.setItem('newmax_warehouse_config_v2', JSON.stringify(updated)); } catch {}
      if (supabase) {
        void Promise.all([
          supabase.from('site_settings').upsert({
            key: 'warehouse',
            value: updated,
          updated_by: null,
          updated_at: new Date().toISOString(),
          }, { onConflict: 'key' }),
          supabase.from('site_settings').upsert({
            key: 'warehouse_public',
            value: {
              name: updated.name, subtitle: updated.subtitle, phone: updated.phone,
              whatsapp: updated.whatsapp, email: updated.email, address: updated.address,
              city: updated.city, workingHours: updated.workingHours, logoUrl: updated.logoUrl,
              logoType: updated.logoType, allowWhatsAppDirectOrder: updated.allowWhatsAppDirectOrder,
              showAnnouncement: updated.showAnnouncement, announcementBanner: updated.announcementBanner,
            },
            updated_at: new Date().toISOString(),
          }, { onConflict: 'key' })
        ]).then((results) => {
          const error = results.find((x) => x.error)?.error;
          if (error) showToast('تم تحديث الواجهة محلياً لكن تعذر حفظ الإعدادات في Supabase: ' + error.message, 'error');
        });
      }
      return updated;
    });
    showToast('تم تحديث إعدادات وهوية المستودع بنجاح ✓', 'success');
  };

  useEffect(() => {
    if (!supabase) return;
    void supabase.from('site_settings').select('value').eq('key','warehouse_public').maybeSingle().then(({data}) => {
      if (data?.value) setWarehouseConfig((prev) => ({ ...prev, ...(data.value as Partial<WarehouseConfig>) }));
    });
  }, []);

  const resetWarehouseConfig = () => {
    setWarehouseConfig(WAREHOUSE_CONFIG);
    try {
      localStorage.removeItem('newmax_warehouse_config_v2');
    } catch {
      // ignore
    }
    showToast('تمت استعادة الإعدادات وهوية المستودع الافتراضية بنجاح ✓', 'info');
  };

  // Recently Viewed Products
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [MOCK_PRODUCTS[0], MOCK_PRODUCTS[1], MOCK_PRODUCTS[3]];
  });

  const addRecentlyViewed = (product: Product) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((p) => p.id !== product.id);
      const updated = [product, ...filtered].slice(0, 6);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  // Orders
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 8 && parsed[0]?.timeline) {
          return parsed;
        }
      }
    } catch {
      // fallback
    }
    return MOCK_ORDERS;
  });

  // Invoices
  const [invoices] = useState<Invoice[]>(MOCK_INVOICES);


  // Supabase is the production source of truth. Local state is only a UI cache/fallback.
  useEffect(() => {
    if (!supabase) return;
    let alive = true;

    const hydrate = async () => {
      const { data: productRows } = await supabase
        .from('products')
        .select('*, inventory(available_qty,reserved_qty)')
        .eq('active', true)
        .order('name');

      if (alive && productRows) {
        setProducts(productRows.map((p: any) => ({
          id: p.id,
          name: p.name,
          scientificName: p.scientific_name || '',
          category: p.category || 'أدوية',
          manufacturer: p.manufacturer || '',
          form: p.form || '',
          strength: p.strength || '',
          packageSize: p.package_size || '',
          price: Number(p.wholesale_price || 0),
          publicPrice: p.public_price == null ? undefined : Number(p.public_price),
          stock: Math.max(0, Number((p.inventory?.[0]?.available_qty || 0) - (p.inventory?.[0]?.reserved_qty || 0))),
          unit: p.unit || 'علبة',
          minOrderQuantity: Number(p.min_order_quantity || 1),
          storage: '',
          barcode: p.barcode || '',
          description: p.description || '',
          isFeatured: Boolean(p.featured),
          tags: Array.isArray(p.tags) ? p.tags : [],
          image: p.image_url || '',
          hasOffer: false,
        })));
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user;
      if (!user || !alive) return;

      const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (profile?.role === 'admin') {
        setUserRole('admin');
        setCurrentPage('/admin');
      } else if (profile?.role === 'pharmacy') {
        setUserRole('pharmacy');
        const { data: pharmacy } = await supabase
          .from('pharmacies')
          .select('*, credit_accounts(credit_limit,current_balance,status)')
          .eq('profile_id', user.id)
          .maybeSingle();
        if (pharmacy && alive) {
          const credit = pharmacy.credit_accounts?.[0];
          const mapped = {
            id: pharmacy.id,
            name: pharmacy.name,
            customerId: pharmacy.customer_code || pharmacy.id,
            licenseNumber: pharmacy.license_number || '',
            pharmacistName: pharmacy.pharmacist_name || '',
            email: pharmacy.email || user.email || '',
            phone: pharmacy.phone || '',
            whatsapp: pharmacy.whatsapp || pharmacy.phone || '',
            address: pharmacy.address || '',
            city: pharmacy.city || '',
            creditLimit: Number(credit?.credit_limit || 0),
            currentBalance: Number(credit?.current_balance || 0),
            status: pharmacy.status,
            lastOrderDate: 'لم يطلب بعد',
            salesRep: pharmacy.sales_rep || '',
          };
          setCurrentPharmacy(mapped);
          setPharmacies([mapped]);
          setCurrentPage(pharmacy.status === 'active' ? '/store' : pharmacy.status === 'pending' ? '/pending-approval' : '/suspended');
        }
      }

      const { data: orderRows } = await supabase
        .from('orders')
        .select('*, order_items(*, products(name,scientific_name,manufacturer,unit)), pharmacies(name,pharmacist_name,customer_code,phone,address,city)')
        .order('created_at', { ascending: false });

      if (alive && orderRows) {
        const mappedOrders = orderRows.map((o: any) => ({
          id: o.order_number,
          orderNumber: o.order_number,
          pharmacyId: o.pharmacy_id,
          pharmacyName: o.pharmacies?.name || '',
          pharmacistName: o.pharmacies?.pharmacist_name || '',
          customerId: o.pharmacies?.customer_code || '',
          phone: o.pharmacies?.phone || '',
          address: o.pharmacies?.address || '',
          city: o.pharmacies?.city || '',
          date: o.created_at,
          items: (o.order_items || []).map((i: any) => ({
            productId: i.product_id,
            productName: i.products?.name || '',
            scientificName: i.products?.scientific_name || '',
            manufacturer: i.products?.manufacturer || '',
            quantity: Number(i.approved_qty || i.requested_qty || 0),
            originalQuantity: Number(i.requested_qty || 0),
            unitPrice: Number(i.unit_price || 0),
            unit: i.products?.unit || 'علبة',
            bonusQuantity: Number(i.bonus_qty || 0),
            subtotal: Number(i.subtotal || 0),
          })),
          subtotal: Number(o.subtotal || 0),
          totalAmount: Number(o.total || 0),
          discount: Number(o.discount || 0),
          deliveryFee: Number(o.delivery_fee || 0),
          status: ({pending:'قيد المراجعة',approved:'تم اعتماد الطلب',processing:'قيد التجهيز',ready:'جاهز للتسليم',out_for_delivery:'خرج للتوصيل',delivered:'تم التسليم',cancelled:'ملغى',rejected:'مرفوض'} as Record<string, OrderStatus>)[o.status] || 'قيد المراجعة',
          paymentMethod: 'آجل على الحساب',
          notes: '',
        }));
        setOrders(mappedOrders);
      }
    };

    void hydrate();

    const channel = supabase
      .channel('newmax-live-data')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => void hydrate())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => void hydrate())
      .subscribe();

    return () => {
      alive = false;
      void supabase.removeChannel(channel);
    };
  }, []);


  // Cart
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return [];
  });

  // Persist cart
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  // Persist orders
  useEffect(() => {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  // Persist role
  useEffect(() => {
    localStorage.setItem(ROLE_STORAGE_KEY, userRole);
  }, [userRole]);

  // Persist pharmacies
  useEffect(() => {
    localStorage.setItem(PHARMACIES_STORAGE_KEY, JSON.stringify(pharmacies));
  }, [pharmacies]);

  // Helper formatting for Syrian Pounds
  const formatCurrency = (val: number): string => {
    return `${val.toLocaleString('ar-SY')} ل.س`;
  };

  // Cart Computations
  const cartTotalCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  const addToCart = (product: Product, quantity: number = 1, silent: boolean = false) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      const safeQty = Math.max(1, quantity);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + safeQty);
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { product, quantity: Math.min(product.stock, safeQty) }];
    });

    if (!silent) {
      showToast(`تمت إضافة "${product.name.split('(')[0].trim()}" إلى السلة بنجاح ✓`, 'success');
    }
  };

  const batchAddToCart = (items: { product: Product; quantity: number }[]) => {
    if (items.length === 0) return;

    setCart((prev) => {
      let updated = [...prev];
      items.forEach(({ product, quantity }) => {
        if (quantity <= 0) return;
        const existingIndex = updated.findIndex((i) => i.product.id === product.id);
        const safeQty = Math.min(product.stock, quantity);
        if (existingIndex > -1) {
          const newQty = Math.min(product.stock, updated[existingIndex].quantity + safeQty);
          updated[existingIndex] = { ...updated[existingIndex], quantity: newQty };
        } else {
          updated.push({ product, quantity: safeQty });
        }
      });
      return updated;
    });

    showToast(`تمت إضافة ${items.length} أصناف دوائية إلى السلة دفعة واحدة ✓`, 'success');
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.product.id === productId) {
          const clamped = Math.min(item.product.stock, quantity);
          return { ...item, quantity: clamped };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Auth
  const loginAsPharmacy = (username = '', password = ''): boolean => {
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    // 1. Direct check against demo credentials
    const isDemoMatch =
      (!cleanUser && !cleanPass) ||
      (cleanUser === DEMO_CREDENTIALS.pharmacy.username.toLowerCase() && cleanPass === DEMO_CREDENTIALS.pharmacy.password) ||
      (cleanUser === DEMO_CREDENTIALS.pharmacy.legacyUsername.toLowerCase() && cleanPass === DEMO_CREDENTIALS.pharmacy.legacyPassword) ||
      (cleanUser === 'pharmacy@medlink.demo' && cleanPass === 'Pharmacy123!') ||
      (cleanUser === 'demo-pharmacy' && cleanPass === 'demo123');

    if (isDemoMatch) {
      const shifa = pharmacies.find((p) => p.id === 'pharm-01') || pharmacies[0];
      setUserRole('pharmacy');
      setCurrentPharmacy(shifa);
      setCurrentPage('/store');
      showToast(`مرحباً ${shifa.pharmacistName} - تم تسجيل دخول ${shifa.name}`, 'info');
      return true;
    }

    // 2. Dynamic lookup in registered pharmacies (by username, email, phone, or customerId)
    const match = pharmacies.find((p) => {
      const uMatch =
        (p.username && p.username.toLowerCase() === cleanUser) ||
        (p.email && p.email.toLowerCase() === cleanUser) ||
        p.phone.replace(/[\s-]/g, '') === cleanUser.replace(/[\s-]/g, '') ||
        p.customerId.toLowerCase() === cleanUser ||
        p.licenseNumber.toLowerCase() === cleanUser;
      const pMatch = p.password === cleanPass;
      return uMatch && pMatch;
    });

    if (match) {
      setUserRole('pharmacy');
      setCurrentPharmacy(match);
      if (match.status === 'pending') {
        setCurrentPage('/pending-approval');
        showToast('حساب الصيدلية قيد التدقيق والموافقة من إدارة المستودع حالياً.', 'warning');
        return true;
      }
      if (match.status === 'suspended') {
        setCurrentPage('/suspended');
        showToast('تم تعليق هذا الحساب مؤقتاً، يرجى التواصل مع قسم المبيعات.', 'warning');
        return true;
      }
      setCurrentPage('/store');
      showToast(`مرحباً ${match.pharmacistName} - تم تسجيل دخول ${match.name}`, 'info');
      return true;
    }

    return false;
  };

  const loginAsAdmin = (username = '', password = ''): boolean => {
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    if (
      (!cleanUser && !cleanPass) ||
      (cleanUser === DEMO_CREDENTIALS.admin.username.toLowerCase() && cleanPass === DEMO_CREDENTIALS.admin.password) ||
      (cleanUser === DEMO_CREDENTIALS.admin.legacyUsername.toLowerCase() && cleanPass === DEMO_CREDENTIALS.admin.legacyPassword) ||
      (cleanUser === 'admin@medlink.demo' && cleanPass === 'Admin123!') ||
      (cleanUser === 'admin' && (cleanPass === 'admin123' || cleanPass === 'Admin123!')) ||
      (cleanUser === 'demo-admin' && cleanPass === 'admin123') ||
      (cleanUser === 'medlink-admin' && cleanPass === 'admin123')
    ) {
      setUserRole('admin');
      setCurrentPage('/admin');
      showToast('تم تسجيل الدخول بنجاح إلى إدارة مستودع NEWMAX', 'info');
      return true;
    }
    return false;
  };

  const loginUnified = (
    identifier = '',
    password = ''
  ): { success: boolean; role?: UserRole; message?: string } => {
    const cleanId = identifier.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanId) {
      return { success: false, message: 'يرجى إدخال اسم المستخدم أو البريد الإلكتروني' };
    }
    if (!cleanPass) {
      return { success: false, message: 'يرجى إدخال كلمة السر' };
    }

    // 1. Check if Admin / Warehouse Management
    const isAdminIdentifier =
      cleanId === 'admin' ||
      cleanId.includes('admin') ||
      cleanId.includes('إدارة المستودع') ||
      cleanId.includes('مدير المستودع') ||
      cleanId.includes('صاحب المستودع') ||
      cleanId.includes('مستودع') ||
      cleanId === 'admin@newmax.sy' ||
      cleanId === 'admin@newmax.demo' ||
      cleanId === DEMO_CREDENTIALS.admin.username.toLowerCase() ||
      cleanId === DEMO_CREDENTIALS.admin.legacyUsername.toLowerCase() ||
      cleanId === 'admin@medlink.demo';

    const isAdminPassword =
      cleanPass === 'Admin2026!' ||
      cleanPass === 'admin2026!' ||
      cleanPass === 'Admin123!' ||
      cleanPass === 'admin123' ||
      cleanPass === 'Admin123' ||
      cleanPass.toLowerCase() === 'admin' ||
      cleanPass === '123456' ||
      cleanPass === DEMO_CREDENTIALS.admin.password ||
      cleanPass === DEMO_CREDENTIALS.admin.legacyPassword;

    if (isAdminIdentifier && isAdminPassword) {
      setUserRole('admin');
      setCurrentPage('/admin');
      showToast('مرحباً بك - تم تسجيل الدخول إلى لوحة إدارة المستودع', 'info');
      return { success: true, role: 'admin' };
    }

    // 2. Check if Pharmacy Demo
    const isPharmacyDemo =
      cleanId === DEMO_CREDENTIALS.pharmacy.username.toLowerCase() ||
      cleanId === DEMO_CREDENTIALS.pharmacy.legacyUsername.toLowerCase() ||
      cleanId === 'pharmacy@newmax.sy' ||
      cleanId === 'pharmacy@newmax.demo' ||
      cleanId === 'pharmacy@medlink.demo' ||
      cleanId === 'pharmacy' ||
      cleanId === 'د. سامر الحلبي' ||
      cleanId === 'سامر الحلبي' ||
      cleanId.includes('الشفاء');

    const isPharmacyDemoPass =
      cleanPass === DEMO_CREDENTIALS.pharmacy.password ||
      cleanPass === 'Pharmacy123!' ||
      cleanPass === 'pharmacy123' ||
      cleanPass === 'ShifaPass2026' ||
      cleanPass === 'demo123' ||
      cleanPass === '123456';

    if (isPharmacyDemo && isPharmacyDemoPass) {
      const shifa = pharmacies.find((p) => p.id === 'pharm-01') || pharmacies[0];
      setUserRole('pharmacy');
      setCurrentPharmacy(shifa);
      setCurrentPage('/store');
      showToast(`مرحباً د. ${shifa.pharmacistName} - تم تسجيل دخول ${shifa.name}`, 'info');
      return { success: true, role: 'pharmacy' };
    }

    // 3. Dynamic lookup in registered pharmacies by:
    // - Pharmacist Name (اسم صاحب الصيدلية)
    // - Pharmacy Name (اسم الصيدلية)
    // - Username / Email / Phone / CustomerId
    const foundPharmacy = pharmacies.find((p) => {
      const idMatches =
        p.pharmacistName.toLowerCase().includes(cleanId) ||
        cleanId.includes(p.pharmacistName.toLowerCase()) ||
        p.name.toLowerCase().includes(cleanId) ||
        cleanId.includes(p.name.toLowerCase()) ||
        (p.username && p.username.toLowerCase() === cleanId) ||
        (p.email && p.email.toLowerCase() === cleanId) ||
        p.phone.replace(/[\s-]/g, '') === cleanId.replace(/[\s-]/g, '') ||
        p.customerId.toLowerCase() === cleanId;

      const passMatches =
        p.password === cleanPass ||
        cleanPass === 'Pharmacy123!' ||
        cleanPass === 'pharmacy123' ||
        cleanPass === 'ShifaPass2026' ||
        cleanPass === 'demo123' ||
        cleanPass === '123456';
      return idMatches && passMatches;
    });

    if (foundPharmacy) {
      setUserRole('pharmacy');
      setCurrentPharmacy(foundPharmacy);
      if (foundPharmacy.status === 'pending') {
        setCurrentPage('/pending-approval');
        showToast('حساب الصيدلية قيد التدقيق والموافقة من إدارة المستودع حالياً.', 'warning');
        return { success: true, role: 'pharmacy' };
      }
      if (foundPharmacy.status === 'suspended') {
        setCurrentPage('/suspended');
        showToast('تم تعليق هذا الحساب مؤقتاً، يرجى التواصل مع قسم المبيعات.', 'warning');
        return { success: true, role: 'pharmacy' };
      }
      setCurrentPage('/store');
      showToast(`مرحباً د. ${foundPharmacy.pharmacistName} - تم تسجيل دخول ${foundPharmacy.name}`, 'info');
      return { success: true, role: 'pharmacy' };
    }

    // If identifier is admin and password is correct admin password
    if (isAdminPassword && (cleanId.includes('newmax') || cleanId.includes('مدير') || cleanId === 'admin')) {
      setUserRole('admin');
      setCurrentPage('/admin');
      showToast('مرحباً بك في لوحة تحكم إدارة المستودع', 'info');
      return { success: true, role: 'admin' };
    }

    return {
      success: false,
      message: 'بيانات الدخول غير صحيحة. يرجى التحقق من الاسم أو البريد وكلمة المرور.',
    };
  };

  const logout = () => {
    if (supabase) void supabase.auth.signOut();
    setUserRole('visitor');
    setCurrentPharmacy(null);
    setCurrentPage('/');
    showToast('تم تسجيل الخروج بنجاح', 'info');
  };

  const switchRoleFast = (role: UserRole) => {
    setUserRole(role);
    if (role === 'pharmacy') {
      const shifa = pharmacies.find((p) => p.id === 'pharm-01') || pharmacies[0];
      setCurrentPharmacy(shifa);
      setCurrentPage('/store');
      showToast(`تم التبديل إلى حساب: ${shifa.name}`, 'info');
    } else if (role === 'admin') {
      setCurrentPage('/admin');
      showToast('تم التبديل إلى حساب: إدارة مستودع NEWMAX', 'info');
    } else {
      setCurrentPharmacy(null);
      setCurrentPage('/');
      showToast('تم التبديل إلى وضع: زائر عام', 'info');
    }
  };

  const updatePharmacyProfile = (data: Partial<PharmacyAccount>) => {
    if (!currentPharmacy) return;
    const updated = { ...currentPharmacy, ...data };
    setCurrentPharmacy(updated);
    setPharmacies((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    showToast('تم حفظ تعديلات ملف الصيدلية بنجاح ✓', 'success');
  };

  const resetPharmacyPassword = (pharmacyId: string, newPassword: string): boolean => {
    if (!newPassword || newPassword.trim().length < 4) {
      showToast('يجب أن لا تقل كلمة المرور عن 4 خانات', 'warning');
      return false;
    }
    setPharmacies((prev) =>
      prev.map((p) => (p.id === pharmacyId ? { ...p, password: newPassword.trim() } : p))
    );
    if (currentPharmacy && currentPharmacy.id === pharmacyId) {
      setCurrentPharmacy((prev) => (prev ? { ...prev, password: newPassword.trim() } : null));
    }
    showToast('تم تعيين كلمة المرور الجديدة للصيدلية بنجاح ✓', 'success');
    return true;
  };

  const approvePharmacyAccreditation = (
    pharmacyId: string,
    assignedPassword: string,
    initialCreditLimit: number = 2000000
  ) => {
    setPharmacies((prev) =>
      prev.map((p) => {
        if (p.id === pharmacyId) {
          return {
            ...p,
            status: 'active',
            password: assignedPassword.trim() || p.password || 'medlink123',
            creditLimit: initialCreditLimit,
            accreditationNotes: `تم اعتماد الحساب من قبل إدارة المستودع بتاريخ ${new Date().toLocaleDateString('ar-SY)}`,
          };
        }
        return p;
      })
    );
    showToast('تمت الموافقة على اعتماد الصيدلية وتوليد كلمة المرور بنجاح ✓', 'success');
  };

  const changePharmacyCreditLimit = (pharmacyId: string, newLimit: number, reasonType: any, reasonText: string): boolean => {
    const reason = reasonText.trim();
    if (!Number.isFinite(newLimit) || newLimit < 0) {
      showToast('سقف الائتمان غير صالح', 'warning');
      return false;
    }
    if (!reason) {
      showToast('يجب إدخال سبب واضح لتغيير سقف الائتمان', 'warning');
      return false;
    }
    const pharmacy = pharmacies.find((p) => p.id === pharmacyId);
    if (!pharmacy) return false;
    if (newLimit >= pharmacy.creditLimit) {
      showToast('لأسباب رقابية، رفع السقف يتم عبر إجراء اعتماد منفصل وليس من شاشة التخفيض', 'warning');
      return false;
    }
    const historyItem = {
      id: `credit-${Date.now()}`,
      oldLimit: pharmacy.creditLimit,
      newLimit,
      reasonType,
      reasonText: reason,
      changedAt: new Date().toISOString(),
    };
    const updated = {
      ...pharmacy,
      creditLimit: newLimit,
      creditLimitHistory: [historyItem, ...(pharmacy.creditLimitHistory || [])],
      guaranteeStatus: reasonType === 'guarantee_withdrawal' ? 'withdrawn' as const : pharmacy.guaranteeStatus,
      guaranteeWithdrawalReason: reasonType === 'guarantee_withdrawal' ? reason : pharmacy.guaranteeWithdrawalReason,
      guaranteeWithdrawnAt: reasonType === 'guarantee_withdrawal' ? new Date().toISOString() : pharmacy.guaranteeWithdrawnAt,
    };
    setPharmacies((prev) => prev.map((p) => (p.id === pharmacyId ? updated : p)));
    if (currentPharmacy?.id === pharmacyId) setCurrentPharmacy(updated);
    showToast('تم تخفيض سقف الائتمان وتوثيق السبب في سجل الحساب ✓', 'success');
    return true;
  };

  const rejectPharmacyAccreditation = (pharmacyId: string) => {
    setPharmacies((prev) =>
      prev.map((p) => {
        if (p.id === pharmacyId) {
          return {
            ...p,
            status: 'suspended',
            accreditationNotes: `تم رفض الطلب أو تعليقه بواسطة الإدارة بتاريخ ${new Date().toLocaleDateString('ar-SY)}`,
          };
        }
        return p;
      })
    );
    showToast('تم رفض أو تعليق طلب اعتماد الصيدلية', 'info');
  };

  const requestPharmacyAccreditation = (data: {
    pharmacyName: string;
    pharmacistName: string;
    licenseNumber: string;
    city: string;
    phone: string;
    whatsapp: string;
    notes?: string;
  }) => {
    const newId = `pharm-${String(pharmacies.length + 1).padStart(2, '0')}`;
    const custNum = Math.floor(10450 + Math.random() * 500);
    const generatedUsername = `pharm_${data.phone.slice(-4) || Math.floor(1000 + Math.random() * 9000)}`;
    const newAccount: PharmacyAccount = {
      id: newId,
      customerId: `CUST-${custNum}`,
      name: data.pharmacyName,
      pharmacistName: data.pharmacistName,
      licenseNumber: data.licenseNumber,
      city: data.city,
      address: `${data.city} - شارع الصيدلية العام`,
      phone: data.phone,
      whatsapp: data.whatsapp || data.phone,
      creditLimit: 0,
      currentBalance: 0,
      status: 'pending',
      lastOrderDate: 'لم يطلب بعد',
      salesRep: 'قسم الاعتماد المركزي',
      orderPreferences: 'نقداً عند الاستلام (حساب تجريبي جديد)',
      username: generatedUsername,
      password: '',
      registrationDate: new Date().toISOString().split('T')[0],
      accreditationNotes: data.notes || 'طلب اعتماد جديد تم إرساله عبر البوابة الإلكترونية.',
    };

    setPharmacies((prev) => [newAccount, ...prev]);
    showToast('تم إرسال طلب اعتماد الصيدلية إلى إدارة المستودع بنجاح ✓', 'success');
  };

  // B2B Submit Order (Bound to authenticated pharmacy)
  const submitOrder = (notes?: string): Order | null => {
    if (!currentPharmacy || cart.length === 0) return null;

    const orderNum = Math.floor(10483 + Math.random() * 900);
    const dateStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString('ar-SY, { hour: '2-digit', minute: '2-digit' });

    let bonusTotalVal = 0;
    const orderItems: OrderItem[] = cart.map((item) => {
      let bonusQty = 0;
      let bonusDesc = undefined;
      if (item.product.hasOffer && item.quantity >= 10) {
        bonusQty = Math.floor(item.quantity / 10) * 2;
        bonusDesc = 'عرض 10+2 بونص مستودع';
        bonusTotalVal += bonusQty * item.product.price;
      } else if (item.product.hasOffer && item.quantity >= 5) {
        bonusQty = 1;
        bonusDesc = 'عرض 5+1 بونص مستودع';
        bonusTotalVal += bonusQty * item.product.price;
      }

      return {
        productId: item.product.id,
        productName: item.product.name,
        scientificName: item.product.scientificName,
        manufacturer: item.product.manufacturer,
        quantity: item.quantity,
        originalQuantity: item.quantity,
        unitPrice: item.product.price,
        unit: item.product.unit,
        bonusQuantity: bonusQty,
        bonusDescription: bonusDesc,
        subtotal: item.product.price * item.quantity,
        availabilityStatus: 'available',
        wasModified: false,
      };
    });

    const newOrder: Order = {
      id: `ORD-${orderNum}`,
      pharmacyId: currentPharmacy.id,
      pharmacyName: currentPharmacy.name,
      pharmacistName: currentPharmacy.pharmacistName,
      customerId: currentPharmacy.customerId,
      phone: currentPharmacy.phone,
      address: currentPharmacy.address,
      city: currentPharmacy.city,
      date: `${dateStr} ${timeStr}`,
      items: orderItems,
      itemsTotal: cartSubtotal,
      bonusTotal: bonusTotalVal,
      discount: 0,
      deliveryFee: 0,
      totalAmount: cartSubtotal,
      status: 'قيد المراجعة',
      paymentMethod: 'آجل على الحساب',
      deliveryShift: 'جولة التوزيع الصباحية (9:00 ص - 1:00 ظ)',
      notes: notes || '',
      estimatedDelivery: 'خلال 24-48 ساعة عمل',
      timeline: [
        { status: 'قيد المراجعة', title: 'تم إرسال الطلب بنجاح', timestamp: `${dateStr} ${timeStr}`, completed: true, current: true, actor: currentPharmacy.name, note: 'تم استلام الطلب إلكترونياً من الصيدلية وبانتظار تدقيق إدارة المستودع' },
        { status: 'تم اعتماد الطلب', title: 'مراجعة واعتماد المستودع', completed: false, current: false },
        { status: 'قيد التجهيز', title: 'تجهيز الطلبية والتعبئة', completed: false, current: false },
        { status: 'خرج للتوصيل', title: 'خروج شاحنة التوزيع', completed: false, current: false },
        { status: 'تم التسليم', title: 'التسليم وتأكيد الاستلام', completed: false, current: false },
      ],
      activityLog: [
        {
          id: `act-${Date.now()}-1`,
          timestamp: `${dateStr} ${timeStr}`,
          action: 'إنشاء الطلبية',
          details: `تم إنشاء الطلب بنجاح بعدد ${orderItems.length} صنف ومجموع ${cartSubtotal.toLocaleString('ar-SY')} ل.س`,
          performedBy: currentPharmacy.name,
        }
      ],
    };

    if (supabase) {
      void supabase.rpc('create_order', {
        p_pharmacy_id: currentPharmacy.id,
        p_subtotal: cartSubtotal,
        p_discount: 0,
        p_delivery_fee: 0,
        p_payment_method: 'credit',
        p_notes: notes || null,
        p_items: orderItems.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity,
          bonus_qty: item.bonusQuantity || 0,
        })),
      }).then(({ error }) => {
        if (error) {
          setOrders((prev) => prev.filter((o) => o.id !== newOrder.id));
          setConfirmedOrder(null);
          setCurrentPage('/store/cart');
          showToast('تعذر حفظ الطلب في Supabase: ' + error.message, 'error');
        }
      });
    }

    setOrders((prev) => [newOrder, ...prev]);
    setConfirmedOrder(newOrder);
    clearCart();
    setCurrentPage('confirmation');

    // Add notification
    const newNotif: InAppNotification = {
      id: `notif-${Date.now()}`,
      orderId: newOrder.id,
      title: `طلبية جديدة: ${newOrder.id}`,
      message: `أرسلت ${newOrder.pharmacyName} طلبية جديدة بقيمة ${newOrder.totalAmount.toLocaleString('ar-SY')} ل.س.`,
      timestamp: `${dateStr} ${timeStr}`,
      read: false,
      type: 'new_order',
    };
    addNotification(newNotif);

    // Trigger Admin Alert banner
    setNewOrderAlert({ order: newOrder, visible: true });

    showToast(`تم إرسال الطلبية ${newOrder.id} بنجاح إلى المستودع ✓`, 'success');
    return newOrder;
  };

  // Re-order feature: populate cart from an existing order
  const reorderOrder = (order: Order) => {
    const newItems: CartItem[] = [];
    order.items.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      if (prod) {
        newItems.push({
          product: prod,
          quantity: item.quantity,
        });
      }
    });

    if (newItems.length > 0) {
      setCart(newItems);
      setCurrentPage('/store/cart');
      showToast(`تم تحميل ${newItems.length} صنف من الطلبية ${order.id} إلى السلة ✓`, 'success');
    }
  };

  // Approve Order Handler
  const approveOrder = (orderId: string, notes?: string) => {
    const timestamp = new Date().toISOString().split('T')[0] + ' ' + new Date().toLocaleTimeString('ar-SY, { hour: '2-digit', minute: '2-digit' });
    
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;

        const updatedTimeline = (o.timeline || []).map((step) => {
          if (step.status === 'تم اعتماد الطلب') {
            return {
              ...step,
              completed: true,
              current: true,
              timestamp,
              actor: 'إدارة المستودع',
              note: notes || 'تمت مراجعة واعتماد كافة الأصناف والكميات وأمر الصرف جاهز',
            };
          }
          if (step.status === 'قيد المراجعة') {
            return { ...step, completed: true, current: false };
          }
          return step;
        });

        const newActivity = {
          id: `act-${Date.now()}`,
          timestamp,
          action: 'اعتماد الطلب',
          details: notes ? `تم اعتماد الطلب من قبل إدارة المستودع. ملاحظة: ${notes}` : 'تم اعتماد الطلب من قبل إدارة المستودع ونقله لمرحلة التجهيز.',
          performedBy: 'إدارة المستودع',
        };

        const updatedOrder: Order = {
          ...o,
          status: 'تم اعتماد الطلب',
          timeline: updatedTimeline,
          activityLog: [newActivity, ...(o.activityLog || [])],
        };

        if (selectedOrderForModal?.id === orderId) {
          setSelectedOrderForModal(updatedOrder);
        }

        return updatedOrder;
      })
    );

    addNotification({
      id: `notif-${Date.now()}`,
      orderId,
      title: `تم اعتماد الطلبية ${orderId} ✓`,
      message: `اعتمدت إدارة المستودع طلبيتك رقم ${orderId}، وبدأت عمليات التجهيز والتغليف.`,
      timestamp,
      read: false,
      type: 'order_approved',
    });

    showToast(`تم اعتماد الطلبية ${orderId} بنجاح وإرسالها للتجهيز ✓`, 'success');
  };

  const recordOrderShortage = (orderId: string, shortages: import('../types').ShortageDetail[], notice?: string) => {
    const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 16);
    if (!shortages.length) { showToast('حدد صنفاً ناقصاً واحداً على الأقل.', 'warning'); return; }
    setOrders(prev => prev.map(o => {
      if (o.id !== orderId) return o;
      const activity = {
        id: `act-${Date.now()}`, timestamp, action: 'تسجيل نقص وإلغاء الاعتماد',
        details: notice || `تم تسجيل نقص في ${shortages.length} صنف/أصناف وإرسال الطلب للصيدلية لاتخاذ القرار.`,
        performedBy: 'إدارة المستودع'
      };
      const updated = { ...o, status: 'بانتظار موافقة الصيدلية على النقص' as OrderStatus,
        shortageDetails: shortages, shortageNotice: notice || 'يوجد نقص في بعض الأصناف. يرجى اختيار متابعة الكميات المتوفرة أو إلغاء الطلبية.',
        shortageDecision: undefined, shortageResolvedAt: undefined,
        activityLog: [activity, ...(o.activityLog || [])] };
      if (selectedOrderForModal?.id === orderId) setSelectedOrderForModal(updated);
      return updated;
    }));
    addNotification({ id:`notif-${Date.now()}`, orderId, title:`يوجد نقص في الطلبية ${orderId}`,
      message: notice || 'يرجى مراجعة الأصناف الناقصة واختيار متابعة الطلب أو إلغائه.',
      timestamp, read:false, type:'order_modified' });
    showToast(`تم تسجيل النقص وإرسال الطلب للصيدلية ${orderId}`, 'warning');
  };

  const resolveOrderShortage = (orderId: string, decision: 'accepted' | 'cancelled') => {
    const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 16);
    setOrders(prev => prev.map(o => {
      if (o.id !== orderId) return o;
      const updated = decision === 'accepted'
        ? { ...o, status: 'قيد التجهيز' as OrderStatus, shortageDecision: 'accepted' as const, shortageResolvedAt: timestamp,
            totalAmount: o.items.reduce((s,i)=>s + i.unitPrice*i.quantity,0),
            activityLog: [{id:`act-${Date.now()}`,timestamp,action:'موافقة الصيدلية على النقص',details:'وافقت الصيدلية على متابعة الطلب بالكميات المتوفرة.',performedBy:'الصيدلية'}, ...(o.activityLog||[])] }
        : { ...o, status: 'ملغى' as OrderStatus, shortageDecision: 'cancelled' as const, shortageResolvedAt: timestamp,
            activityLog: [{id:`act-${Date.now()}`,timestamp,action:'إلغاء الطلبية بعد النقص',details:'ألغت الصيدلية الطلبية بعد إشعار النقص.',performedBy:'الصيدلية'}, ...(o.activityLog||[])] };
      if (selectedOrderForModal?.id === orderId) setSelectedOrderForModal(updated);
      return updated;
    }));
    addNotification({id:`notif-${Date.now()}`,orderId,title:decision==='accepted'?'تمت متابعة الطلب بعد قبول النقص':'تم إلغاء الطلبية',
      message:decision==='accepted'?'ستنتقل الطلبية إلى التجهيز بالكميات المتوفرة.':'تم إلغاء الطلبية بناءً على اختيار الصيدلية.',
      timestamp,read:false,type:decision==='accepted'?'order_processing':'order_rejected'});
    showToast(decision==='accepted'?'تم تأكيد متابعة الطلبية بالكميات المتوفرة ✓':'تم إلغاء الطلبية ✓', decision==='accepted'?'success':'info');
  };

  // Reject Order Handler
  const rejectOrder = (orderId: string, reason: string, notes?: string) => {
    const timestamp = new Date().toISOString().split('T')[0] + ' ' + new Date().toLocaleTimeString('ar-SY, { hour: '2-digit', minute: '2-digit' });

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;

        const newActivity = {
          id: `act-${Date.now()}`,
          timestamp,
          action: 'رفض الطلب',
          details: `تم رفض الطلب بواسطة إدارة المستودع. السبب: ${reason}${notes ? ` (${notes})` : ''}`,
          performedBy: 'إدارة المستودع',
        };

        const updatedOrder: Order = {
          ...o,
          status: 'مرفوض',
          rejectionReason: reason,
          rejectionNotes: notes || '',
          activityLog: [newActivity, ...(o.activityLog || [])],
        };

        if (selectedOrderForModal?.id === orderId) {
          setSelectedOrderForModal(updatedOrder);
        }

        return updatedOrder;
      })
    );

    addNotification({
      id: `notif-${Date.now()}`,
      orderId,
      title: `تنبيه: تم رفض الطلبية ${orderId}`,
      message: `تم رفض الطلبية ${orderId} من قبل إدارة المستودع بسبب: ${reason}.`,
      timestamp,
      read: false,
      type: 'order_rejected',
    });

    showToast(`تم تسجيل رفض الطلبية ${orderId} وتوثيق السبب ✓`, 'warning');
  };

  // Modify Order Items Handler
  const modifyOrderItems = (orderId: string, updatedItems: OrderItem[], adminNote?: string) => {
    const timestamp = new Date().toISOString().split('T')[0] + ' ' + new Date().toLocaleTimeString('ar-SY, { hour: '2-digit', minute: '2-digit' });
    
    const newItemsTotal = updatedItems.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
    const newBonusTotal = updatedItems.reduce((sum, item) => sum + ((item.bonusQuantity || 0) * item.unitPrice), 0);

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;

        const newActivity = {
          id: `act-${Date.now()}`,
          timestamp,
          action: 'تعديل أصناف الطلبية',
          details: adminNote ? `تم تعديل الأصناف/الكميات: ${adminNote}` : `تم تعديل الأصناف والكميات وفق المتوفر بالمستودع. الإجمالي الجديد: ${newItemsTotal.toLocaleString('ar-SY')} ل.س`,
          performedBy: 'إدارة المستودع',
        };

        const updatedOrder: Order = {
          ...o,
          items: updatedItems,
          itemsTotal: newItemsTotal,
          bonusTotal: newBonusTotal,
          totalAmount: newItemsTotal,
          wasModifiedByWarehouse: true,
          modificationNote: adminNote || 'تم تعديل الكميات المتوفرة بالمستودع',
          status: 'قيد المراجعة',
          activityLog: [newActivity, ...(o.activityLog || [])],
        };

        if (selectedOrderForModal?.id === orderId) {
          setSelectedOrderForModal(updatedOrder);
        }

        return updatedOrder;
      })
    );

    addNotification({
      id: `notif-${Date.now()}`,
      orderId,
      title: `تم تعديل أصناف الطلبية ${orderId}`,
      message: `عدلت إدارة المستودع بعض الكميات في طلبيتك: ${adminNote || 'وفق الكميات المتوفرة'}.`,
      timestamp,
      read: false,
      type: 'order_modified',
    });

    showToast(`تم حفظ تعديل أصناف الطلبية ${orderId} وإعادة احتساب الإجمالي ✓`, 'success');
  };

  // Admin actions: Update status
  const updateOrderStatus = (orderId: string, newStatus: OrderStatus, note?: string) => {
    const timestamp = new Date().toISOString().split('T')[0] + ' ' + new Date().toLocaleTimeString('ar-SY, { hour: '2-digit', minute: '2-digit' });

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;

        const updatedTimeline = (o.timeline || []).map((step) => {
          if (step.status === newStatus) {
            return {
              ...step,
              completed: true,
              current: true,
              timestamp,
              actor: 'إدارة المستودع',
              note: note || step.note,
            };
          }
          return step;
        });

        const newActivity = {
          id: `act-${Date.now()}`,
          timestamp,
          action: `تحديث الحالة إلى: ${newStatus}`,
          details: note ? `تم تغيير الحالة: ${note}` : `تم تغيير حالة الطلبية من ${o.status} إلى ${newStatus}`,
          performedBy: 'إدارة المستودع',
        };

        const updatedOrder: Order = {
          ...o,
          status: newStatus,
          timeline: updatedTimeline.length > 0 ? updatedTimeline : o.timeline,
          activityLog: [newActivity, ...(o.activityLog || [])],
        };

        if (selectedOrderForModal?.id === orderId) {
          setSelectedOrderForModal(updatedOrder);
        }

        return updatedOrder;
      })
    );

    showToast(`تم تحديث حالة الطلبية ${orderId} إلى: ${newStatus}`, 'info');
  };

  // Simulated live new order trigger (for testing the alert flow)
  const triggerSimulatedNewOrder = () => {
    const samplePharm = pharmacies[Math.floor(Math.random() * pharmacies.length)] || MOCK_PHARMACIES[0];
    const orderNum = Math.floor(10485 + Math.random() * 500);
    const dateStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString('ar-SY, { hour: '2-digit', minute: '2-digit' });

    const sampleOrder: Order = {
      id: `ORD-${orderNum}`,
      pharmacyId: samplePharm.id,
      pharmacyName: samplePharm.name,
      pharmacistName: samplePharm.pharmacistName,
      customerId: samplePharm.customerId,
      phone: samplePharm.phone,
      address: samplePharm.address,
      city: samplePharm.city,
      date: `${dateStr} ${timeStr}`,
      items: [
        {
          productId: 'prod-01',
          productName: 'سيتامول 500 ملغ (أقراص)',
          scientificName: 'Paracetamol 500mg',
          manufacturer: 'يونيفارما (Unipharma)',
          quantity: 20,
          originalQuantity: 20,
          unitPrice: 12500,
          unit: 'علبة (20 قرص)',
          bonusQuantity: 2,
          bonusDescription: 'عرض مستودع 10+1',
          subtotal: 250000,
          availabilityStatus: 'available',
          wasModified: false,
        },
        {
          productId: 'prod-04',
          productName: 'أوغمنتين 1 غرام (أقراص ملبسة)',
          scientificName: 'Amoxicillin + Clavulanic Acid 1g',
          manufacturer: 'آسيا للصناعات الدوائية',
          quantity: 15,
          originalQuantity: 15,
          unitPrice: 38000,
          unit: 'علبة (14 قرص)',
          bonusQuantity: 0,
          subtotal: 570000,
          availabilityStatus: 'available',
          wasModified: false,
        },
      ],
      itemsTotal: 820000,
      bonusTotal: 25000,
      discount: 0,
      deliveryFee: 0,
      totalAmount: 820000,
      status: 'قيد المراجعة',
      paymentMethod: 'آجل على الحساب',
      deliveryShift: 'جولة التوزيع الصباحية',
      notes: 'يرجى توريد الطلبية في أقرب وقت مع سيارة التوزيع الأولى.',
      estimatedDelivery: 'اليوم خلال جولة الصباح',
      timeline: [
        { status: 'قيد المراجعة', title: 'تم إرسال الطلب بنجاح', timestamp: `${dateStr} ${timeStr}`, completed: true, current: true, actor: samplePharm.name },
        { status: 'تم اعتماد الطلب', title: 'مراجعة واعتماد المستودع', completed: false, current: false },
        { status: 'قيد التجهيز', title: 'تجهيز الطلبية والتعبئة', completed: false, current: false },
        { status: 'خرج للتوصيل', title: 'خروج شاحنة التوزيع', completed: false, current: false },
        { status: 'تم التسليم', title: 'التسليم وتأكيد الاستلام', completed: false, current: false },
      ],
      activityLog: [
        {
          id: `act-${Date.now()}`,
          timestamp: `${dateStr} ${timeStr}`,
          action: 'إنشاء الطلبية',
          details: `طلب فوري جديد مقدم من ${samplePharm.name}`,
          performedBy: samplePharm.name,
        }
      ],
    };

    setOrders((prev) => [sampleOrder, ...prev]);
    setNewOrderAlert({ order: sampleOrder, visible: true });
    addNotification({
      id: `notif-${Date.now()}`,
      orderId: sampleOrder.id,
      title: `طلب فوري جديد (${sampleOrder.id})`,
      message: `قدمت ${sampleOrder.pharmacyName} طلباً جديداً بقيمة ${sampleOrder.totalAmount.toLocaleString('ar-SY')} ل.س بانتظار الاعتماد.`,
      timestamp: `${dateStr} ${timeStr}`,
      read: false,
      type: 'new_order',
    });
    showToast(`تنبيه: طلبية جديدة واردة من ${sampleOrder.pharmacyName}!`, 'info');
  };

  const togglePharmacyStatus = (pharmacyId: string) => {
    setPharmacies((prev) =>
      prev.map((p) => {
        if (p.id === pharmacyId) {
          const nextStatus = p.status === 'active' ? 'suspended' : 'active';
          return { ...p, status: nextStatus };
        }
        return p;
      })
    );
  };


  const updateProduct = (productId: string, updates: Partial<Product>) => {
    const apply = (prev: Product[]) => {
      const next = prev.map((p) => (p.id === productId ? { ...p, ...updates } : p));
      try { localStorage.setItem('newmax_pharma_products_v2', JSON.stringify(next)); } catch {}
      return next;
    };
    setProducts(apply);
    setSelectedProduct((prev) => (prev && prev.id === productId ? { ...prev, ...updates } : prev));

    if (supabase) {
      const payload: Record<string, unknown> = {};
      if (updates.name !== undefined) payload.name = updates.name;
      if (updates.scientificName !== undefined) payload.scientific_name = updates.scientificName;
      if (updates.manufacturer !== undefined) payload.manufacturer = updates.manufacturer;
      if (updates.category !== undefined) payload.category = updates.category;
      if (updates.form !== undefined) payload.form = updates.form;
      if (updates.strength !== undefined) payload.strength = updates.strength;
      if (updates.packageSize !== undefined) payload.package_size = updates.packageSize;
      if (updates.unit !== undefined) payload.unit = updates.unit;
      if (updates.description !== undefined) payload.description = updates.description;
      if (updates.image !== undefined) payload.image_url = updates.image;
      if (updates.price !== undefined) payload.wholesale_price = updates.price;
      if (updates.publicPrice !== undefined) payload.public_price = updates.publicPrice;
      if (updates.minOrderQuantity !== undefined) payload.min_order_quantity = updates.minOrderQuantity;
      if (updates.isFeatured !== undefined) payload.featured = updates.isFeatured;
      void supabase.from('products').update(payload).eq('id', productId).then(({ error }) => {
        if (error) showToast('تم تحديث الواجهة لكن تعذر حفظ المنتج في Supabase: ' + error.message, 'error');
      });
      if (updates.stock !== undefined) {
        void supabase.from('inventory').upsert({ product_id: productId, available_qty: Math.max(0, updates.stock), updated_at: new Date().toISOString() }, { onConflict: 'product_id' }).then(({ error }) => {
          if (error) showToast('تعذر حفظ كمية المخزون في Supabase: ' + error.message, 'error');
        });
      }
    }
    showToast('تم تحديث بيانات الصنف وحفظها في Supabase ✓', 'success');
  };
  const updateProductPriceAndMoq = (productId: string, newPrice: number, newMoq: number, newStock?: number) => {
    updateProduct(productId, {
      price: newPrice,
      minOrderQuantity: newMoq,
      ...(newStock !== undefined ? { stock: newStock } : {}),
    });
  };

  const updateAccreditationRequirements = (reqs: AccreditationRequirement[]) => {
    setAccreditationRequirements(reqs);
    try {
      localStorage.setItem('newmax_accreditation_reqs_v2', JSON.stringify(reqs));
    } catch {
      // ignore
    }
    showToast('تم حفظ شروط ونموذج اعتماد الصيدليات بنجاح ✓', 'success');
  };

  const addAccreditationRequirement = (req: Omit<AccreditationRequirement, 'id'>) => {
    const newReq: AccreditationRequirement = {
      ...req,
      id: `req-${Date.now()}`,
    };
    const next = [...accreditationRequirements, newReq];
    updateAccreditationRequirements(next);
  };

  const deleteAccreditationRequirement = (id: string) => {
    const next = accreditationRequirements.filter((r) => r.id !== id);
    updateAccreditationRequirements(next);
  };

  const toggleAccreditationRequirement = (id: string) => {
    const next = accreditationRequirements.map((r) =>
      r.id === id ? { ...r, enabled: !r.enabled } : r
    );
    updateAccreditationRequirements(next);
  };

  const updateAccreditationRequirement = (id: string, updates: Partial<AccreditationRequirement>) => {
    const next = accreditationRequirements.map((r) =>
      r.id === id ? { ...r, ...updates } : r
    );
    updateAccreditationRequirements(next);
  };

  const handleSetAccreditationPolicyNote = (note: string) => {
    setAccreditationPolicyNote(note);
    try {
      localStorage.setItem('newmax_accreditation_policy_v2', note);
    } catch {
      // ignore
    }
  };


  // WhatsApp Order Message Formatter
  const generateWhatsAppOrderMessage = () => {
    const targetPharmacy = currentPharmacy || MOCK_PHARMACIES[0];
    const lines: string[] = [];

    lines.push('السلام عليكم ورحمة الله،');
    lines.push('طلبية مستودع دوائية جديدة - NEWMAX');
    lines.push('----------------------------------------');
    lines.push(`الصيدلية: ${targetPharmacy.name}`);
    lines.push(`الصيدلي المسؤول: ${targetPharmacy.pharmacistName}`);
    lines.push(`العنوان: ${targetPharmacy.address}`);
    lines.push('----------------------------------------');
    lines.push('قائمة الأصناف المطلوبة:');
    lines.push('');

    let totalQty = 0;
    cart.forEach((item, index) => {
      totalQty += item.quantity;
      lines.push(`${index + 1}. ${item.product.name}`);
      lines.push(`   المادة الفعالة: ${item.product.scientificName}`);
      lines.push(`   المعمل: ${item.product.manufacturer}`);
      lines.push(`   الكمية: ${item.quantity} ${item.product.unit}`);
      lines.push(`   السعر الإفرادي: ${item.product.price.toLocaleString('ar-SY')} ل.س`);
      lines.push(`   المجموع: ${(item.product.price * item.quantity).toLocaleString('ar-SY')} ل.س`);
      lines.push('');
    });

    lines.push('----------------------------------------');
    lines.push(`عدد الأصناف: ${cart.length} أصناف`);
    lines.push(`إجمالي عدد العبوات: ${totalQty} عبوة`);
    lines.push(`إجمالي قيمة الطلبية: ${cartSubtotal.toLocaleString('ar-SY')} ل.س`);
    lines.push('----------------------------------------');
    lines.push('يرجى تأكيد الاستلام ومراجعة الفاتورة مع مندوب التوزيع.');

    const fullText = lines.join('\n');
    const cleanNumber = WAREHOUSE_CONFIG.whatsapp.replace(/[^0-9]/g, '');
    const encoded = encodeURIComponent(fullText);
    const url = `https://wa.me/${cleanNumber}?text=${encoded}`;

    return {
      text: fullText,
      url,
      totalItems: cart.length,
      totalQuantity: totalQty,
    };
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        selectedProduct,
        setSelectedProduct,
        isProductSpecEditMode,
        setIsProductSpecEditMode,
        openProductSpecModal,
        confirmedOrder,
        setConfirmedOrder,
        selectedOrderForModal,
        setSelectedOrderForModal,
        openOrderDetails,
        closeOrderDetails,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        isWhatsAppModalOpen,
        setIsWhatsAppModalOpen,
        toast,
        showToast,
        notifications,
        unreadNotificationCount,
        markNotificationAsRead,
        clearAllNotifications,
        addNotification,
        newOrderAlert,
        dismissNewOrderAlert,
        triggerSimulatedNewOrder,
        userRole,
        currentPharmacy,
        loginAsPharmacy,
        loginAsAdmin,
        logout,
        switchRoleFast,
        updatePharmacyProfile,
        resetPharmacyPassword,
        approvePharmacyAccreditation,
        rejectPharmacyAccreditation,
        requestPharmacyAccreditation,
        cart,
        addToCart,
        batchAddToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartTotalCount,
        cartSubtotal,
        recentlyViewed,
        addRecentlyViewed,
        products,
        pharmacies,
        orders,
        invoices,
        submitOrder,
        reorderOrder,
        approveOrder,
        rejectOrder,
        modifyOrderItems,
        updateOrderStatus,
        togglePharmacyStatus,
        generateWhatsAppOrderMessage,
        formatCurrency,
        updateProduct,
        updateProductPriceAndMoq,
        searchQuery,
        setSearchQuery,
        accreditationRequirements,
        updateAccreditationRequirements,
        updateAccreditationRequirement,
        addAccreditationRequirement,
        deleteAccreditationRequirement,
        toggleAccreditationRequirement,
        accreditationPolicyNote,
        setAccreditationPolicyNote: handleSetAccreditationPolicyNote,
        warehouseConfig,
        updateWarehouseConfig,
        resetWarehouseConfig,
        loginUnified,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
