import type { EnrollmentPdfData } from "@features/enrollment-pdf/types/enrollment-pdf-data.types";
import { getInstitutionLogoUrl } from "@features/institutions/utils/institution-logo-url.util";
import { loadInstitutionPdfLogo } from "@features/institutions/utils/load-institution-pdf-logo.util";

export async function renderEnrollmentPdf(data: EnrollmentPdfData): Promise<Blob> {
  const [{ pdf }, { EnrollmentPdfDocument }, { registerEnrollmentPdfFonts }, logo] = await Promise.all([
    import("@react-pdf/renderer"),
    import("@features/enrollment-pdf/components/enrollment-pdf-document"),
    import("@features/enrollment-pdf/utils/register-enrollment-pdf-fonts.util"),
    loadInstitutionPdfLogo(data.institutionId ? getInstitutionLogoUrl(data.institutionId, data.logoUrl) : null),
  ]);

  registerEnrollmentPdfFonts(window.location.origin);

  return pdf(<EnrollmentPdfDocument data={data} logo={logo} />).toBlob();
}
