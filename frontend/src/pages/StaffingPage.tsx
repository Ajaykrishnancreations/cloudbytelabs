import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check, ChevronRight, FileText, MessagesSquare, UserCheck } from "lucide-react";
import { ArchVisual, ClosingCta, Faq, Head, Models } from "../components/Agency";
import { Button, Reveal } from "../components/UI";
import { hire, findHire, hirePath, serviceIcon, type HireRole } from "../data/services";
import NotFound from "./NotFound";

/* IT staffing overview (/it-staffing) and one page per role family (/hire/:slug). */

const screening = [
  {
    icon: MessagesSquare,
    title: "Technical interview",
    text: "A practitioner in the same skill interviews every candidate, not a recruiter with a checklist.",
  },
  {
    icon: FileText,
    title: "Practical exercise",
    text: "A short task close to your real work. You receive written screen notes with each profile.",
  },
  {
    icon: UserCheck,
    title: "Your interview",
    text: "You meet only the shortlisted people, agree overlap hours and start when you are ready.",
  },
];

const terms = [
  { title: "Contract", text: "Specialists who join your team for a defined period, with a clear notice and replacement policy." },
  { title: "Permanent hire", text: "We search, screen and shortlist; you make the hire onto your own payroll." },
  { title: "Dedicated team", text: "A small cross-functional team led by a CloudLight delivery lead, working as an extension of yours." },
];

const staffingFaqs = [
  { q: "How quickly can we see profiles?", a: "For common Salesforce, ServiceNow and full stack roles we usually share a first shortlist within a few working days of a clear role brief." },
  { q: "Who screens the candidates?", a: "Engineers and consultants who work in the same platform. Each profile comes with short written notes from that screen." },
  { q: "What if a person is not the right fit?", a: "Tell us early. On contract and dedicated-team terms we agree a replacement process up front, so the work keeps moving." },
  { q: "Can you also train our existing team?", a: "Yes. Our corporate training practice can upskill your people alongside the specialists we place." },
];

function Crumbs({ items }: { items: [string, string?][] }) {
  return (
    <nav className="ag-crumbs" aria-label="Breadcrumb">
      {items.map(([label, to], i) => (
        <span key={label}>
          {to ? <Link to={to}>{label}</Link> : <span aria-current="page">{label}</span>}
          {i < items.length - 1 && <ChevronRight size={13} />}
        </span>
      ))}
    </nav>
  );
}

/** Fan of skill cards; the focused card lifts forward and the focus moves on its own. */
function SkillFan() {
  const [active, setActive] = useState(1);
  const [held, setHeld] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (held || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % hire.length), 2600);
    return () => window.clearInterval(id);
  }, [held]);
  return (
    <div
      className="st-fan"
      ref={ref}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      {hire.map((h, i) => {
        const Icon = serviceIcon(h.service);
        const off = i - (hire.length - 1) / 2;
        return (
          <Link
            key={h.slug}
            to={hirePath(h.slug)}
            className={`st-card ${i === active ? "is-active" : ""}`}
            style={{ "--off": off } as React.CSSProperties}
            onFocus={() => {
              setHeld(true);
              setActive(i);
            }}
            onBlur={() => setHeld(false)}
            onPointerEnter={() => setActive(i)}
          >
            <span className="st-card-icon">
              <Icon size={22} />
            </span>
            <strong>{h.title.replace(/ (developers|consultants)$/, "")}</strong>
            <span className="st-card-chips">
              {h.chips.slice(0, 3).map((c) => (
                <span key={c}>{c}</span>
              ))}
            </span>
            <small>
              <Check size={14} />
              Practitioner screened
            </small>
          </Link>
        );
      })}
    </div>
  );
}

function RoleGrid({ exclude }: { exclude?: string }) {
  return (
    <div className="st-roles">
      {hire
        .filter((h) => h.slug !== exclude)
        .map((h, i) => {
          const Icon = serviceIcon(h.service);
          return (
            <Reveal key={h.slug} delay={i * 0.04}>
              <Link className="st-role" to={hirePath(h.slug)}>
                <span className="st-role-icon">
                  <Icon size={20} />
                </span>
                <span>
                  <strong>Hire {h.title}</strong>
                  <small>{h.short}</small>
                </span>
                <ArrowUpRight size={17} />
              </Link>
            </Reveal>
          );
        })}
    </div>
  );
}

