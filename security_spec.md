# Security Specification — KartPlus E-Commerce Firestore

## 1. Data Invariants
1. **Identity Isolation**: Every user profile (`/users/{userId}`), saved address (`/users/{userId}/addresses/{addressId}`), wishlist entry (`/users/{userId}/wishlist/{productId}`), cart item (`/users/{userId}/cart/{cartItemId}`), and order (`/orders/{orderId}`) is strictly owned by `request.auth.uid` with verified email (`request.auth.token.email_verified == true`).
2. **No Cross-User PII Leaks**: No collection containing PII (`email`, `phone`, `shippingAddressLine`, `line1`, `pincode`) allows blanket `isSignedIn()` reads or unscoped `list` queries.
3. **Order Lifecycle & Terminal Locking**: Orders must be created with `status == 'placed'`. Once an order reaches a terminal state (`'delivered'` or `'cancelled'`), no further updates are permitted. Users cannot cancel an order once it has shipped (`'shipped'`, `'out_for_delivery'`, `'delivered'`).
4. **Atomic Order Line Items**: Line items in `/orders/{orderId}/items/{itemId}` cannot be orphaned; creation requires `getAfter(/databases/$(database)/documents/orders/$(orderId)).data.userId == request.auth.uid`, and line items are immutable once created.
5. **Strict Key & Size Enforcement**: Every entity uses `keys().hasAll(...)` and `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on action-based updates, and strict `.size()` bounds on all strings and arrays.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Profile Read**: Read `/users/userA` with `auth == null`.
2. **Cross-User PII Read**: Authenticated as `userB`, read `/users/userA/addresses/addr1`.
3. **Unverified Email Write**: Authenticated with `email_verified: false`, write to `/users/userA`.
4. **UID Spoofing on Address Create**: `userB` creates `/users/userB/addresses/addr1` with `userId: "userA"`.
5. **Shadow Field Injection on Profile**: `userA` creates `/users/userA` with extra ghost field `isAdmin: true` or `role: "admin"`.
6. **Reward Coin Tampering on Update**: `userA` updates `/users/userA` trying to inflate `rewardCoins: 999999` while editing `displayName`.
7. **ID Poisoning (1.5KB Document ID)**: `userA` creates `/orders/<1500_char_id>` to exhaust storage/rules.
8. **Order State Shortcutting**: `userA` creates `/orders/ord1` directly with `status: "delivered"` instead of `"placed"`.
9. **Terminal Order Mutation**: `userA` updates `/orders/ord1` (currently `status: "delivered"`) back to `status: "placed"` or `"cancelled"`.
10. **Cancel After Shipping**: `userA` updates `/orders/ord1` (currently `status: "shipped"`) to `status: "cancelled"`.
11. **Orphaned Order Item Write**: `userA` creates `/orders/nonexistentOrder/items/item1` without an atomic parent order batch.
12. **Unscoped List Scraping**: `userB` runs `list` on `/orders` without matching `resource.data.userId == request.auth.uid`.
