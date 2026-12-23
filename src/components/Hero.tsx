import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, MessageCircle } from 'lucide-react';
import { BRAND } from '../data/bakery';

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.82], [1, 0]);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative flex min-h-[94svh] w-full items-center overflow-hidden bg-[#292522]"
    >
      {/* Editorial full-bleed sourdough background with subtle parallax */}
      <motion.div
        style={{ y: imageY, scale: imageScale }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src="/src/assets/images/hero_sourdough_loaf_1798000009223.jpg"
          alt="Freshly baked naturally leavened artisan sourdough loaf in warm morning light"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#292522]/84 via-[#292522]/38 to-[#292522]/28"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#292522]/76 via-[#292522]/35 to-transparent"
          aria-hidden="true"
        />
      </motion.div>

      {/* Clean editorial hero typography over full-bleed sourdough photography */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pt-28 pb-16 lg:px-10 lg:pt-24 lg:pb-20">
        <motion.div
          style={{ y: textY, opacity: textOpacity }}
          className="max-w-3xl"
        >
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="mb-5 text-[12px] font-medium tracking-[0.22em] text-[#EFE5D6]/90 uppercase"
          >
            OneZeroFour · Pondicherry
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl font-serif text-[clamp(2.85rem,6vw,5.25rem)] leading-[1.03] font-normal tracking-[-0.015em] text-[#F8F4EC]"
          >
            Good Bread Takes Time.
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-xl space-y-2"
          >
            <p className="font-serif text-xl italic tracking-[0.01em] text-[#EFE5D6] sm:text-2xl">
              Naturally leavened. Slowly fermented. Thoughtfully made.
            </p>
            <p className="text-[15px] leading-relaxed text-[#F8F4EC]/84 sm:text-base">
              Small-batch artisan sourdough, chocolate patisserie, and viennoiserie crafted in the
              heart of Pondicherry.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#menu"
              className="inline-flex h-12 shrink-0 items-center justify-center bg-[#F8F4EC] px-7 text-[12px] font-medium tracking-[0.16em] text-[#382820] uppercase transition-colors duration-200 hover:bg-[#EFE5D6]"
            >
              Explore Our Bakery
            </a>
            <a
              href={BRAND.whatsappBaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 border border-[#F8F4EC]/65 bg-transparent px-7 text-[12px] font-medium tracking-[0.16em] text-[#F8F4EC] uppercase transition-colors duration-200 hover:border-[#F8F4EC] hover:bg-[#F8F4EC]/14"
            >
              <MessageCircle className="h-4 w-4 stroke-[1.6]" />
              <span>Order on WhatsApp</span>
            </a>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.a
        href="#philosophy"
        aria-label="Scroll to our philosophy"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.8 }}
        className="absolute right-6 bottom-7 z-10 hidden flex-col items-center gap-2 text-[#F8F4EC]/75 transition-colors hover:text-[#F8F4EC] sm:flex lg:right-10"
      >
        <span className="text-[10px] tracking-[0.24em] uppercase [writing-mode:vertical-rl]">
          Scroll
        </span>
        <motion.span
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ArrowDown className="h-4 w-4 stroke-[1.25]" />
        </motion.span>
      </motion.a>
    </section>
  );
}
