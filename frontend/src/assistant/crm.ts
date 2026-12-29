/** Cogniz CRM: answers, pictures and links. Facts are from the live site; plans and prices are in shared/crm.json. */
import { bullets, crm, EMAIL } from "./facts";

export type Picture = { src: string; alt: string; width: number; height: number; caption: string; href?: string };
export type Link = { label: string; href: string };
export type CrmReply = {
  /** Set when the price is worked out for a team, or listed for every plan. */
  people?: number;
  plans?: boolean; id: string; reply: string; images?: Picture[]; link?: Link; chips: string[] };

const live = (label: string, at = ""): Link => ({ label, href: crm.url + at });
const dashboard: Picture = {
  src: "/crm/cogniz-dashboard.webp",
  alt: "Cogniz CRM dashboard with the sales pipeline, win rate, open deals and deals at risk",
  width: 1440,
  height: 900,
  caption: "Cogniz CRM dashboard, sample data. Tap to open the live site",
  href: crm.url,
};
const both: Picture = {
  src: "/crm/cogniz-quotation-and-invoice.webp",
  alt: "A quote open in Cogniz CRM, with the quotation PDF and tax invoice it creates",
  width: 2000,
  height: 1538,
  caption: "Quotation and tax invoice, sample data. Tap to enlarge",
};
const quotation: Picture = {
  src: "/crm/sample-quotation.webp",
  alt: "Sample quotation with items, discount, tax and total",
  width: 960,
  height: 692,
  caption: "Sample quotation. Tap to enlarge",
};
const invoice: Picture = {
  src: "/crm/sample-tax-invoice.webp",
  alt: "Sample tax invoice with GSTIN, items, tax, amount paid and balance due",
  width: 960,
  height: 782,
  caption: "Sample tax invoice. Tap to enlarge",
};

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const overview = [
  `Yes, we have our own CRM, called ${crm.name}. It keeps your leads, customers, quotations and team in one place, from ${crm.from} per person per month.\n\nWhat kind of business is it for?`,
  `Our CRM is ${crm.name}. Every enquiry, follow-up, quotation and payment sits in one place. It starts from ${crm.from} per person per month.\n\nWhat do you do?`,
];

type Rule = {
  id: string;
  /** Clear enough on its own. */
  match?: RegExp;
  /** Only when the CRM is mentioned, or is what we were just talking about. */
  within?: RegExp;
  say: string[];
  images?: Picture[];
  link?: Link;
  chips?: string[];
};
const w = (s: string) => new RegExp(`\\b(?:${s})\\b`);
const demoWords = "demo|sample|example|samples|examples|specimen|dummy|model|format|template|pdf|picture|image|photo|screenshot|how (does|do|will) (it|a|an|the)?.*look|look like|looks like|show me|(can|could) i see";

