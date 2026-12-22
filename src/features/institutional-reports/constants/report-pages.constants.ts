import { BookOpenIcon, GraduationCapIcon, Music2Icon, type LucideIcon } from "lucide-react";

import type { ReportSection } from "@features/institutional-reports/types/report-section.types";

export const REPORT_PAGES: Record<ReportSection, { title: string; icon: LucideIcon; searchPlaceholder: string }> = {
  instruments: { title: "Instrumentos", icon: Music2Icon, searchPlaceholder: "Buscar instrumento…" },
  teachers: { title: "Docentes", icon: GraduationCapIcon, searchPlaceholder: "Buscar docente…" },
  approvals: { title: "Espacios aprobados", icon: BookOpenIcon, searchPlaceholder: "Buscar espacio…" },
};
