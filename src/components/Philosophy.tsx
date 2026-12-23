import { motion } from 'framer-motion';
import { EditorialImage } from './EditorialImage';

const PHILOSOPHY_DETAILS = [
  { term: 'Leavening', detail: 'Wild sourdough starter, never rushed' },
  { term: 'Method', detail: 'Slow fermentation & hand shaping' },
  { term: 'Rhythm', detail: 'Small-batch baking in Pondicherry' },
];

export function Philosophy() {
  return (
    <section
      id="philosophy"
      className="bg-[#F8F4EC] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left editorial photography column */}
          <motion.figure
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:col-span-5"
          >
            <EditorialImage
              src="/src/assets/images/artisan_shaping_hands_1798000009799.jpg"
              alt="Artisan baker's flour-dusted hands gently shaping naturally leavened sourdough dough"
              containerClassName="aspect-[3/4] w-full lg:flex-1"
              className="object-center transition-transform duration-700 hover:scale-[1.03]"
            />
            <figcaption className="mt-3 font-serif text-sm italic text-[#79543D]">
              Fig. 01 — Patient hand-shaping preserves the delicate air built during slow fermentation.
            </figcaption>
          </motion.figure>

          {/* Right editorial prose column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-7 lg:py-4"
          >
            <div>
              <p className="text-[11px] font-medium tracking-[0.22em] text-[#79543D] uppercase">
                01 · Our Philosophy
              </p>
              <h2 className="mt-4 font-serif text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-normal text-[#382820]">
                Made Slowly. Enjoyed Fully.
              </h2>

              <div className="mt-8 max-w-xl space-y-5 text-[15.5px] leading-[1.8] text-[#292522]/88">
                <p>
                  At OneZeroFour, bread begins long before the oven is warmed. Each bake starts with
                  a living sourdough culture, carefully selected ingredients, and the quiet discipline
                  of giving dough all the time it asks for.
                </p>
                <p>
                  Rather than taking shortcuts, we let natural fermentation build flavor, aroma,
                  digestibility, and crumb structure hour by hour. Working in small batches allows
                  every loaf, baguette, focaccia, and laminated pastry to be shaped with attention
                  and baked to an honest golden crust.
                </p>
              </div>

              <blockquote className="mt-10 max-w-xl border-y border-[#382820]/15 py-6 font-serif text-2xl italic leading-[1.4] text-[#382820]">
                “Flour, water, salt, and patience—everything worth sharing at the table begins with
                unhurried hands.”
              </blockquote>
            </div>

            <dl className="mt-10 grid grid-cols-1 gap-6 border-t border-[#382820]/15 pt-8 sm:grid-cols-3">
              {PHILOSOPHY_DETAILS.map((item) => (
                <div key={item.term}>
                  <dt className="text-[11px] font-medium tracking-[0.18em] text-[#79543D] uppercase">
                    {item.term}
                  </dt>
                  <dd className="mt-2 font-serif text-[18px] leading-snug text-[#382820]">
                    {item.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
