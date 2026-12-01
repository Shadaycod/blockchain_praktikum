import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/common/ModulePage";

export const Route = createFileRoute("/_authenticated/audit-logs")({
  head: () => ({
    meta: [
      { title: "Audit Logs — TraceChain" },
      { name: "description", content: "Audit Logs in TraceChain, the blockchain-assisted supply chain tracker." },
      { property: "og:title", content: "Audit Logs — TraceChain" },
      { property: "og:description", content: "Audit Logs in TraceChain, the blockchain-assisted supply chain tracker." },
    ],
  }),
  component: () => <ModulePage module="audit-logs" />,
});
