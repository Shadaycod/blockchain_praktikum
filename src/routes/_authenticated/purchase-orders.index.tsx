import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { DataList } from "@/components/common/DataList";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { purchaseOrdersQuery } from "@/services/orders";
import { formatDate, statusLabel, statusTone } from "@/lib/status";

export const Route = createFileRoute("/_authenticated/purchase-orders/")({
  head: () => ({
    meta: [
      { title: "Purchase Orders — TraceChain" },
      { name: "description", content: "Customer purchase orders awaiting validation and confirmation." },
      { property: "og:title", content: "Purchase Orders — TraceChain" },
      { property: "og:description", content: "Customer purchase orders awaiting validation and confirmation." },
    ],
  }),
  component: POList,
});

function POList() {
  const { data, isLoading, error } = useQuery(purchaseOrdersQuery);
  const navigate = useNavigate();
  return (
    <div>
      <PageHeader eyebrow="Orders" title="Purchase Orders" description="Validate incoming POs, then generate a confirm order to start design."
        actions={<Button size="sm" asChild><Link to="/purchase-orders/new"><Plus className="h-4 w-4" />New PO</Link></Button>} />
      <DataList
        rows={data}
        isLoading={isLoading}
        error={error}
        rowKey={(r) => r.id}
        searchText={(r) => `${r.po_number} ${r.customers?.name ?? ""}`}
        filters={["submitted", "validated", "confirmed", "rejected", "cancelled"].map((s) => ({ label: statusLabel(s), value: s }))}
        filterValue={(r) => r.status}
        emptyTitle="No purchase orders"
        emptyHint="Create a purchase order for one of your customers."
        onRowClick={(r) => navigate({ to: "/purchase-orders/$id", params: { id: r.id } })}
        columns={[
          { header: "PO number", cell: (r) => <span className="font-mono text-xs font-medium">{r.po_number}</span> },
          { header: "Customer", cell: (r) => r.customers?.name ?? "—" },
          { header: "Units", cell: (r) => r.po_items.reduce((s, i) => s + i.quantity, 0).toLocaleString() },
          { header: "Due date", cell: (r) => formatDate(r.due_date) },
          { header: "Submitted", cell: (r) => formatDate(r.created_at) },
          { header: "Status", cell: (r) => <StatusBadge tone={statusTone(r.status)}>{statusLabel(r.status)}</StatusBadge> },
        ]}
      />
    </div>
  );
}
