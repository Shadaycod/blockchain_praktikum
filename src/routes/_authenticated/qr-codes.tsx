import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/common/ModulePage";

export const Route = createFileRoute("/_authenticated/qr-codes")({
  head: () => ({
    meta: [
      { title: "QR Codes — TraceChain" },
      { name: "description", content: "QR Codes in TraceChain, the blockchain-assisted supply chain tracker." },
      { property: "og:title", content: "QR Codes — TraceChain" },
      { property: "og:description", content: "QR Codes in TraceChain, the blockchain-assisted supply chain tracker." },
    ],
  }),
  component: () => <ModulePage module="qr-codes" />,
});
