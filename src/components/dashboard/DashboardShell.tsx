import Link from "next/link";
import { LogOut, ShieldCheck, Building2, ChevronRight } from "lucide-react";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { AuthenticatedContext } from "@/lib/auth/session";

export interface DashboardModuleCard {
  title: string;
  description: string;
  phase: string;
}

export function DashboardShell({
  context,
  heading,
  subheading,
  modules,
  restrictions,
}: {
  context: AuthenticatedContext;
  heading: string;
  subheading: string;
  modules: DashboardModuleCard[];
  restrictions?: string[];
}) {
  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F7F9FC] py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Role Header */}
        <div className="card-surface p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10243E] text-[#D6A84F] text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                {ROLE_LABELS[context.role]}
              </span>
              <span className="text-xs text-[#5B6B82] font-mono">{context.email}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#10243E]">{heading}</h1>
            <p className="text-sm text-[#5B6B82] max-w-2xl">{subheading}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/properties"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DCE5F2] bg-white text-xs sm:text-sm font-semibold text-[#10243E] hover:border-[#2563EB]"
            >
              <Building2 className="w-4 h-4 text-[#2563EB]" />
              <span>Public Marketplace</span>
            </Link>
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#10243E] hover:bg-[#1A3356] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </div>

        {/* Phase 2 Authenticated Banner */}
        <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm text-[#10243E]">
          <ShieldCheck className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
          <div>
            <strong>Role-Protected Session Active (Phase 2):</strong> Welcome,{" "}
            <strong>{context.fullName}</strong>. Server middleware and RLS verification
            for <strong>{ROLE_LABELS[context.role]}</strong> are active. The module
            workspaces below will populate with live interactive CRUD forms across Phases
            3–8.
          </div>
        </div>

        {/* Role Modules Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {modules.map((mod) => (
            <div
              key={mod.title}
              className="card-surface p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#10243E]">{mod.title}</h2>
                  <span className="px-2 py-0.5 rounded-md bg-[#F7F9FC] border border-[#E6ECF5] text-[11px] font-semibold text-[#2563EB]">
                    {mod.phase}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#5B6B82] leading-relaxed">
                  {mod.description}
                </p>
              </div>
              <div className="pt-2 border-t border-[#EDF2F7] flex items-center justify-between text-xs text-[#5B6B82]">
                <span>Server-Authorized Module</span>
                <ChevronRight className="w-4 h-4 text-[#2563EB]" />
              </div>
            </div>
          ))}
        </div>

        {restrictions && restrictions.length > 0 && (
          <div className="card-surface p-6 border-l-4 border-l-[#D6A84F] space-y-2">
            <h3 className="text-sm font-bold text-[#10243E]">
              Least-Privilege Access Boundaries
            </h3>
            <ul className="list-disc pl-5 text-xs sm:text-sm text-[#5B6B82] space-y-1">
              {restrictions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
