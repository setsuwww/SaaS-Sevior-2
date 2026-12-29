import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { plans } from "@/_constants/template/plans";

export function Pricing() {
  return (
    <section
      id="pricing"
      className="py-24 bg-snow-100 dark:bg-espresso-900 border-b border-snow-400 dark:border-espresso-800"
    >
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs font-semibold tracking-wider text-brown-700 dark:text-brown-300 mb-3">
            Pricing Plans
          </p>
          <h2 className="text-3xl md:text-5xl font-extrabold text-espresso-900 dark:text-snow-100 mb-5 leading-tight text-balance">
            Create your agency workspace. Scale without limits.
          </h2>
          <p className="text-espresso-600 dark:text-espresso-300 text-base md:text-lg">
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
                    ? "bg-espresso-900 dark:bg-brown-900 text-snow-100 border-brown-600"
                    : "bg-snow-50 dark:bg-espresso-950 text-espresso-900 dark:text-snow-100 border-snow-400 dark:border-espresso-700"
                }`}
              >
                {isPro && (
                  <p className="text-xs font-semibold tracking-wider text-brown-300 mb-3">
                    Most Popular
                  </p>
                )}

                <div className="mb-6">
                  <h3 className={`text-2xl font-bold mb-2 ${isPro ? "text-snow-50" : "text-espresso-900 dark:text-snow-100"}`}>
                    {plan.name}
                  </h3>
                  <p className={`text-sm min-h-10 ${isPro ? "text-snow-300" : "text-espresso-600 dark:text-espresso-400"}`}>
                    {plan.description}
                  </p>
                </div>

                <div className="mb-8 pb-6 border-b border-current/15 flex items-baseline">
                  <span className={`text-4xl font-extrabold font-mono tabular-nums ${isPro ? "text-snow-50" : "text-espresso-900 dark:text-snow-100"}`}>
                    {plan.price}
                  </span>
                  <span className={`text-sm font-medium ml-2 ${isPro ? "text-snow-300" : "text-espresso-500 dark:text-espresso-400"}`}>
                    {plan.period}
                  </span>
                </div>

                <div className="flex-1 space-y-3.5 mb-8">
                  {plan.features.map((feature) => (
                    <div key={feature.name} className="flex items-start gap-3">
                      {feature.included ? (
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isPro ? "text-brown-400" : "text-brown-600 dark:text-brown-400"
                          }`}
                        />
                      ) : (
                        <XCircle
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isPro ? "text-espresso-500" : "text-snow-500 dark:text-espresso-600"
                          }`}
                        />
                      )}
                      <span
                        className={`text-sm ${
                          feature.included
                            ? isPro
                              ? "text-snow-100 font-medium"
                              : "text-espresso-800 dark:text-snow-200 font-medium"
                            : isPro
                              ? "text-espresso-400"
                              : "text-espresso-400 dark:text-espresso-500"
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
                        ? "bg-brown-600 hover:bg-brown-500 text-snow-50 border border-brown-500"
                        : "bg-espresso-900 hover:bg-brown-600 text-snow-50 dark:bg-snow-200 dark:text-espresso-900 dark:hover:bg-brown-600 dark:hover:text-snow-50"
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
