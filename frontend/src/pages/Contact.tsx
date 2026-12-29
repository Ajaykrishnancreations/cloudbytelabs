import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle,
  FileText,
  GraduationCap,
  Lock,
  Mail,
  MessageSquare,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { leadSchema, type Lead } from "../../../shared/validation";
import { courses, site, track } from "../data/site";
import { findHire, services } from "../data/services";
import { send } from "../lib/sheet";

type Kind = Lead["kind"];
type FormIn = z.input<typeof leadSchema>;

const options: { kind: Kind; icon: LucideIcon; title: string; text: string }[] = [
  {
    kind: "discovery",
    icon: CalendarDays,
    title: "Book a discovery call",
    text: "A short conversation about your project and the right next step.",
  },
  {
    kind: "case-studies",
    icon: FileText,
    title: "Request case studies",
    text: "Tell us your industry and platform. We share suitable examples.",
  },
  {
    kind: "question",
    icon: MessageSquare,
    title: "Ask a question",
    text: "A general question, with no meeting or brief needed.",
  },
  {
    kind: "course",
    icon: GraduationCap,
    title: "Course enquiry",
    text: "For learners: pick a program and a mentor will reply.",
  },
];

const nextSteps = [
  ["We read every enquiry", "A real person on our team reads it, usually within one working day."],
  ["You get a written reply", "A practical next step: a call slot, examples or a direct answer."],
  ["Decide in your own time", "No obligation. Share detail only when you are ready."],
];

/** Map ?topic= / ?course= to a form and a preselected service. */
function initial(params: URLSearchParams): { kind: Kind; topic: string } {
  const topic = params.get("topic") ?? "";
  if (params.get("course") || topic === "course") return { kind: "course", topic: "" };
  if (topic === "case-studies") return { kind: "case-studies", topic: "" };
  if (topic === "question") return { kind: "question", topic: "" };
  if (services.some((s) => s.slug === topic)) return { kind: "discovery", topic };
  return { kind: "discovery", topic: "" };
}

/** Remount when the query changes, so a new ?topic= picks the right form even from /contact itself. */
export default function Contact() {
  const [params] = useSearchParams();
  return <ContactForm key={params.toString()} />;
}

