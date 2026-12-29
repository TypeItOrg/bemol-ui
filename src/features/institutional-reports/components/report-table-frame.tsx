"use client";

import type { ReactElement, ReactNode } from "react";

import { SearchIcon } from "lucide-react";

import { DataTableEmptyStateActions } from "@common/components/ui/data-table-empty-state-actions";
import { DataTableLoadingOverlay } from "@common/components/ui/data-table-loading-overlay";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";
import { DataTablePagination } from "@common/components/ui/data-table-pagination";
import type { PaginatedResponse } from "@common/types/paginated-response.types";
import { cn } from "@common/utils/cn.util";
import { getDataTableEmptyContent } from "@common/utils/data-table-empty-content.util";
import { PAGE_SIZE_OPTIONS } from "@common/utils/pagination-query.util";

import { ReportEmptyState } from "@features/institutional-reports/components/report-empty-state";

export type ReportTableCopy = {
  icon: ReactElement;
  singular: string;
  plural: string;
  emptyTitle: string;
  emptyDescription: string;
};

export function ReportTableFrame({
  copy: { icon, singular, plural, emptyTitle, emptyDescription },
  data: { items, page, size, totalItems, totalPages },
  hasSearch,
  pageName = "page",
  sizeName = "size",
  children,
}: {
  copy: ReportTableCopy;
  data: PaginatedResponse<unknown>;
  hasSearch: boolean;
  pageName?: string;
  sizeName?: string;
  children: ReactNode;
}): ReactElement {
  const { isPending, navigate } = useDataTableNavigation();

  const hasItemsOnOtherPages = totalItems > 0;

  const emptyContent = getDataTableEmptyContent({
    hasItemsOnOtherPages,
    hasFilters: hasSearch,
    pageTitle: `No hay ${plural} en esta página`,
    filteredTitle: `No se encontraron ${plural}`,
    emptyTitle,
    emptyDescription,
  });

  return (
    <div className={cn("flex flex-col gap-4", items.length === 0 && "flex-1")}>
      <div
        className={cn("relative overflow-hidden rounded-lg", items.length > 0 ? "bg-background border" : "flex flex-1 flex-col")}
        aria-busy={isPending}
      >
        {items.length > 0 ? (
          children
        ) : (
          <ReportEmptyState
            icon={hasSearch && !hasItemsOnOtherPages ? <SearchIcon className="size-5" aria-hidden="true" /> : icon}
            title={emptyContent.title}
            description={emptyContent.description}
          >
            <DataTableEmptyStateActions
              hasFilters={hasSearch}
              hasItemsOnOtherPages={hasItemsOnOtherPages}
              onFirstPage={() => navigate({ [pageName]: "0" })}
            />
          </ReportEmptyState>
        )}
        {isPending ? <DataTableLoadingOverlay label={`Cargando ${plural}`} /> : null}
      </div>
      {totalItems > 0 ? (
        <DataTablePagination
          page={page}
          size={size}
          summaryLabel={`${totalItems} ${totalItems === 1 ? singular : plural}.`}
          totalPages={totalPages}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          isPending={isPending}
          onPageChange={(nextPage) => navigate({ [pageName]: String(nextPage), [sizeName]: String(size) })}
          onPageSizeChange={(nextSize) => navigate({ [pageName]: "0", [sizeName]: nextSize })}
        />
      ) : null}
    </div>
  );
}
