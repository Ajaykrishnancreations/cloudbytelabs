/** A few lines about a chat, for the team: what they asked and how we answered. */
import { readTopic, topicName } from "./facts";
import { chatter, manners } from "./talk";

export type Turn = { asked: string; intent: string; reply: string; topic?: string };
const smallTalk = new Set([...manners, ...chatter].map((i) => i.id));
const aside = /^(contact-|name$|language$|translate$|emoji$|maths$|abuse$|distress$)/;
const worthNoting = (t: Turn) => t.intent === "user-job" || (!smallTalk.has(t.intent) && !aside.test(t.intent));

/** Card-length numbers never leave the browser. */
const clean = (s: string) => s.replace(/\b(?:\d[ -]?){12,18}\d\b/g, "[number removed]").replace(/\s+/g, " ").trim();
const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);
const gist = (reply: string) => {
  const parts = clean(reply.replace(/^Hi! /, "").replace(/\n+/g, " ")).split(/(?<=[.!?])\s+/);
  return clip(parts[0].length < 45 && parts[1] ? `${parts[0]} ${parts[1]}` : parts[0], 130);
};
const LINES = 8;

export function summarise(turns: Turn[]): { topic: string; asked: string; replied: string } | undefined {
  const seen = new Set<string>();
  // The same question twice, or the same answer twice, is one line.
  const kept = turns.filter((t) => {
    if (!worthNoting(t)) return false;
    const key = /^(miss|handoff)$/.test(t.intent) ? clean(t.asked).toLowerCase() : `${t.intent} ${gist(t.reply)}`;
    return !seen.has(key) && !!seen.add(key);
  });
  if (!kept.length) return;
  const topics = [...new Set(kept.map((t) => (/^(crm|work:crm|know:CRM$)/.test(t.intent) ? "Cogniz CRM" : t.topic && readTopic(t.topic) ? topicName(readTopic(t.topic)!) : "")).filter(Boolean))];
  const lines = (each: (t: Turn) => string) => {
    const all = kept.slice(0, LINES).map((t, i) => `${i + 1}. ${each(t)}`);
    return [...all, ...(kept.length > LINES ? [`and ${kept.length - LINES} more`] : [])].join("\n");
  };
  return {
    topic: topics.slice(0, 4).join(", "),
    asked: lines((t) => clip(clean(t.asked), 110)),
    replied: lines((t) => (/^(miss|handoff)$/.test(t.intent) ? "Could not answer this one" : gist(t.reply))),
  };
}
