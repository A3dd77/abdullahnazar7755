import React, { useState, useMemo } from 'react';
import {
  Search,
  Zap,
  ShoppingBag,
  Plus,
  Minus,
  Check,
  AlertCircle,
  Sparkles,
  Filter,
  Pill,
  LayoutGrid,
  Table as TableIcon,
  CheckCircle2,
  Package,
  Layers,
  Building2,
  X,
  CreditCard,
  ShoppingCart,
  ArrowRight,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';

export const QuickOrderPage: React.FC = () => {
  const {
    products,
    cart,
    addToCart,
    batchAddToCart,
    formatCurrency,
    setIsCartDrawerOpen,
    currentPharmacy,
    userRole,
    setCurrentPage,
    openProductSpecModal,
    showToast,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [selectedOnly, setSelectedOnly] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  // Filtered products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      const term = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.scientificName.toLowerCase().includes(term) ||
        product.manufacturer.toLowerCase().includes(term) ||
        (product.alAmeenCode || '').toLowerCase().includes(term) ||
        product.barcode.includes(term);

      const matchesStock = !inStockOnly || product.stock > 0;
      const qty = quantities[product.id] || 0;
      const matchesSelected = !selectedOnly || qty > 0;

      return matchesCategory && matchesSearch && matchesStock && matchesSelected;
    });
  }, [products, selectedCategory, searchTerm, inStockOnly, selectedOnly, quantities]);

  const handleQuantityChange = (productId: string, val: number, maxStock: number) => {
    const clamped = Math.max(0, Math.min(maxStock, val));
    setQuantities((prev) => ({
      ...prev,
      [productId]: clamped,
    }));
  };

  // Quick preset helper (sets quantity directly)
  const handleSetPresetQty = (product: Product, qtyToAdd: number) => {
    const current = quantities[product.id] || 0;
    const nextVal = Math.min(product.stock, current + qtyToAdd);
    setQuantities((prev) => ({
      ...prev,
      [product.id]: nextVal,
    }));
  };

  // Quick one-tap set to MOQ
  const handleSetToMoq = (product: Product) => {
    const moq = product.minOrderQuantity || 1;
    const target = Math.min(product.stock, moq);
    setQuantities((prev) => ({
      ...prev,
      [product.id]: target,
    }));
    showToast(`تم تحديد الحد الأدنى (${target} ${product.unit}) للصنف "${product.name}"`, 'info');
  };

  // Instant single-item add to cart with visual confirmation
  const handleInstantSingleAdd = (product: Product) => {
    const qty = quantities[product.id] || product.minOrderQuantity || 1;
    addToCart(product, qty);
    setRecentlyAddedId(product.id);
    setTimeout(() => {
      setRecentlyAddedId(null);
    }, 1800);
  };

  // Calculate selected items for batch ordering
  const selectedItems = useMemo(() => {
    return (Object.entries(quantities) as [string, number][])
      .filter(([_, qty]) => Number(qty) > 0)
      .map(([id, qty]) => {
        const prod = products.find((p) => p.id === id);
        return { product: prod!, quantity: Number(qty) };
      })
      .filter((item) => item.product !== undefined);
  }, [quantities, products]);

  const totalSelectedCount = selectedItems.reduce((acc, i) => acc + i.quantity, 0);
  const totalSelectedAmount = selectedItems.reduce(
    (acc, i) => acc + (i.product.discountPrice != null && i.product.discountPrice > 0 && i.product.discountPrice < i.product.price ? i.product.discountPrice : i.product.price) * i.quantity,
    0
  );

  const handleAddAllToCart = () => {
    if (selectedItems.length === 0) return;
    batchAddToCart(selectedItems);
    setQuantities({});
    setCurrentPage('/store/cart');
  };

  const handleClearAllSelections = () => {
    setQuantities({});
    showToast('تم إلغاء تحديد الكميات بنجاح', 'info');
  };

  const categories = [
    { id: 'all', label: 'كافة الأقسام' },
    { id: 'antibiotics', label: 'مضادات حيوية' },
    { id: 'analgesics', label: 'مسكنات وخافضات' },
    { id: 'cardiovascular', label: 'أدوية القلب والضغط' },
    { id: 'diabetes', label: 'السكري والغدد' },
    { id: 'vitamins', label: 'فيتامينات ومكملات' },
    { id: 'dermatology', label: 'جلدية وتجميل' },
    { id: 'medical-supplies', label: 'مستلزمات طبية' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-4 sm:space-y-6 pb-28 md:pb-20" dir="rtl">
      {/* Header Banner - Nahdi/Newmax B2B Aesthetic */}
      <div className="bg-gradient-to-r from-slate-950 via-[#003b6d] to-[#0072CE] rounded-2xl sm:rounded-3xl p-4 sm:p-7 text-white shadow-lg border border-cyan-500/20 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-400/20 text-cyan-200 text-xs font-bold border border-cyan-400/30">
              <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              <span>نظام التوريد السريع B2B للصيدليات المعتمدة</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-white">
              طلب توريد سريع بلمسة واحدة
            </h1>
            <p className="text-xs sm:text-sm text-cyan-100/90 leading-relaxed">
              اختر كميات العبوات المطلوبة مباشرة بدون الحاجة للتنقل أو تحريك الشاشة، مع أزرار سريعة للحد الأدنى (MOQ) وإضافة فورية للسلة.
            </p>
          </div>

          {currentPharmacy && (
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/15 text-xs space-y-1 shrink-0">
              <div className="flex items-center justify-between gap-4">
                <span className="text-cyan-200 font-bold block text-[11px]">الصيدلية المعتمدة:</span>
                <span className="font-mono text-cyan-100 bg-white/10 px-2 py-0.5 rounded text-[10px]">
                  {currentPharmacy.customerId}
                </span>
              </div>
              <div className="text-sm font-black text-white">{currentPharmacy.name}</div>
              <div className="text-cyan-100/80 text-[11px] pt-1 border-t border-white/10 flex items-center justify-between">
                <span>سقف الائتمان المتاح:</span>
                <span className="font-mono font-bold text-white">
                  {formatCurrency(currentPharmacy.creditLimit)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Control Bar: Search & Smart Filter Toolbar */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search Field */}
          <div className="relative w-full md:max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث بالاسم، المادة الفعالة، المعمل، أو كود الأمين..."
              className="w-full pl-8 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0072CE]/20 focus:border-[#0072CE] transition-all placeholder:text-slate-400"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                title="مسح البحث"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Filters & Layout Switcher */}
          <div className="flex items-center justify-between w-full md:w-auto gap-2 text-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {/* In-Stock Filter */}
              <button
                type="button"
                onClick={() => setInStockOnly(!inStockOnly)}
                className={`px-3 py-2 rounded-xl font-bold transition-all text-xs flex items-center gap-1.5 shrink-0 border cursor-pointer ${
                  inStockOnly
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <CheckCircle2 className={`w-3.5 h-3.5 ${inStockOnly ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span>المتوفر فقط بالمستودع</span>
              </button>

              {/* Selected-Only Filter */}
              {selectedItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedOnly(!selectedOnly)}
                  className={`px-3 py-2 rounded-xl font-bold transition-all text-xs flex items-center gap-1.5 shrink-0 border cursor-pointer ${
                    selectedOnly
                      ? 'bg-cyan-50 border-cyan-300 text-cyan-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-cyan-700" />
                  <span>المحددة للطلب ({selectedItems.length})</span>
                </button>
              )}
            </div>

            {/* Desktop View Switcher (Cards vs Table) */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                  viewMode === 'cards'
                    ? 'bg-white text-[#0072CE] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="عرض البطاقات السريعة (المناسب للهواتف)"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>البطاقات</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                  viewMode === 'table'
                    ? 'bg-white text-[#0072CE] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="عرض الجدول المكتبي"
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>الجدول</span>
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Category Filter Ribbon */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none pt-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer border ${
                selectedCategory === cat.id
                  ? 'bg-[#0072CE] border-[#005696] text-white shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Header Count */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <div>
          يتم عرض <span className="font-bold text-slate-800 font-mono">{filteredProducts.length}</span> صنف دوائي
          {selectedCategory !== 'all' && (
            <span> في قسم "{categories.find((c) => c.id === selectedCategory)?.label}"</span>
          )}
        </div>
        {selectedItems.length > 0 && (
          <div className="text-[#0072CE] font-bold">
            تم تحديد {selectedItems.length} صنف ({totalSelectedCount} عبوة)
          </div>
        )}
      </div>

      {/* =========================================================================
          VIEW MODE 1: MOBILE & MODERN CARD VIEW (ZERO HORIZONTAL SCROLL)
          Default on mobile & available on desktop
         ========================================================================= */}
      {(viewMode === 'cards' || window.innerWidth < 768) && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filteredProducts.length === 0 ? (
            <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Pill className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">لا توجد أصناف مطابقة للبحث الحالي</h3>
              <p className="text-xs text-slate-500">
                يرجى تجربة البحث باسم آخر أو إزالة التصفية
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('all');
                  setInStockOnly(false);
                  setSelectedOnly(false);
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
              >
                إعادة ضبط عوامل التصفية
              </button>
            </div>
          ) : (
            filteredProducts.map((product) => {
              const qty = quantities[product.id] || 0;
              const isOutOfStock = product.stock <= 0;
              const isLimitedStock = product.stock > 0 && product.stock <= 50;
              const lineSubtotal = product.price * qty;
              const moq = product.minOrderQuantity || 1;
              const isJustAdded = recentlyAddedId === product.id;

              return (
                <div
                  key={product.id}
                  className={`bg-white rounded-2xl border transition-all shadow-xs p-3.5 sm:p-4 space-y-3 relative flex flex-col justify-between ${
                    qty > 0
                      ? 'border-[#0072CE] ring-2 ring-[#0072CE]/10 bg-cyan-50/20'
                      : isOutOfStock
                      ? 'border-slate-200 opacity-70 bg-slate-50/50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Top Medicine Information */}
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-3">
                      {/* Thumbnail Image */}
                      <div className="relative shrink-0">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-14 h-14 rounded-xl object-cover border border-slate-200 bg-slate-50"
                          referrerPolicy="no-referrer"
                        />
                        {isOutOfStock && (
                          <span className="absolute inset-0 bg-slate-950/60 rounded-xl flex items-center justify-center text-[9px] font-bold text-white">
                            نفد
                          </span>
                        )}
                      </div>

                      {/* Main Titles */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md truncate max-w-[120px]">
                            {product.manufacturer}
                          </span>
                          <span className="font-mono text-[10px] font-bold text-cyan-900 bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded-md">
                            {product.alAmeenCode}
                          </span>
                        </div>

                        <h3 className="font-black text-slate-900 text-sm leading-snug mt-1 line-clamp-2">
                          {product.name}
                        </h3>

                        <p className="text-[11px] text-cyan-800 font-mono truncate" dir="ltr">
                          {product.scientificName}
                        </p>

                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {product.form} • {product.strength} ({product.packageSize})
                        </p>
                      </div>
                    </div>

                    {/* Price & Stock Strip */}
                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block">سعر الجملة للصيدلية:</span>
                        <div className="font-mono font-black text-sm text-slate-900">
                          {product.discountPrice != null && product.discountPrice > 0 && product.discountPrice < product.price ? <><span className="text-red-600 line-through text-xs ml-1">{formatCurrency(product.price)}</span><span className="text-emerald-700">{formatCurrency(product.discountPrice)}</span></> : formatCurrency(product.price)}
                          <span className="text-[10px] font-normal text-slate-500 mr-1">/ {product.unit}</span>
                        </div>
                      </div>

                      <div className="text-left">
                        <span className="text-[10px] text-slate-400 block">المخزون المتاح:</span>
                        {isOutOfStock ? (
                          <span className="inline-block text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md font-mono">
                            نفد بالمستودع
                          </span>
                        ) : isLimitedStock ? (
                          <span className="inline-block text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md font-mono">
                            محدود ({product.stock} {product.unit})
                          </span>
                        ) : (
                          <span className="inline-block text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-mono">
                            متوفر ({product.stock} {product.unit})
                          </span>
                        )}
                      </div>
                    </div>

                    {/* MOQ info */}
                    <div className="flex items-center justify-between text-[11px] text-slate-500 px-0.5">
                      <span>الحد الأدنى للطلبية (MOQ):</span>
                      <span className="font-mono font-bold text-amber-900">
                        {moq} {product.unit}
                      </span>
                    </div>
                  </div>

                  {/* Procurement Action Controls (Instant, Stepper, Presets) */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    {isOutOfStock ? (
                      <div className="p-2.5 text-center bg-slate-100 rounded-xl text-slate-400 text-xs font-semibold">
                        هذا الصنف غير متوفر حالياً في مستودع التوريد
                      </div>
                    ) : (
                      <>
                        {/* If Quantity is 0: Show Quick Start Button + Presets */}
                        {qty === 0 ? (
                          <div className="space-y-2">
                            {/* Primary One-Tap Button */}
                            <button
                              type="button"
                              onClick={() => handleSetToMoq(product)}
                              className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 text-[#0072CE] font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs"
                            >
                              <Plus className="w-4 h-4" />
                              <span>طلب فوري بالحد الأدنى ({moq} {product.unit})</span>
                            </button>

                            {/* Quick Increment Chips */}
                            <div className="flex items-center gap-1.5 justify-between">
                              <span className="text-[10px] text-slate-400">كميات سريعة:</span>
                              <div className="flex items-center gap-1">
                                {[moq, moq + 5, moq + 10, moq * 2].filter((v, i, a) => a.indexOf(v) === i && v <= product.stock).map((preset) => (
                                  <button
                                    key={preset}
                                    type="button"
                                    onClick={() => handleQuantityChange(product.id, preset, product.stock)}
                                    className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-mono font-bold transition-colors cursor-pointer"
                                  >
                                    +{preset}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        ) : (
                          /* If Quantity > 0: Show Full Interactive Stepper + Total + Instant Add */
                          <div className="space-y-2.5 bg-white p-2.5 rounded-xl border border-cyan-300">
                            <div className="flex items-center justify-between gap-2">
                              {/* Large 44px Stepper */}
                              <div className="inline-flex items-center border border-slate-300 rounded-xl bg-white shadow-2xs overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() => handleQuantityChange(product.id, qty - 1, product.stock)}
                                  className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors cursor-pointer"
                                  title="إنقاص الكمية"
                                >
                                  <Minus className="w-4 h-4" />
                                </button>
                                <input
                                  type="number"
                                  min="0"
                                  max={product.stock}
                                  value={qty}
                                  onChange={(e) =>
                                    handleQuantityChange(
                                      product.id,
                                      parseInt(e.target.value) || 0,
                                      product.stock
                                    )
                                  }
                                  className="w-16 text-center font-mono font-black text-sm text-slate-900 border-x border-slate-200 focus:outline-none focus:bg-cyan-50/50 py-1"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleQuantityChange(product.id, qty + 1, product.stock)}
                                  disabled={qty >= product.stock}
                                  className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-100 active:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                  title="زيادة الكمية"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Subtotal Display */}
                              <div className="text-left">
                                <span className="text-[10px] text-slate-400 block">إجمالي الصنف:</span>
                                <div className="font-mono font-black text-sm text-cyan-900">
                                  {formatCurrency(lineSubtotal)}
                                </div>
                              </div>
                            </div>

                            {/* Action Buttons: Instant Add to Cart + Reset */}
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleInstantSingleAdd(product)}
                                className={`flex-1 min-h-[40px] py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
                                  isJustAdded
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-[#0072CE] hover:bg-[#005696] text-white'
                                }`}
                              >
                                {isJustAdded ? (
                                  <>
                                    <Check className="w-4 h-4" />
                                    <span>تمت الإضافة للسلة ✓</span>
                                  </>
                                ) : (
                                  <>
                                    <ShoppingCart className="w-3.5 h-3.5" />
                                    <span>إضافة للسلة الآن ({qty})</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleQuantityChange(product.id, 0, product.stock)}
                                className="px-2.5 py-2 min-h-[40px] rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-500 hover:text-rose-600 text-xs font-semibold transition-colors cursor-pointer"
                                title="إلغاء التحديد"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {/* View Specifications Modal Button */}
                    <button
                      type="button"
                      onClick={() => openProductSpecModal(product, false)}
                      className="w-full text-center text-[11px] text-slate-500 hover:text-[#0072CE] font-medium py-1 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5" />
                      <span>معاينة بطاقة مواصفات الصنف بالجملة</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* =========================================================================
          VIEW MODE 2: DESKTOP TABLE VIEW (Optional for larger screens)
         ========================================================================= */}
      {viewMode === 'table' && (
        <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                <tr>
                  <th className="p-3.5">الصنف والمادة الفعالة</th>
                  <th className="p-3.5">المعمل والعيار والتعبئة</th>
                  <th className="p-3.5">كود الأمين</th>
                  <th className="p-3.5">سعر الجملة</th>
                  <th className="p-3.5">الرصيد المتاح</th>
                  <th className="p-3.5 text-center">كمية الطلب</th>
                  <th className="p-3.5 text-left">المجموع</th>
                  <th className="p-3.5 text-center">إجراء فوري</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => {
                  const qty = quantities[product.id] || 0;
                  const isOutOfStock = product.stock <= 0;
                  const lineSubtotal = product.price * qty;
                  const moq = product.minOrderQuantity || 1;

                  return (
                    <tr
                      key={product.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        qty > 0 ? 'bg-cyan-50/30' : ''
                      }`}
                    >
                      <td className="p-3.5">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-50"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <button
                              type="button"
                              onClick={() => openProductSpecModal(product, false)}
                              className="font-bold text-slate-900 text-xs hover:text-[#0072CE] text-right block"
                            >
                              {product.name}
                            </button>
                            <div className="text-[10px] text-cyan-800 font-mono" dir="ltr">
                              {product.scientificName}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5 text-slate-600">
                        <div className="font-semibold text-slate-800">{product.manufacturer}</div>
                        <div className="text-[10px] text-slate-400">
                          {product.form} • {product.strength} ({product.packageSize})
                        </div>
                      </td>

                      <td className="p-3.5 font-mono text-[11px] font-bold text-cyan-900">
                        {product.alAmeenCode}
                      </td>

                      <td className="p-3.5 font-mono font-black text-slate-900">
                        {formatCurrency(product.price)}
                        <div className="text-[10px] font-normal text-slate-400">لكل {product.unit}</div>
                      </td>

                      <td className="p-3.5">
                        {isOutOfStock ? (
                          <span className="text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded text-[10px]">
                            نفد
                          </span>
                        ) : (
                          <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded text-[10px] font-mono">
                            {product.stock} {product.unit}
                          </span>
                        )}
                      </td>

                      <td className="p-3.5 text-center">
                        {isOutOfStock ? (
                          <span className="text-slate-400 text-xs italic">غير متوفر</span>
                        ) : (
                          <div className="inline-flex items-center border border-slate-300 rounded-xl bg-white shadow-2xs overflow-hidden">
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(product.id, qty - 1, product.stock)}
                              disabled={qty === 0}
                              className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <input
                              type="number"
                              min="0"
                              max={product.stock}
                              value={qty === 0 ? '' : qty}
                              placeholder={String(moq)}
                              onChange={(e) =>
                                handleQuantityChange(
                                  product.id,
                                  parseInt(e.target.value) || 0,
                                  product.stock
                                )
                              }
                              className="w-12 text-center font-mono font-bold text-xs text-slate-900 border-x border-slate-200 focus:outline-none py-1"
                            />
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(product.id, qty + 1, product.stock)}
                              disabled={qty >= product.stock}
                              className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </td>

                      <td className="p-3.5 text-left font-mono font-black text-slate-900">
                        {qty > 0 ? formatCurrency(lineSubtotal) : '—'}
                      </td>

                      <td className="p-3.5 text-center">
                        {!isOutOfStock && (
                          <button
                            type="button"
                            onClick={() => handleInstantSingleAdd(product)}
                            className="px-2.5 py-1.5 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-[#0072CE] border border-cyan-200 font-bold text-[11px] transition-colors cursor-pointer"
                            title="إضافة فورية للسلة"
                          >
                            + إضافة فورية
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          STICKY SMART PROCUREMENT DOCK (Appears when items are selected)
          Positioned above bottom nav on mobile
         ========================================================================= */}
      {selectedItems.length > 0 && (
        <div className="fixed bottom-16 md:bottom-6 left-3 right-3 sm:left-6 sm:right-6 lg:left-8 lg:right-8 max-w-5xl mx-auto z-30 bg-slate-950/95 backdrop-blur-md text-white rounded-2xl p-3.5 sm:p-4 shadow-2xl border border-cyan-500/40 flex flex-col sm:flex-row items-center justify-between gap-3 animate-in slide-in-from-bottom-3">
          <div className="flex items-center gap-3 text-xs w-full sm:w-auto">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center border border-cyan-400/30 shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="font-bold text-white text-xs sm:text-sm">
                تم تجهيز <span className="text-cyan-300 font-mono font-black">{selectedItems.length}</span> أصناف دوائية (
                <span className="font-mono font-black text-white">{totalSelectedCount}</span> عبوة)
              </div>
              <div className="text-cyan-200/80 text-[11px]">
                إجمالي القيمة التقديرية للجملة:{' '}
                <span className="text-white font-mono font-black text-sm sm:text-base">
                  {formatCurrency(totalSelectedAmount)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleClearAllSelections}
              className="px-3 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition-colors cursor-pointer shrink-0"
            >
              مسح
            </button>
            <button
              type="button"
              onClick={handleAddAllToCart}
              className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-[#0072CE] hover:bg-[#005696] text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-lg shadow-cyan-950/50 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>إضافة الكل إلى السلة ({selectedItems.length} صنف) ←</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

