import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  align?: "left" | "center";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  actionLabel,
  actionHref,
  align = "left",
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div
      className={
        centered
          ? "text-center max-w-2xl mx-auto mb-10"
          : "flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10"
      }
    >
      <div className={centered ? "space-y-2.5" : "max-w-2xl space-y-2"}>
        {eyebrow && (
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            {eyebrow}
          </span>
        )}
        <h2 className="text-2xl sm:text-3xl font-bold text-[#10243E]">{title}</h2>
        {description && (
          <p className="text-sm sm:text-base text-[#5B6B82] leading-relaxed">{description}</p>
        )}
      </div>

      {actionLabel && actionHref && !centered && (
        <Link
          href={actionHref}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition-colors shrink-0 group"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
