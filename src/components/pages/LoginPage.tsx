import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Lock,
  User,
  AlertCircle,
  Eye,
  EyeOff,
  UserPlus,
  ArrowRight,
} from 'lucide-react';
import { NewmaxLogo } from '../NewmaxLogo';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

export const LoginPage: React.FC = () => {
  const { loginUnified, setCurrentPage, warehouseConfig } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setErrorMsg('');
    setIsLoading(true);

    const withTimeout = async <T,>(promise: PromiseLike<T>, label: string, ms = 12000): Promise<T> => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        return await Promise.race([
          Promise.resolve(promise),
          new Promise<T>((_, reject) => {
            timer = setTimeout(() => reject(new Error(label)), ms);
          }),
        ]);
      } finally {
        if (timer) clearTimeout(timer);
      }
    };

    try {
      if (!isSupabaseConfigured || !supabase) {
        const result = loginUnified(identifier.trim(), password);
        if (!result.success) setErrorMsg(result.message || 'بيانات الدخول غير صحيحة.');
        return;
      }

      if (!identifier.includes('@')) {
        setErrorMsg('سجّل الدخول باستخدام البريد الإلكتروني المعتمد للصيدلية أو الإدارة.');
        return;
      }

      let userId: string | null = null;
      try {
        const { data, error } = await withTimeout(
          supabase.auth.signInWithPassword({ email: identifier.trim(), password }),
          'انتهت مهلة الاتصال بخدمة تسجيل الدخول. تحقق من الاتصال ثم حاول مجدداً.'
        );
        if (error) {
          setErrorMsg(error.message === 'Invalid login credentials'
            ? 'البريد الإلكتروني أو كلمة السر غير صحيحة.'
            : `تعذر تسجيل الدخول: ${error.message}`);
          return;
        }
        userId = data.user?.id ?? null;
      } catch (authError) {
        // Some browser extensions/network interceptors can leave signIn pending after
        // Supabase has already persisted a valid session. Check for that before failing.
        try {
          const { data: sessionData } = await withTimeout(
            supabase.auth.getSession(),
            'تعذر التحقق من جلسة الدخول.',
            5000
          );
          userId = sessionData.session?.user?.id ?? null;
        } catch {
          // Keep the original actionable error below.
        }
        if (!userId) {
          setErrorMsg(authError instanceof Error ? authError.message : 'حدث خطأ غير متوقع أثناء تسجيل الدخول.');
          return;
        }
      }

      if (!userId) {
        setErrorMsg('لم تُنشأ جلسة دخول صالحة. تحقق من البريد وكلمة المرور وحالة تأكيد البريد في Supabase.');
        return;
      }

      const { data: profile, error: profileError } = await withTimeout(
        supabase.from('profiles').select('role').eq('id', userId).maybeSingle(),
        'تم تسجيل الدخول لكن انتهت مهلة التحقق من صلاحيات الحساب. تحقق من سياسات RLS لجدول profiles.'
      );

      if (profileError) {
        setErrorMsg(`تم تسجيل الدخول لكن تعذر قراءة صلاحيات الحساب: ${profileError.message}`);
        return;
      }
      if (!profile?.role) {
        setErrorMsg('تم تسجيل الدخول لكن لا يوجد دور مرتبط بهذا الحساب في profiles.');
        return;
      }
      if (profile.role !== 'admin' && profile.role !== 'pharmacy') {
        setErrorMsg('هذا الحساب غير مخول بالدخول إلى بوابة الإدارة أو الصيدليات.');
        return;
      }

      localStorage.setItem('medlink_pharma_role_v2', profile.role);
      // Reload the SPA root so AppProvider reads the saved admin role. Direct /admin navigation returns Vercel 404 because this app uses internal state routing.
      window.location.replace('/');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'حدث خطأ غير متوقع. حاول مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-6 select-none" dir="rtl">
      {/* Top Brand Logo & Header */}
      <div className="text-center space-y-3">
        <div className="flex justify-center mb-2">
          <NewmaxLogo size="lg" showSubtitle={true} />
        </div>

        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          تسجيل الدخول
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto">
          البوابة الرسمية الموحدة للدخول إلى حسابات الصيدليات وإدارة المستودع
        </p>
      </div>

      {/* Main Unified Login Box */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Identifier Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              اسم المستخدم أو البريد الإلكتروني
            </label>
            <div className="relative">
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                placeholder="أدخل البريد الإلكتروني المسجل في طلب الاعتماد..."
                className="w-full pr-10 pl-4 py-3 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20 transition-all outline-none"
              />
              <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
            <p className="text-[11px] text-slate-400">
              خاص بحسابات إدارة المستودع المركزية والصيدليات المعتمدة
            </p>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              كلمة السر
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="أدخل كلمة السر الخاصة بحسابك..."
                className="w-full pr-10 pl-10 py-3 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20 transition-all outline-none font-mono"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                title={showPassword ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-slate-600 font-medium">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded text-sky-600 focus:ring-sky-500 border-slate-300"
              />
              <span>تذكرني على هذا الجهاز</span>
            </label>

            <button
              type="button"
              onClick={() => setShowForgotPasswordModal(true)}
              className="text-sky-700 hover:text-sky-800 font-semibold cursor-pointer"
            >
              نسيت كلمة السر؟
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-[#0072CE] hover:bg-[#005FA8] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>تسجيل الدخول</span>
            )}
          </button>
        </form>
      </div>

      {/* Bottom Apply Card */}
      <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-100 text-center space-y-2">
        <p className="text-xs text-slate-600">
          هل أنت صيدلية مرخصة وترغب في الانضمام لقائمة العملاء المعتمدين؟
        </p>
        <button
          type="button"
          onClick={() => setCurrentPage('/apply')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-sky-300 text-sky-800 text-xs font-bold hover:bg-sky-50 transition-colors shadow-2xs cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5 text-sky-600" />
          <span>تقديم طلب اعتماد صيدلية جديدة</span>
        </button>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPasswordModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 text-right animate-in fade-in zoom-in-95 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">استعادة كلمة السر</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              حفاظاً على أمان بيانات الصيدليات المعتمدة، يتم تعيين كلمات السر حصراً من خلال إدارة مبيعات مستودع {warehouseConfig.name} بعد مطابقة السجل التجاري ورقم الترخيص.
            </p>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1 font-mono">
              <div className="text-slate-500">رقم الهاتف المباشر للمستودع:</div>
              <div className="font-bold text-sky-700 text-sm" dir="ltr">{warehouseConfig.phone}</div>
            </div>
            <button
              type="button"
              onClick={() => setShowForgotPasswordModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
            >
              فهمت ذلك، إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
