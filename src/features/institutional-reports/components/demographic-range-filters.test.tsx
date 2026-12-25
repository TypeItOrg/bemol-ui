import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DemographicRangeFilters } from "@features/institutional-reports/components/demographic-range-filters";

const mockNavigate = jest.fn();

jest.mock("@common/components/ui/data-table-navigation", () => ({
  useDataTableNavigation: () => ({ isPending: false, navigate: mockNavigate }),
}));

it("applies a single age and disables export while filters are being edited", async () => {
  const user = userEvent.setup();

  render(
    <DemographicRangeFilters ageRanges="12-17" institutionId="institution" needsDates={false} exportHref="/api/institutional/reports/demographics" />,
  );

  expect(screen.getByRole("button", { name: "Exportar" })).toBeEnabled();
  await user.click(screen.getByRole("button", { name: "Agregar rango" }));
  expect(screen.getByRole("button", { name: "Exportar" })).toBeDisabled();

  await user.type(screen.getByRole("spinbutton", { name: "Desde del rango 2" }), "9");
  await user.type(screen.getByRole("spinbutton", { name: "Hasta del rango 2" }), "9");
  await user.click(screen.getByRole("button", { name: "Aplicar filtros" }));

  expect(mockNavigate).toHaveBeenCalledWith({ ageRanges: "12-17,9-9", startDate: undefined, endDate: undefined });
});
