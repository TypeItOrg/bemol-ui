import type { ReactElement } from "react";

import { Document, Page, Text, View } from "@react-pdf/renderer";

import { EnrollmentPdfFieldSection } from "@features/enrollment-pdf/components/enrollment-pdf-field-section";
import { EnrollmentPdfInstitutionHeader } from "@features/enrollment-pdf/components/enrollment-pdf-institution-header";
import { EnrollmentPdfPageFrame } from "@features/enrollment-pdf/components/enrollment-pdf-page-frame";
import { enrollmentPdfStyles as styles } from "@features/enrollment-pdf/constants/enrollment-pdf-document.styles";
import { formatEnrollmentPdfDate } from "@features/enrollment-pdf/utils/format-enrollment-pdf-date.util";
import { ReportPdfRow, type ReportPdfColumn } from "@features/institutional-reports/components/report-pdf-row";
import {
  REPORT_PDF_COLUMN_WIDTHS,
  REPORT_PDF_DEFAULT_COLUMN_WIDTH,
  REPORT_PDF_TABLE_TITLES,
} from "@features/institutional-reports/constants/report-pdf.constants";
import type { ReportExportData } from "@features/institutional-reports/types/report-export-data.types";
import { reportNumberFormatter } from "@features/institutional-reports/utils/academic-report.util";
import { formatReportPdfValue } from "@features/institutional-reports/utils/report-pdf-value.util";

// Several "label: value" lines read better aligned to the left.
const LIST_COLUMNS = new Set(["Datos personales", "Turno y autorización"]);

function getColumns(labels: string[]): ReportPdfColumn[] {
  const widths = labels.map((label) => REPORT_PDF_COLUMN_WIDTHS[label] ?? REPORT_PDF_DEFAULT_COLUMN_WIDTH);

  const total = widths.reduce((sum, width) => sum + width, 0);

  return labels.map((label, index) => ({ label, width: (widths[index] / total) * 100, isList: LIST_COLUMNS.has(label) }));
}

export function ReportPdfDocument({ data: { institution, report, rows }, logo }: { data: ReportExportData; logo?: string }): ReactElement {
  const columns = getColumns(report.columns);

  // The API sends UTC without an offset.
  const issuedAt = formatEnrollmentPdfDate(/(Z|[+-]\d{2}:\d{2})$/.test(report.cutoffUtc) ? report.cutoffUtc : `${report.cutoffUtc}Z`);

  const fields = Object.entries(report.filters)
    .filter(([label]) => label !== "Orden")
    .map(([label, value]) => ({ label, value: formatReportPdfValue(value, label) }));

  return (
    <Document title={`${report.title} | ${institution.name} - Bemol`} author={institution.name} creator="Bemol" producer="Bemol" language="es-AR">
      <Page size="A4" style={styles.page}>
        <View style={styles.form}>
          <EnrollmentPdfInstitutionHeader
            institution={institution}
            logo={logo}
            metadata={[
              { label: "Fecha de emisión", value: issuedAt },
              { label: "Registros", value: reportNumberFormatter.format(report.totalRows) },
            ]}
          />
          <View style={styles.identification} wrap={false}>
            <Text style={styles.title}>{report.title}</Text>
          </View>
          <EnrollmentPdfFieldSection section={{ title: "Datos del reporte", fields, allowPageBreaks: false }} />
          <View style={styles.grow}>
            <Text style={styles.heading} fixed minPresenceAhead={60}>
              {REPORT_PDF_TABLE_TITLES[report.columns[0]] ?? report.title}
            </Text>
            <View style={styles.tableRow} fixed minPresenceAhead={40}>
              {columns.map(({ label, width }, index) => (
                <Text key={label} style={[styles.headerCell, index ? styles.headerDivider : styles.firstCell, { width: `${width}%` }]}>
                  {label}
                </Text>
              ))}
            </View>
            {rows.map((row, index) => (
              <ReportPdfRow key={index} row={row} columns={columns} />
            ))}
            {rows.length === 0 ? <Text style={styles.introduction}>No hay resultados para los filtros aplicados.</Text> : null}
          </View>
        </View>
        <EnrollmentPdfPageFrame />
      </Page>
    </Document>
  );
}
