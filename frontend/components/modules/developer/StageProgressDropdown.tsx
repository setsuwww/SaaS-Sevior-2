"use client";

import { useState } from "react";
import { Check, ChevronRight } from "lucide-react";

export const LIFECYCLE_STAGES = [
  "Succeed",
  "Requirement",
  "Schema & UI/UX",
  "Initialization",
  "Development",
  "Testing",
  "Build",
  "Done",
] as const;

export type LifecycleStage = (typeof LIFECYCLE_STAGES)[number];

interface StageProgressDropdownProps {
  currentStage: LifecycleStage;
  disabled?: boolean;
  onStageChange?: (nextStage: LifecycleStage) => Promise<void> | void;
}

export function StageProgressDropdown({
  currentStage,
  disabled = false,
  onStageChange,
}: StageProgressDropdownProps) {
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentIndex = LIFECYCLE_STAGES.indexOf(currentStage);
  const nextStage =
    currentIndex >= 0 && currentIndex < LIFECYCLE_STAGES.length - 1
      ? LIFECYCLE_STAGES[currentIndex + 1]
      : null;

  const handleChange = async (value: string) => {
    const target = value as LifecycleStage;
    const targetIndex = LIFECYCLE_STAGES.indexOf(target);
    if (targetIndex !== currentIndex + 1) {
      setError("Stages must advance sequentially without skipping steps.");
      return;
    }
    setError(null);
    setUpdating(true);
    try {
      await onStageChange?.(target);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to advance stage.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-3 rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-900 p-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-forest-700 dark:text-forest-400">
            Sequential Lifecycle Stage
          </p>
          <p className="text-sm font-bold text-charcoal-900 dark:text-ivory-100 mt-0.5">
            {currentStage}
            <span className="ml-2 font-mono text-xs font-normal text-charcoal-500 dark:text-charcoal-400">
              ({currentIndex + 1}/{LIFECYCLE_STAGES.length})
            </span>
          </p>
        </div>

        <select
          value={currentStage}
          disabled={disabled || updating || !nextStage}
          onChange={(e) => void handleChange(e.target.value)}
          aria-label="Advance project lifecycle stage"
          className="h-9 px-3 rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-100 dark:bg-charcoal-950 text-xs font-medium text-charcoal-900 dark:text-ivory-100 focus:outline-none focus:ring-1 focus:ring-forest-600 disabled:opacity-60"
        >
          <option value={currentStage}>{currentStage} (current)</option>
          {nextStage && (
            <option value={nextStage}>Advance to: {nextStage}</option>
          )}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {LIFECYCLE_STAGES.map((stage, idx) => {
          const completed = idx < currentIndex;
          const active = idx === currentIndex;
          return (
            <div key={stage} className="inline-flex items-center gap-1">
              <span
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-xs text-[11px] font-medium border ${
                  completed
                    ? "border-forest-400 bg-forest-100 text-forest-800 dark:border-forest-700 dark:bg-forest-900/60 dark:text-forest-200"
                    : active
                    ? "border-forest-700 bg-forest-600 text-ivory-50"
                    : "border-ivory-300 bg-ivory-100 text-charcoal-500 dark:border-charcoal-800 dark:bg-charcoal-950 dark:text-charcoal-400"
                }`}
              >
                {completed && <Check className="w-3 h-3" />}
                {stage}
              </span>
              {idx < LIFECYCLE_STAGES.length - 1 && (
                <ChevronRight className="w-3 h-3 text-charcoal-400" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>

      {error && (
        <p className="text-xs text-destructive bg-destructive/10 border border-destructive/30 rounded-sm px-3 py-2">
          {error}
        </p>
      )}
    </div>
  );
}
