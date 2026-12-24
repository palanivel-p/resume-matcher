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

// Link previews need absolute URLs. Change this if you deploy your own copy.
const SITE_URL = "https://palanivel-resume-matcher.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Resume Matcher: free, private résumé vs job match",
  description:
    "Score how well your résumé matches a job post, see missing skills, and rewrite bullets with AI. Runs in your browser for free.",
  // The preview title and description come from the two fields above, the picture from opengraph-image.tsx.
  openGraph: { type: "website", siteName: "Resume Matcher", url: "/" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
