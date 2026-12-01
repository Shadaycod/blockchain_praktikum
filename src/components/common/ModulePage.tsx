import { Plus, Filter, Download, Inbox } from "lucide-react";
import { modules, type ModuleKey } from "@/config/modules";
import { PageHeader } from "./PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function ModulePage({ module }: { module: ModuleKey }) {
  const m = modules[module];
  return (
    <div>
      <PageHeader
        eyebrow={m.eyebrow}
        title={m.title}
        description={m.description}
        actions={
          <>
            <Button variant="outline" size="sm"><Download className="h-4 w-4" />Export</Button>
            {"createLabel" in m && m.createLabel && (
              <Button size="sm"><Plus className="h-4 w-4" />{m.createLabel}</Button>
            )}
          </>
        }
      />
      <Card className="overflow-hidden shadow-card">
        <div className="flex flex-col gap-3 border-b p-4 md:flex-row md:items-center">
          <Input placeholder={`Search ${m.title.toLowerCase()}…`} className="md:max-w-xs" />
          <div className="flex flex-wrap gap-2">
            {m.filters.map((f) => (
              <Button key={f} variant="outline" size="sm" className="h-8 rounded-full text-xs">{f}</Button>
            ))}
          </div>
          <Button variant="ghost" size="sm" className="md:ml-auto"><Filter className="h-4 w-4" />Date range</Button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                {m.columns.map((c) => (
                  <TableHead key={c} className="whitespace-nowrap text-xs uppercase tracking-wider">{c}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={m.columns.length} className="py-16">
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
                      <Inbox className="h-5 w-5" />
                    </div>
                    <div className="font-display font-semibold">{m.emptyTitle}</div>
                    <p className="mt-1 max-w-sm text-sm text-muted-foreground">{m.emptyHint}</p>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
