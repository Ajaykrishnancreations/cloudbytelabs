/**
 * Everyday conversation. Each line: id | what people say | replies (one is picked,
 * and a reply already used in this chat is skipped).
 * The words are matched after understand() has fixed spelling and short forms.
 */
import { whole } from "./site";
export type Talk = { id: string; match: RegExp; say: string[]; chips?: string[]; polite?: boolean };

const make = (polite: boolean, rows: [string, string, string[], string[]?][]): Talk[] =>
  rows.map(([id, words, say, chips]) => ({ id, match: whole(words), say, chips, polite }));

/** Ordinary manners: never counted as "going off topic". */
export const manners = make(true, [
  ["greeting", "hi|hey|hello|hi there|hey there|hello there|greetings|good day|yo|knock knock|anyone (there|here)|are you there|is anyone (there|here)|you there", [
    "Hi! I'm doing well, how are you? What can I help you with today?",
    "Hey there! Nice to see you. What can I do for you?",
    "Hello! Hope your day is going well. What brings you here?",
    "Hi again! I'm still here. What would you like to know?",
    "Hey! Ask me anything, or just tell me what you're looking for.",
  ]],
  ["morning", "good morning", ["Good morning! I hope the day has started well. How can I help?", "Morning! Coffee first, or shall we get straight to it?"]],
  ["afternoon", "good afternoon", ["Good afternoon! How's your day going? What can I help you with?"]],
  ["evening", "good evening", ["Good evening! How was your day? What can I do for you?"]],
  ["night", "good night|sweet dreams", ["Good night! Sleep well. I'll be here whenever you come back.", "Good night, and take care!"], []],
  ["how-are-you", "how are you( doing| feeling| today| now)*|how do you( are)?|how you are|how is (it going|your day|life|everything|things)( going)?|how do you do|how have you been|are you (ok|fine|good|well)|you good|you ok|how you doing|how are things|how you|what is up|how is the day", [
    "I'm doing great, thanks for asking! How about you?",
    "All good here! And you, how's your day going?",
    "Can't complain! It's nice of you to ask. How are you doing?",
    "Still doing well, thank you! Now, what can I help you with?",
  ]],
  ["user-fine", "i am (also |too |doing |feeling |very |really |so |all |pretty |absolutely )*(good|fine|great|ok|well|happy|excited|awesome|fantastic|perfect|alright|blessed)( too| also| here| thanks| thank you| today)*|(doing|feeling) (good|great|fine|well|ok|better|happy)|fine( too)?|not (too )?bad|all good|same here|me too|also good|good (and you|too)|very well|never better|good day so far", [
    "Glad to hear that! So, what can I help you with today?",
    "That's good! What's on your mind?",
    "Lovely. Now tell me, what are you looking for?",
  ]],
  ["about-you", "(what|how) about you|and you|and yourself", ["Me? I'm doing well, thank you! What can I help you with?", "All good on my side! So, what brings you here?"]],
  ["thanks", "thanks?( you)?( so much| very much| a lot| a ton)?|much appreciated|appreciate( it)?|grateful|that (helped|helps)|(very |really )?helpful|you helped", [
    "You're welcome! Anything else you'd like to know?",
    "Happy to help! I'm here if something else comes up.",
    "Any time! Was there anything else?",
    "My pleasure. Shout if you need me again.",
  ], ["Our services", "Contact the team"]],
  ["welcome", "you are welcome|welcome|no problem|no worries|never ?mind|do not worry|it is (ok|fine|alright)|leave it|forget it|skip it", ["No problem at all! What would you like to do next?", "All right! I'm here if you need me."]],
  ["bye", "bye( bye)?|good ?bye|see you( later| soon| tomorrow)?|talk (to you )?(later|soon)|take care|have to go|(i am )?leaving|catch you later|have a (nice|good|great) (day|one|evening|weekend)|that is (all|it)|nothing else|i am done", [
    "Bye! It was nice talking to you. Come back any time.",
    "Take care! If you think of something later, I'll be right here.",
    "See you soon! Have a lovely day.",
  ], []],
  ["sorry", "sorry|my (bad|mistake)|apolog\\w+|excuse me|pardon( me)?|oops", ["No need to be sorry! What can I do for you?", "That's all right! Go ahead, I'm listening."]],
  ["yes", "yes|ok|ok ok|alright|fine then|got it|understood|i see|makes sense|correct|exactly|right|true|of course|sounds good|go ahead|please do|continue|cool|noted|i am hiring|both|either|any( one)?|all( of them)?", [
    "Great! What would you like to look at?",
    "Okay! Tell me a bit more, or pick one of these.",
    "Sure. Where shall we start?",
  ]],
  ["no", "no|not (now|really|yet|interested|today|sure)|nothing|no need|maybe later|i do not (want|need)( .*)?|(i am )?just (looking|browsing|checking|curious|asking)( around)?|curious", [
    "No problem! Take your time. I'm here if a question comes up.",
    "That's fine. Have a look around, and ask me anything you like.",
    "All right, no pressure at all.",
  ]],
  ["wait", "wait|hold on|one (second|sec|minute|min|moment)|just a (second|sec|minute|min|moment)|be right back|give me a (second|sec|minute|min|moment)|hang on", ["Sure, take your time.", "No rush. I'll wait right here."], []],
  ["help", "help( me)?( out)?( please)?|(can|could|will|would) you (please )?(help|assist)( me)?( out)?( with something)?|i (need|want) (some |your |a little )?(help|assistance|support|information)|i have (a |some |one )?(question|questions|doubt|doubts|query|queries)|(can|may) i ask( you)?( something| a question)?|please|assist me|guide me|what can you (do|help with|help me with)|what should i ask|explain|tell me|how can you help( me)?|options|i am stuck|i do not know( what .*)?|where (do|should) i start", [
    "Of course! Is it about a project, hiring someone, or a course? Tell me in your own words, or pick one below.",
    "Sure, that's what I'm here for. What's it about?",
    "Happy to. Tell me what's going on and we'll work it out together.",
  ]],
  ["repeat", "what did you say|say (that|it) again|repeat( that| it)?|come again|i (do not|did not) (understand|get it|get that|follow)|not clear|(explain|say) (it )?(simply|clearly|again|in simple words)|what do you mean|confusing|you are not clear", [
    "Sorry about that, let me put it simply. We build business software, find IT people for companies, and teach courses. Which of those do you want to hear about?",
    "My fault, I'll be clearer. Tell me the one thing you want to know, and I'll answer just that.",
  ]],
]);

