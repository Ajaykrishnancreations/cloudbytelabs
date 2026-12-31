import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import "dotenv/config";
const courses = JSON.parse(await readFile("shared/courses.json", "utf8"));
const faqs = JSON.parse(await readFile("shared/faqs.json", "utf8"));
const services = JSON.parse(await readFile("shared/services.json", "utf8"));
const hire = JSON.parse(await readFile("shared/hire.json", "utf8"));
const origin = (
  process.env.VITE_SITE_URL || "https://cloudlightsolutions.com"
).replace(/\/$/, "");
const routes = [
  [
    "/",
    "Technology services and training",
    "Salesforce, ServiceNow, ServiceMax, CRM and ERP advisory, full stack development, quality engineering, IT staffing and corporate training from one CloudLight team.",
  ],
  [
    "/services",
    "Technology services",
    "Salesforce, ServiceNow, ServiceMax, CRM and ERP advisory, full stack, testing, IT staffing and corporate training from one CloudLight team.",
  ],
  ...services
    .filter((s) => s.slug !== "it-staffing")
    .map((s) => [`/services/${s.slug}`, s.title, `${s.tagline} ${s.short ?? ""}`.trim()]),
  [
    "/it-staffing",
    "IT staffing",
    "Salesforce, ServiceNow, ServiceMax and full stack specialists on contract, permanent or dedicated-team terms, screened by practitioners.",
  ],
  ...hire.map((h) => [`/hire/${h.slug}`, `Hire ${h.title}`, h.intro]),
  [
    "/courses",
    "Technology courses",
    "Explore four practical learning paths: Salesforce, MERN Stack, UI/UX Design and Python.",
  ],
  ...courses.map((c) => [
    `/courses/${c.slug}`,
    `${c.title} training`,
    c.description,
  ]),
  [
    "/about",
    "About CloudLight Solutions",
    "A technology services team that builds, runs and staffs business software, and trains people to own it.",
  ],
  [
    "/how-we-teach",
    "How we teach",
    "Live training, hands-on practice, code reviews, project development and mentor guidance.",
  ],
  [
    "/trainers",
    "Industry mentorship",
    "Explore CloudLight Solutions mentorship in Salesforce, MERN, UI/UX and Python.",
  ],
  [
    "/projects",
    "Learn by building",
    "Explore the capstone projects in every CloudLight Solutions technology learning path.",
  ],
  [
    "/career-support",
    "Career support",
    "Build your resume, portfolio and interview confidence with practical career guidance.",
  ],
  [
    "/testimonials",
    "Learner stories",
    "Discover our learning approach and upcoming verified learner stories.",
  ],
  [
    "/contact",
    "Contact CloudLight Solutions",
    "Email info@cloudlightsolutions.com or send an enquiry about a project, specialist talent or training.",
  ],
  [
    "/faq",
    "Frequently asked questions",
    "Find answers about courses, eligibility, live classes, projects and career support.",
  ],
  [
    "/privacy",
    "Privacy",
    "How CloudLight Solutions handles contact information, chat messages and optional analytics.",
  ],
  ["/terms", "Terms", "Website information and course enquiry terms."],
];
const escape = (s) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const template = await readFile("frontend/dist/index.html", "utf8");

// Home: put the hero copy in the HTML itself so it paints before the JS
// bundle loads (the page's LCP). React replaces #root on start with the same
// markup (see components/HomeIntro.tsx).
// Shown only for "/" in English; other languages render from React.
const i18nSource = await readFile("frontend/src/i18n/index.ts", "utf8");
const en = (key) => {
  const m = i18nSource.match(new RegExp(`\\b${key}:\\s*"((?:[^"\\\\]|\\\\.)*)"`));
  if (!m) throw new Error(`Missing English string "${key}" for the hero shell`);
  return escape(JSON.parse(`"${m[1]}"`));
};
const arrow = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>`;
const icon = (n) => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true"></svg>`;
const words = (text, delay) =>
  `<span class="split-line${delay > 0.5 ? " accent" : ""}" aria-hidden="true">${text
    .split(" ")
    .map((w, i) => `<span class="split-mask"><span class="hero-rise" style="animation-delay:${(delay + i * 0.07).toFixed(2)}s"><span class="split-word">${w}</span></span></span>`)
    .join(" ")}</span>`;
