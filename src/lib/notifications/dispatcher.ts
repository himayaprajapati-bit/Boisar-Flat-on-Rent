import type { LocalDbClient } from "@/lib/local-db/server";

export type NotificationEventType =
  | "signup"
  | "email_verification"
  | "property_submitted"
  | "property_approved"
  | "property_rejected"
  | "new_enquiry"
  | "agent_assigned"
  | "visit_scheduled"
  | "visit_rescheduled"
  | "deal_updated"
  | "brokerage_receipt"
  | "agreement_status"
  | "complaint_updated";

export function getNotificationProviderStatus() {
  return {
    emailConfigured: Boolean(process.env.EMAIL_PROVIDER && process.env.EMAIL_API_KEY),
    smsConfigured: Boolean(process.env.SMS_PROVIDER && process.env.SMS_API_KEY),
  };
}

/**
 * Sends in-app notification immediately and records honest delivery status
 * for email/SMS channels without pretending external messages were sent when
 * provider credentials are missing.
 */
export async function dispatchNotification(
  supabase: LocalDbClient,
  params: {
    userId: string;
    eventType: NotificationEventType;
    title: string;
    body: string;
    sendEmail?: boolean;
    sendSms?: boolean;
    metadata?: Record<string, unknown>;
  }
) {
  const providers = getNotificationProviderStatus();
  const records: {
    user_id: string;
    channel: "in_app" | "email" | "sms";
    event_type: string;
    title: string;
    body: string;
    delivery_status: string;
    metadata: Record<string, unknown>;
  }[] = [
    {
      user_id: params.userId,
      channel: "in_app",
      event_type: params.eventType,
      title: params.title,
      body: params.body,
      delivery_status: "delivered",
      metadata: params.metadata || {},
    },
  ];

  if (params.sendEmail) {
    records.push({
      user_id: params.userId,
      channel: "email",
      event_type: params.eventType,
      title: params.title,
      body: params.body,
      delivery_status: providers.emailConfigured
        ? "queued"
        : "provider_not_configured",
      metadata: {
        ...(params.metadata || {}),
        provider: process.env.EMAIL_PROVIDER || null,
      },
    });
  }

  if (params.sendSms) {
    records.push({
      user_id: params.userId,
      channel: "sms",
      event_type: params.eventType,
      title: params.title,
      body: params.body,
      delivery_status: providers.smsConfigured
        ? "queued"
        : "provider_not_configured",
      metadata: {
        ...(params.metadata || {}),
        provider: process.env.SMS_PROVIDER || null,
      },
    });
  }

  await supabase.from("notifications").insert(records);
  return {
    inAppDelivered: true,
    emailStatus: params.sendEmail
      ? providers.emailConfigured
        ? "queued"
        : "provider_not_configured"
      : "skipped",
    smsStatus: params.sendSms
      ? providers.smsConfigured
        ? "queued"
        : "provider_not_configured"
      : "skipped",
  };
}
