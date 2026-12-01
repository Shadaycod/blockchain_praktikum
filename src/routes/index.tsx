import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, QrCode, ShieldCheck, Link2, Factory } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TraceChain — Blockchain Supply Chain Tracking" },
      { name: "description", content: "Trace every purchase order, design, batch and shipment with SHA-256 hashes anchored to a blockchain ledger." },
      { property: "og:title", content: "TraceChain — Blockchain Supply Chain Tracking" },
      { property: "og:description", content: "Trace every purchase order, design, batch and shipment with blockchain-assisted audit verification." },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: Factory, title: "End-to-end workflow", text: "PO → design → production → QC → warehouse → shipment, with enforced transitions." },
  { icon: ShieldCheck, title: "Role-based access", text: "Admin, Designer, Production, QC and Warehouse — each sees only what they should." },
  { icon: Link2, title: "Verifiable audit trail", text: "Every key event is SHA-256 hashed and anchored to an EVM ledger." },
  { icon: QrCode, title: "QR product tracking", text: "Customers scan a label to follow their batch — no login needed." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-sidebar text-sidebar-foreground">
      <div className="bg-gradient-hero">
        <div className="grid-lines">
          <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-sidebar-accent-foreground">
            <Logo />
            <div className="flex gap-2">
              <Button asChild variant="ghost" className="text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"><Link to="/track">Track a product</Link></Button>
              <Button asChild><Link to="/auth" search={{}}>Sign in</Link></Button>
            </div>
          </header>
          <section className="mx-auto max-w-6xl px-6 pb-24 pt-16 md:pt-28">
            <div className="inline-flex items-center gap-2 rounded-full border border-sidebar-border px-3 py-1 font-mono text-xs text-sidebar-primary">
              sha256 · evm · supply-chain
            </div>
            <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-[1.05] text-sidebar-accent-foreground md:text-6xl">
              Every batch, <span className="bg-gradient-brand bg-clip-text text-transparent">provably traced</span> from order to doorstep.
            </h1>
            <p className="mt-6 max-w-xl text-lg">
              TraceChain connects manufacturing teams in one workflow and anchors each step to a tamper-evident ledger.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/dashboard">Open console <ArrowRight className="h-4 w-4" /></Link></Button>
              <Button asChild size="lg" variant="outline" className="border-sidebar-border bg-transparent text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"><Link to="/track">Track with a code</Link></Button>
            </div>
          </section>
        </div>
      </div>
      <section className="mx-auto grid max-w-6xl gap-px overflow-hidden rounded-xl border border-sidebar-border bg-sidebar-border px-0 md:grid-cols-4 -mt-10 mb-20 mx-6 md:mx-auto">
        {features.map((f) => (
          <div key={f.title} className="bg-sidebar p-6">
            <f.icon className="h-5 w-5 text-sidebar-primary" />
            <h3 className="mt-4 font-semibold text-sidebar-accent-foreground">{f.title}</h3>
            <p className="mt-2 text-sm">{f.text}</p>
          </div>
        ))}
      </section>
      <footer className="border-t border-sidebar-border px-6 py-8 text-center text-xs opacity-60">
        TraceChain · Elshaday Christian (G.231.24.0081) · Universitas Semarang · 2026/2027
      </footer>
    </div>
  );
}
