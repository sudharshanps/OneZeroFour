import { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { EditorialImage } from './EditorialImage';
import { TiltCard } from './TiltCard';

const Ganache3DVisual = lazy(() =>
  import('./three/Ganache3DVisual').then((m) => ({ default: m.Ganache3DVisual })),
);

interface ChocolateAtelierProps {
  onSelectCategory: (cat: 'Cakes' | 'Chocolate Desserts' | 'Viennoiserie') => void;
}

export function ChocolateAtelier({ onSelectCategory }: ChocolateAtelierProps) {
  return (
    <section
      id="chocolate-atelier"
      className="bg-[#382820] py-24 text-[#F8F4EC] lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Narrative & collection jump */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#B77B5B] uppercase">
              Chocolate & Cream Atelier
            </p>
            <h2 className="mt-4 font-serif text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-normal text-[#F8F4EC]">
              Velvet Cocoa. Silky Cream.
            </h2>
            <p className="mt-6 text-[15.5px] leading-[1.82] text-[#EFE5D6]/85">
              Beyond naturally leavened sourdough, OneZeroFour crafts rich dark chocolate truffle
              cakes, hand-poured ganache drips, fudgy brownies, sea-salt chocolate tarts, and
              flaky laminated viennoiserie—balancing deep bittersweet cocoa with soft vanilla cream.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#menu"
                onClick={() => onSelectCategory('Chocolate Desserts')}
                className="inline-flex h-11 shrink-0 items-center gap-2 bg-[#F8F4EC] px-6 text-[12px] font-medium tracking-[0.14em] text-[#382820] uppercase transition-colors hover:bg-[#EFE5D6]"
              >
                <span>Explore Chocolate</span>
                <ArrowRight className="h-3.5 w-3.5 stroke-[1.6]" />
              </a>
              <a
                href="#menu"
                onClick={() => onSelectCategory('Cakes')}
                className="inline-flex h-11 shrink-0 items-center gap-2 border border-[#EFE5D6]/45 px-6 text-[12px] font-medium tracking-[0.14em] text-[#F8F4EC] uppercase transition-colors hover:border-[#F8F4EC]"
              >
                <span>Explore Cakes</span>
              </a>
            </div>
          </motion.div>

          {/* Center: Interactive 3D rotating chocolate ganache drip cake */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="h-[320px] w-full sm:h-[380px] lg:col-span-4"
          >
            <Suspense fallback={null}>
              <Ganache3DVisual />
            </Suspense>
          </motion.div>

          {/* Right: Editorial ganache photography */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 gap-5 lg:col-span-3"
          >
            <TiltCard maxTilt={6}>
              <EditorialImage
                src="/src/assets/images/ganache_cream_editorial_1798004228477.jpg"
                alt="Melted dark chocolate ganache over whipped vanilla cream swirls"
                containerClassName="aspect-[4/3] w-full"
              />
            </TiltCard>
            <p className="font-serif text-sm italic leading-relaxed text-[#EFE5D6]/75">
              Dark chocolate ganache draped over silky whipped vanilla cream—made to order in small
              batches.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
