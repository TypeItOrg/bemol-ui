export const REPORT_SECTIONS = ["instruments", "teachers", "approvals"] as const;

export type ReportSection = (typeof REPORT_SECTIONS)[number];
