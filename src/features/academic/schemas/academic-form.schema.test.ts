import { academicStatusSchema, parseAcademicForm } from "@features/academic/schemas/academic-form.schema";
import { AcademicResource } from "@features/academic/types/academic-resource.types";
import {
  getCurrentAcademicYear,
  getMaxAcademicYear,
  isAcademicYearInRange,
  parseAcademicYearFilter,
} from "@features/academic/utils/academic-year.util";

describe("academic form schemas", () => {
  it("requires both academic year dates", () => {
    const year = getCurrentAcademicYear();
    const formData = academicYearFormData(year, `${year}-03-01`, "");

    const result = parseAcademicForm(AcademicResource.ACADEMIC_YEAR, formData);

    expect(result.success).toBe(false);
  });

  it("rejects inverted academic year dates", () => {
    const year = getCurrentAcademicYear();
    const formData = academicYearFormData(year, `${year}-07-31`, `${year}-07-29`);

    const result = parseAcademicForm(AcademicResource.ACADEMIC_YEAR, formData);

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["endDate"],
            message: "La fecha final no puede ser anterior a la inicial.",
          }),
        ]),
      );
    }
  });

  it("rejects impossible calendar dates", () => {
    const year = getCurrentAcademicYear();
    const formData = academicYearFormData(year, `${year}-02-30`, `${year}-03-30`);

    const result = parseAcademicForm(AcademicResource.ACADEMIC_YEAR, formData);

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([expect.objectContaining({ path: ["startDate"], message: "Ingresá una fecha válida." })]),
      );
    }
  });

  it("rejects an academic year outside the supported range", () => {
    const formData = academicYearFormData(getMaxAcademicYear() + 1, "", "");

    const result = parseAcademicForm(AcademicResource.ACADEMIC_YEAR, formData);

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(expect.arrayContaining([expect.objectContaining({ path: ["year"] })]));
    }
  });

  it("rejects an academic year start date from another year", () => {
    const year = getCurrentAcademicYear();
    const formData = academicYearFormData(year, `${year - 1}-12-01`, `${year}-12-15`);

    const result = parseAcademicForm(AcademicResource.ACADEMIC_YEAR, formData);

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["startDate"],
            message: "La fecha de inicio debe pertenecer al año del ciclo lectivo.",
          }),
        ]),
      );
    }
  });

  it("accepts an academic year that finishes during the following calendar year", () => {
    const year = getCurrentAcademicYear();
    const formData = academicYearFormData(year, `${year}-08-01`, `${year + 1}-07-31`);

    expect(parseAcademicForm(AcademicResource.ACADEMIC_YEAR, formData).success).toBe(true);
  });

  it("requires academic year dates when activating from the edit form", () => {
    const year = getCurrentAcademicYear();
    const formData = academicYearFormData(year, "", "");
    formData.set("status", "ACTIVE");

    const result = parseAcademicForm(AcademicResource.ACADEMIC_YEAR, formData);

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["status"],
            message: "Completá las fechas de inicio y finalización para activar el ciclo lectivo.",
          }),
        ]),
      );
    }
  });

  it("rejects an academic year ending more than one calendar year later", () => {
    const year = getCurrentAcademicYear();
    const formData = academicYearFormData(year, `${year}-03-01`, `${year + 2}-03-01`);

    const result = parseAcademicForm(AcademicResource.ACADEMIC_YEAR, formData);

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["endDate"],
            message: "La fecha de finalización debe pertenecer al año del ciclo lectivo o al siguiente.",
          }),
        ]),
      );
    }
  });

  it("normalizes optional descriptions", () => {
    const formData = new FormData();
    formData.set("name", "  Piano  ");
    formData.set("description", "");
    formData.set("icon", "PIANO");

    const result = parseAcademicForm(AcademicResource.INSTRUMENT, formData);

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data).toEqual({ name: "Piano", description: null, icon: "PIANO" });
    }
  });

  it("parses a shift with a required name and optional description", () => {
    const formData = new FormData();
    formData.set("name", "Turno mañana");
    formData.set("description", "De 8 a 12.");

    const result = parseAcademicForm(AcademicResource.SHIFT, formData);

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data).toEqual({ name: "Turno mañana", description: "De 8 a 12." });
    }
  });

  it("accepts an open-ended study-plan validity", () => {
    const formData = new FormData();
    formData.set("name", "Plan 2027");
    formData.set("trainingPathId", "8c56005e-d58f-49ac-9498-7b18551952d0");
    formData.set("effectiveFrom", "2027-03-01");
    formData.set("effectiveTo", "");

    const result = parseAcademicForm(AcademicResource.STUDY_PLAN, formData);

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data).toEqual({
        name: "Plan 2027",
        trainingPathId: "8c56005e-d58f-49ac-9498-7b18551952d0",
        effectiveFrom: "2027-03-01",
        effectiveTo: null,
      });
    }
  });

  it("parses the academic-space format from the form data", () => {
    const formData = academicSpaceFormData("Armonía", "SUBJECT", "GRUPAL");

    const result = parseAcademicForm(AcademicResource.ACADEMIC_SPACE, formData);

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data).toEqual({
        name: "Armonía",
        description: null,
        type: "SUBJECT",
        format: "GRUPAL",
        instrumental: false,
      });
    }
  });

  it.each([undefined, "", "on", "yes"])("rejects missing or unknown instrumental value %s", (value) => {
    const formData = academicSpaceFormData("Armonía", "SUBJECT", "GRUPAL");
    formData.delete("instrumental");

    if (value !== undefined) {
      formData.set("instrumental", value);
    }

    const result = parseAcademicForm(AcademicResource.ACADEMIC_SPACE, formData);
    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(expect.arrayContaining([expect.objectContaining({ path: ["instrumental"] })]));
    }
  });

  it.each(["true", "false"])("accepts explicit instrumental value %s", (value) => {
    const formData = academicSpaceFormData("Armonía", "SUBJECT", "GRUPAL");
    formData.set("instrumental", value);
    const result = parseAcademicForm(AcademicResource.ACADEMIC_SPACE, formData);
    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data).toMatchObject({ instrumental: value === "true" });
    }
  });

  it("rejects an unknown academic-space format", () => {
    const formData = academicSpaceFormData("Armonía", "SUBJECT", "HYBRID");

    const result = parseAcademicForm(AcademicResource.ACADEMIC_SPACE, formData);

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(expect.arrayContaining([expect.objectContaining({ path: ["format"] })]));
    }
  });

  it("rejects a study-plan final date without a start date", () => {
    const formData = new FormData();
    formData.set("name", "Plan 2027");
    formData.set("trainingPathId", "8c56005e-d58f-49ac-9498-7b18551952d0");
    formData.set("effectiveFrom", "");
    formData.set("effectiveTo", "2027-12-15");

    const result = parseAcademicForm(AcademicResource.STUDY_PLAN, formData);

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["effectiveFrom"],
            message: "Completá la fecha de inicio antes de indicar una fecha final.",
          }),
        ]),
      );
    }
  });

  it("accepts the effective date required to inactivate a study plan", () => {
    expect(
      academicStatusSchema.safeParse({
        resource: AcademicResource.STUDY_PLAN,
        status: "INACTIVE",
        effectiveTo: "2028-12-31",
      }).success,
    ).toBe(true);
  });

  it("requires an effective date when inactivating a study plan", () => {
    const result = academicStatusSchema.safeParse({
      resource: AcademicResource.STUDY_PLAN,
      status: "INACTIVE",
      effectiveTo: "",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["effectiveTo"],
            message: "Ingresá la fecha de finalización.",
          }),
        ]),
      );
    }
  });

  it("rejects a study-plan finalization before its effective start", () => {
    const result = academicStatusSchema.safeParse({
      resource: AcademicResource.STUDY_PLAN,
      status: "INACTIVE",
      effectiveFrom: "2028-03-01",
      effectiveTo: "2028-02-29",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["effectiveTo"],
            message: "La fecha final no puede ser anterior al inicio del plan.",
          }),
        ]),
      );
    }
  });
});