const heroShell = `<style>html:not([data-shell]) .shell-hero{display:none}</style><script>try{if(location.pathname==="/"&&(localStorage.getItem("cloudbyte-language")||"en")==="en"){document.documentElement.dataset.shell=""}}catch(e){}</script><header class="header shell-hero"></header><main class="shell-hero"><section class="intro" aria-labelledby="intro-title"><div class="intro-grid container"><div class="intro-copy"><p class="intro-eyebrow"><span></span> ${en("introEyebrow")}</p><h1 id="intro-title" class="intro-title">${en("intro1")} <em>${en("intro2")}</em></h1><p class="intro-description">${en("introDescription")}</p><div class="hero-buttons"><a class="button  " href="/contact?topic=services">${en("introCta")}${arrow}</a><a class="button secondary " href="/services">${en("introCta2")}${arrow}</a></div><ul class="intro-points">${["introPoint1", "introPoint2", "introPoint3"].map((k) => `<li>${icon(16)}${en(k)}</li>`).join("")}</ul></div><div class="intro-orbit"><div class="orbit-stage" style="--beam:0deg"><span class="orbit-ring" aria-hidden="true"></span><span class="orbit-ring inner" aria-hidden="true"></span><span class="orbit-beam" aria-hidden="true"></span><div class="orbit-core"><img src="/brand/cloudlight-mark.webp" alt="" width="256" height="171"/><strong>CloudLight</strong><small>${en("introCore")}</small></div><ul aria-label="${en("introPick")}">${services.map((sv, i) => `<li style="--a:${(i * 360) / services.length}deg"><button type="button" aria-pressed="${i === 0}"${i === 0 ? ' class="is-active"' : ""}><span class="orbit-icon">${icon(20)}</span><span class="orbit-label">${escape(sv.short)}</span></button></li>`).join("")}</ul></div><div class="orbit-focus" aria-live="polite"><p>${en("introFocus")}</p><h2>${escape(services[0].title)}</h2><p class="orbit-focus-text">${escape(services[0].tagline)}</p></div></div></div></section></main>`;
for (const [path, name, description] of routes) {
  const title = `${name} | CloudLight Solutions`;
  const graph = [
    {
      "@type": "Organization",
      "@id": `${origin}/#organization`,
      name: "CloudLight Solutions",
      url: origin,
      email: process.env.VITE_CONTACT_EMAIL || "info@cloudlightsolutions.com",
    },
  ];
  if (path !== "/")
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: origin },
        { "@type": "ListItem", position: 2, name, item: `${origin}${path}` },
      ],
    });
  const course = courses.find((c) => path === `/courses/${c.slug}`);
  if (course)
    graph.push({
      "@type": "Course",
      name: course.title,
      description: course.description,
      provider: { "@id": `${origin}/#organization` },
      url: `${origin}${path}`,
      syllabusSections: course.modules.map((m) => ({
        "@type": "Syllabus",
        name: m.title,
        description: m.topics.join(", "),
      })),
    });
  if (path === "/faq")
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  const metadata = `<link rel="canonical" href="${origin}${path}"/><meta property="og:type" content="website"/><meta property="og:title" content="${escape(title)}"/><meta property="og:description" content="${escape(description)}"/><meta property="og:url" content="${origin}${path}"/><meta property="og:image" content="${origin}/brand/og-image.jpg"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta name="twitter:card" content="summary_large_image"/><meta name="twitter:image" content="${origin}/brand/og-image.jpg"/><meta name="twitter:title" content="${escape(title)}"/><meta name="twitter:description" content="${escape(description)}"/><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>`;
  const html = template
    .replace(/<title>.*?<\/title>/, `<title>${escape(title)}</title>`)
    .replace(
      /<meta name="description"[^>]*\/>/,
      `<meta name="description" content="${escape(description)}"/>`,
    )
    .replace("</head>", `${metadata}</head>`)
    .replace('<div id="root"></div>', path === "/" ? `<div id="root">${heroShell}</div>` : '<div id="root"></div>');
  const dir = path === "/" ? "frontend/dist" : join("frontend/dist", path);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "index.html"), html);
}
await writeFile(
  "frontend/dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(([path]) => `<url><loc>${origin}${path}</loc></url>`).join("")}</urlset>`,
);
await writeFile(
  "frontend/dist/robots.txt",
  `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`,
);
console.log(`Generated SEO documents for ${routes.length} routes.`);
