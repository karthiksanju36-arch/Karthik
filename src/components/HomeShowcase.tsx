import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Footprints,
  Home,
  Laptop,
  MapPin,
  Search,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tv,
  Zap,
} from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '../data/catalog';
import { Address, CategorySlug, Product } from '../types/store';
import { formatINR } from '../lib/validation';
import { ProductIllustration } from './ProductIllustration';
import { ProductCard } from './ProductCard';

interface HomeShowcaseProps {
  activeCategory: CategorySlug;
  onSelectCategory: (cat: CategorySlug) => void;
  onSearchSubmit: (query: string) => void;
  onOpenCatalog: (category?: CategorySlug) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  defaultAddress: Address | null;
  onOpenLocationManager: () => void;
  rewardCoins: number;
  preferredCategories: Exclude<CategorySlug, 'all'>[];
}

const CATEGORY_ICONS: Record<CategorySlug, React.ReactNode> = {
  all: <ShoppingBag className="w-5 h-5" />,
  shoes: <Footprints className="w-5 h-5" />,
  mobiles: <Smartphone className="w-5 h-5" />,
  electronics: <Laptop className="w-5 h-5" />,
  fashion: <Shirt className="w-5 h-5" />,
  beauty: <Sparkles className="w-5 h-5" />,
  home: <Home className="w-5 h-5" />,
  appliances: <Tv className="w-5 h-5" />,
};

interface HeroSlide {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetCategory: CategorySlug;
  productId: string;
  bankOffer: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-watches',
    kicker: 'Buy Buy Season Finale',
    title: 'AMOLED Smartwatches from ₹1,099',
    subtitle: 'ChronoTech Active, Pro Titanium GPS & wearable audio drops.',
    ctaLabel: 'Shop Electronics',
    targetCategory: 'electronics',
    productId: 'elec-chronotech-watch-s',
    bankOffer: '10% Instant Discount on HDFC & Axis Bank Credit Cards',
  },
  {
    id: 'slide-shoes',
    kicker: 'Performance Footwear Drop',
    title: 'Carbon Runners & Knit Sneakers',
    subtitle: 'Featherlight cushioning up to 48% off with express dispatch.',
    ctaLabel: 'Explore Shoes',
    targetCategory: 'shoes',
    productId: 'shoe-aerostride-carbon',
    bankOffer: 'Extra ₹500 Off on Orders Above ₹2,999 with Code FESTIVE10',
  },
  {
    id: 'slide-mobiles',
    kicker: '5G Flagship Exchange',
    title: 'NovaPhone Z1 Ultra & Vision 5G',
    subtitle: '120Hz LTPO displays, 5x optical zoom & zero-cost EMI.',
    ctaLabel: 'Browse Mobiles',
    targetCategory: 'mobiles',
    productId: 'mob-nova-z1-ultra',
    bankOffer: 'Up to ₹5,000 Instant Bank Savings + Free Express Delivery',
  },
  {
    id: 'slide-appliances',
    kicker: 'Audio & Home Fiesta',
    title: 'Party Speakers, Air Fryers & Espresso',
    subtitle: 'Upgrade your living space with top-rated home appliances.',
    ctaLabel: 'Shop Appliances',
    targetCategory: 'appliances',
    productId: 'appl-brewcraft-espresso',
    bankOffer: '2-Year On-Site Warranty & Cash on Delivery Eligible',
  },
];

