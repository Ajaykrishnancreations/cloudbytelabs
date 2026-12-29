/** Plain-language answers about the products we work with: "what is Apex", "what does an admin do". */
import data from "./knowledge.json";
import { crmPrice, readTopic, topicName } from "./facts";

type Entry = { name: string; also: string[]; about: string; topic?: string };
const entries = data as Entry[];
export const knownNames = entries.flatMap((e) => [e.name, ...e.also]);

let index: Map<string, Entry> | undefined;
let longest: string[] = [];
const frameStart =
  /^((so|ok|then|but|and|hi|hey|please|can you|could you|i want to|i would like to|do you) )*(what (exactly )?(is|are|does|do|about)|what|who (is|are)|explain( me)?( about)?|describe|define|definition of|(the )?meaning of|tell me( more)?( about)?|know( about)?|about|inside|in|why( do (we|i|you) (need|use))?|how (does|do)|what is the (use|purpose|meaning) of|(use|purpose) of) ((is|are|does|do|the|a|an|this|that|mean by|about|inside|in|exactly|(use|uses|purpose|meaning|benefits?|definition) of) )*/;
const frameEnd = / (means what|means?|meaning|definition|work|works|do|does|is|in simple words|exactly|used for|for|about|there|please|they do|you do|are you doing|what (is|are|do|does)( .*)?|what)$/;
const asking = /^can (?!you|i|we)|\b(what|why|explain|describe|define|mean|means|meaning|purpose|used for|use of|about|inside|how (does|do)|difference|vs|better|compare)\b/;
const comparing = /\b(difference|different|vs|better|compare|comparison|or)\b/;

export function explain(q: string, understand: (s: string) => string, notHere: RegExp) {
  if (!index) {
    index = new Map();
    for (const e of entries)
      for (const n of [e.name, ...e.also]) {
        const key = understand(n);
        if (key && !index.has(key)) index.set(key, e);
      }
    longest = [...index.keys()].sort((a, b) => b.length - a.length);
  }
  let core = q.replace(frameStart, "");
  for (let i = 0; i < 3; i++) core = core.replace(frameEnd, "");
  core = core.replace(/^(a|an|the) /, "").trim();
  const framed = core !== q;
  const direct = index.get(core) ?? (core.endsWith("s") ? index.get(core.slice(0, -1)) : undefined);
  // A service typed on its own is a request for the service, not for a definition.
  if (direct && (framed || !isService(direct, core))) return result([direct], true);
  if (!asking.test(q) || notHere.test(q)) return;

  let left = ` ${q} `;
  const found: Entry[] = [];
  for (const n of longest) {
    if (n.length < 3 || !left.includes(` ${n} `)) continue;
    left = left.replaceAll(` ${n} `, " | ");
    const e = index.get(n)!;
    if (!found.includes(e)) found.push(e);
  }
  if (!found.length) return;
  found.sort((a, b) => q.indexOf(understand(a.name)) - q.indexOf(understand(b.name)));
  return result(comparing.test(q) && found.length > 1 ? found.slice(0, 2) : [mostSpecific(found)], comparing.test(q) && found.length > 1);
}
const mostSpecific = (found: Entry[]) => found.find((e) => !isService(e, "")) ?? found[0];
/** Entries that share their name with one of our services. */
const isService = (e: Entry, typed: string) => /^(Salesforce|ServiceNow|ServiceMax|ERP|CRM and ERP advisory|Full stack|Quality engineering|IT staffing|Corporate training|MERN|Python|UI\/UX)$/.test(e.name) && !/^(crm)$/.test(typed);

/** The first two sentences; the rest waits for "tell me more". */
const sentences = (text: string) => text.split(/(?<=[.!?])\s+(?=[A-Z"])/);
const brief = (text: string) => sentences(text).slice(0, 2).join(" ");
export function restOf(name: string) {
  const e = entries.find((x) => x.name === name);
  return e ? sentences(e.about).slice(2).join(" ") : "";
}
function result(found: Entry[], exact: boolean) {
  const first = found[0];
  if (found.length > 1)
    return { id: found.map((e) => e.name).join("+"), topic: first.topic, exact, reply: `They're easy to mix up. ${found.map((e) => brief(e.about)).join("\n\n")}\n\nWhich one matters more for you?` };
  const t = readTopic(first.topic);
  const link =
    first.name === "CRM"
      ? `${crmPrice} What kind of business do you have?`
      : !t
        ? "Anything else you'd like me to explain?"
        : t.kind === "course"
          ? `We teach this in the ${topicName(t)}. Want to know more?`
          : t.kind === "hire"
            ? "We can help you find one. Are you hiring, or just curious?"
            : `We work with this. Do you need help with it, or are you just curious?`;
  return { id: first.name, topic: first.topic, exact, reply: `${brief(first.about)}\n\n${link}` };
}
