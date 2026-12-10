import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { CheckCircle2 } from 'lucide-react';
import { auth, googleProvider } from './lib/firebase';
import {
  deleteAddress,
  ensureUserProfile,
  loadAddresses,
  loadCart,
  loadOrderItems,
  loadOrders,
  loadWishlist,
  placeOrderAtomic,
  removeCartItemFromFirestore,
  saveAddress,
  setWishlistState,
  syncCartItemToFirestore,
  updateOrderStatus,
  updateUserProfile,
} from './services/storeService';
import {
  Address,
  AppView,
  CartEntry,
  CategorySlug,
  FilterState,
  OrderRecord,
  OrderStatus,
  Product,
  UserProfile,
} from './types/store';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HomeShowcase } from './components/HomeShowcase';
import { CatalogView } from './components/CatalogView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ProfileView } from './components/ProfileView';
import { OrdersDashboard } from './components/OrdersDashboard';
import { MobileBottomNav } from './components/MobileBottomNav';

const GUEST_CART_KEY = 'kartplus_guest_cart_v1';
const GUEST_WISHLIST_KEY = 'kartplus_guest_wishlist_v1';

function readGuestJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function StorefrontApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readGuestJson<string[]>(GUEST_WISHLIST_KEY, [])
  );
  const [cart, setCart] = useState<CartEntry[]>(() =>
    readGuestJson<CartEntry[]>(GUEST_CART_KEY, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [activeView, setActiveView] = useState<AppView>('home');
  const [homeCategory, setHomeCategory] = useState<CategorySlug>('all');
  const [filters, setFilters] = useState<FilterState>({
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

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist guest state when signed out
  useEffect(() => {
    if (!user) {
      window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart));
    }
  }, [cart, user]);

  useEffect(() => {
    if (!user) {
      window.localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(wishlistIds));
    }
  }, [wishlistIds, user]);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Hydrate user data from Firestore when authenticated
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setProfile(null);
      setAddresses([]);
      setOrders([]);
      setCart(readGuestJson<CartEntry[]>(GUEST_CART_KEY, []));
      setWishlistIds(readGuestJson<string[]>(GUEST_WISHLIST_KEY, []));
      return;
    }

    let cancelled = false;
    const uid = user.uid;

    const hydrate = async () => {
      setOrdersLoading(true);
      try {
        const [prof, addrs, remoteWishlist, remoteCart, userOrders] =
          await Promise.all([
            ensureUserProfile(user),
            loadAddresses(uid),
            loadWishlist(uid),
            loadCart(uid),
            loadOrders(uid),
          ]);

        if (cancelled) return;
        setProfile(prof);
        setAddresses(addrs);

        // Merge any guest cart entries into remote cart
        const guestCart = readGuestJson<CartEntry[]>(GUEST_CART_KEY, []);
        if (guestCart.length > 0) {
          const merged = [...remoteCart];
          for (const g of guestCart) {
            const existing = merged.find(
              (m) => m.productId === g.productId && m.variant === g.variant
            );
            if (existing) {
              existing.quantity = Math.min(10, existing.quantity + g.quantity);
            } else {
              merged.push(g);
            }
          }
          setCart(merged);
          window.localStorage.removeItem(GUEST_CART_KEY);
          await Promise.all(
            merged.map((entry) => syncCartItemToFirestore(uid, entry))
          );
        } else {
          setCart(remoteCart);
        }

        setWishlistIds(remoteWishlist);
        setOrders(userOrders);
      } finally {
        if (!cancelled) setOrdersLoading(false);
      }
    };

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in to KartPlus.');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Google sign-in was cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Sign-in failed. Please allow popups and try again.');
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('Signed out.');
  };

  const handleAddToCart = async (
    product: Product,
    variant?: string,
    openDrawer = false
  ) => {
    if (!product.inStock) return;
    const chosenVariant = variant || product.variants[0] || 'Standard';
    let updatedEntry: CartEntry = {
      productId: product.id,
      variant: chosenVariant,
      quantity: 1,
    };

    setCart((prev) => {
      const idx = prev.findIndex(
        (c) => c.productId === product.id && c.variant === chosenVariant
      );
      if (idx >= 0) {
        const nextQty = Math.min(10, prev[idx].quantity + 1);
        updatedEntry = { ...prev[idx], quantity: nextQty };
        return prev.map((item, i) => (i === idx ? updatedEntry : item));
      }
      return [...prev, updatedEntry];
    });

    if (user) {
      await syncCartItemToFirestore(user.uid, updatedEntry);
    }

    if (openDrawer) {
      setCartOpen(true);
    } else {
      showToast(`Added ${product.brand} ${product.categoryLabel} to bag.`);
    }
  };

  const handleUpdateQty = async (
    productId: string,
    variant: string,
    delta: number
  ) => {
    let nextEntry: CartEntry | null = null;
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId || item.variant !== variant) {
            return item;
          }
          const qty = Math.min(10, item.quantity + delta);
          if (qty <= 0) return null;
          nextEntry = { ...item, quantity: qty };
          return nextEntry;
        })
        .filter((i): i is CartEntry => i !== null)
    );

    if (user) {
      if (nextEntry) {
        await syncCartItemToFirestore(user.uid, nextEntry);
      } else {
        await removeCartItemFromFirestore(user.uid, productId, variant);
      }
    }
  };

  const handleRemoveCartItem = async (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variant === variant)
      )
    );
    if (user) {
      await removeCartItemFromFirestore(user.uid, productId, variant);
    }
  };

  const handleToggleWishlist = async (productId: string) => {
    const currentlySaved = wishlistIds.includes(productId);
    setWishlistIds((prev) =>
      currentlySaved
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
    if (user) {
      await setWishlistState(user.uid, productId, !currentlySaved);
    }
    showToast(currentlySaved ? 'Removed from wishlist.' : 'Saved to wishlist.');
  };

  const handleSaveAddress = async (
    addr: Omit<Address, 'id' | 'userId'>,
    existingId?: string
  ): Promise<Address> => {
    if (!user) {
      throw new Error('Please sign in to save addresses.');
    }
    const id = await saveAddress(user.uid, addr, existingId);
    const created: Address = { ...addr, id, userId: user.uid };
    setAddresses((prev) => {
      const idx = prev.findIndex((a) => a.id === id);
      if (idx >= 0) return prev.map((a) => (a.id === id ? created : a));
      return [created, ...prev];
    });
    showToast('Delivery address saved.');
    return created;
  };

  const handleDeleteAddress = async (addressId: string) => {
    if (!user) return;
    await deleteAddress(user.uid, addressId);
    setAddresses((prev) => prev.filter((a) => a.id !== addressId));
    showToast('Address removed.');
  };

  const handleSaveProfile = async (updates: {
    displayName: string;
    phone: string;
    preferredCategories: Exclude<CategorySlug, 'all'>[];
  }) => {
    if (!user) return;
    await updateUserProfile(user.uid, updates);
    setProfile((prev) => (prev ? { ...prev, ...updates } : null));
    showToast('Profile updated.');
  };

  const handlePlaceOrder = async (
    params: Parameters<typeof placeOrderAtomic>[1]
  ) => {
    if (!user) {
      throw new Error('Sign in required to place an order.');
    }
    return placeOrderAtomic(user.uid, params);
  };

  const handleOrderSuccess = (order: OrderRecord) => {
    setCart([]);
    setPromoCode('');
    setCheckoutOpen(false);
    setOrders((prev) => [order, ...prev]);
    setActiveView('orders');
    showToast(`Order ${order.orderNumber} confirmed!`);
  };

  const handleAdvanceStatus = async (
    orderId: string,
    nextStatus: OrderStatus
  ) => {
    await updateOrderStatus(orderId, nextStatus);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status: nextStatus, updatedAtMs: Date.now() } : o
      )
    );
    showToast(`Shipment updated to ${nextStatus.replace(/_/g, ' ')}.`);
  };

  const handleCancelOrder = async (orderId: string) => {
    await updateOrderStatus(orderId, 'cancelled');
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: 'cancelled', updatedAtMs: Date.now() }
          : o
      )
    );
    showToast('Order cancelled.');
  };

  const cartCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const defaultAddress =
    addresses.find((a) => a.isDefault) || addresses[0] || null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7FA] pb-16 md:pb-0">
      <Header
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        userName={profile?.displayName || user?.displayName}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeShowcase
            activeCategory={homeCategory}
            onSelectCategory={(cat) => setHomeCategory(cat)}
            onSearchSubmit={(queryStr) => {
              setFilters((prev) => ({
                ...prev,
                query: queryStr,
                category: 'all',
              }));
              setActiveView('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenCatalog={(cat) => {
              setFilters((prev) => ({
                ...prev,
                category: cat || 'all',
              }));
              setActiveView('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onQuickAdd={(p) => void handleAddToCart(p, p.variants[0], false)}
            wishlistIds={wishlistIds}
            onToggleWishlist={(id) => void handleToggleWishlist(id)}
            defaultAddress={defaultAddress}
            onOpenLocationManager={() => setActiveView('profile')}
            rewardCoins={profile?.rewardCoins ?? 0}
            preferredCategories={profile?.preferredCategories ?? []}
          />
        )}

        {activeView === 'catalog' && (
          <CatalogView
            filters={filters}
            onChangeFilters={setFilters}
            wishlistIds={wishlistIds}
            onToggleWishlist={(id) => void handleToggleWishlist(id)}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onQuickAdd={(p) => void handleAddToCart(p, p.variants[0], false)}
          />
        )}

        {activeView === 'orders' && (
          <OrdersDashboard
            userUid={user?.uid ?? null}
            orders={orders}
            loading={ordersLoading}
            onSignIn={handleSignIn}
            onLoadOrderItems={(orderId) =>
              user ? loadOrderItems(user.uid, orderId) : Promise.resolve([])
            }
            onAdvanceStatus={handleAdvanceStatus}
            onCancelOrder={handleCancelOrder}
            onBrowseCatalog={() => setActiveView('catalog')}
          />
        )}

        {activeView === 'profile' && (
          <ProfileView
            userUid={user?.uid ?? null}
            profile={profile}
            addresses={addresses}
            wishlistIds={wishlistIds}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onSaveProfile={handleSaveProfile}
            onSaveAddress={handleSaveAddress}
            onDeleteAddress={handleDeleteAddress}
            onToggleWishlist={(id) => void handleToggleWishlist(id)}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onQuickAdd={(p) => void handleAddToCart(p, p.variants[0], true)}
          />
        )}
      </main>

      {/* Clean Footer */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-xs">
          <div>
            <div className="font-display font-bold text-base text-white">
              KartPlus
            </div>
            <p className="mt-2 text-slate-400 leading-relaxed">
              Multi-category online marketplace for shoes, mobiles, electronics, fashion, beauty, and home appliances.
            </p>
          </div>
          <div>
            <div className="font-semibold text-white uppercase tracking-wider mb-3">
              Departments
            </div>
            <ul className="space-y-2">
              {(['shoes', 'mobiles', 'electronics', 'fashion'] as CategorySlug[]).map(
                (slug) => (
                  <li key={slug}>
                    <button
                      type="button"
                      onClick={() => {
                        setFilters((prev) => ({ ...prev, category: slug }));
                        setActiveView('catalog');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="capitalize hover:text-white transition-colors"
                    >
                      {slug}
                    </button>
                  </li>
                )
              )}
            </ul>
          </div>
          <div>
            <div className="font-semibold text-white uppercase tracking-wider mb-3">
              Your Account
            </div>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => setActiveView('orders')}
                  className="hover:text-white transition-colors"
                >
                  Track Orders
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveView('profile')}
                  className="hover:text-white transition-colors"
                >
                  Saved Addresses &amp; Wishlist
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="hover:text-white transition-colors"
                >
                  Shopping Bag
                </button>
              </li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-white uppercase tracking-wider mb-3">
              Checkout Trust
            </div>
            <p className="text-slate-400 leading-relaxed">
              UPI, Credit/Debit Cards, NetBanking, and Cash on Delivery supported with 7-day easy replacement.
            </p>
          </div>
        </div>
        <div className="border-t border-slate-800 px-4 sm:px-6 py-4 text-center text-xs text-slate-500">
          © 2026 KartPlus Retail Pvt. Ltd. All rights reserved.
        </div>
      </footer>

      <MobileBottomNav
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <ProductDetailModal
        product={selectedProduct}
        isWishlisted={
          selectedProduct ? wishlistIds.includes(selectedProduct.id) : false
        }
        onToggleWishlist={(id) => void handleToggleWishlist(id)}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(p, v, open) => void handleAddToCart(p, v, open)}
        onBuyNow={(p, v) => {
          void handleAddToCart(p, v, false).then(() => setCheckoutOpen(true));
        }}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQty={(pid, v, d) => void handleUpdateQty(pid, v, d)}
        onRemoveItem={(pid, v) => void handleRemoveCartItem(pid, v)}
        promoCode={promoCode}
        onApplyPromo={setPromoCode}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        userUid={user?.uid ?? null}
        onSignIn={handleSignIn}
        cart={cart}
        promoCode={promoCode}
        addresses={addresses}
        onSaveNewAddress={(addr) => handleSaveAddress(addr)}
        onPlaceOrder={handlePlaceOrder}
        onOrderSuccess={handleOrderSuccess}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-18 md:bottom-6 right-4 sm:right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-medium flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
