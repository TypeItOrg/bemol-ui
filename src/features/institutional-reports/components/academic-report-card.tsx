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
  children?: ReactNode;
}): ReactElement {
  return (
    <Card className={cn("bg-background min-w-0 p-5 shadow-xs ring-0 sm:p-6", className)}>
      <CardHeader className="p-0">
        <CardTitle className="font-semibold">
          <h2>{title}</h2>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
        {href ? (
          <CardAction>
            <Button asChild variant="outline">
              <Link aria-label={`Ver todos: ${title}`} href={href} prefetch={false}>
                Ver todos
              </Link>
            </Button>
          </CardAction>
        ) : null}
      </CardHeader>
      {children ? <CardContent className="min-w-0 flex-1 border-t p-0">{children}</CardContent> : null}
    </Card>
  );
}
