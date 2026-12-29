// Relative widths; the rest of the columns take the default.
export const REPORT_PDF_COLUMN_WIDTHS: Record<string, number> = {
  Apellido: 60,
  Categoría: 80,
  "Ciclo del logro": 20,
  Clase: 16,
  Curso: 56,
  "Datos personales": 42,
  Dimensión: 60,
  Docente: 100,
  Docentes: 32,
  Espacio: 48,
  "Espacio y clase": 42,
  "Espacios curriculares": 50,
  Estudiante: 36,
  Estudiantes: 27,
  Instrumento: 80,
  Nivel: 18,
  Nombre: 60,
  Plan: 44,
  "Plan de estudios": 44,
  Trayecto: 40,
};

export const REPORT_PDF_DEFAULT_COLUMN_WIDTH = 32;

// The table is titled after what each row holds.
export const REPORT_PDF_TABLE_TITLES: Record<string, string> = {
  Apellido: "Estudiantes",
  Curso: "Clases",
  Dimensión: "Matrícula",
  Docente: "Docentes",
  Espacio: "Espacios curriculares",
  Estudiante: "Estudiantes",
  Instrumento: "Instrumentos",
  Postulante: "Postulantes",
};
