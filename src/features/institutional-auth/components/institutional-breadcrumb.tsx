"use client";

import { Fragment, type ReactElement } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@common/components/ui/breadcrumb";

import { getAcademicBreadcrumbGroupLabel } from "@features/academic/utils/academic-breadcrumb.util";

const SEGMENT_LABELS: Readonly<Record<string, string>> = {
  documentation: "Documentación",
  "audit-events": "Auditoría",
  emails: "Correos",
  people: "Usuarios",
  new: "Nuevo",
  account: "Mi cuenta",
  profile: "Perfil",
  security: "Seguridad",
  email: "Correo electrónico",
  edit: "Editar",
  password: "Contraseña",
  passkeys: "Llaves de acceso",
  sessions: "Sesiones",
  roles: "Roles y permisos",
  institution: "Institución",
  "academic-years": "Ciclos lectivos",
  "academic-offers": "Oferta académica",
  "training-paths": "Trayectos formativos",
  "study-plans": "Planes de estudio",
  "academic-levels": "Niveles",
  spaces: "Espacios",
  prerequisites: "Correlatividades",
  "academic-spaces": "Espacios académicos",
  instruments: "Instrumentos",
  "enrollment-periods": "Períodos",
  enrollment: "Nueva inscripción",
  courses: "Cursos",
  shifts: "Turnos",
  "enrollment-applications": "Solicitudes",
  "guardian-links": "Vinculaciones",
  "my-dependents": "Personas a cargo",
  "my-enrollment-applications": "Mis inscripciones",
  "course-enrollments": "Cursadas",
  reports: "Reportes",
  "my-course-enrollments": "Mis materias",
  "my-schedules": "Mis horarios",
  "my-teaching": "Mis clases",
  schedules: "Mis horarios",
  waitlist: "Lista de espera",
};

type BreadcrumbSegment = {
  label: string;
  href?: string;
};

type InstitutionalBreadcrumbProps = {
  hiddenSegments?: readonly string[];
  segmentHrefs?: Readonly<Record<string, string>>;
  segmentLabels?: Readonly<Record<string, string>>;
  trailingLabel?: string;
  trailingParents?: readonly BreadcrumbSegment[];
};

const EMPTY_SEGMENT_LABELS: Readonly<Record<string, string>> = {};

const EMPTY_SEGMENTS: readonly string[] = [];

const EMPTY_PARENTS: readonly BreadcrumbSegment[] = [];

export function InstitutionalBreadcrumb({
  hiddenSegments = EMPTY_SEGMENTS,
  segmentHrefs = EMPTY_SEGMENT_LABELS,
  segmentLabels = EMPTY_SEGMENT_LABELS,
  trailingLabel,
  trailingParents = EMPTY_PARENTS,
}: InstitutionalBreadcrumbProps): ReactElement {
  const pathname = usePathname();

  const profileRoot = pathname.match(/^\/self-service\/[^/]+/)?.[0];

  const profileLabels = profileRoot ? { ...segmentLabels, "enrollment-applications": "Mis inscripciones", courses: "Mis materias" } : segmentLabels;

  const profileHiddenSegments = profileRoot ? [...hiddenSegments, ...pathname.split("/").slice(1, 3)] : hiddenSegments;

  const segments = getSegments(pathname, profileLabels, segmentHrefs, profileHiddenSegments, trailingLabel, trailingParents);

  if (profileRoot && segments[0]) {
    segments[0].href = profileRoot;
  }

  return (
    <Breadcrumb className="text-muted-foreground max-w-full min-w-0">
      <BreadcrumbList className="no-scrollbar min-w-0 flex-nowrap overflow-x-auto whitespace-nowrap">
        {segments.map((segment, index) => {
          const isLast = index === segments.length - 1;

          return (
            <Fragment key={index}>
              <BreadcrumbItem className="shrink-0">
                {isLast && <BreadcrumbPage className="text-muted-foreground font-medium">{segment.label}</BreadcrumbPage>}
                {!isLast && segment.href && (
                  <BreadcrumbLink asChild>
                    <Link href={segment.href}>{segment.label}</Link>
                  </BreadcrumbLink>
                )}
                {!isLast && !segment.href && <span>{segment.label}</span>}
              </BreadcrumbItem>
              {!isLast ? <BreadcrumbSeparator className="shrink-0" /> : null}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function getSegments(
  pathname: string,
  customSegmentLabels: Readonly<Record<string, string>>,
  segmentHrefs: Readonly<Record<string, string>>,
  hiddenSegments: readonly string[],
  trailingLabel?: string,
  trailingParents: readonly BreadcrumbSegment[] = EMPTY_PARENTS,
): BreadcrumbSegment[] {
  const parts = pathname.split("/").filter(Boolean);

  const segments: BreadcrumbSegment[] = [{ label: "Inicio", href: "/" }];

  const hiddenSegmentSet = new Set(hiddenSegments);

  const visiblePartCount = parts.filter((part) => !hiddenSegmentSet.has(part)).length;

  let accumulatedPath = "";

  let visiblePartIndex = 0;

  for (const part of parts) {
    accumulatedPath = `${accumulatedPath}/${part}`;

    if (hiddenSegmentSet.has(part)) {
      continue;
    }

    const isLast = visiblePartIndex === visiblePartCount - 1 && !trailingLabel;

    const label = customSegmentLabels[part] ?? SEGMENT_LABELS[part] ?? "Editar";

    const groupLabel = ["audit-events", "emails"].includes(part) ? "Actividad" : getAcademicBreadcrumbGroupLabel(part);

    if (groupLabel) {
      segments.push({ label: groupLabel });
    }

    segments.push({
      label,
      href: isLast ? undefined : (segmentHrefs[part] ?? accumulatedPath),
    });
    visiblePartIndex += 1;
  }

  if (trailingLabel) {
    segments.push(...trailingParents, { label: trailingLabel });
  }

  return segments;
}
