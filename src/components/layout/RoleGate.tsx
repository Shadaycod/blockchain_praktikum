import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Clock, ShieldAlert } from "lucide-react";
import { navGroups } from "@/config/navigation";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const items = navGroups.flatMap((g) => g.items);

/** UI-level guard only — the database enforces the same rules through row-level security. */
export function RoleGate({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { data: me, isLoading } = useCurrentUser();

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-64 w-full" /></div>;
  if (!me) return null;

  if (me.roles.length === 0) {
    return (
      <div className="mx-auto mt-20 max-w-md text-center">
        <Clock className="mx-auto h-10 w-10 text-warning" />
        <h1 className="mt-4 text-2xl font-bold">Waiting for access</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your account is active, but an Admin still needs to assign your role (Designer, Production, QC or Warehouse).</p>
      </div>
    );
  }

  const item = items.find((i) => pathname.startsWith(i.to));
  if (item && !item.roles.some((r) => me.roles.includes(r))) {
    return (
      <div className="mx-auto mt-20 max-w-md text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
        <h1 className="mt-4 text-2xl font-bold">Access denied</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your role doesn't have permission to view {item.label}.</p>
        <Button asChild className="mt-6"><Link to="/dashboard">Back to dashboard</Link></Button>
      </div>
    );
  }
  return <>{children}</>;
}
