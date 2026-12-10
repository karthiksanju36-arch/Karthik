import React, { useState } from 'react';
import {
  Check,
  Heart,
  LogOut,
  MapPin,
  Plus,
  Trash2,
  User,
  Zap,
} from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '../data/catalog';
import {
  formatINR,
  isValidIndianPincode,
  isValidPhone,
} from '../lib/validation';
import { Address, CategorySlug, Product, UserProfile } from '../types/store';
import { ProductIllustration } from './ProductIllustration';

interface ProfileViewProps {
  userUid: string | null;
  profile: UserProfile | null;
  addresses: Address[];
  wishlistIds: string[];
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveProfile: (updates: {
    displayName: string;
    phone: string;
    preferredCategories: Exclude<CategorySlug, 'all'>[];
  }) => Promise<void>;
  onSaveAddress: (
    addr: Omit<Address, 'id' | 'userId'>,
    existingId?: string
  ) => Promise<Address>;
  onDeleteAddress: (addressId: string) => Promise<void>;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  userUid,
  profile,
  addresses,
  wishlistIds,
  onSignIn,
  onSignOut,
  onSaveProfile,
  onSaveAddress,
  onDeleteAddress,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [preferred, setPreferred] = useState<Exclude<CategorySlug, 'all'>[]>(
    profile?.preferredCategories || []
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null);

