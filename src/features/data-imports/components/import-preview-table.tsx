import { useState } from "react";

import { DataTablePagination } from "@common/components/ui/data-table-pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import { PAGE_SIZE_OPTIONS } from "@common/utils/pagination-query.util";

import type { ImportPreviewRow } from "@features/data-imports/types/import-preview-row.types";
import type { ImportPreview } from "@features/data-imports/types/import-preview.types";

const actionLabels: Record<ImportPreviewRow["action"], string> = {
  CREATE_PERSON_AND_STUDENT: "Crear persona y estudiante",
  CREATE_STUDENT: "Crear estudiante",
  REUSE_STUDENT: "Reutilizar estudiante",
  CREATE_ENROLLMENT: "Crear cursada",
  REUSE_ENROLLMENT: "Reutilizar cursada",
};

const peopleColumns = ["DNI", "Nombre", "Apellido", "Fecha de nacimiento", "Teléfono", "Nacionalidad", "Correo"];

function CourseDetails({ values }: { values: string[] }) {
  const assignments = values.slice(3, 10).filter(Boolean);

  const grades: string[] = [];

  for (let index = 12; index < values.length; index += 2) {
    if (values[index]) {
      const title = values[index - 1] || `Evaluación ${1 + (index - 12) / 2}`;

      grades.push(`${title}: ${values[index]}`);
    }
  }

  return (
    <>
      <ImportValues values={assignments} />
      <TableCell>{values[10] || "En curso"}</TableCell>
      <ImportValues values={grades} />
    </>
  );
}

function ImportValues({ values }: { values: string[] }) {
  return (
    <TableCell className="min-w-40 whitespace-normal">
      {values.length ? (
        <ul className="space-y-1">
          {values.map((value, index) => (
            <li key={index}>{value}</li>
          ))}
        </ul>
      ) : (
        "—"
      )}
    </TableCell>
  );
}

export function ImportPreviewTable({ preview }: { preview: ImportPreview }) {
  const [page, setPage] = useState(0);

  const [size, setSize] = useState<number>(PAGE_SIZE_OPTIONS[0]);

  const people = preview.type === "people-students";

  const studentColumn = preview.rows[0]?.values.length === 10 ? "DNI" : "Estudiante";

  const columns = people ? peopleColumns : [studentColumn, "Curso", "Clase", "Asignaciones", "Estado", "Notas"];

  const pageRows = preview.rows.slice(page * size, (page + 1) * size);

  return (
    <div className="min-w-0 space-y-3">
      <div className="overflow-x-auto rounded-md border">
        <Table aria-label="Registros de la importación">
          <TableHeader>
            <TableRow>
              <TableHead>Fila</TableHead>
              <TableHead>Acción</TableHead>
              {columns.map((column) => (
                <TableHead key={column}>{column}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.map((row) => (
              <TableRow key={row.number}>
                <TableCell className="tabular-nums">{row.number}</TableCell>
                <TableCell className="min-w-28 whitespace-normal">{actionLabels[row.action]}</TableCell>
                {row.values.slice(0, people ? columns.length : 3).map((value, index) => (
                  <TableCell key={columns[index]} className="max-w-56 wrap-break-word whitespace-normal">
                    {value || "—"}
                  </TableCell>
                ))}
                {!people && <CourseDetails values={row.values} />}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {preview.rows.length > PAGE_SIZE_OPTIONS[0] && (
        <DataTablePagination
          page={page}
          size={size}
          totalPages={Math.ceil(preview.rows.length / size)}
          summaryLabel={`${preview.rows.length} registros`}
          onPageChange={setPage}
          onPageSizeChange={(value) => {
            setSize(Number(value));
            setPage(0);
          }}
        />
      )}
    </div>
  );
}
