// Bars
export { GatesBar } from './bars/sys/GatesBar';
export { SearchBar } from './bars/sys/SearchBar';
export { StepUpBar } from './bars/sys/StepUpBar';
export { FeatureFlagsBar } from './bars/sys/FeatureFlagsBar';
export { HelpBar } from './bars/sys/HelpBar';
export { ScopeSwitch } from './bars/nav/ScopeSwitch';
export { PrivacyBar } from './bars/privacy/PrivacyBar';
export { TableToolbar } from './bars/table/TableToolbar';
export { FormToolbar } from './bars/form/FormToolbar';
export { ReleaseBar } from './bars/release/ReleaseBar';
export { IncidentBar } from './bars/incident/IncidentBar';
export { RbacVisualizerBar } from './bars/rbac/RbacVisualizerBar';
export { WebHeadersBar } from './bars/web/WebHeadersBar';
export { JobsQueueBar } from './bars/jobs/JobsQueueBar';
export { LedgerBar } from './bars/fin/LedgerBar';
export { SettlementBar } from './bars/fin/SettlementBar';

// Components
export { CommandPalette } from './components/CommandPalette';
export { OmniInspector } from './components/OmniInspector';
export { SavedViews } from './components/SavedViews';
export { TabManager } from './components/TabManager';
export { TabsWarehouse } from './components/TabsWarehouse';
export { DashboardShell } from './components/DashboardShell';

// Services
export { rbacService, RbacService } from './services/rbac.service';
export type { RbacPermission, BarActionPermission } from './services/rbac.service';
export { stepUpService, StepUpService } from './services/stepup.service';
export type { StepUpRequest, StepUpResponse, StepUpSession } from './services/stepup.service';

// Hooks
export { useBarAction } from './hooks/useBarAction';

