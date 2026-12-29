"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/_components/ui";
import { StarRating } from "@/_components/shared/StarRating";

interface MandatoryReviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectTitle: string;
  agencyName: string;
  onSubmitReview?: (payload: { rating: number; testimonial: string }) => Promise<void> | void;
}

export function MandatoryReviewModal({
  open,
  onOpenChange,
  projectTitle,
  agencyName,
  onSubmitReview,
}: MandatoryReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [testimonial, setTestimonial] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setError("Select a rating between 1 and 5 stars before downloading handover assets.");
      return;
    }
    if (testimonial.trim().length < 20) {
      setError("Write a brief testimonial (at least 20 characters) about your delivery experience.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmitReview?.({ rating, testimonial: testimonial.trim() });
      setRating(0);
      setTestimonial("");
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-sm border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-900 text-charcoal-900 dark:text-ivory-100 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">
            Review Required Before Handover
          </DialogTitle>
          <DialogDescription className="text-charcoal-600 dark:text-charcoal-400">
            Rate <span className="font-semibold text-charcoal-900 dark:text-ivory-100">{agencyName}</span> for{" "}
            <span className="font-semibold text-charcoal-900 dark:text-ivory-100">{projectTitle}</span> to unlock the final source archive download.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2 p-3 rounded-sm border border-ivory-300 dark:border-charcoal-800 bg-ivory-100 dark:bg-charcoal-950">
            <p className="text-xs font-semibold text-charcoal-800 dark:text-ivory-200">
              Your Star Rating (1–5)
            </p>
            <StarRating
              rating={rating}
              interactive
              size="md"
              showReviewCount={false}
              onRate={(value) => setRating(value)}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="review-testimonial"
                className="text-xs font-semibold text-charcoal-800 dark:text-ivory-200"
              >
                Client Testimonial
              </label>
              <span className="text-[11px] font-mono tabular-nums text-charcoal-500 dark:text-charcoal-400">
                {testimonial.trim().length} / 20 min
              </span>
            </div>
            <textarea
              id="review-testimonial"
              rows={4}
              value={testimonial}
              onChange={(e) => setTestimonial(e.target.value)}
              placeholder="Share how the team communicated, delivered milestones, and handled handover..."
              className="w-full px-3 py-2 rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-100 dark:bg-charcoal-950 text-xs text-charcoal-900 dark:text-ivory-100 focus:outline-none focus:ring-1 focus:ring-forest-600"
            />
          </div>

          {error && (
            <p className="text-xs text-destructive bg-destructive/10 border border-destructive/30 rounded-sm px-3 py-2">
              {error}
            </p>
          )}

          <DialogFooter className="pt-1">
            <Button
              type="submit"
              disabled={submitting}
              className="w-full h-10 rounded-sm bg-forest-600 hover:bg-forest-700 text-ivory-50 border border-forest-700 text-xs font-semibold"
            >
              <Download className="w-4 h-4 mr-1.5" />
              Submit Review &amp; Unlock Download
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
