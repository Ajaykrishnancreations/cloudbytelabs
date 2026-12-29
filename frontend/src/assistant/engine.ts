import { courses, EMAIL, findTopic, readTopic, services, topicKey, topicName, type Topic } from "./facts";
import { explain, knownNames } from "./knowledge";
import { copy, localChips, localTopic, nativeCourse, nativeKey, scriptOf, translatedKey, type Lang } from "./local";
import { describe, MAIN, more, siteIntents, topicChips, type Intent } from "./site";
import { chatter, manners, type Talk } from "./talk";
import { makeUnderstand } from "./understand";

export type Context = { topic?: string; misses: number; extras: number };
export type Ask = { message: string; language: string; history: { role: string; content: string }[]; context?: Partial<Context> };
export type Answer = { reply: string; suggestions: string[]; context: Context; intent: string; mode: "guide" };

/** Words worth correcting a typo into: our own names plus every plain word in the patterns. */
const vocabulary = new Set<string>();
const learned = /\b(learn|learning|course|courses|class|classes|syllabus|curriculum|become|hire|hiring|recruit|need (a|an|some|\d+)|looking for|study)\b/;
const learnWords = (text: string) => {
  for (const w of text.toLowerCase().match(/[a-z]{3,}/g) ?? []) vocabulary.add(w);
};
for (const s of services) learnWords(`${s.title} ${s.tags.join(" ")}`);
for (const c of courses) learnWords(`${c.title} ${c.technologies.join(" ")}`);
learnWords("salesforce servicenow servicemax mulesoft agentforce staffing developer developers engineer engineers consultant consultants administrator architect tester hiring recruit recruitment website application implementation integration support maintenance company cloudlight angular javascript typescript selenium playwright");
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