export const crmRules: Rule[] = [
  {
    id: "crm:whatsapp",
    match: w("crm (whatsapp|integrations?|api)"),
    within: w("(have|has|support|supports|send|sends|connects?|with|integrat\\w*) (.* )?(whatsapp|sms|tally|email)|sms|integrat\\w*|connect|api|tally|secure|security|safe|backup|gst filing"),
    say: [`I'm not certain about that one, so I won't guess. Please ask the team at ${EMAIL}, and mention exactly what you need it to do. They'll give you a straight yes or no.`],
    link: live(`Open ${crm.name}`),
    chips: ["CRM features", "CRM price", "Contact the team"],
  },
  {
    id: "crm:dashboard",
    match: w("crm (dashboards?|reports?|screens?|screenshots?|pictures?|images?|photos?)|(screenshots?|pictures?|images?|photos?|look) of (your |the )?(crm|cogniz)|owner dashboard|sales dashboard"),
    within: w("dashboards?|reports?|charts?|screenshots?|pictures?|images?|photos?|screens?|look like|looks like|analytics"),
    say: [
      "This is the owner's dashboard. One look tells you the open deals, what you've won, your revenue, your win rate and which deals are slipping. You can build your own reports too.",
    ],
    images: [dashboard],
    link: live(`Open ${crm.name}`),
  },
  {
    id: "crm:features",
    match: w("what (can|does|will) (the |your |our )?(crm|cogniz)( crm)? (do|have|include|offer|cover)( .*)?"),
    within: w("features?|functions?|modules|what (can|does) (it|the crm|your crm|crm) (do|have|include)|what is (included|inside)|include[sd]?|capabilities|benefits?|advantages?"),
    say: [
      `Here's what ${crm.name} covers:\n\n${bullets(["Leads: every enquiry in one list, with an owner", "Follow-ups: dated reminders, and late ones stand out", "Pipeline: every deal and its stage", "Quotations, orders and tax invoices", "Payments, part payments and what's still due", "Products and stock", "Team roles, targets and a leaderboard", "Dashboards and your own reports"])}\n\nWhich of these gives you the most trouble today?`,
    ],
    link: live("See all features", "#features"),
    chips: ["Sample quotation", "Sample invoice", "CRM price", "CRM demo"],
  },
  {
    id: "crm:demo",
    match: w("crm (demo|trial|free trial|login|link|website|site|url|sign ?up)|(demo|trial|link|website|url) (of|for|to) (your |the |our )?(crm|cogniz)|(try|test|see|open|use) (your |the |our )?(crm|cogniz)( .*)?"),
    within: w("demo|trial|try it|see it|show me|login|sign ?up|link|website|live|get started|start|book( a)?( free)? call|register|create (an |my )?account"),
    say: [
      `You can look around the live site now, or create your CRM free. You pay only once your business is approved. There's a "Book a free call" button there too, if you'd like someone to show you.`,
    ],
    images: [dashboard],
    link: live(`Open ${crm.name}`),
    chips: ["CRM price", "CRM features", "Sample quotation"],
  },
  {
    id: "crm:follow-ups",
    match: w("crm follow ?ups?|follow ?ups? (in|with) (the |your )?crm|forget(ting)? to (follow up|call).*|miss(ed|ing)? (follow ?ups?|enquiries|leads|calls)"),
    within: w("follow ?ups?|reminders?|call back|calls?|tasks?|overdue|forget|missed"),
    say: ["Each follow-up is a task with a date and a person's name on it. Your team sees what's due today, and anything late stands out for the manager. So \"I forgot to call them\" stops being an excuse!"],
    link: live("See follow-ups", "#feature-followups"),
  },
  {
    id: "crm:leads",
    match: w("crm leads?|leads? (in|with) (the |your )?crm|(manage|track|capture|store|assign|save) (my |our |the |all )*(leads?|enquiries)( .*)?|visiting cards?"),
    within: w("leads?|enquir(y|ies)|assign|import|excel|spreadsheets?|sheets?|whatsapp|notebooks?|paper|diary|register"),
    say: ["Every enquiry goes into one list: the ones you add by hand, the ones from visiting cards and the ones from your website. Each lead has a source and an owner. Give it to a salesperson and they're told straight away."],
    link: live("See lead management", "#feature-leads"),
  },
  {
    id: "crm:pipeline",
    match: w("crm pipeline|pipeline (in|of) (the |your )?crm|cogniz pipeline"),
    within: w("pipelines?|deals?|opportunit(y|ies)|stages?|forecasts?|sales"),
    say: ["The pipeline shows every deal with its value, stage and expected closing date. You can use your own stages. It points out hot deals and stuck ones, and when one is lost you note the reason, so you learn from it."],
    link: live("See the sales pipeline", "#feature-pipeline"),
  },
  {
    id: "crm:targets",
    match: w("sales targets?|crm targets?|leader ?board|track (my |our )?(sales|targets?|performance)( .*)?"),
    within: w("targets?|performance|leader ?board|achievement|incentives?"),
    say: ["You set a monthly or quarterly target for each person and for the team. The CRM then shows what's closed against the target, the trend week by week, and a leaderboard. You'll know how the month is going before it ends."],
    link: live("See targets", "#feature-targets"),
  },
  {
    id: "crm:stock",
    match: w("stock (management|in crm|register|alerts?)|crm (stock|inventory|products?)|inventory( management| software| in crm)?|(manage|track) (my |our |the )?(stock|inventory|products?)"),
    within: w("stock|inventory|products?|catalogue?|price books?|warehouse|godown"),
    say: ["Your products, prices and stock sit together. You see what's on hand, what's promised to a customer and what's running low, and you can pick products straight into a quotation. The stock part works when those modules are switched on for your business."],
    link: live("See products and stock", "#feature-stock"),
  },
  {
    id: "crm:team",
    match: w("crm (users?|roles?|permissions?|team|employees|staff)|(multiple|many) (users|employees) (in|on) (the |your )?crm|(manage|track) (my |our |multiple )*(employees|salespeople|sales team|sales staff)( .*)?"),
    within: w("(multiple |many |my |our |add |more )?(employees?|users?|salespe(ople|rson)|staff|team|managers?)|roles?|permissions?|access|who can see( .*)?"),
    say: ["You add people by mobile number and give each one a role. A salesperson sees their own work, a manager sees the team, and you see everything. You decide what each role can view and change."],
    link: live("See team features", "#feature-team"),
  },
  {
    id: "crm:mobile",
    within: w("mobile|phones?|tablets?|laptop|computer|browser|android|iphone|app|install|download|offline"),
    say: ["Yes, it runs in the browser on phones, tablets and computers, and the screens fit whatever you're using. There's nothing you have to install."],
    link: live(`Open ${crm.name}`),
  },
  {
    id: "crm:industries",
    within: w("industr(y|ies)|my business|my shop|shops?|stores?|retail|showroom|dealers?|dealership|automotive|bikes?|cars?|wholesale|distribut\\w*|manufactur\\w*|factory|agriculture|farm\\w*|transport|logistics|real estate|property|construction|builders?|education|schools?|college|institute|healthcare|hospitals?|clinic|hospitality|hotels?|restaurants?|finance|insurance|legal|lawyers?|salon|beauty|spa|small (business|company|shop)|startup|suitable"),
    say: [
      `It should fit. When you sign up you choose your industry, and the CRM comes with the right fields and words for your trade. It covers ${crm.industries.slice(0, 12).join(", ").toLowerCase()} and more.\n\nSmall teams feel the difference quickly, because nothing depends on one person remembering. What do you sell?`,
    ],
    images: [dashboard],
    link: live("See industries", "#industries"),
  },
];

