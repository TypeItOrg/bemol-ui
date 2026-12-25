import {
  FileTextIcon,
  BookOpenIcon,
  BookMarkedIcon,
  Building2Icon,
  ChartNoAxesCombinedIcon,
  CalendarRangeIcon,
  ClockIcon,
  FilePenLineIcon,
  ClipboardListIcon,
  GraduationCapIcon,
  HouseIcon,
  LibraryBigIcon,
  Music2Icon,
  RouteIcon,
  ScrollTextIcon,
  ShieldCheckIcon,
  UserLockIcon,
  UserRoundCheckIcon,
  UserRoundIcon,
  UsersIcon,
} from "lucide-react";

import type { NavigationItem } from "@common/utils/navigation.util";

import { GUARDIAN_DEPENDENTS_PAGE_PATH } from "@features/guardian-dependents/constants/guardian-dependent.constants";
import { GUARDIAN_LINKS_PAGE_PATH } from "@features/guardian-links/constants/guardian-link.constants";
import { getInstitutionalActivityHomeLinks } from "@features/institutional-activity/utils/institutional-activity-access.util";
import { INSTITUTIONAL_PERMISSION } from "@features/institutional-auth/types/institutional-permission.types";
import type { InstitutionalUser } from "@features/institutional-auth/types/institutional-user.types";
import {
  canViewAcademicNavigation,
  canManageDependents,
  canReviewGuardianLinks,
  canStartEnrollmentApplication,
  canViewAccountSecurity,
  canViewOwnEnrollmentApplications,
  canViewOwnFormation,
} from "@features/institutional-auth/utils/institutional-applicant-role.util";
import { hasAnyInstitutionalPermission, hasInstitutionalPermission } from "@features/institutional-auth/utils/institutional-permission.util";
import { REPORT_PERMISSIONS } from "@features/institutional-reports/constants/report-access.constants";

export type InstitutionalNavigationSection = {
  label?: string;
  items: readonly NavigationItem[];
};

export const INSTITUTIONAL_PRIMARY_NAVIGATION_ITEM = {
  title: "Inicio",
  url: "/",
  icon: HouseIcon,
  exact: true,
} satisfies NavigationItem;

