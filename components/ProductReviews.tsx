import Stars from "./Stars";
import ReviewForm from "./ReviewForm";
import { ratingBreakdown, ratingFor, reviewsFor } from "@/lib/reviews";
import { SIZES } from "@/lib/products";

function formatDate(date?: string) {
  if (!date) return null;
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function ProductReviews({ slug, name }: { slug: string; name: string }) {
  const rating = ratingFor(slug);
  const list = reviewsFor(slug);
  const breakdown = ratingBreakdown(slug);

  return (
    <section id="reviews" className="mt-16 scroll-mt-24">
      <h2 className="text-2xl font-bold mb-6">Customer Reviews</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Summary */}
        <div className="bg-gray-50 rounded-3xl p-6 sm:p-8 h-fit">
          {rating ? (
            <>
              <div className="flex items-end gap-3">
                <span className="text-5xl font-bold leading-none">{rating.average.toFixed(1)}</span>
                <span className="text-gray-500 mb-1">out of 5</span>
              </div>
              <div className="mt-3">
                <Stars rating={rating.average} size={22} />
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Based on {rating.count} review{rating.count > 1 ? "s" : ""}
              </p>
              <ul className="mt-6 space-y-2" aria-label="Rating breakdown">
                {breakdown.map(({ stars, count }) => {
                  const pct = Math.round((count / rating.count) * 100);
                  return (
                    <li key={stars} className="flex items-center gap-3 text-sm">
                      <span className="w-8 shrink-0 text-gray-600">{stars}★</span>
                      <span className="flex-1 h-2 rounded-full bg-gray-200 overflow-hidden">
                        <span className="block h-full bg-amber-600 rounded-full" style={{ width: `${pct}%` }} />
                      </span>
                      <span className="w-8 shrink-0 text-right text-gray-500">{count}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <>
              <Stars rating={0} size={22} />
              <p className="mt-3 font-semibold">No reviews yet</p>
              <p className="mt-1 text-sm text-gray-500">
                Bought this tee? Be the first to share how it feels.
              </p>
            </>
          )}
        </div>

        {/* Reviews + form */}
        <div className="lg:col-span-2 space-y-6">
          {list.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {list.map((r, i) => (
                <figure key={i} className="bg-gray-50 rounded-3xl p-6">
                  <div className="flex items-center justify-between gap-3">
                    <Stars rating={r.rating} />
                    {formatDate(r.date) && <span className="text-xs text-gray-400">{formatDate(r.date)}</span>}
                  </div>
                  <blockquote className="mt-3 text-gray-700">“{r.text}”</blockquote>
                  <figcaption className="mt-4 text-sm text-gray-500">
                    <span className="font-semibold text-black">{r.name}</span>
                    {r.city && `, ${r.city}`}
                    {r.size && <span className="ml-2 text-gray-400">· Size {r.size}</span>}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          <ReviewForm productSlug={slug} productName={name} sizes={SIZES} />
        </div>
      </div>
    </section>
  );
}
