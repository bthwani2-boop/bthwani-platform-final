import { create } from 'zustand';
import { Service, ServiceCode } from '../types';
import { colors } from '../../../lib/tokens';


interface AppState {
  services: Service[];
  selectedService: ServiceCode | null;
  // Actions
  setServices: (services: Service[]) => void;
  setSelectedService: (service: ServiceCode | null) => void;
  isServiceEnabled: (code: ServiceCode) => boolean;
}

const defaultServices: Service[] = [
  {
    code: 'DSH',
    name: 'Delivery & Shopping',
    nameAr: 'التسوق والتوصيل',
    enabled: true,
  },
  {
    code: 'KNZ',
    name: 'Marketplace',
    nameAr: 'السوق',
    enabled: true,
  },
  {
    code: 'AMN',
    name: 'Safe Taxi',
    nameAr: 'النقل الآمن',
    enabled: true,
  },
  {
    code: 'WLT',
    name: 'Wallet',
    nameAr: 'المحفظة',
    enabled: true,
  },
  {
    code: 'ARB',
    name: 'Escrow & Bookings',
    nameAr: 'العربون والحجوزات',
    enabled: true,
  },
  {
    code: 'KWD',
    name: 'Jobs Platform',
    nameAr: 'منصة الكوادر',
    enabled: true,
  },
  {
    code: 'MRF',
    name: 'Lost & Found',
    nameAr: 'المنوعات',
    enabled: true,
  },
  {
    code: 'ESF',
    name: 'Blood Donation',
    nameAr: 'التبرع بالدم',
    enabled: true,
  },
  {
    code: 'SND',
    name: 'On-demand Services',
    nameAr: 'الخدمات الفورية',
    enabled: true,
  },
];

export const useAppStore = create<AppState>((set, get) => ({
  services: defaultServices,
  selectedService: null,

  setServices: (services: Service[]) => {
    set({ services });
  },

  setSelectedService: (service: ServiceCode | null) => {
    set({ selectedService: service });
  },

  isServiceEnabled: (code: ServiceCode) => {
    const service = get().services.find(s => s.code === code);
    return service?.enabled || false;
  },
}));
