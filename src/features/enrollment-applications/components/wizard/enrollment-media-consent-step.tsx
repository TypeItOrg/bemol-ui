"use client";

import type { ReactElement } from "react";

import { AudioLinesIcon } from "lucide-react";

import { Card, CardContent } from "@common/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@common/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@common/components/ui/select";
import { TabsContent } from "@common/components/ui/tabs";

import { EnrollmentStepCardHeader } from "@features/enrollment-applications/components/enrollment-step-card-header";
import type { EnrollmentWizardModel } from "@features/enrollment-applications/types/enrollment-wizard-model.types";

export function EnrollmentMediaConsentStep({
  stepTitle,
  preference,
  updatePreference,
  getFieldError,
  readOnly,
}: Pick<EnrollmentWizardModel, "preference" | "updatePreference" | "getFieldError" | "readOnly"> & { stepTitle: string }): ReactElement {
  const error = getFieldError(["preference", "mediaConsent"]);

  const value = typeof preference.mediaConsent === "boolean" ? String(preference.mediaConsent) : "";

  return (
    <TabsContent value="media-consent">
      <Card className="bg-muted/25">
        <EnrollmentStepCardHeader icon={AudioLinesIcon} title={stepTitle} description="Elegí si autorizás estos usos de imagen y voz." />
        <CardContent>
          <Field data-invalid={Boolean(error)} className="max-w-xl">
            <FieldLabel htmlFor="mediaConsent" required>
              Autorización de imagen y voz
            </FieldLabel>
            <FieldDescription id="media-consent-description">
              Autorizo a la institución a registrar y difundir fotografías, videos y grabaciones de voz con fines pedagógicos y de difusión cultural.
            </FieldDescription>
            <Select
              value={value}
              onValueChange={(choice) => {
                if (choice === "true" || choice === "false") {
                  updatePreference("mediaConsent", choice === "true");
                }
              }}
              disabled={readOnly}
            >
              <SelectTrigger id="mediaConsent" className="w-full" aria-invalid={Boolean(error)} aria-describedby="media-consent-description">
                <SelectValue placeholder="Elegí Sí o No" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">Sí, autorizo</SelectItem>
                <SelectItem value="false">No autorizo</SelectItem>
              </SelectContent>
            </Select>
            <FieldError errors={[{ message: error }]} />
          </Field>
        </CardContent>
      </Card>
    </TabsContent>
  );
}
