import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const customerSchema = z.object({
  code: z.string().trim().min(1, "Required").max(30),
  name: z.string().trim().min(1, "Required").max(150),
  contact_name: z.string().trim().max(100).optional().or(z.literal("")),
  email: z.string().trim().email("Invalid email").max(255).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  is_active: z.boolean(),
});
export type CustomerForm = z.infer<typeof customerSchema>;

export const productSchema = z.object({
  sku: z.string().trim().min(1, "Required").max(40),
  name: z.string().trim().min(1, "Required").max(150),
  category: z.string().trim().max(80).optional().or(z.literal("")),
  unit: z.string().trim().min(1, "Required").max(20),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  is_active: z.boolean(),
});
export type ProductForm = z.infer<typeof productSchema>;

export const customersQuery = queryOptions({
  queryKey: ["customers"],
  queryFn: async () => {
    const { data, error } = await supabase.from("customers").select("*, purchase_orders(id, status)").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const productsQuery = queryOptions({
  queryKey: ["products"],
  queryFn: async () => {
    const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

/** Converts empty strings to null so optional columns stay clean. */
export function nullify<T extends Record<string, unknown>>(v: T) {
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x === "" ? null : x])) as { [K in keyof T]: T[K] extends string | undefined ? string | null : T[K] };
}
