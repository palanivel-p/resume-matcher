import { ResumeMatcher } from "@/components/ResumeMatcher";

const REPO_URL = "https://github.com/palanivel-p/resume-matcher";

const STEPS = [
  {
    title: "Skills check",
    body: "About 120 tools and skills are matched by name, so you see exactly which ones the job lists and your résumé doesn't. Other names in the job post that look like skills are suggested, and you can add your own.",
  },
  {
    title: "Meaning match, in your browser",
    body: "A small AI model (all-MiniLM-L6-v2) runs on your device and compares every line of your résumé with every requirement, by meaning and not just by matching words.",
  },
  {
    title: "Optional AI rewrite",
    body: "Pick a few bullets and a free AI model rewords them in the job's language, without inventing anything.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-10 sm:px-6 lg:py-14 print:p-0">
      <header className="mb-10 max-w-3xl">
        <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">Free · Private · Runs in your browser</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          How well does your résumé match the job?
        </h1>
        <p className="mt-3 text-pretty text-zinc-600 dark:text-zinc-400">
          Paste a job post and your résumé. You get a match score, the skills you&apos;re missing, the closest evidence
          for every requirement, and your résumé marked up line by line. Add more jobs to see which one fits best. Your
          résumé is read and analysed on your own device.
        </p>
      </header>

      <main className="flex-1">
        <ResumeMatcher />

        <section aria-labelledby="how-heading" className="mt-16">
          <h2 id="how-heading" className="text-lg font-semibold">
            How it works
          </h2>
          <ol className="mt-4 grid gap-4 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="card">
                <span className="text-sm font-medium text-zinc-500">Step {i + 1}</span>
                <h3 className="mt-1 font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="mt-16 flex flex-wrap justify-between gap-3 border-t border-zinc-200 pt-6 text-sm text-zinc-500 dark:border-zinc-800">
        <p>
          Built by{" "}
          <a href="https://palanivel.vercel.app" className="link">
            Palanivel Palanisamy
          </a>
          . Costs $0 to run.
        </p>
        <a href={REPO_URL} className="link">
          Source code on GitHub
        </a>
      </footer>
    </div>
  );
}
