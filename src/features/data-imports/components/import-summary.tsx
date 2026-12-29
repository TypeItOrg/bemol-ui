const countLabels: Record<string, string> = {
  peopleCreated: "Personas a crear",
  peopleReused: "Personas a reutilizar",
  studentsCreated: "Estudiantes a crear",
  studentsReused: "Estudiantes a reutilizar",
  enrollmentsCreated: "Cursadas a crear",
  enrollmentsReused: "Cursadas a reutilizar",
  assignmentsCreated: "Asignaciones a crear",
  gradesCreated: "Notas a crear",
};

export function ImportSummary({ counts }: { counts: Record<string, number> }) {
  return (
    <dl className="flex flex-wrap gap-x-5 gap-y-2 border-y py-2 text-sm">
      {Object.entries(countLabels).map(
        ([key, label]) =>
          key in counts && (
            <div key={key} className="flex items-baseline gap-2">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-semibold tabular-nums">{counts[key]}</dd>
            </div>
          ),
      )}
    </dl>
  );
}
