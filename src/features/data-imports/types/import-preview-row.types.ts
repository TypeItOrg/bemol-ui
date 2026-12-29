export type ImportPreviewRow = {
  number: number;
  action: "CREATE_PERSON_AND_STUDENT" | "CREATE_STUDENT" | "REUSE_STUDENT" | "CREATE_ENROLLMENT" | "REUSE_ENROLLMENT";
  values: string[];
};
