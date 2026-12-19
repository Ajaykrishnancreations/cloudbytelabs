import { useEffect, useState, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { Button } from "./UI";
import { services, serviceIcon } from "../data/services";

/**
 * Home's first screen: what CloudLight does, with every service on one ring.
 * Plain HTML + CSS (no WebGL, no animation library) so it paints instantly.
 * scripts/seo.mjs pre-renders the same markup into index.html.
 */
const step = 360 / services.length;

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
    const id = window.setInterval(() => setTurn((x) => x + 1), 3200);
    return () => window.clearInterval(id);
  }, [held]);
  const focus = services[active];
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
          onMouseLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
        >
          <div
            className="orbit-stage"
            style={{ "--beam": `${turn * step}deg` } as CSSProperties}
          >
            <span className="orbit-ring" aria-hidden="true" />
            <span className="orbit-ring inner" aria-hidden="true" />
            <span className="orbit-beam" aria-hidden="true" />
            <div className="orbit-core">
              <img
                src="/brand/cloudlight-mark.webp"
                alt=""
                width="256"
                height="171"
              />
              <strong>CloudLight</strong>
              <small>{t("introCore")}</small>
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
            <p>{t("introFocus")}</p>
            <h2>{focus.title}</h2>
            <p className="orbit-focus-text">{focus.tagline}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
