import { useEffect, useRef } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { courses } from "../data/site";
import { roadmapHeadings, roadmapSteps } from "../data/roadmaps";
import { scrollToElement } from "../motion/SmoothScroll";
import { Roadmap, SectionHeading } from "./UI";

/**
 * The roadmap for one course on /courses. `?roadmap=<slug>` picks the course
 * (closing a book lands here); the tabs switch between all four.
 */
export default function CourseRoadmap() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const section = useRef<HTMLElement>(null);
  const course = courses.find((c) => c.slug === params.get("roadmap")) ?? courses[0];
  const heading = roadmapHeadings[course.slug] ?? roadmapHeadings.salesforce;
  // Arriving from a closed book: bring the roadmap into view once the page settles.
  useEffect(() => {
    if (!(location.state as { showRoadmap?: boolean } | null)?.showRoadmap) return;
    const id = window.setTimeout(() => section.current && scrollToElement(section.current), 450);
    return () => window.clearTimeout(id);
  }, [location.key, location.state]);
  return (
    <section className="section container course-roadmap" id="course-roadmap" ref={section}>
      <SectionHeading eyebrow={heading.eyebrow} title={heading.title} />
      <div className="hero-courses roadmap-tabs" role="tablist" aria-label="Choose a roadmap">
        {courses.map((c) => (
          <button
            key={c.slug}
            type="button"
            role="tab"
            aria-selected={c.slug === course.slug}
            className={c.slug === course.slug ? "is-active" : ""}
            onClick={() => setParams({ roadmap: c.slug }, { replace: true, preventScrollReset: true })}
          >
            {c.title}
          </button>
        ))}
      </div>
      <Roadmap key={course.slug} eyebrow={heading.journey} steps={roadmapSteps(course.slug, course.roadmap)} />
    </section>
  );
}
