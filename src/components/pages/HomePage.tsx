import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShieldCheck,
  TrendingDown,
  RefreshCw,
  Truck,
  Users,
  ArrowLeft,
  Sparkles,
  Building2,
  CheckCircle2,
  Lock,
  Search,
  Zap,
  Clock,
  Boxes,
  FileCheck2,
  Activity,
  AlertCircle,
  Tag,
  ArrowRight,
  ShoppingCart,
  Layers,
  ChevronLeft,
  FileText,
  CreditCard,
  Phone,
} from 'lucide-react';
import { CATALOG_CATEGORIES } from '../../data/catalogCategories';
import { WAREHOUSE_CONFIG } from '../../data/mockData';
import { ProductCard } from '../ProductCard';
import { Category, Product } from '../../types';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

export const HomePage: React.FC = () => {
  const {
    setCurrentPage,
    products,
    userRole,
    currentPharmacy,
    recentlyViewed,
    formatCurrency,
    orders,
    openOrderDetails,
    warehouseConfig,
  } = useApp();

  // Search & category state for Pharmacy Store view
  const [storeSearch, setStoreSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [storeBanners, setStoreBanners] = useState<Array<{ id:string; title:string; subtitle?:string; image_url:string; link_url?:string; cta_label?:string }>>([]);
  const [bannerIndex, setBannerIndex] = useState(0);
  const bannerTouchStartX = useRef<number | null>(null);
  const handleBannerTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    bannerTouchStartX.current = event.changedTouches[0]?.clientX ?? null;
  };
  const handleBannerTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const startX = bannerTouchStartX.current;
    bannerTouchStartX.current = null;
    if (startX === null || storeBanners.length < 2) return;
    const deltaX = event.changedTouches[0].clientX - startX;
    if (Math.abs(deltaX) < 45) return;
    setBannerIndex((current) => (deltaX < 0 ? (current + 1) % storeBanners.length : (current - 1 + storeBanners.length) % storeBanners.length));
  };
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

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    void supabase.from('site_settings').select('value').eq('key','homepage').maybeSingle().then(({data}) => {
      if (data?.value) setHomepageSettings((prev) => ({ ...prev, ...(data.value as Partial<typeof prev>) }));
    });
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;
    supabase.from('store_banners').select('id,title,subtitle,image_url,link_url,cta_label').eq('active', true).order('sort_order', { ascending: true }).limit(8)
      .then(({ data }) => { if (active && data) setStoreBanners(data); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (storeBanners.length < 2) return;
    const timer = window.setInterval(() => setBannerIndex((i) => (i + 1) % storeBanners.length), 5000);
    return () => window.clearInterval(timer);
  }, [storeBanners.length]);

  // Filtered products for Store
  const filteredProducts = useMemo(() => {
    let result = products;
    if (selectedCategory !== 'all') {
      result = result.filter((p) => p.category === selectedCategory);
    }
    if (storeSearch.trim()) {
      const q = storeSearch.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.scientificName.toLowerCase().includes(q) ||
          p.barcode.toLowerCase().includes(q) ||
          p.manufacturer.toLowerCase().includes(q)
      );
    }
    return result;
  }, [products, selectedCategory, storeSearch]);

  // Curated lists for Pharmacy Store
  const popularProducts = useMemo(() => products.filter((p) => p.isFeatured).slice(0, 8), [products]);
  const bonusProducts = useMemo(() => products.filter((p) => p.bonusOffer || p.minOrderQuantity >= 10).slice(0, 6), [products]);
  const newArrivals = useMemo(() => products.slice(10, 16), [products]);
  const inStockProducts = useMemo(() => products.filter((p) => p.stock > 100).slice(0, 8), [products]);
  const lowStockProducts = useMemo(() => products.filter((p) => p.stock > 0 && p.stock <= 50).slice(0, 6), [products]);

  // Pharmacy recent orders for quick reorder
  const pharmacyOrders = useMemo(() => {
    if (!currentPharmacy) return [];
    return orders.filter((o) => o.pharmacyId === currentPharmacy.id || o.customerId === currentPharmacy.customerId).slice(0, 3);
  }, [orders, currentPharmacy]);

  /* ==========================================================================
     1. VISITOR VIEW: B2B Pharmaceutical Access Gateway
     ========================================================================== */
  if (userRole === 'visitor') {
    return (
      <div className="space-y-16 pb-20" dir="rtl">
        {/* ACCESS GATEWAY HERO */}
        <section className="relative overflow-hidden bg-slate-900 text-white shadow-2xl mx-4 sm:mx-6 lg:mx-8 mt-4 rounded-3xl border border-teal-900/40">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative max-w-7xl mx-auto px-6 py-16 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6 text-right">
              {/* Pill Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-bold font-mono">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span>NEWMAX B2B PHARMACEUTICAL SUPPLY PLATFORM</span>
              </div>

              {/* Title & Description */}
              <div className="space-y-4">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
                  NEWMAX <br />
                  <span className="text-cyan-400">{homepageSettings.heroTitle}</span>
                </h1>
                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl font-normal">
                  نوفر للصيدليات المعتمدة تجربة أسرع وأسهل لطلب المنتجات الدوائية والتجميلية ومتابعة الطلبات.
                </p>
              </div>

              {/* Two Primary Access Buttons */}
              <div className="pt-3 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setCurrentPage(homepageSettings.heroLink || 'login')}
                  className="px-8 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-sm sm:text-base shadow-lg shadow-teal-500/25 transition-all flex items-center gap-2.5 cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-slate-950" />
                  <span>تسجيل الدخول</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentPage('contact')}
                  className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm sm:text-base border border-white/20 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Building2 className="w-4 h-4 text-teal-300" />
                  <span>طلب اعتماد صيدلية</span>
                </button>
              </div>

              {/* Regulatory Notice Strip */}
              <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1.5 text-teal-300 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>{warehouseConfig.licenseNumber}</span>
                </span>
                <span>•</span>
                <span>الأسعار والكميات مخصصة حصراً للصيدليات والمشافي المرخصة</span>
              </div>
            </div>

            {/* Visual Node Diagram */}
            <div className="lg:col-span-5 relative">
              <div className="bg-slate-800/80 rounded-2xl border border-slate-700 p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-700 text-xs">
                  <span className="font-mono text-teal-300 font-bold flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-teal-400" />
                    بوابة التوريد المركزي
                  </span>
                  <span className="bg-teal-500/20 text-teal-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded border border-teal-500/30">
                    B2B VERIFIED
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-white">المستودع المركزي - NEWMAX</div>
                        <div className="text-[11px] text-slate-400">مخزون دوائي وتجميلي مفحوص ومرخص</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-teal-400 bg-teal-950/60 px-2 py-1 rounded border border-teal-800/40">Supabase Live</span>
                  </div>

                  <div className="flex items-center justify-center text-slate-600">
                    <div className="w-px h-3 bg-slate-700" />
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-sky-500/20 text-sky-300 flex items-center justify-center">
                        <Truck className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-white">أسطول التوزيع المبرد</div>
                        <div className="text-[11px] text-slate-400">شحن دوري مع سلاسل التبريد</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-sky-400 bg-sky-950/60 px-2 py-1 rounded border border-sky-800/40">
                      Cold Chain
                    </span>
                  </div>

                  <div className="flex items-center justify-center text-slate-600">
                    <div className="w-px h-3 bg-slate-700" />
                  </div>

                  <div className="p-3 rounded-xl bg-teal-950/60 border border-teal-600/40 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-teal-500 text-slate-900 flex items-center justify-center font-bold">
                        ص
                      </div>
                      <div>
                        <div className="font-bold text-white">الصيدليات المعتمدة</div>
                        <div className="text-[11px] text-teal-300">سقف ائتماني وفواتير رسمية</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/60 px-2 py-1 rounded border border-emerald-700/40">
                      طلب فوري
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT & ADVANTAGES SECTION */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-xs font-bold text-teal-700 uppercase tracking-wider font-mono">
              عن المنصة ومزايا التوريد
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              لماذا تختار الصيدليات منصة NEWMAX؟
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              حلول رقمية متكاملة تربط الصيدلية بالمستودع المركزي لضمان دقة الأصناف وسرعة التسليم.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-md transition-shadow space-y-3">
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-100">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-black text-slate-900 text-base">توريد دوائي أصلي 100%</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                توريد مباشر من كبرى المعامل الوطنية المرخصة مع توثيق أرقام التشغيلات (Batches) وتواريخ الصلاحية.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-md transition-shadow space-y-3">
              <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center border border-sky-100">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="font-black text-slate-900 text-base">أسطول توزيع مبرد</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                سيارات مجهزة بسلاسل التبريد والتخزين الدوائي المعتمد مع جولات توزيع دورية منتظمة.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-md transition-shadow space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
                <RefreshCw className="w-6 h-6" />
              </div>
              <h3 className="font-black text-slate-900 text-base">بيانات المنصة لحظيًا</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                طلبات وفواتير وحسابات ائتمانية محفوظة ومحمية داخل المنصة.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-md transition-shadow space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-100">
                <TrendingDown className="w-6 h-6" />
              </div>
              <h3 className="font-black text-slate-900 text-base">عروض جملة وبونص دوري</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                أسعار جملة صافية وعروض بونص حصرية على الطلبيات المجمعة لتخفيض تكلفة الشراء على صيدليتكم.
              </p>
            </div>
          </div>
        </section>

        {/* CATALOG PREVIEW (WITH LOCKED PRICES) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider font-mono">
                دليل الأدوية والمستلزمات
              </span>
              <h2 className="text-2xl font-black text-slate-900 mt-1">
                معاينة أصناف المستودع الدوائية
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                تصفح قائمة الأدوية المتوفرة حالياً — الأسعار والطلب مفعلة للصيدليات المعتمدة فقط
              </p>
            </div>

            <button
              type="button"
              onClick={() => setCurrentPage('login')}
              className="inline-flex items-center gap-2 text-xs font-bold text-teal-700 hover:text-teal-800 bg-teal-50 px-4 py-2.5 rounded-xl border border-teal-200 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>تسجيل الدخول للاطلاع على أسعار الجملة</span>
            </button>
          </div>

          {/* Product Grid (Prices Locked via ProductCard logic for visitor) */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
            {popularProducts.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} variant="grid" />
            ))}
          </div>

          {/* Banner to Request Accreditation */}
          <div className="p-6 bg-linear-to-r from-teal-900 to-slate-900 rounded-3xl text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
            <div className="space-y-1 text-right">
              <h3 className="text-lg font-black">هل تدير صيدلية أو منشأة طبية مرخصة؟</h3>
              <p className="text-xs text-slate-300">
                قدّم طلب الاعتماد الآن للاطلاع على أسعار الجملة، وسقف التسهيلات الائتمانية، وعروض البونص.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setCurrentPage('contact')}
                className="px-5 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-slate-950 font-black text-xs transition-colors cursor-pointer"
              >
                طلب اعتماد صيدلية جديدة
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage('login')}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-colors cursor-pointer"
              >
                تسجيل الدخول
              </button>
            </div>
          </div>
        </section>

        {/* 4 STEPS SUPPLY LIFECYCLE */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <span className="text-xs font-bold text-teal-700 uppercase tracking-wider font-mono">
              دورة التوريد
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              كيف تتم عملية التوريد مع مستودع NEWMAX؟
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              أربع خطوات واضحة وموثقة تبدأ من طلبك وتكتمل بوصول الشحنة إلى مقر صيدليتك.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3 relative">
              <span className="text-3xl font-black text-teal-100 font-mono absolute top-4 left-4">01</span>
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="font-bold text-slate-900 text-sm">طلب الأصناف بالجملة</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                تصفح الدليل وأضف كميات العبوات المطلوبة بما يتوافق مع الحد الأدنى للطلب (MOQ).
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3 relative">
              <span className="text-3xl font-black text-teal-100 font-mono absolute top-4 left-4">02</span>
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="font-bold text-slate-900 text-sm">مراجعة المستودع والاعتماد</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                تدقيق الطلب ومطابقة المخزون والتأكد من سقف الائتمان، واعتماد الطلب رسمياً في النظام.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3 relative">
              <span className="text-3xl font-black text-teal-100 font-mono absolute top-4 left-4">03</span>
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="font-bold text-slate-900 text-sm">تجهيز الشحنة والتغليف</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                تجهيز الأدوية ومطابقة تواريخ الصلاحية والتغليف الآمن المخصص للحفاظ على الدواء.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3 relative">
              <span className="text-3xl font-black text-teal-100 font-mono absolute top-4 left-4">04</span>
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
                4
              </div>
              <h3 className="font-bold text-slate-900 text-sm">التسليم بباب الصيدلية</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                وصول سيارة التوزيع الدورية وتسليم الطلبية مرفقة بالفاتورة الرسمية المختومة.
              </p>
            </div>
          </div>
        </section>

        {/* DIRECT WAREHOUSE CONTACT STRIP */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">تواصل مباشر مع قسم مبيعات المستودع</h3>
              <p className="text-xs text-slate-500">
                فريقنا الصيدلاني جاهز للإجابة عن استفساراتكم بخصوص النواقص ومواعيد جولات التوزيع.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {WAREHOUSE_CONFIG.phones.map((phone) => (
                <a key={phone} href={`tel:${phone.replace(/[^+0-9]/g, '')}`} className="px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-bold hover:bg-slate-100 transition-colors flex items-center gap-2" dir="ltr">
                  <Phone className="w-3.5 h-3.5 text-teal-700" />
                  <span>{phone}</span>
                </a>
              ))}
              <button
                type="button"
                onClick={() => setCurrentPage('contact')}
                className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                صفحة التواصل واستمارة الاعتماد
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  /* ==========================================================================
     2. PHARMACY STORE VIEW: Authenticated B2B Pharmacy Experience
     ========================================================================== */
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10" dir="rtl">
      {storeBanners.length > 0 && (
        <section className="relative overflow-hidden rounded-3xl bg-slate-950 shadow-xl border border-slate-200">
          <div className="relative h-52 sm:h-64 lg:h-72 touch-pan-y select-none" onTouchStart={handleBannerTouchStart} onTouchEnd={handleBannerTouchEnd} aria-label="اسحب لتصفح عروض المستودع">
            {storeBanners.map((banner, i) => <div key={banner.id} className={`absolute inset-0 transition-opacity duration-700 ${i === bannerIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
              <img src={banner.image_url} alt={banner.title} onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }} className="w-full h-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-l from-slate-950/85 via-slate-950/30 to-transparent" />
              <div className="absolute inset-y-0 right-0 flex flex-col justify-center p-6 sm:p-10 max-w-xl text-white"><span className="text-[10px] font-bold text-cyan-200 mb-2">عروض وتحديثات المستودع</span><h2 className="text-2xl sm:text-3xl font-black">{banner.title}</h2>{banner.subtitle && <p className="mt-2 text-xs sm:text-sm text-slate-200">{banner.subtitle}</p>}{banner.link_url && <a href={banner.link_url} className="mt-4 w-fit px-4 py-2 rounded-xl bg-white text-slate-900 font-bold text-xs">{banner.cta_label || 'استعرض الآن'}</a>}</div>
            </div>)}
            {storeBanners.length > 1 && <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/35 px-3 py-1 text-[10px] font-bold text-white pointer-events-none">{bannerIndex + 1} / {storeBanners.length} · اسحب للتنقل</span>}
          </div>
        </section>
      )}

      {/* Pharmacy Account Header Banner */}
      {currentPharmacy && (
        <div className="bg-linear-to-r from-teal-900 via-slate-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-teal-800/40">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  حساب صيدلية معتمد
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  كود العميل: {currentPharmacy.customerId}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                مرحباً د. {currentPharmacy.pharmacistName}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300">
                {currentPharmacy.name} — {currentPharmacy.address}
              </p>
            </div>

            {/* Financial Status Summary */}
            <div className="grid grid-cols-2 gap-3 bg-white/5 p-4 rounded-2xl border border-white/10 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">رصيد الحساب المدين:</span>
                <span className="text-base font-black text-white font-mono">
                  {formatCurrency(currentPharmacy.currentBalance)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">سقف الائتمان المتاح:</span>
                <span className="text-base font-black text-emerald-400 font-mono">
                  {formatCurrency(currentPharmacy.creditLimit)}
                </span>
              </div>
              <div className="col-span-2 pt-2 border-t border-white/10 flex items-center justify-between text-[11px]">
                <button
                  type="button"
                  onClick={() => setCurrentPage('invoices')}
                  className="text-teal-300 hover:text-teal-200 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>كشف فواتير الصيدلية</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage('quick-order')}
                  className="text-amber-300 hover:text-amber-200 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>الطلب السريع بالكود</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SEARCH BAR & CATEGORY BAR (Prominently featured like premier e-commerce) */}
      <div className="space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={storeSearch}
            onChange={(e) => setStoreSearch(e.target.value)}
            placeholder="ابحث بالاسم التجاري، الاسم العلمي، المعمل المصنع، أو كود المادة في الأمين..."
            className="w-full pr-12 pl-4 py-3.5 rounded-2xl bg-white border border-slate-200 text-sm focus:border-teal-600 focus:outline-hidden shadow-xs"
          />
          {storeSearch && (
            <button
              type="button"
              onClick={() => setStoreSearch('')}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
            >
              مسح
            </button>
          )}
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            كافة الأصناف ({products.length})
          </button>
          {CATALOG_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === cat.id
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{cat.name}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                selectedCategory === cat.id ? 'bg-teal-800 text-teal-100' : 'bg-slate-100 text-slate-500'
              }`}>
                {products.filter((product) => product.category === cat.id).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* If search or category filter active, show direct results */}
      {(storeSearch || selectedCategory !== 'all') ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-900">
              نتائج البحث والتصفية ({filteredProducts.length} صنف دوائي)
            </h2>
            <button
              type="button"
              onClick={() => {
                setStoreSearch('');
                setSelectedCategory('all');
              }}
              className="text-xs font-bold text-teal-700 hover:text-teal-800 cursor-pointer"
            >
              إعادة ضبط الفلاتر
            </button>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
              <AlertCircle className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800 text-base">لم نجد أصناف مطابقة</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                يرجى التأكد من كتابة الاسم أو البحث بواسطة الاسم العلمي أو مراسلة المستودع لطلب الصنف كطلبية خاصة.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} variant="grid" />
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Curated E-Commerce Sections */
        <div className="space-y-12">
          {/* SECTION 1: MOST POPULAR */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <span>الأكثر طلباً وتوريداً للصيدليات</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  الأصناف الدوائية الأساسية والمضادات الحيوية الأكثر حركة في المستودع
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCurrentPage('products')}
                className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1 cursor-pointer"
              >
                <span>عرض الكل</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
              {popularProducts.map((p) => (
                <ProductCard key={p.id} product={p} variant="grid" />
              ))}
            </div>
          </div>

          {/* SECTION 2: WHOLESALE DEALS & BONUS */}
          <div className="space-y-4 bg-teal-50/50 -mx-4 sm:-mx-6 lg:-mx-8 p-6 sm:p-8 rounded-3xl border border-teal-100">
            <div className="flex items-center justify-between border-b border-teal-200/80 pb-3">
              <div>
                <div className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-800 bg-teal-100 px-2.5 py-0.5 rounded-full mb-1">
                  <Tag className="w-3.5 h-3.5" />
                  <span>توفير إضافي للصيدلية</span>
                </div>
                <h2 className="text-xl font-black text-slate-900">
                  عروض الجملة والبونص (Bonus Deals)
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  عروض 10+1 و 12+2 وباقات الشراء بالجملة المعتمدة لهذا الأسبوع
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
              {bonusProducts.map((p) => (
                <ProductCard key={p.id} product={p} variant="grid" />
              ))}
            </div>
          </div>

          {/* SECTION 3: NEW ARRIVALS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <Boxes className="w-5 h-5 text-teal-600" />
                  <span>أصناف دوائية وصلت حديثاً للمستودع</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  أحدث التشغيلات والمستحضرات الدوائية المضافة حديثاً لدليل المستودع
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
              {newArrivals.map((p) => (
                <ProductCard key={p.id} product={p} variant="grid" />
              ))}
            </div>
          </div>

          {/* SECTION 4: LOW STOCK ALERT (REORDER BEFORE STOCKOUT) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                  <span>أصناف قاربت على النفاد (اطلب قبل نفاد المخزون)</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  كميات محدودة متبقية في المستودع بانتظار استلام الشحنة القادمة من المعمل
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
              {lowStockProducts.map((p) => (
                <ProductCard key={p.id} product={p} variant="grid" />
              ))}
            </div>
          </div>

          {/* SECTION 5: QUICK REORDER FROM PREVIOUS ORDERS */}
          {pharmacyOrders.length > 0 && (
            <div className="space-y-4 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                    <RefreshCw className="w-5 h-5 text-teal-700" />
                    <span>إعادة الطلب السريع من طلبيات صيدليتكم السابقة</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    يمكنكم تكرار نفس أصناف وكميات الفواتير السابقة بضغطة واحدة
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentPage('orders')}
                  className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1 cursor-pointer"
                >
                  <span>كافة الطلبات السابقة</span>
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {pharmacyOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-teal-500 transition-all text-xs space-y-3 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between font-bold">
                        <span className="font-mono text-teal-800">{ord.id}</span>
                        <span className="text-slate-400 font-mono text-[11px]">{ord.date}</span>
                      </div>
                      <p className="text-slate-600 mt-2 font-medium">
                        {ord.items.length} أصناف دوائية ({ord.items.reduce((s, i) => s + i.quantity, 0)} عبوة)
                      </p>
                      <div className="text-slate-900 font-black text-sm mt-1 font-mono">
                        {formatCurrency(ord.totalAmount)}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openOrderDetails(ord)}
                        className="flex-1 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-[11px] text-center cursor-pointer transition-colors"
                      >
                        عرض تفاصيل الطلب
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
