export type Review = {
  name: string;
  city?: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  productSlug?: string;
  // Optional extras shown on the review card.
  size?: string; // size the customer bought, e.g. "M"
  date?: string; // "YYYY-MM-DD"
};

// Add real customer reviews here. Every review submitted on a product page arrives by email
// with a ready-to-paste line — copy it into this list (after checking it is genuine) and deploy.
// Star ratings on product cards, product pages and the home page are calculated from this list.
// Example:
// { name: "Arjun", city: "Bengaluru", rating: 5, text: "Fabric is super soft.", productSlug: "lost-in-kyoto" },
export const reviews: Review[] = [];

// What customers have told us offline (no individual ratings) — shown as highlights.
export const lovedFor = ["Softness", "Comfort", "Quality", "Long Life"];

export function ratingFor(productSlug?: string) {
  const list = productSlug
    ? reviews.filter((r) => r.productSlug === productSlug)
    : reviews;
  if (list.length === 0) return null;
  const avg = list.reduce((sum, r) => sum + r.rating, 0) / list.length;
  return { average: Math.round(avg * 10) / 10, count: list.length };
}

export function reviewsFor(productSlug: string) {
  return reviews
    .filter((r) => r.productSlug === productSlug)
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

// Count of reviews per star value, 5 down to 1.
export function ratingBreakdown(productSlug: string) {
  const list = reviews.filter((r) => r.productSlug === productSlug);
  return ([5, 4, 3, 2, 1] as const).map((stars) => ({
    stars,
    count: list.filter((r) => r.rating === stars).length,
  }));
}
