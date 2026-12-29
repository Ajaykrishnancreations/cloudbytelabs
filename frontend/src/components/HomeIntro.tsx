import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, Check } from "lucide-react";
import { Button } from "./UI";
import { services, serviceIcon, servicePath } from "../data/services";

/**
 * Home's first screen: what CloudLight does, with every service on one ring.
 * Plain HTML + CSS (no WebGL, no animation library) so it paints instantly.
 * The ring drifts round slowly (CSS --spin), tilts towards the pointer and
 * pauses while hovered so the items stay easy to click.
 * scripts/seo.mjs pre-renders the same markup into index.html.
 */
const step = 360 / services.length;
const INTERVAL = 3200;

export default function HomeIntro() {
  const { t } = useTranslation();
  // `turn` only ever grows, so the beam always sweeps forward round the ring.
  const [turn, setTurn] = useState(0);
  const [held, setHeld] = useState(false);
  const n = services.length;
  const active = turn % n;
  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const id = window.setInterval(() => setTurn((x) => x + 1), INTERVAL);
    return () => window.clearInterval(id);
  }, [held]);
  const focus = services[active];
  const FocusIcon = serviceIcon(focus.slug);
  const stage = useRef<HTMLDivElement>(null);
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !stage.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    stage.current.style.setProperty("--ry", `${(x * 14).toFixed(2)}deg`);
    stage.current.style.setProperty("--rx", `${(-y * 14).toFixed(2)}deg`);
  };
  const untilt = () => {
    stage.current?.style.setProperty("--ry", "0deg");
    stage.current?.style.setProperty("--rx", "0deg");
  };
  return (
    <section className="intro" aria-labelledby="intro-title">
      <div className="intro-grid container">
        <div className="intro-copy">
          <p className="intro-eyebrow">
            <span /> {t("introEyebrow")}
          </p>
          <h1 id="intro-title" className="intro-title">
            {t("intro1")} <em>{t("intro2")}</em>
          </h1>
          <p className="intro-description">{t("introDescription")}</p>
          <div className="hero-buttons">
            <Button to="/contact?topic=services">{t("introCta")}</Button>
            <Button secondary to="/services">
              {t("introCta2")}
            </Button>
          </div>
          <ul className="intro-points">
            {(["introPoint1", "introPoint2", "introPoint3"] as const).map(
              (k) => (
                <li key={k}>
                  <Check size={16} />
                  {t(k)}
                </li>
              ),
            )}
          </ul>
        </div>
        <div
          className="intro-orbit"
          onMouseEnter={() => setHeld(true)}
          onMouseLeave={() => {
            setHeld(false);
            untilt();
          }}
          onPointerMove={tilt}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
        >
          <div
            ref={stage}
            className={`orbit-stage${held ? " is-held" : ""}`}
            style={{ "--beam": `${turn * step}deg` } as CSSProperties}
          >
            <span className="orbit-ring" aria-hidden="true" />
            <span className="orbit-ring inner" aria-hidden="true" />
            <span className="orbit-beam" aria-hidden="true" />
            <div className="orbit-core">
              <img
                className="orbit-logo orbit-logo-on-light"
                src="/brand/cloudlight-logo-on-light.png"
                alt="CloudLight Solutions"
                width="640"
                height="394"
                loading="lazy"
                decoding="async"
              />
              <img
                className="orbit-logo orbit-logo-on-dark"
                src="/brand/cloudlight-logo-on-dark.png"
                alt=""
                width="640"
                height="394"
                loading="lazy"
                decoding="async"
              />
            </div>
            <ul aria-label={t("introPick")}>
              {services.map((s, i) => {
                const Icon = serviceIcon(s.slug);
                return (
                  <li
                    key={s.slug}
                    style={{ "--a": `${i * step}deg` } as CSSProperties}
                  >
                    <button
                      type="button"
                      aria-pressed={i === active}
                      className={i === active ? "is-active" : ""}
                      onClick={() =>
                        setTurn((x) => x + ((i - (x % n) + n) % n))
                      }
                    >
                      <span className="orbit-icon">
                        <Icon size={20} strokeWidth={1.8} />
                      </span>
                      <span className="orbit-label">{s.short}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="orbit-focus" aria-live="polite">
            <div className="orbit-focus-head">
              <p>{t("introFocus")}</p>
              <span className="orbit-focus-count">
                {String(active + 1).padStart(2, "0")} /{" "}
                {String(n).padStart(2, "0")}
              </span>
            </div>
            <div className="orbit-focus-body" key={focus.slug}>
              <span className="orbit-focus-icon" aria-hidden="true">
                <FocusIcon size={22} strokeWidth={1.8} />
              </span>
              <div>
                <h2>{focus.title}</h2>
                <p className="orbit-focus-text">{focus.tagline}</p>
              </div>
              <Link
                className="orbit-focus-link"
                to={servicePath(focus.slug)}
                aria-label={focus.title}
              >
                <ArrowUpRight size={18} />
              </Link>
            </div>
            <span
              className={`orbit-focus-progress${held ? " is-held" : ""}`}
              key={`p${turn}`}
              style={{ "--dur": `${INTERVAL}ms` } as CSSProperties}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
