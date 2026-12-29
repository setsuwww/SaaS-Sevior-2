"use client";

import { CalendarDays } from "lucide-react";

import SubscriptionDetails from "./SubscriptionDetails";
import { formatDate } from "../logic/useAdminSubscription";
import { SubscriptionPlan } from "@/app/(public)/register/agency/types";

interface DueDateSubscriptionProps {
    subscription: {
        plan: SubscriptionPlan;
        status: string;
        start_date: string | null;
        end_date: string | null;
    };
    isExpired: boolean;
}

export default function DueDateSubscription({
    subscription,
    isExpired,
}: DueDateSubscriptionProps) {
    return (
        <div className="rounded-sm border border-ivory-300 bg-ivory-50 shadow-xs">
            {/* Header */}
            <div className="border-b border-ivory-300 p-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-forest-50">
                        <CalendarDays className="h-5 w-5 text-forest-600" />
                    </div>

                    <div>
                        <h2 className="font-semibold text-charcoal-900">
                            Subscription Details
                        </h2>

                        <p className="text-sm text-charcoal-500">
                            Your subscription period information
                        </p>
                    </div>
                </div>
            </div>

            {/* Bento */}
            <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-4">
                <SubscriptionDetails
                    subscription={{
                        plan: subscription.plan,
                        status: subscription.status,
                    }}
                />

                {/* Start Date */}
                <div className="rounded-sm border border-ivory-300 bg-ivory-200/70 p-5">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-charcoal-400">
                                Start Date
                            </p>

                            <p className="mt-3 text-xl font-semibold text-charcoal-900">
                                {formatDate(
                                    subscription.start_date,
                                )}
                            </p>

                            <p className="mt-1 text-sm text-charcoal-500">
                                Subscription started
                            </p>
                        </div>

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-ivory-300 bg-ivory-50 text-charcoal-500 shadow-xs">
                            <CalendarDays className="h-4 w-4" />
                        </div>
                    </div>
                </div>

                {/* End Date */}
                <div className="rounded-sm border border-ivory-300 bg-ivory-200/70 p-5">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-charcoal-400">
                                End Date
                            </p>

                            <p
                                className={`mt-3 text-xl font-semibold ${isExpired
                                    ? "text-red-600"
                                    : "text-charcoal-900"
                                    }`}
                            >
                                {formatDate(
                                    subscription.end_date,
                                )}
                            </p>

                            <p className="mt-1 text-sm text-charcoal-500">
                                Subscription expires
                            </p>
                        </div>

                        <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border bg-ivory-50 shadow-xs ${isExpired
                                ? "border-red-200 text-red-500"
                                : "border-ivory-300 text-charcoal-500"
                                }`}
                        >
                            <CalendarDays className="h-4 w-4" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
