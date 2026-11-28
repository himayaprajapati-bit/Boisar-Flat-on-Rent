import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "Flat on Rent — Find Your Space. Rent with Confidence.",
    template: "%s | Flat on Rent",
  },
  description:
    "India's verified residential and commercial rental property marketplace across Boisar, Palghar, Mumbai, Faridabad, Goa, and Surat. Transparent terms, guided site visits, and privacy-first listings.",
  keywords: [
    "Flat on Rent",
    "Rental flats in Boisar",
    "Palghar flats for rent",
    "Mumbai apartments for rent",
    "Faridabad rental homes",
    "Goa villas for rent",
    "Surat flats for rent",
    "Commercial spaces for rent India",
  ],
  openGraph: {
    title: "Flat on Rent — Find Your Space. Rent with Confidence.",
    description:
      "Verified rental homes and commercial spaces across Haryana, Maharashtra, Goa, and Gujarat.",
    type: "website",
    locale: "en_IN",
    siteName: "Flat on Rent",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#10243E]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
