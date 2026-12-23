import { FormEvent, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { Check, Star } from 'lucide-react';
import {
  fetchApprovedReviews,
  ReviewRecord,
  submitReviewForModeration,
} from '../lib/firestoreService';

interface ReviewsSectionProps {
  user: User | null;
}

export function ReviewsSection({ user }: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [productName, setProductName] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchApprovedReviews().then(setReviews);
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (reviewText.trim().length < 8) {
      setErrorMsg('Please share a short review (at least 8 characters).');
      return;
    }
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await submitReviewForModeration({
        customerUid: user?.uid || null,
        customerName: name,
        productName,
        rating,
        reviewText,
      });
      setSubmitted(true);
      setName('');
      setProductName('');
      setReviewText('');
      setRating(5);
    } catch {
      setErrorMsg('Could not submit your review right now. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="bg-[#F8F4EC] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-[#382820]/15 pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#79543D] uppercase">
              Verified Notes
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.6vw,3.1rem)] leading-[1.08] font-normal text-[#382820]">
              From Our Table to Yours.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((p) => !p);
              setSubmitted(false);
            }}
            className="inline-flex h-11 shrink-0 items-center justify-center border border-[#382820] px-6 text-[11px] font-medium tracking-[0.14em] text-[#382820] uppercase transition-colors hover:bg-[#382820] hover:text-[#F8F4EC]"
          >
            {showForm ? 'Close Form' : 'Share a Review'}
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mt-8 grid grid-cols-1 gap-4 border border-[#382820]/15 bg-[#EFE5D6]/60 p-6 sm:grid-cols-2"
          >
            <input
              type="text"
              placeholder="Your name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 border border-[#382820]/25 bg-[#F8F4EC] px-3.5 text-sm focus:border-[#382820] focus:outline-none"
            />
            <input
              type="text"
              placeholder="Favourite bake (optional)"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="h-11 border border-[#382820]/25 bg-[#F8F4EC] px-3.5 text-sm focus:border-[#382820] focus:outline-none"
            />
            <div className="flex items-center gap-2 sm:col-span-2">
              <span className="text-xs tracking-[0.12em] text-[#79543D] uppercase">Rating:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-1"
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= rating ? 'fill-[#B77B5B] text-[#B77B5B]' : 'text-[#382820]/30'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              placeholder="Share your experience with OneZeroFour *"
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              className="border border-[#382820]/25 bg-[#F8F4EC] p-3.5 text-sm focus:border-[#382820] focus:outline-none sm:col-span-2"
            />
            {errorMsg && <p className="text-xs text-[#9A3412] sm:col-span-2">{errorMsg}</p>}
            {submitted && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#382820] sm:col-span-2">
                <Check className="h-4 w-4 text-[#79543D]" />
                Thank you — your review is awaiting moderation before appearing publicly.
              </p>
            )}
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="h-11 bg-[#382820] px-7 text-[11px] font-medium tracking-[0.14em] text-[#F8F4EC] uppercase hover:bg-[#79543D] disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit for Review'}
              </button>
            </div>
          </form>
        )}

        {reviews.length === 0 ? (
          <div className="mt-10 border border-[#382820]/12 bg-[#EFE5D6]/45 p-10 text-center">
            <p className="font-serif text-2xl italic text-[#382820]">
              No published reviews yet.
            </p>
            <p className="mt-2 text-[14px] text-[#79543D]">
              Only owner-approved reviews from real OneZeroFour guests are displayed here.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {reviews.map((rev) => (
              <article key={rev.id} className="border border-[#382820]/15 bg-white/75 p-6">
                <div className="flex gap-1" aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < rev.rating ? 'fill-[#B77B5B] text-[#B77B5B]' : 'text-[#382820]/20'
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-4 text-[14.5px] leading-relaxed text-[#292522]/85">
                  “{rev.reviewText}”
                </p>
                <div className="mt-5 border-t border-[#382820]/10 pt-3">
                  <p className="font-serif text-lg text-[#382820]">{rev.customerName}</p>
                  {rev.productName && (
                    <p className="text-[11px] tracking-[0.12em] text-[#79543D] uppercase">
                      {rev.productName}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
