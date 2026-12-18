export type LeadStage =
  | "New Enquiry"
  | "Contacted"
  | "Interested"
  | "Property Visit Scheduled"
  | "Negotiation"
  | "Agreement in Process"
  | "Successfully Rented"
  | "Closed / Lost";

export const LEAD_STAGES: LeadStage[] = [
  "New Enquiry",
  "Contacted",
  "Interested",
  "Property Visit Scheduled",
  "Negotiation",
  "Agreement in Process",
  "Successfully Rented",
  "Closed / Lost",
];

export type AdRecurrenceType =
  | "one_time"
  | "fortnightly"
  | "monthly"
  | "quarterly"
  | "half_yearly"
  | "yearly"
  | "custom";

export type AdPriority = "normal" | "high" | "premium";

export type AdApprovalStatus = "pending" | "approved" | "rejected";

export type AdComputedStatus =
  | "draft"
  | "pending"
  | "approved"
  | "scheduled"
  | "live"
  | "held"
  | "rejected"
  | "expired";

export interface SubscriptionPlanItem {
  id: string;
  code: string;
  name: string;
  billingLabel: string;
  durationMonths: number;
  priceInr: number;
  gstPercentage: number;
  maxActiveListings: number;
  maxMonthlyAds: number;
  maxTeamMembers: number;
  featuredEligible: boolean;
  isActive: boolean;
  isRecommended: boolean;
  benefits: string[];
}

export interface UserSubscriptionItem {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  planId: string;
  planName: string;
  status: "active" | "trial" | "complimentary" | "expired" | "suspended";
  startDate: string;
  endDate: string;
  amountPaidInr: number;
  gstAmountInr: number;
  discountAppliedInr: number;
  paymentMode: "online" | "offline_manual" | "complimentary";
  invoiceNumber: string;
}

export interface CrmLeadItem {
  id: string;
  leadCode: string;
  leadName: string;
  mobileMasked: string;
  email: string;
  regionSlug: string;
  propertyTitle: string;
  stage: LeadStage;
  assignedAgentName: string;
  followUpAt: string | null;
  lostReason: string | null;
  notes: string;
  updatedAt: string;
}

export interface RegionalAdminAssignmentItem {
  id: string;
  userId: string;
  adminName: string;
  adminEmail: string;
  regionSlugs: string[];
  userLimit: number;
  canApproveAds: boolean;
  canApproveListings: boolean;
  isActive: boolean;
}

export type PermissionAction =
  | "view"
  | "create"
  | "edit"
  | "delete"
  | "approve"
  | "reject"
  | "publish"
  | "suspend"
  | "export"
  | "manage";

export interface RolePermissionEntry {
  id: string;
  role: string;
  module: string;
  actions: Record<PermissionAction, boolean>;
}

export interface PlatformGovernanceConfig {
  maintenanceMode: boolean;
  registrationOpen: boolean;
  emergencyStopAds: boolean;
  allowRegionalAdApproval: boolean;
  defaultMaxAgentActiveAds: number;
  defaultMaxCampaignMb: number;
  gstPercentage: number;
  gracePeriodDays: number;
  siteAnnouncementBanner: string;
  heroSubheadingNote: string;
  backupLastExportedAt: string | null;
}

export const PERMISSION_MODULES = [
  "users",
  "properties",
  "advertisements",
  "subscriptions",
  "regional_data",
  "financial_reports",
  "roles",
  "system_settings",
  "audit_logs",
] as const;

export const PERMISSION_ACTIONS: PermissionAction[] = [
  "view",
  "create",
  "edit",
  "delete",
  "approve",
  "reject",
  "publish",
  "suspend",
  "export",
  "manage",
];
