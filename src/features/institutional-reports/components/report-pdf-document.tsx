import type { ReactElement } from "react";

import { Document, Image as PdfImage, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import type { ReportExportData } from "@features/institutional-reports/types/report-export-data.types";

const styles = StyleSheet.create({
  page: { fontFamily: "Manrope", fontSize: 9, color: "#17243a", paddingTop: 75, paddingHorizontal: 33, paddingBottom: 38 },
  header: {
    position: "absolute",
    top: 26,
    left: 33,
    right: 33,
    height: 35,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#a9b9cc",
  },
  title: { fontSize: 15, fontWeight: 700 },
  logo: { width: 53, height: 26, objectFit: "contain" },
  footer: { position: "absolute", left: 33, right: 33, bottom: 18, textAlign: "right", color: "#415470" },
  filters: { flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 5, paddingBottom: 12 },
  row: { flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: "#dae2ec" },
  column: { paddingVertical: 5, paddingHorizontal: 6 },
  records: { rowGap: 3 },
  tableHeader: { flexDirection: "row", alignItems: "center", backgroundColor: "#243954", color: "#ffffff", fontWeight: 700 },
  empty: { padding: 10, color: "#415470" },
});

const number = new Intl.NumberFormat("es-AR");

const yearLabels = new Set(["Ciclo lectivo", "Ciclo del logro"]);

function formatNumber(value: number, label: string): string {
  return yearLabels.has(label) ? String(value) : number.format(value);
}

function formatValue(value: string | number, label = ""): string {
  if (typeof value === "number") {
    return formatNumber(value, label);
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-");

    return `${day}/${month}/${year}`;
  }

  return value;
}

function fitsOnPage(row: (string | number)[], widths: number[], landscape: boolean): boolean {
  const tableWidth = landscape ? 775 : 529;

  const totalWeight = widths.reduce((total, width) => total + width, 0);

  return row.every((value, index) => {
    const columnWidth = (widths[index] / totalWeight) * tableWidth - 12;

    const charactersPerLine = Math.max(1, Math.floor(columnWidth / 9));

    const lines = String(value)
      .split("\n")
      .reduce((total, line) => total + Math.max(1, Math.ceil(line.length / charactersPerLine)), 0);

    return lines < 22;
  });
}

export function ReportPdfDocument({ data: { report, rows }, logo }: { data: ReportExportData; logo?: string }): ReactElement {
  const landscape = report.columns.length > 4;

  const widths = report.columns.map((label) => {
    if (label === "Nivel y espacio") {
      return 1.65;
    }

    if (label === "Curso" || label === "Cupos vacantes" || label.includes("Horarios")) {
      return 2;
    }

    if (label === "Nivel" || label === "Clase" || label === "Estudiantes") {
      return 0.7;
    }

    return 1;
  });

  const [day, time] = report.cutoffUtc.split("T");

  return (
    <Document title={report.title} language="es-AR">
      <Page size="A4" orientation={landscape ? "landscape" : "portrait"} style={styles.page}>
        <View style={styles.header} fixed>
          {logo ? <PdfImage src={logo} style={styles.logo} /> : null}
          <Text style={styles.title}>{report.title}</Text>
        </View>
        <View style={styles.filters}>
          <Text>
            Fecha de corte {formatValue(day)} {time?.slice(0, 8)} UTC
          </Text>
          <Text>Filas {number.format(report.totalRows)}</Text>
          {Object.entries(report.filters).map(([label, value]) => (
            <Text key={label}>
              {label} · {formatValue(value, label)}
            </Text>
          ))}
        </View>
        <View style={styles.tableHeader} fixed>
          {report.columns.map((label, index) => (
            <Text key={label} style={[styles.column, { flexBasis: 0, flexGrow: widths[index] }]}>
              {label}
            </Text>
          ))}
        </View>
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row} wrap={!fitsOnPage(row, widths, landscape)}>
            {row.map((value, index) => (
              <View key={report.columns[index]} style={[styles.column, styles.records, { flexBasis: 0, flexGrow: widths[index] }]}>
                {(typeof value === "number" ? formatNumber(value, report.columns[index]) : value).split("\n\n").map((entry, entryIndex) => (
                  <Text key={entryIndex}>{entry}</Text>
                ))}
              </View>
            ))}
          </View>
        ))}
        {rows.length === 0 ? <Text style={styles.empty}>No hay resultados para los filtros aplicados.</Text> : null}
        <Text style={styles.footer} fixed render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
      </Page>
    </Document>
  );
}
