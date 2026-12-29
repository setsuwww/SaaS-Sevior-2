"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Building2, MessageSquareQuote } from "lucide-react";
import { Footer } from "@/components/landing/Footer";
import { AgencyDetailHeader } from "@/components/modules/public/AgencyDetailHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { getPublicAgencyBySlug } from "@/_lib/auth/apiClient";
import type { PublicAgency } from "@/_lib/auth/session";
import { Navbar } from "@/components/landing/Navbar";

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
    <div className="min-h-screen bg-snow-200 dark:bg-espresso-950 text-espresso-900 dark:text-snow-100 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16 px-6 max-w-5xl w-full mx-auto space-y-8">
        {loading ? (
          <div className="h-96 rounded-sm border border-snow-400 dark:border-espresso-800 bg-snow-100 dark:bg-espresso-900 animate-pulse" />
        ) : error || !agency ? (
          <EmptyState
            icon={Building2}
            title="Agency not found"
            description={error || "We could not find a public storefront matching this agency slug."}
            action={
              <Link
                href="/#agencies"
                className="inline-flex items-center h-9 px-4 rounded-sm bg-brown-600 hover:bg-brown-700 text-snow-50 text-xs font-semibold border border-brown-700 transition-colors"
              >
                Back to Directory
              </Link>
            }
          />
        ) : (
          <>
            <AgencyDetailHeader agency={agency} />

            <section className="rounded-sm border border-snow-400 dark:border-espresso-700 bg-snow-50 dark:bg-espresso-900 p-6 sm:p-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-espresso-900 dark:text-snow-100">
                    Client Testimonials
                  </h2>
                  <p className="text-xs text-espresso-600 dark:text-espresso-400 mt-0.5">
                    Public reviews are submitted by verified clients after project handover.
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-brown-700 dark:text-brown-400">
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
