export const WORKFLOW_STATUSES = [
  "New",
  "Verification Pending",
  "Verified",
  "Agent Assigned",
  "Contacted",
  "Visit Scheduled",
  "Visit Completed",
  "Negotiation",
  "Confirmed",
  "Agreement Pending",
  "Handover Pending",
  "Closed",
  "Cancelled",
  "On Hold",
] as const;

export type WorkflowStatus = (typeof WORKFLOW_STATUSES)[number];

export const FIELD_AGENT_ALLOWED_STATUSES: WorkflowStatus[] = [
  "Contacted",
  "Visit Scheduled",
  "Visit Completed",
  "Negotiation",
];

export const TERMINAL_STATUSES: WorkflowStatus[] = ["Closed", "Cancelled"];

const ALLOWED_TRANSITIONS: Record<WorkflowStatus, WorkflowStatus[]> = {
  New: ["Verification Pending", "Verified", "On Hold", "Cancelled"],
  "Verification Pending": ["Verified", "On Hold", "Cancelled"],
  Verified: ["Agent Assigned", "On Hold", "Cancelled"],
  "Agent Assigned": ["Contacted", "Visit Scheduled", "On Hold", "Cancelled"],
  Contacted: ["Visit Scheduled", "Negotiation", "On Hold", "Cancelled"],
  "Visit Scheduled": ["Visit Completed", "Contacted", "On Hold", "Cancelled"],
  "Visit Completed": ["Negotiation", "Confirmed", "On Hold", "Cancelled"],
  Negotiation: ["Confirmed", "Agreement Pending", "On Hold", "Cancelled"],
  Confirmed: ["Agreement Pending", "Handover Pending", "On Hold", "Cancelled"],
  "Agreement Pending": ["Handover Pending", "Closed", "On Hold", "Cancelled"],
  "Handover Pending": ["Closed", "On Hold", "Cancelled"],
  Closed: [],
  Cancelled: [],
  "On Hold": [
    "Verification Pending",
    "Verified",
    "Agent Assigned",
    "Contacted",
    "Visit Scheduled",
    "Negotiation",
    "Confirmed",
    "Agreement Pending",
    "Handover Pending",
    "Cancelled",
  ],
};

export function canTransitionWorkflowStatus(
  from: WorkflowStatus,
  to: WorkflowStatus
): boolean {
  if (from === to) return true;
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function generateUniqueEnquiryCode(prefix = "ENQ"): string {
  const ts = Date.now().toString().slice(-5);
  const rand = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${ts}${rand}`;
}

export function generateUniqueDealCode(prefix = "DEAL"): string {
  const ts = Date.now().toString().slice(-5);
  const rand = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${ts}${rand}`;
}
