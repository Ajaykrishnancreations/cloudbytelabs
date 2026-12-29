/** "I'm a lawyer, can I get a CRM?" Answers about a visitor's own line of work, for every service. */
import { crm, EMAIL, topicName, type Topic } from "./facts";

/** words people use | what we call them | what a CRM keeps for them | what a website or app could do */
const rows: [string, string, string, string][] = [
  ["lawyers?|advocates?|law firm|legal (firm|office)|attorney", "lawyers", "your clients, new enquiries, follow-ups and fees", "clients can book a consultation"],
  ["doctors?|physicians?|clinic|hospital|nursing home|surgeon", "doctors and clinics", "patient enquiries, call-backs and payments", "patients can book an appointment"],
  ["dentists?|dental( clinic)?", "dental clinics", "patient enquiries, check-up reminders and payments", "patients can book a visit"],
  ["pharmac(y|ist)|medical (shop|store)|chemist", "pharmacies", "customers, stock and bills", "customers can send an order"],
  ["teachers?|tutors?|tuition( cent(re|er))?|coaching( cent(re|er))?", "teachers and tuition centres", "student enquiries, follow-ups and fees", "students can enquire and join"],
  ["schools?|college|institute|training cent(re|er)|principal", "schools and institutes", "admission enquiries, follow-ups and fees", "parents can apply online"],
  ["shop ?keepers?|shop owner|(my|a|small|retail) (shop|store)|retailers?|supermarket|grocery|kirana", "shops", "customers, stock, quotations and bills", "customers can order online"],
  ["textiles?|boutique|garments?|tailor|clothing", "clothing businesses", "customers, stock, orders and bills", "you can show and sell your collection"],
  ["jewell?er(y|s)?|gold shop", "jewellers", "customers, enquiries, stock and bills", "you can show your designs"],
  ["restaurants?|hotels?|cafe|bakery|caterers?|catering|resort", "hotels and restaurants", "bookings, party enquiries and regular customers", "guests can book or order"],
  ["salon|parlou?r|spa|beautician|makeup artist", "salons", "customers, repeat visits and payments", "customers can book a slot"],
  ["gym|fitness|yoga|trainer at gym", "gyms", "member enquiries, renewals and payments", "members can join and book"],
  ["real estate|property (dealer|agent|business)|realtors?|brokers?", "real estate", "buyers, property enquiries, visits and follow-ups", "buyers can see your properties"],
  ["builders?|construction|building contractor|civil engineer|architects?( firm)?|interior(s| designer)?", "builders and designers", "enquiries, estimates, projects and payments", "you can show finished projects"],
  ["bike showroom|car showroom|showroom|(car|bike|vehicle|auto) (dealer|business|sales)|dealership|mechanic|garage|workshop owner", "vehicle dealers", "enquiries, test rides, quotations and bills", "customers can book a test ride or service"],
  ["manufacturers?|manufacturing|factory", "manufacturers", "dealers, orders, stock and payments", "dealers can place orders"],
  ["wholesalers?|wholesale|distributors?|distribution|traders?|trading business", "wholesalers and distributors", "dealers, price lists, stock and dues", "dealers can place orders"],
  ["farmers?|agriculture|agri business", "agriculture businesses", "buyers, orders, stock and payments", "buyers can contact you directly"],
  ["transport(er)?|logistics|travels|travel (agent|agency)|tour operator|taxi", "transport and travel businesses", "enquiries, trips, quotations and payments", "customers can book a trip"],
  ["accountants?|auditors?|chartered accountant|tax consultant", "accountants", "clients, due dates, follow-ups and fees", "clients can send documents and enquiries"],
  ["insurance (agent|agency|advisor|business)|loan agent|financial advisor", "insurance and finance agents", "customers, renewals and follow-ups", "customers can ask for a quote"],
  ["photographers?|event (planner|manager|management)|wedding planner|decorators?", "event businesses", "enquiries, dates, quotations and payments", "you can show your work and take bookings"],
  ["electricians?|plumbers?|carpenters?|(ac|appliance) (repair|service)|repair (shop|service)|service (centre|center)", "service businesses", "jobs, customers, visits and payments", "customers can book a visit"],
  ["ngo|trust|charity|non profit", "non-profits", "donors, volunteers and follow-ups", "people can donate or volunteer"],
  ["freelancers?|agency owner|marketing agency|digital agency", "freelancers and agencies", "clients, proposals, follow-ups and payments", "clients can see your work"],
  ["startup|start up|entrepreneur|founder|business ?(man|woman|owner)|small business|own (a |my )?business|(my|a) (business|company)", "growing businesses", "leads, customers, quotations and your team's work", "customers can find and contact you"],
];
const jobs = rows.map(([words, who, keeps, site]) => ({ match: new RegExp(`\\b(?:${words})\\b`), who, keeps, site }));
export const peopleWords = rows.map((r) => r[0]).join(" ");

