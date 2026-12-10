export type CategorySlug =
  | 'all'
  | 'shoes'
  | 'mobiles'
  | 'electronics'
  | 'fashion'
  | 'beauty'
  | 'home'
  | 'appliances';

export type VisualArchetype =
  | 'running_shoe'
  | 'sneaker'
  | 'boot'
  | 'smartphone'
  | 'smartwatch'
  | 'laptop'
  | 'headphones'
  | 'speaker'
  | 'tv'
  | 'jacket'
  | 'shirt'
  | 'watch'
  | 'serum'
  | 'cream'
  | 'perfume'
  | 'lamp'
  | 'espresso'
  | 'airfryer'
  | 'purifier'
  | 'fridge';

export interface Product {
  id: string;
  title: string;
  brand: string;
  category: Exclude<CategorySlug, 'all'>;
  categoryLabel: string;
  price: number;
  mrp: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  expressDelivery: boolean;
  codAvailable: boolean;
  tag?: string;
  visual: VisualArchetype;
  accentColor: string;
  secondaryColor: string;
  variants: string[];
  highlights: string[];
  specs: Record<string, string>;
  description: string;
}

export interface CartEntry {
  productId: string;
  variant: string;
  quantity: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  preferredCategories: Exclude<CategorySlug, 'all'>[];
  rewardCoins: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Address {
  id: string;
  userId: string;
  label: 'Home' | 'Work' | 'Other';
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type OrderStatus =
  | 'placed'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';

export interface OrderItemRecord {
  id?: string;
  orderId: string;
  userId: string;
  productId: string;
  title: string;
  brand: string;
  category: string;
  variant: string;
  unitPrice: number;
  mrp: number;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  userId: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentLast4?: string;
  promoCode?: string;
  itemCount: number;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  shippingName: string;
  shippingPhone: string;
  shippingAddressLine: string;
  trackingCode: string;
  estimatedDelivery: string;
  createdAtMs: number;
  updatedAtMs: number;
  items?: OrderItemRecord[];
}

export type SortOption =
  | 'relevance'
  | 'price_asc'
  | 'price_desc'
  | 'rating_desc'
  | 'discount_desc';

export interface FilterState {
  query: string;
  category: CategorySlug;
  brands: string[];
  minPrice: number | null;
  maxPrice: number | null;
  minRating: number;
  minDiscount: number;
  inStockOnly: boolean;
  expressOnly: boolean;
  sortBy: SortOption;
}

export type AppView = 'home' | 'catalog' | 'orders' | 'profile';
