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
      className="py-20 px-6 bg-snow-100 dark:bg-espresso-900 border-b border-snow-400 dark:border-espresso-800"
      data-testid="public-agency-directory"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <p className="text-xs font-semibold tracking-wider text-brown-700 dark:text-brown-300 mb-2">
            Public Directory
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-espresso-900 dark:text-snow-100">
            Registered Agencies
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {agencies.map((agency) => (
            <div
              key={agency.id}
              className="flex items-center gap-3.5 rounded-sm border border-snow-400 dark:border-espresso-700 bg-snow-50 dark:bg-espresso-950 p-4 transition-colors hover:border-brown-600 dark:hover:border-brown-500"
              data-testid="public-agency-card"
            >
              <div className="w-10 h-10 rounded-xs bg-brown-100 dark:bg-brown-900/60 border border-brown-200 dark:border-brown-800 text-brown-700 dark:text-brown-300 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-espresso-900 dark:text-snow-100 truncate">
                  {agency.name}
                </p>
                <p className="text-xs font-mono text-espresso-500 dark:text-espresso-400 truncate">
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
