import { agency, bullets, course, courses, crmPrice, EMAIL, hire, list, role, service, services, topicName, type Topic } from "./facts";

export type Intent = {
  id: string;
  match: RegExp;
  say: string[] | ((topic?: Topic) => string[]);
  chips?: string[] | ((topic?: Topic) => string[]);
  /** May answer even when the visitor also named a service, using it in the answer. */
  withTopic?: boolean;
};
export const whole = (words: string) => new RegExp(`\\b(?:${words})\\b`);

export const MAIN = ["Our services", "Hire IT staff", "Courses", "Contact the team"];
const START = ["How do we start?", "What does it cost?", "Contact the team"];
const about = (t?: Topic) => (t ? ` for ${topicName(t)}` : "");

/** First answer about a service, course or role. */
export function describe(t: Topic): string[] {
  if (t.kind === "service") {
    const s = service(t.slug);
    const items = s.slug === "it-staffing" ? hire.map((h) => h.title) : "offers" in s && s.offers ? s.offers.map((o) => o.title) : s.tags;
    const opener = [
      `Yes, ${s.title} is something we do.`,
      `Good choice. Here's the short version of our ${s.title} work.`,
      `Happy to help with ${s.title}.`,
    ];
    const ask: Record<string, string> = {
      "it-staffing": "Which role are you trying to fill?",
      "corporate-training": "What would you like your team to learn?",
      "crm-erp-advisory": "Are you choosing a new system, or replacing one you already have?",
    };
    if (s.slug === "crm-erp-advisory")
      return opener.map((o) => `${o} ${s.tagline}\n\n${crmPrice} And if you're still comparing systems, or need an ERP, we can help you choose the right one.\n\n${ask[s.slug]}`);
    const question = ask[s.slug] ?? "Is this a new project, or something you already have running?";
    return opener.map((o) => `${o} ${s.tagline}\n\n${bullets(items)}\n\n${question}`);
  }
  if (t.kind === "course") {
    const c = course(t.slug);
    return ["Nice pick.", "Good one to learn.", "Sure, let me tell you about it."].map(
      (o) => `${o} ${c.description}\n\nYou'll work with ${list(c.technologies)}, across ${c.modules.length} modules, and finish with a project: ${c.project.title}.\n\nAre you starting fresh, or do you know some of it already?`,
    );
  }
  const h = role(t.slug);
  return ["Yes, we can help you find them.", "Sure, that's one of our main roles."].map(
    (o) => `${o} ${h.intro}\n\n${bullets(h.roles.map((r) => `${r.title}: ${r.text}`))}\n\nHow many people do you need, and roughly when?`,
  );
}
/** "Tell me more" about the same thing. */
export function more(t: Topic): string[] {
  if (t.kind === "service") {
    const s = service(t.slug);
    if ("offers" in s && s.offers) return [`Of course. In a bit more detail:\n\n${bullets(s.offers.map((o) => `${o.title}: ${o.text}`))}\n\nDoes any of that sound like what you need?`];
    if (s.slug === "it-staffing") return [`Of course. You can bring people in three ways:\n\n${bullets(["Contract: they join your team for a set period", "Permanent hire: we shortlist, you hire them onto your payroll", "Dedicated team: a small team run by a CloudLight delivery lead"])}\n\nWhich of those sounds closest?`];
    return [`Of course. For ${s.title} we'd normally work like this:\n\n${agency.approach.map((a, i) => `${i + 1}. ${a.title}: ${a.text}`).join("\n")}\n\nWant to tell me a little about your situation?`];
  }
  if (t.kind === "course") {
    const c = course(t.slug);
    return [`Sure. These are the modules in the ${c.title} course:\n\n${c.modules.map((m, i) => `${i + 1}. ${m.title}`).join("\n")}\n\nThe final project is ${c.project.title}. Want to know about timings or what you need to begin?`];
  }
  const h = role(t.slug);
  return [`Sure. The skills we look for in ${h.title} include ${list(h.chips)}.\n\nEvery person is interviewed by someone who works on the same platform, then does a short practical task. You meet only the shortlisted people.`];
}
export function topicChips(t: Topic): string[] {
  if (t.kind === "course") return ["What will I learn?", "Can beginners join?", "Class timings", "Course fees"];
  if (t.kind === "hire") return ["How do you screen people?", "How fast can I see profiles?", "What does it cost?"];
  if (t.slug === "it-staffing") return hire.map((h) => h.title);
  if (t.slug === "corporate-training") return ["Tell me more", "What does it cost?", "Courses"];
  const extra = t.slug === "salesforce" ? ["Hire Salesforce developers"] : t.slug === "servicenow" ? ["Hire ServiceNow developers"] : [];
  return ["Tell me more", ...extra, ...START.slice(0, 2)].slice(0, 4);
}

