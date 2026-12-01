import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { StatusBadge } from "@/components/common/StatusBadge";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Settings — TraceChain" },
      { name: "description", content: "Company profile and blockchain adapter configuration." },
      { property: "og:title", content: "Settings — TraceChain" },
      { property: "og:description", content: "Company profile and blockchain adapter configuration." },
    ],
  }),
  component: Settings,
});

function Settings() {
  return (
    <div className="max-w-3xl space-y-4">
      <PageHeader eyebrow="System" title="System settings" />
      <Card className="space-y-4 p-6 shadow-card">
        <h2 className="font-semibold">Company</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5"><Label>Company name</Label><Input placeholder="Your manufacturing company" /></div>
          <div className="space-y-1.5"><Label>PO number prefix</Label><Input placeholder="PO-" /></div>
        </div>
      </Card>
      <Card className="space-y-4 p-6 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Blockchain adapter</h2>
          <StatusBadge tone="warning">Mock adapter</StatusBadge>
        </div>
        <p className="text-sm text-muted-foreground">No blockchain node is configured. Events are hashed with SHA-256 and stored as clearly labeled mock records — never shown as verified on-chain proof.</p>
        <div className="flex items-center justify-between rounded-md border p-3">
          <span className="text-sm">Anchor events automatically</span>
          <Switch defaultChecked />
        </div>
      </Card>
    </div>
  );
}
