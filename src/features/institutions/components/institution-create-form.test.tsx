import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { createInstitutionAction } from "@features/institutions/actions/create-institution.action";
import { InstitutionForm } from "@features/institutions/components/institution-form";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
jest.mock("@features/locations/components/location-picker", () => ({
  LocationPicker: () => null,
}));
jest.mock("@features/institutions/actions/update-institution.action", () => ({ updateInstitutionAction: jest.fn() }));
jest.mock("@features/institutions/actions/create-institution.action", () => ({ createInstitutionAction: jest.fn() }));
jest.mock("@features/institutions/actions/presign-institution-logo.action", () => ({ presignInstitutionLogoUploadAction: jest.fn() }));

it("asks for the subdomain when creating an institution", async () => {
  const user = userEvent.setup();
  render(<InstitutionForm mode="create" baseDomain="bemol.test" />);

  const subdomain = screen.getByLabelText(/Subdominio/);
  await user.type(subdomain, "cboero");

  expect(subdomain).toHaveValue("cboero");
  expect(screen.getByText(".bemol.test")).toBeInTheDocument();
  expect(screen.queryByLabelText("Imagen del logo")).not.toBeInTheDocument();
  expect(createInstitutionAction).not.toHaveBeenCalled();
});
