import { create } from 'zustand';
import {
  MrfReport,
  MrfMatch,
  MrfClaim,
  MrfMessage,
  CreateReportRequest,
  CreateClaimRequest,
  SendMessageRequest,
} from '../types/mrf';
import { mrfService } from '../services/mrf/mrfService';
import { colors } from '../../../lib/tokens';


interface MrfState {
  // Reports
  reports: MrfReport[];
  selectedReport: MrfReport | null;
  reportsLoading: boolean;
  reportsError: string | null;

  // Matches
  matches: MrfMatch[];
  selectedMatch: MrfMatch | null;
  matchesLoading: boolean;

  // Claims
  claims: MrfClaim[];
  claimsLoading: boolean;

  // Messages
  messages: MrfMessage[];
  messagesLoading: boolean;

  // Actions - Reports
  fetchReports: () => Promise<void>;
  fetchReportDetails: (reportId: string) => Promise<void>;
  createReport: (request: CreateReportRequest) => Promise<MrfReport>;

  // Matches
  fetchMatches: (reportId: string) => Promise<void>;
  fetchMatchDetails: (matchId: string) => Promise<void>;

  // Claims
  fetchClaims: (matchId: string) => Promise<void>;
  createClaim: (
    matchId: string,
    request: CreateClaimRequest,
  ) => Promise<MrfClaim>;

  // Messages
  fetchMessages: (matchId: string) => Promise<void>;
  sendMessage: (matchId: string, request: SendMessageRequest) => Promise<void>;

  // Utils
  setSelectedReport: (report: MrfReport | null) => void;
  setSelectedMatch: (match: MrfMatch | null) => void;
  clearError: () => void;
}

export const useMrfStore = create<MrfState>((set, get) => ({
  // Initial state
  reports: [],
  selectedReport: null,
  reportsLoading: false,
  reportsError: null,

  matches: [],
  selectedMatch: null,
  matchesLoading: false,

  claims: [],
  claimsLoading: false,

  messages: [],
  messagesLoading: false,

  // Reports
  fetchReports: async () => {
    set({ reportsLoading: true, reportsError: null });
    try {
      const reports = await mrfService.getReports();
      set({
        reports,
        reportsLoading: false,
      });
    } catch (error: any) {
      set({
        reportsLoading: false,
        reportsError: error.message || 'فشل تحميل البلاغات',
      });
    }
  },

  fetchReportDetails: async (reportId: string) => {
    set({ reportsLoading: true, reportsError: null });
    try {
      const report = await mrfService.getReportDetails(reportId);
      set({
        selectedReport: report,
        reportsLoading: false,
      });
    } catch (error: any) {
      set({
        reportsLoading: false,
        reportsError: error.message || 'فشل تحميل تفاصيل البلاغ',
      });
    }
  },

  createReport: async (request: CreateReportRequest) => {
    set({ reportsLoading: true, reportsError: null });
    try {
      const report = await mrfService.createReport(request);
      set({
        selectedReport: report,
        reports: [report, ...get().reports],
        reportsLoading: false,
      });
      return report;
    } catch (error: any) {
      set({
        reportsLoading: false,
        reportsError: error.message || 'فشل إنشاء البلاغ',
      });
      throw error;
    }
  },

  // Matches
  fetchMatches: async (reportId: string) => {
    set({ matchesLoading: true });
    try {
      const matches = await mrfService.getMatches(reportId);
      set({
        matches,
        matchesLoading: false,
      });
    } catch (error: any) {
      set({ matchesLoading: false });
      console.error('Matches error:', error);
    }
  },

  fetchMatchDetails: async (matchId: string) => {
    set({ matchesLoading: true });
    try {
      const match = await mrfService.getMatchDetails(matchId);
      set({
        selectedMatch: match,
        matchesLoading: false,
      });
    } catch (error: any) {
      set({ matchesLoading: false });
      console.error('Match details error:', error);
    }
  },

  // Claims
  fetchClaims: async (matchId: string) => {
    set({ claimsLoading: true });
    try {
      const claims = await mrfService.getClaims(matchId);
      set({
        claims,
        claimsLoading: false,
      });
    } catch (error: any) {
      set({ claimsLoading: false });
      console.error('Claims error:', error);
    }
  },

  createClaim: async (matchId: string, request: CreateClaimRequest) => {
    set({ claimsLoading: true });
    try {
      const claim = await mrfService.createClaim(matchId, request);
      set({
        claims: [claim, ...get().claims],
        claimsLoading: false,
      });
      return claim;
    } catch (error: any) {
      set({ claimsLoading: false });
      console.error('Create claim error:', error);
      throw error;
    }
  },

  // Messages
  fetchMessages: async (matchId: string) => {
    set({ messagesLoading: true });
    try {
      const messages = await mrfService.getMessages(matchId);
      set({
        messages,
        messagesLoading: false,
      });
    } catch (error: any) {
      set({ messagesLoading: false });
      console.error('Messages error:', error);
    }
  },

  sendMessage: async (matchId: string, request: SendMessageRequest) => {
    try {
      await mrfService.sendMessage(matchId, request);
      await get().fetchMessages(matchId);
    } catch (error: any) {
      console.error('Send message error:', error);
      throw error;
    }
  },

  // Utils
  setSelectedReport: (report: MrfReport | null) => {
    set({ selectedReport: report });
  },

  setSelectedMatch: (match: MrfMatch | null) => {
    set({ selectedMatch: match });
  },

  clearError: () => {
    set({ reportsError: null });
  },
}));
