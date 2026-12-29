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
} from "@/components/ui";
import { DataTablePagination } from "@/components/shared/DataTablePagination";
import { EmptyState } from "@/components/shared/EmptyState";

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
    <div className="rounded-sm border border-snow-400 dark:border-espresso-700 bg-snow-50 dark:bg-espresso-900 p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-espresso-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Filter by developer, branch, message..."
            aria-label="Search GitHub activity log"
            className="pl-9 h-9 rounded-sm bg-snow-100 dark:bg-espresso-950 border-snow-400 dark:border-espresso-700 text-espresso-900 dark:text-snow-100"
          />
        </div>

        <select
          value={developerFilter}
          onChange={(e) => {
            setDeveloperFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter logs by developer name"
          className="h-9 px-3 rounded-sm border border-snow-400 dark:border-espresso-700 bg-snow-100 dark:bg-espresso-950 text-xs font-medium text-espresso-900 dark:text-snow-100 focus:outline-none focus:ring-1 focus:ring-brown-600"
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
          <div className="overflow-x-auto border border-snow-300 dark:border-espresso-800 rounded-sm">
            <Table>
              <TableHeader className="bg-snow-100 dark:bg-espresso-950">
                <TableRow className="border-snow-300 dark:border-espresso-800">
                  <TableHead className="text-espresso-700 dark:text-snow-200 font-semibold">
                    Developer
                  </TableHead>
                  <TableHead className="text-espresso-700 dark:text-snow-200 font-semibold">
                    Branch
                  </TableHead>
                  <TableHead className="text-espresso-700 dark:text-snow-200 font-semibold">
                    Message
                  </TableHead>
                  <TableHead className="text-espresso-700 dark:text-snow-200 font-semibold">
                    Event
                  </TableHead>
                  <TableHead className="text-right text-espresso-700 dark:text-snow-200 font-semibold">
                    Timestamp
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((log) => (
                  <TableRow
                    key={log.id}
                    className="border-snow-300 dark:border-espresso-800"
                  >
                    <TableCell className="text-xs font-semibold text-espresso-900 dark:text-snow-100 whitespace-nowrap">
                      {log.developer_name}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-brown-700 dark:text-brown-400 whitespace-nowrap">
                      {log.branch}
                    </TableCell>
                    <TableCell className="text-xs text-espresso-700 dark:text-snow-200 max-w-md truncate">
                      {log.commit_message}
                    </TableCell>
                    <TableCell className="font-mono text-[11px] text-espresso-500 dark:text-espresso-400 whitespace-nowrap">
                      {log.event_type}
                    </TableCell>
                    <TableCell className="text-right font-mono text-[11px] tabular-nums text-espresso-500 dark:text-espresso-400 whitespace-nowrap">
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
