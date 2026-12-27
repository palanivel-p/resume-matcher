import type { ReactNode } from "react";
import { Icon } from "./Icon";

/** The name of a box in the form, with its number. The number turns into a tick once the box has what it needs. */
export function StepTitle({ step, isDone, htmlFor, children }: { step: number; isDone: boolean; htmlFor: string; children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-2.5 text-lg font-bold">
      <span
        aria-hidden="true"
        className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm transition-colors ${
          isDone ? "bg-good-soft text-good" : "bg-brand-soft text-brand"
        }`}
      >
        {isDone ? <Icon name="check" className="size-4" /> : step}
      </span>
      <label htmlFor={htmlFor}>{children}</label>
    </h2>
  );
}

/** What's wrong with a box, right below it. */
export function BoxProblem({ id, role, children }: { id: string; role?: "alert"; children: ReactNode }) {
  return (
    <p id={id} role={role} className="mt-2 flex gap-2 text-sm font-medium text-miss">
      <Icon name="alert" /> {children}
    </p>
  );
}
