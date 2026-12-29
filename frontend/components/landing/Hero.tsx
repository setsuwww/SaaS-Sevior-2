"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, FolderKanban, GitBranch, ShieldCheck } from "lucide-react";

const sampleStages = [
  { label: "Requirement", count: 4, width: "w-1/4" },
  { label: "Development", count: 7, width: "w-3/4" },
  { label: "Testing", count: 3, width: "w-1/2" },
  { label: "Build & Handover", count: 2, width: "w-1/3" },
];

export function Hero() {
  return (
    <section className="relative pt-32 pb-20 md:pt-44 md:pb-28 bg-snow-200 dark:bg-espresso-950 border-b border-snow-400 dark:border-espresso-800">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-stretch">
          {/* Text Column */}
          <div className="lg:col-span-6 flex flex-col justify-center text-left">
            <p className="text-xs font-semibold tracking-wider text-brown-700 dark:text-brown-300 mb-4">
              Multi-Tenant Agency Operations
            </p>

            <h1 className="text-4xl md:text-5xl lg:text-[3.5rem] font-extrabold text-espresso-900 dark:text-snow-100 tracking-tight leading-[1.12] mb-6 text-balance">
              Run every client project with strict isolation and precision.
            </h1>

            <p className="text-base md:text-lg text-espresso-600 dark:text-espresso-300 mb-8 max-w-xl leading-relaxed">
              Sevior connects agency owners, developers, and clients in one structured workspace—from project proposals and Git activity tracking to final handover and billing.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link href="/register">
                <Button
                  size="lg"
                  className="w-full sm:w-auto h-12 px-7 text-snow-50 text-sm font-semibold bg-brown-600 hover:bg-brown-700 rounded-sm border border-brown-700 transition-colors"
                >
                  Create Agency Workspace
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="#services">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto h-12 px-7 text-sm font-semibold rounded-sm border-snow-500 bg-snow-100 hover:bg-snow-300 text-espresso-900 dark:border-espresso-700 dark:bg-espresso-900 dark:hover:bg-espresso-800 dark:text-snow-100 transition-colors"
                >
                  Explore Capabilities
                </Button>
              </Link>
            </div>

            <div className="mt-10 pt-6 border-t border-snow-400 dark:border-espresso-800 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-espresso-600 dark:text-espresso-300">
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brown-600 dark:text-brown-400" />
                Strict agency_id tenant isolation
              </span>
              <span className="text-snow-500 dark:text-espresso-600" aria-hidden="true">·</span>
              <span className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-brown-600 dark:text-brown-400" />
                Track-only GitHub webhook logs
              </span>
            </div>
          </div>

          {/* Structured Preview Frame */}
          <div className="lg:col-span-6 flex items-center">
            <div className="w-full rounded-sm bg-snow-50 dark:bg-espresso-900 border border-snow-400 dark:border-espresso-700 overflow-hidden">
              <div className="px-5 py-3.5 bg-snow-100 dark:bg-espresso-800 border-b border-snow-400 dark:border-espresso-700 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-espresso-700 dark:text-snow-200">
                  <FolderKanban className="w-4 h-4 text-brown-600 dark:text-brown-400" />
                  <span>Workspace Overview</span>
                </div>
                <span className="text-xs font-mono tabular-nums text-espresso-500 dark:text-espresso-400">
                  agency_scoped
                </span>
              </div>

              <div className="p-6 space-y-6">
                <div className="grid grid-cols-3 gap-4 border-b border-snow-300 dark:border-espresso-800 pb-6">
                  <div>
                    <p className="text-xs text-espresso-500 dark:text-espresso-400 mb-1">Active Projects</p>
                    <p className="text-2xl font-bold font-mono tabular-nums text-espresso-900 dark:text-snow-100">16</p>
                  </div>
                  <div className="border-l border-snow-300 dark:border-espresso-800 pl-4">
                    <p className="text-xs text-espresso-500 dark:text-espresso-400 mb-1">Delivery Stages</p>
                    <p className="text-2xl font-bold font-mono tabular-nums text-espresso-900 dark:text-snow-100">8</p>
                  </div>
                  <div className="border-l border-snow-300 dark:border-espresso-800 pl-4">
                    <p className="text-xs text-espresso-500 dark:text-espresso-400 mb-1">Isolated Roles</p>
                    <p className="text-2xl font-bold font-mono tabular-nums text-brown-600 dark:text-brown-400">4</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {sampleStages.map((stage) => (
                    <div key={stage.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-espresso-800 dark:text-snow-200">{stage.label}</span>
                        <span className="font-mono tabular-nums text-espresso-500 dark:text-espresso-400">{stage.count} projects</span>
                      </div>
                      <div className="h-2 w-full bg-snow-200 dark:bg-espresso-800 rounded-xs overflow-hidden">
                        <div className={`h-full bg-brown-600 dark:bg-brown-500 rounded-xs ${stage.width}`} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-snow-300 dark:border-espresso-800 flex items-center justify-between text-xs text-espresso-600 dark:text-espresso-300">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-brown-600 inline-block" aria-hidden="true" />
                    Tenant guard active
                  </span>
                  <span className="font-mono tabular-nums text-espresso-500 dark:text-espresso-400">
                    RBAC · JWT · HttpOnly
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
