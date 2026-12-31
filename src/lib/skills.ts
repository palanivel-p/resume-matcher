/**
 * A hand-curated skill dictionary. Words that job posts often use for something else, such as "logistics" or
 * "GDPR" in the small print, are left out: visitors can add those themselves.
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

  // Sales & customers
  { name: "Salesforce", aliases: ["salesforce", "sfdc"] },
  { name: "HubSpot", aliases: ["hubspot"] },
  { name: "Zendesk", aliases: ["zendesk"] },
  { name: "CRM", aliases: ["crm", "customer relationship management"] },
  { name: "Lead generation", aliases: ["lead generation", "lead gen", "generating leads", "generated leads"] },
  { name: "Cold calling", aliases: ["cold calling", "cold calls", "cold call"] },
  { name: "Prospecting", aliases: ["prospecting"] },
  { name: "Account management", aliases: ["account management"] },
  { name: "Negotiation", aliases: ["negotiation", "negotiations", "negotiating"] },
  { name: "Upselling", aliases: ["upselling", "upsell", "cross selling", "cross sell"] },
  { name: "Customer service", aliases: ["customer service"] },
  { name: "Cash handling", aliases: ["cash handling", "handling cash", "handled cash", "cash register"] },
  { name: "Point of sale", aliases: ["point of sale", "pos system", "pos systems"], exactCase: ["EPOS"] },
  { name: "Merchandising", aliases: ["merchandising"] },

  // Marketing & design
  { name: "Digital marketing", aliases: ["digital marketing"] },
  { name: "Content marketing", aliases: ["content marketing"] },
  { name: "Social media marketing", aliases: ["social media marketing", "social media management", "social media strategy", "social media campaigns", "social media content", "social media channels", "social media accounts"] }, // not "follow us on social media"
  { name: "Email marketing", aliases: ["email marketing"] },
  { name: "Paid advertising", aliases: ["ppc", "pay per click", "paid search", "paid social", "paid media"], exactCase: ["SEM"] },
  { name: "Google Analytics", aliases: ["google analytics", "ga4"] },
  { name: "Google Ads", aliases: ["google ads", "adwords"] },
  { name: "Meta Ads", aliases: ["meta ads", "facebook ads"] },
  { name: "Mailchimp", aliases: ["mailchimp"] },
  { name: "Copywriting", aliases: ["copywriting"] },
  { name: "Market research", aliases: ["market research"] },
  { name: "Event planning", aliases: ["event planning", "event management"] },
  { name: "E-commerce", aliases: ["e commerce", "ecommerce"] },
  { name: "Shopify", aliases: ["shopify"] },
  { name: "WordPress", aliases: ["wordpress"] },
  { name: "Graphic design", aliases: ["graphic design"] },
  { name: "Video editing", aliases: ["video editing"] },
  { name: "Photoshop", aliases: ["photoshop"] },
  { name: "Illustrator", aliases: ["adobe illustrator"], exactCase: ["Illustrator"] },
  { name: "InDesign", aliases: ["indesign"] },
  { name: "Premiere Pro", aliases: ["premiere pro"] },
  { name: "After Effects", exactCase: ["After Effects"] },
  { name: "Canva", aliases: ["canva"] },
  { name: "AutoCAD", aliases: ["autocad"] },
  { name: "SolidWorks", aliases: ["solidworks"] },

  // Finance & accounting
  { name: "QuickBooks", aliases: ["quickbooks"] },
  { name: "Xero", aliases: ["xero"] },
  { name: "SAP", exactCase: ["SAP"] },
  { name: "NetSuite", aliases: ["netsuite"] },
  { name: "Bookkeeping", aliases: ["bookkeeping"] },
  { name: "Accounts payable", aliases: ["accounts payable"] },
  { name: "Accounts receivable", aliases: ["accounts receivable"] },
  { name: "Payroll", aliases: ["payroll"] },
  { name: "Reconciliation", aliases: ["reconciliation", "reconciliations", "reconciling", "reconciled"] },
  { name: "Financial reporting", aliases: ["financial reporting", "financial reports", "financial statements"] },
  { name: "Financial modelling", aliases: ["financial modelling", "financial modeling", "financial model", "financial models"] },
  { name: "Budgeting", aliases: ["budgeting", "budget management", "managing budgets", "managed budgets"] },
  { name: "Forecasting", aliases: ["forecasting", "forecasts"] },
  { name: "Auditing", aliases: ["auditing", "internal audit", "internal audits", "external audit", "external audits"] },
  { name: "Tax returns", aliases: ["tax returns", "tax return", "tax preparation", "tax compliance"] },
  { name: "GAAP", aliases: ["gaap"] },
  { name: "IFRS", aliases: ["ifrs"] },
  { name: "Risk management", aliases: ["risk management", "risk assessment", "risk assessments"] },

  // Office & management
  { name: "Microsoft Word", aliases: ["microsoft word", "ms word"] },
  { name: "PowerPoint", aliases: ["powerpoint"] },
  { name: "Outlook", aliases: ["microsoft outlook", "ms outlook"] },
  { name: "Microsoft Office", aliases: ["microsoft office", "ms office", "office 365", "microsoft 365"] },
  { name: "Google Sheets", aliases: ["google sheets"] },
  { name: "Google Workspace", aliases: ["google workspace", "g suite"] },
  { name: "Data entry", aliases: ["data entry"] },
  { name: "Data analysis", aliases: ["data analysis", "analysing data", "analyzing data", "analysed data", "analyzed data"] },
  { name: "Project management", aliases: ["project management"] },
  { name: "Stakeholder management", aliases: ["stakeholder management", "managing stakeholders", "stakeholder engagement"] },
  { name: "Change management", aliases: ["change management"] },
  { name: "Process improvement", aliases: ["process improvement", "process improvements", "continuous improvement"] },
  { name: "PMP", exactCase: ["PMP"] },
  { name: "PRINCE2", aliases: ["prince2"] },
  { name: "Asana", aliases: ["asana"] },
  { name: "Trello", aliases: ["trello"] },

  // People & law
  { name: "Full-cycle recruiting", aliases: ["full cycle recruiting", "full cycle recruitment"] }, // not "our Talent Acquisition team"
  { name: "Employee relations", aliases: ["employee relations"] },
  { name: "Performance management", aliases: ["performance management"] },
  { name: "Employment law", aliases: ["employment law", "labor law", "labour law"] },
  { name: "Workday", exactCase: ["Workday"] },
  { name: "Contract management", aliases: ["contract management", "contract drafting", "drafting contracts", "drafted contracts"] },
  { name: "Regulatory compliance", aliases: ["regulatory compliance"] },
  { name: "Legal research", aliases: ["legal research"] },

  // Health & care
  { name: "Patient care", aliases: ["patient care"] },
  { name: "Nursing", aliases: ["nursing", "registered nurse"] },
  { name: "Medication administration", aliases: ["medication administration", "administering medication", "administered medication", "medication management"] },
  { name: "Electronic health records", aliases: ["electronic health records", "electronic health record", "electronic medical records", "electronic medical record"], exactCase: ["EHR", "EMR"] },
  { name: "Vital signs", aliases: ["vital signs"] },
  { name: "Infection control", aliases: ["infection control", "infection prevention"] },
  { name: "First aid", aliases: ["first aid"] },
  { name: "CPR", aliases: ["cardiopulmonary resuscitation"], exactCase: ["CPR"] },
  { name: "Basic life support", aliases: ["basic life support"], exactCase: ["BLS"] },
  { name: "Wound care", aliases: ["wound care"] },
  { name: "Phlebotomy", aliases: ["phlebotomy", "venipuncture"] },
  { name: "Care planning", aliases: ["care planning", "care plans"] },
  { name: "Safeguarding", exactCase: ["Safeguarding"] },
  { name: "Medical terminology", aliases: ["medical terminology"] },
  { name: "Clinical trials", aliases: ["clinical trials", "clinical trial"] },
  { name: "HIPAA", aliases: ["hipaa"] },

  // Teaching
  { name: "Lesson planning", aliases: ["lesson planning", "lesson plans", "lesson plan"] },
  { name: "Classroom management", aliases: ["classroom management"] },
  { name: "Curriculum development", aliases: ["curriculum development", "curriculum design"] },
  { name: "Special education", aliases: ["special education"] },
  { name: "Tutoring", aliases: ["tutoring"] },

  // Hospitality, logistics & trades
  { name: "Food safety", aliases: ["food safety", "food hygiene", "haccp"] },
  { name: "Inventory management", aliases: ["inventory management", "inventory control", "stock management", "stock control"] },
  { name: "Supply chain management", aliases: ["supply chain management", "managing supply chains"] },
  { name: "Order picking", aliases: ["order picking", "picking and packing", "pick and pack"] },
  { name: "Forklift", aliases: ["forklift"] },
  { name: "Health and safety", aliases: ["health and safety", "health & safety", "osha"] },
  { name: "Quality assurance", aliases: ["quality assurance"], exactCase: ["QA"] },
  { name: "Quality control", aliases: ["quality control"] },
  { name: "Six Sigma", aliases: ["six sigma"] },
  { name: "Lean manufacturing", aliases: ["lean manufacturing"] },
  { name: "Preventive maintenance", aliases: ["preventive maintenance", "preventative maintenance"] },
  { name: "CNC", aliases: ["cnc"] },
  { name: "Welding", aliases: ["welding"] },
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