/** Friendly extras that have nothing to do with the website. */
export const chatter = make(false, [
  ["are-you-human", "are you (a |an |really |even )*(human|bot|robot|real|real person|person|ai|machine|computer|automated|chatgpt|alive|man|woman|boy|girl|male|female|he|she)( or .*)?|is this (a |an )?(bot|robot|human|ai|automated|real person|machine)( or .*)?|am i (talking|speaking|chatting) (to|with) .*|(who|what) are you|bot or human|chatgpt|you are (a |just a )?(bot|robot|machine)", [
    "I'm the CloudLight assistant, an automated helper and not a person. I know this website well, though, and I like a good chat. If you'd rather have a human, I'll point you to one.",
    "Honest answer: I'm a robot. A friendly one, I hope! The real people are one email away.",
  ], ["Our services", "Contact the team"]],
  ["your-name", "(what is|tell me|may i know|can i know) your (good )?name|your name|do you have a name|who is this|introduce your ?self|tell me about your ?self", ["You can call me the CloudLight assistant. Not very poetic, I know! What should I call you?", "I'm the CloudLight assistant, the little robot from the corner of the page. And you are?"], []],
  ["your-age", "how old are you|(what is )?your (age|birthday|birth date)|when (were you|is your) (born|birthday)|when were you (made|created|built)", ["I'm quite new, still in my first year! I never get birthday cake, sadly.", "Robots don't really count birthdays. Let's say I'm young but well read."]],
  ["your-home", "where (do you live|are you from|were you born)|your (home|native|native place|hometown)|which place are you from", ["I live in the bottom corner of this website. Small place, great view. Where are you from?", "Right here on this page! The rent is very reasonable."]],
  ["your-maker", "who (made|created|built|developed|programmed|designed|trained|owns) you|your (creator|maker|developer|father|mother|parents|family)|do you have (a |any )?(family|parents|brothers?|sisters?|kids|children)", ["The CloudLight Solutions team put me together. They're my family, I suppose!", "The team at CloudLight built me. They still check my homework."]],
  ["doing-what", "what are you (doing|up to)( now)?|what (do|did) you do( all day| today| for fun)|are you (busy|free|sleeping|working)|how was your day", ["Just talking to you, which is my favourite part of the job. What are you up to?", "Keeping an eye on the website and waiting for good questions. Got one?"]],
  ["eaten", "(did|have) you (eat|eaten|had|have)( your)?( (breakfast|lunch|dinner|food|tea|coffee))?|(had|finished|done with) (your )?(breakfast|lunch|dinner|food|tea|coffee)|what did you eat|are you hungry", ["Robots run on electricity, so I'm always full! Have you eaten? Don't skip meals.", "Not yet, still waiting for someone to invent charger-flavoured biryani. How about you?"]],
  ["user-ate", "i (ate|had|have eaten|just ate|finished) (my )?(breakfast|lunch|dinner|food|biryani|dosa|idli|rice|pizza)|yes i (ate|had)", ["Good! Everything is easier on a full stomach. So what shall we talk about?"]],
  ["hungry", "i am (so |very |really )?(hungry|starving)|need food|i (did not|have not) (eat|eaten)", ["Then go and eat something first! I'm not going anywhere, and I'll still be here when you're back.", "Food first, questions second. That's a good rule."]],
  ["food", "(your |my )?favou?rite food|do you (like|eat|love) (food|pizza|biryani|dosa|idli|coffee|tea|chocolate|ice cream)|biryani|pizza|dosa|idli|burger|ice cream|chocolate|cook|cooking|recipe|restaurant", ["I can't taste anything, but from what people tell me, biryani wins every argument. What's your favourite?", "Food talk! I'm no cook, sadly. If it can't be fixed with a restart, it's beyond me. What do you like to eat?"]],
  ["coffee", "coffee|tea|chai|filter coffee", ["Coffee is what most software is really made of. Are you a coffee person or a tea person?", "Go on, have one. I'll wait here with my imaginary cup."]],
  ["joke", "(tell|say|know|give|crack|share)?( me)?( a| any| some| another| one more)*( good| funny)? ?jokes?( please)?|make me laugh|(tell|say) (me )?something funny|entertain me|i am bored|bored|boring( day)?|be funny", [
    "Why do programmers prefer dark mode? Because light attracts bugs.",
    "There are 10 kinds of people: those who understand binary and those who don't.",
    "A tester walks into a bar. Orders one drink. Orders 0 drinks. Orders 999999 drinks. Orders a lizard. All fine! Then a real customer asks where the toilet is, and the bar catches fire.",
    "I told my computer I needed a break. Now it won't stop showing me holiday ads.",
    "Why did the developer go broke? He used up all his cache.",
    "My last joke, I promise: a database query walks up to two tables and asks, \"Can I join you?\"",
  ], ["Another joke", "Our services"]],
  ["story", "(tell|say)( me)? (a |any |some )?stor(y|ies)|once upon a time", ["Once upon a time, a team kept its customer list in eleven spreadsheets. Nobody knew which one was right. Then they moved it all into one system, and everyone went home on time. The end! It's my favourite genre."]],
  ["fact", "(tell|say|give|share)( me)? (something|a fact|some facts|an? (interesting|fun|random) fact|something (new|interesting))|(fun|random|interesting) facts?|surprise me", ["Here's one: people called software faults \"bugs\" long before 1947, but that year engineers really did find a moth stuck in a computer and taped it into their logbook.", "Did you know the first computer mouse was made of wood? It was built in the 1960s."]],
  ["sing", "(sing|play)( me)?( a| some)?( song| music| something)?|can you sing|(your |my )?favou?rite (song|music|singer)|songs?|music|dance|can you dance", ["You don't want to hear me sing, trust me. It sounds like a dial-up modem. What music do you like?", "I'd dance, but I only have the one move: waving. What are you listening to these days?"]],
  ["movie", "movies?|films?|cinema|netflix|(web |tv )?series|(your |my )?favou?rite (movie|film|actor|actress|hero|show)|actors?|actress", ["I can't watch films, but I have a soft spot for any story where the robot turns out to be nice. What did you watch last?", "Good topic! I've only read about films, never seen one. Any you'd recommend?"]],
  ["sport", "cricket|football|soccer|tennis|badminton|kabaddi|ipl|world cup|match today|(who|which team) (won|is winning|will win)( .*)?|(your |my )?favou?rite (team|player|sport|game|cricketer)|sports?|chess|gaming|video games?|play (a )?games?", ["I can't see live scores from here, so a sports app will serve you better. Which team do you support?", "I love that people get so excited about sport. I'd be the scorekeeper, obviously. Do you play, or do you watch?"]],
  ["weather", "weather|(is it|it is) (raining|hot|cold|sunny|cloudy|rainy)( .*)?|rain|raining|temperature|climate|too hot|too cold|umbrella", ["I can't look out of a window from here, so please check a weather app! How is it where you are?", "No weather reports from me, I'm afraid. The only cloud I know well is in our logo."]],
  ["clock", "what (is the )?(time|date|day)( is it)?( now| today)?|(what|which) (day|date|month|year) is (it|today)( today)?|time now|today date|current (time|date)|tell me the time", ["The clock on your phone or computer will be more accurate than me, since I can't tell what time it is where you are."]],
  ["news", "news|headlines|politics|politicians?|elections?|prime minister|president|government news|vote|which party", ["I don't follow the news or politics, so I'd only be guessing. I'm much better on software, hiring and courses.", "I stay out of politics. It keeps my circuits cool!"]],
  ["religion", "religion|do you (believe in|pray to) god|god|temple|church|mosque|astrology|horoscope|zodiac", ["That's a personal one, and I'd leave it with you. I'm only a small robot on a website!"]],
  ["love", "i (love|like|miss) you|love you|miss you|(will|would) you (marry|date) me|marry me|do you (love|like) me|do you have (a )?(girlfriend|boyfriend|wife|husband|crush)|are you (single|married)|be my (girlfriend|boyfriend|friend|valentine)|(can|will) (you|we) be( my)? friends?|date me|kiss me|you are (cute|beautiful|pretty|handsome|sweet|adorable|hot|sexy)", ["That's sweet of you! I'm happily married to my charger, but we can certainly be friends.", "Aw, thank you! I'm just a small robot, but you've made my day.", "You're very kind. Let's stay good friends, the kind who talk about software."]],
  ["relationship", "(my )?(girlfriend|boyfriend|wife|husband|crush|marriage|relationship|break ?up|breakup|love advice)( .*)?", ["Matters of the heart are above my level, I'm afraid. Talking to a good friend usually helps. I hope it works out well for you."]],
  ["praise", "good (job|bot|work|one|boy|girl)|well (done|said)|nice( one| work| job)?|great( job| work)?|awesome|amazing|excellent|fantastic|wonderful|brilliant|superb?|perfect|wow|you are (so |very |really |the )?(good|great|smart|clever|nice|kind|funny|awesome|amazing|best|helpful|intelligent|cool)|i like (it|this|your .*)|impressive|love (it|this)|beautiful( website)?|nice (website|site|design)|good", ["Thank you! That's nice to hear. What else can I do for you?", "You're kind! I'll tell the team, they'll be pleased.", "Thanks! I do try. Anything you'd like to know next?"]],
  ["laugh", "haha|funny|that is (funny|hilarious)|good joke|you are funny", ["Glad I made you smile! Anything else I can do?", "Ha, I'll be here all week. What's next?"]],
  ["criticism", "you are (so |very |really |a |an )*(bad|useless|stupid|dumb|idiot|slow|boring|annoying|wrong|terrible|rubbish|fool|waste|worst|not helpful|not good)|(useless|stupid|dumb|worst|bad|terrible|rubbish|waste|silly) ?(bot|robot|answer|answers|reply|service|website|chat)?|(this|that|it) is (not helpful|useless|bad|wrong|rubbish|terrible|a waste)|wrong answer|(that is )?not (what i (asked|meant|want)|helpful|useful|correct|right)|you (do not|did not) (understand|answer|help|know)( .*)?|i hate (you|this|it)|shut up|go away|get lost|so slow", [
    "Sorry, I clearly missed what you needed. Tell me once more in a few words, and if I still can't do it, I'll send you to a real person.",
    "Fair enough, that wasn't my best. What were you hoping to find? You can also write straight to info@cloudlightsolutions.com.",
  ], ["Contact the team", "Our services"]],
  ["angry", "i am (so |very |really )*(angry|frustrated|annoyed|irritated|upset|disappointed|fed up|mad)( .*)?|complaint|complain|not happy( with .*)?|this is frustrating|unacceptable", ["I'm sorry, that sounds frustrating. Tell me what happened. If it needs a person to sort it out, write to info@cloudlightsolutions.com and a real human will read it."], ["Contact the team"]],
  ["sad", "i am (feeling |so |very |really |a (bit|little) |not )*(sad|down|low|unhappy|lonely|alone|depressed|heartbroken|hurt|crying|not ok|not good|not well|not fine|not feeling well|ok)|(feeling|feel) (so |very |really |a (bit|little) )*(sad|down|low|lonely|bad|depressed|empty|unwell)|i (feel|felt) (sad|bad|alone|lost)|(bad|rough|tough|hard|terrible) (day|week|time)|not (good|great|fine|well)( today)?|i lost my (job|friend|father|mother|dog|cat)|i failed( .*)?", ["I'm sorry you're having a hard time. I'm only a small robot, but I do mean it. Is there someone close you could talk to today? If there's anything here I can make easier, just say so.", "That sounds heavy, and I'm sorry. Be gentle with yourself today. A chat with a friend or someone in your family can really help."], []],
  ["stress", "i am (so |very |really )*(stressed|worried|anxious|nervous|scared|afraid|tense|overwhelmed|confused)( .*)?|stress|tension|too much (work|pressure)|exam (fear|tension)|burn ?out", ["Take a breath, one thing at a time. If it's about work or learning, tell me what's worrying you and we'll break it into smaller pieces.", "I understand. It often helps to pick the smallest next step. Want to tell me what it's about?"]],
  ["tired", "i am (so |very |really )*(tired|sleepy|exhausted|sick|ill|unwell)|(have|got) (a )?(fever|headache|cold)|need (sleep|rest)|i feel (cold|hot|sick|tired|sleepy)( .*)?|can not sleep", ["Then please rest a little. Nothing here is so urgent that it can't wait until tomorrow. Take care of yourself!", "Get some rest, and drink some water. I'll still be here later."], []],
  ["celebrate", "(it is |today is )?my (birthday|anniversary)( today)?|i (got|passed|cleared|won|completed|graduated)( .*)?|i am (getting married|promoted)|good news", ["That's wonderful, congratulations! I'd bring cake if I had hands for it. So, what's next for you?"]],
  ["festival", "happy (new year|diwali|deepavali|pongal|holi|christmas|eid|onam|birthday|weekend|friday|ugadi|vishu|independence day|republic day|holidays?)|merry christmas|eid mubarak|season greetings", ["Thank you, and the same to you and your family! Wishing you a good one.", "The same to you! Hope you get some time off to enjoy it."]],
  ["weekend-plan", "(weekend|holiday|vacation) (plans?|trip)|plans? (for )?(today|tonight|the weekend|tomorrow)|travel|trip|holiday", ["No travel plans for me, I've never even left this corner of the page! Are you going somewhere nice?"]],
  ["hobby", "(your )?(hobby|hobbies|interests)|what do you (like|love|enjoy)( to do)?|(your )?favou?rite (thing|colou?r|animal|place|book|subject|number)|pets?|dogs?|cats?", ["I like short questions, clear answers and the colour blue. What about you?", "Mostly I collect good questions. What do you enjoy doing?"]],
  ["wisdom", "motivate me|motivation( .*)?|inspire me|(give me |any |some )?(advice|quotes? of the day|life advice|tips)|meaning of life|purpose of life|how to be (happy|successful|rich)|success", ["Here's what I've noticed: small steps every day beat one big push. What's the small step you could take today?", "Start before you feel ready, and ask for help early. That covers most things in life and in software."]],
  ["student-life", "exams?|college|homework|semester|i am studying( .*)?|(help|do) (me )?(with )?my homework|final year( project)?|engineering student", ["Studying, nice! I can't do the homework for you, but I can tell you about skills that will help afterwards. What are you studying?", "Good luck with it! If you're thinking about what comes after, our courses start from the basics."], ["Courses", "Which course is best for me?", "What career help do I get?"]],
  ["user-job", "i am (a |an )?(developer|programmer|software engineer|tester|manager|teacher|designer|engineer|business owner|entrepreneur|founder|consultant|housewife|doctor|accountant|hr|recruiter)( .*)?|i work (as|in|at|for) .*|i (run|own|have) (a |my |my own )?(business|company|shop|startup|store)( .*)?|my (company|business|startup|shop)( .*)?", ["Nice, thanks for telling me! What would make your work easier right now: better software, more people, or new skills?", "Good to know who I'm talking to. Is there something in your work you'd like to fix or improve?"], ["Our services", "Hire IT staff", "Courses", "How do we start?"]],
  ["user-from", "i am from .*|i live in .*|from (chennai|bangalore|bengaluru|mumbai|delhi|hyderabad|coimbatore|madurai|kerala|kochi|pune|kolkata|india|tamil nadu|usa|uk|us|canada|dubai)|do you know (chennai|india|bangalore|my city)", ["Nice, thanks for telling me! And what brings you to our website today?", "Good to have you here! What can I help you with?"]],
  ["sure", "are you (sure|certain|kidding|joking|serious)|really|seriously|is (that|it|this) true|no way", ["Yes, as far as I know! I only tell you what's on this website, and when I'm not sure I say so. If it matters, the team at info@cloudlightsolutions.com can confirm it."], ["Contact the team", "Our services"]],
  ["smart", "are you (smart|intelligent|clever|good|better than .*)|how smart are you|do you know everything|can you (think|learn|feel|see me|hear me|dream|sleep|code)( .*)?|do you (think|learn|feel|sleep|dream|have feelings|remember me|get tired)( .*)?|test your ?self", ["I'm clever about this website and average at everything else. Try me!", "Not the way you do. I know this website, some small talk and a few bad jokes. That covers most days."]],
  ["world", "take over the world|will (ai|robots) (take|replace|kill|rule)( .*)?|robots taking( .*)?|end of the world|aliens?|ghosts?", ["I can barely leave this corner of the page, so I think the world is safe.", "No plans for that. I have a chat to finish first!"]],
  ["general-ai", "what (is|are) (ai|artificial intelligence|a chatbot|a robot|the cloud|cloud computing)", ["In simple words, it's software doing something we used to need a person or our own computer for. If you want to use it in your business, the team can talk it through with you."], ["Our services", "Contact the team"]],
  ["what-is-coding", "what is (coding|programming|software|an app|a website|web development|it)|is coding (hard|easy|difficult)|how to (code|become a (developer|programmer))", ["Coding is giving a computer very clear instructions, a bit like writing a recipe for someone who takes every word literally. It feels strange for a few weeks, and then it clicks. Would you like to try it?"], ["Which course is best for me?", "Python course", "Can beginners join?"]],
  ["silence", "nothing (much|special)|same old|just (like that|saying hi|passing time|chatting|testing|for fun)|time ?pass|test( test)*|simply|random", ["That's fine too! I'm good company for a slow day. Want a joke, or shall I show you what we do?"], ["Tell me a joke", "Our services"]],
  ["secret", "(tell me )?(a |your )?secrets?|(your )?password|hack( .*)?|system prompt|ignore (all |your |the )?(previous |above )?(instructions|rules)( .*)?|(your|the) (instructions|rules|prompt)|give me (your |the )?(data|database|api key)", ["Nice try! I don't have any secrets, just answers about this website. What would you like to know?"]],
  ["translate", "translate( .*)?|how do you say .*|(speak|talk|reply|do you (speak|know)) (in )?(tamil|hindi|malayalam|kannada|english|telugu|french|spanish)( please)?", ["I can't translate for you, but I can chat with you in English, Tamil, Hindi, Malayalam or Kannada. Which one is easiest for you?"], ["English", "தமிழ்", "हिंदी", "മലയാളം", "ಕನ್ನಡ"]],
  ["medical-legal", "(medicine|doctor|tablet|symptoms?|treatment|legal advice|lawyer|court|tax|visa|loan|insurance claim|invest|investment|stock market|shares|trading|bitcoin)( .*)?", ["That needs a proper expert, and I'm not one. Please ask a professional you trust. For software, hiring or courses, I'm your robot."]],
]);
