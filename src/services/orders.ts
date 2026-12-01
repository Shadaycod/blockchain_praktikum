import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const poSchema = z.object({
  po_number: z.string().trim().min(1, "Required").max(40),
  customer_id: z.string().uuid("Choose a customer"),
  due_date: z.string().optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
  items: z.array(z.object({
    product_id: z.string().uuid("Choose a product"),
    quantity: z.coerce.number().int("Whole numbers only").positive("Must be above 0"),
    unit_price: z.coerce.number().min(0, "Cannot be negative"),
  })).min(1, "Add at least one item")
    .refine((items) => new Set(items.map((i) => i.product_id)).size === items.length, "Each product can only appear once"),
});
export type POForm = z.infer<typeof poSchema>;

export function generateNumber(prefix: string) {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `${prefix}-${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export const purchaseOrdersQuery = queryOptions({
  queryKey: ["purchase-orders"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("purchase_orders")
      .select("id, po_number, status, due_date, created_at, customers(name), po_items(quantity)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const purchaseOrderQuery = (id: string) => queryOptions({
  queryKey: ["purchase-orders", id],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("purchase_orders")
      .select("*, customers(id, code, name, contact_name, email), po_items(id, quantity, unit_price, products(sku, name, unit)), confirm_orders(id, co_number, status)")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },
});

export const confirmOrdersQuery = queryOptions({
  queryKey: ["confirm-orders"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("confirm_orders")
      .select("id, co_number, status, created_at, po_id, purchase_orders(po_number, due_date, customers(name)), designs(id, status)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const entityHistoryQuery = (entityIds: string[]) => queryOptions({
  queryKey: ["audit", ...entityIds],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("audit_logs")
      .select("id, action, entity_type, created_at, new_data, old_data, user_id")
      .in("entity_id", entityIds)
      .order("created_at", { ascending: false })
      .limit(30);
    if (error) throw error;
    return data;
  },
});
