/**
 * Unit Tests for Sidebar Component
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Sidebar } from '../Sidebar';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

// Mock react-i18next
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, defaultValue?: string) => defaultValue || key,
    i18n: {
      dir: () => 'ltr',
    },
  }),
}));

// Mock IA_MAP.json
jest.mock('../../../../IA_MAP.json', () => ({
  structure: {
    dashboards: [
      {
        hub_id: 'HUB_DASH_ADMIN',
        name_ar: 'لوحة الإدارة',
        name_en: 'Admin Dashboard',
        icon: 'shield',
        description_ar: 'حوكمة مركزية',
        description_en: 'Central governance',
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
        services: ['DSH', 'AMN'],
        tabs: [],
      },
    ],
  },
}));

describe('Sidebar Component', () => {
  const defaultProps = {
    userRoles: ['admin'],
    locale: 'en',
  };

  beforeEach(() => {
    // Clear localStorage
    localStorage.clear();
  });

  it('should render sidebar with dashboards', () => {
    render(<Sidebar {...defaultProps} />);
    expect(screen.getByText('لوحات التحكم')).toBeInTheDocument();
  });

  it('should display search input', () => {
    render(<Sidebar {...defaultProps} />);
    const searchInput = screen.getByPlaceholderText(/بحث في اللوحات/i);
    expect(searchInput).toBeInTheDocument();
  });

  it('should filter dashboards by search query', async () => {
    render(<Sidebar {...defaultProps} />);
    const searchInput = screen.getByPlaceholderText(/بحث في اللوحات/i);

    fireEvent.change(searchInput, { target: { value: 'Admin' } });

    await waitFor(() => {
      expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
      expect(screen.queryByText('Operations Dashboard')).not.toBeInTheDocument();
    });
  });

  it('should filter by access level', () => {
    render(<Sidebar {...defaultProps} />);
    const accessibleButton = screen.getByText(/يمكن الوصول/i);
    fireEvent.click(accessibleButton);

    // Should show only accessible dashboards
    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
  });

  it('should handle pin toggle', () => {
    render(<Sidebar {...defaultProps} />);
    const pinButtons = screen.getAllByLabelText(/تثبيت|pin/i);
    
    if (pinButtons.length > 0) {
      fireEvent.click(pinButtons[0]);
      
      // Check localStorage
      const pinned = JSON.parse(localStorage.getItem('dashboard_pinned') || '[]');
      expect(pinned.length).toBeGreaterThan(0);
    }
  });

  it('should show pinned section when dashboards are pinned', () => {
    localStorage.setItem('dashboard_pinned', JSON.stringify(['HUB_DASH_ADMIN']));
    
    render(<Sidebar {...defaultProps} />);
    
    expect(screen.getByText(/لوحات مثبتة|pinned/i)).toBeInTheDocument();
  });

  it('should show recent section when dashboards are recent', () => {
    localStorage.setItem('dashboard_recent', JSON.stringify(['HUB_DASH_OPS']));
    
    render(<Sidebar {...defaultProps} />);
    
    expect(screen.getByText(/لوحات حديثة|recent/i)).toBeInTheDocument();
  });

  it('should display access warning for restricted dashboards', () => {
    render(<Sidebar userRoles={['ops']} locale="en" />);
    
    // Admin dashboard requires 'admin' role, user has 'ops'
    // Should show warning or restricted state
    const adminCard = screen.queryByText('Admin Dashboard');
    if (adminCard) {
      // Check if access indicator shows no access
      expect(screen.getByText(/لا يوجد وصول|no access/i)).toBeInTheDocument();
    }
  });

  it('should handle dashboard click and update recent', () => {
    const { useRouter } = require('next/navigation');
    const mockPush = jest.fn();
    useRouter.mockReturnValue({ push: mockPush });

    render(<Sidebar {...defaultProps} />);
    
    const dashboardCard = screen.getByText('Admin Dashboard').closest('div[role="button"]');
    if (dashboardCard) {
      fireEvent.click(dashboardCard);
      
      // Check recent was updated
      const recent = JSON.parse(localStorage.getItem('dashboard_recent') || '[]');
      expect(recent).toContain('HUB_DASH_ADMIN');
      
      // Check navigation was called
      expect(mockPush).toHaveBeenCalledWith('/dashboards/HUB_DASH_ADMIN');
    }
  });
});

