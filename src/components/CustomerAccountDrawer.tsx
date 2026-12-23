import { FormEvent, useEffect, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Check, Heart, LogOut, Package, Trash2, User as UserIcon, X } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { BakeryProduct, formatINR, ORDER_STATUS_LABELS } from '../data/bakery';
import {
  fetchCustomerProfile,
  fetchLoyaltyAccount,
  fetchOrdersForCustomer,
  LoyaltyAccountRecord,
  OrderRecord,
  saveCustomerProfile,
  StorefrontSettings,
} from '../lib/firestoreService';

interface CustomerAccountDrawerProps {
  open: boolean;
  user: User | null;
  products: BakeryProduct[];
  favourites: string[];
  settings: StorefrontSettings;
  onClose: () => void;
  onToggleFavourite: (productId: string) => void;
  onAddToCart: (product: BakeryProduct, qty: number, size?: string) => void;
}

type AccountTab = 'profile' | 'orders' | 'favourites' | 'loyalty';

export function CustomerAccountDrawer({
  open,
  user,
  products,
  favourites,
  settings,
  onClose,
  onToggleFavourite,
  onAddToCart,
}: CustomerAccountDrawerProps) {
  const [tab, setTab] = useState<AccountTab>('profile');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loyalty, setLoyalty] = useState<LoyaltyAccountRecord | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !user) return;
    setFullName(user.displayName || '');
    fetchCustomerProfile(user.uid).then((p) => {
      if (p) {
        setFullName(p.fullName || user.displayName || '');
        setPhone(p.phone || '');
      }
    });
    fetchOrdersForCustomer(user.uid).then(setOrders);
    fetchLoyaltyAccount(user.uid).then(setLoyalty);
  }, [open, user]);

  const favouriteProducts = products.filter((p) => favourites.includes(p.id));

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError('Sign-in was cancelled or could not be completed.');
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    await saveCustomerProfile(user.uid, {
      fullName,
      phone,
      email: user.email || '',
    });
    setSavedNotice('Profile saved.');
    window.setTimeout(() => setSavedNotice(null), 2500);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#292522]/60 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-md flex-col bg-[#F8F4EC] text-[#292522] shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Customer account"
          >
            <div className="flex items-center justify-between border-b border-[#382820]/15 px-6 py-5">
              <div>
                <h2 className="font-serif text-3xl text-[#382820]">Your Account</h2>
                <p className="text-[12px] text-[#79543D]">
                  {user ? user.email : 'Optional — guest enquiries always welcome'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close account drawer"
                className="inline-flex h-10 w-10 items-center justify-center hover:bg-[#EFE5D6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex gap-1 border-b border-[#382820]/12 px-6 py-3">
              {(['favourites', 'profile', 'orders', 'loyalty'] as AccountTab[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`px-3 py-1.5 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors ${
                    tab === t ? 'bg-[#382820] text-[#F8F4EC]' : 'text-[#79543D] hover:bg-[#EFE5D6]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {tab === 'favourites' && (
                <div className="space-y-4">
                  {favouriteProducts.length === 0 ? (
                    <div className="py-12 text-center">
                      <Heart className="mx-auto h-8 w-8 stroke-[1.3] text-[#79543D]/60" />
                      <p className="mt-3 font-serif text-2xl text-[#382820]">No saved favourites</p>
                      <p className="mt-1 text-xs text-[#79543D]">
                        Tap the heart icon on any loaf, cake, or croissant to save it here.
                      </p>
                    </div>
                  ) : (
                    favouriteProducts.map((p) => (
                      <div key={p.id} className="flex gap-3 border border-[#382820]/15 bg-white/75 p-3">
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="h-16 w-14 shrink-0 object-cover bg-[#EFE5D6]"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-serif text-lg text-[#382820]">{p.name}</h3>
                          <p className="text-xs text-[#79543D]">
                            {p.price !== null ? formatINR(p.price) : 'Enquire for price'}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onAddToCart(p, 1, p.sizes[0])}
                              className="bg-[#382820] px-2.5 py-1 text-[10px] font-medium tracking-[0.1em] text-[#F8F4EC] uppercase"
                            >
                              Add to Cart
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleFavourite(p.id)}
                              aria-label={`Remove ${p.name} from favourites`}
                              className="text-[#79543D] hover:text-[#382820]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab !== 'favourites' && !user ? (
                <div className="mt-6 border border-[#382820]/15 bg-white/75 p-7 text-center">
                  <UserIcon className="mx-auto h-9 w-9 stroke-[1.3] text-[#79543D]" />
                  <h3 className="mt-3 font-serif text-2xl text-[#382820]">Sign in to OneZeroFour</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#79543D]">
                    View your past pre-order requests, save contact details, and check loyalty
                    points. Guest checkout remains always available.
                  </p>
                  {authError && <p className="mt-3 text-xs text-[#9A3412]">{authError}</p>}
                  <button
                    type="button"
                    onClick={handleSignIn}
                    className="mt-5 h-11 w-full bg-[#382820] text-[11px] font-medium tracking-[0.14em] text-[#F8F4EC] uppercase hover:bg-[#79543D]"
                  >
                    Continue with Google
                  </button>
                </div>
              ) : (
                <>
                  {tab === 'profile' && user && (
                    <form onSubmit={handleSaveProfile} className="space-y-4">
                      <label className="block">
                        <span className="text-[11px] font-medium tracking-[0.14em] text-[#79543D] uppercase">
                          Full Name
                        </span>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="mt-1 h-11 w-full border border-[#382820]/25 bg-white/80 px-3 text-sm"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-medium tracking-[0.14em] text-[#79543D] uppercase">
                          Saved Phone / WhatsApp
                        </span>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="mt-1 h-11 w-full border border-[#382820]/25 bg-white/80 px-3 text-sm"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-medium tracking-[0.14em] text-[#79543D] uppercase">
                          Email
                        </span>
                        <input
                          type="email"
                          value={user.email || ''}
                          disabled
                          className="mt-1 h-11 w-full border border-[#382820]/15 bg-[#EFE5D6]/60 px-3 text-sm text-[#79543D]"
                        />
                      </label>
                      {savedNotice && (
                        <p className="flex items-center gap-1.5 text-xs text-[#382820]">
                          <Check className="h-4 w-4 text-[#79543D]" /> {savedNotice}
                        </p>
                      )}
                      <button
                        type="submit"
                        className="h-11 w-full bg-[#382820] text-[11px] font-medium tracking-[0.14em] text-[#F8F4EC] uppercase"
                      >
                        Save Contact Details
                      </button>
                      <button
                        type="button"
                        onClick={() => signOut(auth)}
                        className="inline-flex h-10 w-full items-center justify-center gap-2 border border-[#382820]/25 text-xs uppercase text-[#382820]"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Sign Out
                      </button>
                    </form>
                  )}

                  {tab === 'orders' && (
                    <div className="space-y-3">
                      {orders.length === 0 ? (
                        <div className="py-12 text-center">
                          <Package className="mx-auto h-8 w-8 stroke-[1.3] text-[#79543D]/60" />
                          <p className="mt-3 font-serif text-2xl text-[#382820]">No orders yet</p>
                          <p className="mt-1 text-xs text-[#79543D]">
                            Orders placed while signed in appear here privately.
                          </p>
                        </div>
                      ) : (
                        orders.map((ord) => (
                          <div key={ord.id} className="border border-[#382820]/15 bg-white/75 p-4">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs text-[#79543D]">
                                {ord.orderNumber}
                              </span>
                              <span className="bg-[#EFE5D6] px-2 py-0.5 text-[10px] font-medium tracking-[0.1em] text-[#382820] uppercase">
                                {ORDER_STATUS_LABELS[ord.status] || ord.status}
                              </span>
                            </div>
                            <p className="mt-2 text-sm text-[#382820]">{ord.itemsSummary}</p>
                            <p className="mt-1 text-xs text-[#79543D]">
                              Pickup: {ord.pickupDate} · Payment: {ord.paymentStatus.replace(/_/g, ' ')}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {tab === 'loyalty' && (
                    <div className="border border-[#382820]/15 bg-white/75 p-6 text-center">
                      <Award className="mx-auto h-9 w-9 stroke-[1.3] text-[#B77B5B]" />
                      <h3 className="mt-3 font-serif text-2xl text-[#382820]">Loyalty Balance</h3>
                      {!settings.loyaltyEnabled ? (
                        <p className="mt-2 text-xs leading-relaxed text-[#79543D]">
                          The OneZeroFour loyalty programme is currently paused by the bakery owner.
                          Points are awarded only once enabled and after completed, paid orders.
                        </p>
                      ) : (
                        <>
                          <p className="mt-3 font-serif text-5xl text-[#382820] tabular-nums">
                            {loyalty?.pointsBalance ?? 0}
                          </p>
                          <p className="mt-1 text-xs tracking-[0.12em] text-[#79543D] uppercase">
                            Available Points · Lifetime {loyalty?.lifetimePoints ?? 0}
                          </p>
                        </>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
