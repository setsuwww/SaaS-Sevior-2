import { Building2 } from "lucide-react";
import { useAgencyOnboarding } from "./logic/useAgencyOnboarding";
import { AgencySummaryCard } from "../components/AgencySummaryCard";
import { PlanSummaryCard } from "../components/PlanSummaryCard";

export function StepReview() {
    const { submitting, submittingStatus, errors } = useAgencyOnboarding();

    if (submitting) {
        const isCreating = submittingStatus === "creating";
        const isSigningIn = submittingStatus === "signing_in";

        return (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="flex flex-col items-center justify-center py-16 text-center animate-in fade-in zoom-in duration-500">
                    <div className="w-16 h-16 rounded-sm bg-forest-100 dark:bg-forest-900/50 flex items-center justify-center mb-6 animate-pulse">
                        <Building2 className="w-8 h-8 text-forest-600 dark:text-forest-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-charcoal-900 dark:text-ivory-50 mb-2">
                        {isCreating ? "Creating your account..." : "Automatically signing in..."}
                    </h3>
                    <p className="text-charcoal-500 dark:text-charcoal-400 max-w-md">
                        {isCreating
                            ? "We are setting up your workspace, provisioning resources, and preparing your dashboard."
                            : "Securing your session and redirecting you to the dashboard..."}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            {errors.submit && (
                <div className="p-4 rounded-sm bg-red-50 border border-red-200 text-red-600 dark:bg-red-900/20 dark:border-red-900/50 dark:text-red-400">
                    {errors.submit}
                </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
                <AgencySummaryCard />
                <PlanSummaryCard />
            </div>
        </div>
    );
}