const self = /\b(i am|we are|i run|we run|i own|we own|i have|we have|i work|my|our|for (a|an|my|our)?|as (a|an)|can (a|an)|is it for|useful (for|to)|(do|does) .* (get|use|need))\b/;
const unknownJob = /\b(?:i am (?:a|an)|i run (?:a|an|my)|i own (?:a|an)|we are (?:a|an)) ([a-z ]{3,28}?)(?= (?:so|can|do|and|is|will|but|need|want)\b|$)/;
const notAJob = /\b(student|fresher|graduate|beginner|developer|programmer|tester|engineer|software|manager|designer|human|person|robot|bot|bit|little|problem|project|question|website|app|system|crm|salesforce|servicenow|servicemax|erp|team|customer|user|new|big|fan|boy|girl|man|woman|idiot|friend)\b/;

/** One short answer: yes, what it would do for them, and the next step. */
export function forTheirWork(q: string, topic: Topic | undefined, crmTalk: boolean): { reply: string; chips: string[]; crm: boolean; who?: string; about?: string } | undefined {
  const job = jobs.find((j) => j.match.test(q));
  const named = /\b(crm|cogniz)\b/.test(q);
  if (job && !self.test(q) && !named) return;
  const other = job ? undefined : unknownJob.exec(q)?.[1];
  if (!job && (!other || notAJob.test(other))) return;
  const who = job?.who ?? "your kind of work";
  if (topic && !named && topic.slug !== "crm-erp-advisory") return { ...service(topic, who, job?.site ?? "customers can find and contact you"), crm: false, who, about: topic.kind === "service" ? topic.slug : topic.kind };
  if (named || crmTalk || topic)
    return {
      crm: true,
      who,
      reply: `Yes, you can! ${crm.name} works well for ${who}. It keeps ${job?.keeps ?? "your customers, follow-ups, quotations and payments"} in one place.\n\nIt costs ${crm.from} per person per month. Is it just for you, or for a team?`,
      chips: ["Can it be customised?", "CRM demo", "CRM price"],
    };
  return {
    crm: false,
    who,
    reply: `Nice to know! For ${who}, two things usually help most: a CRM that keeps ${job?.keeps ?? "your customers, follow-ups and payments"} in one place, and a website where ${job?.site ?? "customers can find and contact you"}.\n\nWhich one do you need?`,
    chips: ["CRM", "Build a website", "Our services"],
  };
}
function service(t: Topic, who: string, site: string) {
  const say: Record<string, string> = {
    "full-stack": `Yes, we can! For ${who}, we can build a website or app where ${site}.\n\nDo you have one already, or is this the first?`,
    "it-staffing": `Yes, we can find IT people for ${who} too, on contract, permanent or as a small team.\n\nWhich role do you need?`,
    "corporate-training": `Yes, we can train your team. We plan it around the tools you use.\n\nHow many people would join?`,
    "quality-engineering": `Yes, if you have an app or website, we can test it before your customers find the problems.\n\nIs it already live?`,
    salesforce: `Yes, ${who} can use Salesforce, and we can set it up around how you work. If you're a small team, our own ${crm.name} may be simpler and cheaper.\n\nHow many people would use it?`,
    servicenow: `Yes, we can set it up for you. ServiceNow suits bigger teams that handle many requests every day.\n\nHow many people are in your team?`,
    servicemax: `Yes, if you send technicians to customers, ServiceMax can plan their visits, and we can set it up.\n\nHow many technicians do you have?`,
  };
  if (t.kind === "course") return { reply: `Yes, you can join. The ${topicName(t)} starts from the basics, so your job doesn't matter.\n\nWould mornings or evenings suit you?`, chips: ["Class timings", "Course fees"] };
  const text = t.kind === "hire" ? `Yes, we can find ${topicName(t)} for you, whatever your business is.\n\nHow many people do you need?` : say[t.slug] ?? `Yes, that works for ${who} too. Tell me a little more about what you need.`;
  return { reply: text, chips: ["What does it cost?", "How do we start?", "Contact the team"] };
}

export const customWords = /\b(custom|customi[sz]\w*|personali[sz]\w*|modif(y|ied|ication)|(change|add|remove|edit|rename) .*(fields?|features?|stages?|screens?|forms?|logo|colou?rs?|names?)|(my|our) own (fields?|logo|design|format|process)|as per (my|our)( .*)?|according to (my|our)( .*)?|tailor(ed|made)|bespoke|extra features?|special (feature|requirement)s?)\b/;
/** Everything can be shaped to fit; on the CRM that is an extra charge. */
export function customise(topic: Topic | undefined, crmTalk: boolean): string {
  if (crmTalk || topic?.slug === "crm-erp-advisory")
    return `Yes, ${crm.name} can be customised for you. That's an extra cost on top of the monthly plan, and it depends on what you want changed.\n\nTell our team what you need at ${EMAIL} and they'll give you the price. What would you like to change?`;
  if (topic?.kind === "course") return `The course follows a set plan, but for a group we can arrange training around your needs. Write to ${EMAIL} and the team will help.`;
  return `Yes, ${topic ? `our ${topicName(topic)} work is` : "everything we do is"} planned around what you need. The cost depends on the work, so please write to ${EMAIL} with your list.\n\nWhat's the most important thing it should do?`;
}
