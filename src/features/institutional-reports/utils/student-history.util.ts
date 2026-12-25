import type { PaginatedResponse } from "@common/types/paginated-response.types";
import { isValidUuid } from "@common/utils/uuid.util";

import type { ReportSearchParams } from "@features/institutional-reports/types/report-search-params.types";

export const HISTORY_FILTER_KEYS = ["studentId", "trainingPathId", "studyPlanId", "levelId", "academicYearId", "academicStatus"] as const;

export const HISTORY_RESULTS = ["REGULARIZED", "PASSED", "PROMOTED"] as const;

export const HISTORY_OPTIONS = {
  trainingPathId: { kind: "PATH", label: "Trayecto", all: "Todos los trayectos" },
  studyPlanId: { kind: "PLAN", label: "Plan de estudios", all: "Todos los planes" },
  levelId: { kind: "LEVEL", label: "Nivel", all: "Todos los niveles" },
  academicYearId: { kind: "YEAR", label: "Ciclo del logro", all: "Todos los ciclos" },
} as const;

export type HistoryOptionKey = keyof typeof HISTORY_OPTIONS;
export type HistoryFilters = Partial<Record<(typeof HISTORY_FILTER_KEYS)[number], string>>;
export type HistoryOption = { id: string; name: string };
export type HistoryStudent = { id: string; firstName: string; lastName: string; fileNumber: string | null };

export type StudentHistory = {
  student: HistoryStudent;
  achievements: PaginatedResponse<{
    spaceId: string;
    spaceName: string;
    studyPlanName: string;
    studyPlanVersion: number;
    trainingPathName: string;
    academicLevelName: string | null;
    academicLevelNumber?: number | null;
    academicYear: number;
    academicStatus: (typeof HISTORY_RESULTS)[number];
  }>;
};

export function getHistoryFilters(params: ReportSearchParams): HistoryFilters {
  const filters: HistoryFilters = {};

  for (const key of HISTORY_FILTER_KEYS) {
    const value = params[key];

    if (key === "academicStatus") {
      filters[key] = HISTORY_RESULTS.find((result) => value === result);
    } else if (isValidUuid(value)) {
      filters[key] = value;
    }
  }

  return filters;
}

export function historyQuery(filters: Record<string, string | undefined>): URLSearchParams {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value) {
      query.set(key, value);
    }
  }

  return query;
}

export function historyOptionFilters(filters: HistoryFilters, key: HistoryOptionKey): Record<string, string | undefined> {
  return {
    kind: HISTORY_OPTIONS[key].kind,
    studentId: filters.studentId,
    trainingPathId: key !== "trainingPathId" ? filters.trainingPathId : undefined,
    studyPlanId: key === "levelId" || key === "academicYearId" ? filters.studyPlanId : undefined,
    levelId: key === "academicYearId" ? filters.levelId : undefined,
  };
}

export function historyStudentLabel(student: HistoryStudent): string {
  const name = `${student.lastName}, ${student.firstName}`;

  return student.fileNumber ? `${name} · ${student.fileNumber}` : name;
}
