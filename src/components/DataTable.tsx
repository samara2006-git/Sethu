import React from 'react';

export interface Column<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string | number;
  emptyMessage?: string;
  loading?: boolean;
  highlightRow?: (row: T) => boolean;
}

export default function DataTable<T>({
  columns,
  data,
  rowKey,
  emptyMessage = 'No records available.',
  loading = false,
  highlightRow,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-9 bg-slate-100 rounded animate-pulse" />
        ))}
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg px-6 py-12 text-center">
        <p className="text-sm text-slate-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-xs font-semibold text-slate-600 whitespace-nowrap ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {data.map((row) => {
              const highlighted = highlightRow ? highlightRow(row) : false;
              return (
                <tr
                  key={rowKey(row)}
                  className={`transition-colors ${
                    highlighted ? 'bg-[#FEF2F2]/60 hover:bg-[#FEF2F2]' : 'hover:bg-slate-50/80'
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3 text-slate-700 align-top ${
                        col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                      }`}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
