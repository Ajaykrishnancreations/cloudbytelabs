/** Tamil, Hindi, Malayalam and Kannada replies. English lives in site.ts and talk.ts. */
import { bullets, course, courses, crm, EMAIL, hire, role, service, type Topic } from "./facts";

export type Lang = "ta" | "hi" | "ml" | "kn";
type Key = "hello" | "howAreYou" | "fine" | "thanks" | "bye" | "bot" | "services" | "courses" | "beginner" | "career" | "fees" | "timing" | "contact" | "unknown" | "handoff";
type Copy = Record<Key, string> & { covers: string; learn: string; crm: string; chips: { services: string; courses: string; fees: string; contact: string } };

const eight = "Salesforce, ServiceNow, ServiceMax, CRM & ERP Advisory, Full Stack Development, Quality Engineering, IT Staffing, Corporate Training";
export const copy: Record<Lang, Copy> = {
  ta: {
    hello: "வணக்கம்! எப்படி இருக்கீங்க? உங்களுக்கு நான் எப்படி உதவலாம்?",
    howAreYou: "நான் நல்லா இருக்கேன், கேட்டதுக்கு நன்றி! நீங்க எப்படி இருக்கீங்க?",
    fine: "ரொம்ப சந்தோஷம்! சொல்லுங்க, உங்களுக்கு என்ன உதவி வேணும்?",
    thanks: "பரவாயில்லை! வேற ஏதாவது தெரிஞ்சுக்கணுமா?",
    bye: "சரி, பிறகு பார்க்கலாம்! எப்போ வேணும்னாலும் வாங்க.",
    bot: "நான் CloudLight உதவியாளர், ஒரு தானியங்கி ரோபோ. மனிதரிடம் பேச வேண்டுமென்றால் " + EMAIL + " என்ற முகவரிக்கு எழுதுங்கள்.",
    services: `நாங்கள் வழங்கும் சேவைகள்: ${eight}.\n\nஉங்களுக்கு எது தேவை?`,
    courses: "Salesforce, MERN Stack, UI/UX Design, Python ஆகிய படிப்புகள் உள்ளன. எதில் ஆர்வம்?",
    beginner: "ஆமாம், புதியவர்களும் சேரலாம்! எல்லாப் படிப்பும் அடிப்படையிலிருந்து தொடங்கும். ஒரு மடிக்கணினி, நல்ல இணையம், பயிற்சிக்கு நேரம் இருந்தால் போதும்.",
    career: "சுயவிவரம், போர்ட்ஃபோலியோ, மாதிரி நேர்காணல் ஆகியவற்றில் உதவுகிறோம். ஆனால் வேலைக்கோ சம்பளத்துக்கோ உத்தரவாதம் தருவதில்லை.",
    fees: `செலவு வேலையைப் பொறுத்தது, அதனால் இங்கே சரியான தொகை சொல்ல முடியாது. முதல் அழைப்பு இலவசம். ${EMAIL} என்ற முகவரிக்கு எழுதுங்கள்.`,
    timing: `காலை, மாலை, வசதியான நேரங்களில் வகுப்புகள் திட்டமிடப்பட்டுள்ளன. அடுத்த வகுப்புத் தேதிக்கு ${EMAIL} என்ற முகவரியில் கேளுங்கள்.`,
    contact: `${EMAIL} என்ற முகவரிக்கு மின்னஞ்சல் அனுப்புங்கள். எங்கள் குழுவில் ஒருவர் பதில் அளிப்பார்.`,
    unknown: "மன்னிக்கவும், எனக்குச் சரியாகப் புரியவில்லை. வேறு விதமாகச் சொல்ல முடியுமா?",
    handoff: `இதற்கு என்னிடம் சரியான பதில் இல்லை. ${EMAIL} என்ற முகவரிக்கு எழுதுங்கள், எங்கள் குழு உங்களுக்கு உதவும்.`,
    covers: "இதில் உள்ளவை",
    crm: `எங்கள் CRM மாத சந்தாவில் கிடைக்கும்; மாதம் ${crm.from} முதல் தொடங்குகிறது.`,
    learn: "இந்தப் படிப்பில் உள்ளவை",
    chips: { services: "சேவைகள்", courses: "படிப்புகள்", fees: "கட்டணம்", contact: "தொடர்பு" },
  },
  hi: {
    hello: "नमस्ते! आप कैसे हैं? मैं आपकी क्या मदद कर सकता हूँ?",
    howAreYou: "मैं बढ़िया हूँ, पूछने के लिए शुक्रिया! आप कैसे हैं?",
    fine: "यह सुनकर अच्छा लगा! बताइए, आपको किस चीज़ में मदद चाहिए?",
    thanks: "कोई बात नहीं! कुछ और जानना है?",
    bye: "ठीक है, फिर मिलेंगे! जब चाहें वापस आइए।",
    bot: `मैं CloudLight का सहायक हूँ, एक ऑटोमैटिक रोबोट। किसी इंसान से बात करनी हो तो ${EMAIL} पर लिखें।`,
    services: `हमारी सेवाएँ: ${eight}.\n\nआपको किसकी ज़रूरत है?`,
    courses: "हम Salesforce, MERN Stack, UI/UX Design और Python सिखाते हैं। आपकी रुचि किसमें है?",
    beginner: "हाँ, बिल्कुल नए लोग भी जुड़ सकते हैं! हर कोर्स बुनियाद से शुरू होता है। बस एक लैपटॉप, अच्छा इंटरनेट और अभ्यास का समय चाहिए।",
    career: "हम रेज़्यूमे, पोर्टफोलियो और मॉक इंटरव्यू में मदद करते हैं। लेकिन नौकरी या वेतन की गारंटी नहीं देते।",
    fees: `खर्च काम पर निर्भर करता है, इसलिए यहाँ सही रकम नहीं बता सकता। पहली कॉल मुफ़्त है। ${EMAIL} पर लिखें।`,
    timing: `सुबह, शाम और सुविधाजनक समय की कक्षाएँ योजना में हैं। अगले बैच की तारीख के लिए ${EMAIL} पर पूछें।`,
    contact: `${EMAIL} पर ईमेल करें। हमारी टीम में से कोई आपको जवाब देगा।`,
    unknown: "माफ़ कीजिए, मैं ठीक से समझ नहीं पाया। क्या आप इसे दूसरे शब्दों में बता सकते हैं?",
    handoff: `इसका सही जवाब मेरे पास नहीं है। ${EMAIL} पर लिखें, हमारी टीम आपकी मदद करेगी।`,
    covers: "इसमें शामिल है",
    crm: `हमारा CRM मासिक सब्सक्रिप्शन पर मिलता है, जो ${crm.from} प्रति माह से शुरू होता है।`,
    learn: "इस कोर्स में आप सीखेंगे",
    chips: { services: "सेवाएँ", courses: "कोर्स", fees: "शुल्क", contact: "संपर्क" },
  },
  ml: {
    hello: "നമസ്കാരം! സുഖമാണോ? ഞാൻ എങ്ങനെ സഹായിക്കണം?",
    howAreYou: "എനിക്ക് സുഖമാണ്, ചോദിച്ചതിന് നന്ദി! നിങ്ങൾക്ക് സുഖമാണോ?",
    fine: "സന്തോഷം! പറയൂ, എന്ത് സഹായമാണ് വേണ്ടത്?",
    thanks: "സന്തോഷം! വേറെ എന്തെങ്കിലും അറിയണോ?",
    bye: "ശരി, പിന്നെ കാണാം! എപ്പോൾ വേണമെങ്കിലും വരൂ.",
    bot: `ഞാൻ CloudLight സഹായി, ഒരു ഓട്ടോമാറ്റിക് റോബോട്ട് ആണ്. ഒരാളോട് സംസാരിക്കണമെങ്കിൽ ${EMAIL} എന്ന വിലാസത്തിൽ എഴുതൂ.`,
    services: `ഞങ്ങളുടെ സേവനങ്ങൾ: ${eight}.\n\nഏതാണ് നിങ്ങൾക്ക് വേണ്ടത്?`,
    courses: "Salesforce, MERN Stack, UI/UX Design, Python കോഴ്‌സുകൾ ഉണ്ട്. ഏതിലാണ് താൽപര്യം?",
    beginner: "അതെ, തുടക്കക്കാർക്കും ചേരാം! എല്ലാ കോഴ്‌സും അടിസ്ഥാനത്തിൽ നിന്ന് തുടങ്ങുന്നു. ഒരു ലാപ്ടോപ്പും നല്ല ഇന്റർനെറ്റും പരിശീലനത്തിന് സമയവും മതി.",
    career: "റെസ്യൂമെ, പോർട്ട്ഫോളിയോ, മാതൃകാ അഭിമുഖം എന്നിവയിൽ സഹായിക്കും. പക്ഷേ ജോലിയോ ശമ്പളമോ ഉറപ്പുനൽകുന്നില്ല.",
    fees: `ചെലവ് ജോലിയെ ആശ്രയിച്ചിരിക്കും, അതിനാൽ കൃത്യമായ തുക ഇവിടെ പറയാനാവില്ല. ആദ്യ കോൾ സൗജന്യമാണ്. ${EMAIL} എന്ന വിലാസത്തിൽ എഴുതൂ.`,
    timing: `രാവിലെയും വൈകുന്നേരവും സൗകര്യപ്രദമായ സമയത്തും ക്ലാസുകൾ പദ്ധതിയിലുണ്ട്. അടുത്ത ബാച്ചിന്റെ തീയതി ${EMAIL} എന്ന വിലാസത്തിൽ ചോദിക്കൂ.`,
    contact: `${EMAIL} എന്ന വിലാസത്തിൽ ഇമെയിൽ അയയ്ക്കൂ. ഞങ്ങളുടെ ടീമിൽ നിന്ന് മറുപടി ലഭിക്കും.`,
    unknown: "ക്ഷമിക്കണം, എനിക്ക് ശരിക്ക് മനസ്സിലായില്ല. മറ്റൊരു രീതിയിൽ പറയാമോ?",
    handoff: `ഇതിന് ശരിയായ ഉത്തരം എന്റെ കൈയിലില്ല. ${EMAIL} എന്ന വിലാസത്തിൽ എഴുതൂ, ഞങ്ങളുടെ ടീം സഹായിക്കും.`,
    covers: "ഇതിൽ ഉൾപ്പെടുന്നത്",
    crm: `ഞങ്ങളുടെ CRM മാസവരിയായി ലഭിക്കും; മാസം ${crm.from} മുതൽ തുടങ്ങുന്നു.`,
    learn: "ഈ കോഴ്‌സിൽ ഉൾപ്പെടുന്നത്",
    chips: { services: "സേവനങ്ങൾ", courses: "കോഴ്‌സുകൾ", fees: "ഫീസ്", contact: "ബന്ധപ്പെടുക" },
  },
  kn: {
    hello: "ನಮಸ್ಕಾರ! ಹೇಗಿದ್ದೀರಾ? ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
    howAreYou: "ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ, ಕೇಳಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದ! ನೀವು ಹೇಗಿದ್ದೀರಾ?",
    fine: "ಸಂತೋಷ! ಹೇಳಿ, ನಿಮಗೆ ಏನು ಸಹಾಯ ಬೇಕು?",
    thanks: "ಪರವಾಗಿಲ್ಲ! ಬೇರೆ ಏನಾದರೂ ತಿಳಿಯಬೇಕೇ?",
    bye: "ಸರಿ, ಮತ್ತೆ ಸಿಗೋಣ! ಯಾವಾಗ ಬೇಕಾದರೂ ಬನ್ನಿ.",
    bot: `ನಾನು CloudLight ಸಹಾಯಕ, ಒಂದು ಸ್ವಯಂಚಾಲಿತ ರೋಬೋಟ್. ವ್ಯಕ್ತಿಯೊಂದಿಗೆ ಮಾತನಾಡಬೇಕಿದ್ದರೆ ${EMAIL} ಗೆ ಬರೆಯಿರಿ.`,
    services: `ನಮ್ಮ ಸೇವೆಗಳು: ${eight}.\n\nನಿಮಗೆ ಯಾವುದು ಬೇಕು?`,
    courses: "Salesforce, MERN Stack, UI/UX Design ಮತ್ತು Python ಕೋರ್ಸ್‌ಗಳಿವೆ. ಯಾವುದರಲ್ಲಿ ಆಸಕ್ತಿ?",
    beginner: "ಹೌದು, ಹೊಸಬರೂ ಸೇರಬಹುದು! ಎಲ್ಲಾ ಕೋರ್ಸ್‌ಗಳು ಮೂಲಭೂತಗಳಿಂದ ಆರಂಭವಾಗುತ್ತವೆ. ಒಂದು ಲ್ಯಾಪ್‌ಟಾಪ್, ಉತ್ತಮ ಇಂಟರ್ನೆಟ್ ಮತ್ತು ಅಭ್ಯಾಸಕ್ಕೆ ಸಮಯ ಸಾಕು.",
    career: "ರೆಸ್ಯೂಮೆ, ಪೋರ್ಟ್‌ಫೋಲಿಯೋ ಮತ್ತು ಮಾದರಿ ಸಂದರ್ಶನಗಳಲ್ಲಿ ಸಹಾಯ ಮಾಡುತ್ತೇವೆ. ಆದರೆ ಉದ್ಯೋಗ ಅಥವಾ ವೇತನದ ಖಾತರಿ ನೀಡುವುದಿಲ್ಲ.",
    fees: `ವೆಚ್ಚ ಕೆಲಸವನ್ನು ಅವಲಂಬಿಸಿದೆ, ಆದ್ದರಿಂದ ಇಲ್ಲಿ ನಿಖರ ಮೊತ್ತ ಹೇಳಲಾಗದು. ಮೊದಲ ಕರೆ ಉಚಿತ. ${EMAIL} ಗೆ ಬರೆಯಿರಿ.`,
    timing: `ಬೆಳಿಗ್ಗೆ, ಸಂಜೆ ಮತ್ತು ಅನುಕೂಲಕರ ಸಮಯದ ತರಗತಿಗಳು ಯೋಜನೆಯಲ್ಲಿವೆ. ಮುಂದಿನ ಬ್ಯಾಚ್ ದಿನಾಂಕಕ್ಕೆ ${EMAIL} ಗೆ ಕೇಳಿ.`,
    contact: `${EMAIL} ಗೆ ಇಮೇಲ್ ಮಾಡಿ. ನಮ್ಮ ತಂಡದವರು ಉತ್ತರಿಸುತ್ತಾರೆ.`,
    unknown: "ಕ್ಷಮಿಸಿ, ನನಗೆ ಸರಿಯಾಗಿ ಅರ್ಥವಾಗಲಿಲ್ಲ. ಬೇರೆ ರೀತಿಯಲ್ಲಿ ಹೇಳುತ್ತೀರಾ?",
    handoff: `ಇದಕ್ಕೆ ಸರಿಯಾದ ಉತ್ತರ ನನ್ನ ಬಳಿ ಇಲ್ಲ. ${EMAIL} ಗೆ ಬರೆಯಿರಿ, ನಮ್ಮ ತಂಡ ಸಹಾಯ ಮಾಡುತ್ತದೆ.`,
    covers: "ಇದರಲ್ಲಿ ಒಳಗೊಂಡಿರುವುದು",
    crm: `ನಮ್ಮ CRM ಮಾಸಿಕ ಚಂದಾದಾರಿಕೆಯಲ್ಲಿ ಲಭ್ಯ; ತಿಂಗಳಿಗೆ ${crm.from} ರಿಂದ ಆರಂಭ.`,
    learn: "ಈ ಕೋರ್ಸ್‌ನಲ್ಲಿ ಒಳಗೊಂಡಿರುವುದು",
    chips: { services: "ಸೇವೆಗಳು", courses: "ಕೋರ್ಸ್‌ಗಳು", fees: "ಶುಲ್ಕ", contact: "ಸಂಪರ್ಕ" },
  },
};

