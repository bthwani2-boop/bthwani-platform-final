import { fetchClient } from '@bthwani/http-core';

'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface SearchResult {
  id: string;
  title: string;
  subtitle?: string;
  service?: string;
  screen?: string;
  type: 'screen' | 'entity' | 'action';
}

interface SearchBarProps {
  placeholderAr?: string;
  placeholderEn?: string;
  minChars?: number;
  autosuggest?: boolean;
  maxResults?: number;
  groupByService?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholderAr = 'ابحث...',
  placeholderEn = 'Search...',
  minChars = 2,
  autosuggest = true,
  maxResults = 10,
  groupByService = true,
}) => {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dir = i18n.dir();
  const placeholder = dir === 'rtl' ? placeholderAr : placeholderEn;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const performSearch = useCallback(
    async (searchQuery: string) => {
      if (searchQuery.length < minChars) {
        setResults([]);
        setIsOpen(false);
        return;
      }

      setIsSearching(true);
      try {
        // TODO: Replace with actual API call
        const data = await fetchClient<{ results?: any[] }>(
          `/api/search?q=${encodeURIComponent(searchQuery)}&limit=${maxResults}`
        );
        setResults(data.results || []);
        setIsOpen(true);
      } catch (error) {
        console.error('Search failed:', error);
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    },
    [minChars, maxResults],
  );

  useEffect(() => {
    if (autosuggest && query.length >= minChars) {
      const timeoutId = setTimeout(() => {
        performSearch(query);
      }, 300);
      return () => clearTimeout(timeoutId);
    } else {
      setResults([]);
      setIsOpen(false);
    }
  }, [query, autosuggest, minChars, performSearch]);

  const groupedResults = groupByService
    ? results.reduce(
        (acc, result) => {
          const service = result.service || 'other';
          if (!acc[service]) {
            acc[service] = [];
          }
          acc[service].push(result);
          return acc;
        },
        {} as Record<string, SearchResult[]>,
      )
    : { all: results };

  return (
    <div ref={searchRef} className="relative w-full max-w-md" dir={dir}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= minChars && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          role="searchbox"
          aria-label={t('bars.sys.search.title')}
          aria-expanded={isOpen}
          aria-controls="search-results"
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          <kbd className="px-2 py-1 text-xs font-semibold text-gray-500 bg-gray-100 border border-gray-200 rounded">
            {dir === 'rtl' ? 'Ctrl+K' : '⌘K'}
          </kbd>
        </div>
      </div>

      {isOpen && (results.length > 0 || isSearching) && (
        <div
          id="search-results"
          className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-96 overflow-y-auto"
          role="listbox"
        >
          {isSearching ? (
            <div className="px-4 py-8 text-center text-gray-500">
              {t('bars.sys.search.searching')}
            </div>
          ) : (
            <>
              {Object.entries(groupedResults).map(([service, serviceResults]) => (
                <div key={service} className="py-2">
                  {groupByService && (
                    <div className="px-4 py-1 text-xs font-semibold text-gray-500 bg-gray-50 uppercase">
                      {service}
                    </div>
                  )}
                  {serviceResults.map((result) => (
                    <button
                      key={result.id}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                      onClick={() => {
                        // TODO: Navigate to result
                        console.log('Navigate to:', result);
                        setIsOpen(false);
                      }}
                      role="option"
                    >
                      <div className="font-medium">{result.title}</div>
                      {result.subtitle && (
                        <div className="text-sm text-gray-500">{result.subtitle}</div>
                      )}
                    </button>
                  ))}
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
};
