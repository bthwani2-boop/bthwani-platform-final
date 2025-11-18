'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface EntityRelation {
  id: string;
  type: string;
  label: string;
  link?: string;
}

interface AuditEntry {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  changes?: Record<string, { old: unknown; new: unknown }>;
}

interface EntityVariable {
  key: string;
  value: unknown;
  type: string;
}

interface Evidence {
  id: string;
  type: string;
  url: string;
  description?: string;
}

interface OmniInspectorProps {
  entityId: string;
  entityType: string;
  onClose: () => void;
}

export const OmniInspector: React.FC<OmniInspectorProps> = ({
  entityId,
  entityType,
  onClose,
}) => {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<'relations' | 'audit' | 'vars' | 'evidence'>(
    'relations',
  );
  const [relations, setRelations] = useState<EntityRelation[]>([]);
  const [auditTrail, setAuditTrail] = useState<AuditEntry[]>([]);
  const [variables, setVariables] = useState<EntityVariable[]>([]);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const dir = i18n.dir();

  React.useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // TODO: Replace with actual API calls
        const [relationsRes, auditRes, varsRes, evidenceRes] = await Promise.all([
          fetch(`/api/entities/${entityId}/relations`),
          fetch(`/api/entities/${entityId}/audit`),
          fetch(`/api/entities/${entityId}/variables`),
          fetch(`/api/entities/${entityId}/evidence`),
        ]);

        setRelations((await relationsRes.json()).relations || []);
        setAuditTrail((await auditRes.json()).entries || []);
        setVariables((await varsRes.json()).variables || []);
        setEvidence((await evidenceRes.json()).evidence || []);
      } catch (error) {
        console.error('Failed to fetch inspector data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [entityId]);

  const tabs = [
    { id: 'relations', label: t('omni_inspector.relations'), labelAr: 'العلاقات' },
    { id: 'audit', label: t('omni_inspector.audit'), labelAr: 'سجل التدقيق' },
    { id: 'vars', label: t('omni_inspector.variables'), labelAr: 'المتغيرات' },
    { id: 'evidence', label: t('omni_inspector.evidence'), labelAr: 'الأدلة' },
  ] as const;

  return (
    <div
      className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-white shadow-xl"
      dir={dir}
      role="dialog"
      aria-label={t('omni_inspector.title')}
      aria-modal="true"
    >
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-lg font-semibold">{t('omni_inspector.title')}</h2>
            <p className="text-sm text-gray-500">
              {entityType}: {entityId}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600"
            aria-label={t('omni_inspector.close')}
          >
            ×
          </button>
        </div>

        <div className="flex border-b border-gray-200">
          {tabs.map((tab) => {
            const label = dir === 'rtl' ? tab.labelAr : tab.label;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="text-center py-8 text-gray-500">{t('omni_inspector.loading')}</div>
          ) : (
            <>
              {activeTab === 'relations' && (
                <div className="space-y-4">
                  {relations.length === 0 ? (
                    <p className="text-gray-500">{t('omni_inspector.no_relations')}</p>
                  ) : (
                    relations.map((relation) => (
                      <div
                        key={relation.id}
                        className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                      >
                        <div className="font-medium">{relation.label}</div>
                        <div className="text-sm text-gray-500">{relation.type}</div>
                        {relation.link && (
                          <a
                            href={relation.link}
                            className="text-sm text-primary hover:underline mt-2 inline-block"
                          >
                            {t('omni_inspector.view')}
                          </a>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'audit' && (
                <div className="space-y-4">
                  {auditTrail.length === 0 ? (
                    <p className="text-gray-500">{t('omni_inspector.no_audit')}</p>
                  ) : (
                    auditTrail.map((entry) => (
                      <div key={entry.id} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div className="font-medium">{entry.action}</div>
                            <div className="text-sm text-gray-500">{entry.user}</div>
                          </div>
                          <div className="text-sm text-gray-500">{entry.timestamp}</div>
                        </div>
                        {entry.changes && (
                          <div className="mt-2 text-sm">
                            {Object.entries(entry.changes).map(([key, change]) => (
                              <div key={key} className="mt-1">
                                <span className="font-medium">{key}:</span>{' '}
                                <span className="text-red-600">{JSON.stringify(change.old)}</span>{' '}
                                →{' '}
                                <span className="text-green-600">{JSON.stringify(change.new)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'vars' && (
                <div className="space-y-4">
                  {variables.length === 0 ? (
                    <p className="text-gray-500">{t('omni_inspector.no_variables')}</p>
                  ) : (
                    variables.map((variable) => (
                      <div
                        key={variable.key}
                        className="p-4 border border-gray-200 rounded-lg"
                      >
                        <div className="font-medium">{variable.key}</div>
                        <div className="text-sm text-gray-500">{variable.type}</div>
                        <div className="mt-2 text-sm font-mono bg-gray-50 p-2 rounded">
                          {JSON.stringify(variable.value, null, 2)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'evidence' && (
                <div className="space-y-4">
                  {evidence.length === 0 ? (
                    <p className="text-gray-500">{t('omni_inspector.no_evidence')}</p>
                  ) : (
                    evidence.map((item) => (
                      <div key={item.id} className="p-4 border border-gray-200 rounded-lg">
                        <div className="font-medium">{item.type}</div>
                        {item.description && (
                          <div className="text-sm text-gray-500 mt-1">{item.description}</div>
                        )}
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline mt-2 inline-block"
                        >
                          {t('omni_inspector.view_evidence')}
                        </a>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

