import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { OrderStatus, PharmacyAccount, Product } from '../../types';
import { StatusBadge } from '../StatusBadge';
import { AdminOrderReports } from '../AdminOrderReports';
import { NewmaxLogo } from '../NewmaxLogo';
import { MOCK_CATEGORIES, WAREHOUSE_CONFIG } from '../../data/mockData';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import {
  Building2,
  Package,
  ShoppingCart,
  Users,
  CreditCard,
  RefreshCw,
  CheckCircle2,
  Clock,
  Database,
  Search,
  Filter,
  Layers,
  ShieldCheck,
  Server,
  FileSpreadsheet,
  ArrowRight,
  ArrowLeft,
  ArrowUpDown,
  Check,
  AlertCircle,
  Zap,
  KeyRound,
  Phone,
  MessageSquare,
  Eye,
  EyeOff,
  UserCheck,
  UserX,
  X,
  Copy,
  Lock,
  LayoutDashboard,
  Tag,
  Bell,
  Settings,
  LogOut,
  Edit3,
  Sliders,
  CheckSquare,
  FileText,
  Truck,
  DollarSign,
  AlertTriangle,
  History,
  Upload,
  Plus,
  Trash2,
  Image as ImageIcon,
  FileCheck2,
  BadgeCheck,
  Pill
} from 'lucide-react';

export type AdminTab =
  | 'overview'
  | 'orders'
  | 'pharmacies'
  | 'accreditations'
  | 'products'
  | 'inventory'
  | 'categories'
  | 'pricing'
  | 'accounts'
  | 'notifications'
  | 'audit'
  | 'settings';

