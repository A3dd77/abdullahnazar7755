import React from 'react';
import { useApp } from '../context/AppContext';
import { Phone, Mail, MapPin, Clock, ShieldCheck, Lock, FileText, CheckCircle2 } from 'lucide-react';
import { NewmaxLogo } from './NewmaxLogo';
import { WAREHOUSE_CONFIG } from '../data/mockData';

export const Footer: React.FC = () => {
  const { setCurrentPage } = useApp();

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-12 pb-8 mt-16" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-12 border-b border-slate-800">
          {/* Warehouse Brand Column */}
          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              <NewmaxLogo size="md" variant="white" showSubtitle={true} />
              <p className="text-xs text-sky-400 font-semibold mt-1">
                منظومة التوريد الدوائي ومستحضرات التجميل بالجملة
              </p>
            </div>

            <p className="text-xs leading-relaxed text-slate-400">
              منصة توريد دوائي ومستحضرات تجميل متطورة للصيدليات المعتمدة والمراكز الطبية المرخصة. نلتزم بأعلى معايير سلاسل الإمداد، التخزين الدوائي المبرد، وسرعة الشحن.
            </p>

            <div className="p-2.5 rounded-xl bg-slate-800/90 border border-slate-700/80 text-xs">
              <div className="flex items-center gap-1.5 text-sky-300 font-bold mb-1">
                <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>شروط التوريد والتراخيص</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-normal">
                الطلبيات وأسعار الجملة مخصصة حصرياً للصيدليات والمشافي المرخصة أصولاً.
              </p>
            </div>
          </div>

          {/* Quick Nav Links */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4 border-b border-slate-800 pb-2">
              روابط رئيسية
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage('/');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-sky-400 transition-colors cursor-pointer text-slate-300"
                >
                  الرئيسية
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage('/');
                    setTimeout(() => {
                      document.getElementById('about-us')?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  }}
                  className="hover:text-sky-400 transition-colors cursor-pointer text-slate-300"
                >
                  عن الشركة
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage('/');
                    setTimeout(() => {
                      document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  }}
                  className="hover:text-sky-400 transition-colors cursor-pointer text-slate-300"
                >
                  خدماتنا
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentPage('/apply')}
                  className="hover:text-sky-400 transition-colors cursor-pointer text-slate-300 font-semibold text-sky-400"
                >
                  طلب اعتماد صيدلية
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentPage('/login')}
                  className="hover:text-sky-400 transition-colors cursor-pointer text-slate-300"
                >
                  تسجيل الدخول
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage('/');
                    setTimeout(() => {
                      document.getElementById('contact-us')?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  }}
                  className="hover:text-sky-400 transition-colors cursor-pointer text-slate-300"
                >
                  تواصل معنا
                </button>
              </li>
            </ul>
          </div>

          {/* Legal & Policies */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4 border-b border-slate-800 pb-2">
              السياسات والشروط
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>شروط ترخيص الصيدليات</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>سياسة الائتمان والسقوف المالية</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>سياسة الاسترجاع والصلاحيات الدوائية</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>حماية بيانات المنشآت الطبية</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>تخزين سلسلة التبريد الدوائية (2° - 8° C)</span>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4 border-b border-slate-800 pb-2">
              الاتصال والمستودع
            </h4>
            <div className="space-y-3 text-xs text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{WAREHOUSE_CONFIG.address} - {WAREHOUSE_CONFIG.city}</span>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                <span dir="ltr" className="font-mono text-slate-300 font-bold">{WAREHOUSE_CONFIG.phone}</span>
              </div>

              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                <span className="font-mono text-slate-300">{WAREHOUSE_CONFIG.email}</span>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{WAREHOUSE_CONFIG.workingHours}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} <strong className="text-slate-300 font-mono">NEWMAX</strong> — MEDICINES AND COSMETIC. جميع الحقوق محفوظة.
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>الخصوصية</span>
            <span>•</span>
            <span>الشروط والأحكام</span>
            <span>•</span>
            <span>بوابة التوريد الدوائي</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
