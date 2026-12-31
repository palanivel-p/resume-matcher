# Resume Matcher

[![CI](https://github.com/palanivel-p/resume-matcher/actions/workflows/ci.yml/badge.svg)](https://github.com/palanivel-p/resume-matcher/actions/workflows/ci.yml)

**Live demo: [palanivel-resume-matcher.vercel.app](https://palanivel-resume-matcher.vercel.app)**

![The match report: three jobs ranked by how well they fit the résumé, then the best one in detail, with a score of 57 out of 100, "Good match", three next steps, and the skills missing from the résumé](docs/screenshot.png)

*The report for the built-in example.*

Add your résumé (a PDF or Word file, or pasted text) and a job post, and get:

- **A match score** that blends the skills the job names with how closely your experience matches each requirement. After you've edited your résumé, it says how much the score has changed.
- **What to do next**: up to three changes that would help most, each with a button that goes to the right place.
- **Job comparison**: add up to five job posts to see which one fits best, and which missing skills come up most.
- **Missing skills**, from a dictionary of more than 230 tools and skills (software, data, sales, marketing, finance, office work, health care, teaching, warehouses and shops), plus any you add yourself. Names in the job post that look like other skills are suggested, one click away.
- **Evidence for each requirement**: whether it's missing, partly shown or clearly shown, with the line of your résumé that comes closest in meaning.
- **Your résumé, marked up for the job**: the skills it asks for are highlighted, and each line shows which requirement it supports, or that nothing in the job matches it.
- **AI rewrites** (optional): pick up to five lines and get them reworded in the job's language. Skills, numbers and claims the AI adds or leaves out are pointed out, and each line comes with a tip for this job.
- **A report to keep**: print the results or save them as a PDF, named after the job.

![The sample résumé marked up for the best job: skills such as React, TypeScript, Jest and Figma are highlighted, and a note next to each line names the requirement it comes closest to](docs/resume-view.png)

![The first three pages of the same report saved as a PDF: the ranking, score and next steps; the skills and requirements; and the résumé line by line](docs/report.png)

It costs **$0** to run, and the résumé is analysed **on the user's own device**. The page works on phones, in dark mode and with the keyboard, and neither a reload nor the Back button loses what someone has typed.

## How it works

```mermaid
flowchart LR
  FILE["Résumé PDF, Word file or text"] -->|"read in the browser"| CV["Résumé text"]
  JOB["Job post"] --> REQ["Requirement lines<br/>(About us, Benefits skipped)"]
  CV --> SK["Skill dictionary"]
  JOB --> SK
  CV --> EMB["all-MiniLM-L6-v2 embeddings<br/>Web Worker, in the browser"]
  REQ --> EMB
  EMB --> EV["Closest résumé sentence<br/>per requirement"]
  EMB --> LINES["Closest requirement<br/>per résumé line"]
  SK --> SCORE["Match score"]
  EV --> SCORE
  CV -. "chosen lines only" .-> API["/api/rewrite<br/>rate-limited"]
  API --> GROQ["Groq free tier<br/>gpt-oss-120b, strict JSON"]
```

1. **Skills check (rule-based).** Each skill has spellings and word-boundary rules, so `Node.js`, `C#` and `CI/CD` are found, but "Java" isn't found inside "JavaScript", and "react quickly" doesn't count as React. Skills that visitors add are checked the same way; short acronyms such as IT have to match exactly, so "it" doesn't count. The page suggests what the dictionary misses: names with a capital letter, if the words around them speak of a skill, as in "experience with Pipedrive" but not "join our Growth team". A suggestion doesn't count until the visitor adds it.
2. **Meaning match (AI, in the browser).** [Transformers.js](https://github.com/huggingface/transformers.js) runs a 23 MB sentence-embedding model in a Web Worker. It loads in the background once someone adds a résumé or a job post, so it's usually ready when they click. Each job requirement is compared with every résumé sentence by cosine similarity. The thresholds for clearly shown, partly shown and missing were tuned on real résumés against real and deliberately unrelated job posts. Read from the résumé's side, the same comparison gives the line-by-line view. There, a line is only called "No match" when nothing in the job comes near it; unclear lines are left unmarked.
3. **Score.** Up to 60% comes from skills the job names, and the rest from requirement coverage. Skills get their full 60% only when the job names at least five that the dictionary knows. With fewer, they weigh less, so one shared word can't decide the score. In a check of the sample résumé against 90 real job posts from other professions that name one to six known skills, 16 scored "Good" or better without that rule and none do with it. With several jobs, each one is scored on its own and the best match is listed first.
4. **Rewrite (AI, on the server).** The browser sends only the chosen lines, the job's requirements and the missing skills to a Next.js route handler. That handler calls Groq with a strict JSON schema, so the answer always has the expected shape, and it validates the answer again with zod. The prompt allows only what the original line says. Because a model doesn't always obey, the page then compares each rewrite with its original and points out skills or numbers that changed, claims copied from the job post ("safe, evidence-based"), boasts ("successfully"), "built" where the original only used something, and shared work turned into solo work ("helped plan" to "planned"). In a check of 40 rewrites, the stricter prompt cut those with a warning from 9 to 4. The comparison can't catch everything, so the page also asks people to read each line.

## Why it costs $0

| Part | Why it's free |
|---|---|
| Hosting | Vercel's free plan |
| Match analysis | Runs in the visitor's browser, so there is no server or API cost and no usage limit |
| Reading PDF and Word files | pdf.js and fflate, in the browser |
| AI rewrites | Groq's free plan, with no credit card on the account |

The free AI plan has a daily request limit, so the route handler enforces its own limit: 5 rewrites per visitor and 80 for the whole site each day, below Groq's quota. When the quota runs out, only the rewrite feature pauses and everything else keeps working.

## Privacy

- The résumé is read and analysed in the browser. It is never uploaded.
- What someone types is kept in their browser tab, so a reload doesn't lose it. It stays there until they clear the form or close the tab.
- Only the lines someone chooses to rewrite are sent to the server, together with what the job asks for, and from there to Groq. Groq doesn't keep API inputs by default. If you deploy this yourself, you can also turn on Zero Data Retention under Data Controls in the Groq console.
- Skills someone adds are saved in their own browser, not on a server.
- Visits are counted without cookies by [Vercel Web Analytics](https://vercel.com/docs/analytics/privacy-policy): the page, the site that led there, the rough location, and the device and browser. The steps `/report`, `/example` and `/rewrite` are counted as pages. Nothing someone types is sent, and anything after "?" or "#" in the address is removed first. Only the live site counts.
- The API key stays on the server and never reaches the browser.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Transformers.js · pdf.js · fflate · zod · Groq API · Vercel Web Analytics · Vitest · GitHub Actions

## Run it locally

Requires Node.js 22.13 or later.

```bash
npm install
cp .env.example .env.local   # optional: add a free key from https://console.groq.com/keys
npm run dev
```

Open http://localhost:3000 and click **See an example**. Without a Groq key everything works except the rewrite button.

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run the unit tests (Vitest) |
| `npm run typecheck` | Type-check the project |
| `npm run lint` | Lint with ESLint |
| `npm run build` | Production build |

## Configuration

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `GROQ_API_KEY` | No | none | Enables AI rewrites |
| `GROQ_MODEL` | No | `openai/gpt-oss-120b` | Groq model ID |
| `REWRITE_LIMIT_PER_USER` | No | `5` | Rewrites per visitor per day |
| `REWRITE_LIMIT_GLOBAL` | No | `80` | Rewrites for the whole site per day |

The site's address and the author's name and link are in `src/lib/site.ts`. Change them there if you deploy your own copy.

## Project structure

```
src/
  app/
    page.tsx               The one page, put together from the components
    globals.css            Colours for light and dark, shared styles, and the layout of the printed report
    error.tsx              Shown if the page crashes
    not-found.tsx          Shown for an unknown address
    opengraph-image.tsx    Picture shown when the link is shared
    api/rewrite/route.ts   Rate-limited proxy to Groq
  components/              The form, the report with its tabs, and the parts around them
  lib/
    site.ts                The site's address and author
    draft.ts               What's typed into the form: checks it, and keeps it over a reload
    skills.ts              Skill dictionary and matcher
    own-skills.ts          The skills a visitor adds, saved in the browser
    suggest.ts             Finds names in a job post that look like skills but aren't in the dictionary
    text.ts                Turns résumé and job text into sentences, bullets and requirements
    match.ts               Scoring
    markup.ts              Marks up the résumé for one job, line by line
    compare.ts             Ranks several jobs, best match first
    next-steps.ts          Picks the changes that would help most
    report-step.ts         Makes the report a step of its own for the Back button
    resume-file.ts         Reads a PDF, Word or text file
    docx.ts                Turns a Word file into text, bullets included
    embedder.ts            Talks to the in-browser model's worker
    rewrite.ts             Request and response rules, prompt, output parsing
    rewrite-check.ts       Compares a rewrite with its original
    visits.ts              Counts visits and steps, without cookies
    groq.ts                Groq client (server only)
    rate-limit.ts          Daily per-visitor and global limits
  workers/
    embed.worker.ts        Runs the embedding model off the main thread
```

The core logic in `src/lib` has unit tests next to it (`*.test.ts`). They cover the scoring, job ranking, résumé mark-up and next steps with a stand-in embedding model, the checks of the form, the Back button and reloads, the skills visitors add and the ones the page suggests, PDF line reassembly, reading Word files, the rate limiter, and the Groq client's error handling with a mocked `fetch`.

## Trade-offs and next steps

- **The rate limit lives in server memory.** On serverless hosting each instance counts separately, and a cold start resets the count. That's fine for a free demo, because Groq's own 429 is handled too. A real product would keep the counts in Redis.
- **The skill dictionary is hand-made.** It is predictable and easy to test, but it only knows the skills it lists. The suggestions fill that gap in part. In a check on 60 real job posts, about 9 in 10 were real skills; the rest were mostly team names and job titles. They go by capital letters, so skills written in lower case are missed, and German posts, where every noun has a capital, get few.
- **The AI model is small.** It runs on an ordinary laptop or phone, but it sometimes misjudges a line. That's why every result shows the sentence behind it.
- **PDF layouts vary.** Multi-column résumés can come out in a mixed-up order. The extracted text is shown so the user can fix it before analysing.
- **The PDF comes from the browser's print window.** That needs no PDF library, keeps the text selectable and uploads nothing, but visitors have to pick "Save as PDF" in that window themselves.
