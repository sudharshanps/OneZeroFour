import { motion } from 'framer-motion';
import { ArrowUpRight, Instagram } from 'lucide-react';
import { BRAND, INSTAGRAM_GALLERY } from '../data/bakery';
import { EditorialImage } from './EditorialImage';
import { TiltCard } from './TiltCard';

export function InstagramSection() {
  return (
    <section
      id="instagram"
      className="bg-[#F8F4EC] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-[#382820]/15 pb-10 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#79543D] uppercase">
              06 · {BRAND.instagramHandle}
            </p>
            <h2 className="mt-4 font-serif text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-normal text-[#382820]">
              Fresh From Our Little Bakery.
            </h2>
          </div>

          <a
            href={BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 shrink-0 items-center gap-2 self-start whitespace-nowrap border border-[#382820] px-6 text-[12px] font-medium tracking-[0.14em] text-[#382820] uppercase transition-colors hover:bg-[#382820] hover:text-[#F8F4EC] sm:self-end"
          >
            <Instagram className="h-4 w-4 stroke-[1.5]" />
            <span>Follow OneZeroFour</span>
          </a>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {INSTAGRAM_GALLERY.map((post, idx) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
            >
              <TiltCard maxTilt={4}>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative block aspect-square overflow-hidden bg-[#EFE5D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B77B5B]"
                  aria-label={`View on Instagram: ${post.caption}`}
                >
                  <EditorialImage
                    src={post.image}
                    alt={post.alt}
                    containerClassName="h-full w-full"
                    className="transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex flex-col justify-between bg-[#292522]/0 p-5 opacity-0 transition-all duration-300 group-hover:bg-[#292522]/60 group-hover:opacity-100">
                    <div className="flex justify-end">
                      <ArrowUpRight className="h-4 w-4 stroke-[1.5] text-[#F8F4EC]" />
                    </div>
                    <p className="font-serif text-base italic leading-snug text-[#F8F4EC]">
                      {post.caption}
                    </p>
                  </div>
                </a>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
