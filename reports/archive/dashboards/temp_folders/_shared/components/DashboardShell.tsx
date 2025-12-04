'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { GatesBar } from '../bars/sys/GatesBar';
import { SearchBar } from '../bars/sys/SearchBar';
import { StepUpBar } from '../bars/sys/StepUpBar';
import { ScopeSwitch } from '../bars/nav/ScopeSwitch';
import { FeatureFlagsBar } from '../bars/sys/FeatureFlagsBar';
import { HelpBar } from '../bars/sys/HelpBar';
import { PrivacyBar } from '../bars/privacy/PrivacyBar';
import { TableToolbar } from '../bars/table/TableToolbar';
import { FormToolbar } from '../bars/form/FormToolbar';
import { ReleaseBar } from '../bars/release/ReleaseBar';
import { IncidentBar } from '../bars/incident/IncidentBar';
import { RbacVisualizerBar } from '../bars/rbac/RbacVisualizerBar';
import { WebHeadersBar } from '../bars/web/WebHeadersBar';
import { JobsQueueBar } from '../bars/jobs/JobsQueueBar';
import { LedgerBar } from '../bars/fin/LedgerBar';
import { SettlementBar } from '../bars/fin/SettlementBar';
import { CommandPalette } from './CommandPalette';
import { OmniInspector } from './OmniInspector';
import { SavedViews } from './SavedViews';
import { TabManager } from './TabManager';
import { TabsWarehouse } from './TabsWarehouse';
import { rbacService } from '../services/rbac.service';
import { stepUpService } from '../services/stepup.service';

