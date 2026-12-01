import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/common/ModulePage";

export const Route = createFileRoute("/_authenticated/shipments")({
  head: () => ({
    meta: [
      { title: "Shipments — TraceChain" },
      { name: "description", content: "Shipments in TraceChain, the blockchain-assisted supply chain tracker." },
      { property: "og:title", content: "Shipments — TraceChain" },
      { property: "og:description", content: "Shipments in TraceChain, the blockchain-assisted supply chain tracker." },
    ],
  }),
  component: () => <ModulePage module="shipments" />,
});
