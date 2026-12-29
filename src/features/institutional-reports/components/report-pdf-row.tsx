import type { ReactElement } from "react";

import { Text, View } from "@react-pdf/renderer";

import { enrollmentPdfStyles as styles } from "@features/enrollment-pdf/constants/enrollment-pdf-document.styles";
import { formatReportPdfValue } from "@features/institutional-reports/utils/report-pdf-value.util";

export type ReportPdfColumn = { label: string; width: number; isList: boolean };

// Average character width and usable table width, in points.
const CHARACTER_WIDTH = 5;

const TABLE_WIDTH = 538;

const MAX_UNBROKEN_LINES = 45;

// A row taller than a page has to break; the rest stay whole.
function fitsOnPage(row: string[], columns: ReportPdfColumn[]): boolean {
  return row.every((value, index) => {
    const charactersPerLine = Math.max(1, Math.floor(((columns[index].width / 100) * TABLE_WIDTH - 9) / CHARACTER_WIDTH));

    return value.split("\n").reduce((total, line) => total + Math.max(1, Math.ceil(line.length / charactersPerLine)), 0) < MAX_UNBROKEN_LINES;
  });
}

export function ReportPdfRow({ row, columns }: { row: (string | number)[]; columns: ReportPdfColumn[] }): ReactElement {
  const values = row.map((value, index) => formatReportPdfValue(value, columns[index].label));

  return (
    <View style={styles.tableRow} wrap={!fitsOnPage(values, columns)}>
      {columns.map(({ label, width, isList }, index) => (
        <View
          key={label}
          style={[
            styles.cell,
            index ? styles.cellDivider : [styles.firstCell, { justifyContent: "center" }],
            isList ? { alignItems: "flex-start", textAlign: "left" } : {},
            { width: `${width}%`, rowGap: 3 },
          ]}
        >
          {values[index].split("\n\n").map((entry, entryIndex) => {
            const [main, ...details] = entry.split("\n");

            return (
              <View key={entryIndex} style={{ alignItems: index && !isList ? "center" : "flex-start" }}>
                <Text style={[styles.cellText, index ? {} : styles.selectionName]}>{main}</Text>
                {details.map((detail, detailIndex) => (
                  <Text key={detailIndex} style={isList ? styles.cellText : styles.selectionPlan}>
                    {detail}
                  </Text>
                ))}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}
