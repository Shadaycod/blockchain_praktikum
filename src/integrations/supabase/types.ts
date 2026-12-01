export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          new_data: Json | null
          old_data: Json | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      blockchain_transactions: {
        Row: {
          adapter: string
          block_number: number | null
          created_at: string
          entity_id: string
          entity_type: string
          error: string | null
          event_type: string
          id: string
          network: string | null
          payload_hash: string
          status: Database["public"]["Enums"]["chain_status"]
          tx_hash: string | null
          updated_at: string
        }
        Insert: {
          adapter?: string
          block_number?: number | null
          created_at?: string
          entity_id: string
          entity_type: string
          error?: string | null
          event_type: string
          id?: string
          network?: string | null
          payload_hash: string
          status?: Database["public"]["Enums"]["chain_status"]
          tx_hash?: string | null
          updated_at?: string
        }
        Update: {
          adapter?: string
          block_number?: number | null
          created_at?: string
          entity_id?: string
          entity_type?: string
          error?: string | null
          event_type?: string
          id?: string
          network?: string | null
          payload_hash?: string
          status?: Database["public"]["Enums"]["chain_status"]
          tx_hash?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      confirm_orders: {
        Row: {
          co_number: string
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          po_id: string
          status: Database["public"]["Enums"]["co_status"]
          updated_at: string
        }
        Insert: {
          co_number: string
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          po_id: string
          status?: Database["public"]["Enums"]["co_status"]
          updated_at?: string
        }
        Update: {
          co_number?: string
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          po_id?: string
          status?: Database["public"]["Enums"]["co_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "confirm_orders_po_id_fkey"
            columns: ["po_id"]
            isOneToOne: true
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          address: string | null
          code: string
          contact_name: string | null
          created_at: string
          created_by: string | null
          email: string | null
          id: string
          is_active: boolean
          name: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          code: string
          contact_name?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          name: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          code?: string
          contact_name?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          name?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      design_approvals: {
        Row: {
          comments: string | null
          created_at: string
          decided_by: string | null
          decision: Database["public"]["Enums"]["approval_decision"]
          design_id: string
          id: string
          revision_id: string
        }
        Insert: {
          comments?: string | null
          created_at?: string
          decided_by?: string | null
          decision: Database["public"]["Enums"]["approval_decision"]
          design_id: string
          id?: string
          revision_id: string
        }
        Update: {
          comments?: string | null
          created_at?: string
          decided_by?: string | null
          decision?: Database["public"]["Enums"]["approval_decision"]
          design_id?: string
          id?: string
          revision_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "design_approvals_design_id_fkey"
            columns: ["design_id"]
            isOneToOne: false
            referencedRelation: "designs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "design_approvals_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "design_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      design_revisions: {
        Row: {
          created_at: string
          design_id: string
          file_path: string
          id: string
          notes: string | null
          revision_no: number
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          design_id: string
          file_path: string
          id?: string
          notes?: string | null
          revision_no: number
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          design_id?: string
          file_path?: string
          id?: string
          notes?: string | null
          revision_no?: number
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "design_revisions_design_id_fkey"
            columns: ["design_id"]
            isOneToOne: false
            referencedRelation: "designs"
            referencedColumns: ["id"]
          },
        ]
      }
      designs: {
        Row: {
          assigned_to: string | null
          confirm_order_id: string
          created_at: string
          created_by: string | null
          current_revision: number
          id: string
          status: Database["public"]["Enums"]["design_status"]
          title: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          confirm_order_id: string
          created_at?: string
          created_by?: string | null
          current_revision?: number
          id?: string
          status?: Database["public"]["Enums"]["design_status"]
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          confirm_order_id?: string
          created_at?: string
          created_by?: string | null
          current_revision?: number
          id?: string
          status?: Database["public"]["Enums"]["design_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "designs_confirm_order_id_fkey"
            columns: ["confirm_order_id"]
            isOneToOne: false
            referencedRelation: "confirm_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      po_items: {
        Row: {
          created_at: string
          id: string
          po_id: string
          product_id: string
          quantity: number
          unit_price: number
        }
        Insert: {
          created_at?: string
          id?: string
          po_id: string
          product_id: string
          quantity: number
          unit_price?: number
        }
        Update: {
          created_at?: string
          id?: string
          po_id?: string
          product_id?: string
          quantity?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "po_items_po_id_fkey"
            columns: ["po_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "po_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      production_batches: {
        Row: {
          actual_qty: number
          batch_code: string
          completed_at: string | null
          confirm_order_id: string
          created_at: string
          created_by: string | null
          design_id: string
          id: string
          planned_qty: number
          product_id: string
          progress: number
          started_at: string | null
          status: Database["public"]["Enums"]["batch_status"]
          tracking_code: string
          updated_at: string
        }
        Insert: {
          actual_qty?: number
          batch_code: string
          completed_at?: string | null
          confirm_order_id: string
          created_at?: string
          created_by?: string | null
          design_id: string
          id?: string
          planned_qty: number
          product_id: string
          progress?: number
          started_at?: string | null
          status?: Database["public"]["Enums"]["batch_status"]
          tracking_code?: string
          updated_at?: string
        }
        Update: {
          actual_qty?: number
          batch_code?: string
          completed_at?: string | null
          confirm_order_id?: string
          created_at?: string
          created_by?: string | null
          design_id?: string
          id?: string
          planned_qty?: number
          product_id?: string
          progress?: number
          started_at?: string | null
          status?: Database["public"]["Enums"]["batch_status"]
          tracking_code?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "production_batches_confirm_order_id_fkey"
            columns: ["confirm_order_id"]
            isOneToOne: false
            referencedRelation: "confirm_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_batches_design_id_fkey"
            columns: ["design_id"]
            isOneToOne: false
            referencedRelation: "designs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_batches_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      production_logs: {
        Row: {
          batch_id: string
          created_at: string
          created_by: string | null
          id: string
          milestone: string
          notes: string | null
          quantity: number | null
        }
        Insert: {
          batch_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          milestone: string
          notes?: string | null
          quantity?: number | null
        }
        Update: {
          batch_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          milestone?: string
          notes?: string | null
          quantity?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "production_logs_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "production_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          sku: string
          unit: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          sku: string
          unit?: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sku?: string
          unit?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      purchase_orders: {
        Row: {
          created_at: string
          created_by: string | null
          customer_id: string
          document_path: string | null
          due_date: string | null
          id: string
          notes: string | null
          po_number: string
          status: Database["public"]["Enums"]["po_status"]
          updated_at: string
          validated_at: string | null
          validated_by: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          customer_id: string
          document_path?: string | null
          due_date?: string | null
          id?: string
          notes?: string | null
          po_number: string
          status?: Database["public"]["Enums"]["po_status"]
          updated_at?: string
          validated_at?: string | null
          validated_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          customer_id?: string
          document_path?: string | null
          due_date?: string | null
          id?: string
          notes?: string | null
          po_number?: string
          status?: Database["public"]["Enums"]["po_status"]
          updated_at?: string
          validated_at?: string | null
          validated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      qc_inspections: {
        Row: {
          batch_id: string
          created_at: string
          evidence_path: string | null
          id: string
          inspected_by: string | null
          is_reinspection: boolean
          notes: string | null
          qty_checked: number
          qty_failed: number
          qty_passed: number
          result: Database["public"]["Enums"]["qc_result"]
        }
        Insert: {
          batch_id: string
          created_at?: string
          evidence_path?: string | null
          id?: string
          inspected_by?: string | null
          is_reinspection?: boolean
          notes?: string | null
          qty_checked: number
          qty_failed: number
          qty_passed: number
          result: Database["public"]["Enums"]["qc_result"]
        }
        Update: {
          batch_id?: string
          created_at?: string
          evidence_path?: string | null
          id?: string
          inspected_by?: string | null
          is_reinspection?: boolean
          notes?: string | null
          qty_checked?: number
          qty_failed?: number
          qty_passed?: number
          result?: Database["public"]["Enums"]["qc_result"]
        }
        Relationships: [
          {
            foreignKeyName: "qc_inspections_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "production_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      shipment_events: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          location: string | null
          notes: string | null
          shipment_id: string
          status: Database["public"]["Enums"]["shipment_status"]
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          location?: string | null
          notes?: string | null
          shipment_id: string
          status: Database["public"]["Enums"]["shipment_status"]
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          location?: string | null
          notes?: string | null
          shipment_id?: string
          status?: Database["public"]["Enums"]["shipment_status"]
        }
        Relationships: [
          {
            foreignKeyName: "shipment_events_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      shipment_items: {
        Row: {
          batch_id: string
          created_at: string
          id: string
          quantity: number
          shipment_id: string
        }
        Insert: {
          batch_id: string
          created_at?: string
          id?: string
          quantity: number
          shipment_id: string
        }
        Update: {
          batch_id?: string
          created_at?: string
          id?: string
          quantity?: number
          shipment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipment_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "production_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipment_items_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      shipments: {
        Row: {
          carrier: string | null
          created_at: string
          created_by: string | null
          customer_id: string
          delivered_at: string | null
          dispatched_at: string | null
          id: string
          shipment_no: string
          status: Database["public"]["Enums"]["shipment_status"]
          tracking_number: string | null
          updated_at: string
        }
        Insert: {
          carrier?: string | null
          created_at?: string
          created_by?: string | null
          customer_id: string
          delivered_at?: string | null
          dispatched_at?: string | null
          id?: string
          shipment_no: string
          status?: Database["public"]["Enums"]["shipment_status"]
          tracking_number?: string | null
          updated_at?: string
        }
        Update: {
          carrier?: string | null
          created_at?: string
          created_by?: string | null
          customer_id?: string
          delivered_at?: string | null
          dispatched_at?: string | null
          id?: string
          shipment_no?: string
          status?: Database["public"]["Enums"]["shipment_status"]
          tracking_number?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      warehouse_transactions: {
        Row: {
          batch_id: string
          created_at: string
          created_by: string | null
          id: string
          product_id: string
          quantity: number
          reference: string | null
          txn_type: Database["public"]["Enums"]["warehouse_txn_type"]
        }
        Insert: {
          batch_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          product_id: string
          quantity: number
          reference?: string | null
          txn_type: Database["public"]["Enums"]["warehouse_txn_type"]
        }
        Update: {
          batch_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          product_id?: string
          quantity?: number
          reference?: string | null
          txn_type?: Database["public"]["Enums"]["warehouse_txn_type"]
        }
        Relationships: [
          {
            foreignKeyName: "warehouse_transactions_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "production_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warehouse_transactions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_public_tracking: { Args: { _code: string }; Returns: Json }
      has_any_role: {
        Args: {
          _roles: Database["public"]["Enums"]["app_role"][]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "designer" | "production" | "qc" | "warehouse"
      approval_decision: "approved" | "changes_requested"
      batch_status:
        | "planned"
        | "in_progress"
        | "on_hold"
        | "completed"
        | "cancelled"
      chain_status: "pending" | "confirmed" | "failed" | "mock"
      co_status:
        | "awaiting_design"
        | "design_approved"
        | "in_production"
        | "completed"
        | "cancelled"
      design_status: "draft" | "submitted" | "approved" | "changes_requested"
      po_status:
        | "submitted"
        | "validated"
        | "rejected"
        | "confirmed"
        | "cancelled"
      qc_result: "pass" | "partial" | "reject"
      shipment_status:
        | "preparing"
        | "dispatched"
        | "in_transit"
        | "delivered"
        | "cancelled"
      warehouse_txn_type: "inbound" | "outbound" | "adjustment"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "designer", "production", "qc", "warehouse"],
      approval_decision: ["approved", "changes_requested"],
      batch_status: [
        "planned",
        "in_progress",
        "on_hold",
        "completed",
        "cancelled",
      ],
      chain_status: ["pending", "confirmed", "failed", "mock"],
      co_status: [
        "awaiting_design",
        "design_approved",
        "in_production",
        "completed",
        "cancelled",
      ],
      design_status: ["draft", "submitted", "approved", "changes_requested"],
      po_status: [
        "submitted",
        "validated",
        "rejected",
        "confirmed",
        "cancelled",
      ],
      qc_result: ["pass", "partial", "reject"],
      shipment_status: [
        "preparing",
        "dispatched",
        "in_transit",
        "delivered",
        "cancelled",
      ],
      warehouse_txn_type: ["inbound", "outbound", "adjustment"],
    },
  },
} as const
