import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { Check, Copy, ImagePlus, Info, MessageCircle, X } from 'lucide-react';
import {
  BRAND,
  buildCakeEnquiryWhatsAppMessage,
  buildWhatsAppLink,
  CUSTOM_CAKE_OPTIONS,
} from '../data/bakery';
import { createCakeEnquiryInFirestore } from '../lib/firestoreService';

interface CustomCakeBuilderProps {
  user: User | null;
}

export function CustomCakeBuilder({ user }: CustomCakeBuilderProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cakeType, setCakeType] = useState(CUSTOM_CAKE_OPTIONS.cakeTypes[0]);
  const [flavour, setFlavour] = useState(CUSTOM_CAKE_OPTIONS.flavours[0]);
  const [size, setSize] = useState(CUSTOM_CAKE_OPTIONS.sizes[1]);
  const [layers, setLayers] = useState(CUSTOM_CAKE_OPTIONS.layers[1]);
  const [frosting, setFrosting] = useState(CUSTOM_CAKE_OPTIONS.frostings[0]);
  const [chocolatePreference, setChocolatePreference] = useState(
    CUSTOM_CAKE_OPTIONS.chocolatePreferences[1],
  );
  const [decorationStyle, setDecorationStyle] = useState(CUSTOM_CAKE_OPTIONS.decorationStyles[0]);
  const [customMessage, setCustomMessage] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [refFileName, setRefFileName] = useState('');
  const [refPreviewUrl, setRefPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const todayIso = useMemo(() => {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
    return local.toISOString().split('T')[0];
  }, []);

  const whatsappText = useMemo(
    () =>
      buildCakeEnquiryWhatsAppMessage({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        cakeType,
        flavour,
        size,
        layers,
        frosting,
        chocolatePreference,
        decorationStyle,
        customMessage: customMessage.trim(),
        pickupDate,
        specialInstructions: specialInstructions.trim(),
        hasReferenceImage: Boolean(refFileName),
      }),
    [
      customerName,
      customerPhone,
      cakeType,
      flavour,
      size,
      layers,
      frosting,
      chocolatePreference,
      decorationStyle,
      customMessage,
      pickupDate,
      specialInstructions,
      refFileName,
    ],
  );

  const handleImagePick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please choose an image file for your reference.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Reference image must be under 5 MB.');
      return;
    }
    setErrorMsg(null);
    setRefFileName(file.name);
    if (refPreviewUrl) URL.revokeObjectURL(refPreviewUrl);
    setRefPreviewUrl(URL.createObjectURL(file));
  };

  const clearImage = () => {
    if (refPreviewUrl) URL.revokeObjectURL(refPreviewUrl);
    setRefPreviewUrl(null);
    setRefFileName('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 7) {
      setErrorMsg('Please enter a valid WhatsApp / phone number.');
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const id = await createCakeEnquiryInFirestore({
        customerUid: user?.uid || null,
        customerName,
        customerPhone,
        cakeType,
        flavour,
        size,
        layers,
        frosting,
        chocolatePreference,
        decorationStyle,
        customMessage,
        referenceImageNote: refFileName ? `Selected locally: ${refFileName} (share in WhatsApp chat)` : '',
        pickupDate,
        specialInstructions,
      });
      setSavedId(id);
    } catch {
      setErrorMsg('Could not save right now. You can send your cake design directly on WhatsApp below.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="custom-cake-builder" className="bg-[#F8F4EC] py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="border-b border-[#382820]/15 pb-8">
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#79543D] uppercase">
            Bespoke Patisserie · Custom Cake Builder
          </p>
          <h2 className="mt-3 font-serif text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-normal text-[#382820]">
            Design Your Celebration Cake.
          </h2>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#292522]/80">
            Select your preferred flavour, ganache, layers, and finishing touches. Options labelled{' '}
            <span className="font-serif italic text-[#79543D]">(Request)</span> depend on seasonal
            availability and are confirmed directly by OneZeroFour.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
            <label className="block">
              <span className="text-[11px] font-medium tracking-[0.15em] text-[#79543D] uppercase">
                Your Name *
              </span>
              <input
                type="text"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  setSavedId(null);
                }}
                placeholder="Full name"
                className="mt-1.5 h-11 w-full border border-[#382820]/25 bg-white/80 px-3.5 text-sm focus:border-[#382820] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-medium tracking-[0.15em] text-[#79543D] uppercase">
                Phone / WhatsApp *
              </span>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => {
                  setCustomerPhone(e.target.value);
                  setSavedId(null);
                }}
                placeholder="+91 98XXX XXXXX"
                className="mt-1.5 h-11 w-full border border-[#382820]/25 bg-white/80 px-3.5 text-sm focus:border-[#382820] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-medium tracking-[0.15em] text-[#79543D] uppercase">
                Cake Type
              </span>
              <select
                value={cakeType}
                onChange={(e) => setCakeType(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#382820]/25 bg-white/80 px-3 text-sm focus:border-[#382820] focus:outline-none"
              >
                {CUSTOM_CAKE_OPTIONS.cakeTypes.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-medium tracking-[0.15em] text-[#79543D] uppercase">
                Flavour
              </span>
              <select
                value={flavour}
                onChange={(e) => setFlavour(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#382820]/25 bg-white/80 px-3 text-sm focus:border-[#382820] focus:outline-none"
              >
                {CUSTOM_CAKE_OPTIONS.flavours.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-medium tracking-[0.15em] text-[#79543D] uppercase">
                Size
              </span>
              <select
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#382820]/25 bg-white/80 px-3 text-sm focus:border-[#382820] focus:outline-none"
              >
                {CUSTOM_CAKE_OPTIONS.sizes.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-medium tracking-[0.15em] text-[#79543D] uppercase">
                Layers
              </span>
              <select
                value={layers}
                onChange={(e) => setLayers(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#382820]/25 bg-white/80 px-3 text-sm focus:border-[#382820] focus:outline-none"
              >
                {CUSTOM_CAKE_OPTIONS.layers.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-medium tracking-[0.15em] text-[#79543D] uppercase">
                Frosting
              </span>
              <select
                value={frosting}
                onChange={(e) => setFrosting(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#382820]/25 bg-white/80 px-3 text-sm focus:border-[#382820] focus:outline-none"
              >
                {CUSTOM_CAKE_OPTIONS.frostings.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-medium tracking-[0.15em] text-[#79543D] uppercase">
                Chocolate Preference
              </span>
              <select
                value={chocolatePreference}
                onChange={(e) => setChocolatePreference(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#382820]/25 bg-white/80 px-3 text-sm focus:border-[#382820] focus:outline-none"
              >
                {CUSTOM_CAKE_OPTIONS.chocolatePreferences.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-medium tracking-[0.15em] text-[#79543D] uppercase">
                Decoration Style
              </span>
              <select
                value={decorationStyle}
                onChange={(e) => setDecorationStyle(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#382820]/25 bg-white/80 px-3 text-sm focus:border-[#382820] focus:outline-none"
              >
                {CUSTOM_CAKE_OPTIONS.decorationStyles.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-medium tracking-[0.15em] text-[#79543D] uppercase">
                Preferred Pickup Date
              </span>
              <input
                type="date"
                min={todayIso}
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#382820]/25 bg-white/80 px-3.5 text-sm focus:border-[#382820] focus:outline-none"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-[11px] font-medium tracking-[0.15em] text-[#79543D] uppercase">
                Message on Cake (Optional)
              </span>
              <input
                type="text"
                maxLength={80}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="e.g., Happy Birthday!"
                className="mt-1.5 h-11 w-full border border-[#382820]/25 bg-white/80 px-3.5 text-sm focus:border-[#382820] focus:outline-none"
              />
            </label>

            <div className="sm:col-span-2">
              <span className="text-[11px] font-medium tracking-[0.15em] text-[#79543D] uppercase">
                Reference Image (Preview & Attach on WhatsApp)
              </span>
              <div className="mt-1.5 flex flex-wrap items-center gap-4 border border-dashed border-[#382820]/30 bg-white/60 p-4">
                <label className="inline-flex h-10 cursor-pointer items-center gap-2 border border-[#382820]/30 px-4 text-xs font-medium tracking-[0.1em] text-[#382820] uppercase hover:bg-[#EFE5D6]">
                  <ImagePlus className="h-4 w-4" />
                  <span>Choose Image</span>
                  <input type="file" accept="image/*" onChange={handleImagePick} className="hidden" />
                </label>
                {refPreviewUrl ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={refPreviewUrl}
                      alt="Selected cake reference preview"
                      className="h-12 w-12 object-cover"
                    />
                    <span className="max-w-[200px] truncate text-xs text-[#79543D]">{refFileName}</span>
                    <button
                      type="button"
                      onClick={clearImage}
                      aria-label="Remove reference image"
                      className="text-[#382820]/70 hover:text-[#382820]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-[#79543D]">
                    Preview locally here, then share the photo directly in your WhatsApp chat.
                  </span>
                )}
              </div>
            </div>

            <label className="block sm:col-span-2">
              <span className="text-[11px] font-medium tracking-[0.15em] text-[#79543D] uppercase">
                Special Instructions
              </span>
              <textarea
                rows={3}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Dietary requests, serving count, preferred pickup window, or design notes..."
                className="mt-1.5 w-full border border-[#382820]/25 bg-white/80 p-3.5 text-sm focus:border-[#382820] focus:outline-none"
              />
            </label>
          </div>

          {/* Live Summary */}
          <div className="border border-[#382820]/18 bg-[#EFE5D6]/70 p-7 lg:col-span-5">
            <h3 className="border-b border-[#382820]/15 pb-3 font-serif text-3xl text-[#382820]">
              Live Cake Summary
            </h3>

            <dl className="mt-5 space-y-2.5 text-[13.5px]">
              {[
                ['Cake', cakeType],
                ['Flavour', flavour],
                ['Size', size],
                ['Layers', layers],
                ['Frosting', frosting],
                ['Chocolate', chocolatePreference],
                ['Decoration', decorationStyle],
                ['Message', customMessage || 'None'],
                ['Pickup Date', pickupDate || 'Flexible'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-[#382820]/8 pb-2">
                  <dt className="text-[#79543D]">{k}</dt>
                  <dd className="text-right font-medium text-[#382820]">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 flex items-start gap-2.5 border border-[#B77B5B]/35 bg-[#F8F4EC] p-3 text-[12px] leading-relaxed text-[#382820]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#79543D]" />
              <span>
                Custom cakes are never auto-confirmed. Pricing, feasibility, and payment instructions
                are shared directly after bakery review.
              </span>
            </div>

            {errorMsg && <p className="mt-3 text-xs text-[#9A3412]">{errorMsg}</p>}
            {savedId && (
              <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#382820]">
                <Check className="h-4 w-4 text-[#79543D]" />
                Saved for review (Ref: {savedId})
              </p>
            )}

            <div className="mt-6 space-y-2.5">
              <button
                type="submit"
                disabled={submitting}
                className="flex h-11 w-full items-center justify-center border border-[#382820] text-[11px] font-medium tracking-[0.14em] text-[#382820] uppercase transition-colors hover:bg-[#382820] hover:text-[#F8F4EC] disabled:opacity-50"
              >
                {submitting ? 'Saving Request...' : 'Save Custom Cake Enquiry'}
              </button>

              <a
                href={buildWhatsAppLink(whatsappText)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center gap-2 bg-[#382820] text-[12px] font-medium tracking-[0.14em] text-[#F8F4EC] uppercase transition-colors hover:bg-[#79543D]"
              >
                <MessageCircle className="h-4 w-4 stroke-[1.6]" />
                <span>Send on WhatsApp ({BRAND.phoneDisplay})</span>
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="flex h-9 w-full items-center justify-center gap-1.5 text-[11px] font-medium tracking-[0.12em] text-[#79543D] uppercase hover:text-[#382820]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Summary Copied' : 'Copy Cake Summary'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
