"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Building2, MessageSquareQuote } from "lucide-react";
import { Footer } from "@/_components/landing/Footer";
import { AgencyDetailHeader } from "@/_components/modules/public/AgencyDetailHeader";
import { EmptyState } from "@/_components/shared/EmptyState";
import { getPublicAgencyBySlug } from "@/_lib/auth/apiClient";
import type { PublicAgency } from "@/_lib/auth/session";
import { Navbar } from "@/_components/landing/Navbar";

export default function PublicAgencyProfilePage() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const [agency, setAgency] = useState<PublicAgency | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      setError("Invalid agency slug.");
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);
    getPublicAgencyBySlug(slug)
      .then((res) => {
        if (!active) return;
        setAgency(res.data);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Agency profile could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <div className="min-h-screen bg-ivory-200 dark:bg-charcoal-950 text-charcoal-900 dark:text-ivory-100 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16 px-6 max-w-5xl w-full mx-auto space-y-8">
        {loading ? (
          <div className="h-96 rounded-sm border border-ivory-400 dark:border-charcoal-800 bg-ivory-100 dark:bg-charcoal-900 animate-pulse" />
        ) : error || !agency ? (
          <EmptyState
            icon={Building2}
            title="Agency not found"
            description={error || "We could not find a public storefront matching this agency slug."}
            action={
              <Link
                href="/#agencies"
                className="inline-flex items-center h-9 px-4 rounded-sm bg-forest-600 hover:bg-forest-700 text-ivory-50 text-xs font-semibold border border-forest-700 transition-colors"
              >
                Back to Directory
              </Link>
            }
          />
        ) : (
          <>
            <AgencyDetailHeader agency={agency} />

            <section className="rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-900 p-6 sm:p-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-charcoal-900 dark:text-ivory-100">
                    Client Testimonials
                  </h2>
                  <p className="text-xs text-charcoal-600 dark:text-charcoal-400 mt-0.5">
                    Public reviews are submitted by verified clients after project handover.
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-forest-700 dark:text-forest-400">
                  {(agency.average_rating ?? 0).toFixed(1)} avg · {agency.total_reviews ?? 0} reviews
                </span>
              </div>

              <EmptyState
                icon={MessageSquareQuote}
                title="Public review feed pending"
                description="Aggregate rating summary is live from the public agency endpoint. Individual testimonial entries will appear here once the public reviews API is connected."
              />
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
