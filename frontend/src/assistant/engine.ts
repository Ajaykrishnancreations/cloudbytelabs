import { crmAnswer, crmNext, crmRules, withDashboard, type CrmReply, type Link, type Picture } from "./crm";
import { courses, EMAIL, findTopic, readTopic, services, topicKey, topicName, type Topic } from "./facts";
import { customise, customWords, forTheirWork, peopleWords } from "./people";
import { explain, knownNames, restOf } from "./knowledge";
import { inTheirWords, isLang, nativeName, otherLanguages, packs, pressed, fromRoman, scriptOf, toEnglish, wantsLanguage, type Lang } from "./local";
import { describe, MAIN, more, siteIntents, topicChips, type Intent } from "./site";
import { chatter, manners, type Talk } from "./talk";
import { makeUnderstand } from "./understand";

export type { Link, Picture };
export { summarise, type Turn } from "./summary";
export type Context = {
  topic?: string;
  last?: string;
  misses: number;
  extras: number;
  /** Visitor messages so far, and how asking for their contact details has gone. */
  turns?: number;
  name?: string;
  asked?: number;
  askedAt?: number;
  contact?: "given" | "declined";
  /** The language they chose in the chat, by asking for it or by writing in it. */
  lang?: Lang | "en";
  /** Our last reply in English, which the engine reasons with. */
  heard?: string;
};
/** What a reply is about, for saying it in another language. */
export type Note = { more?: boolean; rest?: boolean; question?: boolean; greeted?: boolean; aside?: boolean; askName?: boolean; plans?: boolean; people?: number; sum?: string; who?: string; about?: string };
export type Ask = { message: string; language: string; history: { role: string; content: string }[]; context?: Partial<Context>; /** Nothing in the message could be read. */ unread?: boolean };
export type Answer = { reply: string; images?: Picture[]; link?: Link; suggestions: string[]; context: Context; intent: string; mode: "guide"; contact?: { phone?: string; email?: string; other?: string }; note?: Note };

/** Words worth correcting a typo into: our own names plus every plain word in the patterns. */
const vocabulary = new Set<string>();
const learned = /\b(learn|learning|course|courses|class|classes|syllabus|curriculum|become|hire|hiring|recruit|need (a|an|some|\d+)|looking for|study)\b/;
const learnWords = (text: string) => {
  for (const w of text.toLowerCase().match(/[a-z]{3,}/g) ?? []) vocabulary.add(w);
};
for (const s of services) learnWords(`${s.title} ${s.tags.join(" ")}`);
for (const c of courses) learnWords(`${c.title} ${c.technologies.join(" ")}`);
learnWords("salesforce servicenow servicemax mulesoft agentforce staffing developer developers engineer engineers consultant consultants administrator architect tester hiring recruit recruitment website application implementation integration support maintenance company cloudlight angular javascript typescript selenium playwright cogniz quotation quotations quote invoice invoices invoicing billing sample customised customized customisation skip");
learnWords(peopleWords);
for (const r of crmRules) for (const re of [r.match, r.within]) if (re) learnWords(re.source.replace(/\\[bwd]/g, " "));
for (const n of knownNames) learnWords(n);
for (const i of [...siteIntents, ...manners, ...chatter]) learnWords(i.match.source.replace(/\\[bwd]/g, " "));
export const understand = makeUnderstand(vocabulary);

const distress = /\b(kill (my ?self|me)|suicide|suicidal|end (my|it) (life|all)|want to die|wish i was dead|do not want to (live|be alive)|hurt(ing)? my ?self|harm(ing)? my ?self|self harm|no reason to live|better off dead)\b/;
const abuse = /\b(fuck\w*|shit|bitch|bastard|asshole|dick|slut|whore|porn|sex|nude|nudes|otha|punda|chutiya|madarchod|bhosdi\w*)\b/;
const moreWords = /^((ok |yes |and |please |can you |could you )*((tell|give|show|explain|share)( me)?( some| a bit| a little)? (more|details?|in detail)|more|(more |full |further )?(details?|info|information)|explain( it| that| this| more)?|elaborate|go on|continue|what else|anything else|know more|i want to know more|yes|sure|ok|interested|i am interested|sounds good)( please| about (it|this|that))?)$/;
const openers = /^((hi|hey|hello|good (morning|afternoon|evening)|there|please|ok|so|well|and|yes) )+/;
const curious = /^(who|what|when|where|why|how|which|can|could|do|does|did|is|are|will|would|should|tell|explain|give|show|write|solve)\b/;

