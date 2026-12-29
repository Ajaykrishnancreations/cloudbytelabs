import test from "node:test";
import assert from "node:assert/strict";
import { answer, understand } from "./engine";
import knowledge from "./knowledge.json";

test("chat answers a service name in all five languages", () => {
  for (const language of ["en", "ta", "hi", "ml", "kn"]) {
    assert.match(ask("Salesforce", undefined, language).reply, /Sales Cloud/);
    assert.match(ask("crm price", undefined, language).reply, /499/);
  }
});
const ask = (message: string, context?: object, language = "en") =>
  answer({ message, language, history: [], context });
test("chat greets like a person and reads typos and short forms", () => {
  const cases: Record<string, string[]> = {
    "crm-more": ["does your crm have whatsapp", "is crm free trial available", "crm features"],
    takeover: ["my salesforce reports are wrong"],
    "know:Object": ["customobject", "what object they do"],
    "know:Field": ["what fields do we need in the object"],
    "know:Apex": ["what apex they do", "can apex call an api"],
    greeting: ["hi", "hiii", "helo", "Hai", "vanakkam"],
    "how-are-you": ["hii hw r u", "hi, how do you, ARE", "hey, how are y-o-u", "h o w a r e y o u", "epdi iruka", "kaise ho"],
    "service:salesforce": ["salsforce", "hi do you do sales force"],
    "service:servicemax": ["do you do serice max"],
    services: ["what do you do", "wht servces do u offer"],
    "hire:salesforce-developers": ["i need salesfroce developer"],
    "course:python": ["i want to learn pyhton"],
    price: ["hw mch does it cst", "course fees", "crm price", "is monthly subscription available"],
    contact: ["what is your email id", "talk to a human"],
    "career-help": ["do you guarantee a job"],
    "not-offered": ["devops", "machine learning course"],
    praise: ["good job"],
    distress: ["i want to die"],
    miss: ["asdkjh qwe"],
    details: ["small team", "10 users", "just 5 people", "next month"],
    no: ["just curious"],
    "service:crm-erp-advisory": ["i need a crm for my shop"],
  };
  for (const [intent, messages] of Object.entries(cases))
    for (const m of messages) assert.equal(ask(m).intent, intent, `${m} -> ${understand(m)}`);
  assert.doesNotMatch(ask("hi").reply, /Salesforce|@/);
});
test("chat leaves ordinary words alone", () => {
  for (const m of ["i like coffee and feeling the rain", "the feed is broken", "my friend told a story", "sure we can meet on monday"])
    assert.equal(understand(m), m);
});
test("chat explains every term it knows, however the question is put", () => {
  const forms = ["what is X", "wat is X", "X means what", "explain X", "tell me about X", "what does X do", "hi what is X", "meaning of X", "what is the use of X", "can you explain X please"];
  const wrong: string[] = [];
  for (const k of knowledge)
    for (const n of [k.name, ...k.also])
      for (const f of forms) if (!ask(f.replace("X", n)).intent.startsWith("know:")) wrong.push(`${f.replace("X", n)} -> ${ask(f.replace("X", n)).intent}`);
  assert.deepEqual(wrong, []);
});
test("chat remembers the topic and hands over to email when it is stuck", () => {
  const crm = ask("what is crm");
  assert.match(ask("how much", crm.context).reply, /499 per month/);
  assert.doesNotMatch(ask("salesforce cost").reply, /499/);
  assert.match(ask("syllabus", ask("Python course").context).reply, /Python/);
  let context: object | undefined;
  for (const m of ["blah zzgh", "qwpo mnbv", "zxkj hhtr"]) context = ask(m, context).context;
  const last = ask("ghjk trwq", context);
  assert.equal(last.intent, "handoff");
  assert.match(last.reply, /info@cloudlightsolutions\.com/);
  assert.equal(ask("hi", last.context).context.misses, 0);
});
test("every button the chat offers leads to a real answer", () => {
  for (const language of ["en", "ta", "hi", "ml", "kn"]) {
    const seen = new Set<string>();
    const queue = ["hi", "blah zzgh", "it staffing", "python course", "joke", "salesforce", "corporate training", ...knowledge.map((k) => `what is ${k.name}`)];
    while (queue.length) {
      const m = queue.pop()!;
      if (seen.has(m)) continue;
      seen.add(m);
      const a = ask(m, undefined, language);
      if (m !== "blah zzgh") assert.doesNotMatch(a.intent, /^(miss|handoff)$/, `${language}: ${m}`);
      queue.push(...a.suggestions);
    }
  }
});
test("chat never states fees, job guarantees or phone numbers", () => {
  assert.match(ask("What are the fees for the python course?").reply, /isn't on the website yet/);
  assert.match(ask("phone number").reply, /by email/);
  assert.match(ask("will i get a job guarantee").reply, /nobody can honestly guarantee/);
});
