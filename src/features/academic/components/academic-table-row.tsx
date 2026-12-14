import type { ReactElement } from "react";

import Link from "next/link";

import { BuildingIcon } from "lucide-react";

import { OptionalValue } from "@common/components/optional-value";
import { Badge } from "@common/components/ui/badge";
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "@common/components/ui/context-menu";
import { DataTableIconBadge, DataTableIconLabel } from "@common/components/ui/data-table-icon-badge";
import { TableCell, TableRow } from "@common/components/ui/table";

import { AcademicContextMenuActions, AcademicRowActions } from "@features/academic/components/academic-row-actions";
import { InstrumentIconBadge } from "@features/academic/components/instrument-icon-badge";
import { ACADEMIC_DETAIL_COLUMN_ICONS, ACADEMIC_RESOURCE_ICONS } from "@features/academic/config/academic-resource-icons.config";
import type { AcademicCollectionResource } from "@features/academic/types/academic-collection-resource.types";
import type { AcademicLifecycleActionKind } from "@features/academic/types/academic-lifecycle-action-kind.types";
import { AcademicResource } from "@features/academic/types/academic-resource.types";
import type { ACADEMIC_ROW_ACTION_KIND } from "@features/academic/types/academic-row-action-kind.types";
import type { AcademicRowAction } from "@features/academic/types/academic-row-action.types";
import type { AcademicStatusSelection } from "@features/academic/types/academic-status-selection.types";
import type { AcademicTableColumns } from "@features/academic/types/academic-table-columns.types";
import type { AcademicTableRow as AcademicTableRowData } from "@features/academic/types/academic-table-row.types";
import type { ActiveAcademicStatusResource } from "@features/academic/types/active-academic-status-resource.types";
import { hasAcademicDetailPage } from "@features/academic/utils/academic-detail-page.util";
import { getAcademicRowActions } from "@features/academic/utils/academic-row-actions.util";

type AcademicStatusAction = Extract<AcademicRowAction, { kind: typeof ACADEMIC_ROW_ACTION_KIND.STATUS }>;

type AcademicTableRowProps = {
  basePath: string;
  canChangeStatus: boolean;
  canDelete: boolean;
  canCreateVersion?: boolean;
  canReadWaitlist?: boolean;
  canRestore: boolean;
  canUpdate: boolean;
  columns: AcademicTableColumns;
  global?: boolean;
  onLifecycleAction: (id: string, itemLabel: string, kind: AcademicLifecycleActionKind) => void;
  onStatusAction: (selection: AcademicStatusSelection) => void;
  resource: AcademicCollectionResource;
  row: AcademicTableRowData;
};

export function AcademicTableRow({
  basePath,
  canChangeStatus,
  canDelete,
  canReadWaitlist = false,
  canCreateVersion = false,
  canRestore,
  canUpdate,
  columns,
  global = false,
  onLifecycleAction,
  onStatusAction,
  resource,
  row,
}: AcademicTableRowProps): ReactElement {
  const activeVariant = row.active ? "success" : "secondary";

  const statusVariant = row.deletedAt ? "destructive" : activeVariant;

  const institutionId = row.institutionId ?? "";

  const detailHref = `${basePath}/${resource}/${row.id}`;

  const actions = getAcademicRowActions(
    basePath,
    resource,
    row,
    canUpdate,
    canChangeStatus,
    canDelete,
    canRestore,
    canCreateVersion,
    canReadWaitlist,
  );

  function handleStatusAction(action: AcademicStatusAction): void {
    if (action.resource === AcademicResource.ACADEMIC_YEAR) {
      onStatusAction({
        academicYearLabel: row.primaryValue,
        id: row.id,
        resource: action.resource,
        targetStatus: action.targetStatus,
      });

      return;
    }

    if (action.resource === AcademicResource.STUDY_PLAN) {
      onStatusAction({
        effectiveFrom: row.effectiveFrom ?? null,
        id: row.id,
        resource: action.resource,
        studyPlanLabel: row.primaryValue,
        targetStatus: action.targetStatus,
      });

      return;
    }

    if (action.resource === AcademicResource.COURSE) {
      onStatusAction({
        id: row.id,
        resource: action.resource,
        resourceLabel: row.primaryValue,
        targetStatus: action.targetStatus,
      });

      return;
    }

    onStatusAction({
      id: row.id,
      resource: action.resource as Exclude<ActiveAcademicStatusResource, AcademicResource.COURSE>,
      resourceLabel: row.primaryValue,
      targetStatus: action.targetStatus as "ACTIVE" | "INACTIVE",
    });
  }

  function handleLifecycleAction(kind: "delete" | "restore"): void {
    onLifecycleAction(row.id, row.primaryValue, kind);
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <TableRow>
          <TableCell className="w-16 pl-4">
            <AcademicRowActions
              actions={actions}
              label={row.primaryValue}
              onLifecycleAction={handleLifecycleAction}
              onStatusAction={handleStatusAction}
            />
          </TableCell>
          {global ? (
            <TableCell>
              <DataTableIconLabel icon={BuildingIcon}>
                <Link href={`/institutions/${institutionId}`} className="font-medium hover:underline">
                  {row.institutionName}
                </Link>
              </DataTableIconLabel>
            </TableCell>
          ) : null}
          <TableCell className="font-medium">
            <span className="inline-flex items-center gap-2.5">
              {row.icon ? <InstrumentIconBadge icon={row.icon} /> : <DataTableIconBadge icon={ACADEMIC_RESOURCE_ICONS[resource]} />}
              {!hasAcademicDetailPage(resource) || row.deletedAt ? (
                row.primaryValue
              ) : (
                <Link href={detailHref} className="hover:underline">
                  {row.primaryValue}
                </Link>
              )}
            </span>
          </TableCell>
          {row.detailValues.map((detail, index) => {
            const label = columns.detailLabels[index];

            const DetailIcon = ACADEMIC_DETAIL_COLUMN_ICONS[label];

            const content = typeof detail === "string" ? detail : <OptionalValue value={detail.value} fallback={detail.fallback} />;

            return (
              <TableCell key={`${row.id}-${label}`} className="text-muted-foreground max-w-96 truncate">
                {DetailIcon ? <DataTableIconLabel icon={DetailIcon}>{content}</DataTableIconLabel> : content}
              </TableCell>
            );
          })}
          <TableCell>
            <Badge variant={statusVariant}>{row.deletedAt ? "Eliminado" : row.status}</Badge>
          </TableCell>
        </TableRow>
      </ContextMenuTrigger>
      {actions.length > 0 ? (
        <ContextMenuContent className="w-44 p-1.5">
          <AcademicContextMenuActions actions={actions} onLifecycleAction={handleLifecycleAction} onStatusAction={handleStatusAction} />
        </ContextMenuContent>
      ) : null}
    </ContextMenu>
  );
}
