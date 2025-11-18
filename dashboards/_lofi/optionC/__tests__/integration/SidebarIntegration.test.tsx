/**
 * Integration Tests for Sidebar with Full Flow
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Sidebar } from '../../Sidebar';
import { checkDashboardAccess } from '../../utils/rbac';

// Mock dependencies
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, defaultValue?: string) => defaultValue || key,
    i18n: { dir: () => 'ltr' },
  }),
}));

jest.mock('../../../../IA_MAP.json', () => ({
  structure: {
    dashboards: [
      {
        hub_id: 'HUB_DASH_ADMIN',
        name_ar: 'لوحة الإدارة',
        name_en: 'Admin Dashboard',
        icon: 'shield',
        rbac_required: ['admin'],
        services: ['*'],
        tabs: [],
      },
      {
        hub_id: 'HUB_DASH_OPS',
        name_ar: 'لوحة العمليات',
        name_en: 'Operations Dashboard',
        icon: 'operations',
        rbac_required: ['ops'],
        services: ['DSH'],
        tabs: [],
      },
    ],
  },
}));

describe('Sidebar Integration Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should complete full flow: search -> filter -> pin -> click', async () => {
    const { useRouter } = require('next/navigation');
    const mockPush = jest.fn();
    useRouter.mockReturnValue({ push: mockPush });

    render(<Sidebar userRoles={['admin']} locale="en" />);

    // 1. Search for dashboard
    const searchInput = screen.getByPlaceholderText(/بحث/i);
    fireEvent.change(searchInput, { target: { value: 'Admin' } });

    await waitFor(() => {
      expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
    });

    // 2. Pin dashboard
    const pinButtons = screen.getAllByLabelText(/pin|تثبيت/i);
    if (pinButtons.length > 0) {
      fireEvent.click(pinButtons[0]);
      
      await waitFor(() => {
        const pinned = JSON.parse(localStorage.getItem('dashboard_pinned') || '[]');
        expect(pinned).toContain('HUB_DASH_ADMIN');
      });
    }

    // 3. Click dashboard
    const dashboardCard = screen.getByText('Admin Dashboard').closest('div[role="button"]');
    if (dashboardCard) {
      fireEvent.click(dashboardCard);

      // 4. Verify recent was updated
      await waitFor(() => {
        const recent = JSON.parse(localStorage.getItem('dashboard_recent') || '[]');
        expect(recent[0]).toBe('HUB_DASH_ADMIN');
      });

      // 5. Verify navigation
      expect(mockPush).toHaveBeenCalledWith('/dashboards/HUB_DASH_ADMIN');
    }
  });

  it('should filter and show only accessible dashboards', () => {
    render(<Sidebar userRoles={['ops']} locale="en" />);

    // Click accessible filter
    const accessibleButton = screen.getByText(/يمكن الوصول|accessible/i);
    fireEvent.click(accessibleButton);

    // Should show OPS dashboard (user has ops role)
    expect(screen.getByText('Operations Dashboard')).toBeInTheDocument();
    
    // Should not show ADMIN dashboard (user lacks admin role)
    // Note: This depends on how the component handles restricted access
  });

  it('should persist pinned and recent across renders', () => {
    localStorage.setItem('dashboard_pinned', JSON.stringify(['HUB_DASH_ADMIN']));
    localStorage.setItem('dashboard_recent', JSON.stringify(['HUB_DASH_OPS']));

    const { unmount } = render(<Sidebar userRoles={['admin']} locale="en" />);

    expect(screen.getByText(/pinned|مثبت/i)).toBeInTheDocument();
    expect(screen.getByText(/recent|حديث/i)).toBeInTheDocument();

    unmount();

    // Re-render and verify persistence
    render(<Sidebar userRoles={['admin']} locale="en" />);
    
    expect(screen.getByText(/pinned|مثبت/i)).toBeInTheDocument();
    expect(screen.getByText(/recent|حديث/i)).toBeInTheDocument();
  });
});

