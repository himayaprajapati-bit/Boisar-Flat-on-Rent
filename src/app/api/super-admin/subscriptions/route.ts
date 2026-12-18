import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";
import { getLocalDb, persistLocalDb } from "@/lib/local-db/store";

const subscriptionActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("update_plan"),
    planId: z.string().min(1),
    name: z.string().min(2).optional(),
    priceInr: z.number().nonnegative().optional(),
    gstPercentage: z.number().min(0).max(50).optional(),
    durationMonths: z.number().int().positive().optional(),
    maxActiveListings: z.number().int().nonnegative().optional(),
    maxMonthlyAds: z.number().int().nonnegative().optional(),
    maxTeamMembers: z.number().int().positive().optional(),
    featuredEligible: z.boolean().optional(),
    isActive: z.boolean().optional(),
    benefits: z.array(z.string()).optional(),
  }),
  z.object({
    action: z.literal("create_plan"),
    code: z.string().min(2).max(24),
    name: z.string().min(2).max(60),
    billingLabel: z.string().min(2).max(40),
    durationMonths: z.number().int().positive(),
    priceInr: z.number().nonnegative(),
    gstPercentage: z.number().min(0).max(50),
    maxActiveListings: z.number().int().nonnegative(),
    maxMonthlyAds: z.number().int().nonnegative(),
    maxTeamMembers: z.number().int().positive().default(1),
    featuredEligible: z.boolean().default(false),
    benefits: z.array(z.string()).default([]),
  }),
  z.object({
    action: z.literal("assign_subscription"),
    userId: z.string().min(1),
    planId: z.string().min(1),
    status: z.enum(["active", "trial", "complimentary"]),
    paymentMode: z.enum(["online", "offline_manual", "complimentary"]).default("offline_manual"),
    discountInr: z.number().nonnegative().default(0),
    customMonths: z.number().int().positive().optional(),
  }),
  z.object({
    action: z.literal("manage_subscription"),
    subscriptionId: z.string().min(1),
    operation: z.enum(["extend_30d", "suspend", "activate", "expire"]),
  }),
]);

export async function GET() {
  const auth = await requireStaffRolesApi(["super_admin", "regional_admin", "admin"]);
  if (auth.error || !auth.user) return auth.error!;

  const db = getLocalDb();
  return NextResponse.json({
    plans: db.subscription_plans,
    subscriptions: db.user_subscriptions,
    payments: db.subscription_payments,
  });
}

