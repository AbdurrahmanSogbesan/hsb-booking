import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import Link from "next/link";
import AppProviders from "./AppProviders";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "HSB Booking",
    template: "%s | HSB Booking",
  },
  description: "Browse beauty services and book an appointment.",
};

export const viewport: Viewport = {
  themeColor: "#7a1f3d",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NG" className={`${schibsted.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only rounded-control bg-wine px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          Skip to content
        </a>
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex h-16 w-full max-w-page items-center justify-between px-4 sm:px-6">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-control text-lg font-semibold tracking-tight"
            >
              <span
                aria-hidden
                className="grid size-8 place-items-center rounded-[0.6rem] bg-wine text-sm font-bold text-blush"
              >
                H
              </span>
              HSB Booking
            </Link>
            <nav aria-label="Main">
              <Link
                href="/"
                className="rounded-control px-3 py-2 text-sm font-medium text-ink-muted hover:bg-blush hover:text-ink"
              >
                Services
              </Link>
            </nav>
          </div>
        </header>
        <main id="main" className="flex flex-1 flex-col">
          <AppProviders>{children}</AppProviders>
        </main>
      </body>
    </html>
  );
}
