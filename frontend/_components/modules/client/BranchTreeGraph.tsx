import { GitBranch, GitCommitHorizontal } from "lucide-react";
import { Badge } from "@/_components/ui";
import { EmptyState } from "@/_components/shared/EmptyState";

export interface BranchNode {
  name: string;
  parent?: string | null;
  author: string;
  latest_commit_hash: string;
  latest_message: string;
  updated_at: string;
  is_default?: boolean;
}

interface BranchTreeGraphProps {
  repositoryName?: string;
  branches: BranchNode[];
}

export function BranchTreeGraph({
  repositoryName,
  branches,
}: BranchTreeGraphProps) {
  return (
    <div className="rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-900 p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-forest-600 dark:text-forest-400" />
          <h3 className="text-base font-bold text-charcoal-900 dark:text-ivory-100">
            Branch Tree Overview
          </h3>
        </div>
        {repositoryName && (
          <span className="text-xs font-mono text-charcoal-600 dark:text-charcoal-300">
            {repositoryName}
          </span>
        )}
      </div>

      <p className="text-xs text-charcoal-600 dark:text-charcoal-400">
        Read-only branch metadata for tracking delivery progress. Source code diffs and pull-request merging stay inside GitHub.
      </p>

      {branches.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title="No branch metadata synced"
          description="Connect this project repository on the backend to display live branch tracking nodes."
        />
      ) : (
        <div className="relative pl-5 space-y-3 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-ivory-400 dark:before:bg-charcoal-700">
          {branches.map((branch) => (
            <div key={branch.name} className="relative">
              <span
                className={`absolute -left-5 top-4 w-3 h-3 rounded-full border-2 ${
                  branch.is_default
                    ? "bg-forest-600 border-forest-800"
                    : "bg-ivory-100 border-forest-600 dark:bg-charcoal-900"
                }`}
                aria-hidden="true"
              />
              <div className="rounded-sm border border-ivory-300 dark:border-charcoal-800 bg-ivory-100 dark:bg-charcoal-950 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-charcoal-900 dark:text-ivory-100">
                      {branch.name}
                    </span>
                    {branch.is_default && (
                      <Badge
                        variant="outline"
                        className="rounded-xs border-forest-400 bg-forest-100 text-forest-800 dark:border-forest-700 dark:bg-forest-900/60 dark:text-forest-200 text-[10px]"
                      >
                        default
                      </Badge>
                    )}
                    {branch.parent && (
                      <span className="text-[11px] font-mono text-charcoal-500 dark:text-charcoal-400">
                        from {branch.parent}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-charcoal-700 dark:text-ivory-200 truncate">
                    {branch.latest_message}
                  </p>
                </div>

                <div className="flex items-center gap-3 text-[11px] font-mono text-charcoal-500 dark:text-charcoal-400 shrink-0">
                  <span className="inline-flex items-center gap-1">
                    <GitCommitHorizontal className="w-3.5 h-3.5 text-forest-600 dark:text-forest-400" />
                    {branch.latest_commit_hash.slice(0, 7)}
                  </span>
                  <span>{branch.author}</span>
                  <span className="tabular-nums">{branch.updated_at}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
