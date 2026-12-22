import type { ReactElement } from "react";

import { UsersIcon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@common/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";

import type { DemographicCountItem } from "@features/institutional-reports/types/demographic-count-item.types";
import type { StudentDemographicReport } from "@features/institutional-reports/types/student-demographic-report.types";
import { formatDemographicShare } from "@features/institutional-reports/utils/demographic-report.util";
import { reportNumberFormatter } from "@features/institutional-reports/utils/instrument-report.util";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

export function DemographicReportOverview({ report }: { report: StudentDemographicReport }): ReactElement {
  if (report.totalUniqueStudents === 0) {
    return (
      <DashboardEmptyState
        icon={UsersIcon}
        title="Sin estudiantes para los filtros seleccionados"
        description="No se registran estudiantes con inscripciones efectivas para la combinación elegida."
      />
    );
  }

  const highlights = [
    { label: "Estudiantes únicos", value: report.totalUniqueStudents, detail: `Referencia ${report.referenceDate}` },
    {
      label: "Varones",
      value: report.highlights.maleCount,
      detail: formatDemographicShare(report.highlights.maleCount, report.totalUniqueStudents),
    },
    {
      label: "Argentinos",
      value: report.highlights.argentinianCount,
      detail: formatDemographicShare(report.highlights.argentinianCount, report.totalUniqueStudents),
    },
    {
      label: "Secundario completo",
      value: report.highlights.secondaryCompletedCount,
      detail: formatDemographicShare(report.highlights.secondaryCompletedCount, report.totalUniqueStudents),
    },
  ];

  const groups = [
    { title: "Por nivel", items: report.byLevel },
    { title: "Por sexo", items: report.bySex },
    { title: "Por nacionalidad", items: report.byNationality },
    { title: "Por educación secundaria", items: report.bySecondaryEducation },
    { title: "Por rango de edad", items: report.byAgeRange },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {highlights.map((item) => (
          <div key={item.label} className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
            <div>
              <p className="text-muted-foreground text-sm">{item.label}</p>
              <p className="text-muted-foreground text-xs">{item.detail}</p>
            </div>
            <strong className="text-primary text-2xl font-semibold tabular-nums">{reportNumberFormatter.format(item.value)}</strong>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {groups.map((group) => (
          <DemographicGroupCard key={group.title} title={group.title} items={group.items} total={report.totalUniqueStudents} />
        ))}
      </div>
    </div>
  );
}

function DemographicGroupCard({ title, items, total }: { title: string; items: DemographicCountItem[]; total: number }): ReactElement {
  return (
    <Card className="bg-background shadow-xs">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Categoría</TableHead>
                <TableHead className="text-right">Estudiantes</TableHead>
                <TableHead className="text-right">Proporción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.key}>
                  <TableCell className="font-medium whitespace-normal">{item.label}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{reportNumberFormatter.format(item.count)}</TableCell>
                  <TableCell className="text-muted-foreground text-right tabular-nums">{formatDemographicShare(item.count, total)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
