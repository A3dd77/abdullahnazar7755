import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../ProductCard';
import { CATALOG_CATEGORIES } from '../../data/catalogCategories';
import { Search, Filter, SlidersHorizontal, AlertCircle, RotateCcw, Database, Sparkles, HeartPulse, Baby, Leaf, GitCompareArrows, X } from 'lucide-react';

export const ProductsPage: React.FC = () => {
  const { products, userRole, formatCurrency } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'in_stock' | 'low_stock'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc' | 'name'>('default');
  const [visibleCount, setVisibleCount] = useState(24);

  // Extract unique manufacturers
  const manufacturers = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(p.manufacturer));
    return Array.from(set);
  }, [products]);

  // Distinct product brands for the pharmacy filter
  const brands = useMemo(() => Array.from(new Set(products.map((p) => (p.brand || p.manufacturer || '').trim()).filter(Boolean))).sort((a,b) => a.localeCompare(b, 'ar')), [products]);
  const compareProducts = useMemo(() => products.filter((p) => compareIds.includes(p.id)), [products, compareIds]);

  // Filtered & Sorted products
  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        // Search
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchName = product.name.toLowerCase().includes(q);
          const matchScientific = product.scientificName.toLowerCase().includes(q);
          const matchManufacturer = (product.manufacturer || '').toLowerCase().includes(q);
          const matchBrand = (product.brand || product.manufacturer || '').toLowerCase().includes(q);
          const matchBarcode = product.barcode.includes(q);
          const matchCode = product.barcode.toLowerCase().includes(q);
          if (!matchName && !matchScientific && !matchManufacturer && !matchBrand && !matchBarcode && !matchCode) {
            return false;
          }
        }

        // Category
        if (selectedCategory !== 'all' && product.category !== selectedCategory) {
          return false;
        }

        // Manufacturer
        if (selectedManufacturer !== 'all' && product.manufacturer !== selectedManufacturer) {
          return false;
        }

        // Brand: show only products from the selected brand
        if (selectedBrand !== 'all' && (product.brand || product.manufacturer || '') !== selectedBrand) return false;

        // Availability
        if (availabilityFilter === 'in_stock' && product.stock <= 150) {
          return false;
        }
        if (availabilityFilter === 'low_stock' && product.stock > 150) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.price - b.price;
        if (sortBy === 'price_desc') return b.price - a.price;
        if (sortBy === 'name') return a.name.localeCompare(b.name, 'ar');
        return 0;
      });
  }, [products, searchQuery, selectedCategory, selectedManufacturer, selectedBrand, availabilityFilter, sortBy]);

  // Render a manageable first batch instead of mounting the entire catalog at once.
  const visibleProducts = useMemo(() => filteredProducts.slice(0, visibleCount), [filteredProducts, visibleCount]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedManufacturer('all');
    setSelectedBrand('all');
    setCompareIds([]);
    setAvailabilityFilter('all');
    setSortBy('default');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800 border border-teal-200">
              دليل أسعار الجملة للصيدليات
            </span>
            <span className="text-xs text-slate-400 font-medium">
              أصناف دوائية معتمدة
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            قائمة الأدوية والمستلزمات الطبية
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            تصفح التشكيلة الكاملة من الأدوية الوطنية، المحاليل الوريدية، والمستلزمات الصيدلانية الجاهزة للتوريد المباشر.
          </p>
        </div>

        {/* Official Warehouse Inventory Status */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 max-w-sm flex items-start gap-2.5">
          <Database className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <span className="font-bold text-slate-800">بيانات التوريد المباشر: </span>
            يتم تحديث الأسعار والمخزون المتوفر والحد الأدنى للطلبية تلقائياً وفق سياسة التوزيع المعتمدة للمستودع.
          </p>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث بالاسم التجاري، المادة الفعالة، المعمل الدوائي، أو الباركود..."
            className="w-full pr-12 pl-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all bg-slate-50/50"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 px-2 py-1"
            >
              مسح
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-thin">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            كل الأقسام ({products.length})
          </button>
          {CATALOG_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>


        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-100">
          {[
            {label:'أدوية القلب والضغط', icon:Sparkles, tone:'bg-amber-50 text-amber-800 border-amber-200', value:'cardiovascular'},
            {label:'فيتامينات ومكملات', icon:Leaf, tone:'bg-emerald-50 text-emerald-800 border-emerald-200', value:'vitamins'},
            {label:'العناية والجلدية', icon:HeartPulse, tone:'bg-rose-50 text-rose-800 border-rose-200', value:'dermatology'},
            {label:'الأم والطفل', icon:Baby, tone:'bg-sky-50 text-sky-800 border-sky-200', value:'dermatology'},
          ].map((item)=>{const Icon=item.icon; return <button key={item.label} type="button" onClick={()=>setSelectedCategory(item.value)} className={`rounded-xl border px-3 py-2.5 text-[11px] font-bold flex items-center justify-center gap-1.5 hover:shadow-sm transition-all ${item.tone}`}><Icon className="w-3.5 h-3.5"/>{item.label}</button>})}
        </div>

        {/* Secondary Select Dropdowns (Manufacturer, Availability, Sort) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-xs">
          {/* Manufacturer Filter */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">المعمل / الشركة المصنعة:</label>
            <select
              value={selectedManufacturer}
              onChange={(e) => setSelectedManufacturer(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 focus:border-teal-500"
            >
              <option value="all">كافة المعامل الدوائية ({manufacturers.length})</option>
              {manufacturers.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Brand Filter */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">العلامة التجارية:</label>
            <select value={selectedBrand} onChange={(e) => setSelectedBrand(e.target.value)} className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 focus:border-teal-500">
              <option value="all">جميع العلامات التجارية ({brands.length})</option>
              {brands.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
            </select>
          </div>

          {/* Availability Filter */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">حالة المخزون بالمستودع:</label>
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value as any)}
              className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 focus:border-teal-500"
            >
              <option value="all">كافة الحالات</option>
              <option value="in_stock">متوفر بكميات كافية (&gt; 150)</option>
              <option value="low_stock">مخزون محدود (≤ 150)</option>
            </select>
          </div>

          {/* Sorting */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">ترتيب الأصناف:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 focus:border-teal-500"
            >
              <option value="default">الترتيب الافتراضي</option>
              <option value="price_asc">السعر: من الأقل إلى الأعلى</option>
              <option value="price_desc">السعر: من الأعلى إلى الأقل</option>
              <option value="name">الاسم التجاري: أبجدياً</option>
            </select>
          </div>
        </div>

        {/* Results Counter & Reset */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
          <span>
            يتم عرض <strong className="text-slate-900">{Math.min(visibleCount, filteredProducts.length)}</strong> من <strong className="text-slate-900">{filteredProducts.length}</strong> صنف صيدلاني
          </span>
          {(searchQuery || selectedCategory !== 'all' || selectedManufacturer !== 'all' || selectedBrand !== 'all' || availabilityFilter !== 'all' || sortBy !== 'default') && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-teal-700 hover:text-teal-800 font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة ضبط التصفية</span>
            </button>
          )}
        </div>
      </div>

      {/* Visitor Order Warning Alert */}
      {userRole === 'visitor' && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between gap-4 text-xs text-amber-900">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <strong className="block text-sm">وضع الزائر مفعل: تصفح الأسعار متاح، والطلب مخصص للصيدليات المعتمدة</strong>
              <p className="text-amber-800 mt-0.5">
                يمكنك معاينة بطاقات المواصفات والأسعار، ولإتمام الطلبات يرجى تسجيل الدخول بحساب الصيدلية أو مراسلتنا لفتح حساب تجاري.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Product Grid (2-columns on mobile, responsive for handhelds) */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {visibleProducts.map((product) => (
            <div key={product.id} className="space-y-2">
              <ProductCard product={product} variant="grid" />
              <button type="button" onClick={() => setCompareIds((prev) => prev.includes(product.id) ? prev.filter((id) => id !== product.id) : prev.length < 3 ? [...prev, product.id] : prev)} className={`w-full rounded-xl border px-3 py-2 text-xs font-bold flex items-center justify-center gap-2 transition-colors ${compareIds.includes(product.id) ? 'bg-teal-700 border-teal-700 text-white' : 'bg-white border-slate-200 text-slate-700 hover:border-teal-500'}`}>
                <GitCompareArrows className="w-4 h-4" /> {compareIds.includes(product.id) ? 'إزالة من المقارنة' : 'إضافة للمقارنة'}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8">
          <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">لم يتم العثور على أي صنف مطابق</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            يرجى التأكد من كتابة الاسم الصيدلاني بشكل صحيح أو إعادة تعيين معايير البحث والتصنيفات.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 rounded-xl bg-teal-700 text-white font-bold text-xs hover:bg-teal-800 transition-colors"
          >
            عرض كافة المنتجات
          </button>
        </div>
      )}

      {filteredProducts.length > visibleCount && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((count) => count + 24)}
            className="px-6 py-3 rounded-xl bg-white border border-teal-200 text-teal-800 text-sm font-bold hover:bg-teal-50 transition-colors"
          >
            عرض 24 صنفاً إضافياً ({filteredProducts.length - visibleCount} متبقٍ)
          </button>
        </div>
      )}

      {compareProducts.length > 0 && (
        <section className="bg-white rounded-2xl border border-teal-200 shadow-sm p-4 sm:p-6 space-y-4" aria-label="مقارنة المنتجات">
          <div className="flex items-center justify-between gap-3">
            <div><h2 className="text-lg font-black text-slate-900 flex items-center gap-2"><GitCompareArrows className="w-5 h-5 text-teal-700"/> مقارنة المنتجات</h2><p className="text-xs text-slate-500 mt-1">قارن حتى 3 منتجات من حيث العلامة التجارية والسعر والمخزون والعبوة.</p></div>
            <button type="button" onClick={() => setCompareIds([])} className="text-xs font-bold text-slate-500 hover:text-rose-600 flex items-center gap-1"><X className="w-4 h-4"/> مسح المقارنة</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm text-right">
              <thead><tr className="bg-slate-50"><th className="p-3 rounded-r-lg">المعلومة</th>{compareProducts.map((p) => <th key={p.id} className="p-3">{p.name}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  {label:'العلامة التجارية', value:(p: typeof compareProducts[number]) => p.brand || p.manufacturer || '—'},
                  {label:'الشركة المصنّعة', value:(p: typeof compareProducts[number]) => p.manufacturer || '—'},
                  {label:'المادة الفعالة', value:(p: typeof compareProducts[number]) => p.scientificName || '—'},
                  {label:'العيار', value:(p: typeof compareProducts[number]) => p.strength || '—'},
                  {label:'الشكل الصيدلاني', value:(p: typeof compareProducts[number]) => p.form || '—'},
                  {label:'حجم العبوة', value:(p: typeof compareProducts[number]) => p.packageSize || '—'},
                  {label:'سعر الجملة', value:(p: typeof compareProducts[number]) => formatCurrency(p.price)},
                  {label:'المخزون المتاح', value:(p: typeof compareProducts[number]) => String(p.stock)},
                  {label:'الحد الأدنى للطلب', value:(p: typeof compareProducts[number]) => String(p.minOrderQuantity || 1)},
                ].map((row) => <tr key={row.label}><th className="p-3 font-bold text-slate-600 bg-slate-50/70">{row.label}</th>{compareProducts.map((p) => <td key={p.id} className="p-3 text-slate-800">{row.value(p)}</td>)}</tr>)}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
