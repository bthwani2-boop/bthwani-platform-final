import { colors } from '../../../lib/tokens';

/**
 * MRF (Lost & Found) Types
 */

export type ReportType = 'lost' | 'found';
export type ReportStatus = 'active' | 'matched' | 'claimed' | 'closed';
export type MatchStatus = 'pending' | 'claimed' | 'rejected' | 'completed';

export interface MrfReport {
  id: string;
  type: ReportType;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  category?: string;
  location?: {
    city: string;
    region: string;
    address?: string;
  };
  images?: string[];
  status: ReportStatus;
  userId: string;
  userName: string;
  userNameAr: string;
  createdAt: string;
  updatedAt: string;
}

export interface MrfMatch {
  id: string;
  reportId: string;
  matchedReportId: string;
  matchedReport: MrfReport;
  status: MatchStatus;
  confidence?: number;
  createdAt: string;
}

export interface MrfClaim {
  id: string;
  matchId: string;
  claimerId: string;
  claimerName: string;
  claimerNameAr: string;
  status: 'pending' | 'approved' | 'rejected';
  description?: string;
  createdAt: string;
}

export interface MrfMessage {
  id: string;
  matchId: string;
  senderId: string;
  senderName: string;
  message: string;
  encrypted: boolean;
  read: boolean;
  timestamp: string;
}

export interface CreateReportRequest {
  type: ReportType;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  category?: string;
  location?: {
    city: string;
    region: string;
    address?: string;
  };
  images?: string[];
}

export interface CreateClaimRequest {
  description?: string;
}

export interface SendMessageRequest {
  message: string;
}
