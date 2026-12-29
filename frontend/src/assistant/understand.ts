/**
 * Turns what people actually type into plain words the assistant can match:
 * "hii hw r u" -> "hi how are you", "y-o-u" -> "you", "salsforce" -> "salesforce".
 */

/** Short forms, chat slang, common slips, and everyday Tamil/Hindi typed in English. */
const shortForms: Record<string, string> = {
  // people and verbs
  u: "you", yu: "you", yo: "you", yuo: "you", yoy: "you", uu: "you", youu: "you",
  r: "are", ar: "are", aer: "are", re: "are", arr: "are", aree: "are", ur: "your", yor: "your", yr: "your", urs: "yours",
  im: "i am", iam: "i am", ive: "i have", ill: "i will", youre: "you are", ure: "you are",
  dont: "do not", dnt: "do not", cant: "can not", cannot: "can not", wont: "will not", didnt: "did not", isnt: "is not",
  doesnt: "does not", havent: "have not", couldnt: "could not", wouldnt: "would not", arent: "are not", wasnt: "was not",
  whats: "what is", wats: "what is", whos: "who is", hows: "how is", wheres: "where is", thats: "that is", its: "it is", lets: "let us",
  // question words
  hw: "how", hwo: "how", hoe: "how", hou: "how", wat: "what", wht: "what", waht: "what", whta: "what", wt: "what", wut: "what",
  wen: "when", whn: "when", wer: "where", whr: "where", whre: "where", wch: "which", whch: "which", hwy: "why", y: "why", wy: "why", hu: "who", wo: "who",
  // small words
  teh: "the", d: "the", n: "and", nd: "and", adn: "and", abt: "about", abut: "about", bout: "about", wid: "with", wit: "with", wth: "with",
  fr: "for", fro: "for", frm: "from", b4: "before", bcoz: "because", bcz: "because", cuz: "because", coz: "because", becoz: "because",
  shud: "should", cud: "could", wud: "would", cn: "can", cna: "can", hv: "have", hve: "have", hav: "have", hvae: "have", gt: "get", giv: "give", tel: "tell", tll: "tell",
  wanna: "want to", wnt: "want", wan: "want", gonna: "going to", gotta: "have to", gimme: "give me", lemme: "let me", kno: "know", knw: "know", nw: "now", nxt: "next",
  sm1: "someone", ppl: "people", smth: "something", sth: "something", evry: "every", v: "we", vil: "will", wil: "will", nid: "need", ned: "need", ne: "any", hlp: "help",
  // courtesy
  pls: "please", plz: "please", plzz: "please", pleas: "please", plss: "please", thx: "thanks", thnx: "thanks", tnx: "thanks", thnks: "thanks", tks: "thanks", tq: "thank you", ty: "thank you", tysm: "thank you", thanku: "thank you", thankyou: "thank you", thnk: "thank",
  sry: "sorry", srry: "sorry", sory: "sorry", soory: "sorry", np: "no problem", yw: "welcome", gud: "good", gd: "good", goood: "good", grt: "great", nyc: "nice", nyce: "nice", awsm: "awesome",
  k: "ok", kk: "ok", okay: "ok", okey: "ok", okk: "ok", oky: "ok", okie: "ok", yep: "yes", yeah: "yes", yea: "yes", yup: "yes", yess: "yes", ys: "yes", yeh: "yes", nope: "no", nah: "no", noo: "no", naa: "no",
  // greetings
  hy: "hi", hie: "hi", hii: "hi", helo: "hello", hlo: "hello", hllo: "hello", hallo: "hello", hullo: "hello", helllo: "hello", heyy: "hey", heya: "hey", hola: "hi", hiya: "hi", hru: "how are you", hbu: "how about you", wbu: "what about you", wyd: "what are you doing", sup: "what is up", wassup: "what is up", whatsup: "what is up", wasup: "what is up", ssup: "what is up",
  gm: "good morning", gn: "good night", gnyt: "good night", mrng: "morning", mrg: "morning", mornin: "morning", evng: "evening", evg: "evening", nyt: "night", nite: "night",
  tc: "take care", cya: "see you", byee: "bye", bubye: "bye", bbye: "bye", ttyl: "talk to you later", gtg: "have to go", brb: "be right back",
  // chat talk
  idk: "i do not know", dunno: "i do not know", btw: "by the way", asap: "urgent", lol: "haha", lmao: "haha", rofl: "haha", hehe: "haha", hahaha: "haha", hahah: "haha", omg: "wow", fyi: "for your information", msg: "message", info: "information", tmrw: "tomorrow", tmr: "tomorrow", tdy: "today", bro: "friend", bruh: "friend", dude: "friend", mate: "friend", mch: "much", cst: "cost", tht: "that", thn: "then", jst: "just", mening: "meaning", diff: "difference", btwn: "between", versus: "vs", buddy: "friend", machi: "friend", macha: "friend", nanba: "friend", bhai: "friend", yaar: "friend", sis: "friend",
  // our world
  sf: "salesforce", sfdc: "salesforce", smax: "servicemax", svmx: "servicemax", dev: "developer", devs: "developers", admn: "admin", crs: "course", cert: "certificate", certs: "certificates", exp: "experience", proj: "project", reqs: "requirements", req: "requirement", mgmt: "management", mtg: "meeting", appt: "appointment", ph: "phone", num: "number", addr: "address", loc: "location", amt: "amount", qa: "testing", fullstack: "full stack", fs: "full stack", uiux: "ui ux", js: "javascript", py: "python", staffs: "staff",
  // Tamil in English letters
  vanakkam: "hello", vanakam: "hello", vannakam: "hello", epdi: "how are you", eppadi: "how are you", yepdi: "how are you", nandri: "thank you", nandrii: "thank you", saptiya: "did you eat", saaptiya: "did you eat", saptingala: "did you eat", sapteengla: "did you eat", evlo: "how much price", evalo: "how much price", evvalavu: "how much price", enga: "where", yaaru: "who", yaru: "who", venum: "need", vendum: "need", seri: "ok", sari: "ok", aama: "yes", ama: "yes", illa: "no", illai: "no", padikka: "learn", vela: "job", velai: "job",
  // Hindi in English letters
  namaste: "hello", namaskar: "hello", namaskaram: "hello", namaskara: "hello", kaise: "how are you", kaisa: "how are you", kese: "how are you", shukriya: "thank you", dhanyavad: "thank you", dhanyawad: "thank you", kitna: "how much price", kitne: "how much price", kya: "what", kahan: "where", kaha: "where", kaun: "who", chahiye: "need", haan: "yes", han: "yes", nahi: "no", nahin: "no", accha: "ok", acha: "ok", theek: "ok", thik: "ok", naukri: "job", sugamano: "how are you", hegiddira: "how are you", hegiddiya: "how are you",
};

