import { create } from 'zustand';
import { KwdJob, CreateJobRequest, ReportAbuseRequest } from '../types/kwd';
import { kwdService } from '../services/kwd/kwdService';
import { colors } from '../../../lib/tokens';


interface KwdState {
  // Jobs
  jobs: KwdJob[];
  selectedJob: KwdJob | null;
  jobsLoading: boolean;
  jobsError: string | null;

  // Actions
  searchJobs: (
    query: string,
    params?: { category?: string; location?: string },
  ) => Promise<void>;
  fetchJobDetails: (jobId: string) => Promise<void>;
  createJob: (request: CreateJobRequest) => Promise<KwdJob>;
  reportAbuse: (jobId: string, request: ReportAbuseRequest) => Promise<void>;

  // Utils
  setSelectedJob: (job: KwdJob | null) => void;
  clearError: () => void;
}

export const useKwdStore = create<KwdState>((set, get) => ({
  // Initial state
  jobs: [],
  selectedJob: null,
  jobsLoading: false,
  jobsError: null,

  // Actions
  searchJobs: async (query: string, params = {}) => {
    set({ jobsLoading: true, jobsError: null });
    try {
      const jobs = await kwdService.searchJobs(query, params);
      set({
        jobs,
        jobsLoading: false,
      });
    } catch (error: any) {
      set({
        jobsLoading: false,
        jobsError: error.message || 'فشل البحث',
      });
    }
  },

  fetchJobDetails: async (jobId: string) => {
    set({ jobsLoading: true, jobsError: null });
    try {
      const job = await kwdService.getJobDetails(jobId);
      set({
        selectedJob: job,
        jobsLoading: false,
      });
    } catch (error: any) {
      set({
        jobsLoading: false,
        jobsError: error.message || 'فشل تحميل تفاصيل الوظيفة',
      });
    }
  },

  createJob: async (request: CreateJobRequest) => {
    set({ jobsLoading: true, jobsError: null });
    try {
      const job = await kwdService.createJob(request);
      set({
        selectedJob: job,
        jobs: [job, ...get().jobs],
        jobsLoading: false,
      });
      return job;
    } catch (error: any) {
      set({
        jobsLoading: false,
        jobsError: error.message || 'فشل إنشاء إعلان الوظيفة',
      });
      throw error;
    }
  },

  reportAbuse: async (jobId: string, request: ReportAbuseRequest) => {
    try {
      await kwdService.reportAbuse(jobId, request);
    } catch (error: any) {
      console.error('Report abuse error:', error);
      throw error;
    }
  },

  // Utils
  setSelectedJob: (job: KwdJob | null) => {
    set({ selectedJob: job });
  },

  clearError: () => {
    set({ jobsError: null });
  },
}));
