export interface EnrollmentPreference {
  preferredShift: string;
  allowsImageUse: boolean;
  mediaConsent?: boolean | null;
  isReenrolling: boolean;
  previousTeacher?: string;
}
