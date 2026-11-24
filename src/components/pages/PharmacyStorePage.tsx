import React, { useState, useMemo, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  Sparkles,
  Zap,
  ArrowLeft,
  Package,
  Layers,
  Building2,
  CheckCircle2,
  Clock,
  ShieldCheck,
  RefreshCw,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Phone,
  Tag,
  LayoutGrid,
  Columns,
  Flame,
  Truck,
  FileSpreadsheet,
} from 'lucide-react';
import { ProductCard } from '../ProductCard';
import { Product } from '../../types';

export const PharmacyStorePage: React.FC = () => {
  const {
    currentPharmacy,
    products,
    orders,
    formatCurrency,
    setCurrentPage,
    reorderOrder,
    openOrderDetails,
  } = useApp();

  const [storeSearch, setStoreSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>('all');
  const promoTouchStartX = useRef<number | null>(null);
  const handlePromoTouchStart = (event: React.TouchEvent<HTMLDivElement>) => { promoTouchStartX.current = event.changedTouches[0]?.clientX ?? null; };
  const handlePromoTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => { const startX = promoTouchStartX.current; promoTouchStartX.current = null; if (startX === null) return; const deltaX = event.changedTouches[0].clientX - startX; if (Math.abs(deltaX) < 40) return; setCurrentPromoIndex((current) => deltaX < 0 ? (current + 1) % promoBanners.length : (current - 1 + promoBanners.length) % promoBanners.length); };
  const [bonusViewMode, setBonusViewMode] = useState<'banner' | 'grid'>('banner');
  const [featuredViewMode, setFeaturedViewMode] = useState<'banner' | 'grid'>('banner');
  const [currentPromoIndex, setCurrentPromoIndex] = useState(0);

  // Promo Banners inspired by Nahdi Online
  const promoBanners = [
    {
      id: 1,
      badge: 'عرض التوريد الأسبوعي الحصري',
      title: 'بونص المعامل الدوائية المباشر (10+2 و 5+1)',
      description: 'استفد من بونص فوري على أكثر من 30 صنفاً أساسياً من معامل أوغمنتين، كلافوران، والمسكنات.',
      bgGradient: 'from-[#004e8c] via-[#0072CE] to-teal-700',
      actionText: 'استعراض عروض البونص',
      tag: 'خصم وبونص يصل لـ 20%',
      icon: Zap,
    },
    {
      id: 2,
      badge: 'لوجستيات التوريد الطبي المعتمد',
      title: 'شحن مبرد ومعتمد طبياً خلال 120 دقيقة',
      description: 'سيارات مجهزة بأنظمة تبريد ومراقبة حرارية تضمن سلامة سلاسل الإمداد حتى باب صيدليتك.',
      bgGradient: 'from-teal-800 via-teal-700 to-cyan-700',
      actionText: 'اطلب طلبيتك الآن',
      tag: 'توصيل مجاني للطلبيات فوق 500,000 ل.س',
      icon: Truck,
    },
    {
      id: 3,
      badge: 'التكامل المحاسبي الذكي',
      title: 'فواتير نظامية معتمدة ومطابقة فورية للأرصدة',
      description: 'تتبع سقفك الائتماني، وسدد بفترات سماح مريحة تصل إلى 30 يوماً مع كشوف حساب تفصيلية.',
      bgGradient: 'from-slate-900 via-indigo-950 to-[#004e8c]',
      actionText: 'كشف حساب الصيدلية',
      tag: 'تحديث آلي مباشر',
      icon: ShieldCheck,
    },
  ];

  // Product data can contain optional fields (especially for older/imported items).
  // Normalize values before string operations so typing in search never crashes the page.
  const asSearchText = (value: unknown): string =>
    String(value ?? '').trim().toLocaleLowerCase();

  const liveCategories = useMemo(
    () => Array.from(new Set(products.map((p) => String(p?.category ?? '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'ar')),
    [products]
  );
  const liveManufacturers = useMemo(
    () => Array.from(new Set(products.map((p) => String(p?.manufacturer ?? p?.brand ?? '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'ar')),
    [products]
  );

  // Filtered products for store search. Missing scientific names, codes, or
  // manufacturer values are treated as empty strings instead of throwing.
  const filteredProducts = useMemo(() => {
    let result = products.filter(Boolean);
    if (selectedCategory !== 'all') {
      result = result.filter((p) => String(p.category ?? '').trim() === selectedCategory);
    }
    if (selectedManufacturer !== 'all') {
      result = result.filter((p) => String(p.manufacturer ?? p.brand ?? '').trim() === selectedManufacturer);
    }
    const q = asSearchText(storeSearch);
    if (q) {
      result = result.filter((p) =>
        [
          p.name,
          p.scientificName,
          p.alAmeenCode,
          p.manufacturer,
          p.brand,
          p.category,
        ].some((value) => asSearchText(value).includes(q))
      );
    }
    return result;
  }, [products, selectedCategory, selectedManufacturer, storeSearch]);

  // Curated lists
  const bonusProducts = useMemo(
    () => products.filter((p) => (p as any).hasOffer || p.minOrderQuantity >= 10).slice(0, 10),
    [products]
  );
  const featuredMedicines = useMemo(() => { const featured = products.filter((p) => p.isFeatured); return (featured.length ? featured : products).slice(0, 10); }, [products]);
  const homepageProducts = useMemo(() => products.slice(0, 8), [products]);
  const inStockFastDelivery = useMemo(
    () => products.filter((p) => p.stock > 150).slice(0, 10),
    [products]
  );

  // Pharmacy recent orders
  const myRecentOrders = useMemo(() => {
    if (!currentPharmacy) return [];
    return orders
      .filter((o) => o.pharmacyId === currentPharmacy.id || o.customerId === currentPharmacy.customerId)
      .slice(0, 3);
  }, [orders, currentPharmacy]);

  return (
    <div className="w-full min-w-0 max-w-7xl mx-auto overflow-x-clip px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6 sm:space-y-8" dir="rtl">
      {/* 1. TOP WELCOME & FINANCIAL SUMMARY CARD */}
      <div className="bg-gradient-to-r from-slate-950 via-[#004e8c] to-[#0072CE] text-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-lg border border-cyan-500/30">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-1 sm:space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-400/20 text-cyan-200 text-[10px] sm:text-xs font-bold font-mono border border-cyan-400/30">
                بوابة الصيدليات المعتمدة
              </span>
              <span className="text-cyan-100/90 text-xs font-mono">
                كود: {currentPharmacy?.customerId}
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black">
              أهلاً بك، {currentPharmacy?.name}
            </h1>
            <p className="text-cyan-100/80 text-xs sm:text-sm">
              الصيدلي المسؤول: <strong className="text-white">{currentPharmacy?.pharmacistName}</strong> • ترخيص: {currentPharmacy?.licenseNumber}
            </p>
          </div>

          {/* Financial stats pill */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 bg-white/10 backdrop-blur-md p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-white/15 text-xs">
            <div>
              <span className="text-[10px] text-cyan-200 block">السقف الائتماني</span>
              <span className="text-xs sm:text-base font-black font-mono text-emerald-300">
                {currentPharmacy ? formatCurrency(currentPharmacy.creditLimit) : '—'}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-cyan-200 block">الرصيد القائم</span>
              <span className="text-xs sm:text-base font-black font-mono text-amber-300">
                {currentPharmacy ? formatCurrency(currentPharmacy.currentBalance) : '—'}
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1 border-t sm:border-t-0 sm:border-r border-white/15 pt-2 sm:pt-0 sm:pr-3 flex items-center justify-between sm:block">
              <span className="text-[10px] text-cyan-200 block">سجل الطلبيات</span>
              <button
                type="button"
                onClick={() => setCurrentPage('/store/orders')}
                className="text-[11px] sm:text-xs font-bold text-white hover:text-cyan-200 underline cursor-pointer mt-0.5"
              >
                طلباتك ({myRecentOrders.length}) ←
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. NAHDI-INSPIRED PROMOTIONAL HERO BANNER CAROUSEL */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl shadow-md border border-slate-200 touch-pan-y" onTouchStart={handlePromoTouchStart} onTouchEnd={handlePromoTouchEnd}>
        {promoBanners.map((banner, idx) => {
          if (idx !== currentPromoIndex) return null;
          const IconComponent = banner.icon;
          return (
            <div
              key={banner.id}
              className={`bg-gradient-to-r ${banner.bgGradient} text-white p-5 sm:p-8 transition-none`}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-bold border border-white/20">
                    <IconComponent className="w-3.5 h-3.5 text-amber-300" />
                    <span>{banner.badge}</span>
                    <span className="text-amber-200 font-mono mr-1">• {banner.tag}</span>
                  </div>
                  <h2 className="text-lg sm:text-2xl font-black leading-tight">
                    {banner.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                    {banner.description}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrentPage('/store/products')}
                      className="px-4 py-2 rounded-xl bg-white text-slate-900 font-bold text-xs hover:bg-slate-100 transition-colors shadow-sm cursor-pointer"
                    >
                      {banner.actionText} ←
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentPage('/store/quick-order')}
                      className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs border border-white/20 transition-colors cursor-pointer"
                    >
                      طلب سريع بالجداول
                    </button>
                  </div>
                </div>

                <span className="text-[10px] text-white/75 font-semibold self-end sm:self-center">{currentPromoIndex + 1} / {promoBanners.length} · اسحب للتنقل</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. NAHDI-INSPIRED SEARCH & QUICK ACTION CHIPS */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="relative max-w-3xl mx-auto">
          <input
            type="text"
            value={storeSearch}
            onChange={(e) => setStoreSearch(e.target.value)}
            placeholder="ابحث بالاسم التجاري، العلمي، الشركة المصنعة، أو رمز الصنف..."
            className="w-full pl-11 pr-4 py-3 text-xs sm:text-sm rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-300 focus:bg-white focus:border-teal-600 focus:ring-4 focus:ring-teal-500/15 transition-all outline-hidden"
          />
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            <Search className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        {/* Quick Action Pills inspired by Nahdi */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
          <button
            type="button"
            onClick={() => setCurrentPage('/store/quick-order')}
            className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold border border-teal-200/80 shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>طلب جدول سريع</span>
          </button>
          <button
            type="button"
            onClick={() => setCurrentPage('/store/products')}
            className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold border border-amber-200/80 shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Flame className="w-3.5 h-3.5 text-amber-600" />
            <span>عروض البونص 10+2</span>
          </button>
          <button
            type="button"
            onClick={() => setCurrentPage('/store/orders')}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold border border-slate-200 shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>تتبع طلبيات اليوم</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100"><label className="block text-xs font-bold text-slate-700">عرض منتجات شركة محددة<select value={selectedManufacturer} onChange={(e) => setSelectedManufacturer(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-medium"><option value="all">كل الشركات ({products.length} صنف)</option>{liveManufacturers.map((company) => <option key={company} value={company}>{company} ({products.filter((p) => (p.manufacturer || p.brand || '').trim() === company).length})</option>)}</select></label><div className="flex items-end"><button type="button" onClick={() => { setSelectedManufacturer('all'); setSelectedCategory('all'); setStoreSearch(''); }} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs font-bold text-slate-700">إلغاء جميع الفلاتر</button></div></div>
        {/* CATEGORIES HORIZONTAL CAROUSEL (Nahdi Style) */}
        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-teal-700" />
              <span>التصنيفات الدوائية</span>
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage('/store/products')}
              className="text-[11px] font-bold text-teal-700 hover:text-teal-800 flex items-center gap-0.5"
            >
              <span>كامل الدليل ({products.length})</span>
              <ChevronLeft className="w-3 h-3" />
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-2 rounded-xl border text-center transition-all shrink-0 cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-teal-700 text-white border-teal-700 shadow-2xs font-bold'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 font-medium'
              }`}
            >
              <span className="text-xs block">كافة الأدوية ({products.length})</span>
            </button>

            {liveCategories.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(isSelected ? 'all' : category)}
                  className={`px-3 py-2 rounded-xl border text-center transition-all shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-teal-700 text-white border-teal-700 shadow-2xs font-bold'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 font-medium'
                  }`}
                >
                  <span className="text-xs block">{category} ({products.filter((p) => p.category === category).length})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* If Search or Category Filter Active */}
      {(storeSearch.trim() || selectedCategory !== 'all' || selectedManufacturer !== 'all') && (
        <section className="space-y-3 bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              نتائج البحث والفلترة ({filteredProducts.length} صنف دوائي)
            </h3>
            <button
              type="button"
              onClick={() => {
                setStoreSearch('');
                setSelectedCategory('all');
                setSelectedManufacturer('all');
              }}
              className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
            >
              إلغاء التصفية ✕
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {filteredProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod} variant="grid" />
            ))}
          </div>
        </section>
      )}

      {/* 4. WHOLESALE OFFERS & BONUS DEALS */}
      {bonusProducts.length > 0 && <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-bold">
                عروض بونص المعامل
              </span>
              <span className="text-slate-400 text-[11px] hidden sm:inline">اسحب أفقياً لعرض الأصناف ←</span>
            </div>
            <h3 className="font-black text-slate-900 text-base sm:text-xl mt-0.5">
              أصناف وبونص الجملة المباشر (10+2 و 5+1)
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => setBonusViewMode('banner')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  bonusViewMode === 'banner' ? 'bg-white text-teal-700 shadow-2xs font-bold' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="عرض شريطي أفقي (بانر)"
              >
                <Columns className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setBonusViewMode('grid')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  bonusViewMode === 'grid' ? 'bg-white text-teal-700 shadow-2xs font-bold' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="عرض شبكي مزدوج"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setCurrentPage('/store/products')}
              className="text-xs font-bold text-teal-700 hover:text-teal-800 hidden sm:flex items-center gap-1 cursor-pointer"
            >
              <span>كافة العروض</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Product Banner Container: Horizontal Swipe on Mobile & Banner Mode */}
        {bonusViewMode === 'banner' ? (
          <div className="relative">
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-2 pt-1 px-1 -mx-2 px-2 sm:mx-0 sm:px-0">
              {bonusProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} variant="banner" />
              ))}
            </div>
            <div className="sm:hidden text-center mt-1">
              <span className="text-[10px] text-slate-400 font-medium">← اسحب أفقياً لاستعراض باقي المنتجات →</span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {bonusProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod} variant="grid" />
            ))}
          </div>
        )}
      </section>}

      {/* 5. TOP ORDERED MEDICINES IN PHARMACIES (BANNER CAROUSEL) */}
      <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-teal-100 text-teal-900 text-[10px] font-bold">
                {products.some((p) => p.isFeatured) ? 'الأكثر طلباً' : 'أصناف من المستودع'}
              </span>
              <span className="text-slate-400 text-[11px] hidden sm:inline">أصناف دوائية عالية التداول</span>
            </div>
            <h3 className="font-black text-slate-900 text-base sm:text-xl mt-0.5 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <span>{products.some((p) => p.isFeatured) ? 'الأصناف الأكثر طلباً في الصيدليات' : 'أدوية متاحة من المستودع'}</span>
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => setFeaturedViewMode('banner')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  featuredViewMode === 'banner' ? 'bg-white text-teal-700 shadow-2xs font-bold' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="عرض شريطي أفقي (بانر)"
              >
                <Columns className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setFeaturedViewMode('grid')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  featuredViewMode === 'grid' ? 'bg-white text-teal-700 shadow-2xs font-bold' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="عرض شبكي مزدوج"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setCurrentPage('/store/products')}
              className="text-xs font-bold text-teal-700 hover:text-teal-800 hidden sm:flex items-center gap-1 cursor-pointer"
            >
              <span>تصفح الكل</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {featuredViewMode === 'banner' ? (
          <div className="relative">
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-2 pt-1 px-1 -mx-2 px-2 sm:mx-0 sm:px-0">
              {featuredMedicines.map((prod) => (
                <ProductCard key={prod.id} product={prod} variant="banner" />
              ))}
            </div>
            <div className="sm:hidden text-center mt-1">
              <span className="text-[10px] text-slate-400 font-medium">← اسحب أفقياً لاستعراض باقي الأصناف →</span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {featuredMedicines.map((prod) => (
              <ProductCard key={prod.id} product={prod} variant="grid" />
            ))}
          </div>
        )}
      </section>

      {homepageProducts.length > 0 && <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-4"><div className="flex items-center justify-between gap-3"><div><span className="text-[10px] font-bold text-teal-700">كتالوج المستودع</span><h2 className="text-base sm:text-xl font-black text-slate-900">تصفح الأدوية المتاحة</h2><p className="text-[11px] text-slate-500 mt-1">أصناف فعلية من قائمة المستودع</p></div><button type="button" onClick={() => setCurrentPage('/store/products')} className="shrink-0 text-xs font-bold text-teal-700">عرض جميع الأدوية ←</button></div><div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">{homepageProducts.map((product) => <ProductCard key={product.id} product={product} variant="grid" />)}</div></section>}

      {/* 6. FAST RE-ORDER FROM PREVIOUS ORDERS */}
      {myRecentOrders.length > 0 && (
        <section className="bg-slate-50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-slate-500 block">إعادة الطلب السريع</span>
              <h3 className="font-black text-slate-900 text-sm sm:text-lg">
                طلبياتك السابقة — أعد طلبها بنقرة واحدة
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setCurrentPage('/store/orders')}
              className="text-xs font-bold text-teal-700 hover:text-teal-800 cursor-pointer"
            >
              عرض الكل ←
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {myRecentOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-teal-800">{ord.id}</span>
                  <span className="text-slate-400 text-[11px]">{ord.date.split(' ')[0]}</span>
                </div>

                <div className="text-xs text-slate-600 space-y-0.5">
                  <div>عدد الأصناف: <strong className="text-slate-800">{ord.items.length} صنف</strong></div>
                  <div>المجموع: <strong className="text-slate-900 font-mono">{formatCurrency(ord.totalAmount)}</strong></div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => reorderOrder(ord)}
                    className="flex-1 py-1.5 px-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>إعادة الطلب</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openOrderDetails(ord)}
                    className="py-1.5 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                  >
                    تفاصيل
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
