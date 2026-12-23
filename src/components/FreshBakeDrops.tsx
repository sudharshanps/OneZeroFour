import { motion } from 'framer-motion';
import { Flame, MessageCircle, ShoppingBag } from 'lucide-react';
import {
  AVAILABILITY_LABELS,
  BakeryProduct,
  buildProductWhatsAppMessage,
  buildWhatsAppLink,
  formatINR,
} from '../data/bakery';
import { StorefrontSettings } from '../lib/firestoreService';
import { EditorialImage } from './EditorialImage';
import { TiltCard } from './TiltCard';

interface FreshBakeDropsProps {
  products: BakeryProduct[];
  settings: StorefrontSettings;
  onAddToCart: (product: BakeryProduct, qty: number, size?: string) => void;
}

export function FreshBakeDrops({ products, settings, onAddToCart }: FreshBakeDropsProps) {
  const dropItems = products
    .filter((p) => p.isFreshDrop || p.category === 'Weekend Specials' || p.category === 'Seasonal Specials')
    .slice(0, 6);

  if (dropItems.length === 0) return null;

  return (
    <section id="fresh-drops" className="bg-[#EFE5D6] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-[#382820]/15 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.22em] text-[#79543D] uppercase">
              <Flame className="h-3.5 w-3.5 stroke-[1.6]" aria-hidden="true" />
              <span>Bake Schedule Drops</span>
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.8vw,3.25rem)] leading-[1.08] font-normal text-[#382820]">
              {settings.freshDropsTitle || 'Fresh From Our Oven'}
            </h2>
          </div>
          <p className="max-w-md text-[14.5px] leading-relaxed text-[#292522]/80">
            {settings.freshDropsNote}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {dropItems.map((product, idx) => {
            const soldOut = product.availability === 'sold_out';
            return (
              <motion.article
                key={product.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.05 }}
                className="flex flex-col border border-[#382820]/12 bg-[#F8F4EC] p-4"
              >
                <TiltCard maxTilt={5}>
                  <EditorialImage
                    src={product.imageUrl}
                    alt={product.imageAlt}
                    containerClassName="aspect-[4/3] w-full"
                    className="transition-transform duration-700 hover:scale-[1.03]"
                  />
                </TiltCard>

                <div className="mt-4 flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.14em] uppercase">
                      <span className="text-[#B77B5B]">{product.dropLabel || product.category}</span>
                      <span className="text-[#79543D]">{AVAILABILITY_LABELS[product.availability]}</span>
                    </div>
                    <h3 className="mt-2 font-serif text-2xl text-[#382820]">{product.name}</h3>
                    <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-[#292522]/78">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#382820]/12 pt-4">
                    <span className="text-[13px] font-medium text-[#382820] tabular-nums">
                      {product.price !== null ? formatINR(product.price) : 'Enquire for price'}
                    </span>

                    <div className="flex items-center gap-2">
                      {!soldOut && (
                        <button
                          type="button"
                          onClick={() => onAddToCart(product, 1, product.sizes[0])}
                          className="inline-flex h-9 items-center gap-1.5 border border-[#382820]/30 px-3 text-[11px] font-medium tracking-[0.1em] text-[#382820] uppercase transition-colors hover:bg-[#382820] hover:text-[#F8F4EC]"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </button>
                      )}
                      <a
                        href={buildWhatsAppLink(buildProductWhatsAppMessage(product, 1, product.sizes[0]))}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Enquire about ${product.name} on WhatsApp`}
                        className="inline-flex h-9 w-9 items-center justify-center bg-[#382820] text-[#F8F4EC] transition-colors hover:bg-[#79543D]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
