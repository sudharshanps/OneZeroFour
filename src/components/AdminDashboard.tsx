import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Award,
  BarChart3,
  Boxes,
  Cake,
  Database,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  MessageSquare,
  Pencil,
  Plus,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { auth, BOOTSTRAP_ADMIN_EMAIL, googleProvider } from '../firebase';
import {
  ACTIVE_CATEGORIES,
  AvailabilityStatus,
  BakeryProduct,
  BRAND,
  buildWhatsAppLink,
  formatINR,
  ORDER_STATUS_LABELS,
  OrderStatus,
  PaymentStatus,
  ProductCategory,
} from '../data/bakery';
import {
  awardLoyaltyPointsForOrder,
  CakeEnquiryRecord,
  CakeEnquiryStatus,
  deleteProductFromFirestore,
  deletePromotion,
  EnquiryRecord,
  EnquiryStatus,
  fetchCakeEnquiriesForAdmin,
  fetchEnquiriesForAdmin,
  fetchInventoryLogs,
  fetchOrdersForAdmin,
  fetchPromotions,
  fetchReviewsForAdmin,
  InventoryLogRecord,
  logInventoryChange,
  OrderRecord,
  PromotionRecord,
  ReviewApprovalStatus,
  ReviewRecord,
  saveProductToFirestore,
  savePromotion,
  saveStorefrontSettings,
  seedDefaultProductsToFirestore,
  StorefrontSettings,
  updateCakeEnquiryStatus,
  updateEnquiryStatusInFirestore,
  updateOrderForAdmin,
  updateReviewApproval,
} from '../lib/firestoreService';

interface AdminDashboardProps {
  open: boolean;
  user: User | null;
  products: BakeryProduct[];
  settings: StorefrontSettings;
  onClose: () => void;
  onProductsChanged: () => void;
  onSettingsChanged: (next: StorefrontSettings) => void;
}

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'cakes'
  | 'enquiries'
  | 'customers'
  | 'inventory'
  | 'reviews'
  | 'promotions'
  | 'loyalty'
  | 'analytics'
  | 'settings';

function buildCustomerWhatsAppLink(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.length >= 10 && digits.length <= 15) {
    const normalized = digits.length === 10 ? `91${digits}` : digits;
    return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
  }
  return buildWhatsAppLink(message);
}

const EMPTY_FORM = {
  id: '',
  name: '',
  description: '',
  category: 'Cakes' as Exclude<ProductCategory, 'All'>,
  price: '',
  imageUrl: '/src/assets/images/product_ganache_cake.jpg',
  availability: 'enquiry' as AvailabilityStatus,
  featured: false,
  isFreshDrop: false,
  dropLabel: '',
  stockQuantity: '',
  ingredients: '',
  allergens: '',
  sizes: '500g Whole, 1kg Whole',
};

