"use client";

import { Activity, useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import type { RankedJob } from "@/lib/compare";
import { EMPTY_DRAFT, type Draft } from "@/lib/draft";
import { loadOwnSkills, saveOwnSkills } from "@/lib/own-skills";
import { enterReportStep, leaveReportStep, watchSteps } from "@/lib/report-step";
import { SAMPLE_RESUME } from "@/lib/sample";
import { countStep } from "@/lib/visits";
import { InputCard } from "./InputCard";
import { Report, type Analysis } from "./Report";

interface Props {
  /** The top of the start page, above the form. */
  intro: ReactNode;
  /** The part below the form. */
  preview: ReactNode;
}

/** The whole tool: the form on the start page, then the report, with the form a click away. */
export function ResumeMatcher({ intro, preview }: Props) {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  /** The check before this one, to say how much the score has changed. */
  const [previous, setPrevious] = useState<Analysis | null>(null);
  const [showReport, setShowReport] = useState(false);
  /** True while the form is open above the report. */
  const [editing, setEditing] = useState(false);
  /** Skills the visitor added. They're read from the browser once the first results need them. */
  const [ownSkills, setOwnSkills] = useState<string[]>([]);
  const [formNumber, setFormNumber] = useState(0);
  const form = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const isOpen = showReport && analysis !== null;

  const show = useEffectEvent((report: boolean) => {
    setShowReport(report);
    // The example's texts are only in the form while its report is open: whoever leaves it goes on with their own.
    if (analysis?.isExample && report !== showReport) setFormNumber(formNumber + 1);
  });
  // The browser's Back and Forward buttons, and links to the start page.
  useEffect(() => watchSteps((report) => show(report)), []);

  // Each new report starts at the top, and screen readers hear its heading.
  useEffect(() => {
    if (!analysis) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
  }, [analysis]);

  function openReport(checked: Draft, jobs: RankedJob[]) {
    const isExample = checked.resume === SAMPLE_RESUME;
    if (!analysis) setOwnSkills(loadOwnSkills());
    setPrevious(analysis?.isExample === isExample ? analysis : null);
    setAnalysis({ id: (analysis?.id ?? 0) + 1, date: new Date(), checked, jobs, isExample });
    setEditing(false);
    setShowReport(true);
    enterReportStep();
    countStep(isExample ? "example" : "report");
  }

  function showForm(open: boolean) {
    setEditing(open);
    if (!open) return;
    requestAnimationFrame(() => {
      form.current?.scrollIntoView({ block: "start" });
      form.current?.focus({ preventScroll: true });
    });
  }

  function startOver() {
    setAnalysis(null);
    setPrevious(null);
    setEditing(false);
    setShowReport(false);
    leaveReportStep();
  }

  function changeOwnSkills(skills: string[]) {
    setOwnSkills(skills);
    saveOwnSkills(skills);
  }

  return (
    <>
      {!isOpen && intro}
      <div className="shell">
        <div
          ref={form}
          tabIndex={-1}
          hidden={isOpen && !editing}
          className={isOpen ? "pt-6 sm:pt-8 print:hidden" : "-mt-24 sm:-mt-28"}
        >
          <InputCard
            key={formNumber}
            start={isOpen && analysis.isExample ? analysis.checked : EMPTY_DRAFT}
            checked={isOpen ? analysis.checked : null}
            onResults={openReport}
            onClear={startOver}
          />
        </div>
        {/* Going back only hides the report, so nothing in it is lost when someone returns to it. */}
        {analysis && (
          <div className={isOpen ? "report" : undefined}>
            <Activity mode={isOpen ? "visible" : "hidden"}>
              <Report
                key={analysis.id}
                headingRef={heading}
                analysis={analysis}
                previous={previous}
                ownSkills={ownSkills}
                onOwnSkills={changeOwnSkills}
                isEditing={editing}
                onEdit={showForm}
                onOwnResume={() => {
                  startOver();
                  setFormNumber(formNumber + 1); // a new form, without the example in it
                }}
              />
            </Activity>
          </div>
        )}
      </div>
      {!isOpen && preview}
    </>
  );
}
