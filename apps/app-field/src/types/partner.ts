import { colors } from '../../../lib/tokens';

/**
 * Partner Onboarding Types for Field Agent
 */

export interface Partner {
  id: string;
  phoneNumber: string;
  name?: string;
  email?: string;
  businessName?: string;
  businessType?: string;
  status: PartnerStatus;
  kycStatus?: KYCStatus;
  documents?: Document[];
  store?: Store;
  createdAt: string;
  updatedAt: string;
}

export type PartnerStatus =
  | 'intake'
  | 'kyc_pending'
  | 'kyc_verified'
  | 'documents_pending'
  | 'store_setup'
  | 'pending_approval'
  | 'approved'
  | 'rejected';

export type KYCStatus = 'pending' | 'verified' | 'rejected';

export interface Document {
  id: string;
  type: DocumentType;
  name: string;
  url?: string;
  status: 'pending' | 'verified' | 'rejected';
  uploadedAt?: string;
  verifiedAt?: string;
}

export type DocumentType =
  | 'id_card'
  | 'business_license'
  | 'tax_certificate'
  | 'bank_statement'
  | 'other';

export interface Store {
  id: string;
  partnerId: string;
  name: string;
  nameAr?: string;
  address: Address;
  coordinates?: {
    lat: number;
    lng: number;
  };
  phoneNumber?: string;
  email?: string;
  operatingHours?: OperatingHours;
  status: 'draft' | 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  street: string;
  city: string;
  district?: string;
  building?: string;
  floor?: string;
  apartment?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface OperatingHours {
  [key: string]: {
    open: string;
    close: string;
    enabled: boolean;
  };
}

export interface PartnerIntakeRequest {
  phoneNumber: string;
  name: string;
  email?: string;
  businessName: string;
  businessType: string;
}

export interface KYCRequest {
  idNumber: string;
  idType: 'national_id' | 'passport' | 'business_id';
  idExpiryDate?: string;
  taxNumber?: string;
}

export interface DocumentUploadRequest {
  type: DocumentType;
  file: any;
  name: string;
}

export interface StoreCreateRequest {
  name: string;
  nameAr?: string;
  address: Address;
  phoneNumber?: string;
  email?: string;
  operatingHours?: OperatingHours;
}