/** Short forms that only mean this when they are the whole message. */
const wholeMessage: Record<string, string> = {
  sure: "yes", ya: "yes", ge: "good evening", ga: "good afternoon", noon: "good afternoon", snow: "servicenow", ho: "hello", oh: "ok", m: "ok", hm: "ok", hmm: "ok", hmmm: "ok",
};
/** Whole phrases, read before the single words above. */
const phrases: [RegExp, string][] = [
  [/\b(aap |tum |ap )?(kaise|kaisa|kaisi|kese) (ho|hai|hain|h)\b/g, "how are you"],
  [/\b(epdi|eppadi|yepdi|epadi) (iruk\w*|irruk\w*)\b/g, "how are you"],
  [/\b(kitna|kitne|kya) (hai|hain|h)\b/g, "$1"],
  [/^hai\b/g, "hi"],
  [/\bsnow (developer|admin|consultant|project|support|implementation)/g, "servicenow $1"],
  [/\bsaptiya|saaptiya|saptingala|sapteengala\b/g, "did you eat"],
];

/** Filler left over after the lines above, e.g. "epdi iruka", "kaise ho". */
const filler = /\b(iruka|irukka|irukinga|irukeenga|irukkinga|irukku|iruku|hain|hai|aap|tum|da|di|pa|la|nga|ji|sir|madam|mam|maam|anna|akka|dear)\b|^friend |\b(friend|boss)$/g;

