'use client';

import { useState, useEffect } from 'react';

interface FeatureFlag {
  id: string;
  flag_key: string;
  name: string;
  description: string;
  service_ref: string;
  enabled: boolean;
  rollout_percentage: number;
  created_at: string;
  updated_at: string;
}

export default function FeatureFlagsPage() {
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    serviceRef: '',
    enabled: '',
  });

  useEffect(() => {
    fetchFlags();
  }, [filters]);

  const fetchFlags = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (filters.serviceRef) queryParams.append('serviceRef', filters.serviceRef);
      if (filters.enabled) queryParams.append('enabled', filters.enabled);

      const response = await fetch(`/api/control-plane/feature-flags?${queryParams}`);
      if (response.ok) {
        const data = await response.json();
        setFlags(data);
      }
    } catch (error) {
      console.error('Failed to fetch flags:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFlag = async (id: string, enabled: boolean) => {
    try {
      const response = await fetch(`/api/control-plane/feature-flags/${id}/toggle`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          enabled,
          reason: `Toggled via Dash-SSOT: ${enabled ? 'enabled' : 'disabled'}`,
        }),
      });

      if (response.ok) {
        await fetchFlags();
      }
    } catch (error) {
      console.error('Failed to toggle flag:', error);
    }
  };

  const handleRolloutChange = async (id: string, percentage: number) => {
    try {
      const response = await fetch(`/api/control-plane/feature-flags/${id}/rollout`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          percentage,
          reason: `Rollout changed to ${percentage}% via Dash-SSOT`,
        }),
      });

      if (response.ok) {
        await fetchFlags();
      }
    } catch (error) {
      console.error('Failed to update rollout:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Feature Flags</h1>
          <p className="text-gray-600 mt-1">Manage feature toggles and rollouts</p>
        </div>
        <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors">
          Add Feature Flag
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Service
            </label>
            <select
              value={filters.serviceRef}
              onChange={(e) => setFilters(prev => ({ ...prev, serviceRef: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Services</option>
              <option value="DSH">Delivery Service (DSH)</option>
              <option value="WLT">Wallet Service (WLT)</option>
              <option value="AMN">Transport Service (AMN)</option>
              <option value="KNZ">Marketplace (KNZ)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={filters.enabled}
              onChange={(e) => setFilters(prev => ({ ...prev, enabled: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Status</option>
              <option value="true">Enabled</option>
              <option value="false">Disabled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Feature Flags Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading feature flags...</p>
          </div>
        ) : (
          flags.map((flag) => (
            <div key={flag.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{flag.name}</h3>
                <button
                  onClick={() => handleToggleFlag(flag.id, !flag.enabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    flag.enabled ? 'bg-green-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      flag.enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <p className="text-sm text-gray-600 mb-4">{flag.description}</p>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Service:</span>
                  <span className="font-medium">{flag.service_ref}</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Status:</span>
                  <span className={`font-medium ${flag.enabled ? 'text-green-600' : 'text-red-600'}`}>
                    {flag.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-500">Rollout:</span>
                    <span className="font-medium">{flag.rollout_percentage}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={flag.rollout_percentage}
                    onChange={(e) => handleRolloutChange(flag.id, parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="text-xs text-gray-500">
                  Updated: {new Date(flag.updated_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {flags.length === 0 && !loading && (
        <div className="text-center py-12">
          <p className="text-gray-500">No feature flags found matching the current filters.</p>
        </div>
      )}
    </div>
  );
}
