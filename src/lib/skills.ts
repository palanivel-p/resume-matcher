/**
 * A small, hand-curated skill dictionary.
 *
 * Matching is deliberately rule-based rather than AI-based: it is instant,
 * free, explainable ("we found 'Next.js' in your résumé") and easy to test.
 */

export interface Skill {
  /** Display name, also the canonical id. */
  name: string;
  /** Case-insensitive spellings. Spaces and hyphens are interchangeable. */
  aliases?: string[];
  /** Spellings that only count with this exact capitalisation (e.g. "REST", not "rest"). */
  exactCase?: string[];
}

export const SKILLS: Skill[] = [
  // Languages
  { name: "JavaScript", aliases: ["javascript", "es6", "ecmascript"] },
  { name: "TypeScript", aliases: ["typescript"] },
  { name: "Python", aliases: ["python"] },
  { name: "Java", aliases: ["java"] },
  { name: "C#", aliases: ["c#", "csharp"] },
  { name: "C++", aliases: ["c++", "cpp"] },
  { name: "Go", aliases: ["golang"], exactCase: ["Go"] },
  { name: "Rust", aliases: ["rust"] },
  { name: "PHP", aliases: ["php"] },
  { name: "Ruby", aliases: ["ruby"] },
  { name: "Kotlin", aliases: ["kotlin"] },
  { name: "Swift", exactCase: ["Swift"] }, // "swift delivery" is not the language
  { name: "Dart", aliases: ["dart"] },
  { name: "Scala", aliases: ["scala"] },
  { name: "SQL", aliases: ["sql"] },
  { name: "HTML", aliases: ["html", "html5"] },
  { name: "CSS", aliases: ["css", "css3"] },
  { name: "Sass", aliases: ["sass", "scss"] },
  { name: "Bash", aliases: ["bash", "shell scripting"] },

  // Frontend
  { name: "React", aliases: ["react.js", "reactjs"], exactCase: ["React"] }, // not "react to feedback"
  { name: "Next.js", aliases: ["next.js", "nextjs"] },
  { name: "Vue.js", aliases: ["vue", "vue.js", "vuejs"] },
  { name: "Nuxt", aliases: ["nuxt", "nuxt.js"] },
  { name: "Angular", aliases: ["angular", "angularjs"] },
  { name: "Svelte", aliases: ["svelte", "sveltekit"] },
  { name: "Redux", aliases: ["redux", "redux toolkit"] },
  { name: "Tailwind CSS", aliases: ["tailwind", "tailwindcss", "tailwind css"] },
  { name: "Bootstrap", aliases: ["bootstrap"] },
  { name: "jQuery", aliases: ["jquery"] },
  { name: "Vite", aliases: ["vite"] },
  { name: "Webpack", aliases: ["webpack"] },
  { name: "React Native", aliases: ["react native"] },
  { name: "Flutter", aliases: ["flutter"] },
  { name: "Material UI", aliases: ["material ui", "material-ui", "mui"] },
  { name: "shadcn/ui", aliases: ["shadcn", "shadcn/ui"] },
  { name: "Responsive design", aliases: ["responsive design", "responsive web design", "mobile first"] },
  { name: "Accessibility", aliases: ["accessibility", "a11y", "wcag"] },

  // Backend
  { name: "Node.js", aliases: ["node.js", "nodejs", "node"] },
  { name: "Express", aliases: ["express.js", "expressjs"], exactCase: ["Express"] },
  { name: "NestJS", aliases: ["nestjs", "nest.js"] },
  { name: "Django", aliases: ["django"] },
  { name: "Flask", aliases: ["flask"] },
  { name: "FastAPI", aliases: ["fastapi"] },
  { name: "Spring Boot", aliases: ["spring boot", "springboot"] },
  { name: "Laravel", aliases: ["laravel"] },
  { name: "Ruby on Rails", aliases: ["ruby on rails"], exactCase: ["Rails"] },
  { name: ".NET", aliases: [".net", "dotnet", "asp.net"] },
  { name: "GraphQL", aliases: ["graphql"] },
  { name: "REST APIs", aliases: ["rest api", "rest apis", "restful", "restful api", "restful apis"], exactCase: ["REST"] },
  { name: "gRPC", aliases: ["grpc"] },
  { name: "WebSockets", aliases: ["websocket", "websockets", "socket.io"] },
  { name: "Microservices", aliases: ["microservices", "microservice"] },
  { name: "Serverless", aliases: ["serverless"] },

  // Data
  { name: "PostgreSQL", aliases: ["postgresql", "postgres"] },
  { name: "MySQL", aliases: ["mysql"] },
  { name: "MongoDB", aliases: ["mongodb", "mongo"] },
  { name: "Redis", aliases: ["redis"] },
  { name: "SQLite", aliases: ["sqlite"] },
  { name: "Supabase", aliases: ["supabase"] },
  { name: "Firebase", aliases: ["firebase", "firestore"] },
  { name: "Prisma", aliases: ["prisma"] },
  { name: "Elasticsearch", aliases: ["elasticsearch"] },
  { name: "DynamoDB", aliases: ["dynamodb"] },
  { name: "Pandas", aliases: ["pandas"] },
  { name: "NumPy", aliases: ["numpy"] },
  { name: "Kafka", aliases: ["kafka"] },
  { name: "RabbitMQ", aliases: ["rabbitmq"] },

  // Cloud & DevOps
  { name: "AWS", aliases: ["aws", "amazon web services"] },
  { name: "Azure", aliases: ["azure"] },
  { name: "Google Cloud", aliases: ["gcp", "google cloud"] },
  { name: "Docker", aliases: ["docker"] },
  { name: "Kubernetes", aliases: ["kubernetes", "k8s"] },
  { name: "Terraform", aliases: ["terraform"] },
  { name: "CI/CD", aliases: ["ci/cd", "continuous integration", "continuous delivery", "continuous deployment"] },
  { name: "GitHub Actions", aliases: ["github actions"] },
  { name: "Jenkins", aliases: ["jenkins"] },
  { name: "Linux", aliases: ["linux"] },
  { name: "Nginx", aliases: ["nginx"] },
  { name: "Vercel", aliases: ["vercel"] },
  { name: "Git", aliases: ["git"] },
  { name: "GitHub", aliases: ["github"] },
  { name: "GitLab", aliases: ["gitlab"] },

  // Testing
  { name: "Jest", aliases: ["jest"] },
  { name: "Vitest", aliases: ["vitest"] },
  { name: "Cypress", aliases: ["cypress"] },
  { name: "Playwright", aliases: ["playwright"] },
  { name: "Selenium", aliases: ["selenium"] },
  { name: "Unit testing", aliases: ["unit testing", "unit tests", "unit test"] },
  { name: "TDD", aliases: ["tdd", "test driven development"] },

  // AI & data science
  { name: "Machine learning", aliases: ["machine learning"], exactCase: ["ML"] },
  { name: "Deep learning", aliases: ["deep learning"] },
  { name: "TensorFlow", aliases: ["tensorflow"] },
  { name: "PyTorch", aliases: ["pytorch"] },
  { name: "scikit-learn", aliases: ["scikit learn", "sklearn"] },
  { name: "NLP", aliases: ["nlp", "natural language processing"] },
  { name: "LLMs", aliases: ["llm", "llms", "large language model", "large language models"] },
  { name: "Generative AI", aliases: ["generative ai", "genai"] },
  { name: "Prompt engineering", aliases: ["prompt engineering"] },
  { name: "RAG", aliases: ["retrieval augmented generation"], exactCase: ["RAG"] },
  { name: "LangChain", aliases: ["langchain"] },

  // Practices & tools
  { name: "Agile", aliases: ["agile"] },
  { name: "Scrum", aliases: ["scrum"] },
  { name: "Jira", aliases: ["jira"] },
  { name: "Figma", aliases: ["figma"] },
  { name: "Data structures", aliases: ["data structures"] },
  { name: "Algorithms", aliases: ["algorithms"] },
  { name: "System design", aliases: ["system design"] },
  { name: "OOP", aliases: ["oop", "object oriented programming"] },
  { name: "Design patterns", aliases: ["design patterns"] },
  { name: "Web performance", aliases: ["web performance", "performance optimization", "core web vitals"] },
  { name: "SEO", aliases: ["seo"] },
  { name: "A/B testing", aliases: ["a/b testing", "a/b tests", "a/b test"] },
  { name: "OAuth", aliases: ["oauth", "oauth2"] },
  { name: "JWT", aliases: ["jwt", "json web token", "json web tokens"] },
  { name: "Excel", exactCase: ["Excel"] }, // not "you will excel at..."
  { name: "Power BI", aliases: ["power bi"] },
  { name: "Tableau", aliases: ["tableau"] },
  { name: "Android", aliases: ["android"] },
  { name: "iOS", aliases: ["ios"] },
];

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Build a pattern for one spelling. Spaces and hyphens are interchangeable, including the
 * typographic hyphens that look the same. The match must not sit inside a longer word: "Java" must not match
 * "JavaScript", and "Git" must not match "GitHub".
 */
