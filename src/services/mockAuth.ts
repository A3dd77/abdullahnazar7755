import { DEMO_CREDENTIALS } from '../data/mockData';
import { PharmacyAccount, UserRole } from '../types';

export interface AuthSession {
  role: UserRole;
  userEmail: string;
  pharmacy?: PharmacyAccount | null;
  adminName?: string;
  token?: string;
}

export const mockAuthService = {
  async login(identifier: string, password: string, pharmacies: PharmacyAccount[]): Promise<{
    success: boolean;
    role?: UserRole;
    pharmacy?: PharmacyAccount;
    message?: string;
  }> {
    const cleanId = identifier.trim().toLowerCase();
    const cleanPass = password.trim();

    // 1. Check Admin Credentials
    if (
      (cleanId === 'admin@newmax.demo' && cleanPass === 'Admin123!') ||
      (cleanId === 'admin@medlink.demo' && cleanPass === 'Admin123!') ||
      (cleanId === 'admin' && cleanPass === 'admin123') ||
      (cleanId === 'demo-admin' && cleanPass === 'admin123') ||
      (cleanId === 'medlink-admin' && cleanPass === 'admin123')
    ) {
      return {
        success: true,
        role: 'admin',
        message: 'تم تسجيل الدخول بنجاح إلى إدارة مستودع NEWMAX',
      };
    }

    // 2. Check Standard Pharmacy Demo Account (pharmacy@newmax.demo / Pharmacy123!)
    if (
      (cleanId === 'pharmacy@newmax.demo' && cleanPass === 'Pharmacy123!') ||
      (cleanId === 'pharmacy@medlink.demo' && cleanPass === 'Pharmacy123!') ||
      (cleanId === 'pharmacy' && cleanPass === 'demo123') ||
      (cleanId === 'demo-pharmacy' && cleanPass === 'demo123')
    ) {
      const defaultPharmacy = pharmacies.find((p) => p.id === 'pharm-01') || pharmacies[0];
      return {
        success: true,
        role: 'pharmacy',
        pharmacy: defaultPharmacy,
        message: `مرحباً ${defaultPharmacy.pharmacistName} - تم تسجيل الدخول لصيدلية ${defaultPharmacy.name}`,
      };
    }

    // 3. Check against registered pharmacies list (by username, email, customerId, or phone)
    const matchedPharmacy = pharmacies.find((p) => {
      const matchName = p.username && p.username.toLowerCase() === cleanId;
      const matchCust = p.customerId.toLowerCase() === cleanId;
      const matchPhone = p.phone === cleanId || p.whatsapp === cleanId;
      const matchPass = p.password ? p.password === cleanPass : cleanPass === 'demo123' || cleanPass === 'Pharmacy123!';
      return (matchName || matchCust || matchPhone) && matchPass;
    });

    if (matchedPharmacy) {
      return {
        success: true,
        role: 'pharmacy',
        pharmacy: matchedPharmacy,
        message: `مرحباً د. ${matchedPharmacy.pharmacistName} - صيدلية ${matchedPharmacy.name}`,
      };
    }

    return {
      success: false,
      message: 'بيانات الدخول غير صحيحة، يرجى التحقق من اسم المستخدم وكلمة المرور.',
    };
  },
};
