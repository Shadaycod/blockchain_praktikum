import { useMemo, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Inbox, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

interface Props<T> {
  rows: T[] | undefined;
  columns: Column<T>[];
  rowKey: (row: T) => string;
  isLoading?: boolean;
  error?: unknown;
  searchText: (row: T) => string;
  filters?: { label: string; value: string }[];
  filterValue?: (row: T) => string;
  emptyTitle: string;
  emptyHint: string;
  onRowClick?: (row: T) => void;
  pageSize?: number;
}

export function DataList<T>({ rows, columns, rowKey, isLoading, error, searchText, filters, filterValue, emptyTitle, emptyHint, onRowClick, pageSize = 10 }: Props<T>) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (rows ?? []).filter((r) => (!term || searchText(r).toLowerCase().includes(term)) && (!filter || filterValue?.(r) === filter));
  }, [rows, q, filter, searchText, filterValue]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * pageSize, current * pageSize + pageSize);

  return (
    <Card className="overflow-hidden shadow-card">
      <div className="flex flex-col gap-3 border-b p-4 md:flex-row md:items-center">
        <Input placeholder="Search…" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} className="md:max-w-xs" />
        {filters && (
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <Button key={f.value} variant={filter === f.value ? "default" : "outline"} size="sm" className="h-8 rounded-full text-xs"
                onClick={() => { setFilter(filter === f.value ? null : f.value); setPage(0); }}>
                {f.label}
              </Button>
            ))}
          </div>
        )}
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              {columns.map((c) => <TableHead key={c.header} className={cn("whitespace-nowrap text-xs uppercase tracking-wider", c.className)}>{c.header}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && Array.from({ length: 4 }).map((_, i) => (
              <TableRow key={i}><TableCell colSpan={columns.length}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
            ))}
            {!isLoading && error != null && (
              <TableRow><TableCell colSpan={columns.length} className="py-12 text-center text-sm text-destructive">
                <AlertTriangle className="mx-auto mb-2 h-5 w-5" />Could not load data. Try refreshing.
              </TableCell></TableRow>
            )}
            {!isLoading && !error && visible.length === 0 && (
              <TableRow className="hover:bg-transparent"><TableCell colSpan={columns.length} className="py-16">
                <div className="flex flex-col items-center text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground"><Inbox className="h-5 w-5" /></div>
                  <div className="font-display font-semibold">{rows?.length ? "No matches" : emptyTitle}</div>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">{rows?.length ? "Try a different search or filter." : emptyHint}</p>
                </div>
              </TableCell></TableRow>
            )}
            {visible.map((r) => (
              <TableRow key={rowKey(r)} className={cn(onRowClick && "cursor-pointer")} onClick={() => onRowClick?.(r)}>
                {columns.map((c) => <TableCell key={c.header} className={c.className}>{c.cell(r)}</TableCell>)}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {filtered.length > pageSize && (
        <div className="flex items-center justify-between border-t px-4 py-3 text-sm text-muted-foreground">
          <span>{current * pageSize + 1}–{Math.min(filtered.length, (current + 1) * pageSize)} of {filtered.length}</span>
          <div className="flex gap-1">
            <Button variant="outline" size="icon" className="h-8 w-8" disabled={current === 0} onClick={() => setPage(current - 1)} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" className="h-8 w-8" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} aria-label="Next page"><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      )}
    </Card>
  );
}