const SIDEBAR_ITEMS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: ShoppingBag },
  { id: 'categories', label: 'Categories', icon: Tag },
  { id: 'orders', label: 'Orders', icon: Boxes },
  { id: 'cakes', label: 'Custom Cakes', icon: Cake },
  { id: 'enquiries', label: 'Enquiries', icon: MessageSquare },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'inventory', label: 'Inventory', icon: Database },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'promotions', label: 'Promotions', icon: Tag },
  { id: 'loyalty', label: 'Loyalty', icon: Award },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminDashboard({
  open,
  user,
  products,
  settings,
  onClose,
  onProductsChanged,
  onSettingsChanged,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [cakeEnquiries, setCakeEnquiries] = useState<CakeEnquiryRecord[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [invLogs, setInvLogs] = useState<InventoryLogRecord[]>([]);
  const [promotions, setPromotions] = useState<PromotionRecord[]>([]);
  const [localSettings, setLocalSettings] = useState<StorefrontSettings>(settings);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [promoTitle, setPromoTitle] = useState('');
  const [promoDesc, setPromoDesc] = useState('');
  const [promoValue, setPromoValue] = useState('10');

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const isAuthorizedAdmin =
    Boolean(user?.emailVerified) && user?.email === BOOTSTRAP_ADMIN_EMAIL;

  const loadAdminData = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setLoading(true);
    setAuthError(null);
    try {
      const [ordList, enqList, cakeList, revList, logList, promoList] = await Promise.all([
        fetchOrdersForAdmin(),
        fetchEnquiriesForAdmin(),
        fetchCakeEnquiriesForAdmin(),
        fetchReviewsForAdmin(),
        fetchInventoryLogs(),
        fetchPromotions(),
      ]);
      setOrders(ordList);
      setEnquiries(enqList);
      setCakeEnquiries(cakeList);
      setReviews(revList);
      setInvLogs(logList);
      setPromotions(promoList);
    } catch {
      setAuthError('Unable to load admin records. Ensure your account has admin permissions.');
    } finally {
      setLoading(false);
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    if (open && isAuthorizedAdmin) loadAdminData();
  }, [open, isAuthorizedAdmin, loadAdminData]);

  // Derived customer list & analytics (strictly separating enquiries vs confirmed vs completed vs paid)
  const customers = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; orders: number; enquiries: number }>();
    for (const o of orders) {
      const key = o.customerPhone.replace(/\D/g, '') || o.customerName;
      const cur = map.get(key) || { name: o.customerName, phone: o.customerPhone, orders: 0, enquiries: 0 };
      cur.orders += 1;
      map.set(key, cur);
    }
    for (const e of [...enquiries, ...cakeEnquiries]) {
      const key = e.customerPhone.replace(/\D/g, '') || e.customerName;
      const cur = map.get(key) || { name: e.customerName, phone: e.customerPhone, orders: 0, enquiries: 0 };
      cur.enquiries += 1;
      map.set(key, cur);
    }
    return [...map.values()];
  }, [orders, enquiries, cakeEnquiries]);

  const analytics = useMemo(() => {
    const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
    const confirmedOrders = orders.filter((o) =>
      ['confirmed', 'preparing', 'ready_for_pickup'].includes(o.status),
    );
    const completedOrders = orders.filter((o) => o.status === 'completed');
    const pendingOrders = orders.filter((o) => o.status === 'pending');
    const paidRevenue = paidOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
    const lowStock = products.filter(
      (p) => typeof p.stockQuantity === 'number' && p.stockQuantity <= (p.lowStockThreshold ?? 5),
    );
    return {
      paidOrders: paidOrders.length,
      confirmedOrders: confirmedOrders.length,
      completedOrders: completedOrders.length,
      pendingOrders: pendingOrders.length,
      paidRevenue,
      lowStockCount: lowStock.length,
      newEnquiries:
        enquiries.filter((e) => e.status === 'pending').length +
        cakeEnquiries.filter((c) => c.status === 'pending').length,
      repeatCustomers: customers.filter((c) => c.orders >= 2).length,
    };
  }, [orders, enquiries, cakeEnquiries, products, customers]);

  if (!open) return null;

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError('Google sign-in was cancelled or failed.');
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim()) {
      setActionMsg('Product name and description are required.');
      return;
    }
    const parsedPrice = form.price.trim() === '' ? null : Number(form.price);
    const parsedStock = form.stockQuantity.trim() === '' ? null : Number(form.stockQuantity);
    try {
      await saveProductToFirestore(
        {
          id: editingId || undefined,
          name: form.name,
          description: form.description,
          editorialNote: form.description,
          category: form.category,
          price: parsedPrice,
          imageUrl: form.imageUrl.trim(),
          availability: form.availability,
          featured: form.featured,
          isFreshDrop: form.isFreshDrop,
          dropLabel: form.dropLabel,
          stockQuantity: parsedStock,
          ingredients: form.ingredients,
          allergens: form.allergens,
          demoContent: false,
          craftDetail: '',
          pairing: '',
          sizes: form.sizes
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 6),
          sortOrder: editingId
            ? products.find((p) => p.id === editingId)?.sortOrder ?? products.length
            : products.length + 1,
        },
        !editingId,
      );
      setActionMsg(editingId ? 'Product updated.' : 'Product added to catalogue.');
      setForm(EMPTY_FORM);
      setEditingId(null);
      onProductsChanged();
    } catch {
      setActionMsg('Could not save product. Check image URL (https:// or /...) and fields.');
    }
  };

  const handleEdit = (p: BakeryProduct) => {
    setEditingId(p.id);
    setForm({
      id: p.id,
      name: p.name,
      description: p.description,
      category: p.category,
      price: p.price !== null ? String(p.price) : '',
      imageUrl: p.imageUrl,
      availability: p.availability,
      featured: p.featured,
      isFreshDrop: Boolean(p.isFreshDrop),
      dropLabel: p.dropLabel || '',
      stockQuantity: typeof p.stockQuantity === 'number' ? String(p.stockQuantity) : '',
      ingredients: p.ingredients || '',
      allergens: p.allergens || '',
      sizes: p.sizes.join(', '),
    });
    setTab('products');
  };

  const handleSeed = async () => {
    setLoading(true);
    try {
      const count = await seedDefaultProductsToFirestore();
      setActionMsg(
        count > 0
          ? `Added ${count} missing default products into Firestore.`
          : 'All default products are already synced.',
      );
      onProductsChanged();
    } catch {
      setActionMsg('Failed to sync default products.');
    } finally {
      setLoading(false);
    }
  };

  const handleOrderPatch = async (
    orderId: string,
    patch: { status?: OrderStatus; paymentStatus?: PaymentStatus; internalNotes?: string },
  ) => {
    try {
      await updateOrderForAdmin(orderId, patch);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o)));
      setActionMsg('Order updated.');
    } catch {
      setActionMsg('Could not update order.');
    }
  };

  const handleAwardLoyalty = async (order: OrderRecord) => {
    if (!localSettings.loyaltyEnabled) {
      setActionMsg('Enable the loyalty programme in Loyalty / Settings first.');
      return;
    }
    try {
      const ok = await awardLoyaltyPointsForOrder(order, localSettings.pointsPerHundredInr);
      setActionMsg(
        ok
          ? `Loyalty points awarded for ${order.orderNumber}.`
          : 'Points require a signed-in customer, completed + paid status, and cannot be awarded twice.',
      );
    } catch {
      setActionMsg('Could not award loyalty points.');
    }
  };

  const handleStockUpdate = async (product: BakeryProduct, delta: number, reason: string) => {
    const prev = product.stockQuantity ?? 0;
    const next = Math.max(0, prev + delta);
    try {
      await logInventoryChange({
        productId: product.id,
        productName: product.name,
        newStockQuantity: next,
        quantityChange: delta,
        reason,
      });
      setActionMsg(`Stock updated for ${product.name} (${next}).`);
      onProductsChanged();
      loadAdminData();
    } catch {
      setActionMsg('Sync the product to Firestore first before adjusting stock.');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await saveStorefrontSettings(localSettings);
      onSettingsChanged(localSettings);
      setActionMsg('Storefront settings saved.');
    } catch {
      setActionMsg('Could not save settings.');
    }
  };

  const handleAddPromo = async (e: FormEvent) => {
    e.preventDefault();
    if (!promoTitle.trim()) return;
    try {
      await savePromotion({
        title: promoTitle,
        description: promoDesc,
        discountType: 'percentage',
        discountValue: Number(promoValue) || 0,
        active: true,
      });
      setPromoTitle('');
      setPromoDesc('');
      loadAdminData();
      setActionMsg('Promotion created.');
    } catch {
      setActionMsg('Could not create promotion.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col bg-[#F8F4EC] text-[#292522]"
      role="dialog"
      aria-modal="true"
      aria-label="OneZeroFour Admin Dashboard"
    >
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#382820]/15 bg-[#EFE5D6] px-6">
        <div className="flex items-center gap-3">
          <img src={BRAND.logoSrc} alt="104" className="h-8 w-8 object-contain mix-blend-multiply" />
          <span className="font-serif text-2xl text-[#382820]">OneZeroFour Admin</span>
        </div>

        <div className="flex items-center gap-3">
          {user && isAuthorizedAdmin && (
            <button
              type="button"
              onClick={handleSeed}
              disabled={loading}
              className="hidden h-9 items-center gap-1.5 border border-[#382820]/25 px-3 text-[11px] font-medium tracking-[0.1em] text-[#382820] uppercase hover:bg-[#382820] hover:text-[#F8F4EC] sm:inline-flex"
            >
              <Database className="h-3.5 w-3.5" />
              <span>Sync Catalogue</span>
            </button>
          )}
          {user && (
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex h-9 items-center gap-1.5 border border-[#382820]/25 px-3 text-[11px] font-medium tracking-[0.1em] text-[#382820] uppercase hover:bg-[#382820] hover:text-[#F8F4EC]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin dashboard"
            className="inline-flex h-10 w-10 items-center justify-center text-[#382820] hover:bg-[#382820]/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      {!user ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md border border-[#382820]/15 bg-white/80 p-10 text-center">
            <ShieldCheck className="mx-auto h-10 w-10 stroke-[1.4] text-[#79543D]" />
            <h2 className="mt-4 font-serif text-3xl text-[#382820]">Protected Bakery Portal</h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-[#79543D]">
              Sign in with your verified OneZeroFour Google account to manage catalogue, drops,
              orders, custom cakes, inventory, reviews, loyalty, and analytics.
            </p>
            {authError && <p className="mt-4 text-sm text-[#9A3412]">{authError}</p>}
            <button
              type="button"
              onClick={handleSignIn}
              className="mt-7 h-12 w-full bg-[#382820] text-[12px] font-medium tracking-[0.14em] text-[#F8F4EC] uppercase hover:bg-[#79543D]"
            >
              Sign in with Google
            </button>
          </div>
        </div>
      ) : !isAuthorizedAdmin ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md border border-[#9A3412]/30 bg-white/80 p-10 text-center">
            <h2 className="font-serif text-3xl text-[#382820]">Access Restricted</h2>
            <p className="mt-3 text-sm text-[#79543D]">
              Signed in as <strong>{user.email}</strong>. Only authorized bakery administrators may
              access this portal.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <aside className="hidden w-56 shrink-0 overflow-y-auto border-r border-[#382820]/12 bg-[#EFE5D6]/60 p-4 md:block">
            <nav className="space-y-1">
              {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-[12px] font-medium tracking-[0.06em] uppercase transition-colors ${
                    tab === id ? 'bg-[#382820] text-[#F8F4EC]' : 'text-[#382820]/80 hover:bg-[#382820]/10'
                  }`}
                >
                  <Icon className="h-4 w-4 stroke-[1.5]" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* Main Workspace */}
          <main className="flex-1 overflow-y-auto p-6 lg:p-9">
            {/* Mobile tab selector */}
            <div className="mb-5 flex gap-1.5 overflow-x-auto pb-2 md:hidden">
              {SIDEBAR_ITEMS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`shrink-0 px-3 py-1.5 text-[11px] uppercase ${
                    tab === id ? 'bg-[#382820] text-[#F8F4EC]' : 'bg-[#EFE5D6] text-[#382820]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {actionMsg && (
              <div className="mb-6 flex items-center justify-between border border-[#79543D]/35 bg-[#EFE5D6]/80 px-4 py-3 text-[13px] text-[#382820]">
                <span>{actionMsg}</span>
                <button type="button" onClick={() => setActionMsg(null)} aria-label="Dismiss notice">
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {tab === 'overview' && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Total Orders', value: orders.length },
                  { label: 'Pending Requests', value: analytics.pendingOrders },
                  { label: 'Completed Orders', value: analytics.completedOrders },
                  { label: 'New Enquiries', value: analytics.newEnquiries },
                  { label: 'Total Products', value: products.length },
                  { label: 'Low-Stock Items', value: analytics.lowStockCount },
                  { label: 'Paid Orders', value: analytics.paidOrders },
                  { label: 'Confirmed Paid Revenue', value: formatINR(analytics.paidRevenue) },
                ].map((kpi) => (
                  <div key={kpi.label} className="border border-[#382820]/15 bg-white/75 p-5">
                    <p className="text-[11px] font-medium tracking-[0.14em] text-[#79543D] uppercase">
                      {kpi.label}
                    </p>
                    <p className="mt-2 font-serif text-4xl text-[#382820] tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {tab === 'products' && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <form
                  onSubmit={handleSaveProduct}
                  className="space-y-3 border border-[#382820]/15 bg-white/75 p-5 lg:col-span-5"
                >
                  <h3 className="font-serif text-2xl text-[#382820]">
                    {editingId ? 'Edit Product' : 'Add Product'}
                  </h3>
                  <input
                    type="text"
                    placeholder="Product name *"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-10 w-full border border-[#382820]/25 bg-[#F8F4EC] px-3 text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Description *"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full border border-[#382820]/25 bg-[#F8F4EC] p-2.5 text-sm"
                  />
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as Exclude<ProductCategory, 'All'> })
                    }
                    className="h-10 w-full border border-[#382820]/25 bg-[#F8F4EC] px-3 text-sm"
                  >
                    {ACTIVE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="number"
                      min={0}
                      placeholder="Price INR (blank=enquire)"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      className="h-10 w-full border border-[#382820]/25 bg-[#F8F4EC] px-3 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Stock qty (optional)"
                      value={form.stockQuantity}
                      onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
                      className="h-10 w-full border border-[#382820]/25 bg-[#F8F4EC] px-3 text-xs"
                    />
                  </div>
                  <select
                    value={form.availability}
                    onChange={(e) => setForm({ ...form, availability: e.target.value as AvailabilityStatus })}
                    className="h-10 w-full border border-[#382820]/25 bg-[#F8F4EC] px-3 text-sm"
                  >
                    <option value="available">Available</option>
                    <option value="limited">Limited Batch</option>
                    <option value="enquiry">Enquiry Only</option>
                    <option value="sold_out">Sold Out</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Image URL (/src/assets/... or https://)"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    className="h-10 w-full border border-[#382820]/25 bg-[#F8F4EC] px-3 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Sizes (comma-separated)"
                    value={form.sizes}
                    onChange={(e) => setForm({ ...form, sizes: e.target.value })}
                    className="h-10 w-full border border-[#382820]/25 bg-[#F8F4EC] px-3 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Owner-approved ingredients (optional)"
                    value={form.ingredients}
                    onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
                    className="h-10 w-full border border-[#382820]/25 bg-[#F8F4EC] px-3 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Owner-approved allergens (optional)"
                    value={form.allergens}
                    onChange={(e) => setForm({ ...form, allergens: e.target.value })}
                    className="h-10 w-full border border-[#382820]/25 bg-[#F8F4EC] px-3 text-xs"
                  />
                  <div className="flex flex-wrap gap-4 text-xs">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                      />
                      Featured
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={form.isFreshDrop}
                        onChange={(e) => setForm({ ...form, isFreshDrop: e.target.checked })}
                      />
                      Publish in Fresh Drops
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 bg-[#382820] text-xs font-medium tracking-[0.12em] text-[#F8F4EC] uppercase"
                    >
                      <Plus className="h-4 w-4" />
                      <span>{editingId ? 'Save Changes' : 'Add Product'}</span>
                    </button>
                    {editingId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setForm(EMPTY_FORM);
                        }}
                        className="h-10 border border-[#382820]/30 px-3 text-xs uppercase"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="space-y-2.5 lg:col-span-7">
                  {products.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 border border-[#382820]/15 bg-white/75 p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <img src={p.imageUrl} alt={p.name} className="h-12 w-12 shrink-0 object-cover" />
                        <div className="min-w-0">
                          <p className="truncate font-serif text-lg text-[#382820]">{p.name}</p>
                          <p className="truncate text-xs text-[#79543D]">
                            {p.category} · {p.price !== null ? formatINR(p.price) : 'Enquire'} ·{' '}
                            {p.availability}
                            {p.isFreshDrop ? ' · Drop' : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEdit(p)}
                          aria-label={`Edit ${p.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#382820]/20 hover:bg-[#EFE5D6]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteProductFromFirestore(p.id);
                            setActionMsg('Product deleted.');
                            onProductsChanged();
                          }}
                          aria-label={`Delete ${p.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#9A3412]/25 text-[#9A3412] hover:bg-[#9A3412]/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'categories' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {ACTIVE_CATEGORIES.map((cat) => (
                  <div key={cat} className="border border-[#382820]/15 bg-white/75 p-5">
                    <h3 className="font-serif text-2xl text-[#382820]">{cat}</h3>
                    <p className="mt-1 text-xs text-[#79543D] tabular-nums">
                      {products.filter((p) => p.category === cat).length} product(s)
                    </p>
                  </div>
                ))}
              </div>
            )}

            {tab === 'orders' && (
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <p className="py-12 text-center font-serif text-xl italic text-[#79543D]">
                    No pre-order requests yet.
                  </p>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.id}
                      className="space-y-3 border border-[#382820]/15 bg-white/75 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="font-serif text-2xl text-[#382820]">
                            {order.customerName}{' '}
                            <span className="font-mono text-xs text-[#79543D]">
                              · {order.orderNumber}
                            </span>
                          </p>
                          <p className="text-sm text-[#292522]/85">{order.itemsSummary}</p>
                          <p className="text-xs text-[#79543D]">
                            Phone: {order.customerPhone} · Pickup: {order.pickupDate}{' '}
                            {order.totalAmount !== null ? `· ${formatINR(order.totalAmount)}` : ''}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleOrderPatch(order.id, { status: e.target.value as OrderStatus })
                            }
                            aria-label={`Order status for ${order.orderNumber}`}
                            className="h-9 border border-[#382820]/25 bg-[#F8F4EC] px-2.5 text-xs uppercase"
                          >
                            {Object.entries(ORDER_STATUS_LABELS).map(([k, lbl]) => (
                              <option key={k} value={k}>{lbl}</option>
                            ))}
                          </select>
                          <select
                            value={order.paymentStatus}
                            onChange={(e) =>
                              handleOrderPatch(order.id, { paymentStatus: e.target.value as PaymentStatus })
                            }
                            aria-label={`Payment status for ${order.orderNumber}`}
                            className="h-9 border border-[#382820]/25 bg-[#F8F4EC] px-2.5 text-xs uppercase"
                          >
                            <option value="pending_enquiry">Pending Enquiry</option>
                            <option value="unpaid">Unpaid</option>
                            <option value="paid">Paid</option>
                            <option value="refunded">Refunded</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleAwardLoyalty(order)}
                            className="h-9 border border-[#B77B5B] px-2.5 text-[10.5px] font-medium tracking-[0.08em] text-[#79543D] uppercase"
                          >
                            Award Points
                          </button>
                          <a
                            href={buildCustomerWhatsAppLink(
                              order.customerPhone,
                              `Hello ${order.customerName}, regarding your OneZeroFour order ${order.orderNumber} (${order.itemsSummary}):`,
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center gap-1.5 bg-[#382820] px-3 text-[11px] font-medium tracking-[0.1em] text-[#F8F4EC] uppercase"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'cakes' && (
              <div className="space-y-4">
                {cakeEnquiries.length === 0 ? (
                  <p className="py-12 text-center font-serif text-xl italic text-[#79543D]">
                    No custom cake builder requests yet.
                  </p>
                ) : (
                  cakeEnquiries.map((c) => (
                    <div key={c.id} className="border border-[#382820]/15 bg-white/75 p-5">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <p className="font-serif text-2xl text-[#382820]">
                            {c.customerName} <span className="font-sans text-xs text-[#79543D]">· {c.customerPhone}</span>
                          </p>
                          <p className="text-sm font-medium text-[#382820]">
                            {c.cakeType} — {c.flavour} ({c.size}, {c.layers})
                          </p>
                          <p className="text-xs text-[#79543D]">
                            Frosting: {c.frosting} · Chocolate: {c.chocolatePreference} · Decor: {c.decorationStyle}
                          </p>
                          {c.customMessage && <p className="text-xs">Inscription: “{c.customMessage}”</p>}
                          {c.referenceImageNote && <p className="text-xs italic text-[#79543D]">{c.referenceImageNote}</p>}
                          {c.specialInstructions && <p className="text-xs italic">Notes: {c.specialInstructions}</p>}
                        </div>
                        <div className="flex gap-2">
                          <select
                            value={c.status}
                            onChange={async (e) => {
                              const next = e.target.value as CakeEnquiryStatus;
                              await updateCakeEnquiryStatus(c.id, next);
                              setCakeEnquiries((prev) => prev.map((x) => (x.id === c.id ? { ...x, status: next } : x)));
                            }}
                            aria-label={`Custom cake status for ${c.customerName}`}
                            className="h-9 border border-[#382820]/25 bg-[#F8F4EC] px-2.5 text-xs uppercase"
                          >
                            <option value="pending">Pending</option>
                            <option value="reviewing">Reviewing</option>
                            <option value="quoted">Quoted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="closed">Closed</option>
                          </select>
                          <a
                            href={buildCustomerWhatsAppLink(
                              c.customerPhone,
                              `Hello ${c.customerName}, thank you for your custom cake request (${c.cakeType}, ${c.size}) with OneZeroFour!`,
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center gap-1.5 bg-[#382820] px-3 text-[11px] uppercase text-[#F8F4EC]"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Reply
                          </a>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'enquiries' && (
              <div className="space-y-4">
                {enquiries.length === 0 ? (
                  <p className="py-12 text-center font-serif text-xl italic text-[#79543D]">
                    No general enquiries yet.
                  </p>
                ) : (
                  enquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="flex flex-wrap items-center justify-between gap-4 border border-[#382820]/15 bg-white/75 p-5"
                    >
                      <div>
                        <p className="font-serif text-2xl text-[#382820]">
                          {enq.customerName} <span className="font-sans text-xs text-[#79543D]">· {enq.customerPhone}</span>
                        </p>
                        <p className="text-sm text-[#292522]/85">{enq.message}</p>
                      </div>
                      <div className="flex gap-2">
                        <select
                          value={enq.status}
                          onChange={async (e) => {
                            const next = e.target.value as EnquiryStatus;
                            await updateEnquiryStatusInFirestore(enq.id, next);
                            setEnquiries((prev) => prev.map((x) => (x.id === enq.id ? { ...x, status: next } : x)));
                          }}
                          aria-label={`Enquiry status for ${enq.customerName}`}
                          className="h-9 border border-[#382820]/25 bg-[#F8F4EC] px-2.5 text-xs uppercase"
                        >
                          <option value="pending">Pending</option>
                          <option value="contacted">Contacted</option>
                          <option value="closed">Closed</option>
                        </select>
                        <a
                          href={buildCustomerWhatsAppLink(enq.customerPhone, `Hello ${enq.customerName}, regarding your OneZeroFour enquiry:`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center gap-1.5 bg-[#382820] px-3 text-[11px] uppercase text-[#F8F4EC]"
                        >
                          Reply
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'customers' && (
              <div className="space-y-3">
                {customers.length === 0 ? (
                  <p className="py-12 text-center font-serif text-xl italic text-[#79543D]">
                    Customer directory populates automatically as orders and enquiries arrive.
                  </p>
                ) : (
                  customers.map((cust) => (
                    <div key={cust.phone + cust.name} className="flex items-center justify-between border border-[#382820]/15 bg-white/75 p-4">
                      <div>
                        <p className="font-serif text-xl text-[#382820]">{cust.name}</p>
                        <p className="text-xs text-[#79543D]">{cust.phone}</p>
                      </div>
                      <p className="text-xs text-[#382820] tabular-nums">
                        {cust.orders} order(s) · {cust.enquiries} enquiry(ies)
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'inventory' && (
              <div className="space-y-6">
                <div className="space-y-2.5">
                  {products.map((p) => (
                    <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 border border-[#382820]/15 bg-white/75 p-3.5">
                      <div>
                        <p className="font-serif text-lg text-[#382820]">{p.name}</p>
                        <p className="text-xs text-[#79543D]">
                          Stock: {p.stockQuantity ?? 'Unset'} · Status: {p.availability}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleStockUpdate(p, -1, 'Manual decrement')}
                          className="h-8 border border-[#382820]/25 px-3 text-xs"
                        >
                          -1
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStockUpdate(p, 5, 'Restock batch')}
                          className="h-8 bg-[#382820] px-3 text-xs text-[#F8F4EC]"
                        >
                          +5
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {invLogs.length > 0 && (
                  <div>
                    <h3 className="mb-2 font-serif text-2xl text-[#382820]">Recent Inventory Logs</h3>
                    <ul className="space-y-1.5 text-xs text-[#79543D]">
                      {invLogs.map((l) => (
                        <li key={l.id}>
                          {l.productName}: {l.quantityChange > 0 ? `+${l.quantityChange}` : l.quantityChange} ({l.reason})
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {tab === 'reviews' && (
              <div className="space-y-3">
                {reviews.length === 0 ? (
                  <p className="py-12 text-center font-serif text-xl italic text-[#79543D]">
                    No submitted reviews awaiting moderation.
                  </p>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev.id} className="flex flex-wrap items-center justify-between gap-4 border border-[#382820]/15 bg-white/75 p-4">
                      <div>
                        <p className="font-serif text-xl text-[#382820]">{rev.customerName} · {rev.rating}/5</p>
                        <p className="text-sm text-[#292522]/85">“{rev.reviewText}”</p>
                      </div>
                      <select
                        value={rev.approvalStatus}
                        onChange={async (e) => {
                          const next = e.target.value as ReviewApprovalStatus;
                          await updateReviewApproval(rev.id, next);
                          setReviews((prev) => prev.map((r) => (r.id === rev.id ? { ...r, approvalStatus: next } : r)));
                        }}
                        aria-label={`Moderation status for ${rev.customerName}`}
                        className="h-9 border border-[#382820]/25 bg-[#F8F4EC] px-2.5 text-xs uppercase"
                      >
                        <option value="pending">Pending</option>
                        <option value="approved">Approved (Public)</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'promotions' && (
              <div className="space-y-6">
                <form onSubmit={handleAddPromo} className="flex flex-wrap gap-3 border border-[#382820]/15 bg-white/75 p-5">
                  <input
                    type="text"
                    placeholder="Promotion title"
                    value={promoTitle}
                    onChange={(e) => setPromoTitle(e.target.value)}
                    className="h-10 flex-1 border border-[#382820]/25 bg-[#F8F4EC] px-3 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Short description"
                    value={promoDesc}
                    onChange={(e) => setPromoDesc(e.target.value)}
                    className="h-10 flex-1 border border-[#382820]/25 bg-[#F8F4EC] px-3 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    max={90}
                    value={promoValue}
                    onChange={(e) => setPromoValue(e.target.value)}
                    className="h-10 w-24 border border-[#382820]/25 bg-[#F8F4EC] px-3 text-sm"
                  />
                  <button type="submit" className="h-10 bg-[#382820] px-5 text-xs uppercase text-[#F8F4EC]">
                    Create
                  </button>
                </form>
                <div className="space-y-2.5">
                  {promotions.map((pr) => (
                    <div key={pr.id} className="flex items-center justify-between border border-[#382820]/15 bg-white/75 p-4">
                      <div>
                        <p className="font-serif text-xl text-[#382820]">{pr.title}</p>
                        <p className="text-xs text-[#79543D]">{pr.description} · {pr.discountValue}%</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deletePromotion(pr.id);
                          setPromotions((prev) => prev.filter((x) => x.id !== pr.id));
                        }}
                        className="text-xs text-[#9A3412] uppercase"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'loyalty' && (
              <div className="max-w-lg space-y-4 border border-[#382820]/15 bg-white/75 p-6">
                <h3 className="font-serif text-2xl text-[#382820]">Loyalty Programme Rules</h3>
                <p className="text-xs leading-relaxed text-[#79543D]">
                  Points are awarded ONLY once by admin action on completed and paid orders—never
                  for cancelled or unconfirmed enquiries.
                </p>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={localSettings.loyaltyEnabled}
                    onChange={(e) => setLocalSettings({ ...localSettings, loyaltyEnabled: e.target.checked })}
                  />
                  Enable Loyalty Programme
                </label>
                <label className="block text-xs">
                  Points per ₹100 (paid & completed order)
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={localSettings.pointsPerHundredInr}
                    onChange={(e) =>
                      setLocalSettings({ ...localSettings, pointsPerHundredInr: Number(e.target.value) || 1 })
                    }
                    className="mt-1 h-10 w-32 block border border-[#382820]/25 bg-[#F8F4EC] px-3 text-sm"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="h-10 bg-[#382820] px-6 text-xs uppercase text-[#F8F4EC]"
                >
                  Save Loyalty Rules
                </button>
              </div>
            )}

            {tab === 'analytics' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: 'Enquiries (Unconfirmed)', value: analytics.newEnquiries + enquiries.length + cakeEnquiries.length - analytics.newEnquiries },
                    { label: 'Confirmed Orders', value: analytics.confirmedOrders },
                    { label: 'Completed Orders', value: analytics.completedOrders },
                    { label: 'Actual Paid Revenue', value: formatINR(analytics.paidRevenue) },
                    { label: 'Paid Orders', value: analytics.paidOrders },
                    { label: 'Repeat Customers', value: analytics.repeatCustomers },
                    { label: 'Low Stock Alerts', value: analytics.lowStockCount },
                    { label: 'Active Products', value: products.length },
                  ].map((item) => (
                    <div key={item.label} className="border border-[#382820]/15 bg-white/75 p-5">
                      <p className="text-[11px] tracking-[0.14em] text-[#79543D] uppercase">{item.label}</p>
                      <p className="mt-2 font-serif text-4xl text-[#382820] tabular-nums">{item.value}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs italic text-[#79543D]">
                  Revenue strictly counts orders marked both Paid and recorded with a numeric total—unconfirmed enquiries are excluded.
                </p>
              </div>
            )}

            {tab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="max-w-lg space-y-4 border border-[#382820]/15 bg-white/75 p-6">
                <h3 className="font-serif text-2xl text-[#382820]">Storefront & Fresh Drops</h3>
                <label className="block text-xs">
                  Fresh Drops Heading
                  <input
                    type="text"
                    value={localSettings.freshDropsTitle}
                    onChange={(e) => setLocalSettings({ ...localSettings, freshDropsTitle: e.target.value })}
                    className="mt-1 h-10 w-full border border-[#382820]/25 bg-[#F8F4EC] px-3 text-sm"
                  />
                </label>
                <label className="block text-xs">
                  Fresh Drops Description
                  <textarea
                    rows={3}
                    value={localSettings.freshDropsNote}
                    onChange={(e) => setLocalSettings({ ...localSettings, freshDropsNote: e.target.value })}
                    className="mt-1 w-full border border-[#382820]/25 bg-[#F8F4EC] p-3 text-sm"
                  />
                </label>
                <button type="submit" className="h-10 bg-[#382820] px-6 text-xs uppercase text-[#F8F4EC]">
                  Save Settings
                </button>
              </form>
            )}
          </main>
        </div>
      )}
    </div>
  );
}