export function scriptOf(text: string): Lang | undefined {
  if (/[\u0B80-\u0BFF]/.test(text)) return "ta";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0D00-\u0D7F]/.test(text)) return "ml";
  if (/[\u0C80-\u0CFF]/.test(text)) return "kn";
}
export const nativeCourse = /படிப்ப|பாட|கற்க|கற்று|பயிற்சி|कोर्स|पाठ्य|सीख|പഠ|കോഴ്|പാഠ്യ|ಕೋರ್ಸ್|ಪಠ್ಯ|ಕಲಿ/;
/** Native-script words, checked in order. */
const native: [Key, RegExp][] = [
  ["howAreYou", /எப்படி (இரு|உள்)|நலமா|कैसे (हैं|हो)|क्या हाल|സുഖമാണോ|എങ്ങനെയുണ്ട്|ಹೇಗಿದ್ದ|ಹೇಗಿದೀ/],
  ["fees", /கட்டண|விலை|செலவு|எவ்வளவு|शुल्क|फीस|फ़ीस|कीमत|कितन|खर्च|ഫീസ്|വില|ചെലവ്|എത്ര|ಶುಲ್ಕ|ಬೆಲೆ|ವೆಚ್ಚ|ಎಷ್ಟು/],
  ["career", /வேலை|சம்பள|नौकरी|करियर|जॉब|वेतन|ജോലി|കരിയർ|ശമ്പള|ಉದ್ಯೋಗ|ವೃತ್ತಿ|ಕೆಲಸ/],
  ["timing", /நேரம்|எப்போது|தேதி|समय|कब|तारीख|സമയം|എപ്പോൾ|തീയതി|ಸಮಯ|ಯಾವಾಗ|ದಿನಾಂಕ/],
  ["beginner", /புதிய|தொடக்க|शुरुआत|नए|തുടക്ക|ಆರಂಭ|ಹೊಸ/],
  ["contact", /தொடர்பு|மின்னஞ்சல்|முகவரி|संपर्क|सम्पर्क|ईमेल|पता|ബന്ധപ്പെ|ഇമെയിൽ|വിലാസ|ಸಂಪರ್ಕ|ಇಮೇಲ್|ವಿಳಾಸ/],
  ["courses", nativeCourse],
  ["services", /சேவை|सेवा|സേവന|ಸೇವೆ/],
  ["thanks", /நன்றி|धन्यवाद|शुक्रिया|നന്ദി|ಧನ್ಯವಾದ/],
  ["bot", /நீங்கள் யார்|நீ யார்|आप कौन|तुम कौन|നിങ്ങൾ ആര|ನೀವು ಯಾರು/],
  ["fine", /நல்லா இரு|நலம்|ठीक हूँ|ठीक हूं|अच्छा हूँ|बढ़िया|സുഖമാണ്|ಚೆನ್ನಾಗಿ/],
  ["bye", /போய்|பிறகு பார்|अलविदा|फिर मिल|പിന്നെ കാണാം|ವಿದಾಯ|ಹೋಗಿ ಬರ/],
  ["hello", /வணக்கம்|ஹாய்|ஹலோ|नमस्ते|नमस्कार|हाय|हेलो|हैलो|നമസ്കാരം|ഹായ്|ഹലോ|ನಮಸ್ಕಾರ|ನಮಸ್ತೆ|ಹಾಯ್|ಹಲೋ/],
];
/** English intent ids that have a translated answer. */
const fromEnglish: Record<string, Key> = {
  greeting: "hello", morning: "hello", afternoon: "hello", evening: "hello", "how-are-you": "howAreYou", "about-you": "fine", "user-fine": "fine",
  thanks: "thanks", bye: "bye", night: "bye", "are-you-human": "bot", services: "services", courses: "courses", "choose-course": "courses",
  beginner: "beginner", "career-help": "career", price: "fees", schedule: "timing", contact: "contact", phone: "contact", location: "contact", help: "services",
};
export const nativeKey = (text: string) => native.find(([, re]) => re.test(text))?.[0];
export const translatedKey = (intent: string): Key | undefined => fromEnglish[intent];
export function localTopic(t: Topic, lang: Lang) {
  const c = copy[lang];
  if (t.kind === "course") return `${course(t.slug).title}\n${c.learn}:\n${course(t.slug).modules.map((m, i) => `${i + 1}. ${m.title}`).join("\n")}`;
  if (t.kind === "hire") return `${role(t.slug).title}\n\n${c.covers}:\n${bullets(role(t.slug).roles.map((r) => r.title))}`;
  const s = service(t.slug);
  const items = s.slug === "it-staffing" ? hire.map((h) => h.title) : "offers" in s && s.offers ? s.offers.map((o) => o.title) : s.tags;
  return `${s.title}\n\n${c.covers}:\n${bullets(items)}`;
}
export function localChips(lang: Lang, key?: string) {
  const c = copy[lang].chips;
  if (key === "services") return ["Salesforce", "ServiceNow", "Full Stack Development", "IT Staffing"];
  if (key === "courses") return courses.map((x) => x.title === "Salesforce" ? `Salesforce ${c.courses}` : x.title);
  return key === "bye" ? [] : [c.services, c.courses, c.fees, c.contact];
}
