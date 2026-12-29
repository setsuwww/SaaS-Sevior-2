import React from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useAgencyOnboarding } from "../steps/logic/useAgencyOnboarding";

export function FooterActions() {
    const { step, form, nextStep, previousStep, submitAgency } = useAgencyOnboarding();
    const router = useRouter();

    return (
        <div className="dark:bg-zinc-900 border-t border-snow-300 dark:border-espresso-800 p-8 flex items-center justify-between">
            <Button
                type="button"
                variant="ghost"
                onClick={step === 1 ? () => router.push("/register") : previousStep}
                className="bg-snow-100 hover:bg-snow-300 text-espresso-700"
            >
                {step === 1 ? "Cancel" : "Back"}
            </Button>

            {step < 3 ? (
                <Button
                    type="button"
                    onClick={nextStep}
                    disabled={step === 2 && !form.subscription_plan}
                    className="bg-brown-600 border border-brown-700 hover:bg-brown-700 text-snow-50 font-semibold"
                >
                    Continue
                </Button>
            ) : (
                <Button
                    type="button"
                    onClick={submitAgency}
                    className="bg-brown-600 border border-brown-700 hover:bg-brown-700 text-snow-50 font-semibold"
                >
                    Create Agency
                </Button>
            )}
        </div>
    );
}
