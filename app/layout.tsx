import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/bricolage-grotesque/wght.css";
import "@fontsource-variable/instrument-sans/wght.css";
import { siteUrl } from "@/lib/server/reports";
import "./globals.css";

const description =
  "Describe your LLM workload and see which cheaper models, caching and batch pricing would cut your API bill. Free, no login.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "TokenTrim: cut your LLM bill without guessing", template: "%s | TokenTrim" },
  description,
  openGraph: { siteName: "TokenTrim", type: "website", description },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="font-display text-xl font-bold tracking-tight">
            TokenTrim
          </Link>
          <span className="text-sm text-muted">Free tool by Meterline</span>
        </header>
        {children}
        <footer className="mx-auto max-w-5xl px-4 py-10 text-sm text-muted sm:px-6">
          Meterline is a fictional company. TokenTrim was built for a hiring assignment; prices and benchmark scores are real.
        </footer>
      </body>
    </html>
  );
}
