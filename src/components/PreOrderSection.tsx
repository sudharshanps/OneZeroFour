import { FormEvent, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Info, MessageCircle } from 'lucide-react';
import { BRAND, buildWhatsAppLink } from '../data/bakery';
import { createEnquiryInFirestore } from '../lib/firestoreService';

export function PreOrderSection() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [cakeType, setCakeType] = useState('Chocolate Ganache Cake');
  const [preferredSize, setPreferredSize] = useState('1kg Whole Cake');
  const [pickupDate, setPickupDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const todayIso = useMemo(() => {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
    return local.toISOString().split('T')[0];
  }, []);

  const formattedMessage = useMemo(
    () =>
      [
        'Hello OneZeroFour!',
        '',
        'I would like to make a custom cake / bakery enquiry:',
        '',
        `Name: ${name.trim() || 'Not provided'}`,
        `Phone: ${phone.trim() || 'Not provided'}`,
        `Cake / Bake Type: ${cakeType}`,
        `Preferred Size: ${preferredSize}`,
        `Preferred Pickup Date: ${pickupDate || 'Flexible'}`,
        message.trim() ? `Custom Message / Notes: ${message.trim()}` : null,
        '',
        'Please confirm availability and pricing. Thank you!',
      ]
        .filter((l) => l !== null)
        .join('\n'),
    [name, phone, cakeType, preferredSize, pickupDate, message],
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 7) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (!message.trim()) {
      setErrorMsg('Please share a brief note about your enquiry.');
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const id = await createEnquiryInFirestore({
        customerName: name,
        customerPhone: phone,
        enquiryType: 'custom_cake',
        cakeType,
        preferredSize,
        pickupDate,
        message,
      });
      setSavedId(id);
    } catch {
      setErrorMsg('Could not save right now. You can still send your enquiry directly via WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="pre-order" className="bg-[#EFE5D6] py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="border-b border-[#382820]/15 pb-10">
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#79543D] uppercase">
            05 · Custom Cake & Pre-order Enquiries
          </p>
          <h2 className="mt-4 font-serif text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-normal text-[#382820]">
            Crafted for Your Table.
          </h2>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#292522]/80">
            Planning a celebration cake, sourdough subscription box, or weekend gathering? Save your
            enquiry directly to our bakery team and follow up effortlessly on WhatsApp.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-12 grid grid-cols-1 items-start gap-12 lg:grid-cols-12"
        >
          {/* Left: Form fields */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
            <div>
              <label
                htmlFor="cust-name"
                className="block text-[11px] font-medium tracking-[0.16em] text-[#79543D] uppercase"
              >
                Customer Name *
              </label>
              <input
                id="cust-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSavedId(null);
                }}
                placeholder="Your full name"
                className="mt-2 h-12 w-full border border-[#382820]/25 bg-[#F8F4EC] px-4 text-[15px] focus:border-[#382820] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cust-phone"
                className="block text-[11px] font-medium tracking-[0.16em] text-[#79543D] uppercase"
              >
                Phone Number *
              </label>
              <input
                id="cust-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setSavedId(null);
                }}
                placeholder="+91 98XXX XXXXX"
                className="mt-2 h-12 w-full border border-[#382820]/25 bg-[#F8F4EC] px-4 text-[15px] focus:border-[#382820] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cake-type"
                className="block text-[11px] font-medium tracking-[0.16em] text-[#79543D] uppercase"
              >
                Cake / Bake Type
              </label>
              <select
                id="cake-type"
                value={cakeType}
                onChange={(e) => setCakeType(e.target.value)}
                className="mt-2 h-12 w-full border border-[#382820]/25 bg-[#F8F4EC] px-3 text-[15px] focus:border-[#382820] focus:outline-none"
              >
                <option>Chocolate Ganache Cake</option>
                <option>Chocolate Truffle Cake</option>
                <option>Basque Cheesecake</option>
                <option>Chocolate Tart</option>
                <option>Seasonal Cake Collection</option>
                <option>Artisan Sourdough & Bread Box</option>
                <option>Viennoiserie Assorted Box</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="preferred-size"
                className="block text-[11px] font-medium tracking-[0.16em] text-[#79543D] uppercase"
              >
                Preferred Size
              </label>
              <select
                id="preferred-size"
                value={preferredSize}
                onChange={(e) => setPreferredSize(e.target.value)}
                className="mt-2 h-12 w-full border border-[#382820]/25 bg-[#F8F4EC] px-3 text-[15px] focus:border-[#382820] focus:outline-none"
              >
                <option>500g Whole Cake</option>
                <option>1kg Whole Cake</option>
                <option>1.5kg Celebration Cake</option>
                <option>Box of 6 Pastries</option>
                <option>Custom Size / Event</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="custom-pickup-date"
                className="block text-[11px] font-medium tracking-[0.16em] text-[#79543D] uppercase"
              >
                Preferred Pickup Date
              </label>
              <input
                id="custom-pickup-date"
                type="date"
                min={todayIso}
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="mt-2 h-12 w-full border border-[#382820]/25 bg-[#F8F4EC] px-4 text-[15px] focus:border-[#382820] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="custom-message"
                className="block text-[11px] font-medium tracking-[0.16em] text-[#79543D] uppercase"
              >
                Custom Message / Details *
              </label>
              <textarea
                id="custom-message"
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setSavedId(null);
                }}
                placeholder="Tell us about flavours, inscription, dietary preferences, or how many guests you are serving."
                className="mt-2 w-full border border-[#382820]/25 bg-[#F8F4EC] p-4 text-[15px] focus:border-[#382820] focus:outline-none"
              />
            </div>
          </div>

          {/* Right: Summary & WhatsApp handoff */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="border border-[#382820]/18 bg-[#F8F4EC] p-7 sm:p-9 lg:col-span-5"
          >
            <h3 className="border-b border-[#382820]/15 pb-4 font-serif text-3xl font-normal text-[#382820]">
              Enquiry Preview
            </h3>

            <pre className="mt-5 whitespace-pre-wrap bg-[#EFE5D6]/55 p-4 font-sans text-[13px] leading-relaxed text-[#292522]/85">
              {formattedMessage}
            </pre>

            <div className="mt-5 flex items-start gap-2.5 border border-[#B77B5B]/35 bg-[#EFE5D6]/45 p-3.5 text-[12.5px] leading-relaxed text-[#382820]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#79543D]" />
              <p>
                Enquiry only — not a confirmed order. Availability, pricing, and pickup details are
                confirmed directly by OneZeroFour.
              </p>
            </div>

            {errorMsg && (
              <p role="alert" className="mt-4 text-[13px] text-[#9A3412]">
                {errorMsg}
              </p>
            )}

            {savedId && (
              <div className="mt-4 flex items-center gap-2 border border-[#79543D]/35 bg-[#EFE5D6] px-4 py-3 text-[13px] text-[#382820]">
                <Check className="h-4 w-4 text-[#79543D]" />
                <span>Saved for bakery review ({savedId}).</span>
              </div>
            )}

            <div className="mt-6 space-y-3">
              <button
                type="submit"
                disabled={submitting}
                className="flex h-11 w-full items-center justify-center border border-[#382820] text-[12px] font-medium tracking-[0.14em] text-[#382820] uppercase transition-colors hover:bg-[#382820] hover:text-[#F8F4EC] disabled:opacity-50"
              >
                {submitting ? 'Saving Enquiry...' : 'Submit Enquiry to Bakery'}
              </button>

              <a
                href={buildWhatsAppLink(formattedMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center gap-2 bg-[#382820] text-[12px] font-medium tracking-[0.14em] text-[#F8F4EC] uppercase transition-colors hover:bg-[#79543D]"
              >
                <MessageCircle className="h-4 w-4 stroke-[1.6]" />
                <span>Open WhatsApp ({BRAND.phoneDisplay})</span>
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="flex h-10 w-full items-center justify-center gap-2 text-[11px] font-medium tracking-[0.14em] text-[#79543D] uppercase hover:text-[#382820]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Message Copied' : 'Copy Message'}</span>
              </button>
            </div>
          </motion.div>
        </form>
      </div>
    </section>
  );
}
