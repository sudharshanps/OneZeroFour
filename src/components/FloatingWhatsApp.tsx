import { MessageCircle } from 'lucide-react';
import { BRAND } from '../data/bakery';

export function FloatingWhatsApp() {
  return (
    <a
      href={BRAND.whatsappBaseUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with OneZeroFour on WhatsApp (${BRAND.phoneDisplay})`}
      className="group fixed right-5 bottom-5 z-40 inline-flex h-12 items-center gap-2.5 border border-[#F8F4EC]/20 bg-[#382820] px-4 text-[#F8F4EC] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#79543D]"
    >
      <MessageCircle className="h-5 w-5 shrink-0 stroke-[1.6]" />
      <span className="hidden whitespace-nowrap text-[12px] font-medium tracking-[0.1em] uppercase sm:inline">
        WhatsApp
      </span>
    </a>
  );
}
