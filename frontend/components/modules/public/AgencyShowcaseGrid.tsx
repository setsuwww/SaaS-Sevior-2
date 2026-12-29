"use client";

import { useEffect, useState } from "react";
import { Building2, Search } from "lucide-react";
import { getPublicAgencies } from "@/_lib/auth/apiClient";
import type { PublicAgency } from "@/_lib/auth/session";
import { Input } from "@/components/ui";
import { AgencyCard } from "@/components/shared/AgencyCard";
import { EmptyState } from "@/components/shared/EmptyState";

export function AgencyShowcaseGrid() {
  const [agencies, setAgencies] = useState<PublicAgency[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getPublicAgencies()
      .then((res) => {
        if (!active) return;
        setAgencies(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (!active) return;
        setError("Unable to reach the agency directory API right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = agencies.filter(
    (agency) =>
      !normalizedQuery ||
      agency.name.toLowerCase().includes(normalizedQuery) ||
      agency.slug.toLowerCase().includes(normalizedQuery) ||
      (agency.description || "").toLowerCase().includes(normalizedQuery)
  );

  return (
    <section
      id="agencies"
      className="py-20 px-6 bg-snow-100 dark:bg-espresso-900 border-b border-snow-400 dark:border-espresso-800"
      data-testid="public-agency-directory"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-wider text-brown-700 dark:text-brown-300 mb-2">
              Public Directory
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-espresso-900 dark:text-snow-100">
              Registered Agencies
            </h2>
            <p className="text-sm text-espresso-600 dark:text-espresso-300 mt-1.5 max-w-xl">
              Browse verified software agencies, review ratings, and inspect studio portfolios before submitting a project request.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-espresso-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search agencies..."
              aria-label="Search registered agencies"
              className="pl-9 h-10 rounded-sm bg-snow-50 dark:bg-espresso-950 border-snow-400 dark:border-espresso-700 text-espresso-900 dark:text-snow-100"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-80 rounded-sm border border-snow-300 dark:border-espresso-800 bg-snow-50 dark:bg-espresso-950 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon={Building2}
            title="Agency directory unavailable"
            description={error}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No matching agencies"
            description={
              agencies.length === 0
                ? "Run the backend seeder to populate Nusantara Digital Studio and Garuda Creative Labs."
                : "Try adjusting your search term to see registered agencies."
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filtered.map((agency) => (
              <AgencyCard key={agency.id} agency={agency} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
