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
import { WAREHOUSE_CONFIG } from '../data/mockData';
import { supabase } from '../lib/supabase';

const DEFAULT_WAREHOUSE_CONFIG: WarehouseConfig = {
  ...WAREHOUSE_CONFIG,
  allowWhatsAppDirectOrder: false,
};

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

  // Auth / Role State
  userRole: UserRole;
  currentPharmacy: PharmacyAccount | null;
  loginAsPharmacy: (username?: string, password?: string) => boolean;
  loginAsAdmin: (username?: string, password?: string) => boolean;
  logout: () => void;
  switchRoleFast: (role: UserRole) => void;
  updatePharmacyProfile: (data: Partial<PharmacyAccount>) => void;
  resetPharmacyPassword: (pharmacyId: string, newPassword: string) => Promise<boolean>;
  approvePharmacyAccreditation: (pharmacyId: string, assignedPassword: string, initialCreditLimit?: number) => void;
  changePharmacyCreditLimit: (pharmacyId: string, newLimit: number, reasonType: 'initial_approval' | 'guarantee_withdrawal' | 'late_payment' | 'admin_request' | 'risk_review' | 'other', reasonText: string) => Promise<boolean>;
  rejectPharmacyAccreditation: (pharmacyId: string) => void;
  requestPharmacyAccreditation: (data: {
    pharmacyName: string;
    pharmacistName: string;
    licenseNumber: string;
    city: string;
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    trackingCode: string;
    notes?: string;
  }) => Promise<void>;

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
  submitOrder: (notes?: string) => Promise<Order | null>;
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
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);

  // Persist notifications
  useEffect(() => {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
  }, [notifications]);

  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    if (supabase && currentPharmacy?.id) {
      void supabase.from('pharmacy_notifications')
        .update({ is_read: true })
        .eq('id', id)
        .eq('pharmacy_id', currentPharmacy.id);
    }
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    if (supabase && currentPharmacy?.id) {
      void supabase.from('pharmacy_notifications')
        .delete()
        .eq('pharmacy_id', currentPharmacy.id);
    }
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
  const [pharmacies, setPharmacies] = useState<PharmacyAccount[]>([]);
  const [currentPharmacy, setCurrentPharmacy] = useState<PharmacyAccount | null>(null);

  // Products with local storage persistence
  const [products, setProducts] = useState<Product[]>([]);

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
      if (saved) return {
        ...DEFAULT_WAREHOUSE_CONFIG,
        ...JSON.parse(saved),
        phone: WAREHOUSE_CONFIG.phone,
        phones: WAREHOUSE_CONFIG.phones,
        whatsapp: '',
        email: '',
        address: WAREHOUSE_CONFIG.address,
        city: WAREHOUSE_CONFIG.city,
        allowWhatsAppDirectOrder: false,
      };
    } catch {
      // ignore
    }
    return DEFAULT_WAREHOUSE_CONFIG;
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
      if (data?.value) setWarehouseConfig((prev) => ({
        ...prev,
        ...(data.value as Partial<WarehouseConfig>),
        phone: WAREHOUSE_CONFIG.phone,
        phones: WAREHOUSE_CONFIG.phones,
        whatsapp: '',
        email: '',
        address: WAREHOUSE_CONFIG.address,
        city: WAREHOUSE_CONFIG.city,
        allowWhatsAppDirectOrder: false,
      }));
    });
  }, []);

  const resetWarehouseConfig = () => {
    setWarehouseConfig(DEFAULT_WAREHOUSE_CONFIG);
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
    return [];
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
  const [orders, setOrders] = useState<Order[]>([]);

  // Invoices
  const [invoices] = useState<Invoice[]>([]);


  // Supabase is the production source of truth. Local state is only a UI cache/fallback.
  useEffect(() => {
    if (!supabase) return;
    let alive = true;

    const hydrate = async () => {
      // Start catalog and auth-session requests together so the initial screen
      // does not wait for the product catalog before resolving the signed-in role.
      const [productResult, sessionResult] = await Promise.all([
        supabase
          .from('products')
          .select('id,name,scientific_name,category,manufacturer,brand,brand_image_url,form,strength,package_size,wholesale_price,discount_price,public_price,unit,min_order_quantity,barcode,description,featured,tags,image_url,inventory(available_qty,reserved_qty)')
          .eq('active', true)
          .order('name'),
        supabase.auth.getSession(),
      ]);
      const productRows = productResult.data;

      if (alive && productRows) {
        setProducts(productRows.map((p: any) => {
          // Supabase returns a single object for one-to-one relations and an array for one-to-many.
          const inventoryRow = Array.isArray(p.inventory) ? p.inventory[0] : p.inventory;
          const availableQty = Number(inventoryRow?.available_qty ?? 0);
          const reservedQty = Number(inventoryRow?.reserved_qty ?? 0);
          return ({
          id: p.id,
          name: p.name,
          scientificName: p.scientific_name || '',
          category: p.category || 'أدوية',
          manufacturer: p.manufacturer || '',
          brand: p.brand || p.manufacturer || '',
          brandImage: p.brand_image_url || '',
          form: p.form || '',
          strength: p.strength || '',
          packageSize: p.package_size || '',
          price: Number(p.wholesale_price || 0),
          discountPrice: p.discount_price == null ? null : Number(p.discount_price),
          publicPrice: p.public_price == null ? undefined : Number(p.public_price),
          stock: Math.max(0, availableQty - reservedQty),
          unit: p.unit || 'علبة',
          minOrderQuantity: Number(p.min_order_quantity || 1),
          storage: '',
          barcode: p.barcode || '',
          description: p.description || '',
          isFeatured: Boolean(p.featured),
          tags: Array.isArray(p.tags) ? p.tags : [],
          image: p.image_url || '',
          hasOffer: false,
          });
        }));
      }

      const sessionData = sessionResult.data;
      const user = sessionData.session?.user;
      if (!user || !alive) {
        if (alive) {
          setUserRole('visitor');
          setCurrentPharmacy(null);
          setCurrentPage('home');
        }
        return;
      }

      const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (!profile || !['admin', 'pharmacy'].includes(profile.role)) {
        setUserRole('visitor');
        setCurrentPharmacy(null);
        setCurrentPage('home');
        return;
      }
      let activePharmacyId: string | null = null;

      if (profile?.role === 'admin') {
        setUserRole('admin');
        setCurrentPage('/admin');

        const [{ data: pharmacyRows, error: pharmacyError }, { data: requestRows, error: requestError }] = await Promise.all([
          supabase.from('pharmacies').select('*, credit_accounts(credit_limit,current_balance,status)').order('created_at', { ascending: false }),
          supabase.from('pharmacy_accreditation_requests').select('*').eq('status', 'pending').order('created_at', { ascending: false }),
        ]);
        if (pharmacyError) showToast('تعذر تحميل حسابات الصيدليات: ' + pharmacyError.message, 'error');
        if (requestError) showToast('تعذر تحميل طلبات الاعتماد: ' + requestError.message, 'error');
        const mappedPharmacies: PharmacyAccount[] = (pharmacyRows || []).map((p: any) => {
          const credit = p.credit_accounts?.[0];
          return {
            id: p.id, name: p.name, username: p.email || '', customerId: p.customer_code || p.id,
            licenseNumber: p.license_number || '', pharmacistName: p.pharmacist_name || '',
            email: p.email || '', phone: p.phone || '', whatsapp: p.whatsapp || p.phone || '',
            address: p.address || '', city: p.city || '',
            creditLimit: Number(credit?.credit_limit || 0), currentBalance: Number(credit?.current_balance || 0),
            status: p.status, lastOrderDate: 'لم يطلب بعد', salesRep: p.sales_rep || '',
            registrationDate: p.created_at ? new Date(p.created_at).toISOString().slice(0, 10) : '',
          };
        });
        const mappedRequests: PharmacyAccount[] = (requestRows || []).map((p: any) => ({
          id: 'request-' + p.id, name: p.pharmacy_name, customerId: p.tracking_code,
          licenseNumber: p.license_number || '', pharmacistName: p.pharmacist_name || '',
          email: p.email || '', phone: p.phone || '', whatsapp: p.whatsapp || p.phone || '',
          address: p.address || '', city: p.city || '', creditLimit: 0, currentBalance: 0,
          status: 'pending', lastOrderDate: 'لم يطلب بعد', salesRep: 'قسم الاعتماد المركزي',
          username: p.email || p.phone || '', registrationDate: p.created_at ? new Date(p.created_at).toISOString().slice(0, 10) : '',
          accreditationNotes: p.notes || '',
        }));
        if (alive) setPharmacies([...mappedPharmacies, ...mappedRequests]);
      } else if (profile?.role === 'pharmacy') {
        setUserRole('pharmacy');
        const { data: pharmacy } = await supabase
          .from('pharmacies')
          .select('*, credit_accounts(credit_limit,current_balance,status)')
          .eq('profile_id', user.id)
          .maybeSingle();
        if (pharmacy && alive) {
          activePharmacyId = pharmacy.id;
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

          // Load durable notifications for this pharmacy from the shared database.
          const { data: notificationRows, error: notificationError } = await supabase
            .from('pharmacy_notifications')
            .select('id,order_number,title,message,type,is_read,created_at')
            .eq('pharmacy_id', pharmacy.id)
            .order('created_at', { ascending: false })
            .limit(50);
          if (notificationError) {
            showToast('تعذر تحميل إشعارات الصيدلية: ' + notificationError.message, 'error');
          } else if (alive) {
            setNotifications((notificationRows || []).map((row: any) => ({
              id: row.id,
              orderId: row.order_number || undefined,
              title: row.title,
              message: row.message,
              timestamp: new Date(row.created_at).toLocaleString('ar-SY'),
              read: Boolean(row.is_read),
              type: row.type as InAppNotification['type'],
            })));
          }
        }
      }

      let orderQuery = supabase
        .from('orders')
        .select('id,order_number,pharmacy_id,created_at,subtotal,total,discount,delivery_fee,status,order_items(id,product_id,approved_qty,requested_qty,unit_price,bonus_qty,subtotal,products(name,scientific_name,manufacturer,unit)),pharmacies(name,pharmacist_name,customer_code,phone,address,city)')
        .order('created_at', { ascending: false });

      // Pharmacy sessions only need their own order history; the warehouse admin
      // retains the full dataset for reporting and order management.
      if (profile.role === 'pharmacy') {
        orderQuery = orderQuery.eq('pharmacy_id', activePharmacyId || user.id);
      }

      const { data: orderRows } = await orderQuery;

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
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pharmacies' }, () => void hydrate())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pharmacy_accreditation_requests' }, () => void hydrate())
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
  const getEffectiveProductPrice = (product: Product): number => product.discountPrice != null && product.discountPrice > 0 && product.discountPrice < product.price ? product.discountPrice : product.price;
  const cartSubtotal = cart.reduce((acc, item) => acc + getEffectiveProductPrice(item.product) * item.quantity, 0);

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

  // Production authentication is handled by Supabase Auth.
  const loginAsPharmacy = (_username = '', _password = ''): boolean => false;

  const loginAsAdmin = (_username = '', _password = ''): boolean => false;

  const loginUnified = (
    identifier = '',
    password = ''
  ): { success: boolean; role?: UserRole; message?: string } => {
    if (!identifier.trim() || !password.trim()) {
      return { success: false, message: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' };
    }
    return {
      success: false,
      message: 'تسجيل الدخول الإنتاجي يتم عبر حساب Supabase المعتمد.',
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

  const resetPharmacyPassword = async (pharmacyId: string, newPassword: string): Promise<boolean> => {
    if (!newPassword || newPassword.trim().length < 10) {
      showToast('يجب أن تكون كلمة المرور 10 خانات على الأقل.', 'warning');
      return false;
    }
    if (!supabase) {
      showToast('خدمة الحسابات غير متاحة حالياً.', 'error');
      return false;
    }
    const { data, error } = await supabase.functions.invoke('admin-reset-pharmacy-password', {
      body: { pharmacy_id: pharmacyId, password: newPassword.trim() },
    });
    if (error || !data?.success) {
      showToast('تعذر تحديث كلمة المرور في Supabase: ' + (error?.message || data?.error || 'خطأ غير معروف'), 'error');
      return false;
    }
    // Never retain plaintext credentials in browser state or local storage.
    setPharmacies((prev) => prev.map((p) => p.id === pharmacyId ? { ...p, password: '' } : p));
    if (currentPharmacy?.id === pharmacyId) setCurrentPharmacy((prev) => prev ? { ...prev, password: '' } : null);
    showToast('تم تحديث كلمة مرور حساب الصيدلية في Supabase بنجاح ✓', 'success');
    return true;
  };

  const approvePharmacyAccreditation = (
    pharmacyId: string,
    assignedPassword: string,
    initialCreditLimit: number = 2000000
  ) => {
    if (!supabase || !pharmacyId.startsWith('request-')) {
      showToast('لا يمكن اعتماد الطلب دون اتصال آمن بقاعدة البيانات.', 'error');
      return;
    }
    if (assignedPassword.trim().length < 10) {
      showToast('يجب أن تكون كلمة المرور 10 خانات على الأقل.', 'warning');
      return;
    }
    if (!Number.isFinite(initialCreditLimit) || initialCreditLimit < 0) {
      showToast('سقف الائتمان غير صالح.', 'warning');
      return;
    }

    const requestId = pharmacyId.slice('request-'.length);
    void supabase.functions.invoke('approve-pharmacy-account', {
      body: {
        request_id: requestId,
        password: assignedPassword,
        credit_limit: initialCreditLimit,
      },
    }).then(({ data, error }) => {
      if (error || !data?.success || !data?.pharmacy_id) {
        showToast('تعذرت الموافقة أو إنشاء حساب الدخول: ' + (error?.message || data?.message || data?.error || 'خطأ غير معروف'), 'error');
        return;
      }
      const approved = pharmacies.find((p) => p.id === pharmacyId);
      if (!approved) {
        showToast('تم إنشاء الحساب، لكن تعذر تحديث القائمة محلياً. أعد تحميل لوحة الإدارة.', 'warning');
        return;
      }
      setPharmacies((prev) => [
        {
          ...approved,
          id: data.pharmacy_id,
          customerId: data.customer_code || approved.customerId,
          status: 'active',
          creditLimit: initialCreditLimit,
          password: '',
          accreditationNotes: `تم الاعتماد وإنشاء حساب دخول بتاريخ ${new Date().toLocaleDateString('ar-IQ')}`,
        },
        ...prev.filter((p) => p.id !== pharmacyId),
      ]);
      showToast('تم اعتماد الصيدلية وإنشاء حسابها في Supabase بنجاح ✓', 'success');
    }).catch((error) => {
      showToast('حدث خطأ أثناء اعتماد الصيدلية: ' + (error instanceof Error ? error.message : 'خطأ غير معروف'), 'error');
    });
  };

  const changePharmacyCreditLimit = async (
    pharmacyId: string,
    newLimit: number,
    reasonType: 'initial_approval' | 'guarantee_withdrawal' | 'late_payment' | 'admin_request' | 'risk_review' | 'other',
    reasonText: string
  ): Promise<boolean> => {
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
      showToast('رفع السقف يحتاج إجراء اعتماد منفصل؛ هذه الشاشة مخصصة للتخفيض.', 'warning');
      return false;
    }
    if (!supabase) {
      showToast('تعذر الاتصال بقاعدة البيانات. لم يتم حفظ التخفيض.', 'error');
      return false;
    }

    const { error } = await supabase.rpc('admin_change_credit_limit', {
      p_pharmacy_id: pharmacyId,
      p_new_limit: newLimit,
      p_reason_type: reasonType,
      p_reason_text: reason,
    });
    if (error) {
      showToast('لم يتم حفظ تخفيض سقف الائتمان: ' + error.message, 'error');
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
    showToast('تم حفظ تخفيض سقف الائتمان وتوثيق السبب والضمان في قاعدة البيانات ✓', 'success');
    return true;
  };

  const rejectPharmacyAccreditation = (pharmacyId: string) => {
    if (pharmacyId.startsWith('request-') && supabase) {
      const requestId = pharmacyId.slice('request-'.length);
      void supabase.from('pharmacy_accreditation_requests').update({ status: 'rejected' }).eq('id', requestId)
        .then(({ error }) => { if (error) showToast('تعذر حفظ رفض الطلب: ' + error.message, 'error'); });
    }
    setPharmacies((prev) => prev.map((p) => p.id === pharmacyId ? {
      ...p, status: 'suspended',
      accreditationNotes: `تم رفض الطلب أو تعليقه بواسطة الإدارة بتاريخ ${new Date().toLocaleDateString('ar-SY')}`,
    } : p));
    showToast('تم رفض أو تعليق طلب اعتماد الصيدلية', 'info');
  };

  const requestPharmacyAccreditation = async (data: {
    pharmacyName: string;
    pharmacistName: string;
    licenseNumber: string;
    city: string;
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    trackingCode: string;
    notes?: string;
  }): Promise<void> => {
    if (!supabase) throw new Error('اتصال قاعدة البيانات غير متاح. لم يتم إرسال الطلب.');
    const requestId = crypto.randomUUID();
    const { error } = await supabase.from('pharmacy_accreditation_requests').insert({
      id: requestId,
      tracking_code: data.trackingCode,
      pharmacy_name: data.pharmacyName,
      pharmacist_name: data.pharmacistName,
      license_number: data.licenseNumber,
      email: data.email,
      phone: data.phone,
      whatsapp: data.whatsapp || data.phone,
      city: data.city,
      address: data.address,
      notes: data.notes || null,
      status: 'pending',
    });
    if (error) {
      showToast('لم يتم حفظ طلب الاعتماد: ' + error.message, 'error');
      throw error;
    }
    const newAccount: PharmacyAccount = {
      id: 'request-' + requestId, customerId: data.trackingCode, name: data.pharmacyName,
      pharmacistName: data.pharmacistName, licenseNumber: data.licenseNumber, city: data.city,
      address: data.address, email: data.email, phone: data.phone, whatsapp: data.whatsapp || data.phone,
      creditLimit: 0, currentBalance: 0, status: 'pending', lastOrderDate: 'لم يطلب بعد',
      salesRep: 'قسم الاعتماد المركزي', username: data.phone, password: '',
      registrationDate: new Date().toISOString().slice(0, 10),
      accreditationNotes: data.notes || 'طلب اعتماد جديد تم إرساله عبر البوابة الإلكترونية.',
    };
    setPharmacies((prev) => [newAccount, ...prev.filter((p) => p.id !== newAccount.id)]);
    showToast('تم حفظ طلب اعتماد الصيدلية في قاعدة البيانات بنجاح ✓', 'success');
  };

  // B2B Submit Order (Bound to authenticated pharmacy)
  const submitOrder = async (notes?: string): Promise<Order | null> => {
    if (!currentPharmacy || cart.length === 0) return null;
    if (!supabase) {
      showToast('تعذر الاتصال بقاعدة البيانات. لم يتم إرسال الطلب.', 'error');
      return null;
    }

    const invalidItem = cart.find(({ product, quantity }) =>
      !Number.isFinite(getEffectiveProductPrice(product)) || getEffectiveProductPrice(product) <= 0 ||
      !Number.isFinite(quantity) || quantity < (product.minOrderQuantity || 1) ||
      quantity > product.stock
    );
    if (invalidItem) {
      showToast(
        invalidItem.product.price <= 0
          ? `لا يمكن طلب ${invalidItem.product.name}: سعر الجملة غير محدد من الإدارة.`
          : `تحقق من الكمية أو الحد الأدنى للطلب للصنف: ${invalidItem.product.name}`,
        'warning'
      );
      return null;
    }

    try {
      const rpcItems = cart.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
        bonus_qty: 0,
      }));
      const { data: orderId, error } = await supabase.rpc('create_order', {
        p_pharmacy_id: currentPharmacy.id,
        p_subtotal: 0,
        p_discount: 0,
        p_delivery_fee: 0,
        p_payment_method: 'credit',
        p_notes: notes || null,
        p_items: rpcItems,
      });
      if (error) throw error;
      if (!orderId) throw new Error('لم تُرجع قاعدة البيانات رقم الطلب.');

      const { data: savedOrder, error: readError } = await supabase
        .from('orders')
        .select('order_number, subtotal, total, created_at')
        .eq('id', orderId)
        .single();
      if (readError || !savedOrder) throw readError || new Error('تعذر قراءة الطلب المحفوظ.');

      const orderItems: OrderItem[] = cart.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        scientificName: item.product.scientificName,
        manufacturer: item.product.manufacturer,
        quantity: item.quantity,
        originalQuantity: item.quantity,
        unitPrice: getEffectiveProductPrice(item.product),
        unit: item.product.unit,
        bonusQuantity: 0,
        subtotal: getEffectiveProductPrice(item.product) * item.quantity,
        availabilityStatus: 'available',
        wasModified: false,
      }));
      const date = new Date(savedOrder.created_at || Date.now());
      const dateStr = date.toLocaleDateString('ar-IQ');
      const timeStr = date.toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' });
      const newOrder: Order = {
        id: savedOrder.order_number,
        orderNumber: savedOrder.order_number,
        pharmacyId: currentPharmacy.id,
        pharmacyName: currentPharmacy.name,
        pharmacistName: currentPharmacy.pharmacistName,
        customerId: currentPharmacy.customerId,
        phone: currentPharmacy.phone,
        address: currentPharmacy.address,
        city: currentPharmacy.city,
        date: `${dateStr} ${timeStr}`,
        items: orderItems,
        itemsTotal: Number(savedOrder.subtotal),
        bonusTotal: 0,
        discount: 0,
        deliveryFee: 0,
        totalAmount: Number(savedOrder.total),
        status: 'قيد المراجعة',
        paymentMethod: 'آجل على الحساب',
        deliveryShift: '',
        notes: notes || '',
        estimatedDelivery: 'سيتم تحديد موعد التسليم من قبل المستودع',
        timeline: [
          { status: 'قيد المراجعة', title: 'تم إرسال الطلب بنجاح', timestamp: `${dateStr} ${timeStr}`, completed: true, current: true, actor: currentPharmacy.name, note: 'تم حفظ الطلب في قاعدة البيانات وبانتظار مراجعة المستودع' },
          { status: 'تم اعتماد الطلب', title: 'مراجعة واعتماد المستودع', completed: false, current: false },
          { status: 'قيد التجهيز', title: 'تجهيز الطلبية والتعبئة', completed: false, current: false },
          { status: 'خرج للتوصيل', title: 'خروج شاحنة التوزيع', completed: false, current: false },
          { status: 'تم التسليم', title: 'التسليم وتأكيد الاستلام', completed: false, current: false },
        ],
        activityLog: [{
          id: `act-${Date.now()}`,
          timestamp: `${dateStr} ${timeStr}`,
          action: 'إنشاء الطلبية',
          details: `تم حفظ الطلب رقم ${savedOrder.order_number} في قاعدة البيانات.`,
          performedBy: currentPharmacy.name,
        }],
      };

      setOrders((prev) => [newOrder, ...prev.filter((o) => o.id !== newOrder.id)]);
      setConfirmedOrder(newOrder);
      clearCart();
      setCurrentPage('confirmation');
      addNotification({
        id: `notif-${Date.now()}`,
        orderId: newOrder.id,
        title: `طلبية جديدة: ${newOrder.id}`,
        message: `تم إرسال طلبية ${newOrder.pharmacyName} بقيمة ${formatCurrency(newOrder.totalAmount)}.`,
        timestamp: `${dateStr} ${timeStr}`,
        read: false,
        type: 'new_order',
      });
      setNewOrderAlert({ order: newOrder, visible: true });
      showToast(`تم حفظ الطلبية ${newOrder.id} بنجاح ✓`, 'success');
      return newOrder;
    } catch (error) {
      showToast('لم يتم إرسال الطلب. ' + (error instanceof Error ? error.message : 'حدث خطأ غير متوقع.'), 'error');
      return null;
    }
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

  // Persist order approval through the protected database workflow.
  const approveOrder = (orderId: string, notes?: string) => {
    updateOrderStatus(orderId, 'تم اعتماد الطلب', notes || 'اعتماد من إدارة المستودع');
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

  // Persist order rejection and release its reserved stock atomically.
  const rejectOrder = (orderId: string, reason: string, notes?: string) => {
    const detail = [reason, notes].filter(Boolean).join(' — ');
    updateOrderStatus(orderId, 'مرفوض', detail || 'رفض من إدارة المستودع');
  };

  // Modify Order Items Handler
  const modifyOrderItems = (orderId: string, updatedItems: OrderItem[], adminNote?: string) => {
    const timestamp = new Date().toISOString().split('T')[0] + ' ' + new Date().toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' });
    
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

  // Admin order transitions are committed in Supabase before the UI reports success.
  const updateOrderStatus = (orderId: string, newStatus: OrderStatus, note?: string) => {
    if (!supabase) {
      showToast('لا يمكن تحديث حالة الطلب دون اتصال بقاعدة البيانات.', 'error');
      return;
    }
    const statusMap: Record<string, string> = {
      'تم اعتماد الطلب': 'approved',
      'قيد التجهيز': 'processing',
      'جاهز للتسليم': 'ready',
      'خرج للتوصيل': 'out_for_delivery',
      'تم التسليم': 'delivered',
      'مرفوض': 'rejected',
      'ملغى': 'cancelled',
    };
    const databaseStatus = statusMap[newStatus];
    if (!databaseStatus) {
      showToast('حالة الطلب غير مدعومة في قاعدة البيانات.', 'error');
      return;
    }

    void Promise.resolve(supabase.rpc('admin_update_order_status', {
      p_order_number: orderId,
      p_status: databaseStatus,
      p_note: note || null,
    })).then(({ error }) => {
      if (error) {
        showToast('لم يتم حفظ تغيير حالة الطلب: ' + error.message, 'error');
        return;
      }

      const timestamp = new Date().toLocaleString('ar-IQ');
      setOrders((prev) => prev.map((order) => {
        if (order.id !== orderId) return order;
        const timeline = (order.timeline || []).map((step) => ({
          ...step,
          completed: step.completed || step.status === newStatus,
          current: step.status === newStatus,
          ...(step.status === newStatus ? { timestamp, actor: 'إدارة المستودع', note: note || step.note } : {}),
        }));
        const updated: Order = {
          ...order,
          status: newStatus,
          timeline,
          activityLog: [{
            id: `act-${Date.now()}`,
            timestamp,
            action: `تحديث الحالة إلى: ${newStatus}`,
            details: note || `تم تغيير حالة الطلبية إلى ${newStatus}`,
            performedBy: 'إدارة المستودع',
          }, ...(order.activityLog || [])],
        };
        if (selectedOrderForModal?.id === orderId) setSelectedOrderForModal(updated);
        return updated;
      }));
      addNotification({
        id: `notif-${Date.now()}`,
        orderId,
        title: newStatus === 'تم التسليم' ? `تم تسليم الطلبية ${orderId}` : `تحديث حالة الطلبية ${orderId}`,
        message: note || `تم تحديث حالة الطلبية إلى: ${newStatus}`,
        timestamp,
        read: false,
        type: (newStatus === 'مرفوض' || newStatus === 'ملغى') ? 'order_rejected' : newStatus === 'تم اعتماد الطلب' ? 'order_approved' : 'order_processing',
      });
      showToast(`تم حفظ حالة الطلبية ${orderId}: ${newStatus} ✓`, 'success');
    }).catch((error) => {
      showToast('تعذر تحديث الطلب: ' + (error instanceof Error ? error.message : 'خطأ غير معروف'), 'error');
    });
  };

  // Simulated live new order trigger (for testing the alert flow)
  const togglePharmacyStatus = (pharmacyId: string) => {
    if (pharmacyId.startsWith('request-')) {
      showToast('طلبات الاعتماد تُدار من تبويب طلبات الاعتماد.', 'warning');
      return;
    }
    const pharmacy = pharmacies.find((p) => p.id === pharmacyId);
    if (!pharmacy || !supabase) {
      showToast('تعذر العثور على حساب الصيدلية أو الاتصال بقاعدة البيانات.', 'error');
      return;
    }
    const nextStatus = pharmacy.status === 'active' ? 'suspended' : 'active';
    void supabase.from('pharmacies').update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', pharmacyId)
      .then(({ error }) => {
        if (error) {
          showToast('لم يتم حفظ حالة الصيدلية: ' + error.message, 'error');
          return;
        }
        setPharmacies((prev) => prev.map((p) => p.id === pharmacyId ? { ...p, status: nextStatus } : p));
        if (currentPharmacy?.id === pharmacyId) {
          setCurrentPharmacy((prev) => prev ? { ...prev, status: nextStatus } : null);
          if (nextStatus === 'suspended') setCurrentPage('/suspended');
        }
        showToast(nextStatus === 'active' ? 'تم تفعيل حساب الصيدلية في قاعدة البيانات ✓' : 'تم تعليق حساب الصيدلية في قاعدة البيانات ✓', 'success');
      });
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
      if (updates.brand !== undefined) payload.brand = updates.brand;
      if (updates.brandImage !== undefined) payload.brand_image_url = updates.brandImage;
      if (updates.category !== undefined) payload.category = updates.category;
      if (updates.form !== undefined) payload.form = updates.form;
      if (updates.strength !== undefined) payload.strength = updates.strength;
      if (updates.packageSize !== undefined) payload.package_size = updates.packageSize;
      if (updates.unit !== undefined) payload.unit = updates.unit;
      if (updates.description !== undefined) payload.description = updates.description;
      if (updates.image !== undefined) payload.image_url = updates.image;
      if (updates.price !== undefined) payload.wholesale_price = updates.price;
      if (updates.discountPrice !== undefined) payload.discount_price = updates.discountPrice && updates.discountPrice > 0 ? updates.discountPrice : null;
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
    const targetPharmacy = currentPharmacy;
    if (!targetPharmacy) return { text: '', url: '', totalItems: cart.length, totalQuantity: 0 };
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
      const effectivePrice = getEffectiveProductPrice(item.product);
      lines.push(`   السعر الإفرادي: ${effectivePrice.toLocaleString('ar-SY')} ل.س`);
      if (effectivePrice < item.product.price) lines.push(`   السعر قبل الخصم: ${item.product.price.toLocaleString('ar-SY')} ل.س`);
      lines.push(`   المجموع: ${(effectivePrice * item.quantity).toLocaleString('ar-SY')} ل.س`);
      lines.push('');
    });

    lines.push('----------------------------------------');
    lines.push(`عدد الأصناف: ${cart.length} أصناف`);
    lines.push(`إجمالي عدد العبوات: ${totalQty} عبوة`);
    lines.push(`إجمالي قيمة الطلبية: ${cartSubtotal.toLocaleString('ar-SY')} ل.س`);
    lines.push('----------------------------------------');
    lines.push('يرجى تأكيد الاستلام ومراجعة الفاتورة مع مندوب التوزيع.');

    const fullText = lines.join('\n');
    const cleanNumber = warehouseConfig.whatsapp.replace(/[^0-9]/g, '');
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
        userRole,
        currentPharmacy,
        loginAsPharmacy,
        loginAsAdmin,
        logout,
        switchRoleFast,
        updatePharmacyProfile,
        resetPharmacyPassword,
        approvePharmacyAccreditation,
        changePharmacyCreditLimit,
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
        recordOrderShortage,
        resolveOrderShortage,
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
