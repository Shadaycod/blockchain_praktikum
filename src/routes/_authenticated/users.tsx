import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/common/PageHeader";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useCurrentUser } from "@/hooks/use-current-user";
import type { Role } from "@/config/navigation";

export const Route = createFileRoute("/_authenticated/users")({
  head: () => ({
    meta: [
      { title: "Users & Roles — TraceChain" },
      { name: "description", content: "Manage TraceChain team members and their roles." },
      { property: "og:title", content: "Users & Roles — TraceChain" },
      { property: "og:description", content: "Manage TraceChain team members and their roles." },
    ],
  }),
  component: UsersPage,
});

const ROLES: Role[] = ["admin", "designer", "production", "qc", "warehouse"];

function UsersPage() {
  const qc = useQueryClient();
  const { data: me } = useCurrentUser();
  const { data, isLoading, error } = useQuery({
    queryKey: ["team"],
    queryFn: async () => {
      const [p, r] = await Promise.all([
        supabase.from("profiles").select("id, full_name, email, created_at").order("created_at"),
        supabase.from("user_roles").select("user_id, role"),
      ]);
      if (p.error) throw p.error;
      if (r.error) throw r.error;
      return (p.data ?? []).map((u) => ({ ...u, roles: (r.data ?? []).filter((x) => x.user_id === u.id).map((x) => x.role) }));
    },
  });

  const toggle = useMutation({
    mutationFn: async ({ userId, role, on }: { userId: string; role: Role; on: boolean }) => {
      const res = on
        ? await supabase.from("user_roles").insert({ user_id: userId, role })
        : await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", role);
      if (res.error) throw res.error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["team"] }); qc.invalidateQueries({ queryKey: ["current-user"] }); toast.success("Role updated"); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not update role"),
  });

  return (
    <div>
      <PageHeader eyebrow="System" title="Users & Roles" description="New people appear here after they create an account. Tick the roles each person needs." />
      <Card className="overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="text-xs uppercase tracking-wider">Name</TableHead>
                <TableHead className="text-xs uppercase tracking-wider">Status</TableHead>
                {ROLES.map((r) => <TableHead key={r} className="text-center text-xs uppercase tracking-wider">{r}</TableHead>)}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
              ))}
              {error && <TableRow><TableCell colSpan={7} className="py-10 text-center text-sm text-destructive">Could not load users.</TableCell></TableRow>}
              {data?.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="font-medium">{u.full_name || "—"}</div>
                    <div className="text-xs text-muted-foreground">{u.email}</div>
                  </TableCell>
                  <TableCell>{u.roles.length ? <StatusBadge tone="success">Active</StatusBadge> : <StatusBadge tone="warning">Awaiting role</StatusBadge>}</TableCell>
                  {ROLES.map((r) => {
                    const on = u.roles.includes(r);
                    const self = u.id === me?.id && r === "admin";
                    return (
                      <TableCell key={r} className="text-center">
                        <Checkbox
                          checked={on}
                          disabled={self || toggle.isPending}
                          aria-label={`${r} role for ${u.email}`}
                          onCheckedChange={(v) => toggle.mutate({ userId: u.id, role: r, on: v === true })}
                        />
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
