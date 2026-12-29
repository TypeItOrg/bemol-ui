"use client";

import { useState } from "react";

import { DataTablePagination } from "@common/components/ui/data-table-pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@common/components/ui/table";
import { PAGE_SIZE_OPTIONS } from "@common/utils/pagination-query.util";

import type { ImportIssue } from "@features/data-imports/types/import-issue.types";

export function ImportIssues({ issues }: { issues: ImportIssue[] }) {
  const [page, setPage] = useState(0);

  const [size, setSize] = useState<number>(PAGE_SIZE_OPTIONS[0]);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fila</TableHead>
              <TableHead>Campo</TableHead>
              <TableHead>Causa</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {issues.slice(page * size, (page + 1) * size).map((issue, index) => (
              <TableRow key={page * size + index}>
                <TableCell>{issue.row}</TableCell>
                <TableCell>{issue.field}</TableCell>
                <TableCell className="min-w-48 whitespace-normal">{issue.message}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {issues.length > PAGE_SIZE_OPTIONS[0] && (
        <DataTablePagination
          page={page}
          size={size}
          totalPages={Math.ceil(issues.length / size)}
          summaryLabel={`${issues.length} observaciones`}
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
