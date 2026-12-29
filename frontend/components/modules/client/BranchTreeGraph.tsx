import { GitBranch, GitCommitHorizontal } from "lucide-react";
import { Badge } from "@/components/ui";
import { EmptyState } from "@/components/shared/EmptyState";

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
    <div className="rounded-sm border border-snow-400 dark:border-espresso-700 bg-snow-50 dark:bg-espresso-900 p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-brown-600 dark:text-brown-400" />
          <h3 className="text-base font-bold text-espresso-900 dark:text-snow-100">
            Branch Tree Overview
          </h3>
        </div>
        {repositoryName && (
          <span className="text-xs font-mono text-espresso-600 dark:text-espresso-300">
            {repositoryName}
          </span>
        )}
      </div>

      <p className="text-xs text-espresso-600 dark:text-espresso-400">
        Read-only branch metadata for tracking delivery progress. Source code diffs and pull-request merging stay inside GitHub.
      </p>

      {branches.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title="No branch metadata synced"
          description="Connect this project repository on the backend to display live branch tracking nodes."
        />
      ) : (
        <div className="relative pl-5 space-y-3 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-snow-400 dark:before:bg-espresso-700">
          {branches.map((branch) => (
            <div key={branch.name} className="relative">
              <span
                className={`absolute -left-5 top-4 w-3 h-3 rounded-full border-2 ${
                  branch.is_default
                    ? "bg-brown-600 border-brown-800"
                    : "bg-snow-100 border-brown-600 dark:bg-espresso-900"
                }`}
                aria-hidden="true"
              />
              <div className="rounded-sm border border-snow-300 dark:border-espresso-800 bg-snow-100 dark:bg-espresso-950 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-espresso-900 dark:text-snow-100">
                      {branch.name}
                    </span>
                    {branch.is_default && (
                      <Badge
                        variant="outline"
                        className="rounded-xs border-brown-400 bg-brown-100 text-brown-800 dark:border-brown-700 dark:bg-brown-900/60 dark:text-brown-200 text-[10px]"
                      >
                        default
                      </Badge>
                    )}
                    {branch.parent && (
                      <span className="text-[11px] font-mono text-espresso-500 dark:text-espresso-400">
                        from {branch.parent}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-espresso-700 dark:text-snow-200 truncate">
                    {branch.latest_message}
                  </p>
                </div>

                <div className="flex items-center gap-3 text-[11px] font-mono text-espresso-500 dark:text-espresso-400 shrink-0">
                  <span className="inline-flex items-center gap-1">
                    <GitCommitHorizontal className="w-3.5 h-3.5 text-brown-600 dark:text-brown-400" />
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
