import { Invoice, Order, PharmacyAccount, Product } from '../types';

export interface AlAmeenExportOptions {
  delimiter?: ',' | ';';
  format?: 'sales_invoices' | 'journal_vouchers';
  includeHeader?: boolean;
}

/**
 * Escapes a CSV value according to standard RFC 4180 rules
 */
function escapeCsvValue(val: string | number | undefined | null, delimiter: string = ','): string {
  if (val === undefined || val === null) return '';
  const str = String(val).trim();
  // If string contains delimiter, newline, or double quotes, wrap in quotes
  if (str.includes(delimiter) || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates Al-Ameen 10 Sales Invoices CSV (ملف استيراد فواتير مبيعات الأمين 10)
 * Each row corresponds to an invoice item line ready for Al-Ameen 10 Import wizard
 */
export function generateAlAmeenSalesInvoiceCSV(
  invoices: Invoice[],
  orders: Order[],
  products: Product[],
  pharmacies: PharmacyAccount[],
  options: AlAmeenExportOptions = {}
): { csvString: string; rowCount: number; invoiceCount: number } {
  const delimiter = options.delimiter || ',';
  const includeHeader = options.includeHeader ?? true;

  // Al-Ameen 10 Standard Sales Invoice Import Headers (Arabic + Field Identification)
  const headers = [
    'نمط الفاتورة',
    'رقم الفاتورة',
    'تاريخ الفاتورة',
    'تاريخ الاستحقاق',
    'رمز حساب العميل',
    'اسم العميل',
    'رمز المستودع',
    'اسم المستودع',
    'رمز المادة بالأمين',
    'الاسم التجاري للمادة',
    'الاسم العلمي',
    'المعمل والجهة الصانعة',
    'الوحدة',
    'الكمية',
    'السعر الإفرادي',
    'الحسم',
    'القيمة الإجمالية',
    'العملة',
    'سعر التعادل',
    'رقم السند المحاسبي',
    'مرجع الطلبية',
    'مندوب المبيعات',
    'حالة السداد',
    'البيان والملاحظات',
  ];

  const rows: string[][] = [];

  for (const inv of invoices) {
    // Find matching order
    const order = orders.find((o) => o.id === inv.orderId || o.id === `ORD-${inv.id.replace('INV-', '')}`);
    // Find matching pharmacy
    const pharmacy = pharmacies.find((p) => p.id === inv.pharmacyId || p.customerId === inv.customerId);

    const customerAccountCode = pharmacy?.alAmeenAccountId || inv.customerId || 'ACC-4491';
    const customerName = inv.pharmacyName || pharmacy?.name || 'صيدلية معتمدة';
    const warehouseCode = 'WH-01';
    const warehouseName = 'مستودع الأدوية المركزي - دمشق';
    const salesRep = pharmacy?.salesRep || 'أحمد الشامي';
    const voucherNumber = inv.alAmeenVoucher || `VCH-${inv.id.replace('INV-', '')}`;
    const formattedDate = inv.date ? inv.date.replace(/-/g, '/') : '2026/09/14';
    const formattedDueDate = inv.dueDate ? inv.dueDate.replace(/-/g, '/') : '2026/10/14';

    if (order && order.items && order.items.length > 0) {
      for (const item of order.items) {
        // Find product to get official Al-Ameen Item Code
        const product = products.find((p) => p.id === item.productId || p.name === item.productName);
        const alAmeenCode = product?.alAmeenCode || `ITM-${item.productId?.toUpperCase() || 'PHARM'}`;
        const unitPrice = item.unitPrice || 0;
        const qty = item.quantity || 1;
        const subtotal = item.subtotal || unitPrice * qty;

        rows.push([
          'فاتورة مبيعات',
          inv.id,
          formattedDate,
          formattedDueDate,
          customerAccountCode,
          customerName,
          warehouseCode,
          warehouseName,
          alAmeenCode,
          item.productName,
          item.scientificName || product?.scientificName || '',
          item.manufacturer || product?.manufacturer || '',
          item.unit || product?.unit || 'علبة',
          String(qty),
          String(unitPrice),
          '0',
          String(subtotal),
          'ل.س',
          '1',
          voucherNumber,
          order.id,
          salesRep,
          inv.status,
          `توريد أدوية ومستحضرات طبية - منصة NEWMAX (طلب ${order.id})`,
        ]);
      }
    } else {
      // Fallback row if order items are not directly found
      const total = inv.totalAmount || inv.amount || 0;
      rows.push([
        'فاتورة مبيعات',
        inv.id,
        formattedDate,
        formattedDueDate,
        customerAccountCode,
        customerName,
        warehouseCode,
        warehouseName,
        'ITM-GEN-001',
        'مستحضرات دوائية وصيدلانية مجمعة',
        'Pharmaceutical Wholesale Batch',
        'مستودع NEWMAX المركزي',
        'مجموعة',
        '1',
        String(total),
        '0',
        String(total),
        'ل.س',
        '1',
        voucherNumber,
        inv.orderId || inv.id,
        salesRep,
        inv.status,
        `فاتورة توريد دوائي للصيدلية - منصة NEWMAX`,
      ]);
    }
  }

  const lines: string[] = [];
  if (includeHeader) {
    lines.push(headers.map((h) => escapeCsvValue(h, delimiter)).join(delimiter));
  }
  for (const row of rows) {
    lines.push(row.map((cell) => escapeCsvValue(cell, delimiter)).join(delimiter));
  }

  return {
    csvString: lines.join('\r\n'),
    rowCount: rows.length,
    invoiceCount: invoices.length,
  };
}

/**
 * Generates Al-Ameen 10 Journal Vouchers CSV (ملف استيراد سندات القيد بالأمين 10)
 * Formatted for importing journal entries into Al-Ameen accounting ledger
 */
export function generateAlAmeenJournalVouchersCSV(
  invoices: Invoice[],
  pharmacies: PharmacyAccount[],
  options: AlAmeenExportOptions = {}
): { csvString: string; rowCount: number; invoiceCount: number } {
  const delimiter = options.delimiter || ',';
  const includeHeader = options.includeHeader ?? true;

  const headers = [
    'نمط السند',
    'رقم السند',
    'تاريخ السند',
    'تاريخ الاستحقاق',
    'رقم الفاتورة المرتبطة',
    'رمز الحساب المدين (العميل)',
    'اسم الحساب المدين',
    'رمز الحساب الدائن (المبيعات)',
    'اسم الحساب الدائن',
    'قيمة الفاتورة الإجمالية',
    'المبلغ المسدد نقداً',
    'الرصيد المتبقي ذمة',
    'العملة',
    'سعر التعادل',
    'حالة السداد',
    'مركز الكلفة',
    'البيان المحاسبي',
  ];

  const rows: string[][] = [];

  for (const inv of invoices) {
    const pharmacy = pharmacies.find((p) => p.id === inv.pharmacyId || p.customerId === inv.customerId);
    const voucherNumber = inv.alAmeenVoucher || `VCH-${inv.id.replace('INV-', '')}`;
    const formattedDate = inv.date ? inv.date.replace(/-/g, '/') : '2026/09/14';
    const formattedDueDate = inv.dueDate ? inv.dueDate.replace(/-/g, '/') : '2026/10/14';
    const customerAccountCode = pharmacy?.alAmeenAccountId || inv.customerId || 'ACC-4491';
    const customerName = inv.pharmacyName || pharmacy?.name || 'صيدلية معتمدة';
    const total = inv.totalAmount || inv.amount || 0;

    rows.push([
      'سند قيد مبيعات',
      voucherNumber,
      formattedDate,
      formattedDueDate,
      inv.id,
      customerAccountCode,
      customerName,
      '411001',
      'مبيعات أدوية ومستحضرات المستودع',
      String(total),
      String(inv.paidAmount || 0),
      String(inv.remainingAmount || 0),
      'ل.س',
      '1',
      inv.status,
      'CC-SALES-01',
      `قيد فاتورة مبيعات صيدلانية رقم ${inv.id} - ${customerName}`,
    ]);
  }

  const lines: string[] = [];
  if (includeHeader) {
    lines.push(headers.map((h) => escapeCsvValue(h, delimiter)).join(delimiter));
  }
  for (const row of rows) {
    lines.push(row.map((cell) => escapeCsvValue(cell, delimiter)).join(delimiter));
  }

  return {
    csvString: lines.join('\r\n'),
    rowCount: rows.length,
    invoiceCount: invoices.length,
  };
}

/**
 * Triggers a browser download of a CSV string with UTF-8 BOM so Excel & Al-Ameen
 * open Arabic text seamlessly without encoding corruption.
 */
export function downloadAlAmeenCSV(csvContent: string, fileName: string): void {
  // UTF-8 BOM (\uFEFF) ensures Excel and Windows applications (Al-Ameen 10) correctly detect UTF-8 encoding
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
