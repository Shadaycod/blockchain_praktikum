import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/common/ModulePage";

export const Route = createFileRoute("/_authenticated/blockchain")({
  head: () => ({
    meta: [
      { title: "Blockchain Explorer — TraceChain" },
      { name: "description", content: "Blockchain Explorer in TraceChain, the blockchain-assisted supply chain tracker." },
      { property: "og:title", content: "Blockchain Explorer — TraceChain" },
      { property: "og:description", content: "Blockchain Explorer in TraceChain, the blockchain-assisted supply chain tracker." },
    ],
  }),
  component: () => <ModulePage module="blockchain" />,
});
