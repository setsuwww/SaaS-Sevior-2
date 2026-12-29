"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Building2, Mail, Phone } from "lucide-react";
import type { PublicAgency } from "@/_lib/auth/session";
import { StarRating } from "./StarRating";

function safeExternalUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return null;
}

interface AgencyCardProps {
  agency: PublicAgency;
}

export function AgencyCard({ agency }: AgencyCardProps) {
  const [bannerError, setBannerError] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const portfolioHref = safeExternalUrl(agency.portfolio_url);
  const rating = typeof agency.average_rating === "number" ? agency.average_rating : 0;
  const totalReviews = typeof agency.total_reviews === "number" ? agency.total_reviews : 0;

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-900 transition-colors hover:border-forest-600 dark:hover:border-forest-500"
      data-testid="public-agency-card"
    >
      {/* Banner */}
      <div className="relative h-40 w-full bg-charcoal-900 overflow-hidden border-b border-ivory-300 dark:border-charcoal-800">
        {agency.banner_url && !bannerError ? (
          <img
            src={agency.banner_url}
            alt={`${agency.name} studio banner`}
            referrerPolicy="no-referrer"
            onError={() => setBannerError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-charcoal-900 via-forest-900 to-charcoal-800 flex items-center justify-center">
            <Building2 className="w-8 h-8 text-ivory-300/60" />
          </div>
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-charcoal-950/65 via-transparent to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-5 pt-0">
        {/* Logo + Header */}
        <div className="flex items-end gap-3 -mt-7 relative z-10 mb-3">
          <div className="w-14 h-14 rounded-sm border-2 border-ivory-50 dark:border-charcoal-900 bg-ivory-200 dark:bg-charcoal-800 overflow-hidden shrink-0 flex items-center justify-center">
            {agency.logo_url && !logoError ? (
              <img
                src={agency.logo_url}
                alt={`${agency.name} logo`}
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-base font-extrabold text-forest-700 dark:text-forest-300">
                {agency.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0 pb-0.5">
            <Link
              href={`/agencies/${encodeURIComponent(agency.slug)}`}
              className="block font-bold text-base text-charcoal-900 dark:text-ivory-100 hover:text-forest-600 dark:hover:text-forest-300 truncate transition-colors"
            >
              {agency.name}
            </Link>
            <p className="text-xs font-mono text-charcoal-500 dark:text-charcoal-400 truncate">
              {agency.slug}
            </p>
          </div>
        </div>

        {/* Rating */}
        <div className="mb-3">
          <StarRating rating={rating} totalReviews={totalReviews} />
        </div>

        {/* Description */}
        <p className="text-sm text-charcoal-600 dark:text-charcoal-300 leading-relaxed line-clamp-3 mb-4 flex-1">
          {agency.description || "Verified multi-tenant software agency operating on Sevior."}
        </p>

        {/* Contact Metadata (clean unboxed text) */}
        {(agency.phone || agency.email) && (
          <div className="space-y-1.5 pt-3 border-t border-ivory-300 dark:border-charcoal-800 mb-4 text-xs text-charcoal-600 dark:text-charcoal-300">
            {agency.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-forest-600 dark:text-forest-400 shrink-0" />
                <span className="font-mono tabular-nums truncate">{agency.phone}</span>
              </div>
            )}
            {agency.email && (
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-forest-600 dark:text-forest-400 shrink-0" />
                <span className="truncate">{agency.email}</span>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 mt-auto">
          <Link
            href={`/agencies/${encodeURIComponent(agency.slug)}`}
            className="flex-1 inline-flex items-center justify-center h-9 px-3 rounded-sm bg-forest-600 hover:bg-forest-700 text-ivory-50 text-xs font-semibold border border-forest-700 transition-colors whitespace-nowrap"
          >
            View Profile
          </Link>
          {portfolioHref && (
            <a
              href={portfolioHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center h-9 px-3 rounded-sm border border-ivory-500 dark:border-charcoal-600 bg-ivory-100 hover:bg-ivory-200 dark:bg-charcoal-800 dark:hover:bg-charcoal-700 text-charcoal-900 dark:text-ivory-100 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Portfolio
              <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
