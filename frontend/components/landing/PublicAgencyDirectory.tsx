"use client";

import { useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import { getPublicAgencies } from "@/_lib/auth/apiClient";
import type { PublicAgency } from "@/_lib/auth/session";

export function PublicAgencyDirectory() {
  const [agencies, setAgencies] = useState<PublicAgency[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getPublicAgencies()
      .then((res) => {
        if (active) setAgencies(res.data);
      })
      .catch(() => {
        if (active) setAgencies([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading || agencies.length === 0) {
    return null;
  }

  return (
    <section
      id="agencies"
      className="py-20 px-6 bg-ivory-100 dark:bg-charcoal-900 border-b border-ivory-400 dark:border-charcoal-800"
      data-testid="public-agency-directory"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <p className="text-xs font-semibold tracking-wider text-forest-700 dark:text-forest-300 mb-2">
            Public Directory
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal-900 dark:text-ivory-100">
            Registered Agencies
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {agencies.map((agency) => (
            <div
              key={agency.id}
              className="flex items-center gap-3.5 rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-950 p-4 transition-colors hover:border-forest-600 dark:hover:border-forest-500"
              data-testid="public-agency-card"
            >
              <div className="w-10 h-10 rounded-xs bg-forest-100 dark:bg-forest-900/60 border border-forest-200 dark:border-forest-800 text-forest-700 dark:text-forest-300 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-charcoal-900 dark:text-ivory-100 truncate">
                  {agency.name}
                </p>
                <p className="text-xs font-mono text-charcoal-500 dark:text-charcoal-400 truncate">
                  {agency.slug}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
