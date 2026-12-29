"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui";

interface DataTablePaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (nextPage: number) => void;
}

export function DataTablePagination({
  page,
  totalPages,
  totalItems,
  onPageChange,
}: DataTablePaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-snow-300 dark:border-espresso-800 text-xs text-espresso-600 dark:text-espresso-400">
      <p className="font-mono tabular-nums">
        Page {page} of {safeTotalPages} · {totalItems} total records
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="h-8 px-2.5 rounded-sm border-snow-400 bg-snow-50 text-espresso-900 hover:bg-snow-200 dark:border-espresso-700 dark:bg-espresso-900 dark:text-snow-100"
        >
          <ChevronLeft className="w-3.5 h-3.5 mr-1" />
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= safeTotalPages}
          onClick={() => onPageChange(page + 1)}
          className="h-8 px-2.5 rounded-sm border-snow-400 bg-snow-50 text-espresso-900 hover:bg-snow-200 dark:border-espresso-700 dark:bg-espresso-900 dark:text-snow-100"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5 ml-1" />
        </Button>
      </div>
    </div>
  );
}
