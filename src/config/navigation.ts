import {
  LayoutDashboard, Users, Package, FileText, FileCheck2, PenTool, Factory,
  ShieldCheck, Warehouse, Truck, QrCode, Link2, ScrollText, BarChart3,
  UserCog, Settings, type LucideIcon,
} from "lucide-react";

export type Role = "admin" | "designer" | "production" | "qc" | "warehouse";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles: Role[];
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

const ALL: Role[] = ["admin", "designer", "production", "qc", "warehouse"];

export const navGroups: NavGroup[] = [
  { label: "Overview", items: [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ALL }] },
  {
    label: "Orders",
    items: [
      { to: "/customers", label: "Customers", icon: Users, roles: ["admin"] },
      { to: "/products", label: "Products", icon: Package, roles: ["admin"] },
      { to: "/purchase-orders", label: "Purchase Orders", icon: FileText, roles: ["admin"] },
      { to: "/confirm-orders", label: "Confirm Orders", icon: FileCheck2, roles: ["admin", "designer", "production"] },
    ],
  },
  {
    label: "Operations",
    items: [
      { to: "/designs", label: "Design Tasks", icon: PenTool, roles: ["admin", "designer", "production"] },
      { to: "/production", label: "Production", icon: Factory, roles: ["admin", "production"] },
      { to: "/qc", label: "QC Inspection", icon: ShieldCheck, roles: ["admin", "qc", "production"] },
      { to: "/warehouse", label: "Warehouse", icon: Warehouse, roles: ["admin", "warehouse"] },
      { to: "/shipments", label: "Shipments", icon: Truck, roles: ["admin", "warehouse"] },
      { to: "/qr-codes", label: "QR Codes", icon: QrCode, roles: ["admin", "warehouse", "production"] },
    ],
  },
  {
    label: "Trust & Insight",
    items: [
      { to: "/blockchain", label: "Blockchain Explorer", icon: Link2, roles: ALL },
      { to: "/audit-logs", label: "Audit Logs", icon: ScrollText, roles: ["admin"] },
      { to: "/reports", label: "Reports", icon: BarChart3, roles: ["admin"] },
    ],
  },
  {
    label: "System",
    items: [
      { to: "/users", label: "Users & Roles", icon: UserCog, roles: ["admin"] },
      { to: "/settings", label: "Settings", icon: Settings, roles: ["admin"] },
    ],
  },
];
