"use client";

import type { ReactElement } from "react";

import { getErrorMessage } from "@common/utils/error-message.util";

import { authorizePrerequisiteOverrideAction } from "@features/enrollment-applications/actions/authorize-prerequisite-override.action";
import { PrerequisiteOverrideDialog } from "@features/enrollment-applications/components/prerequisite-override-dialog";
import { useApplicationPrerequisites } from "@features/enrollment-applications/hooks/use-application-prerequisites";
import { remainingPrerequisites } from "@features/enrollment-applications/utils/prerequisite-override.util";

export function ApplicationPrerequisiteReview({
  institutionId,
  applicationId,
  courseId,
  courseName,
  allowAuthorization,
  onClose,
}: {
  institutionId?: string;
  applicationId: string;
  courseId: string;
  courseName: string;
  allowAuthorization: boolean;
  onClose: () => void;
}): ReactElement {
  const query = useApplicationPrerequisites(institutionId, applicationId, courseId);

  const data = query.isError ? undefined : query.data;

  return (
    <PrerequisiteOverrideDialog
      courseName={courseName}
      missing={data ? remainingPrerequisites(data.eligibility, data.decisions) : []}
      decisions={data?.decisions}
      loading={query.isFetching}
      loadError={getErrorMessage(query.error)}
      onReload={() => void query.refetch()}
      onClose={onClose}
      authorize={
        allowAuthorization
          ? async (requestId, ids, reason) => {
              const result = await authorizePrerequisiteOverrideAction(applicationId, courseId, requestId, ids, reason);

              await query.refetch();

              return result;
            }
          : undefined
      }
    />
  );
}
