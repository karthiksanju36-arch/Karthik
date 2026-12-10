import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
  Smartphone,
  Truck,
  X,
} from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import {
  formatINR,
  isValidIndianPincode,
  isValidPhone,
} from '../lib/validation';
import {
  Address,
  CartEntry,
  OrderRecord,
  PaymentMethod,
  Product,
} from '../types/store';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  userUid: string | null;
  onSignIn: () => Promise<void>;
  cart: CartEntry[];
  promoCode: string;
  addresses: Address[];
  onSaveNewAddress: (addr: Omit<Address, 'id' | 'userId'>) => Promise<Address>;
  onPlaceOrder: (params: {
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
  }) => Promise<OrderRecord>;
  onOrderSuccess: (order: OrderRecord) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  onClose,
  userUid,
  onSignIn,
  cart,
  promoCode,
  addresses,
  onSaveNewAddress,
  onPlaceOrder,
  onOrderSuccess,
}) => {
  const [step, setStep] = useState<'address' | 'payment' | 'review'>('address');
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [showAddForm, setShowAddForm] = useState(false);

  // New Address Form
  const [addrLabel, setAddrLabel] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [bankName, setBankName] = useState('HDFC Bank');

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    if (open) {
      setStep('address');
      setFormError(null);
      const def = addresses.find((a) => a.isDefault) || addresses[0];
      if (def) {
        setSelectedAddressId(def.id);
        setShowAddForm(false);
      } else {
        setShowAddForm(true);
      }
    }
  }, [open, addresses]);

  if (!open) return null;

  const resolvedItems = cart
    .map((entry) => {
      const product = PRODUCTS.find((p) => p.id === entry.productId);
      return product ? { ...entry, product } : null;
    })
    .filter(
      (item): item is CartEntry & { product: Product } => item !== null
    );

  const subtotal = resolvedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  let discount = 0;
  if (promoCode === 'FESTIVE10') {
    discount = Math.round(subtotal * 0.1);
  } else if (promoCode === 'FIRST200' && subtotal >= 999) {
    discount = 200;
  }
  const deliveryFee = subtotal >= 999 ? 0 : 79;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  const activeAddress = addresses.find((a) => a.id === selectedAddressId);
  const codAllowed = resolvedItems.every((i) => i.product.codAvailable);

  const handleSaveAddressStep = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!fullName.trim() || fullName.trim().length < 2) {
      setFormError('Enter recipient full name (at least 2 characters).');
      return;
    }
    if (!isValidPhone(phone)) {
      setFormError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (line1.trim().length < 4) {
      setFormError('Enter street / building address.');
      return;
    }
    if (city.trim().length < 2 || stateName.trim().length < 2) {
      setFormError('Enter valid city and state.');
      return;
    }
    if (!isValidIndianPincode(pincode)) {
      setFormError('Enter a valid 6-digit Indian pincode.');
      return;
    }

    try {
      setSubmitting(true);
      const saved = await onSaveNewAddress({
        label: addrLabel,
        fullName: fullName.trim(),
        phone: phone.trim(),
        line1: line1.trim(),
        line2: line2.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim(),
        isDefault: addresses.length === 0,
      });
      setSelectedAddressId(saved.id);
      setShowAddForm(false);
      setStep('payment');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save address.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinueToReview = () => {
    setFormError(null);
    if (paymentMethod === 'upi') {
      if (!upiId.includes('@') || upiId.trim().length < 5) {
        setFormError('Enter a valid UPI ID (e.g. name@okaxis).');
        return;
      }
    } else if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\s+/g, '');
      if (digits.length < 12 || !cardExpiry.includes('/') || cardCvv.length < 3) {
        setFormError('Enter valid card number, MM/YY expiry, and 3-digit CVV.');
        return;
      }
    } else if (paymentMethod === 'cod' && !codAllowed) {
      setFormError(
        'Cash on Delivery is unavailable for one or more high-value electronics in your bag.'
      );
      return;
    }
    setStep('review');
  };

  const handleConfirmOrder = async () => {
    if (!activeAddress) return;
    setFormError(null);
    setSubmitting(true);
    try {
      let paymentLast4 = '';
      if (paymentMethod === 'upi') paymentLast4 = upiId.trim();
      if (paymentMethod === 'card')
        paymentLast4 = `Card •••• ${cardNumber.replace(/\s+/g, '').slice(-4)}`;
      if (paymentMethod === 'netbanking') paymentLast4 = bankName;
      if (paymentMethod === 'cod') paymentLast4 = 'Pay on Delivery';

      const addressLine = [
        activeAddress.line1,
        activeAddress.line2,
        `${activeAddress.city}, ${activeAddress.state} - ${activeAddress.pincode}`,
      ]
        .filter(Boolean)
        .join(', ');

      const created = await onPlaceOrder({
        items: resolvedItems.map((i) => ({
          product: i.product,
          variant: i.variant,
          quantity: i.quantity,
        })),
        subtotal,
        discount,
        deliveryFee,
        total,
        promoCode: promoCode || undefined,
        paymentMethod,
        paymentLast4,
        shippingName: activeAddress.fullName,
        shippingPhone: activeAddress.phone,
        shippingAddressLine: addressLine,
      });

      onOrderSuccess(created);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to place order right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
      role="dialog"
      aria-modal="true"
      aria-label="Secure Checkout"
    >
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto border border-slate-200 shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-600" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Secure Checkout
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close checkout"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auth Gate */}
        {!userUid ? (
          <div className="p-8 sm:p-10 text-center">
            <ShieldCheck className="w-12 h-12 text-[#2874F0] mx-auto" />
            <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
              Sign in to complete your order
            </h3>
            <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
              Sign in with Google so your shipping addresses, payment receipt, and live order tracking stay securely synced to your account.
            </p>
            <button
              type="button"
              onClick={() => void onSignIn()}
              className="mt-6 px-6 py-3 bg-[#2874F0] hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-colors"
            >
              Continue with Google
            </button>
          </div>
        ) : (
          <div className="p-6 sm:p-8 space-y-6">
            {/* Step Progress */}
            <div className="grid grid-cols-3 gap-2 border-b border-slate-200 pb-4 text-xs font-semibold">
              {[
                { key: 'address', label: '01. Delivery Address' },
                { key: 'payment', label: '02. Payment Method' },
                { key: 'review', label: '03. Review & Place' },
              ].map((s) => (
                <div
                  key={s.key}
                  className={`py-2 px-3 rounded-lg text-center ${
                    step === s.key
                      ? 'bg-blue-50 text-[#2874F0]'
                      : 'text-slate-500 bg-slate-50'
                  }`}
                >
                  {s.label}
                </div>
              ))}
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                {formError}
              </div>
            )}

            {/* STEP 1: ADDRESS */}
            {step === 'address' && (
              <div className="space-y-4">
                {addresses.length > 0 && !showAddForm && (
                  <>
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-slate-900">
                        Select Delivery Address
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowAddForm(true)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2874F0]"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add New Address</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {addresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => setSelectedAddressId(addr.id)}
                          className={`text-left p-4 rounded-xl border transition-colors ${
                            selectedAddressId === addr.id
                              ? 'border-[#2874F0] bg-blue-50/40'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="text-slate-500 uppercase">
                              {addr.label}
                            </span>
                            {selectedAddressId === addr.id && (
                              <CheckCircle2 className="w-4 h-4 text-[#2874F0]" />
                            )}
                          </div>
                          <div className="mt-1 font-semibold text-sm text-slate-900">
                            {addr.fullName}
                          </div>
                          <div className="mt-1 text-xs text-slate-600 leading-relaxed">
                            {addr.line1}
                            {addr.line2 ? `, ${addr.line2}` : ''}, {addr.city},{' '}
                            {addr.state} —{' '}
                            <span className="font-mono font-semibold">
                              {addr.pincode}
                            </span>
                          </div>
                          <div className="mt-1.5 text-xs text-slate-500 font-mono">
                            {addr.phone}
                          </div>
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={!activeAddress}
                      onClick={() => setStep('payment')}
                      className="w-full py-3 bg-[#2874F0] hover:bg-blue-700 text-white font-semibold text-sm rounded-xl disabled:opacity-40"
                    >
                      Deliver Here &amp; Continue
                    </button>
                  </>
                )}

                {showAddForm && (
                  <form onSubmit={handleSaveAddressStep} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-slate-900">
                        Add Delivery Address
                      </h3>
                      {addresses.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowAddForm(false)}
                          className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                        >
                          Back to saved addresses
                        </button>
                      )}
                    </div>

                    <div className="flex gap-2">
                      {(['Home', 'Work', 'Other'] as const).map((lbl) => (
                        <button
                          key={lbl}
                          type="button"
                          onClick={() => setAddrLabel(lbl)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                            addrLabel === lbl
                              ? 'border-[#2874F0] bg-blue-50 text-[#2874F0]'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Full Name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#2874F0]"
                      />
                      <input
                        type="tel"
                        required
                        placeholder="10-digit Mobile Number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-[#2874F0]"
                      />
                    </div>

                    <input
                      type="text"
                      required
                      placeholder="House / Flat No., Street, Locality"
                      value={line1}
                      onChange={(e) => setLine1(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#2874F0]"
                    />

                    <input
                      type="text"
                      placeholder="Landmark (Optional)"
                      value={line2}
                      onChange={(e) => setLine2(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#2874F0]"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="City"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#2874F0]"
                      />
                      <input
                        type="text"
                        required
                        placeholder="State"
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#2874F0]"
                      />
                      <input
                        type="text"
                        required
                        maxLength={6}
                        placeholder="6-digit Pincode"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-[#2874F0]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 bg-[#2874F0] hover:bg-blue-700 text-white font-semibold text-sm rounded-xl disabled:opacity-50"
                    >
                      {submitting ? 'Saving Address...' : 'Save & Continue to Payment'}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* STEP 2: PAYMENT */}
            {step === 'payment' && (
              <div className="space-y-4">
                <h3 className="font-display font-bold text-slate-900">
                  Choose Payment Method
                </h3>

                <div className="space-y-2.5">
                  <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 cursor-pointer hover:border-slate-300">
                    <input
                      type="radio"
                      name="payMethod"
                      checked={paymentMethod === 'upi'}
                      onChange={() => setPaymentMethod('upi')}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 font-semibold text-sm text-slate-900">
                        <Smartphone className="w-4 h-4 text-[#2874F0]" />
                        <span>UPI (Instant Verification)</span>
                      </div>
                      {paymentMethod === 'upi' && (
                        <input
                          type="text"
                          placeholder="Enter UPI ID (e.g. rahul@okicici)"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          className="mt-3 w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#2874F0]"
                        />
                      )}
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 cursor-pointer hover:border-slate-300">
                    <input
                      type="radio"
                      name="payMethod"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 font-semibold text-sm text-slate-900">
                        <CreditCard className="w-4 h-4 text-[#2874F0]" />
                        <span>Credit / Debit Card</span>
                      </div>
                      {paymentMethod === 'card' && (
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            maxLength={19}
                            placeholder="Card Number"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            className="sm:col-span-3 px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:border-[#2874F0]"
                          />
                          <input
                            type="text"
                            maxLength={5}
                            placeholder="MM/YY"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            className="px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:border-[#2874F0]"
                          />
                          <input
                            type="password"
                            maxLength={4}
                            placeholder="CVV"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            className="px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:border-[#2874F0]"
                          />
                        </div>
                      )}
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 cursor-pointer hover:border-slate-300">
                    <input
                      type="radio"
                      name="payMethod"
                      checked={paymentMethod === 'netbanking'}
                      onChange={() => setPaymentMethod('netbanking')}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-sm text-slate-900">
                        Net Banking
                      </div>
                      {paymentMethod === 'netbanking' && (
                        <select
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          className="mt-2.5 w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                        >
                          <option value="HDFC Bank">HDFC Bank</option>
                          <option value="ICICI Bank">ICICI Bank</option>
                          <option value="State Bank of India">State Bank of India</option>
                          <option value="Axis Bank">Axis Bank</option>
                        </select>
                      )}
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 cursor-pointer hover:border-slate-300">
                    <input
                      type="radio"
                      name="payMethod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 font-semibold text-sm text-slate-900">
                        <Truck className="w-4 h-4 text-emerald-600" />
                        <span>Cash on Delivery</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {codAllowed
                          ? 'Pay via cash or UPI scan upon doorstep delivery.'
                          : 'Unavailable for flagship mobile/laptop items in this order.'}
                      </p>
                    </div>
                  </label>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep('address')}
                    className="px-4 py-3 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleContinueToReview}
                    className="flex-1 py-3 bg-[#2874F0] hover:bg-blue-700 text-white font-semibold text-sm rounded-xl"
                  >
                    Review Order ({formatINR(total)})
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: REVIEW & CONFIRM */}
            {step === 'review' && activeAddress && (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#2874F0] mt-0.5 shrink-0" />
                  <div className="text-xs text-slate-700 leading-relaxed">
                    <div className="font-semibold text-slate-900">
                      {activeAddress.fullName} · {activeAddress.phone}
                    </div>
                    <div>
                      {activeAddress.line1}
                      {activeAddress.line2 ? `, ${activeAddress.line2}` : ''},{' '}
                      {activeAddress.city}, {activeAddress.state} —{' '}
                      {activeAddress.pincode}
                    </div>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {resolvedItems.map((item) => (
                    <div
                      key={`${item.productId}__${item.variant}`}
                      className="p-3.5 flex items-center justify-between gap-4 text-sm"
                    >
                      <div>
                        <div className="font-semibold text-slate-900">
                          {item.product.title}
                        </div>
                        <div className="text-xs text-slate-500">
                          {item.variant} · Qty {item.quantity}
                        </div>
                      </div>
                      <div className="font-display font-bold tabular-nums text-slate-900">
                        {formatINR(item.product.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>

                <dl className="bg-slate-50 rounded-xl p-4 space-y-1.5 text-xs border border-slate-200">
                  <div className="flex justify-between text-slate-600">
                    <dt>Items Subtotal</dt>
                    <dd className="tabular-nums">{formatINR(subtotal)}</dd>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <dt>Promo Discount ({promoCode})</dt>
                      <dd className="tabular-nums">-{formatINR(discount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-600">
                    <dt>Delivery</dt>
                    <dd className="tabular-nums">
                      {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
                    </dd>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-bold text-slate-900">
                    <dt>Total Amount</dt>
                    <dd className="tabular-nums font-display">
                      {formatINR(total)}
                    </dd>
                  </div>
                </dl>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep('payment')}
                    className="px-4 py-3 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleConfirmOrder()}
                    className="flex-1 py-3 bg-[#FB641B] hover:bg-[#ea580c] text-white font-display font-bold text-sm rounded-xl disabled:opacity-50"
                  >
                    {submitting
                      ? 'Confirming Order...'
                      : `Place Order · ${formatINR(total)}`}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
