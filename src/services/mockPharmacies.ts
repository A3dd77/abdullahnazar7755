import { PharmacyAccount } from '../types';

export interface AccreditationFormData {
  pharmacyName: string;
  pharmacistName: string;
  phone: string;
  whatsapp?: string;
  email: string;
  city: string;
  address: string;
  licenseNumber: string;
  notes?: string;
  documentName?: string;
}

export const mockPharmacyService = {
  async getPharmacies(pharmacies: PharmacyAccount[]): Promise<PharmacyAccount[]> {
    return pharmacies;
  },

  async getPharmacyById(pharmacies: PharmacyAccount[], id: string): Promise<PharmacyAccount | undefined> {
    return pharmacies.find((p) => p.id === id);
  },

  async submitAccreditation(
    pharmacies: PharmacyAccount[],
    formData: AccreditationFormData
  ): Promise<{ updatedPharmacies: PharmacyAccount[]; newPharmacy: PharmacyAccount }> {
    const newId = `pharm-${Date.now().toString().slice(-4)}`;
    const randomCustId = `REQ-${Math.floor(1000 + Math.random() * 9000)}`;

    const newPharmacy: PharmacyAccount = {
      id: newId,
      name: formData.pharmacyName,
      customerId: randomCustId,
      alAmeenAccountId: 'قيد الربط',
      licenseNumber: formData.licenseNumber,
      pharmacistName: formData.pharmacistName,
      phone: formData.phone,
      whatsapp: formData.whatsapp || formData.phone,
      address: formData.address,
      city: formData.city,
      creditLimit: 0,
      currentBalance: 0,
      status: 'pending',
      lastOrderDate: 'لم يسبق الطلب',
      salesRep: 'غير مخصص بعد',
      registrationDate: new Date().toISOString().split('T')[0],
      accreditationNotes: formData.notes || 'طلب اعتماد إلكتروني جديد عبر منصة NEWMAX',
      username: formData.email.split('@')[0],
      password: 'Pharmacy123!',
    };

    return {
      updatedPharmacies: [newPharmacy, ...pharmacies],
      newPharmacy,
    };
  },

  async approveAccreditation(
    pharmacies: PharmacyAccount[],
    pharmacyId: string,
    creditLimit: number = 5000000
  ): Promise<{ updatedPharmacies: PharmacyAccount[]; approvedPharmacy?: PharmacyAccount }> {
    const target = pharmacies.find((p) => p.id === pharmacyId);
    if (!target) return { updatedPharmacies: pharmacies };

    const approvedPharmacy: PharmacyAccount = {
      ...target,
      status: 'active',
      creditLimit,
      alAmeenAccountId: `ACC-${Math.floor(1000 + Math.random() * 9000)}`,
      salesRep: target.salesRep === 'غير مخصص بعد' ? 'فريق المبيعات المركزي' : target.salesRep,
    };

    return {
      updatedPharmacies: pharmacies.map((p) => (p.id === pharmacyId ? approvedPharmacy : p)),
      approvedPharmacy,
    };
  },

  async rejectAccreditation(
    pharmacies: PharmacyAccount[],
    pharmacyId: string,
    reason: string
  ): Promise<{ updatedPharmacies: PharmacyAccount[]; rejectedPharmacy?: PharmacyAccount }> {
    const target = pharmacies.find((p) => p.id === pharmacyId);
    if (!target) return { updatedPharmacies: pharmacies };

    const rejectedPharmacy: PharmacyAccount = {
      ...target,
      status: 'suspended',
      accreditationNotes: `تم رفض الاعتماد: ${reason}`,
    };

    return {
      updatedPharmacies: pharmacies.map((p) => (p.id === pharmacyId ? rejectedPharmacy : p)),
      rejectedPharmacy,
    };
  },
};
