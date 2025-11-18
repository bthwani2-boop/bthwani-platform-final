/**
 * Unit Tests for RBAC Utilities
 */

import { checkDashboardAccess, canViewBar, checkBarAction } from '../../utils/rbac';

describe('RBAC Utilities', () => {
  describe('checkDashboardAccess', () => {
    it('should allow access when no roles required', () => {
      const result = checkDashboardAccess(undefined, ['admin']);
      expect(result.hasAccess).toBe(true);
      expect(result.warning).toBeUndefined();
    });

    it('should allow access when user has required role', () => {
      const result = checkDashboardAccess(['admin'], ['admin', 'ops']);
      expect(result.hasAccess).toBe(true);
      expect(result.warning).toBeUndefined();
    });

    it('should allow access when user has one of required roles', () => {
      const result = checkDashboardAccess(['admin', 'ops'], ['admin']);
      expect(result.hasAccess).toBe(true);
    });

    it('should deny access when user lacks required roles', () => {
      const result = checkDashboardAccess(['admin'], ['ops']);
      expect(result.hasAccess).toBe(false);
      expect(result.warning).toContain('يتطلب الأدوار');
    });

    it('should deny access when user has no roles', () => {
      const result = checkDashboardAccess(['admin'], []);
      expect(result.hasAccess).toBe(false);
    });

    it('should handle empty required roles array', () => {
      const result = checkDashboardAccess([], ['admin']);
      expect(result.hasAccess).toBe(true);
    });
  });

  describe('canViewBar', () => {
    beforeEach(() => {
      global.fetch = jest.fn();
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should return true when API allows access', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ allowed: true }),
      });

      const result = await canViewBar('BAR.TEST', 'admin', 'admin');
      expect(result).toBe(true);
    });

    it('should return false when API denies access', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ allowed: false }),
      });

      const result = await canViewBar('BAR.TEST', 'admin', 'admin');
      expect(result).toBe(false);
    });

    it('should fallback to true when API fails', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await canViewBar('BAR.TEST', 'admin', 'admin');
      expect(result).toBe(true); // Fallback
    });
  });

  describe('checkBarAction', () => {
    beforeEach(() => {
      global.fetch = jest.fn();
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should return allowed when API allows action', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ allowed: true, stepUpRequired: false }),
      });

      const result = await checkBarAction('BAR.TEST', 'action', 'admin');
      expect(result.allowed).toBe(true);
    });

    it('should return denied when API denies action', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ allowed: false }),
      });

      const result = await checkBarAction('BAR.TEST', 'action', 'admin');
      expect(result.allowed).toBe(false);
    });

    it('should fallback to denied when API fails', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await checkBarAction('BAR.TEST', 'action', 'admin');
      expect(result.allowed).toBe(false); // Fallback
    });
  });
});

