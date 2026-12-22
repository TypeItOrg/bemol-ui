import type { ReactElement, ReactNode } from "react";

import type { Metadata } from "next";

import { getRequestInstitution } from "@common/services/institutional-host/institutional-host.service";
import { getBrandFaviconIcons } from "@common/utils/brand-favicon.util";

import { InstitutionalRouteLayout } from "@features/institutional-auth/components/institutional-route-layout";

export async function generateMetadata(): Promise<Metadata> {
  const institution = await getRequestInstitution();

  return {
    icons: getBrandFaviconIcons(institution),
  };
}

export default async function InstitutionalLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>): Promise<ReactElement> {
  return <InstitutionalRouteLayout>{children}</InstitutionalRouteLayout>;
}
