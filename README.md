# Resume Matcher

[![CI](https://github.com/palanivel-p/resume-matcher/actions/workflows/ci.yml/badge.svg)](https://github.com/palanivel-p/resume-matcher/actions/workflows/ci.yml)

**Live demo: [palanivel-resume-matcher.vercel.app](https://palanivel-resume-matcher.vercel.app)**

![Resume Matcher results: three jobs ranked by how well they fit the résumé, then the best one in detail, with a score of 57 out of 100, "Good match", and the skills missing from the résumé](docs/screenshot.png)

*Results for the built-in sample résumé and job posts.*

Paste a job post and your résumé (or drop in a PDF or Word file) and get:

- **A match score** that blends the skills the job names with how closely your experience matches each requirement.
- **Job comparison**: add up to five job posts to see which one fits best, and which missing skills come up most.
- **Missing skills**, from a dictionary of about 120 tools and skills, plus any you add yourself. Names in the job post that look like other skills are suggested, one click away.
- **Evidence for each requirement**: the sentence on your résumé that comes closest in meaning, or a clear "gap".
- **Your résumé, marked up for the job**: the skills it asks for are highlighted, and each line shows which requirement it supports, or that nothing in the job matches it.
- **AI bullet rewrites** (optional): pick up to five bullets and get them reworded in the job's language. Any skill or number the AI adds or leaves out is pointed out.
- **A report to keep**: print the results or save them as a PDF, named after the job.

![The sample résumé marked up for the best job: skills such as React, TypeScript, Jest and Figma are highlighted, and a note next to each line names the requirement it comes closest to](docs/resume-view.png)

![The same results saved as a PDF, three pages: the ranking, score and skills; every requirement with the closest line of the résumé; and the résumé line by line](docs/report.png)

It costs **$0** to run, and the résumé is analysed **on the user's own device**.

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
  CV -. "selected bullets only" .-> API["/api/rewrite<br/>rate-limited"]
  API --> GROQ["Groq free tier<br/>gpt-oss-120b, strict JSON"]
```

1. **Skills check (rule-based).** Each skill has spellings and word-boundary rules, so `Node.js`, `C#` and `CI/CD` are found, but "Java" isn't found inside "JavaScript", and "react quickly" doesn't count as React. Skills that visitors add are checked the same way; short acronyms such as IT have to match exactly, so "it" doesn't count. The page suggests what the dictionary misses: names with a capital letter, if the words around them speak of a skill, as in "experience with Salesforce" but not "join our Growth team". A suggestion doesn't count until the visitor adds it.
2. **Meaning match (AI, in the browser).** [Transformers.js](https://github.com/huggingface/transformers.js) runs a 23 MB sentence-embedding model in a Web Worker. It loads in the background once someone adds a résumé or a job post, so it's usually ready when they click. Each job requirement is compared with every résumé sentence by cosine similarity. The thresholds for strong, partial and gap were tuned on real résumés against real and deliberately unrelated job posts. Read from the résumé's side, the same comparison gives the line-by-line view. There, a line is only called "No match" when nothing in the job comes near it; unclear lines are left unmarked.
3. **Score.** 60% comes from skills the job names and 40% from requirement coverage. When the job names no known skills, coverage is used alone. With several jobs, each one is scored on its own and the best match is listed first.
4. **Rewrite (AI, on the server).** The browser sends only the chosen bullets, the requirement lines and the missing skills to a Next.js route handler. That handler calls Groq with a strict JSON schema, so the answer always has the expected shape, and it validates the answer again with zod. The page then compares the skills and numbers in each rewrite with the original, because the model sometimes drops one.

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
- Only the bullets someone chooses to rewrite are sent to the server, and from there to Groq. Groq doesn't keep API inputs by default. If you deploy this yourself, you can also turn on Zero Data Retention under Data Controls in the Groq console.
- Skills someone adds are saved in their own browser, not on a server.
- The API key stays on the server and never reaches the browser.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Transformers.js · pdf.js · fflate · zod · Groq API · Vitest · GitHub Actions

## Run it locally

Requires Node.js 22.13 or later.

```bash
npm install
cp .env.example .env.local   # optional: add a free key from https://console.groq.com/keys
npm run dev
```

Open http://localhost:3000 and click **Try with sample data**. Without a Groq key everything works except the rewrite button.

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

## Project structure

```
src/
  app/
    page.tsx               Page layout
    globals.css            Shared styles, and the layout of the printed report
    opengraph-image.tsx    Picture shown when the link is shared
    api/rewrite/route.ts   Rate-limited proxy to Groq
  components/              Input form and result panels
  lib/
    skills.ts              Skill dictionary and matcher
    own-skills.ts          The skills a visitor adds, saved in the browser
    suggest.ts             Finds names in a job post that look like skills but aren't in the dictionary
    text.ts                Turns résumé and job text into sentences, bullets and requirements
    match.ts               Scoring
    markup.ts              Marks up the résumé for one job, line by line
    compare.ts             Ranks several jobs, best match first
    resume-file.ts         Reads a PDF, Word or text file
    docx.ts                Turns a Word file into text, bullets included
    embedder.ts            Talks to the in-browser model's worker
    rewrite.ts             Request and response rules, prompt, output parsing
    rewrite-check.ts       Compares a rewrite with its original
    groq.ts                Groq client (server only)
    rate-limit.ts          Daily per-visitor and global limits
  workers/
    embed.worker.ts        Runs the embedding model off the main thread
```

The core logic in `src/lib` has unit tests next to it (`*.test.ts`). They cover the scoring, job ranking and résumé mark-up with a stand-in embedding model, the skills visitors add and the ones the page suggests, PDF line reassembly, reading Word files, the rate limiter, and the Groq client's error handling with a mocked `fetch`.

## Trade-offs and next steps

- **The rate limit lives in server memory.** On serverless hosting each instance counts separately, and a cold start resets the count. That's fine for a free demo, because Groq's own 429 is handled too. A real product would keep the counts in Redis.
- **The skill dictionary is hand-made.** It is predictable and easy to test, but it only knows the skills it lists. The suggestions fill that gap in part. In a check on 60 real job posts, about 9 in 10 were real skills; the rest were mostly team names and job titles. They go by capital letters, so skills written in lower case are missed, and German posts, where every noun has a capital, get few.
- **The AI model is small.** It runs on an ordinary laptop or phone, but it sometimes misjudges a line. That's why every result shows the sentence behind it.
- **PDF layouts vary.** Multi-column résumés can come out in a mixed-up order. The extracted text is shown so the user can fix it before analysing.
- **The PDF comes from the browser's print window.** That needs no PDF library, keeps the text selectable and uploads nothing, but visitors have to pick "Save as PDF" in that window themselves.
