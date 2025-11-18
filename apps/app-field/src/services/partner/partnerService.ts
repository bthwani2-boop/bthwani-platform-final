import {apiClient} from '../api/client';
import {API_ENDPOINTS} from '../../constants/api';
import {
  Partner,
  PartnerIntakeRequest,
  KYCRequest,
  DocumentUploadRequest,
  StoreCreateRequest,
  Document,
  Store,
} from '../../types/partner';
import {PaginatedResponse} from '../../types';

class PartnerService {
  // Partners
  async getPartners(
    status?: string,
    page = 1,
    limit = 20,
  ): Promise<PaginatedResponse<Partner>> {
    return apiClient.get(API_ENDPOINTS.PARTNER.LIST, {
      params: {status, page, limit},
    });
  }

  async getPartnerDetails(partnerId: string): Promise<Partner> {
    return apiClient.get(API_ENDPOINTS.PARTNER.DETAILS(partnerId));
  }

  async createPartnerIntake(
    request: PartnerIntakeRequest,
  ): Promise<Partner> {
    return apiClient.post(API_ENDPOINTS.PARTNER.INTAKE, request);
  }

  async createPartner(request: PartnerIntakeRequest): Promise<Partner> {
    return apiClient.post(API_ENDPOINTS.PARTNER.CREATE, request);
  }

  async updatePartner(
    partnerId: string,
    data: Partial<Partner>,
  ): Promise<Partner> {
    return apiClient.patch(API_ENDPOINTS.PARTNER.UPDATE(partnerId), data);
  }

  // KYC
  async submitKYC(partnerId: string, request: KYCRequest): Promise<void> {
    return apiClient.post(API_ENDPOINTS.PARTNER.KYC(partnerId), request);
  }

  async verifyKYC(partnerId: string): Promise<void> {
    return apiClient.post(API_ENDPOINTS.PARTNER.VERIFY(partnerId));
  }

  // Documents
  async getDocuments(partnerId: string): Promise<Document[]> {
    return apiClient.get(API_ENDPOINTS.PARTNER.DOCUMENTS(partnerId));
  }

  async uploadDocument(
    partnerId: string,
    request: DocumentUploadRequest,
  ): Promise<Document> {
    const formData = new FormData();
    formData.append('type', request.type);
    formData.append('name', request.name);
    formData.append('file', request.file);

    return apiClient.post(API_ENDPOINTS.PARTNER.DOCUMENT_UPLOAD(partnerId), formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  // Store
  async createStore(
    partnerId: string,
    request: StoreCreateRequest,
  ): Promise<Store> {
    return apiClient.post(API_ENDPOINTS.PARTNER.STORE_CREATE(partnerId), request);
  }

  async updateStore(
    partnerId: string,
    storeId: string,
    data: Partial<Store>,
  ): Promise<Store> {
    return apiClient.patch(
      API_ENDPOINTS.PARTNER.STORE_UPDATE(partnerId, storeId),
      data,
    );
  }

  // Approval
  async approvePartner(partnerId: string, notes?: string): Promise<void> {
    return apiClient.post(API_ENDPOINTS.PARTNER.APPROVE(partnerId), {notes});
  }

  async rejectPartner(partnerId: string, reason: string): Promise<void> {
    return apiClient.post(API_ENDPOINTS.PARTNER.REJECT(partnerId), {reason});
  }
}

export const partnerService = new PartnerService();