/** Ordinary words that must never be "corrected" into one of ours. */
const common = new Set(
  `about above after again against alone along already also always among another anyone anything around asked asking away back based because been before began behind being below best better between black blue body book books both bought brain bring brought build building built busy buying call called came cannot care carry case cause chair change cheap check child children city class clean clear clever close cloud code coffee cold color come comes coming common could country cricket cross daily dance dark data date days dead deal dear death deep design desk died dinner does doing done door doubt down draw dream dress drink drive during each early earth easy eating eight either else empty english enjoy enough even evening event ever every everyone everything exam example face fact fail fall family famous far fast father fed feed feeds favourite fear feel feeling feels felt field fight film final find fine finish fire first fish five floor flow focus follow food foot football force forget form found four free fresh friend friends from front full funny future game games gave girl give given glad goes going gold gone good great green ground group grow guess half hand happen happy hard hate have head hear heard heart heavy held hell hello help here hers high hire hold holiday home hope horse hotel hour hours house huge human hungry hurt idea image inside island issue items join joke jokes jump just keep kept kids kill kind king kitchen knew know known land large last late later laugh lead leave left less letter level life light like line list listen little live lives living local long look looking lost loud love lovely lower luck lunch made mail main make makes making many market matter maybe mean means meet mind mine minute miss mobile moment money month months moon more morning most mother mouth move movie movies much music must name named near need needs never news next nice night nine none north note nothing notice number ocean offer office often once ones only open order other ours outside over page paid pain paper parent park part party pass past people perfect phone photo pick picture piece place plan play player please plus point poor possible post power pretty price prime problem pull push quick quiet quite rain read ready real really reason right river road room round rule rules safe said sale same save says school second seem seen self sell send sense sent seven shall shape share shoes shop short should show sick side sign silly simple since sing single sister site size skin skip sleep slow small smart smile snow social soft some someone something song songs soon sorry sort sound south speak special spend sport stand star start state stay step still stop store story street strong student study stuff such summer super sure swim table take taken talk talking tall taste teach team tell than thank that their them then there these they thing things think third this those thought three through time times tired today together told tomorrow tonight took town train travel tree tried trip true trust truth trying turn twelve twenty under until upon used useful user uses using usual value very visit voice wait walk wall want wanted wants warm wash watch water ways wear weather week weekend weeks well went were west what when where which while white whole whom whose wife will wind window winter wish with without woman women wonder word words work works world worry worse worst worth would write wrong year years yellow yesterday young your yours zero`.split(/\s+/),
);

/** Edit distance where swapping two neighbouring letters counts as one slip. */
export function slips(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (same ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = last;
    last = row;
  }
  return last[b.length];
}

