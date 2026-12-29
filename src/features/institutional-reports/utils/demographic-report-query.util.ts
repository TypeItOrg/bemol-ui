export const DEMOGRAPHIC_REPORT_FILTERS = ["academicYearId", "trainingPathId", "levelId", "endDate", "ageRanges", "asOf"] as const;

export const DEFAULT_AGE_RANGES = "8-12,13-17,18-29";

export function demographicQuery(params: Record<string, string | undefined>): URLSearchParams {
  const query = new URLSearchParams();

  for (const name of DEMOGRAPHIC_REPORT_FILTERS) {
    const value = params[name];

    if (value) {
      query.set(name, value);
    }
  }

  return query;
}

export function demographicRangesError(values: readonly (readonly [string, string])[]): string | undefined {
  if (values.some(([from, to]) => !/^\d{1,9}$/.test(from) || !/^\d{1,9}$/.test(to) || Number(from) > Number(to))) {
    return "Completá cada rango con dos edades enteras y ordenadas.";
  }

  const sorted = [...values].sort(([first], [second]) => Number(first) - Number(second));

  if (sorted.some(([from], index) => index > 0 && Number(from) <= Number(sorted[index - 1][1]))) {
    return "Los rangos de edad no pueden superponerse.";
  }

  return undefined;
}
