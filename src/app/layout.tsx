import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import AppProviders from "./AppProviders";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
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
  themeColor: "#6b1e4a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NG" className={`${geist.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only rounded-control bg-wine px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          Skip to content
        </a>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
