import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm, useFieldArray, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/common/PageHeader";
import { Field } from "@/components/common/Field";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { customersQuery, productsQuery } from "@/services/master-data";
import { generateNumber, poSchema, type POForm } from "@/services/orders";
import { errorMessage } from "@/lib/status";

export const Route = createFileRoute("/_authenticated/purchase-orders/new")({
  head: () => ({
    meta: [
      { title: "New Purchase Order — TraceChain" },
      { name: "description", content: "Create a purchase order with line items." },
      { property: "og:title", content: "New Purchase Order — TraceChain" },
      { property: "og:description", content: "Create a purchase order with line items." },
    ],
  }),
  component: NewPO,
});

const MAX_FILE = 20 * 1024 * 1024;

function NewPO() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const customers = useQuery(customersQuery);
  const products = useQuery(productsQuery);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const form = useForm<POForm>({
    resolver: zodResolver(poSchema),
    defaultValues: { po_number: generateNumber("PO"), customer_id: "", due_date: "", notes: "", items: [{ product_id: "", quantity: 1, unit_price: 0 }] },
  });
  const items = useFieldArray({ control: form.control, name: "items" });
  const watched = useWatch({ control: form.control, name: "items" });
  const total = (watched ?? []).reduce((s, i) => s + (Number(i.quantity) || 0) * (Number(i.unit_price) || 0), 0);

  const activeCustomers = (customers.data ?? []).filter((c) => c.is_active);
  const activeProducts = (products.data ?? []).filter((p) => p.is_active);

  const onSubmit = form.handleSubmit(async (v) => {
    if (file && file.size > MAX_FILE) { toast.error("Document must be 20 MB or smaller"); return; }
    setSaving(true);
    let poId: string | null = null;
    try {
      let document_path: string | null = null;
      if (file) {
        document_path = `${v.po_number}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
        const up = await supabase.storage.from("po-documents").upload(document_path, file);
        if (up.error) throw up.error;
      }
      const { data: po, error } = await supabase.from("purchase_orders").insert({
        po_number: v.po_number, customer_id: v.customer_id, due_date: v.due_date || null, notes: v.notes || null, document_path,
      }).select("id").single();
      if (error) throw error;
      poId = po.id;
      const itemsRes = await supabase.from("po_items").insert(v.items.map((i) => ({ ...i, po_id: po.id })));
      if (itemsRes.error) throw itemsRes.error;
      qc.invalidateQueries({ queryKey: ["purchase-orders"] });
      toast.success("Purchase order created");
      navigate({ to: "/purchase-orders/$id", params: { id: po.id } });
    } catch (e) {
      if (poId) await supabase.from("purchase_orders").delete().eq("id", poId);
      const m = errorMessage(e);
      toast.error(m.includes("duplicate") ? "That PO number is already used" : m);
    } finally {
      setSaving(false);
    }
  });

  const err = form.formState.errors;
  return (
    <div className="max-w-4xl">
      <Link to="/purchase-orders" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Purchase orders</Link>
      <PageHeader eyebrow="Orders" title="New purchase order" />
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Card className="grid gap-4 p-6 shadow-card sm:grid-cols-2">
          <Field label="PO number" htmlFor="po_number" error={err.po_number?.message}><Input id="po_number" className="font-mono" {...form.register("po_number")} /></Field>
          <Field label="Customer" error={err.customer_id?.message}>
            <Controller control={form.control} name="customer_id" render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue placeholder={activeCustomers.length ? "Choose customer" : "Add a customer first"} /></SelectTrigger>
                <SelectContent>{activeCustomers.map((c) => <SelectItem key={c.id} value={c.id}>{c.code} · {c.name}</SelectItem>)}</SelectContent>
              </Select>
            )} />
          </Field>
          <Field label="Due date" htmlFor="due_date"><Input id="due_date" type="date" {...form.register("due_date")} /></Field>
          <Field label="PO document (optional, max 20 MB)" htmlFor="doc">
            <label htmlFor="doc" className="flex h-10 cursor-pointer items-center gap-2 rounded-md border border-dashed px-3 text-sm text-muted-foreground hover:border-primary">
              <Upload className="h-4 w-4" /><span className="truncate">{file ? file.name : "Choose file"}</span>
            </label>
            <input id="doc" type="file" className="sr-only" accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.xlsx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </Field>
          <Field label="Notes" htmlFor="notes" className="sm:col-span-2"><Textarea id="notes" rows={2} {...form.register("notes")} /></Field>
        </Card>

        <Card className="p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Line items</h2>
            <Button type="button" size="sm" variant="outline" onClick={() => items.append({ product_id: "", quantity: 1, unit_price: 0 })}><Plus className="h-4 w-4" />Add item</Button>
          </div>
          <div className="space-y-3">
            {items.fields.map((f, idx) => {
              const e = err.items?.[idx];
              return (
                <div key={f.id} className="grid items-start gap-3 rounded-md border bg-muted/30 p-3 sm:grid-cols-[1fr_110px_140px_40px]">
                  <Field label="Product" error={e?.product_id?.message}>
                    <Controller control={form.control} name={`items.${idx}.product_id`} render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger><SelectValue placeholder={activeProducts.length ? "Choose product" : "Add a product first"} /></SelectTrigger>
                        <SelectContent>{activeProducts.map((p) => <SelectItem key={p.id} value={p.id}>{p.sku} · {p.name}</SelectItem>)}</SelectContent>
                      </Select>
                    )} />
                  </Field>
                  <Field label="Quantity" error={e?.quantity?.message}><Input type="number" min={1} step={1} {...form.register(`items.${idx}.quantity`)} /></Field>
                  <Field label="Unit price" error={e?.unit_price?.message}><Input type="number" min={0} step="0.01" {...form.register(`items.${idx}.unit_price`)} /></Field>
                  <Button type="button" variant="ghost" size="icon" className="mt-6" disabled={items.fields.length === 1} onClick={() => items.remove(idx)} aria-label="Remove item"><Trash2 className="h-4 w-4" /></Button>
                </div>
              );
            })}
          </div>
          {err.items?.root?.message && <p className="mt-2 text-xs text-destructive">{err.items.root.message}</p>}
          {err.items?.message && <p className="mt-2 text-xs text-destructive">{err.items.message}</p>}
          <div className="mt-4 flex justify-end border-t pt-4 text-sm">
            <span className="text-muted-foreground">Total value&nbsp;</span>
            <span className="font-display font-semibold">{total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" asChild><Link to="/purchase-orders">Cancel</Link></Button>
          <Button type="submit" disabled={saving}>{saving ? "Creating…" : "Create purchase order"}</Button>
        </div>
      </form>
    </div>
  );
}
