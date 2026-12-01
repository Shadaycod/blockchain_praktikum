import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

const searchSchema = z.object({ redirect: z.string().optional() });

export const Route = createFileRoute("/auth")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Sign in — TraceChain" },
      { name: "description", content: "Sign in to the TraceChain operations console." },
      { property: "og:title", content: "Sign in — TraceChain" },
      { property: "og:description", content: "Sign in to the TraceChain operations console." },
    ],
  }),
  component: AuthPage,
});

const formSchema = z.object({
  fullName: z.string().trim().max(100).optional(),
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(8, "At least 8 characters").max(72),
});
type FormValues = z.infer<typeof formSchema>;

function safePath(p?: string) {
  if (!p) return "/dashboard";
  try {
    const u = new URL(p, window.location.origin);
    return u.origin === window.location.origin ? u.pathname + u.search : "/dashboard";
  } catch {
    return "/dashboard";
  }
}

function AuthPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { email: "", password: "", fullName: "" } });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: safePath(redirect), replace: true });
    });
  }, [navigate, redirect]);

  const onSubmit = form.handleSubmit(async (v) => {
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email: v.email, password: v.password });
        if (error) throw error;
        navigate({ to: safePath(redirect), replace: true });
      } else {
        const { error } = await supabase.auth.signUp({
          email: v.email,
          password: v.password,
          options: { emailRedirectTo: window.location.origin + "/dashboard", data: { full_name: v.fullName } },
        });
        if (error) throw error;
        setSentTo(v.email);
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  });

  const google = async () => {
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" });
    if (result.error) {
      toast.error("Google sign-in failed");
      return;
    }
    if (result.redirected) return;
    navigate({ to: safePath(redirect), replace: true });
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-gradient-hero text-sidebar-foreground lg:block">
        <div className="grid-lines flex h-full flex-col justify-between p-10">
          <div className="text-sidebar-accent-foreground"><Logo /></div>
          <div>
            <p className="font-mono text-xs text-sidebar-primary">sha256 · role-based access · audit trail</p>
            <h2 className="mt-3 max-w-md text-3xl font-bold text-sidebar-accent-foreground">One ledger for orders, production and proof.</h2>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <Card className="w-full max-w-sm p-8 shadow-card">
          <div className="mb-6 lg:hidden"><Logo subtitle={false} /></div>
          {sentTo ? (
            <div>
              <h1 className="text-2xl font-bold">Check your email</h1>
              <p className="mt-2 text-sm text-muted-foreground">We sent a confirmation link to <span className="font-medium text-foreground">{sentTo}</span>. Open it to activate your account.</p>
              <Button variant="outline" className="mt-6 w-full" onClick={() => { setSentTo(null); setMode("signin"); }}>Back to sign in</Button>
            </div>
          ) : (
            <>
              <Tabs value={mode} onValueChange={(v) => setMode(v as "signin" | "signup")}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="signin">Sign in</TabsTrigger>
                  <TabsTrigger value="signup">Create account</TabsTrigger>
                </TabsList>
              </Tabs>
              <Button variant="outline" className="mt-6 w-full" onClick={google} type="button">Continue with Google</Button>
              <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><div className="h-px flex-1 bg-border" />or<div className="h-px flex-1 bg-border" /></div>
              <form className="space-y-4" onSubmit={onSubmit} noValidate>
                {mode === "signup" && (
                  <div className="space-y-1.5"><Label htmlFor="fullName">Full name</Label><Input id="fullName" {...form.register("fullName")} /></div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="you@company.com" {...form.register("email")} />
                  {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" {...form.register("password")} />
                  {form.formState.errors.password && <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>}
                </div>
                <Button className="w-full" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}</Button>
              </form>
              <p className="mt-4 text-xs text-muted-foreground">The first account created becomes the Admin. New team members get access once an Admin assigns their role.</p>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