const quoteWord = /\b(quotations?|quotes?|estimates? (pdf|format|template|sample))\b/;
const invoiceWord = /\b(invoices?|invoicing|billing|bills? (format|sample|book|software|pdf)|(demo|sample|example|make|create|gst|customer) bills?)\b/;
const demo = w(demoWords);
const namesCrm = /\b(crm|cogniz)\b/;
/** "Send me a quotation for a website" is asking our price, not about the CRM. */
const wantsOurQuote = /\b((get|give|send|want|need|share)( me| us)?( a| the| your)? (quotations?|quotes?) (for|from|on)|(quotations?|quotes?) for (a|my|our|the|this)|your (quotations?|quotes?)|(get|request) a (quotations?|quotes?)$)/;
const priceWord = /\b(prices?|pricing|costs?|costing|fees?|charges?|how much|budget|rates?|subscriptions?|plans?|monthly|yearly|annual|pay|payment plans?|499|discounts?|cheap\\w*|expensive|free)\b/;
const peopleCount = /\b(\d{1,4}) (more )?(people|persons?|users?|members?|employees|staff|seats|licen[cs]es|salespe(ople|rson))\b/;
const notCrm = /\b(what is (a |an )?(crm|lead|opportunity|pipeline|account|case|field|object|report|dashboard|api)s?|difference|vs|erp|salesforce|servicenow|servicemax|courses?|learn|hire|hiring|developers?|website|advisory)\b/;

const reply = (id: string, text: string, extra: Partial<CrmReply> = {}): CrmReply => ({
  id,
  reply: text,
  chips: ["CRM features", "CRM price", "CRM demo", "Contact the team"],
  ...extra,
});

