import { Suspense, type ReactElement } from "react";

import type { Metadata } from "next";
import Link from "next/link";

import { GraduationCapIcon } from "lucide-react";

import { Button } from "@common/components/ui/button";
import { DataTableNavigationProvider } from "@common/components/ui/data-table-navigation";
import { appendReturnTo } from "@common/utils/return-to.util";

import { BulkPublishGradesButton } from "@features/course-enrollments/components/bulk-publish-grades-button";
import { CourseEnrollmentFilters } from "@features/course-enrollments/components/course-enrollment-filters";
import { CourseEnrollmentTable } from "@features/course-enrollments/components/course-enrollment-table";
import { CourseEnrollmentTableSkeleton } from "@features/course-enrollments/components/course-enrollment-table-skeleton";
import { fetchInstitutionalCourseEnrollments } from "@features/course-enrollments/services/course-enrollment.service";
import {
  parseCourseEnrollmentPaginationParams,
  type CourseEnrollmentSearchParams,
} from "@features/course-enrollments/utils/course-enrollment-pagination.util";
import { DataImportWorkflow } from "@features/data-imports/components/data-import-workflow";
import { fetchImportYears } from "@features/data-imports/services/import-api.service";
import { canImport } from "@features/data-imports/utils/import-permission.util";
import { InstitutionalAccessDenied } from "@features/institutional-auth/components/institutional-access-denied";
import { InstitutionalBreadcrumb } from "@features/institutional-auth/components/institutional-breadcrumb";
import { requireInstitutionalUser } from "@features/institutional-auth/services/get-institutional-user.service";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import { getInstitutionalMetadata } from "@features/institutional-auth/utils/institutional-metadata.util";
import { hasInstitutionalPermission } from "@features/institutional-auth/utils/institutional-permission.util";
import { PlatformCollectionActions } from "@features/platform-auth/components/platform-collection-actions";
import { PlatformPageIcon } from "@features/platform-auth/components/platform-page-icon";
import { PlatformPageShell } from "@features/platform-auth/components/platform-page-shell";

export async function generateMetadata(): Promise<Metadata> {
  return getInstitutionalMetadata("Cursadas");
}

export default async function CourseEnrollmentsPage({
  searchParams,
}: {
  searchParams: Promise<CourseEnrollmentSearchParams>;
}): Promise<ReactElement> {
  const user = await requireInstitutionalUser();

  if (!hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_READ)) {
    return <InstitutionalAccessDenied description="No tenés permisos para consultar las cursadas." />;
  }

  const resolvedSearchParams = await searchParams;

  const originParams = new URLSearchParams();

  for (const [key, value] of Object.entries(resolvedSearchParams)) {
    for (const entry of Array.isArray(value) ? value : [value]) {
      if (entry !== undefined) {
        originParams.append(key, entry);
      }
    }
  }

  const returnTo = `/course-enrollments${originParams.size ? `?${originParams}` : ""}`;

  const { page, size, status, academicStatus } = parseCourseEnrollmentPaginationParams(resolvedSearchParams);

  const canImportEnrollments = canImport(user, "course-enrollments");

  const [data, importYears] = await Promise.all([
    fetchInstitutionalCourseEnrollments(user.institutionId, { page, size, status, academicStatus }),
    canImportEnrollments ? fetchImportYears(user.institutionId) : null,
  ]);

  const canCreate = hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_CREATE);

  const canReadGrades = hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_GRADE_READ);

  const canCreateGrades = hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_GRADE_CREATE);

  const canUpdateGrades = hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_GRADE_UPDATE);

  const canDeleteGrades = hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_GRADE_DELETE);

  const canPublishGrades = hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_GRADE_PUBLISH);

  const canWithdraw = hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_WITHDRAW);

  const canUpdateAcademicStatus = hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_ACADEMIC_STATUS_UPDATE);

  return (
    <PlatformPageShell title="Cursadas" breadcrumb={<InstitutionalBreadcrumb />} actions={<PlatformPageIcon icon={GraduationCapIcon} />}>
      {canCreate || canPublishGrades || canImportEnrollments ? (
        <PlatformCollectionActions className="sm:justify-start">
          {canCreate ? (
            <Button asChild size="lg">
              <Link href={appendReturnTo("/course-enrollments/new", returnTo)}>Alta manual</Link>
            </Button>
          ) : null}
          {canPublishGrades ? <BulkPublishGradesButton /> : null}
          {canImportEnrollments && <DataImportWorkflow type="course-enrollments" years={importYears} />}
        </PlatformCollectionActions>
      ) : null}
      <DataTableNavigationProvider>
        <CourseEnrollmentFilters size={size} status={status} academicStatus={academicStatus} />
        <Suspense fallback={<CourseEnrollmentTableSkeleton />}>
          <CourseEnrollmentTable
            permissionScopes={user.permissionScopes}
            data={data}
            page={page}
            size={size}
            status={status}
            academicStatus={academicStatus}
            emptyMessage="No hay cursadas para mostrar."
            canWithdraw={canWithdraw}
            canUpdateAcademicStatus={canUpdateAcademicStatus}
            detailBasePath="/course-enrollments"
            gradeMode="institutional"
            canReadGrades={canReadGrades}
            canCreateGrade={canCreateGrades}
            canUpdateGrade={canUpdateGrades}
            canDeleteGrade={canDeleteGrades}
          />
        </Suspense>
      </DataTableNavigationProvider>
    </PlatformPageShell>
  );
}
