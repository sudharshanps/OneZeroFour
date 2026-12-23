import { ArrowUpRight, Instagram, MessageCircle } from 'lucide-react';
import { BRAND } from '../data/bakery';

interface FooterProps {
  onOpenAdmin: () => void;
}

const FOOTER_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Our Story', href: '#our-story' },
  { label: 'Menu', href: '#menu' },
  { label: 'Collections', href: '#chocolate-atelier' },
  { label: 'The Art of Baking', href: '#the-bakery' },
  { label: 'Gallery', href: '#instagram' },
  { label: 'Contact', href: '#contact' },
];

export function Footer({ onOpenAdmin }: FooterProps) {
  return (
    <footer className="bg-[#382820] text-[#F8F4EC]">
      <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <div className="grid grid-cols-1 gap-12 border-b border-[#F8F4EC]/14 pb-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <a href="#home" className="inline-flex items-center gap-4">
              <span className="inline-flex h-16 w-16 items-center justify-center bg-[#F8F4EC] p-2">
                <img
                  src={BRAND.logoSrc}
                  alt="OneZeroFour 104 logo"
                  className="h-full w-full object-contain mix-blend-multiply"
                />
              </span>
              <div>
                <p className="font-serif text-3xl tracking-[0.04em] text-[#F8F4EC]">
                  {BRAND.name}
                </p>
                <p className="mt-0.5 text-[11px] tracking-[0.2em] text-[#EFE5D6]/70 uppercase">
                  Pondicherry, India
                </p>
              </div>
            </a>

            <p className="mt-6 max-w-sm text-[14.5px] leading-[1.75] text-[#EFE5D6]/80">
              Naturally leavened sourdough bread, dark chocolate patisserie, and small-batch bakes
              crafted slowly in Pondicherry. Good bread takes time.
            </p>
          </div>

          <div className="md:col-span-3 md:col-start-7">
            <p className="text-[11px] font-medium tracking-[0.2em] text-[#B77B5B] uppercase">
              Explore
            </p>
            <ul className="mt-5 space-y-2.5">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-[14px] text-[#EFE5D6]/82 transition-colors hover:text-[#F8F4EC]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="text-[14px] text-[#EFE5D6]/62 transition-colors hover:text-[#F8F4EC]"
                >
                  Admin Portal
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-[11px] font-medium tracking-[0.2em] text-[#B77B5B] uppercase">
              Get in Touch
            </p>
            <div className="mt-5 space-y-4 text-[14px] text-[#EFE5D6]/82">
              <p>{BRAND.locationSummary}</p>
              <p>
                <a
                  href={BRAND.telHref}
                  className="tabular-nums transition-colors hover:text-[#F8F4EC]"
                >
                  {BRAND.phoneDisplay}
                </a>
              </p>
              <p>
                <a
                  href={BRAND.whatsappBaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F8F4EC]"
                >
                  <MessageCircle className="h-4 w-4 stroke-[1.5]" />
                  <span>Order on WhatsApp</span>
                  <ArrowUpRight className="h-3.5 w-3.5 stroke-[1.5]" />
                </a>
              </p>
              <p>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F8F4EC]"
                >
                  <Instagram className="h-4 w-4 stroke-[1.5]" />
                  <span>{BRAND.instagramHandle}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 stroke-[1.5]" />
                </a>
              </p>
              <p className="pt-2 text-[12.5px] leading-relaxed text-[#EFE5D6]/62">
                Pickup address confirmed directly upon WhatsApp enquiry.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 pt-8 text-[12.5px] text-[#EFE5D6]/65 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} OneZeroFour. All rights reserved.</p>
          <p className="font-serif italic text-[#EFE5D6]/75">
            Naturally leavened · Slowly fermented · Pondicherry
          </p>
        </div>
      </div>
    </footer>
  );
}
