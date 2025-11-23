import { colors } from '../../../lib/tokens';

/**
 * KWD (Jobs Platform) Types
 */

export type JobStatus = 'active' | 'filled' | 'closed' | 'expired';

export interface KwdJob {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  category?: string;
  location?: {
    city: string;
    region: string;
  };
  salary?: {
    min?: number;
    max?: number;
    currency: string;
  };
  employerId: string;
  employerName: string;
  employerNameAr: string;
  status: JobStatus;
  requirements?: string[];
  benefits?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateJobRequest {
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  category?: string;
  location?: {
    city: string;
    region: string;
  };
  salary?: {
    min?: number;
    max?: number;
    currency: string;
  };
  requirements?: string[];
  benefits?: string[];
}

export interface ReportAbuseRequest {
  reason: string;
  description?: string;
}
