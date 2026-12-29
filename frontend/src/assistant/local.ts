/**
 * Tamil, Hindi, Malayalam and Kannada. The thinking happens once, in English (engine.ts); this file turns
 * what the visitor typed into English words, and says the answer the way people speak in their language.
 * All wording lives in languages/*.json.
 */
import { bullets, course, crm, EMAIL, readTopic, role, service, services, topicName, type Topic } from "./facts";
import type { Answer } from "./engine";
import hi from "./languages/hi.json";
import kn from "./languages/kn.json";
import ml from "./languages/ml.json";
import ta from "./languages/ta.json";

export type Lang = "ta" | "hi" | "ml" | "kn";
type Pack = { say: Record<string, string[]>; ui: Record<string, string>; chips: Record<string, string>; who: Record<string, string>; terms: Record<string, string>; words: Record<string, string[]>; /** The same words typed in English letters. */ roman: Record<string, string> };
export const packs: Record<Lang, Pack> = { ta, hi, ml, kn };
export const isLang = (code?: string): code is Lang => !!code && Object.hasOwn(packs, code);

const scripts: [Lang, string][] = [["ta", "\\u0B80-\\u0BFF"], ["hi", "\\u0900-\\u097F"], ["ml", "\\u0D00-\\u0D7F"], ["kn", "\\u0C80-\\u0CFF"]];
export const scriptOf = (text: string) => scripts.find(([, range]) => new RegExp(`[${range}]`).test(text))?.[0];

