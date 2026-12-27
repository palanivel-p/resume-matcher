import type { CoverageStatus, MatchResult, RequirementResult } from "@/lib/match";

interface Group {
  status: CoverageStatus;
  title: string;
  help: string;
  color: string;
}

/** The ones that need work come first. */
const GROUPS: Group[] = [
  {
    status: "gap",
    title: "Missing",
    help: "Nothing on your résumé clearly shows these. If you have the experience, add a line about it.",
    color: "bg-miss-bar",
  },
  {
    status: "partial",
    title: "Partly shown",
    help: "One of your lines comes close. Say it in the job's own words to make it clear.",
    color: "bg-part-bar",
  },
  {
    status: "strong",
    title: "Clearly shown",
    help: "Your résumé already covers these. Leave those lines as they are.",
    color: "bg-good-bar",
  },
];

function Requirement({ item }: { item: RequirementResult }) {
  return (
    <li className="grid gap-x-8 gap-y-1.5 border-t border-line py-3 lg:grid-cols-2 print:grid-cols-2">
      <p className="wrap-anywhere">{item.requirement}</p>
      {item.status !== "gap" && item.evidence && (
        <p className="border-l-3 border-line pl-3 wrap-anywhere text-soft">
          <span className="block text-xs text-faint lg:sr-only print:hidden">On your résumé</span>
          <span className="font-serif">{item.evidence}</span>
        </p>
      )}
    </li>
  );
}

export function RequirementsPanel({ result }: { result: MatchResult }) {
  return (
    <section aria-labelledby="requirements-heading" className="card">
      <h2 id="requirements-heading" className="text-xl font-bold">
        Requirement by requirement
      </h2>
      <p className="mt-1 text-sm text-soft">
        We compare each line of the job post with your résumé, by meaning. A small AI does this, so it can be wrong about a line.
      </p>
      {GROUPS.map(({ status, title, help, color }) => {
        const items = result.requirements.filter((r) => r.status === status);
        if (items.length === 0) return null;
        return (
          <div key={status} className="mt-7">
            <h3 className="flex items-center gap-2.5 text-lg font-bold">
              <span aria-hidden="true" className={`size-3 rounded-full ${color}`} />
              {title} ({items.length})
            </h3>
            <p className="mt-0.5 mb-3 text-sm text-soft">{help}</p>
            {status !== "gap" && (
              <div
                aria-hidden="true"
                className="hidden grid-cols-2 gap-x-8 pb-1.5 text-xs font-semibold text-faint lg:grid print:grid"
              >
                <span>The job asks for</span>
                <span className="pl-4">On your résumé</span>
              </div>
            )}
            <ul className="text-sm sm:text-base print:text-sm">
              {items.map((item) => (
                <Requirement key={item.requirement} item={item} />
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
