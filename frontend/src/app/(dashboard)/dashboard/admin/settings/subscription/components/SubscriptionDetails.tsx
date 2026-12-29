"use client";


import { PLAN_COLORS } from "@/_constants/theme/subscription";
import { SubscriptionPlan } from "@/app/(public)/register/agency/types";

interface SubscriptionDetailsProps {
    subscription: {
        plan: SubscriptionPlan;
        status: string;
    };
}

export default function SubscriptionDetails({ subscription }: SubscriptionDetailsProps) {
    return (
        <div className="relative overflow-hidden rounded-sm border border-ivory-300 bg-gradient-to-r from-gray-900 to-teal-950 p-5 md:col-span-2">
            <div className="absolute -right-12 -top-12 h-32 w-32 rounded-sm bg-forest-600/10 blur-3xl" />

            <div className="relative flex h-full flex-col">
                <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-charcoal-400">
                        Current Plan
                    </p>

                    <span className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        {subscription.status}
                    </span>
                </div>

                <div className="mt-5">
                    <p className={`inline-flex items-center rounded-sm text-xs font-semibold uppercase tracking-wide ${PLAN_COLORS[subscription.plan]}`}>
                        {subscription.plan}
                    </p>

                    <h3 className="mt-3 text-2xl font-bold text-ivory-50">
                        {subscription.plan} Plan
                    </h3>

                    <p className="mt-1 text-sm text-charcoal-400">
                        Your current plan
                    </p>
                </div>

                <div className="mt-8 flex items-center gap-2 text-xs text-charcoal-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-forest-600" />
                    Subscription is currently active
                </div>
            </div>
        </div>
    );
}
