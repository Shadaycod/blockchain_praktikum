import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Factory, ShieldCheck, Truck, Activity, BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/common/StatusBadge";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — TraceChain" },
      { name: "description", content: "Live overview of purchase orders, production, QC and shipments." },
      { property: "og:title", content: "Dashboard — TraceChain" },
      { property: "og:description", content: "Live overview of purchase orders, production, QC and shipments." },
    ],
  }),
  component: Dashboard,
});

const metrics = [
  { label: "Open purchase orders", icon: FileText, to: "/purchase-orders" },
  { label: "Batches in production", icon: Factory, to: "/production" },
  { label: "QC pass rate", icon: ShieldCheck, to: "/qc" },
  { label: "Shipments in transit", icon: Truck, to: "/shipments" },
] as const;

const stages = ["PO", "Confirm", "Design", "Production", "QC", "Warehouse", "Shipment", "Tracking"];

function Dashboard() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Overview" title="Operations dashboard" description="Every metric here is calculated from live records once the database is connected." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((m) => (
          <Link key={m.label} to={m.to}>
            <Card className="p-5 shadow-card transition-colors hover:border-primary/40">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{m.label}</span>
                <m.icon className="h-4 w-4 text-primary" />
              </div>
              <div className="mt-3 font-display text-3xl font-bold">—</div>
              <div className="mt-1 text-xs text-muted-foreground">Awaiting data</div>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="p-6 shadow-card">
        <h2 className="font-semibold">Workflow pipeline</h2>
        <p className="text-sm text-muted-foreground">Status transitions are enforced in order.</p>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {stages.map((s, i) => (
            <div key={s} className="rounded-md border bg-muted/40 p-3">
              <div className="font-mono text-[10px] text-muted-foreground">0{i + 1}</div>
              <div className="text-sm font-medium">{s}</div>
              <div className="mt-2 font-display text-xl font-bold">0</div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-6 shadow-card lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Production vs QC output</h2>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="mt-4 flex h-56 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
            Charts appear once production records exist
          </div>
        </Card>
        <Card className="p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Recent activity</h2>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="mt-4 space-y-3 text-sm text-muted-foreground">
            <p>No activity yet.</p>
            <div className="flex flex-wrap gap-2">
              <StatusBadge tone="success">Verified</StatusBadge>
              <StatusBadge tone="warning">Pending</StatusBadge>
              <StatusBadge tone="danger">Rejected</StatusBadge>
              <StatusBadge tone="info">In transit</StatusBadge>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
