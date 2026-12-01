import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, FileCheck2, FileText, XCircle, Ban, History } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { entityHistoryQuery, purchaseOrderQuery } from "@/services/orders";
import { errorMessage, formatDate, statusLabel, statusTone } from "@/lib/status";
import { useCurrentUser } from "@/hooks/use-current-user";

export const Route = createFileRoute("/_authenticated/purchase-orders/$id")({
  head: () => ({
    meta: [
      { title: "Purchase Order — TraceChain" },
      { name: "description", content: "Purchase order detail, validation and confirmation." },
      { property: "og:title", content: "Purchase Order — TraceChain" },
      { property: "og:description", content: "Purchase order detail, validation and confirmation." },
    ],
  }),
  component: PODetail,
});

type POStatus = "validated" | "rejected" | "cancelled";

function PODetail() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const { data: me } = useCurrentUser();
  const isAdmin = me?.roles.includes("admin") ?? false;
  const { data: po, isLoading, error } = useQuery(purchaseOrderQuery(id));
  const history = useQuery({ ...entityHistoryQuery([id]), enabled: isAdmin });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["purchase-orders"] });
    qc.invalidateQueries({ queryKey: ["confirm-orders"] });
    qc.invalidateQueries({ queryKey: ["audit"] });
  };

  const setStatus = useMutation({
    mutationFn: async (status: POStatus) => {
      const { error } = await supabase.from("purchase_orders").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_d, s) => { refresh(); toast.success(`PO ${statusLabel(s).toLowerCase()}`); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const generateCO = useMutation({
    mutationFn: async () => {
      if (!po) return;
      const coNumber = po.po_number.replace(/^PO/i, "CO");
      const { data: co, error } = await supabase.from("confirm_orders").insert({ co_number: coNumber === po.po_number ? `CO-${po.po_number}` : coNumber, po_id: po.id }).select("id").single();
      if (error) throw error;
      const d = await supabase.from("designs").insert({ confirm_order_id: co.id, title: `Design for ${po.po_number}` });
      if (d.error) throw d.error;
    },
    onSuccess: () => { refresh(); toast.success("Confirm order generated and design task created"); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const openDocument = async () => {
    if (!po?.document_path) return;
    const { data, error } = await supabase.storage.from("po-documents").createSignedUrl(po.document_path, 60);
    if (error) { toast.error("Could not open document"); return; }
    window.open(data.signedUrl, "_blank", "noopener");
  };

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-72" /><Skeleton className="h-64 w-full" /></div>;
  if (error || !po) return <Card className="p-10 text-center text-sm text-muted-foreground">Purchase order not found. <Link to="/purchase-orders" className="text-primary underline">Back to list</Link></Card>;

  const total = po.po_items.reduce((s, i) => s + i.quantity * Number(i.unit_price), 0);
  const co = po.confirm_orders;
  const busy = setStatus.isPending || generateCO.isPending;

  return (
    <div className="max-w-5xl">
      <Link to="/purchase-orders" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Purchase orders</Link>
      <PageHeader eyebrow="Purchase order" title={po.po_number}
        actions={isAdmin && (
          <>
            {po.status === "submitted" && (
              <>
                <Confirm label="Reject" icon={<XCircle className="h-4 w-4" />} variant="outline" title="Reject this PO?" body="The customer's order will be marked rejected. This can't be undone." onConfirm={() => setStatus.mutate("rejected")} disabled={busy} />
                <Button size="sm" onClick={() => setStatus.mutate("validated")} disabled={busy}><CheckCircle2 className="h-4 w-4" />Validate</Button>
              </>
            )}
            {po.status === "validated" && (
              <>
                <Confirm label="Cancel PO" icon={<Ban className="h-4 w-4" />} variant="outline" title="Cancel this PO?" body="The order will be cancelled and cannot continue to production." onConfirm={() => setStatus.mutate("cancelled")} disabled={busy} />
                <Button size="sm" onClick={() => generateCO.mutate()} disabled={busy}><FileCheck2 className="h-4 w-4" />Generate confirm order</Button>
              </>
            )}
          </>
        )} />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="space-y-3 p-6 shadow-card">
          <Row label="Status"><StatusBadge tone={statusTone(po.status)}>{statusLabel(po.status)}</StatusBadge></Row>
          <Row label="Customer">{po.customers?.name}</Row>
          <Row label="Contact">{po.customers?.contact_name || "—"}</Row>
          <Row label="Due date">{formatDate(po.due_date)}</Row>
          <Row label="Submitted">{formatDate(po.created_at)}</Row>
          {po.validated_at && <Row label="Validated">{formatDate(po.validated_at)}</Row>}
          {co && <Row label="Confirm order"><Link to="/confirm-orders" className="font-mono text-xs text-primary underline">{co.co_number}</Link></Row>}
          {po.document_path && <Button variant="outline" size="sm" className="w-full" onClick={openDocument}><FileText className="h-4 w-4" />Open PO document</Button>}
          {po.notes && <p className="rounded-md bg-muted p-3 text-sm">{po.notes}</p>}
        </Card>

        <Card className="overflow-hidden shadow-card lg:col-span-2">
          <div className="border-b px-6 py-4"><h2 className="font-semibold">Line items</h2></div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow className="bg-muted/50">
                <TableHead className="text-xs uppercase">Product</TableHead>
                <TableHead className="text-right text-xs uppercase">Qty</TableHead>
                <TableHead className="text-right text-xs uppercase">Unit price</TableHead>
                <TableHead className="text-right text-xs uppercase">Subtotal</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {po.po_items.map((i) => (
                  <TableRow key={i.id}>
                    <TableCell><div className="font-medium">{i.products?.name}</div><div className="font-mono text-xs text-muted-foreground">{i.products?.sku}</div></TableCell>
                    <TableCell className="text-right">{i.quantity.toLocaleString()} {i.products?.unit}</TableCell>
                    <TableCell className="text-right">{Number(i.unit_price).toFixed(2)}</TableCell>
                    <TableCell className="text-right">{(i.quantity * Number(i.unit_price)).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter><TableRow>
                <TableCell colSpan={3} className="text-right">Total</TableCell>
                <TableCell className="text-right font-display font-semibold">{total.toFixed(2)}</TableCell>
              </TableRow></TableFooter>
            </Table>
          </div>
        </Card>
      </div>

      {isAdmin && (
        <Card className="mt-4 p-6 shadow-card">
          <h2 className="mb-4 flex items-center gap-2 font-semibold"><History className="h-4 w-4 text-primary" />History</h2>
          {history.isLoading && <Skeleton className="h-16 w-full" />}
          {history.data?.length === 0 && <p className="text-sm text-muted-foreground">No history yet.</p>}
          <ol className="relative space-y-4 border-l pl-5">
            {history.data?.map((h) => {
              const before = (h.old_data as { status?: string } | null)?.status;
              const after = (h.new_data as { status?: string } | null)?.status;
              const text = h.action === "insert" ? "PO created" : before && after && before !== after ? `Status ${statusLabel(before)} → ${statusLabel(after)}` : "PO updated";
              return (
                <li key={h.id} className="text-sm">
                  <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-card bg-primary" />
                  <div className="font-medium">{text}</div>
                  <div className="text-xs text-muted-foreground">{new Date(h.created_at).toLocaleString()}</div>
                </li>
              );
            })}
          </ol>
        </Card>
      )}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="flex items-center justify-between gap-4 text-sm"><span className="text-muted-foreground">{label}</span><span className="text-right">{children}</span></div>;
}

function Confirm({ label, icon, title, body, onConfirm, disabled, variant }: { label: string; icon: React.ReactNode; title: string; body: string; onConfirm: () => void; disabled?: boolean; variant: "outline" }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild><Button size="sm" variant={variant} disabled={disabled}>{icon}{label}</Button></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader><AlertDialogTitle>{title}</AlertDialogTitle><AlertDialogDescription>{body}</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>Keep</AlertDialogCancel><AlertDialogAction onClick={onConfirm}>{label}</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
