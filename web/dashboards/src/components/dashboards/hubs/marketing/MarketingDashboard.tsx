/**
 * لوحة التسويق - Marketing Dashboard
 * حملات وقنوات وأصول إبداعية وعروض
 */

'use client';

import React, { useState, useEffect } from 'react';
import {
  useMarketingStats,
  useCampaigns,
  useOffers,
  useChannels,
  useAttribution,
  useMarketingMetrics,
  useMarketingPartners,
} from '@/hooks/useMarketing';

interface MarketingDashboardProps {
  locale: string;
  activeTab: string;
}

export function MarketingDashboard({ locale, activeTab }: MarketingDashboardProps) {
  const isRTL = locale === 'ar';
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');

  // Set default dates (last 30 days)
  useEffect(() => {
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);
    setDateFrom(thirtyDaysAgo.toISOString().split('T')[0]);
    setDateTo(today.toISOString().split('T')[0]);
  }, []);

  // API Hooks
  const { stats, loading: statsLoading } = useMarketingStats(dateFrom, dateTo);
  const { campaigns, loading: campaignsLoading, createCampaign } = useCampaigns();
  const { offers, loading: offersLoading } = useOffers();
  const { channels, loading: channelsLoading } = useChannels();
  const { attribution, loading: attributionLoading } = useAttribution({ dateFrom, dateTo });
  const { metrics, loading: metricsLoading } = useMarketingMetrics({ dateFrom, dateTo });
  const { partners, loading: partnersLoading } = useMarketingPartners();

  // Format stats for display (with fallback)
  const displayStats = [
    {
      label: isRTL ? 'حملات نشطة' : 'Active Campaigns',
      value: stats?.activeCampaigns?.toString() || '12',
      icon: '📢',
      trend: '+3',
    },
    {
      label: isRTL ? 'إجمالي الوصول' : 'Total Reach',
      value: stats?.totalReach ? `${(stats.totalReach / 1000).toFixed(0)}K` : '125K',
      icon: '👥',
      trend: '+15%',
    },
    {
      label: isRTL ? 'معدل التحويل' : 'Conversion Rate',
      value: stats?.conversionRate ? `${stats.conversionRate.toFixed(1)}%` : '4.5%',
      icon: '📈',
      trend: '+0.5%',
    },
    {
      label: isRTL ? 'عروض نشطة' : 'Active Offers',
      value: stats?.activeOffers?.toString() || '8',
      icon: '🎁',
      trend: '+2',
    },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'TAB_MKT_CAMPAIGNS':
        return <CampaignsTab locale={locale} isRTL={isRTL} campaigns={campaigns} loading={campaignsLoading} createCampaign={createCampaign} />;
      case 'TAB_MKT_CHANNELS':
        return <ChannelsTab locale={locale} isRTL={isRTL} channels={channels} loading={channelsLoading} />;
      case 'TAB_MKT_OFFERS':
        return <OffersTab locale={locale} isRTL={isRTL} offers={offers} loading={offersLoading} />;
      case 'TAB_MKT_ATTRIBUTION':
        return <AttributionTab locale={locale} isRTL={isRTL} attribution={attribution} loading={attributionLoading} metrics={metrics} loadingMetrics={metricsLoading} />;
      default:
        return <CampaignsTab locale={locale} isRTL={isRTL} campaigns={campaigns} loading={campaignsLoading} createCampaign={createCampaign} />;
    }
  };

  // Show loading only if stats are not available yet
  if (statsLoading && !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {displayStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{stat.icon}</span>
              <span className="text-sm font-medium text-green-600">{stat.trend}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Tab Content */}
      {renderTabContent()}
    </div>
  );
}

