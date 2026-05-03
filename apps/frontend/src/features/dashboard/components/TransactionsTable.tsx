'use client';
import { useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
} from '@tanstack/react-table';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import dayjs from 'dayjs';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useTransactions } from '../hooks/useTransactions';
import type { Transaction } from '@shared/types/transaction.types';

const col = createColumnHelper<Transaction>();

const columns = [
  col.accessor('date', {
    header: 'Date',
    cell: (info) => dayjs(info.getValue()).format('DD/MM/YYYY'),
  }),
  col.accessor('description', { header: 'Description' }),
  col.accessor('category', {
    header: 'Category',
    cell: (info) => info.getValue()?.name ?? <span className="text-muted-foreground">—</span>,
  }),
  col.accessor('amount', {
    header: 'Amount',
    cell: (info) => {
      const amount = info.getValue();
      const formatted = Math.abs(amount).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      });
      return (
        <span className={cn(amount >= 0 ? 'text-emerald-400' : 'text-rose-400')}>
          {amount >= 0 ? '+' : '-'} {formatted}
        </span>
      );
    },
  }),
  col.accessor('type', {
    header: 'Type',
    cell: (info) => (
      <span
        className={cn(
          'rounded-full px-2 py-0.5 text-xs font-medium',
          info.getValue() === 'income'
            ? 'bg-emerald-400/10 text-emerald-400'
            : 'bg-rose-400/10 text-rose-400',
        )}
      >
        {info.getValue()}
      </span>
    ),
  }),
];

const LIMIT = 10;

export function TransactionsTable() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useTransactions(page, LIMIT);

  const table = useReactTable({
    data: data?.data ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: data?.meta.totalPages ?? 0,
  });

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="px-6 py-4 border-b border-border">
        <h2 className="text-sm font-semibold text-muted-foreground">Recent Transactions</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-border">
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider"
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-10 text-center text-muted-foreground">
                  Loading…
                </td>
              </tr>
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-10 text-center text-muted-foreground">
                  Upload a CSV to see transactions.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-6 py-3 text-foreground">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data && data.meta.totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-3 border-t border-border">
          <p className="text-xs text-muted-foreground">
            Page {data.meta.page} of {data.meta.totalPages} · {data.meta.total} transactions
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              disabled={page === data.meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
