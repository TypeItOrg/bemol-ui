"use client";

import type { ReactElement } from "react";

import { DataTableFilters } from "@common/components/ui/data-table-filters";

import type { AcademicYear } from "@features/academic/types/academic-year.types";
import { ReportAcademicYearFilter } from "@features/institutional-reports/components/report-academic-year-filter";

export function ReportFilters({
  institutionId,
  academicYear,
  className,
  search,
  searchPlaceholder,
}: {
  institutionId: string;
  academicYear: Pick<AcademicYear, "id" | "year">;
  className?: string;
  search?: string;
  searchPlaceholder?: string;
}): ReactElement {
  return (
    <DataTableFilters className={className} search={search} searchPlaceholder={searchPlaceholder}>
      <ReportAcademicYearFilter institutionId={institutionId} academicYear={academicYear} />
    </DataTableFilters>
  );
}