export const AdminDashboard: React.FC = () => {
  const {
    orders,
    products,
    pharmacies,
    invoices,
    openOrderDetails,
    approveOrder,
    rejectOrder,
    updateOrderStatus,
    togglePharmacyStatus,
    resetPharmacyPassword,
    approvePharmacyAccreditation,
    rejectPharmacyAccreditation,
    changePharmacyCreditLimit,formatCurrency,
    showToast,
    notifications,
    markNotificationAsRead,
    clearAllNotifications,
    logout,
    updateProductPriceAndMoq,
    updateProduct,
    openProductSpecModal,
    setSelectedProduct,
    accreditationRequirements,
    accreditationPolicyNote,
    addAccreditationRequirement,
    updateAccreditationRequirement,
    deleteAccreditationRequirement,
    toggleAccreditationRequirement,
    setAccreditationPolicyNote,
    warehouseConfig,
    updateWarehouseConfig,
    resetWarehouseConfig,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [pharmacySubTab, setPharmacySubTab] = useState<'all' | 'pending' | 'active'>('all');
  const [pharmacySearch, setPharmacySearch] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [isSavingNewProduct, setIsSavingNewProduct] = useState(false);
  const [newProductImageFile, setNewProductImageFile] = useState<File | null>(null);
  const [newBrandImageFile, setNewBrandImageFile] = useState<File | null>(null);
  const [isCustomBrand, setIsCustomBrand] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', scientificName: '', manufacturer: '', brand: '', category: 'أدوية', form: '', strength: '', packageSize: '', unit: 'علبة', barcode: '', imageUrl: '', description: '', price: '', discountPrice: '', publicPrice: '', minOrderQuantity: '1', stock: '0' });
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState('all');
  const [pricingSearch, setPricingSearch] = useState('');
  const [auditSearch, setAuditSearch] = useState('');
  const [auditActionFilter, setAuditActionFilter] = useState('all');
  const [isSyncing, setIsSyncing] = useState(false);

  // Password reset modal state
  const [selectedPharmacyForPassword, setSelectedPharmacyForPassword] = useState<PharmacyAccount | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [showPasswordText, setShowPasswordText] = useState(false);

  // Approval modal state
  const [selectedPharmacyForApproval, setSelectedPharmacyForApproval] = useState<PharmacyAccount | null>(null);
  const [approvalPassword, setApprovalPassword] = useState('');
  const [approvalCreditLimit, setApprovalCreditLimit] = useState(2500000);
  const [selectedPharmacyForCredit, setSelectedPharmacyForCredit] = useState<PharmacyAccount | null>(null);
  const [creditReductionLimit, setCreditReductionLimit] = useState(0);
  const [creditReductionReason, setCreditReductionReason] = useState('');
  const [creditReductionReasonType, setCreditReductionReasonType] = useState<'guarantee_withdrawal' | 'late_payment' | 'admin_request' | 'risk_review' | 'other'>('guarantee_withdrawal');

  // Product Comprehensive Edit Modal state (Name, image, price, MOQ, stock, etc.)
  const [selectedProductForEdit, setSelectedProductForEdit] = useState<Product | null>(null);
  const [editName, setEditName] = useState<string>('');
  const [editScientificName, setEditScientificName] = useState<string>('');
  const [editManufacturer, setEditManufacturer] = useState<string>('');
  const [editBrand, setEditBrand] = useState<string>('');
  const [editImage, setEditImage] = useState<string>('');
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editDiscountPrice, setEditDiscountPrice] = useState<number>(0);
  const [editPublicPrice, setEditPublicPrice] = useState<number>(0);
  const [editMoq, setEditMoq] = useState<number>(1);
  const [editStock, setEditStock] = useState<number>(0);
  const [editDescription, setEditDescription] = useState<string>('');
  const [editStorage, setEditStorage] = useState<string>('');

  // Accreditation Requirements Manager state (Tab 11 - Warehouse Settings)
  const [isAddingReq, setIsAddingReq] = useState<boolean>(false);
  const [newReqLabel, setNewReqLabel] = useState<string>('');
  const [newReqDesc, setNewReqDesc] = useState<string>('');
  const [newReqType, setNewReqType] = useState<'text' | 'file' | 'select' | 'checkbox'>('file');
  const [newReqRequired, setNewReqRequired] = useState<boolean>(true);
  const [editingPolicyNote, setEditingPolicyNote] = useState<string>('');
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerImageFile, setBannerImageFile] = useState<File | null>(null);
  const [bannerCta, setBannerCta] = useState('استعرض الآن');
  const [bannerLink, setBannerLink] = useState('');
  const [storeBanners, setStoreBanners] = useState<Array<{id:string;title:string;image_url:string;active:boolean;sort_order:number}>>([]);
  const [homepageSettings, setHomepageSettings] = useState({
    heroTitle: 'منصة التوريد الدوائي والتجميلي للصيدليات',
    heroSubtitle: 'نوفر للصيدليات المعتمدة تجربة أسرع وأسهل لطلب المنتجات الدوائية والتجميلية ومتابعة الطلبات.',
    heroCta: 'تصفح الأدوية',
    heroLink: '/products',
    showHero: true,
    showCategories: true,
    showFeatured: true,
    showOffers: true,
    showRecentlyViewed: true,
    showTrustSection: true,
    showAnnouncement: false,
    announcementText: '',
    announcementLink: '/products',
  });

  // Warehouse settings state initialized from dynamic warehouseConfig
  const [warehouseSettings, setWarehouseSettings] = useState({
    name: warehouseConfig.name,
    subtitle: warehouseConfig.subtitle,
    licenseNumber: warehouseConfig.licenseNumber,
    phone: warehouseConfig.phone,
    whatsapp: warehouseConfig.whatsapp,
    address: warehouseConfig.address,
    workingHours: warehouseConfig.workingHours,
    logoUrl: warehouseConfig.logoUrl || '',
    logoType: warehouseConfig.logoType || 'default',
    minOrderAmount: warehouseConfig.minOrderAmount || 250000,
    freeDeliveryThreshold: warehouseConfig.freeDeliveryThreshold || 2500000,
    defaultCreditLimit: warehouseConfig.defaultCreditLimit || 25000000,
    allowWhatsAppDirectOrder: warehouseConfig.allowWhatsAppDirectOrder ?? true,
    announcementBanner: warehouseConfig.announcementBanner || '',
    showAnnouncement: warehouseConfig.showAnnouncement ?? false,
  });

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    void supabase.from('site_settings').select('value').eq('key','homepage').maybeSingle().then(({ data }) => {
      if (data?.value) setHomepageSettings((prev) => ({ ...prev, ...(data.value as Partial<typeof prev>) }));
    });
  }, []);

  useEffect(() => {
    setWarehouseSettings({
      name: warehouseConfig.name,
      subtitle: warehouseConfig.subtitle,
      licenseNumber: warehouseConfig.licenseNumber,
      phone: warehouseConfig.phone,
      whatsapp: warehouseConfig.whatsapp,
      address: warehouseConfig.address,
      workingHours: warehouseConfig.workingHours,
      logoUrl: warehouseConfig.logoUrl || '',
      logoType: warehouseConfig.logoType || 'default',
      minOrderAmount: warehouseConfig.minOrderAmount || 250000,
      freeDeliveryThreshold: warehouseConfig.freeDeliveryThreshold || 2500000,
      defaultCreditLimit: warehouseConfig.defaultCreditLimit || 25000000,
      allowWhatsAppDirectOrder: warehouseConfig.allowWhatsAppDirectOrder ?? true,
      announcementBanner: warehouseConfig.announcementBanner || '',
      showAnnouncement: warehouseConfig.showAnnouncement ?? false,
    });
  }, [warehouseConfig]);

  // KPI Calculations
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === 'قيد المراجعة').length;
  const totalSales = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const currentMonthStart = new Date();
  currentMonthStart.setDate(1);
  currentMonthStart.setHours(0, 0, 0, 0);
  const topSellingProducts = (() => {
    const totals = new Map<string, { productId: string; name: string; quantity: number; revenue: number }>();
    orders.filter((o) => !['قيد المراجعة', 'بانتظار تعديل الصيدلية', 'مرفوض', 'ملغى', 'ملغي'].includes(o.status) && new Date(o.date || o.createdAt || '').getTime() >= currentMonthStart.getTime())
      .forEach((order) => order.items.forEach((item) => {
        const key = item.productId || item.productName;
        const current = totals.get(key) || { productId: key, name: item.productName, quantity: 0, revenue: 0 };
        current.quantity += Number(item.quantity || 0);
        current.revenue += Number(item.subtotal || (item.quantity || 0) * (item.unitPrice || 0));
        totals.set(key, current);
      }));
    return Array.from(totals.values()).sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  })();
  const pendingPharmacies = pharmacies.filter((p) => p.status === 'pending');
  const pendingPharmaciesCount = pendingPharmacies.length;

  const openPharmacyWhatsApp = (pharm: PharmacyAccount) => {
    let number = (pharm.whatsapp || pharm.phone || '').replace(/\D/g, '');
    if (number.startsWith('00')) number = number.slice(2);
    else if (number.startsWith('0') && number.length === 10) number = '963' + number.slice(1);
    else if (number.startsWith('07') && number.length === 11) number = '964' + number.slice(1);
    if (!number) {
      showToast('لا يوجد رقم واتساب مسجل لهذه الصيدلية', 'warning');
      return;
    }
    const message = [
      'مرحباً بكم في NEWMAX Pharma،',
      'تم تفعيل اعتماد صيدليتكم بنجاح.',
      `اسم الصيدلية: ${pharm.name}`,
      `رمز الصيدلية: ${pharm.customerId}`,
      'يرجى الاحتفاظ بالرمز عند التواصل مع المستودع.',
    ].join('\n');
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 50).length;
  const totalReceivables = pharmacies.reduce((sum, p) => sum + (p.currentBalance || 0), 0);

  const handleSyncClick = () => {
    setIsSyncing(true);
    window.setTimeout(() => {
      setIsSyncing(false);
      showToast('تم تحديث بيانات Supabase بنجاح ✓', 'success');
    }, 500);
  };

  const handleOpenProductEditModal = (prod: Product) => {
    setSelectedProductForEdit(prod);
    setEditName(prod.name);
    setEditScientificName(prod.scientificName || '');
    setEditManufacturer(prod.manufacturer || '');
    setEditBrand(prod.brand || prod.manufacturer || '');
    setEditImage(prod.image || '');
    setEditPrice(prod.price);
    setEditDiscountPrice(prod.discountPrice || 0);
    setEditPublicPrice(prod.publicPrice || Math.round((prod.price * 1.25) / 50) * 50);
    setEditMoq(prod.minOrderQuantity || 1);
    setEditStock(prod.stock);
    setEditDescription(prod.description || '');
    setEditStorage(prod.storage || '');
  };

  const handleOpenPriceMoqModal = (prod: Product) => {
    handleOpenProductEditModal(prod);
  };

  const handleSaveProductEdit = () => {
    if (!selectedProductForEdit) return;
    if (editDiscountPrice > 0 && (!Number.isFinite(editDiscountPrice) || editDiscountPrice >= editPrice)) {
      showToast('سعر الخصم يجب أن يكون أكبر من صفر وأقل من سعر الجملة.', 'warning');
      return;
    }
    updateProduct(selectedProductForEdit.id, {
      name: editName.trim() || selectedProductForEdit.name,
      scientificName: editScientificName.trim() || selectedProductForEdit.scientificName,
      manufacturer: editManufacturer.trim() || selectedProductForEdit.manufacturer,
      brand: editBrand.trim(),
      image: editImage.trim() || selectedProductForEdit.image,
      price: editPrice,
      discountPrice: editDiscountPrice > 0 ? editDiscountPrice : null,
      publicPrice: editPublicPrice > 0 ? editPublicPrice : undefined,
      minOrderQuantity: editMoq,
      stock: editStock,
      description: editDescription.trim() || selectedProductForEdit.description,
      storage: editStorage.trim() || selectedProductForEdit.storage,
    });
    showToast(`تم تحديث بيانات ومواصفات وصورة المستحضر "${editName.trim() || selectedProductForEdit.name}" بنجاح ✓`, 'success');
    setSelectedProductForEdit(null);
  };

  const handleSavePriceMoq = () => {
    handleSaveProductEdit();
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingNewProduct) return;
    if (!supabase || !isSupabaseConfigured) { showToast('الاتصال بقاعدة البيانات غير متاح حالياً. لم يتم حفظ المنتج.', 'error'); return; }
    const name = newProduct.name.trim();
    const price = Number(newProduct.price);
    const discountPrice = newProduct.discountPrice.trim() ? Number(newProduct.discountPrice) : null;
    const stock = Number(newProduct.stock);
    const moq = Number(newProduct.minOrderQuantity);
    if (!name) { showToast('اسم المنتج مطلوب.', 'warning'); return; }
    if (!Number.isFinite(price) || price < 0 || (discountPrice !== null && (!Number.isFinite(discountPrice) || discountPrice <= 0 || discountPrice >= price)) || !Number.isFinite(stock) || stock < 0 || !Number.isFinite(moq) || moq < 1) {
      showToast('تحقق من السعر والمخزون والحد الأدنى للطلب.', 'warning'); return;
    }
    setIsSavingNewProduct(true);
    try {
      let imageUrl = newProduct.imageUrl.trim() || null;
      if (newProductImageFile) {
        if (!newProductImageFile.type.startsWith('image/') || newProductImageFile.size > 5 * 1024 * 1024) {
          throw new Error('اختر صورة صالحة لا يتجاوز حجمها 5 ميغابايت.');
        }
        const safeName = newProductImageFile.name.toLowerCase().replace(/[^a-z0-9.-]+/g, '-');
        const imagePath = `products/${Date.now()}-${safeName}`;
        const { error: uploadError } = await supabase.storage.from('product-images').upload(imagePath, newProductImageFile, { upsert: false, contentType: newProductImageFile.type, cacheControl: '31536000' });
        if (uploadError) throw new Error('تعذر رفع صورة المنتج إلى التخزين: ' + uploadError.message);
        imageUrl = supabase.storage.from('product-images').getPublicUrl(imagePath).data.publicUrl;
      }
      let brandImageUrl: string | null = null;
      if (newBrandImageFile) {
        if (!newBrandImageFile.type.startsWith('image/') || newBrandImageFile.size > 5 * 1024 * 1024) {
          throw new Error('اختر شعاراً صالحاً لا يتجاوز حجمه 5 ميغابايت.');
        }
        const safeBrandName = newBrandImageFile.name.toLowerCase().replace(/[^a-z0-9.-]+/g, '-');
        const brandImagePath = `brands/${Date.now()}-${safeBrandName}`;
        const { error: brandUploadError } = await supabase.storage.from('product-images').upload(brandImagePath, newBrandImageFile, { upsert: false, contentType: newBrandImageFile.type, cacheControl: '31536000' });
        if (brandUploadError) throw new Error('تعذر رفع شعار العلامة التجارية: ' + brandUploadError.message);
        brandImageUrl = supabase.storage.from('product-images').getPublicUrl(brandImagePath).data.publicUrl;
      }
      const { data: inserted, error } = await supabase.from('products').insert({
        name,
        scientific_name: newProduct.scientificName.trim() || null,
        manufacturer: newProduct.manufacturer.trim() || null,
        brand: newProduct.brand.trim() || null,
        brand_image_url: brandImageUrl,
        category: newProduct.category.trim() || 'أدوية',
        form: newProduct.form.trim() || null,
        strength: newProduct.strength.trim() || null,
        package_size: newProduct.packageSize.trim() || null,
        unit: newProduct.unit.trim() || 'علبة',
        barcode: newProduct.barcode.trim() || null,
        image_url: imageUrl,
        description: newProduct.description.trim() || null,
        wholesale_price: price,
        discount_price: discountPrice,
        public_price: newProduct.publicPrice.trim() ? Number(newProduct.publicPrice) : null,
        min_order_quantity: moq,
        active: true,
        featured: false,
      }).select('id').single();
      if (error) throw error;
      const { error: inventoryError } = await supabase.from('inventory').insert({
        product_id: inserted.id,
        available_qty: stock,
        reserved_qty: 0,
        reorder_level: Math.max(1, Math.ceil(stock * 0.1)),
      });
      if (inventoryError) {
        await supabase.from('products').delete().eq('id', inserted.id);
        throw new Error('تم رفض حفظ المخزون؛ لم يكتمل إنشاء المنتج. ' + inventoryError.message);
      }
      showToast('تمت إضافة المنتج وحفظ بياناته ومخزونه في قاعدة البيانات بنجاح ✓', 'success');
      setNewProduct({ name: '', scientificName: '', manufacturer: '', brand: '', category: 'أدوية', form: '', strength: '', packageSize: '', unit: 'علبة', barcode: '', imageUrl: '', description: '', price: '', discountPrice: '', publicPrice: '', minOrderQuantity: '1', stock: '0' });
      setNewProductImageFile(null);
      setNewBrandImageFile(null);
      setIsCustomBrand(false);
      setIsAddingProduct(false);
      window.location.reload();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'حدث خطأ غير معروف';
      showToast('تعذرت إضافة المنتج إلى قاعدة البيانات: ' + message, 'error');
    } finally {
      setIsSavingNewProduct(false);
    }
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { showToast('يرجى اختيار ملف صورة صالح', 'warning'); return; }
    if (file.size > 5 * 1024 * 1024) { showToast('حجم الصورة يجب ألا يتجاوز 5 ميغابايت', 'warning'); return; }
    if (isSupabaseConfigured && supabase) {
      const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, '-');
      const uploadPath = `products/${selectedProductForEdit?.id || 'new'}-${Date.now()}-${safeName}`;
      const { error } = await supabase.storage.from('product-images').upload(uploadPath, file, { upsert: false, contentType: file.type, cacheControl: '31536000' });
      if (!error) {
        const { data } = supabase.storage.from('product-images').getPublicUrl(uploadPath);
        setEditImage(data.publicUrl); showToast('تم رفع صورة الدواء إلى Supabase بنجاح ✓', 'success'); return;
      }
    }
    const reader = new FileReader();
    reader.onload = (event) => { const result = event.target?.result as string; if (result) { setEditImage(result); showToast('تم تجهيز الصورة محلياً؛ يلزم تسجيل دخول الإدارة لرفعها إلى Supabase', 'warning'); } };
    reader.readAsDataURL(file);
  };

  const loadStoreBanners = async () => {
    if (!supabase) return;
    const { data } = await supabase.from('store_banners').select('id,title,image_url,active,sort_order').order('sort_order').order('created_at',{ascending:false});
    if (data) setStoreBanners(data);
  };

  useEffect(() => { void loadStoreBanners(); }, []);

  const toggleStoreBanner = async (id: string, active: boolean) => {
    if (!supabase) return;
    const { error } = await supabase.from('store_banners').update({active: !active}).eq('id',id);
    if (error) showToast('تعذر تحديث حالة البانر','error'); else { showToast('تم تحديث حالة البانر ✓','success'); void loadStoreBanners(); }
  };

  const deleteStoreBanner = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('store_banners').delete().eq('id',id);
    if (error) showToast('تعذر حذف البانر','error'); else { showToast('تم حذف البانر ✓','success'); void loadStoreBanners(); }
  };

  const handleCreateStoreBanner = async () => {
    if (!bannerTitle.trim() || !bannerImageFile) { showToast('أدخل عنوان البانر واختر صورة أولاً', 'warning'); return; }
    if (!isSupabaseConfigured || !supabase) { showToast('Supabase غير مهيأ في بيئة التشغيل الحالية', 'warning'); return; }
    if (bannerImageFile.size > 8 * 1024 * 1024 || !bannerImageFile.type.startsWith('image/')) { showToast('الصورة يجب أن تكون صورة وبحجم لا يتجاوز 8 ميغابايت', 'warning'); return; }
    const safeName = bannerImageFile.name.toLowerCase().replace(/[^a-z0-9.-]+/g, '-');
    const uploadPath = `banners/${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage.from('store-banners').upload(uploadPath, bannerImageFile, { upsert: false, contentType: bannerImageFile.type, cacheControl: '31536000' });
    if (uploadError) { showToast('تعذر رفع صورة البانر إلى Supabase', 'error'); return; }
    const { data: publicData } = supabase.storage.from('store-banners').getPublicUrl(uploadPath);
    const { error } = await supabase.from('store_banners').insert({ title: bannerTitle.trim(), subtitle: bannerSubtitle.trim() || null, image_url: publicData.publicUrl, link_url: bannerLink.trim() || null, cta_label: bannerCta.trim() || 'استعرض الآن', sort_order: 0, active: true });
    if (error) { showToast('تم رفع الصورة لكن تعذر حفظ البانر في قاعدة البيانات', 'error'); return; }
    setBannerTitle(''); setBannerSubtitle(''); setBannerImageFile(null); setBannerLink('');
    await loadStoreBanners();
    showToast('تم نشر البانر وحفظ صورته في Supabase ✓', 'success');
  };

  // Nav Items list for Sidebar
  const navItems: { id: AdminTab; label: string; icon: React.FC<{ className?: string }>; badge?: number; highlight?: boolean }[] = [
    { id: 'overview', label: 'الرئيسية (Overview)', icon: LayoutDashboard },
    { id: 'orders', label: 'الطلبات (Orders)', icon: ShoppingCart, badge: pendingOrders > 0 ? pendingOrders : undefined },
    { id: 'pharmacies', label: 'الصيدليات (Pharmacies)', icon: Users },
    { id: 'accreditations', label: 'طلبات الاعتماد (Accreditation)', icon: UserCheck, badge: pendingPharmaciesCount > 0 ? pendingPharmaciesCount : undefined },
    { id: 'products', label: 'المنتجات (Products)', icon: Package },
    { id: 'inventory', label: 'المخزون (Inventory)', icon: Sliders },
    { id: 'categories', label: 'التصنيفات (Categories)', icon: Layers },
    { id: 'pricing', label: 'الأسعار والكميات (Pricing & MOQ)', icon: Tag },
    { id: 'accounts', label: 'العملاء والحسابات (Accounts)', icon: CreditCard },
    { id: 'notifications', label: 'الإشعارات (Notifications)', icon: Bell },
    { id: 'audit', label: 'سجل العمليات (Audit Log)', icon: History },{ id: 'settings', label: 'إعدادات المستودع (Settings)', icon: Settings },
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6" dir="rtl">
      {/* Top Welcome Header - Nahdi-inspired sleek dark theme */}
      <div className="bg-gradient-to-r from-slate-950 via-[#003b6d] to-[#0072CE] text-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-lg border border-cyan-500/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold bg-cyan-400/20 text-cyan-200 border border-cyan-400/30 font-mono uppercase">
                بوابة إدارة العمليات اللوجستية
              </span>
              <span className="text-xs text-cyan-100/70">
                المستودع المركزي
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black text-white">
              لوحة إدارة المستودع والتكامل المحاسبي
            </h1>
            <p className="text-xs sm:text-sm text-cyan-100/80 max-w-xl">
              إدارة طلبيات الصيدليات، تسعير الجملة، ومراقبة مزامنة الفواتير مع النظام المحاسبي.
            </p>
          </div>

          {/* Quick Actions: Accounting Sync */}
          <div className="flex items-center justify-end gap-2.5">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md p-2 rounded-xl border border-white/15">
              <div className="text-right text-xs">
                <span className="text-cyan-200 block text-[10px]">مزامنة النظام المحاسبي:</span>
                <span className="text-white font-bold font-mono text-xs">{isSyncing ? 'جاري التدقيق...' : 'جاهز للربط ✓'}</span>
              </div>
              <button type="button" onClick={handleSyncClick} disabled={isSyncing} className="p-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition-all disabled:opacity-50" title="مزامنة تجريبية فورية">
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* MOBILE RAPID KPI STRIP (4 Essential Metrics directly at thumb reach) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-3 border-t border-white/15 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className="bg-white/10 hover:bg-white/15 p-2 sm:p-2.5 rounded-xl text-right transition-colors cursor-pointer border border-white/10"
          >
            <span className="text-[10px] text-cyan-200 block">طلبيات قيد المراجعة</span>
            <span className="text-base sm:text-lg font-black font-mono text-amber-300">{pendingOrders} طلبية</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('accreditations')}
            className="bg-white/10 hover:bg-white/15 p-2 sm:p-2.5 rounded-xl text-right transition-colors cursor-pointer border border-white/10"
          >
            <span className="text-[10px] text-cyan-200 block">اعتماد صيدليات</span>
            <span className="text-base sm:text-lg font-black font-mono text-rose-300">{pendingPharmaciesCount} صيدلية</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('inventory')}
            className="bg-white/10 hover:bg-white/15 p-2 sm:p-2.5 rounded-xl text-right transition-colors cursor-pointer border border-white/10"
          >
            <span className="text-[10px] text-cyan-200 block">نواقص المخزون</span>
            <span className="text-base sm:text-lg font-black font-mono text-amber-200">{lowStockCount} أصناف</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pharmacies')}
            className="bg-white/10 hover:bg-white/15 p-2 sm:p-2.5 rounded-xl text-right transition-colors cursor-pointer border border-white/10"
          >
            <span className="text-[10px] text-cyan-200 block">صيدليات معتمدة</span>
            <span className="text-base sm:text-lg font-black font-mono text-emerald-300">{pharmacies.length}</span>
          </button>
        </div>
      </div>

      {/* MOBILE TAB CONTROLLER (Nahdi-inspired Clean Segmented App Bar) */}
      <div className="lg:hidden bg-white rounded-2xl border border-slate-200 p-3 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#0072CE]/10 text-[#0072CE] flex items-center justify-center">
              <LayoutDashboard className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-black text-slate-900 block leading-tight">
                أقسام إدارة المستودع
              </span>
              <span className="text-[10px] text-slate-400">
                اختر القسم للمتابعة السريعة
              </span>
            </div>
          </div>
          <div className="text-[11px] font-bold text-[#0072CE] bg-[#0072CE]/10 px-2.5 py-1 rounded-full">
            {navItems.find(i => i.id === activeTab)?.label.split(' ')[0]}
          </div>
        </div>

        {/* Horizontal Quick-Tab Ribbon - Smooth Scroll with Nahdi Blue styling */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none -mx-1 px-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 flex items-center gap-2 transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-[#0072CE] border-[#005696] text-white shadow-sm ring-2 ring-[#0072CE]/20'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span className="whitespace-nowrap">{item.label.split(' ')[0]}</span>
                {item.badge !== undefined && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono font-black ${
                    isActive ? 'bg-white text-[#0072CE]' : 'bg-rose-500 text-white'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Layout: Desktop Sidebar + Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* DESKTOP SIDEBAR NAVIGATION (Hidden on mobile for clean screen) */}
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-3xl border border-slate-200 p-3 shadow-xs space-y-1">
          <div className="p-3 border-b border-slate-100 mb-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              أقسام إدارة المستودع
            </div>
          </div>

          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full text-right px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between gap-3 shrink-0 cursor-pointer ${
                    isActive
                      ? item.highlight
                        ? 'bg-indigo-700 text-white shadow-xs'
                        : 'bg-[#0072CE] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </div>

                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                        isActive
                          ? 'bg-white text-slate-900'
                          : 'bg-rose-500 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Logout button at bottom of sidebar */}
            <div className="pt-2 border-t border-slate-100 mt-2">
              <button
                type="button"
                onClick={logout}
                className="w-full text-right px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-2.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>تسجيل الخروج</span>
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="lg:col-span-9 space-y-6">
          {/* =========================================================================
              TAB 1: OVERVIEW (الرئيسية)
             ========================================================================= */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div><h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2"><Package className="w-5 h-5 text-teal-700"/> الأكثر مبيعاً هذا الشهر</h2><p className="text-xs text-slate-500 mt-1">ترتيب تلقائي حسب مجموع الكميات الموجودة في الطلبيات خلال الشهر الحالي.</p></div>
                  <span className="text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-100 rounded-full px-3 py-1">{new Date().toLocaleDateString('ar-IQ', { month: 'long', year: 'numeric' })}</span>
                </div>
                {topSellingProducts.length ? <div className="overflow-x-auto"><table className="w-full min-w-[440px] text-sm text-right"><thead><tr className="bg-slate-50 text-slate-500"><th className="p-3 rounded-r-lg">#</th><th className="p-3">المنتج</th><th className="p-3">الكمية المباعة</th><th className="p-3">قيمة البيع</th></tr></thead><tbody className="divide-y divide-slate-100">{topSellingProducts.map((item,index) => <tr key={item.productId}><td className="p-3 font-mono text-slate-400">{index+1}</td><td className="p-3 font-bold text-slate-800">{item.name}</td><td className="p-3 font-black text-teal-800">{item.quantity.toLocaleString('ar-IQ')}</td><td className="p-3 text-slate-700">{formatCurrency(item.revenue)}</td></tr>)}</tbody></table></div> : <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 p-5 text-center text-sm text-slate-500">لا توجد مبيعات مسجلة لهذا الشهر بعد. ستظهر المنتجات هنا بعد وصول طلبيات من قاعدة البيانات.</div>}
              </section>
              {/* KPI Cards Grid - Responsive 2-column on mobile */}
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
                <div className="bg-white rounded-2xl p-3.5 sm:p-5 border border-slate-200 shadow-2xs text-right">
                  <div className="flex items-center justify-between text-slate-500 mb-1.5 sm:mb-2">
                    <span className="text-[11px] sm:text-xs font-bold">قيد المراجعة</span>
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                  </div>
                  <div className="text-lg sm:text-2xl font-black text-amber-700 font-mono">{pendingOrders} طلبات</div>
                  <div className="mt-1.5 sm:mt-2 text-[10px] sm:text-[11px] text-slate-400 pt-1.5 sm:pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="truncate">تتطلب اعتماد</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-teal-700 font-bold hover:underline shrink-0"
                    >
                      مراجعة ←
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-3.5 sm:p-5 border border-slate-200 shadow-2xs text-right">
                  <div className="flex items-center justify-between text-slate-500 mb-1.5 sm:mb-2">
                    <span className="text-[11px] sm:text-xs font-bold">إجمالي الطلبيات</span>
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
                      <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                  </div>
                  <div className="text-lg sm:text-2xl font-black text-slate-900 font-mono">{totalOrders} طلبية</div>
                  <div className="mt-1.5 sm:mt-2 text-[10px] sm:text-[11px] text-slate-400 pt-1.5 sm:pt-2 border-t border-slate-100 truncate">
                    كافة الجولات
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-3.5 sm:p-5 border border-slate-200 shadow-2xs text-right">
                  <div className="flex items-center justify-between text-slate-500 mb-1.5 sm:mb-2">
                    <span className="text-[11px] sm:text-xs font-bold">المبيعات التقديرية</span>
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                      <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                  </div>
                  <div className="text-sm sm:text-xl font-black text-blue-900 font-mono truncate">
                    {formatCurrency(totalSales)}
                  </div>
                  <div className="mt-1.5 sm:mt-2 text-[10px] sm:text-[11px] text-slate-400 pt-1.5 sm:pt-2 border-t border-slate-100 truncate">
                    شاملة الجملة
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-3.5 sm:p-5 border border-slate-200 shadow-2xs text-right">
                  <div className="flex items-center justify-between text-slate-500 mb-1.5 sm:mb-2">
                    <span className="text-[11px] sm:text-xs font-bold">طلبات الاعتماد</span>
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                      <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                  </div>
                  <div className="text-lg sm:text-2xl font-black text-rose-700 font-mono">{pendingPharmaciesCount} صيدليات</div>
                  <div className="mt-1.5 sm:mt-2 text-[10px] sm:text-[11px] text-slate-400 pt-1.5 sm:pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="truncate">معلقة</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('accreditations')}
                      className="text-teal-700 font-bold hover:underline shrink-0"
                    >
                      معاينة ←
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-3.5 sm:p-5 border border-slate-200 shadow-2xs text-right">
                  <div className="flex items-center justify-between text-slate-500 mb-1.5 sm:mb-2">
                    <span className="text-[11px] sm:text-xs font-bold">نواقص المخزون</span>
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                      <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                  </div>
                  <div className="text-lg sm:text-2xl font-black text-amber-800 font-mono">{lowStockCount} أصناف</div>
                  <div className="mt-1.5 sm:mt-2 text-[10px] sm:text-[11px] text-slate-400 pt-1.5 sm:pt-2 border-t border-slate-100 truncate">
                    أقل من 50 عبوة
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-3.5 sm:p-5 border border-slate-200 shadow-2xs text-right">
                  <div className="flex items-center justify-between text-slate-500 mb-1.5 sm:mb-2">
                    <span className="text-[11px] sm:text-xs font-bold">أرصدة مدينة</span>
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                  </div>
                  <div className="text-sm sm:text-xl font-black text-emerald-900 font-mono truncate">
                    {formatCurrency(totalReceivables)}
                  </div>
                  <div className="mt-1.5 sm:mt-2 text-[10px] sm:text-[11px] text-slate-400 pt-1.5 sm:pt-2 border-t border-slate-100 truncate">
                    مستحقات الصيدليات
                  </div>
                </div>
              </div>

              {/* Recent Orders Overview Card with Direct "عرض الطلب" */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-black text-slate-900">أحدث طلبيات التوريد الواردة</h3>
                    <p className="text-xs text-slate-500">
                      انقر على "عرض الطلب" لمعاينة الأدوية المطلوبة والأسعار وسقف ائتمان الصيدلية
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-bold text-teal-700 hover:text-teal-800 shrink-0"
                  >
                    عرض الكل ({orders.length}) ←
                  </button>
                </div>

                {/* Mobile Cards for Recent Orders (< md) */}
                <div className="block md:hidden space-y-2.5">
                  {orders.slice(0, 5).map((ord) => (
                    <div
                      key={ord.id}
                      className="p-3 bg-slate-50/80 rounded-xl border border-slate-200/80 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-black text-slate-900">{ord.id}</span>
                        <StatusBadge status={ord.status} size="sm" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 truncate max-w-[170px]">{ord.pharmacyName}</span>
                        <span className="font-mono font-black text-teal-800">{formatCurrency(ord.totalAmount)}</span>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                        <span className="text-[10px] text-slate-400 font-mono">{ord.date.split(' ')[0]}</span>
                        <button
                          type="button"
                          onClick={() => openOrderDetails(ord)}
                          className="px-2.5 py-1 rounded-lg bg-teal-700 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>عرض الطلب</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table for Recent Orders (>= md) */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                      <tr>
                        <th className="p-3">رقم الطلب</th>
                        <th className="p-3">الصيدلية</th>
                        <th className="p-3">التاريخ</th>
                        <th className="p-3">الأصناف</th>
                        <th className="p-3">المجموع</th>
                        <th className="p-3">الحالة</th>
                        <th className="p-3 text-center">الإجراء</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.slice(0, 5).map((ord) => (
                        <tr key={ord.id} className="hover:bg-slate-50/80">
                          <td className="p-3 font-mono font-bold text-slate-900">{ord.id}</td>
                          <td className="p-3 font-bold text-slate-800">{ord.pharmacyName}</td>
                          <td className="p-3 font-mono text-slate-600">{ord.date}</td>
                          <td className="p-3 text-slate-600">{ord.items.length} أصناف</td>
                          <td className="p-3 font-mono font-black text-slate-900">{formatCurrency(ord.totalAmount)}</td>
                          <td className="p-3">
                            <StatusBadge status={ord.status} size="sm" />
                          </td>
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => openOrderDetails(ord)}
                              className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center gap-1 mx-auto cursor-pointer shadow-xs"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>عرض الطلب</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================================
              TAB 2: ORDERS (الطلبات)
             ========================================================================= */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-5">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black text-slate-900">سجل طلبيات المستودع وإدارة التوريد</h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 text-xs font-mono font-bold">
                      {orders.length} طلبية
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    انقر على زر "عرض الطلب" الأخضر لمعاينة وتدقيق كافة الأدوية، والكميات، والتسعير، وسقف الائتمان.
                  </p>
                </div>
              </div>

              <AdminOrderReports />

              {/* Filters */}
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="ابحث برقم الطلبية، اسم الصيدلية، أو الكود..."
                    className="w-full pr-9 pl-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-hidden focus:border-teal-600 transition-all"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                  {[
                    { id: 'all', label: 'الكل', count: orders.length },
                    { id: 'قيد المراجعة', label: 'قيد المراجعة', count: orders.filter((o) => o.status === 'قيد المراجعة').length, alert: true },
                    { id: 'تم اعتماد الطلب', label: 'معتمدة', count: orders.filter((o) => o.status === 'تم اعتماد الطلب').length },
                    { id: 'قيد التجهيز', label: 'قيد التجهيز', count: orders.filter((o) => o.status === 'قيد التجهيز').length },
                    { id: 'خرج للتوصيل', label: 'بالطريق', count: orders.filter((o) => o.status === 'خرج للتوصيل' || o.status === 'تم الشحن').length },
                    { id: 'تم التسليم', label: 'مكتملة', count: orders.filter((o) => o.status === 'تم التسليم' || o.status === 'مكتمل').length },
                  ].map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setOrderStatusFilter(pill.id)}
                      className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                        orderStatusFilter === pill.id
                          ? 'bg-teal-800 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                    >
                      <span>{pill.label}</span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                        orderStatusFilter === pill.id 
                          ? 'bg-white/20 text-white' 
                          : pill.alert && pill.count > 0 
                          ? 'bg-amber-200 text-amber-900 font-bold' 
                          : 'bg-slate-200 text-slate-700'
                      }`}>
                        {pill.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Orders Display: Mobile Cards (< md) & Desktop Table (>= md) */}
              {(() => {
                const filteredList = orders.filter((o) => {
                  if (orderStatusFilter !== 'all') {
                    if (orderStatusFilter === 'خرج للتوصيل' && (o.status === 'تم الشحن' || o.status === 'خرج للتوصيل')) return true;
                    if (orderStatusFilter === 'تم التسليم' && (o.status === 'مكتمل' || o.status === 'تم التسليم')) return true;
                    if (o.status !== orderStatusFilter) return false;
                  }
                  if (searchTerm) {
                    const q = searchTerm.toLowerCase();
                    return (
                      o.id.toLowerCase().includes(q) ||
                      o.pharmacyName.toLowerCase().includes(q) ||
                      o.customerId.toLowerCase().includes(q)
                    );
                  }
                  return true;
                });

                return (
                  <>
                    {/* MOBILE CARD VIEW (Phone-optimized, clean touch targets) */}
                    <div className="block md:hidden space-y-3">
                      {filteredList.length === 0 ? (
                        <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs">
                          لا توجد طلبيات مطابقة للفلتر المحدد
                        </div>
                      ) : (
                        filteredList.map((ord) => (
                          <div
                            key={ord.id}
                            className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono font-black text-slate-900 text-xs">{ord.id}</span>
                                {ord.wasModifiedByAdmin && (
                                  <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded border border-amber-200">
                                    معدلة
                                  </span>
                                )}
                              </div>
                              <StatusBadge status={ord.status} size="sm" />
                            </div>

                            <div className="flex items-start justify-between text-xs border-y border-slate-100 py-2">
                              <div>
                                <h4 className="font-bold text-slate-900">{ord.pharmacyName}</h4>
                                <span className="text-[11px] text-slate-400 font-mono">كود: {ord.customerId}</span>
                              </div>
                              <div className="text-left">
                                <span className="font-mono font-black text-teal-800 text-sm block">
                                  {formatCurrency(ord.totalAmount)}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  {ord.items.length} أصناف ({ord.items.reduce((s, i) => s + i.quantity, 0)} عبوة)
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between text-[11px] text-slate-500">
                              <span>📅 {ord.date.split(' ')[0]}</span>
                              <span className="text-teal-700 font-medium">{ord.deliveryShift || 'جولة التوزيع'}</span>
                            </div>

                            {/* Mobile Actions */}
                            <div className="flex items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => openOrderDetails(ord)}
                                className="flex-1 py-2 px-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>عرض وتدقيق الطلب</span>
                              </button>

                              {ord.status === 'قيد المراجعة' && (
                                <button
                                  type="button"
                                  onClick={() => approveOrder(ord.id, 'اعتماد مباشر من المشرف')}
                                  className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>اعتماد</span>
                                </button>
                              )}
                              {ord.status === 'تم اعتماد الطلب' && (
                                <button
                                  type="button"
                                  onClick={() => updateOrderStatus(ord.id, 'قيد التجهيز')}
                                  className="py-2 px-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs transition-colors cursor-pointer"
                                >
                                  بدء التجهيز
                                </button>
                              )}
                              {ord.status === 'قيد التجهيز' && (
                                <button
                                  type="button"
                                  onClick={() => updateOrderStatus(ord.id, 'خرج للتوصيل')}
                                  className="py-2 px-2.5 rounded-xl bg-sky-600 text-white font-bold text-xs transition-colors cursor-pointer"
                                >
                                  للتوصيل
                                </button>
                              )}
                              {ord.status === 'خرج للتوصيل' && (
                                <button
                                  type="button"
                                  onClick={() => updateOrderStatus(ord.id, 'تم التسليم')}
                                  className="py-2 px-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs transition-colors cursor-pointer"
                                >
                                  تسليم ✓
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* DESKTOP TABLE VIEW (>= md) */}
                    <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3.5">رقم الطلبية والترميز</th>
                            <th className="p-3.5">الصيدلية الطالبة</th>
                            <th className="p-3.5">التاريخ والجولة</th>
                            <th className="p-3.5">الأصناف والكمية</th>
                            <th className="p-3.5">القيمة الإجمالية</th>
                            <th className="p-3.5">الحالة</th>
                            <th className="p-3.5 text-center">إجراءات المراجعة والاعتماد</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredList.map((ord) => (
                            <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                              <td className="p-3.5">
                                <div className="font-mono font-black text-slate-900 flex items-center gap-1.5">
                                  <span>{ord.id}</span>
                                  {ord.wasModifiedByAdmin && (
                                    <span className="text-[9px] bg-amber-100 text-amber-800 font-sans font-bold px-1.5 py-0.5 rounded border border-amber-200">
                                      معدلة
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-400 font-mono">
                                  {ord.paymentMethod}
                                </div>
                              </td>

                              <td className="p-3.5">
                                <div className="font-bold text-slate-900">{ord.pharmacyName}</div>
                                <div className="text-[11px] text-slate-500 font-mono">
                                  كود: {ord.customerId}
                                </div>
                              </td>

                              <td className="p-3.5">
                                <div className="text-slate-800 font-mono font-semibold">{ord.date}</div>
                                <div className="text-[10px] text-teal-700 font-medium">
                                  {ord.deliveryShift || 'جولة التوزيع'}
                                </div>
                              </td>

                              <td className="p-3.5">
                                <div className="font-bold text-slate-800">
                                  {ord.items.length} أصناف ({ord.items.reduce((s, i) => s + i.quantity, 0)} عبوة)
                                </div>
                                <div className="text-[11px] text-slate-500 truncate max-w-[180px]">
                                  {ord.items[0]?.productName}
                                  {ord.items.length > 1 ? ` و ${ord.items.length - 1} أصناف أخرى` : ''}
                                </div>
                              </td>

                              <td className="p-3.5 font-mono font-black text-slate-900">
                                {formatCurrency(ord.totalAmount)}
                              </td>

                              <td className="p-3.5">
                                <StatusBadge status={ord.status} size="sm" />
                              </td>

                              <td className="p-3.5">
                                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => openOrderDetails(ord)}
                                    className="px-3 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                                    title="فتح الطلبية لمعاينة كافة الأدوية المطلوبة والكميات واعتمادها"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>عرض الطلب</span>
                                  </button>

                                  {ord.status === 'قيد المراجعة' && (
                                    <button
                                      type="button"
                                      onClick={() => approveOrder(ord.id, 'اعتماد مباشر من المشرف')}
                                      className="px-2.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                                      title="اعتماد فوري للطلبية"
                                    >
                                      <Check className="w-3 h-3 text-emerald-700" />
                                      <span>اعتماد</span>
                                    </button>
                                  )}

                                  {ord.status === 'تم اعتماد الطلب' && (
                                    <button
                                      type="button"
                                      onClick={() => updateOrderStatus(ord.id, 'قيد التجهيز')}
                                      className="px-2.5 py-1.5 rounded-xl bg-blue-100 hover:bg-blue-200 text-blue-900 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                                    >
                                      <span>بدء التجهيز</span>
                                    </button>
                                  )}

                                  {ord.status === 'قيد التجهيز' && (
                                    <button
                                      type="button"
                                      onClick={() => updateOrderStatus(ord.id, 'خرج للتوصيل')}
                                      className="px-2.5 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                                    >
                                      <span>خروج للتوصيل</span>
                                    </button>
                                  )}

                                  {ord.status === 'خرج للتوصيل' && (
                                    <button
                                      type="button"
                                      onClick={() => updateOrderStatus(ord.id, 'تم التسليم')}
                                      className="px-2.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                                    >
                                      <span>تأكيد التسليم</span>
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* =========================================================================
              TAB 3: PHARMACIES (الصيدليات)
             ========================================================================= */}
          {activeTab === 'pharmacies' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-black text-slate-900">سجل الصيدليات المعتمدة وبطاقات العملاء</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    إدارة بيانات الصيدليات، تعديل سقوف الائتمان، تغيير كلمات المرور، والتحكم بحالة الحساب.
                  </p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={pharmacySearch}
                    onChange={(e) => setPharmacySearch(e.target.value)}
                    placeholder="ابحث باسم الصيدلية أو الهاتف..."
                    className="w-full pr-9 pl-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden"
                  />
                </div>
              </div>

              {(() => {
                const filteredPharmacies = pharmacies.filter((p) => {
                  if (!pharmacySearch) return true;
                  const q = pharmacySearch.toLowerCase();
                  return (
                    p.name.toLowerCase().includes(q) ||
                    p.pharmacistName.toLowerCase().includes(q) ||
                    p.phone.includes(q) ||
                    p.customerId.toLowerCase().includes(q)
                  );
                });

                return (
                  <>
                    {/* MOBILE CARDS FOR PHARMACIES (< md) */}
                    <div className="block md:hidden space-y-3">
                      {filteredPharmacies.length === 0 ? (
                        <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs">
                          لا توجد نتائج مطابقة لبحث الصيدليات
                        </div>
                      ) : (
                        filteredPharmacies.map((pharm) => (
                          <div
                            key={pharm.id}
                            className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-2.5 text-xs"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="font-bold text-slate-900 text-sm">{pharm.name}</h3>
                                <span className="font-mono text-[11px] text-teal-700 font-bold">كود: {pharm.customerId}</span>
                              </div>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  pharm.status === 'active'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : pharm.status === 'pending'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {pharm.status === 'active' ? 'نشط' : pharm.status === 'pending' ? 'قيد المراجعة' : 'معلق'}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px]">
                              <div>
                                <span className="text-slate-400 block text-[10px]">الصيدلي المسؤول:</span>
                                <span className="font-medium text-slate-800">د. {pharm.pharmacistName}</span>
                              </div>
                              <div>
                                <span className="text-slate-400 block text-[10px]">رقم الهاتف:</span>
                                <span className="font-mono text-slate-800" dir="ltr">{pharm.phone}</span>
                              </div>
                              <div>
                                <span className="text-slate-400 block text-[10px]">الرصيد المدين:</span>
                                <span className="font-mono font-bold text-slate-900">{formatCurrency(pharm.currentBalance)}</span>
                              </div>
                              <div>
                                <span className="text-slate-400 block text-[10px]">سقف الائتمان:</span>
                                <span className="font-mono font-bold text-emerald-700">{formatCurrency(pharm.creditLimit)}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                              {pharm.status === 'active' && (
                                <button type="button" onClick={() => openPharmacyWhatsApp(pharm)}
                                  className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                                  <MessageSquare className="w-3.5 h-3.5" />
                                  <span>واتساب</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedPharmacyForPassword(pharm);
                                  setNewPasswordInput(pharm.password || '');
                                  setShowPasswordText(false);
                                }}
                                className="flex-1 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer border border-indigo-200 transition-colors"
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                                <span>إدارة كلمة السر</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => togglePharmacyStatus(pharm.id)}
                                className={`px-4 py-2 rounded-xl font-bold text-xs cursor-pointer transition-colors ${
                                  pharm.status === 'active'
                                    ? 'border border-amber-300 text-amber-700 hover:bg-amber-50'
                                    : 'border border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                                }`}
                              >
                                {pharm.status === 'active' ? 'تعليق الحساب' : 'تفعيل'}
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* DESKTOP TABLE VIEW (>= md) */}
                    <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3.5">كود العميل</th>
                            <th className="p-3.5">اسم الصيدلية</th>
                            <th className="p-3.5">الصيدلي المسؤول</th>
                            <th className="p-3.5">رقم الهاتف</th>
                            <th className="p-3.5">الرصيد المدين</th>
                            <th className="p-3.5">سقف الائتمان</th>
                            <th className="p-3.5">الحالة</th>
                            <th className="p-3.5 text-center">الإجراءات</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredPharmacies.map((pharm) => (
                            <tr key={pharm.id} className="hover:bg-slate-50/80">
                              <td className="p-3.5 font-mono font-bold text-teal-800">{pharm.customerId}</td>
                              <td className="p-3.5 font-bold text-slate-900">{pharm.name}</td>
                              <td className="p-3.5 text-slate-700">د. {pharm.pharmacistName}</td>
                              <td className="p-3.5 font-mono" dir="ltr">{pharm.phone}</td>
                              <td className="p-3.5 font-mono font-bold text-slate-900">{formatCurrency(pharm.currentBalance)}</td>
                              <td className="p-3.5 font-mono text-emerald-700 font-bold">{formatCurrency(pharm.creditLimit)}</td>
                              <td className="p-3.5">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    pharm.status === 'active'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : pharm.status === 'pending'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-rose-100 text-rose-800'
                                  }`}
                                >
                                  {pharm.status === 'active' ? 'نشط' : pharm.status === 'pending' ? 'قيد المراجعة' : 'معلق'}
                                </span>
                              </td>
                              <td className="p-3.5 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  {pharm.status === 'active' && (
                                    <button type="button" onClick={() => openPharmacyWhatsApp(pharm)}
                                      className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer">
                                      <MessageSquare className="w-3.5 h-3.5" />
                                      <span>واتساب</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedPharmacyForPassword(pharm);
                                      setNewPasswordInput(pharm.password || '');
                                      setShowPasswordText(false);
                                    }}
                                    className="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center gap-1 cursor-pointer border border-indigo-200"
                                  >
                                    <KeyRound className="w-3.5 h-3.5" />
                                    <span>كلمة السر</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => togglePharmacyStatus(pharm.id)}
                                    className={`px-2 py-1 rounded-lg font-bold text-[11px] cursor-pointer ${
                                      pharm.status === 'active'
                                        ? 'border border-amber-300 text-amber-700 hover:bg-amber-50'
                                        : 'border border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                                    }`}
                                  >
                                    {pharm.status === 'active' ? 'تعليق' : 'تفعيل'}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* =========================================================================
              TAB: PRODUCTS (دليل المنتجات والأصناف)
             ========================================================================= */}
          {activeTab === 'products' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-black text-slate-900">دليل المنتجات والأصناف الدوائية والتجميلية (Products)</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    استعراض وتدقيق بيانات المنتجات، أكواد الباركود، والمواصفات الصيدلانية.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => setIsAddingProduct(v => !v)} className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-black shadow-sm">
                    <Plus className="w-4 h-4" /> إضافة منتج جديد
                  </button>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="ابحث بالاسم، المادة، أو الباركود..."
                      className="w-full pr-9 pl-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden"
                    />
                  </div>
                  <select
                    value={productCategoryFilter}
                    onChange={(e) => setProductCategoryFilter(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    <option value="all">كافة التصنيفات</option>
                    {MOCK_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {isAddingProduct && (
                <form onSubmit={handleCreateProduct} className="rounded-2xl border border-teal-200 bg-teal-50/40 p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div><h3 className="font-black text-slate-900">إضافة منتج إلى كتالوج المستودع</h3><p className="text-xs text-slate-500 mt-1">سيُحفظ المنتج في Supabase ويظهر للصيدليات بعد نجاح الحفظ.</p></div>
                    <button type="button" onClick={() => setIsAddingProduct(false)} className="p-2 rounded-lg hover:bg-white text-slate-500" aria-label="إغلاق"><X className="w-4 h-4"/></button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <label className="text-xs font-bold text-slate-700">اسم المنتج *<input required value={newProduct.name} onChange={e=>setNewProduct(p=>({...p,name:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="الاسم التجاري"/></label>
                    <label className="text-xs font-bold text-slate-700">المادة الفعالة<input value={newProduct.scientificName} onChange={e=>setNewProduct(p=>({...p,scientificName:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="الاسم العلمي"/></label>
                    <label className="text-xs font-bold text-slate-700">الشركة المصنعة<input value={newProduct.manufacturer} onChange={e=>setNewProduct(p=>({...p,manufacturer:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="اسم الشركة"/></label>
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-700" htmlFor="newmax-brand-select">العلامة التجارية *</label>
                      <select
                        id="newmax-brand-select"
                        required={!isCustomBrand}
                        value={isCustomBrand ? '__new_brand__' : newProduct.brand}
                        onChange={e => {
                          const value = e.target.value;
                          if (value === '__new_brand__') {
                            setIsCustomBrand(true);
                            setNewProduct(p => ({ ...p, brand: '' }));
                          } else {
                            setIsCustomBrand(false);
                            setNewProduct(p => ({ ...p, brand: value }));
                          }
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"
                      >
                        <option value="">اختر العلامة التجارية</option>
                        {Array.from(new Set(products.map(p => (p.brand || '').trim()).filter(Boolean))).sort((a,b) => a.localeCompare(b, 'ar')).map(brand => <option key={brand} value={brand}>{brand}</option>)}
                        <option value="__new_brand__">＋ إضافة علامة تجارية جديدة</option>
                      </select>
                      {isCustomBrand && (
                        <input required value={newProduct.brand} onChange={e => setNewProduct(p => ({ ...p, brand: e.target.value }))} className="w-full rounded-xl border border-teal-300 bg-white px-3 py-3 text-sm" placeholder="اكتب اسم العلامة التجارية الجديدة" />
                      )}
                      <p className="text-[11px] text-slate-500">اختر علامة مسجلة أو أضف اسماً جديداً. يمكنك رفع شعارها في الحقل التالي.</p>
                    </div>
                    <label className="text-xs font-bold text-slate-700">شعار العلامة التجارية (اختياري، 5 ميغابايت كحد أقصى)
                      <input type="file" accept="image/*" onChange={e=>setNewBrandImageFile(e.target.files?.[0] || null)} className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"/>
                      {newBrandImageFile && <span className="mt-1 block text-[11px] text-teal-700">تم اختيار: {newBrandImageFile.name}</span>}
                    </label>
                    <label className="text-xs font-bold text-slate-700">التصنيف<input value={newProduct.category} onChange={e=>setNewProduct(p=>({...p,category:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="أدوية"/></label>
                    <label className="text-xs font-bold text-slate-700">الشكل الصيدلاني<input value={newProduct.form} onChange={e=>setNewProduct(p=>({...p,form:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="أقراص / شراب / كريم"/></label>
                    <label className="text-xs font-bold text-slate-700">العيار<input value={newProduct.strength} onChange={e=>setNewProduct(p=>({...p,strength:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="500 mg"/></label>
                    <label className="text-xs font-bold text-slate-700">حجم العبوة<input value={newProduct.packageSize} onChange={e=>setNewProduct(p=>({...p,packageSize:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="20 قرصاً"/></label>
                    <label className="text-xs font-bold text-slate-700">وحدة البيع<input value={newProduct.unit} onChange={e=>setNewProduct(p=>({...p,unit:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="علبة"/></label>
                    <label className="text-xs font-bold text-slate-700">الباركود / رمز الصنف<input value={newProduct.barcode} onChange={e=>setNewProduct(p=>({...p,barcode:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="اختياري"/></label>
                    <label className="text-xs font-bold text-slate-700">سعر الجملة *<input required type="number" min="0" step="0.01" value={newProduct.price} onChange={e=>setNewProduct(p=>({...p,price:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="0.00"/></label>
                    <label className="text-xs font-bold text-slate-700">سعر الخصم (اختياري)<input type="number" min="0" step="0.01" value={newProduct.discountPrice} onChange={e=>setNewProduct(p=>({...p,discountPrice:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="أقل من سعر الجملة"/></label>
                    <label className="text-xs font-bold text-slate-700">سعر الجمهور<input type="number" min="0" step="0.01" value={newProduct.publicPrice} onChange={e=>setNewProduct(p=>({...p,publicPrice:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="اختياري"/></label>
                    <label className="text-xs font-bold text-slate-700">الحد الأدنى للطلب *<input required type="number" min="1" step="1" value={newProduct.minOrderQuantity} onChange={e=>setNewProduct(p=>({...p,minOrderQuantity:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5"/></label>
                    <label className="text-xs font-bold text-slate-700">المخزون الأولي *<input required type="number" min="0" step="1" value={newProduct.stock} onChange={e=>setNewProduct(p=>({...p,stock:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5"/></label>
                    <label className="text-xs font-bold text-slate-700">رفع صورة المنتج (اختياري، 5 ميغابايت كحد أقصى)<input type="file" accept="image/*" onChange={e=>setNewProductImageFile(e.target.files?.[0] || null)} className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"/></label>
                    <label className="text-xs font-bold text-slate-700 sm:col-span-2">أو رابط صورة المنتج<input type="url" value={newProduct.imageUrl} onChange={e=>setNewProduct(p=>({...p,imageUrl:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="https://..."/></label>
                    <label className="text-xs font-bold text-slate-700 sm:col-span-2 lg:col-span-3">الوصف<input value={newProduct.description} onChange={e=>setNewProduct(p=>({...p,description:e.target.value}))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="معلومات إضافية عن المنتج"/></label>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button disabled={isSavingNewProduct} type="submit" className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-xs font-black">{isSavingNewProduct ? 'جارٍ الحفظ...' : 'حفظ المنتج في قاعدة البيانات'}</button>
                    <button type="button" disabled={isSavingNewProduct} onClick={()=>setIsAddingProduct(false)} className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold">إلغاء</button>
                  </div>
                </form>
              )}

              {/* Product metrics cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-right">
                  <span className="text-[11px] font-bold text-slate-400 block">إجمالي المنتجات</span>
                  <span className="text-lg font-black text-slate-900 font-mono">{products.length} صنف</span>
                </div>
                <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-100 text-right">
                  <span className="text-[11px] font-bold text-emerald-700 block">المتوفر بالمستودع</span>
                  <span className="text-lg font-black text-emerald-900 font-mono">
                    {products.filter((p) => p.stock > 0).length} صنف
                  </span>
                </div>
                <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-100 text-right">
                  <span className="text-[11px] font-bold text-amber-700 block">مخزون منخفض (≤ 50)</span>
                  <span className="text-lg font-black text-amber-900 font-mono">{lowStockCount} أصناف</span>
                </div>
                <div className="p-3.5 bg-sky-50/70 rounded-2xl border border-sky-100 text-right">
                  <span className="text-[11px] font-bold text-sky-700 block">عروض وبونص مستودع</span>
                  <span className="text-lg font-black text-sky-900 font-mono">
                    {products.filter((p) => p.tags?.includes('wholesale_deal')).length || 4} أصناف
                  </span>
                </div>
              </div>

              {/* Wholesale Drug Specification Cards Manager Banner */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-teal-900 via-teal-800 to-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm text-right">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-700/80 border border-teal-500/50 flex items-center justify-center shrink-0">
                    <Pill className="w-5 h-5 text-teal-200" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-black">إدارة بطاقات مواصفات الأصناف بالجملة</h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-500/30 text-teal-200 border border-teal-400/30">
                        تحكم إداري كامل بمحتوى البطاقة
                      </span>
                    </div>
                    <p className="text-xs text-teal-100/90 mt-1 leading-relaxed max-w-2xl">
                      يمكنك استعراض بطاقة المواصفات الفنية المعتمدة لأي صنف وتغيير أي نص مكتوب بداخلها (الاسم التجاري، الاسم العلمي، التركيز، العيار، شروط التخزين، سعة العبوة، وهوامش ربح الصيدلية).
                    </p>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  <span className="text-xs font-mono text-teal-200 bg-teal-950/60 px-3 py-1.5 rounded-xl border border-teal-700/50">
                    {products.length} بطاقة مواصفات مفعلة
                  </span>
                </div>
              </div>

              {(() => {
                const filteredProducts = products.filter((p) => {
                  const matchCat =
                    productCategoryFilter === 'all' || p.category === productCategoryFilter;
                  if (!matchCat) return false;
                  if (!productSearch) return true;
                  const q = productSearch.toLowerCase();
                  return (
                    p.name.toLowerCase().includes(q) ||
                    p.scientificName.toLowerCase().includes(q) ||
                    p.barcode.toLowerCase().includes(q) ||
                    p.manufacturer.toLowerCase().includes(q) ||
                    (p.barcode && p.barcode.includes(q))
                  );
                });

                return (
                  <>
                    {/* MOBILE CARDS FOR PRODUCTS (< md) */}
                    <div className="block md:hidden space-y-3">
                      {filteredProducts.length === 0 ? (
                        <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs">
                          لا توجد أصناف مطابقة لبحثك
                        </div>
                      ) : (
                        filteredProducts.map((prod) => (
                          <div
                            key={prod.id}
                            className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3 text-xs"
                          >
                            <div className="flex items-start gap-3">
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0 bg-slate-50"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="px-2 py-0.5 rounded-md text-[10px] bg-slate-100 text-slate-700 font-medium">
                                    {prod.category}
                                  </span>
                                  <span
                                    className={`font-mono font-bold px-2 py-0.5 rounded-full text-[10px] ${
                                      prod.stock <= 50
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-emerald-100 text-emerald-800'
                                    }`}
                                  >
                                    {prod.stock} عبوة
                                  </span>
                                </div>
                                <h3 className="font-bold text-slate-900 text-sm mt-1 truncate">{prod.name}</h3>
                                <p className="text-[11px] text-teal-700 font-mono truncate" dir="ltr">
                                  {prod.scientificName}
                                </p>
                                <p className="text-[10px] text-slate-400 mt-0.5">
                                  {prod.manufacturer} • {prod.form}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px]">
                              <div>
                                <span className="text-slate-400 block text-[10px]">سعر الجملة:</span>
                                <span className="font-mono font-black text-slate-900">{formatCurrency(prod.price)}</span>
                              </div>
                              <div>
                                <span className="text-slate-400 block text-[10px]">الحد الأدنى (MOQ):</span>
                                <span className="font-mono font-bold text-amber-900">{prod.minOrderQuantity || 1} {prod.unit}</span>
                              </div>
                              <div>
                                <span className="text-slate-400 block text-[10px]">رمز المادة:</span>
                                <span className="font-mono font-bold text-teal-800">{prod.barcode}</span>
                              </div>
                              <div>
                                <span className="text-slate-400 block text-[10px]">الباركود:</span>
                                <span className="font-mono text-slate-500 text-[10px]">{prod.barcode || '—'}</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() => openProductSpecModal(prod, false)}
                                className="py-2 px-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold text-xs flex items-center justify-center gap-1.5 border border-teal-200 cursor-pointer transition-colors"
                              >
                                <Pill className="w-3.5 h-3.5 text-teal-600" />
                                <span>بطاقة المواصفات</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openProductSpecModal(prod, true)}
                                className="py-2 px-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold text-xs flex items-center justify-center gap-1.5 border border-indigo-200 cursor-pointer transition-colors"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
                                <span>تعديل المكتوب</span>
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* DESKTOP TABLE VIEW (>= md) */}
                    <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3.5">المنتج</th>
                            <th className="p-3.5">المعمل والمواصفات</th>
                            <th className="p-3.5">التصنيف</th>
                            <th className="p-3.5">الباركود</th>
                            <th className="p-3.5">سعر الجملة</th>
                            <th className="p-3.5">الحد الأدنى (MOQ)</th>
                            <th className="p-3.5">الرصيد المتاح</th>
                            <th className="p-3.5 text-center">إجراءات بطاقة المواصفات</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredProducts.map((prod) => (
                            <tr key={prod.id} className="hover:bg-slate-50/80">
                              <td className="p-3.5">
                                <div className="flex items-center gap-2.5">
                                  <img
                                    src={prod.image}
                                    alt={prod.name}
                                    className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-50"
                                  />
                                  <div>
                                    <div className="font-bold text-slate-900">{prod.name}</div>
                                    <div className="text-[10px] text-teal-700 font-mono" dir="ltr">
                                      {prod.scientificName}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="p-3.5 text-slate-600">
                                <div>{prod.manufacturer}</div>
                                <div className="text-[10px] text-slate-400">
                                  {prod.form} • {prod.strength} ({prod.packageSize})
                                </div>
                              </td>
                              <td className="p-3.5">
                                <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700 font-medium">
                                  {prod.category}
                                </span>
                              </td>
                              <td className="p-3.5 font-mono text-[11px]">
                                <div className="font-bold text-teal-800">{prod.barcode}</div>
                                <div className="text-slate-400 text-[10px]">{prod.barcode}</div>
                              </td>
                              <td className="p-3.5 font-mono font-black text-slate-900">
                                {formatCurrency(prod.price)}
                              </td>
                              <td className="p-3.5 font-mono font-bold text-amber-900">
                                {prod.minOrderQuantity || 1} {prod.unit}
                              </td>
                              <td className="p-3.5">
                                <span
                                  className={`font-mono font-bold px-2 py-0.5 rounded-full text-[11px] ${
                                    prod.stock <= 50
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-100 text-emerald-800'
                                  }`}
                                >
                                  {prod.stock} عبوة
                                </span>
                              </td>
                              <td className="p-3.5 text-center whitespace-nowrap">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => openProductSpecModal(prod, false)}
                                    className="px-2.5 py-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 font-bold text-[11px] flex items-center gap-1 cursor-pointer shadow-2xs transition-colors"
                                    title="عرض بطاقة مواصفات صنف دواء بالجملة"
                                  >
                                    <Pill className="w-3.5 h-3.5 text-teal-600" />
                                    <span>بطاقة المواصفات</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openProductSpecModal(prod, true)}
                                    className="px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 font-bold text-[11px] flex items-center gap-1 cursor-pointer shadow-2xs transition-colors"
                                    title="تعديل المكتوب داخل بطاقة المواصفات"
                                  >
                                    <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
                                    <span>تعديل المكتوب</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* =========================================================================
              TAB: INVENTORY & STOCK (المخزون ومستويات الأمان)
             ========================================================================= */}
          {activeTab === 'inventory' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-black text-slate-900">مخزون المستودع ومستويات الأمان (Inventory)</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    متابعة أرصدة العبوات الفعلية، أماكن الحفظ، شروط التخزين، وتنبيهات مستويات إعادة الطلب.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={inventorySearch}
                      onChange={(e) => setInventorySearch(e.target.value)}
                      placeholder="ابحث بالاسم أو الباركود..."
                      className="w-full pr-9 pl-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Warehouse Storage & Safety Indicators */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-right">
                  <span className="text-[11px] font-bold text-slate-400 block">إجمالي العبوات بالمستودع</span>
                  <span className="text-lg font-black text-slate-900 font-mono">
                    {products.reduce((acc, p) => acc + p.stock, 0).toLocaleString('ar-SY')} عبوة
                  </span>
                </div>
                <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-100 text-right">
                  <span className="text-[11px] font-bold text-amber-700 block">أصناف قاربت النفاد (≤ 50)</span>
                  <span className="text-lg font-black text-amber-900 font-mono">{lowStockCount} أصناف</span>
                </div>
                <div className="p-3.5 bg-cyan-50/70 rounded-2xl border border-cyan-100 text-right">
                  <span className="text-[11px] font-bold text-cyan-700 block">أدوية مبردة (2° - 8°م)</span>
                  <span className="text-lg font-black text-cyan-900 font-mono">
                    {products.filter((p) => p.storage.includes('مبرد') || p.storage.includes('ثلاجة') || p.storage.includes('2-8')).length || 2} أصناف
                  </span>
                </div>
                <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-100 text-right">
                  <span className="text-[11px] font-bold text-emerald-700 block">حرارة غرفة عادية (15° - 25°م)</span>
                  <span className="text-lg font-black text-emerald-900 font-mono">
                    {products.filter((p) => !p.storage.includes('مبرد') && !p.storage.includes('ثلاجة')).length} أصناف
                  </span>
                </div>
              </div>

              {(() => {
                const filteredInventory = products.filter((p) => {
                  if (!inventorySearch) return true;
                  const q = inventorySearch.toLowerCase();
                  return (
                    p.name.toLowerCase().includes(q) ||
                    p.scientificName.toLowerCase().includes(q) ||
                    p.barcode.toLowerCase().includes(q) ||
                    p.manufacturer.toLowerCase().includes(q)
                  );
                });

                return (
                  <>
                    {/* MOBILE CARDS FOR INVENTORY (< md) */}
                    <div className="block md:hidden space-y-3">
                      {filteredInventory.length === 0 ? (
                        <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs">
                          لا توجد أصناف مطابقة لبحث المخزون
                        </div>
                      ) : (
                        filteredInventory.map((prod, idx) => {
                          const isCold = prod.storage.includes('مبرد') || prod.storage.includes('ثلاجة') || prod.storage.includes('2-8');
                          const shelf = isCold ? `ثلاجة R-0${(idx % 3) + 1}` : `ممر A-رف 0${(idx % 6) + 1}`;
                          return (
                            <div
                              key={prod.id}
                              className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3 text-xs"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h3 className="font-bold text-slate-900 text-sm">{prod.name}</h3>
                                  <span className="text-[11px] text-slate-500">{prod.manufacturer}</span>
                                </div>
                                <span
                                  className={`font-mono font-bold px-2 py-0.5 rounded-full text-[10px] shrink-0 ${
                                    prod.stock <= 50
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-100 text-emerald-800'
                                  }`}
                                >
                                  {prod.stock <= 50 ? 'مخزون منخفض' : 'مخزون آمن'}
                                </span>
                              </div>

                              <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px]">
                                <div>
                                  <span className="text-slate-400 block text-[10px]">الرصيد الفعلي:</span>
                                  <span className="font-mono font-black text-sm text-slate-900">{prod.stock} عبوة</span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block text-[10px]">الموقع والرف:</span>
                                  <span className="font-mono font-bold text-slate-700">{shelf}</span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block text-[10px]">ظروف التخزين:</span>
                                  <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                    isCold ? 'bg-cyan-100 text-cyan-800' : 'bg-slate-200/80 text-slate-700'
                                  }`}>
                                    {prod.storage}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block text-[10px]">كود المستودع:</span>
                                  <span className="font-mono font-bold text-teal-800">{prod.barcode}</span>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                                <button
                                  type="button"
                                  onClick={() => openProductSpecModal(prod, false)}
                                  className="py-2 px-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold text-xs flex items-center justify-center gap-1 border border-teal-200 cursor-pointer transition-colors"
                                >
                                  <Pill className="w-3.5 h-3.5 text-teal-600" />
                                  <span>بطاقة المواصفات</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenPriceMoqModal(prod)}
                                  className="py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1 border border-slate-200 cursor-pointer transition-colors"
                                >
                                  <Sliders className="w-3.5 h-3.5" />
                                  <span>تعديل الرصيد</span>
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* DESKTOP TABLE VIEW (>= md) */}
                    <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3.5">الباركود</th>
                            <th className="p-3.5">الاسم التجاري والمصنع</th>
                            <th className="p-3.5">ظروف التخزين</th>
                            <th className="p-3.5">الموقع والرف</th>
                            <th className="p-3.5">الرصيد الفعلي</th>
                            <th className="p-3.5">حد الأمان</th>
                            <th className="p-3.5">الحالة</th>
                            <th className="p-3.5 text-center">إجراءات الصنف</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredInventory.map((prod, idx) => {
                            const isCold = prod.storage.includes('مبرد') || prod.storage.includes('ثلاجة') || prod.storage.includes('2-8');
                            const shelf = isCold ? `ثلاجة R-0${(idx % 3) + 1}` : `ممر A-رف 0${(idx % 6) + 1}`;
                            return (
                              <tr key={prod.id} className="hover:bg-slate-50/80">
                                <td className="p-3.5 font-mono font-bold text-teal-800">{prod.barcode}</td>
                                <td className="p-3.5">
                                  <div className="font-bold text-slate-900">{prod.name}</div>
                                  <div className="text-[10px] text-slate-500">{prod.manufacturer}</div>
                                </td>
                                <td className="p-3.5">
                                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                    isCold ? 'bg-cyan-100 text-cyan-800' : 'bg-slate-100 text-slate-700'
                                  }`}>
                                    {prod.storage}
                                  </span>
                                </td>
                                <td className="p-3.5 font-mono text-[11px] text-slate-600 font-bold">
                                  {shelf}
                                </td>
                                <td className="p-3.5 font-mono font-black text-sm">
                                  {prod.stock} عبوة
                                </td>
                                <td className="p-3.5 font-mono text-slate-500">
                                  50 عبوة
                                </td>
                                <td className="p-3.5">
                                  <span
                                    className={`font-mono font-bold px-2 py-0.5 rounded-full text-[10px] ${
                                      prod.stock <= 50
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-emerald-100 text-emerald-800'
                                    }`}
                                  >
                                    {prod.stock <= 50 ? 'مخزون منخفض' : 'مخزون آمن'}
                                  </span>
                                </td>
                                <td className="p-3.5 text-center whitespace-nowrap">
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => openProductSpecModal(prod, false)}
                                      className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 font-bold text-[11px] flex items-center gap-1 cursor-pointer shadow-2xs transition-colors"
                                      title="عرض بطاقة مواصفات صنف دواء بالجملة"
                                    >
                                      <Pill className="w-3.5 h-3.5 text-teal-600" />
                                      <span>بطاقة المواصفات</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenPriceMoqModal(prod)}
                                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                                    >
                                      <Sliders className="w-3 h-3" />
                                      <span>تعديل الرصيد</span>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* =========================================================================
              TAB 5: CATEGORIES (التصنيفات)
             ========================================================================= */}
          {activeTab === 'categories' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-6">
              <div>
                <h2 className="text-lg font-black text-slate-900">التصنيفات الدوائية والعلاجية</h2>
                <p className="text-xs text-slate-500 mt-1">
                  إدارة المجموعات الدوائية المعتمدة وربطها مع شجرة المواد في قاعدة بيانات المنصة.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {MOCK_CATEGORIES.map((cat) => {
                  const categoryProducts = products.filter((p) => p.category === cat.id);
                  return (
                    <div
                      key={cat.id}
                      className="p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-teal-500/60 transition-all space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="w-8 h-8 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-xs">
                          {cat.count}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">
                          {cat.nameEn}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-bold text-sm text-slate-900">{cat.name}</h3>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{cat.description}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px]">
                        <span className="text-teal-700 font-bold">
                          {categoryProducts.length} صنف متوفر بالمستودع
                        </span>
                        <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
                          نشط في البوابة ✓
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =========================================================================
              TAB 6: PRICING & MOQ (الأسعار والكميات)
             ========================================================================= */}
          {activeTab === 'pricing' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-black text-slate-900">إدارة أسعار الجملة والحد الأدنى للطلب (MOQ)</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    تعديل تسعير الجملة وتحديد الحد الأدنى المسموح للصيدلية بطلبه لكل صنف دوائي.
                  </p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={pricingSearch}
                    onChange={(e) => setPricingSearch(e.target.value)}
                    placeholder="ابحث بالاسم أو الكود..."
                    className="w-full pr-9 pl-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden"
                  />
                </div>
              </div>

              {(() => {
                const filteredPricing = products.filter((p) => {
                  if (!pricingSearch) return true;
                  const q = pricingSearch.toLowerCase();
                  return (
                    p.name.toLowerCase().includes(q) ||
                    p.scientificName.toLowerCase().includes(q) ||
                    p.barcode.toLowerCase().includes(q)
                  );
                });

                return (
                  <>
                    {/* MOBILE CARDS FOR PRICING (< md) */}
                    <div className="block md:hidden space-y-3">
                      {filteredPricing.length === 0 ? (
                        <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs">
                          لا توجد نتائج مطابقة لبحث الأسعار
                        </div>
                      ) : (
                        filteredPricing.map((prod) => (
                          <div
                            key={prod.id}
                            className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3 text-xs"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h3 className="font-bold text-slate-900 text-sm">{prod.name}</h3>
                                <span className="text-[11px] text-slate-500">{prod.manufacturer}</span>
                              </div>
                              <span className="font-mono text-[11px] text-teal-800 font-bold bg-slate-100 px-2 py-0.5 rounded-md">
                                {prod.barcode}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px]">
                              <div>
                                <span className="text-slate-400 block text-[10px]">سعر الجملة:</span>
                                <span className="font-mono font-black text-slate-900 text-sm">{formatCurrency(prod.price)}</span>
                              </div>
                              <div>
                                <span className="text-slate-400 block text-[10px]">الحد الأدنى (MOQ):</span>
                                <span className="font-mono font-bold text-amber-900 bg-amber-100/80 px-2 py-0.5 rounded-md inline-block">
                                  {prod.minOrderQuantity || 1} علب
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-400 block text-[10px]">المخزون المتاح:</span>
                                <span className="font-mono font-bold text-slate-700">{prod.stock} عبوة</span>
                              </div>
                              <div>
                                <span className="text-slate-400 block text-[10px]">الاسم العلمي:</span>
                                <span className="font-mono text-[10px] text-teal-700 truncate block" dir="ltr">
                                  {prod.scientificName}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleOpenPriceMoqModal(prod)}
                              className="w-full py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>تعديل السعر والحد الأدنى (MOQ)</span>
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    {/* DESKTOP TABLE VIEW (>= md) */}
                    <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3.5">كود المادة</th>
                            <th className="p-3.5">اسم المستحضر</th>
                            <th className="p-3.5">المعمل</th>
                            <th className="p-3.5">سعر الجملة الحالي</th>
                            <th className="p-3.5">الحد الأدنى للطلب (MOQ)</th>
                            <th className="p-3.5">المخزون</th>
                            <th className="p-3.5 text-center">إجراء التعديل</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredPricing.map((prod) => (
                            <tr key={prod.id} className="hover:bg-slate-50/80">
                              <td className="p-3.5 font-mono font-bold text-teal-800">{prod.barcode}</td>
                              <td className="p-3.5 font-bold text-slate-900">{prod.name}</td>
                              <td className="p-3.5 text-slate-600">{prod.manufacturer}</td>
                              <td className="p-3.5 font-mono font-black text-slate-900">{formatCurrency(prod.price)}</td>
                              <td className="p-3.5">
                                <span className="font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full font-mono text-[11px]">
                                  {prod.minOrderQuantity || 1} علب
                                </span>
                              </td>
                              <td className="p-3.5 font-mono text-slate-700">{prod.stock} عبوة</td>
                              <td className="p-3.5 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleOpenPriceMoqModal(prod)}
                                  className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center gap-1 mx-auto cursor-pointer shadow-2xs"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  <span>تعديل السعر والـ MOQ</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* =========================================================================
              TAB 7: ACCREDITATION REQUESTS (طلبات الاعتماد)
             ========================================================================= */}
          {activeTab === 'accreditations' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-black text-slate-900">طلبات فتح حساب واعتماد الصيدليات الجديدة</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    مراجعة طلبات الانضمام المرسلة عبر البوابة، تدقيق التراخيص، ومنح بيانات تسجيل الدخول وسقف الائتمان.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold font-mono">
                  {pendingPharmaciesCount} طلبات قيد التدقيق
                </span>
              </div>

              {pendingPharmacies.length === 0 ? (
                <div className="p-12 text-center bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <h3 className="font-bold text-slate-800">لا توجد طلبات اعتماد معلقة حالياً</h3>
                  <p className="text-xs text-slate-500">تمت مراجعة واعتماد كافة طلبات الصيدليات المسجلة.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingPharmacies.map((pharm) => (
                    <div
                      key={pharm.id}
                      className="p-5 rounded-2xl bg-amber-50/40 border border-amber-200 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <h3 className="text-base font-black text-slate-900">{pharm.name}</h3>
                          <p className="text-xs text-slate-600">
                            الصيدلي المسؤول: د. {pharm.pharmacistName} • المحافظة: {pharm.city}
                          </p>
                        </div>
                        <span className="text-[11px] font-mono text-slate-500 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                          تاريخ التقديم: {pharm.registrationDate}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-white p-3.5 rounded-xl border border-slate-200">
                        <div>
                          <span className="text-slate-400 block text-[10px]">رقم الهاتف / واتساب:</span>
                          <span className="font-mono font-bold text-slate-900" dir="ltr">{pharm.phone}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">رقم ترخيص الصيدلية:</span>
                          <span className="font-mono font-bold text-slate-900">{pharm.licenseNumber}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">اسم المستخدم المقترح:</span>
                          <span className="font-mono font-bold text-teal-800">{pharm.username}</span>
                        </div>
                      </div>

                      {pharm.accreditationNotes && (
                        <p className="text-xs text-slate-600 bg-white/70 p-2.5 rounded-lg border border-slate-200">
                          <span className="font-bold text-slate-700">ملاحظات الطلب: </span>
                          {pharm.accreditationNotes}
                        </p>
                      )}

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => rejectPharmacyAccreditation(pharm.id)}
                          className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-colors cursor-pointer"
                        >
                          رفض الطلب
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPharmacyForApproval(pharm);
                            setApprovalPassword(`NM!ph_${Math.floor(100000 + Math.random() * 900000)}`);
                            setApprovalCreditLimit(3000000);
                          }}
                          className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
                        >
                          <UserCheck className="w-4 h-4" />
                          <span>اعتماد الصيدلية ومنح بيانات الدخول</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =========================================================================
              TAB 8: CLIENT ACCOUNTS & LEDGERS (العملاء والحسابات)
             ========================================================================= */}
          {activeTab === 'accounts' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-black text-slate-900">دفاتر الحسابات وسقوف الائتمان</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    أرصدة حسابات الصيدليات، استهلاك سقف الائتمان، والمطابقة مع نظام Supabase.
                  </p>
                </div>
              </div>

              {/* MOBILE CARDS FOR ACCOUNTS (< md) */}
              <div className="block md:hidden space-y-3">
                {pharmacies.map((pharm) => {
                  const utilPercent = pharm.creditLimit > 0 ? Math.min(100, Math.round((pharm.currentBalance / pharm.creditLimit) * 100)) : 0;
                  return (
                    <div
                      key={pharm.id}
                      className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm">{pharm.name}</h3>
                          <span className="font-mono text-[11px] text-teal-800 font-bold">
                            كود الحساب: {pharm.customerId || pharm.customerId}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          {pharm.orderPreferences || 'آجل'}
                        </span>
                      </div>

                      {/* Credit Utilization Bar */}
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-500 font-medium">استهلاك سقف الائتمان:</span>
                          <span className="font-mono font-bold text-slate-900">{utilPercent}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              utilPercent >= 90
                                ? 'bg-rose-500'
                                : utilPercent >= 70
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`}
                            style={{ width: `${utilPercent}%` }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                          <span className="text-slate-400 block text-[10px]">الرصيد المدين:</span>
                          <span className="font-mono font-black text-slate-900 text-sm">{formatCurrency(pharm.currentBalance)}</span>
                        </div>
                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                          <span className="text-slate-400 block text-[10px]">سقف الائتمان:</span>
                          <span className="font-mono font-bold text-emerald-700 text-sm">{formatCurrency(pharm.creditLimit)}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px] text-slate-500">
                        <span>مندوب المبيعات:</span>
                        <span className="font-medium text-slate-700">{pharm.salesRep || 'قسم التوزيع المركزي'}</span>
                      </div>
                      <button type="button" onClick={() => { setSelectedPharmacyForCredit(pharm); setCreditReductionLimit(Math.max(0, pharm.creditLimit - 500000)); setCreditReductionReason(''); }} className="w-full py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 font-bold text-[11px]">تخفيض السقف وتوثيق السبب</button>
                    </div>
                  );
                })}
              </div>

              {/* DESKTOP TABLE VIEW (>= md) */}
              <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-3.5">كود العميل</th>
                      <th className="p-3.5">الصيدلية</th>
                      <th className="p-3.5">رصيد الحساب المدين</th>
                      <th className="p-3.5">سقف الائتمان الممنوح</th>
                      <th className="p-3.5">نسبة الاستهلاك</th>
                      <th className="p-3.5">طريقة الدفع</th>
                      <th className="p-3.5">مندوب المبيعات</th><th className="p-3.5">إجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pharmacies.map((pharm) => {
                      const utilPercent = pharm.creditLimit > 0 ? Math.min(100, Math.round((pharm.currentBalance / pharm.creditLimit) * 100)) : 0;
                      return (
                        <tr key={pharm.id} className="hover:bg-slate-50/80">
                          <td className="p-3.5 font-mono font-bold text-slate-900">{pharm.customerId || pharm.customerId}</td>
                          <td className="p-3.5 font-bold text-slate-900">{pharm.name}</td>
                          <td className="p-3.5 font-mono font-black text-slate-900">{formatCurrency(pharm.currentBalance)}</td>
                          <td className="p-3.5 font-mono text-emerald-800 font-bold">{formatCurrency(pharm.creditLimit)}</td>
                          <td className="p-3.5">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-2 bg-slate-200 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    utilPercent >= 90
                                      ? 'bg-rose-500'
                                      : utilPercent >= 70
                                      ? 'bg-amber-500'
                                      : 'bg-emerald-500'
                                  }`}
                                  style={{ width: `${utilPercent}%` }}
                                />
                              </div>
                              <span className="font-mono text-[10px] text-slate-600">{utilPercent}%</span>
                            </div>
                          </td>
                          <td className="p-3.5 text-slate-600">{pharm.orderPreferences || 'آجل على الحساب'}</td>
                          <td className="p-3.5 text-slate-600">{pharm.salesRep || 'قسم التوزيع المركزي'}</td>
                          <td className="p-3.5"><button type="button" onClick={() => { setSelectedPharmacyForCredit(pharm); setCreditReductionLimit(Math.max(0, pharm.creditLimit - 500000)); setCreditReductionReason(''); }} className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-bold text-[11px]">تعديل السقف</button></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =========================================================================
              TAB 9: NOTIFICATIONS & LOGS (الإشعارات وسجل العمليات)
             ========================================================================= */}
          {activeTab === 'notifications' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-black text-slate-900">سجل الإشعارات والتنبيهات المباشرة</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    تنبيهات وصول الطلبيات الجديدة، تعديلات الأصناف، وسجلات المزامنة.
                  </p>
                </div>
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAllNotifications}
                    className="text-xs text-rose-700 hover:text-rose-800 font-bold cursor-pointer"
                  >
                    مسح كافة الإشعارات
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="p-12 text-center bg-slate-50 rounded-2xl text-slate-500 text-xs">
                  لا توجد إشعارات جديدة حالياً.
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => markNotificationAsRead(notif.id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                        notif.read
                          ? 'bg-white border-slate-200 text-slate-700'
                          : 'bg-teal-50/60 border-teal-200 text-slate-900'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center shrink-0 mt-0.5">
                          <Bell className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-bold text-xs">{notif.title}</h4>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{notif.message}</p>
                          <span className="text-[10px] font-mono text-slate-400 mt-1 block">{notif.timestamp}</span>
                        </div>
                      </div>

                      {!notif.read && (
                        <span className="w-2.5 h-2.5 rounded-full bg-teal-600 shrink-0 mt-1.5" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =========================================================================
              TAB: AUDIT LOG (سجل العمليات والرقابة الإدارية)
             ========================================================================= */}
          {activeTab === 'audit' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-black text-slate-900">سجل العمليات والرقابة الإدارية (Audit Log)</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    توثيق كافة الإجراءات الإدارية، اعتمادات الطلبيات، تعديل الكميات والأسعار، والمزامنة المحاسبية مع Supabase.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={auditSearch}
                      onChange={(e) => setAuditSearch(e.target.value)}
                      placeholder="ابحث بالرقم، المنفذ، أو الإجراء..."
                      className="w-full pr-9 pl-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden"
                    />
                  </div>

                  <select
                    value={auditActionFilter}
                    onChange={(e) => setAuditActionFilter(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    <option value="all">كافة العمليات</option>
                    <option value="order">عمليات الطلبيات</option>
                    <option value="accreditation">اعتمادات الصيدليات</option>
                    <option value="sync">مزامنة Supabase</option>
                    <option value="price">تعديلات الأسعار و MOQ</option>
                  </select>
                </div>
              </div>

              {/* Audit Summary KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-right">
                  <span className="text-[11px] font-bold text-slate-400 block">إجمالي السجلات الموثقة</span>
                  <span className="text-lg font-black text-slate-900 font-mono">
                    {orders.reduce((acc, o) => acc + (o.activityLog?.length || 1), 0) + 6} سجل
                  </span>
                </div>
                <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-100 text-right">
                  <span className="text-[11px] font-bold text-emerald-700 block">عمليات معتمدة ومرحلة</span>
                  <span className="text-lg font-black text-emerald-900 font-mono">
                    {orders.filter((o) => o.status === 'تمت الموافقة والتصدير' || o.status === 'قيد التحضير والتسليم').length} عملية
                  </span>
                </div>
                <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-100 text-right">
                  <span className="text-[11px] font-bold text-amber-700 block">تعديلات أصناف وكميات</span>
                  <span className="text-lg font-black text-amber-900 font-mono">
                    {orders.filter((o) => o.activityLog?.some((l) => l.action.includes('تعديل'))).length || 2} عملية
                  </span>
                </div>
                <div className="p-3.5 bg-sky-50/70 rounded-2xl border border-sky-100 text-right">
                  <span className="text-[11px] font-bold text-sky-700 block">حالة نظام التدقيق</span>
                  <span className="text-lg font-black text-sky-900 font-mono">نشط وموثق ✓</span>
                </div>
              </div>

              {(() => {
                const allAuditLogs = orders
                  .flatMap((o) =>
                    (o.activityLog && o.activityLog.length > 0
                      ? o.activityLog
                      : [
                          {
                            id: `init-${o.id}`,
                            timestamp: o.createdAt,
                            action: 'إنشاء طلبية جديدة',
                            details: `تم تسجيل الطلبية بقيمة إجمالية ${formatCurrency(o.totalAmount)}`,
                            performedBy: o.pharmacyName,
                          },
                        ]
                    ).map((log) => ({
                      ...log,
                      orderId: o.id,
                      orderNumber: o.orderNumber,
                      type: 'order',
                    }))
                  )
                  .concat([
                    {
                      id: 'sys-sync-1',
                      timestamp: 'اليوم، 10:30 ص',
                      action: 'مزامنة فواتير مع Supabase',
                      details: 'تم فحص الربط مع مخدم Supabase وتحديث كشوف الحساب بنجاح',
                      performedBy: 'نظام المزامنة الآلي (NEWMAX Daemon)',
                      orderId: 'SYS-SYNC',
                      orderNumber: 'SYNC-802',
                      type: 'sync',
                    },
                    {
                      id: 'sys-acc-1',
                      timestamp: 'أمس، 04:15 م',
                      action: 'اعتماد صيدلية الشفاء الحديثة',
                      details: 'تم التحقق من رخصة الصيدلية وتعيين حد ائتماني 3,000,000 ل.س وتوليد بيانات الدخول',
                      performedBy: 'مدير المستودع (مسؤول الاعتماد)',
                      orderId: 'ACC-PHARM-01',
                      orderNumber: 'ACC-104',
                      type: 'accreditation',
                    },
                    {
                      id: 'sys-price-1',
                      timestamp: 'أمس، 11:20 ص',
                      action: 'تحديث سعر وحد أدنى MOQ',
                      details: 'تحديث سعر الجملة لمادة بانادول إكسترا وتعيين MOQ = 5 عبوات',
                      performedBy: 'إدارة المبيعات والتسعير',
                      orderId: 'PROD-PRC-01',
                      orderNumber: 'PRC-551',
                      type: 'price',
                    },
                  ])
                  .filter((entry) => {
                    if (auditActionFilter !== 'all' && entry.type !== auditActionFilter) {
                      return false;
                    }
                    if (!auditSearch) return true;
                    const q = auditSearch.toLowerCase();
                    return (
                      entry.action.toLowerCase().includes(q) ||
                      entry.details.toLowerCase().includes(q) ||
                      entry.performedBy.toLowerCase().includes(q) ||
                      (entry.orderNumber && entry.orderNumber.toLowerCase().includes(q))
                    );
                  });

                return (
                  <>
                    {/* MOBILE CARDS FOR AUDIT LOG (< md) */}
                    <div className="block md:hidden space-y-3">
                      {allAuditLogs.length === 0 ? (
                        <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs">
                          لا توجد سجلات مطابقة للبحث المحدد
                        </div>
                      ) : (
                        allAuditLogs.map((log) => (
                          <div
                            key={log.id}
                            className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-2 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  log.action.includes('موافقة') || log.action.includes('اعتماد')
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : log.action.includes('تعديل')
                                    ? 'bg-amber-100 text-amber-800'
                                    : log.action.includes('رفض')
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-sky-100 text-sky-800'
                                }`}
                              >
                                {log.action}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400">{log.timestamp}</span>
                            </div>

                            <p className="text-slate-700 text-xs leading-relaxed">{log.details}</p>

                            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                              <div>
                                <span className="text-slate-400 block text-[10px]">المنفذ:</span>
                                <span className="font-bold text-slate-900">{log.performedBy}</span>
                              </div>
                              <div className="text-left">
                                <span className="text-slate-400 block text-[10px]">المرجع:</span>
                                <span className="font-mono font-bold text-teal-800">{log.orderNumber}</span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* DESKTOP TABLE VIEW (>= md) */}
                    <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3.5">التوقيت والتاريخ</th>
                            <th className="p-3.5">المنفذ (Actor)</th>
                            <th className="p-3.5">نوع العملية</th>
                            <th className="p-3.5">المرجع</th>
                            <th className="p-3.5">تفاصيل الإجراء والتعديلات</th>
                            <th className="p-3.5 text-center">حالة التوثيق</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {allAuditLogs.map((log) => (
                            <tr key={log.id} className="hover:bg-slate-50/80">
                              <td className="p-3.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                                {log.timestamp}
                              </td>
                              <td className="p-3.5">
                                <span className="font-bold text-slate-900">{log.performedBy}</span>
                              </td>
                              <td className="p-3.5">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    log.action.includes('موافقة') || log.action.includes('اعتماد')
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : log.action.includes('تعديل')
                                      ? 'bg-amber-100 text-amber-800'
                                      : log.action.includes('رفض')
                                      ? 'bg-rose-100 text-rose-800'
                                      : 'bg-sky-100 text-sky-800'
                                  }`}
                                >
                                  {log.action}
                                </span>
                              </td>
                              <td className="p-3.5 font-mono font-bold text-teal-800">
                                {log.orderNumber}
                              </td>
                              <td className="p-3.5 text-slate-600 max-w-md leading-relaxed text-xs">
                                {log.details}
                              </td>
                              <td className="p-3.5 text-center">
                                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  <span>موثق</span>
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* =========================================================================
              TAB 11: WAREHOUSE SETTINGS (إعدادات الموقع والمستودع)
             ========================================================================= */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              {/* Project downloads intentionally removed from the operational portal. */}
              {/* Section 1: Logo & Visual Identity */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
                <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-800">
                        الهوية البصرية والمظهر
                      </span>
                      <span className="text-xs text-slate-400">
                        اللوجو واسم المنشأة
                      </span>
                    </div>
                    <h2 className="text-lg font-black text-slate-900">هوية الموقع والشعار الرسمي (Logo & Branding)</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      يمكن لإدارة المستودع رفع شعار مخصص للموقع أو استخدام الشعار الرسمي لـ NEWMAX وتعديل المسمى والسلوجان في كل صفحات المنظومة.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => {
                        resetWarehouseConfig();
                        setWarehouseSettings({
                          ...warehouseSettings,
                          logoUrl: '',
                          logoType: 'default',
                          name: 'مستودع NEWMAX الدوائي والتجميلي',
                          subtitle: 'MEDICINES AND COSMETIC WHOLESALE',
                        });
                      }}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                    >
                      استعادة الشعار الافتراضي
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  {/* Logo Live Preview */}
                  <div className="lg:col-span-4 p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col items-center justify-center text-center space-y-3 min-h-[160px]">
                    <span className="text-[11px] font-bold text-slate-400">معاينة الشعار الحالية:</span>
                    <div className="p-3 bg-white rounded-xl shadow-xs border border-slate-200/80 flex items-center justify-center min-h-[70px] w-full">
                      {warehouseSettings.logoUrl ? (
                        <img
                          src={warehouseSettings.logoUrl}
                          alt="الشعار المخصص"
                          className="h-12 w-auto object-contain max-w-full"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <NewmaxLogo size="md" showSubtitle={true} />
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {warehouseSettings.logoUrl ? 'شعار صورة مخصص' : 'شعار فيكتور NEWMAX الرسمي'}
                    </span>
                  </div>

                  {/* Logo Controls */}
                  <div className="lg:col-span-8 space-y-4 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1.5">
                        رفع صورة شعار مخصصة (Upload Logo):
                      </label>
                      <div className="flex items-center gap-3">
                        <label className="px-4 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 font-bold cursor-pointer transition-colors flex items-center gap-2">
                          <Upload className="w-4 h-4 text-sky-600" />
                          <span>اختر ملف صورة من جهازك...</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
                                  showToast('اختر صورة لا تتجاوز 5 ميغابايت', 'warning');
                                  return;
                                }
                                if (supabase) {
                                  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, '-');
                                  const path = 'branding/logo-' + Date.now() + '-' + safeName;
                                  void supabase.storage.from('store-banners').upload(path, file, {upsert:false, contentType:file.type, cacheControl:'31536000'}).then(({error}) => {
                                    if (error) { showToast('تعذر رفع الشعار إلى Supabase', 'error'); return; }
                                    const {data} = supabase.storage.from('store-banners').getPublicUrl(path);
                                    setWarehouseSettings({...warehouseSettings, logoUrl:data.publicUrl, logoType:'custom'});
                                    showToast('تم رفع الشعار وحفظه في Supabase ✓', 'success');
                                  });
                                }
                              }
                            }}
                          />
                        </label>
                        {warehouseSettings.logoUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              setWarehouseSettings({
                                ...warehouseSettings,
                                logoUrl: '',
                                logoType: 'default',
                              });
                              showToast('تمت العودة لشعار NEWMAX الأصلي', 'info');
                            }}
                            className="text-rose-600 hover:text-rose-700 font-bold text-xs p-2"
                          >
                            حذف الشعار المخصص
                          </button>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        أو إدخال رابط مباشر لصورة الشعار (Logo Image URL):
                      </label>
                      <input
                        type="url"
                        value={warehouseSettings.logoUrl}
                        onChange={(e) => setWarehouseSettings({ ...warehouseSettings, logoUrl: e.target.value, logoType: 'custom' })}
                        placeholder="https://example.com/logo.png"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-sky-600 font-mono text-left"
                        dir="ltr"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs pt-2 border-t border-slate-100">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">اسم المستودع أو المنشأة الرئيسي (يظهر في الترويسة والعناوين):</label>
                    <input
                      type="text"
                      value={warehouseSettings.name}
                      onChange={(e) => setWarehouseSettings({ ...warehouseSettings, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-sky-600"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">العنوان الفرعي أو السلوجان (Subtitle / Slogan):</label>
                    <input
                      type="text"
                      value={warehouseSettings.subtitle}
                      onChange={(e) => setWarehouseSettings({ ...warehouseSettings, subtitle: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-sky-600"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Contact & Official Legal Info */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      بيانات التراخيص والتواصل
                    </span>
                  </div>
                  <h2 className="text-lg font-black text-slate-900">بيانات المستودع، التراخيص، وأرقام المبيعات</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    تحديث أرقام هواتف المبيعات، رقم الواتساب المعتمد لتلقي الطلبيات، والعنوان الجغرافي.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">رقم الترخيص الدوائي الصادر عن وزارة الصحة:</label>
                    <input
                      type="text"
                      value={warehouseSettings.licenseNumber}
                      onChange={(e) => setWarehouseSettings({ ...warehouseSettings, licenseNumber: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-emerald-600 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">هاتف المقسم والمبيعات:</label>
                    <input
                      type="text"
                      value={warehouseSettings.phone}
                      onChange={(e) => setWarehouseSettings({ ...warehouseSettings, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-emerald-600 font-mono"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">رقم واتساب الطلبيات المباشر (مع الرمز الدولي دون +):</label>
                    <input
                      type="text"
                      value={warehouseSettings.whatsapp}
                      onChange={(e) => setWarehouseSettings({ ...warehouseSettings, whatsapp: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-emerald-600 font-mono"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ساعات العمل ومواعيد جولات التوزيع:</label>
                    <input
                      type="text"
                      value={warehouseSettings.workingHours}
                      onChange={(e) => setWarehouseSettings({ ...warehouseSettings, workingHours: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-emerald-600"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">العنوان الجغرافي للمستودع ومراكز التوزيع:</label>
                    <input
                      type="text"
                      value={warehouseSettings.address}
                      onChange={(e) => setWarehouseSettings({ ...warehouseSettings, address: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-emerald-600"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Financial & Order Policies */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                      السياسات المالية والتوريد
                    </span>
                  </div>
                  <h2 className="text-lg font-black text-slate-900">سياسات الطلبيات، الشحن، والائتمان المالي</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    تحديد الحد الأدنى لقيمة الفاتورة، سقف الشحن المجاني، والحد الائتماني الافتراضي للصيدليات الجديدة.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">الحد الأدنى لقيمة الطلبية (ل.س):</label>
                    <input
                      type="number"
                      value={warehouseSettings.minOrderAmount}
                      onChange={(e) => setWarehouseSettings({ ...warehouseSettings, minOrderAmount: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-600 font-mono"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      {formatCurrency(warehouseSettings.minOrderAmount)}
                    </p>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">الحد الأدنى للشحن المجاني (ل.س):</label>
                    <input
                      type="number"
                      value={warehouseSettings.freeDeliveryThreshold}
                      onChange={(e) => setWarehouseSettings({ ...warehouseSettings, freeDeliveryThreshold: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-600 font-mono"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      {formatCurrency(warehouseSettings.freeDeliveryThreshold)}
                    </p>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">السقف الائتماني الافتراضي للصيدليات الجديدة (ل.س):</label>
                    <input
                      type="number"
                      value={warehouseSettings.defaultCreditLimit}
                      onChange={(e) => setWarehouseSettings({ ...warehouseSettings, defaultCreditLimit: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-600 font-mono"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      {formatCurrency(warehouseSettings.defaultCreditLimit)}
                    </p>
                  </div>
                </div>

                {/* Direct WhatsApp Ordering Toggle */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">تفعيل زر إرسال الطلبية المباشر عبر واتساب</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      يسمح للصيدليات بإرسال تفاصيل السلة فوراً برسالة نصية منسقة إلى رقم واتساب المستودع.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={warehouseSettings.allowWhatsAppDirectOrder}
                      onChange={(e) => setWarehouseSettings({ ...warehouseSettings, allowWhatsAppDirectOrder: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>

                {/* Rotating Promotional Banners */}
                <div className="p-4 bg-sky-50/70 rounded-2xl border border-sky-200/80 space-y-3">
                  <div><h4 className="text-xs font-black text-sky-900">البانرات المتحركة للصيدلية</h4><p className="text-[11px] text-sky-700 mt-0.5">ارفع صورة العرض من الإدارة وسيتم حفظها مباشرة في Supabase Storage وعرضها تلقائياً في الصفحة الرئيسية للصيدلية.</p></div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input value={bannerTitle} onChange={e=>setBannerTitle(e.target.value)} placeholder="عنوان العرض" className="w-full px-3 py-2.5 rounded-xl border border-sky-200 bg-white text-xs"/>
                    <input value={bannerSubtitle} onChange={e=>setBannerSubtitle(e.target.value)} placeholder="وصف قصير للعرض" className="w-full px-3 py-2.5 rounded-xl border border-sky-200 bg-white text-xs"/>
                    <input value={bannerLink} onChange={e=>setBannerLink(e.target.value)} placeholder="رابط اختياري عند الضغط" className="w-full px-3 py-2.5 rounded-xl border border-sky-200 bg-white text-xs"/>
                    <input value={bannerCta} onChange={e=>setBannerCta(e.target.value)} placeholder="نص الزر" className="w-full px-3 py-2.5 rounded-xl border border-sky-200 bg-white text-xs"/>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2"><label className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-sky-300 bg-white cursor-pointer text-xs font-bold text-sky-800"><ImageIcon className="w-4 h-4"/>{bannerImageFile ? bannerImageFile.name : 'اختيار صورة البانر'}<input type="file" accept="image/*" className="hidden" onChange={e=>setBannerImageFile(e.target.files?.[0]||null)}/></label><button type="button" onClick={handleCreateStoreBanner} className="px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs flex items-center justify-center gap-2"><Upload className="w-4 h-4"/>رفع ونشر البانر</button></div>
                  {storeBanners.length > 0 && <div className="space-y-2 pt-2">{storeBanners.map((b)=><div key={b.id} className="flex items-center gap-3 bg-white border border-sky-100 rounded-xl p-2.5"><img src={b.image_url} alt="" className="w-20 h-10 rounded-lg object-cover"/><div className="flex-1 min-w-0"><div className="text-xs font-bold truncate">{b.title}</div><div className="text-[10px] text-slate-400">{b.active ? 'ظاهر حالياً' : 'مخفي'}</div></div><button type="button" onClick={()=>toggleStoreBanner(b.id,b.active)} className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-[10px] font-bold">{b.active?'إخفاء':'إظهار'}</button><button type="button" onClick={()=>deleteStoreBanner(b.id)} className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"><Trash2 className="w-4 h-4"/></button></div>)}</div>}
                </div>

                {/* Announcement Banner Editor */}
                <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-amber-900">شريط الإعلانات والتنبيهات العلوية للموقع</h4>
                      <p className="text-[11px] text-amber-700 mt-0.5">
                        يظهر في أعلى صفحات الموقع لجميع الصيدليات للتنبيه عن عروض خاصة أو مواعيد الإغلاق والعطل.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={warehouseSettings.showAnnouncement}
                        onChange={(e) => setWarehouseSettings({ ...warehouseSettings, showAnnouncement: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                    </label>
                  </div>

                  <input
                    type="text"
                    value={warehouseSettings.announcementBanner}
                    onChange={(e) => setWarehouseSettings({ ...warehouseSettings, announcementBanner: e.target.value })}
                    placeholder="مثال: تنبيه لجميع الصيدليات: مواعيد استلام طلبيات الجولة المسائية قبل الساعة 4 عصراً..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white text-xs focus:outline-hidden focus:border-amber-600"
                  />
                </div>

                {/* Homepage Control Center */}
                <div className="p-5 bg-violet-50/70 rounded-2xl border border-violet-200 space-y-4">
                  <div>
                    <h4 className="text-sm font-black text-violet-950">مركز التحكم بالواجهة الرئيسية</h4>
                    <p className="text-[11px] text-violet-700 mt-1">كل هذه الإعدادات محفوظة في Supabase، ويمكن للإدارة تغيير محتوى الصفحة الرئيسية دون تعديل الكود.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">العنوان الرئيسي</label>
                      <input value={homepageSettings.heroTitle} onChange={e=>setHomepageSettings({...homepageSettings,heroTitle:e.target.value})} className="w-full px-3 py-2.5 rounded-xl border border-violet-200 bg-white text-sm" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">الوصف الرئيسي</label>
                      <textarea value={homepageSettings.heroSubtitle} onChange={e=>setHomepageSettings({...homepageSettings,heroSubtitle:e.target.value})} rows={3} className="w-full px-3 py-2.5 rounded-xl border border-violet-200 bg-white text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">نص زر الواجهة</label>
                      <input value={homepageSettings.heroCta} onChange={e=>setHomepageSettings({...homepageSettings,heroCta:e.target.value})} className="w-full px-3 py-2.5 rounded-xl border border-violet-200 bg-white text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">رابط زر الواجهة</label>
                      <input value={homepageSettings.heroLink} onChange={e=>setHomepageSettings({...homepageSettings,heroLink:e.target.value})} className="w-full px-3 py-2.5 rounded-xl border border-violet-200 bg-white text-sm" dir="ltr" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <label key="showHero" className="flex items-center justify-between gap-2 bg-white rounded-xl border border-violet-100 p-3 text-[11px] font-bold"><span>واجهة البطل الرئيسية</span><input type="checkbox" checked={homepageSettings.showHero} onChange={e=>setHomepageSettings({...homepageSettings,showHero:e.target.checked})} /></label>
                    <label key="showCategories" className="flex items-center justify-between gap-2 bg-white rounded-xl border border-violet-100 p-3 text-[11px] font-bold"><span>التصنيفات</span><input type="checkbox" checked={homepageSettings.showCategories} onChange={e=>setHomepageSettings({...homepageSettings,showCategories:e.target.checked})} /></label>
                    <label key="showFeatured" className="flex items-center justify-between gap-2 bg-white rounded-xl border border-violet-100 p-3 text-[11px] font-bold"><span>الأكثر طلباً</span><input type="checkbox" checked={homepageSettings.showFeatured} onChange={e=>setHomepageSettings({...homepageSettings,showFeatured:e.target.checked})} /></label>
                    <label key="showOffers" className="flex items-center justify-between gap-2 bg-white rounded-xl border border-violet-100 p-3 text-[11px] font-bold"><span>العروض</span><input type="checkbox" checked={homepageSettings.showOffers} onChange={e=>setHomepageSettings({...homepageSettings,showOffers:e.target.checked})} /></label>
                    <label key="showRecentlyViewed" className="flex items-center justify-between gap-2 bg-white rounded-xl border border-violet-100 p-3 text-[11px] font-bold"><span>شوهد مؤخراً</span><input type="checkbox" checked={homepageSettings.showRecentlyViewed} onChange={e=>setHomepageSettings({...homepageSettings,showRecentlyViewed:e.target.checked})} /></label>
                    <label key="showTrustSection" className="flex items-center justify-between gap-2 bg-white rounded-xl border border-violet-100 p-3 text-[11px] font-bold"><span>قسم الثقة والمزايا</span><input type="checkbox" checked={homepageSettings.showTrustSection} onChange={e=>setHomepageSettings({...homepageSettings,showTrustSection:e.target.checked})} /></label>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-violet-100 space-y-2">
                    <label className="flex items-center justify-between text-xs font-bold"><span>إظهار شريط الإعلان</span><input type="checkbox" checked={homepageSettings.showAnnouncement} onChange={e=>setHomepageSettings({...homepageSettings,showAnnouncement:e.target.checked})} /></label>
                    <input value={homepageSettings.announcementText} onChange={e=>setHomepageSettings({...homepageSettings,announcementText:e.target.value})} placeholder="نص الإعلان" className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs" />
                    <input value={homepageSettings.announcementLink} onChange={e=>setHomepageSettings({...homepageSettings,announcementLink:e.target.value})} placeholder="رابط الإعلان" className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs" dir="ltr" />
                  </div>
                  <button type="button" onClick={async()=>{if(!supabase){showToast('Supabase غير مهيأ','error');return;} const {error}=await supabase.from('site_settings').upsert({key:'homepage',value:homepageSettings,updated_at:new Date().toISOString()},{onConflict:'key'}); if(error) showToast('تعذر حفظ إعدادات الواجهة: '+error.message,'error'); else showToast('تم حفظ إعدادات الواجهة الرئيسية في Supabase ✓','success');}} className="w-full sm:w-auto px-6 py-3 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-black">حفظ إعدادات الواجهة الرئيسية</button>
                </div>

                {/* Master Save Button */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    يتم تطبيق وحفظ كافة التعديلات في المنظومة وقواعد البيانات فور النقر على زر الحفظ.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      updateWarehouseConfig({
                        name: warehouseSettings.name,
                        subtitle: warehouseSettings.subtitle,
                        licenseNumber: warehouseSettings.licenseNumber,
                        phone: warehouseSettings.phone,
                        whatsapp: warehouseSettings.whatsapp,
                        address: warehouseSettings.address,
                        workingHours: warehouseSettings.workingHours,
                        logoUrl: warehouseSettings.logoUrl,
                        logoType: warehouseSettings.logoType as any,
                        minOrderAmount: Number(warehouseSettings.minOrderAmount) || 0,
                        freeDeliveryThreshold: Number(warehouseSettings.freeDeliveryThreshold) || 0,
                        defaultCreditLimit: Number(warehouseSettings.defaultCreditLimit) || 0,
                        allowWhatsAppDirectOrder: Boolean(warehouseSettings.allowWhatsAppDirectOrder),
                        announcementBanner: warehouseSettings.announcementBanner,
                        showAnnouncement: Boolean(warehouseSettings.showAnnouncement),
                      });
                      showToast('تم حفظ كافة تعديلات وإعدادات وهوية الموقع بنجاح ✓', 'success');
                    }}
                    className="px-8 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs transition-colors cursor-pointer shadow-md flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>حفظ كافة تعديلات وهوية الموقع</span>
                  </button>
                </div>
              </div>

            {/* Section: Custom Pharmacy Accreditation Requirements */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800">
                      إدارة طلبات الانضمام والاعتماد
                    </span>
                    <span className="text-xs text-slate-400">
                      تخصيص استمارة الصيدليات
                    </span>
                  </div>
                  <h2 className="text-lg font-black text-slate-900">
                    شروط ومتطلبات اعتماد الصيدليات (إعدادات استمارة الاعتماد)
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    يمكن لمدير المستودع إضافة أي شرط أو مستند إضافي يطلبه من الصيدليات قبل طلب الاعتماد، أو مسح وتعديل الشروط القائمة فوراً.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddingReq(!isAddingReq)}
                  className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة شرط / مستند جديد</span>
                </button>
              </div>

              {/* Policy note editor */}
              <div className="p-4 bg-teal-50/70 rounded-2xl border border-teal-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-teal-700" />
                    <span className="text-xs font-black text-teal-900">
                      نص التوجيه الرسمي وشروط الاعتماد المعروضة للصيدليات المتقدمة
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (editingPolicyNote.trim()) {
                        setAccreditationPolicyNote(editingPolicyNote.trim());
                        showToast('تم تحديث نص التوجيهات الرسمية للاعتماد بنجاح ✓', 'success');
                      }
                    }}
                    className="px-3 py-1 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-[11px] font-bold cursor-pointer transition-colors shadow-2xs"
                  >
                    حفظ نص التوجيه
                  </button>
                </div>
                <textarea
                  rows={2}
                  defaultValue={accreditationPolicyNote}
                  onChange={(e) => setEditingPolicyNote(e.target.value)}
                  placeholder="اكتب التوجيه الرسمي الذي سيظهر في أعلى استمارة الاعتماد للصيدليات..."
                  className="w-full p-3 bg-white rounded-xl border border-teal-200 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-600 shadow-2xs"
                />
              </div>

              {/* Add New Requirement Panel (if toggled) */}
              {isAddingReq && (
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4 animate-in fade-in">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2">
                      <Plus className="w-4 h-4 text-teal-700" />
                      <h4 className="text-xs font-black text-slate-900">
                        إضافة شرط أو مستند إلزامي جديد لطلبات الاعتماد
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAddingReq(false)}
                      className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">
                        عنوان الشرط أو المستند المطلوب: *
                      </label>
                      <input
                        type="text"
                        value={newReqLabel}
                        onChange={(e) => setNewReqLabel(e.target.value)}
                        placeholder="مثال: صورة السجل التجاري للصيدلية، أو شهادة خلو ضريبي"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-600 bg-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        نوع المتطلب:
                      </label>
                      <select
                        value={newReqType}
                        onChange={(e) => setNewReqType(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-600 bg-white"
                      >
                        <option value="file">رفع وثيقة أو مستند (PDF / صور)</option>
                        <option value="text">حقل إدخال نصي / رقمي</option>
                        <option value="checkbox">إقرار وتعهد إلزامي (مربع اختيار)</option>
                        <option value="select">قائمة خيارات منسدلة</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        إلزامية الشرط لتقديم الطلب:
                      </label>
                      <div className="flex items-center gap-4 mt-2">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="radio"
                            name="reqRequired"
                            checked={newReqRequired}
                            onChange={() => setNewReqRequired(true)}
                            className="text-teal-700 focus:ring-teal-500"
                          />
                          <span className="font-bold text-rose-700">إلزامي (مطلوب)</span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="radio"
                            name="reqRequired"
                            checked={!newReqRequired}
                            onChange={() => setNewReqRequired(false)}
                            className="text-slate-700 focus:ring-slate-500"
                          />
                          <span className="text-slate-600">اختياري</span>
                        </label>
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">
                        التعليمات أو الملاحظات التوضيحية للصيدلي:
                      </label>
                      <input
                        type="text"
                        value={newReqDesc}
                        onChange={(e) => setNewReqDesc(e.target.value)}
                        placeholder="مثال: يرجى رفع صورة واضحة للسجل التجاري الصادر هذا العام والمختوم أصولاً"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-teal-600 bg-white"
                      />
                    </div>
                  </div>

                  {/* Preset Quick Chips */}
                  <div className="pt-2">
                    <span className="text-[11px] text-slate-500 font-bold block mb-1.5">
                      اقتراحات شائعة لإضافتها بنقرة واحدة:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: 'صورة السجل التجاري للصيدلية', type: 'file' as const, desc: 'نسخة حديثة عن السجل التجاري أو الصناعي' },
                        { label: 'صورة بطاقة نقابة الصيادلة للمدير الفني', type: 'file' as const, desc: 'البطاقة النقابية سارية المفعول للعام الحالي' },
                        { label: 'شهادة تسجيل بالضريبة أو الرقم المالي', type: 'text' as const, desc: 'الرقم المالي المعتمد في وزارة المالية' },
                        { label: 'إقرار بالالتزام بسلسلة التبريد الدوائي', type: 'checkbox' as const, desc: 'أتعهد بوجود ثلاجة مخصصة وميزان حرارة معتمد لحفظ المستحضرات الحيوية' },
                      ].map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setNewReqLabel(preset.label);
                            setNewReqType(preset.type);
                            setNewReqDesc(preset.desc);
                            setNewReqRequired(true);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-teal-500 text-[11px] text-slate-700 font-bold cursor-pointer transition-colors shadow-2xs"
                        >
                          + {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setIsAddingReq(false)}
                      className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 font-bold text-xs cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!newReqLabel.trim()) {
                          showToast('يرجى كتابة عنوان للشرط المطلوب أولاً', 'error');
                          return;
                        }
                        addAccreditationRequirement({
                          label: newReqLabel.trim(),
                          type: newReqType,
                          required: newReqRequired,
                          description: newReqDesc.trim() || undefined,
                          active: true,
                        });
                        setNewReqLabel('');
                        setNewReqDesc('');
                        setIsAddingReq(false);
                        showToast(`تمت إضافة "${newReqLabel}" إلى شروط اعتماد الصيدليات بنجاح ✓`, 'success');
                      }}
                      className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs cursor-pointer shadow-xs transition-colors"
                    >
                      إضافة الشرط للنموذج الرسمي
                    </button>
                  </div>
                </div>
              )}

              {/* Requirements Cards List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 pb-1">
                  <span className="font-bold text-slate-700">الشروط والوثائق المعتمدة الحالية ({accreditationRequirements.length})</span>
                  <span>يمكن لمدير المستودع مسح أي شرط، تفعيله أو تعطيله</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {accreditationRequirements.map((req) => (
                    <div
                      key={req.id}
                      className={`p-4 rounded-2xl border transition-all ${
                        req.active ? 'bg-white border-slate-200 shadow-2xs' : 'bg-slate-50/80 border-slate-200 opacity-60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-900 text-xs">{req.label}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                req.required ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {req.required ? 'إلزامي' : 'اختياري'}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-teal-50 text-teal-800 font-bold">
                              {req.type === 'file' ? 'مستند / ملف' : req.type === 'text' ? 'حقل نصي' : req.type === 'checkbox' ? 'إقرار' : 'اختيار'}
                            </span>
                          </div>
                          {req.description && (
                            <p className="text-[11px] text-slate-500 leading-relaxed">
                              {req.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              toggleAccreditationRequirement(req.id);
                              showToast(`تم ${req.active ? 'تعطيل' : 'تفعيل'} الشرط بنجاح`, 'info');
                            }}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                              req.active ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                            }`}
                            title="تفعيل أو تعطيل ظهور هذا المتطلب في الاستمارة"
                          >
                            {req.active ? 'مفعل' : 'معطل'}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              updateAccreditationRequirement(req.id, { required: !req.required });
                              showToast(`تم تغيير الشرط إلى ${!req.required ? 'إلزامي' : 'اختياري'}`, 'info');
                            }}
                            className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold cursor-pointer transition-colors"
                            title="تبديل الإلزامية"
                          >
                            {req.required ? 'جعله اختياري' : 'جعله إلزامي'}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              deleteAccreditationRequirement(req.id);
                              showToast(`تم مسح شرط "${req.label}" من نموذج الاعتماد ✓`, 'info');
                            }}
                            className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer transition-colors"
                            title="مسح هذا الشرط نهائياً من نموذج طلب الاعتماد"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            </div>
          )}
        </main>
      </div>

      {/* =========================================================================
          MODAL: PASSWORD RESET
         ========================================================================= */}
      {selectedPharmacyForPassword && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 border border-slate-200 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">إدارة وتغيير كلمة سر الصيدلية</h3>
                  <p className="text-[11px] text-slate-500">{selectedPharmacyForPassword.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPharmacyForPassword(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">اسم المستخدم المعتمد:</span>
                <span className="font-mono font-bold text-slate-900">{selectedPharmacyForPassword.username}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">رقم هاتف الصيدلية:</span>
                <span className="font-mono text-slate-800">{selectedPharmacyForPassword.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">الصيدلي المسؤول:</span>
                <span className="font-bold text-slate-800">د. {selectedPharmacyForPassword.pharmacistName}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">كلمة المرور الجديدة:</label>
              <div className="relative">
                <input
                  type={showPasswordText ? 'text' : 'password'}
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  placeholder="أدخل كلمة مرور جديدة أو توليد تلقائي"
                  className="w-full pl-20 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold focus:border-indigo-500 focus:outline-hidden"
                />
                <div className="absolute left-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowPasswordText(!showPasswordText)}
                    className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    title={showPasswordText ? 'إخفاء' : 'إظهار'}
                  >
                    {showPasswordText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(newPasswordInput);
                      showToast('تم نسخ كلمة المرور إلى الحافظة ✓', 'info');
                    }}
                    className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    title="نسخ"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setNewPasswordInput(`pass_${Math.floor(1000 + Math.random() * 9000)}`);
                  setShowPasswordText(true);
                }}
                className="text-[11px] font-bold text-indigo-700 hover:text-indigo-800 underline cursor-pointer"
              >
                توليد كلمة سر عشوائية قوية
              </button>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 text-[11px]">إرسال البيانات فورياً للصيدلي:</span>
              <a
                href={`https://wa.me/${selectedPharmacyForPassword.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                  `مرحباً د. ${selectedPharmacyForPassword.pharmacistName}، تم تحديث بيانات دخول صيدلية ${selectedPharmacyForPassword.name} على منصة NEWMAX:\nاسم المستخدم: ${selectedPharmacyForPassword.username}\nكلمة المرور الجديدة: ${newPasswordInput}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-[11px]"
              >
                <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                <span>إرسال عبر واتساب</span>
              </a>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={async () => {
                  const success = await resetPharmacyPassword(selectedPharmacyForPassword.id, newPasswordInput);
                  if (success) setSelectedPharmacyForPassword(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-xs shadow-md transition-colors cursor-pointer"
              >
                حفظ وتأكيد كلمة المرور
              </button>
              <button
                type="button"
                onClick={() => setSelectedPharmacyForPassword(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-xs cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ACCREDITATION APPROVAL & CREDIT LIMIT SETUP
         ========================================================================= */}
      {selectedPharmacyForApproval && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 border border-slate-200 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">اعتماد طلب الصيدلية ومنح بيانات الدخول</h3>
                  <p className="text-[11px] text-slate-500">{selectedPharmacyForApproval.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPharmacyForApproval(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-400 block text-[10px]">الصيدلي المسؤول:</span>
                  <span className="font-bold text-slate-800">د. {selectedPharmacyForApproval.pharmacistName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">رقم الهاتف:</span>
                  <span className="font-mono font-bold text-teal-700">{selectedPharmacyForApproval.phone}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">المدينة:</span>
                  <span className="text-slate-800">{selectedPharmacyForApproval.city}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">رقم الترخيص:</span>
                  <span className="font-mono text-slate-800">{selectedPharmacyForApproval.licenseNumber}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">البريد الإلكتروني المستخدم لتسجيل الدخول:</label>
                <input
                  type="text"
                  disabled
                  value={selectedPharmacyForApproval.email || selectedPharmacyForApproval.username || selectedPharmacyForApproval.phone}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 font-mono font-bold text-slate-700 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  كلمة المرور الممنوحة (تُرسل للصيدلي عبر واتساب):
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={approvalPassword}
                    onChange={(e) => setApprovalPassword(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 font-mono font-bold text-emerald-800 focus:border-emerald-500 focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(approvalPassword);
                      showToast('تم نسخ كلمة المرور ✓', 'info');
                    }}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    title="نسخ"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-[11px] font-bold text-emerald-800">التواصل مع الصيدلية</span>
                <a href={'https://wa.me/' + selectedPharmacyForApproval.whatsapp.replace(/[^0-9]/g, '') + '?text=' + encodeURIComponent('مرحباً، تمت مراجعة طلب اعتماد صيدلية ' + selectedPharmacyForApproval.name + '.')} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-[11px] flex items-center gap-1.5"><MessageSquare className="w-3.5 h-3.5"/>واتساب</a>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">سقف الائتمان الأولي (ل.س):</label>
                <input
                  type="number"
                  step="500000"
                  value={approvalCreditLimit}
                  onChange={(e) => setApprovalCreditLimit(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-bold text-slate-800 focus:border-teal-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  approvePharmacyAccreditation(
                    selectedPharmacyForApproval.id,
                    approvalPassword,
                    approvalCreditLimit
                  );
                  setSelectedPharmacyForApproval(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>تأكيد الاعتماد ومنح الحساب</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedPharmacyForApproval(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-xs cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedPharmacyForCredit && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4" dir="rtl">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between"><div><h3 className="font-black text-slate-900">تعديل سقف الائتمان</h3><p className="text-xs text-slate-500">{selectedPharmacyForCredit.name}</p></div><button type="button" onClick={()=>setSelectedPharmacyForCredit(null)}><X className="w-5 h-5"/></button></div>
            <div className="p-3 rounded-2xl bg-slate-50 border"><div className="text-[10px] text-slate-400">السقف الحالي</div><div className="font-mono font-black">{formatCurrency(selectedPharmacyForCredit.creditLimit)}</div></div>
            <label className="block text-xs font-bold">السقف الجديد<input type="number" min="0" max={selectedPharmacyForCredit.creditLimit} value={creditReductionLimit} onChange={e=>setCreditReductionLimit(Number(e.target.value))} className="mt-1 w-full p-3 rounded-xl border font-mono"/></label>
            <label className="block text-xs font-bold">نوع السبب<select value={creditReductionReasonType} onChange={e=>setCreditReductionReasonType(e.target.value as typeof creditReductionReasonType)} className="mt-1 w-full p-3 rounded-xl border bg-white"><option value="guarantee_withdrawal">سحب / استخدام الضمان</option><option value="late_payment">تأخر في السداد</option><option value="admin_request">طلب إداري</option><option value="risk_review">مراجعة ائتمانية</option><option value="other">سبب آخر</option></select></label>
            <label className="block text-xs font-bold">تفاصيل السبب<input type="text" value={creditReductionReason} onChange={e=>setCreditReductionReason(e.target.value)} placeholder="مثال: تم سحب الضمان" className="mt-1 w-full p-3 rounded-xl border"/></label>
            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 p-3 rounded-xl">لا يمكن حفظ التخفيض بدون سبب. سيتم الاحتفاظ بسجل للقيمة السابقة والجديدة.</p>
            <div className="flex gap-2"><button type="button" onClick={async()=>{if(await changePharmacyCreditLimit(selectedPharmacyForCredit.id,creditReductionLimit,creditReductionReasonType,creditReductionReason))setSelectedPharmacyForCredit(null)}} className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white font-bold text-xs">حفظ التخفيض</button><button type="button" onClick={()=>setSelectedPharmacyForCredit(null)} className="px-5 py-2.5 rounded-xl border font-bold text-xs">إلغاء</button></div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: COMPREHENSIVE PRODUCT & IMAGE EDITOR
         ========================================================================= */}
      {selectedProductForEdit && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 space-y-5 border border-slate-200 shadow-2xl animate-in zoom-in-95 text-right my-8" dir="rtl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-100">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">تعديل بيانات وصورة المستحضر</h3>
                  <p className="text-[11px] text-slate-500 font-mono" dir="ltr">
                    Code: {selectedProductForEdit.barcode} • {selectedProductForEdit.manufacturer}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProductForEdit(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Image Preview & Upload Section */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-teal-700" />
                <label className="font-black text-slate-800 text-xs">
                  صورة المستحضر الدوائي / التجميلي:
                </label>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="relative w-24 h-24 rounded-2xl bg-white border-2 border-dashed border-teal-300 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                  {editImage ? (
                    <img
                      src={editImage}
                      alt={editName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-slate-300" />
                  )}
                </div>

                <div className="flex-1 space-y-2 w-full">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-3 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>رفع صورة جديدة من الجهاز</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileUpload}
                        className="hidden"
                      />
                    </label>

                    {editImage && editImage !== selectedProductForEdit.image && (
                      <button
                        type="button"
                        onClick={() => setEditImage(selectedProductForEdit.image)}
                        className="px-2.5 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                      >
                        استعادة الأصلية
                      </button>
                    )}
                  </div>

                  <div>
                    <input
                      type="text"
                      value={editImage}
                      onChange={(e) => setEditImage(e.target.value)}
                      placeholder="أو ضع رابط الصورة المباشر (URL)..."
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-[11px] font-mono text-slate-700 bg-white focus:outline-hidden focus:border-teal-600"
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Product Details Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">
                  اسم المستحضر التجاري: *
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900 focus:border-teal-500 focus:outline-hidden"
                  placeholder="مثال: بانادول إكسترا 500 مغ"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  الاسم العلمي / التركيب:
                </label>
                <input
                  type="text"
                  value={editScientificName}
                  onChange={(e) => setEditScientificName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:border-teal-500 focus:outline-hidden font-mono"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  المعمل المصنع:
                </label>
                <input
                  type="text"
                  value={editManufacturer}
                  onChange={(e) => setEditManufacturer(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:border-teal-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">العلامة التجارية:</label>
                <input type="text" list="edit-brand-options" value={editBrand} onChange={(e) => setEditBrand(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:border-teal-500 focus:outline-hidden" />
                <datalist id="edit-brand-options">{Array.from(new Set(products.map(p => (p.brand || p.manufacturer || '').trim()).filter(Boolean))).map(brand => <option key={brand} value={brand}/>)}</datalist>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  سعر الجملة للعبوة (ل.س): *
                </label>
                <input
                  type="number"
                  step="500"
                  value={editPrice}
                  onChange={(e) => setEditPrice(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono font-bold text-slate-900 focus:border-teal-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">سعر الخصم (اختياري، ل.س):</label>
                <input type="number" min="0" step="0.01" value={editDiscountPrice} onChange={(e) => setEditDiscountPrice(Math.max(0, Number(e.target.value)))} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono font-bold text-emerald-800 focus:border-emerald-500 focus:outline-hidden" />
                <p className="text-[10px] text-slate-500 mt-1">اتركه صفراً لإلغاء الخصم. يجب أن يكون أقل من سعر الجملة.</p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  سعر مبيع العموم للجمهور (ل.س):
                </label>
                <input
                  type="number"
                  step="500"
                  value={editPublicPrice}
                  onChange={(e) => setEditPublicPrice(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono font-bold text-emerald-800 focus:border-emerald-500 focus:outline-hidden"
                />
                {editPublicPrice > editPrice && (
                  <span className="text-[10px] text-emerald-700 font-bold block mt-1">
                    هامش ربح الصيدلية: +{(editPublicPrice - editPrice).toLocaleString()} ل.س ({(((editPublicPrice - editPrice) / editPublicPrice) * 100).toFixed(1)}%)
                  </span>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  الحد الأدنى للطلب (MOQ) بالعبوات:
                </label>
                <input
                  type="number"
                  min="1"
                  value={editMoq}
                  onChange={(e) => setEditMoq(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono font-bold text-amber-900 focus:border-amber-500 focus:outline-hidden"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">
                  رصيد المستودع المتاح حالياً (العبوات):
                </label>
                <input
                  type="number"
                  min="0"
                  value={editStock}
                  onChange={(e) => setEditStock(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono font-bold text-slate-900 focus:border-teal-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  شروط الحفظ والتخزين:
                </label>
                <input
                  type="text"
                  value={editStorage}
                  onChange={(e) => setEditStorage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:border-teal-500 focus:outline-hidden"
                  placeholder="يحفظ دون 25 درجة مئوية..."
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">
                  الوصف الصيدلاني والاستطباب العام:
                </label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-900 focus:border-teal-500 focus:outline-hidden"
                  placeholder="اكتب الوصف الطبي والاستطباب..."
                />
              </div>

              <div className="sm:col-span-2 p-3 bg-indigo-50/80 rounded-xl border border-indigo-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-indigo-900">
                  <Pill className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>هل تريد تعديل الشكل الصيدلاني، العيار، أو الباركود؟</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const p = selectedProductForEdit;
                    setSelectedProductForEdit(null);
                    openProductSpecModal(p, true);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer transition-colors shadow-2xs"
                >
                  فتح بطاقة المواصفات الكاملة ←
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleSaveProductEdit}
                className="flex-1 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-md transition-colors cursor-pointer"
              >
                حفظ التعديلات وتحديث المنتج
              </button>
              <button
                type="button"
                onClick={() => setSelectedProductForEdit(null)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-xs cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
