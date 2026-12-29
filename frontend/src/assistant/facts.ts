/** Everything the assistant may state about the company comes from these shared files. */
import courses from "../../../shared/courses.json";
import services from "../../../shared/services.json";
import hire from "../../../shared/hire.json";
import agency from "../../../shared/agency.json";

import crm from "../../../shared/crm.json";

export { courses, services, hire, agency, crm };
/** The price is what the owner confirmed; the plan details are not published yet. */
export const crmPrice = `We offer ${crm.name} as a ${crm.per}ly subscription, starting from ${crm.from} per ${crm.per}.`;
export const EMAIL = "info@cloudlightsolutions.com";
export type Topic = { kind: "service" | "course" | "hire"; slug: string };
export const topicKey = (t: Topic) => `${t.kind}:${t.slug}`;
export function readTopic(key?: string): Topic | undefined {
  const [kind, slug] = (key ?? "").split(":");
  const list = kind === "service" ? services : kind === "course" ? courses : kind === "hire" ? hire : [];
  return list.some((x) => x.slug === slug) ? ({ kind, slug } as Topic) : undefined;
}
export const service = (slug: string) => services.find((s) => s.slug === slug)!;
export const course = (slug: string) => courses.find((c) => c.slug === slug)!;
export const role = (slug: string) => hire.find((h) => h.slug === slug)!;
export function topicName(t: Topic) {
  if (t.kind === "service") return service(t.slug).title;
  if (t.kind === "course") return `${course(t.slug).title} course`;
  return role(t.slug).title;
}
/** "a, b and c" */
export const list = (items: string[]) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
export const bullets = (items: string[]) => items.map((x) => `• ${x}`).join("\n");

const learning = /\b(courses?|learn|learning|learner|study|studying|syllabus|curriculum|modules?|class|classes|bootcamp|teach me|become|students?|trainer|tutorial|academy)\b/;
const hiring = /\b(hire|hiring|recruit|recruiting|recruitment|staffing|contractors?|freelancers?|resources?|staff|talent|manpower|augmentation)\b/;
const people = /\b(developers?|engineers?|consultants?|admins?|administrators?|architects?|testers?|specialists?|programmers?|experts?)\b/;
const wanting = /\b(need|want|looking for|find|get|provide|have|supply|require|give)\b/;

/** Names, most specific first. */
const names: [string, RegExp][] = [
  ["corporate-training", /\b(corporate training|(team|staff|employees?|company|corporate|workforce) (training|workshops?|bootcamps?)|train (my|our|the) (team|staff|employees|people|company)|training for (my|our) (team|staff|employees|company)|workshops?)\b/],
  ["corporate-training", /\b(sap|mulesoft) (training|course|class|classes)\b/],
  ["servicenow", /\b(servicenow|itsm|itom|cmdb|hrsd|csm)\b/],
  ["servicemax", /\b(servicemax|field service|asset 360|work orders?|dispatch|technicians?)\b/],
  ["salesforce", /\b(salesforce|sales cloud|service cloud|experience cloud|marketing cloud|agentforce|mulesoft|apex|lwc|lightning|soql|cpq)\b/],
  ["crm-erp-advisory", /\b(crm|erp|sap|advisory|which platform)\b/],
  ["quality-engineering", /\b(quality engineering|quality assurance|quality|testing|test automation|selenium|playwright|automation|bugs?|performance test\w*)\b/],
  ["full-stack", /\b(full stack|web ?apps?|web ?sites?|mobile apps?|web development|app development|(build|make|create|need|want|develop) (me |us )?(a |an |my |our )?(new )?(app|application|website|portal|software|product)|software development|apis?|react|angular|node|java|javascript|typescript|dotnet|frontend|backend|front end|back end|ecommerce)\b/],
];
const roleFor: Record<string, string> = {
  salesforce: "salesforce-developers",
  servicenow: "servicenow-developers",
  servicemax: "servicemax-consultants",
  "full-stack": "full-stack-developers",
  "quality-engineering": "full-stack-developers",
};

export function findTopic(q: string, learn = false): Topic | undefined {
  const exact = services.find((s) => q === s.title.toLowerCase());
  if (exact) return { kind: "service", slug: exact.slug };
  const wantsCourse = learn || learning.test(q);
  const slug = names.find(([, re]) => re.test(q))?.[0];
  if (slug === "corporate-training") return { kind: "service", slug };
  const wantsPeople = hiring.test(q) || (people.test(q) && wanting.test(q) && !wantsCourse);
  if (wantsPeople && !/\bbecome\b/.test(q)) {
    const match = slug && roleFor[slug];
    return match ? { kind: "hire", slug: match } : { kind: "service", slug: "it-staffing" };
  }
  if (/\b(ui ux|ux|ui|figma|wireframes?|designer|design course|prototyping)\b/.test(q)) return { kind: "course", slug: "ui-ux" };
  if (/\bpython\b/.test(q)) return { kind: "course", slug: "python" };
  if (/\b(mern|mongodb|mongo|express js)\b/.test(q)) return { kind: "course", slug: "mern-stack" };
  if (wantsCourse && slug === "salesforce") return { kind: "course", slug };
  if (wantsCourse && slug === "full-stack") return { kind: "course", slug: "mern-stack" };
  if (slug) return { kind: "service", slug };
  if (/\b(staffing|staff augmentation)\b/.test(q)) return { kind: "service", slug: "it-staffing" };
  if (/^(training|trainings)$/.test(q)) return { kind: "service", slug: "corporate-training" };
}
