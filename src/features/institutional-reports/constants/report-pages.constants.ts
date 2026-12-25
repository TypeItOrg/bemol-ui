import { BookOpenIcon, ClipboardListIcon, GraduationCapIcon, Music2Icon, RouteIcon, UsersIcon, type LucideIcon } from "lucide-react";

import type { ReportSection } from "@features/institutional-reports/types/report-section.types";

export const REPORT_PAGES: Record<ReportSection, { title: string; icon: LucideIcon; searchPlaceholder: string }> = {
  instruments: { title: "Instrumentos", icon: Music2Icon, searchPlaceholder: "Buscar instrumento…" },
  teachers: { title: "Docentes", icon: GraduationCapIcon, searchPlaceholder: "Buscar docente…" },
  approvals: { title: "Resultados por espacio curricular", icon: BookOpenIcon, searchPlaceholder: "Buscar espacio…" },
  demographics: { title: "Demografía", icon: UsersIcon, searchPlaceholder: "" },
  applications: { title: "Inscripciones detalladas", icon: ClipboardListIcon, searchPlaceholder: "" },
  "student-history": { title: "Trayectoria académica", icon: RouteIcon, searchPlaceholder: "" },
};
