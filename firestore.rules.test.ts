/**
 * Phase 0 Dirty Dozen Security Test Specification for KartPlus Firestore Rules.
 * Verifies all 12 adversarial payloads fail with PERMISSION_DENIED.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const dirtyDozenPayloads: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Profile Read',
    operation: 'get',
    path: '/users/userA',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-User PII Address Read',
    operation: 'get',
    path: '/users/userA/addresses/addr1',
    auth: { uid: 'userB', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Email Write',
    operation: 'create',
    path: '/users/userA',
    auth: { uid: 'userA', email_verified: false },
    payload: { uid: 'userA', displayName: 'Alex', email: 'a@example.com', rewardCoins: 100 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'UID Spoofing on Address Create',
    operation: 'create',
    path: '/users/userB/addresses/addr1',
    auth: { uid: 'userB', email_verified: true },
    payload: { userId: 'userA', label: 'Home', fullName: 'Bob', phone: '9876543210', line1: '12 Main Rd', city: 'Bengaluru', state: 'KA', pincode: '560001', isDefault: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow Field Injection on Profile',
    operation: 'create',
    path: '/users/userA',
    auth: { uid: 'userA', email_verified: true },
    payload: { uid: 'userA', displayName: 'Alex', email: 'a@example.com', rewardCoins: 100, isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Reward Coin Tampering on Profile Update',
    operation: 'update',
    path: '/users/userA',
    auth: { uid: 'userA', email_verified: true },
    payload: { displayName: 'Alex', rewardCoins: 999999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'ID Poisoning with 1500-char Order ID',
    operation: 'create',
    path: `/orders/${'a'.repeat(1500)}`,
    auth: { uid: 'userA', email_verified: true },
    payload: { userId: 'userA', status: 'placed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Order State Shortcutting on Create',
    operation: 'create',
    path: '/orders/ord_shortcut',
    auth: { uid: 'userA', email_verified: true },
    payload: { userId: 'userA', orderNumber: 'OD2026001', status: 'delivered', paymentMethod: 'cod', itemCount: 1, subtotal: 1000, discount: 0, deliveryFee: 0, total: 1000 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Terminal Order Mutation after Delivered',
    operation: 'update',
    path: '/orders/ord_delivered',
    auth: { uid: 'userA', email_verified: true },
    payload: { status: 'cancelled' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Cancel Order After Shipped',
    operation: 'update',
    path: '/orders/ord_shipped',
    auth: { uid: 'userA', email_verified: true },
    payload: { status: 'cancelled' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Orphaned Order Item Write Without Parent Batch',
    operation: 'create',
    path: '/orders/nonexistent_order/items/item1',
    auth: { uid: 'userA', email_verified: true },
    payload: { orderId: 'nonexistent_order', userId: 'userA', productId: 'shoe-1', title: 'Runner', brand: 'Aero', category: 'Shoes', variant: 'UK 9', unitPrice: 2499, mrp: 3999, quantity: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unscoped Order List Scraping',
    operation: 'list',
    path: '/orders',
    auth: { uid: 'userB', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