function spellingPattern(spelling: string): string {
  const body = spelling
    .trim()
    .split(/[\s-]+/)
    .map(escapeRegExp)
    .join("[\\s\\u2010\\u2011-]+");
  return `(?<![A-Za-z0-9])${body}(?![A-Za-z0-9+#])`;
}

interface CompiledSkill {
  name: string;
  patterns: RegExp[];
}

/** Matches any of the spellings. The longest goes first, so "Tailwind CSS" is found as a whole and not just "Tailwind". */
const anyOf = (spellings: string[]) =>
  [...spellings]
    .sort((a, b) => b.length - a.length)
    .map(spellingPattern)
    .join("|");

function compile(skill: Skill): CompiledSkill {
  const patterns: RegExp[] = [];
  if (skill.aliases?.length) patterns.push(new RegExp(anyOf(skill.aliases), "i"));
  if (skill.exactCase?.length) patterns.push(new RegExp(anyOf(skill.exactCase)));
  return { name: skill.name, patterns };
}

const COMPILED = SKILLS.map(compile);

/** Short names mostly in capitals, like "IT" or "SAFe", only count when written that way: "it" and "safe" are everyday words. */
const isAcronym = (name: string) => name.length <= 4 && (name.match(/[A-Z]/g) ?? []).length * 2 > name.length;

