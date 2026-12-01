import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/common/PageHeader";
import { DataList } from "@/components/common/DataList";
import { Field } from "@/components/common/Field";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { productSchema, productsQuery, nullify, type ProductForm } from "@/services/master-data";
import { errorMessage } from "@/lib/status";

export const Route = createFileRoute("/_authenticated/products")({
  head: () => ({
    meta: [
      { title: "Products — TraceChain" },
      { name: "description", content: "Manufactured product catalog with SKUs." },
      { property: "og:title", content: "Products — TraceChain" },
      { property: "og:description", content: "Manufactured product catalog with SKUs." },
    ],
  }),
  component: ProductsPage,
});

type Product = Awaited<ReturnType<NonNullable<typeof productsQuery.queryFn>>>[number];
const empty: ProductForm = { sku: "", name: "", category: "", unit: "pcs", description: "", is_active: true };

function ProductsPage() {
  const { data, isLoading, error } = useQuery(productsQuery);
  const [editing, setEditing] = useState<Product | null | "new">(null);
  return (
    <div>
      <PageHeader eyebrow="Orders" title="Products" description="Manufactured product catalog used on purchase orders."
        actions={<Button size="sm" onClick={() => setEditing("new")}><Plus className="h-4 w-4" />New product</Button>} />
      <DataList
        rows={data}
        isLoading={isLoading}
        error={error}
        rowKey={(r) => r.id}
        searchText={(r) => `${r.sku} ${r.name} ${r.category ?? ""}`}
        filters={[{ label: "Active", value: "active" }, { label: "Archived", value: "archived" }]}
        filterValue={(r) => (r.is_active ? "active" : "archived")}
        emptyTitle="No products yet"
        emptyHint="Create products so they can be added to purchase orders."
        onRowClick={(r) => setEditing(r)}
        columns={[
          { header: "SKU", cell: (r) => <span className="font-mono text-xs">{r.sku}</span> },
          { header: "Name", cell: (r) => <span className="font-medium">{r.name}</span> },
          { header: "Category", cell: (r) => r.category || "—" },
          { header: "Unit", cell: (r) => r.unit },
          { header: "Status", cell: (r) => <StatusBadge tone={r.is_active ? "success" : "neutral"}>{r.is_active ? "Active" : "Archived"}</StatusBadge> },
          { header: "", className: "w-10", cell: () => <Pencil className="h-4 w-4 text-muted-foreground" /> },
        ]}
      />
      <ProductDialog value={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function ProductDialog({ value, onClose }: { value: Product | null | "new"; onClose: () => void }) {
  const qc = useQueryClient();
  const isNew = value === "new";
  const form = useForm<ProductForm>({ resolver: zodResolver(productSchema), defaultValues: empty });

  useEffect(() => {
    if (value === "new") form.reset(empty);
    else if (value) form.reset({ sku: value.sku, name: value.name, category: value.category ?? "", unit: value.unit, description: value.description ?? "", is_active: value.is_active });
  }, [value, form]);

  const save = useMutation({
    mutationFn: async (v: ProductForm) => {
      const row = { ...nullify(v), sku: v.sku, name: v.name, unit: v.unit };
      const res = isNew ? await supabase.from("products").insert(row) : await supabase.from("products").update(row).eq("id", (value as Product).id);
      if (res.error) throw res.error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["products"] }); toast.success(isNew ? "Product added" : "Product updated"); onClose(); },
    onError: (e) => toast.error(errorMessage(e).includes("duplicate") ? "That SKU is already used" : errorMessage(e)),
  });

  const err = form.formState.errors;
  return (
    <Dialog open={value !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>{isNew ? "New product" : "Edit product"}</DialogTitle></DialogHeader>
        <form id="product-form" className="grid gap-4 sm:grid-cols-2" onSubmit={form.handleSubmit((v) => save.mutate(v))} noValidate>
          <Field label="SKU" htmlFor="sku" error={err.sku?.message}><Input id="sku" placeholder="SKU-001" {...form.register("sku")} /></Field>
          <Field label="Name" htmlFor="name" error={err.name?.message}><Input id="name" {...form.register("name")} /></Field>
          <Field label="Category" htmlFor="category" error={err.category?.message}><Input id="category" {...form.register("category")} /></Field>
          <Field label="Unit" htmlFor="unit" error={err.unit?.message}><Input id="unit" placeholder="pcs" {...form.register("unit")} /></Field>
          <Field label="Description" htmlFor="description" error={err.description?.message} className="sm:col-span-2"><Textarea id="description" rows={3} {...form.register("description")} /></Field>
          <div className="flex items-center justify-between rounded-md border p-3 sm:col-span-2">
            <span className="text-sm">Active (available on new POs)</span>
            <Controller control={form.control} name="is_active" render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />} />
          </div>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="product-form" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
