import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk, Source_Serif_4 } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { VisitCount } from "@/components/VisitCount";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

// Only for the words of a résumé, which come later than the first screen.
const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Resume Matcher: how well does your résumé match the job?",
  description:
    "Add your résumé and a job post. You get a score, the skills you're missing, and what to change first. Free, no sign-up, and checked on your own device.",
  // The preview title and description come from the two fields above, the picture from opengraph-image.tsx.
  openGraph: { type: "website", siteName: "Resume Matcher", url: "/" },
  twitter: { card: "summary_large_image" },
};

/** Phones colour the bar around the page like its dark top. */
export const viewport: Viewport = { themeColor: "#1a2660" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${schibsted.variable} ${sourceSerif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        {children}
        <SiteFooter />
        {/* Only on the live site: test runs and previews don't count. */}
        {process.env.VERCEL_ENV === "production" && <VisitCount />}
      </body>
    </html>
  );
}
