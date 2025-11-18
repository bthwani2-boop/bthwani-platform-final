/**
 * Dashboard Hub Grid - Option C
 * 
 * Main entry point for the consolidated dashboard hub grid system.
 * This module exports all components and utilities needed to use the
 * dashboard navigation system.
 * 
 * @version 2.0.0
 * @updated 2025-02-20
 */

// Main Components
export { Shell } from './Shell';
export { default as ShellDefault } from './Shell';

export { Sidebar } from './Sidebar';
export { default as SidebarDefault } from './Sidebar';

export { Header } from './Header';
export { default as HeaderDefault } from './Header';

// Utilities
export {
  checkDashboardAccess,
  canViewBar,
  checkBarAction,
  type RbacCheckResult,
} from './utils/rbac';

