import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/common/ModulePage";

export const Route = createFileRoute("/_authenticated/production")({
  head: () => ({
    meta: [
      { title: "Production Batches — TraceChain" },
      { name: "description", content: "Production Batches in TraceChain, the blockchain-assisted supply chain tracker." },
      { property: "og:title", content: "Production Batches — TraceChain" },
      { property: "og:description", content: "Production Batches in TraceChain, the blockchain-assisted supply chain tracker." },
    ],
  }),
  component: () => <ModulePage module="production" />,
});
