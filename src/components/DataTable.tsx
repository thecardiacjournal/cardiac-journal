export interface TableColumn {
  key: string;
  label: string;
  align?: "left" | "right";
}

export function DataTable({
  caption,
  columns,
  rows,
}: {
  caption?: string;
  columns: TableColumn[];
  rows: Record<string, string | number>[];
}) {
  return (
    <div>
      <p className="mb-1.5 text-xs text-text-secondary md:hidden">
        Scroll horizontally to view all columns.
      </p>
      <div className="overflow-x-auto border border-border bg-surface">
        <table className="w-full min-w-[480px] border-collapse text-left text-sm">
          {caption && (
            <caption className="border-b border-border bg-background px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary">
              {caption}
            </caption>
          )}
          <thead>
            <tr className="border-b-2 border-border-strong">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-4 py-3 font-sans text-xs font-semibold uppercase tracking-[0.04em] text-text-primary ${
                    col.align === "right" ? "text-right" : "text-left"
                  }`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={idx} className="border-b border-border last:border-b-0">
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 align-top text-text-primary ${
                      col.align === "right" ? "text-right tabular-nums" : "text-left"
                    }`}
                  >
                    {row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
