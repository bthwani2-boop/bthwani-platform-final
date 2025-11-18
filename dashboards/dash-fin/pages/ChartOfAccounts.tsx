'use client';

import React, { useState, useEffect } from 'react';
import { DashboardShell } from '../../_shared/components/DashboardShell';
import { useTranslation } from 'react-i18next';

interface LedgerAccount {
  id: string;
  code: string;
  name_ar: string;
  name_en: string;
  type: string;
  parent_id?: string;
  is_postable: boolean;
  children?: LedgerAccount[];
}

export default function ChartOfAccountsPage() {
  const { t, i18n } = useTranslation();
  const [accounts, setAccounts] = useState<LedgerAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  useEffect(() => {
    // TODO: Fetch from /api/fin/ledger/accounts/tree
    fetch('/api/fin/ledger/accounts/tree')
      .then((res) => res.json())
      .then((data) => {
        setAccounts(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const toggleNode = (id: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedNodes(newExpanded);
  };

  const renderAccountTree = (account: LedgerAccount, level: number = 0): React.ReactNode => {
    const hasChildren = account.children && account.children.length > 0;
    const isExpanded = expandedNodes.has(account.id);

    return (
      <div key={account.id} className="select-none">
        <div
          className={`flex items-center py-2 px-4 hover:bg-gray-50 cursor-pointer ${
            level > 0 ? 'ml-' + level * 4 : ''
          }`}
          onClick={() => hasChildren && toggleNode(account.id)}
        >
          {hasChildren && (
            <span className="mr-2 w-4 text-center">
              {isExpanded ? '▼' : '▶'}
            </span>
          )}
          {!hasChildren && <span className="mr-2 w-4"></span>}
          <span className="font-mono text-sm text-gray-600 w-20">{account.code}</span>
          <span className="flex-1">{i18n.language === 'ar' ? account.name_ar : account.name_en}</span>
          <span className="text-xs text-gray-500">{account.type}</span>
          {account.is_postable && (
            <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
              {t('fin.coa.postable', 'Postable')}
            </span>
          )}
        </div>
        {hasChildren && isExpanded && (
          <div>
            {account.children!.map((child) => renderAccountTree(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <DashboardShell surface="finance" role="finance" screenId="fin.ledger.chart_of_accounts">
      <div className="p-6" dir={i18n.dir()}>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">
            {t('fin.coa.title', 'شجرة الحسابات')}
          </h1>
          <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            {t('fin.coa.addAccount', 'إضافة حساب')}
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow">
            <div className="border-b p-4">
              <div className="flex items-center">
                <span className="font-mono text-sm text-gray-600 w-20">
                  {t('fin.coa.code', 'الكود')}
                </span>
                <span className="flex-1 font-medium">
                  {t('fin.coa.name', 'الاسم')}
                </span>
                <span className="text-xs text-gray-500">
                  {t('fin.coa.type', 'النوع')}
                </span>
              </div>
            </div>
            <div className="divide-y">
              {accounts.map((account) => renderAccountTree(account))}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

