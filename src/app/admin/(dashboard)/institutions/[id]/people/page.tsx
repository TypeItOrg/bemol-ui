import { Suspense, type ReactElement } from "react";

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PlusIcon, UsersIcon } from "lucide-react";

import { ReturnToLink } from "@common/components/navigation/return-to-link";
import { Button } from "@common/components/ui/button";
import { DataTableNavigationProvider } from "@common/components/ui/data-table-navigation";

import { fetchInstitution } from "@features/institutions/services/fetch-institution.service";
import { PeopleSearchForm } from "@features/people/components/people-search-form";
import { PeopleTableContainer } from "@features/people/components/people-table-container";
import { PeopleTableSkeleton } from "@features/people/components/people-table-skeleton";
import { fetchPeople } from "@features/people/services/fetch-people.service";
import { fetchSystemRoles } from "@features/people/services/fetch-system-roles.service";
import { parsePeoplePaginationParams, type PeopleSearchParams } from "@features/people/utils/people-pagination.util";
import { PeopleScope } from "@features/people/utils/people-scope.util";
import { PlatformBreadcrumb } from "@features/platform-auth/components/platform-breadcrumb";
import { PlatformCollectionActions } from "@features/platform-auth/components/platform-collection-actions";
import { PlatformPageIcon } from "@features/platform-auth/components/platform-page-icon";
import { PlatformPageShell } from "@features/platform-auth/components/platform-page-shell";

type PeoplePageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<PeopleSearchParams>;
};

export const metadata: Metadata = {
  title: "Usuarios",
  other: { "application-title": "Usuarios" },
};

export default async function InstitutionPeoplePage({ params, searchParams }: PeoplePageProps): Promise<ReactElement> {
  const [{ id }, resolvedSearchParams] = await Promise.all([params, searchParams]);

  const { page, size, search, sort, roleId, status } = parsePeoplePaginationParams(resolvedSearchParams);

  const rolesPromise = fetchSystemRoles(id, PeopleScope.ADMIN, roleId ? [roleId] : []);

  const peoplePromise = fetchPeople(id, { page, size, search, sort, roleId, status });

  const [institution, roles] = await Promise.all([fetchInstitution(id), rolesPromise]);

  if (!institution) {
    notFound();
  }

  return (
    <PlatformPageShell
      title="Usuarios"
      breadcrumb={<PlatformBreadcrumb segmentLabels={{ [id]: institution.name }} />}
      actions={<PlatformPageIcon icon={UsersIcon} />}
    >
      <PlatformCollectionActions className="sm:justify-start">
        <Button asChild size="lg" className="w-full">
          <ReturnToLink href={`/institutions/${id}/people/new`}>
            <PlusIcon data-icon="inline-start" />
            Nuevo usuario
          </ReturnToLink>
        </Button>
      </PlatformCollectionActions>
      <DataTableNavigationProvider>
        <PeopleSearchForm search={search} size={size} roleId={roleId} status={status} roles={roles} institutionId={id} scope={PeopleScope.ADMIN} />

        <Suspense fallback={<PeopleTableSkeleton />}>
          <PeopleTableContainer
            institutionId={id}
            page={page}
            size={size}
            search={search}
            sort={sort}
            roleId={roleId}
            status={status}
            dataPromise={peoplePromise}
            canManageAccess
          />
        </Suspense>
      </DataTableNavigationProvider>
    </PlatformPageShell>
  );
}