const course4 = courses.map((c) => `${c.title} course`);
const isCrm = (t?: Topic) => t?.slug === "crm-erp-advisory";
const isCourse = (t?: Topic) => t?.kind === "course";

export const siteIntents: Intent[] = [
  {
    id: "services",
    match: whole("(your|the|all|which|what|other|list of|our) (kind of |type of |types of )?services?( do you (offer|provide|have))?|services?( list)?|what (all )?(do|can|does) (you|your company|cloudlight|this company) (do|does|offer|provide|sell)|what (you|we) (offer|provide)|what are you offering|offerings?|solutions|what is your business|what do you guys do"),
    say: () => [
      `We do eight things, in three groups:\n\n${["Enterprise platforms", "Engineering", "Talent and skills"].map((g) => `${g}\n${bullets(services.filter((s) => s.group === g).map((s) => s.title))}`).join("\n\n")}\n\nWhich one is closest to what you need?`,
    ],
    chips: ["Salesforce", "ServiceNow", "Full Stack Development", "IT Staffing"],
  },
  {
    id: "company",
    match: whole("about (you|your company|the company|cloudlight|this company|us|this website|this site)|who (are|is) (cloudlight|this company|your company)|what is (cloudlight|this company|your company|this website|this site)|tell me about (cloudlight|your company|your self and company)|cloudlight( solutions?)?|your company|company (details|information|profile)"),
    say: [
      "CloudLight Solutions is a technology company. We build and look after business systems like Salesforce and ServiceNow, develop web and mobile apps, find skilled IT people for teams, and train people too.\n\nIs it a project, a hire or a course you have in mind?",
      "In short: we help companies get their software working properly. That can mean building it, fixing it, testing it, finding the right people for it, or training the team that uses it.\n\nWhat brings you here today?",
    ],
    chips: MAIN,
  },
  {
    id: "courses",
    match: whole("(your |the |all |which |what |any |list of |available )*(courses?|classes|academy|programs?|training programs?)( do you (offer|have|teach))?|what do you teach|(want|like|love|need|going|how) to (learn|study)|learn something|i am a (student|fresher|graduate|beginner)|career switch\\w*|upskill"),
    say: () => [
      `We run four courses, and all of them start from the basics:\n\n${bullets(courses.map((c) => `${c.title}: ${list(c.technologies)}`))}\n\nWhich one catches your eye?`,
      `You can learn ${list(courses.map((c) => c.title))} with us. They're hands-on, with a real project at the end.\n\nDo you already have one in mind, or shall we work it out together?`,
    ],
    chips: course4,
  },
  {
    id: "choose-course",
    match: whole("which (course|one) (is|should|would|do|can) .*|(help me )?(choose|pick|select|decide)( a| the)? (course|path|one)|(best|good|suitable|right) (course|path)( for me)?|what should i (learn|study|choose|take)|confused|suggest( me)?( a| some)? (course|something)|recommend( me)?( a)? course"),
    say: [
      "Happy to help you choose. A quick guide:\n\n• You like business and want a platform career: Salesforce\n• You want to build websites and apps: MERN Stack\n• You're creative and like how things look and feel: UI/UX Design\n• You're brand new to coding: Python is a gentle start\n\nWhich of those sounds like you?",
    ],
    chips: course4,
    withTopic: true,
  },
  {
    id: "syllabus",
    match: whole("syllabus|curriculum|modules?|topics|what (will|do|can|would) i (learn|study|get)|course (details|content|contents|outline)|roadmap"),
    say: (t) => (isCourse(t) ? more(t!) : ["Each course has its own list of modules. Which one shall I open for you?"]),
    chips: (t) => (isCourse(t) ? ["Can beginners join?", "Class timings", "Course fees"] : course4),
    withTopic: true,
  },
  {
    id: "price",
    match: whole("prices?|pricing|costs?|costing|fees?|charges?|how much( price)?( is it| does it cost| do you charge)?|budget|quotes?|quotation|estimates?|rates?|rate card|(monthly|yearly|annual)( basis| plan| payment)?|subscriptions?|plans?|499|expensive|cheap|cheaper|affordable|discounts?|payments?|pay|emi|installments?|money|free of cost|is it free"),
    say: (t) =>
      isCourse(t)
        ? [
            `The fee for the ${topicName(t!)} isn't on the website yet, so I don't want to guess and give you a wrong number. Email ${EMAIL} and the team will send you the current fee and payment options.`,
          ]
        : isCrm(t)
          ? [
              `${crmPrice} The team can tell you what's included and which plan suits you: write to ${EMAIL}.\n\nERP and advisory work is different. That depends on the size of the job, and the first call is free.\n\nHow many people would use the CRM?`,
              `It's a monthly plan. ${crmPrice} For the exact plan for your team size, email ${EMAIL}.\n\nIs this for a small team or a bigger one?`,
            ]
        : [
            `Honest answer: it depends on the work${about(t)}, so there's no fixed price list. The first call is free. After that you get a short proposal with the scope, the team and the cost.\n\nYou can start by writing to ${EMAIL}.`,
            `I can't give you a figure here, because the cost${about(t)} depends on how big the job is. What I can say is that the first call is free, and you'll see a clear proposal before anything begins. Write to ${EMAIL} to set it up.`,
          ],
    chips: ["How do we start?", "Contact the team"],
    withTopic: true,
  },
  {
    id: "crm-more",
    match: whole("(does |do |is |can |will |what |which )?(your |the |our )?crm( .*)? (features?|functions?|whatsapp|mobile|app|email|sms|reports?|invoice|invoicing|users?|trial|free|include|included|support|integrate|integration|customi[sz]e\\w*)( .*)?|(features?|free trial|trial|benefits) (of|in|for) (your |the )?crm|crm (features?|trial|demo)|(your|the) crm|demo of (your |the )?crm|crm available|(which|what) crm( .*)?"),
    say: [
      `${crmPrice} I don't have the full feature list here, and I'd rather not guess. Email ${EMAIL} with the two or three things you need most, and the team will tell you what it covers and how you can see it.`,
    ],
    chips: ["What does it cost?", "How do we start?", "Contact the team"],
    withTopic: true,
  },
  {
    // Answers to the questions we ask back.
    id: "details",
    match: whole("(we are |i have |for |about |around |only |just |maybe |a )*((\\d+|one|two|three|four|five|six|seven|eight|nine|ten|twenty|fifty|hundred|few|some|many) (more )?(people|users?|persons?|members|employees|staff|seats|licen[cs]es)|(small|medium|big|bigger|large|larger|tiny) (team|company|business|one|group))|\\d+|(just|only) me|(i )?(already )?know (some|a little|a bit|the basics|most)( .*)?|(in the )?(mornings?|afternoons?|evenings?|night|nights)|(this|next|in a|within a|in \\d+) (week|month|quarter|year|days|weeks|months)|as soon as possible|urgent(ly)?|immediately"),
    say: (t) => [
      `Got it, thanks. That helps${t ? ` with ${topicName(t)}` : ""}. Put that in a short email to ${EMAIL}, and the team can come back with something that fits. Is there anything else you want to know first?`,
      `Okay, noted. The team will want exactly that kind of detail, so mention it when you write to ${EMAIL}. What else can I tell you?`,
    ],
    chips: ["How do we start?", "What does it cost?", "Contact the team"],
  },
  {
    id: "paid",
    match: whole("i (have )?(already )?(paid|registered|enrolled|applied|signed up)( .*)?|(my|the) (order|payment|registration|application|enrolment)( .*)?|(no|not got|did not get|waiting for)( a| any| your)? (reply|response|answer)( .*)?|refund"),
    say: [`I can't see payments, registrations or emails from here, so I'd only be guessing. Please write to ${EMAIL} with your name and the date, and the team will check it for you.`],
    chips: ["Contact the team", "Our services"],
    withTopic: true,
  },
  {
    id: "duration",
    match: whole("how (long|much time|many (days|weeks|months|hours))( does| will| is| do)?.*|duration|timelines?|time ?frame|deadline|how (soon|fast|quick|quickly) .*(finish|deliver|complete|build|done|ready)|turnaround|completion"),
    say: (t) =>
      isCourse(t)
        ? [`I don't have a confirmed length for the ${topicName(t!)}, because it depends on the batch you join. The team can tell you the current schedule at ${EMAIL}.`]
        : [
            `It depends on the size of the work${about(t)}, so I'd rather not promise a number here. We build in two-week sprints and show you something working at the end of each one. You'll get a proper timeline in the proposal, after a free first call.`,
          ],
    chips: ["How do we start?", "How do you work?", "Contact the team"],
    withTopic: true,
  },
  {
    id: "schedule",
    match: whole("(class|course|batch) (timings?|times?|schedule|dates?|starts?)|timings?|schedule|batch|batches|weekends?( classes| batch)?|(morning|evening|night) (class|classes|batch|batches)|when (does|do|will|is) (it|the|this|that|next|your|classes|course)( \\w+)? ?(start|begin|batch|course|class)?|next batch|start date|working professionals?|while working|part time"),
    say: [
      `Classes are planned for mornings, evenings and flexible hours, so students and working people can both manage. Dates change from batch to batch, so please check the next one with the team at ${EMAIL}.\n\nWhat time of day would suit you?`,
    ],
    chips: ["Can beginners join?", "Course fees", "Are classes online?"],
    withTopic: true,
  },
  {
    id: "beginner",
    match: whole("beginners?|freshers?|from (scratch|zero|basics?)|no (experience|coding|knowledge|background|idea)( .*)?|without (coding|experience|knowledge)|(non|not) (it|technical|tech)( .*)?|prerequisites?|eligib\\w*|qualification|requirements? (for|to)|do i need( .*)?|laptop|can (i|anyone|beginners) (join|learn|do it|apply)|starting fresh|i am new|never coded|new to (this|it|coding|programming)"),
    say: (t) => [
      `Yes, you can start from zero. ${isCourse(t) ? `The ${topicName(t!)} begins with ${course(t!.slug).modules[0].title}, so you won't be thrown in at the deep end.` : "Every course begins with the basics."} You just need a laptop, a steady internet connection and some time to practise between classes.`,
    ],
    chips: ["Class timings", "Course fees", "Will I work on real projects?"],
    withTopic: true,
  },
  {
    id: "online",
    match: whole("online|offline|live (class|classes|sessions?)|recorded|recordings?|in person|classroom|zoom|google meet|are (the )?classes (live|online).*|mode of (class|training)|from home"),
    say: [
      `The courses are built around live classes with an instructor, plus guided practice and feedback from a mentor. For where and how the next batch runs, please check with the team at ${EMAIL}.`,
    ],
    chips: ["Class timings", "Can beginners join?", "Courses"],
    withTopic: true,
  },
  {
    id: "projects",
    match: whole("(real|live|practice|capstone|final|hands on) (time )?(projects?|work)( .*)?|will i (work|build|do) .*projects?.*|assignments?|portfolio|practicals?|hands on"),
    say: (t) =>
      isCourse(t)
        ? [`Yes, and it's the best part. In the ${topicName(t!)} you build ${course(t!.slug).project.title}. ${course(t!.slug).project.problem} You get reviews along the way, so you can explain it properly in an interview.`]
        : [`Yes. Every course has assignments and one bigger project at the end:\n\n${bullets(courses.map((c) => `${c.title}: ${c.project.title}`))}`],
    chips: (t) => (isCourse(t) ? ["What career help do I get?", "Class timings", "Course fees"] : course4),
    withTopic: true,
  },
  {
    id: "certificate",
    match: whole("certificates?|certifications?|certified|(certification|vendor) exams?"),
    say: [
      `I don't want to promise something I'm not sure about: please ask the team at ${EMAIL} what certificate you'd get at the end. Official exams, like the Salesforce ones, are separate and run by those companies.`,
    ],
    chips: ["What career help do I get?", "Course fees", "Courses"],
    withTopic: true,
  },
  {
    id: "career-help",
    match: whole("placements?|(job|placement|career) (guarantee|guaranteed|assistance|support|help|assurance)|guarantee\\w*|salary|salaries|package|career( help| support| guidance)?|(get|getting|find|land) (me )?(a |any )?job( .*)?|interview (prep|preparation|help|questions)|resume( help)?|mock interviews?|what career help .*|after (the )?course|job after"),
    say: [
      "You'll get help with your resume and portfolio, practice interviews and general career preparation. To be straight with you, nobody can honestly guarantee a job or a salary, and we don't. What we can do is get you properly ready.",
    ],
    chips: ["Will I work on real projects?", "Courses", "Contact the team"],
    withTopic: true,
  },
  {
    id: "work-here",
    match: whole("(any )?(job )?(vacancy|vacancies|openings?)|(work|job|jobs|join|career|careers|internship|intern|apply) (at|with|for|in) (you|cloudlight|your (company|team))|are you hiring|i (am )?(looking for|need|want) (a |an |any |some )?(job|work|internship|new job)|(send|share|submit|drop) (my |you my )?(cv|resume|profile)|internships?|jobs?"),
    say: [
      `Are you looking for a job yourself? I don't have a list of open roles here, but do send your resume to ${EMAIL} with a line on what you're good at. Someone from the team will read it.`,
    ],
    chips: ["What career help do I get?", "Courses", "Contact the team"],
    withTopic: true,
  },
  {
    id: "trainers",
    match: whole("trainers?|teachers?|instructors?|mentors?|who (will |is going to )?(teach|teaches|trains?)( .*)?|faculty|tutors?"),
    say: [`The courses are taught by people who focus on how the work is really done, not just theory. Trainer profiles aren't on the site yet, but the team can introduce you to the mentor for your course. Just write to ${EMAIL}.`],
    chips: ["Class timings", "What career help do I get?", "Courses"],
    withTopic: true,
  },
  {
    id: "screening",
    match: whole("(how )?(do|are|is) (you|they|people|candidates|developers|the people) (screen|vet|select|check|test|interview|screened|vetted|tested|verified)( .*)?|screening|vetting|vetted|selection process|quality of (people|candidates|developers)|are they (good|experienced|skilled)|background check"),
    say: [
      "Properly, and by people who do the same job. First comes an interview with an engineer or consultant from that platform. Then a short practical task, close to your real work. You get written notes with each profile, and you meet only the shortlisted ones.",
    ],
    chips: ["How fast can I see profiles?", "What if someone is not a good fit?", "Contact the team"],
    withTopic: true,
  },
  {
    id: "profiles",
    match: whole("how (fast|soon|quick|quickly) (can|will|do) (i|we|you) (see|get|send|share|have|hire|find|provide|start).*|shortlist|(share|send|see|show)( me)? (the |some |any )?(profiles?|cvs?|resumes?|candidates)|immediate(ly)? (joiner|available|start)|available (now|immediately)|notice period"),
    say: [`For the common roles, like Salesforce, ServiceNow and full stack, you'd usually see a first shortlist within a few working days, once we have a clear description of the role. Send it to ${EMAIL} and we'll take it from there.`],
    chips: ["How do you screen people?", "What if someone is not a good fit?", "What does it cost?"],
    withTopic: true,
  },
  {
    id: "replacement",
    match: whole("not (a )?(good|right) (fit|match|person)|(what if|if) (someone|the person|they|he|she|it) (is|are|does|do) not .*|replacements?|replace (him|her|them|the person)|bad hire"),
    say: ["It happens, and it's better to say so early. For contract and dedicated-team hires we agree on a replacement process at the start, so your work doesn't stop."],
    chips: ["How do you screen people?", "Contract or permanent?", "Contact the team"],
    withTopic: true,
  },
  {
    id: "terms",
    match: whole("contract( or| to)? (permanent|hire)|permanent( hire| staff)?|dedicated team|(engagement|hiring|working) models?|contract basis|full time|types of (hiring|engagement)|staff augmentation|managed services?|outsourc\\w*|(support|maintenance) (plan|contract|package)|ongoing support|after launch|maintenance"),
    say: () => [`There are a few ways to work with us:\n\n${bullets(agency.models.map((m) => `${m.title}: ${m.text}`))}\n\nIf you want to hire someone permanently, we can do the search and shortlist for you. Which one fits you best?`],
    chips: ["How do we start?", "What does it cost?", "Contact the team"],
    withTopic: true,
  },
  {
    id: "start",
    match: whole("how (do|can|does|should) (we|i|it|you|a project)( all)? (start|begin|get started|proceed|go ahead|kick off)( .*)?|get started|(want|like|ready) to (start|begin|proceed)( .*)?|next steps?|start (a )?project|(book|schedule|arrange|set up|have|fix)( a| an| me a)? (call|meeting|demo|appointment|discovery call|consultation)|discovery call|free (call|consultation)|demo|let us (meet|discuss)( .*)?|let us talk|(have|got|discuss) (a |an |my |our |about my )?(project|idea|requirement|requirements)|enquiry|inquiry|enquire"),
    say: [
      `Easy. You tell us what you need, and we set up a free first call. After that you get a short proposal with the scope, the team and the timeline, and you decide.\n\nTo begin, fill in the form on our Contact page or write to ${EMAIL}. What are you hoping to build or fix?`,
    ],
    chips: ["What does it cost?", "How do you work?", "Our services"],
    withTopic: true,
  },
  {
    id: "process",
    match: whole("how (do|does|will|would) (you|your team|we|it|cloudlight) (work|works|do it|deliver|manage|handle)( .*)?|(your|the|work|working|development) (process|approach|method|methodology)|agile|sprints?|scrum|steps (involved|you follow)"),
    say: () => [`Six steps, and you're involved in all of them:\n\n${agency.approach.map((a, i) => `${i + 1}. ${a.title}: ${a.text}`).join("\n")}`],
    chips: START,
    withTopic: true,
  },
  {
    id: "ownership",
    match: whole("who (owns|will own|keeps|gets) (the )?(code|configuration|source|ip|rights|project|system).*|(code|ip) (ownership|rights)|source code|intellectual property|lock(ed)? in"),
    say: ["You do. Everything we build for you is yours, and we hand it over with documentation so your team can run it without us."],
    chips: START,
    withTopic: true,
  },
  {
    id: "existing-team",
    match: whole("(work|working) with (my|our|the|existing) (existing |own |current |in house )?(team|developers|tools|people|staff)|our (own |existing )?(tools|jira|github)|jira|github|join (my|our) team|collaborate"),
    say: ["Yes, that's quite normal for us. We work inside your Jira, your GitHub and your release process, next to your own people."],
    chips: ["How do you work?", "IT Staffing", "How do we start?"],
    withTopic: true,
  },
  {
    id: "takeover",
    match: whole("(take over|takeover|fix|rescue|improve|repair|migrate|upgrade|clean up|maintain) (my|our|an|the|existing|a)( .*)?|existing (org|project|system|website|app|crm)( .*)?|already (have|using|running|have one)( .*)?|something (already )?running|(is |are |keeps? |getting )*(not working|broken|slow|messy|failing|failed|wrong|crashing|errors?|not loading)|replacing( .*)?|problem with( .*)?|previous (vendor|developer|agency|partner)|half (done|finished)"),
    say: (t) => [
      `Yes, we can pick up something that already exists${t && !isCourse(t) ? `, including ${topicName(t)}` : ""}. We start with a health check, agree with you what hurts the most, and then fix it step by step. No need to throw everything away.\n\nWhat's giving you the most trouble at the moment?`,
    ],
    chips: START,
    withTopic: true,
  },
  {
    id: "new-project",
    match: whole("(a )?new (project|one|system|website|app|setup)|from the beginning|brand new|start up|startup idea"),
    say: (t) => [`A clean start, nice. We'd begin by listening to what you need and agreeing what success looks like${about(t)}, before anyone builds anything.\n\nWhat's the main thing it has to do for you?`],
    chips: START,
    withTopic: true,
  },
  {
    id: "sectors",
    match: whole("(which|what) (industries|industry|sectors?|domains?|clients|companies)( .*)?|industries|industry|sectors?|manufacturing|finance|financial services|banks?|banking|insurance|healthcare|hospitals?|retail|logistics|education|schools?|colleges?|non profit|ngo|government"),
    say: () => [`The areas we focus on are ${list(agency.sectors.map((s) => s.title.toLowerCase()))}. If yours isn't there, that's fine, tell me about it anyway.\n\nWhat kind of business are you in?`],
    chips: ["Our services", "How do we start?", "Contact the team"],
  },
  {
    id: "proof",
    match: whole("case stud(y|ies)|testimonials?|reviews?|references?|(past|previous|your|recent) (work|works|projects?|clients?|customers?)|portfolio of|examples?( of (your )?work)?|success stor(y|ies)|who are your clients|how many (clients|projects|employees|people)( .*)?|experience do you have|years of experience|trust(ed|worthy)?|genuine|is (this|your|the) (company|website|site) (real|legit|fake|safe|genuine)|(is|are) (this|you|it|your company) (real|legit|fake|a scam|scam|genuine)( company)?|scam|fraud"),
    say: [`Fair question. I'd rather not throw names or numbers at you that I can't back up here. Tell the team your industry and platform at ${EMAIL} and they'll share examples that fit. The first call is free, so you can judge for yourself.`],
    chips: ["How do you work?", "How do we start?", "Contact the team"],
    withTopic: true,
  },
  {
    id: "privacy",
    match: whole("nda|privacy|confidential\\w*|data (safe|safety|protection|security|privacy)|(is|are) my (data|details|information|idea) (safe|secure|private)|secure|security|safe"),
    say: [`We take that seriously. We can sign an NDA if you ask, and the Privacy page explains how your details are handled. One small tip: please don't type passwords or card numbers in this chat.`],
    chips: ["How do we start?", "Contact the team"],
    withTopic: true,
  },
  {
    id: "contact",
    match: whole("contact( .*)?|(your |the |official )?(email|mail)( id| address)?|e mail|get in touch|reach (you|out|the team|someone)|how (can|do) i (contact|reach|talk to|email|call|message) .*|(talk|speak|connect|chat) (to|with) (a |an |the |your |some )?(human|person|someone|team|agent|representative|real person|manager|support|executive|sales|expert|people|staff)( .*)?|(real|actual) (human|person)|customer (care|support|service)|call me( back)?|call back|callback|support team|sales team|manager|owner|ceo|founder|boss"),
    say: [
      `Sure. The best way is to email ${EMAIL}. A real person reads every message, and usually replies within one working day. You can also use the form on our Contact page.`,
      `Of course. Write to ${EMAIL} and tell them in a line or two what you need. Someone from the team will get back to you, usually within one working day.`,
    ],
    chips: ["Our services", "How do we start?"],
    withTopic: true,
  },
  {
    id: "phone",
    match: whole("(phone|mobile|contact|cell|whatsapp|telephone|your) (number|no|num)|phone|telephone|whatsapp|(can|could|may) i (call|ring|phone)( you)?|number to call|your number|call you|linkedin|instagram|facebook|twitter|social media"),
    say: [`We handle everything by email, so I don't have a number to give you. Write to ${EMAIL}, and if a call would help, the team will set one up with you.`],
    chips: ["How do we start?", "Contact the team"],
    withTopic: true,
  },
  {
    id: "location",
    match: whole("where (are|is) (you|your|the|cloudlight)( .*)?|(your |office |company )?(address|location|office|offices|branch|branches|headquarters)|which (city|country|place)|located|based (in|out)|near me|visit (you|your office)|office hours|working hours|opening (hours|times?)|what time do you (open|close)|when are you open"),
    say: [`I don't have an office address or opening hours to share here. Email ${EMAIL} and the team will tell you what you need, usually within one working day.`],
    chips: ["Contact the team", "Our services"],
    withTopic: true,
  },
  {
    id: "not-offered",
    match: whole("dev ?ops|(ai|artificial intelligence|machine learning|ml|deep learning|data science|data scientist|data engineering|data engineer|data analytics|data analysis|data analyst|business analytics|analytics|power bi|tableau|big data|cyber ?security|ethical hacking|blockchain|crypto|digital marketing|seo|graphic design|video editing|game development|aws|azure|gcp|kubernetes|docker|sharepoint|oracle|workday|hubspot|zoho|wordpress|php|flutter|swift|kotlin|c programming|embedded|iot|networking|hardware)( (course|courses|training|services?|projects?|development|developers?|engineers?|solutions?|and ml|ml))*"),
    say: [
      `That one isn't on our list at the moment, and I'd rather tell you now than waste your time. What we do is ${list(services.map((s) => s.title))}.\n\nIs any of that useful? If you're not sure, ask the team at ${EMAIL}.`,
    ],
    chips: ["Our services", "Courses", "Contact the team"],
  },
  {
    id: "website-help",
    match: whole("dark mode|light mode|change (the )?(language|theme)|language|tamil|hindi|malayalam|kannada|menu|faqs?|(where is|find|open) the (page|menu|form|contact form)|website (problem|issue|error|not working)|privacy page|terms( and conditions)?"),
    say: [
      "You'll find the language and the light or dark switch at the top of the page. The Services, Hire and Courses menus are up there too, and the FAQ link is at the bottom.\n\nLooking for something in particular?",
    ],
    chips: MAIN,
  },
];
