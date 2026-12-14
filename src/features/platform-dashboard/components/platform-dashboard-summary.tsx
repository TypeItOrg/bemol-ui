import type { ReactElement } from "react";

import { Building2Icon, BuildingIcon, KeyRoundIcon, UsersIcon } from "lucide-react";

import { DashboardSummaryCard } from "@common/components/dashboard-summary-card";

import type { PlatformDashboardSummary as PlatformDashboardSummaryData } from "@features/platform-dashboard/types/platform-dashboard-summary.types";

export function PlatformDashboardSummary({ summary }: { summary: PlatformDashboardSummaryData }): ReactElement {
  const cards = [
    {
      label: "Instituciones",
      value: summary.institutions,
      icon: Building2Icon,
    },
    {
      label: "Instituciones activas",
      value: summary.activeInstitutions,
      icon: BuildingIcon,
    },
    {
      label: "Personas",
      value: summary.people,
      icon: UsersIcon,
    },
    {
      label: "Usuarios con acceso",
      value: summary.usersWithAccess,
      icon: KeyRoundIcon,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <DashboardSummaryCard key={card.label} {...card} />
      ))}
    </div>
  );
}
