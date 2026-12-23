import { motion } from 'framer-motion';
import { BRAND } from '../data/bakery';
import { EditorialImage } from './EditorialImage';

export function OurStory() {
  return (
    <section
      id="our-story"
      className="bg-[#F8F4EC] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial prose */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#79543D] uppercase">
              04 · Our Story
            </p>
            <h2 className="mt-4 font-serif text-[clamp(2.25rem,4vw,3.6rem)] leading-[1.08] font-normal text-[#382820]">
              A Little More Than Just Bread.
            </h2>

            <div className="mt-8 space-y-5 text-[15.5px] leading-[1.82] text-[#292522]/88 first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-5xl first-letter:leading-[0.9] first-letter:font-medium first-letter:text-[#382820]">
              <p>
                OneZeroFour is an independent artisanal bakery in Pondicherry dedicated to the quiet
                pleasure of naturally leavened bread and thoughtfully made pastries. Every bake is
                approached slowly—guided by fermentation, texture, and the unmistakable warmth of
                fresh crust cooling on timber shelves.
              </p>
              <p>
                Whether it is a crusty country sourdough shared over breakfast, olive oil focaccia
                torn apart at dinner, or a flaky butter croissant enjoyed alongside morning coffee,
                our purpose remains simple: bake honestly, bake in small batches, and honour the
                craft behind every loaf.
              </p>
            </div>

            <div className="mt-10 flex items-center gap-5 border-t border-[#382820]/15 pt-7">
              <img
                src={BRAND.logoSrc}
                alt="OneZeroFour 104 emblem"
                className="h-14 w-14 shrink-0 object-contain mix-blend-multiply"
              />
              <div>
                <p className="font-serif text-xl text-[#382820]">OneZeroFour · 104</p>
                <p className="text-[13px] text-[#79543D]">
                  Independent small-batch baking · Pondicherry, India
                </p>
              </div>
            </div>
          </motion.div>

          {/* Editorial photography pair */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 gap-6 sm:grid-cols-12 lg:col-span-6"
          >
            <EditorialImage
              src="/src/assets/images/starter_fermentation_craft_1798000012129.jpg"
              alt="Wild sourdough starter, rattan banneton, scoring lame, and flour bowl"
              containerClassName="aspect-[4/3] sm:col-span-12"
              className="transition-transform duration-700 hover:scale-[1.03]"
            />
            <div className="border-t border-[#382820]/15 pt-5 sm:col-span-6">
              <p className="text-[11px] font-medium tracking-[0.18em] text-[#79543D] uppercase">
                Ingredients
              </p>
              <p className="mt-2 text-[14px] leading-relaxed text-[#292522]/82">
                Simple, thoughtfully sourced pantry staples allowed to speak through fermentation
                and heat.
              </p>
            </div>
            <div className="border-t border-[#382820]/15 pt-5 sm:col-span-6">
              <p className="text-[11px] font-medium tracking-[0.18em] text-[#79543D] uppercase">
                Small Batches
              </p>
              <p className="mt-2 text-[14px] leading-relaxed text-[#292522]/82">
                Limited bake schedules keep every loaf fresh, balanced, and deeply flavourful.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
