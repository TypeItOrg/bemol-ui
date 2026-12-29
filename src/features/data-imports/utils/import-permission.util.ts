import type { ImportType } from "@features/data-imports/types/import-type.types";
import { INSTITUTIONAL_PERMISSION as Permission } from "@features/institutional-auth/types/institutional-permission.types";
import type { InstitutionalUser } from "@features/institutional-auth/types/institutional-user.types";
import { hasAllInstitutionalPermissions } from "@features/institutional-auth/utils/institutional-permission.util";

export function canImport(user: InstitutionalUser, type: ImportType): boolean {
  if (user.delegated) {
    return false;
  }

  if (type === "people-students") {
    return hasAllInstitutionalPermissions(user, [
      Permission.PEOPLE_STUDENT_IMPORT,
      Permission.PERSON_CREATE,
      Permission.PERSON_READ_ANY,
      Permission.ROLE_ASSIGN,
    ]);
  }

  if (
    !hasAllInstitutionalPermissions(user, [
      Permission.COURSE_ENROLLMENT_IMPORT,
      Permission.COURSE_ENROLLMENT_CREATE,
      Permission.COURSE_ENROLLMENT_READ,
    ])
  ) {
    return false;
  }

  const importScope = user.permissionScopes?.[Permission.COURSE_ENROLLMENT_IMPORT];

  const createScope = user.permissionScopes?.[Permission.COURSE_ENROLLMENT_CREATE];

  return Boolean(
    importScope &&
    createScope &&
    (importScope.accessScope === "INSTITUTION" ||
      createScope.accessScope === "INSTITUTION" ||
      importScope.trainingPathIds.some((id) => createScope.trainingPathIds.includes(id))),
  );
}
