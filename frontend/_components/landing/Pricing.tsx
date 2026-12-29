import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/_components/ui/button";
import { plans } from "@/_constants/template/plans";

export function Pricing() {
  return (
    <section
      id="pricing"
      className="py-24 bg-ivory-100 dark:bg-charcoal-900 border-b border-ivory-400 dark:border-charcoal-800"
    >
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs font-semibold tracking-wider text-forest-700 dark:text-forest-300 mb-3">
            Pricing Plans
          </p>
          <h2 className="text-3xl md:text-5xl font-extrabold text-charcoal-900 dark:text-ivory-100 mb-5 leading-tight text-balance">
            Create your agency workspace. Scale without limits.
          </h2>
          <p className="text-charcoal-600 dark:text-charcoal-300 text-base md:text-lg">
            Choose the plan that fits your team size, from solo technical leads to multi-team agencies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch max-w-5xl mx-auto">
          {plans.map((plan, index) => {
            const isPro = index === 1;

            return (
              <div
                key={plan.name}
                className={`relative flex flex-col p-8 rounded-sm border transition-colors ${
                  isPro
                    ? "bg-charcoal-900 dark:bg-forest-900 text-ivory-100 border-forest-600"
                    : "bg-ivory-50 dark:bg-charcoal-950 text-charcoal-900 dark:text-ivory-100 border-ivory-400 dark:border-charcoal-700"
                }`}
              >
                {isPro && (
                  <p className="text-xs font-semibold tracking-wider text-forest-300 mb-3">
                    Most Popular
                  </p>
                )}

                <div className="mb-6">
                  <h3 className={`text-2xl font-bold mb-2 ${isPro ? "text-ivory-50" : "text-charcoal-900 dark:text-ivory-100"}`}>
                    {plan.name}
                  </h3>
                  <p className={`text-sm min-h-10 ${isPro ? "text-ivory-300" : "text-charcoal-600 dark:text-charcoal-400"}`}>
                    {plan.description}
                  </p>
                </div>

                <div className="mb-8 pb-6 border-b border-current/15 flex items-baseline">
                  <span className={`text-4xl font-extrabold font-mono tabular-nums ${isPro ? "text-ivory-50" : "text-charcoal-900 dark:text-ivory-100"}`}>
                    {plan.price}
                  </span>
                  <span className={`text-sm font-medium ml-2 ${isPro ? "text-ivory-300" : "text-charcoal-500 dark:text-charcoal-400"}`}>
                    {plan.period}
                  </span>
                </div>

                <div className="flex-1 space-y-3.5 mb-8">
                  {plan.features.map((feature) => (
                    <div key={feature.name} className="flex items-start gap-3">
                      {feature.included ? (
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isPro ? "text-forest-400" : "text-forest-600 dark:text-forest-400"
                          }`}
                        />
                      ) : (
                        <XCircle
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isPro ? "text-charcoal-500" : "text-ivory-500 dark:text-charcoal-600"
                          }`}
                        />
                      )}
                      <span
                        className={`text-sm ${
                          feature.included
                            ? isPro
                              ? "text-ivory-100 font-medium"
                              : "text-charcoal-800 dark:text-ivory-200 font-medium"
                            : isPro
                              ? "text-charcoal-400"
                              : "text-charcoal-400 dark:text-charcoal-500"
                        }`}
                      >
                        {feature.name}
                      </span>
                    </div>
                  ))}
                </div>

                <Link href="/register/agency" className="mt-auto">
                  <Button
                    className={`w-full h-11 rounded-sm text-sm font-semibold transition-colors ${
                      isPro
                        ? "bg-forest-600 hover:bg-forest-500 text-ivory-50 border border-forest-500"
                        : "bg-charcoal-900 hover:bg-forest-600 text-ivory-50 dark:bg-ivory-200 dark:text-charcoal-900 dark:hover:bg-forest-600 dark:hover:text-ivory-50"
                    }`}
                  >
                    {plan.buttonText}
                  </Button>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