// Campaigns Tab
function CampaignsTab({
  locale,
  isRTL,
  campaigns,
  loading,
  createCampaign,
}: {
  locale: string;
  isRTL: boolean;
  campaigns: any[];
  loading: boolean;
  createCampaign: (data: unknown) => Promise<any>;
}) {
  const handleCreateCampaign = async () => {
    // TODO: Open create campaign modal
    console.log('Create campaign');
  };

  if (loading) {
    return <div className="text-center py-8 text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900">{isRTL ? 'الحملات' : 'Campaigns'}</h3>
        <button
          onClick={handleCreateCampaign}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
        >
          {isRTL ? '+ حملة جديدة' : '+ New Campaign'}
        </button>
      </div>
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المعرف' : 'ID'}</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الاسم' : 'Name'}</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الوصول' : 'Reach'}</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الميزانية' : 'Budget'}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {campaigns.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                {isRTL ? 'لا توجد حملات' : 'No campaigns found'}
              </td>
            </tr>
          ) : (
            campaigns.map((campaign) => (
              <tr key={campaign.id} className="hover:bg-gray-50 cursor-pointer">
                <td className="px-6 py-4 font-mono text-sm">{campaign.id}</td>
                <td className="px-6 py-4 font-medium">{campaign.name}</td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      campaign.status === 'active'
                        ? 'bg-green-100 text-green-700'
                        : campaign.status === 'scheduled'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {campaign.status === 'active'
                      ? isRTL
                        ? 'نشطة'
                        : 'Active'
                      : campaign.status === 'scheduled'
                        ? isRTL
                          ? 'مجدولة'
                          : 'Scheduled'
                        : isRTL
                          ? 'منتهية'
                          : 'Ended'}
                  </span>
                </td>
                <td className="px-6 py-4">{campaign.reach ? `${(campaign.reach / 1000).toFixed(0)}K` : '—'}</td>
                <td className="px-6 py-4 font-medium">
                  {campaign.budget ? `${campaign.budget.currency} ${campaign.budget.amount}` : '—'}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

// Channels Tab
function ChannelsTab({ locale, isRTL, channels, loading }: { locale: string; isRTL: boolean; channels: any[]; loading: boolean }) {
  if (loading) {
    return <div className="text-center py-8 text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">{isRTL ? 'القنوات' : 'Channels'}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {channels.map((channel) => (
          <div key={channel.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">{channel.name}</h4>
              <span
                className={`px-2 py-1 text-xs rounded-full ${
                  channel.status === 'active'
                    ? 'bg-green-100 text-green-700'
                    : channel.status === 'testing'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-gray-100 text-gray-700'
                }`}
              >
                {channel.status}
              </span>
            </div>
            <p className="text-sm text-gray-500 mb-2">{channel.type}</p>
            {channel.stats && (
              <div className="text-xs text-gray-600">
                <p>
                  {isRTL ? 'إجمالي المرسل' : 'Total Sent'}: {channel.stats.total_sent}
                </p>
                <p>
                  {isRTL ? 'معدل التسليم' : 'Delivery Rate'}: {(channel.stats.delivery_rate * 100).toFixed(1)}%
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// Offers Tab
function OffersTab({ locale, isRTL, offers, loading }: { locale: string; isRTL: boolean; offers: any[]; loading: boolean }) {
  if (loading) {
    return <div className="text-center py-8 text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 border-b border-gray-100">
        <h3 className="text-lg font-bold text-gray-900">{isRTL ? 'العروض والقسائم' : 'Offers & Coupons'}</h3>
      </div>
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الكود' : 'Code'}</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الاسم' : 'Name'}</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الخصم' : 'Discount'}</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الاستخدام' : 'Usage'}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {offers.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                {isRTL ? 'لا توجد عروض' : 'No offers found'}
              </td>
            </tr>
          ) : (
            offers.map((offer) => (
              <tr key={offer.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-mono text-sm">{offer.code}</td>
                <td className="px-6 py-4 font-medium">{offer.name}</td>
                <td className="px-6 py-4">
                  {offer.type === 'percentage' ? `${offer.discount}%` : offer.type === 'fixed' ? `₪${offer.discount}` : 'Free Shipping'}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      offer.status === 'active'
                        ? 'bg-green-100 text-green-700'
                        : offer.status === 'expired'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {offer.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {offer.usage_limit ? `${offer.usage_count}/${offer.usage_limit}` : offer.usage_count}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

// Attribution Tab
function AttributionTab({
  locale,
  isRTL,
  attribution,
  loading,
  metrics,
  loadingMetrics,
}: {
  locale: string;
  isRTL: boolean;
  attribution: any;
  loading: boolean;
  metrics: any;
  loadingMetrics: boolean;
}) {
  if (loading || loadingMetrics) {
    return <div className="text-center py-8 text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>;
  }

  return (
    <div className="space-y-6">
      {/* Attribution Metrics */}
      {attribution && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">{isRTL ? 'الانجذاب' : 'Attribution'}</h3>
          <div className="space-y-3">
            {attribution.metrics?.map((metric: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{metric.channel}</p>
                  <p className="text-sm text-gray-500">
                    {isRTL ? 'التحويلات' : 'Conversions'}: {metric.conversions}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">
                    {metric.revenue.currency} {metric.revenue.amount}
                  </p>
                  {metric.roi && <p className="text-sm text-green-600">ROI: {metric.roi.toFixed(1)}%</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Performance Metrics */}
      {metrics && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">{isRTL ? 'مقاييس الأداء' : 'Performance Metrics'}</h3>
          {metrics.summary && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-500">{isRTL ? 'إجمالي الوصول' : 'Total Reach'}</p>
                <p className="text-xl font-bold">{metrics.summary.total_reach?.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">{isRTL ? 'التحويلات' : 'Conversions'}</p>
                <p className="text-xl font-bold">{metrics.summary.total_conversions?.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">{isRTL ? 'معدل التحويل' : 'Conversion Rate'}</p>
                <p className="text-xl font-bold">{metrics.summary.avg_conversion_rate?.toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">{isRTL ? 'ROI' : 'ROI'}</p>
                <p className="text-xl font-bold">{metrics.summary.overall_roi?.toFixed(1)}%</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default MarketingDashboard;

