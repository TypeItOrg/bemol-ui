import type { PaginatedResponse } from "@common/types/paginated-response.types";

export type ApplicationReport = {
  year: number;
  asOf: string;
  ageDate: string;
  startDate: string | null;
  endDate: string;
  trainingPath: string;
  level: string;
  applications: PaginatedResponse<{
    id: string;
    firstName: string;
    lastName: string;
    documentNumber: string;
    age: number | null;
    recordedSex: "MALE" | "FEMALE" | null;
    nationality: string | null;
    secondaryCompleted: boolean | null;
    trainingPath: string;
    preferredShift: string | null;
    mediaConsent: boolean | null;
    status: "SUBMITTED" | "APPROVED" | "PROVISIONALLY_APPROVED" | "REJECTED";
    associations: { id: string; spaceName: string; levelName: string | null; planName: string; planVersion: number; instrumentName: string | null }[];
  }>;
};
