import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DemographicRangeFilters } from "@features/institutional-reports/components/demographic-range-filters";

const mockNavigate = jest.fn();

jest.mock("@common/components/ui/data-table-navigation", () => ({
  useDataTableNavigation: () => ({ isPending: false, navigate: mockNavigate }),
}));

it("adds a range from the filter menu and applies it", async () => {
  const user = userEvent.setup();

  render(<DemographicRangeFilters ageRanges="12-17" />);

  await user.click(screen.getByRole("button", { name: "Rangos de edad 12–17" }));
  await user.click(screen.getByRole("button", { name: "Agregar rango" }));
  await user.type(screen.getByRole("textbox", { name: "Hasta del rango 2" }), "29");
  await user.click(screen.getByRole("button", { name: "Aplicar" }));

  expect(mockNavigate).toHaveBeenCalledWith({ ageRanges: "12-17,18-29" });
});
