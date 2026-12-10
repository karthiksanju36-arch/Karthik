import React from 'react';
import { Heart, Star, Plus } from 'lucide-react';
import { Product } from '../types/store';
import { calcDiscountPercent, formatINR } from '../lib/validation';
import { ProductIllustration } from './ProductIllustration';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
}) => {
  const discountPct = calcDiscountPercent(product.price, product.mrp);

  return (
    <article className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Studio Image Frame */}
      <div className="relative bg-[#F5F6F8] aspect-[4/3] w-full overflow-hidden">
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          aria-label={`View details for ${product.title}`}
          className="w-full h-full flex items-center justify-center p-4 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600"
        >
          <ProductIllustration
            visual={product.visual}
            accentColor={product.accentColor}
            secondaryColor={product.secondaryColor}
            className="w-full h-full transition-transform duration-200 group-hover:scale-[1.03]"
          />
        </button>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.title} from wishlist`
              : `Add ${product.title} to wishlist`
          }
          className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-white/95 border border-slate-200/80 flex items-center justify-center text-slate-500 hover:text-rose-600 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <Heart
            className={`w-4 h-4 ${
              isWishlisted ? 'fill-rose-500 text-rose-500' : ''
            }`}
          />
        </button>

        {!product.inStock && (
          <div className="absolute bottom-3 left-3 bg-slate-900/85 text-white text-xs font-medium px-2.5 py-1 rounded">
            Out of Stock
          </div>
        )}
      </div>

      {/* Product Body */}
      <div className="p-4 flex flex-col flex-1">
        {/* Clean Unboxed Metadata */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
          <span className="font-semibold text-slate-700 uppercase tracking-wide">
            {product.brand}
          </span>
          <span aria-hidden="true">·</span>
          <span>{product.categoryLabel}</span>
          {product.tag && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#2874F0] font-medium">{product.tag}</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="mt-1.5 text-left focus-visible:outline-2 focus-visible:outline-blue-600 rounded"
        >
          <h3 className="font-display text-[15px] font-semibold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#2874F0] transition-colors">
            {product.title}
          </h3>
        </button>

        {/* Rating line */}
        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 tabular-nums">
            <Star className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
            {product.rating.toFixed(1)}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="tabular-nums text-slate-500">
            {product.reviewCount.toLocaleString('en-IN')} reviews
          </span>
          {product.expressDelivery && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-slate-700 font-medium">Express</span>
            </>
          )}
        </div>

        {/* Price & Action Footer */}
        <div className="mt-auto pt-3.5 flex items-end justify-between gap-3 border-t border-slate-100">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-lg font-bold text-slate-900 tabular-nums">
                {formatINR(product.price)}
              </span>
              {discountPct > 0 && (
                <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                  {discountPct}% off
                </span>
              )}
            </div>
            {product.mrp > product.price && (
              <div className="text-xs text-slate-400 line-through tabular-nums">
                {formatINR(product.mrp)}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => onQuickAdd(product)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-[#2874F0] disabled:bg-slate-200 disabled:text-slate-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{product.inStock ? 'Add' : 'Notify'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