interface DashboardShellProps {
  surface?: 'admin' | 'ops' | 'support' | 'security' | 'dev' | 'finance';
  role?: string;
  scope?: string;
  screenId?: string;
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  surface = 'admin',
  role = 'admin',
  scope = 'service',
  screenId,
  children,
}) => {
  const { t, i18n } = useTranslation();
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [omniInspectorOpen, setOmniInspectorOpen] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<{ id: string; type: string } | null>(null);
  const [stepUpRequired, setStepUpRequired] = useState(false);
  const [stepUpAction, setStepUpAction] = useState<{ action: string; reason: string } | null>(null);
  const dir = i18n.dir();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const [visibleBars, setVisibleBars] = useState<Set<string>>(new Set());

  useEffect(() => {
    const checkBarVisibility = async () => {
      const visible = new Set<string>();

      for (const bar of [...topBars, ...contextBars, ...financeBars]) {
        // Check surface scope
        if (!bar.surfaceScope.includes(surface)) {
          continue;
        }

        // Check if finance-only bars should be shown
        if (bar.id.startsWith('BAR.FIN.') && surface !== 'finance') {
          continue;
        }

        // Check RBAC
        const canView = await rbacService.canViewBar(bar.id, role, surface);
        if (canView) {
          visible.add(bar.id);
        }
      }

      setVisibleBars(visible);
    };

    checkBarVisibility();
  }, [surface, role]);

  const shouldShowBar = (barId: string, barSurfaceScope: string[]) => {
    return visibleBars.has(barId);
  };

  const topBars = [
    {
      id: 'BAR.SYS.GATES',
      component: GatesBar,
      surfaceScope: ['admin', 'ops', 'support', 'security', 'dev'],
    },
    {
      id: 'BAR.SYS.SEARCH',
      component: SearchBar,
      surfaceScope: ['admin', 'ops', 'support', 'security', 'dev', 'finance'],
    },
    {
      id: 'BAR.NAV.SCOPE_SWITCH',
      component: ScopeSwitch,
      surfaceScope: ['admin', 'ops', 'support', 'security', 'dev'],
    },
    {
      id: 'BAR.SYS.FEATURE_FLAGS',
      component: FeatureFlagsBar,
      surfaceScope: ['admin', 'dev', 'ops'],
    },
    {
      id: 'BAR.SYS.HELP',
      component: HelpBar,
      surfaceScope: ['admin', 'ops', 'support', 'security', 'dev', 'finance'],
    },
  ];

  const contextBars = [
    {
      id: 'BAR.PRIVACY',
      component: PrivacyBar,
      surfaceScope: ['admin', 'ops', 'support', 'security', 'dev', 'finance'],
      conditional: true,
    },
    {
      id: 'BAR.TBL.TOOLBAR',
      component: TableToolbar,
      surfaceScope: ['admin', 'ops', 'support', 'security', 'dev', 'finance'],
      conditional: true,
    },
    {
      id: 'BAR.FORM.TOOLBAR',
      component: FormToolbar,
      surfaceScope: ['admin', 'ops', 'support', 'security', 'dev', 'finance'],
      conditional: true,
    },
    { id: 'BAR.RELEASE', component: ReleaseBar, surfaceScope: ['admin', 'dev', 'ops'] },
    {
      id: 'BAR.INCIDENT',
      component: IncidentBar,
      surfaceScope: ['admin', 'ops', 'support', 'security'],
    },
    {
      id: 'BAR.RBAC_VISUALIZER',
      component: RbacVisualizerBar,
      surfaceScope: ['admin', 'security'],
    },
    { id: 'BAR.WEB', component: WebHeadersBar, surfaceScope: ['admin', 'security', 'dev'] },
    { id: 'BAR.JOBS_QUEUE', component: JobsQueueBar, surfaceScope: ['admin', 'ops', 'dev'] },
  ];

  const financeBars = [
    { id: 'BAR.FIN.LEDGER', component: LedgerBar, surfaceScope: ['finance'] },
    { id: 'BAR.FIN.SETTLEMENT', component: SettlementBar, surfaceScope: ['finance'] },
  ];

  const visibleTopBars = topBars.filter((bar) => shouldShowBar(bar.id, bar.surfaceScope));
  const visibleContextBars = contextBars.filter((bar) => {
    if (!shouldShowBar(bar.id, bar.surfaceScope)) return false;
    // TODO: Add conditional logic based on screen type
    return true;
  });
  const visibleFinanceBars = surface === 'finance' ? financeBars : [];

  return (
    <div className="flex flex-col h-screen" dir={dir}>
      {/* Top Bar */}
      <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center gap-4 flex-1">
          {visibleTopBars.map((bar) => {
            const BarComponent = bar.component as React.ComponentType<any>;
            return <BarComponent key={bar.id} />;
          })}
        </div>
        <div className="flex items-center gap-2">
          <SavedViews
            currentRole={role}
            currentScope={scope}
            onLoadView={() => {}}
            onSaveView={async () => {}}
          />
          <TabsWarehouse onTabRestore={() => {}} />
        </div>
      </div>

      {/* Tab Manager */}
      <TabManager
        tabs={[]}
        onTabClick={() => {}}
        onTabClose={() => {}}
        onTabPin={() => {}}
        onTabReorder={() => {}}
      />

      {/* Context Bars */}
      {(visibleContextBars.length > 0 || visibleFinanceBars.length > 0) && (
        <div className="flex items-center gap-2 px-6 py-2 bg-gray-50 border-b border-gray-200">
          {visibleContextBars.map((bar) => {
            const BarComponent = bar.component as React.ComponentType<any>;
            return <BarComponent key={bar.id} />;
          })}
          {visibleFinanceBars.map((bar) => {
            const BarComponent = bar.component as React.ComponentType<any>;
            return <BarComponent key={bar.id} />;
          })}
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-auto">{children}</div>

      {/* Step-Up Modal */}
      {stepUpRequired && stepUpAction && (
        <StepUpBar
          action={stepUpAction.action}
          reason={stepUpAction.reason}
          required={true}
          onVerify={async (token) => {
            const success = await stepUpService.verifyStepUp(token, {
              action: stepUpAction!.action,
              reason: stepUpAction!.reason,
            });
            if (success) {
              setStepUpRequired(false);
              setStepUpAction(null);
            }
            return success;
          }}
          onCancel={() => {
            setStepUpRequired(false);
            setStepUpAction(null);
          }}
        />
      )}

      {/* Command Palette */}
      <CommandPalette isOpen={commandPaletteOpen} onClose={() => setCommandPaletteOpen(false)} />

      {/* Omni Inspector */}
      {omniInspectorOpen && selectedEntity && (
        <OmniInspector
          entityId={selectedEntity.id}
          entityType={selectedEntity.type}
          onClose={() => {
            setOmniInspectorOpen(false);
            setSelectedEntity(null);
          }}
        />
      )}
    </div>
  );
};
