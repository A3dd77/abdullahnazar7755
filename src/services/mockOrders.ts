import { Order, OrderItem, OrderStatus } from '../types';

export const mockOrderService = {
  async getOrders(orders: Order[], pharmacyId?: string): Promise<Order[]> {
    if (pharmacyId) {
      return orders.filter((o) => o.pharmacyId === pharmacyId);
    }
    return orders;
  },

  async getOrderById(orders: Order[], id: string): Promise<Order | undefined> {
    return orders.find((o) => o.id === id);
  },

  async approveOrder(orders: Order[], orderId: string): Promise<{ updatedOrders: Order[]; approvedOrder?: Order }> {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return { updatedOrders: orders };

    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const updatedOrder: Order = {
      ...target,
      status: 'تم اعتماد الطلب',
      timeline: target.timeline ? [
        ...target.timeline.map((step) => step.status === 'قيد المراجعة' ? { ...step, completed: true, current: false } : step),
        {
          status: 'تم اعتماد الطلب',
          title: 'تم اعتماد الطلب من إدارة مستودع NEWMAX',
          timestamp: now,
          actor: 'قسم مبيعات المستودع',
          completed: true,
          current: true,
        },
      ] : undefined,
      activityLog: [
        ...(target.activityLog || []),
        {
          id: `act-${Date.now()}`,
          timestamp: now,
          action: 'اعتماد الطلب',
          details: 'تمت مراجعة الكميات واعتماد الطلب رسميًا للتجهيز في المستودع',
          performedBy: 'إدارة المستودع (Admin)',
        },
      ],
    };

    return {
      updatedOrders: orders.map((o) => (o.id === orderId ? updatedOrder : o)),
      approvedOrder: updatedOrder,
    };
  },

  async rejectOrder(
    orders: Order[],
    orderId: string,
    reason: string,
    rejectionNotes?: string
  ): Promise<{ updatedOrders: Order[]; rejectedOrder?: Order }> {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return { updatedOrders: orders };

    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const updatedOrder: Order = {
      ...target,
      status: 'مرفوض',
      rejectionReason: reason,
      rejectionNotes: rejectionNotes || reason,
      timeline: target.timeline ? [
        ...target.timeline,
        {
          status: 'مرفوض',
          title: `تم رفض الطلب: ${reason}`,
          timestamp: now,
          actor: 'إدارة المستودع',
          completed: true,
          current: true,
          note: rejectionNotes,
        },
      ] : undefined,
      activityLog: [
        ...(target.activityLog || []),
        {
          id: `act-${Date.now()}`,
          timestamp: now,
          action: 'رفض الطلب',
          details: `السبب: ${reason} - ${rejectionNotes || ''}`,
          performedBy: 'إدارة المستودع (Admin)',
        },
      ],
    };

    return {
      updatedOrders: orders.map((o) => (o.id === orderId ? updatedOrder : o)),
      rejectedOrder: updatedOrder,
    };
  },

  async modifyOrderItems(
    orders: Order[],
    orderId: string,
    updatedItems: OrderItem[],
    modificationNote: string
  ): Promise<{ updatedOrders: Order[]; modifiedOrder?: Order }> {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return { updatedOrders: orders };

    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newItemsTotal = updatedItems.reduce((sum, item) => sum + item.subtotal, 0);
    const newFinalTotal = newItemsTotal - (target.discount || 0) + (target.deliveryFee || 0);

    const updatedOrder: Order = {
      ...target,
      items: updatedItems,
      itemsTotal: newItemsTotal,
      totalAmount: newFinalTotal,
      wasModifiedByWarehouse: true,
      modificationNote,
      status: 'بانتظار تعديل الصيدلية',
      activityLog: [
        ...(target.activityLog || []),
        {
          id: `act-${Date.now()}`,
          timestamp: now,
          action: 'تعديل بنود الطلبية',
          details: `تم تعديل الأصناف/الكميات بواسطة إدارة المستودع: ${modificationNote}`,
          performedBy: 'إدارة المستودع (Admin)',
        },
      ],
    };

    return {
      updatedOrders: orders.map((o) => (o.id === orderId ? updatedOrder : o)),
      modifiedOrder: updatedOrder,
    };
  },
};
