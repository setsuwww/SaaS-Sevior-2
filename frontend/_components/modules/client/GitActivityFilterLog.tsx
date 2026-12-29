"use client";

import { useEffect, useMemo, useState } from "react";
import { GitCommitHorizontal, Search } from "lucide-react";
import {
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/_components/ui";
import { DataTablePagination } from "@/_components/shared/DataTablePagination";
import { EmptyState } from "@/_components/shared/EmptyState";

export interface GitActivityEntry {
  id: string;
  developer_name: string;
  branch: string;
  commit_message: string;
  event_type: "push" | "branch_created" | "tag" | "release";
  occurred_at: string;
}

interface GitActivityFilterLogProps {
  logs: GitActivityEntry[];
  pageSize?: number;
}

export function GitActivityFilterLog({
  logs,
  pageSize = 8,
}: GitActivityFilterLogProps) {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [developerFilter, setDeveloperFilter] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim().toLowerCase());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const developers = useMemo(() => {
    const names = new Set<string>();
    logs.forEach((log) => names.add(log.developer_name));
    return Array.from(names).sort();
  }, [logs]);

  const filtered = useMemo(() => {
    return logs.filter((log) => {
      const matchesDev =
        developerFilter === "all" || log.developer_name === developerFilter;
      const matchesQuery =
        !debouncedQuery ||
        log.developer_name.toLowerCase().includes(debouncedQuery) ||
        log.branch.toLowerCase().includes(debouncedQuery) ||
        log.commit_message.toLowerCase().includes(debouncedQuery);
      return matchesDev && matchesQuery;
    });
  }, [logs, developerFilter, debouncedQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-900 p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-charcoal-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Filter by developer, branch, message..."
            aria-label="Search GitHub activity log"
            className="pl-9 h-9 rounded-sm bg-ivory-100 dark:bg-charcoal-950 border-ivory-400 dark:border-charcoal-700 text-charcoal-900 dark:text-ivory-100"
          />
        </div>

        <select
          value={developerFilter}
          onChange={(e) => {
            setDeveloperFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter logs by developer name"
          className="h-9 px-3 rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-100 dark:bg-charcoal-950 text-xs font-medium text-charcoal-900 dark:text-ivory-100 focus:outline-none focus:ring-1 focus:ring-forest-600"
        >
          <option value="all">All developers</option>
          {developers.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={GitCommitHorizontal}
          title="No tracked activity logs"
          description={
            logs.length === 0
              ? "Commit and branch activity metadata synced from your project repository will appear here."
              : "Try clearing your developer filter or search term."
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto border border-ivory-300 dark:border-charcoal-800 rounded-sm">
            <Table>
              <TableHeader className="bg-ivory-100 dark:bg-charcoal-950">
                <TableRow className="border-ivory-300 dark:border-charcoal-800">
                  <TableHead className="text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Developer
                  </TableHead>
                  <TableHead className="text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Branch
                  </TableHead>
                  <TableHead className="text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Message
                  </TableHead>
                  <TableHead className="text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Event
                  </TableHead>
                  <TableHead className="text-right text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Timestamp
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((log) => (
                  <TableRow
                    key={log.id}
                    className="border-ivory-300 dark:border-charcoal-800"
                  >
                    <TableCell className="text-xs font-semibold text-charcoal-900 dark:text-ivory-100 whitespace-nowrap">
                      {log.developer_name}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-forest-700 dark:text-forest-400 whitespace-nowrap">
                      {log.branch}
                    </TableCell>
                    <TableCell className="text-xs text-charcoal-700 dark:text-ivory-200 max-w-md truncate">
                      {log.commit_message}
                    </TableCell>
                    <TableCell className="font-mono text-[11px] text-charcoal-500 dark:text-charcoal-400 whitespace-nowrap">
                      {log.event_type}
                    </TableCell>
                    <TableCell className="text-right font-mono text-[11px] tabular-nums text-charcoal-500 dark:text-charcoal-400 whitespace-nowrap">
                      {log.occurred_at}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <DataTablePagination
            page={currentPage}
            totalPages={totalPages}
            totalItems={filtered.length}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
