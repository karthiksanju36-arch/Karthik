import React, { useState } from 'react';
import {
  Check,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { calcDiscountPercent, formatINR, isValidIndianPincode } from '../lib/validation';
import { Product } from '../types/store';
import { ProductIllustration } from './ProductIllustration';

interface ProductDetailModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onClose: () => void;
  onAddToCart: (product: Product, variant: string, openDrawer?: boolean) => void;
  onBuyNow: (product: Product, variant: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onClose,
  onAddToCart,
  onBuyNow,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<string>(
    product?.variants[0] ?? ''
  );
  const [pincode, setPincode] = useState('560001');
  const [pincodeMessage, setPincodeMessage] = useState<string | null>(
    'Delivery available in 2 business days · Free shipping'
  );

  React.useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] ?? 'Standard');
    }
  }, [product]);

  if (!product) return null;

  const discountPct = calcDiscountPercent(product.price, product.mrp);
  const activeVariant = selectedVariant || product.variants[0];

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidIndianPincode(pincode)) {
      setPincodeMessage('Enter a valid 6-digit Indian pincode (e.g. 560001).');
      return;
    }
    const days = product.expressDelivery ? 2 : 4;
    setPincodeMessage(
      `Delivery to ${pincode} in ${days} days · ${
        product.codAvailable ? 'Cash on Delivery available' : 'Prepaid only'
      }`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl">
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="text-xs font-medium text-slate-500 flex items-center gap-2">
            <span className="font-semibold text-slate-800 uppercase">
              {product.brand}
            </span>
            <span aria-hidden="true">·</span>
            <span>{product.categoryLabel}</span>
          </div>
          <button
            type="button"
            aria-label="Close product details"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 p-6 sm:p-8">
          {/* Left: Studio Product Showcase */}
          <div className="md:col-span-5">
            <div className="bg-[#F5F6F8] rounded-2xl aspect-[4/3] flex items-center justify-center p-6 border border-slate-100">
              <ProductIllustration
                visual={product.visual}
                accentColor={product.accentColor}
                secondaryColor={product.secondaryColor}
                className="w-full h-full"
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-600">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2874F0] shrink-0" />
                <span>100% Authentic Product</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center gap-2">
                <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>7-Day Easy Replacement</span>
              </div>
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="md:col-span-7 flex flex-col">
            <div className="flex items-start justify-between gap-4">
              <h2
                id="pdp-title"
                className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug"
              >
                {product.title}
              </h2>
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="p-2.5 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 shrink-0"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isWishlisted ? 'fill-rose-500 text-rose-500' : ''
                  }`}
                />
              </button>
            </div>

            <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 tabular-nums">
                <Star className="w-4 h-4 fill-emerald-600 text-emerald-600" />
                {product.rating.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {product.reviewCount.toLocaleString('en-IN')} verified ratings
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  product.inStock
                    ? 'text-emerald-700 font-medium'
                    : 'text-rose-600 font-medium'
                }
              >
                {product.inStock ? 'In Stock' : 'Currently Unavailable'}
              </span>
            </div>

            {/* Pricing */}
            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                {formatINR(product.price)}
              </span>
              {product.mrp > product.price && (
                <span className="text-base text-slate-400 line-through tabular-nums">
                  {formatINR(product.mrp)}
                </span>
              )}
              {discountPct > 0 && (
                <span className="text-sm font-bold text-emerald-700 tabular-nums">
                  {discountPct}% off
                </span>
              )}
            </div>

            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              {product.description}
            </p>

            {/* Variant selector */}
            <div className="mt-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Select Option
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      activeVariant === variant
                        ? 'border-[#2874F0] bg-blue-50 text-[#2874F0]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {variant}
                  </button>
                ))}
              </div>
            </div>

            {/* Delivery Pincode Check */}
            <form onSubmit={handleCheckPincode} className="mt-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Delivery Check
              </div>
              <div className="flex items-center gap-2 max-w-xs">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Enter 6-digit pincode"
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono tabular-nums focus:outline-none focus:border-[#2874F0]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 text-xs font-semibold text-[#2874F0] border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Check
                </button>
              </div>
              {pincodeMessage && (
                <p className="mt-1.5 text-xs text-slate-600">{pincodeMessage}</p>
              )}
            </form>

            {/* Buy / Add CTAs */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!product.inStock}
                onClick={() => {
                  onAddToCart(product, activeVariant, true);
                  onClose();
                }}
                className="py-3 px-4 rounded-xl border border-slate-900 bg-white text-slate-900 hover:bg-slate-50 disabled:opacity-40 font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Bag</span>
              </button>
              <button
                type="button"
                disabled={!product.inStock}
                onClick={() => {
                  onBuyNow(product, activeVariant);
                  onClose();
                }}
                className="py-3 px-4 rounded-xl bg-[#FB641B] hover:bg-[#ea580c] text-white disabled:opacity-40 font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Buy Now</span>
              </button>
            </div>

            {/* Highlights & Specs */}
            <div className="mt-7 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                  Highlights
                </h3>
                <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                  {product.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                  Specifications
                </h3>
                <dl className="space-y-1.5 text-xs">
                  {Object.entries(product.specs).map(([key, val]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-3 py-1 border-b border-slate-100"
                    >
                      <dt className="text-slate-500">{key}</dt>
                      <dd className="font-medium text-slate-900 text-right">
                        {val}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