/* ---------- "Can we talk in Tamil?" ---------- */
export const ownName: Record<Lang | "en", string> = { en: "English", ta: "தமிழ்", hi: "हिंदी", ml: "മലയാളം", kn: "ಕನ್ನಡ" };
const named: [Lang | "en", RegExp][] = [
  ["en", /\benglish\b|ஆங்கில|இங்கிலீஷ்|இங்கிலிஷ்|अंग्रेज|इंग्लिश|ഇംഗ്ലീഷ്|ಇಂಗ್ಲಿಷ್|ಇಂಗ್ಲೀಷ್/i],
  ["ta", /\b(tamil|tamizh|thamizh|thamil|tamizhil|tamilla|tamil la)\b|தமிழ|तमिल|തമിഴ|ತಮಿಳ/i],
  ["hi", /\bhindi\b|हिंदी|हिन्दी|ஹிந்தி|இந்தி|ഹിന്ദി|ಹಿಂದಿ/i],
  ["ml", /\b(malayalam|malayalathil)\b|മലയാള|மலையாள|मलयालम|ಮಲಯಾಳ/i],
  ["kn", /\b(kannada|kannadadalli)\b|ಕನ್ನಡ|கன்னட|कन्नड|കന്നഡ/i],
];
const others = /\b(telugu|marathi|bengali|gujarati|punjabi|urdu|odia|french|spanish|german|arabic|chinese|japanese)\b|[\u0C00-\u0C7F]|தெலுங்கு|तेलुगु|తెలుగు|തെലുങ്ക്|ತೆಲುಗು/i;
const talking = /\b(talk|speak|speaking|chat|reply|answer|language|switch|change|use|write|type|explain|tell|say|continue|comfortable|prefer|know|understand|pesu|pesalam|pesalama|pesunga|baat|bolo|samsarikk\w*|mathadi|in|please|can|only)\b/i;
const notALanguage = /\b(translat\w*|how do you say|songs?|movies?|cinema|films?|nadu|teacher|tutor|course|classes|class|learn|news|food|website|app|developers?)\b/i;
/** The language they ask for, "ask" when they want to know which ones there are. */
export function wantsLanguage(raw: string): Lang | "en" | "ask" | undefined {
  const text = raw.trim();
  if (text.length > 90) return;
  const hits = named.filter(([, re]) => re.test(text)).map(([code]) => code);
  if (/\b(what|which|how many|other|any other|different) languages?\b|\blanguages (do you|can (you|i|we)|are|available)\b|\blanguage options?\b|^languages?$/i.test(text)) return "ask";
  if (others.test(text) && !notALanguage.test(text) && text.split(/\s+/).length < 9) return "ask";
  if (!hits.length || notALanguage.test(text)) return;
  if (hits.length > 1) {
    // "not English, Tamil please" / "from English to Tamil"
    const kept = hits.filter((h) => h !== "en");
    return kept.length === 1 && /\b(not|no|from|instead|to|do not|don't)\b/i.test(text) ? kept[0] : "ask";
  }
  return scriptOf(text) || talking.test(text) || text.split(/\s+/).length < 3 ? hits[0] : undefined;
}
/** The other four, each in its own letters. */
export const otherLanguages = (now: Lang | "en") => (Object.keys(ownName) as (Lang | "en")[]).filter((l) => l !== now).map((l) => ownName[l]);

/* ---------- What they typed, as English words ---------- */
/** One spelling for letters that can be typed in more than one way. */
const plain = (s: string) => s.normalize("NFC").replace(/ന്\u200D/g, "ൻ").replace(/ര്\u200D/g, "ർ").replace(/ല്\u200D/g, "ൽ").replace(/[\u200B-\u200D\u093C]/g, "").replace(/[\u0958-\u095F]/g, (c) => c.normalize("NFD")[0]);
type Word = { native: string; english: string; exact: boolean };
const dictionaries: Partial<Record<Lang, Word[]>> = {};
function dictionary(lang: Lang) {
  return (dictionaries[lang] ??= Object.entries(packs[lang].words)
    .flatMap(([english, list]) => list.map((w) => ({ native: plain(w.replace("=", "")), english, exact: w.endsWith("=") || [...plain(w)].length < 4 })))
    // Malayalam closes a word with a special letter that opens up again before an ending: വക്കീൽ, വക്കീലാണ്.
    .flatMap((w) => (/[ൽൻൾൺ]$/.test(w.native) ? [w, { ...w, native: w.native.slice(0, -1) + { ൽ: "ല", ൻ: "ന", ൾ: "ള", ൺ: "ണ" }[w.native.at(-1) as "ൽ"] }] : [w]))
    // A closing mark disappears when an ending is added: കോഴ്സ്, കോഴ്സുകൾ.
    .flatMap((w) => (!w.exact && /[\u094D\u0BCD\u0CCD\u0D4D]$/.test(w.native) ? [w, { ...w, native: w.native.slice(0, -1) }] : [w]))
    .sort((a, b) => b.native.length - a.native.length));
}
/** "enna panreenga", "kitna hai": their language in English letters. */
export function fromRoman(raw: string, lang: Lang) {
  let text = ` ${raw.toLowerCase().replace(/[?!.,]+(?=\s|$)/g, " ").replace(/\s+/g, " ").trim()} `;
  let found = false;
  for (const [english, pattern] of Object.entries(packs[lang].roman)) {
    // Yes, no and ok only count as the whole message; inside a sentence they are just little words.
    const small = /^(yes|no|ok|good)$/.test(english);
    text = text.replace(new RegExp(small ? `^ (?:${pattern}) $` : ` (?:${pattern})(?= )`, "g"), () => ((found = true), ` ${english}${small ? " " : ""}`));
  }
  if (!found) return raw;
  text = text.trim();
  if (/ what is$/.test(text)) text = `what is ${text.replace(/ what is$/, "")}`;
  return / i need$/.test(text) ? `i need ${text.replace(/ i need$/, "")}` : text;
}
const letter = /[\p{L}\p{M}]/u;
const defining = /என்றால்|ன்னா |னா என்ன|என்பது|क्या है|क्या होता|क्या होती|मतलब|എന്താണ്|എന്നാൽ|എന്താ|ಅಂದರೆ|ಅಂದ್ರೆ|ಎಂದರೆ|ಏನು/;
export function toEnglish(raw: string, lang: Lang): { text: string; found: number } {
  const text = plain(raw);
  const out: { at: number; word: string }[] = [];
  const taken = new Array<boolean>(text.length).fill(false);
  for (const { native, english, exact } of dictionary(lang))
    for (let at = text.indexOf(native); at >= 0; at = text.indexOf(native, at + 1)) {
      const end = at + native.length;
      if (taken[at] || taken[end - 1] || (at > 0 && letter.test(text[at - 1])) || (exact && letter.test(text[end] ?? " "))) continue;
      taken.fill(true, at, end);
      out.push({ at, word: english });
    }
  const found = out.length;
  for (const m of text.matchAll(/[@+]?[A-Za-z0-9][\w.+@\/-]*(?: \d[\d-]*)*/g)) if (!taken[m.index]) out.push({ at: m.index, word: m[0] });
  let words = out.sort((a, b) => a.at - b.at).map((w) => w.word);
  // Small words only matter when they are the whole message.
  const small = /^(yes|no|ok|good|hello|sorry|what|help)$/;
  if (words.some((w) => !small.test(w))) words = words.filter((w) => !small.test(w));
  words = words.filter((w, i) => words.indexOf(w) === i);
  if (words.includes("kill myself")) return { text: "kill myself", found };
  if (words.includes("i need")) words = ["i need", ...words.filter((w) => w !== "i need")];
  else if (words.length === 1 && defining.test(text) && !/ /.test(words[0]) && !/^(price|fees|contact|email|weather|food)$/.test(words[0])) words = ["what is", ...words];
  return { text: words.join(" "), found };
}
const myName = /(?:என் (?:பெயர்|பேரு|பேர்)|मेरा नाम|എന്റെ പേര്|ನನ್ನ ಹೆಸರು)\s+([\p{L}\p{M}]{2,30})/u;
export const nativeName = (raw: string, askedForName: boolean) => {
  const text = raw.normalize("NFC").trim();
  const said = myName.exec(text)?.[1];
  if (said && !/^(என்ன|क्या|എന്ത|ಏನ)/.test(said)) return said;
  return askedForName && /^[\p{L}\p{M}]{2,20}( [\p{L}\p{M}]{1,20})?$/u.test(text) ? text : undefined;
};

/* ---------- The answer, in their language ---------- */
const chipsBack: Partial<Record<Lang, Map<string, string>>> = {};
/** A button they pressed, back to the English it stands for. */
export function pressed(text: string, lang: Lang) {
  const all = (chipsBack[lang] ??= new Map(Object.entries(packs[lang].chips).map(([en, own]) => [plain(own), en])));
  const p = plain(text.trim());
  if (all.has(p)) return all.get(p);
  const [before, after] = packs[lang].ui.course.split("{x}").map(plain);
  return p.endsWith(after) && p.startsWith(before) ? ["Salesforce", "MERN", "Python", "UI/UX"].filter((c) => p === `${before}${c}${after}`).map((c) => `${c} course`)[0] : undefined;
}
export function localChip(chip: string, lang: Lang) {
  const { chips, ui } = packs[lang];
  const name = /^(.+) course$/.exec(chip)?.[1];
  return chips[chip] ?? (name ? ui.course.replace("{x}", name) : chip);
}
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
function name(t: Topic | undefined, lang: Lang) {
  return !t ? "" : t.kind === "course" ? packs[lang].ui.course.replace("{x}", course(t.slug).title) : topicName(t);
}
function items(t: Topic | undefined) {
  if (!t) return "";
  if (t.kind === "course") return bullets(course(t.slug).modules.map((m) => m.title));
  return t.kind === "hire" ? role(t.slug).roles.map((r) => r.title).join(", ") : service(t.slug).tags.join(", ");
}
/** Which line fits, most particular first. */
export function linesFor(a: Answer, lang: Lang): string {
  const { say } = packs[lang];
  const topic = readTopic(a.context.topic);
  const [kind] = a.intent.split(":");
  const tries =
    a.note?.more ? [`more:${topic?.kind}`]
    : a.intent === "more" ? [`more:${topic?.kind}`]
    : a.intent === "syllabus" && topic?.kind === "course" ? ["more:course"]
    : a.intent === "price" && topic?.kind === "course" ? ["course-fees"]
    : a.intent === "crm:price" ? [a.note?.people ? "crm:price-people" : a.note?.plans ? "crm:price-plans" : "crm:price"]
    : a.intent === "customise" || a.intent === "work" ? [`${a.intent}:${a.note?.about}`, a.intent]
    : a.intent === "miss" ? [a.context.misses > 1 ? "miss2" : a.note?.question ? "miss-q" : "miss"]
    : a.intent === "translate" ? ["languages"]
    : [a.intent, kind];
  return tries.find((k) => Object.hasOwn(say, k)) ?? "";
}
export function inTheirWords(a: Answer, lang: Lang, pick: (options: string[]) => string): Answer {
  const { say, ui, who, terms } = packs[lang];
  const topic = readTopic(a.context.topic);
  const line = (key: string) => pick(say[key]);
  let reply: string;
  const term = /^know:(.+)$/.exec(a.intent)?.[1];
  if (term && term !== "CRM") {
    // No line of our own for this term yet: the meaning in English, honestly introduced.
    const names = term.split("+");
    const own = names.length > 1 && names.every((n) => /^(CRM|ERP)$/.test(n)) ? [terms["CRM and ERP"]] : names.map((n) => terms[n]);
    reply = own.every(Boolean) ? own.join("\n\n") : `${line("term-en")}\n\n${a.reply.replace(/\n\n[^\n]*$/, "")}`;
    reply += `\n\n${line("term-end")}`;
  } else if (a.note?.rest) reply = `${line("term-en")}\n\n${a.reply}`;
  else {
    const key = linesFor(a, lang);
    reply = key ? line(key) : a.reply;
  }
  if (a.intent === "contact-given") reply += `\n\n${line(a.context.name ? "anything-else" : "ask-name")}`;
  if (a.note?.askName) reply = `${reply.replace(/[^.!।]*\?$/, "").trim()}\n\n${line("ask-name")}`;
  if (a.note?.greeted) reply = `${line("hi")} ${reply}`;
  if (a.note?.aside) reply += `\n\n${line("aside")}`;
  const [month, , , year] = crm.plans;
  const people = a.note?.people ?? 0;
  const slots: Record<string, string> = {
    E: EMAIL,
    P: crm.from,
    Y: rupees(year.price),
    A: rupees(Math.floor(year.price / 12)),
    n: String(people || (a.note?.sum ?? "")),
    m: rupees(people * month.price),
    y: rupees(people * year.price),
    who: who[a.note?.who ?? ""] ?? who["*"],
    topic: name(topic, lang),
    name: a.context.name ?? "",
    contact: [a.contact?.phone, a.contact?.email, a.contact?.other].filter(Boolean).join(", "),
    items: a.intent === "services" ? bullets(services.map((s) => s.title)) : a.intent === "crm:price" ? bullets(crm.plans.map((p) => `${ui.month.replace("{n}", String(p.months))}: ${rupees(p.price)}`)) : items(topic),
  };
  return {
    ...a,
    reply: reply.replace(/\{(\w+)\}/g, (all, k) => slots[k] ?? all),
    suggestions: a.intent === "translate" ? otherLanguages(lang) : a.suggestions.map((c) => localChip(c, lang)),
    images: a.images?.map((p) => ({ ...p, caption: /dashboard/.test(p.src) ? ui.dashboard : /quotation-and-invoice/.test(p.src) ? ui.papers : ui.enlarge })),
    link: a.link && { ...a.link, label: ui.open },
  };
}
