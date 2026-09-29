import { InAppNotification, UserRole } from '../types';

export const mockNotificationService = {
  async getNotifications(notifications: InAppNotification[]): Promise<InAppNotification[]> {
    return notifications;
  },

  async markAsRead(
    notifications: InAppNotification[],
    id: string
  ): Promise<InAppNotification[]> {
    return notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
  },

  async markAllAsRead(notifications: InAppNotification[]): Promise<InAppNotification[]> {
    return notifications.map((n) => ({ ...n, read: true }));
  },

  createNotification(
    title: string,
    message: string,
    type: InAppNotification['type'] = 'general',
    orderId?: string
  ): InAppNotification {
    return {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      orderId,
      title,
      message,
      timestamp: 'الآن',
      read: false,
      type,
    };
  },
};
