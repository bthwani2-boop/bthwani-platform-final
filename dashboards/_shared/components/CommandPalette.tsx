'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';

interface Command {
  id: string;
  label: string;
  labelAr?: string;
  category: string;
  action: () => void;
  shortcut?: string;
  icon?: string;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  commands?: Command[];
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  commands: customCommands,
}) => {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dir = i18n.dir();

  const defaultCommands: Command[] = [
    {
      id: 'go-to-admin',
      label: 'Go to Admin Dashboard',
      labelAr: 'انتقل إلى لوحة الإدارة',
      category: 'navigation',
      action: () => router.push('/admin'),
    },
    {
      id: 'go-to-finance',
      label: 'Go to Finance Dashboard',
      labelAr: 'انتقل إلى لوحة المالية',
      category: 'navigation',
      action: () => router.push('/fin'),
    },
    {
      id: 'new-order',
      label: 'New Order',
      labelAr: 'طلب جديد',
      category: 'actions',
      action: () => router.push('/orders/new'),
    },
    {
      id: 'export-masked',
      label: 'Export Masked Data',
      labelAr: 'تصدير بيانات مقنعة',
      category: 'actions',
      action: () => {
        // TODO: Trigger export with masking
        console.log('Export masked data');
      },
    },
    {
      id: 'toggle-sensitive-mode',
      label: 'Toggle Sensitive Mode',
      labelAr: 'تبديل وضع الحساسية',
      category: 'settings',
      action: () => {
        // TODO: Toggle sensitive mode
        console.log('Toggle sensitive mode');
      },
    },
  ];

  const commands = customCommands || defaultCommands;

  const filteredCommands = commands.filter((cmd) => {
    const searchText = dir === 'rtl' ? cmd.labelAr || cmd.label : cmd.label;
    return searchText.toLowerCase().includes(query.toLowerCase());
  });

  const groupedCommands = filteredCommands.reduce((acc, cmd) => {
    if (!acc[cmd.category]) {
      acc[cmd.category] = [];
    }
    acc[cmd.category].push(cmd);
    return acc;
  }, {} as Record<string, Command[]>);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        // Toggle handled by parent
      }

      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, filteredCommands.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
          onClose();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black bg-opacity-50"
      dir={dir}
      role="dialog"
      aria-label={t('command_palette.title')}
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="w-full max-w-2xl mx-4 bg-white rounded-lg shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center border-b border-gray-200 px-4">
          <svg
            className="w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder={t('command_palette.placeholder')}
            className="flex-1 px-4 py-3 outline-none"
          />
          <kbd className="px-2 py-1 text-xs font-semibold text-gray-500 bg-gray-100 border border-gray-200 rounded">
            ESC
          </kbd>
        </div>

        <div className="max-h-96 overflow-y-auto">
          {Object.keys(groupedCommands).length === 0 ? (
            <div className="px-4 py-8 text-center text-gray-500">
              {t('command_palette.no_results')}
            </div>
          ) : (
            Object.entries(groupedCommands).map(([category, categoryCommands]) => (
              <div key={category} className="py-2">
                <div className="px-4 py-1 text-xs font-semibold text-gray-500 bg-gray-50 uppercase">
                  {category}
                </div>
                {categoryCommands.map((cmd, index) => {
                  const globalIndex = filteredCommands.indexOf(cmd);
                  const isSelected = globalIndex === selectedIndex;
                  const label = dir === 'rtl' ? cmd.labelAr || cmd.label : cmd.label;

                  return (
                    <button
                      key={cmd.id}
                      onClick={() => {
                        cmd.action();
                        onClose();
                      }}
                      className={`w-full px-4 py-2 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none ${
                        isSelected ? 'bg-gray-50' : ''
                      }`}
                    >
                      <div className="font-medium">{label}</div>
                      {cmd.shortcut && (
                        <div className="text-xs text-gray-500">{cmd.shortcut}</div>
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

