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
import { customerSchema, customersQuery, nullify, type CustomerForm } from "@/services/master-data";
import { errorMessage } from "@/lib/status";

export const Route = createFileRoute("/_authenticated/customers")({
  head: () => ({
    meta: [
      { title: "Customers — TraceChain" },
      { name: "description", content: "Manage customers who submit purchase orders." },
      { property: "og:title", content: "Customers — TraceChain" },
      { property: "og:description", content: "Manage customers who submit purchase orders." },
    ],
  }),
  component: CustomersPage,
});

type Customer = Awaited<ReturnType<NonNullable<typeof customersQuery.queryFn>>>[number];
const empty: CustomerForm = { code: "", name: "", contact_name: "", email: "", phone: "", address: "", is_active: true };

function CustomersPage() {
  const { data, isLoading, error } = useQuery(customersQuery);
  const [editing, setEditing] = useState<Customer | null | "new">(null);

  return (
    <div>
      <PageHeader eyebrow="Orders" title="Customers" description="Companies that submit purchase orders and track deliveries."
        actions={<Button size="sm" onClick={() => setEditing("new")}><Plus className="h-4 w-4" />New customer</Button>} />
      <DataList
        rows={data}
        isLoading={isLoading}
        error={error}
        rowKey={(r) => r.id}
        searchText={(r) => `${r.code} ${r.name} ${r.contact_name ?? ""} ${r.email ?? ""}`}
        filters={[{ label: "Active", value: "active" }, { label: "Inactive", value: "inactive" }]}
        filterValue={(r) => (r.is_active ? "active" : "inactive")}
        emptyTitle="No customers yet"
        emptyHint="Add your first customer to start receiving purchase orders."
        onRowClick={(r) => setEditing(r)}
        columns={[
          { header: "Code", cell: (r) => <span className="font-mono text-xs">{r.code}</span> },
          { header: "Company", cell: (r) => <span className="font-medium">{r.name}</span> },
          { header: "Contact", cell: (r) => r.contact_name || "—" },
          { header: "Email", cell: (r) => r.email || "—" },
          { header: "Open POs", cell: (r) => r.purchase_orders.filter((p) => p.status === "submitted" || p.status === "validated").length },
          { header: "Status", cell: (r) => <StatusBadge tone={r.is_active ? "success" : "neutral"}>{r.is_active ? "Active" : "Inactive"}</StatusBadge> },
          { header: "", className: "w-10", cell: () => <Pencil className="h-4 w-4 text-muted-foreground" /> },
        ]}
      />
      <CustomerDialog value={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function CustomerDialog({ value, onClose }: { value: Customer | null | "new"; onClose: () => void }) {
  const qc = useQueryClient();
  const isNew = value === "new";
  const form = useForm<CustomerForm>({ resolver: zodResolver(customerSchema), defaultValues: empty });

  useEffect(() => {
    if (value === "new") form.reset(empty);
    else if (value) form.reset({ code: value.code, name: value.name, contact_name: value.contact_name ?? "", email: value.email ?? "", phone: value.phone ?? "", address: value.address ?? "", is_active: value.is_active });
  }, [value, form]);

  const save = useMutation({
    mutationFn: async (v: CustomerForm) => {
      const row = nullify(v);
      const res = isNew
        ? await supabase.from("customers").insert({ ...row, code: v.code, name: v.name })
        : await supabase.from("customers").update({ ...row, code: v.code, name: v.name }).eq("id", (value as Customer).id);
      if (res.error) throw res.error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["customers"] }); toast.success(isNew ? "Customer added" : "Customer updated"); onClose(); },
    onError: (e) => toast.error(errorMessage(e).includes("duplicate") ? "That customer code is already used" : errorMessage(e)),
  });

  const err = form.formState.errors;
  return (
    <Dialog open={value !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>{isNew ? "New customer" : "Edit customer"}</DialogTitle></DialogHeader>
        <form id="customer-form" className="grid gap-4 sm:grid-cols-2" onSubmit={form.handleSubmit((v) => save.mutate(v))} noValidate>
          <Field label="Customer code" htmlFor="code" error={err.code?.message}><Input id="code" placeholder="CUST-001" {...form.register("code")} /></Field>
          <Field label="Company name" htmlFor="name" error={err.name?.message}><Input id="name" {...form.register("name")} /></Field>
          <Field label="Contact person" htmlFor="contact_name" error={err.contact_name?.message}><Input id="contact_name" {...form.register("contact_name")} /></Field>
          <Field label="Phone" htmlFor="phone" error={err.phone?.message}><Input id="phone" {...form.register("phone")} /></Field>
          <Field label="Email" htmlFor="email" error={err.email?.message} className="sm:col-span-2"><Input id="email" type="email" {...form.register("email")} /></Field>
          <Field label="Address" htmlFor="address" error={err.address?.message} className="sm:col-span-2"><Textarea id="address" rows={2} {...form.register("address")} /></Field>
          <div className="flex items-center justify-between rounded-md border p-3 sm:col-span-2">
            <span className="text-sm">Active customer</span>
            <Controller control={form.control} name="is_active" render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />} />
          </div>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="customer-form" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
