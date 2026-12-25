import type { ComponentProps } from "react";

/** A round button for picking one option out of a group. */
export function PillButton({ pressed, ...props }: ComponentProps<"button"> & { pressed: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={`rounded-full px-3 py-1 text-sm transition-colors ${
        pressed
          ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
          : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
      }`}
      {...props}
    />
  );
}