const missOnce = [
  "Sorry, I didn't quite catch that. Could you say it in a different way? Or pick one of these.",
  "Hmm, I'm not sure I followed. Is it about a project, hiring someone, or a course?",
  "I think I missed your meaning there. Can you give me a few more words?",
];
const missQuestion = [
  "Good question, but that one's outside what I know. I'm best with software projects, IT hiring and courses. Is it linked to any of those?",
  "I honestly don't know that one, and I don't want to make something up. Can I help with a project, a hire or a course?",
  "You've got me there! I mostly know this company and its work. Want to try me on that?",
];
const missTwice = [
  `I'm still not getting it, sorry. You can try once more in simple words, or write to ${EMAIL} and a real person will help you.`,
  `That's a tricky one for me. If it's important, the team at ${EMAIL} will know. Otherwise, one of these might be what you're after.`,
];
const handOff = [
  `I don't want to keep you going in circles. Please email ${EMAIL} with your question, and someone from the team will answer you properly, usually within one working day.`,
  `This really needs a person, not a robot. Write to ${EMAIL} and tell them what you asked me. They'll take good care of it.`,
  `I've reached the end of what I know here, sorry! Please contact ${EMAIL} and the team will help you from there.`,
];

/** The longest match wins, so "good job" beats "job"; a match of the whole message wins outright. */
function best<T extends { match: RegExp }>(q: string, intents: T[]): { hit?: T; score: number } {
  let hit: T | undefined;
  let score = 0;
  for (const i of intents) {
    const m = i.match.exec(q);
    if (!m) continue;
    // "course fees" is about fees: the general lists only win when nothing sharper fits.
    const general = "id" in i && /^(courses|services|company)$/.test(String(i.id)) ? 0.3 : 1;
    const s = m[0].length === q.length ? 100 + m[0].length * general : m[0].length * general;
    if (s > score) [hit, score] = [i, s];
  }
  return { hit, score };
}
function sum(raw: string) {
  const m = /^(?:what(?:'s| is)?|calculate|solve|how much is)?\s*(-?\d{1,9}(?:\.\d+)?)\s*([+\-*x×/÷])\s*(-?\d{1,9}(?:\.\d+)?)\s*[=?]*\s*$/i.exec(raw.trim());
  if (!m) return;
  const [a, b] = [Number(m[1]), Number(m[3])];
  const value = m[2] === "+" ? a + b : m[2] === "-" ? a - b : /[*x×]/i.test(m[2]) ? a * b : b === 0 ? undefined : a / b;
  return value === undefined ? "Dividing by zero? Even robots aren't allowed to do that!" : `That's ${Number(value.toFixed(4))}. Sums I can do! Anything else?`;
}

const emailIn = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/;
/** A phone number typed any usual way: 98765 43210, +91-98765-43210. */
function phoneIn(text: string) {
  for (const m of text.match(/\+?\d[\d ()-]{7,20}\d/g) ?? []) {
    const digits = m.replace(/\D/g, "");
    if (digits.length >= (m.startsWith("+") ? 8 : 10) && digits.length <= 15) return m.trim();
  }
}
const profile = /(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com|instagram\.com|facebook\.com|fb\.com|t\.me|telegram\.me|wa\.me|x\.com|twitter\.com)\/[^\s,]+/i;
const handle = /(?:^|\s)(@[\w.]{3,30})\b/;
const account = /^(?:(?:hi|yes|ok|sure|contact me on|reach me (?:on|at)|message me on|my|here is my)\s+)*((?:insta(?:gram)?|telegram|linkedin|skype|facebook|twitter|snapchat|discord|teams|whatsapp)(?:\s+(?:id|username|handle|account|name))?\s*(?:is|:|-)?\s*@?[\w.-]{3,40})$/i;
/** Any other way to reach them: a profile link, @name, "my instagram is ravi.k". */
function otherIn(raw: string, invited: boolean) {
  const link = profile.exec(raw)?.[0];
  if (link) return link.slice(0, 120);
  if (!invited && !/^(my|contact me|reach me|message me)\b/i.test(raw)) return;
  return (handle.exec(raw)?.[1] ?? account.exec(raw)?.[1])?.slice(0, 120);
}
const askFor = [
  "May I have your phone number or email, so our team can reach you? You can skip this if you like.",
  "If you'd like our team to follow up, just type your phone number or email here.",
];
/** Moments when nobody wants to be asked for a phone number. */
const badMoment = /^(distress|abuse|sad|angry|criticism|stress|tired|bye|night|wait|contact|phone|location|privacy|paid|language|translate|joke|name|your-name|contact-|maths|emoji)/;

/** One reply, plus the running notes: who they are, and when to ask how to reach them. */
export function answer(ask: Ask): Answer {
  const before = ask.context ?? {};
  const turns = (before.turns ?? 0) + 1;
  const asking = wantsLanguage(ask.message);
  const lang: Lang | "en" = (asking !== "ask" ? asking : undefined) ?? scriptOf(ask.message) ?? before.lang ?? (isLang(ask.language) ? ask.language : "en");
  const a = asking ? language(ask, asking, lang) : lang === "en" ? respond(ask) : translated(ask, lang);
  // The site's own language needs no note; a language picked in the chat does.
  const chosen = before.lang ?? (lang === (isLang(ask.language) ? ask.language : "en") ? undefined : lang);
  const context: Context = { turns, name: before.name, asked: before.asked, askedAt: before.askedAt, contact: before.contact, ...a.context, lang: chosen && lang };
  const asked = context.asked ?? 0;
  const business = /^(crm:|service:|hire:|course:|know:|price|start|details|duration|profiles|course-fees|work|customise|fees|handoff)/.test(a.intent);
  // With the first reply. Once more later, never a third time, and never after a "no".
  const due = asked === 0 ? true : asked === 1 && business && turns - (context.askedAt ?? 0) >= 6;
  if (!context.contact && due && !badMoment.test(a.intent)) {
    // Two questions in one breath is one too many: ours replaces the closing one.
    const body = a.reply.replace(/(^|\n+|(?<=[.!।]) )[^.!?।\n]*\?$/, "").trim();
    a.reply = `${body}${body ? "\n\n" : ""}${lang === "en" ? askFor[Math.min(asked, 1)] : packs[lang].say["ask-contact"][0]}`;
    a.suggestions = [lang === "en" ? "Skip" : packs[lang].chips.Skip, ...a.suggestions].slice(0, 4);
    context.asked = asked + 1;
    context.askedAt = turns;
  }
  return { ...a, context };
}
/** Something we haven't just said, if there is a choice. */
function choose(options: string[], said: string[]) {
  const fresh = options.filter((o) => !said.some((s) => s.includes(o)));
  const pool = fresh.length ? fresh : options;
  return pool[Math.floor(Math.random() * pool.length)];
}
const spoken = (ask: Ask) => ask.history.filter((m) => m.role === "assistant").map((m) => m.content);
/** "Can we talk in Tamil?" is answered in Tamil, with the other languages one tap away. */
function language(ask: Ask, asking: Lang | "en" | "ask", lang: Lang | "en"): Answer {
  const key = asking === "ask" ? "languages" : "language";
  const reply =
    lang !== "en" ? packs[lang].say[key][0]
    : asking === "ask" ? "I can chat in five languages: English, தமிழ், हिंदी, മലയാളം and ಕನ್ನಡ. Which one is easiest for you?"
    : "Sure, let's talk in English! What can I help you with?";
  return { reply, suggestions: otherLanguages(lang), context: { misses: 0, extras: 0, topic: ask.context?.topic, last: ask.context?.last, heard: ask.context?.heard }, intent: "language", mode: "guide" };
}
/** Works the answer out in English, then says it in their language. */
function translated(ask: Ask, lang: Lang): Answer {
  const said = spoken(ask);
  const heard = ask.context?.heard;
  const button = pressed(ask.message, lang);
  const native = !button && scriptOf(ask.message) !== undefined;
  const read = native ? toEnglish(ask.message, scriptOf(ask.message)!) : { text: button ?? fromRoman(ask.message, lang), found: 1 };
  const name = native ? nativeName(ask.message, !read.text && /(What should I call you|And you are)\?/.test(heard ?? "")) : undefined;
  const english = respond({
    ...ask,
    message: name ? "my name is friend" : read.text,
    language: "en",
    history: heard ? [{ role: "assistant", content: heard }] : [],
    unread: !name && !read.text,
  });
  if (name) english.context.name = name;
  const a = inTheirWords(english, lang, (options) => choose(options, said));
  return { ...a, context: { ...a.context, heard: english.reply } };
}
const notInNames = /^(a|an|the|is|are|am|was|do|does|did|can|could|will|would|should|have|has|need|want|know|tell|show|give|get|make|build|help|send|call|how|what|when|where|which|who|why|you|your|me|my|we|our|us|they|it|its|this|that|these|to|for|of|in|on|at|from|with|about|and|or|but|not|no|yes|ok|okay|please|just|only|more|very|too|good|great|new|now|later|skip|first|looking|interested|nothing|something|anything|anyone|none|private|secret|money|cost|price|website|app|team|company|business|project|job|work|course|service|services|software)$/i;
/** One to three words that read like a name, tidied up. */
function fullName(raw: string) {
  const words = raw.trim().replace(/^(i am|i'm|it is|it's|its|this is)\s+/i, "").replace(/[.,!]+/g, " ").trim().split(/\s+/);
  if (words.length > 3 || !words.every((w) => /^[\p{L}][\p{L}'-]{0,19}$/u.test(w)) || !words.some((w) => w.length > 1)) return;
  if (words.some((w) => notInNames.test(w)) && (words.length > 1 || words[0].toLowerCase() !== "will")) return;
  return words.map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
}
function respond(ask: Ask): Answer {
  const said = ask.history.filter((m) => m.role === "assistant").map((m) => m.content);
  const previous = readTopic(ask.context?.topic);
  const context: Context = { topic: previous && topicKey(previous), misses: ask.context?.misses ?? 0, extras: ask.context?.extras ?? 0 };
  const pick = (options: string[]) => {
    const fresh = options.filter((o) => !said.some((s) => s.includes(o)));
    const from = fresh.length ? fresh : options.filter((o) => !said.at(-1)?.includes(o));
    const pool = from.length ? from : options;
    return pool[Math.floor(Math.random() * pool.length)];
  };
  const note: Note = {};
  const done = (intent: string, reply: string, suggestions: string[] = MAIN, change: Partial<Context> = {}): Answer => ({
    reply,
    suggestions: suggestions.slice(0, 4),
    context: { ...context, misses: 0, extras: 0, last: intent, ...change },
    intent,
    mode: "guide",
    note,
  });

  const raw = ask.message.trim();
  const q = understand(raw);
  if (distress.test(q))
    return done("distress", "I'm really glad you told me. I'm only an automated assistant, so I can't give you the help you deserve, but please don't stay alone with this. If you are in danger right now, call your local emergency number. In India you can call Tele-MANAS on 14416, free, day or night. Elsewhere, findahelpline.com lists people you can talk to. Is there someone near you that you could call right now?", []);
  if (ask.unread) return miss();

  // Their phone number or email, wherever it turns up in the message.
  const askedJustNow = ask.context?.askedAt !== undefined && ask.context.askedAt === ask.context.turns;
  const email = emailIn.exec(raw)?.[0].replace(/[.,]+$/, "");
  const phone = phoneIn(raw.replace(emailIn, " "));
  const other = email || phone ? undefined : otherIn(raw, askedJustNow);
  const named = /\b(?:my name(?: is|'s)?|i am|i'm|this is|call me)\s+([\p{L}]{2,20})\b/iu.exec(raw)?.[1];
  const called = ask.context?.name ?? (named && !/^(a|an|the|not|my|from|on|in|at|looking|interested|number|email)$/i.test(named) ? `${named[0].toUpperCase()}${named.slice(1)}` : undefined);
  if ((email || phone || other) && !(email && email.toLowerCase() === EMAIL)) {
    const thanks = `Thank you${called ? `, ${called}` : ""}! I've passed on ${[phone, email, other].filter(Boolean).join(" and ")} to our team${previous ? `, with a note about ${previous.slug === "crm-erp-advisory" ? "the CRM" : topicName(previous)}` : ""}.`;
    const next = called ? "\n\nAnything else you'd like to know?" : "\n\nWhat should I call you?";
    return { ...done("contact-given", thanks + next, MAIN, { contact: "given", ...(called && { name: called }) }), contact: { phone, email, other } };
  }
  if (/^skip( (it|this|that|now|for now))?$/.test(q) || (askedJustNow && /^(no|no thanks?( you)?|not now|later|maybe later|i do not want( .*)?|not interested|no need)$/.test(q))) {
    // Skipping the number still leaves the name, asked once.
    const askName = !ask.context?.name && !ask.context?.contact;
    note.askName = askName;
    return done("contact-no", askName ? "No problem at all! What should I call you?" : "No problem at all! What would you like to know?", MAIN, ask.context?.contact ? {} : { contact: "declined" });
  }
  if (askedJustNow) {
    if (/^\+?[\d ()-]{4,}$/.test(raw)) return done("contact-check", "That number looks a bit short. Could you check it and send it again?", [], { askedAt: (ask.context?.turns ?? 0) + 1 });
    if (/^(yes|ok|sure|alright|why not|of course|yes sure|sure yes)$/.test(q)) return done("contact-yes", "Great! Just type your phone number or email here.", [], { askedAt: (ask.context?.turns ?? 0) + 1 });
    if (/^why( .*)?$|\bwhy do you (need|want|ask)/.test(q)) return done("contact-why", "Only so our team can reply to you about this. You don't have to share it, and you can keep asking me questions either way.");
  }

  const maths = sum(raw);
  if (maths) note.sum = /-?[\d.]+\d|\d/.exec(maths)?.[0];
  if (maths && note.sum) return done("maths", maths);
  if (maths) return done("joke", maths);
  if (!q) return done("emoji", /[\u{1F44B}]/u.test(raw) ? "Hello! How are you? How can I help you today?" : /[\u{1F622}\u{1F62D}\u{1F61E}\u{1F614}\u{1F494}]/u.test(raw) ? "Oh no, what happened? I hope your day gets better. Can I help with anything?" : /\p{Extended_Pictographic}/u.test(raw) ? "That made me smile! What can I do for you?" : "I'm here! What would you like to know?");
  if (abuse.test(q)) return done("abuse", pick(["Let's keep it friendly, please. I'm happy to help if there's something you need.", `I'd rather not go there. If something has upset you, tell me what it is, or write to ${EMAIL}.`]), ["Our services", "Contact the team"]);

  const name = /\b(?:my\s+na?me?\s*(?:is|s|'s)?|call\s+me|myself)\s+([\p{L}]{2,20})\b/iu.exec(raw)?.[1];
  if (name && !/^(is|a|an|the|not|back|later|when|if|and|or|please)$/i.test(name) && !/^what/i.test(q))
    return done("name", `Nice to meet you, ${name[0].toUpperCase()}${name.slice(1)}! How can I help you today?`, MAIN, { name: `${name[0].toUpperCase()}${name.slice(1)}` });

  // We asked for a name last time, and got one back: "Ravi", "Ravi Kumar", "S. Priya".
  if (/(What should I call you|And you are)\?/.test(said.at(-1) ?? "") && !best(q, [...manners, ...chatter, ...siteIntents]).hit && !findTopic(q)) {
    const given = fullName(raw);
    if (given) return done("name", `Nice to meet you, ${given}! How can I help you today?`, MAIN, { name: given });
  }

  // "hi, do you do salesforce?" is a greeting and a question: answer the question.
  const rest = q.replace(openers, "");
  const greeted = rest !== q && /^(hi|hey|hello|good)\b/.test(q);
  const body = rest || q;
  const last = ask.context?.last ?? "";
  note.greeted = greeted;
  const crmTalk = /^(crm:|know:CRM$|work:crm$)/.test(last);
  if (crmTalk && (moreWords.test(body) || moreWords.test(q))) return showCrm(crmAnswer(crmNext(last), pick, true, last)!);
  if (last.startsWith("know:") && moreWords.test(q) && restOf(last.slice(5)) && !said.at(-1)?.includes(restOf(last.slice(5))))
    return (note.rest = true), done("more", restOf(last.slice(5)), previous ? topicChips(previous) : MAIN);
  if (moreWords.test(body) || moreWords.test(q)) {
    const asked = said.at(-1) ?? "";
    if (previous && (!/^(ok|yes|sure)$/.test(q) || asked.trimEnd().endsWith("?")))
      return done("more", more(previous)[0], topicChips(previous).filter((c) => c !== "Tell me more"));
  }

  const known = explain(body, understand, learned);
  const defines = known?.exact && known.id !== "CRM";
  const site = best(body, siteIntents);
  // Can it be changed to suit me, and is it for someone like me?
  const topicNow = findTopic(body, /course|class|learn/.test(body));
  const aboutCrm = /\b(crm|cogniz)\b/.test(body) || (!topicNow && (crmTalk || previous?.slug === "crm-erp-advisory"));
  if (!defines && customWords.test(body) && (topicNow || previous || aboutCrm || /^(can|is|do|will|could)\b/.test(body)))
    return (note.about = aboutCrm ? "crm" : (topicNow ?? previous)?.kind), done("customise", (greeted ? "Hi! " : "") + customise(topicNow ?? previous, aboutCrm), ["What does it cost?", "How do we start?", "Contact the team"], aboutCrm ? { topic: "service:crm-erp-advisory" } : topicNow ? { topic: topicKey(topicNow) } : {});
  const work = defines || site.hit?.withTopic || /\b(price|cost|how much|\d+ (people|users))\b/.test(body) ? undefined : forTheirWork(body, topicNow ?? (previous?.slug === "crm-erp-advisory" ? undefined : previous), aboutCrm);
  if (work) {
    const said = (greeted ? "Hi! " : "") + work.reply;
    Object.assign(note, { who: work.who, about: work.about });
    if (work.crm) return showCrm({ id: "work:crm", reply: said.replace(/^Hi! /, ""), ...withDashboard, chips: work.chips });
    return done("work", said, work.chips, topicNow ? { topic: topicKey(topicNow) } : {});
  }

  const crm = crmAnswer(body, pick, crmTalk || previous?.slug === "crm-erp-advisory", last);
  // "what is a CRM" gets the plain explanation; every other CRM question gets the product.
  if (crm && !(known?.exact && crm.id === "crm:overview" && body !== "crm")) return showCrm(crm);
  if (known?.exact) return knowledge(known);

  const small = best(body, [...manners, ...chatter]);
  const topic = findTopic(body, /course|class|learn/.test(body));
  const siteHit = site.hit;
  // A longer everyday phrase beats a stray business word, unless a service was named.
  const useSmall = small.hit && small.score > site.score && (!topic || (small.score >= 100 && small.hit.id !== "user-job") || /^(joke|are-you-human|criticism)$/.test(small.hit.id) || (small.hit.id === "user-job" && !/\b(need|want|looking)\b/.test(body)));

  if (known && !useSmall && !(siteHit?.withTopic && site.score > 3)) return knowledge(known);
  if (useSmall) return smallTalk(small.hit!);
  if (topic && !(siteHit && (siteHit.withTopic || siteHit.id === "not-offered") && !isPlainMention(siteHit, topic))) {
    // Saying a name again means "tell me more", not the same speech twice.
    note.more = !!previous && topicKey(previous) === topicKey(topic) && said.some((s) => describe(topic).some((d) => s.includes(d)));
    const text = note.more ? more(topic) : describe(topic);
    if (topic.slug === "crm-erp-advisory" && !/\b(erp|sap)\b(?! advisory)/.test(body)) return showCrm({ id: topicKey(topic), reply: pick(text), ...withDashboard });
    return done(topicKey(topic), (greeted ? "Hi! " : "") + pick(text), topicChips(topic), { topic: topicKey(topic) });
  }
  if (siteHit) {
    // Only the CRM is sold by subscription.
    const monthly = siteHit.id === "price" && !topic && /\b(subscription|subscriptions|monthly|499)\b/.test(body);
    const about = topic ?? (monthly ? { kind: "service" as const, slug: "crm-erp-advisory" } : previous);
    const say = typeof siteHit.say === "function" ? siteHit.say(about) : siteHit.say;
    const chips = typeof siteHit.chips === "function" ? siteHit.chips(about) : siteHit.chips;
    return done(siteHit.id, (greeted ? "Hi! " : "") + pick(say), chips, topic ? { topic: topicKey(topic) } : {});
  }
  if (small.hit) return smallTalk(small.hit);
  if (greeted && !rest) return smallTalk(manners[0]);
  return miss();

  function showCrm(c: CrmReply): Answer {
    Object.assign(note, { people: c.people, plans: c.plans });
    return { ...done(c.id, (greeted ? "Hi! " : "") + c.reply, c.chips, { topic: "service:crm-erp-advisory" }), images: c.images, link: c.link };
  }
  function knowledge(k: NonNullable<ReturnType<typeof explain>>): Answer {
    const about = readTopic(k.topic);
    if (k.id === "CRM") return showCrm({ id: "know:CRM", reply: k.reply, ...withDashboard });
    const chips = about ? topicChips(about).filter((c) => c !== "Tell me more").slice(0, 2) : MAIN.slice(0, 2);
    const next = about ? [about.kind === "service" ? services.find((s) => s.slug === about.slug)!.title : topicName(about)] : [];
    return done(`know:${k.id}`, (greeted ? "Hi! " : "") + k.reply, [...next, ...chips, "Contact the team"], about ? { topic: topicKey(about) } : {});
  }
  function smallTalk(hit: Talk): Answer {
    note.greeted = false;
    const extras = hit.polite ? context.extras : context.extras + 1;
    // "Hi again" only makes sense once we have already spoken.
    let reply = pick(said.length ? hit.say : hit.say.filter((s, i) => i === 0 || !/\b(again|still|last joke)\b/i.test(s)));
    if (greeted && hit.id === "how-are-you") reply = `Hi! ${reply}`;
    // Happy to chat, but after a while remind them who can really help.
    if (extras >= 4) {
      const aside = `By the way, if there's something you need from our team, you can always write to ${EMAIL}.`;
      note.aside = true;
      return done(hit.id, `${reply}\n\n${aside}`, hit.chips ?? MAIN, { extras: 0 });
    }
    return done(hit.id, reply, hit.chips ?? MAIN, { extras });
  }
  function miss(): Answer {
    const misses = context.misses + 1;
    note.greeted = false;
    note.question = curious.test(q);
    const options = misses === 1 ? (curious.test(q) ? missQuestion : missOnce) : misses === 2 ? missTwice : handOff;
    const chips = misses < 3 ? (previous ? [...topicChips(previous).slice(0, 2), "Our services", "Contact the team"] : MAIN) : ["Contact the team", "Our services"];
    return done(misses < 3 ? "miss" : "handoff", pick(options), chips, { misses, extras: context.extras });
  }
}
/** "hire salesforce developers" matches a site phrase only through words the topic already explains. */
function isPlainMention(hit: Intent, topic: Topic) {
  return topic.kind === "hire" ? hit.id === "work-here" || hit.id === "courses" : topic.kind === "course" && (hit.id === "courses" || hit.id === "trainers");
}