  // Address Form
  const [addingAddr, setAddingAddr] = useState(false);
  const [addrLabel, setAddrLabel] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [addrName, setAddrName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrLine2, setAddrLine2] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPincode, setAddrPincode] = useState('');
  const [addrError, setAddrError] = useState<string | null>(null);
  const [savingAddr, setSavingAddr] = useState(false);

  React.useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setPhone(profile.phone);
      setPreferred(profile.preferredCategories || []);
    }
  }, [profile]);

  const wishlistedProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  const togglePreferredCategory = (slug: Exclude<CategorySlug, 'all'>) => {
    setPreferred((prev) =>
      prev.includes(slug) ? prev.filter((c) => c !== slug) : [...prev, slug]
    );
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileFeedback(null);
    if (!displayName.trim()) {
      setProfileFeedback('Display name cannot be empty.');
      return;
    }
    if (phone.trim() && !isValidPhone(phone)) {
      setProfileFeedback('Enter a valid 10-digit mobile number or leave blank.');
      return;
    }
    try {
      setSavingProfile(true);
      await onSaveProfile({
        displayName: displayName.trim(),
        phone: phone.trim(),
        preferredCategories: preferred,
      });
      setProfileFeedback('Profile & recommendation preferences saved.');
    } catch (err) {
      setProfileFeedback(
        err instanceof Error ? err.message : 'Unable to save profile.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrError(null);
    if (addrName.trim().length < 2) {
      setAddrError('Enter recipient name.');
      return;
    }
    if (!isValidPhone(addrPhone)) {
      setAddrError('Enter valid 10-digit mobile number.');
      return;
    }
    if (addrLine1.trim().length < 4) {
      setAddrError('Enter street / building address.');
      return;
    }
    if (addrCity.trim().length < 2 || addrState.trim().length < 2) {
      setAddrError('Enter valid city and state.');
      return;
    }
    if (!isValidIndianPincode(addrPincode)) {
      setAddrError('Enter valid 6-digit Indian pincode.');
      return;
    }

    try {
      setSavingAddr(true);
      await onSaveAddress({
        label: addrLabel,
        fullName: addrName.trim(),
        phone: addrPhone.trim(),
        line1: addrLine1.trim(),
        line2: addrLine2.trim(),
        city: addrCity.trim(),
        state: addrState.trim(),
        pincode: addrPincode.trim(),
        isDefault: addresses.length === 0,
      });
      setAddrName('');
      setAddrPhone('');
      setAddrLine1('');
      setAddrLine2('');
      setAddrCity('');
      setAddrState('');
      setAddrPincode('');
      setAddingAddr(false);
    } catch (err) {
      setAddrError(
        err instanceof Error ? err.message : 'Unable to save address.'
      );
    } finally {
      setSavingAddr(false);
    }
  };

  if (!userUid) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2874F0] flex items-center justify-center mx-auto">
            <User className="w-7 h-7" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
            Sign in to Your KartPlus Account
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            Manage your saved shipping addresses, personalize category recommendations, track live shipments, and sync your wishlist across devices.
          </p>
          <button
            type="button"
            onClick={() => void onSignIn()}
            className="mt-6 px-6 py-3 bg-[#2874F0] hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-colors"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Account Summary Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#2874F0] text-white font-display font-bold text-lg flex items-center justify-center">
            {(profile?.displayName || 'S').slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              {profile?.displayName || 'Shopper'}
            </h1>
            <div className="text-xs sm:text-sm text-slate-500 flex flex-wrap items-center gap-2">
              <span>{profile?.email}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-amber-700 tabular-nums">
                <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                {profile?.rewardCoins ?? 100} SuperCoins
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void onSignOut()}
          className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Main Grid: Profile Form + Saved Addresses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Profile Details & Interests */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Personal Details &amp; Interests
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Selected departments prioritize your home page recommendations.
          </p>

          <form onSubmit={handleProfileSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="prof-name"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#2874F0]"
              />
            </div>

            <div>
              <label
                htmlFor="prof-phone"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Mobile Number
              </label>
              <input
                id="prof-phone"
                type="tel"
                placeholder="+91 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-[#2874F0]"
              />
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-700 mb-2">
                Preferred Departments
              </div>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.filter((c) => c.slug !== 'all').map((cat) => {
                  const slug = cat.slug as Exclude<CategorySlug, 'all'>;
                  const active = preferred.includes(slug);
                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => togglePreferredCategory(slug)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        active
                          ? 'border-[#2874F0] bg-blue-50 text-[#2874F0]'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      <span>{cat.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {profileFeedback && (
              <p className="text-xs font-medium text-emerald-700">
                {profileFeedback}
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full py-2.5 bg-slate-900 hover:bg-[#2874F0] text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </section>

        {/* Saved Addresses */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Saved Delivery Addresses
              </h2>
              <p className="text-xs text-slate-500">
                Used for instant checkout and delivery ETA checks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAddingAddr((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#2874F0] text-white text-xs font-semibold rounded-lg hover:bg-blue-700 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>{addingAddr ? 'Cancel' : 'Add Address'}</span>
            </button>
          </div>

          {addingAddr && (
            <form
              onSubmit={handleAddAddress}
              className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3"
            >
              {addrError && (
                <div className="text-xs font-medium text-rose-700">
                  {addrError}
                </div>
              )}
              <div className="flex gap-2">
                {(['Home', 'Work', 'Other'] as const).map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setAddrLabel(lbl)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                      addrLabel === lbl
                        ? 'border-[#2874F0] bg-white text-[#2874F0]'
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
                  placeholder="Recipient Full Name"
                  value={addrName}
                  onChange={(e) => setAddrName(e.target.value)}
                  className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
                />
                <input
                  type="tel"
                  required
                  placeholder="10-digit Mobile Number"
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Flat, House No., Street"
                value={addrLine1}
                onChange={(e) => setAddrLine1(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
              />
              <input
                type="text"
                placeholder="Landmark (Optional)"
                value={addrLine2}
                onChange={(e) => setAddrLine2(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={addrState}
                  onChange={(e) => setAddrState(e.target.value)}
                  className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="6-digit Pincode"
                  value={addrPincode}
                  onChange={(e) => setAddrPincode(e.target.value)}
                  className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono"
                />
              </div>
              <button
                type="submit"
                disabled={savingAddr}
                className="px-5 py-2 bg-[#2874F0] text-white text-xs font-semibold rounded-lg disabled:opacity-50"
              >
                {savingAddr ? 'Saving...' : 'Save Address'}
              </button>
            </form>
          )}

          {addresses.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
              <MapPin className="w-6 h-6 text-slate-300 mx-auto mb-2" />
              No saved addresses yet. Add your primary delivery address above.
            </div>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-4 border border-slate-200 rounded-xl flex items-start justify-between gap-4"
                >
                  <div className="text-xs sm:text-sm">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
                      <span className="uppercase">{addr.label}</span>
                      {addr.isDefault && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#2874F0]">Default</span>
                        </>
                      )}
                    </div>
                    <div className="mt-1 font-semibold text-slate-900">
                      {addr.fullName} ·{' '}
                      <span className="font-mono font-normal text-slate-600">
                        {addr.phone}
                      </span>
                    </div>
                    <div className="mt-1 text-slate-600">
                      {addr.line1}
                      {addr.line2 ? `, ${addr.line2}` : ''}, {addr.city},{' '}
                      {addr.state} —{' '}
                      <span className="font-mono font-semibold text-slate-900">
                        {addr.pincode}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete address"
                    onClick={() => void onDeleteAddress(addr.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Wishlist Section */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Saved Wishlist ({wishlistedProducts.length})
            </h2>
          </div>
        </div>

        {wishlistedProducts.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            Tap the heart icon on any product to save it here for later.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {wishlistedProducts.map((product) => (
              <div
                key={product.id}
                className="border border-slate-200 rounded-xl p-3 flex flex-col gap-3"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="bg-[#F5F6F8] rounded-lg aspect-[4/3] p-3 flex items-center justify-center"
                >
                  <ProductIllustration
                    visual={product.visual}
                    accentColor={product.accentColor}
                    secondaryColor={product.secondaryColor}
                    className="w-full h-full"
                  />
                </button>
                <div>
                  <div className="text-xs font-semibold text-slate-500 uppercase">
                    {product.brand}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 line-clamp-1">
                    {product.title}
                  </div>
                  <div className="mt-1 font-display font-bold text-slate-900 tabular-nums">
                    {formatINR(product.price)}
                  </div>
                </div>
                <div className="mt-auto flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onQuickAdd(product)}
                    className="flex-1 py-2 bg-slate-900 hover:bg-[#2874F0] text-white text-xs font-semibold rounded-lg"
                  >
                    Move to Bag
                  </button>
                  <button
                    type="button"
                    aria-label="Remove from wishlist"
                    onClick={() => onToggleWishlist(product.id)}
                    className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