export function getInstitutionalNavigationSections(
  user: InstitutionalUser,
  primaryItem: NavigationItem = INSTITUTIONAL_PRIMARY_NAVIGATION_ITEM,
): InstitutionalNavigationSection[] {
  const profileRoot = user.personId ? `/self-service/${user.personId}` : undefined;

  const canManagePeople = hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.PERSON_READ_ANY);

  const canReadRoles = hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.ROLE_READ);

  const canReadInstitution = hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.INSTITUTION_READ);

  const canReadEnrollmentPeriods = hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.ENROLLMENT_PERIOD_READ);

  const canReadCourseEnrollments = hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.COURSE_ENROLLMENT_READ);

  const canReadReports = hasAnyInstitutionalPermission(user, REPORT_PERMISSIONS);

  const platformItems: NavigationItem[] = [
    ...(canReadReports ? [{ title: "Reportes", url: "/reports", icon: ChartNoAxesCombinedIcon, hideFromMobileShortcuts: true }] : []),
    ...(canReadInstitution ? [{ title: "Institución", url: "/institution", icon: Building2Icon }] : []),
    ...(canManagePeople ? [{ title: "Usuarios", url: "/people", icon: UsersIcon }] : []),
    ...(canReadRoles ? [{ title: "Roles y permisos", url: "/roles", icon: UserLockIcon }] : []),
    ...getInstitutionalActivityHomeLinks(user).map(({ href, title, icon }) => ({ title, url: href, icon })),
  ];

  const academicItems: NavigationItem[] = canViewAcademicNavigation(user)
    ? [
        ...(hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.DOCUMENT_CATALOG_READ)
          ? [{ title: "Documentación", url: "/documentation", icon: FileTextIcon }]
          : []),
        ...(hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.ACADEMIC_OFFER_READ)
          ? [{ title: "Oferta académica", url: "/academic-offers", icon: GraduationCapIcon }]
          : []),
        ...(hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.ACADEMIC_YEAR_READ)
          ? [{ title: "Ciclos lectivos", url: "/academic-years", icon: CalendarRangeIcon }]
          : []),
        ...(hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.TRAINING_PATH_READ)
          ? [{ title: "Trayectos formativos", url: "/training-paths", icon: RouteIcon }]
          : []),
        ...(hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.STUDY_PLAN_READ)
          ? [{ title: "Planes de estudio", url: "/study-plans", icon: BookMarkedIcon }]
          : []),
        ...(hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.ACADEMIC_SPACE_READ)
          ? [{ title: "Espacios académicos", url: "/academic-spaces", icon: LibraryBigIcon }]
          : []),
        ...(hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.INSTRUMENT_READ)
          ? [{ title: "Instrumentos", url: "/instruments", icon: Music2Icon }]
          : []),
        ...(hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.COURSE_READ)
          ? [{ title: "Cursos", url: "/courses", icon: GraduationCapIcon }]
          : []),
        ...(canReadCourseEnrollments ? [{ title: "Cursadas", url: "/course-enrollments", icon: ScrollTextIcon }] : []),
        ...(user.capabilities.canViewTeaching ? [{ title: "Mis clases", url: "/my-teaching", icon: GraduationCapIcon }] : []),
        ...(user.capabilities.canViewTeaching ? [{ title: "Mis horarios", url: "/my-teaching/schedules", icon: CalendarRangeIcon }] : []),
        ...(hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.SHIFT_READ) ? [{ title: "Turnos", url: "/shifts", icon: ClockIcon }] : []),
      ]
    : [];

  const enrollmentItems: NavigationItem[] = [
    ...(canReadEnrollmentPeriods ? [{ title: "Períodos de inscripción", url: "/enrollment-periods", icon: CalendarRangeIcon }] : []),
    ...(profileRoot && canStartEnrollmentApplication(user)
      ? [{ title: "Nueva inscripción", url: `${profileRoot}/enrollment`, icon: FilePenLineIcon }]
      : []),
    ...(profileRoot && canViewOwnEnrollmentApplications(user)
      ? [{ title: "Mis inscripciones", url: `${profileRoot}/enrollment-applications`, icon: UserRoundCheckIcon }]
      : []),
    ...(hasInstitutionalPermission(user, INSTITUTIONAL_PERMISSION.ENROLLMENT_APPLICATION_READ)
      ? [{ title: "Solicitudes de inscripción", url: "/enrollment-applications", icon: ClipboardListIcon }]
      : []),
    ...(canReviewGuardianLinks(user) ? [{ title: "Solicitudes de vinculación", url: GUARDIAN_LINKS_PAGE_PATH, icon: UsersIcon }] : []),
  ];

  return [
    {
      items: [primaryItem],
    },
    ...(platformItems.length > 0 ? [{ label: "Institución", items: platformItems }] : []),
    ...(academicItems.length > 0 ? [{ label: "Académico", items: academicItems }] : []),
    ...(enrollmentItems.length > 0 ? [{ label: "Inscripciones", items: enrollmentItems }] : []),
    ...(profileRoot && canViewOwnFormation(user)
      ? [
          {
            label: "Formación",
            items: [
              { title: "Mis materias", url: `${profileRoot}/courses`, icon: BookOpenIcon },
              { title: "Mis horarios", url: `${profileRoot}/schedules`, icon: CalendarRangeIcon },
            ],
          },
        ]
      : []),
    {
      label: "Personal",
      items: [
        { title: "Perfil", url: "/account/profile", icon: UserRoundIcon },
        ...(canViewAccountSecurity(user) ? [{ title: "Seguridad", url: "/account/security", icon: ShieldCheckIcon }] : []),
        ...(canManageDependents(user) ? [{ title: "Personas a cargo", url: GUARDIAN_DEPENDENTS_PAGE_PATH, icon: UsersIcon }] : []),
      ],
    },
  ];
}