function Screening({ role }: { role?: HireRole }) {
  return (
    <section className="ag-band">
      <div className="container section ag-split st-screen">
        <div>
          <Head
            eyebrow="HOW WE SCREEN"
            title="Three gates before anyone joins your team."
            lead="Every candidate passes the same three steps, so the people you meet are ready for the work."
          />
          <ol className="st-steps">
            {screening.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.06}>
                <li>
                  <span className="st-step-num">{String(i + 1).padStart(2, "0")}</span>
                  <Icon size={20} />
                  <div>
                    <strong>{title}</strong>
                    <p>{text}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
        <ArchVisual role={role?.role} chips={role?.chips} gate={role?.gate} />
      </div>
    </section>
  );
}

function Terms() {
  return (
    <section className="section container">
      <Head eyebrow="ENGAGEMENT TERMS" title="Hire the way your roadmap needs." center />
      <div className="ag-grid ag-grid-3">
        {terms.map((term, i) => (
          <Reveal key={term.title} className="ag-card" delay={i * 0.05}>
            <span className="ag-num">{String(i + 1).padStart(2, "0")}</span>
            <h3>{term.title}</h3>
            <p>{term.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const heroPoints = ["Practitioner-led screening", "Written screen notes", "Overlap hours agreed"];

export function StaffingPage() {
  return (
    <>
      <section className="ag-hero st-hero">
        <div className="container st-hero-copy">
          <Crumbs items={[["Home", "/"], ["Services", "/services"], ["IT staffing"]]} />
          <h1 className="ag-hero-title">
            Technology talent, screened
            <em> by engineers who do the work.</em>
          </h1>
          <p className="st-lead">
            Salesforce, ServiceNow, ServiceMax and full stack specialists on contract, permanent or
            dedicated-team terms, technically vetted before you meet them.
          </p>
          <div className="st-actions">
            <Button to="/contact?topic=it-staffing">Send your role brief</Button>
            <Button secondary to="/contact?topic=case-studies">
              Request case studies
            </Button>
          </div>
          <ul className="intro-points st-points">
            {heroPoints.map((p) => (
              <li key={p}>
                <Check size={16} />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="container">
          <SkillFan />
        </div>
      </section>
      <section className="section container">
        <Head
          eyebrow="HIRE BY SKILL"
          title="Hire specialists by skill."
          lead="Contract, permanent or dedicated-team specialists, screened by practitioners in the same platform."
        />
        <RoleGrid />
      </section>
      <Screening />
      <Terms />
      <Models />
      <Faq items={staffingFaqs} title="IT staffing questions, answered." />
      <ClosingCta />
    </>
  );
}

export function HirePage({ slug }: { slug: string }) {
  const role = findHire(slug);
  if (!role) return <NotFound />;
  return (
    <>
      <section className="ag-hero">
        <div className="container ag-hero-grid">
          <div>
            <Crumbs items={[["Home", "/"], ["Hire talent", "/it-staffing"], [role.title]]} />
            <h1 className="ag-hero-title">
              {role.headline[0]} <em>{role.headline[1]}</em>
            </h1>
            <p className="st-lead">{role.intro}</p>
            <div className="st-actions">
              <Button to={`/contact?topic=it-staffing&role=${role.slug}`}>Request profiles</Button>
              <Button secondary to="/contact?topic=case-studies">
                Request case studies
              </Button>
            </div>
            <ul className="intro-points">
              {["Screened by practitioners", "Contract, permanent or dedicated team"].map((p) => (
                <li key={p}>
                  <Check size={16} />
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <ArchVisual role={role.role} chips={role.chips} gate={role.gate} />
        </div>
      </section>
      <section className="section container">
        <Head eyebrow="ROLES WE PLACE" title={`${role.title[0].toUpperCase()}${role.title.slice(1)}, by level and focus.`} />
        <div className="ag-grid ag-grid-4">
          {role.roles.map((r, i) => (
            <Reveal key={r.title} className="ag-card" delay={i * 0.04}>
              <span className="ag-num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </Reveal>
          ))}
        </div>
        <ul className="st-skill-cloud" aria-label="Skills we screen for">
          {role.chips.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </section>
      <Screening role={role} />
      <Terms />
      <section className="section container">
        <Head eyebrow="MORE ROLES" title="Other specialists we place." />
        <RoleGrid exclude={role.slug} />
      </section>
      <Faq items={staffingFaqs} title={`Hiring ${role.title}: questions, answered.`} />
      <ClosingCta />
    </>
  );
}