function academicYearFormData(year: number, startDate: string, endDate: string): FormData {
  const formData = new FormData();
  formData.set("year", String(year));
  formData.set("startDate", startDate);
  formData.set("endDate", endDate);

  return formData;
}

function academicSpaceFormData(name: string, type: string, format: string): FormData {
  const formData = new FormData();
  formData.set("name", name);
  formData.set("description", "");
  formData.set("type", type);
  formData.set("format", format);
  formData.set("instrumental", "false");

  return formData;
}

describe("academic year boundaries", () => {
  it.each([
    ["2027-01-01T02:59:59Z", 2026, 2027],
    ["2027-01-01T03:00:00Z", 2027, 2028],
  ])("uses the Argentine year at %s", (timestamp, current, maximum) => {
    const date = new Date(timestamp);

    expect(getCurrentAcademicYear(date)).toBe(current);
    expect(getMaxAcademicYear(date)).toBe(maximum);
    expect(isAcademicYearInRange(maximum, date)).toBe(true);
    expect(isAcademicYearInRange(maximum + 1, date)).toBe(false);
  });

  it.each([1999, 2026.5, Number.NaN, Number.POSITIVE_INFINITY])("rejects unsupported year %s", (year) => {
    expect(isAcademicYearInRange(year, new Date("2026-09-14T15:00:00Z"))).toBe(false);
  });

  it("validates filter values independently of the machine date", () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-09-14T15:00:00Z"));

    try {
      expect(parseAcademicYearFilter("2000")).toBe(2000);
      expect(parseAcademicYearFilter("2027")).toBe(2027);
      expect(parseAcademicYearFilter("2028")).toBeUndefined();
      expect(parseAcademicYearFilter("26")).toBeUndefined();
      expect(parseAcademicYearFilter(["2026", "2027"])).toBeUndefined();
    } finally {
      jest.useRealTimers();
    }
  });
});
