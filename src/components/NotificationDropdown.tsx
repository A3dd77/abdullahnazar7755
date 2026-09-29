import React, { useState, useRef, useEffect } from 'react';
import { 
  Bell, CheckCircle2, AlertCircle, Package, Truck, 
  Check, Trash2, ArrowUpRight, Clock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { InAppNotification } from '../types';

export const NotificationDropdown: React.FC = () => {
  const { 
    notifications, 
    unreadNotificationCount, 
    markNotificationAsRead, 
    clearAllNotifications, 
    openOrderDetails, 
    orders 
  } = useApp();

  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'orders'>('all');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (notif: InAppNotification) => {
    markNotificationAsRead(notif.id);
    if (notif.orderId) {
      const found = orders.find((o) => o.id === notif.orderId);
      if (found) {
        openOrderDetails(found);
        setIsOpen(false);
      }
    }
  };

  const getNotificationIcon = (type: InAppNotification['type']) => {
    switch (type) {
      case 'order_approved':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'order_rejected':
        return <AlertCircle className="w-4 h-4 text-rose-600" />;
      case 'order_modified':
        return <AlertCircle className="w-4 h-4 text-amber-600" />;
      case 'order_dispatched':
      case 'order_delivered':
        return <Truck className="w-4 h-4 text-blue-600" />;
      case 'new_order':
      default:
        return <Package className="w-4 h-4 text-teal-600" />;
    }
  };

  const filteredNotifications = notifications.filter((notif) => {
    if (filter === 'unread') return !notif.read;
    if (filter === 'orders') return Boolean(notif.orderId);
    return true;
  });

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center cursor-pointer shadow-2xs"
        title="الإشعارات والتنبيهات"
        aria-label="الإشعارات"
      >
        <Bell className="w-5 h-5 text-slate-700" />
        {unreadNotificationCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] font-mono font-bold rounded-full w-5 h-5 flex items-center justify-center ring-2 ring-white animate-pulse">
            {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
          </span>
        )}
      </button>

      {/* Mobile Backdrop to close */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/30 sm:hidden z-40 backdrop-blur-xs"
          onClick={() => setIsOpen(false)}
        />
      )}

      {isOpen && (
        <div
          className="fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:left-0 sm:top-full sm:mt-2 w-auto sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-2xl z-50 text-right overflow-hidden animate-in fade-in zoom-in-95 max-h-[85vh] flex flex-col"
          dir="rtl"
        >
          {/* Header */}
          <div className="p-3.5 border-b border-slate-100 bg-slate-50/70">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm">الإشعارات والتنبيهات</span>
                {unreadNotificationCount > 0 && (
                  <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                    {unreadNotificationCount} غير مقروء
                  </span>
                )}
              </div>

              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllNotifications}
                  className="text-[11px] text-slate-400 hover:text-rose-600 flex items-center gap-1 transition-colors cursor-pointer"
                  title="مسح كافة الإشعارات"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>مسح الكل</span>
                </button>
              )}
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 mt-2.5">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
                  filter === 'all'
                    ? 'bg-teal-700 text-white shadow-2xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                الكل ({notifications.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('unread')}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
                  filter === 'unread'
                    ? 'bg-teal-700 text-white shadow-2xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                غير المقروءة ({unreadNotificationCount})
              </button>
              <button
                type="button"
                onClick={() => setFilter('orders')}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
                  filter === 'orders'
                    ? 'bg-teal-700 text-white shadow-2xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                الطلبيات
              </button>
            </div>
          </div>

          {/* List */}
          <div className="overflow-y-auto divide-y divide-slate-100 flex-1 max-h-96">
            {filteredNotifications.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                <Bell className="w-9 h-9 mx-auto mb-2 text-slate-300 stroke-1" />
                <span>لا توجد إشعارات تطابق التصفية المحددة</span>
              </div>
            ) : (
              filteredNotifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`p-3.5 hover:bg-slate-50 transition-colors cursor-pointer flex items-start gap-3 ${
                    !notif.read ? 'bg-teal-50/50' : 'bg-white'
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
                    {getNotificationIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className={`text-xs truncate ${!notif.read ? 'font-black text-slate-900' : 'font-medium text-slate-700'}`}>
                        {notif.title}
                      </h4>
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-teal-600 shrink-0"></span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">
                      {notif.message}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mt-2">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {notif.timestamp}
                      </span>
                      {notif.orderId && (
                        <span className="text-teal-700 font-bold flex items-center gap-0.5 hover:underline">
                          عرض الطلبية
                          <ArrowUpRight className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Action */}
          {notifications.length > 0 && (
            <div className="p-2 border-t border-slate-100 bg-slate-50 text-center">
              <button
                type="button"
                onClick={() => {
                  notifications.forEach((n) => markNotificationAsRead(n.id));
                  setIsOpen(false);
                }}
                className="text-[11px] font-bold text-teal-700 hover:text-teal-800 transition-colors py-1 px-3 cursor-pointer"
              >
                تحديد جميع الإشعارات كمقروءة ✓
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
