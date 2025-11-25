/**
 * لوحة إدارة المنتجات والكتالوج - Products & Catalog Management Dashboard
 * إدارة المنتجات والكتالوج والفئات والخصائص والجرد
 */

'use client';

import React, { useState } from 'react';
import { useProductStats, useProducts } from '@/hooks/useProducts';

interface ProductsDashboardProps {
  locale: string;
  activeTab: string;
}

export function ProductsDashboard({ locale, activeTab }: ProductsDashboardProps) {
  const isRTL = locale === 'ar';

  const renderTabContent = () => {
    switch (activeTab) {
      case 'TAB_PRODUCTS_OVERVIEW':
        return <OverviewTab locale={locale} isRTL={isRTL} />;
      case 'TAB_PRODUCTS_CATALOG':
        return <CatalogTab locale={locale} isRTL={isRTL} />;
      case 'TAB_PRODUCTS_CATEGORIES':
        return <CategoriesTab locale={locale} isRTL={isRTL} />;
      case 'TAB_PRODUCTS_ATTRIBUTES':
        return <AttributesTab locale={locale} isRTL={isRTL} />;
      case 'TAB_PRODUCTS_INVENTORY':
        return <InventoryTab locale={locale} isRTL={isRTL} />;
      case 'TAB_PRODUCTS_PRICING':
        return <PricingTab locale={locale} isRTL={isRTL} />;
      case 'TAB_PRODUCTS_PROMOTIONS':
        return <PromotionsTab locale={locale} isRTL={isRTL} />;
      case 'TAB_PRODUCTS_IMPORT':
        return <ImportExportTab locale={locale} isRTL={isRTL} />;
      default:
        return <OverviewTab locale={locale} isRTL={isRTL} />;
    }
  };

  return <div className="space-y-6">{renderTabContent()}</div>;
}

// نظرة عامة
function OverviewTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { stats, loading: statsLoading } = useProductStats();
  const { products, loading: productsLoading } = useProducts();

  if (statsLoading || productsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const displayStats = [
    {
      label: isRTL ? 'إجمالي المنتجات' : 'Total Products',
      value: stats?.total_products.toLocaleString() || '0',
      change: '+8%',
      trend: 'up' as const,
      icon: '📦',
    },
    {
      label: isRTL ? 'الفئات النشطة' : 'Active Categories',
      value: stats?.active_categories.toLocaleString() || '0',
      change: '+3',
      trend: 'up' as const,
      icon: '📁',
    },
    {
      label: isRTL ? 'المنتجات المتاحة' : 'Available Products',
      value: stats?.available_products.toLocaleString() || '0',
      change: '90%',
      trend: 'stable' as const,
      icon: '✅',
    },
    {
      label: isRTL ? 'قيمة المخزون' : 'Inventory Value',
      value: stats ? `₪${(parseFloat(stats.inventory_value.amount) / 1000000).toFixed(1)}M` : '₪0',
      change: '+12%',
      trend: 'up' as const,
      icon: '💰',
    },
  ];

  const recentProducts = products.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <span className="text-2xl">{stat.icon}</span>
              </div>
              <span className={`text-sm font-semibold ${
                stat.trend === 'up' ? 'text-green-600' : stat.trend === 'down' ? 'text-red-600' : 'text-gray-500'
              }`}>
                {stat.change}
              </span>
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</p>
            <p className="text-sm text-gray-600">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Products */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'المنتجات الأخيرة' : 'Recent Products'}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المنتج' : 'Product'}</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">SKU</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الفئة' : 'Category'}</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المخزون' : 'Stock'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد منتجات' : 'No products'}
                  </td>
                </tr>
              ) : (
                recentProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium">{product.name}</td>
                    <td className="px-6 py-4 text-gray-500">{product.sku}</td>
                    <td className="px-6 py-4 text-gray-500">{product.category || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        product.status === 'active' ? 'bg-green-100 text-green-700' : 
                        product.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {product.status === 'active' ? (isRTL ? 'نشط' : 'Active') : 
                         product.status === 'pending' ? (isRTL ? 'قيد المراجعة' : 'Pending') :
                         (isRTL ? 'غير نشط' : 'Inactive')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={product.stock > 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                        {product.stock}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'إجراءات سريعة' : 'Quick Actions'}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: '➕', label: isRTL ? 'إضافة منتج' : 'Add Product' },
            { icon: '📁', label: isRTL ? 'إدارة الفئات' : 'Manage Categories' },
            { icon: '📊', label: isRTL ? 'عرض التقارير' : 'View Reports' },
            { icon: '📥', label: isRTL ? 'استيراد' : 'Import' },
          ].map((action, index) => (
            <button key={index} className="flex flex-col items-center gap-2 p-4 rounded-lg border border-gray-200 hover:border-primary hover:bg-primary/5 transition-colors">
              <span className="text-2xl">{action.icon}</span>
              <span className="text-sm font-medium text-gray-700">{action.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// الكتالوج الرئيسي
function CatalogTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'الكتالوج الرئيسي' : 'Master Catalog'}
        </h3>
        <p className="text-gray-600">
          {isRTL ? 'محتوى قيد التطوير' : 'Content under development'}
        </p>
      </div>
    </div>
  );
}

// الفئات
function CategoriesTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'الفئات' : 'Categories'}
        </h3>
        <p className="text-gray-600">
          {isRTL ? 'محتوى قيد التطوير' : 'Content under development'}
        </p>
      </div>
    </div>
  );
}

// الخصائص
function AttributesTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'الخصائص' : 'Attributes'}
        </h3>
        <p className="text-gray-600">
          {isRTL ? 'محتوى قيد التطوير' : 'Content under development'}
        </p>
      </div>
    </div>
  );
}

// الجرد
function InventoryTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'الجرد' : 'Inventory'}
        </h3>
        <p className="text-gray-600">
          {isRTL ? 'محتوى قيد التطوير' : 'Content under development'}
        </p>
      </div>
    </div>
  );
}

// التسعير
function PricingTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'التسعير' : 'Pricing'}
        </h3>
        <p className="text-gray-600">
          {isRTL ? 'محتوى قيد التطوير' : 'Content under development'}
        </p>
      </div>
    </div>
  );
}

// العروض والترويج
function PromotionsTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'العروض والترويج' : 'Promotions'}
        </h3>
        <p className="text-gray-600">
          {isRTL ? 'محتوى قيد التطوير' : 'Content under development'}
        </p>
      </div>
    </div>
  );
}

// الاستيراد والتصدير
function ImportExportTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'الاستيراد والتصدير' : 'Import & Export'}
        </h3>
        <p className="text-gray-600">
          {isRTL ? 'محتوى قيد التطوير' : 'Content under development'}
        </p>
      </div>
    </div>
  );
}

export default ProductsDashboard;

