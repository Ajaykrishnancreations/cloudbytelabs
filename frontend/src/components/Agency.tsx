import { useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  GitPullRequest,
  Mail,
  MessageSquare,
  UserPlus,
  BookOpen,
  CalendarCheck,
} from "lucide-react";
import { Button, Reveal } from "./UI";
import { agency, findService, services, serviceIcon, servicePath, type GateCard, type Service } from "../data/services";
import { site } from "../data/site";

/* Groviya-style agency sections, in CloudLight's theme. Plain HTML/CSS; motion is CSS-only. */

const pad = (n: number) => String(n + 1).padStart(2, "0");

export function Head({
  eyebrow,
  title,
  lead,
  action,
  center = false,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  action?: ReactNode;
  center?: boolean;
}) {
  return (
    <Reveal className={`ag-head ${center ? "is-center" : ""}`}>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        {lead && <p className="ag-lead">{lead}</p>}
      </div>
      {action}
    </Reveal>
  );
}

/** Three glass gates in depth; three arch-shaped cards (01, 02, 03) step through them every 3s.
 *  The scene tilts toward the pointer (desktop only). */
export function ArchVisual({
  role,
  gate,
  chips,
}: {
  role?: string;
  gate?: GateCard[];
  chips?: string[];
}) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);
  const fallback = findService("it-staffing");
  const cards = (gate ?? fallback?.gate ?? []).slice(0, 3);
  const cloud = (chips ?? cards.flatMap((c) => c.tags)).slice(0, 9);
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty("--tx", `${(x * 16).toFixed(2)}deg`);
    ref.current.style.setProperty("--ty", `${(-y * 12).toFixed(2)}deg`);
  };
  const leave = () => {
    ref.current?.style.setProperty("--tx", "0deg");
    ref.current?.style.setProperty("--ty", "0deg");
  };
  const stages = ["archStep1", "archStep2", "archStep3"] as const;
  const icons = [MessageSquare, GitPullRequest, CalendarCheck];
  return (
    <div className="gv" aria-hidden="true" ref={ref} onPointerMove={move} onPointerLeave={leave}>
      <div className="gv-box">
        <div className="gv-gates">
          <div className="gv-skills">
            {[...new Set(cloud)].map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
          {[3, 2, 1].map((n) => (
            <div key={n} className={`gv-gate gv-gate-${n}`} />
          ))}
          {cards.map((c, i) => {
            const Icon = icons[i];
            return (
              <div key={c.title} className={`gv-card gv-card-${i + 1}`}>
                <span className="gv-num">{pad(i)}</span>
                <small>
                  <Icon size={12} />
                  {t(stages[i])}
                </small>
                <strong>{c.title}</strong>
                <p>{c.text}</p>
                <div className="gv-card-tags">
                  {c.tags.slice(0, 2).map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <span className="gv-pill gv-pill-a">
        <UserPlus size={16} />
        {role ?? t("archPillA")}
      </span>
      <ol className="gv-steps">
        {stages.map((k, i) => (
          <li key={k}>
            <span>{pad(i)}</span>
            {t(k)}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function PlatformStrip() {
  const { t } = useTranslation();
  const row = agency.platforms;
  return (
    <section className="ag-strip" aria-label={t("agPlatforms")}>
      <p>{t("agPlatforms")}</p>
      <div className="ag-marquee">
        <div className="ag-marquee-track">
          {[...row, ...row].map((p, i) => (
            <span key={i} aria-hidden={i >= row.length}>
              {p}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Problems() {
  const { t } = useTranslation();
  return (
    <section className="section container">
      <Head eyebrow={t("agProblemsEyebrow")} title={t("agProblemsTitle")} lead={t("agProblemsLead")} />
      <div className="ag-grid ag-grid-3">
        {agency.problems.map((p, i) => (
          <Reveal key={p.title} className="ag-card" delay={i * 0.04}>
            <p className="ag-kicker">{p.kicker}</p>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function ServiceCatalogue({ exclude }: { exclude?: string }) {
  const { t } = useTranslation();
  return (
    <section className="section container" id="services">
      <Head
        eyebrow={t("servicesEyebrow")}
        title={t("servicesTitle")}
        lead={t("servicesDescription")}
        action={
          <Link className="text-link" to="/services">
            {t("agAllServices")}
            <ArrowUpRight size={17} />
          </Link>
        }
      />
      <div className="ag-grid ag-grid-4">
        {services
          .filter((s) => s.slug !== exclude)
          .map((s, i) => {
            const Icon = serviceIcon(s.slug);
            return (
              <Reveal key={s.slug} delay={i * 0.03}>
                <Link className="ag-card ag-service" to={servicePath(s.slug)}>
                  <span className="ag-icon">
                    <Icon size={22} strokeWidth={1.8} />
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.tagline}</p>
                  <ul>
                    {s.tags.slice(0, 4).map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  <ArrowUpRight className="ag-card-arrow" size={18} />
                </Link>
              </Reveal>
            );
          })}
      </div>
    </section>
  );
}

export function Staffing() {
  const { t } = useTranslation();
  return (
    <section className="ag-band">
      <div className="container ag-split">
        <div>
          <Head eyebrow={t("agHireEyebrow")} title={t("agHireTitle")} lead={t("agHireLead")} />
          <ul className="ag-roles">
            {agency.roles.map((r) => (
              <li key={r.title}>
                <Link to="/it-staffing">
                  <strong>{r.title}</strong>
                  <span>{r.text}</span>
                  <ArrowUpRight size={17} />
                </Link>
              </li>
            ))}
          </ul>
          <Button to="/contact?topic=it-staffing">{t("agRequestProfiles")}</Button>
        </div>
        <ArchVisual />
      </div>
    </section>
  );
}

export function Outcomes() {
  const { t } = useTranslation();
  return (
    <section className="section container">
      <Head eyebrow={t("agOutcomesEyebrow")} title={t("agOutcomesTitle")} />
      <div className="ag-grid ag-grid-4">
        {agency.outcomes.map((o, i) => (
          <Reveal key={o.title} className="ag-card ag-outcome" delay={i * 0.05}>
            <Check size={20} />
            <h3>{o.title}</h3>
            <p>{o.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Approach() {
  const { t } = useTranslation();
  return (
    <section className="section container">
      <Head eyebrow={t("agApproachEyebrow")} title={t("agApproachTitle")} lead={t("agApproachLead")} />
      <ol className="ag-steps">
        {agency.approach.map((a, i) => (
          <Reveal as="li" key={a.title} className="ag-step" delay={i * 0.05}>
            <span className="ag-num">{pad(i)}</span>
            <h3>{a.title}</h3>
            <p>{a.text}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

export function Engagements() {
  const { t } = useTranslation();
  return (
    <section className="section container">
      <Head
        eyebrow={t("agWorkEyebrow")}
        title={t("agWorkTitle")}
        lead={t("agWorkLead")}
        action={
          <Link className="text-link" to="/contact?topic=case-studies">
            {t("agAskCases")}
            <ArrowUpRight size={17} />
          </Link>
        }
      />
      <div className="ag-grid ag-grid-3">
        {agency.engagements.map((e, i) => (
          <Reveal key={e.title} className="ag-card ag-case" delay={i * 0.05}>
            <span className="ag-num">{pad(i)}</span>
            <p className="ag-kicker">{e.sector}</p>
            <h3>{e.title}</h3>
            <p className="ag-tags">{e.tags.join(" · ")}</p>
            <dl>
              <dt>{t("agChallenge")}</dt>
              <dd>{e.challenge}</dd>
              <dt>{t("agDeliver")}</dt>
              <dd>{e.deliver}</dd>
              <dt>{t("agChange")}</dt>
              <dd>{e.change}</dd>
            </dl>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Sectors() {
  const { t } = useTranslation();
  return (
    <section className="section container">
      <Head eyebrow={t("agSectorsEyebrow")} title={t("agSectorsTitle")} />
      <div className="ag-grid ag-grid-4 ag-sectors">
        {agency.sectors.map((s) => (
          <div key={s.title}>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Models() {
  const { t } = useTranslation();
  return (
    <section className="ag-band">
      <div className="container section">
        <Head eyebrow={t("agModelsEyebrow")} title={t("agModelsTitle")} lead={t("agModelsLead")} />
        <div className="ag-grid ag-grid-4">
          {agency.models.map((m, i) => (
            <Reveal key={m.title} className="ag-card ag-model" delay={i * 0.05}>
              <span className="ag-num">{pad(i)}</span>
              <h3>{m.title}</h3>
              <p>{m.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq({ items, title }: { items: { q: string; a: string }[]; title?: string }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(0);
  return (
    <section className="section container ag-faq-wrap">
      <Head eyebrow={t("faq")} title={title ?? t("agFaqTitle")} />
      <div className="ag-faq">
        {items.map((f, i) => (
          <div key={f.q} className={open === i ? "is-open" : ""}>
            <h3>
              <button
                type="button"
                aria-expanded={open === i}
                aria-controls={`faq-${i}`}
                onClick={() => setOpen(open === i ? -1 : i)}
              >
                {f.q}
                <ChevronDown size={18} />
              </button>
            </h3>
            <div id={`faq-${i}`} className="ag-faq-body" role="region">
              <div>
                <p>{f.a}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ClosingCta() {
  const { t } = useTranslation();
  const paths = [
    { icon: MessageSquare, title: t("introCta"), text: t("agPathCall"), to: "/contact?topic=services" },
    { icon: BookOpen, title: t("agAskCases"), text: t("agPathCases"), to: "/contact?topic=case-studies" },
    { icon: Mail, title: t("agPathEmailTitle"), text: site.email, href: `mailto:${site.email}` },
  ];
  return (
    <section className="container section">
      <div className="ag-cta">
        <div>
          <p className="eyebrow">{t("agCtaEyebrow")}</p>
          <h2>{t("agCtaTitle")}</h2>
          <ul className="intro-points">
            {(["introPoint1", "introPoint2", "introPoint3"] as const).map((k) => (
              <li key={k}>
                <Check size={16} />
                {t(k)}
              </li>
            ))}
          </ul>
        </div>
        <div className="ag-cta-paths">
          {paths.map(({ icon: Icon, title, text, to, href }) => {
            const body = (
              <>
                <Icon size={20} />
                <span>
                  <strong>{title}</strong>
                  <small>{text}</small>
                </span>
                <ArrowUpRight size={17} />
              </>
            );
            return href ? (
              <a key={title} href={href}>
                {body}
              </a>
            ) : (
              <Link key={title} to={to!}>
                {body}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** Offer grid for one service page. */
export function Offers({ service }: { service: Service }) {
  const { t } = useTranslation();
  const offers = service.offers ?? service.tags.map((tag) => ({ title: tag, text: "", tags: [] }));
  return (
    <section className="section container">
      <Head eyebrow={t("agOffersEyebrow")} title={t("agOffersTitle", { name: service.title })} />
      <div className="ag-grid ag-grid-3">
        {offers.map((o, i) => (
          <Reveal key={o.title} className="ag-card" delay={i * 0.04}>
            <span className="ag-num">{pad(i)}</span>
            <h3>{o.title}</h3>
            {o.text && <p>{o.text}</p>}
            {o.tags.length > 0 && (
              <ul className="ag-mini-tags">
                {o.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            )}
          </Reveal>
        ))}
      </div>
    </section>
  );
}
