import { Fragment, Suspense, lazy, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Cloud, Radio, Braces } from "lucide-react";
import { Button, courseIcons } from "../components/UI";
import { courses } from "../data/site";
import { Hero3D } from "../three/Scenes";
gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * The built index.html already shows the hero copy (scripts/seo.mjs) so it
 * paints before any JS loads. Its CSS entrance animation started at
 * `__heroT0`; React's copy continues the same animation from that point
 * instead of restarting it. Later visits to Home play it from the start.
 */
declare global {
  interface Window {
    __heroT0?: number;
  }
}
function heroClock() {
  const t0 = window.__heroT0;
  return t0 == null ? 0 : (performance.now() - t0) / 1000;
}
const enter = (delay: number) => ({ animationDelay: `${delay.toFixed(3)}s` });

function SplitWords({
  text,
  delay = 0,
  accent = false,
}: {
  text: string;
  delay?: number;
  accent?: boolean;
}) {
  return (
    <span className={`split-line ${accent ? "accent" : ""}`} aria-hidden="true">
      {text.split(" ").map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="split-mask">
            <span className="hero-rise" style={enter(delay + i * 0.07)}>
              <span className="split-word">{word}</span>
            </span>
          </span>
        </Fragment>
      ))}
    </span>
  );
}

/** Scene 01: the CloudLight universe. */
function Hero() {
  const { t, i18n } = useTranslation();
  const hero = useRef<HTMLElement>(null);
  const progress = useRef(0);
  // The hero cycles through every course; tabs let visitors pick one (and
  // stop the rotation). Reduced-motion users get no auto-rotation.
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const swapped = useRef(false);
  useEffect(() => {
    if (held || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      swapped.current = true;
      setActive((i) => (i + 1) % courses.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, [held]);
  const course = courses[active];
  const CourseIcon = courseIcons[active] ?? Cloud;
  const list = new Intl.ListFormat(i18n.language, { type: "conjunction" });
  const line1 = t("hero1").replace("Salesforce", course.title);
  const description =
    course.slug === "salesforce"
      ? t("heroDescription")
      : t("heroDescriptionCourse", { tech: list.format(course.technologies.slice(0, 4)), title: course.title });
  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: hero.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          progress.current = self.progress;
        },
      });
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(".hero-copy", {
          yPercent: -14,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: { trigger: hero.current, start: "top top", end: "bottom 20%", scrub: true },
        });
      });
    },
    { scope: hero },
  );
  // Copy reveals right away (fast first paint); the 3D logo assembles alongside.
  const [elapsed] = useState(heroClock);
  useEffect(() => {
    window.__heroT0 = undefined;
  }, []);
  const d = 0.1 - elapsed;
  return (
    <section className="hero hero-cinematic" ref={hero}>
      <Hero3D progress={progress} />
      <div className="hero-veil" aria-hidden="true" />
      <div className="hero-grid container">
        <div className="hero-copy">
          <p className="hero-eyebrow hero-fade" style={enter(d)}>
            <span /> {t("eyebrow")}
          </p>
          <h1 aria-label={`${line1} ${t("hero2")} ${t("hero3")}`}>
            <SplitWords key={course.slug} text={line1} delay={swapped.current ? 0 : d + 0.1} />
            <SplitWords text={t("hero2")} delay={d + 0.3} />
            <SplitWords text={t("hero3")} delay={d + 0.5} accent />
          </h1>
          <div className="hero-slide" style={enter(d + 0.35)}>
            <p className={`hero-description ${swapped.current ? "hero-swap" : ""}`} key={course.slug}>
              {description}
            </p>
            <div className="hero-buttons">
              <Button to={`/courses/${course.slug}`}>{t("sfAction").replace("Salesforce", course.title)}</Button>
              <Button secondary to={`/contact?course=${course.slug}`}>
                {t("mentor")}
              </Button>
            </div>
            <div className="hero-courses" role="tablist" aria-label={t("heroPick")}>
              {courses.map((c, i) => (
                <button
                  key={c.slug}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  className={i === active ? "is-active" : ""}
                  onClick={() => {
                    swapped.current = true;
                    setHeld(true);
                    setActive(i);
                  }}
                >
                  {c.title}
                </button>
              ))}
            </div>
            <div className="hero-points">
              <span>
                <Radio size={15} />
                {t("live")}
              </span>
              <span>
                <Braces size={15} />
                {t("handsOn")}
              </span>
            </div>
          </div>
        </div>
      </div>
      <a className="scroll-cue" href="#manifesto" aria-label="Scroll to explore">
        <span />
        Scroll
      </a>
      <div className="hero-bottom container sf-technology-strip">
        <span>
          ONE PLATFORM.
          <br />
          <strong>ENDLESS POSSIBILITIES.</strong>
        </span>
        <div key={course.slug} className={swapped.current ? "hero-swap" : ""}>
          <CourseIcon />
          {course.title}
        </div>
        {course.technologies.slice(0, 5).map((tech) => (
          <div key={`${course.slug}-${tech}`} className={swapped.current ? "hero-swap" : ""}>
            {tech}
          </div>
        ))}
      </div>
    </section>
  );
}

const HomeSections = lazy(() => import("./HomeSections"));

export default function Home() {
  return (
    <>
      <Hero />
      <Suspense fallback={<div className="home-sections-placeholder" />}>
        <HomeSections />
      </Suspense>
    </>
  );
}
