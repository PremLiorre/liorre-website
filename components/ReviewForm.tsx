"use client";

import { useState } from "react";
import { SITE } from "@/lib/site";

// Reviews are emailed to SITE.email via FormSubmit (same service as the feedback form).
// Nothing is published automatically: the email contains a ready-to-paste line for
// lib/reviews.ts, so only genuine reviews you approve appear on the site.
const ENDPOINT = `https://formsubmit.co/ajax/${SITE.email}`;

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export default function ReviewForm({
  productSlug,
  productName,
  sizes,
}: {
  productSlug: string;
  productName: string;
  sizes: string[];
}) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [ratingMissing, setRatingMissing] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!rating) {
      setRatingMissing(true);
      return;
    }
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const today = new Date().toISOString().slice(0, 10);
    const entry = {
      name: data.name?.trim(),
      ...(data.city?.trim() ? { city: data.city.trim() } : {}),
      rating,
      text: data.review?.trim(),
      productSlug,
      ...(data.size ? { size: data.size } : {}),
      date: today,
    };
    setStatus("sending");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          product: productName,
          rating: `${rating} / 5 (${LABELS[rating]})`,
          name: data.name,
          email: data.email || "Not given",
          city: data.city || "Not given",
          size_bought: data.size || "Not given",
          review: data.review,
          _honey: data._honey,
          add_to_website: `Paste into lib/reviews.ts → reviews list: ${JSON.stringify(entry)},`,
          _subject: `New review — ${productName} — ${rating}★`,
          _template: "table",
        }),
      });
      if (!res.ok) throw new Error();
      form.reset();
      setRating(0);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="bg-gray-50 rounded-3xl p-6 sm:p-8 text-center">
        <p className="text-xl font-bold">Thank you for your review! 🙏</p>
        <p className="mt-2 text-gray-600">
          It will appear on this page once the Liorre team has verified it.
        </p>
        <button
          onClick={() => {
            setStatus("idle");
            setOpen(false);
          }}
          className="mt-5 text-amber-700 font-semibold hover:underline"
        >
          Done
        </button>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full sm:w-auto rounded-full bg-black text-white px-8 py-3 font-semibold hover:bg-gray-800 transition"
      >
        Write a Review
      </button>
    );
  }

  const input =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 focus:outline-none focus:border-black";
  const shown = hover || rating;

  return (
    <form onSubmit={onSubmit} className="bg-gray-50 rounded-3xl p-6 sm:p-8 space-y-4" aria-label="Write a review">
      <div className="flex items-start justify-between gap-4">
        <p className="text-lg font-bold">Review {productName}</p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-sm text-gray-500 hover:text-black"
        >
          Cancel
        </button>
      </div>

      {/* Honeypot for spam bots */}
      <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

      <div>
        <p className="font-semibold mb-2">
          Your Rating <span className="text-red-600">*</span>
        </p>
        <div className="flex items-center gap-3">
          <div className="flex gap-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Star rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                type="button"
                key={n}
                role="radio"
                aria-checked={rating === n}
                onClick={() => {
                  setRating(n);
                  setRatingMissing(false);
                }}
                onMouseEnter={() => setHover(n)}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                className={`text-3xl leading-none transition ${n <= shown ? "text-amber-600" : "text-gray-300"}`}
              >
                ★
              </button>
            ))}
          </div>
          {shown > 0 && <span className="text-sm text-gray-600">{LABELS[shown]}</span>}
        </div>
        {ratingMissing && <p className="mt-1 text-sm text-red-600">Please choose a star rating.</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input name="name" required maxLength={40} placeholder="Your name *" className={input} />
        <input name="city" maxLength={40} placeholder="City (optional)" className={input} />
        <input
          name="email"
          type="email"
          placeholder="Email (optional, not shown)"
          className={input}
        />
        <select name="size" defaultValue="" className={input} aria-label="Size you bought">
          <option value="">Size you bought (optional)</option>
          {sizes.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <textarea
        name="review"
        required
        minLength={10}
        maxLength={600}
        rows={4}
        placeholder="How was the fabric, fit and print? *"
        className={input}
      />

      {status === "error" && (
        <p className="text-sm text-red-600">
          Sorry, your review could not be sent. Please try again, or email {SITE.email}.
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full sm:w-auto rounded-full bg-black text-white px-8 py-3 font-semibold hover:bg-gray-800 transition disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Submit Review"}
      </button>
    </form>
  );
}
