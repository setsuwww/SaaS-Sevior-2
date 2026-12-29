"use client";

import Link from "next/link";
import { Building2, User, Check, ArrowLeft } from "lucide-react";

export default function RegisterSelectionPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-ivory-200 dark:bg-charcoal-950 p-4 sm:p-6 lg:p-8 selection:bg-forest-600/20">
      {/* Back Navigation */}
      <div className="w-full max-w-4xl mx-auto mb-8 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center text-sm font-medium text-charcoal-600 dark:text-charcoal-300 hover:text-forest-600 dark:hover:text-forest-300 transition-colors rounded-sm p-1 -ml-1"
          aria-label="Return to homepage"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>
        <span className="text-lg font-extrabold tracking-tight text-charcoal-900 dark:text-ivory-100">
          Sevior<span className="text-forest-600">.</span>
        </span>
      </div>

      {/* Heading */}
      <div className="text-center mb-10 max-w-xl">
        <p className="text-xs font-semibold tracking-wider text-forest-700 dark:text-forest-300 mb-2">
          Account Onboarding
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-charcoal-900 dark:text-ivory-100 tracking-tight">
          Choose your workspace role
        </h1>
        <p className="text-charcoal-600 dark:text-charcoal-300 mt-3 text-base">
          Select how you will collaborate inside Sevior.
        </p>
      </div>

      {/* Role Cards */}
      <div className="grid md:grid-cols-2 gap-6 max-w-4xl w-full mx-auto items-stretch">
        {/* Agency Owner Card */}
        <Link href="/register/agency" className="group block w-full outline-none">
          <div className="h-full bg-charcoal-900 dark:bg-forest-900 text-ivory-100 rounded-sm p-8 flex flex-col border border-charcoal-800 dark:border-forest-700 transition-colors group-hover:border-forest-500">
            <div className="w-11 h-11 bg-forest-600 rounded-xs flex items-center justify-center mb-6">
              <Building2 className="w-5 h-5 text-ivory-50" />
            </div>

            <h2 className="text-2xl font-bold mb-2 tracking-tight text-ivory-50">
              Agency Owner
            </h2>
            <p className="text-sm text-ivory-300 mb-6">
              Provision a dedicated multi-tenant workspace for your engineering team.
            </p>

            <div className="space-y-3 mb-8 flex-1">
              {[
                "Manage developers and team assignments",
                "Approve or decline incoming client requests",
                "Create and track project invoices",
                "Monitor sequential delivery stages",
                "Full tenant isolation under your agency",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5 text-ivory-100">
                  <Check className="w-4 h-4 text-forest-400 shrink-0 mt-0.5" />
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>

            <div className="w-full bg-forest-600 group-hover:bg-forest-500 text-ivory-50 font-semibold py-3 px-6 rounded-sm transition-colors text-sm text-center border border-forest-500">
              Continue as Agency Owner
            </div>
          </div>
        </Link>

        {/* Client Card */}
        <Link href="/register/client" className="group block w-full outline-none">
          <div className="h-full bg-ivory-50 dark:bg-charcoal-900 border border-ivory-400 dark:border-charcoal-700 rounded-sm p-8 flex flex-col transition-colors group-hover:border-forest-600">
            <div className="w-11 h-11 bg-forest-100 dark:bg-forest-900/60 border border-forest-200 dark:border-forest-800 text-forest-700 dark:text-forest-300 rounded-xs flex items-center justify-center mb-6">
              <User className="w-5 h-5" />
            </div>

            <h2 className="text-2xl font-bold text-charcoal-900 dark:text-ivory-100 mb-2 tracking-tight">
              Client
            </h2>
            <p className="text-sm text-charcoal-600 dark:text-charcoal-300 mb-6">
              Connect with registered agencies to submit requests and track progress.
            </p>

            <div className="space-y-3 mb-8 flex-1">
              {[
                "Browse registered partner agencies",
                "Submit new project proposals",
                "Track live milestones and Git activity",
                "Receive handover archive and documentation",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5 text-charcoal-700 dark:text-ivory-200">
                  <Check className="w-4 h-4 text-forest-600 dark:text-forest-400 shrink-0 mt-0.5" />
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>

            <div className="w-full bg-charcoal-900 group-hover:bg-forest-600 dark:bg-ivory-200 dark:text-charcoal-900 dark:group-hover:bg-forest-600 dark:group-hover:text-ivory-50 text-ivory-50 font-semibold py-3 px-6 rounded-sm transition-colors text-sm text-center">
              Continue as Client
            </div>
          </div>
        </Link>
      </div>

      <p className="mt-10 text-sm text-charcoal-600 dark:text-charcoal-400">
        Already have an account?{" "}
        <Link href="/login" className="text-forest-700 dark:text-forest-400 font-semibold hover:underline">
          Sign In
        </Link>
      </p>
    </div>
  );
}
