/** Everything below the home hero; loaded as its own chunk so the hero paints first. */
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Check, Play } from "lucide-react";
import {
  Reveal,
  Button,
  SectionHeading,
  Benefits,
  Roadmap,
  ProjectCards,
  CTA,
} from "../components/UI";
import Services from "../components/Services";
import BookShelf from "../components/BookShelf";
import { courses } from "../data/site";
import { roadmapSteps } from "../data/roadmaps";
import { Sparkles3D, World3D } from "../three/Scenes";
gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Scene 02: People. Technology. Growth together — pinned, word by word. */
function Manifesto() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const words = gsap.utils.toArray<HTMLElement>(".manifesto-word");
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=180%",
            scrub: 0.6,
            pin: ".manifesto-stage",
          },
        });
        words.forEach((w, i) => {
          tl.fromTo(
            w,
            { opacity: 0, z: -600, rotateX: 35, filter: "blur(12px)" },
            { opacity: 1, z: 0, rotateX: 0, filter: "blur(0px)", duration: 1 },
            i * 1.1,
          );
          if (i < words.length - 1)
            tl.to(w, { opacity: 0.32, duration: 0.8 }, i * 1.1 + 1);
        });
        tl.to(".manifesto-line", { scaleX: 1, duration: 1 }, ">-0.4");
        // Orbit rings turn and tilt with the scroll for depth.
        tl.fromTo(
          ".manifesto-orbits",
          { rotateX: 68, rotateZ: -20, scale: 0.85 },
          { rotateX: 58, rotateZ: 140, scale: 1.08, duration: tl.duration(), ease: "none" },
          0,
        );
      });
    },
    { scope: root },
  );
  return (
    <section className="manifesto" id="manifesto" ref={root} aria-label="People, technology, growth together">
      <div className="manifesto-stage">
        <Sparkles3D />
        <div className="manifesto-orbits" aria-hidden="true">
          <i />
          <i />
          <i />
          <b />
        </div>
        <div className="manifesto-words">
          <span className="manifesto-word">People</span>
          <span className="manifesto-word">Technology</span>
          <span className="manifesto-word gold">Growth together</span>
        </div>
        <span className="manifesto-line" aria-hidden="true" />
      </div>
    </section>
  );
}

/** Scene 04: four course environments above the course cards. */
function LearningPaths() {
  const { t } = useTranslation();
  return (
    <section className="section container paths" id="courses">
      <SectionHeading
        eyebrow={t("programs")}
        title={t("programTitle")}
        description={t("programDescription")}
        action={
          <Link className="text-link" to="/courses">
            {t("allCourses")}
            <ArrowUpRight size={17} />
          </Link>
        }
      />
      <BookShelf />
    </section>
  );
}

/** Scene 07: tabs with their own visual treatment. */
const audiences = [
  {
    key: "student",
    tone: "tone-blue",
    title: "Build skills before graduation.",
    items: ["Start with the fundamentals", "Build a GitHub portfolio", "Prepare for your first interview"],
  },
  {
    key: "graduate",
    tone: "tone-gold",
    title: "Turn your degree into practical skills.",
    items: ["Follow a structured learning path", "Build a project you can show", "Strengthen your resume and interviews"],
  },
  {
    key: "professional",
    tone: "tone-cyan",
    title: "Upgrade without putting life on hold.",
    items: ["Explore flexible batch timings", "Learn professional workflows", "Plan your career transition"],
  },
];
function Audience() {
  const { t } = useTranslation();
  const [audience, setAudience] = useState(0);
  const a = audiences[audience];
  return (
    <section className="learning-section">
      <div className="container learning-grid">
        <Reveal className={`learning-photo ${a.tone}`}>
          <img
            src="/images/learning.jpg"
            alt="Stock photograph of professionals collaborating around a laptop"
            loading="lazy"
            width="1600"
            height="1068"
          />
          <div>
            <span>
              <Play size={16} />
            </span>
            <p>
              {t("live")}
              <strong>{t("handsOn")}</strong>
            </p>
          </div>
        </Reveal>
        <div>
          <p className="eyebrow">{t("learning")}</p>
          <h2>{t("audienceTitle")}</h2>
          <div className="audience-tabs" role="tablist" aria-label="Your starting point">
            {audiences.map((x, i) => (
              <button key={x.key} role="tab" aria-selected={audience === i} onClick={() => setAudience(i)}>
                {audience === i && <motion.span layoutId="audience-pill" className="audience-pill" />}
                <span>{t(x.key)}</span>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={a.key}
              role="tabpanel"
              className={`audience-panel ${a.tone}`}
              initial={{ opacity: 0, y: 18, rotateX: -12 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <h3>{t(a.title)}</h3>
              <p>{t("audienceDescription")}</p>
              <ul className="check-list">
                {a.items.map((x, i) => (
                  <motion.li
                    key={x}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.12 + i * 0.08 }}
                  >
                    <Check size={17} />
                    {t(x)}
                  </motion.li>
                ))}
              </ul>
              <Link className="text-link" to="/contact">
                {t("mentor")}
                <ArrowUpRight size={17} />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export default function HomeSections() {
  const { t } = useTranslation();
  return (
    <>
      <Manifesto />
      <Services />
      <LearningPaths />
      {/* Scene 05: Salesforce flagship world */}
      <section className="container">
        <Reveal className="salesforce-feature sf-world">
          <World3D slug="salesforce" className="sf-world-scene" />
          <div className="sf-world-copy">
            <p className="eyebrow">{t("flagship")}</p>
            <h2>{t("sfTitle")}</h2>
            <p>{t("sfDescription")}</p>
            <div className="feature-points">
              <span>
                <Check />
                {t("handsOn")}
              </span>
              <span>
                <Check />
                Admin + Development + LWC
              </span>
            </div>
            <div className="sf-steps">
              {["Admin & Flow", "Apex & SOQL", "Lightning Web Components", "Testing & real projects"].map(
                (x, i) => (
                  <div key={x}>
                    <span>0{i + 1}</span>
                    {x}
                    <Check size={15} />
                  </div>
                ),
              )}
            </div>
            <small className="sf-world-note">ONE CONNECTED LEARNING PATH</small>
            <Button to="/courses/salesforce">{t("sfAction")}</Button>
          </div>
        </Reveal>
      </section>
      {/* Scene 06: the CloudLight difference */}
      <section className="section container difference">
        <SectionHeading eyebrow={t("why")} title={t("whyTitle")} description={t("whyDescription")} />
        <Benefits />
      </section>
      <Audience />
      {/* Scene 08: learning roadmap */}
      <section className="section container" id="salesforce-roadmap">
        <SectionHeading eyebrow="THE SALESFORCE ROADMAP" title="Your path from Admin to Apex to LWC." />
        <Roadmap steps={roadmapSteps(courses[0].slug, courses[0].roadmap)} />
      </section>
      {/* Scene 09: projects */}
      <section className="projects-section">
        <div className="container section">
          <SectionHeading
            eyebrow="LESS THEORY. MORE ‘I MADE THIS.’"
            title={t("projectTitle")}
            description={t("projectDescription")}
            action={
              <Link className="text-link" to="/projects">
                {t("projects")}
                <ArrowUpRight size={17} />
              </Link>
            }
          />
          <ProjectCards limit={4} />
          <p className="illustrative-note">
            These are proposed curriculum projects and illustrative interface previews, not deployed customer
            applications or verified student work.
          </p>
        </div>
      </section>
      {/* Scene 10: final CTA */}
      <CTA scene />
    </>
  );
}
