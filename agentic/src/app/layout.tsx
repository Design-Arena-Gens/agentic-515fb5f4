import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Competitor Ads Intelligence Agent",
  description:
    "Discover competitor Facebook ads, analyze keywords, and spin up new creative variants instantly.",
  openGraph: {
    title: "Competitor Ads Intelligence Agent",
    description:
      "Scan the Facebook Ads Library, benchmark your rivals, and generate fresh angles inspired by their top ads.",
    url: "https://agentic-515fb5f4.vercel.app",
    siteName: "Competitor Ads Intelligence Agent",
  },
  twitter: {
    card: "summary_large_image",
    title: "Competitor Ads Intelligence Agent",
    description:
      "Audit Facebook competitor ads and create high-converting remixes in minutes.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
