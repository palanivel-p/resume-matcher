import { AUTHOR, REPO_URL } from "@/lib/site";

/** Links to other sites open in a new tab, because leaving the page would lose the report. */
export function SiteFooter() {
  return (
    <footer className="border-t border-line print:hidden">
      <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-6 text-sm text-soft">
        <p>
          Built by{" "}
          <a href={AUTHOR.url} target="_blank" className="link inline-block py-1.5">
            {AUTHOR.name}
          </a>
        </p>
        <a href={REPO_URL} target="_blank" className="link py-1.5">
          Source code on GitHub
        </a>
      </div>
    </footer>
  );
}
