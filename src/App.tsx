import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { VisitorHeader } from './components/VisitorHeader';
import { PharmacyHeader } from './components/PharmacyHeader';
import { AdminHeader } from './components/AdminHeader';
import { Footer } from './components/Footer';
import { ProductDetailsModal } from './components/ProductDetailsModal';
import { OrderDetailsModal } from './components/OrderDetailsModal';
import { NewOrderAlertBanner } from './components/NewOrderAlertBanner';

// Pages
import { VisitorLandingPage } from './components/pages/VisitorLandingPage';
import { PharmacyStorePage } from './components/pages/PharmacyStorePage';
import { ApplyPage } from './components/pages/ApplyPage';
import { AccessDeniedPage } from './components/pages/AccessDeniedPage';
import { ProductsPage } from './components/pages/ProductsPage';
import { QuickOrderPage } from './components/pages/QuickOrderPage';
import { CartPage } from './components/pages/CartPage';
import { CheckoutPage } from './components/pages/CheckoutPage';
import { OrderConfirmationPage } from './components/pages/OrderConfirmationPage';
import { LoginPage } from './components/pages/LoginPage';
import { PharmacyProfilePage } from './components/pages/PharmacyProfilePage';
import { OrdersPage } from './components/pages/OrdersPage';
import { InvoicesPage } from './components/pages/InvoicesPage';
import { ContactPage } from './components/pages/ContactPage';
const AdminDashboard = React.lazy(() => import('./components/pages/AdminDashboard').then((module) => ({ default: module.AdminDashboard })));

// Overlays & Utilities
import { WhatsAppPreviewModal } from './components/WhatsAppPreviewModal';
import { Toast } from './components/Toast';
import { MobileBottomNav } from './components/MobileBottomNav';

const AppContent: React.FC = () => {
  const {
    userRole,
    currentPharmacy,
    currentPage,
    selectedProduct,
    setSelectedProduct,
    isProductSpecEditMode,
    setIsProductSpecEditMode,
    selectedOrderForModal,
    closeOrderDetails,
  } = useApp();

  // Scroll to top whenever the active page changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  // Determine Active Header based on Role
  const renderHeader = () => {
    if (userRole === 'admin') {
      return <AdminHeader />;
    }
    if (userRole === 'pharmacy') {
      if (currentPharmacy?.status === 'pending' || currentPharmacy?.status === 'suspended') {
        return <VisitorHeader />;
      }
      return <PharmacyHeader />;
    }
    return <VisitorHeader />;
  };

  // Route & Role Guard logic
  const renderPage = () => {
    // 1. ADMIN ROLE EXPERIENCE (Warehouse Operations)
    if (userRole === 'admin') {
      // If admin attempts to access store shopping routes
      if (
        currentPage === '/store/cart' ||
        currentPage === 'cart' ||
        currentPage === '/store/checkout' ||
        currentPage === 'checkout'
      ) {
        return <AccessDeniedPage reason="pharmacy-only" />;
      }
      // Admin defaults strictly to Admin Dashboard
      return <AdminDashboard />;
    }

    // 2. PHARMACY ROLE EXPERIENCE (B2B Wholesale Store)
    if (userRole === 'pharmacy') {
      // Pending accreditation gate
      if (currentPharmacy?.status === 'pending' || currentPage === '/pending-approval') {
        return <AccessDeniedPage reason="pending" />;
      }

      // Suspended account gate
      if (currentPharmacy?.status === 'suspended' || currentPage === '/suspended') {
        return <AccessDeniedPage reason="suspended" />;
      }

      // Forbidden admin access gate
      if (currentPage === '/admin' || currentPage === 'admin') {
        return <AccessDeniedPage reason="admin-only" />;
      }

      switch (currentPage) {
        case '/store':
        case 'home':
          return <PharmacyStorePage />;
        case '/store/products':
        case 'products':
          return <ProductsPage />;
        case '/store/cart':
        case 'cart':
          return <CartPage />;
        case '/store/checkout':
        case 'checkout':
          return <CheckoutPage />;
        case '/store/confirmation':
        case 'confirmation':
        case 'order_confirmation':
          return <OrderConfirmationPage />;
        case '/store/orders':
        case 'orders':
          return <OrdersPage />;
        case '/store/profile':
        case 'profile':
        case 'dashboard':
          return <PharmacyProfilePage />;
        case 'quick-order':
          return <QuickOrderPage />;
        case 'invoices':
          return <InvoicesPage />;
        case 'contact':
        case 'about':
          return <ContactPage />;
        case '/login':
        case 'login':
          return <PharmacyStorePage />;
        default:
          return <PharmacyStorePage />;
      }
    }

    // 3. PUBLIC VISITOR ROLE EXPERIENCE
    switch (currentPage) {
      case '/':
      case 'home':
        return <VisitorLandingPage />;
      case '/login':
      case 'login':
        return <LoginPage />;
      case '/apply':
      case 'apply':
        return <ApplyPage />;
      case 'contact':
      case 'about':
        return <ContactPage />;
      default:
        // Any store or admin URL attempted by a public visitor gets blocked with clear CTA
        return <AccessDeniedPage reason="visitor-blocked" />;
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-slate-100/70 text-slate-900 font-sans selection:bg-teal-500 selection:text-white pb-12 md:pb-0"
      dir="rtl"
    >
      {/* Role-Specific Header */}
      {renderHeader()}

      {/* Main Role-Protected Content View */}
      <main className="flex-1">
        <React.Suspense fallback={<div className="min-h-[40vh] flex items-center justify-center text-sm text-slate-500">جارٍ تحميل الصفحة...</div>}>
          {renderPage()}
        </React.Suspense>
      </main>

      {/* Product Detail Modal (Only if product selected) */}
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => {
            setSelectedProduct(null);
            setIsProductSpecEditMode(false);
          }}
          initialEditMode={isProductSpecEditMode}
        />
      )}

      {/* Full Order Contents & Management Modal */}
      {selectedOrderForModal && (
        <OrderDetailsModal
          order={selectedOrderForModal}
          onClose={closeOrderDetails}
        />
      )}

      {/* Real-time Order Alert Banner for Admin */}
      {userRole === 'admin' && <NewOrderAlertBanner />}

      {/* WhatsApp Order Preview Modal */}
      <WhatsAppPreviewModal />

      {/* System Toast Notifications */}
      <Toast />

      {/* Mobile Bottom Navigation - Strictly for active Pharmacy */}
      {userRole === 'pharmacy' && currentPharmacy?.status === 'active' && <MobileBottomNav />}

      {/* Role-Specific Footer */}
      {userRole !== 'admin' && userRole !== 'pharmacy' && <Footer />}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
