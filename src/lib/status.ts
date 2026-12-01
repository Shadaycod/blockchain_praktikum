import type { Tone } from "@/components/common/StatusBadge";

const tones: Record<string, Tone> = {
  submitted: "info", validated: "success", rejected: "danger", confirmed: "success", cancelled: "neutral",
  awaiting_design: "warning", design_approved: "info", in_production: "info", completed: "success",
  active: "success", inactive: "neutral",
};

export function statusTone(s: string): Tone {
  return tones[s] ?? "neutral";
}

export function statusLabel(s: string) {
  return s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

export function formatDate(d?: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function errorMessage(e: unknown) {
  if (e && typeof e === "object" && "message" in e) return String((e as { message: unknown }).message);
  return "Something went wrong";
}
