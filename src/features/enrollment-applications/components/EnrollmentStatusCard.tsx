"use client";

import { useId, type ReactElement } from "react";

import { CalendarClockIcon, ClipboardCheckIcon } from "lucide-react";

import { Card, CardContent, CardHeader } from "@common/components/ui/card";

import { AcademicScope } from "@features/academic/utils/academic-scope.util";
import { EnrollmentAdmissionHistory } from "@features/enrollment-applications/components/enrollment-admission-history";
import { EnrollmentApplicationCoursesManagement } from "@features/enrollment-applications/components/enrollment-application-courses-management";
import { EnrollmentApplicationStatusBadge } from "@features/enrollment-applications/components/enrollment-application-status-badge";
import { EnrollmentConfiguredSummary } from "@features/enrollment-applications/components/enrollment-configured-summary";
import { SECTION_CARD_CLASS_NAME } from "@features/enrollment-applications/components/enrollment-detail-card";
import { EnrollmentDocuments } from "@features/enrollment-applications/components/enrollment-documents";
import { EnrollmentHealthSummary } from "@features/enrollment-applications/components/enrollment-health-summary";
import { EnrollmentPersonalSummary } from "@features/enrollment-applications/components/enrollment-personal-summary";
import { EnrollmentPreferenceSummary } from "@features/enrollment-applications/components/enrollment-preference-summary";
import { EnrollmentResponsibleSummary } from "@features/enrollment-applications/components/enrollment-responsible-summary";
import { EnrollmentSchoolingSummary } from "@features/enrollment-applications/components/enrollment-schooling-summary";
import type { EnrollmentApplicationResponse } from "@features/enrollment-applications/types/enrollment-application-response.types";
import { ENROLLMENT_APPLICATION_STATUS } from "@features/enrollment-applications/types/enrollment-application-status.types";
import { formatEnrollmentApplicationDateTime } from "@features/enrollment-applications/utils/enrollment-application-date.util";
import { getEnrollmentStatusDescription } from "@features/enrollment-applications/utils/enrollment-status-description.util";

interface EnrollmentStatusCardProps {
  application: EnrollmentApplicationResponse;
  showApplicantGuidance?: boolean;
  showRequirementChanges?: boolean;
  administrativeView?: boolean;
  scope?: AcademicScope;
  institutionId?: string;
  canManageCourses?: boolean;
  canEnrollCourses?: boolean;
  canRejectCourses?: boolean;
  canReadCourseWaitlist?: boolean;
  canReviewPrerequisites?: boolean;
}

export function EnrollmentStatusCard({
  application,
  showApplicantGuidance = true,
  showRequirementChanges = false,
  administrativeView = false,
  scope = AcademicScope.INSTITUTIONAL,
  institutionId,
  canManageCourses = false,
  canEnrollCourses = false,
  canRejectCourses = false,
  canReadCourseWaitlist = false,
  canReviewPrerequisites = false,
}: EnrollmentStatusCardProps): ReactElement {
  const statusTitleId = useId();

  const statusDescription = showApplicantGuidance ? getEnrollmentStatusDescription(application) : null;

  const data = application.data || {};

  const personal = data.personalData || {};

  const academic = data.academicBackground || {};

  const health = data.healthInclusion || {};

  const responsible = data.responsible || {};

  const preference = data.preference || {};

  const canManageApplicationCourses =
    canManageCourses &&
    (application.status === ENROLLMENT_APPLICATION_STATUS.APPROVED || application.status === ENROLLMENT_APPLICATION_STATUS.PROVISIONALLY_APPROVED);

  const canChoosePrerequisiteCourse = canReviewPrerequisites && application.isEditable && application.periodOpen === true;

  const mayAuthorizeExisting =
    canReviewPrerequisites &&
    (canChoosePrerequisiteCourse ||
      application.status === ENROLLMENT_APPLICATION_STATUS.SUBMITTED ||
      application.status === ENROLLMENT_APPLICATION_STATUS.APPROVED ||
      application.status === ENROLLMENT_APPLICATION_STATUS.PROVISIONALLY_APPROVED);

  return (
    <div className="flex flex-col gap-4">
      <Card className={SECTION_CARD_CLASS_NAME} role="region" aria-labelledby={statusTitleId}>
        <CardHeader>
          <div className="flex w-full min-w-0 flex-col gap-4 @md/card-header:flex-row @md/card-header:items-center @md/card-header:justify-between">
            <div className="flex min-w-0 items-center gap-3 @xl/card-header:gap-3.5">
              <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl @sm/card-header:size-11">
                <ClipboardCheckIcon className="size-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <h2 id={statusTitleId} className="min-w-0 text-base leading-snug font-semibold text-balance break-words">
                  Estado de la solicitud
                </h2>
                <p className="text-muted-foreground flex min-w-0 items-center gap-1.5 text-xs sm:text-sm">
                  <CalendarClockIcon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="sr-only">Actualizada el</span>
                  <time dateTime={application.updatedAt} className="tabular-nums">
                    {formatEnrollmentApplicationDateTime(application.updatedAt)}
                  </time>
                </p>
              </div>
            </div>
            <div className="@md/card-header:shrink-0">
              <EnrollmentApplicationStatusBadge
                status={application.status}
                rejectionReason={application.rejectionReason}
                pendingCourses={application.pendingCourses}
                size="lg"
                className="w-full @md/card-header:w-fit"
              />
            </div>
          </div>
        </CardHeader>
        {statusDescription ? (
          <CardContent>
            <p
              className={application.status === ENROLLMENT_APPLICATION_STATUS.REJECTED ? "text-destructive text-sm" : "text-muted-foreground text-sm"}
            >
              {statusDescription}
            </p>
          </CardContent>
        ) : null}
      </Card>

      {application.courses?.length || canChoosePrerequisiteCourse ? (
        <EnrollmentApplicationCoursesManagement
          key={canManageApplicationCourses ? "management" : "read-only"}
          applicationId={application.applicationId}
          institutionId={institutionId ?? application.institutionId}
          scope={scope}
          courses={application.courses ?? []}
          canReviewPrerequisites={canReviewPrerequisites}
          canChoosePrerequisiteCourse={canChoosePrerequisiteCourse}
          mayAuthorizeExisting={mayAuthorizeExisting}
          canEnroll={canManageApplicationCourses && canEnrollCourses}
          showAvailability={canEnrollCourses}
          canReject={canManageApplicationCourses && canRejectCourses}
          canReadWaitlist={canReadCourseWaitlist}
          readOnly={!canManageApplicationCourses}
        />
      ) : null}

      {application.admissionHistory?.length ? <EnrollmentAdmissionHistory application={application} /> : null}
      {application.formVersionId ? (
        <EnrollmentConfiguredSummary
          application={application}
          scope={scope}
          showRequirementChanges={showRequirementChanges}
          administrativeView={administrativeView}
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          <EnrollmentPersonalSummary personal={personal} />

          <EnrollmentSchoolingSummary academic={academic} />

          <EnrollmentHealthSummary health={health} />
          <EnrollmentResponsibleSummary responsible={responsible} />

          <div className="grid min-w-0 xl:col-span-2">
            <EnrollmentPreferenceSummary preference={preference} />
          </div>

          <div className="xl:col-span-2">
            <EnrollmentDocuments
              key={application.updatedAt}
              application={application}
              scope={scope}
              showRequirementChanges={showRequirementChanges}
              administrativeView={administrativeView}
            />
          </div>
        </div>
      )}
    </div>
  );
}
