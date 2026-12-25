import type { ReportExportData } from "@features/institutional-reports/types/report-export-data.types";
import { loadInstitutionPdfLogo } from "@features/institutions/utils/load-institution-pdf-logo.util";

export async function renderReportPdf(data: ReportExportData, logoPath: string | null): Promise<Blob> {
  const [{ pdf }, { ReportPdfDocument }, { registerEnrollmentPdfFonts }, logo] = await Promise.all([
    import("@react-pdf/renderer"),
    import("@features/institutional-reports/components/report-pdf-document"),
    import("@features/enrollment-pdf/utils/register-enrollment-pdf-fonts.util"),
    loadInstitutionPdfLogo(logoPath),
  ]);

  registerEnrollmentPdfFonts(window.location.origin);

  return pdf(<ReportPdfDocument data={data} logo={logo} />).toBlob();
}
