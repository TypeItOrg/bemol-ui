import type { ReactElement } from "react";

import { Image, Text, View } from "@react-pdf/renderer";

import { missingStyle } from "@features/enrollment-pdf/components/enrollment-pdf-field-section";
import { enrollmentPdfStyles as styles } from "@features/enrollment-pdf/constants/enrollment-pdf-document.styles";
import type { EnrollmentPdfData } from "@features/enrollment-pdf/types/enrollment-pdf-data.types";

export function EnrollmentPdfInstitutionHeader({
  institution,
  logo,
  heading,
  metadata,
}: {
  institution: EnrollmentPdfData["institution"];
  logo?: string;
  heading?: string | null;
  metadata: { label: string; value: string }[];
}): ReactElement {
  return (
    <View style={styles.institution} wrap={false}>
      {logo ? (
        <View style={styles.logoFrame}>
          {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf images have no alt attribute. */}
          <Image style={styles.logo} src={logo} />
        </View>
      ) : null}
      <View style={styles.institutionDetails}>
        <Text style={styles.institutionName}>{institution.name}</Text>
        <Text style={[styles.institutionContact, missingStyle(institution.address)]}>{institution.address}</Text>
        <View style={[styles.institutionContact, styles.institutionContacts]}>
          <Text style={[styles.contactText, missingStyle(institution.phone)]}>{institution.phone}</Text>
          <View style={styles.contactSeparator} />
          <Text style={[styles.contactText, missingStyle(institution.email)]}>{institution.email}</Text>
        </View>
        {heading ? <Text style={styles.institutionHeading}>{heading}</Text> : null}
      </View>
      <View style={[styles.metadata, metadata.length > 1 ? {} : { justifyContent: "center" }]}>
        {metadata.map(({ label, value }) => (
          <View key={label}>
            <Text style={styles.metadataTerm}>{label}</Text>
            <Text style={styles.metadataValue}>{value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
