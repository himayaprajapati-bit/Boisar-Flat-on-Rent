"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { generateDemoRef } from "@/lib/utils";

const contactSchema = z.object({
  name: z.string().min(2, "Please enter your full name"),
  email: z.string().email("Please enter a valid email address"),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  city: z.string().min(2, "Please select or enter a city"),
  topic: z.enum([
    "Tenant Support",
    "Owner Listing Help",
    "Broker Onboarding",
    "Operations / Feedback",
  ]),
  message: z.string().min(10, "Please share at least 10 characters"),
});

type ContactValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [ticketId, setTicketId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      topic: "Tenant Support",
      city: "Boisar / Palghar",
    },
  });

  async function onSubmit() {
    await new Promise((r) => setTimeout(r, 350));
    setTicketId(generateDemoRef("FOR-SUP"));
    reset();
  }

  return (
    <div>
      <PageHeader
        eyebrow="Operations & Support"
        title="Contact Us"
        subtitle="Reach our regional rental operations team for property listing help, tenant guidance, or partner enquiries."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}
      />

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <div className="card-surface p-6 space-y-5">
              <h2 className="text-xl font-bold text-[#10243E]">
                Regional Support Channels
              </h2>
              <p className="text-sm text-[#5B6B82] leading-relaxed">
                Our operations team assists owners, tenants, and authorized brokers
                across Haryana, Maharashtra, Goa, and Gujarat.
              </p>

              <div className="space-y-4 pt-2 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#10243E]">Email Desk</div>
                    <div className="text-[#5B6B82]">support@flatonrent.demo</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#10243E]">
                      Operations Helpline (Masked Demo)
                    </div>
                    <div className="text-[#5B6B82]">+91 982XXXXX00</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#10243E]">
                      Service Coverage
                    </div>
                    <div className="text-[#5B6B82]">
                      Boisar &amp; Palghar · Mumbai · Faridabad · North &amp; South
                      Goa · Surat
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#16A36A] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#10243E]">Hours</div>
                    <div className="text-[#5B6B82]">
                      Monday – Sunday, 9:30 AM to 7:30 PM IST
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="card-surface p-6 sm:p-8">
              {ticketId ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2 text-[#16A36A] font-bold text-lg">
                    <CheckCircle2 className="w-6 h-6" />
                    <span>Message Received (Phase 1 Preview)</span>
                  </div>
                  <p className="text-sm text-[#10243E]">
                    Support Reference: <strong className="font-mono">{ticketId}</strong>.
                    In Phase 2+, enquiries route directly into the Operations Admin
                    queue with notification alerts.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTicketId(null)}
                    className="text-sm font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    Send another enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <h2 className="text-xl font-bold text-[#10243E]">
                    Send a Message to Our Team
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#10243E] mb-1">
                        Full Name
                      </label>
                      <input
                        {...register("name")}
                        placeholder="Your full name"
                        className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
                      />
                      {errors.name && (
                        <p className="text-xs text-red-600 mt-1">
                          {errors.name.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#10243E] mb-1">
                        Mobile Number
                      </label>
                      <input
                        {...register("phone")}
                        placeholder="10-digit mobile"
                        className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
                      />
                      {errors.phone && (
                        <p className="text-xs text-red-600 mt-1">
                          {errors.phone.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#10243E] mb-1">
                        Email Address
                      </label>
                      <input
                        {...register("email")}
                        type="email"
                        placeholder="you@example.com"
                        className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
                      />
                      {errors.email && (
                        <p className="text-xs text-red-600 mt-1">
                          {errors.email.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#10243E] mb-1">
                        City / Region
                      </label>
                      <select
                        {...register("city")}
                        className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
                      >
                        <option value="Boisar / Palghar">Boisar / Palghar</option>
                        <option value="Mumbai">Mumbai</option>
                        <option value="Faridabad">Faridabad</option>
                        <option value="North Goa">North Goa</option>
                        <option value="South Goa">South Goa</option>
                        <option value="Surat">Surat</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#10243E] mb-1">
                      Topic
                    </label>
                    <select
                      {...register("topic")}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
                    >
                      <option value="Tenant Support">Tenant Support</option>
                      <option value="Owner Listing Help">Owner Listing Help</option>
                      <option value="Broker Onboarding">Broker Onboarding</option>
                      <option value="Operations / Feedback">
                        Operations / Feedback
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#10243E] mb-1">
                      Message
                    </label>
                    <textarea
                      {...register("message")}
                      rows={4}
                      placeholder="Tell us how we can assist..."
                      className="w-full p-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none resize-none"
                    />
                    {errors.message && (
                      <p className="text-xs text-red-600 mt-1">
                        {errors.message.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 px-6 h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? "Sending..." : "Submit Enquiry"}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
