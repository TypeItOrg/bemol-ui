import type { ReactElement } from "react";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FingerprintIcon } from "lucide-react";

import { ReturnToLink } from "@common/components/navigation/return-to-link";
import { Button } from "@common/components/ui/button";
import type { QueryParamValue } from "@common/types/query-param.types";
import { getSafeReturnTo } from "@common/utils/return-to.util";

import { PlatformAccountDetail } from "@features/platform-accounts/components/platform-account-detail";
import { PlatformAccountRecentActivity } from "@features/platform-accounts/components/platform-account-recent-activity";
import { PlatformAccountSetupCodeButton } from "@features/platform-accounts/components/platform-account-setup-code-button";
import { PlatformAccountStatusControl } from "@features/platform-accounts/components/platform-account-status-control";
import { fetchPlatformAccountAdmin } from "@features/platform-accounts/services/fetch-platform-account.service";
import { PlatformBreadcrumb } from "@features/platform-auth/components/platform-breadcrumb";
import { PlatformPageIcon } from "@features/platform-auth/components/platform-page-icon";
import { PlatformPageShell } from "@features/platform-auth/components/platform-page-shell";

type PlatformAccountDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ returnTo?: QueryParamValue }>;
};

export const metadata: Metadata = {
  title: "Detalle de administrador",
  other: { "application-title": "Detalle de administrador" },
};

export default async function PlatformAccountDetailPage({ params, searchParams }: PlatformAccountDetailPageProps): Promise<ReactElement> {
  const [{ id }, { returnTo }] = await Promise.all([params, searchParams]);

  const destination = getSafeReturnTo(returnTo, "/accounts");

  const account = await fetchPlatformAccountAdmin(id);

  if (!account) {
    notFound();
  }

  const fullName = `${account.name} ${account.lastName}`;

  return (
    <PlatformPageShell
      title={fullName}
      breadcrumb={<PlatformBreadcrumb segmentLabels={{ [id]: fullName }} />}
      headerClassName="flex-row items-center justify-between"
      actionsClassName="self-stretch"
      actions={<PlatformPageIcon icon={FingerprintIcon} />}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" size="lg">
          <Link href={destination}>Volver</Link>
        </Button>
        <div className="flex flex-wrap items-center gap-3">
          <PlatformAccountSetupCodeButton account={account} />
          <PlatformAccountStatusControl account={account} />
          <Button asChild size="lg">
            <ReturnToLink href={`/accounts/${id}/edit`}>Editar administrador</ReturnToLink>
          </Button>
        </div>
      </div>
      <PlatformAccountDetail account={account} />
      <PlatformAccountRecentActivity accountId={account.platformAccountId} />
    </PlatformPageShell>
  );
}
