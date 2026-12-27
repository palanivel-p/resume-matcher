import type { NextStep } from "@/lib/next-steps";
import { Icon } from "./Icon";

/** The few changes that would help most, each with a button that goes to the right place. */
export function NextSteps({ steps, onFollow }: { steps: NextStep[]; onFollow: (step: NextStep) => void }) {
  return (
    <section
      aria-labelledby="next-heading"
      className="border-t border-line pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8 print:border-0 print:p-0"
    >
      <h2 id="next-heading" className="text-lg font-bold">
        What to do next
      </h2>
      {steps.length === 0 ? (
        <p className="mt-3 flex gap-2.5 text-sm text-soft">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-good-soft text-good">
            <Icon name="check" className="size-4" />
          </span>
          <span>
            <strong className="block text-base text-ink">You&apos;re ready to apply</strong>
            Your résumé shows everything this job asks for. Good luck!
          </span>
        </p>
      ) : (
        <ol className="mt-3 space-y-4">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-3">
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand"
              >
                {i + 1}
              </span>
              <div className="min-w-0 text-sm">
                <h3 className="text-base leading-6 font-semibold">{step.title}</h3>
                <p className="mt-0.5 wrap-anywhere text-soft">{step.detail}</p>
                <button type="button" onClick={() => onFollow(step)} className="link mt-1 py-1 print:hidden">
                  {step.action}
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
