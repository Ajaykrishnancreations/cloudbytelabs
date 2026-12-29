import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu as MenuIcon, X, ChevronDown, ChevronRight, ArrowRight, Globe2, Mail, ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { languages } from "../../../shared/config";
import { courses, site, track } from "../data/site";
import { courseIcons } from "./UI";
import { services, serviceGroups, serviceIcon, servicePath, hire, hirePath } from "../data/services";
import ThemeToggle from "./ThemeToggle";
export function Logo() {
  return (
    <Link className="logo" to="/" aria-label="CloudLight Solutions home">
      <span className="logo-mark">
        <img
          className="mark-dark-tile"
          src="/brand/cloudlight-mark.webp"
          alt=""
          width="256"
          height="171"
        />
        <img
          className="mark-light-tile"
          src="/brand/cloudlight-mark-on-light.png"
          alt=""
          width="256"
          height="171"
        />
      </span>
      <span className="logo-word">
        <span>
          Cloud<span className="logo-light">Light</span>
        </span>
        <small>Solutions</small>
      </span>
    </Link>
  );
}
type Menu = "services" | "hire" | "courses";
const nav: ({ menu: Menu; label: string; match: RegExp } | { to: string; label: string })[] = [
  { to: "/", label: "home" },
  { menu: "services", label: "servicesNav", match: /^\/services/ },
  { menu: "hire", label: "navHire", match: /^\/(hire|it-staffing)/ },
  { menu: "courses", label: "courses", match: /^\/(courses|how-we-teach|projects|career-support|trainers)/ },
  { to: "/about", label: "about" },
  { to: "/contact", label: "contact" },
];
const learning = [
  ["/courses", "allCourses"],
  ["/how-we-teach", "teaching"],
  ["/projects", "projects"],
  ["/career-support", "career"],
  ["/trainers", "trainers"],
] as const;

