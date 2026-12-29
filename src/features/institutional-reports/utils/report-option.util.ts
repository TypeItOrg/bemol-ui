import { formatStudyPlanVersion } from "@features/academic/utils/study-plan-label.util";

type Option = { id: string; name: string };

export function formatReportOption(name: string): string {
  return name.replace(/Versión (\d+)/, (text, version: string) => formatStudyPlanVersion(Number(version)) ?? text);
}

// The list splits the level from its plan; the closed selector shows both in one line.
export const REPORT_LEVEL_OPTION_PROPS = {
  getItemValue: ({ id }: Option): string => id,
  getItemLabel: ({ name }: Option): string => formatReportOption(name),
  getItemDisplayLabel: ({ name }: Option): string => name.split(" · ")[0],
  getItemDescription: ({ name }: Option): string => formatReportOption(name.split(" · ").slice(1).join(" · ")),
};
