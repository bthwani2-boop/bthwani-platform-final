'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, Filter, MapPin, Star, Clock } from 'lucide-react';

interface SearchFilters {
  query: string;
  category: string;
  location: string;
  priceRange: [number, number];
  rating: number;
  sortBy: 'relevance' | 'price_low' | 'price_high' | 'rating' | 'distance';
  availability: 'all' | 'available' | 'busy';
}

interface SearchResult {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviewCount: number;
  price: number;
  currency: string;
  distance: number;
  isAvailable: boolean;
  image: string;
  description: string;
}

export default function AdvancedSearch() {
  const t = useTranslations('search');
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<SearchFilters>({
    query: searchParams.get('q') || '',
    category: searchParams.get('category') || 'all',
    location: searchParams.get('location') || '',
    priceRange: [
      parseInt(searchParams.get('minPrice') || '0'),
      parseInt(searchParams.get('maxPrice') || '1000')
    ],
    rating: parseInt(searchParams.get('rating') || '0'),
    sortBy: (searchParams.get('sort') as SearchFilters['sortBy']) || 'relevance',
    availability: (searchParams.get('availability') as SearchFilters['availability']) || 'all',
  });

  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Mock search results - in production, this would come from API
  const mockResults: SearchResult[] = [
    {
      id: '1',
      name: 'مطعم الشرق الأوسط',
      category: 'restaurants',
      rating: 4.5,
      reviewCount: 1250,
      price: 15000,
      currency: 'YER',
      distance: 2.3,
      isAvailable: true,
      image: '/placeholder-restaurant.jpg',
      description: 'أشهى الأطباق الشرقية بأيدي طهاة محترفين'
    },
    {
      id: '2',
      name: 'سوبرماركت الأمل',
      category: 'supermarkets',
      rating: 4.2,
      reviewCount: 890,
      price: 25000,
      currency: 'YER',
      distance: 1.8,
      isAvailable: true,
      image: '/placeholder-supermarket.jpg',
      description: 'جميع احتياجاتك اليومية في مكان واحد'
    },
    {
      id: '3',
      name: 'خدمات توصيل سريع',
      category: 'delivery',
      rating: 4.7,
      reviewCount: 2100,
      price: 5000,
      currency: 'YER',
      distance: 0.5,
      isAvailable: false,
      image: '/placeholder-delivery.jpg',
      description: 'توصيل سريع وآمن لجميع أنواع الطرود'
    }
  ];

  const categories = [
    { value: 'all', label: t('allCategories') },
    { value: 'restaurants', label: t('restaurants') },
    { value: 'supermarkets', label: t('supermarkets') },
    { value: 'delivery', label: t('delivery') },
    { value: 'services', label: t('services') },
  ];

  const sortOptions = [
    { value: 'relevance', label: t('sortRelevance') },
    { value: 'price_low', label: t('sortPriceLow') },
    { value: 'price_high', label: t('sortPriceHigh') },
    { value: 'rating', label: t('sortRating') },
    { value: 'distance', label: t('sortDistance') },
  ];

  const handleSearch = async () => {
    setLoading(true);

    // Update URL parameters
    const params = new URLSearchParams();
    if (filters.query) params.set('q', filters.query);
    if (filters.category !== 'all') params.set('category', filters.category);
    if (filters.location) params.set('location', filters.location);
    if (filters.priceRange[0] > 0) params.set('minPrice', filters.priceRange[0].toString());
    if (filters.priceRange[1] < 1000) params.set('maxPrice', filters.priceRange[1].toString());
    if (filters.rating > 0) params.set('rating', filters.rating.toString());
    if (filters.sortBy !== 'relevance') params.set('sort', filters.sortBy);
    if (filters.availability !== 'all') params.set('availability', filters.availability);

    router.push(`?${params.toString()}`, { scroll: false });

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Filter mock results based on criteria
    let filteredResults = [...mockResults];

    if (filters.query) {
      filteredResults = filteredResults.filter(result =>
        result.name.toLowerCase().includes(filters.query.toLowerCase()) ||
        result.description.toLowerCase().includes(filters.query.toLowerCase())
      );
    }

    if (filters.category !== 'all') {
      filteredResults = filteredResults.filter(result => result.category === filters.category);
    }

    if (filters.rating > 0) {
      filteredResults = filteredResults.filter(result => result.rating >= filters.rating);
    }

    if (filters.availability !== 'all') {
      filteredResults = filteredResults.filter(result =>
        filters.availability === 'available' ? result.isAvailable : !result.isAvailable
      );
    }

    // Sort results
    filteredResults.sort((a, b) => {
      switch (filters.sortBy) {
        case 'price_low':
          return a.price - b.price;
        case 'price_high':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        case 'distance':
          return a.distance - b.distance;
        default:
          return 0;
      }
    });

    setResults(filteredResults);
    setLoading(false);
  };

  useEffect(() => {
    handleSearch();
  }, [filters.sortBy, filters.availability]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Search Header */}
      <div className="mb-8">
        <div className="flex gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={filters.query}
              onChange={(e) => setFilters(prev => ({ ...prev, query: e.target.value }))}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex items-center gap-2"
          >
            <Filter className="w-5 h-5" />
            {t('filters')}
          </button>
          <button
            onClick={handleSearch}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            {t('search')}
          </button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('category')}
                </label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {categories.map(category => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Location Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('location')}
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder={t('locationPlaceholder')}
                    value={filters.location}
                    onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Rating Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('minRating')}
                </label>
                <div className="flex items-center gap-2">
                  {[0, 3, 4, 4.5].map(rating => (
                    <button
                      key={rating}
                      onClick={() => setFilters(prev => ({ ...prev, rating }))}
                      className={`flex items-center gap-1 px-3 py-2 rounded-md text-sm transition-colors ${
                        filters.rating === rating
                          ? 'bg-blue-100 text-blue-700 border border-blue-300'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <Star className="w-4 h-4" />
                      {rating === 0 ? t('any') : rating}+
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort Options */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('sortBy')}
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value as SearchFilters['sortBy'] }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {sortOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Search Results */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {t('results')} ({results.length})
          </h2>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span>{t('availability')}:</span>
            <select
              value={filters.availability}
              onChange={(e) => setFilters(prev => ({ ...prev, availability: e.target.value as SearchFilters['availability'] }))}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm"
            >
              <option value="all">{t('all')}</option>
              <option value="available">{t('available')}</option>
              <option value="busy">{t('busy')}</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">{t('searching')}</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((result) => (
              <div
                key={result.id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
              >
                <div className="h-48 bg-gray-200 relative">
                  <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                    <span>{result.category}</span>
                  </div>
                  {!result.isAvailable && (
                    <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs">
                      {t('busy')}
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
                      {result.name}
                    </h3>
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="font-medium">{result.rating}</span>
                      <span className="text-gray-500">({result.reviewCount})</span>
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {result.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <MapPin className="w-4 h-4" />
                      <span>{result.distance} km</span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-gray-900">
                        {result.price.toLocaleString()} {result.currency}
                      </div>
                    </div>
                  </div>

                  <button className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition-colors">
                    {t('viewDetails')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {results.length === 0 && !loading && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Search className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {t('noResults')}
            </h3>
            <p className="text-gray-600">
              {t('tryDifferentSearch')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
