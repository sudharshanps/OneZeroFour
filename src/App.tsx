import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { Check } from 'lucide-react';
import { auth } from './firebase';
import { BakeryProduct, DEFAULT_PRODUCTS, ProductCategory } from './data/bakery';
import {
  DEFAULT_STOREFRONT_SETTINGS,
  fetchProductsFromFirestore,
  fetchStorefrontSettings,
  StorefrontSettings,
} from './lib/firestoreService';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AnnouncementStrip } from './components/AnnouncementStrip';
import { Philosophy } from './components/Philosophy';
import { ChocolateAtelier } from './components/ChocolateAtelier';
import { CreamDivider } from './components/CreamDivider';
import { FreshBakeDrops } from './components/FreshBakeDrops';
import { SignatureCollection } from './components/SignatureCollection';
import { ArtOfBaking } from './components/ArtOfBaking';
import { OurStory } from './components/OurStory';
import { CustomCakeBuilder } from './components/CustomCakeBuilder';
import { PreOrderSection } from './components/PreOrderSection';
import { ReviewsSection } from './components/ReviewsSection';
import { InstagramSection } from './components/InstagramSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { CustomerAccountDrawer } from './components/CustomerAccountDrawer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { AdminDashboard } from './components/AdminDashboard';

const CART_STORAGE_KEY = 'onezerofour_cart_v1';
const FAVOURITES_STORAGE_KEY = 'onezerofour_favourites_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialFavourites(): string[] {
  try {
    const raw = localStorage.getItem(FAVOURITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [products, setProducts] = useState<BakeryProduct[]>(DEFAULT_PRODUCTS);
  const [settings, setSettings] = useState<StorefrontSettings>(DEFAULT_STOREFRONT_SETTINGS);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('All');
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [favourites, setFavourites] = useState<string[]>(loadInitialFavourites);
  const [cartOpen, setCartOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    const data = await fetchProductsFromFirestore();
    setProducts(data);
  }, []);

  useEffect(() => {
    loadProducts();
    fetchStorefrontSettings().then(setSettings);
  }, [loadProducts]);

  useEffect(() => {
    return onAuthStateChanged(auth, (current) => setUser(current));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(favourites));
    } catch {
      // Ignore quota errors
    }
  }, [favourites]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2600);
  }, []);

  const handleToggleFavourite = useCallback(
    (productId: string) => {
      setFavourites((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from favourites' : 'Saved to favourites');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast],
  );

  const handleAddToCart = useCallback(
    (product: BakeryProduct, qty: number, size?: string, notes?: string) => {
      if (product.availability === 'sold_out') {
        showToast(`${product.name} is currently sold out`);
        return;
      }
      const cleanSize = size || '';
      const cleanNotes = (notes || '').trim();
      const key = `${product.id}__${cleanSize}__${cleanNotes}`;

      setCartItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: Math.min(20, i.quantity + qty) } : i,
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            imageUrl: product.imageUrl,
            price: product.price,
            size: cleanSize || undefined,
            notes: cleanNotes || undefined,
            quantity: qty,
          },
        ];
      });
      showToast(`Added ${product.name} to cart`);
    },
    [showToast],
  );

  const handleUpdateQty = useCallback((key: string, nextQty: number) => {
    setCartItems((prev) =>
      nextQty <= 0
        ? prev.filter((i) => i.key !== key)
        : prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(20, nextQty) } : i)),
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCartItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F8F4EC] text-[#292522]">
        {!preloaderDone && <Preloader onComplete={() => setPreloaderDone(true)} />}

        <Navbar
          cartCount={cartCount}
          favouritesCount={favourites.length}
          onOpenCart={() => setCartOpen(true)}
          onOpenAccount={() => setAccountOpen(true)}
          onOpenAdmin={() => setAdminOpen(true)}
        />

        <main>
          <Hero />
          <AnnouncementStrip />
          <Philosophy />
          <CreamDivider topColor="#F8F4EC" bottomColor="#382820" />
          <ChocolateAtelier onSelectCategory={(cat) => setActiveCategory(cat)} />
          <CreamDivider topColor="#382820" bottomColor="#EFE5D6" flip />
          <FreshBakeDrops
            products={products}
            settings={settings}
            onAddToCart={handleAddToCart}
          />
          <CreamDivider topColor="#EFE5D6" bottomColor="#F8F4EC" />
          <SignatureCollection
            products={products}
            activeCategory={activeCategory}
            favourites={favourites}
            onCategoryChange={setActiveCategory}
            onToggleFavourite={handleToggleFavourite}
            onAddToCart={handleAddToCart}
          />
          <CreamDivider topColor="#F8F4EC" bottomColor="#EFE5D6" />
          <ArtOfBaking />
          <CreamDivider topColor="#EFE5D6" bottomColor="#F8F4EC" flip />
          <OurStory />
          <CustomCakeBuilder user={user} />
          <CreamDivider topColor="#F8F4EC" bottomColor="#EFE5D6" />
          <PreOrderSection />
          <CreamDivider topColor="#EFE5D6" bottomColor="#F8F4EC" flip />
          <ReviewsSection user={user} />
          <InstagramSection />
          <CreamDivider topColor="#F8F4EC" bottomColor="#EFE5D6" />
          <ContactSection />
        </main>

        <Footer onOpenAdmin={() => setAdminOpen(true)} />

        <FloatingWhatsApp />

        <CartDrawer
          open={cartOpen}
          user={user}
          items={cartItems}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
        />

        <CustomerAccountDrawer
          open={accountOpen}
          user={user}
          products={products}
          favourites={favourites}
          settings={settings}
          onClose={() => setAccountOpen(false)}
          onToggleFavourite={handleToggleFavourite}
          onAddToCart={handleAddToCart}
        />

        <AdminDashboard
          open={adminOpen}
          user={user}
          products={products}
          settings={settings}
          onClose={() => setAdminOpen(false)}
          onProductsChanged={loadProducts}
          onSettingsChanged={setSettings}
        />

        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.25 }}
              className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 bg-[#382820] px-5 py-3 text-[13px] whitespace-nowrap text-[#F8F4EC] shadow-lg sm:bottom-6 sm:left-6 sm:translate-x-0"
              role="status"
              aria-live="polite"
            >
              <Check className="h-4 w-4 stroke-[1.75] text-[#B77B5B]" aria-hidden="true" />
              <span>{toast}</span>
              <button
                type="button"
                onClick={() => {
                  setToast(null);
                  setCartOpen(true);
                }}
                className="ml-2 border-b border-[#EFE5D6]/60 text-[11px] tracking-[0.12em] text-[#EFE5D6] uppercase hover:border-[#F8F4EC]"
              >
                Open Cart
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
