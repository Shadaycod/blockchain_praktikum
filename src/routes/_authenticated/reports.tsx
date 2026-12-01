import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/reports")({
  head: () => ({
    meta: [
      { title: "Reports — TraceChain" },
      { name: "description", content: "Production, QC, PO, inventory and shipment analytics." },
      { property: "og:title", content: "Reports — TraceChain" },
      { property: "og:description", content: "Production, QC, PO, inventory and shipment analytics." },
    ],
  }),
  component: Reports,
});

const reports = ["Production output", "QC results", "PO status", "Inventory levels", "Shipment performance", "Blockchain verification"];

function Reports() {
  return (
    <div>
      <PageHeader eyebrow="Trust & Insight" title="Reports & analytics" description="Charts are generated from real records for the selected date range." actions={<Button size="sm" variant="outline"><Download className="h-4 w-4" />Export all</Button>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reports.map((r) => (
          <Card key={r} className="p-5 shadow-card">
            <h2 className="font-semibold">{r}</h2>
            <div className="mt-4 flex h-40 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">No data for this period</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
