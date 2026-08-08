import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = "https://7x0.site";
const siteTitle = "7x0";
const siteDescription =
  "The ultimate learning tool for FiveM PC checkers. Master detection of HX, Susano, Pure Bypass, Vanity, TZ/TZX, Keyser, RedEngine, color bots, trigger bots, and bypasses.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: "7x0 | %s",
  },
  description: siteDescription,
  keywords: [
    "FiveM",
    "FiveM PC checker",
    "FiveM cheat detection",
    "HX FiveM",
    "Susano FiveM",
    "Pure Bypass",
    "Vanity FiveM",
    "TZ TZX",
    "Keyser FiveM",
    "RedEngine FiveM",
    "color bot FiveM",
    "trigger bot FiveM",
    "FiveM bypass detection",
  ],
  authors: [{ name: "7x0", url: siteUrl }],
  creator: "7x0",
  publisher: "7x0",
  alternates: {
    canonical: siteUrl,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "7x0",
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "7x0",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "dark",
        "antialiased",
        geistMono.variable,
        "font-sans",
        inter.variable,
      )}
    >
      <body className="min-h-screen bg-black text-white">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