export function answer(ask: Ask): Answer {
  const said = ask.history.filter((m) => m.role === "assistant").map((m) => m.content);
  const previous = readTopic(ask.context?.topic);
  const context: Context = { topic: previous && topicKey(previous), misses: ask.context?.misses ?? 0, extras: ask.context?.extras ?? 0 };
  const pick = (options: string[]) => {
    const fresh = options.filter((o) => !said.some((s) => s.includes(o)));
    const from = fresh.length ? fresh : options.filter((o) => !said.at(-1)?.includes(o));
    const pool = from.length ? from : options;
    return pool[Math.floor(Math.random() * pool.length)];
  };
  const done = (intent: string, reply: string, suggestions: string[] = MAIN, change: Partial<Context> = {}): Answer => ({
    reply,
    suggestions: suggestions.slice(0, 4),
    context: { ...context, misses: 0, extras: 0, ...change },
    intent,
    mode: "guide",
  });

  const raw = ask.message.trim();
  const script = scriptOf(raw);
  const lang = script ?? (ask.language === "en" ? undefined : (ask.language as Lang));
  const q = understand(raw);
  if (distress.test(q))
    return done("distress", "I'm really glad you told me. I'm only an automated assistant, so I can't give you the help you deserve, but please don't stay alone with this. If you are in danger right now, call your local emergency number. In India you can call Tele-MANAS on 14416, free, day or night. Elsewhere, findahelpline.com lists people you can talk to. Is there someone near you that you could call right now?", []);
  if (lang) {
    const local = localAnswer(raw, script ? q.replace(/[^a-z0-9 ]/g, "").trim() : q, lang, context, done, script !== undefined);
    if (local) return local;
  }

  const maths = sum(raw);
  if (maths) return done("maths", maths);
  if (!q) return done("emoji", /[\u{1F44B}]/u.test(raw) ? "Hello! How are you? How can I help you today?" : /[\u{1F622}\u{1F62D}\u{1F61E}\u{1F614}\u{1F494}]/u.test(raw) ? "Oh no, what happened? I hope your day gets better. Can I help with anything?" : /\p{Extended_Pictographic}/u.test(raw) ? "That made me smile! What can I do for you?" : "I'm here! What would you like to know?");
  if (abuse.test(q)) return done("abuse", pick(["Let's keep it friendly, please. I'm happy to help if there's something you need.", `I'd rather not go there. If something has upset you, tell me what it is, or write to ${EMAIL}.`]), ["Our services", "Contact the team"]);

  const name = /\b(?:my\s+na?me?\s*(?:is|s|'s)?|call\s+me|myself)\s+([\p{L}]{2,20})\b/iu.exec(raw)?.[1];
  if (name && !/^(is|a|an|the|not|back|later|when|if|and|or|please)$/i.test(name) && !/^what/i.test(q))
    return done("name", `Nice to meet you, ${name[0].toUpperCase()}${name.slice(1)}! How can I help you today?`);

  // We asked for a name last time, and got a word or two back.
  if (/(What should I call you|And you are)\?/.test(said.at(-1) ?? "") && /^(i am |it is |this is )?[\p{L}]{2,20}$/iu.test(raw) && !best(q, [...manners, ...chatter, ...siteIntents]).hit && !findTopic(q)) {
    const given = raw.replace(/^(i am |it is |this is )/i, "");
    return done("name", `Nice to meet you, ${given[0].toUpperCase()}${given.slice(1)}! How can I help you today?`);
  }

  // "hi, do you do salesforce?" is a greeting and a question: answer the question.
  const rest = q.replace(openers, "");
  const greeted = rest !== q && /^(hi|hey|hello|good)\b/.test(q);
  const body = rest || q;
  if (moreWords.test(body) || moreWords.test(q)) {
    const asked = said.at(-1) ?? "";
    if (previous && (!/^(ok|yes|sure)$/.test(q) || asked.trimEnd().endsWith("?")))
      return done("more", more(previous)[0], topicChips(previous).filter((c) => c !== "Tell me more"));
  }

  const known = explain(body, understand, learned);
  if (known?.exact) return knowledge(known);

  const site = best(body, siteIntents);
  const small = best(body, [...manners, ...chatter]);
  const topic = findTopic(body, /course|class|learn/.test(body));
  const siteHit = site.hit;
  // A longer everyday phrase beats a stray business word, unless a service was named.
  const useSmall = small.hit && small.score > site.score && (!topic || (small.score >= 100 && small.hit.id !== "user-job") || /^(joke|are-you-human|criticism)$/.test(small.hit.id) || (small.hit.id === "user-job" && !/\b(need|want|looking)\b/.test(body)));

  if (known && !useSmall && !(siteHit?.withTopic && site.score > 3)) return knowledge(known);
  if (useSmall) return smallTalk(small.hit!);
  if (topic && !(siteHit && (siteHit.withTopic || siteHit.id === "not-offered") && !isPlainMention(siteHit, topic))) {
    // Saying a name again means "tell me more", not the same speech twice.
    const text = previous && topicKey(previous) === topicKey(topic) && said.some((s) => describe(topic).some((d) => s.includes(d))) ? more(topic) : describe(topic);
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

  function knowledge(k: NonNullable<ReturnType<typeof explain>>): Answer {
    const about = readTopic(k.topic);
    const chips = about ? topicChips(about).filter((c) => c !== "Tell me more").slice(0, 2) : MAIN.slice(0, 2);
    const next = about ? [about.kind === "service" ? services.find((s) => s.slug === about.slug)!.title : topicName(about)] : [];
    return done(`know:${k.id}`, (greeted ? "Hi! " : "") + k.reply, [...next, ...chips, "Contact the team"], about ? { topic: topicKey(about) } : {});
  }
  function smallTalk(hit: Talk): Answer {
    const extras = hit.polite ? context.extras : context.extras + 1;
    // "Hi again" only makes sense once we have already spoken.
    let reply = pick(said.length ? hit.say : hit.say.filter((s, i) => i === 0 || !/\b(again|still|last joke)\b/i.test(s)));
    if (greeted && hit.id === "how-are-you") reply = `Hi! ${reply}`;
    // Happy to chat, but after a while remind them who can really help.
    if (extras >= 4) {
      const aside = `By the way, if there's something you need from our team, you can always write to ${EMAIL}.`;
      return done(hit.id, `${reply}\n\n${aside}`, hit.chips ?? MAIN, { extras: 0 });
    }
    return done(hit.id, reply, hit.chips ?? MAIN, { extras });
  }
  function miss(): Answer {
    const misses = context.misses + 1;
    const options = misses === 1 ? (curious.test(q) ? missQuestion : missOnce) : misses === 2 ? missTwice : handOff;
    const chips = misses < 3 ? (previous ? [...topicChips(previous).slice(0, 2), "Our services", "Contact the team"] : MAIN) : ["Contact the team", "Our services"];
    return done(misses < 3 ? "miss" : "handoff", pick(options), chips, { misses, extras: context.extras });
  }
}
/** "hire salesforce developers" matches a site phrase only through words the topic already explains. */
function isPlainMention(hit: Intent, topic: Topic) {
  return topic.kind === "hire" ? hit.id === "work-here" || hit.id === "courses" : topic.kind === "course" && (hit.id === "courses" || hit.id === "trainers");
}
function localAnswer(raw: string, q: string, lang: Lang, context: Context, done: (i: string, r: string, s?: string[], c?: Partial<Context>) => Answer, native: boolean): Answer | undefined {
  const c = copy[lang];
  const topic = q ? findTopic(q, nativeCourse.test(raw)) : undefined;
  let key = native ? nativeKey(raw) : undefined;
  let english: Answer | undefined;
  if (!key && q) {
    english = answer({ message: q, language: "en", history: [], context });
    key = translatedKey(english.intent);
  }
  if (topic && (!key || key === "courses" || key === "services" || key === "hello"))
    return done(topicKey(topic), localTopic(topic, lang), localChips(lang), { topic: topicKey(topic) });
  if (key === "fees" && (topic?.slug ?? readTopic(context.topic)?.slug) === "crm-erp-advisory")
    return done(key, `${c.crm}\n\n${c.contact}`, localChips(lang), { topic: "service:crm-erp-advisory" });
  if (key) return done(key, c[key], localChips(lang, key), topic ? { topic: topicKey(topic) } : {});
  // No translation for this one: the English answer is still better than "I don't know".
  if (!native && english && !/^(miss|handoff)$/.test(english.intent)) return { ...english, suggestions: localChips(lang) };
  const misses = context.misses + 1;
  return done(misses < 3 ? "miss" : "handoff", misses < 3 ? c.unknown : c.handoff, localChips(lang), { misses });
}
