import type { ReactElement } from "react";

import { Text, View } from "@react-pdf/renderer";

import { enrollmentPdfStyles as styles } from "@features/enrollment-pdf/constants/enrollment-pdf-document.styles";

export function EnrollmentPdfPageFrame(): ReactElement {
  return (
    <>
      {/* Close the frame at page breaks; continued pages already start with a repeated title border. */}
      <View
        fixed
        style={styles.frameLayer}
        // react-pdf passes totalPages to View render at runtime, but its View type omits it.
        render={(props) => {
          const { pageNumber, totalPages } = props as typeof props & { totalPages: number };

          return pageNumber < totalPages ? <View style={styles.frameBottom} /> : null;
        }}
      />
      <Text style={styles.pageNumber} fixed render={({ pageNumber, totalPages }) => `Página ${pageNumber} / ${totalPages}`} />
    </>
  );
}
