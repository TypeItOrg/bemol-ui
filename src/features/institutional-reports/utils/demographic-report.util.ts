import type { QueryParamValue } from "@common/types/query-param.types";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseDemographicReferenceDate(value?: QueryParamValue): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();

  return ISO_DATE_PATTERN.test(trimmed) ? trimmed : undefined;
}

export function formatDemographicShare(count: number, total: number): string {
  if (total <= 0) {
    return "0%";
  }

  return `${Math.round((count / total) * 100)}%`;
}
