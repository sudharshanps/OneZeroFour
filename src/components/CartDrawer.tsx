import { FormEvent, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Info,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { BRAND, buildWhatsAppLink, formatINR } from '../data/bakery';
import { createOrderInFirestore } from '../lib/firestoreService';

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  imageUrl: string;
  price: number | null;
  size?: string;
  notes?: string;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  user: User | null;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, nextQty: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  open,
  user,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedOrderId, setSubmittedOrderId] = useState<string | null>(null);

  const todayIso = useMemo(() => {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
    return local.toISOString().split('T')[0];
  }, []);

  const pricedItems = useMemo(() => items.filter((i) => typeof i.price === 'number'), [items]);
  const enquiryItems = useMemo(() => items.filter((i) => typeof i.price !== 'number'), [items]);
  const subtotal = useMemo(
    () => pricedItems.reduce((sum, i) => sum + (i.price ?? 0) * i.quantity, 0),
    [pricedItems],
  );

  const whatsappMessage = useMemo(() => {
    const lines = items.map((item) => {
      const meta = [item.size, item.price ? formatINR(item.price) : 'Enquire for price']
        .filter(Boolean)
        .join(' · ');
      return `- ${item.name} × ${item.quantity} (${meta})${item.notes ? ` — Note: ${item.notes}` : ''}`;
    });

    return [
      'Hello OneZeroFour!',
      '',
      'I would like to send a pre-order enquiry (pending bakery confirmation):',
      '',
      ...lines,
      '',
      pricedItems.length > 0 ? `Subtotal (priced items): ${formatINR(subtotal)}` : null,
      enquiryItems.length > 0 ? 'Some items require price & availability confirmation.' : null,
      name.trim() ? `Name: ${name.trim()}` : null,
      phone.trim() ? `Phone: ${phone.trim()}` : null,
      pickupDate ? `Preferred pickup date: ${pickupDate}` : null,
      notes.trim() ? `Notes: ${notes.trim()}` : null,
      '',
      'Please confirm availability and final pricing. Thank you!',
    ]
      .filter((line) => line !== null)
      .join('\n');
  }, [items, pricedItems.length, enquiryItems.length, subtotal, name, phone, pickupDate, notes]);

  const handleSubmitRequest = async (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!name.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 7) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (!pickupDate) {
      setErrorMsg('Please select a preferred pickup date.');
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const result = await createOrderInFirestore({
        customerUid: user?.uid || null,
        customerName: name,
        customerPhone: phone,
        pickupDate,
        specialNotes: notes,
        totalAmount: pricedItems.length > 0 ? subtotal : null,
        hasEnquiryItems: enquiryItems.length > 0,
        orderItems: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          quantity: i.quantity,
          size: i.size,
          price: i.price,
          notes: i.notes,
        })),
      });
      setSubmittedOrderId(result.orderNumber);
    } catch {
      setErrorMsg('Could not save your request right now. You can still send it directly on WhatsApp below.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#292522]/60 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-md flex-col bg-[#F8F4EC] text-[#292522] shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#382820]/15 px-6 py-5">
              <div>
                <h2 className="font-serif text-3xl font-normal text-[#382820]">Your Selection</h2>
                <p className="text-[12px] text-[#79543D] tabular-nums">
                  {items.reduce((s, i) => s + i.quantity, 0)} item(s) · Saved in browser
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cart"
                className="inline-flex h-10 w-10 items-center justify-center text-[#382820] transition-colors hover:bg-[#EFE5D6]"
              >
                <X className="h-5 w-5 stroke-[1.5]" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                  <ShoppingBag className="h-10 w-10 stroke-[1.2] text-[#79543D]/60" />
                  <h3 className="mt-4 font-serif text-2xl text-[#382820]">Your cart is empty</h3>
                  <p className="mt-2 max-w-xs text-[14px] leading-relaxed text-[#79543D]">
                    Explore our sourdough loaves, chocolate cakes, and croissants to build your
                    pre-order enquiry.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 h-11 bg-[#382820] px-6 text-[12px] font-medium tracking-[0.14em] text-[#F8F4EC] uppercase transition-colors hover:bg-[#79543D]"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Line items */}
                  <ul className="divide-y divide-[#382820]/12 border-b border-[#382820]/12">
                    {items.map((item) => (
                      <li key={item.key} className="flex gap-4 py-4">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-20 w-16 shrink-0 object-cover bg-[#EFE5D6]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-serif text-[19px] leading-tight text-[#382820]">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="text-[#79543D]/70 hover:text-[#382820]"
                            >
                              <Trash2 className="h-4 w-4 stroke-[1.5]" />
                            </button>
                          </div>

                          <p className="mt-0.5 text-[12px] text-[#79543D]">
                            {item.size ? `${item.size} · ` : ''}
                            {item.price !== null ? formatINR(item.price) : 'Enquire for price'}
                          </p>
                          {item.notes && (
                            <p className="mt-1 text-[12px] italic text-[#292522]/70">
                              “{item.notes}”
                            </p>
                          )}

                          <div className="mt-3 flex items-center gap-2">
                            <div className="flex items-center border border-[#382820]/25">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, item.quantity - 1)}
                                aria-label={`Decrease quantity for ${item.name}`}
                                className="inline-flex h-7 w-7 items-center justify-center hover:bg-[#EFE5D6]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-[1.75rem] text-center text-xs tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, item.quantity + 1)}
                                aria-label={`Increase quantity for ${item.name}`}
                                className="inline-flex h-7 w-7 items-center justify-center hover:bg-[#EFE5D6]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Priced vs enquiry summary */}
                  <div className="space-y-1.5 text-[13.5px]">
                    {pricedItems.length > 0 && (
                      <div className="flex items-center justify-between text-[#382820]">
                        <span>Subtotal ({pricedItems.length} priced item(s))</span>
                        <span className="font-medium tabular-nums">{formatINR(subtotal)}</span>
                      </div>
                    )}
                    {enquiryItems.length > 0 && (
                      <p className="text-[12.5px] italic text-[#79543D]">
                        {enquiryItems.length} enquiry-only item(s) — pricing will be confirmed by
                        OneZeroFour.
                      </p>
                    )}
                  </div>

                  {/* Quick pre-order submission form */}
                  {submittedOrderId ? (
                    <div className="space-y-3 border border-[#79543D]/35 bg-[#EFE5D6]/65 p-4 text-[13px]">
                      <div className="flex items-center gap-2 font-medium text-[#382820]">
                        <Check className="h-4 w-4 text-[#79543D]" />
                        <span>Request Saved (Pending Confirmation)</span>
                      </div>
                      <p className="text-[#292522]/80">
                        Reference: <span className="font-mono text-xs">{submittedOrderId}</span>.
                        Payment not yet collected. Please tap below to confirm availability on
                        WhatsApp.
                      </p>
                    </div>
                  ) : (
                    <form id="cart-order-form" onSubmit={handleSubmitRequest} className="space-y-3">
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name *"
                        className="h-10 w-full border border-[#382820]/25 bg-white/70 px-3 text-[13.5px] focus:border-[#382820] focus:outline-none"
                      />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Phone / WhatsApp number *"
                        className="h-10 w-full border border-[#382820]/25 bg-white/70 px-3 text-[13.5px] focus:border-[#382820] focus:outline-none"
                      />
                      <input
                        type="date"
                        min={todayIso}
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        aria-label="Preferred pickup date"
                        className="h-10 w-full border border-[#382820]/25 bg-white/70 px-3 text-[13.5px] focus:border-[#382820] focus:outline-none"
                      />
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Special instructions (optional)"
                        className="w-full border border-[#382820]/25 bg-white/70 p-3 text-[13.5px] focus:border-[#382820] focus:outline-none"
                      />
                      {errorMsg && (
                        <p role="alert" className="text-[12.5px] text-[#9A3412]">
                          {errorMsg}
                        </p>
                      )}
                    </form>
                  )}

                  <div className="flex items-start gap-2.5 border border-[#B77B5B]/30 bg-[#EFE5D6]/55 p-3 text-[12px] leading-relaxed text-[#382820]">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#79543D]" />
                    <span>
                      No payment is charged here. All orders are pending bakery confirmation of
                      availability and final pricing.
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Footer actions */}
            {items.length > 0 && (
              <div className="space-y-2.5 border-t border-[#382820]/15 bg-[#EFE5D6]/45 px-6 py-5">
                {!submittedOrderId && (
                  <button
                    type="submit"
                    form="cart-order-form"
                    disabled={submitting}
                    className="flex h-11 w-full items-center justify-center border border-[#382820] text-[11px] font-medium tracking-[0.14em] text-[#382820] uppercase transition-colors hover:bg-[#382820] hover:text-[#F8F4EC] disabled:opacity-50"
                  >
                    {submitting ? 'Saving Request...' : 'Save Pre-order Request'}
                  </button>
                )}

                <a
                  href={buildWhatsAppLink(whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 w-full items-center justify-center gap-2 bg-[#382820] text-[12px] font-medium tracking-[0.14em] text-[#F8F4EC] uppercase transition-colors hover:bg-[#79543D]"
                >
                  <MessageCircle className="h-4 w-4 stroke-[1.6]" />
                  <span>Proceed to WhatsApp Enquiry</span>
                </a>

                <div className="flex items-center justify-between pt-1 text-[11.5px] text-[#79543D]">
                  <button type="button" onClick={onClose} className="hover:text-[#382820]">
                    Continue shopping
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedOrderId(null);
                      onClearCart();
                    }}
                    className="hover:text-[#382820]"
                  >
                    Clear cart
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
