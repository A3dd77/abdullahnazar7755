import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShieldAlert,
  Clock,
  Ban,
  ArrowLeft,
  LogIn,
  UserPlus,
  LogOut,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { WAREHOUSE_CONFIG } from '../../data/mockData';

interface AccessDeniedPageProps {
  reason?: 'admin-only' | 'pharmacy-only' | 'visitor-blocked' | 'pending' | 'suspended';
}

export const AccessDeniedPage: React.FC<AccessDeniedPageProps> = ({ reason = 'visitor-blocked' }) => {
  const { setCurrentPage, logout, currentPharmacy } = useApp();

  // 1. Pending Approval Case
  if (reason === 'pending' || currentPharmacy?.status === 'pending') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6" dir="rtl">
        <div className="w-20 h-20 bg-amber-100 text-amber-700 rounded-3xl flex items-center justify-center mx-auto shadow-xs border border-amber-200">
          <Clock className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
            حالة الحساب: قيد التدقيق والمراجعة
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            طلب الاعتماد قيد المراجعة والتدقيق
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
            تم استلام بيانات صيدلية <strong>{currentPharmacy?.name || 'صيدليتكم'}</strong> وهي قيد المراجعة وتدقيق التراخيص لدى إدارة المستودع المركزي.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 text-right space-y-3 shadow-2xs max-w-md mx-auto text-xs text-slate-600">
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">اسم الصيدلية:</span>
            <span className="font-bold text-slate-800">{currentPharmacy?.name}</span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">الصيدلي المدير:</span>
            <span className="font-bold text-slate-800">{currentPharmacy?.pharmacistName}</span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">رقم الترخيص:</span>
            <span className="font-bold text-slate-800 font-mono">{currentPharmacy?.licenseNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">المحافظة:</span>
            <span className="font-bold text-slate-800">{currentPharmacy?.city}</span>
          </div>
        </div>

        <p className="text-xs text-slate-500 max-w-md mx-auto">
          ستتمكن من تصفح متجر الجملة وطلب الأدوية فور اعتماد الحساب وتحديد السقف الائتماني من قبل الإدارة.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href={`https://wa.me/${WAREHOUSE_CONFIG.whatsapp.replace(/\D/g, '')}?text=مرحباً، أستفسر عن حالة اعتماد صيدلية ${currentPharmacy?.name}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>متابعة الاعتماد عبر واتساب</span>
          </a>

          <button
            type="button"
            onClick={logout}
            className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>
    );
  }

  // 2. Suspended Account Case
  if (reason === 'suspended' || currentPharmacy?.status === 'suspended') {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-6" dir="rtl">
        <div className="w-20 h-20 bg-rose-100 text-rose-700 rounded-3xl flex items-center justify-center mx-auto shadow-xs border border-rose-200">
          <Ban className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            حساب الصيدلية معلق مؤقتاً
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            تم تعليق صلاحيات طلب الأدوية لحساب صيدلية <strong>{currentPharmacy?.name}</strong> من قبل إدارة المستودع. يرجى مراجعة قسم الحسابات لتسوية الأرصدة أو تجديد الترخيص.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href={`https://wa.me/${WAREHOUSE_CONFIG.whatsapp.replace(/\D/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>التواصل مع قسم المالية والمبيعات</span>
          </a>

          <button
            type="button"
            onClick={logout}
            className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>
    );
  }

  // 3. Pharmacy trying to access Admin
  if (reason === 'admin-only') {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-6" dir="rtl">
        <div className="w-20 h-20 bg-rose-100 text-rose-700 rounded-3xl flex items-center justify-center mx-auto shadow-xs border border-rose-200">
          <ShieldAlert className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
            خطأ في الصلاحيات (403 Forbidden)
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            غير مصرح لك بالدخول إلى هذه الصفحة
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            لوحة إدارة المستودع مخصصة حصرياً لإدارة العمليات المركزية وموظفي المستودع. حسابك مسجل كصيدلية معتمدة للتوريد والشراء بالجملة.
          </p>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => setCurrentPage('/store')}
            className="px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>العودة إلى متجر الأدوية</span>
          </button>
        </div>
      </div>
    );
  }

  // 4. Admin trying to access Pharmacy Cart / Checkout
  if (reason === 'pharmacy-only') {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-6" dir="rtl">
        <div className="w-20 h-20 bg-indigo-100 text-indigo-700 rounded-3xl flex items-center justify-center mx-auto shadow-xs border border-indigo-200">
          <ShieldAlert className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            خاص بالصيدليات المعتمدة
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            حساب المشرف مخصص لإدارة المستودع ومراجعة واعتماد الطلبيات وتدقيق المخزون، ولا يملك سلة تسوق أو طلبيات شخصية.
          </p>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => setCurrentPage('/admin')}
            className="px-6 py-3 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>العودة إلى لوحة إدارة المستودع</span>
          </button>
        </div>
      </div>
    );
  }

  // 5. Visitor trying to access protected store routes
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-6" dir="rtl">
      <div className="w-20 h-20 bg-slate-100 text-slate-700 rounded-3xl flex items-center justify-center mx-auto shadow-xs border border-slate-200">
        <ShieldAlert className="w-10 h-10 text-teal-700" />
      </div>

      <div className="space-y-2">
        <span className="inline-block px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
          بوابة مخصصة للصيدليات المعتمدة
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
          تسجيل الدخول مطلوب للمتابعة
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
          الأسعار، العروض، وسلة طلبيات الجملة متاحة حصرياً للصيدليات المرخصة المعتمدة من قبل إدارة المستودع.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => setCurrentPage('/login')}
          className="px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center gap-2"
        >
          <LogIn className="w-4 h-4" />
          <span>تسجيل الدخول إلى حسابك</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentPage('/apply')}
          className="px-6 py-3 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          <span>طلب اعتماد صيدلية</span>
        </button>
      </div>
    </div>
  );
};
