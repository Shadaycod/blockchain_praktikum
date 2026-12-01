import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/common/PageHeader";
import { DataList } from "@/components/common/DataList";
import { StatusBadge } from "@/components/common/StatusBadge";
import { confirmOrdersQuery } from "@/services/orders";
import { formatDate, statusLabel, statusTone } from "@/lib/status";

export const Route = createFileRoute("/_authenticated/confirm-orders")({
  head: () => ({
    meta: [
      { title: "Confirm Orders — TraceChain" },
      { name: "description", content: "Validated purchase orders converted into confirmed work orders." },
      { property: "og:title", content: "Confirm Orders — TraceChain" },
      { property: "og:description", content: "Validated purchase orders converted into confirmed work orders." },
    ],
  }),
  component: COList,
});

function COList() {
  const { data, isLoading, error } = useQuery(confirmOrdersQuery);
  const navigate = useNavigate();
  return (
    <div>
      <PageHeader eyebrow="Orders" title="Confirm Orders" description="Generated from validated POs. Each one opens a design task for the design team." />
      <DataList
        rows={data}
        isLoading={isLoading}
        error={error}
        rowKey={(r) => r.id}
        searchText={(r) => `${r.co_number} ${r.purchase_orders?.po_number ?? ""} ${r.purchase_orders?.customers?.name ?? ""}`}
        filters={["awaiting_design", "design_approved", "in_production", "completed"].map((s) => ({ label: statusLabel(s), value: s }))}
        filterValue={(r) => r.status}
        emptyTitle="No confirm orders"
        emptyHint="Validate a purchase order, then generate its confirm order."
        onRowClick={(r) => navigate({ to: "/purchase-orders/$id", params: { id: r.po_id } })}
        columns={[
          { header: "CO number", cell: (r) => <span className="font-mono text-xs font-medium">{r.co_number}</span> },
          { header: "PO number", cell: (r) => <span className="font-mono text-xs">{r.purchase_orders?.po_number}</span> },
          { header: "Customer", cell: (r) => r.purchase_orders?.customers?.name ?? "—" },
          { header: "Due", cell: (r) => formatDate(r.purchase_orders?.due_date) },
          { header: "Design", cell: (r) => { const d = r.designs[0]; return d ? <StatusBadge tone={d.status === "approved" ? "success" : d.status === "changes_requested" ? "danger" : "warning"}>{statusLabel(d.status)}</StatusBadge> : "—"; } },
          { header: "Status", cell: (r) => <StatusBadge tone={statusTone(r.status)}>{statusLabel(r.status)}</StatusBadge> },
        ]}
      />
    </div>
  );
}
