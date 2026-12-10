import React, { useMemo, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal, Star, X } from 'lucide-react';
import { ALL_BRANDS, CATEGORIES, PRODUCTS } from '../data/catalog';
import { calcDiscountPercent } from '../lib/validation';
import { CategorySlug, FilterState, Product, SortOption } from '../types/store';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  filters: FilterState;
  onChangeFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const PRICE_PRESETS: { label: string; min: number | null; max: number | null }[] = [
  { label: 'Any Price', min: null, max: null },
  { label: 'Under ₹1,500', min: null, max: 1500 },
  { label: '₹1,500 – ₹5,000', min: 1500, max: 5000 },
  { label: '₹5,000 – ₹30,000', min: 5000, max: 30000 },
  { label: 'Above ₹30,000', min: 30000, max: null },
];

export const CatalogView: React.FC<CatalogViewProps> = ({
  filters,
  onChangeFilters,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = filters.query.trim().toLowerCase();

    const matched = PRODUCTS.filter((p) => {
      if (filters.category !== 'all' && p.category !== filters.category) {
        return false;
      }
      if (q) {
        const haystack = `${p.title} ${p.brand} ${p.categoryLabel} ${p.description} ${p.highlights.join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (filters.brands.length > 0 && !filters.brands.includes(p.brand)) {
        return false;
      }
      if (filters.minPrice !== null && p.price < filters.minPrice) {
        return false;
      }
      if (filters.maxPrice !== null && p.price > filters.maxPrice) {
        return false;
      }
      if (p.rating < filters.minRating) {
        return false;
      }
      if (calcDiscountPercent(p.price, p.mrp) < filters.minDiscount) {
        return false;
      }
      if (filters.inStockOnly && !p.inStock) {
        return false;
      }
      if (filters.expressOnly && !p.expressDelivery) {
        return false;
      }
      return true;
    });

    const sorted = [...matched];
    switch (filters.sortBy) {
      case 'price_asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating_desc':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount_desc':
        sorted.sort(
          (a, b) =>
            calcDiscountPercent(b.price, b.mrp) -
            calcDiscountPercent(a.price, a.mrp)
        );
        break;
      default:
        break;
    }
    return sorted;
  }, [filters]);

  const toggleBrand = (brand: string) => {
    onChangeFilters((prev) => ({
      ...prev,
      brands: prev.brands.includes(brand)
        ? prev.brands.filter((b) => b !== brand)
        : [...prev.brands, brand],
    }));
  };

  const resetFilters = () => {
    onChangeFilters({
      query: '',
      category: 'all',
      brands: [],
      minPrice: null,
      maxPrice: null,
      minRating: 0,
      minDiscount: 0,
      inStockOnly: false,
      expressOnly: false,
      sortBy: 'relevance',
    });
  };

  const activeFilterCount =
    (filters.category !== 'all' ? 1 : 0) +
    filters.brands.length +
    (filters.minPrice !== null || filters.maxPrice !== null ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.minDiscount > 0 ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0) +
    (filters.expressOnly ? 1 : 0);

  const FilterPanelContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <h2 className="font-display text-base font-bold text-slate-900">
          Filters
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2874F0] hover:text-blue-800"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset All</span>
        </button>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
          Department
        </h3>
        <div className="space-y-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() =>
                onChangeFilters((prev) => ({ ...prev, category: cat.slug as CategorySlug }))
              }
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                filters.category === cat.slug
                  ? 'bg-blue-50 text-[#2874F0] font-semibold'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Presets & Custom Range */}
      <div className="border-t border-slate-100 pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
          Price Range
        </h3>
        <div className="space-y-1.5">
          {PRICE_PRESETS.map((preset) => {
            const isSelected =
              filters.minPrice === preset.min && filters.maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  onChangeFilters((prev) => ({
                    ...prev,
                    minPrice: preset.min,
                    maxPrice: preset.max,
                  }))
                }
                className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors tabular-nums ${
                  isSelected
                    ? 'bg-slate-900 text-white font-medium'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="min-price" className="block text-[11px] text-slate-500 mb-1">
              Min ₹
            </label>
            <input
              id="min-price"
              type="number"
              min={0}
              placeholder="0"
              value={filters.minPrice ?? ''}
              onChange={(e) =>
                onChangeFilters((prev) => ({
                  ...prev,
                  minPrice: e.target.value ? Number(e.target.value) : null,
                }))
              }
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs tabular-nums focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label htmlFor="max-price" className="block text-[11px] text-slate-500 mb-1">
              Max ₹
            </label>
            <input
              id="max-price"
              type="number"
              min={0}
              placeholder="100000"
              value={filters.maxPrice ?? ''}
              onChange={(e) =>
                onChangeFilters((prev) => ({
                  ...prev,
                  maxPrice: e.target.value ? Number(e.target.value) : null,
                }))
              }
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs tabular-nums focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </div>

      {/* Brands */}
      <div className="border-t border-slate-100 pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
          Brands
        </h3>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {ALL_BRANDS.map((brand) => (
            <label
              key={brand}
              className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={filters.brands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="w-4 h-4 rounded border-slate-300 text-[#2874F0] focus:ring-blue-600"
              />
              <span>{brand}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Customer Rating */}
      <div className="border-t border-slate-100 pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
          Customer Rating
        </h3>
        <div className="space-y-1.5">
          {[4.5, 4, 3, 0].map((ratingVal) => (
            <button
              key={ratingVal}
              type="button"
              onClick={() =>
                onChangeFilters((prev) => ({ ...prev, minRating: ratingVal }))
              }
              className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                filters.minRating === ratingVal
                  ? 'bg-blue-50 text-[#2874F0] font-semibold'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {ratingVal > 0 ? (
                <>
                  <Star className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                  <span className="tabular-nums">{ratingVal} &amp; above</span>
                </>
              ) : (
                <span>All Ratings</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Discount & Availability */}
      <div className="border-t border-slate-100 pt-5 space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Availability &amp; Offers
        </h3>
        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) =>
              onChangeFilters((prev) => ({
                ...prev,
                inStockOnly: e.target.checked,
              }))
            }
            className="w-4 h-4 rounded border-slate-300 text-[#2874F0] focus:ring-blue-600"
          />
          <span>In Stock Only</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.expressOnly}
            onChange={(e) =>
              onChangeFilters((prev) => ({
                ...prev,
                expressOnly: e.target.checked,
              }))
            }
            className="w-4 h-4 rounded border-slate-300 text-[#2874F0] focus:ring-blue-600"
          />
          <span>Express 2-Day Delivery</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.minDiscount >= 40}
            onChange={(e) =>
              onChangeFilters((prev) => ({
                ...prev,
                minDiscount: e.target.checked ? 40 : 0,
              }))
            }
            className="w-4 h-4 rounded border-slate-300 text-[#2874F0] focus:ring-blue-600"
          />
          <span>40% Off or More</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8">
      {/* Top Search & Sort Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-xl">
          <label htmlFor="catalog-search" className="sr-only">
            Search catalog
          </label>
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="catalog-search"
            type="text"
            value={filters.query}
            onChange={(e) =>
              onChangeFilters((prev) => ({ ...prev, query: e.target.value }))
            }
            placeholder="Filter by product, brand, category, or specs..."
            className="w-full pl-10 pr-9 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2874F0]"
          />
          {filters.query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() =>
                onChangeFilters((prev) => ({ ...prev, query: '' }))
              }
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between md:justify-end gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 bg-white hover:bg-slate-50"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="font-mono text-xs text-[#2874F0] font-semibold">
                ({activeFilterCount})
              </span>
            )}
          </button>

          <div className="text-xs sm:text-sm text-slate-500 tabular-nums">
            Showing <strong className="text-slate-900">{filteredProducts.length}</strong> of{' '}
            {PRODUCTS.length} items
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs font-medium text-slate-500">
              Sort
            </label>
            <select
              id="sort-select"
              value={filters.sortBy}
              onChange={(e) =>
                onChangeFilters((prev) => ({
                  ...prev,
                  sortBy: e.target.value as SortOption,
                }))
              }
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 bg-white focus:outline-none focus:border-[#2874F0]"
            >
              <option value="relevance">Relevance</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Top Customer Rated</option>
              <option value="discount_desc">Biggest Discount</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Split: Sidebar Filters + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 sticky top-24">
          {FilterPanelContent}
        </aside>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <h3 className="font-display text-lg font-bold text-slate-900">
                No products match your filters
              </h3>
              <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
                Try clearing one or more price, brand, or rating constraints to see all available items.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-5 py-2.5 bg-[#2874F0] text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={onToggleWishlist}
                  onSelectProduct={onSelectProduct}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-xs bg-white h-full overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="font-display font-bold text-slate-900">
                Filter Catalog
              </span>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanelContent}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full py-2.5 bg-[#2874F0] text-white font-semibold text-sm rounded-lg"
            >
              Show {filteredProducts.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
