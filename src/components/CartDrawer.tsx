import React, { useState } from 'react';
import { Minus, Plus, ShieldCheck, ShoppingBag, Trash2, X } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { formatINR } from '../lib/validation';
import { CartEntry, Product } from '../types/store';
import { ProductIllustration } from './ProductIllustration';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartEntry[];
  onUpdateQty: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  promoCode: string;
  onApplyPromo: (code: string) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  promoCode,
  onApplyPromo,
  onProceedToCheckout,
}) => {
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  if (!open) return null;

  const resolvedItems = cart
    .map((entry) => {
      const product = PRODUCTS.find((p) => p.id === entry.productId);
      return product ? { ...entry, product } : null;
    })
    .filter(
      (item): item is CartEntry & { product: Product } => item !== null
    );

  const totalMrp = resolvedItems.reduce(
    (sum, item) => sum + item.product.mrp * item.quantity,
    0
  );
  const subtotal = resolvedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const catalogSavings = totalMrp - subtotal;

  let promoDiscount = 0;
  if (promoCode === 'FESTIVE10') {
    promoDiscount = Math.round(subtotal * 0.1);
  } else if (promoCode === 'FIRST200' && subtotal >= 999) {
    promoDiscount = 200;
  }

  const deliveryFee = subtotal === 0 || subtotal >= 999 ? 0 : 79;
  const grandTotal = Math.max(0, subtotal - promoDiscount + deliveryFee);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      onApplyPromo('');
      setPromoFeedback(null);
      return;
    }
    if (cleaned === 'FESTIVE10') {
      onApplyPromo('FESTIVE10');
      setPromoFeedback('Applied FESTIVE10 for an extra 10% instant savings.');
    } else if (cleaned === 'FIRST200') {
      if (subtotal < 999) {
        setPromoFeedback('FIRST200 applies on orders of ₹999 or more.');
      } else {
        onApplyPromo('FIRST200');
        setPromoFeedback('Applied FIRST200 for ₹200 off.');
      }
    } else {
      setPromoFeedback('Try FESTIVE10 (10% off) or FIRST200 (₹200 off).');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#2874F0]" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Shopping Bag
            </h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              ({resolvedItems.reduce((s, i) => s + i.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            aria-label="Close bag"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Item list */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {resolvedItems.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                Your bag is empty
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Add shoes, smartphones, electronics, or home essentials to get started.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-5 py-2.5 bg-[#2874F0] text-white text-sm font-semibold rounded-lg"
              >
                Explore Products
              </button>
            </div>
          ) : (
            resolvedItems.map((item) => (
              <div
                key={`${item.productId}__${item.variant}`}
                className="flex gap-4 pb-4 border-b border-slate-100"
              >
                <div className="w-20 h-20 rounded-xl bg-[#F5F6F8] p-2 shrink-0 flex items-center justify-center">
                  <ProductIllustration
                    visual={item.product.visual}
                    accentColor={item.product.accentColor}
                    secondaryColor={item.product.secondaryColor}
                    className="w-full h-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {item.product.brand}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">
                    {item.product.title}
                  </h3>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Option: {item.variant}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center border border-slate-200 rounded-lg">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          onUpdateQty(item.productId, item.variant, -1)
                        }
                        className="p-1.5 text-slate-600 hover:text-slate-900"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-mono font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() =>
                          onUpdateQty(item.productId, item.variant, 1)
                        }
                        className="p-1.5 text-slate-600 hover:text-slate-900"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-display font-bold text-sm text-slate-900 tabular-nums">
                        {formatINR(item.product.price * item.quantity)}
                      </span>
                      <button
                        type="button"
                        aria-label="Remove item"
                        onClick={() =>
                          onRemoveItem(item.productId, item.variant)
                        }
                        className="text-slate-400 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout Footer */}
        {resolvedItems.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 space-y-4">
            <form onSubmit={handlePromoSubmit} className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (FESTIVE10 / FIRST200)"
                className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs uppercase font-mono focus:outline-none focus:border-[#2874F0]"
              />
              <button
                type="submit"
                className="px-3.5 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800"
              >
                Apply
              </button>
            </form>
            {promoFeedback && (
              <p className="text-xs text-emerald-700 font-medium">
                {promoFeedback}
              </p>
            )}

            <dl className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <dt>Total MRP</dt>
                <dd className="tabular-nums">{formatINR(totalMrp)}</dd>
              </div>
              <div className="flex justify-between text-emerald-700">
                <dt>Catalog Discount</dt>
                <dd className="tabular-nums">-{formatINR(catalogSavings)}</dd>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <dt>Coupon ({promoCode})</dt>
                  <dd className="tabular-nums">-{formatINR(promoDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <dt>Delivery Charges</dt>
                <dd className="tabular-nums">
                  {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-bold text-slate-900">
                <dt>Total Payable</dt>
                <dd className="tabular-nums font-display">
                  {formatINR(grandTotal)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full py-3 px-4 bg-[#FB641B] hover:bg-[#ea580c] text-white font-display font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Proceed to Secure Checkout</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
