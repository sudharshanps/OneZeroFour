import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  AVAILABILITY_LABELS,
  AvailabilityStatus,
  BakeryProduct,
  buildProductWhatsAppMessage,
  buildWhatsAppLink,
  formatINR,
  PRODUCT_CATEGORIES,
  ProductCategory,
} from '../data/bakery';
import { EditorialImage } from './EditorialImage';
import { TiltCard } from './TiltCard';

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'name';

interface SignatureCollectionProps {
  products: BakeryProduct[];
  activeCategory: ProductCategory;
  favourites: string[];
  onCategoryChange: (cat: ProductCategory) => void;
  onToggleFavourite: (productId: string) => void;
  onAddToCart: (product: BakeryProduct, qty: number, size?: string, notes?: string) => void;
}

export function SignatureCollection({
  products,
  activeCategory,
  favourites,
  onCategoryChange,
  onToggleFavourite,
  onAddToCart,
}: SignatureCollectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | AvailabilityStatus>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [selectedProduct, setSelectedProduct] = useState<BakeryProduct | null>(null);
  const [modalQty, setModalQty] = useState(1);
  const [modalSize, setModalSize] = useState<string | undefined>(undefined);
  const [modalDate, setModalDate] = useState('');
  const [modalNotes, setModalNotes] = useState('');

  const todayIso = useMemo(() => {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
    return local.toISOString().split('T')[0];
  }, []);

  const openModal = (product: BakeryProduct) => {
    setSelectedProduct(product);
    setModalQty(1);
    setModalSize(product.sizes[0]);
    setModalDate('');
    setModalNotes('');
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matches = products.filter((p) => {
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      if (onlyFeatured && !p.featured) return false;
      if (availabilityFilter !== 'all' && p.availability !== availabilityFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });

    const sorted = [...matches];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => (a.price ?? Number.POSITIVE_INFINITY) - (b.price ?? Number.POSITIVE_INFINITY));
    } else if (sortBy === 'price_desc') {
      sorted.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a.sortOrder - b.sortOrder);
    }
    return sorted;
  }, [products, activeCategory, onlyFeatured, availabilityFilter, sortBy, searchQuery]);

  const resetFilters = () => {
    setSearchQuery('');
    setOnlyFeatured(false);
    setAvailabilityFilter('all');
    setSortBy('featured');
    onCategoryChange('All');
  };

  return (
    <section id="menu" className="bg-[#F8F4EC] py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-8 border-b border-[#382820]/15 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#79543D] uppercase">
              02 · Interactive Catalogue
            </p>
            <h2 className="mt-4 font-serif text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-normal text-[#382820]">
              From Our Oven to Your Table.
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#292522]/80">
              Browse 10 curated bakery categories. Unpriced catalogue entries are demo listings and
              display <span className="font-serif italic text-[#79543D]">Enquire for price</span>{' '}
              until configured by the owner.
            </p>
          </div>

          {/* Search, Availability, Sort, Featured */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 stroke-[1.5] text-[#79543D]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search bakes..."
                aria-label="Search bakery catalogue"
                className="h-11 w-52 border border-[#382820]/22 bg-[#F8F4EC] pr-3 pl-10 text-[13px] text-[#292522] placeholder:text-[#79543D]/60 focus:border-[#382820] focus:outline-none sm:w-56"
              />
            </div>

            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value as 'all' | AvailabilityStatus)}
              aria-label="Filter by availability"
              className="h-11 border border-[#382820]/22 bg-[#F8F4EC] px-3 text-[12px] text-[#382820] focus:border-[#382820] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="available">Available</option>
              <option value="limited">Limited Batch</option>
              <option value="enquiry">Enquiry Only</option>
              <option value="sold_out">Sold Out</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="h-11 border border-[#382820]/22 bg-[#F8F4EC] px-3 text-[12px] text-[#382820] focus:border-[#382820] focus:outline-none"
            >
              <option value="featured">Featured Order</option>
              <option value="name">Name (A–Z)</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            <button
              type="button"
              onClick={() => setOnlyFeatured((prev) => !prev)}
              aria-pressed={onlyFeatured}
              className={`h-11 shrink-0 whitespace-nowrap border px-4 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors ${
                onlyFeatured
                  ? 'border-[#382820] bg-[#382820] text-[#F8F4EC]'
                  : 'border-[#382820]/22 text-[#382820] hover:border-[#382820]'
              }`}
            >
              Featured
            </button>
          </div>
        </div>

        {/* 10 Category Filter Tabs (scrollable nicely on mobile) */}
        <div
          className="mt-8 flex items-center gap-1.5 overflow-x-auto border-b border-[#382820]/12 pb-5"
          role="tablist"
          aria-label="Product categories"
        >
          {PRODUCT_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(category)}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2 text-[11.5px] font-medium tracking-[0.07em] uppercase transition-colors ${
                  active
                    ? 'bg-[#382820] text-[#F8F4EC]'
                    : 'text-[#79543D] hover:bg-[#EFE5D6] hover:text-[#382820]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-serif text-3xl text-[#382820]">No bakes matched your filters.</p>
            <p className="mt-2 text-[14px] text-[#79543D]">
              Try adjusting your search query, category, or availability filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 h-11 bg-[#382820] px-6 text-[11px] font-medium tracking-[0.14em] text-[#F8F4EC] uppercase"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="mt-10 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => {
                const isFav = favourites.includes(product.id);
                const soldOut = product.availability === 'sold_out';
                return (
                  <motion.article
                    layout
                    key={product.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="group flex flex-col"
                  >
                    <div className="relative">
                      <TiltCard maxTilt={5}>
                        <button
                          type="button"
                          onClick={() => openModal(product)}
                          className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B77B5B]"
                          aria-label={`View details for ${product.name}`}
                        >
                          <EditorialImage
                            src={product.imageUrl}
                            alt={product.imageAlt}
                            containerClassName="aspect-[4/3] w-full"
                            className="transition-transform duration-700 group-hover:scale-[1.04]"
                          />
                        </button>
                      </TiltCard>
                      <button
                        type="button"
                        onClick={() => onToggleFavourite(product.id)}
                        aria-label={isFav ? `Remove ${product.name} from favourites` : `Save ${product.name} to favourites`}
                        className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center bg-[#F8F4EC]/92 text-[#382820] shadow-sm transition-colors hover:bg-[#F8F4EC]"
                      >
                        <Heart className={`h-4 w-4 stroke-[1.6] ${isFav ? 'fill-[#B77B5B] text-[#B77B5B]' : ''}`} />
                      </button>
                    </div>

                    <div className="mt-4 flex flex-1 flex-col justify-between border-t border-[#382820]/12 pt-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[10.5px] font-medium tracking-[0.14em] uppercase">
                          <span className="text-[#B77B5B]">{product.category}</span>
                          <span className="text-[#79543D]">{AVAILABILITY_LABELS[product.availability]}</span>
                        </div>
                        <h3 className="mt-2 font-serif text-[26px] leading-tight text-[#382820]">
                          <button
                            type="button"
                            onClick={() => openModal(product)}
                            className="text-left hover:text-[#79543D]"
                          >
                            {product.name}
                          </button>
                        </h3>
                        <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-[#292522]/78">
                          {product.description}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-3 pt-3">
                        <div>
                          <span className="text-[13.5px] font-medium text-[#382820] tabular-nums">
                            {product.price !== null ? formatINR(product.price) : 'Enquire for price'}
                          </span>
                          {product.demoContent && (
                            <span className="ml-2 text-[10px] tracking-[0.1em] text-[#79543D]/70 uppercase">
                              Demo
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openModal(product)}
                            className="inline-flex h-9 items-center gap-1 border border-[#382820]/25 px-3 text-[11px] font-medium tracking-[0.1em] text-[#382820] uppercase hover:border-[#382820]"
                          >
                            <span>Details</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={soldOut}
                            onClick={() => onAddToCart(product, 1, product.sizes[0])}
                            aria-label={soldOut ? `${product.name} sold out` : `Add ${product.name} to cart`}
                            className="inline-flex h-9 w-9 items-center justify-center bg-[#382820] text-[#F8F4EC] transition-colors hover:bg-[#79543D] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProduct(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[#292522]/70 p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-label={selectedProduct.name}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative grid max-h-[90svh] w-full max-w-4xl grid-cols-1 overflow-y-auto bg-[#F8F4EC] text-[#292522] shadow-2xl md:grid-cols-12"
            >
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                aria-label="Close product details"
                className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center bg-[#F8F4EC]/92 text-[#382820] hover:bg-[#EFE5D6]"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="md:col-span-6">
                <EditorialImage
                  src={selectedProduct.imageUrl}
                  alt={selectedProduct.imageAlt}
                  containerClassName="h-full min-h-[260px] w-full"
                />
              </div>

              <div className="flex flex-col justify-between p-7 md:col-span-6 md:p-9">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-medium tracking-[0.16em] uppercase">
                    <span className="text-[#B77B5B]">{selectedProduct.category}</span>
                    <span className="text-[#79543D]">
                      {AVAILABILITY_LABELS[selectedProduct.availability]}
                    </span>
                  </div>

                  <h3 className="font-serif text-4xl leading-tight text-[#382820]">
                    {selectedProduct.name}
                  </h3>
                  <p className="text-lg font-medium text-[#382820] tabular-nums">
                    {selectedProduct.price !== null
                      ? formatINR(selectedProduct.price)
                      : 'Enquire for price'}
                  </p>
                  <p className="text-[14px] leading-relaxed text-[#292522]/85">
                    {selectedProduct.editorialNote || selectedProduct.description}
                  </p>

                  {selectedProduct.ingredients && (
                    <p className="border-t border-[#382820]/12 pt-3 text-[12.5px] text-[#79543D]">
                      <strong>Ingredients:</strong> {selectedProduct.ingredients}
                    </p>
                  )}
                  {selectedProduct.allergens && (
                    <p className="text-[12.5px] text-[#79543D]">
                      <strong>Allergens:</strong> {selectedProduct.allergens}
                    </p>
                  )}

                  {selectedProduct.sizes.length > 0 && (
                    <div>
                      <p className="text-[11px] font-medium tracking-[0.14em] text-[#79543D] uppercase">
                        Size / Option
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedProduct.sizes.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setModalSize(s)}
                            className={`border px-3 py-1.5 text-xs ${
                              modalSize === s
                                ? 'border-[#382820] bg-[#382820] text-[#F8F4EC]'
                                : 'border-[#382820]/25 text-[#382820]'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <span className="text-[11px] tracking-[0.14em] text-[#79543D] uppercase">
                        Quantity
                      </span>
                      <div className="mt-1.5 flex h-10 items-center justify-between border border-[#382820]/25">
                        <button
                          type="button"
                          onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                          className="inline-flex h-full w-9 items-center justify-center hover:bg-[#EFE5D6]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-sm tabular-nums">{modalQty}</span>
                        <button
                          type="button"
                          onClick={() => setModalQty((q) => Math.min(20, q + 1))}
                          className="inline-flex h-full w-9 items-center justify-center hover:bg-[#EFE5D6]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <label className="block">
                      <span className="text-[11px] tracking-[0.14em] text-[#79543D] uppercase">
                        Pickup Date
                      </span>
                      <input
                        type="date"
                        min={todayIso}
                        value={modalDate}
                        onChange={(e) => setModalDate(e.target.value)}
                        className="mt-1.5 h-10 w-full border border-[#382820]/25 bg-white/80 px-2.5 text-xs"
                      />
                    </label>
                  </div>

                  <textarea
                    rows={2}
                    placeholder="Special instructions (optional)"
                    value={modalNotes}
                    onChange={(e) => setModalNotes(e.target.value)}
                    className="w-full border border-[#382820]/25 bg-white/80 p-3 text-xs"
                  />
                </div>

                <div className="mt-6 space-y-2.5">
                  <button
                    type="button"
                    disabled={selectedProduct.availability === 'sold_out'}
                    onClick={() => {
                      onAddToCart(selectedProduct, modalQty, modalSize, modalNotes);
                      setSelectedProduct(null);
                    }}
                    className="flex h-11 w-full items-center justify-center gap-2 border border-[#382820] text-[11px] font-medium tracking-[0.14em] text-[#382820] uppercase hover:bg-[#382820] hover:text-[#F8F4EC] disabled:opacity-40"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>
                      {selectedProduct.availability === 'sold_out'
                        ? 'Currently Sold Out'
                        : 'Add to Cart'}
                    </span>
                  </button>
                  <a
                    href={buildWhatsAppLink(
                      buildProductWhatsAppMessage(
                        selectedProduct,
                        modalQty,
                        modalSize,
                        modalDate,
                        modalNotes,
                      ),
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-12 w-full items-center justify-center gap-2 bg-[#382820] text-[12px] font-medium tracking-[0.14em] text-[#F8F4EC] uppercase hover:bg-[#79543D]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Enquire on WhatsApp</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
