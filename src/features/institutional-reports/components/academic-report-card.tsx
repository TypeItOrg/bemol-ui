import type { ReactElement, ReactNode } from "react";

import Link from "next/link";

import { Button } from "@common/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@common/components/ui/card";
import { cn } from "@common/utils/cn.util";

export function AcademicReportCard({
  title,
  description,
  href,
  className,
  children,
}: {
  title: string;
  description: string;
  href?: string;
  className?: string;
  children: ReactNode;
}): ReactElement {
  return (
    <Card className={cn("bg-background min-w-0 p-5 shadow-xs ring-0 sm:p-6", className)}>
      <CardHeader className="p-0">
        <CardTitle className="self-center font-semibold">
          <h2>{title}</h2>
        </CardTitle>
        <CardDescription className="@max-lg/card-header:col-span-full">{description}</CardDescription>
        {href ? (
          <CardAction className="@max-lg/card-header:row-end-2">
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
