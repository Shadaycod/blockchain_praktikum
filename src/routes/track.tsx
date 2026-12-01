import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { QrCode, Search } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: "Track your product — TraceChain" },
      { name: "description", content: "Enter or scan a TraceChain tracking code to follow your batch from production to delivery." },
      { property: "og:title", content: "Track your product — TraceChain" },
      { property: "og:description", content: "Follow your batch from production to delivery with blockchain-backed proof." },
    ],
  }),
  component: Track,
});

function Track() {
  const [code, setCode] = useState("");
  const [searched, setSearched] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <header className="bg-sidebar px-6 py-5 text-sidebar-accent-foreground">
        <div className="mx-auto max-w-3xl"><Link to="/"><Logo /></Link></div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-accent text-accent-foreground"><QrCode className="h-6 w-6" /></div>
        <h1 className="text-3xl font-bold">Track your product</h1>
        <p className="mt-2 text-muted-foreground">Scan the QR label or enter the tracking code printed on your package.</p>
        <form className="mt-6 flex gap-2" onSubmit={(e) => { e.preventDefault(); setSearched(true); }}>
          <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. TC-2026-000123" className="h-11 font-mono" />
          <Button type="submit" size="lg"><Search className="h-4 w-4" />Track</Button>
        </form>
        {searched && (
          <Card className="mt-6 p-6 text-sm text-muted-foreground shadow-card">
            No batch found for <span className="font-mono text-foreground">{code || "—"}</span>. Public tracking connects to live records in Stage 5.
          </Card>
        )}
      </main>
    </div>
  );
}