function ContactForm() {
  const { t, i18n } = useTranslation();
  const [params] = useSearchParams();
  const start = initial(params);
  const selectedCourse = params.get("course");
  const role = findHire(params.get("role") ?? "");
  const [kind, setKind] = useState<Kind>(start.kind);
  const [done, setDone] = useState(false);
  const [failure, setFailure] = useState("");
  const [started, setStarted] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormIn, unknown, Lead>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      kind: start.kind,
      topic: start.topic,
      company: "",
      phone: "",
      course: courses.some((c) => c.slug === selectedCourse)
        ? (selectedCourse as Lead["course"])
        : "not-sure",
      profileType: "student",
      preferredTime: "flexibleTime",
      source: params.get("source") || params.get("topic") || selectedCourse || "contact",
      message: role ? `Role: ${role.title}\n` : "",
      website: "",
      consent: false,
    },
  });

  function choose(k: Kind) {
    setKind(k);
    setValue("kind", k);
    setFailure("");
  }

  async function submit(data: Lead) {
    setFailure("");
    // The sheet gets readable words, always in English, whatever language the visitor uses.
    const english = i18n.getFixedT("en");
    const saved = await send("contact", data, {
      kind: data.kind,
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      topic: services.find((s) => s.slug === data.topic)?.title ?? "Not sure yet",
      course: courses.find((c) => c.slug === data.course)?.title ?? "Not sure yet",
      status: english(data.profileType),
      timing: english(data.preferredTime),
      message: data.message,
      website: data.website,
    });
    if (!saved) {
      setFailure(`We could not save your request. Please try again, or email us at ${site.email}.`);
      return;
    }
    setDone(true);
    track("contact_form_submit", { kind: data.kind, topic: data.topic || data.course });
  }

  const err = (k: keyof FormIn) =>
    errors[k] ? (
      <span role="alert" id={`${k}-error`} className="error-text">
        {errors[k]?.message as string}
      </span>
    ) : null;
  const aria = (k: keyof FormIn) => ({
    "aria-invalid": !!errors[k],
    "aria-describedby": errors[k] ? `${k}-error` : undefined,
  });
  const business = kind !== "course";
  const current = options.find((o) => o.kind === kind)!;

  return (
    <div className="page-enter">
      <section className="cx-hero">
        <div className="container">
          <nav className="ag-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t("contact")}</span>
          </nav>
          <h1 className="ag-hero-title">
            Tell us the outcome. <em>We will map the path.</em>
          </h1>
          <p>
            Projects, specialist talent, case studies or a course: choose how you would like to start and
            our team will reply in writing.
          </p>
        </div>
      </section>

      <section className="container cx-layout">
        <div className="cx-main">
          <div className="cx-options" role="tablist" aria-label="Choose how to start">
            {options.map(({ kind: k, icon: Icon, title, text }) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={kind === k}
                className={kind === k ? "is-active" : ""}
                onClick={() => choose(k)}
              >
                <span className="cx-option-icon">
                  <Icon size={20} />
                </span>
                <span>
                  <strong>{title}</strong>
                  <small>{text}</small>
                </span>
              </button>
            ))}
          </div>

          <div className="cx-card" role="tabpanel" aria-label={current.title}>
            {done ? (
              <div className="cx-success" role="status">
                <CheckCircle size={40} />
                <h2>Thank you. Your enquiry is with our team.</h2>
                <p>We will reply to your email with a practical next step.</p>
                <button
                  className="button"
                  onClick={() => {
                    setDone(false);
                    reset();
                    setKind(start.kind);
                  }}
                >
                  Send another enquiry
                </button>
              </div>
            ) : (
              <form
                className="cx-form"
                onSubmit={handleSubmit(submit)}
                onFocus={() => {
                  if (!started) {
                    track("contact_form_start");
                    setStarted(true);
                  }
                }}
                noValidate
              >
                <h2>{current.title}</h2>
                <input type="hidden" {...register("kind")} />
                <div className="field">
                  <label htmlFor="name">{t("name")} *</label>
                  <input id="name" autoComplete="name" {...register("name")} {...aria("name")} />
                  {err("name")}
                </div>
                <div className="field">
                  <label htmlFor="email">{business ? "Work email" : t("email")} *</label>
                  <input id="email" type="email" autoComplete="email" {...register("email")} {...aria("email")} />
                  {err("email")}
                </div>

                {business ? (
                  <>
                    {kind !== "question" && (
                      <div className="field">
                        <label htmlFor="company">Company</label>
                        <input id="company" autoComplete="organization" {...register("company")} />
                      </div>
                    )}
                    {kind !== "question" && (
                      <div className="field">
                        <label htmlFor="topic">{kind === "case-studies" ? "Platform or service" : "What do you need help with?"}</label>
                        <select id="topic" {...register("topic")}>
                          <option value="">Not sure yet</option>
                          {services.map((s) => (
                            <option key={s.slug} value={s.slug}>
                              {s.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="field">
                      <label htmlFor="phone">{t("phone")} *</label>
                      <input id="phone" type="tel" autoComplete="tel" {...register("phone")} {...aria("phone")} />
                      {err("phone")}
                    </div>
                    <div className="field">
                      <label htmlFor="course">{t("course")}</label>
                      <select id="course" {...register("course")}>
                        <option value="not-sure">{t("notSure")}</option>
                        {courses.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="status">{t("status")}</label>
                      <select id="status" {...register("profileType")}>
                        {["student", "graduate", "professional", "switcher", "other"].map((k) => (
                          <option key={k} value={k}>
                            {t(k)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="timing">{t("timing")}</label>
                      <select id="timing" {...register("preferredTime")}>
                        {["morning", "evening", "weekend", "flexibleTime"].map((k) => (
                          <option key={k} value={k}>
                            {t(k)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                <div className="field full-width">
                  <label htmlFor="message">
                    {kind === "question"
                      ? "Your question *"
                      : kind === "case-studies"
                        ? "Your industry and what you would like to see"
                        : business
                          ? "What outcome do you need?"
                          : t("message")}
                  </label>
                  <textarea id="message" maxLength={3000} {...register("message")} {...aria("message")} />
                  {err("message")}
                </div>
                <div className="cx-honeypot" aria-hidden="true">
                  <label htmlFor="website">Leave this empty</label>
                  <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
                </div>
                <div className="full-width">
                  <label className="consent">
                    <input type="checkbox" {...register("consent")} />
                    <span>
                      {t("consent")} <Link to="/privacy">{t("privacy")}</Link>
                    </span>
                  </label>
                  {err("consent")}
                </div>
                {failure && (
                  <p className="error-text full-width" role="alert">
                    {failure}
                  </p>
                )}
                <button className="button full-width" disabled={isSubmitting} type="submit">
                  {t(isSubmitting ? "sending" : "send")}
                  <ArrowUpRight size={18} />
                </button>
              </form>
            )}
          </div>
        </div>

        <aside className="cx-aside">
          <a className="cx-mail" href={`mailto:${site.email}`} onClick={() => track("email_click")}>
            <span className="cx-option-icon">
              <Mail size={20} />
            </span>
            <span>
              <small>Prefer email?</small>
              <strong>{site.email}</strong>
            </span>
            <ArrowUpRight size={17} />
          </a>
          <div className="cx-next">
            <h2>What happens next</h2>
            <ol>
              {nextSteps.map(([title, text], i) => (
                <li key={title}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <strong>{title}</strong>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <ul className="cx-assure">
            <li>
              <ShieldCheck size={18} /> The first call is free
            </li>
            <li>
              <Lock size={18} /> NDA on request
            </li>
          </ul>
        </aside>
      </section>
    </div>
  );
}
