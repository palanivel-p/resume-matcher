import { AUTHOR } from "@/lib/site";

/** Links to other sites open in a new tab, because leaving the page would lose the report. */
export function SiteFooter() {
  return (
    <footer className="border-t border-line print:hidden">
      <div className="shell py-6 text-sm text-soft">
        <p>
          Built by{" "}
          <a href={AUTHOR.url} target="_blank" className="link inline-block py-1.5">
            {AUTHOR.name}
          </a>
        </p>
      </div>
    </footer>
  );
}
