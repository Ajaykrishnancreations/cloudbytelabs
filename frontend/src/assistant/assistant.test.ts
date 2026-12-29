import test from "node:test";
import assert from "node:assert/strict";
import { answer, summarise, understand } from "./engine";
import knowledge from "./knowledge.json";
import { linesFor, packs, scriptOf, type Lang } from "./local";
import { siteIntents } from "./site";
import { chatter, manners } from "./talk";
import { crmRules } from "./crm";

test("chat answers a service name in all five languages", () => {
  for (const language of ["en", "ta", "hi", "ml", "kn"]) {
    assert.equal(ask("Salesforce", undefined, language).intent, "service:salesforce");
    assert.match(ask("crm price", undefined, language).reply, /499/);
  }
});
const ask = (message: string, context?: object, language = "en") =>
  answer({ message, language, history: [], context });
test("chat greets like a person and reads typos and short forms", () => {
  const cases: Record<string, string[]> = {
    "crm:whatsapp": ["does your crm have whatsapp"],
    "crm:features": ["crm features", "what does your crm do"],
    "course-fees": ["course fees", "corse fee"],
    "crm:dashboard": ["i want to see the crm dashboard"],
    "crm:demo": ["can i get a crm demo", "is crm free trial available"],
    "crm:overview": ["do you have a crm", "cogniz", "i need a crm"],
    "crm:quotation": ["what about quotation", "what is a quotation", "quotaton"],
    "crm:invoice": ["what is invoice", "invoce"],
    "crm:papers": ["what about quotation and invoice", "quotation and invoice means what"],
    "crm:sample-quotation": ["demo quotation", "show me a sample quotation", "quotation format"],
    "crm:sample-invoice": ["demo invoice", "sampel invoice", "send me invoice pdf"],
    "crm:sample-both": ["sample quotation and invoice"],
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
    price: ["hw mch does it cst", "is monthly subscription available"],
    contact: ["what is your email id", "talk to a human"],
    "career-help": ["do you guarantee a job"],
    "not-offered": ["devops", "machine learning course"],
    praise: ["good job"],
    distress: ["i want to die"],
    miss: ["asdkjh qwe"],
    details: ["small team", "10 users", "just 5 people", "next month"],
    no: ["just curious"],
    "work:crm": ["i need a crm for my shop"],
    "service:corporate-training": ["do you train staff"],
    "crm:price": ["crm price", "crm how much cost"],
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
      for (const f of forms) if (!/^(know|crm):/.test(ask(f.replace("X", n)).intent)) wrong.push(`${f.replace("X", n)} -> ${ask(f.replace("X", n)).intent}`);
  assert.deepEqual(wrong, []);
});
test("chat remembers the topic and hands over to email when it is stuck", () => {
  const crm = ask("what is crm");
  assert.match(ask("how much", crm.context).reply, /₹499 per person/);
  assert.match(ask("for 10 people", ask("crm price").context).reply, /₹4,990/);
  assert.equal(ask("show me a sample", ask("what is invoice").context).intent, "crm:sample-invoice");
  assert.equal(ask("yes", { ...ask("what about quotation").context, askedAt: undefined }).intent, "crm:sample-both");
  assert.equal(ask("tell me more", ask("crm").context).intent, "crm:features");
  for (const [m, intent] of [["phone number", "phone"], ["what is your email", "contact"], ["course fees", "course-fees"], ["thanks", "thanks"]])
    assert.equal(ask(m, ask("crm").context).intent, intent);
  for (const m of ["bill gates", "motivational quote"]) assert.doesNotMatch(ask(m).intent, /^crm:/);
  assert.equal(ask("can i get a quotation for my website").intent, "price");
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
test("chat sends the right CRM picture and link", () => {
  const seen = (m: string) => ask(m).images?.map((p) => p.src.replace("/crm/", ""));
  assert.deepEqual(seen("what is crm"), ["cogniz-dashboard.webp"]);
  assert.deepEqual(seen("CRM and ERP Advisory"), ["cogniz-dashboard.webp"]);
  assert.deepEqual(seen("what about quotation and invoice"), ["cogniz-quotation-and-invoice.webp"]);
  assert.deepEqual(seen("demo quotation"), ["sample-quotation.webp"]);
  assert.deepEqual(seen("demo invoice"), ["sample-tax-invoice.webp"]);
  assert.equal(seen("salesforce"), undefined);
  for (const language of ["en", "ta", "hi", "ml", "kn"]) assert.equal(ask("crm", undefined, language).link?.href, "https://cogniz-crm.vercel.app/");
});
/** Plays a whole conversation, the way the chat window does. */
const talk = (...lines: string[]) => talkIn("en", ...lines);
function talkIn(language: string, ...lines: string[]) {
  const history: { role: string; content: string }[] = [];
  let context: object | undefined;
  return lines.map((message) => {
    const a = answer({ message, language, history: [...history], context });
    context = a.context;
    history.push({ role: "user", content: message }, { role: "assistant", content: a.reply });
    return a;
  });
}
const wantsContact = /phone number or email/;
test("chat says yes to people from any line of work", () => {
  for (const m of ["i am a lawyer can i get a crm", "im a docter can i also use crm", "crm for salon", "i run a bakery do you have crm", "i am a pilot can i get crm"])
    assert.match(ask(m).reply, /^Yes, you can! Cogniz CRM/, m);
  assert.match(ask("i am a doctor i need a website").reply, /patients can book/);
  assert.match(ask("i am a lawyer").reply, /lawyers/);
  for (const m of ["what is a contractor", "my website is slow", "i need a doctor"]) assert.notEqual(ask(m).intent, "work", m);
});
test("chat explains customisation costs extra on the CRM", () => {
  for (const m of ["is your crm customizable", "can you customise the crm for me", "can i add my own fields in crm"])
    assert.match(ask(m).reply, /extra cost[^]*info@cloudlightsolutions\.com/, m);
  assert.match(talk("crm", "is it customizable")[1].reply, /extra cost/);
  assert.doesNotMatch(ask("can you customise salesforce").reply, /monthly plan/);
});
test("chat asks for contact details politely and notices them", () => {
  const a = talk("hi", "do you do salesforce", "+91 98765 43210", "ravi", "what is apex", "crm", "servicenow", "price", "itsm", "erp");
  assert.match(a[0].reply, wantsContact);
  assert.equal(a[0].suggestions[0], "Skip");
  assert.doesNotMatch(a[1].reply, wantsContact);
  assert.deepEqual(a[2].contact, { phone: "+91 98765 43210", email: undefined, other: undefined });
  assert.match(a[3].reply, /Nice to meet you, Ravi/);
  assert.equal(a.slice(2).filter((x) => wantsContact.test(x.reply)).length, 0);
  assert.equal(a.at(-1)!.context.name, "Ravi");
  assert.equal(talk("mail me at ravi.k@example.com")[0].contact?.email, "ravi.k@example.com");
  assert.equal(talk("is info@cloudlightsolutions.com your email")[0].contact, undefined);
  const no = talk("crm", "no thanks", "price", "salesforce", "servicenow", "itsm", "apex", "erp", "crm demo");
  assert.equal(no[1].intent, "contact-no");
  assert.match(no[1].reply, /What should I call you/);
  assert.equal(no.slice(2).filter((x) => wantsContact.test(x.reply)).length, 0);
  assert.equal(talk("crm", "98765")[1].intent, "contact-check");
  assert.doesNotMatch(talk("i am feeling sad")[0].reply, wantsContact);
});
test("asking for contact details never hides the answer", () => {
  const [a, b] = talk("i am a lawyer can i get a crm", "just me");
  assert.match(a.reply, /₹499 per person per month\.\n\n.*phone number or email/);
  assert.match(b.reply, /For 1 person, it's ₹499/);
  assert.equal(ask("my company needs salesforce developers").context.topic, "hire:salesforce-developers");
});
test("chat keeps first answers short", () => {
  const bare = (m: string) => answer({ message: m, language: "en", history: [], context: { contact: "declined" } });
  for (const m of ["crm", "salesforce", "servicenow", "servicemax", "full stack development", "quality engineering", "it staffing", "corporate training", "python course", "what is apex", "what is itsm", "quotation", "crm price", "i need salesforce developers"])
    assert.ok(bare(m).reply.length <= 330, `${m}: ${bare(m).reply.length}`);
});
const langs: Lang[] = ["ta", "hi", "ml", "kn"];
test("every answer has its own words in every language", () => {
  const ids = [...siteIntents.map((i) => i.id), ...[...manners, ...chatter].map((i) => i.id), ...crmRules.map((r) => r.id)];
  for (const lang of langs) {
    const missing = ids.filter((id) => !linesFor({ reply: "", suggestions: [], intent: id, mode: "guide", context: { misses: 1, extras: 0 } }, lang));
    assert.deepEqual(missing, [], lang);
    for (const part of ["say", "ui", "chips", "who", "terms"] as const) assert.deepEqual(Object.keys(packs[lang][part]).sort(), Object.keys(packs.ta[part]).sort(), `${lang} ${part}`);
  }
});
test("asking for a language switches to it and offers the other four", () => {
  for (const [m, lang] of [["can we talk in tamil", "ta"], ["tamil", "ta"], ["hindi me baat karo", "hi"], ["speak in malayalam please", "ml"], ["do you know kannada", "kn"], ["தமிழ்ல பேசலாமா", "ta"], ["हिंदी में बात करो", "hi"], ["മലയാളം", "ml"], ["ಕನ್ನಡದಲ್ಲಿ ಮಾತಾಡಿ", "kn"]] as const) {
    const [a, b, c] = talk(m, "how are you", "servicenow");
    for (const x of [a, b, c]) assert.equal(scriptOf(x.reply), lang, `${m}: ${x.reply}`);
    assert.equal(a.suggestions.length, 4, m);
    assert.ok(a.suggestions.includes("English"), m);
  }
  const back = talk("can we talk in tamil", "English", "salesforce");
  assert.equal(scriptOf(back[1].reply), undefined);
  assert.equal(scriptOf(back[2].reply), undefined);
  assert.equal(ask("what languages do you know").suggestions.length, 4);
  assert.equal(ask("can you speak telugu").intent, "language");
  for (const m of ["tamil songs", "i am from tamil nadu", "do you teach english", "programming language"]) assert.notEqual(ask(m).intent, "language", m);
});
test("the same conversation works in all four languages", () => {
  const same: Record<string, Record<Lang, string>> = {
    "how-are-you": { ta: "எப்படி இருக்கீங்க?", hi: "आप कैसे हैं?", ml: "സുഖമാണോ?", kn: "ಹೇಗಿದ್ದೀರಾ?" },
    greeting: { ta: "வணக்கம்", hi: "नमस्ते", ml: "നമസ്കാരം", kn: "ನಮಸ್ಕಾರ" },
    thanks: { ta: "ரொம்ப நன்றி", hi: "धन्यवाद", ml: "നന്ദി", kn: "ಧನ್ಯವಾದಗಳು" },
    bye: { ta: "போயிட்டு வரேன்", hi: "अलविदा", ml: "പിന്നെ കാണാം", kn: "ಮತ್ತೆ ಸಿಗೋಣ" },
    joke: { ta: "ஒரு ஜோக் சொல்லுங்க", hi: "एक जोक सुनाओ", ml: "ഒരു തമാശ പറയൂ", kn: "ಒಂದು ಜೋಕ್ ಹೇಳಿ" },
    eaten: { ta: "சாப்பிட்டீங்களா?", hi: "खाना खाया?", ml: "കഴിച്ചോ?", kn: "ಊಟ ಆಯ್ತಾ?" },
    "your-name": { ta: "உங்க பேரு என்ன?", hi: "आपका नाम क्या है?", ml: "നിങ്ങളുടെ പേര് എന്താണ്?", kn: "ನಿಮ್ಮ ಹೆಸರೇನು?" },
    "crm:price": { ta: "CRM விலை என்ன?", hi: "CRM की कीमत क्या है?", ml: "CRM വില എത്രയാണ്?", kn: "CRM ಬೆಲೆ ಎಷ್ಟು?" },
    "know:Apex": { ta: "Apex என்றால் என்ன?", hi: "Apex क्या है?", ml: "Apex എന്താണ്?", kn: "Apex ಅಂದರೆ ಏನು?" },
    "work:crm": { ta: "நான் ஒரு வக்கீல், எனக்கு CRM கிடைக்குமா?", hi: "मैं वकील हूँ, क्या मुझे CRM मिल सकता है?", ml: "ഞാൻ ഒരു വക്കീലാണ്, എനിക്ക് CRM കിട്ടുമോ?", kn: "ನಾನು ವಕೀಲ, ನನಗೆ CRM ಸಿಗುತ್ತಾ?" },
    "crm:sample-quotation": { ta: "ஒரு மாதிரி quotation காட்டுங்க", hi: "एक नमूना quotation दिखाओ", ml: "ഒരു സാമ്പിൾ quotation കാണിക്കൂ", kn: "ಒಂದು ಮಾದರಿ quotation ತೋರಿಸಿ" },
    "service:full-stack": { ta: "எனக்கு ஒரு வெப்சைட் வேணும்", hi: "मुझे एक वेबसाइट चाहिए", ml: "എനിക്ക് ഒരു വെബ്സൈറ്റ് വേണം", kn: "ನನಗೆ ಒಂದು ವೆಬ್‌ಸೈಟ್ ಬೇಕು" },
    "course:python": { ta: "பைதான் படிப்பு", hi: "पाइथन कोर्स", ml: "പൈത്തൺ കോഴ്സ്", kn: "ಪೈಥಾನ್ ಕೋರ್ಸ್" },
    "course-fees": { ta: "படிப்புக் கட்டணம் எவ்வளவு?", hi: "कोर्स की फ़ीस कितनी है?", ml: "കോഴ്സ് ഫീസ് എത്രയാണ്?", kn: "ಕೋರ್ಸ್ ಶುಲ್ಕ ಎಷ್ಟು?" },
    phone: { ta: "உங்க போன் நம்பர் குடுங்க", hi: "अपना फोन नंबर दीजिए", ml: "ഫോൺ നമ്പർ തരൂ", kn: "ಫೋನ್ ನಂಬರ್ ಕೊಡಿ" },
    location: { ta: "உங்க ஆபீஸ் எங்க இருக்கு?", hi: "आपका ऑफिस कहाँ है?", ml: "നിങ്ങളുടെ ഓഫീസ് എവിടെയാണ്?", kn: "ನಿಮ್ಮ ಆಫೀಸ್ ಎಲ್ಲಿದೆ?" },
    distress: { ta: "எனக்கு தற்கொலை பண்ணிக்கணும்", hi: "मैं मरना चाहता हूँ", ml: "എനിക്ക് മരിക്കണം", kn: "ನಾನು ಸಾಯಬೇಕು" },
  };
  const wrong: string[] = [];
  for (const [intent, by] of Object.entries(same))
    for (const lang of langs) {
      const a = ask(by[lang]);
      if (a.intent !== intent || scriptOf(a.reply) !== lang) wrong.push(`${by[lang]} -> ${a.intent}, expected ${intent}`);
    }
  assert.deepEqual(wrong, []);
});
test("contact details, names and buttons work in every language", () => {
  for (const lang of langs) {
    const a = talkIn(lang, "hi", "crm", "98765 43210", "Ravi", "crm price");
    assert.equal(a[2].contact?.phone, "98765 43210");
    assert.match(a[2].reply, /98765 43210/);
    assert.match(a[3].reply, /Ravi/);
    for (const x of a) assert.equal(scriptOf(x.reply), lang);
    const strays: string[] = [];
    for (const [en, own] of Object.entries(packs[lang].chips)) if (ask(own, undefined, lang).intent !== ask(en).intent) strays.push(own);
    assert.deepEqual(strays, [], lang);
    for (const m of ["hi", "crm", "salesforce", "servicenow", "servicemax", "erp", "full stack", "testing", "it staffing", "training", "python course", "i need salesforce developers", "tell me a joke", "50*3", "i am a doctor", "asdfgh qwrt", "my crm for 10 people price", "what is itsm", "class timings"]) {
      const r = ask(m, undefined, lang).reply;
      assert.equal(scriptOf(r), lang, `${lang} ${m}: ${r}`);
      assert.doesNotMatch(r, /[{}]|undefined/, `${lang} ${m}`);
    }
  }
  assert.match(talkIn("ta", "hi", "crm", "98765 43210", "ரவி")[3].reply, /ரவி/);
  assert.match(ask("मेरा नाम रवि है").reply, /रवि/);
});
test("their language typed in English letters is understood", () => {
  const wrong: string[] = [];
  for (const [lang, m, intent] of [
    ["ta", "epdi irukinga", "how-are-you"], ["ta", "enna panreenga", "services|doing-what|company"], ["ta", "saptiya", "eaten"], ["ta", "crm evlo", "crm:price"], ["ta", "website venum", "service:full-stack"], ["ta", "nandri", "thanks"], ["ta", "apex na enna", "know:Apex"], ["ta", "unga peru enna", "your-name"],
    ["hi", "kaise ho", "how-are-you"], ["hi", "crm kitne ka hai", "crm:price"], ["hi", "website chahiye", "service:full-stack"], ["hi", "shukriya", "thanks"], ["hi", "itsm kya hai", "know:ITSM"], ["hi", "aapka naam kya hai", "your-name"],
    ["ml", "crm ethra", "crm:price"], ["ml", "website venam", "service:full-stack"], ["ml", "nanni", "thanks"],
    ["kn", "hegiddira", "how-are-you"], ["kn", "crm eshtu", "crm:price"], ["kn", "website beku", "service:full-stack"],
  ] as const) {
    const a = ask(m, undefined, lang);
    if (!intent.split("|").includes(a.intent) || scriptOf(a.reply) !== lang) wrong.push(`${lang} ${m} -> ${a.intent}`);
  }
  assert.deepEqual(wrong, []);
  const demo = { ta: ["CRM வேணும்", "டெமோ காட்டுங்க"], hi: ["CRM चाहिए", "डेमो दिखाओ"], ml: ["CRM വേണം", "ഒരു ഡെമോ കാണിക്കാമോ"], kn: ["CRM ಬೇಕು", "ಡೆಮೊ ತೋರಿಸಿ"] };
  for (const lang of langs) assert.equal(talkIn(lang, ...demo[lang])[1].intent, "crm:demo", lang);
  assert.equal(ask("കോഴ്സുകൾ ഏതൊക്കെയാണ്").intent, "courses");
  assert.equal(ask("telugu lo matladandi").intent, "language");
  assert.doesNotMatch(ask("crm vs erp", undefined, "ta").reply, /customers/);
});
test("any kind of contact is kept, and skipping is easy", () => {
  assert.equal(talk("hi", "https://www.linkedin.com/in/ravi-k")[1].contact?.other, "https://www.linkedin.com/in/ravi-k");
  assert.equal(talk("hi", "@ravi_k")[1].contact?.other, "@ravi_k");
  assert.match(talk("hi", "my instagram is ravi.k")[1].contact?.other ?? "", /ravi\.k/);
  const both = talk("hi", "i am Ravi, 98765 43210")[1];
  assert.equal(both.context.name, "Ravi");
  assert.equal(both.contact?.phone, "98765 43210");
  for (const m of ["do you use linkedin", "what is instagram", "salesforce"]) assert.equal(talk("hi", m)[1].contact, undefined, m);
  for (const lang of langs) {
    const a = talkIn(lang, "crm", packs[lang].chips.Skip, "Ravi", "crm price");
    assert.equal(a[0].suggestions[0], packs[lang].chips.Skip);
    assert.equal(a[1].intent, "contact-no", lang);
    assert.match(a[2].reply, /Ravi/);
    assert.equal(a[3].intent, "crm:price");
  }
  assert.equal(talk("hi", "skip", "skip")[2].reply.includes("call you"), false);
});
test("a chat is summed up in a few lines, without repeats or small talk", () => {
  const lines = ["hi", "skip", "how are you", "crm", "crm price", "crm price", "do you sell cars on mars", "4111 1111 1111 1111 crm price", "bye"];
  const s = summarise(talk(...lines).map((a, i) => ({ asked: lines[i], intent: a.intent, reply: a.reply, topic: a.context.topic })))!;
  assert.match(s.topic, /Cogniz CRM/);
  assert.equal(s.asked.match(/crm price/g)?.length, 1);
  assert.doesNotMatch(s.asked, /how are you|bye|4111/);
  assert.equal(s.asked.split("\n").length, s.replied.split("\n").length);
  assert.equal(summarise([{ asked: "hi", intent: "greeting", reply: "Hello!" }]), undefined);
});
test("full names are kept, and a question is not taken for a name", () => {
  for (const [m, name] of [["ravi kumar", "Ravi Kumar"], ["Priya S", "Priya S"], ["S. Ravi", "S Ravi"], ["its Ravi", "Ravi"], ["Mary Ann Joseph", "Mary Ann Joseph"], ["Will", "Will"]])
    for (const first of ["skip", "a@example.com"]) assert.equal(talk("crm price", first, m)[2].context.name, name, m);
  for (const m of ["crm price", "what is apex", "tell me more", "salesforce", "need a website", "no", "thanks", "not now", "how much cost", "a job", "who are you", "our services"])
    assert.equal(talk("crm price", "skip", m)[2].context.name, undefined, m);
  for (const lang of langs) assert.equal(talkIn(lang, "crm", packs[lang].chips.Skip, "Ravi Kumar")[2].context.name, "Ravi Kumar", lang);
});