export async function POST(request: Request) {
  const auth = await requireStaffRolesApi(["super_admin"]);
  if (auth.error || !auth.user) return auth.error!;

  try {
    const body = subscriptionActionSchema.parse(await request.json());
    const db = getLocalDb();
    const now = new Date().toISOString();

    if (body.action === "update_plan") {
      const plan = db.subscription_plans.find((p) => String(p.id) === body.planId);
      if (!plan) {
        return NextResponse.json({ error: "Subscription plan not found." }, { status: 404 });
      }
      if (body.name !== undefined) plan.name = body.name;
      if (body.priceInr !== undefined) plan.price_inr = body.priceInr;
      if (body.gstPercentage !== undefined) plan.gst_percentage = body.gstPercentage;
      if (body.durationMonths !== undefined) plan.duration_months = body.durationMonths;
      if (body.maxActiveListings !== undefined) plan.max_active_listings = body.maxActiveListings;
      if (body.maxMonthlyAds !== undefined) plan.max_monthly_ads = body.maxMonthlyAds;
      if (body.maxTeamMembers !== undefined) plan.max_team_members = body.maxTeamMembers;
      if (body.featuredEligible !== undefined) plan.featured_eligible = body.featuredEligible;
      if (body.isActive !== undefined) plan.is_active = body.isActive;
      if (body.benefits !== undefined) plan.benefits = body.benefits;
      plan.updated_at = now;
    } else if (body.action === "create_plan") {
      db.subscription_plans.push({
        id: crypto.randomUUID(),
        code: body.code.toUpperCase(),
        name: body.name,
        billing_label: body.billingLabel,
        duration_months: body.durationMonths,
        price_inr: body.priceInr,
        gst_percentage: body.gstPercentage,
        max_active_listings: body.maxActiveListings,
        max_monthly_ads: body.maxMonthlyAds,
        max_team_members: body.maxTeamMembers,
        featured_eligible: body.featuredEligible,
        is_active: true,
        is_recommended: false,
        benefits: body.benefits,
        created_at: now,
        updated_at: now,
      });
    } else if (body.action === "assign_subscription") {
      const user = db.profiles.find((u) => String(u.id) === body.userId);
      const plan = db.subscription_plans.find((p) => String(p.id) === body.planId);
      if (!user || !plan) {
        return NextResponse.json({ error: "User or plan not found." }, { status: 404 });
      }
      const roleRow = db.user_roles.find((r) => String(r.user_id) === body.userId);
      if (roleRow && roleRow.role !== "broker") {
        return NextResponse.json(
          { error: "Paid subscription plans apply strictly to Agents / Brokers." },
          { status: 400 }
        );
      }

      const months = body.customMonths || Number(plan.duration_months || 1);
      const endDate = new Date(Date.now() + months * 30 * 86400_000).toISOString();
      const basePrice = body.status === "complimentary" || body.status === "trial" ? 0 : Number(plan.price_inr || 0);
      const netBase = Math.max(0, basePrice - body.discountInr);
      const gstAmount = Math.round((netBase * Number(plan.gst_percentage || 0)) / 100);
      const totalPaid = netBase + gstAmount;
      const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const subId = crypto.randomUUID();

      db.user_subscriptions.unshift({
        id: subId,
        user_id: user.id,
        user_name: user.full_name,
        user_email: user.email,
        plan_id: plan.id,
        plan_name: plan.name,
        status: body.status,
        start_date: now,
        end_date: endDate,
        amount_paid_inr: totalPaid,
        gst_amount_inr: gstAmount,
        discount_applied_inr: body.discountInr,
        payment_mode: body.paymentMode,
        invoice_number: invoiceNumber,
        created_at: now,
        updated_at: now,
      });

      db.subscription_payments.unshift({
        id: crypto.randomUUID(),
        user_subscription_id: subId,
        user_id: user.id,
        user_name: user.full_name,
        plan_name: plan.name,
        invoice_number: invoiceNumber,
        amount_inr: totalPaid,
        gst_amount_inr: gstAmount,
        discount_inr: body.discountInr,
        payment_mode: body.paymentMode,
        verified_by: auth.user.id,
        paid_at: now,
      });
    } else if (body.action === "manage_subscription") {
      const sub = db.user_subscriptions.find((s) => String(s.id) === body.subscriptionId);
      if (!sub) {
        return NextResponse.json({ error: "Subscription record not found." }, { status: 404 });
      }
      if (body.operation === "extend_30d") {
        const base = Math.max(Date.now(), new Date(String(sub.end_date)).getTime());
        sub.end_date = new Date(base + 30 * 86400_000).toISOString();
        if (sub.status === "expired") sub.status = "active";
      } else if (body.operation === "suspend") {
        sub.status = "suspended";
      } else if (body.operation === "activate") {
        sub.status = "active";
      } else if (body.operation === "expire") {
        sub.status = "expired";
      }
      sub.updated_at = now;
    }

    db.audit_logs.unshift({
      id: crypto.randomUUID(),
      actor_user_id: auth.user.id,
      actor_role: auth.role,
      action: `subscription_${body.action}`,
      resource_type: "subscriptions",
      resource_id: "crm",
      metadata: body,
      created_at: now,
    });
    persistLocalDb();

    return NextResponse.json({
      plans: db.subscription_plans,
      subscriptions: db.user_subscriptions,
      payments: db.subscription_payments,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || "Invalid subscription request." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Subscription update failed." },
      { status: 500 }
    );
  }
}
