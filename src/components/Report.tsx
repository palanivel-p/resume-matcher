"use client";

import { Activity, useMemo, useRef, useState, type Ref } from "react";
import { withOwnSkills, type RankedJob } from "@/lib/compare";
import type { Draft } from "@/lib/draft";
import { rateLines } from "@/lib/markup";
import { nextSteps, type NextStep, type ReportSection } from "@/lib/next-steps";
import { suggestSkills } from "@/lib/suggest";
import { extractBullets } from "@/lib/text";
import { Icon } from "./Icon";
import { JobRanking } from "./JobRanking";
import { NextSteps } from "./NextSteps";
import { OwnSkills } from "./OwnSkills";
import { ReportHeader } from "./ReportHeader";
import { RequirementsPanel } from "./RequirementsPanel";
import { ResumePanel } from "./ResumePanel";
import { RewritePanel } from "./RewritePanel";
import { ScoreSummary } from "./ScoreSummary";
import { SkillsPanel } from "./SkillsPanel";
import { TabList, TabPanel } from "./Tabs";

export interface Analysis {
  id: number;
  date: Date;
  /** The texts these results are for. The boxes in the form may have changed since. */
  checked: Draft;
  /** The results before the visitor's own skills are counted. */
  jobs: RankedJob[];
  isExample: boolean;
}

interface Props {
  headingRef: Ref<HTMLHeadingElement>;
  analysis: Analysis;
  previous: Analysis | null;
  ownSkills: string[];
  onOwnSkills: (skills: string[]) => void;
  /** True while the form is open above the report. */
  isEditing: boolean;
  onEdit: (open: boolean) => void;
  /** Leaves the example for an empty form. */
  onOwnResume: () => void;
}

export function Report({ headingRef, analysis, previous, ownSkills, onOwnSkills, isEditing, onEdit, onOwnResume }: Props) {
  const { checked, jobs, isExample, date } = analysis;
  /** The jobs with the visitor's own skills counted, best match first. */
  const ranking = useMemo(() => withOwnSkills(checked.resume, jobs, ownSkills), [checked, jobs, ownSkills]);
  /** The number of the job on screen. It starts with the best match, and stays when a new skill changes the order. */
  const [picked, setPicked] = useState(ranking[0].number);
  const [section, setSection] = useState<ReportSection>("skills");
  const summary = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const shown = ranking.find((job) => job.number === picked) ?? ranking[0];
  const lastScore = useMemo(
    () =>
      previous &&
      withOwnSkills(previous.checked.resume, previous.jobs, ownSkills).find((job) => job.text === shown.text)?.match.score,
    [previous, ownSkills, shown.text],
  );
  const suggestions = useMemo(() => suggestSkills(shown.text, ownSkills), [shown.text, ownSkills]);
  const bullets = useMemo(() => extractBullets(checked.resume), [checked]);

  const { missingSkills, requirements } = shown.match;
  const gaps = requirements.filter((r) => r.status === "gap").length;
  const sections: { id: ReportSection; label: string; note?: string }[] = [
    { id: "skills", label: "Skills", note: missingSkills.length > 0 ? `${missingSkills.length} missing` : undefined },
    { id: "requirements", label: "Requirements", note: gaps > 0 ? `${gaps} missing` : undefined },
    { id: "resume", label: "Résumé" },
    { id: "rewrite", label: "Rewrite" },
  ];

  /** On a phone the score is far below the list of jobs, so go there. */
  function show(jobNumber: number) {
    setPicked(jobNumber);
    requestAnimationFrame(() => {
      const card = summary.current;
      if (card && card.getBoundingClientRect().top > window.innerHeight * 0.8) card.scrollIntoView();
    });
  }

  /** The tabs stay in view while someone scrolls, so a new part has to start below them and not in its middle. */
  function open(next: ReportSection) {
    setSection(next);
    requestAnimationFrame(() => {
      if (tabs.current && tabs.current.getBoundingClientRect().top < 0) tabs.current.scrollIntoView({ behavior: "instant" });
    });
  }

  function follow({ target }: NextStep) {
    if (target === "form") return onEdit(true);
    setSection(target);
    requestAnimationFrame(() => {
      tabs.current?.scrollIntoView({ block: "start" });
      document.getElementById(`tab-${target}`)?.focus({ preventScroll: true });
    });
  }

  return (
    <div className="appear space-y-5 pt-6 sm:space-y-6 sm:pt-8 print:pt-0">
      <ReportHeader
        headingRef={headingRef}
        jobTitle={shown.title}
        resumeName={isExample ? "Jordan Lee's résumé" : (checked.fileName ?? "Your résumé")}
        jobCount={jobs.length}
        date={date}
        isEditing={isEditing}
        onEdit={onEdit}
      />
      {isExample && (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl bg-brand-soft px-5 py-4 print:hidden">
          <p className="text-sm sm:text-base">
            <strong>This is an example.</strong> Jordan Lee&apos;s résumé is made up.
          </p>
          <button type="button" className="btn-primary" onClick={onOwnResume}>
            Check my own résumé <Icon name="arrow" />
          </button>
        </div>
      )}
      {ranking.length > 1 && <JobRanking jobs={ranking} shown={shown.number} onShow={show} />}

      <div ref={summary} className="card grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-8 print:block print:space-y-6">
        <ScoreSummary
          result={shown.match}
          jobTitle={shown.title}
          change={lastScore == null ? 0 : shown.match.score - lastScore}
        />
        <NextSteps steps={nextSteps(shown.match, suggestions)} onFollow={follow} />
      </div>

      <div ref={tabs}>
        <TabList label="Parts of the report" tabs={sections} active={section} onPick={open} />
        <div className="print:space-y-6">
          <TabPanel id="skills" active={section}>
            <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr] print:block">
              <SkillsPanel result={shown.match} />
              <div className="print:hidden">
                <OwnSkills result={shown.match} suggestions={suggestions} skills={ownSkills} onChange={onOwnSkills} />
              </div>
            </div>
          </TabPanel>
          <TabPanel id="requirements" active={section}>
            <RequirementsPanel result={shown.match} />
          </TabPanel>
          <TabPanel id="resume" active={section}>
            <ResumePanel resume={checked.resume} result={shown.match} />
          </TabPanel>
          <TabPanel id="rewrite" active={section}>
            {/* Each job keeps its own panel, so looking at another job doesn't throw away finished rewrites. */}
            {ranking.map((job) => (
              <Activity key={job.number} mode={job === shown ? "visible" : "hidden"}>
                <RewritePanel
                  lines={rateLines(bullets, job.match)}
                  requirements={job.match.requirements.map((r) => r.requirement)}
                  missingSkills={job.match.missingSkills}
                  ownSkills={ownSkills}
                />
              </Activity>
            ))}
          </TabPanel>
        </div>
      </div>
    </div>
  );
}
