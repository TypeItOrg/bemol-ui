import { useId, type ReactElement, type ReactNode } from "react";

import type { LucideIcon } from "lucide-react";

import { SectionHeader } from "@common/components/section-header";

import { Detail } from "@features/course-enrollments/components/course-enrollment-detail-items";

export function ReportSectionCard({
  icon,
  title,
  description,
  action,
  details,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action: ReactNode;
  details?: { label: string; value: ReactNode }[];
  children: ReactNode;
}): ReactElement {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="bg-muted/25 @container flex min-w-0 flex-col gap-5 rounded-xl border p-4 sm:p-5 md:p-6">
      <header className="-mx-4 border-b px-4 pb-4 sm:-mx-5 sm:px-5 sm:pb-5 md:-mx-6 md:px-6">
        <SectionHeader icon={icon} title={title} description={description} titleId={titleId} action={action} />
      </header>
      {details ? (
        <dl className="grid gap-5 @lg:grid-cols-3">
          {details.map(({ label, value }) => (
            <Detail key={label} label={label} value={value} />
          ))}
        </dl>
      ) : null}
      {children}
    </section>
  );
}
