"use client";

import { useState, type ReactElement } from "react";

import { ChevronDownIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@common/components/ui/button";
import { useDataTableNavigation } from "@common/components/ui/data-table-navigation";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@common/components/ui/dropdown-menu";
import { parseHttpResponse } from "@common/utils/http-response-error.util";

import { reportExportDataSchema } from "@features/institutional-reports/schemas/report-export-data.schema";
import { getInstitutionLogoUrl } from "@features/institutions/utils/institution-logo-url.util";

const downloadError = "No se pudo exportar el reporte. Intentá nuevamente.";

const excelType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export function ReportExportMenu({
  href,
  institutionId,
  disabled = false,
}: {
  href: string;
  institutionId: string;
  disabled?: boolean;
}): ReactElement {
  const { isPending } = useDataTableNavigation();

  const [exporting, setExporting] = useState(false);

  async function download(format: "xlsx" | "pdf"): Promise<void> {
    setExporting(true);

    let preview: Window | null = null;

    try {
      if (format === "pdf") {
        preview = window.open("about:blank", "_blank");

        if (preview) {
          preview.opener = null;
        }
      }

      const url = new URL(href, window.location.origin);

      url.searchParams.set("format", format);

      const response = await fetch(url.pathname + url.search, { cache: "no-store" });

      if (!response.ok) {
        await parseHttpResponse(response, downloadError);
      }

      let blob: Blob;

      let fileName: string;

      if (format === "pdf") {
        const data = reportExportDataSchema.parse(await response.json());

        const { renderReportPdf } = await import("@features/institutional-reports/utils/render-report-pdf.util");

        const logoPath = getInstitutionLogoUrl(institutionId, `/api/v1/institutions/${institutionId}/logo`);

        blob = await renderReportPdf(data, logoPath);
        fileName = `${data.report.fileName}.pdf`;
      } else {
        if (response.headers.get("content-type")?.split(";")[0] !== excelType) {
          throw new Error(downloadError);
        }

        const name = response.headers.get("content-disposition")?.match(/filename="?([a-z0-9-]+\.xlsx)"?/i)?.[1];

        blob = await response.blob();
        fileName = name ?? "reporte.xlsx";
      }

      if (!blob.size) {
        throw new Error(downloadError);
      }

      const downloadUrl = URL.createObjectURL(blob);

      if (preview && !preview.closed) {
        preview.location.replace(downloadUrl);

        return;
      }

      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = fileName;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1_000);
    } catch (error) {
      preview?.close();
      toast.error(error instanceof Error && error.name === "HttpResponseError" ? error.message : downloadError);
    } finally {
      setExporting(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="w-full" variant="outline" type="button" disabled={disabled || isPending || exporting} aria-busy={exporting}>
          {exporting ? "Exportando…" : "Exportar"}
          <ChevronDownIcon aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 p-1.5">
        <DropdownMenuItem className="px-2.5 py-1.5" onSelect={() => void download("xlsx")}>
          Excel
        </DropdownMenuItem>
        <DropdownMenuItem className="px-2.5 py-1.5" onSelect={() => void download("pdf")}>
          PDF<span className="sr-only"> (abre en una nueva pestaña)</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
