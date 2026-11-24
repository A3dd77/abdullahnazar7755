import React from 'react';
import { Home, Package, Zap, ShoppingBag, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const MobileBottomNav: React.FC = () => {
  const {
    currentPage,
    setCurrentPage,
    cartTotalCount,
    setIsCartDrawerOpen,
    userRole,
  } = useApp();

  const handleAccountClick = () => {
    if (userRole === 'admin') {
      setCurrentPage('admin');
    } else if (userRole === 'pharmacy') {
      setCurrentPage('dashboard');
    } else {
      setCurrentPage('login');
    }
  };

  const navItems = [
    {
      id: 'home',
      label: 'الرئيسية',
      icon: Home,
      onClick: () => setCurrentPage('home'),
      isActive: currentPage === 'home',
    },
    {
      id: 'products',
      label: 'المنتجات',
      icon: Package,
      onClick: () => setCurrentPage('products'),
      isActive: currentPage === 'products',
    },
    {
      id: 'quick-order',
      label: 'طلب سريع',
      icon: Zap,
      onClick: () => setCurrentPage('quick-order'),
      isActive: currentPage === 'quick-order',
      highlight: true,
    },
    {
      id: 'cart',
      label: 'السلة',
      icon: ShoppingBag,
      onClick: () => setCurrentPage('cart'),
      isActive: currentPage === 'cart' || currentPage === '/store/cart' || currentPage === '/cart',
      badge: cartTotalCount > 0 ? cartTotalCount : undefined,
    },
    {
      id: 'account',
      label: userRole === 'pharmacy' ? 'صيدليتي' : userRole === 'admin' ? 'الإدارة' : 'حسابي',
      icon: User,
      onClick: handleAccountClick,
      isActive: ['dashboard', 'profile', 'admin', 'login', 'orders', 'invoices'].includes(currentPage),
    },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-1.5 pt-1 pb-[calc(4px+env(safe-area-inset-bottom))] shadow-lg select-none"
      dir="rtl"
    >
      <div className="flex items-center justify-around min-h-10">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`flex flex-col items-center justify-center py-0.5 px-1.5 rounded-lg transition-all relative ${
                item.isActive
                  ? 'text-teal-800 font-bold'
                  : 'text-slate-500 hover:text-slate-900 font-medium'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-[18px] h-[18px] ${
                    item.highlight ? 'text-amber-600' : ''
                  }`}
                />
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2 bg-teal-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center font-mono ring-2 ring-white">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span className="text-[9px] mt-0.5 whitespace-nowrap">{item.label}</span>
              {item.isActive && (
                <span className="w-1 h-1 rounded-full bg-teal-600 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
