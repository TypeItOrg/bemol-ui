"use client";

import type { ReactElement, ReactNode } from "react";

import { SearchIcon, type LucideIcon } from "lucide-react";

import { DataTableEmptyStateActions } from "@common/components/ui/data-table-empty-state-actions";
import { DataTableLoadingOverlay } from "@common/components/ui/data-table-loading-overlay";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";
import { DataTablePagination } from "@common/components/ui/data-table-pagination";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@common/components/ui/empty";
import type { PaginatedResponse } from "@common/types/paginated-response.types";
import { getDataTableEmptyContent } from "@common/utils/data-table-empty-content.util";
import { PAGE_SIZE_OPTIONS } from "@common/utils/pagination-query.util";

export type ReportTableCopy = {
  icon: LucideIcon;
  singular: string;
  plural: string;
  emptyTitle: string;
  emptyDescription: string;
};

export function ReportTableFrame({
  copy: { icon, singular, plural, emptyTitle, emptyDescription },
  data: { items, page, size, totalItems, totalPages },
  hasSearch,
  children,
}: {
  copy: ReportTableCopy;
  data: PaginatedResponse<unknown>;
  hasSearch: boolean;
  children: ReactNode;
}): ReactElement {
  const { isPending, navigate } = useDataTableNavigation();

  const hasItemsOnOtherPages = totalItems > 0;

  const EmptyIcon = hasSearch && !hasItemsOnOtherPages ? SearchIcon : icon;

  const emptyContent = getDataTableEmptyContent({
    hasItemsOnOtherPages,
    hasFilters: hasSearch,
    pageTitle: `No hay ${plural} en esta página`,
    filteredTitle: `No se encontraron ${plural}`,
    emptyTitle,
    emptyDescription,
  });

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="relative overflow-hidden rounded-lg border" aria-busy={isPending}>
        {items.length > 0 ? (
          children
        ) : (
          <Empty className="min-h-56 p-6">
            <EmptyHeader className="max-w-sm">
              <EmptyMedia variant="icon">
                <EmptyIcon className="size-5" aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle className="text-base">{emptyContent.title}</EmptyTitle>
              <EmptyDescription>{emptyContent.description}</EmptyDescription>
            </EmptyHeader>
            <DataTableEmptyStateActions
              hasFilters={hasSearch}
              hasItemsOnOtherPages={hasItemsOnOtherPages}
              onFirstPage={() => navigate({ page: "0" })}
            />
          </Empty>
        )}
        {isPending ? <DataTableLoadingOverlay label={`Cargando ${plural}`} /> : null}
      </div>
      <DataTablePagination
        page={page}
        size={size}
        summaryLabel={`${totalItems} ${totalItems === 1 ? singular : plural}.`}
        totalPages={totalPages}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        isPending={isPending}
        onPageChange={(nextPage) => navigate({ page: String(nextPage), size: String(size) })}
        onPageSizeChange={(nextSize) => navigate({ page: "0", size: nextSize })}
      />
    </div>
  );
}
