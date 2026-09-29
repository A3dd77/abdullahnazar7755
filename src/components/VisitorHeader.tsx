import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, LogIn, UserPlus, Phone, Lock, Menu, X } from 'lucide-react';
import { NewmaxLogo } from './NewmaxLogo';
import { WAREHOUSE_CONFIG } from '../data/mockData';

export const VisitorHeader: React.FC = () => {
  const { setCurrentPage, currentPage } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigateToSection = (sectionId: string) => {
    if (currentPage !== '/' && currentPage !== 'home') {
      setCurrentPage('/');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs select-none" dir="rtl">
      {/* Main Visitor Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Identity */}
          <button
            type="button"
            onClick={() => setCurrentPage('/')}
            className="text-right cursor-pointer focus:outline-none flex items-center gap-2"
          >
            <NewmaxLogo size="md" />
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-700">
            <button
              type="button"
              onClick={() => {
                setCurrentPage('/');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`transition-colors hover:text-sky-600 cursor-pointer ${
                currentPage === '/' || currentPage === 'home' ? 'text-sky-600 font-bold' : ''
              }`}
            >
              الرئيسية
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('about-us')}
              className="transition-colors hover:text-sky-600 cursor-pointer text-slate-600"
            >
              من نحن
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('services')}
              className="transition-colors hover:text-sky-600 cursor-pointer text-slate-600"
            >
              خدماتنا
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('how-it-works')}
              className="transition-colors hover:text-sky-600 cursor-pointer text-slate-600"
            >
              كيف تعمل المنصة
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('contact-us')}
              className="transition-colors hover:text-sky-600 cursor-pointer text-slate-600"
            >
              تواصل معنا
            </button>
          </nav>

          {/* Prominent Login & Apply CTAs */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Login Button */}
            <button
              type="button"
              onClick={() => setCurrentPage('/login')}
              className={`px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                currentPage === '/login' || currentPage === 'login'
                  ? 'bg-sky-50 text-sky-700 border-sky-300 shadow-xs'
                  : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300 hover:border-slate-400 shadow-2xs'
              }`}
            >
              <LogIn className="w-4 h-4 text-sky-600" />
              <span>تسجيل الدخول</span>
            </button>

            {/* Accreditation Apply Button */}
            <button
              type="button"
              onClick={() => setCurrentPage('/apply')}
              className={`px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
                currentPage === '/apply' || currentPage === 'apply'
                  ? 'bg-sky-800 text-white ring-2 ring-sky-500/50'
                  : 'bg-[#0072CE] hover:bg-[#005FA8] text-white'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>طلب اعتماد صيدلية</span>
            </button>

            {/* Mobile Hamburger Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden cursor-pointer"
              aria-label="القائمة"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-3 border-t border-slate-100 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setCurrentPage('/');
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setMobileMenuOpen(false);
              }}
              className="text-right px-3 py-2 text-sm font-bold text-sky-700 hover:bg-slate-50 rounded-lg"
            >
              الرئيسية
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('about-us')}
              className="text-right px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              من نحن
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('services')}
              className="text-right px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              خدماتنا
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('how-it-works')}
              className="text-right px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              كيف تعمل المنصة
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('contact-us')}
              className="text-right px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              تواصل معنا
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
