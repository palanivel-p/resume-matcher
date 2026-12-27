import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found | Resume Matcher" };

export default function NotFound() {
  return (
    <main className="shell flex-1 py-20 sm:py-28">
      <h1 className="text-4xl font-extrabold tracking-tight">This page doesn&apos;t exist</h1>
      <p className="mt-3 max-w-xl text-lg text-soft">The address may have a typo, or the page is gone. The résumé check is on the start page.</p>
      <Link href="/" className="btn-primary mt-7">
        Go to the start page
      </Link>
    </main>
  );
}
