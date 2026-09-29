import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShieldCheck,
  Building2,
  Lock,
  ArrowLeft,
  Truck,
  Database,
  CheckCircle2,
  FileCheck2,
  Layers,
  Sparkles,
  Phone,
  Clock,
  Zap,
  Users,
  CreditCard,
  LogIn,
  UserPlus,
  HeartPulse,
  Award,
  BarChart3,
  HelpCircle,
  Mail,
  MapPin,
} from 'lucide-react';
import { WAREHOUSE_CONFIG } from '../../data/mockData';
import { NewmaxLogo } from '../NewmaxLogo';

export const VisitorLandingPage: React.FC = () => {
  const { setCurrentPage } = useApp();

  return (
    <div className="space-y-20 pb-20 select-none" dir="rtl">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-slate-900 text-white shadow-2xl mx-4 sm:mx-6 lg:mx-8 mt-4 rounded-3xl border border-sky-900/40">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-6 py-16 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-right">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-bold font-mono">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>NEWMAX — MEDICINES AND COSMETIC</span>
            </div>

            {/* Main Headline */}
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
                حلول توريد دوائي <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-l from-cyan-300 via-sky-200 to-white">
                  موثوقة للصيدليات
                </span>
              </h1>
              <p className="text-slate-300 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl font-normal">
                منصة NEWMAX للتوريد بالجملة وإدارة الطلبات للصيدليات المعتمدة، مع ربط إلكتروني متكامل، عروض بونص حصرية، وتوصيل مبرد سريع.
              </p>
            </div>

            {/* Regulatory Lock Notice */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex items-start gap-3 text-amber-200 text-xs sm:text-sm">
              <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold text-amber-300 block mb-0.5">تنبيه تنظيمي ملزم:</strong>
                أسعار الجملة وقوائم المستودع متاحة حصرياً للصيدليات المعتمدة والمرخصة بعد تسجيل الدخول.
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => setCurrentPage('/login')}
                className="px-6 py-3.5 rounded-xl bg-[#0072CE] hover:bg-[#005FA8] text-white font-bold text-sm shadow-lg shadow-sky-500/20 transition-all flex items-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>تسجيل الدخول</span>
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setCurrentPage('/apply')}
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 transition-all flex items-center gap-2 cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-cyan-300" />
                <span>طلب اعتماد صيدلية</span>
              </button>
            </div>
          </div>

          {/* Quick Credential & Platform Identity Card */}
          <div className="lg:col-span-5 bg-white/5 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <NewmaxLogo size="sm" variant="white" showSubtitle={false} />
                <div>
                  <h3 className="font-bold text-white text-sm">مستودع الأدوية المركزي</h3>
                  <span className="text-[11px] text-slate-400 font-mono">{WAREHOUSE_CONFIG.licenseNumber}</span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                مرخص رسمياً
              </span>
            </div>

            {/* Highlights List */}
            <div className="space-y-3.5 text-xs text-slate-300">
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>توريد أدوية ومستحضرات تجميل أصلية 100% من كبرى المعامل</span>
              </div>
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>عروض بونص تجارية دورية وسقوف ائتمانية مدروسة</span>
              </div>
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>تحضير مسبق وتغليف حراري مبرد للأدوية الحساسة</span>
              </div>
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>تتبع مسار الطلبية خطوة بخطوة من المستودع للصيدلية</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setCurrentPage('/apply')}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-600 hover:from-cyan-400 hover:to-sky-500 text-slate-950 font-black text-xs text-center transition-all cursor-pointer shadow-md"
              >
                انضم إلى شبكة صيدليات NEWMAX المعتمدة
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SECTION: من نحن (About Us) */}
      <section id="about-us" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold">
              <Award className="w-3.5 h-3.5" />
              <span>عن شركة NEWMAX للتوريدات</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
              شريككم الاستراتيجي في إدارة وتوريد المخزون الصيدلاني والتجميلي
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              تأسست <strong>NEWMAX — MEDICINES AND COSMETIC</strong> كمستودع توريد دوائي ومستحضرات تجميل مركزي يهدف إلى تمكين الصيدليات من توفير احتياجات مرضاهم وعملائهم بأعلى مستويات الموثوقية والدقة.
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              نعمل وفق بروتوكولات صارمة تضمن سلامة سلاسل الإمداد ومطابقة التراخيص الدوائية المعتمدة مع توفير أدوات رقمية متقدمة تجعل إدارة الطلبيات اليومية سهلة وفورية.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 text-center">
              <div className="text-3xl font-black text-[#0072CE] font-mono mb-1">+2,500</div>
              <div className="text-xs text-slate-600 font-semibold">صنف دوائي وتجميلي</div>
            </div>
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 text-center">
              <div className="text-3xl font-black text-cyan-600 font-mono mb-1">+180</div>
              <div className="text-xs text-slate-600 font-semibold">صيدلية معتمدة</div>
            </div>
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 text-center">
              <div className="text-3xl font-black text-emerald-600 font-mono mb-1">99.4%</div>
              <div className="text-xs text-slate-600 font-semibold">دقة مطابقة الطلبيات</div>
            </div>
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 text-center">
              <div className="text-3xl font-black text-amber-600 font-mono mb-1">&lt; 4h</div>
              <div className="text-xs text-slate-600 font-semibold">زمن التجهيز والشحن</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SECTION: لماذا NEWMAX؟ (Why NEWMAX) */}
      <section id="why-newmax" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            لماذا تختار الصيدليات منصة NEWMAX؟
          </h2>
          <p className="text-slate-500 text-sm">
            بنية تحتية متكاملة مصممة خصيصاً لتلبية متطلبات الصيدليات المعاصرة
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">أصناف مضمونة 100%</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              جميع الأدوية والمستحضرات مستلمة مباشرة من المعامل المرخصة ومسجلة نظامياً مع فترات صلاحية طويلة.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center font-bold">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">عروض البونص المباشرة</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              احتساب آلي لحزم البونص والخصومات التشجيعية على الفاتورة فورياً دون تأخير أو أخطاء حسابية.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <Truck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">شحن مبرد وسريع</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              أسطول توزيع مجهز بحاويات حرارية مبردة تضمن المحافظة على معايير درجات الحرارة لجميع المركبات الحساسة.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
              <CreditCard className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">تسهيلات ائتمانية</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              سقوف ائتمانية مخصصة لكل صيدلية معتمدة، مع كشوف حساب تفصيلية مطابقة لقيود المحاسبة.
            </p>
          </div>
        </div>
      </section>

      {/* 4. SECTION: كيف تعمل المنصة؟ (How It Works) */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 border border-slate-800">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-cyan-400 font-bold text-xs uppercase tracking-wider">خطوات مبسطة</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              كيف تبدأ الصيدلية بالطلب والتوريد؟
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3 relative">
              <div className="w-8 h-8 rounded-full bg-sky-500 text-white font-black text-xs flex items-center justify-center">
                1
              </div>
              <h3 className="font-bold text-white text-base">تقديم طلب الاعتماد</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                تعبئة بيانات الصيدلية ورقم الترخيص الصادر عن وزارة الصحة في صفحة طلب الاعتماد.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3 relative">
              <div className="w-8 h-8 rounded-full bg-cyan-500 text-white font-black text-xs flex items-center justify-center">
                2
              </div>
              <h3 className="font-bold text-white text-base">التدقيق والتفعيل</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                يقوم فريق إدارة المستودع بالتحقق من الترخيص، وتحديد السقف الائتماني وتفعيل الحساب.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3 relative">
              <div className="w-8 h-8 rounded-full bg-emerald-500 text-white font-black text-xs flex items-center justify-center">
                3
              </div>
              <h3 className="font-bold text-white text-base">تصفح الأسعار وإرسال الطلب</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                تسجيل الدخول للاطلاع على أسعار الجملة، اختيار الكميات وفق الحد الأدنى (MOQ)، وإرسال الطلب.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3 relative">
              <div className="w-8 h-8 rounded-full bg-amber-500 text-white font-black text-xs flex items-center justify-center">
                4
              </div>
              <h3 className="font-bold text-white text-base">التجهيز والتسليم المباشر</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                اعتماد فوري من المستودع، التعبئة الدوائية، وإرسال شحنة الطلبية مباشرة إلى مقر صيدليتكم.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SECTION: خدماتنا (Our Services) */}
      <section id="services" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            خدمات NEWMAX المتكاملة للصيدليات
          </h2>
          <p className="text-slate-500 text-sm">
            حلول متقدمة تغطي دورة الإمداد والمشتريات الدوائية بالكامل
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Service 1: التوريد بالجملة */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">التوريد بالجملة</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              تأمين طلبيات الأدوية العامة، المضادات الحيوية، وأدوية الأمراض المزمنة بأسعار جملة تنافسية وبكميات نظامية موثقة.
            </p>
          </div>

          {/* Service 2: إدارة الطلبات */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">إدارة ومتابعة الطلبات</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              لوحة تحكم ذكية للصيدلية تتيح إعادة الطلب بنقرة واحدة، استعراض الفواتير، ومتابعة الجدول الزمني لحالة كل طلب.
            </p>
          </div>

          {/* Service 3: عروض البونص */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">عروض البونص والخصومات</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              بونص مجاني فوري على الأصناف الأكثر طلباً (مثال 10+2 أو 20+5) لتعزيز هوامش أرباح الصيدلية وتقليل تكاليف الشراء.
            </p>
          </div>

          {/* Service 4: مستحضرات التجميل والعناية */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
              <HeartPulse className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">مستحضرات التجميل والعناية</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              تشكيلة واسعة من مستحضرات التجميل الطبية (Cosmetics)، منتجات العناية بالبشرة، والطفل من علامات تجارية معتمدة.
            </p>
          </div>

          {/* Service 5: تكامل المحاسبة والمخزون */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">مطابقة الفواتير والقيود</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              كشوفات حساب مطابقة لأرصدة الصيدليات مع أرقام سندات معتمدة متوافقة مع أنظمة المحاسبة والمستودعات.
            </p>
          </div>

          {/* Service 6: دعم الصيدليات المباشر */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">دعم الصيدليات وخدمة العملاء</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              فريق استشارات دوائية ومندوبو مبيعات متخصصون للإجابة على استفسارات الصيدليات ومتابعة الحالات الطارئة.
            </p>
          </div>
        </div>
      </section>

      {/* 6. SECTION: تواصل معنا (Contact Us) */}
      <section id="contact-us" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 text-xs font-bold">
              <Phone className="w-3.5 h-3.5" />
              <span>قنوات التواصل المباشر</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              فريق NEWMAX جاهز لدعم صيدليتك
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              يسعدنا الإجابة عن أي استفسار يتعلق بشروط فتح الحساب، السقوف الائتمانية، أو مواعيد التوصيل اليومية لمناطقكم.
            </p>

            <div className="space-y-3 pt-2 text-xs sm:text-sm text-slate-700">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-sky-600 shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <span dir="ltr" className="font-mono font-bold text-slate-900">{WAREHOUSE_CONFIG.phone}</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-sky-600 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <span className="font-mono text-slate-900">{WAREHOUSE_CONFIG.email}</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-sky-600 shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <span>{WAREHOUSE_CONFIG.address}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-slate-50 p-6 rounded-2xl border border-slate-200/80 space-y-4">
            <h3 className="text-base font-bold text-slate-900">هل تحتاج مساعدة في تسجيل الدخول أو طلب الاعتماد؟</h3>
            <p className="text-xs text-slate-500">
              اختر الإجراء المناسب لنقلك مباشرة إلى البوابة المخصصة:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCurrentPage('/login')}
                className="p-4 rounded-xl bg-white border border-slate-200 hover:border-sky-500 hover:shadow-xs transition-all text-right cursor-pointer group"
              >
                <LogIn className="w-5 h-5 text-[#0072CE] mb-2 group-hover:scale-110 transition-transform" />
                <div className="font-bold text-sm text-slate-900">تسجيل الدخول</div>
                <div className="text-[11px] text-slate-500">للصيدليات المسجلة والمستودع</div>
              </button>

              <button
                type="button"
                onClick={() => setCurrentPage('/apply')}
                className="p-4 rounded-xl bg-sky-50 border border-sky-200 hover:border-sky-500 hover:shadow-xs transition-all text-right cursor-pointer group"
              >
                <UserPlus className="w-5 h-5 text-sky-700 mb-2 group-hover:scale-110 transition-transform" />
                <div className="font-bold text-sm text-sky-950">طلب اعتماد صيدلية</div>
                <div className="text-[11px] text-sky-700">لإنشاء حساب جديد للمنشأة</div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FINAL CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-sky-600 via-sky-700 to-slate-900 text-white rounded-3xl p-8 sm:p-12 text-center space-y-6 shadow-xl">
          <h2 className="text-2xl sm:text-4xl font-black">
            ابدأ تجربة التوريد الدوائي الذكي مع NEWMAX اليوم
          </h2>
          <p className="text-sky-100 text-sm sm:text-base max-w-2xl mx-auto">
            انضم إلى شبكتنا الدوائية المعتمدة واستمتع بتجربة توريد سلسة وأسعار جملة منافسة.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => setCurrentPage('/apply')}
              className="px-6 py-3.5 rounded-xl bg-white text-sky-950 font-black text-sm shadow-md hover:bg-slate-100 transition-all cursor-pointer"
            >
              طلب اعتماد صيدلية جديدة
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage('/login')}
              className="px-6 py-3.5 rounded-xl bg-sky-800/80 hover:bg-sky-800 text-white font-bold text-sm border border-white/20 transition-all cursor-pointer"
            >
              تسجيل الدخول إلى حسابك
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
