import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Instagram, Menu, MessageCircle, ShoppingBag, User, X } from 'lucide-react';
import { BRAND } from '../data/bakery';

interface NavbarProps {
  cartCount: number;
  favouritesCount: number;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onOpenAdmin: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Fresh Drops', href: '#fresh-drops' },
  { label: 'Menu', href: '#menu' },
  { label: 'Custom Cakes', href: '#custom-cake-builder' },
  { label: 'Our Story', href: '#our-story' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({
  cartCount,
  favouritesCount,
  onOpenCart,
  onOpenAccount,
  onOpenAdmin,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const overHero = !scrolled && !mobileOpen;

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-50 h-[72px] transition-colors duration-300 ${
          overHero
            ? 'bg-gradient-to-b from-[#292522]/70 to-transparent text-[#F8F4EC]'
            : 'border-b border-[#382820]/12 bg-[#F8F4EC]/95 text-[#382820] backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-5 lg:px-10">
          {/* Brand mark & wordmark */}
          <a
            href="#home"
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B77B5B]"
            aria-label="OneZeroFour home"
          >
            <span
              className={`inline-flex h-10 w-10 items-center justify-center rounded-sm transition-colors duration-300 ${
                overHero ? 'bg-[#F8F4EC]/95 p-1' : 'bg-transparent p-0'
              }`}
            >
              <img
                src={BRAND.logoSrc}
                alt="104"
                className="h-full w-full object-contain mix-blend-multiply"
              />
            </span>
            <span
              className={`font-serif text-[22px] font-medium tracking-[0.04em] transition-colors duration-300 ${
                overHero ? 'text-[#F8F4EC]' : 'text-[#382820]'
              }`}
            >
              OneZeroFour
            </span>
          </a>

          {/* Navigation links */}
          <nav
            className="hidden items-center gap-5 lg:flex xl:gap-6"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`group relative shrink-0 whitespace-nowrap py-1 text-[13px] font-medium tracking-[0.04em] transition-colors duration-200 ${
                  overHero
                    ? 'text-[#F8F4EC]/90 hover:text-[#F8F4EC]'
                    : 'text-[#382820]/80 hover:text-[#382820]'
                }`}
              >
                {link.label}
                <span
                  className={`absolute right-0 bottom-0 left-0 h-[1px] origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100 ${
                    overHero ? 'bg-[#F8F4EC]' : 'bg-[#79543D]'
                  }`}
                />
              </a>
            ))}
          </nav>

          {/* Actions: Instagram, Account, Cart, Order on WhatsApp, Mobile Toggle */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow OneZeroFour on Instagram"
              className={`hidden h-10 w-10 shrink-0 items-center justify-center transition-colors sm:inline-flex ${
                overHero
                  ? 'text-[#F8F4EC]/85 hover:text-[#F8F4EC]'
                  : 'text-[#382820]/80 hover:text-[#382820]'
              }`}
            >
              <Instagram className="h-[18px] w-[18px] stroke-[1.5]" />
            </a>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label={`Open account and ${favouritesCount} saved favourites`}
              className={`relative inline-flex h-10 w-10 shrink-0 items-center justify-center transition-colors ${
                overHero
                  ? 'text-[#F8F4EC]/90 hover:text-[#F8F4EC]'
                  : 'text-[#382820] hover:text-[#79543D]'
              }`}
            >
              <User className="h-[18px] w-[18px] stroke-[1.5]" />
              {favouritesCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#B77B5B]" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping cart with ${cartCount} items`}
              className={`relative inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap px-2 text-[12px] font-medium tracking-[0.08em] transition-colors ${
                overHero
                  ? 'text-[#F8F4EC]/90 hover:text-[#F8F4EC]'
                  : 'text-[#382820] hover:text-[#79543D]'
              }`}
            >
              <ShoppingBag className="h-[18px] w-[18px] stroke-[1.5]" />
              <span className="tabular-nums">{cartCount}</span>
            </button>

            <a
              href={BRAND.whatsappBaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden shrink-0 items-center gap-2 whitespace-nowrap px-4 py-2.5 text-[11px] font-medium tracking-[0.12em] uppercase transition-colors duration-200 md:inline-flex ${
                overHero
                  ? 'border border-[#F8F4EC]/80 bg-[#F8F4EC]/12 text-[#F8F4EC] hover:bg-[#F8F4EC] hover:text-[#382820]'
                  : 'bg-[#382820] text-[#F8F4EC] hover:bg-[#79543D]'
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5 stroke-[1.6]" />
              <span>Order on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`inline-flex h-11 w-11 items-center justify-center transition-colors lg:hidden ${
                overHero ? 'text-[#F8F4EC]' : 'text-[#382820]'
              }`}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="h-6 w-6 stroke-[1.5]" />
              ) : (
                <Menu className="h-6 w-6 stroke-[1.5]" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#F8F4EC] px-6 pt-24 pb-8 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <nav className="flex flex-col border-t border-[#382820]/15 overflow-y-auto">
              {NAV_LINKS.map((link, idx) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * idx, duration: 0.35 }}
                  className="flex items-center justify-between border-b border-[#382820]/15 py-4 font-serif text-3xl text-[#382820] transition-colors hover:text-[#79543D]"
                >
                  <span>{link.label}</span>
                  <span className="font-sans text-xs tracking-[0.14em] text-[#79543D]/70 tabular-nums">
                    0{idx + 1}
                  </span>
                </motion.a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAdmin();
                }}
                className="flex items-center justify-between border-b border-[#382820]/15 py-4 text-left font-serif text-2xl text-[#79543D]"
              >
                <span>Admin Portal</span>
              </button>
            </nav>

            <div className="space-y-3 pt-4">
              <a
                href={BRAND.whatsappBaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex h-12 w-full items-center justify-center gap-2 bg-[#382820] text-xs font-medium tracking-[0.16em] text-[#F8F4EC] uppercase transition-colors hover:bg-[#79543D]"
              >
                <MessageCircle className="h-4 w-4 stroke-[1.6]" />
                <span>Order on WhatsApp</span>
              </a>
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex h-11 w-full items-center justify-center gap-2 border border-[#382820]/30 text-xs font-medium tracking-[0.14em] text-[#382820] uppercase"
              >
                <Instagram className="h-4 w-4 stroke-[1.5]" />
                <span>Follow on Instagram</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
