import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShoppingCart,
  User,
  LogOut,
  Menu,
  X,
  FileText,
  Package,
  CreditCard,
  ShieldCheck,
  Phone,
  Layers,
  ChevronDown,
  Zap,
  Building2,
  Settings,
} from 'lucide-react';
import { NewmaxLogo } from './NewmaxLogo';
import { NotificationDropdown } from './NotificationDropdown';
import { WAREHOUSE_CONFIG } from '../data/mockData';

export const Header: React.FC = () => {
  const {
    currentPage,
    setCurrentPage,
    userRole,
    currentPharmacy,
    logout,
    cartTotalCount,
    cartSubtotal,
    formatCurrency,
    setIsCartDrawerOpen,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);

  const navigate = (page: any) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
    setAccountDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs select-none" dir="rtl">
      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Identity */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="text-right cursor-pointer focus:outline-none"
          >
            <NewmaxLogo size="md" />
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            <button
              type="button"
              onClick={() => navigate('home')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                currentPage === 'home'
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              الرئيسية
            </button>

            <button
              type="button"
              onClick={() => navigate('products')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                currentPage === 'products'
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              دليل الأدوية
            </button>

            {/* Quick Order Button with amber accent */}
            <button
              type="button"
              onClick={() => navigate('quick-order')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentPage === 'quick-order'
                  ? 'bg-amber-100 text-amber-900 shadow-xs'
                  : 'text-slate-700 hover:bg-amber-50 hover:text-amber-800'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>طلب سريع</span>
            </button>

            {/* If pharmacy is logged in, show pharmacy quick links */}
            {userRole === 'pharmacy' && (
              <>
                <div className="h-4 w-px bg-slate-200 mx-1"></div>
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                    currentPage === 'dashboard'
                      ? 'bg-teal-50 text-teal-800'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-teal-600" />
                  <span>لوحة الصيدلية</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('orders')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                    currentPage === 'orders'
                      ? 'bg-teal-50 text-teal-800'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Package className="w-3.5 h-3.5 text-teal-600" />
                  <span>طلباتي</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('invoices')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                    currentPage === 'invoices'
                      ? 'bg-teal-50 text-teal-800'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5 text-teal-600" />
                  <span>الفواتير</span>
                </button>
              </>
            )}

            {/* If Admin is logged in */}
            {userRole === 'admin' && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  currentPage === 'admin'
                    ? 'bg-indigo-50 text-indigo-800'
                    : 'text-indigo-700 hover:bg-indigo-50'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>إدارة المستودع</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('contact')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                currentPage === 'contact'
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              اتصل بنا
            </button>
          </nav>

          {/* Right Action Icons & Auth Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Notifications Dropdown */}
            <NotificationDropdown />

            {/* Shopping Cart Trigger Button */}
            <button
              type="button"
              onClick={() => setCurrentPage('cart')}
              className="relative p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-2 cursor-pointer shadow-2xs"
              title="عرض شاشة سلة المشتريات"
            >
              <ShoppingCart className="w-5 h-5 text-teal-700" />
              {cartTotalCount > 0 ? (
                <>
                  <span className="hidden sm:inline text-xs font-mono font-bold text-slate-900">
                    {formatCurrency(cartSubtotal)}
                  </span>
                  <span className="absolute -top-1.5 -right-1.5 bg-teal-600 text-white text-[10px] font-mono font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-xs ring-2 ring-white">
                    {cartTotalCount > 99 ? '99+' : cartTotalCount}
                  </span>
                </>
              ) : (
                <span className="hidden sm:inline text-xs font-medium text-slate-400">السلة فارغة</span>
              )}
            </button>

            {/* Auth Block */}
            {userRole === 'visitor' ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                  <span>زائر</span>
                </span>
                <button
                  type="button"
                  onClick={() => navigate('login')}
                  className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>تسجيل الدخول</span>
                </button>
              </div>
            ) : userRole === 'pharmacy' && currentPharmacy ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountDropdownOpen(!accountDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-2 rounded-xl bg-teal-50 border border-teal-200 hover:bg-teal-100/70 transition-colors cursor-pointer shadow-2xs"
                >
                  <div className="w-7 h-7 rounded-lg bg-teal-700 text-white flex items-center justify-center font-bold text-xs">
                    ص
                  </div>
                  <div className="text-right hidden sm:block">
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1">
                      <span>{currentPharmacy.name}</span>
                      <span className="text-[10px] text-teal-800 bg-teal-100 px-1 py-0.2 rounded font-mono font-bold">
                        {currentPharmacy.customerId}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      رصيد: {formatCurrency(currentPharmacy.currentBalance)}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                </button>

                {/* Dropdown Menu */}
                {accountDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200 shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-[11px] text-slate-400 font-semibold">بوابة الصيدلية المعتمدة</p>
                      <p className="text-xs font-bold text-slate-900">{currentPharmacy.name}</p>
                      <p className="text-[11px] text-teal-700 font-mono font-bold mt-0.5">
                        كود: {currentPharmacy.customerId}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate('dashboard')}
                      className="w-full text-right px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                    >
                      <Layers className="w-4 h-4 text-teal-600" />
                      <span>لوحة الصيدلية</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('profile')}
                      className="w-full text-right px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                    >
                      <Building2 className="w-4 h-4 text-teal-600" />
                      <span>بيانات وتفضيلات الصيدلية</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('orders')}
                      className="w-full text-right px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                    >
                      <Package className="w-4 h-4 text-teal-600" />
                      <span>سجل الطلبيات</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('invoices')}
                      className="w-full text-right px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-teal-600" />
                      <span>كشف الحساب والفواتير</span>
                    </button>

                    <div className="border-t border-slate-100 my-1" />

                    <button
                      type="button"
                      onClick={logout}
                      className="w-full text-right px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>تسجيل الخروج</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-bold cursor-pointer"
                >
                  لوحة الإدارة
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="p-2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  title="خروج"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Mobile hamburger button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="القائمة"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-2 animate-in slide-in-from-top-2 shadow-xl">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="w-full text-right py-2.5 px-3 rounded-xl font-bold text-xs text-slate-800 hover:bg-slate-50"
          >
            الرئيسية
          </button>
          <button
            type="button"
            onClick={() => navigate('products')}
            className="w-full text-right py-2.5 px-3 rounded-xl font-bold text-xs text-slate-800 hover:bg-slate-50"
          >
            دليل الأدوية والمنتجات
          </button>
          <button
            type="button"
            onClick={() => navigate('quick-order')}
            className="w-full text-right py-2.5 px-3 rounded-xl font-bold text-xs text-amber-800 bg-amber-50 flex items-center gap-2"
          >
            <Zap className="w-4 h-4 text-amber-600" />
            <span>طلب سريع بالجملة</span>
          </button>

          {userRole === 'pharmacy' && (
            <>
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="w-full text-right py-2.5 px-3 rounded-xl font-bold text-xs text-teal-800 bg-teal-50"
              >
                لوحة تحكم الصيدلية
              </button>
              <button
                type="button"
                onClick={() => navigate('profile')}
                className="w-full text-right py-2.5 px-3 rounded-xl font-bold text-xs text-slate-800 hover:bg-slate-50"
              >
                بيانات وتفضيلات الصيدلية
              </button>
              <button
                type="button"
                onClick={() => navigate('orders')}
                className="w-full text-right py-2.5 px-3 rounded-xl font-bold text-xs text-slate-800 hover:bg-slate-50"
              >
                طلباتي
              </button>
              <button
                type="button"
                onClick={() => navigate('invoices')}
                className="w-full text-right py-2.5 px-3 rounded-xl font-bold text-xs text-slate-800 hover:bg-slate-50"
              >
                كشف الفواتير والرصيد
              </button>
            </>
          )}

          {userRole === 'admin' && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="w-full text-right py-2.5 px-3 rounded-xl font-bold text-xs text-indigo-800 bg-indigo-50"
            >
              شاشة إدارة المستودع
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('contact')}
            className="w-full text-right py-2.5 px-3 rounded-xl font-bold text-xs text-slate-800 hover:bg-slate-50"
          >
            اتصل بنا واعتماد الصيدليات
          </button>
        </div>
      )}
    </header>
  );
};
