import { motion } from 'framer-motion';
import { BAKING_STEPS } from '../data/bakery';
import { EditorialImage } from './EditorialImage';

export function ArtOfBaking() {
  const [step1, step2, step3, step4, step5] = BAKING_STEPS;

  return (
    <section
      id="the-bakery"
      className="bg-[#EFE5D6] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-[#382820]/15 pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#79543D] uppercase">
              03 · The Bakery
            </p>
            <h2 className="mt-4 font-serif text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-normal text-[#382820]">
              The Art of Baking.
            </h2>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-[#292522]/80">
            Five unhurried stages guide every bake—from feeding wild starter to pulling golden crust
            from the oven.
          </p>
        </div>

        {/* Row 1: 3-column asymmetric editorial spread */}
        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-12">
          <motion.figure
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col md:col-span-5"
          >
            <EditorialImage
              src={step1.image}
              alt={step1.imageAlt}
              containerClassName="aspect-[4/3] w-full"
              className="transition-transform duration-700 hover:scale-[1.03]"
            />
            <figcaption className="mt-4 flex flex-col gap-1 border-t border-[#382820]/12 pt-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-2xl font-medium text-[#382820]">
                  {step1.number}. {step1.title}
                </h3>
                <span className="font-serif text-xs italic text-[#79543D]">{step1.figure}</span>
              </div>
              <p className="text-[14px] leading-relaxed text-[#292522]/78">{step1.caption}</p>
            </figcaption>
          </motion.figure>

          <motion.figure
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col md:col-span-3"
          >
            <EditorialImage
              src={step2.image}
              alt={step2.imageAlt}
              containerClassName="aspect-[3/4] w-full"
              className="transition-transform duration-700 hover:scale-[1.03]"
            />
            <figcaption className="mt-4 flex flex-col gap-1 border-t border-[#382820]/12 pt-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-2xl font-medium text-[#382820]">
                  {step2.number}. {step2.title}
                </h3>
                <span className="font-serif text-xs italic text-[#79543D]">{step2.figure}</span>
              </div>
              <p className="text-[14px] leading-relaxed text-[#292522]/78">{step2.caption}</p>
            </figcaption>
          </motion.figure>

          <motion.figure
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col md:col-span-4"
          >
            <EditorialImage
              src={step3.image}
              alt={step3.imageAlt}
              containerClassName="aspect-square w-full"
              className="transition-transform duration-700 hover:scale-[1.03]"
            />
            <figcaption className="mt-4 flex flex-col gap-1 border-t border-[#382820]/12 pt-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-2xl font-medium text-[#382820]">
                  {step3.number}. {step3.title}
                </h3>
                <span className="font-serif text-xs italic text-[#79543D]">{step3.figure}</span>
              </div>
              <p className="text-[14px] leading-relaxed text-[#292522]/78">{step3.caption}</p>
            </figcaption>
          </motion.figure>
        </div>

        {/* Row 2: 2-column panoramic balance */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-12">
          <motion.figure
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col md:col-span-7"
          >
            <EditorialImage
              src={step4.image}
              alt={step4.imageAlt}
              containerClassName="aspect-[16/10] w-full"
              className="transition-transform duration-700 hover:scale-[1.03]"
            />
            <figcaption className="mt-4 flex flex-col gap-1 border-t border-[#382820]/12 pt-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-2xl font-medium text-[#382820]">
                  {step4.number}. {step4.title}
                </h3>
                <span className="font-serif text-xs italic text-[#79543D]">{step4.figure}</span>
              </div>
              <p className="text-[14px] leading-relaxed text-[#292522]/78">{step4.caption}</p>
            </figcaption>
          </motion.figure>

          <motion.figure
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col md:col-span-5"
          >
            <EditorialImage
              src={step5.image}
              alt={step5.imageAlt}
              containerClassName="aspect-[4/5] w-full md:aspect-[4/3] md:flex-1"
              className="object-[50%_38%] transition-transform duration-700 hover:scale-[1.03]"
            />
            <figcaption className="mt-4 flex flex-col gap-1 border-t border-[#382820]/12 pt-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-2xl font-medium text-[#382820]">
                  {step5.number}. {step5.title}
                </h3>
                <span className="font-serif text-xs italic text-[#79543D]">{step5.figure}</span>
              </div>
              <p className="text-[14px] leading-relaxed text-[#292522]/78">{step5.caption}</p>
            </figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  );
}
