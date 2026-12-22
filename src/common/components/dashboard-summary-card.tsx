import type { ReactElement } from "react";

import type { LucideIcon } from "lucide-react";

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@common/components/ui/card";
import { cn } from "@common/utils/cn.util";

const numberFormatter = new Intl.NumberFormat("es-AR");

export function DashboardSummaryCard({
  label,
  value,
  icon: Icon,
  className,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  className?: string;
}): ReactElement {
  return (
    <Card className={cn("bg-background p-5 shadow-xs ring-0 sm:p-6", className)}>
      <CardHeader className="p-0">
        <CardTitle>{label}</CardTitle>
        <CardAction className="bg-muted flex size-9 items-center justify-center rounded-lg">
          <Icon className="text-muted-foreground size-4" aria-hidden="true" />
        </CardAction>
      </CardHeader>
      <CardContent className="mt-auto p-0">
        <p className="text-4xl font-bold tracking-tight tabular-nums">{numberFormatter.format(value)}</p>
      </CardContent>
    </Card>
  );
}
