import type { ReactNode } from "react";
import { Icon } from "./Icon";
import { ScoreRing } from "./ScoreRing";
import { StatusPill } from "./StatusPill";

const CHIP = "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-medium";

/** A small piece of a report with a sentence about it. The piece is only a picture, so screen readers skip it. */
function Piece({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <li className="card flex flex-col">
      <div aria-hidden="true" className="flex items-center justify-center md:h-36">
        {children}
      </div>
      <h3 className="mt-5 text-lg font-bold">{title}</h3>
      <p className="mt-1 text-soft">{text}</p>
    </li>
  );
}

/** What someone gets out of it, for the start page. */
export function Preview() {
  return (
    <section aria-labelledby="preview-heading" className="shell mt-16 sm:mt-24">
      <h2 id="preview-heading" className="text-2xl font-extrabold tracking-tight sm:text-3xl">
        What you get
      </h2>
      <ul className="mt-6 grid gap-5 md:grid-cols-3">
        <Piece title="A score you can understand" text="See how well you fit, what the score is made of, and the changes that would help most.">
          <ScoreRing score={57} />
        </Piece>
        <Piece title="The skills you're missing" text="The names the job uses and your résumé doesn't, so you can add the ones you have.">
          <div className="flex flex-wrap justify-center gap-2">
            {["React", "TypeScript", "Figma"].map((skill) => (
              <span key={skill} className={`${CHIP} bg-good-soft text-good`}>
                <Icon name="check" className="size-4" /> {skill}
              </span>
            ))}
            {["Next.js", "Docker", "GraphQL"].map((skill) => (
              <span key={skill} className={`${CHIP} bg-miss-soft text-miss`}>
                {skill}
              </span>
            ))}
          </div>
        </Piece>
        <Piece title="Your résumé, line by line" text="See which lines speak for you, which to reword, and which to cut if you need space.">
          <div className="space-y-3 text-sm">
            <p className="border-l-3 border-good-bar pl-3">
              <span className="font-serif text-base leading-snug">
                Built a dashboard in <mark className="marker">React</mark> and <mark className="marker">TypeScript</mark>
              </span>
              <span className="mt-1 flex">
                <StatusPill status="strong" />
              </span>
            </p>
            <p className="border-l-3 border-part-bar pl-3">
              <span className="font-serif text-base leading-snug">Cut page load time by 40%</span>
              <span className="mt-1 flex">
                <StatusPill status="partial" />
              </span>
            </p>
          </div>
        </Piece>
      </ul>
      <p className="mt-6 text-soft">
        You can also compare up to five jobs at once, let AI rewrite your lines for the job, and save the report as a PDF.
      </p>
    </section>
  );
}