export function makeUnderstand(vocabulary: Set<string>) {
  const words = [...vocabulary].filter((w) => w.length >= 4);
  const known = (w: string) => vocabulary.has(w) || common.has(w);
  const cache = new Map<string, string>();
  const glue = new Set(["you", "are", "how", "who", "why", "the", "can", "not", "hi", "hey", "i", "am", "is", "to", "my", "me", "we", "do"]);
  /** Fewest known words that use up every letter, or nothing. */
  function split(letters: string) {
    const best: (string[] | undefined)[] = [[]];
    for (let end = 1; end <= letters.length; end++)
      for (let from = Math.max(0, end - 14); from < end; from++) {
        const word = letters.slice(from, end);
        const head = best[from];
        if (head && (glue.has(word) || (word.length > 2 && known(word))) && head.length + 1 < (best[end]?.length ?? 99))
          best[end] = [...head, word];
      }
    return best[letters.length];
  }
  function correct(word: string) {
    if (word.length < 4 || /\d/.test(word) || known(word)) return word;
    // plurals and simple endings of words we know are fine as they are
    if (/(s|es|ed|ing)$/.test(word) && known(word.replace(/(es|s|ed|ing)$/, ""))) return word;
    const hit = cache.get(word);
    if (hit) return hit;
    const max = word.length >= 8 ? 2 : 1;
    let best = word;
    let score = max + 1;
    for (const w of words) {
      // In four-letter words one changed letter is usually just another word.
      if (word.length === 4 && w.length <= 4 && [...w].sort().join() !== [...word].sort().join()) continue;
      const s = slips(word, w, max) + (w[0] === word[0] ? 0 : 0.5);
      if (s <= max && s < score) [best, score] = [w, s];
    }
    // Two words typed as one: "customobject"
    if (best === word && word.length >= 7)
      for (let i = 3; i <= word.length - 3; i++)
        if (vocabulary.has(word.slice(0, i)) && vocabulary.has(word.slice(i))) {
          best = `${word.slice(0, i)} ${word.slice(i)}`;
          break;
        }
    if (cache.size < 5000) cache.set(word, best);
    return best;
  }
  return function understand(raw: string) {
    let text = raw
      .toLowerCase()
      .replace(/[\u2018\u2019`]/g, "'")
      .replace(/\b(i|you|he|she|we|they|who|it)'d\b/g, "$1 would")
      .replace(/\b(i|you|he|she|we|they|it|that)'ll\b/g, "$1 will")
      .replace(/\b(you|we|they)'re\b/g, "$1 are")
      .replace(/\b(you|we|they)'ve\b/g, "$1 have")
      .replace(/'/g, "")
      // "y-o-u", "a.r.e": a word spelled out letter by letter
      .replace(/\b[a-z](?:[-._][a-z]){1,}\b/g, (m) => m.replace(/[-._]/g, ""))
      .replace(/ui\s*\/\s*ux/g, "ui ux")
      .replace(/\.net\b/g, " dotnet ")
      .replace(/\bnode\.?js\b/g, "node")
      .replace(/\be-?mail\b/g, "email")
      .replace(/\bservice[\s-]+now\b/g, "servicenow")
      .replace(/\bservice[\s-]+max\b/g, "servicemax")
      .replace(/\bsales[\s-]+force\b/g, "salesforce")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
    // "h o w a r e y o u": letters typed one by one
    text = text.replace(/\b[a-z](?: [a-z]){2,}\b/g, (m) => {
      const words = split(m.replace(/ /g, ""));
      return words ? words.join(" ") : m;
    });
    for (const [from, to] of phrases) text = text.replace(from, to);
    if (Object.hasOwn(wholeMessage, text)) return wholeMessage[text];
    const out = text.split(" ").map((w) => {
      if (/^h+i+$/.test(w)) return "hi";
      if (/^h+e+y+$/.test(w)) return "hey";
      if (/^h+e+l+o+$/.test(w)) return "hello";
      if (/^(ha|he){2,}h?$/.test(w)) return "haha";
      const plain = known(w) ? w : w.replace(/(.)\1{2,}/g, "$1$1");
      if (Object.hasOwn(shortForms, plain)) return shortForms[plain];
      const single = plain.replace(/(.)\1/g, "$1");
      if (!known(plain) && plain !== single && (known(single) || Object.hasOwn(shortForms, single)))
        return shortForms[single] ?? single;
      return correct(plain);
    });
    return out
      .join(" ")
      .replace(/\bservice now\b/g, "servicenow")
      .replace(/\bservice max\b/g, "servicemax")
      .replace(/\bsales force\b/g, "salesforce")
      .replace(filler, " ").replace(/\s+/g, " ").trim();
  };
}
