import { Link2 } from "lucide-react";

export function Logo({ subtitle = true }: { subtitle?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-brand text-sidebar-primary-foreground">
        <Link2 className="h-5 w-5" strokeWidth={2.5} />
      </div>
      <div className="leading-tight">
        <div className="font-display text-lg font-bold tracking-tight">TraceChain</div>
        {subtitle && <div className="text-[10px] uppercase tracking-[0.18em] opacity-60">Supply chain ledger</div>}
      </div>
    </div>
  );
}
