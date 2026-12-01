export interface ModuleConfig {
  title: string;
  eyebrow: string;
  description: string;
  createLabel?: string;
  columns: string[];
  filters: string[];
  emptyTitle: string;
  emptyHint: string;
}

export const modules = {
  designs: { title: "Design Tasks", eyebrow: "Operations", description: "Design files, revisions and approval history — every version preserved.", createLabel: "Upload revision", columns: ["Task", "Confirm order", "Designer", "Revision", "Updated", "Approval"], filters: ["Draft", "Submitted", "Approved", "Changes requested"], emptyTitle: "No design tasks", emptyHint: "Design tasks are created when a confirm order is generated." },
  production: { title: "Production Batches", eyebrow: "Operations", description: "Batches can only start from an approved design.", createLabel: "New batch", columns: ["Batch", "Confirm order", "Planned", "Actual", "Progress", "Status"], filters: ["Planned", "In progress", "Completed", "On hold"], emptyTitle: "No production batches", emptyHint: "Create a batch once a design has been approved." },
  qc: { title: "QC Inspection", eyebrow: "Operations", description: "Inspect batches and record PASS, PARTIAL or REJECT results with evidence.", createLabel: "New inspection", columns: ["Inspection", "Batch", "Checked", "Passed", "Failed", "Result"], filters: ["PASS", "PARTIAL", "REJECT", "Rework"], emptyTitle: "No inspections", emptyHint: "Completed production batches will be queued here for inspection." },
  warehouse: { title: "Warehouse & Inventory", eyebrow: "Operations", description: "Receive QC-passed quantities and track stock movements. Stock never goes negative.", createLabel: "Record movement", columns: ["Txn", "Batch", "Product", "Type", "Quantity", "Balance"], filters: ["Inbound", "Outbound", "Adjustment"], emptyTitle: "No inventory movements", emptyHint: "QC-passed quantities can be received into the warehouse." },
  shipments: { title: "Shipments", eyebrow: "Operations", description: "Prepare, dispatch and track outgoing shipments.", createLabel: "New shipment", columns: ["Shipment", "Customer", "Batches", "Carrier", "Dispatched", "Status"], filters: ["Preparing", "Dispatched", "In transit", "Delivered"], emptyTitle: "No shipments", emptyHint: "Prepare a shipment from ready-to-ship inventory." },
  "qr-codes": { title: "QR Codes", eyebrow: "Operations", description: "Generate printable QR labels that link customers to public batch tracking.", createLabel: "Generate QR", columns: ["Batch", "Product", "Tracking code", "Generated", "Scans", "Status"], filters: ["Active", "Revoked"], emptyTitle: "No QR codes", emptyHint: "Generate a QR label for any production batch." },
  blockchain: { title: "Blockchain Explorer", eyebrow: "Trust & Insight", description: "SHA-256 event hashes anchored to an EVM ledger. Mock records are always labeled and never shown as verified.", columns: ["Event", "Entity", "SHA-256", "Tx hash", "Network", "Verification"], filters: ["Verified", "Pending", "Failed", "Mock"], emptyTitle: "No anchored events", emptyHint: "Workflow events will be hashed and recorded here." },
  "audit-logs": { title: "Audit Logs", eyebrow: "Trust & Insight", description: "Immutable history of every important action.", columns: ["Time", "User", "Role", "Action", "Entity", "Hash"], filters: ["Create", "Update", "Approve", "Reject"], emptyTitle: "No activity recorded", emptyHint: "Actions across the workflow will be logged here." },
} satisfies Record<string, ModuleConfig>;

export type ModuleKey = keyof typeof modules;
