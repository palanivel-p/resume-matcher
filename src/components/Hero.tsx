import { Icon } from "./Icon";

const PROMISES = ["Free, no sign-up", "Checked on your own device", "Reads PDF and Word"];

/** The top of the start page. The form below it reaches into its dark background. */
export function Hero() {
  return (
    <section className="bg-band pt-6 pb-32 text-on-band sm:pt-10 sm:pb-36">
      <div className="shell">
        <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-balance sm:text-5xl">
          How well does your résumé <span className="marker marker-title">match the job?</span>
        </h1>
        <p className="mt-4 text-lg text-pretty text-on-band-soft sm:mt-5 sm:text-xl">
          Add your résumé and a job post. You get a score, the skills you&apos;re missing, and what to change first.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1.5 text-sm font-medium sm:mt-5 sm:text-base">
          {PROMISES.map((promise) => (
            <li key={promise} className="flex items-center gap-1.5">
              <Icon name="check" className="size-4.5 text-[#c6f29b]" /> {promise}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
