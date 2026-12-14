"use client";

import { useEffect, useState, type CSSProperties, type ReactElement, type ReactNode } from "react";

import { MobileBottomNavigation } from "@common/components/navigation/mobile-bottom-navigation";
import { SidebarInset, SidebarProvider } from "@common/components/ui/sidebar";

import type { ContextualSearchShortcutPlatform } from "@features/contextual-search/types/contextual-search-shortcut-platform.types";
import { GuardianWorkspaceProvider } from "@features/guardian-workspace/components/guardian-workspace-provider";
import type { OperatingProfile } from "@features/guardian-workspace/types/operating-profile.types";
import { InstitutionalSidebar } from "@features/institutional-auth/components/institutional-sidebar";
import { InstitutionalTopbar } from "@features/institutional-auth/components/institutional-topbar";
import type { InstitutionalUser } from "@features/institutional-auth/types/institutional-user.types";
import {
  INSTITUTIONAL_PRIMARY_NAVIGATION_ITEM,
  getInstitutionalNavigationSections,
} from "@features/institutional-auth/utils/institutional-navigation.util";

type InstitutionalShellProps = {
  children: ReactNode;
  user: InstitutionalUser;
  institutionName?: string;
  defaultSidebarOpen: boolean;
  shortcutPlatform: ContextualSearchShortcutPlatform;
  profiles?: readonly OperatingProfile[];
};

export function InstitutionalShell({
  children,
  user,
  institutionName,
  defaultSidebarOpen,
  shortcutPlatform,
  profiles = [],
}: InstitutionalShellProps): ReactElement {
  const [sidebarOpen, setSidebarOpen] = useState(defaultSidebarOpen);

  const primaryItem = INSTITUTIONAL_PRIMARY_NAVIGATION_ITEM;

  const navigationSections = getInstitutionalNavigationSections(user, primaryItem);

  useEffect(() => {
    function reloadChangedIdentity(event: StorageEvent): void {
      if (event.key === "institutional-active-identity") {
        window.location.replace("/");
      }
    }

    window.addEventListener("storage", reloadChangedIdentity);

    return () => window.removeEventListener("storage", reloadChangedIdentity);
  }, []);

  const navigationItems = navigationSections
    .flatMap((section) => section.items)
    .filter((item) => item.url !== primaryItem.url && !item.hideFromMobileShortcuts)
    .slice(0, 4);

  function handleSidebarOpenChange(open: boolean): void {
    setSidebarOpen(open);
    document.cookie = `institutional-sidebar-open=${open}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <GuardianWorkspaceProvider profiles={profiles} institutionId={user.institutionId} activePersonId={user.personId ?? undefined}>
      <SidebarProvider
        open={sidebarOpen}
        onOpenChange={handleSidebarOpenChange}
        style={
          {
            "--sidebar-width": "16rem",
            "--sidebar-width-mobile": "18rem",
            "--sidebar-width-icon": "4.5rem",
          } as CSSProperties
        }
      >
        <InstitutionalSidebar user={user} navigationSections={navigationSections} />
        <SidebarInset className="bg-background gap-3 pb-[calc((var(--spacing)*21)+env(safe-area-inset-bottom))] md:m-0 md:ml-0 md:gap-4 md:rounded-none md:p-4 md:shadow-none md:peer-data-[state=collapsed]:ml-0">
          <InstitutionalTopbar
            accessSections={navigationSections}
            institutionId={user.institutionId}
            institutionName={institutionName}
            shortcutPlatform={shortcutPlatform}
          />
          <div className="bg-muted flex min-w-0 flex-1 flex-col overflow-x-hidden rounded-none md:rounded-2xl">{children}</div>
        </SidebarInset>
        <MobileBottomNavigation items={navigationItems} primaryItem={primaryItem} />
      </SidebarProvider>
    </GuardianWorkspaceProvider>
  );
}
