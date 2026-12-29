import React from "react";
import { useAgencyOnboarding } from "../steps/logic/useAgencyOnboarding";

export function AgencySummaryCard() {
    const { form } = useAgencyOnboarding();

    return (
        <div className="bg-ivory-200 dark:bg-zinc-900/50 rounded-sm p-8 border border-ivory-300 dark:border-charcoal-800">
            <h3 className="text-lg font-bold text-charcoal-900 dark:text-ivory-50 mb-6">Agency Information</h3>

            <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-ivory-300 dark:border-charcoal-800 pb-4">
                    <span className="text-charcoal-500 dark:text-charcoal-400">Agency Name</span>
                    <span className="font-semibold text-charcoal-900 dark:text-ivory-50">{form.agency_name || "—"}</span>
                </div>
                <div className="flex items-center justify-between border-b border-ivory-300 dark:border-charcoal-800 pb-4">
                    <span className="text-charcoal-500 dark:text-charcoal-400">Owner</span>
                    <span className="font-semibold text-charcoal-900 dark:text-ivory-50">{form.full_name || "—"}</span>
                </div>
                <div className="flex items-center justify-between border-b border-ivory-300 dark:border-charcoal-800 pb-4">
                    <span className="text-charcoal-500 dark:text-charcoal-400">Email</span>
                    <span className="font-semibold text-charcoal-900 dark:text-ivory-50">{form.email || "—"}</span>
                </div>
                <div className="flex items-center justify-between border-b border-ivory-300 dark:border-charcoal-800 pb-4">
                    <span className="text-charcoal-500 dark:text-charcoal-400">Website</span>
                    <span className="font-semibold text-charcoal-900 dark:text-ivory-50">{form.website || "—"}</span>
                </div>
                <div className="flex items-center justify-between pt-2">
                    <span className="text-charcoal-500 dark:text-charcoal-400">Logo</span>
                    <span className="text-sm text-charcoal-400 italic">No logo uploaded</span>
                </div>
            </div>
        </div>
    );
}
