export const REPORT_SECTIONS = ["instruments", "teachers", "approvals", "demographics", "student-history", "applications"] as const;

export type ReportSection = (typeof REPORT_SECTIONS)[number];
