import type { DetailedEnrollmentApplicationStatus } from "@features/institutional-reports/types/detailed-enrollment-application-status.types";
import type { DetailedEnrollmentSpace } from "@features/institutional-reports/types/detailed-enrollment-space.types";

export type DetailedEnrollmentRow = {
  applicationId: string;
  status: DetailedEnrollmentApplicationStatus;
  academicYear: number | null;
  applicantFullName: string;
  documentNumber: string;
  age: number | null;
  sex: "FEMALE" | "MALE" | "NON_BINARY" | "UNSPECIFIED" | null;
  sexLabel: string;
  nationality: string;
  secondaryEducationStatus: string;
  trainingPathId: string;
  trainingPathName: string;
  levelNames: string[];
  shift: string;
  allowsPhotoAndVoiceDiffusion: boolean | null;
  photoAndVoiceAuthorization: string;
  spaces: DetailedEnrollmentSpace[];
};
