import { Award, Github } from "lucide-react";
import { EmptyState } from "@/_components/shared/EmptyState";

export interface LeaderboardEntry {
  id: string;
  username: string;
  job_badge?: string | null;
  github_username?: string | null;
  activity_score: number;
  commits_count?: number;
}

interface ActivityLeaderboardProps {
  entries: LeaderboardEntry[];
}

export function ActivityLeaderboard({ entries }: ActivityLeaderboardProps) {
  const sorted = [...entries].sort((a, b) => b.activity_score - a.activity_score);
  const maxScore = Math.max(1, sorted[0]?.activity_score ?? 1);

  return (
    <div className="rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-900 p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-forest-600 dark:text-forest-400" />
          <h3 className="text-base font-bold text-charcoal-900 dark:text-ivory-100">
            Activity Leaderboard
          </h3>
        </div>
        <span className="text-xs font-mono text-charcoal-500 dark:text-charcoal-400">
          Scoped to agency
        </span>
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No activity scores yet"
          description="Developer activity scores update as tracked repository commits and project milestones are recorded."
        />
      ) : (
        <ol className="divide-y divide-ivory-300 dark:divide-charcoal-800 border border-ivory-300 dark:border-charcoal-800 rounded-sm bg-ivory-100 dark:bg-charcoal-950">
          {sorted.map((entry, idx) => {
            const widthPercent = Math.max(6, Math.round((entry.activity_score / maxScore) * 100));
            return (
              <li key={entry.id} className="p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-xs border border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-900 flex items-center justify-center text-xs font-mono font-bold tabular-nums text-charcoal-800 dark:text-ivory-100 shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-charcoal-900 dark:text-ivory-100 truncate">
                        {entry.username}
                      </p>
                      <p className="text-xs text-charcoal-500 dark:text-charcoal-400 truncate inline-flex items-center gap-1.5">
                        <span>{entry.job_badge || "Developer"}</span>
                        {entry.github_username && (
                          <span className="font-mono inline-flex items-center gap-1">
                            · <Github className="w-3 h-3" />
                            {entry.github_username}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-mono font-bold tabular-nums text-forest-700 dark:text-forest-400">
                      {entry.activity_score} pts
                    </p>
                    {typeof entry.commits_count === "number" && (
                      <p className="text-[11px] font-mono tabular-nums text-charcoal-500 dark:text-charcoal-400">
                        {entry.commits_count} commits
                      </p>
                    )}
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-xs bg-ivory-300 dark:bg-charcoal-800 overflow-hidden">
                  <div
                    className="h-full bg-forest-600 dark:bg-forest-500 rounded-xs"
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
