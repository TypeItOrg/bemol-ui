"use client";

import { useMemo, useState, type ReactElement } from "react";

import { AwardIcon, BookCheckIcon, CircleCheckIcon, GraduationCapIcon } from "lucide-react";

import { DashboardSummaryCard } from "@common/components/dashboard-summary-card";
import { Badge } from "@common/components/ui/badge";
import { Button } from "@common/components/ui/button";
import { Input } from "@common/components/ui/input";

import { formatStudyPlanLabel } from "@features/academic/utils/study-plan-label.util";
import type { StudentAcademicTrajectoryItem } from "@features/institutional-reports/types/student-academic-trajectory-item.types";
import type { StudentAcademicTrajectory } from "@features/institutional-reports/types/student-academic-trajectory.types";
import { DashboardEmptyState } from "@features/platform-dashboard/components/dashboard-empty-state";

const STATUS_LABELS: Record<StudentAcademicTrajectoryItem["academicStatus"], string> = {
  PASSED: "Aprobado",
  PROMOTED: "Promocionado",
  REGULARIZED: "Regularizado",
};

function getStatusBadgeVariant(status: StudentAcademicTrajectoryItem["academicStatus"]): "success" | "secondary" | "outline" {
  if (status === "PASSED" || status === "PROMOTED") {
    return "success";
  }

  return "secondary";
}

export function StudentTrajectoryReportView({ trajectory }: { trajectory: StudentAcademicTrajectory }): ReactElement {
  const [selectedPathId, setSelectedPathId] = useState<string>("ALL");

  const [search, setSearch] = useState("");

  const trainingPaths = useMemo(() => {
    const map = new Map<string, string>();

    for (const item of trajectory.items) {
      map.set(item.trainingPathId, item.trainingPathName);
    }

    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [trajectory.items]);

  const filteredItems = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("es-AR");

    return trajectory.items.filter((item) => {
      if (selectedPathId !== "ALL" && item.trainingPathId !== selectedPathId) {
        return false;
      }

      if (!term) {
        return true;
      }

      const haystack = [
        item.academicSpaceName,
        item.instrumentName,
        item.trainingPathName,
        item.studyPlanName,
        item.academicLevelName,
        String(item.academicYear),
        STATUS_LABELS[item.academicStatus],
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("es-AR");

      return haystack.includes(term);
    });
  }, [trajectory.items, selectedPathId, search]);

  const summaries = [
    { label: "Total de logros", value: trajectory.totalCount, icon: GraduationCapIcon },
    { label: "Aprobados", value: trajectory.passedCount, icon: CircleCheckIcon },
    { label: "Promocionados", value: trajectory.promotedCount, icon: AwardIcon },
    { label: "Regularizados", value: trajectory.regularizedCount, icon: BookCheckIcon },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="bg-muted/25 rounded-xl border p-4 sm:p-5">
        <p className="font-semibold">{trajectory.studentName}</p>
        <p className="text-muted-foreground text-sm">
          DNI {trajectory.documentNumber}
          {trajectory.fileNumber ? ` · Legajo ${trajectory.fileNumber}` : ""}
        </p>
      </div>

      <section aria-label="Resumen de trayectoria académica" className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {summaries.map((summary) => (
          <DashboardSummaryCard key={summary.label} {...summary} className="min-w-0" />
        ))}
      </section>

      {trajectory.items.length === 0 ? (
        <DashboardEmptyState
          icon={GraduationCapIcon}
          title="Sin resultados académicos registrados"
          description="El estudiante todavía no tiene espacios regularizados, aprobados ni promocionados dentro de tu alcance."
        />
      ) : (
        <div className="bg-muted/50 flex min-w-0 flex-col gap-4 rounded-lg p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {trainingPaths.length > 1 ? (
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por trayecto formativo">
                <Button type="button" size="sm" variant={selectedPathId === "ALL" ? "default" : "outline"} onClick={() => setSelectedPathId("ALL")}>
                  Todos los trayectos
                </Button>
                {trainingPaths.map((path) => (
                  <Button
                    key={path.id}
                    type="button"
                    size="sm"
                    variant={selectedPathId === path.id ? "default" : "outline"}
                    onClick={() => setSelectedPathId(path.id)}
                  >
                    {path.name}
                  </Button>
                ))}
              </div>
            ) : null}

            <div className="w-full sm:w-72">
              <Input
                type="search"
                aria-label="Buscar espacio, plan, nivel o año"
                placeholder="Buscar espacio, plan, nivel o año"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <DashboardEmptyState
              icon={GraduationCapIcon}
              title="Sin coincidencias"
              description="No se encontraron espacios curriculares para los filtros aplicados."
            />
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="bg-background w-full text-left text-sm">
                <thead className="bg-muted/40 border-b text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Espacio curricular</th>
                    <th className="px-4 py-3 font-semibold">Trayecto</th>
                    <th className="px-4 py-3 font-semibold">Plan de estudios</th>
                    <th className="px-4 py-3 font-semibold">Nivel</th>
                    <th className="px-4 py-3 font-semibold">Año</th>
                    <th className="px-4 py-3 font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredItems.map((item) => (
                    <tr key={`${item.studyPlanId}-${item.studyPlanSpaceId}-${item.instrumentName ?? "none"}`}>
                      <td className="px-4 py-3 font-medium">
                        {item.academicSpaceName}
                        {item.instrumentName ? <span className="text-muted-foreground block text-xs">{item.instrumentName}</span> : null}
                      </td>
                      <td className="px-4 py-3">{item.trainingPathName}</td>
                      <td className="px-4 py-3">
                        {formatStudyPlanLabel({ studyPlanName: item.studyPlanName, studyPlanVersion: item.studyPlanVersion })}
                      </td>
                      <td className="px-4 py-3">{item.academicLevelName ?? "Sin nivel"}</td>
                      <td className="px-4 py-3">{item.academicYear}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusBadgeVariant(item.academicStatus)}>{STATUS_LABELS[item.academicStatus]}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
