import { ANNOUNCEMENT_ITEMS } from '../data/bakery';

export function AnnouncementStrip() {
  const repeated = [...ANNOUNCEMENT_ITEMS, ...ANNOUNCEMENT_ITEMS];

  return (
    <div
      className="marquee-wrapper relative overflow-hidden border-b border-[#F8F4EC]/10 bg-[#382820] py-2.5 text-[#F8F4EC]"
      aria-label="Bakery highlights"
    >
      <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
        {repeated.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8">
            <span className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#F8F4EC]/90">
              {item}
            </span>
            <span className="text-[#B77B5B]" aria-hidden="true">
              ·
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