/** Tools named after everyday words. Written with a capital, they only count with one: "balance sheets" aren't Google Sheets. */
const EVERYDAY_NAMES = new Set(
  (
    "access base box canvas chef connect cursor docs drive epic flow forms greenhouse lever linear make meet mode monday motion notion " +
    "outlook outreach planner puppet segment sheets sketch slack slides spark teams threads unity vault windows word workday zoom"
  ).split(" "),
);

export const isEverydayName = (name: string) => /^[A-Z]/.test(name) && EVERYDAY_NAMES.has(name.toLowerCase());

/** A skill that isn't in the dictionary because the visitor added it. It's looked for as they wrote it. */
function compileOwn(name: string): CompiledSkill {
  if (isEverydayName(name)) return compile({ name, exactCase: [name, name.toUpperCase()] });
  // "SOP" also finds "SOPs", and the other way round.
  const one = /^[A-Z][A-Z\d&-]+s$/.test(name) ? name.slice(0, -1) : name;
  const spellings = /^[A-Z][A-Z\d&-]+$/.test(one) ? [one, `${one}s`] : [one];
  return compile(isAcronym(one) ? { name, exactCase: spellings } : { name, aliases: spellings });
}

/**
 * Return the canonical names of every known skill mentioned in `text`, in dictionary order,
 * followed by those of the visitor's own skills that it mentions.
 */
export function findSkills(text: string, ownSkills: string[] = []): string[] {
  return [...COMPILED, ...ownSkills.map(compileOwn)]
    .filter(({ patterns }) => patterns.some((p) => p.test(text)))
    .map(({ name }) => name);
}

/** Capitals, spaces and hyphens don't make a different skill: "Material UI" is "material-ui". */
export function isSameSpelling(a: string, b: string): boolean {
  const simplify = (s: string) => s.trim().toLowerCase().replace(/[\s\u2010\u2011-]+/g, " ");
  return simplify(a) === simplify(b);
}

/** The dictionary's name for a skill, given any of its spellings. Null if the dictionary doesn't have it. */
export function knownSkill(spelling: string): string | null {
  const known = SKILLS.find(({ name, aliases = [], exactCase = [] }) =>
    [name, ...aliases, ...exactCase].some((s) => isSameSpelling(s, spelling)),
  );
  return known?.name ?? null;
}

/** A piece of a text, as in `text.slice(start, end)`. */
export interface TextRange {
  start: number;
  end: number;
}

/**
 * Every place where `text` mentions one of the named skills, in reading order.
 * Mentions that overlap, like React inside "React Native", come back as one.
 */
export function locateSkills(text: string, names: string[]): TextRange[] {
  const own = names.filter((name) => !SKILLS.some((skill) => skill.name === name)).map(compileOwn);
  const mentions = [...COMPILED.filter(({ name }) => names.includes(name)), ...own]
    .flatMap(({ patterns }) => patterns)
    .flatMap((pattern) => [...text.matchAll(new RegExp(pattern, `${pattern.flags}g`))])
    .map((match) => ({ start: match.index, end: match.index + match[0].length }))
    .sort((a, b) => a.start - b.start);

  const merged: TextRange[] = [];
  for (const mention of mentions) {
    const last = merged.at(-1);
    if (last && mention.start < last.end) last.end = Math.max(last.end, mention.end);
    else merged.push(mention);
  }
  return merged;
}
