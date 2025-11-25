'use client';

import { useState, useEffect } from 'react';

interface RuntimeVariable {
  id: string;
  var_key: string;
  scope: string;
  current_value: string;
  service_ref: string;
  description: string;
  status: string;
  sensitivity: string;
  owner_role: string;
  created_at: string;
  updated_at: string;
}

export default function RuntimeVariablesPage() {
  const [variables, setVariables] = useState<RuntimeVariable[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVariable, setSelectedVariable] = useState<RuntimeVariable | null>(null);
  const [filters, setFilters] = useState({
    serviceRef: '',
    scope: '',
    status: '',
  });

  useEffect(() => {
    fetchVariables();
  }, [filters]);

  const fetchVariables = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (filters.serviceRef) queryParams.append('serviceRef', filters.serviceRef);
      if (filters.scope) queryParams.append('scope', filters.scope);
      if (filters.status) queryParams.append('status', filters.status);

      const response = await fetch(`/api/control-plane/runtime-vars?${queryParams}`);
      if (response.ok) {
        const data = await response.json();
        setVariables(data);
      }
    } catch (error) {
      console.error('Failed to fetch variables:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateVariable = async (id: string, updates: Partial<RuntimeVariable>) => {
    try {
      const response = await fetch(`/api/control-plane/runtime-vars/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...updates,
          reason: 'Updated via Dash-SSOT',
        }),
      });

      if (response.ok) {
        await fetchVariables();
        setSelectedVariable(null);
      }
    } catch (error) {
      console.error('Failed to update variable:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Runtime Variables</h1>
          <p className="text-gray-600 mt-1">Manage runtime configuration variables</p>
        </div>
        <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors">
          Add Variable
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              Scope
            </label>
            <select
              value={filters.scope}
              onChange={(e) => setFilters(prev => ({ ...prev, scope: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Scopes</option>
              <option value="GLOBAL">Global</option>
              <option value="REGION">Region</option>
              <option value="CITY">City</option>
              <option value="ZONE">Zone</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Status</option>
              <option value="DRAFT">Draft</option>
              <option value="ACTIVE">Active</option>
              <option value="DEPRECATED">Deprecated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Variables Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading variables...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Variable Key
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Scope
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Service
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Current Value
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {variables.map((variable) => (
                  <tr key={variable.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {variable.var_key}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        variable.scope === 'GLOBAL' ? 'bg-blue-100 text-blue-800' :
                        variable.scope === 'REGION' ? 'bg-green-100 text-green-800' :
                        variable.scope === 'CITY' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {variable.scope}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {variable.service_ref}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                      {variable.current_value}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        variable.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                        variable.status === 'DRAFT' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {variable.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => setSelectedVariable(variable)}
                        className="text-primary-600 hover:text-primary-900 mr-4"
                      >
                        Edit
                      </button>
                      <button className="text-gray-600 hover:text-gray-900">
                        History
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {selectedVariable && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Edit Variable: {selectedVariable.var_key}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Value
                </label>
                <input
                  type="text"
                  defaultValue={selectedVariable.current_value}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  id="edit-value"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  defaultValue={selectedVariable.description}
                  rows={3}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  id="edit-description"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setSelectedVariable(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const valueInput = document.getElementById('edit-value') as HTMLInputElement;
                  const descInput = document.getElementById('edit-description') as HTMLTextAreaElement;

                  handleUpdateVariable(selectedVariable.id, {
                    current_value: valueInput.value,
                    description: descInput.value,
                  });
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-md transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
