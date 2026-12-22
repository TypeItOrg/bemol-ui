import type { QueryParamValue } from "@common/types/query-param.types";

import type { DetailedEnrollmentApplicationStatus } from "@features/institutional-reports/types/detailed-enrollment-application-status.types";

export const DETAILED_ENROLLMENT_NOT_INFORMED = "No informado";

export const DETAILED_ENROLLMENT_STATUS_LABELS: Record<DetailedEnrollmentApplicationStatus, string> = {
  DRAFT: "Borrador",
  SUBMITTED: "Enviada",
  PROVISIONALLY_APPROVED: "Aprobada provisoriamente",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
  CANCELLED: "Cancelada",
};

export const DETAILED_ENROLLMENT_STATUS_OPTIONS = (Object.keys(DETAILED_ENROLLMENT_STATUS_LABELS) as DetailedEnrollmentApplicationStatus[]).map(
  (value) => ({
    value,
    label: DETAILED_ENROLLMENT_STATUS_LABELS[value],
  }),
);

export function parseDetailedEnrollmentStatus(value?: QueryParamValue): DetailedEnrollmentApplicationStatus | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  return value in DETAILED_ENROLLMENT_STATUS_LABELS ? (value as DetailedEnrollmentApplicationStatus) : undefined;
}

export function formatDetailedEnrollmentAge(age: number | null): string {
  return age === null ? DETAILED_ENROLLMENT_NOT_INFORMED : `${age} años`;
}

export function formatDetailedEnrollmentLevels(levelNames: string[]): string {
  return levelNames.length > 0 ? levelNames.join(", ") : DETAILED_ENROLLMENT_NOT_INFORMED;
}

export function getDetailedEnrollmentStatusVariant(status: DetailedEnrollmentApplicationStatus): "success" | "destructive" | "secondary" | "outline" {
  if (status === "APPROVED") {
    return "success";
  }

  if (status === "REJECTED" || status === "CANCELLED") {
    return "destructive";
  }

  if (status === "PROVISIONALLY_APPROVED" || status === "SUBMITTED") {
    return "secondary";
  }

  return "outline";
}
