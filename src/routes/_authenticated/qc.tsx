import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/common/ModulePage";

export const Route = createFileRoute("/_authenticated/qc")({
  head: () => ({
    meta: [
      { title: "QC Inspection — TraceChain" },
      { name: "description", content: "QC Inspection in TraceChain, the blockchain-assisted supply chain tracker." },
      { property: "og:title", content: "QC Inspection — TraceChain" },
      { property: "og:description", content: "QC Inspection in TraceChain, the blockchain-assisted supply chain tracker." },
    ],
  }),
  component: () => <ModulePage module="qc" />,
});
