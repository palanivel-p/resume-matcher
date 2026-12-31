import type { ReactNode } from "react";
import { AUTHOR } from "@/lib/site";
import { Icon } from "./Icon";

const QUESTIONS: { question: string; answer: ReactNode }[] = [
  {
    question: "Is my résumé uploaded?",
    answer:
      "No. Your browser reads and checks it on your own device. Only if you use the AI rewrite, the lines you pick and what the job asks for go to our server, and from there to an AI service called Groq. It doesn't keep them by default.",
  },
  {
    question: "How is the score worked out?",
    answer: (
      <>
        <p>Two things count:</p>
        <ul className="my-2 list-disc space-y-1 pl-5">
          <li>
            <strong className="text-ink">Skills:</strong> how many of the skills named in the job post are on your résumé too. They make up to
            60% of the score, and less if the job names only a few.
          </li>
          <li>
            <strong className="text-ink">Experience:</strong> how close the lines of your résumé come to each requirement in meaning. A small AI
            compares them on your device.
          </li>
        </ul>
        <p>The score is a guide for improving your résumé. It can&apos;t tell you what a recruiter will decide.</p>
      </>
    ),
  },
  {
    question: "I have a skill, but it says it's missing. Why?",
    answer:
      "Your résumé probably describes it in other words. Name it the way the job post does. If the job says “Kubernetes” and your résumé says “container platform”, add the word Kubernetes.",
  },
  {
    question: "The job asks for a skill you didn't find. What can I do?",
    answer:
      "Add it yourself in the Skills part of your report. We know more than 230 skills, from software and data to sales, finance, office work and health care. Other names in the job post that look like skills are suggested there, so it's often one click.",
  },
  {
    question: "Which files can I use?",
    answer:
      "PDF, Word (.docx) and plain text, up to 5 MB. A scanned résumé is a picture without any text, so paste the text instead.",
  },
  {
    question: "Do you track visitors?",
    answer:
      "We only count visits, without cookies. For each visit we see which part of the app was used, the site that led here, the rough location, and the type of device and browser. Nothing you type or upload is part of it.",
  },
  {
    question: "What does it cost?",
    answer:
      "Nothing, and you can check as many jobs as you like. Only the AI rewrites have a limit of a few a day, so they stay free for everyone.",
  },
];

export function Questions() {
  return (
    <section
      id="questions"
      aria-labelledby="questions-heading"
      className="shell mt-16 mb-16 grid gap-x-10 gap-y-6 sm:mt-24 sm:mb-24 lg:grid-cols-[1fr_2.4fr]"
    >
      <div>
        <h2 id="questions-heading" className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Questions
        </h2>
        <p className="mt-2 text-soft">
          Found a mistake, or is something missing?{" "}
          <a href={AUTHOR.url} target="_blank" className="link inline-block py-0.5 whitespace-nowrap">
            Tell the author
          </a>
        </p>
      </div>
      <div className="divide-y divide-line rounded-2xl border border-line bg-paper">
        {QUESTIONS.map(({ question, answer }) => (
          <details key={question} className="group">
            <summary className="flex min-h-14 list-none items-center justify-between gap-4 px-5 py-3 font-semibold hover:text-brand sm:px-6 [&::-webkit-details-marker]:hidden">
              {question}
              <Icon name="chevron" className="size-5 text-soft transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-5 pb-5 text-soft sm:px-6">{answer}</div>
          </details>
        ))}
      </div>
    </section>
  );
}
