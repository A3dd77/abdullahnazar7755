import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { useApp } from '../context/AppContext';
import {
  X,
  Plus,
  Minus,
  ShoppingCart,
  Check,
  Building2,
  ThermometerSnowflake,
  Barcode,
  Package,
  ShieldAlert,
  Info,
  Layers,
  Lock,
  TrendingUp,
  Calculator,
  Percent,
  Coins,
  Sparkles,
  RotateCcw,
  Edit3,
  Save,
  Eye,
  EyeOff,
  SlidersHorizontal,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  Pill,
  Share2,
  MessageCircle,
  Copy,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';

interface ProductDetailsModalProps {
  product: Product;
  onClose: () => void;
  initialEditMode?: boolean;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  onClose,
  initialEditMode = false,
}) => {
  const {
    userRole,
    addToCart,
    products,
    setSelectedProduct,
    setCurrentPage,
    formatCurrency,
    updateProduct,
    showToast,
  } = useApp();

  // Admin access strictly restricted to actual admin role (never visible to pharmacies or visitors)
  const canManage = userRole === 'admin';

  // Preview mode: Admin can preview exactly how the card looks to pharmacy (with hidden fields removed)
  const [previewAsPharmacy, setPreviewAsPharmacy] = useState<boolean>(false);

  // Helper to check if a specific field is visible according to product settings
  const isFieldVisible = (fieldKey: string) => {
    const hiddenList = product.hiddenFields || [];
    return !hiddenList.includes(fieldKey);
  };

  // Mode state: view vs edit (Admin can toggle)
  const [isEditing, setIsEditing] = useState<boolean>(initialEditMode && userRole === 'admin');

  // In-line quick edit state for any individual specification field
  const [quickEditingKey, setQuickEditingKey] = useState<string | null>(null);
  const [quickEditingValue, setQuickEditingValue] = useState<string>('');

  // Ordering quantity state
  const [quantity, setQuantity] = useState(product.minOrderQuantity || 1);
  const [added, setAdded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Profit Margin Calculator State
  const getDefaultPublicPrice = (p: Product) => {
    if (p.publicPrice && p.publicPrice > 0) return p.publicPrice;
    const isSuppOrCosmetic = ['vitamins', 'dermatology', 'medical-supplies'].includes(p.category);
    const factor = isSuppOrCosmetic ? 1.3 : 1.25;
    return Math.round((p.price * factor) / 50) * 50;
  };

  const [customPublicPrice, setCustomPublicPrice] = useState<number>(() => getDefaultPublicPrice(product));
  const [pricePreset, setPricePreset] = useState<'standard' | 'cosmetic' | 'high' | 'custom'>('standard');

  // Editable Form State (Admin Edit Mode)
  const [formName, setFormName] = useState(product.name);
  const [formScientificName, setFormScientificName] = useState(product.scientificName || '');
  const [formManufacturer, setFormManufacturer] = useState(product.manufacturer || '');
  const [formCategory, setFormCategory] = useState(product.category || '');
  const [formForm, setFormForm] = useState(product.form || '');
  const [formStrength, setFormStrength] = useState(product.strength || '');
  const [formPackageSize, setFormPackageSize] = useState(product.packageSize || '');
  const [formUnit, setFormUnit] = useState(product.unit || 'علبة');
  const [formPrice, setFormPrice] = useState(product.price);
  const [formPublicPrice, setFormPublicPrice] = useState(
    product.publicPrice || Math.round((product.price * 1.25) / 50) * 50
  );
  const [formMoq, setFormMoq] = useState(product.minOrderQuantity || 1);
  const [formStock, setFormStock] = useState(product.stock);
  const [formStorage, setFormStorage] = useState(product.storage || 'يحفظ دون 25 درجة مئوية في مكان جاف');
  const [formAlAmeenCode, setFormAlAmeenCode] = useState(product.alAmeenCode || '');
  const [formBarcode, setFormBarcode] = useState(product.barcode || '');
  const [formDescription, setFormDescription] = useState(product.description || '');
  const [formImage, setFormImage] = useState(product.image || '');
  const [formHiddenFields, setFormHiddenFields] = useState<string[]>(product.hiddenFields || []);
  const [detailImageError, setDetailImageError] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Sync state whenever the active product changes
  useEffect(() => {
    setQuantity(product.minOrderQuantity || 1);
    setAdded(false);
    setCustomPublicPrice(getDefaultPublicPrice(product));
    setPricePreset('standard');

    // Sync form values
    setFormName(product.name);
    setFormScientificName(product.scientificName || '');
    setFormManufacturer(product.manufacturer || '');
    setFormCategory(product.category || '');
    setFormForm(product.form || '');
    setFormStrength(product.strength || '');
    setFormPackageSize(product.packageSize || '');
    setFormUnit(product.unit || 'علبة');
    setFormPrice(product.price);
    setFormPublicPrice(product.publicPrice || Math.round((product.price * 1.25) / 50) * 50);
    setFormMoq(product.minOrderQuantity || 1);
    setFormStock(product.stock);
    setFormStorage(product.storage || 'يحفظ دون 25 درجة مئوية في مكان جاف');
    setFormAlAmeenCode(product.alAmeenCode || '');
    setFormBarcode(product.barcode || '');
    setFormDescription(product.description || '');
    setFormImage(product.image || '');
    setDetailImageError(false);
    setFormHiddenFields(product.hiddenFields || []);
    setQuickEditingKey(null);
    setQuickEditingValue('');
    setHasUnsavedChanges(false);
  }, [product]);

  useEffect(() => {
    if (initialEditMode && userRole === 'admin') {
      setIsEditing(true);
    }
  }, [initialEditMode, userRole]);

  // Toggle field visibility instantly with toast and persistence
  const handleToggleFieldVisibility = (fieldKey: string, fieldTitle: string) => {
    const current = product.hiddenFields || [];
    const isHidden = current.includes(fieldKey);
    const updated = isHidden
      ? current.filter((k) => k !== fieldKey)
      : [...current, fieldKey];

    updateProduct(product.id, { hiddenFields: updated });
    setFormHiddenFields(updated);
    showToast(
      isHidden
        ? `تم تفعيل عرض "${fieldTitle}" في بطاقة المواصفات للصيدليات بنجاح ✓`
        : `تم إلغاء عرض وإخفاء "${fieldTitle}" عن الصيدليات بنجاح ✓`,
      isHidden ? 'success' : 'info'
    );
  };

  // Toggle field in the full edit form
  const toggleFieldInForm = (fieldKey: string, fieldTitle: string) => {
    const isHidden = formHiddenFields.includes(fieldKey);
    const updated = isHidden
      ? formHiddenFields.filter((k) => k !== fieldKey)
      : [...formHiddenFields, fieldKey];
    setFormHiddenFields(updated);
    setHasUnsavedChanges(true);
    showToast(
      isHidden
        ? `سيتم تفعيل عرض "${fieldTitle}" عند الحفظ`
        : `سيتم إخفاء وإلغاء عرض "${fieldTitle}" عند الحفظ`,
      'info'
    );
  };

  // Start in-place quick editing
  const startQuickEdit = (fieldKey: string, currentValue: string) => {
    setQuickEditingKey(fieldKey);
    setQuickEditingValue(currentValue);
  };

  // Save in-place quick editing
  const saveQuickEdit = (fieldKey: string, fieldTitle: string) => {
    if (!quickEditingValue.trim() && fieldKey !== 'barcode') {
      showToast(`يرجى كتابة نص صحيح لحقل ${fieldTitle}`, 'warning');
      return;
    }
    const val = quickEditingValue.trim();
    updateProduct(product.id, { [fieldKey]: val });
    setQuickEditingKey(null);
    showToast(`تم حفظ وتحديث "${fieldTitle}" إلى: "${val}" بنجاح ✓`, 'success');
  };

  // Derived financial metrics for view mode
  const wholesaleUnit = product.price;
  const publicUnit = customPublicPrice > 0 ? customPublicPrice : wholesaleUnit;
  const unitProfit = Math.max(0, publicUnit - wholesaleUnit);
  const marginPercentage = publicUnit > 0 ? (unitProfit / publicUnit) * 100 : 0;
  const markupPercentage = wholesaleUnit > 0 ? (unitProfit / wholesaleUnit) * 100 : 0;

  // Selected batch / order quantity projections
  const totalWholesale = wholesaleUnit * quantity;
  const totalPublicRevenue = publicUnit * quantity;
  const totalProjectedProfit = unitProfit * quantity;

  const handleApplyPreset = (preset: 'standard' | 'cosmetic' | 'high') => {
    let target = product.price;
    if (preset === 'standard') {
      target = product.publicPrice || Math.round((product.price * 1.25) / 50) * 50;
    } else if (preset === 'cosmetic') {
      target = Math.round((product.price * 1.3) / 50) * 50;
    } else if (preset === 'high') {
      target = Math.round((product.price * 1.35) / 50) * 50;
    }
    setCustomPublicPrice(target);
    setPricePreset(preset);
  };

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  // Image Upload handler
  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        setFormImage(result);
        setHasUnsavedChanges(true);
        showToast('تم تحميل الصورة وتجهيزها للحفظ ✓', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  // Save all edited specification fields
  const handleSaveSpecificationChanges = () => {
    if (!formName.trim()) {
      showToast('يرجى إدخال اسم المستحضر التجاري', 'warning');
      return;
    }

    const updates: Partial<Product> = {
      name: formName.trim(),
      scientificName: formScientificName.trim(),
      manufacturer: formManufacturer.trim(),
      category: formCategory.trim() || product.category,
      form: formForm.trim() || product.form,
      strength: formStrength.trim() || product.strength,
      packageSize: formPackageSize.trim() || product.packageSize,
      unit: formUnit.trim() || product.unit,
      price: Math.max(0, Number(formPrice)),
      publicPrice: formPublicPrice > 0 ? Number(formPublicPrice) : undefined,
      minOrderQuantity: Math.max(1, Number(formMoq)),
      stock: Math.max(0, Number(formStock)),
      storage: formStorage.trim() || product.storage,
      alAmeenCode: formAlAmeenCode.trim() || product.alAmeenCode,
      barcode: formBarcode.trim() || product.barcode,
      description: formDescription.trim() || product.description,
      image: formImage.trim() || product.image,
      hiddenFields: formHiddenFields,
    };

    updateProduct(product.id, updates);
    setHasUnsavedChanges(false);
    setIsEditing(false);
    showToast('تم حفظ كامل مواصفات صنف الدواء وحالة عرض الحقول بنجاح في المستودع ونظام الأمين ✓', 'success');
  };

  // Specification items definition for matrix rendering and visibility controls
  const specItems = [
    {
      key: 'form',
      title: 'الشكل الصيدلاني',
      value: product.form,
      placeholder: 'أقراص فموية، كبسولات، شراب، مضغوطات...',
    },
    {
      key: 'strength',
      title: 'العيار / التركيز',
      value: product.strength,
      placeholder: '500 ملغ، 1 غرام، 250 ملغ / 5 مل...',
    },
    {
      key: 'packageSize',
      title: 'سعة العبوة والتعبئة',
      value: product.packageSize,
      placeholder: 'علبة سعة 20 قرص (شريطين)، زجاجة 100 مل...',
    },
    {
      key: 'unit',
      title: 'وحدة البيع بالجملة',
      value: product.unit,
      placeholder: 'علبة، باكت 10 شريط، كرتونة (50 علبة)...',
    },
    {
      key: 'alAmeenCode',
      title: 'كود المادة (الأمين 10)',
      value: product.alAmeenCode,
      isCode: true,
      placeholder: 'ITM-TAM-101',
    },
    {
      key: 'barcode',
      title: 'الباركود الدولي',
      value: product.barcode || '—',
      isCode: true,
      placeholder: '6210010041231',
    },
  ];

  // Copy specifications summary
  const handleCopySpecifications = () => {
    const text = `💊 بطاقة مواصفات صنف دواء بالجملة
المستحضر: ${product.name}
الاسم العلمي: ${product.scientificName}
المعمل: ${product.manufacturer}
الشكل والعيار: ${product.form} (${product.strength})
التعبئة: ${product.packageSize}
سعر الجملة: ${formatCurrency(product.price)}
الحد الأدنى (MOQ): ${product.minOrderQuantity || 1} ${product.unit}
كود الأمين: ${product.alAmeenCode}
المخزون المتاح: ${product.stock} ${product.unit}
مستودع نيوماكس للأدوية`;

    navigator.clipboard?.writeText(text);
    setCopiedLink(true);
    showToast('تم نسخ مواصفات الصنف إلى الحافظة بنجاح ✓', 'success');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const isColdStorage =
    product.storage.includes('مبرد') ||
    product.storage.includes('ثلاجة') ||
    product.storage.includes('2-8');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/65 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[94vh] flex flex-col">
        {/* =========================================================================
            HEADER BAR: SPECIFICATION CARD IDENTITY & ADMIN TOGGLES
           ========================================================================= */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4 px-4 sm:px-6 border-b border-slate-200 bg-slate-50/90 shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-xl bg-teal-600 text-white shadow-xs">
              <Pill className="w-3.5 h-3.5" />
              <span>بطاقة مواصفات صنف دواء بالجملة</span>
            </span>

            {/* Al-Ameen code badge in header (hidden if admin chose to hide it and not in admin mode) */}
            {(!product.hiddenFields?.includes('alAmeenCode') || (canManage && !previewAsPharmacy)) && (
              <span
                className={`hidden sm:inline-flex items-center gap-1 text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg border ${
                  product.hiddenFields?.includes('alAmeenCode')
                    ? 'bg-amber-50 text-amber-900 border-amber-300'
                    : 'bg-teal-50 text-teal-800 border-teal-200/80'
                }`}
              >
                <Barcode className="w-3.5 h-3.5 text-teal-600" />
                <span>كود الأمين: {product.alAmeenCode}</span>
                {product.hiddenFields?.includes('alAmeenCode') && (
                  <span className="text-[10px] text-amber-700 bg-amber-100 px-1 py-0.2 rounded font-sans font-bold">
                    (ملغى عرضه للصيدليات)
                  </span>
                )}
              </span>
            )}

            {canManage && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-800 border border-indigo-200">
                <ShieldAlert className="w-3.5 h-3.5 text-indigo-600" />
                <span>تحكم الإدارة مفعّل</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            {/* Admin Toggle: Preview as Pharmacy vs Admin Controls (only for logged-in admin) */}
            {canManage && !isEditing && (
              <button
                type="button"
                onClick={() => {
                  setPreviewAsPharmacy(!previewAsPharmacy);
                  showToast(
                    !previewAsPharmacy
                      ? 'تم التحويل إلى معاينة البطاقة كما تراها الصيدلية تماماً (الحقول الملغى عرضها محجوبة)'
                      : 'تمت العودة لوضع تحكم الإدارة وتخصيص الحقول',
                    'info'
                  );
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer border ${
                  previewAsPharmacy
                    ? 'bg-amber-100 text-amber-900 border-amber-300 shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                }`}
                title="معاينة شكل البطاقة الفعلي للصيدلية عند إخفاء الحقول"
              >
                <Eye className="w-3.5 h-3.5 text-slate-600" />
                <span className="hidden sm:inline">
                  {previewAsPharmacy ? 'إنهاء المعاينة (وضع الإدارة)' : 'معاينة كصيدلية'}
                </span>
              </button>
            )}

            {/* Copy / Share Specifications Button */}
            <button
              type="button"
              onClick={handleCopySpecifications}
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
              title="نسخ ملخص مواصفات الصنف"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4 text-slate-500" />}
              <span className="hidden sm:inline">{copiedLink ? 'تم النسخ' : 'مشاركة البطاقة'}</span>
            </button>

            {/* Admin Toggle: View Mode vs Edit Mode */}
            {canManage && (
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
                  isEditing
                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
                title="تعديل المكتوب داخل بطاقة المواصفات"
              >
                {isEditing ? (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>معاينة البطاقة</span>
                  </>
                ) : (
                  <>
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>تعديل المكتوب بالبطاقة</span>
                  </>
                )}
              </button>
            )}

            {/* Close Modal Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/80 transition-colors cursor-pointer"
              aria-label="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* =========================================================================
            ADMIN EDITING BANNER (If Editing Mode is Active)
           ========================================================================= */}
        {isEditing && canManage && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2.5 flex items-center justify-between text-xs text-amber-900 shrink-0">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="font-bold">
                أنت الآن في وضع التعديل الإداري: يمكنك تغيير المكتوب داخل بطاقة المواصفات وتحديد الحقول المعروضة أو الملغاة للصيدليات.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveSpecificationChanges}
                className="px-3 py-1 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-black text-xs flex items-center gap-1 cursor-pointer shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>حفظ التعديلات</span>
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            MODAL BODY CONTAINER
           ========================================================================= */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {isEditing && canManage ? (
            /* =====================================================================
               MODE 1: ADMIN FULL IN-PLACE SPECIFICATION EDITOR
               ===================================================================== */
            <div className="space-y-6 text-right" dir="rtl">
              {/* Quick Field Visibility Manager Bar for Admin in Edit Mode */}
              <div className="p-4 bg-slate-900 text-white rounded-2xl border border-slate-700 shadow-md space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 pb-2">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-teal-400" />
                    <span className="text-xs font-black">
                      التحكم السريع في عرض أو إلغاء عرض حقول البطاقة للصيدليات:
                    </span>
                  </div>
                  <span className="text-[11px] text-teal-200 bg-teal-950 px-2 py-0.5 rounded-md border border-teal-800">
                    الحقول الملغاة تظهر للإدارة فقط وتُحجب عن الصيدليات
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    { key: 'alAmeenCode', label: 'كود المادة (الأمين 10)' },
                    { key: 'form', label: 'الشكل الصيدلاني (أقراص فموية...)' },
                    { key: 'packageSize', label: 'سعة العبوة والتعبئة' },
                    { key: 'strength', label: 'العيار / التركيز' },
                    { key: 'unit', label: 'وحدة البيع' },
                    { key: 'barcode', label: 'الباركود الدولي' },
                    { key: 'storage', label: 'شروط التخزين' },
                    { key: 'description', label: 'الوصف والاستطباب' },
                  ].map((field) => {
                    const isHidden = formHiddenFields.includes(field.key);
                    return (
                      <button
                        key={field.key}
                        type="button"
                        onClick={() => toggleFieldInForm(field.key, field.label)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                          isHidden
                            ? 'bg-amber-950/90 border-amber-600 text-amber-200 hover:bg-amber-900'
                            : 'bg-teal-900/90 border-teal-500 text-teal-100 hover:bg-teal-800'
                        }`}
                        title={isHidden ? `اضغط لعرض "${field.label}"` : `اضغط لإلغاء عرض "${field.label}"`}
                      >
                        {isHidden ? (
                          <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                        ) : (
                          <Eye className="w-3.5 h-3.5 text-teal-300" />
                        )}
                        <span>{field.label}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                            isHidden ? 'bg-amber-900 text-amber-200' : 'bg-teal-700 text-white'
                          }`}
                        >
                          {isHidden ? 'ملغى (مخفي)' : 'معروض ✓'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
              {/* 1. Image and Visual Assets Upload */}
              <div className="p-4 sm:p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-black text-slate-800 text-xs flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-teal-700" />
                    <span>صورة المستحضر المعروضة في البطاقة:</span>
                  </label>
                  <span className="text-[11px] text-slate-500">
                    يمكنك رفع صورة جديدة من جهازك أو وضع رابط صورة مباشر
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="relative w-28 h-28 rounded-2xl bg-white border-2 border-dashed border-teal-400 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                    {formImage ? (
                      <img
                        src={formImage}
                        alt={formName}
                        className="w-full h-full object-contain p-1"
                      />
                    ) : (
                      <ImageIcon className="w-10 h-10 text-slate-300" />
                    )}
                  </div>

                  <div className="flex-1 space-y-2.5 w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>رفع صورة جديدة للصنف</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileUpload}
                          className="hidden"
                        />
                      </label>

                      {formImage !== product.image && (
                        <button
                          type="button"
                          onClick={() => {
                            setFormImage(product.image);
                            setHasUnsavedChanges(true);
                          }}
                          className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                        >
                          استعادة الصورة الأصلية
                        </button>
                      )}
                    </div>

                    <div>
                      <input
                        type="text"
                        value={formImage}
                        onChange={(e) => {
                          setFormImage(e.target.value);
                          setHasUnsavedChanges(true);
                        }}
                        placeholder="رابط الصورة المباشر (URL)..."
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono text-slate-700 bg-white focus:outline-hidden focus:border-teal-600"
                        dir="ltr"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Primary Identity Inputs */}
              <div className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <Pill className="w-4 h-4 text-teal-700" />
                  <span>البيانات التعريفية والأسماء الرسمية</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">
                      اسم المستحضر التجاري (مع العيار والاسم بالإنجليزية): *
                    </label>
                    <input
                      type="text"
                      value={formName}
                      onChange={(e) => {
                        setFormName(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-black text-slate-900 focus:border-teal-500 focus:outline-hidden"
                      placeholder="مثال: فلوموكس شراب معلق للأطفال 250 ملغ (Flumox Syrup)"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      الاسم العلمي والتركيب الفعال (Active Ingredients):
                    </label>
                    <input
                      type="text"
                      value={formScientificName}
                      onChange={(e) => {
                        setFormScientificName(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-teal-800 font-mono font-bold focus:border-teal-500 focus:outline-hidden"
                      dir="ltr"
                      placeholder="مثال: Amoxicillin + Flucloxacillin 250mg/5ml Susp."
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      المعمل والشركة المصنعة: *
                    </label>
                    <input
                      type="text"
                      value={formManufacturer}
                      onChange={(e) => {
                        setFormManufacturer(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900 focus:border-teal-500 focus:outline-hidden"
                      placeholder="مثال: يونيفارما (Unipharma)"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      التصنيف الدوائي:
                    </label>
                    <input
                      type="text"
                      value={formCategory}
                      onChange={(e) => {
                        setFormCategory(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900 focus:border-teal-500 focus:outline-hidden"
                      placeholder="مثال: صادات حيوية، مسكنات، قلبية، مكملات غذائية..."
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-bold text-slate-700">
                        وحدة البيع بالجملة:
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleFieldInForm('unit', 'وحدة البيع')}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 border transition-colors cursor-pointer ${
                          formHiddenFields.includes('unit')
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : 'bg-teal-100 text-teal-900 border-teal-300'
                        }`}
                      >
                        {formHiddenFields.includes('unit') ? (
                          <>
                            <EyeOff className="w-3 h-3 text-amber-700" />
                            <span>ملغى العرض</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3 text-teal-700" />
                            <span>معروض ✓</span>
                          </>
                        )}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={formUnit}
                      onChange={(e) => {
                        setFormUnit(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900 focus:border-teal-500 focus:outline-hidden"
                      placeholder="زجاجة، علبة، كرتونة، باكت..."
                    />
                  </div>
                </div>
              </div>

              {/* 3. Detailed Specifications Matrix Inputs */}
              <div className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-teal-700" />
                    <span>المواصفات الفنية والتعبئة والعيار (تعديل كامل وحر)</span>
                  </h4>
                  <span className="text-[11px] text-teal-800 font-bold">
                    يمكنك تغيير المكتوب وتحديد ما يُعرض أو يُلغى للصيدليات
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-bold text-slate-700">
                        الشكل الصيدلاني (Pharmaceutical Form):
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleFieldInForm('form', 'الشكل الصيدلاني')}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 border transition-colors cursor-pointer ${
                          formHiddenFields.includes('form')
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : 'bg-teal-100 text-teal-900 border-teal-300'
                        }`}
                        title="إظهار أو إلغاء عرض الشكل الصيدلاني"
                      >
                        {formHiddenFields.includes('form') ? (
                          <>
                            <EyeOff className="w-3 h-3 text-amber-700" />
                            <span>ملغى (مخفي)</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3 text-teal-700" />
                            <span>معروض ✓</span>
                          </>
                        )}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={formForm}
                      onChange={(e) => {
                        setFormForm(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:border-teal-500 focus:outline-hidden"
                      placeholder="أقراص فموية، كبسولات، مسحوق معلق، شراب، مضغوطات..."
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-bold text-slate-700">
                        العيار / التركيز (Strength & Concentration):
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleFieldInForm('strength', 'العيار والتركيز')}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 border transition-colors cursor-pointer ${
                          formHiddenFields.includes('strength')
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : 'bg-teal-100 text-teal-900 border-teal-300'
                        }`}
                      >
                        {formHiddenFields.includes('strength') ? (
                          <>
                            <EyeOff className="w-3 h-3 text-amber-700" />
                            <span>ملغى (مخفي)</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3 text-teal-700" />
                            <span>معروض ✓</span>
                          </>
                        )}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={formStrength}
                      onChange={(e) => {
                        setFormStrength(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:border-teal-500 focus:outline-hidden font-bold"
                      placeholder="250 ملغ / 5 مل، 500 ملغ، 1 غرام..."
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-bold text-slate-700">
                        سعة العبوة والتعبئة:
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleFieldInForm('packageSize', 'سعة العبوة والتعبئة')}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 border transition-colors cursor-pointer ${
                          formHiddenFields.includes('packageSize')
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : 'bg-teal-100 text-teal-900 border-teal-300'
                        }`}
                      >
                        {formHiddenFields.includes('packageSize') ? (
                          <>
                            <EyeOff className="w-3 h-3 text-amber-700" />
                            <span>ملغى (مخفي)</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3 text-teal-700" />
                            <span>معروض ✓</span>
                          </>
                        )}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={formPackageSize}
                      onChange={(e) => {
                        setFormPackageSize(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:border-teal-500 focus:outline-hidden"
                      placeholder="علبة سعة 20 قرص (شريطين)، زجاجة سعة 100 مل مع مكيال..."
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-bold text-slate-700">
                        شروط الحفظ والتخزين والمستودع:
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleFieldInForm('storage', 'شروط التخزين')}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 border transition-colors cursor-pointer ${
                          formHiddenFields.includes('storage')
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : 'bg-teal-100 text-teal-900 border-teal-300'
                        }`}
                      >
                        {formHiddenFields.includes('storage') ? (
                          <>
                            <EyeOff className="w-3 h-3 text-amber-700" />
                            <span>ملغى (مخفي)</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3 text-teal-700" />
                            <span>معروض ✓</span>
                          </>
                        )}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={formStorage}
                      onChange={(e) => {
                        setFormStorage(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:border-teal-500 focus:outline-hidden"
                      placeholder="يحفظ دون 25 درجة مئوية في مكان جاف وبعيداً عن الضوء..."
                    />
                  </div>
                </div>
              </div>

              {/* 4. Wholesale Pricing, Margin, and Stock */}
              <div className="p-4 sm:p-5 bg-teal-50/60 rounded-2xl border border-teal-200 shadow-2xs space-y-4">
                <h4 className="text-xs font-black text-teal-950 flex items-center gap-1.5 border-b border-teal-200/80 pb-2">
                  <Coins className="w-4 h-4 text-teal-700" />
                  <span>التسعير، هوامش الربح، والحد الأدنى للطلب (MOQ) والمخزون</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      سعر الجملة الرسمي (ل.س): *
                    </label>
                    <input
                      type="number"
                      step="250"
                      value={formPrice}
                      onChange={(e) => {
                        setFormPrice(Math.max(0, Number(e.target.value)));
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono font-black text-slate-900 bg-white focus:border-teal-500 focus:outline-hidden text-sm"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-teal-900 mb-1">
                      سعر مبيع العموم للجمهور (ل.س):
                    </label>
                    <input
                      type="number"
                      step="250"
                      value={formPublicPrice}
                      onChange={(e) => {
                        setFormPublicPrice(Math.max(0, Number(e.target.value)));
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-teal-300 font-mono font-black text-emerald-800 bg-white focus:border-emerald-500 focus:outline-hidden text-sm"
                    />
                    {formPublicPrice > formPrice && (
                      <span className="text-[10px] text-emerald-800 font-bold block mt-1">
                        ربح الصيدلي: +{(formPublicPrice - formPrice).toLocaleString()} ل.س (
                        {(((formPublicPrice - formPrice) / formPublicPrice) * 100).toFixed(1)}%)
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      الحد الأدنى للطلب بالجملة (MOQ):
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formMoq}
                      onChange={(e) => {
                        setFormMoq(Math.max(1, Number(e.target.value)));
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono font-black text-amber-900 bg-white focus:border-amber-500 focus:outline-hidden text-sm"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      الرصيد الفعلي بالمستودع:
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formStock}
                      onChange={(e) => {
                        setFormStock(Math.max(0, Number(e.target.value)));
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono font-black text-slate-900 bg-white focus:border-teal-500 focus:outline-hidden text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* 5. Al-Ameen ERP Codes & Medical Description */}
              <div className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <Barcode className="w-4 h-4 text-teal-700" />
                  <span>الترميز بنظام الأمين 10 والوصف الصيدلاني والاستطباب</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-bold text-slate-700">
                        رمز الصنف في برنامج الأمين 10 (Al-Ameen ID):
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleFieldInForm('alAmeenCode', 'كود المادة الأمين 10')}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 border transition-colors cursor-pointer ${
                          formHiddenFields.includes('alAmeenCode')
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : 'bg-teal-100 text-teal-900 border-teal-300'
                        }`}
                        title="إلغاء عرض أو إظهار كود الأمين في البطاقة"
                      >
                        {formHiddenFields.includes('alAmeenCode') ? (
                          <>
                            <EyeOff className="w-3 h-3 text-amber-700" />
                            <span>ملغى العرض (إخفاء)</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3 text-teal-700" />
                            <span>معروض بالبطاقة ✓</span>
                          </>
                        )}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={formAlAmeenCode}
                      onChange={(e) => {
                        setFormAlAmeenCode(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono font-bold text-teal-800 focus:border-teal-500 focus:outline-hidden"
                      placeholder="MED-104"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-bold text-slate-700">
                        رقم الباركود الدولي (Barcode EAN):
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleFieldInForm('barcode', 'الباركود الدولي')}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 border transition-colors cursor-pointer ${
                          formHiddenFields.includes('barcode')
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : 'bg-teal-100 text-teal-900 border-teal-300'
                        }`}
                      >
                        {formHiddenFields.includes('barcode') ? (
                          <>
                            <EyeOff className="w-3 h-3 text-amber-700" />
                            <span>ملغى (مخفي)</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3 text-teal-700" />
                            <span>معروض ✓</span>
                          </>
                        )}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={formBarcode}
                      onChange={(e) => {
                        setFormBarcode(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-slate-700 focus:border-teal-500 focus:outline-hidden"
                      placeholder="621004501239"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-bold text-slate-700">
                        الوصف الصيدلاني والاستطباب العام ودواعي الاستعمال:
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleFieldInForm('description', 'الوصف والاستطباب')}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 border transition-colors cursor-pointer ${
                          formHiddenFields.includes('description')
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : 'bg-teal-100 text-teal-900 border-teal-300'
                        }`}
                      >
                        {formHiddenFields.includes('description') ? (
                          <>
                            <EyeOff className="w-3 h-3 text-amber-700" />
                            <span>ملغى العرض للصيدليات</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3 text-teal-700" />
                            <span>معروض ✓</span>
                          </>
                        )}
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      value={formDescription}
                      onChange={(e) => {
                        setFormDescription(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:border-teal-500 focus:outline-hidden leading-relaxed"
                      placeholder="اكتب هنا الوصف الطبي المعتمد، الجرعات، وتفاصيل الاستطباب..."
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons in Edit Mode */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
                <div className="text-xs text-slate-500">
                  {hasUnsavedChanges && (
                    <span className="text-amber-700 font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>توجد تعديلات لم يتم حفظها بعد</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold text-xs cursor-pointer transition-colors"
                  >
                    معاينة البطاقة دون حفظ
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveSpecificationChanges}
                    className="px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-black text-xs flex items-center gap-2 cursor-pointer shadow-sm transition-all"
                  >
                    <Save className="w-4 h-4" />
                    <span>حفظ التعديلات في المستودع بنجاح</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* =====================================================================
               MODE 2: REDESIGNED COMPREHENSIVE WHOLESALE SPECIFICATION CARD (VIEW)
               ===================================================================== */
            <div className="space-y-6 text-right" dir="rtl">
              {/* TOP HERO & IDENTITY SECTION */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-start">
                {/* Visual Image & Live Stock Card */}
                <div className="md:col-span-5 bg-gradient-to-b from-slate-50 to-slate-100/70 rounded-2xl p-4 sm:p-5 border border-slate-200 flex flex-col items-center justify-center relative shadow-2xs">
                  <div className="relative w-full aspect-4/3 max-h-56 flex items-center justify-center bg-white rounded-xl border border-slate-200/80 p-2 overflow-hidden">
                    {product.image && !detailImageError ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        onError={() => setDetailImageError(true)}
                        className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform hover:scale-105 duration-300"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full min-h-36 flex flex-col items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-teal-50 to-sky-50 text-teal-700">
                        <span className="w-14 h-14 rounded-2xl bg-white border border-teal-100 flex items-center justify-center shadow-sm">
                          <Pill className="w-8 h-8" />
                        </span>
                        <span className="text-xs font-bold text-slate-600">لا تتوفر صورة لهذا الصنف</span>
                      </div>
                    )}
                  </div>

                  {/* Stock & Storage badges row */}
                  <div className="mt-3.5 w-full space-y-2 pt-3 border-t border-slate-200/80">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">المخزون بالمستودع:</span>
                      <span className="font-mono font-black text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs">
                        {product.stock} {product.unit || 'علبة'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">حالة التخزين:</span>
                      <span
                        className={`inline-flex items-center gap-1 font-bold text-[11px] px-2 py-0.5 rounded-md ${
                          isColdStorage
                            ? 'bg-cyan-100 text-cyan-800 border border-cyan-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        <ThermometerSnowflake className="w-3 h-3" />
                        <span>{isColdStorage ? 'مبرد (2-8°م)' : 'درجة الغرفة (دون 25°م)'}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Primary Specifications & Clinical Identity */}
                <div className="md:col-span-7 space-y-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200">
                        <Building2 className="w-3 h-3 text-teal-700" />
                        <span>{product.manufacturer}</span>
                      </span>

                      <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
                        {product.category}
                      </span>

                      {product.stock <= 50 ? (
                        <StatusBadge status="low_stock" size="sm" />
                      ) : (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          متوفر للتوريد الفوري
                        </span>
                      )}
                    </div>

                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                      {product.name}
                    </h2>

                    <p
                      className="text-xs sm:text-sm font-bold text-teal-800 font-mono mt-1 leading-relaxed bg-teal-50/50 p-2 rounded-xl border border-teal-100 inline-block"
                      dir="ltr"
                    >
                      {product.scientificName}
                    </p>
                  </div>

                  {/* Complete Technical Matrix (Responsive, No Truncation) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 sm:p-4 bg-slate-50/90 rounded-2xl border border-slate-200 text-xs">
                    <div className="p-2 bg-white rounded-xl border border-slate-100 space-y-0.5">
                      <span className="text-slate-400 block text-[11px]">الشكل الصيدلاني:</span>
                      <span className="font-black text-slate-900 block leading-tight">
                        {product.form || 'غير محدد'}
                      </span>
                    </div>

                    <div className="p-2 bg-white rounded-xl border border-slate-100 space-y-0.5">
                      <span className="text-slate-400 block text-[11px]">العيار / التركيز:</span>
                      <span className="font-black text-slate-900 block font-mono">
                        {product.strength || 'غير محدد'}
                      </span>
                    </div>

                    <div className="p-2 bg-white rounded-xl border border-slate-100 space-y-0.5">
                      <span className="text-slate-400 block text-[11px]">سعة العبوة والتعبئة:</span>
                      <span className="font-bold text-slate-900 block leading-tight">
                        {product.packageSize || 'غير محدد'}
                      </span>
                    </div>

                    <div className="p-2 bg-white rounded-xl border border-slate-100 space-y-0.5">
                      <span className="text-slate-400 block text-[11px]">وحدة البيع بالجملة:</span>
                      <span className="font-bold text-slate-900 block">
                        {product.unit}
                      </span>
                    </div>

                    <div className="p-2 bg-white rounded-xl border border-slate-100 space-y-0.5">
                      <span className="text-slate-400 block text-[11px]">كود المادة (الأمين 10):</span>
                      <span className="font-mono font-bold text-teal-800 block">
                        {product.alAmeenCode || 'غير محدد'}
                      </span>
                    </div>

                    <div className="p-2 bg-white rounded-xl border border-slate-100 space-y-0.5">
                      <span className="text-slate-400 block text-[11px]">الباركود الدولي:</span>
                      <span className="font-mono text-slate-700 block">
                        {product.barcode || '—'}
                      </span>
                    </div>
                  </div>

                  {/* Wholesale Pricing & MOQ Highlight Box */}
                  {userRole === 'visitor' ? (
                    <div className="p-4 bg-slate-100 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-slate-500 block font-medium">
                          سعر الجملة للأصناف الدوائية
                        </span>
                        <span className="text-sm font-bold text-slate-700 flex items-center gap-1.5 mt-0.5">
                          <Lock className="w-4 h-4 text-slate-500" />
                          <span>محجوب لغير الصيدليات المعتمدة</span>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          setCurrentPage('login');
                        }}
                        className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        تسجيل الدخول للاطلاع والطلب
                      </button>
                    </div>
                  ) : (
                    <div className="p-4 bg-teal-50/80 rounded-2xl border-2 border-teal-200/90 space-y-3 shadow-2xs">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs text-teal-900 block font-bold">
                            سعر الجملة الرسمي للصيدليات:
                          </span>
                          <span className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
                            {formatCurrency(product.price)}
                          </span>
                        </div>
                        <div className="text-left">
                          <span className="text-slate-500 block text-xs">الحد الأدنى للطلب (MOQ):</span>
                          <span className="font-mono font-bold text-amber-900 bg-amber-100 px-3 py-1 rounded-xl text-xs inline-block mt-0.5">
                            {product.minOrderQuantity || 1} {product.unit}
                          </span>
                        </div>
                      </div>

                      {/* Margin summary preview */}
                      <div className="pt-2.5 border-t border-teal-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <TrendingUp className="w-4 h-4 text-emerald-600" />
                          <span className="text-slate-500">سعر مبيع العموم:</span>
                          <span className="font-mono font-bold text-slate-900 bg-white px-2.5 py-0.5 rounded-lg border border-teal-200">
                            {formatCurrency(publicUnit)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-300">
                          <span>ربح الصيدلي:</span>
                          <span className="font-mono">+{formatCurrency(unitProfit)}</span>
                          <span className="text-emerald-700">({marginPercentage.toFixed(1)}%)</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Ordering Controls (For Pharmacy) */}
                  {userRole === 'pharmacy' && (
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center border-2 border-slate-300 rounded-2xl overflow-hidden bg-white shadow-2xs">
                          <button
                            type="button"
                            onClick={() =>
                              setQuantity((q) => Math.max(product.minOrderQuantity || 1, q - 1))
                            }
                            disabled={quantity <= (product.minOrderQuantity || 1)}
                            className="w-11 h-12 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-30 cursor-pointer transition-colors"
                            title={`الحد الأدنى هو ${product.minOrderQuantity || 1}`}
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <input
                            type="number"
                            min={product.minOrderQuantity || 1}
                            max={product.stock}
                            value={quantity}
                            onChange={(e) => {
                              const val = parseInt(e.target.value, 10);
                              if (!isNaN(val)) setQuantity(val);
                            }}
                            onBlur={() => {
                              if (quantity < (product.minOrderQuantity || 1)) {
                                setQuantity(product.minOrderQuantity || 1);
                              }
                            }}
                            className="w-14 text-center text-base font-black text-slate-900 font-mono border-0 focus:outline-hidden"
                          />
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                            disabled={quantity >= product.stock}
                            className="w-11 h-12 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-30 cursor-pointer transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={handleAddToCart}
                          className={`flex-1 h-12 px-5 rounded-2xl text-sm font-black flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer ${
                            added
                              ? 'bg-emerald-600 text-white'
                              : 'bg-teal-700 hover:bg-teal-800 text-white'
                          }`}
                        >
                          {added ? (
                            <>
                              <Check className="w-4 h-4" />
                              <span>تمت الإضافة للسلة بنجاح ✓</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-4 h-4" />
                              <span>
                                إضافة إلى السلة ({formatCurrency(product.price * quantity)})
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Admin Quick Action in View Mode */}
                  {userRole === 'admin' && (
                    <div className="pt-2 flex items-center justify-between p-3.5 bg-indigo-50/80 border border-indigo-200 rounded-2xl text-xs text-indigo-950">
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span>بصفتك مدير المستودع، يمكنك تعديل أي نص أو سعر أو مواصفة مباشرة.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors shrink-0"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>تعديل المكتوب داخل البطاقة</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* EXPECTED PROFIT MARGIN & RETAIL CALCULATOR */}
              {userRole !== 'visitor' && (
                <div className="bg-gradient-to-br from-emerald-50/70 via-teal-50/40 to-slate-50 border-2 border-emerald-200/90 rounded-3xl p-4 sm:p-5 space-y-4 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-200/70 pb-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
                        <TrendingUp className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm sm:text-base font-black text-slate-900">
                            هامش الربح المتوقع للصيدلي (عند البيع للجمهور)
                          </h3>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            حساب فوري للربحية
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          تقدير العائد المالي الصافي ونسبة الربح المحققة عند مبيع العبوة للعموم
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-emerald-200 self-start sm:self-auto text-xs">
                      <button
                        type="button"
                        onClick={() => handleApplyPreset('standard')}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                          pricePreset === 'standard'
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        أدوية نظامية (+25%)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyPreset('cosmetic')}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                          pricePreset === 'cosmetic'
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        مكملات وتجميل (+30%)
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-2xs">
                      <span className="text-xs font-semibold text-slate-500 block">
                        سعر شراء الجملة:
                      </span>
                      <span className="text-base sm:text-lg font-black text-slate-900 font-mono block mt-1">
                        {formatCurrency(wholesaleUnit)}
                      </span>
                      <span className="text-[11px] text-slate-400">تكلفة العبوة على الصيدلية</span>
                    </div>

                    <div className="p-3.5 bg-white rounded-2xl border-2 border-teal-300 shadow-2xs">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-teal-900">سعر مبيع العموم:</span>
                        <span className="text-[10px] bg-teal-100 text-teal-800 font-bold px-1.5 py-0.5 rounded">
                          للجمهور
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1">
                        <input
                          type="number"
                          value={customPublicPrice}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value));
                            setCustomPublicPrice(val);
                            setPricePreset('custom');
                          }}
                          className="w-full text-base sm:text-lg font-black text-teal-950 font-mono bg-transparent border-b border-dashed border-teal-400 focus:border-teal-700 focus:outline-hidden p-0"
                        />
                      </div>
                      <span className="text-[11px] text-teal-700 block mt-0.5 font-medium">
                        ل.س (انقر لتعديل السعر)
                      </span>
                    </div>

                    <div className="p-3.5 bg-emerald-100/80 rounded-2xl border border-emerald-300 shadow-2xs">
                      <span className="text-xs font-bold text-emerald-950 block">
                        صافي ربح الصيدلية / علبة:
                      </span>
                      <span className="text-base sm:text-lg font-black text-emerald-800 font-mono block mt-1">
                        +{formatCurrency(unitProfit)}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-700">
                        ربح صيدلي صافي لكل عبوة
                      </span>
                    </div>

                    <div className="p-3.5 bg-white rounded-2xl border border-emerald-200 shadow-2xs">
                      <span className="text-xs font-bold text-slate-700 block">نسبة هامش الربح:</span>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-xl sm:text-2xl font-black text-emerald-700 font-mono">
                          %{marginPercentage.toFixed(1)}
                        </span>
                        <span className="text-[11px] text-slate-500 font-mono">
                          (+%{markupPercentage.toFixed(1)})
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">من سعر البيع للجمهور</span>
                    </div>
                  </div>

                  {/* Proportional Split Bar */}
                  <div className="space-y-1.5 bg-white/70 p-3 rounded-2xl border border-emerald-100">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-700 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block"></span>
                        تكلفة الشراء بالجملة:{' '}
                        {wholesaleUnit > 0 ? ((wholesaleUnit / publicUnit) * 100).toFixed(0) : 0}%
                      </span>
                      <span className="text-emerald-800 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block"></span>
                        هامش ربح الصيدلية: {marginPercentage.toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden flex" dir="ltr">
                      <div
                        className="bg-slate-400 transition-all duration-300"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, (wholesaleUnit / (publicUnit || 1)) * 100)
                          )}%`,
                        }}
                      ></div>
                      <div
                        className="bg-emerald-500 transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.max(0, marginPercentage))}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Batch Calculation */}
                  <div className="p-3.5 bg-white rounded-2xl border-2 border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <span className="font-black text-slate-900 text-sm block">
                        العائد المالي الإجمالي عند بيع كمية الطلبية الحالية ({quantity} {product.unit}):
                      </span>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                        <span>
                          إجمالي تكلفة الشراء:{' '}
                          <b className="font-mono text-slate-800">{formatCurrency(totalWholesale)}</b>
                        </span>
                        <span>•</span>
                        <span>
                          إجمالي مبيعات الجمهور:{' '}
                          <b className="font-mono text-slate-800">{formatCurrency(totalPublicRevenue)}</b>
                        </span>
                      </div>
                    </div>

                    <div className="bg-emerald-50 sm:text-left px-4 py-2 rounded-2xl border border-emerald-300 flex sm:flex-col items-center sm:items-end justify-between shrink-0">
                      <span className="text-xs font-bold text-emerald-900 sm:block">
                        إجمالي الربح الصافي المتوقع:
                      </span>
                      <span className="text-lg sm:text-xl font-black text-emerald-800 font-mono">
                        +{formatCurrency(totalProjectedProfit)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Description & Storage Section with Visibility Rules & Admin Toggles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(isFieldVisible('description') || canManage) && (
                  <div className={`p-4 rounded-2xl border transition-all ${
                    isFieldVisible('description')
                      ? 'bg-slate-50 border-slate-200'
                      : 'bg-amber-50/70 border-dashed border-amber-300'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                        <Info className="w-4 h-4 text-teal-600" />
                        <span>الوصف الصيدلاني والاستطباب العام</span>
                      </h4>
                      {canManage && (
                        <div className="flex items-center gap-1.5">
                          {!isFieldVisible('description') && (
                            <span className="text-[10px] bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded-md font-bold">
                              ملغى العرض
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleToggleFieldVisibility('description', 'الوصف والاستطباب')}
                            className="p-1 rounded-lg hover:bg-slate-200/80 text-slate-600 hover:text-teal-700 transition-colors cursor-pointer"
                            title={isFieldVisible('description') ? 'إلغاء عرض الوصف للصيدليات' : 'إعادة عرض الوصف'}
                          >
                            {isFieldVisible('description') ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-amber-700" />}
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">
                      {product.description || 'لا يوجد وصف مدخل حالياً.'}
                    </p>
                  </div>
                )}

                {(isFieldVisible('storage') || canManage) && (
                  <div className={`p-4 rounded-2xl border transition-all ${
                    isFieldVisible('storage')
                      ? 'bg-slate-50 border-slate-200'
                      : 'bg-amber-50/70 border-dashed border-amber-300'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                        <ThermometerSnowflake className="w-4 h-4 text-cyan-600" />
                        <span>شروط الحفظ والتخزين والمستودع</span>
                      </h4>
                      {canManage && (
                        <div className="flex items-center gap-1.5">
                          {!isFieldVisible('storage') && (
                            <span className="text-[10px] bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded-md font-bold">
                              ملغى العرض
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleToggleFieldVisibility('storage', 'شروط التخزين')}
                            className="p-1 rounded-lg hover:bg-slate-200/80 text-slate-600 hover:text-teal-700 transition-colors cursor-pointer"
                            title={isFieldVisible('storage') ? 'إلغاء عرض التخزين للصيدليات' : 'إعادة عرض التخزين'}
                          >
                            {isFieldVisible('storage') ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-amber-700" />}
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">
                      {product.storage || 'يحفظ في درجة حرارة الغرفة (دون 25 مئوية).'}
                    </p>

                    <div className="mt-2.5 pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 font-mono">
                      {(isFieldVisible('barcode') || canManage) && (
                        <span className="flex items-center gap-1">
                          <span>الباركود: {product.barcode}</span>
                          {!isFieldVisible('barcode') && (
                            <span className="text-[9px] bg-amber-100 text-amber-800 px-1 rounded font-sans">مخفي</span>
                          )}
                        </span>
                      )}
                      {(isFieldVisible('alAmeenCode') || canManage) && (
                        <span className="flex items-center gap-1">
                          <span>كود الأمين: {product.alAmeenCode}</span>
                          {!isFieldVisible('alAmeenCode') && (
                            <span className="text-[9px] bg-amber-100 text-amber-800 px-1 rounded font-sans">ملغى العرض</span>
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Regulatory Notice */}
              <div className="p-3 bg-slate-100/80 rounded-2xl border border-slate-200 text-[11px] text-slate-500 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <p>
                  <b>إشعار تنظيمي رسمي:</b> بطاقة المواصفات هذه مخصصة لأغراض التوريد التجاري بالجملة بين مستودع نيوماكس للأدوية والصيدليات والمشافي المرخصة، وجميع الأسعار والمواصفات متوافقة مع لوائح نقابة صيادلة سورية ووزارة الصحة.
                </p>
              </div>

              {/* Related Products in Same Category */}
              {relatedProducts.length > 0 && (
                <div className="pt-2">
                  <h4 className="text-xs font-black text-slate-900 mb-3 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-teal-700" />
                    <span>أصناف دوائية بديلة أو ذات صلة في قسم ({product.category})</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {relatedProducts.map((rel) => (
                      <div
                        key={rel.id}
                        onClick={() => setSelectedProduct(rel)}
                        className="p-3 rounded-2xl border border-slate-200 hover:border-teal-400 bg-white hover:bg-teal-50/40 transition-all cursor-pointer flex flex-col justify-between shadow-2xs"
                      >
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold block">
                            {rel.manufacturer}
                          </span>
                          <h5 className="text-xs font-bold text-slate-900 line-clamp-1">{rel.name}</h5>
                          <p className="text-[11px] text-slate-500 font-mono truncate" dir="ltr">
                            {rel.scientificName}
                          </p>
                        </div>
                        <div className="mt-2.5 pt-1.5 border-t border-slate-100 flex items-center justify-between text-xs">
                          <span className="font-mono font-bold text-slate-900">
                            {formatCurrency(rel.price)}
                          </span>
                          <span className="text-[10px] text-teal-700 font-bold">عرض البطاقة ←</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
