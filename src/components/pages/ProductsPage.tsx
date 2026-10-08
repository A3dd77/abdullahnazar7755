import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../ProductCard';
import { CATALOG_CATEGORIES } from '../../data/catalogCategories';
import { Search, Filter, SlidersHorizontal, AlertCircle, RotateCcw, Database, Sparkles, HeartPulse, Baby, Leaf } from 'lucide-react';

export const ProductsPage: React.FC = () => {
  const { products, userRole } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'in_stock' | 'low_stock'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc' | 'name'>('default');

  // Extract unique manufacturers
  const manufacturers = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(p.manufacturer));
    return Array.from(set);
  }, [products]);

  // Filtered & Sorted products
  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        // Search
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchName = product.name.toLowerCase().includes(q);
          const matchScientific = product.scientificName.toLowerCase().includes(q);
          const matchManufacturer = product.manufacturer.toLowerCase().includes(q);
          const matchBarcode = product.barcode.includes(q);
          const matchCode = product.barcode.toLowerCase().includes(q);
          if (!matchName && !matchScientific && !matchManufacturer && !matchBarcode && !matchCode) {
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
  }, [products, searchQuery, selectedCategory, selectedManufacturer, availabilityFilter, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedManufacturer('all');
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs">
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
            يتم عرض <strong className="text-slate-900">{filteredProducts.length}</strong> صنف صيدلاني
          </span>
          {(searchQuery || selectedCategory !== 'all' || selectedManufacturer !== 'all' || availabilityFilter !== 'all' || sortBy !== 'default') && (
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
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} variant="grid" />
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
    </div>
  );
};
