/**
 * Unit Tests for DashboardPage Component
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import DashboardPage from '../pages/DashboardPage';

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
        tabs: [
          {
            tab_id: 'TAB_ADMIN_OVERVIEW',
            name_ar: 'نظرة عامة',
            name_en: 'Overview',
            screens: ['DASH_ADMIN_*'],
          },
          {
            tab_id: 'TAB_ADMIN_SERVICES',
            name_ar: 'الخدمات',
            name_en: 'Services',
            screens: ['DASH_ADMIN_*'],
          },
        ],
      },
    ],
  },
}));

describe('DashboardPage Component', () => {
  const defaultProps = {
    hubId: 'HUB_DASH_ADMIN',
    userRoles: ['admin'],
    locale: 'en',
  };

  it('should render dashboard when found and access granted', () => {
    render(<DashboardPage {...defaultProps} />);
    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
  });

  it('should show error when dashboard not found', () => {
    render(<DashboardPage hubId="INVALID_HUB" userRoles={['admin']} locale="en" />);
    expect(screen.getByText(/Dashboard Not Found|لوحة غير موجودة/i)).toBeInTheDocument();
  });

  it('should show access denied when user lacks required roles', () => {
    render(
      <DashboardPage hubId="HUB_DASH_ADMIN" userRoles={['ops']} locale="en" />
    );
    expect(screen.getByText(/Access Denied|لا يوجد وصول/i)).toBeInTheDocument();
  });

  it('should display tabs when available', () => {
    render(<DashboardPage {...defaultProps} />);
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Services')).toBeInTheDocument();
  });

  it('should switch tabs when clicked', async () => {
    render(<DashboardPage {...defaultProps} />);
    
    const servicesTab = screen.getByText('Services');
    fireEvent.click(servicesTab);

    await waitFor(() => {
      expect(screen.getByText('Services')).toHaveClass('border-primary');
    });
  });

  it('should display services badges', () => {
    render(<DashboardPage {...defaultProps} />);
    // Services badge should be visible
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('should display description when available', () => {
    render(<DashboardPage {...defaultProps} />);
    expect(screen.getByText('Central governance')).toBeInTheDocument();
  });

  it('should handle RTL layout', () => {
    render(<DashboardPage {...defaultProps} locale="ar" />);
    const container = screen.getByText('لوحة الإدارة').closest('div');
    expect(container).toHaveAttribute('dir', 'rtl');
  });
});

