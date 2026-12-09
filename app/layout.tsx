import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: {
    default: "Heat Pump Cost After Rebates — US Calculator",
    template: "%s — Heat Pump Cost After Rebates",
  },
  description:
    "Estimate what a heat pump really costs after state and utility rebates. Five states covered. Every number has a source and a date checked.",
  openGraph: {
    type: "website",
    siteName: "Heat Pump Cost",
    title: "Heat Pump Cost After Rebates",
    description:
      "Enter a ZIP code to estimate a heat pump installation cost after state and utility rebates. Every number sourced and dated.",
  },
  twitter: {
    card: "summary",
    title: "Heat Pump Cost After Rebates",
    description:
      "Estimate a heat pump cost after rebates. Five states, every number sourced.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f6b45",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="mx-auto w-full max-w-5xl px-4 pb-16 pt-6 sm:px-6">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
