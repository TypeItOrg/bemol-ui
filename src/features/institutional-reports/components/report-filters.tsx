"use client";

import type { ReactElement, ReactNode } from "react";

import { DataTableFilters } from "@common/components/ui/data-table-filters";
import { cn } from "@common/utils/cn.util";

import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { ReportAcademicYearFilter } from "@features/institutional-reports/components/report-academic-year-filter";
import type { CycleReportOperation } from "@features/institutional-reports/types/cycle-report-operation.types";

export function ReportFilters({
  institutionId,
  academicYear,
  operation,
  className,
  children,
  search,
  searchPlaceholder,
}: {
  institutionId: string;
  academicYear: Pick<AcademicYear, "id" | "year">;
  operation: CycleReportOperation;
  className?: string;
  children?: ReactNode;
  search?: string;
  searchPlaceholder?: string;
}): ReactElement {
  return (
    <DataTableFilters className={cn("md:items-start", className)} search={search} searchPlaceholder={searchPlaceholder}>
      <ReportAcademicYearFilter institutionId={institutionId} academicYear={academicYear} operation={operation} />
      {children}
    </DataTableFilters>
  );
}
