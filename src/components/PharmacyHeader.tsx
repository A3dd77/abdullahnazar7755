import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShoppingCart,
  User,
  LogOut,
  Package,
  CreditCard,
  Phone,
  Search,
  ChevronDown,
  Clock,
  Building2,
  FileText,
  LayoutGrid,
} from 'lucide-react';
import { NewmaxLogo } from './NewmaxLogo';
import { NotificationDropdown } from './NotificationDropdown';
import { WAREHOUSE_CONFIG } from '../data/mockData';

export const PharmacyHeader: React.FC = () => {
  const {
    currentPage,
    setCurrentPage,
    currentPharmacy,
    logout,
    cartTotalCount,
    cartSubtotal,
    formatCurrency,
    setIsCartDrawerOpen,
    searchQuery,
    setSearchQuery,
  } = useApp();

  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery || '');

  const navigate = (page: string) => {
    setCurrentPage(page as any);
    setAccountDropdownOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(localSearch);
    if (currentPage !== '/store/products' && currentPage !== 'products') {
      setCurrentPage('/store/products');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs select-none" dir="rtl">
      {/* Main Pharmacy B2B Header */}
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-3">
          {/* Logo & Store Identity */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/store')}
              className="text-right cursor-pointer focus:outline-none flex items-center gap-2"
            >
              <NewmaxLogo size="sm" />
            </button>
          </div>

          {/* Quick Search Bar */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-2">
            <div className="relative w-full">
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="ابحث بالاسم التجاري، العلمي، المادة الفعالة، أو الباركود..."
                className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-slate-100 border border-slate-200 focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20 transition-all outline-none"
              />
              <button
                type="submit"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-sky-700 cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Navigation Links for Pharmacy */}
          <nav className="hidden lg:flex items-center gap-1">
            <button
              type="button"
              onClick={() => navigate('/store')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                currentPage === '/store' || currentPage === 'home'
                  ? 'bg-sky-50 text-sky-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              المتجر الرئيسي
            </button>

            <button
              type="button"
              onClick={() => navigate('/store/products')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                currentPage === '/store/products' || currentPage === 'products'
                  ? 'bg-sky-50 text-sky-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>دليل الأدوية والتصنيفات</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/store/orders')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                currentPage === '/store/orders' || currentPage === 'orders'
                  ? 'bg-sky-50 text-sky-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>طلبياتي</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/store/profile')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                currentPage === '/store/profile' || currentPage === 'profile'
                  ? 'bg-sky-50 text-sky-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>كشف الحساب والائتمان</span>
            </button>
          </nav>

          {/* Right Action Icons (Notifications + Cart + Account) */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* In-app notifications */}
            <NotificationDropdown />

            {/* Shopping Cart Button */}
            <button
              type="button"
              onClick={() => navigate('/store/cart')}
              className="relative p-1.5 sm:p-2 rounded-xl bg-slate-100 hover:bg-sky-50 hover:text-sky-800 text-slate-700 transition-colors flex items-center gap-2 cursor-pointer"
              title="شاشة سلة طلبيات الجملة"
            >
              <ShoppingCart className="w-[18px] h-[18px] sm:w-5 sm:h-5 text-sky-600" />
              {cartTotalCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 bg-amber-500 text-slate-950 text-[11px] font-black rounded-full flex items-center justify-center shadow-xs">
                  {cartTotalCount}
                </span>
              )}
              <span className="hidden xl:inline text-xs font-bold font-mono text-slate-800">
                {formatCurrency(cartSubtotal)}
              </span>
            </button>

            {/* Pharmacy Account Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountDropdownOpen(!accountDropdownOpen)}
                className="flex items-center gap-1.5 p-1 sm:px-2.5 sm:py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors text-right cursor-pointer"
              >
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-sky-100 text-sky-800 flex items-center justify-center font-bold text-xs shrink-0">
                  <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <div className="hidden sm:block text-right">
                  <div className="text-xs font-bold text-slate-900 line-clamp-1">
                    {currentPharmacy?.name || 'حساب الصيدلية'}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    د. {currentPharmacy?.pharmacistName || 'الصيدلي المسؤول'}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Account Dropdown */}
              {accountDropdownOpen && (
                <div className="absolute left-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 text-right animate-in fade-in slide-in-from-top-2">
                  <div className="p-2 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900">{currentPharmacy?.name}</p>
                    <p className="text-[11px] text-slate-500 font-mono">كود: {currentPharmacy?.customerId}</p>
                    <p className="text-[11px] text-slate-500">ترخيص: {currentPharmacy?.licenseNumber}</p>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => navigate('/store/profile')}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 rounded-xl cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 text-sky-600" />
                      <span>الملف التعريفي للصيدلية</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/store/orders')}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 rounded-xl cursor-pointer"
                    >
                      <Package className="w-3.5 h-3.5 text-sky-600" />
                      <span>سجل الطلبيات والفواتير</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/store/profile')}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 rounded-xl cursor-pointer"
                    >
                      <CreditCard className="w-3.5 h-3.5 text-sky-600" />
                      <span>بيانات السقف الائتماني</span>
                    </button>
                  </div>

                  <div className="pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>تسجيل الخروج</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
