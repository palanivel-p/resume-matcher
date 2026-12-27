"use client";

import Link from "next/link";
import { goToStartPage } from "@/lib/report-step";
import { REPO_URL } from "@/lib/site";
import { Logo } from "./Logo";

const LINK = "rounded-lg px-2.5 py-2 text-sm font-semibold text-on-band-soft transition-colors hover:text-on-band sm:px-3";

export function SiteHeader() {
  return (
    <header className="bg-band text-on-band print:hidden">
      <div className="shell flex min-h-16 items-center justify-between gap-3">
        <Link href="/" onNavigate={goToStartPage} className="flex items-center gap-2.5 rounded-lg text-lg font-bold whitespace-nowrap">
          <Logo /> Resume Matcher
        </Link>
        <nav aria-label="Site" className="-mr-2.5 flex sm:-mr-3">
          <Link href="/#questions" className={LINK}>
            Questions
          </Link>
          {/* On small phones there's only room for one link. The footer has this one too. */}
          <a href={REPO_URL} target="_blank" className={`${LINK} hidden sm:block`}>
            GitHub
          </a>
        </nav>
      </div>
    </header>
  );
}