function MegaPanel({ menu }: { menu: Menu }) {
  const { t } = useTranslation();
  if (menu === "services")
    return (
      <div className="mega-x">
        <div className="mega-x-main">
          <Link to="/services" className="mega-x-title">
            {t("servicesNav")} <ChevronRight size={16} />
          </Link>
          <div className="mega-x-cols">
            {serviceGroups.map((g) => (
              <div key={g}>
                <p className="mega-x-group">{g}</p>
                {services
                  .filter((s) => s.group === g)
                  .map((s) => {
                    const Icon = serviceIcon(s.slug);
                    return (
                      <Link to={servicePath(s.slug)} key={s.slug}>
                        <span className="mega-x-icon">
                          <Icon size={17} />
                        </span>
                        {s.title}
                        <ArrowRight className="mega-x-arrow" size={15} />
                      </Link>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
        <div className="mega-x-side">
          <strong>{t("megaHelpTitle")}</strong>
          <p>{t("megaHelpText")}</p>
          <Link className="mega-x-cta" to="/contact?topic=discovery">
            {t("introCta")} <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    );
  if (menu === "hire")
    return (
      <div className="mega-x mega-x-sm">
        <div className="mega-x-main">
          <Link to="/it-staffing" className="mega-x-title">
            {t("navHire")} <ChevronRight size={16} />
          </Link>
          <div className="mega-x-cols is-2">
            {hire.map((h) => {
              const Icon = serviceIcon(h.service);
              return (
                <Link to={hirePath(h.slug)} key={h.slug}>
                  <span className="mega-x-icon">
                    <Icon size={17} />
                  </span>
                  {h.nav}
                  <ArrowRight className="mega-x-arrow" size={15} />
                </Link>
              );
            })}
          </div>
        </div>
        <div className="mega-x-side">
          <strong>{t("hireHelpTitle")}</strong>
          <p>{t("hireHelpText")}</p>
          <Link className="mega-x-cta" to="/contact?topic=it-staffing">
            {t("agRequestProfiles")} <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    );
  return (
    <div className="mega-x">
      <div className="mega-x-main">
        <Link to="/courses" className="mega-x-title">
          {t("courses")} <ChevronRight size={16} />
        </Link>
        <div className="mega-x-cols">
          <div>
            <p className="mega-x-group">{t("coursePrograms")}</p>
            {courses.map((c, i) => {
              const Icon = courseIcons[i];
              return (
                <Link to={`/courses/${c.slug}`} key={c.slug}>
                  <span className="mega-x-icon">
                    <Icon size={17} />
                  </span>
                  {c.title}
                  <ArrowRight className="mega-x-arrow" size={15} />
                </Link>
              );
            })}
          </div>
          <div>
            <p className="mega-x-group">{t("learnWithUs")}</p>
            {learning.map(([to, k]) => (
              <Link to={to} key={to} className="mega-x-plain">
                {t(k)}
                <ArrowRight className="mega-x-arrow" size={15} />
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="mega-x-side">
        <strong>{t("mentor")}</strong>
        <p>{t("courseHelpText")}</p>
        <Link className="mega-x-cta" to="/contact?topic=course">
          {t("enquire")} <ArrowUpRight size={15} />
        </Link>
      </div>
    </div>
  );
}
export function Header() {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState<Menu | null>(null);
  const closeTimer = useRef<number>(0);
  const hoverOpen = (m: Menu) => {
    if (!matchMedia("(hover: hover)").matches) return;
    window.clearTimeout(closeTimer.current);
    setMega(m);
  };
  const hoverClose = () => {
    if (!matchMedia("(hover: hover)").matches) return;
    closeTimer.current = window.setTimeout(() => setMega(null), 160);
  };
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setOpen(false);
    setMega(null);
  }, [location.pathname, location.hash]);
  useEffect(() => {
    if (!mega) return;
    const away = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.(".nav-drop")) setMega(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [mega]);
  useEffect(() => {
    const f = () => {
      setScrolled(window.scrollY > 15);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty("--scroll-progress", String(max > 0 ? window.scrollY / max : 0));
    };
    window.addEventListener("scroll", f);
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    if (!open) return;
    const prior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === "Tab") {
        const nodes =
          menuRef.current?.querySelectorAll<HTMLElement>("a,button,select");
        if (!nodes?.length) return;
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = prior;
      window.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className={`header ${scrolled ? "scrolled" : ""}`}>
        <span className="scroll-progress" aria-hidden="true" />
        <div className="header-inner">
          <Logo />
          <nav aria-label="Main navigation" className="desktop-nav">
            {nav.map((item) =>
              "menu" in item ? (
                <div
                  className={`nav-drop ${mega === item.menu ? "is-open" : ""}`}
                  key={item.menu}
                  onMouseEnter={() => hoverOpen(item.menu)}
                  onMouseLeave={hoverClose}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setMega(null);
                  }}
                >
                  <button
                    type="button"
                    className={`nav-drop-btn ${item.match.test(location.pathname) ? "active" : ""}`}
                    aria-expanded={mega === item.menu}
                    onClick={() => setMega(mega === item.menu ? null : item.menu)}
                  >
                    {t(item.label)}
                    <ChevronDown size={14} />
                    {item.match.test(location.pathname) && (
                      <motion.span layoutId="nav-indicator" className="nav-indicator" />
                    )}
                  </button>
                  {mega === item.menu && <MegaPanel menu={item.menu} />}
                </div>
              ) : (
                <NavLink key={item.to} end={item.to === "/"} to={item.to}>
                  {({ isActive }) => (
                    <>
                      {t(item.label)}
                      {isActive && <motion.span layoutId="nav-indicator" className="nav-indicator" />}
                    </>
                  )}
                </NavLink>
              ),
            )}
          </nav>
          <div className="header-actions">
            <ThemeToggle />
            <label className="language-picker">
              <Globe2 size={15} />
              <select
                aria-label="Language"
                value={i18n.language}
                onChange={(e) => {
                  i18n.changeLanguage(e.target.value);
                  track("language_change", { language: e.target.value });
                }}
              >
                {languages.map((l) => (
                  <option value={l.code} key={l.code}>
                    {l.code === "en" ? "EN" : l.label}
                  </option>
                ))}
              </select>
            </label>
            <Link className="header-cta" to="/contact?topic=discovery">
              {t("introCta")}
              <ArrowUpRight size={15} />
            </Link>
            <button
              ref={toggleRef}
              className="mobile-toggle icon-button"
              aria-label="Open navigation"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div
          className="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
          ref={menuRef}
        >
          <div className="mobile-menu-heading">
            <Logo />
            <button
              className="icon-button"
              onClick={() => {
                setOpen(false);
                toggleRef.current?.focus();
              }}
              aria-label={t("close")}
            >
              <X />
            </button>
          </div>
          <nav className="mobile-nav-x">
            <NavLink to="/" end>
              {t("home")}
              <ArrowUpRight size={20} />
            </NavLink>
            <p className="mobile-group">{t("servicesNav")}</p>
            {services.map((sv) => (
              <Link key={sv.slug} className="mobile-sub" to={servicePath(sv.slug)}>
                {sv.title}
              </Link>
            ))}
            <p className="mobile-group">{t("navHire")}</p>
            {hire.map((h) => (
              <Link key={h.slug} className="mobile-sub" to={hirePath(h.slug)}>
                {h.nav}
              </Link>
            ))}
            <p className="mobile-group">{t("courses")}</p>
            {courses.map((c) => (
              <Link key={c.slug} className="mobile-sub" to={`/courses/${c.slug}`}>
                {c.title}
              </Link>
            ))}
            {learning.slice(1).map(([to, k]) => (
              <Link key={to} className="mobile-sub" to={to}>
                {t(k)}
              </Link>
            ))}
            <NavLink to="/about">
              {t("about")}
              <ArrowUpRight size={20} />
            </NavLink>
            <NavLink to="/contact">
              {t("contact")}
              <ArrowUpRight size={20} />
            </NavLink>
          </nav>
          <Link className="button" to="/courses">
            {t("explore")}
          </Link>
          <a className="button secondary" href={`mailto:${site.email}`}>
            {t("email")}
            <Mail size={18} />
          </a>
        </div>
      )}
    </>
  );
}
export function Footer() {
  const { t } = useTranslation();
  const col = (title: string, links: [string, string][]) => (
    <div>
      <h3>{title}</h3>
      {links.map(([to, label]) => (
        <Link key={to} to={to}>
          {label}
        </Link>
      ))}
    </div>
  );
  return (
    <footer className="footer footer-x">
      <div className="container footer-cta">
        <p>{t("footerCta")}</p>
        <Link className="button" to="/contact?topic=discovery">
          {t("introCta")}
          <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="container footer-grid footer-grid-x">
        <div className="footer-brand">
          <Logo />
          <p>{t("footerX")}</p>
          <a className="footer-mail" href={`mailto:${site.email}`}>
            <Mail size={16} />
            {site.email}
          </a>
        </div>
        {col(t("servicesNav"), [...services.map((s) => [servicePath(s.slug), s.title] as [string, string]), ["/services", t("allServices")]])}
        {col(t("navHire"), [...hire.map((h) => [hirePath(h.slug), h.nav] as [string, string]), ["/it-staffing", t("itStaffing")]])}
        {col(t("courses"), [...courses.map((c) => [`/courses/${c.slug}`, c.title] as [string, string]), ["/how-we-teach", t("teaching")], ["/career-support", t("career")]])}
        {col(t("company"), [
          ["/about", t("about")],
          ["/trainers", t("trainers")],
          ["/testimonials", t("testimonials")],
          ["/faq", t("faq")],
          ["/contact", t("contact")],
        ])}
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} CloudLight Solutions. All rights reserved.</span>
        <span className="footer-legal">
          <Link to="/privacy">{t("privacy")}</Link>
          <Link to="/terms">{t("terms")}</Link>
          <a href="/sitemap.xml">Sitemap</a>
        </span>
      </div>
    </footer>
  );
}
