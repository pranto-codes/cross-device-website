import type { ReactNode } from "react";

export interface Column<T> {
  label: string;
  cell: (row: T) => ReactNode;
}

/** A table on wide screens. On phones each row becomes a card with its own labels. */
export function Records<T extends { id: string }>({
  caption,
  rows,
  columns,
  empty,
}: {
  caption: string;
  rows: T[];
  columns: Column<T>[];
  empty: string;
}) {
  if (!rows.length)
    return (
      <p className="rounded-md border bg-card px-5 py-10 text-center text-lg text-muted-foreground">
        {empty}
      </p>
    );
  return (
    <div className="overflow-x-auto">
      <table className="block w-full md:table md:rounded-md md:border md:bg-card">
        <caption className="sr-only">{caption}</caption>
        <thead className="hidden bg-secondary text-left text-sm text-secondary-foreground md:table-header-group">
          <tr>
            {columns.map((c) => (
              <th key={c.label} scope="col" className="px-4 py-3 font-semibold">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block space-y-3 md:table-row-group">
          {rows.map((row) => (
            <tr
              key={row.id}
              className="block rounded-md border bg-card px-4 py-2 md:table-row md:rounded-none md:border-0 md:border-t"
            >
              {columns.map((c) => (
                <td
                  key={c.label}
                  className="flex items-center justify-between gap-4 border-b py-2.5 text-right last:border-0 md:table-cell md:border-b-0 md:px-4 md:py-3 md:text-left"
                >
                  <span
                    className="shrink-0 text-sm font-semibold text-muted-foreground md:hidden"
                    aria-hidden="true"
                  >
                    {c.label}
                  </span>
                  <span className="min-w-0 wrap-break-word">{c.cell(row)}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-3xl font-extrabold md:text-4xl">{children}</h1>
      {action}
    </div>
  );
}

export function Stats({ items }: { items: { label: string; value: ReactNode; note?: string }[] }) {
  return (
    <dl className="mb-10 grid divide-y rounded-md border bg-card md:auto-cols-fr md:grid-flow-col md:divide-x md:divide-y-0">
      {items.map((i) => (
        <div
          key={i.label}
          className="grid grid-cols-[1fr_auto] items-center gap-x-4 px-5 py-4 md:block md:py-6"
        >
          <dt className="text-muted-foreground">{i.label}</dt>
          <dd className="font-display text-3xl font-extrabold tabular-nums md:mt-1 md:text-4xl">
            {i.value}
          </dd>
          {i.note && <dd className="col-span-2 text-sm text-muted-foreground">{i.note}</dd>}
        </div>
      ))}
    </dl>
  );
}