export function crmAnswer(q: string, pick: (options: string[]) => string, talkingCrm: boolean, last?: string): CrmReply | undefined {
  const named = namesCrm.test(q);
  const here = named || talkingCrm;

  // Quotations and invoices: a sample when they ask to see one, otherwise the whole picture.
  const quote = quoteWord.test(q) && !/configure price|motivation|quotes? (of|by)|(love|life|funny|inspir\w*|good) quotes?/.test(q) && (named || demo.test(q) || !wantsOurQuote.test(q));
  const bill = invoiceWord.test(q);
  const bareDemo = /^((show|send|give|see|can i see|can you (show|send)|i want( to see)?|need)( me)?( a| an| the| one| some)? ?)?(demo|sample|example|samples|format|template|pdf|picture|image|one|it)( please)?$/.test(q);
  const wantsSample = demo.test(q) || (bareDemo && /^crm:(quotation|invoice|papers|sample)/.test(last ?? ""));
  if (quote || bill || (bareDemo && wantsSample && /^crm:(quotation|invoice|papers|sample)/.test(last ?? ""))) {
    const showQuote = quote || (!bill && last !== "crm:invoice");
    const showBill = bill || (!quote && last !== "crm:quotation");
    if (wantsSample)
      return reply(
        showQuote && showBill ? "crm:sample-both" : showQuote ? "crm:sample-quotation" : "crm:sample-invoice",
        showQuote && showBill
          ? "Sure, here's one of each. The quotation goes to the customer first. Once they accept, it becomes the tax invoice, with the payment and balance on it.\n\nThe names and numbers are only samples."
          : showQuote
            ? "Sure, here's a sample quotation. It has your business details and GSTIN, the items, discount, tax, the total, and the date it's valid until.\n\nThe names and numbers are only samples."
            : "Sure, here's a sample tax invoice. It has your GSTIN, the items with tax, and at the bottom what's been paid and what's still due.\n\nThe names and numbers are only samples.",
        {
          images: [...(showQuote ? [quotation] : []), ...(showBill ? [invoice] : [])],
          link: live("See how it's made", showQuote ? "#feature-quotations" : "#feature-billing"),
          chips: [showQuote && showBill ? "CRM features" : showQuote ? "Sample invoice" : "Sample quotation", "CRM price", "CRM demo"],
        },
      );
    const text =
      quote && bill
        ? `A quotation is the price you offer before a sale. An invoice is the bill after the customer says yes. In ${crm.name}, an accepted quotation turns into the invoice.`
        : quote
          ? `A quotation tells your customer what they'll get and what it costs, before they decide. In ${crm.name} you pick the products, add discount and tax, and download the PDF.`
          : `An invoice is the bill for a sale. In ${crm.name} it's made from the accepted quotation, with your GSTIN on it, and you can see who still has to pay.`;
    return reply(quote && bill ? "crm:papers" : quote ? "crm:quotation" : "crm:invoice", `${text}\n\nWant to see a sample?`, {
      images: [both],
      link: live("See it in the CRM", quote ? "#feature-quotations" : "#feature-billing"),
      chips: ["Sample quotation", "Sample invoice", "CRM price", "CRM demo"],
    });
  }

  if (!here || (notCrm.test(q) && !/\b(your|our) crm\b|cogniz/.test(q))) {
    const clear = crmRules.find((r) => r.match?.test(q));
    return clear && !notCrm.test(q) ? make(clear) : undefined;
  }
  // "phone number" and "your email" are about reaching us, even in the middle of CRM talk.
  if (!named && /\b(your (email|phone|number|address|name)|phone number|contact|whatsapp number|call (you|me)|reach you)\b/.test(q)) return;
  const people = /\b(just|only) (me|for me|one|myself)\b/.test(q) ? 1 : Number(peopleCount.exec(q)?.[1] ?? 0);
  if (priceWord.test(q) && !/\bfree (call|trial)\b/.test(q) || people) {
    const [month, , , year] = crm.plans;
    const wantsPlans = /\b(plans?|all|yearly|annual|year|3|6|12|months|packages?|discounts?|cheap\w*)\b/.test(q);
    const text = people
      ? `For ${people} ${people === 1 ? "person" : "people"}, it's ${rupees(people * month.price)} for one month, or ${rupees(people * year.price)} for a full year.`
      : wantsPlans
        ? `Prices are per person:\n\n${bullets(crm.plans.map((p) => `${p.months} month${p.months > 1 ? "s" : ""}: ${rupees(p.price)}`))}\n\nHow many people would use it?`
        : `${crm.name} is ${rupees(month.price)} per person per month. Take a year and it's ${rupees(year.price)}, about ${rupees(Math.floor(year.price / 12))} a month.\n\nHow many people would use it?`;
    return reply("crm:price", text, { people: people || undefined, plans: wantsPlans, link: live("See the plans", "#pricing"), chips: ["CRM plans", "Can it be customised?", "CRM demo", "Contact the team"] });
  }
  const rule = crmRules.find((r) => r.match?.test(q)) ?? crmRules.find((r) => r.within?.test(named ? q.replace(namesCrm, " ") : q));
  if (rule) return make(rule);
  // "crm", "tell me about your crm", "i need a crm": the overview with the dashboard.
  if (named) return reply("crm:overview", pick(overview), { images: [dashboard], link: live(`Open ${crm.name}`) });

  function make(r: Rule) {
    return reply(r.id, pick(r.say), { images: r.images, link: r.link, ...(r.chips && { chips: r.chips }) });
  }
}
/** "yes" or "tell me more" straight after a CRM answer. */
export const crmNext = (last: string) =>
  /^crm:(quotation|papers)$/.test(last) ? "sample quotation and invoice" : last === "crm:invoice" ? "sample invoice" : last === "crm:features" ? "crm demo" : "crm features";
/** The dashboard goes with any explanation of what a CRM is. */
export const withDashboard = { images: [dashboard], link: live(`Open ${crm.name}`), chips: ["CRM features", "CRM price", "Sample quotation", "CRM demo"] };
