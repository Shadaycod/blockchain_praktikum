import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/common/ModulePage";

export const Route = createFileRoute("/_authenticated/designs")({
  head: () => ({
    meta: [
      { title: "Design Tasks — TraceChain" },
      { name: "description", content: "Design Tasks in TraceChain, the blockchain-assisted supply chain tracker." },
      { property: "og:title", content: "Design Tasks — TraceChain" },
      { property: "og:description", content: "Design Tasks in TraceChain, the blockchain-assisted supply chain tracker." },
    ],
  }),
  component: () => <ModulePage module="designs" />,
});
