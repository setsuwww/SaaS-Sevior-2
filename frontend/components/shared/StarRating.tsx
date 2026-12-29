"use client";

import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  totalReviews?: number;
  size?: "sm" | "md";
  showReviewCount?: boolean;
  interactive?: boolean;
  onRate?: (value: number) => void;
}

export function StarRating({
  rating,
  totalReviews,
  size = "sm",
  showReviewCount = true,
  interactive = false,
  onRate,
}: StarRatingProps) {
  const safeRating = Number.isFinite(rating) ? Math.max(0, Math.min(5, rating)) : 0;
  const iconClass = size === "md" ? "w-4 h-4" : "w-3.5 h-3.5";

  return (
    <div
      className="inline-flex items-center gap-1.5"
      aria-label={`Rated ${safeRating.toFixed(1)} out of 5 stars${
        typeof totalReviews === "number" ? ` from ${totalReviews} reviews` : ""
      }`}
    >
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((index) => {
          const filled = safeRating >= index - 0.25;
          if (interactive && onRate) {
            return (
              <button
                key={index}
                type="button"
                onClick={() => onRate(index)}
                aria-label={`Set rating to ${index} star${index > 1 ? "s" : ""}`}
                className="p-0.5 rounded-xs focus:outline-none focus-visible:ring-1 focus-visible:ring-forest-600 transition-transform hover:scale-110"
              >
                <Star
                  className={`${iconClass} ${
                    filled
                      ? "text-forest-600 fill-forest-600 dark:text-forest-400 dark:fill-forest-400"
                      : "text-ivory-400 dark:text-charcoal-600"
                  }`}
                />
              </button>
            );
          }

          return (
            <Star
              key={index}
              className={`${iconClass} ${
                filled
                  ? "text-forest-600 fill-forest-600 dark:text-forest-400 dark:fill-forest-400"
                  : "text-ivory-400 dark:text-charcoal-600"
              }`}
              aria-hidden="true"
            />
          );
        })}
      </div>

      <span className="text-xs font-semibold font-mono tabular-nums text-charcoal-900 dark:text-ivory-100">
        {safeRating.toFixed(1)}
      </span>

      {showReviewCount && typeof totalReviews === "number" && (
        <span className="text-xs text-charcoal-500 dark:text-charcoal-400 tabular-nums">
          ({totalReviews} {totalReviews === 1 ? "review" : "reviews"})
        </span>
      )}
    </div>
  );
}