export const HomeShowcase: React.FC<HomeShowcaseProps> = ({
  activeCategory,
  onSelectCategory,
  onSearchSubmit,
  onOpenCatalog,
  onSelectProduct,
  onQuickAdd,
  wishlistIds,
  onToggleWishlist,
  defaultAddress,
  onOpenLocationManager,
  rewardCoins,
  preferredCategories,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [slideIdx, setSlideIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(8 * 3600 + 32 * 60 + 58);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 8 * 3600 + 32 * 60 + 58));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const currentSlide = HERO_SLIDES[slideIdx];
  const heroProduct =
    PRODUCTS.find((p) => p.id === currentSlide.productId) || PRODUCTS[0];

  // Spotlight's On: 4 curated high-impact items across Shoes, Mobiles, Audio, Appliances
  const spotlightProducts = [
    PRODUCTS.find((p) => p.id === 'elec-soundforge-boom'),
    PRODUCTS.find((p) => p.id === 'shoe-aerostride-carbon'),
    PRODUCTS.find((p) => p.id === 'mob-apex-vision-pro'),
    PRODUCTS.find((p) => p.id === 'appl-breezehome-airfryer'),
  ].filter((p): p is Product => Boolean(p));

  // Personalized Recommendations: prioritize activeCategory, or user's preferredCategories, else balanced multi-category picks
  const recommendedProducts = React.useMemo(() => {
    if (activeCategory !== 'all') {
      return PRODUCTS.filter((p) => p.category === activeCategory);
    }
    if (preferredCategories.length > 0) {
      const preferred = PRODUCTS.filter((p) =>
        preferredCategories.includes(p.category)
      );
      const others = PRODUCTS.filter(
        (p) => !preferredCategories.includes(p.category)
      );
      return [...preferred, ...others].slice(0, 8);
    }
    return [
      PRODUCTS.find((p) => p.id === 'shoe-kinetix-knit'),
      PRODUCTS.find((p) => p.id === 'mob-nova-z1-ultra'),
      PRODUCTS.find((p) => p.id === 'elec-soundforge-anc'),
      PRODUCTS.find((p) => p.id === 'fash-verve-denim-jacket'),
      PRODUCTS.find((p) => p.id === 'beau-botanica-vitc'),
      PRODUCTS.find((p) => p.id === 'home-nordik-lamp'),
      PRODUCTS.find((p) => p.id === 'appl-brewcraft-espresso'),
      PRODUCTS.find((p) => p.id === 'shoe-court-classic'),
    ].filter((p): p is Product => Boolean(p));
  }, [activeCategory, preferredCategories]);

  const handleFormSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchInput);
  };

  return (
    <div className="pb-16">
      {/* SECTION 1: Screenshot-Inspired Festival Masthead (Location + Search + Category Carousel + Hero Banner) */}
      <section className="bg-gradient-to-b from-[#FF6E00] via-[#FF8811] to-[#FFA63B] text-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-4 pb-7">
          {/* Top Utility Row: Delivery Location & Rewards */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <button
              type="button"
              onClick={onOpenLocationManager}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/20 hover:bg-black/30 text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
            >
              <MapPin className="w-4 h-4 text-[#FFE500] shrink-0" />
              {defaultAddress ? (
                <span className="truncate max-w-[260px] sm:max-w-md">
                  Deliver to <strong className="font-semibold">{defaultAddress.city}</strong> ·{' '}
                  <span className="font-mono">{defaultAddress.pincode}</span>
                </span>
              ) : (
                <span>
                  No location · <span className="underline underline-offset-2">Add address</span>
                </span>
              )}
            </button>

            <div className="inline-flex items-center gap-4 text-xs sm:text-sm font-medium">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/20 tabular-nums">
                <Zap className="w-4 h-4 text-[#FFE500] fill-[#FFE500]" />
                <span>{rewardCoins} SuperCoins</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenCatalog('all')}
                className="hidden sm:inline-flex items-center gap-1 text-white/95 hover:text-white underline underline-offset-4 whitespace-nowrap"
              >
                All Departments
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleFormSearch} className="relative max-w-4xl mx-auto">
            <label htmlFor="home-search" className="sr-only">
              Search for shoes, mobiles, electronics, fashion, beauty, and appliances
            </label>
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="home-search"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search for mobiles, running shoes, smartwatches, fashion, beauty & appliances..."
              className="w-full pl-12 pr-28 py-3.5 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm sm:text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FFE500]"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-[#2874F0] hover:bg-[#1e60d5] text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              Search
            </button>
          </form>

          {/* Horizontal Category Carousel (For You, Shoes, Mobiles, Electronics, Fashion, Beauty, Home, Appliances) */}
          <div
            role="tablist"
            aria-label="Product Categories"
            className="mt-5 flex items-center gap-2 sm:gap-4 overflow-x-auto no-scrollbar pb-1"
          >
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => onSelectCategory(cat.slug)}
                  className={`flex flex-col items-center justify-center min-w-[76px] sm:min-w-[96px] px-3 py-2.5 rounded-xl transition-all shrink-0 focus-visible:outline-2 focus-visible:outline-white ${
                    isActive
                      ? 'bg-black/25 text-white shadow-inner'
                      : 'text-white/90 hover:bg-white/15'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center mb-1.5 ${
                      isActive ? 'bg-[#FFE500] text-slate-900' : 'bg-white/15 text-white'
                    }`}
                  >
                    {CATEGORY_ICONS[cat.slug]}
                  </div>
                  <span className="text-xs font-semibold whitespace-nowrap">
                    {cat.shortLabel}
                  </span>
                  {isActive && (
                    <span className="mt-1 w-8 h-0.5 bg-[#FFE500] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Prominent Hero Banner & Sale Countdown Split */}
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left: Festival Countdown & Quick Entry */}
            <div className="lg:col-span-4 bg-gradient-to-br from-[#F97316] to-[#EA580C] border border-white/25 rounded-2xl p-6 flex flex-col justify-between shadow-sm">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#FFE500] uppercase">
                  <span>Seasonal Event</span>
                  <span aria-hidden="true">·</span>
                  <span>Live Now</span>
                </div>
                <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold leading-tight text-balance">
                  Grand Season Sale
                </h1>
                <p className="mt-2 text-sm text-white/90 leading-relaxed">
                  Verified deals across footwear, 5G smartphones, studio audio, skincare, and kitchen appliances.
                </p>
              </div>

              <div className="mt-6">
                <div className="text-xs font-medium text-white/85 mb-2">
                  Offer window ends in
                </div>
                <div className="flex items-center gap-2">
                  {[
                    { val: hrs, unit: 'Hrs' },
                    { val: mins, unit: 'Min' },
                    { val: secs, unit: 'Sec' },
                  ].map((box, i) => (
                    <React.Fragment key={box.unit}>
                      <div className="bg-[#1D4ED8] border border-white/20 rounded-xl px-3.5 py-2 text-center min-w-[62px]">
                        <div className="font-mono text-xl font-bold tabular-nums leading-none">
                          {box.val}
                        </div>
                        <div className="text-[11px] text-white/80 mt-1">{box.unit}</div>
                      </div>
                      {i < 2 && <span className="font-bold text-lg text-white/80">:</span>}
                    </React.Fragment>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenCatalog('all')}
                  className="mt-5 w-full py-2.5 px-4 bg-[#FFE500] hover:bg-yellow-300 text-slate-900 font-display font-bold text-sm rounded-xl inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Browse All Deals</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right: Dominant Hero Campaign Slide */}
            <div className="lg:col-span-8 bg-white text-slate-900 rounded-2xl border border-white/30 overflow-hidden shadow-sm flex flex-col justify-between">
              <div className="grid grid-cols-1 md:grid-cols-12 items-center flex-1">
                <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#F97316]">
                    {currentSlide.kicker}
                  </div>
                  <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight text-balance">
                    {currentSlide.title}
                  </h2>
                  <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg">
                    {currentSlide.subtitle}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenCatalog(currentSlide.targetCategory)}
                      className="px-5 py-2.5 bg-[#2874F0] hover:bg-[#1e60d5] text-white font-semibold text-sm rounded-lg transition-colors whitespace-nowrap"
                    >
                      {currentSlide.ctaLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(heroProduct)}
                      className="px-4 py-2.5 border border-slate-200 hover:border-slate-300 text-slate-700 font-semibold text-sm rounded-lg transition-colors whitespace-nowrap"
                    >
                      Inspect Featured Item ({formatINR(heroProduct.price)})
                    </button>
                  </div>
                </div>

                <div className="md:col-span-5 bg-[#F5F6F8] h-full min-h-[220px] flex items-center justify-center p-6">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(heroProduct)}
                    aria-label={`View ${heroProduct.title}`}
                    className="w-full max-w-[260px] focus-visible:outline-2 focus-visible:outline-blue-600 rounded-lg"
                  >
                    <ProductIllustration
                      visual={heroProduct.visual}
                      accentColor={heroProduct.accentColor}
                      secondaryColor={heroProduct.secondaryColor}
                      className="w-full h-auto"
                    />
                  </button>
                </div>
              </div>

              {/* Bank Offer & Carousel Controls Strip */}
              <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-medium text-slate-700">
                  <strong className="text-[#1D4ED8] font-semibold">Bank Offer:</strong>{' '}
                  {currentSlide.bankOffer}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous highlight"
                    onClick={() =>
                      setSlideIdx((prev) =>
                        prev === 0 ? HERO_SLIDES.length - 1 : prev - 1
                      )
                    }
                    className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:text-slate-900"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1.5 px-1">
                    {HERO_SLIDES.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        aria-label={`Slide ${idx + 1}`}
                        onClick={() => setSlideIdx(idx)}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === slideIdx ? 'w-6 bg-slate-900' : 'w-2 bg-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-label="Next highlight"
                    onClick={() =>
                      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)
                    }
                    className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:text-slate-900"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Spotlight's On (Curated Department Deals) */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 mt-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#F97316]">
                Curated Deals
              </div>
              <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-slate-900">
                Spotlight&apos;s On
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenCatalog('all')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2874F0] hover:text-blue-800 whitespace-nowrap"
            >
              <span>View Full Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {spotlightProducts.map((product) => (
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
        </div>
      </section>

      {/* SECTION 3: Personalized Recommendations */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 mt-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {activeCategory === 'all'
                ? preferredCategories.length > 0
                  ? 'Tailored to your saved preferences'
                  : 'Picked across Shoes, Mobiles, Fashion & Home'
                : `Filtered by ${
                    CATEGORIES.find((c) => c.slug === activeCategory)?.label
                  }`}
            </div>
            <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-slate-900">
              Recommended For You
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {activeCategory !== 'all' && (
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              >
                Show All Categories
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenCatalog(activeCategory)}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-[#2874F0] transition-colors whitespace-nowrap"
            >
              Open Advanced Filters
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {recommendedProducts.map((product) => (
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
      </section>
    </div>
  );
};
