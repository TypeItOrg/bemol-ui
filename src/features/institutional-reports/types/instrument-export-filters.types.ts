export type InstrumentExportFilters = {
  view: "SUMMARY" | "CLASSES" | "ROSTER";
  academicYearId: string;
  trainingPathId?: string;
  instrumentId?: string;
  search?: string;
  classId?: string;
  status?: string;
  academicStatus?: string;
};
