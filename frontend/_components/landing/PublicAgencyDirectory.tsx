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
      className="py-16 px-6 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800"
      data-testid="public-agency-directory"
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 mb-2">
            Public Directory
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Registered Agencies
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {agencies.map((agency) => (
            <div
              key={agency.id}
              className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
              data-testid="public-agency-card"
            >
              <div className="w-10 h-10 rounded-lg bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-slate-900 dark:text-white truncate">
                  {agency.name}
                </p>
                <p className="text-xs font-mono text-slate-500 truncate">{agency.slug}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
