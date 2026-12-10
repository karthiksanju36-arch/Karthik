import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  BLUEPRINT_LIMITS,
  isValidDocId,
  sanitizeText,
} from '../lib/validation';
import {
  Address,
  CartEntry,
  CategorySlug,
  OrderItemRecord,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  Product,
  UserProfile,
} from '../types/store';

export function makeCartDocId(productId: string, variant: string): string {
  const cleanVariant = variant
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 48);
  return `${productId}__${cleanVariant || 'default'}`.slice(0, 120);
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

export async function ensureUserProfile(user: {
  uid: string;
  displayName: string | null;
  email: string | null;
}): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: String(data.uid || user.uid),
        displayName: String(data.displayName || user.displayName || 'Shopper'),
        email: String(data.email || user.email || ''),
        phone: String(data.phone || ''),
        preferredCategories: Array.isArray(data.preferredCategories)
          ? (data.preferredCategories as Exclude<CategorySlug, 'all'>[])
          : [],
        rewardCoins: Number(data.rewardCoins ?? 100),
      };
    }

    const payload = {
      uid: user.uid,
      displayName: sanitizeText(
        user.displayName || 'Shopper',
        BLUEPRINT_LIMITS.DISPLAY_NAME_MAX
      ),
      email: sanitizeText(user.email || 'shopper@kartplus.in', 160),
      phone: '',
      preferredCategories: [] as string[],
      rewardCoins: 100,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    return {
      uid: payload.uid,
      displayName: payload.displayName,
      email: payload.email,
      phone: payload.phone,
      preferredCategories: [],
      rewardCoins: 100,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: {
    displayName: string;
    phone: string;
    preferredCategories: Exclude<CategorySlug, 'all'>[];
  }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: sanitizeText(
        updates.displayName || 'Shopper',
        BLUEPRINT_LIMITS.DISPLAY_NAME_MAX
      ),
      phone: sanitizeText(updates.phone, BLUEPRINT_LIMITS.PHONE_MAX),
      preferredCategories: updates.preferredCategories.slice(
        0,
        BLUEPRINT_LIMITS.PREFERRED_CATEGORIES_MAX
      ),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function loadAddresses(uid: string): Promise<Address[]> {
  const path = `users/${uid}/addresses`;
  try {
    const q = query(
      collection(db, 'users', uid, 'addresses'),
      where('userId', '==', uid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId),
        label: (data.label as Address['label']) || 'Home',
        fullName: String(data.fullName || ''),
        phone: String(data.phone || ''),
        line1: String(data.line1 || ''),
        line2: String(data.line2 || ''),
        city: String(data.city || ''),
        state: String(data.state || ''),
        pincode: String(data.pincode || ''),
        isDefault: Boolean(data.isDefault),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveAddress(
  uid: string,
  addr: Omit<Address, 'id' | 'userId'>,
  existingId?: string
): Promise<string> {
  const addressId =
    existingId && isValidDocId(existingId)
      ? existingId
      : `addr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `users/${uid}/addresses/${addressId}`;
  try {
    const baseFields = {
      label: addr.label,
      fullName: sanitizeText(addr.fullName, BLUEPRINT_LIMITS.ADDRESS_NAME_MAX),
      phone: sanitizeText(addr.phone, 15),
      line1: sanitizeText(addr.line1, BLUEPRINT_LIMITS.ADDRESS_LINE_MAX),
      line2: sanitizeText(addr.line2 || '', BLUEPRINT_LIMITS.ADDRESS_LINE_MAX),
      city: sanitizeText(addr.city, BLUEPRINT_LIMITS.CITY_STATE_MAX),
      state: sanitizeText(addr.state, BLUEPRINT_LIMITS.CITY_STATE_MAX),
      pincode: addr.pincode.trim().slice(0, 6),
      isDefault: Boolean(addr.isDefault),
      updatedAt: serverTimestamp(),
    };

    if (existingId) {
      await updateDoc(doc(db, 'users', uid, 'addresses', addressId), baseFields);
    } else {
      await setDoc(doc(db, 'users', uid, 'addresses', addressId), {
        userId: uid,
        ...baseFields,
        createdAt: serverTimestamp(),
      });
    }
    return addressId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteAddress(uid: string, addressId: string): Promise<void> {
  const path = `users/${uid}/addresses/${addressId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'addresses', addressId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function loadWishlist(uid: string): Promise<string[]> {
  const path = `users/${uid}/wishlist`;
  try {
    const q = query(
      collection(db, 'users', uid, 'wishlist'),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => String(d.data().productId || d.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function setWishlistState(
  uid: string,
  productId: string,
  shouldSave: boolean
): Promise<void> {
  const path = `users/${uid}/wishlist/${productId}`;
  try {
    const ref = doc(db, 'users', uid, 'wishlist', productId);
    if (shouldSave) {
      await setDoc(ref, {
        userId: uid,
        productId,
        addedAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (err) {
    handleFirestoreError(err, shouldSave ? OperationType.CREATE : OperationType.DELETE, path);
  }
}

export async function loadCart(uid: string): Promise<CartEntry[]> {
  const path = `users/${uid}/cart`;
  try {
    const q = query(
      collection(db, 'users', uid, 'cart'),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      productId: String(d.data().productId),
      variant: String(d.data().variant),
      quantity: Math.min(
        BLUEPRINT_LIMITS.MAX_ITEM_QTY,
        Math.max(1, Number(d.data().quantity || 1))
      ),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function syncCartItemToFirestore(
  uid: string,
  entry: CartEntry
): Promise<void> {
  const docId = makeCartDocId(entry.productId, entry.variant);
  const path = `users/${uid}/cart/${docId}`;
  try {
    const ref = doc(db, 'users', uid, 'cart', docId);
    if (entry.quantity <= 0) {
      await deleteDoc(ref);
      return;
    }
    await setDoc(ref, {
      userId: uid,
      productId: entry.productId,
      variant: sanitizeText(entry.variant, BLUEPRINT_LIMITS.VARIANT_MAX),
      quantity: Math.min(BLUEPRINT_LIMITS.MAX_ITEM_QTY, Math.max(1, entry.quantity)),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeCartItemFromFirestore(
  uid: string,
  productId: string,
  variant: string
): Promise<void> {
  const docId = makeCartDocId(productId, variant);
  const path = `users/${uid}/cart/${docId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'cart', docId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function placeOrderAtomic(
  uid: string,
  params: {
    items: { product: Product; variant: string; quantity: number }[];
    subtotal: number;
    discount: number;
    deliveryFee: number;
    total: number;
    promoCode?: string;
    paymentMethod: PaymentMethod;
    paymentLast4?: string;
    shippingName: string;
    shippingPhone: string;
    shippingAddressLine: string;
  }
): Promise<OrderRecord> {
  const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const orderNumber = `OD${Date.now().toString().slice(-8)}${Math.random()
    .toString(36)
    .slice(2, 4)
    .toUpperCase()}`;
  const trackingCode = `KPL-${Math.floor(10000000 + Math.random() * 89999999)}`;
  const etaDate = new Date(Date.now() + 3 * 86400000).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const path = `orders/${orderId}`;
  try {
    const batch = writeBatch(db);
    const orderRef = doc(db, 'orders', orderId);

    const itemCount = params.items.reduce((sum, item) => sum + item.quantity, 0);

    const orderPayload: Record<string, unknown> = {
      userId: uid,
      orderNumber,
      status: 'placed',
      paymentMethod: params.paymentMethod,
      itemCount,
      subtotal: Math.round(params.subtotal),
      discount: Math.round(params.discount),
      deliveryFee: Math.round(params.deliveryFee),
      total: Math.round(params.total),
      shippingName: sanitizeText(params.shippingName, 100),
      shippingPhone: sanitizeText(params.shippingPhone, 15),
      shippingAddressLine: sanitizeText(
        params.shippingAddressLine,
        BLUEPRINT_LIMITS.SHIPPING_ADDRESS_LINE_MAX
      ),
      trackingCode,
      estimatedDelivery: etaDate,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (params.paymentLast4) {
      orderPayload.paymentLast4 = sanitizeText(params.paymentLast4, 40);
    }
    if (params.promoCode) {
      orderPayload.promoCode = sanitizeText(params.promoCode, BLUEPRINT_LIMITS.PROMO_MAX);
    }

    batch.set(orderRef, orderPayload);

    const itemRecords: OrderItemRecord[] = [];
    params.items.forEach((entry, idx) => {
      const itemId = `item_${idx + 1}_${entry.product.id.slice(0, 24)}`;
      const itemRef = doc(db, 'orders', orderId, 'items', itemId);
      const itemData: OrderItemRecord = {
        orderId,
        userId: uid,
        productId: entry.product.id,
        title: sanitizeText(entry.product.title, 160),
        brand: sanitizeText(entry.product.brand, 80),
        category: sanitizeText(entry.product.categoryLabel, 60),
        variant: sanitizeText(entry.variant, 80),
        unitPrice: entry.product.price,
        mrp: entry.product.mrp,
        quantity: Math.min(10, Math.max(1, entry.quantity)),
      };
      batch.set(itemRef, itemData);
      itemRecords.push({ ...itemData, id: itemId });

      // Clear cart doc atomically
      const cartDocId = makeCartDocId(entry.product.id, entry.variant);
      batch.delete(doc(db, 'users', uid, 'cart', cartDocId));
    });

    await batch.commit();

    return {
      id: orderId,
      userId: uid,
      orderNumber,
      status: 'placed',
      paymentMethod: params.paymentMethod,
      paymentLast4: params.paymentLast4,
      promoCode: params.promoCode,
      itemCount,
      subtotal: Math.round(params.subtotal),
      discount: Math.round(params.discount),
      deliveryFee: Math.round(params.deliveryFee),
      total: Math.round(params.total),
      shippingName: sanitizeText(params.shippingName, 100),
      shippingPhone: sanitizeText(params.shippingPhone, 15),
      shippingAddressLine: sanitizeText(
        params.shippingAddressLine,
        BLUEPRINT_LIMITS.SHIPPING_ADDRESS_LINE_MAX
      ),
      trackingCode,
      estimatedDelivery: etaDate,
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
      items: itemRecords,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadOrders(uid: string): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    const list: OrderRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId),
        orderNumber: String(data.orderNumber),
        status: data.status as OrderStatus,
        paymentMethod: data.paymentMethod as PaymentMethod,
        paymentLast4: data.paymentLast4 ? String(data.paymentLast4) : undefined,
        promoCode: data.promoCode ? String(data.promoCode) : undefined,
        itemCount: Number(data.itemCount || 1),
        subtotal: Number(data.subtotal || 0),
        discount: Number(data.discount || 0),
        deliveryFee: Number(data.deliveryFee || 0),
        total: Number(data.total || 0),
        shippingName: String(data.shippingName || ''),
        shippingPhone: String(data.shippingPhone || ''),
        shippingAddressLine: String(data.shippingAddressLine || ''),
        trackingCode: String(data.trackingCode || ''),
        estimatedDelivery: String(data.estimatedDelivery || ''),
        createdAtMs: toMillis(data.createdAt),
        updatedAtMs: toMillis(data.updatedAt),
      };
    });
    return list.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function loadOrderItems(
  uid: string,
  orderId: string
): Promise<OrderItemRecord[]> {
  const path = `orders/${orderId}/items`;
  try {
    const q = query(
      collection(db, 'orders', orderId, 'items'),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        orderId: String(data.orderId),
        userId: String(data.userId),
        productId: String(data.productId),
        title: String(data.title),
        brand: String(data.brand),
        category: String(data.category),
        variant: String(data.variant),
        unitPrice: Number(data.unitPrice),
        mrp: Number(data.mrp),
        quantity: Number(data.quantity),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateOrderStatus(
  orderId: string,
  nextStatus: OrderStatus
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
