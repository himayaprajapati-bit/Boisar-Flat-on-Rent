import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Enforces the platform privacy rule for public phone masking:
 * first 3 digits, five 'X' characters, last 2 digits (e.g., 987XXXXX12).
 */
export function maskPhoneNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  const tenDigits = digits.length >= 10 ? digits.slice(-10) : digits.padEnd(10, "0");
  return `${tenDigits.slice(0, 3)}XXXXX${tenDigits.slice(-2)}`;
}

export function formatDateIN(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function generateDemoRef(prefix: string): string {
  const suffix = Math.floor(10000 + Math.random() * 90000);
  return `${prefix}-${suffix}`;
}
