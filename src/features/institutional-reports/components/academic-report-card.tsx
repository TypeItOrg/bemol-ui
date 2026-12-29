import type { ReactElement, ReactNode } from "react";

import Link from "next/link";

import type { LucideIcon } from "lucide-react";

import { Button } from "@common/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@common/components/ui/card";
import { cn } from "@common/utils/cn.util";

export function AcademicReportCard({
  icon: Icon,
  title,
  description,
  href,
  className,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  href?: string;
  className?: string;
  children: ReactNode;
}): ReactElement {
  return (
    <Card className={cn("bg-background min-w-0 p-5 shadow-xs ring-0 sm:p-6", className)}>
      <CardHeader className="grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-0.5 p-0 has-data-[slot=card-action]:grid-cols-[auto_minmax(0,1fr)_auto]">
        <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl @lg/card-header:row-span-2 @lg/card-header:size-11 @4xl/academic-charts:row-span-2 @4xl/academic-charts:size-11">
          <Icon className="size-5" aria-hidden="true" />
        </div>
        <CardTitle className="font-semibold">
          <h2>{title}</h2>
        </CardTitle>
        <CardDescription className="col-span-full mt-1.5 @lg/card-header:col-span-1 @lg/card-header:col-start-2 @lg/card-header:mt-0 @4xl/academic-charts:col-span-1 @4xl/academic-charts:col-start-2 @4xl/academic-charts:mt-0">
          {description}
        </CardDescription>
        {href ? (
          <CardAction className="col-start-3 row-start-1 row-end-2 self-center @lg/card-header:row-end-3">
            <Button asChild variant="outline">
              <Link aria-label={`Ver todos: ${title}`} href={href} prefetch={false}>
                Ver todos
              </Link>
            </Button>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent className="-mx-5 flex min-w-0 flex-1 flex-col border-t px-5 sm:-mx-6 sm:px-6">{children}</CardContent>
    </Card>
  );
}
