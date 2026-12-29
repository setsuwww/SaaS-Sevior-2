"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Building2, Mail, Phone } from "lucide-react";
import type { PublicAgency } from "@/_lib/auth/session";
import { StarRating } from "@/_components/shared/StarRating";

function safeExternalUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return null;
}

interface AgencyDetailHeaderProps {
  agency: PublicAgency;
}

export function AgencyDetailHeader({ agency }: AgencyDetailHeaderProps) {
  const [bannerError, setBannerError] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const portfolioHref = safeExternalUrl(agency.portfolio_url);

  return (
    <section className="bg-ivory-50 dark:bg-charcoal-900 border border-ivory-400 dark:border-charcoal-700 rounded-sm overflow-hidden">
      {/* Banner */}
      <div className="relative h-56 sm:h-72 w-full bg-charcoal-900 overflow-hidden border-b border-ivory-300 dark:border-charcoal-800">
        {agency.banner_url && !bannerError ? (
          <img
            src={agency.banner_url}
            alt={`${agency.name} banner`}
            referrerPolicy="no-referrer"
            onError={() => setBannerError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-charcoal-900 via-forest-900 to-charcoal-800 flex items-center justify-center">
            <Building2 className="w-12 h-12 text-ivory-300/60" />
          </div>
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-charcoal-950/75 via-charcoal-950/20 to-transparent"
          aria-hidden="true"
        />
        <Link
          href="/#agencies"
          className="absolute top-4 left-4 inline-flex items-center gap-1.5 h-9 px-3 rounded-sm bg-ivory-50/95 hover:bg-ivory-100 text-charcoal-900 text-xs font-semibold border border-ivory-400 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Agencies
        </Link>
      </div>

      {/* Profile Header Body */}
      <div className="p-6 sm:p-8 pt-0">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 -mt-10 relative z-10 mb-6">
          <div className="flex items-end gap-4">
            <div className="w-20 h-20 rounded-sm border-2 border-ivory-50 dark:border-charcoal-900 bg-ivory-200 dark:bg-charcoal-800 overflow-hidden shrink-0 flex items-center justify-center">
              {agency.logo_url && !logoError ? (
                <img
                  src={agency.logo_url}
                  alt={`${agency.name} logo`}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xl font-extrabold text-forest-700 dark:text-forest-300">
                  {agency.name.slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div className="pb-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal-900 dark:text-ivory-100">
                {agency.name}
              </h1>
              <p className="text-xs font-mono text-charcoal-500 dark:text-charcoal-400">
                {agency.slug}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {portfolioHref && (
              <a
                href={portfolioHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center h-10 px-4 rounded-sm border border-ivory-500 bg-ivory-100 hover:bg-ivory-200 text-charcoal-900 dark:border-charcoal-600 dark:bg-charcoal-800 dark:text-ivory-100 text-xs font-semibold transition-colors"
              >
                Visit Portfolio
                <ArrowUpRight className="w-3.5 h-3.5 ml-1.5" />
              </a>
            )}
            <Link
              href="/register/client"
              className="inline-flex items-center h-10 px-4 rounded-sm bg-forest-600 hover:bg-forest-700 text-ivory-50 border border-forest-700 text-xs font-semibold transition-colors"
            >
              Submit Project Request
            </Link>
          </div>
        </div>

        <div className="mb-5">
          <StarRating
            rating={agency.average_rating ?? 0}
            totalReviews={agency.total_reviews ?? 0}
            size="md"
          />
        </div>

        <p className="text-sm sm:text-base text-charcoal-700 dark:text-ivory-200 leading-relaxed max-w-3xl mb-6">
          {agency.description || "Verified multi-tenant engineering agency operating on Sevior."}
        </p>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-5 border-t border-ivory-300 dark:border-charcoal-800 text-xs text-charcoal-600 dark:text-charcoal-300">
          {agency.phone && (
            <span className="inline-flex items-center gap-2 font-mono tabular-nums">
              <Phone className="w-3.5 h-3.5 text-forest-600 dark:text-forest-400" />
              {agency.phone}
            </span>
          )}
          {agency.email && (
            <span className="inline-flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-forest-600 dark:text-forest-400" />
              {agency.email}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
