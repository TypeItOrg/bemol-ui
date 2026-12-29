import type { ReactElement, ReactNode } from "react";

export function ReportLinkList({ children }: { children: ReactNode }): ReactElement {
  return (
    <nav aria-label="Otros reportes" className="bg-background min-w-0 overflow-hidden rounded-xl shadow-xs">
      {children}
    </nav>
  );
}
