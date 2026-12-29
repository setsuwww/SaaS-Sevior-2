import React from "react";
import { Button } from "@/_components/ui/button";
import { useRouter } from "next/navigation";
import { useAgencyOnboarding } from "../steps/logic/useAgencyOnboarding";

export function FooterActions() {
    const { step, form, nextStep, previousStep, submitAgency } = useAgencyOnboarding();
    const router = useRouter();

    return (
        <div className="dark:bg-zinc-900 border-t border-ivory-300 dark:border-charcoal-800 p-8 flex items-center justify-between">
            <Button
                type="button"
                variant="ghost"
                onClick={step === 1 ? () => router.push("/register") : previousStep}
                className="bg-ivory-100 hover:bg-ivory-300 text-charcoal-700"
            >
                {step === 1 ? "Cancel" : "Back"}
            </Button>

            {step < 3 ? (
                <Button
                    type="button"
                    onClick={nextStep}
                    disabled={step === 2 && !form.subscription_plan}
                    className="bg-forest-600 border border-forest-700 hover:bg-forest-700 text-ivory-50 font-semibold"
                >
                    Continue
                </Button>
            ) : (
                <Button
                    type="button"
                    onClick={submitAgency}
                    className="bg-forest-600 border border-forest-700 hover:bg-forest-700 text-ivory-50 font-semibold"
                >
                    Create Agency
                </Button>
            )}
        </div>
    );
}
