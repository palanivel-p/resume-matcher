"use client";

import type { KeyboardEvent, ReactNode } from "react";

interface Tab<Id extends string> {
  id: Id;
  label: string;
  /** A few words about what's in it. Only shown where there's room. */
  note?: string;
}

interface TabListProps<Id extends string> {
  label: string;
  tabs: Tab<Id>[];
  active: Id;
  onPick: (id: Id) => void;
}

/** The row of tabs. It stays at the top of the screen while the part below it scrolls. */
export function TabList<Id extends string>({ label, tabs, active, onPick }: TabListProps<Id>) {
  // One stop for the Tab key, then the arrow keys, as people who use the keyboard expect from tabs.
  function move(event: KeyboardEvent) {
    const at = tabs.findIndex((tab) => tab.id === active);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const next = tabs[(to + tabs.length) % tabs.length].id;
    onPick(next);
    document.getElementById(`tab-${next}`)?.focus({ preventScroll: true });
  }

  return (
    <div className="sticky top-0 z-10 -mx-4 bg-page px-4 pt-1 sm:mx-0 sm:px-0 print:hidden">
      <div role="tablist" aria-label={label} onKeyDown={move} className="flex border-b border-line">
        {tabs.map(({ id, label, note }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={id === active}
            aria-controls={`panel-${id}`}
            tabIndex={id === active ? 0 : -1}
            onClick={() => onPick(id)}
            className={`-mb-px min-h-12 flex-1 border-b-3 px-1.5 text-sm font-semibold transition-colors focus-visible:-outline-offset-2 sm:flex-none sm:px-5 sm:text-base ${
              id === active ? "border-brand text-brand" : "border-transparent text-soft hover:border-edge hover:text-ink"
            }`}
          >
            {label}
            {note && <span className="ml-2 hidden rounded-full bg-miss-soft px-2 py-0.5 text-xs text-miss md:inline">{note}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

/** What belongs to a tab. The other parts are only hidden on screen: a printed report has them all. */
export function TabPanel({ id, active, children }: { id: string; active: string; children: ReactNode }) {
  return (
    <div
      role="tabpanel"
      id={`panel-${id}`}
      aria-labelledby={`tab-${id}`}
      className={`pt-5 print:pt-0 ${id === active ? "" : "hidden print:block"}`}
    >
      {children}
    </div>
  );
}
