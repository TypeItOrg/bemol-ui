"use client";

import type { ReactElement } from "react";

import { Bar, BarChart, CartesianGrid, Label, Pie, PieChart, XAxis, YAxis } from "recharts";

import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@common/components/ui/chart";

import type { AcademicCycleActivity } from "@features/institutional-reports/types/academic-cycle-activity.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";

const historyConfig = {
  students: { label: "Estudiantes", color: "var(--primary)" },
} satisfies ChartConfig;

const statusConfig = {
  active: { label: "En curso", color: "var(--primary)" },
  completed: { label: "Finalizadas", color: "var(--chart-2)" },
  withdrawn: { label: "Bajas", color: "var(--muted-foreground)" },
} satisfies ChartConfig;

export function AcademicCycleHistoryChart({ history }: { history: AcademicCycleActivity[] }): ReactElement {
  return (
    <ChartContainer
      aria-label="Estudiantes inscriptos por ciclo lectivo"
      className="absolute inset-0 aspect-auto h-full w-full min-w-0"
      config={historyConfig}
      initialDimension={{ width: 280, height: 256 }}
    >
      <BarChart accessibilityLayer data={history} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="year" tickLine={false} tickMargin={10} axisLine={false} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={38} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
        <Bar dataKey="students" fill="var(--color-students)" radius={[6, 6, 2, 2]} maxBarSize={56} isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
  );
}

export function AcademicEnrollmentStatusChart({ cycle }: { cycle: AcademicCycleActivity }): ReactElement {
  const chartData = (["active", "completed", "withdrawn"] as const).map((status) => ({
    status,
    count: cycle[status],
    fill: `var(--color-${status})`,
  }));

  const total = cycle.active + cycle.completed + cycle.withdrawn;

  return (
    <div className="flex min-w-0 flex-col items-center gap-3">
      <ChartContainer
        aria-label="Distribución de cursadas por situación"
        config={statusConfig}
        className="mx-auto aspect-square size-44 max-w-full"
        initialDimension={{ width: 176, height: 176 }}
      >
        <PieChart accessibilityLayer>
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey="status" />} />
          <Pie data={chartData} dataKey="count" nameKey="status" innerRadius="66%" outerRadius="96%" strokeWidth={3} isAnimationActive={false}>
            <Label
              content={({ viewBox }) => {
                if (!viewBox || !("cx" in viewBox)) {
                  return null;
                }

                return (
                  <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                    <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-3xl font-semibold">
                      {reportNumberFormatter.format(total)}
                    </tspan>
                    <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 22} className="fill-muted-foreground text-xs">
                      Cursadas
                    </tspan>
                  </text>
                );
              }}
            />
          </Pie>
        </PieChart>
      </ChartContainer>
      <ul className="grid w-full gap-2">
        {chartData.map(({ status, count }) => (
          <li className="bg-background flex min-w-0 items-center justify-between gap-2 rounded-lg p-2.5" key={status}>
            <span className="flex min-w-0 items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: statusConfig[status].color }} aria-hidden="true" />
              <span className="text-muted-foreground text-xs">{statusConfig[status].label}</span>
            </span>
            <span className="font-medium tabular-nums">{reportNumberFormatter.format(count)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
