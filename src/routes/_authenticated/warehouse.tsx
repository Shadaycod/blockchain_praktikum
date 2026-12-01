import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/common/ModulePage";

export const Route = createFileRoute("/_authenticated/warehouse")({
  head: () => ({
    meta: [
      { title: "Warehouse & Inventory — TraceChain" },
      { name: "description", content: "Warehouse & Inventory in TraceChain, the blockchain-assisted supply chain tracker." },
      { property: "og:title", content: "Warehouse & Inventory — TraceChain" },
      { property: "og:description", content: "Warehouse & Inventory in TraceChain, the blockchain-assisted supply chain tracker." },
    ],
  }),
  component: () => <ModulePage module="warehouse" />,
});
