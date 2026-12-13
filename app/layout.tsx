import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistMono } from "geist/font/mono";
import { PropsWithChildren } from "react";
import { Toaster } from "@/components/ui/toast-stack";
import { getURL } from "@/utils/helpers";
import "./globals.css";

const suisse = localFont({
  src: [
    {
      path: "../public/fonts/SuisseIntl/400.woff2",
      weight: "400",
    },
    {
      path: "../public/fonts/SuisseIntl/450.woff2",
      weight: "450",
    },
    {
      path: "../public/fonts/SuisseIntl/500.woff2",
      weight: "500",
    },
    {
      path: "../public/fonts/SuisseIntl/600.woff2",
      weight: "600",
    },
    {
      path: "../public/fonts/SuisseIntl/700.woff2",
      weight: "700",
    },
  ],
  variable: "--font-suisse",
  display: "swap",
});

const meta = {
  title: "Claude Skill Generator",
  description: "Generate ready-to-use Claude Code skills from any documentation URL.",
  cardImage: "/og.png",
  robots: "follow, index",
  favicon: "/favicon.png",
  url: getURL(),
};

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: meta.title,
    description: meta.description,
    referrer: "origin-when-cross-origin",
    keywords: ["Claude Code", "Skills", "AI", "Documentation", "Generator", "TUFFUI"],
    robots: meta.robots,
    icons: {
      icon: meta.favicon,
      apple: "/favicon.ico",
    },
    metadataBase: new URL(meta.url),
    openGraph: {
      url: meta.url,
      title: meta.title,
      description: meta.description,
      images: [meta.cardImage],
      type: "website",
      siteName: meta.title,
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
      images: [meta.cardImage],
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="en" className={`${GeistMono.variable} ${suisse.variable}`}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <main className="min-h-dvh">{children}</main>
        <Toaster />
      </body>
    </html>
  );
}
