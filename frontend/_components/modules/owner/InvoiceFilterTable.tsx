"use client";

import { useEffect, useMemo, useState } from "react";
import { Receipt, Search } from "lucide-react";
import {
  Badge,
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

export type InvoiceStatus = "unpaid" | "partial" | "paid" | "overdue";

export interface InvoiceRecord {
  id: string;
  invoice_number: string;
  project_title: string;
  client_name: string;
  amount: number;
  currency: string;
  due_date: string;
  status: InvoiceStatus;
}

interface InvoiceFilterTableProps {
  invoices: InvoiceRecord[];
  pageSize?: number;
}

const STATUS_STYLES: Record<InvoiceStatus, string> = {
  paid: "border-forest-400 bg-forest-100 text-forest-800 dark:border-forest-700 dark:bg-forest-900/60 dark:text-forest-200",
  partial: "border-ivory-500 bg-ivory-200 text-charcoal-800 dark:border-charcoal-600 dark:bg-charcoal-800 dark:text-ivory-200",
  unpaid: "border-ivory-500 bg-ivory-100 text-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-950 dark:text-ivory-300",
  overdue: "border-destructive/40 bg-destructive/10 text-destructive",
};

function formatCurrency(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

export function InvoiceFilterTable({
  invoices,
  pageSize = 8,
}: InvoiceFilterTableProps) {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | InvoiceStatus>("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim().toLowerCase());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const filtered = useMemo(() => {
    return invoices.filter((inv) => {
      const matchesStatus = statusFilter === "all" || inv.status === statusFilter;
      const matchesQuery =
        !debouncedQuery ||
        inv.invoice_number.toLowerCase().includes(debouncedQuery) ||
        inv.project_title.toLowerCase().includes(debouncedQuery) ||
        inv.client_name.toLowerCase().includes(debouncedQuery);
      return matchesStatus && matchesQuery;
    });
  }, [invoices, statusFilter, debouncedQuery]);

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
            placeholder="Search invoice, project, client..."
            aria-label="Search invoices"
            className="pl-9 h-9 rounded-sm bg-ivory-100 dark:bg-charcoal-950 border-ivory-400 dark:border-charcoal-700 text-charcoal-900 dark:text-ivory-100"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as "all" | InvoiceStatus);
            setPage(1);
          }}
          aria-label="Filter by invoice status"
          className="h-9 px-3 rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-100 dark:bg-charcoal-950 text-xs font-medium text-charcoal-900 dark:text-ivory-100 focus:outline-none focus:ring-1 focus:ring-forest-600"
        >
          <option value="all">All statuses</option>
          <option value="paid">Paid</option>
          <option value="partial">Partial</option>
          <option value="unpaid">Unpaid</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No invoices found"
          description={
            invoices.length === 0
              ? "Invoices generated from approved agency projects will appear here."
              : "Adjust your search or status filter to inspect other invoices."
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto border border-ivory-300 dark:border-charcoal-800 rounded-sm">
            <Table>
              <TableHeader className="bg-ivory-100 dark:bg-charcoal-950">
                <TableRow className="border-ivory-300 dark:border-charcoal-800">
                  <TableHead className="text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Invoice
                  </TableHead>
                  <TableHead className="text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Project
                  </TableHead>
                  <TableHead className="text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Client
                  </TableHead>
                  <TableHead className="text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Due Date
                  </TableHead>
                  <TableHead className="text-right text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Amount
                  </TableHead>
                  <TableHead className="text-right text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((inv) => (
                  <TableRow
                    key={inv.id}
                    className="border-ivory-300 dark:border-charcoal-800"
                  >
                    <TableCell className="font-mono text-xs font-semibold text-charcoal-900 dark:text-ivory-100">
                      {inv.invoice_number}
                    </TableCell>
                    <TableCell className="text-sm font-medium text-charcoal-900 dark:text-ivory-100">
                      {inv.project_title}
                    </TableCell>
                    <TableCell className="text-xs text-charcoal-600 dark:text-charcoal-300">
                      {inv.client_name}
                    </TableCell>
                    <TableCell className="font-mono text-xs tabular-nums text-charcoal-600 dark:text-charcoal-300">
                      {inv.due_date}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums font-semibold text-charcoal-900 dark:text-ivory-100">
                      {formatCurrency(inv.amount, inv.currency)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge
                        variant="outline"
                        className={`rounded-xs capitalize font-medium ${STATUS_STYLES[inv.status]}`}
                      >
                        {inv.status}
                      </Badge>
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
