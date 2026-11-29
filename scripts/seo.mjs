import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import "dotenv/config";
const courses = JSON.parse(await readFile("shared/courses.json", "utf8"));
const faqs = JSON.parse(await readFile("shared/faqs.json", "utf8"));
const origin = (
  process.env.VITE_SITE_URL || "https://cloudbytelabs.com"
).replace(/\/$/, "");
const routes = [
  [
    "/",
    "Practical technology training",
    "Learn Salesforce, MERN Stack, UI/UX and Python through practical training, real-world projects and industry mentorship.",
  ],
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
    "Practical technology training built around real industry experience.",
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
    "Email info@cloudlightsolutions.com or send an enquiry to discuss your next learning step.",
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
// bundle loads (the page's LCP). React replaces #root on start and continues
// the same CSS entrance animation from `__heroT0` (see pages/Home.tsx).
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
const heroShell = `<style>html:not([data-shell]) .shell-hero{display:none}</style><script>try{if(location.pathname==="/"&&(localStorage.getItem("cloudbyte-language")||"en")==="en"){document.documentElement.dataset.shell="";window.__heroT0=performance.now()}}catch(e){}</script><header class="header shell-hero"></header><main class="shell-hero"><section class="hero hero-cinematic"><div class="hero-veil"></div><div class="hero-grid container"><div class="hero-copy"><p class="hero-eyebrow hero-fade" style="animation-delay:.1s"><span></span> ${en("eyebrow")}</p><h1 aria-label="${en("hero1")} ${en("hero2")} ${en("hero3")}">${words(en("hero1"), 0.2)}${words(en("hero2"), 0.4)}${words(en("hero3"), 0.6)}</h1><div class="hero-slide" style="animation-delay:.45s"><p class="hero-description">${en("heroDescription")}</p><div class="hero-buttons"><a class="button" href="/courses/salesforce">${en("sfAction")}${arrow}</a><a class="button secondary" href="/contact?course=salesforce">${en("mentor")}${arrow}</a></div><div class="hero-courses" role="tablist" aria-label="${en("heroPick")}">${courses.map((c, i) => `<button type="button" role="tab" aria-selected="${i === 0}"${i === 0 ? ' class="is-active"' : ""}>${escape(c.title)}</button>`).join("")}</div><div class="hero-points"><span>${icon(15)}${en("live")}</span><span>${icon(15)}${en("handsOn")}</span></div></div></div></div><a class="scroll-cue" href="#manifesto" aria-label="Scroll to explore"><span></span>Scroll</a><div class="hero-bottom container sf-technology-strip"><span>ONE PLATFORM.<br/><strong>ENDLESS POSSIBILITIES.</strong></span><div>${icon(24)}Salesforce</div><div>Admin</div><div>Flow</div><div>Apex</div><div>LWC</div><div>SOQL</div></div></section></main>`;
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
