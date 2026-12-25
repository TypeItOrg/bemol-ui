export type DemographicReport = {
  year: number;
  trainingPath: string;
  level: string;
  startDate: string;
  endDate: string;
  asOf: string;
  ageRanges: string;
  totalStudents: number;
  groups: { title: string; counts: { label: string; students: number }[] }[];
};
