import { motion } from 'framer-motion';
import { ArrowUpRight, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BRAND } from '../data/bakery';

export function ContactSection() {
  const confirmAddressHref = `https://wa.me/${BRAND.phoneRaw}?text=${encodeURIComponent(
    'Hello OneZeroFour, could you please confirm the pickup address and available bake timings in Pondicherry?',
  )}`;

  return (
    <section id="contact" className="bg-[#EFE5D6] py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Contact details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-6"
          >
            <div>
              <p className="text-[11px] font-medium tracking-[0.22em] text-[#79543D] uppercase">
                07 · Location & Contact
              </p>
              <h2 className="mt-4 font-serif text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-normal text-[#382820]">
                Visit by Enquiry.
              </h2>
              <p className="mt-5 max-w-lg text-[15.5px] leading-[1.78] text-[#292522]/85">
                {BRAND.name} bakes in small batches in {BRAND.locationSummary}. Please reach out on
                WhatsApp or phone before heading over so we can confirm fresh bake availability and
                the active pickup address.
              </p>

              <dl className="mt-10 divide-y divide-[#382820]/15 border-y border-[#382820]/15">
                <div className="flex items-start gap-4 py-5">
                  <Phone
                    className="mt-1 h-4 w-4 shrink-0 stroke-[1.5] text-[#79543D]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[11px] font-medium tracking-[0.18em] text-[#79543D] uppercase">
                      Phone & WhatsApp
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={BRAND.telHref}
                        className="font-serif text-2xl text-[#382820] transition-colors hover:text-[#79543D] tabular-nums"
                      >
                        {BRAND.phoneDisplay}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-4 py-5">
                  <Instagram
                    className="mt-1 h-4 w-4 shrink-0 stroke-[1.5] text-[#79543D]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[11px] font-medium tracking-[0.18em] text-[#79543D] uppercase">
                      Instagram
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={BRAND.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-serif text-2xl text-[#382820] transition-colors hover:text-[#79543D]"
                      >
                        <span>{BRAND.instagramHandle}</span>
                        <ArrowUpRight className="h-4 w-4 stroke-[1.5]" />
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-4 py-5">
                  <MapPin
                    className="mt-1 h-4 w-4 shrink-0 stroke-[1.5] text-[#79543D]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[11px] font-medium tracking-[0.18em] text-[#79543D] uppercase">
                      Pondicherry Pickup Note
                    </dt>
                    <dd className="mt-1.5 space-y-2 text-[14.5px] leading-relaxed text-[#292522]/85">
                      <p>
                        Pickup location is shared upon enquiry confirmation. Public listings have
                        previously referenced the following Pondicherry addresses (please confirm
                        which location is active before visiting):
                      </p>
                      <ul className="space-y-1 pt-1 text-[13.5px] text-[#79543D]">
                        {BRAND.pickupReferences.map((addr) => (
                          <li key={addr} className="flex items-baseline gap-2">
                            <span aria-hidden="true">·</span>
                            <span>{addr}</span>
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href={confirmAddressHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 bg-[#382820] px-7 text-[12px] font-medium tracking-[0.14em] text-[#F8F4EC] uppercase transition-colors hover:bg-[#79543D]"
              >
                <MessageCircle className="h-4 w-4 stroke-[1.6]" />
                <span>Confirm Pickup on WhatsApp</span>
              </a>
              <a
                href={BRAND.telHref}
                className="inline-flex h-12 shrink-0 items-center justify-center border border-[#382820]/30 px-7 text-[12px] font-medium tracking-[0.14em] text-[#382820] uppercase transition-colors hover:border-[#382820]"
              >
                Call Bakery
              </a>
            </div>
          </motion.div>

          {/* Architectural map confirmation placeholder */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:col-span-6"
          >
            <div className="bg-editorial-grid flex min-h-[380px] flex-1 flex-col items-center justify-center border border-[#382820]/18 bg-[#F8F4EC] p-10 text-center">
              <div className="mb-6 flex h-16 w-16 items-center justify-center border border-[#382820]/20 bg-[#F8F4EC] p-2">
                <img
                  src={BRAND.logoSrc}
                  alt="OneZeroFour 104 emblem"
                  className="h-full w-full object-contain mix-blend-multiply"
                />
              </div>
              <p className="text-[11px] font-medium tracking-[0.22em] text-[#79543D] uppercase">
                {BRAND.locationSummary}
              </p>
              <h3 className="mt-3 max-w-sm font-serif text-3xl font-normal text-[#382820]">
                Interactive Map Pending Pickup Confirmation
              </h3>
              <p className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-[#292522]/78">
                To avoid sending guests to the wrong street, an embedded map pin will be activated
                once the bakery confirms its preferred operating pickup address.
              </p>
              <a
                href={confirmAddressHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex items-center gap-1.5 border-b border-[#382820] pb-1 text-[12px] font-medium tracking-[0.14em] text-[#382820] uppercase transition-colors hover:border-[#B77B5B] hover:text-[#79543D]"
              >
                <span>Request Current Pin via WhatsApp</span>
                <ArrowUpRight className="h-3.5 w-3.5 stroke-[1.5]" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
